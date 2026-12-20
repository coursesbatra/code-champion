/**
 * CodeConfidence – backend (Google Apps Script + Google Sheet)
 * =============================================================
 * Paste this whole file into Extensions → Apps Script of your Google Sheet (replace everything in Code.gs).
 *
 * The sheet is the database:
 *   Users     one row per paying user (you add them, the website only reads and updates sessions)
 *   Plans     the 3 plans: 3M (3 months), 6M (6 months), 1Y (12 months)
 *   AuditLog  every change made from the admin panel
 *
 * Script Properties (Project Settings → Script Properties):
 *   SESSION_SECRET  created for you by "Set up sheets"
 *   LESSON_KEY      paste the same value as LESSON_KEY in the website's .env.local
 *
 * Deploy: Deploy → New deployment → Web app → Execute as: Me, Who has access: Anyone.
 * The website talks to it with POST requests: { "action": "...", ...data }.
 * Every answer is { ok: true, data } or { ok: false, error: { code, message } }.
 */

// ───────────────────────────── Settings ─────────────────────────────

const SHEET_USERS = "Users";
const SHEET_PLANS = "Plans";
const SHEET_AUDIT = "AuditLog";

const USER_HEADERS = [
  "email",
  "first_name",
  "last_name",
  "plan",
  "start_date",
  "expiry_date",
  "status",
  "role",
  "password_hash",
  "password_salt",
  "session_id",
  "session_expires",
  "last_login",
  "created_at",
];
const PLAN_HEADERS = ["plan", "months", "label"];
const DEFAULT_PLANS = [
  ["3M", 3, "3 months"],
  ["6M", 6, "6 months"],
  ["1Y", 12, "1 year"],
];
const AUDIT_HEADERS = ["time", "admin", "action", "user", "details"];

const USER_SESSION_DAYS = 7; // a login lasts 7 days (never past the plan's expiry)
const ADMIN_SESSION_HOURS = 8; // admins sign in again every 8 hours
const MAX_FAILED_LOGINS = 5; // after 5 wrong passwords…
const LOCK_MINUTES = 15; // …the email is locked for 15 minutes
const PASSWORD_ITERATIONS = 1000; // PBKDF2-HMAC-SHA256 rounds; higher = safer but slower logins
const MIN_PASSWORD_LENGTH = 8;

// ───────────────────────────── Web app entry points ─────────────────────────────

function doGet() {
  return json_({ ok: true, data: { service: "CodeConfidence API", time: new Date().toISOString() } });
}

function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    const handler = ACTIONS[body.action];
    if (!handler) throw new ApiError("BAD_REQUEST", "Unknown action.");
    return json_({ ok: true, data: handler(body) });
  } catch (err) {
    if (err instanceof ApiError) return json_({ ok: false, error: { code: err.code, message: err.message } });
    console.error(err && err.stack ? err.stack : err);
    return json_({ ok: false, error: { code: "SERVER_ERROR", message: "Something went wrong. Please try again." } });
  }
}

const ACTIONS = {
  login: login_,
  me: me_,
  logout: logout_,
  lessonKey: lessonKey_,
  adminListUsers: adminListUsers_,
  adminSaveUser: adminSaveUser_,
  adminLogoutUser: adminLogoutUser_,
};

// ───────────────────────────── User actions ─────────────────────────────

/** { email, password } → { token, user }. Starting a new session logs out the previous device. */
function login_(body) {
  const email = normalizeEmail_(body.email);
  const password = String(body.password || "");
  if (!email || !password) throw new ApiError("INVALID_CREDENTIALS", "Enter your email and password.");

  const cache = CacheService.getScriptCache();
  const failKey = "fail:" + email;
  const failures = Number(cache.get(failKey) || 0);
  if (failures >= MAX_FAILED_LOGINS) {
    throw new ApiError("TOO_MANY_ATTEMPTS", "Too many wrong passwords. Try again in " + LOCK_MINUTES + " minutes.");
  }

  const user = findUser_(email);
  const passwordOk = user && user.password_hash && safeEqual_(hashPassword_(password, user.password_salt), user.password_hash);
  if (!passwordOk) {
    cache.put(failKey, String(failures + 1), LOCK_MINUTES * 60);
    throw new ApiError("INVALID_CREDENTIALS", "Wrong email or password.");
  }
  cache.remove(failKey);
  checkAccess_(user);

  const now = new Date();
  const isAdmin = user.role === "admin";
  let sessionExpires = isAdmin
    ? new Date(now.getTime() + ADMIN_SESSION_HOURS * 3600 * 1000)
    : new Date(now.getTime() + USER_SESSION_DAYS * 24 * 3600 * 1000);
  if (!isAdmin) {
    const planEnd = endOfDay_(expiryOf_(user));
    if (planEnd < sessionExpires) sessionExpires = planEnd;
  }

  const sessionId = Utilities.getUuid();
  withLock_(function () {
    updateUserCells_(user.row, { session_id: sessionId, session_expires: sessionExpires, last_login: now });
  });
  user.session_id = sessionId;
  user.session_expires = sessionExpires;

  return {
    token: createToken_({ e: email, s: sessionId, x: sessionExpires.getTime() }),
    user: publicUser_(user),
  };
}

/** { token } → { user }. Called when the website opens, to check the session is still valid. */
function me_(body) {
  return { user: publicUser_(requireSession_(body.token)) };
}

/** { token } → {}. Ends the session on this device. */
function logout_(body) {
  try {
    const user = requireSession_(body.token);
    withLock_(function () {
      updateUserCells_(user.row, { session_id: "", session_expires: "" });
    });
  } catch (err) {
    // Already logged out or expired: nothing to do.
  }
  return {};
}

/** { token } → { key }. The key that decrypts the lessons, only for valid paid sessions. */
function lessonKey_(body) {
  requireSession_(body.token);
  const key = getProperty_("LESSON_KEY");
  if (!key) throw new ApiError("NOT_CONFIGURED", "The lesson key is not set up yet. Contact the site owner.");
  return { key: key };
}

// ───────────────────────────── Admin actions ─────────────────────────────

/** { token } → { users, plans }. */
function adminListUsers_(body) {
  requireSession_(body.token, { admin: true });
  const now = new Date();
  const users = readUsers_().map(function (user) {
    const info = publicUser_(user);
    info.status = user.status || "active";
    info.startDate = formatDate_(asDate_(user.start_date));
    info.lastLogin = user.last_login instanceof Date ? user.last_login.toISOString() : "";
    info.hasPassword = Boolean(user.password_hash);
    info.signedIn = Boolean(user.session_id) && asDate_(user.session_expires) > now;
    return info;
  });
  return { users: users, plans: readPlans_() };
}

/**
 * { token, isNew, user: { email, firstName, lastName, plan, startDate (yyyy-mm-dd), status, role, password? } }
 * Creates a user (password required) or updates one (password optional: empty keeps the old one).
 */
function adminSaveUser_(body) {
  const admin = requireSession_(body.token, { admin: true });
  const input = body.user || {};
  const isNew = Boolean(body.isNew);

  const email = normalizeEmail_(input.email);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new ApiError("VALIDATION", "Enter a valid email.");
  const firstName = String(input.firstName || "").trim();
  const lastName = String(input.lastName || "").trim();
  if (!firstName) throw new ApiError("VALIDATION", "First name is required.");

  const plans = readPlans_();
  const plan = plans.filter(function (p) {
    return p.plan === String(input.plan || "").trim().toUpperCase();
  })[0];
  if (!plan) throw new ApiError("VALIDATION", "Choose a plan (" + plans.map(function (p) {
    return p.plan;
  }).join(", ") + ").");

  const startDate = parseDate_(input.startDate);
  if (!startDate) throw new ApiError("VALIDATION", "Enter a valid start date.");

  const status = input.status === "blocked" ? "blocked" : "active";
  const role = input.role === "admin" ? "admin" : "user";
  const password = String(input.password || "");
  if (isNew && password.length < MIN_PASSWORD_LENGTH) {
    throw new ApiError("VALIDATION", "Password must be at least " + MIN_PASSWORD_LENGTH + " characters.");
  }
  if (!isNew && password && password.length < MIN_PASSWORD_LENGTH) {
    throw new ApiError("VALIDATION", "Password must be at least " + MIN_PASSWORD_LENGTH + " characters.");
  }
  if (email === admin.email && (status !== "active" || role !== "admin")) {
    throw new ApiError("VALIDATION", "You can't block yourself or remove your own admin role.");
  }

  const values = {
    email: email,
    first_name: firstName,
    last_name: lastName,
    plan: plan.plan,
    start_date: startDate,
    expiry_date: addMonths_(startDate, plan.months),
    status: status,
    role: role,
  };
  if (password) {
    const salt = newSalt_();
    values.password_hash = hashPassword_(password, salt);
    values.password_salt = salt;
    values.session_id = ""; // a new password logs the user out everywhere
    values.session_expires = "";
  }
  if (status === "blocked") {
    values.session_id = "";
    values.session_expires = "";
  }

  withLock_(function () {
    const existing = findUser_(email);
    if (isNew) {
      if (existing) throw new ApiError("EMAIL_TAKEN", "A user with this email already exists.");
      values.created_at = new Date();
      appendUser_(values);
    } else {
      if (!existing) throw new ApiError("NOT_FOUND", "User not found.");
      updateUserCells_(existing.row, values);
    }
  });

  audit_(admin.email, isNew ? "create user" : "update user", email,
    plan.plan + " from " + formatDate_(startDate) + ", " + status + ", " + role + (password ? ", password set" : ""));
  return { user: publicUser_(findUser_(email)) };
}

/** { token, email } → {}. Logs a user out on every device. */
function adminLogoutUser_(body) {
  const admin = requireSession_(body.token, { admin: true });
  const email = normalizeEmail_(body.email);
  withLock_(function () {
    const user = findUser_(email);
    if (!user) throw new ApiError("NOT_FOUND", "User not found.");
    updateUserCells_(user.row, { session_id: "", session_expires: "" });
  });
  audit_(admin.email, "log out user", email, "");
  return {};
}

// ───────────────────────────── Sessions ─────────────────────────────

/** Checks the token, the one-device rule, the account status and the plan. Returns the user row. */
function requireSession_(token, options) {
  const payload = readToken_(token);
  const user = findUser_(payload.e);
  if (!user) throw new ApiError("SESSION_INVALID", "Please log in again.");
  if (!user.session_id || user.session_id !== payload.s) {
    throw new ApiError("SESSION_REPLACED", "You were logged out because your account signed in on another device.");
  }
  if (asDate_(user.session_expires) < new Date()) throw new ApiError("SESSION_EXPIRED", "Your session ended. Please log in again.");
  checkAccess_(user);
  if (options && options.admin && user.role !== "admin") throw new ApiError("FORBIDDEN", "Only admins can do this.");
  return user;
}

/** Blocked accounts and expired plans can't use the site. Admins don't need a plan. */
function checkAccess_(user) {
  if (user.status === "blocked") throw new ApiError("ACCOUNT_BLOCKED", "Your account is blocked. Contact the site owner.");
  if (user.role === "admin") return;
  const expiry = expiryOf_(user);
  if (!expiry) throw new ApiError("PLAN_EXPIRED", "Your account has no active plan. Contact the site owner.");
  if (endOfDay_(expiry) < new Date()) {
    throw new ApiError("PLAN_EXPIRED", "Your plan expired on " + formatDate_(expiry) + ". Renew it to continue.");
  }
}

/** token = base64url(payload) + "." + base64url(HMAC-SHA256(payload, SESSION_SECRET)) */
function createToken_(payload) {
  const body = Utilities.base64EncodeWebSafe(Utilities.newBlob(JSON.stringify(payload)).getBytes());
  return body + "." + sign_(body);
}

function readToken_(token) {
  const parts = String(token || "").split(".");
  if (parts.length !== 2 || !safeEqual_(sign_(parts[0]), parts[1])) {
    throw new ApiError("SESSION_INVALID", "Please log in again.");
  }
  const payload = JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(parts[0])).getDataAsString());
  if (!payload.x || payload.x < Date.now()) throw new ApiError("SESSION_EXPIRED", "Your session ended. Please log in again.");
  return payload;
}

function sign_(text) {
  const secret = getProperty_("SESSION_SECRET");
  if (!secret) throw new ApiError("NOT_CONFIGURED", "The server is not set up yet. Run \"Set up sheets\" first.");
  return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(text, secret));
}

// ───────────────────────────── Passwords ─────────────────────────────

/** PBKDF2-HMAC-SHA256 (one 32-byte block) with a random salt. Only the hash and the salt are stored. */
function hashPassword_(password, saltBase64) {
  const salt = Utilities.base64Decode(String(saltBase64 || ""));
  const key = Utilities.newBlob(password).getBytes();
  let block = Utilities.computeHmacSha256Signature(salt.concat([0, 0, 0, 1]), key);
  const result = block.slice();
  for (let i = 1; i < PASSWORD_ITERATIONS; i++) {
    block = Utilities.computeHmacSha256Signature(block, key);
    for (let j = 0; j < result.length; j++) result[j] ^= block[j];
  }
  return Utilities.base64Encode(result);
}

function newSalt_() {
  return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Date.now()));
}

/** Compares two strings without stopping at the first difference. */
function safeEqual_(a, b) {
  a = String(a);
  b = String(b);
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

// ───────────────────────────── Sheet access ─────────────────────────────

function usersSheet_() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_USERS);
  if (!sheet) throw new ApiError("NOT_CONFIGURED", "The Users sheet is missing. Run \"Set up sheets\" first.");
  return sheet;
}

/** Every user as an object keyed by header, plus .row (the sheet row number). */
function readUsers_() {
  const values = usersSheet_().getDataRange().getValues();
  const headers = values[0].map(function (h) {
    return String(h).trim();
  });
  const users = [];
  for (let r = 1; r < values.length; r++) {
    if (!values[r][0]) continue;
    const user = { row: r + 1 };
    headers.forEach(function (h, c) {
      user[h] = values[r][c];
    });
    user.email = normalizeEmail_(user.email);
    user.role = String(user.role || "user").trim().toLowerCase();
    user.status = String(user.status || "active").trim().toLowerCase();
    user.plan = String(user.plan || "").trim().toUpperCase();
    users.push(user);
  }
  return users;
}

function findUser_(email) {
  email = normalizeEmail_(email);
  return readUsers_().filter(function (u) {
    return u.email === email;
  })[0];
}

function headerIndex_(sheet) {
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  const index = {};
  headers.forEach(function (h, i) {
    index[String(h).trim()] = i + 1;
  });
  return index;
}

function updateUserCells_(row, values) {
  const sheet = usersSheet_();
  const index = headerIndex_(sheet);
  Object.keys(values).forEach(function (key) {
    if (index[key]) sheet.getRange(row, index[key]).setValue(values[key]);
  });
}

function appendUser_(values) {
  const sheet = usersSheet_();
  const index = headerIndex_(sheet);
  const row = new Array(sheet.getLastColumn()).fill("");
  Object.keys(values).forEach(function (key) {
    if (index[key]) row[index[key] - 1] = values[key];
  });
  sheet.appendRow(row);
}

function readPlans_() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_PLANS);
  const rows = sheet ? sheet.getDataRange().getValues().slice(1) : DEFAULT_PLANS;
  return rows
    .filter(function (r) {
      return r[0] && Number(r[1]) > 0;
    })
    .map(function (r) {
      return { plan: String(r[0]).trim().toUpperCase(), months: Number(r[1]), label: String(r[2] || r[0]) };
    });
}

function planMonths_(planCode) {
  const plan = readPlans_().filter(function (p) {
    return p.plan === planCode;
  })[0];
  return plan ? plan.months : 0;
}

/** The expiry_date cell if it holds a date (lets you extend a plan by hand), otherwise start_date + plan months. */
function expiryOf_(user) {
  const cell = asDate_(user.expiry_date);
  if (cell) return cell;
  const start = asDate_(user.start_date);
  const months = planMonths_(user.plan);
  return start && months ? addMonths_(start, months) : null;
}

function audit_(adminEmail, action, userEmail, details) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_AUDIT);
  if (sheet) sheet.appendRow([new Date(), adminEmail, action, userEmail, details]);
}

function publicUser_(user) {
  const plan = readPlans_().filter(function (p) {
    return p.plan === user.plan;
  })[0];
  const expiry = expiryOf_(user);
  return {
    email: user.email,
    firstName: String(user.first_name || ""),
    lastName: String(user.last_name || ""),
    role: user.role,
    plan: user.plan,
    planLabel: plan ? plan.label : user.plan,
    expiresOn: expiry ? formatDate_(expiry) : "",
    sessionExpiresAt: user.session_expires instanceof Date ? user.session_expires.toISOString() : "",
  };
}

// ───────────────────────────── Small helpers ─────────────────────────────

function ApiError(code, message) {
  this.code = code;
  this.message = message;
}
ApiError.prototype = Object.create(Error.prototype);

function json_(value) {
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
}

function getProperty_(name) {
  return PropertiesService.getScriptProperties().getProperty(name);
}

function withLock_(fn) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    return fn();
  } finally {
    lock.releaseLock();
  }
}

function normalizeEmail_(email) {
  return String(email || "").trim().toLowerCase();
}

function asDate_(value) {
  if (value instanceof Date && !isNaN(value)) return value;
  if (typeof value === "string" && value) return parseDate_(value);
  return null;
}

/** "yyyy-mm-dd" → Date at midnight in the script's time zone. */
function parseDate_(text) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(text || ""));
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return isNaN(date) ? null : date;
}

function formatDate_(date) {
  return date ? Utilities.formatDate(date, Session.getScriptTimeZone(), "yyyy-MM-dd") : "";
}

function endOfDay_(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59);
}

/** Adds months; Jan 31 + 1 month = Feb 28/29 (not Mar 3). */
function addMonths_(date, months) {
  const result = new Date(date.getFullYear(), date.getMonth() + months, 1);
  const lastDay = new Date(result.getFullYear(), result.getMonth() + 1, 0).getDate();
  result.setDate(Math.min(date.getDate(), lastDay));
  return result;
}

// ───────────────────────────── Sheet menu (for you, the owner) ─────────────────────────────

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("CodeConfidence")
    .addItem("1. Set up sheets", "setupSheets")
    .addItem("Set password for selected user", "setPasswordForSelectedUser")
    .addItem("Log out selected user", "logoutSelectedUser")
    .addToUi();
}

/** Creates the Users, Plans and AuditLog tabs (keeps any that exist) and the SESSION_SECRET. Safe to run again. */
function setupSheets() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const ui = SpreadsheetApp.getUi();

  const users = book.getSheetByName(SHEET_USERS) || book.insertSheet(SHEET_USERS);
  if (users.getLastRow() === 0) users.appendRow(USER_HEADERS);
  users.setFrozenRows(1);
  users.getRange(1, 1, 1, USER_HEADERS.length).setFontWeight("bold");
  const index = headerIndex_(users);
  ["start_date", "expiry_date"].forEach(function (h) {
    users.getRange(2, index[h], users.getMaxRows() - 1).setNumberFormat("yyyy-mm-dd");
  });
  users.getRange(2, index.status, users.getMaxRows() - 1).setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(["active", "blocked"], true).build());
  users.getRange(2, index.role, users.getMaxRows() - 1).setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(["user", "admin"], true).build());
  users.getRange(2, index.plan, users.getMaxRows() - 1).setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(DEFAULT_PLANS.map(function (p) {
      return p[0];
    }), true).build());
  // Hide the columns you never need to edit by hand.
  users.hideColumns(index.password_hash, 4);

  const plans = book.getSheetByName(SHEET_PLANS) || book.insertSheet(SHEET_PLANS);
  if (plans.getLastRow() === 0) {
    plans.appendRow(PLAN_HEADERS);
    DEFAULT_PLANS.forEach(function (p) {
      plans.appendRow(p);
    });
    plans.setFrozenRows(1);
    plans.getRange(1, 1, 1, PLAN_HEADERS.length).setFontWeight("bold");
  }

  const audit = book.getSheetByName(SHEET_AUDIT) || book.insertSheet(SHEET_AUDIT);
  if (audit.getLastRow() === 0) {
    audit.appendRow(AUDIT_HEADERS);
    audit.setFrozenRows(1);
    audit.getRange(1, 1, 1, AUDIT_HEADERS.length).setFontWeight("bold");
  }

  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty("SESSION_SECRET")) {
    props.setProperty("SESSION_SECRET", Utilities.base64Encode(Utilities.computeDigest(
      Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Utilities.getUuid() + Date.now())));
  }

  const missingKey = props.getProperty("LESSON_KEY") ? "" : "\n\nStill to do: add LESSON_KEY in Project Settings → Script Properties.";
  ui.alert("Sheets are ready.", "Users, Plans and AuditLog are set up and SESSION_SECRET was created." + missingKey, ui.ButtonSet.OK);
}

/** Select any cell in a user's row in the Users tab, then run this from the CodeConfidence menu. */
function setPasswordForSelectedUser() {
  const ui = SpreadsheetApp.getUi();
  const user = selectedUser_();
  if (!user) return;

  const answer = ui.prompt("Set password for " + user.email, "New password (at least " + MIN_PASSWORD_LENGTH + " characters):", ui.ButtonSet.OK_CANCEL);
  if (answer.getSelectedButton() !== ui.Button.OK) return;
  const password = answer.getResponseText();
  if (password.length < MIN_PASSWORD_LENGTH) {
    ui.alert("Password must be at least " + MIN_PASSWORD_LENGTH + " characters.");
    return;
  }

  const salt = newSalt_();
  const values = { password_hash: hashPassword_(password, salt), password_salt: salt, session_id: "", session_expires: "" };
  const start = asDate_(user.start_date);
  const months = planMonths_(user.plan);
  if (!asDate_(user.expiry_date) && start && months) values.expiry_date = addMonths_(start, months);
  if (!user.created_at) values.created_at = new Date();
  withLock_(function () {
    updateUserCells_(user.row, values);
  });
  audit_(Session.getActiveUser().getEmail() || "sheet owner", "set password (sheet)", user.email, "");
  ui.alert("Password saved for " + user.email + ".");
}

function logoutSelectedUser() {
  const user = selectedUser_();
  if (!user) return;
  withLock_(function () {
    updateUserCells_(user.row, { session_id: "", session_expires: "" });
  });
  audit_(Session.getActiveUser().getEmail() || "sheet owner", "log out user (sheet)", user.email, "");
  SpreadsheetApp.getUi().alert(user.email + " is logged out on every device.");
}

function selectedUser_() {
  const ui = SpreadsheetApp.getUi();
  const sheet = SpreadsheetApp.getActiveSheet();
  const row = sheet.getActiveRange() ? sheet.getActiveRange().getRow() : 0;
  if (sheet.getName() !== SHEET_USERS || row < 2) {
    ui.alert("Open the Users tab and click a cell in the user's row first.");
    return null;
  }
  const user = readUsers_().filter(function (u) {
    return u.row === row;
  })[0];
  if (!user) ui.alert("That row has no email yet. Fill in the email first.");
  return user || null;
}

/**
 * Editing the Users sheet by hand:
 *   pick a plan     → start_date = today (if empty), expiry_date calculated, created_at = now (if empty)
 *   change the date → expiry_date recalculated
 */
function onEdit(e) {
  const sheet = e.range.getSheet();
  if (sheet.getName() !== SHEET_USERS || e.range.getRow() < 2) return;
  const index = headerIndex_(sheet);
  const column = e.range.getColumn();
  if (column !== index.plan && column !== index.start_date) return;
  const row = e.range.getRow();
  const months = planMonths_(String(sheet.getRange(row, index.plan).getValue()).trim().toUpperCase());
  if (!months) return;

  let start = asDate_(sheet.getRange(row, index.start_date).getValue());
  if (!start && column === index.plan) {
    const now = new Date();
    start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    sheet.getRange(row, index.start_date).setValue(start);
  }
  if (!start) return;
  sheet.getRange(row, index.expiry_date).setValue(addMonths_(start, months));

  const created = sheet.getRange(row, index.created_at);
  if (!created.getValue()) created.setValue(new Date());
}
