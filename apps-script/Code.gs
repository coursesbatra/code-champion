/**
 * CodeConfidence – backend (Google Apps Script + Google Sheet)
 * =============================================================
 * Paste this whole file into Extensions → Apps Script of your Google Sheet (replace everything in Code.gs).
 *
 * The sheet is the database:
 *   Users      one row per user: added by you, or by the website's sign-up form (status "pending" until paid)
 *   Plans      the plans and their prices: 3M (3 months, 4.99), 6M (6 months, 7.99), 1Y (12 months, 9.99)
 *   Discounts  discount codes for the sign-up form (percent or fixed amount, plans, dates, max uses)
 *   Settings   currency, sign-up on/off, and the payment details (UPI ID, QR image, WhatsApp group) of the sign-up form
 *   AuditLog   every change made from the admin panel or the sign-up form
 *   Feedback   feedback and testimonials sent from the website's Feedback page (created with the first message).
 *              Tick "show" on a testimonial to put it on the public Testimonials page (message, name and company)
 *   ProjectIdeas  the public "More Project Ideas" page: category, difficulty, title, description (one idea per row)
 *
 * Read-only views of the Users tab (live formulas, made by "Set up sheets"; edit users in the Users tab):
 *   Pending Users   signed up, waiting for payment (status "pending")
 *   Active Users    status "active" and the plan hasn't ended (admins always)
 *   Expired Users   status "active" but the plan's expiry date has passed
 *   Rejected Users  sign-ups you turned down, e.g. no payment received (status "rejected")
 *
 * Change prices, plans and discount codes right in the sheet: the website reads them on every request.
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

const SHEET_USERS = "Users"
const SHEET_PLANS = "Plans"
const SHEET_AUDIT = "AuditLog"
const SHEET_DISCOUNTS = "Discounts"
const SHEET_SETTINGS = "Settings"
const SHEET_FEEDBACK = "Feedback"
const SHEET_IDEAS = "ProjectIdeas"

/** status: active | pending (signed up, not paid yet) | rejected (sign-up turned down) | blocked */
const STATUSES = ["active", "pending", "rejected", "blocked"]

/** The status tabs: filtered, read-only views of Users. These columns are shown, in this order. */
const STATUS_TAB_COLUMNS = [
    "email",
    "first_name",
    "last_name",
    "phone",
    "plan",
    "start_date",
    "expiry_date",
    "amount_due",
    "discount_code",
    "remarks",
    "about",
    "role",
    "created_at",
    "last_login",
]
const STATUS_TABS = [
    { name: "Pending Users", color: "#2563eb", when: "status = pending" },
    {
        name: "Active Users",
        color: "#16a34a",
        when: "status = active, plan not ended (admins always)",
    },
    {
        name: "Expired Users",
        color: "#d97706",
        when: "status = active, expiry date passed",
    },
    { name: "Rejected Users", color: "#dc2626", when: "status = rejected" },
]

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
    "price", // plan price at sign-up
    "discount_code", // code used at sign-up, if any
    "amount_due", // price after the discount: what the user has to pay
    "phone",
    "remarks", // anything the user wrote on the sign-up form
    "about", // "Tell me about yourself" on the sign-up form: experience, tech stack, company, location, package
]
/** price: empty = the plan is not offered on the sign-up form (you can still give it from the admin panel).
 * original_price: optional, e.g. 2500: shown struck through next to the price. Only when higher than price; nobody pays it. */
const PLAN_HEADERS = ["plan", "months", "label", "price", "original_price"]
const DEFAULT_PLANS = [
    ["3M", 3, "3 months", 4.99],
    ["6M", 6, "6 months", 7.99],
    ["1Y", 12, "1 year", 9.99],
]
/**
 * code         what the user types (not case-sensitive), e.g. WELCOME10
 * type         "percent" (value = 10 means 10% off) or "amount" (value = 2 means 2.00 off)
 * plans        empty = every plan, or a list like "6M, 1Y"
 * starts/ends  optional dates (yyyy-mm-dd); the code works from starts to the end of ends
 * max_uses     empty = unlimited; used counts sign-ups with this code (filled in for you)
 * active       TRUE / FALSE: switch a code off without deleting it
 */
const DISCOUNT_HEADERS = [
    "code",
    "type",
    "value",
    "plans",
    "starts",
    "ends",
    "max_uses",
    "used",
    "active",
]
const DEFAULT_DISCOUNTS = [
    ["WELCOME10", "percent", 10, "", "", "", "", 0, true],
]
const SETTINGS_HEADERS = ["key", "value", "notes"]
const DEFAULT_SETTINGS = [
    [
        "currency",
        "USD",
        "3-letter currency code for every price (USD, EUR, INR…)",
    ],
    ["signup_open", true, "FALSE hides the sign-up form"],
    ["upi_id", "surbhidua20.sd-1@okaxis", "UPI ID shown under the QR code"],
    [
        "payment_qr_url",
        "/payment-qr.png",
        "QR code image: a path on the website (public/ folder) or an https:// link",
    ],
    [
        "whatsapp_link",
        "https://chat.whatsapp.com/CvC7zwWaqKY7bZwGNOTsZx?s=cl&p=a&iam=2",
        "https:// invite link of the WhatsApp group where users send the payment screenshot",
    ],
    [
        "topmate_course",
        "Code Champion",
        'Course sold on Topmate: its buyers can choose "Already bought …" on the sign-up form',
    ],
]
const AUDIT_HEADERS = ["time", "admin", "action", "user", "details"]
/** company and show are for testimonials: show = TRUE puts the message, name and company on the public Testimonials page. */
const FEEDBACK_HEADERS = [
    "time",
    "type",
    "name",
    "email",
    "message",
    "company",
    "show",
]
/** The row order is the order on the website. category is free text: a new name makes a new category. */
const IDEA_HEADERS = ["category", "difficulty", "title", "description"]
const DIFFICULTIES = ["Beginner", "Intermediate", "Advanced"]
const DEFAULT_IDEAS = []
const FEEDBACK_TYPES = ["feedback", "testimonial"]

const USER_SESSION_DAYS = 7 // a login lasts 7 days (never past the plan's expiry)
const ADMIN_SESSION_HOURS = 8 // admins sign in again every 8 hours
const MAX_FAILED_LOGINS = 5 // after 5 wrong passwords…
const LOCK_MINUTES = 15 // …the email is locked for 15 minutes
const PASSWORD_ITERATIONS = 1000 // PBKDF2-HMAC-SHA256 rounds; higher = safer but slower logins
const MIN_PASSWORD_LENGTH = 8
const MAX_REMARKS_LENGTH = 500
const MAX_ABOUT_LENGTH = 1000
const MAX_FEEDBACK_LENGTH = 2000
const MAX_COMPANY_LENGTH = 100
const MAX_IDEA_CATEGORY_LENGTH = 60
const MAX_IDEA_TITLE_LENGTH = 120
const MAX_IDEA_DESCRIPTION_LENGTH = 1000
const MAX_FEEDBACK_PER_HOUR = 10 // each member, against spam
const MAX_SIGNUPS_PER_HOUR = 30 // all sign-ups together, against spam
const MAX_BAD_CODES = 20 // wrong discount codes (everyone together)…
const BAD_CODE_MINUTES = 10 // …per 10 minutes, against guessing codes

// ───────────────────────────── Web app entry points ─────────────────────────────

function doGet() {
    return json_({
        ok: true,
        data: { service: "CodeConfidence API", time: new Date().toISOString() },
    })
}

function doPost(e) {
    try {
        const body = JSON.parse(
            (e && e.postData && e.postData.contents) || "{}",
        )
        const handler = ACTIONS[body.action]
        if (!handler) throw new ApiError("BAD_REQUEST", "Unknown action.")
        return json_({ ok: true, data: handler(body) })
    } catch (err) {
        if (err instanceof ApiError)
            return json_({
                ok: false,
                error: { code: err.code, message: err.message },
            })
        console.error(err && err.stack ? err.stack : err)
        return json_({
            ok: false,
            error: {
                code: "SERVER_ERROR",
                message: "Something went wrong. Please try again.",
            },
        })
    }
}

const ACTIONS = {
    login: login_,
    me: me_,
    logout: logout_,
    changePassword: changePassword_,
    lessonKey: lessonKey_,
    signupOptions: signupOptions_,
    quote: quote_,
    signup: signup_,
    sendFeedback: sendFeedback_,
    testimonials: testimonials_,
    projectIdeas: projectIdeas_,
    adminListUsers: adminListUsers_,
    adminSaveUser: adminSaveUser_,
    adminLogoutUser: adminLogoutUser_,
    adminListFeedback: adminListFeedback_,
    adminSaveTestimonial: adminSaveTestimonial_,
    adminSaveIdea: adminSaveIdea_,
    adminDeleteIdea: adminDeleteIdea_,
}

// ───────────────────────────── User actions ─────────────────────────────

/** { email, password } → { token, user }. Starting a new session logs out the previous device. */
function login_(body) {
    const email = normalizeEmail_(body.email)
    const password = String(body.password || "")
    if (!email || !password)
        throw new ApiError(
            "INVALID_CREDENTIALS",
            "Enter your email and password.",
        )

    const cache = CacheService.getScriptCache()
    const failKey = "fail:" + email
    const failures = Number(cache.get(failKey) || 0)
    if (failures >= MAX_FAILED_LOGINS) {
        throw new ApiError(
            "TOO_MANY_ATTEMPTS",
            "Too many wrong passwords. Try again in " +
                LOCK_MINUTES +
                " minutes.",
        )
    }

    const user = findUser_(email)
    const passwordOk =
        user &&
        user.password_hash &&
        safeEqual_(
            hashPassword_(password, user.password_salt),
            user.password_hash,
        )
    if (!passwordOk) {
        cache.put(failKey, String(failures + 1), LOCK_MINUTES * 60)
        throw new ApiError("INVALID_CREDENTIALS", "Wrong email or password.")
    }
    cache.remove(failKey)
    checkAccess_(user)

    const now = new Date()
    const isAdmin = user.role === "admin"
    let sessionExpires = isAdmin
        ? new Date(now.getTime() + ADMIN_SESSION_HOURS * 3600 * 1000)
        : new Date(now.getTime() + USER_SESSION_DAYS * 24 * 3600 * 1000)
    if (!isAdmin) {
        const planEnd = endOfDay_(expiryOf_(user))
        if (planEnd < sessionExpires) sessionExpires = planEnd
    }

    const sessionId = Utilities.getUuid()
    withLock_(function () {
        updateUserCells_(user.row, {
            session_id: sessionId,
            session_expires: sessionExpires,
            last_login: now,
        })
    })
    user.session_id = sessionId
    user.session_expires = sessionExpires

    return {
        token: createToken_({
            e: email,
            s: sessionId,
            x: sessionExpires.getTime(),
        }),
        user: publicUser_(user),
    }
}

/** { token } → { user }. Called when the website opens, to check the session is still valid. */
function me_(body) {
    return { user: publicUser_(requireSession_(body.token)) }
}

/** { token } → {}. Ends the session on this device. */
function logout_(body) {
    try {
        const user = requireSession_(body.token)
        withLock_(function () {
            updateUserCells_(user.row, { session_id: "", session_expires: "" })
        })
    } catch (err) {
        // Already logged out or expired: nothing to do.
    }
    return {}
}

/** { token } → { key }. The key that decrypts the lessons, only for valid paid sessions. */
function lessonKey_(body) {
    requireSession_(body.token)
    const key = getProperty_("LESSON_KEY")
    if (!key)
        throw new ApiError(
            "NOT_CONFIGURED",
            "The lesson key is not set up yet. Contact the site owner.",
        )
    return { key: key }
}

// ───────────────────────────── Sign-up actions (public) ─────────────────────────────

/**
 * {} → { open, currency, plans: [{ plan, months, label, price, originalPrice }], payment: { upiId, qrUrl, whatsappLink }, courseName }
 * The plans with a price, and where to pay, for the sign-up form.
 */
function signupOptions_() {
    const settings = readSettings_()
    return {
        open: settings.signupOpen,
        currency: settings.currency,
        payment: settings.payment,
        courseName: settings.courseName,
        plans: readPlans_().filter(function (p) {
            return p.price !== null
        }),
    }
}

/** { plan, code? } → { plan, label, price, discount, total, currency, code }. Throws INVALID_CODE for a bad code. */
function quote_(body) {
    return priceQuote_(body.plan, body.code)
}

/**
 * { firstName, lastName, email, phone, password, plan, code?, about, remarks?, courseAccess? } → { email, planLabel, total, currency }
 * courseAccess: true = already bought the course on Topmate: saved with an empty plan and 0 to pay. Check their Topmate
 * payment before activating them.
 * Called when the user presses Confirm on the payment screen. Creates the user with status "pending":
 * they can log in once you set the status to "active" (after checking the payment).
 */
function signup_(body) {
    const settings = readSettings_()
    if (!settings.signupOpen)
        throw new ApiError(
            "SIGNUP_CLOSED",
            "Sign-up is closed right now. Please contact us.",
        )

    const email = normalizeEmail_(body.email)
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
        throw new ApiError("VALIDATION", "Enter a valid email.")
    const firstName = String(body.firstName || "")
        .trim()
        .slice(0, 60)
    const lastName = String(body.lastName || "")
        .trim()
        .slice(0, 60)
    if (!firstName) throw new ApiError("VALIDATION", "First name is required.")
    const phone = normalizePhone_(body.phone)
    if (!phone)
        throw new ApiError(
            "VALIDATION",
            "Enter a valid phone number (with country code, e.g. +91 98765 43210).",
        )
    const remarks = String(body.remarks || "")
        .trim()
        .slice(0, MAX_REMARKS_LENGTH)
    const about = String(body.about || "")
        .trim()
        .slice(0, MAX_ABOUT_LENGTH)
    if (!about)
        throw new ApiError(
            "VALIDATION",
            "Tell me about yourself is required: experience, tech stack, company, location, package.",
        )
    const password = String(body.password || "")
    if (password.length < MIN_PASSWORD_LENGTH) {
        throw new ApiError(
            "VALIDATION",
            "Password must be at least " + MIN_PASSWORD_LENGTH + " characters.",
        )
    }

    const cache = CacheService.getScriptCache()
    const signups = Number(cache.get("signups") || 0)
    if (signups >= MAX_SIGNUPS_PER_HOUR)
        throw new ApiError(
            "TOO_MANY_ATTEMPTS",
            "Too many sign-ups right now. Try again in an hour.",
        )

    const salt = newSalt_()
    const passwordHash = hashPassword_(password, salt)
    let quote
    withLock_(function () {
        if (findUser_(email))
            throw new ApiError(
                "EMAIL_TAKEN",
                "An account with this email already exists. Log in instead.",
            )
        quote =
            body.courseAccess === true
                ? courseAccessQuote_()
                : priceQuote_(body.plan, body.code) // inside the lock, so max_uses can't be passed by two sign-ups at once
        // A Users tab made before the "about" column existed gets it now, so the text isn't lost.
        if (!headerIndex_(usersSheet_()).about)
            ensureHeaders_(usersSheet_(), USER_HEADERS)
        appendUser_({
            email: email,
            first_name: asText_(firstName),
            last_name: asText_(lastName),
            phone: asText_(phone),
            remarks: asText_(remarks),
            about: asText_(about),
            plan: quote.plan,
            start_date: "", // set when you activate the user (admin panel, or status → active in the sheet)
            expiry_date: "",
            status: "pending",
            role: "user",
            password_hash: passwordHash,
            password_salt: salt,
            created_at: new Date(),
            price: quote.price,
            discount_code: quote.code,
            amount_due: quote.total,
        })
        if (quote.code) useDiscount_(quote.code)
    })
    cache.put("signups", String(signups + 1), 3600)

    audit_(
        "website",
        "sign up",
        email,
        body.courseAccess === true
            ? "already bought " +
                  settings.courseName +
                  " on Topmate, waiting for verification"
            : quote.plan +
                  ", " +
                  formatMoney_(quote.total, quote.currency) +
                  (quote.code ? " with code " + quote.code : "") +
                  ", waiting for payment",
    )
    return {
        email: email,
        planLabel: quote.label,
        total: quote.total,
        currency: quote.currency,
    }
}

/** Sign-up of someone who already bought the course on Topmate: no plan and nothing to pay. */
function courseAccessQuote_() {
    return {
        plan: "",
        label: "",
        price: 0,
        discount: 0,
        total: 0,
        currency: readSettings_().currency,
        code: "",
    }
}

/** The price of a plan with an optional discount code. Throws if the plan isn't for sale or the code doesn't apply. */
function priceQuote_(planCode, code) {
    const currency = readSettings_().currency
    const plan = readPlans_().filter(function (p) {
        return (
            p.plan ===
                String(planCode || "")
                    .trim()
                    .toUpperCase() && p.price !== null
        )
    })[0]
    if (!plan) throw new ApiError("VALIDATION", "Choose a plan.")

    const quote = {
        plan: plan.plan,
        label: plan.label,
        price: plan.price,
        discount: 0,
        total: plan.price,
        currency: currency,
        code: "",
    }
    const typed = String(code || "")
        .trim()
        .toUpperCase()
    if (!typed) return quote

    const cache = CacheService.getScriptCache()
    const badCodes = Number(cache.get("badCodes") || 0)
    if (badCodes >= MAX_BAD_CODES) {
        throw new ApiError(
            "TOO_MANY_ATTEMPTS",
            "Too many wrong codes. Try again in " +
                BAD_CODE_MINUTES +
                " minutes.",
        )
    }
    const result = checkDiscount_(typed, plan)
    if (result.error) {
        cache.put("badCodes", String(badCodes + 1), BAD_CODE_MINUTES * 60)
        throw new ApiError("INVALID_CODE", result.error)
    }
    const discount = result.discount
    const off =
        discount.type === "amount"
            ? discount.value
            : (plan.price * discount.value) / 100
    quote.discount = roundMoney_(Math.min(plan.price, off))
    quote.total = roundMoney_(plan.price - quote.discount)
    quote.code = discount.code
    return quote
}

/** { discount } if the code can be used for this plan today, otherwise { error }. */
function checkDiscount_(code, plan) {
    const discount = readDiscounts_().filter(function (d) {
        return d.code === code
    })[0]
    if (!discount || !discount.active)
        return { error: "This discount code is not valid." }
    const now = new Date()
    if (discount.starts && discount.starts > now)
        return { error: "This discount code is not active yet." }
    if (discount.ends && endOfDay_(discount.ends) < now)
        return { error: "This discount code has expired." }
    if (discount.maxUses && discount.used >= discount.maxUses)
        return { error: "This discount code has been fully used." }
    if (discount.plans.length && discount.plans.indexOf(plan.plan) === -1) {
        return {
            error: "This code doesn't apply to the " + plan.label + " plan.",
        }
    }
    if (!(discount.value > 0))
        return { error: "This discount code is not valid." }
    return { discount: discount }
}

/**
 * { email, currentPassword, newPassword } → {}. The email must belong to an account and the current password must
 * match it. Admin passwords can't be changed here (use "Set password for selected user" in the sheet). Works for
 * pending and expired accounts too, not blocked ones. Wrong passwords count towards the same lock as login.
 * Logs the user out on every device and writes "changed password" in the AuditLog.
 * Forgot the current password? The user messages us on WhatsApp and the admin sets a new one.
 */
function changePassword_(body) {
    const email = normalizeEmail_(body.email)
    const currentPassword = String(body.currentPassword || "")
    const newPassword = String(body.newPassword || "")
    if (!email || !currentPassword)
        throw new ApiError(
            "INVALID_CREDENTIALS",
            "Enter your email and current password.",
        )
    if (newPassword.length < MIN_PASSWORD_LENGTH) {
        throw new ApiError(
            "VALIDATION",
            "The new password must be at least " +
                MIN_PASSWORD_LENGTH +
                " characters.",
        )
    }
    if (newPassword === currentPassword)
        throw new ApiError(
            "VALIDATION",
            "The new password must be different from the current one.",
        )

    const cache = CacheService.getScriptCache()
    const failKey = "fail:" + email
    const failures = Number(cache.get(failKey) || 0)
    if (failures >= MAX_FAILED_LOGINS) {
        throw new ApiError(
            "TOO_MANY_ATTEMPTS",
            "Too many wrong passwords. Try again in " +
                LOCK_MINUTES +
                " minutes.",
        )
    }

    const user = findUser_(email)
    const passwordOk =
        user &&
        user.password_hash &&
        safeEqual_(
            hashPassword_(currentPassword, user.password_salt),
            user.password_hash,
        )
    if (!passwordOk) {
        cache.put(failKey, String(failures + 1), LOCK_MINUTES * 60)
        throw new ApiError(
            "INVALID_CREDENTIALS",
            "This email and current password don't match.",
        )
    }
    cache.remove(failKey)
    if (user.role === "admin") {
        throw new ApiError(
            "FORBIDDEN",
            'Admin passwords can\'t be changed here. Use "Set password for selected user" in the sheet.',
        )
    }
    if (user.status === "blocked")
        throw new ApiError(
            "ACCOUNT_BLOCKED",
            "Your account is blocked. Contact the site owner.",
        )

    const salt = newSalt_()
    const hash = hashPassword_(newPassword, salt)
    withLock_(function () {
        updateUserCells_(user.row, {
            password_hash: hash,
            password_salt: salt,
            session_id: "",
            session_expires: "",
        })
    })
    audit_(
        email,
        "changed password",
        email,
        "changed by the user on the website; logged out on every device",
    )
    return {}
}

// ───────────────────────────── Feedback ─────────────────────────────

/**
 * { token, type: "feedback" | "testimonial", message, company? } → {}. Adds a row to the Feedback tab.
 * company is kept for testimonials only. A new testimonial is hidden until an admin shows it.
 * Only for logged-in members: the name and email come from their account.
 */
function sendFeedback_(body) {
    const user = requireSession_(body.token)
    const type = String(body.type || "")
    if (FEEDBACK_TYPES.indexOf(type) === -1)
        throw new ApiError("VALIDATION", "Choose feedback or testimonial.")
    const message = String(body.message || "").trim()
    if (!message) throw new ApiError("VALIDATION", "Write a message first.")
    if (message.length > MAX_FEEDBACK_LENGTH)
        throw new ApiError(
            "VALIDATION",
            "Your message can be at most " +
                MAX_FEEDBACK_LENGTH +
                " characters.",
        )

    const cache = CacheService.getScriptCache()
    const countKey = "feedback:" + user.email
    withLock_(function () {
        const sent = Number(cache.get(countKey) || 0)
        if (sent >= MAX_FEEDBACK_PER_HOUR)
            throw new ApiError(
                "TOO_MANY_ATTEMPTS",
                "Too many messages right now. Try again in an hour.",
            )
        const sheet = feedbackSheet_()
        const index = headerIndex_(sheet)
        const values = {
            time: new Date(),
            type: type,
            name: asText_((user.first_name + " " + user.last_name).trim()),
            email: asText_(user.email),
            message: asText_(message),
        }
        if (type === "testimonial")
            values.company = asText_(cleanCompany_(body.company))
        const row = new Array(sheet.getLastColumn()).fill("")
        Object.keys(values).forEach(function (key) {
            if (index[key]) row[index[key] - 1] = values[key]
        })
        sheet.appendRow(row)
        if (type === "testimonial" && index.show)
            sheet.getRange(sheet.getLastRow(), index.show).insertCheckboxes()
        cache.put(countKey, String(sent + 1), 3600)
    })
    return {}
}

/**
 * {} → { items: [{ name, company, message }] }, newest first. Public: only testimonials with "show" ticked,
 * and never the email.
 */
function testimonials_() {
    const items = readTable_(SHEET_FEEDBACK, FEEDBACK_HEADERS, [])
        .filter(function (r) {
            return (
                isTestimonial_(r.type) &&
                asBoolean_(r.show, false) &&
                String(r.message || "").trim()
            )
        })
        .map(function (r) {
            return {
                name: String(r.name || "").trim(),
                company: String(r.company || "").trim(),
                message: String(r.message).trim(),
            }
        })
        .reverse()
    return { items: items }
}

/** { token } → { items: [{ id, time, type, name, email, message, company, show }] }, newest first. */
function adminListFeedback_(body) {
    requireSession_(body.token, { admin: true })
    const items = readTable_(SHEET_FEEDBACK, FEEDBACK_HEADERS, [])
        .map(function (r, i) {
            return {
                id: i + 2, // the sheet row
                time: isoTime_(r.time),
                type: String(r.type || "")
                    .trim()
                    .toLowerCase(),
                name: String(r.name || ""),
                email: String(r.email || ""),
                message: String(r.message || ""),
                company: String(r.company || ""),
                show: isTestimonial_(r.type) && asBoolean_(r.show, false),
            }
        })
        .filter(function (item) {
            return item.message
        })
        .reverse()
    return { items: items }
}

/**
 * { token, id, time, email, company, show } → {}. Shows or hides a testimonial on the public page and saves its company.
 * time and email must match the row, so rows sorted or deleted in the sheet meanwhile can't publish another message.
 */
function adminSaveTestimonial_(body) {
    const admin = requireSession_(body.token, { admin: true })
    const id = Number(body.id)
    const company = cleanCompany_(body.company)
    const show = body.show === true
    let email = ""
    withLock_(function () {
        const sheet = feedbackSheet_()
        const index = headerIndex_(sheet)
        const row = readTable_(SHEET_FEEDBACK, FEEDBACK_HEADERS, [])[id - 2]
        if (
            !row ||
            !isTestimonial_(row.type) ||
            isoTime_(row.time) !== String(body.time || "") ||
            String(row.email || "") !== String(body.email || "")
        )
            throw new ApiError(
                "NOT_FOUND",
                "The Feedback tab has changed. Press Refresh and try again.",
            )
        email = String(row.email || "")
        sheet.getRange(id, index.company).setValue(asText_(company))
        sheet.getRange(id, index.show).setValue(show)
    })
    audit_(
        admin.email,
        show ? "show testimonial" : "hide testimonial",
        email,
        company ? "company: " + company : "",
    )
    return {}
}

function isTestimonial_(type) {
    return (
        String(type || "")
            .trim()
            .toLowerCase() === "testimonial"
    )
}

function isoTime_(value) {
    return value instanceof Date ? value.toISOString() : ""
}

function cleanCompany_(company) {
    return String(company || "")
        .trim()
        .slice(0, MAX_COMPANY_LENGTH)
}

/**
 * The Feedback tab, created when it is missing, so an existing sheet needs no set-up step.
 * A tab made before the company and show columns existed gets them, with a checkbox for each testimonial.
 */
function feedbackSheet_() {
    const book = SpreadsheetApp.getActiveSpreadsheet()
    const existing = book.getSheetByName(SHEET_FEEDBACK)
    if (existing && existing.getLastRow() > 0) {
        const added = ensureHeaders_(existing, FEEDBACK_HEADERS)
        if (added.indexOf("show") !== -1) {
            const showColumn = headerIndex_(existing).show
            readTable_(SHEET_FEEDBACK, FEEDBACK_HEADERS, []).forEach(
                function (r, i) {
                    if (isTestimonial_(r.type))
                        existing.getRange(i + 2, showColumn).insertCheckboxes()
                },
            )
        }
        return existing
    }
    const sheet = existing || book.insertSheet(SHEET_FEEDBACK)
    ensureHeaders_(sheet, FEEDBACK_HEADERS)
    const index = headerIndex_(sheet)
    sheet
        .getRange(2, index.time, sheet.getMaxRows() - 1)
        .setNumberFormat("yyyy-mm-dd hh:mm")
    sheet.setColumnWidth(index.message, 480)
    sheet.getRange(2, index.message, sheet.getMaxRows() - 1).setWrap(true)
    return sheet
}

// ───────────────────────────── Project ideas ─────────────────────────────

/** {} → { items: [{ id, category, difficulty, title, description }] }, in sheet order. Public. Rows without a title are skipped. */
function projectIdeas_() {
    const items = readTable_(SHEET_IDEAS, IDEA_HEADERS, DEFAULT_IDEAS)
        .map(function (r, i) {
            return {
                id: i + 2, // the sheet row
                category: String(r.category || "").trim() || "Other",
                difficulty: difficultyOf_(r.difficulty),
                title: String(r.title || "").trim(),
                description: String(r.description || "").trim(),
            }
        })
        .filter(function (item) {
            return item.title
        })
    return { items: items }
}

/**
 * { token, original?: { id, title }, idea: { category, difficulty, title, description } } → {}.
 * With original: changes that row. Without: adds a row at the end.
 */
function adminSaveIdea_(body) {
    const admin = requireSession_(body.token, { admin: true })
    const input = body.idea || {}
    const category = String(input.category || "")
        .trim()
        .slice(0, MAX_IDEA_CATEGORY_LENGTH)
    const difficulty = difficultyOf_(input.difficulty)
    const title = String(input.title || "")
        .trim()
        .slice(0, MAX_IDEA_TITLE_LENGTH)
    const description = String(input.description || "")
        .trim()
        .slice(0, MAX_IDEA_DESCRIPTION_LENGTH)
    if (!category || !difficulty || !title || !description)
        throw new ApiError(
            "VALIDATION",
            "Category, difficulty, title and description are required.",
        )

    const values = {
        category: asText_(category),
        difficulty: difficulty,
        title: asText_(title),
        description: asText_(description),
    }
    withLock_(function () {
        const sheet = ideasSheet_()
        const index = headerIndex_(sheet)
        if (body.original) {
            const row = ideaRow_(body.original)
            Object.keys(values).forEach(function (key) {
                sheet.getRange(row, index[key]).setValue(values[key])
            })
            return
        }
        const cells = new Array(sheet.getLastColumn()).fill("")
        Object.keys(values).forEach(function (key) {
            cells[index[key] - 1] = values[key]
        })
        sheet.appendRow(cells)
    })
    audit_(
        admin.email,
        body.original ? "update project idea" : "add project idea",
        "",
        category + ": " + title,
    )
    return {}
}

/** { token, original: { id, title } } → {}. Deletes the row. */
function adminDeleteIdea_(body) {
    const admin = requireSession_(body.token, { admin: true })
    const original = body.original || {}
    withLock_(function () {
        const sheet = ideasSheet_()
        sheet.deleteRow(ideaRow_(original))
    })
    audit_(admin.email, "delete project idea", "", String(original.title || ""))
    return {}
}

/** The row of an idea. The title must still match, so rows moved in the sheet meanwhile aren't changed by mistake. */
function ideaRow_(original) {
    const id = Number(original.id)
    const found = projectIdeas_().items.some(function (item) {
        return item.id === id && item.title === String(original.title || "")
    })
    if (!found)
        throw new ApiError(
            "NOT_FOUND",
            "The ProjectIdeas tab has changed. Press Refresh and try again.",
        )
    return id
}

/** "beginner" → "Beginner"; "" if it isn't one of DIFFICULTIES. */
function difficultyOf_(value) {
    const text = String(value || "")
        .trim()
        .toLowerCase()
    return (
        DIFFICULTIES.filter(function (d) {
            return d.toLowerCase() === text
        })[0] || ""
    )
}

/** The ProjectIdeas tab, created with the default ideas when it is missing. */
function ideasSheet_() {
    const book = SpreadsheetApp.getActiveSpreadsheet()
    const sheet =
        book.getSheetByName(SHEET_IDEAS) || book.insertSheet(SHEET_IDEAS)
    const isNew = sheet.getLastRow() === 0
    ensureHeaders_(sheet, IDEA_HEADERS)
    if (!isNew) return sheet
    DEFAULT_IDEAS.forEach(function (idea) {
        sheet.appendRow(idea)
    })
    const index = headerIndex_(sheet)
    const rows = sheet.getMaxRows() - 1
    sheet
        .getRange(2, index.difficulty, rows)
        .setDataValidation(
            SpreadsheetApp.newDataValidation()
                .requireValueInList(DIFFICULTIES, true)
                .build(),
        )
    sheet.setColumnWidth(index.title, 280)
    sheet.setColumnWidth(index.description, 480)
    sheet.getRange(2, index.description, rows).setWrap(true)
    return sheet
}

// ───────────────────────────── Admin actions ─────────────────────────────

/** { token } → { users, plans }. */
function adminListUsers_(body) {
    requireSession_(body.token, { admin: true })
    const now = new Date()
    const users = readUsers_().map(function (user) {
        const info = publicUser_(user)
        info.status = user.status || "active"
        info.startDate = formatDate_(asDate_(user.start_date))
        info.lastLogin =
            user.last_login instanceof Date ? user.last_login.toISOString() : ""
        info.hasPassword = Boolean(user.password_hash)
        info.signedIn =
            Boolean(user.session_id) && asDate_(user.session_expires) > now
        info.amountDue =
            user.amount_due === "" || user.amount_due === undefined
                ? null
                : Number(user.amount_due)
        info.discountCode = String(user.discount_code || "")
        info.phone = String(user.phone || "")
        info.remarks = String(user.remarks || "")
        info.about = String(user.about || "")
        return info
    })
    return {
        users: users,
        plans: readPlans_(),
        currency: readSettings_().currency,
    }
}

/**
 * { token, isNew, user: { email, firstName, lastName, plan, startDate (yyyy-mm-dd), status, role, password? } }
 * Creates a user (password required) or updates one (password optional: empty keeps the old one).
 */
function adminSaveUser_(body) {
    const admin = requireSession_(body.token, { admin: true })
    const input = body.user || {}
    const isNew = Boolean(body.isNew)

    const email = normalizeEmail_(input.email)
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
        throw new ApiError("VALIDATION", "Enter a valid email.")
    const firstName = String(input.firstName || "").trim()
    const lastName = String(input.lastName || "").trim()
    if (!firstName) throw new ApiError("VALIDATION", "First name is required.")
    const phoneText = String(input.phone || "").trim()
    const phone = phoneText ? normalizePhone_(phoneText) : ""
    if (phoneText && !phone)
        throw new ApiError(
            "VALIDATION",
            "Enter a valid phone number, or leave it empty.",
        )
    const remarks = String(input.remarks || "")
        .trim()
        .slice(0, MAX_REMARKS_LENGTH)

    const plans = readPlans_()
    const plan = plans.filter(function (p) {
        return (
            p.plan ===
            String(input.plan || "")
                .trim()
                .toUpperCase()
        )
    })[0]
    if (!plan)
        throw new ApiError(
            "VALIDATION",
            "Choose a plan (" +
                plans
                    .map(function (p) {
                        return p.plan
                    })
                    .join(", ") +
                ").",
        )

    const startDate = parseDate_(input.startDate)
    if (!startDate)
        throw new ApiError("VALIDATION", "Enter a valid start date.")

    const status =
        STATUSES.indexOf(input.status) !== -1 ? input.status : "active"
    const role = input.role === "admin" ? "admin" : "user"
    const password = String(input.password || "")
    if (isNew && password.length < MIN_PASSWORD_LENGTH) {
        throw new ApiError(
            "VALIDATION",
            "Password must be at least " + MIN_PASSWORD_LENGTH + " characters.",
        )
    }
    if (!isNew && password && password.length < MIN_PASSWORD_LENGTH) {
        throw new ApiError(
            "VALIDATION",
            "Password must be at least " + MIN_PASSWORD_LENGTH + " characters.",
        )
    }
    if (email === admin.email && (status !== "active" || role !== "admin")) {
        throw new ApiError(
            "VALIDATION",
            "You can't block yourself or remove your own admin role.",
        )
    }

    const values = {
        email: email,
        first_name: asText_(firstName),
        last_name: asText_(lastName),
        phone: asText_(phone),
        remarks: asText_(remarks),
        plan: plan.plan,
        start_date: startDate,
        expiry_date: addMonths_(startDate, plan.months),
        status: status,
        role: role,
    }
    if (password) {
        const salt = newSalt_()
        values.password_hash = hashPassword_(password, salt)
        values.password_salt = salt
        values.session_id = "" // a new password logs the user out everywhere
        values.session_expires = ""
    }
    if (status !== "active") {
        values.session_id = ""
        values.session_expires = ""
    }

    withLock_(function () {
        const existing = findUser_(email)
        if (isNew) {
            if (existing)
                throw new ApiError(
                    "EMAIL_TAKEN",
                    "A user with this email already exists.",
                )
            values.created_at = new Date()
            appendUser_(values)
        } else {
            if (!existing) throw new ApiError("NOT_FOUND", "User not found.")
            updateUserCells_(existing.row, values)
        }
    })

    audit_(
        admin.email,
        isNew ? "create user" : "update user",
        email,
        plan.plan +
            " from " +
            formatDate_(startDate) +
            ", " +
            status +
            ", " +
            role +
            (password ? ", password set" : ""),
    )
    return { user: publicUser_(findUser_(email)) }
}

/** { token, email } → {}. Logs a user out on every device. */
function adminLogoutUser_(body) {
    const admin = requireSession_(body.token, { admin: true })
    const email = normalizeEmail_(body.email)
    withLock_(function () {
        const user = findUser_(email)
        if (!user) throw new ApiError("NOT_FOUND", "User not found.")
        updateUserCells_(user.row, { session_id: "", session_expires: "" })
    })
    audit_(admin.email, "log out user", email, "")
    return {}
}

// ───────────────────────────── Sessions ─────────────────────────────

/** Checks the token, the one-device rule, the account status and the plan. Returns the user row. */
function requireSession_(token, options) {
    const payload = readToken_(token)
    const user = findUser_(payload.e)
    if (!user) throw new ApiError("SESSION_INVALID", "Please log in again.")
    if (!user.session_id || user.session_id !== payload.s) {
        throw new ApiError(
            "SESSION_REPLACED",
            "You were logged out because your account signed in on another device.",
        )
    }
    if (asDate_(user.session_expires) < new Date())
        throw new ApiError(
            "SESSION_EXPIRED",
            "Your session ended. Please log in again.",
        )
    checkAccess_(user)
    if (options && options.admin && user.role !== "admin")
        throw new ApiError("FORBIDDEN", "Only admins can do this.")
    return user
}

/** Blocked accounts and expired plans can't use the site. Admins don't need a plan. */
function checkAccess_(user) {
    if (user.status === "blocked")
        throw new ApiError(
            "ACCOUNT_BLOCKED",
            "Your account is blocked. Contact the site owner.",
        )
    if (user.status === "pending") {
        throw new ApiError(
            "PAYMENT_PENDING",
            "Your account is waiting for payment. You can log in as soon as it is activated.",
        )
    }
    if (user.status === "rejected") {
        throw new ApiError(
            "ACCOUNT_REJECTED",
            "Your sign-up was not approved. Please contact us on WhatsApp.",
        )
    }
    if (user.role === "admin") return
    const expiry = expiryOf_(user)
    if (!expiry)
        throw new ApiError(
            "PLAN_EXPIRED",
            "Your account has no active plan. Contact the site owner.",
        )
    if (endOfDay_(expiry) < new Date()) {
        throw new ApiError(
            "PLAN_EXPIRED",
            "Your plan expired on " +
                formatDate_(expiry) +
                ". Renew it to continue.",
        )
    }
}

/** token = base64url(payload) + "." + base64url(HMAC-SHA256(payload, SESSION_SECRET)) */
function createToken_(payload) {
    const body = Utilities.base64EncodeWebSafe(
        Utilities.newBlob(JSON.stringify(payload)).getBytes(),
    )
    return body + "." + sign_(body)
}

function readToken_(token) {
    const parts = String(token || "").split(".")
    if (parts.length !== 2 || !safeEqual_(sign_(parts[0]), parts[1])) {
        throw new ApiError("SESSION_INVALID", "Please log in again.")
    }
    const payload = JSON.parse(
        Utilities.newBlob(
            Utilities.base64DecodeWebSafe(parts[0]),
        ).getDataAsString(),
    )
    if (!payload.x || payload.x < Date.now())
        throw new ApiError(
            "SESSION_EXPIRED",
            "Your session ended. Please log in again.",
        )
    return payload
}

function sign_(text) {
    const secret = getProperty_("SESSION_SECRET")
    if (!secret)
        throw new ApiError(
            "NOT_CONFIGURED",
            'The server is not set up yet. Run "Set up sheets" first.',
        )
    return Utilities.base64EncodeWebSafe(
        Utilities.computeHmacSha256Signature(text, secret),
    )
}

// ───────────────────────────── Passwords ─────────────────────────────

/** PBKDF2-HMAC-SHA256 (one 32-byte block) with a random salt. Only the hash and the salt are stored. */
function hashPassword_(password, saltBase64) {
    const salt = Utilities.base64Decode(String(saltBase64 || ""))
    const key = Utilities.newBlob(password).getBytes()
    let block = Utilities.computeHmacSha256Signature(
        salt.concat([0, 0, 0, 1]),
        key,
    )
    const result = block.slice()
    for (let i = 1; i < PASSWORD_ITERATIONS; i++) {
        block = Utilities.computeHmacSha256Signature(block, key)
        for (let j = 0; j < result.length; j++) result[j] ^= block[j]
    }
    return Utilities.base64Encode(result)
}

function newSalt_() {
    return Utilities.base64Encode(
        Utilities.computeDigest(
            Utilities.DigestAlgorithm.SHA_256,
            Utilities.getUuid() + Date.now(),
        ),
    )
}

/** Compares two strings without stopping at the first difference. */
function safeEqual_(a, b) {
    a = String(a)
    b = String(b)
    let diff = a.length ^ b.length
    for (let i = 0; i < Math.max(a.length, b.length); i++)
        diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0)
    return diff === 0
}

// ───────────────────────────── Sheet access ─────────────────────────────

function usersSheet_() {
    const sheet =
        SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_USERS)
    if (!sheet)
        throw new ApiError(
            "NOT_CONFIGURED",
            'The Users sheet is missing. Run "Set up sheets" first.',
        )
    return sheet
}

/** Every user as an object keyed by header, plus .row (the sheet row number). */
function readUsers_() {
    const values = usersSheet_().getDataRange().getValues()
    const headers = values[0].map(function (h) {
        return String(h).trim()
    })
    const users = []
    for (let r = 1; r < values.length; r++) {
        if (!values[r][0]) continue
        const user = { row: r + 1 }
        headers.forEach(function (h, c) {
            user[h] = values[r][c]
        })
        user.email = normalizeEmail_(user.email)
        user.role = String(user.role || "user")
            .trim()
            .toLowerCase()
        user.status = String(user.status || "active")
            .trim()
            .toLowerCase()
        user.plan = String(user.plan || "")
            .trim()
            .toUpperCase()
        users.push(user)
    }
    return users
}

function findUser_(email) {
    email = normalizeEmail_(email)
    return readUsers_().filter(function (u) {
        return u.email === email
    })[0]
}

function headerIndex_(sheet) {
    const headers = sheet
        .getRange(1, 1, 1, sheet.getLastColumn())
        .getValues()[0]
    const index = {}
    headers.forEach(function (h, i) {
        index[String(h).trim()] = i + 1
    })
    return index
}

function updateUserCells_(row, values) {
    const sheet = usersSheet_()
    const index = headerIndex_(sheet)
    Object.keys(values).forEach(function (key) {
        if (index[key]) sheet.getRange(row, index[key]).setValue(values[key])
    })
}

function appendUser_(values) {
    const sheet = usersSheet_()
    const index = headerIndex_(sheet)
    const row = new Array(sheet.getLastColumn()).fill("")
    Object.keys(values).forEach(function (key) {
        if (index[key]) row[index[key] - 1] = values[key]
    })
    sheet.appendRow(row)
}

/** The rows of a tab as objects keyed by the (lower-case) header. Columns can be in any order. */
function readTable_(sheetName, defaultHeaders, defaultRows) {
    const sheet =
        SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName)
    const values =
        sheet && sheet.getLastRow() > 0
            ? sheet.getDataRange().getValues()
            : [defaultHeaders].concat(defaultRows)
    const headers = values[0].map(function (h) {
        return String(h).trim().toLowerCase()
    })
    return values.slice(1).map(function (r) {
        const row = {}
        headers.forEach(function (h, c) {
            row[h] = r[c]
        })
        return row
    })
}

/** [{ plan, months, label, price, originalPrice }]; originalPrice is null unless higher than price. price is null when the cell is empty (not sold on the sign-up form). */
function readPlans_() {
    return readTable_(SHEET_PLANS, PLAN_HEADERS, DEFAULT_PLANS)
        .filter(function (r) {
            return r.plan && Number(r.months) > 0
        })
        .map(function (r) {
            const price =
                r.price === "" ||
                r.price === undefined ||
                isNaN(Number(r.price))
                    ? null
                    : roundMoney_(Number(r.price))
            return {
                plan: String(r.plan).trim().toUpperCase(),
                months: Number(r.months),
                label: String(r.label || r.plan),
                price: price !== null && price >= 0 ? price : null,
                originalPrice:
                    price !== null && Number(r.original_price) > price
                        ? roundMoney_(Number(r.original_price))
                        : null,
            }
        })
}

function readDiscounts_() {
    return readTable_(SHEET_DISCOUNTS, DISCOUNT_HEADERS, [])
        .filter(function (r) {
            return r.code
        })
        .map(function (r) {
            return {
                code: String(r.code).trim().toUpperCase(),
                type:
                    String(r.type || "percent")
                        .trim()
                        .toLowerCase() === "amount"
                        ? "amount"
                        : "percent",
                value: Number(r.value) || 0,
                plans: String(r.plans || "")
                    .split(/[\s,;]+/)
                    .filter(String)
                    .map(function (p) {
                        return p.toUpperCase()
                    }),
                starts: asDate_(r.starts),
                ends: asDate_(r.ends),
                maxUses: Number(r.max_uses) || 0,
                used: Number(r.used) || 0,
                active: asBoolean_(r.active, true),
            }
        })
}

/** Adds 1 to the "used" cell of a discount code. Call inside withLock_. */
function useDiscount_(code) {
    const sheet =
        SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_DISCOUNTS)
    if (!sheet) return
    const index = headerIndex_(sheet)
    if (!index.code || !index.used) return
    const codes = sheet
        .getRange(1, index.code, sheet.getLastRow(), 1)
        .getValues()
    for (let r = 1; r < codes.length; r++) {
        if (String(codes[r][0]).trim().toUpperCase() === code) {
            const cell = sheet.getRange(r + 1, index.used)
            cell.setValue((Number(cell.getValue()) || 0) + 1)
            return
        }
    }
}

/** { currency, signupOpen, courseName, payment: { upiId, qrUrl, whatsappLink } } from the Settings tab (key / value rows). */
function readSettings_() {
    const values = {}
    readTable_(SHEET_SETTINGS, SETTINGS_HEADERS, DEFAULT_SETTINGS).forEach(
        function (r) {
            if (r.key) values[String(r.key).trim().toLowerCase()] = r.value
        },
    )
    const defaults = {}
    DEFAULT_SETTINGS.forEach(function (r) {
        defaults[r[0]] = r[1]
    })
    const get = function (key) {
        return values[key] === undefined || values[key] === ""
            ? defaults[key]
            : values[key]
    }
    return {
        currency: String(get("currency")).trim().toUpperCase(),
        signupOpen: asBoolean_(get("signup_open"), true),
        courseName: String(get("topmate_course")).trim(),
        payment: {
            upiId: String(get("upi_id") || "").trim(),
            qrUrl: String(get("payment_qr_url") || "").trim(),
            whatsappLink: String(get("whatsapp_link") || "").trim(),
        },
    }
}

function planMonths_(planCode) {
    const plan = readPlans_().filter(function (p) {
        return p.plan === planCode
    })[0]
    return plan ? plan.months : 0
}

/** The expiry_date cell if it holds a date (lets you extend a plan by hand), otherwise start_date + plan months. */
function expiryOf_(user) {
    const cell = asDate_(user.expiry_date)
    if (cell) return cell
    const start = asDate_(user.start_date)
    const months = planMonths_(user.plan)
    return start && months ? addMonths_(start, months) : null
}

function audit_(adminEmail, action, userEmail, details) {
    const sheet =
        SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_AUDIT)
    if (sheet)
        sheet.appendRow([new Date(), adminEmail, action, userEmail, details])
}

function publicUser_(user) {
    const plan = readPlans_().filter(function (p) {
        return p.plan === user.plan
    })[0]
    const expiry = expiryOf_(user)
    return {
        email: user.email,
        firstName: String(user.first_name || ""),
        lastName: String(user.last_name || ""),
        role: user.role,
        plan: user.plan,
        planLabel: plan ? plan.label : user.plan,
        expiresOn: expiry ? formatDate_(expiry) : "",
        sessionExpiresAt:
            user.session_expires instanceof Date
                ? user.session_expires.toISOString()
                : "",
    }
}

// ───────────────────────────── Small helpers ─────────────────────────────

function ApiError(code, message) {
    this.code = code
    this.message = message
}
ApiError.prototype = Object.create(Error.prototype)

function json_(value) {
    return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(
        ContentService.MimeType.JSON,
    )
}

function getProperty_(name) {
    return PropertiesService.getScriptProperties().getProperty(name)
}

function withLock_(fn) {
    const lock = LockService.getScriptLock()
    lock.waitLock(10000)
    try {
        return fn()
    } finally {
        lock.releaseLock()
    }
}

function roundMoney_(value) {
    return Math.round(value * 100) / 100
}

function formatMoney_(value, currency) {
    return currency + " " + Number(value).toFixed(2)
}

/** TRUE / FALSE checkboxes, or text like "yes", "no", "false", "0". Empty → fallback. */
function asBoolean_(value, fallback) {
    if (value === "" || value === null || value === undefined) return fallback
    if (typeof value === "boolean") return value
    return (
        ["false", "no", "0", "off"].indexOf(
            String(value).trim().toLowerCase(),
        ) === -1
    )
}

/** "+91 98765-43210" → "+919876543210"; "" if it doesn't look like a phone number. */
function normalizePhone_(phone) {
    const compact = String(phone || "").replace(/[\s().-]/g, "")
    return /^\+?[0-9]{7,15}$/.test(compact) ? compact : ""
}

/**
 * Text typed by a visitor, stored as plain text: a leading ' stops Sheets from reading "+91…" as a number
 * or "=…" as a formula. The ' isn't part of the cell's value.
 */
function asText_(value) {
    return value ? "'" + value : ""
}

function normalizeEmail_(email) {
    return String(email || "")
        .trim()
        .toLowerCase()
}

function asDate_(value) {
    if (value instanceof Date && !isNaN(value)) return value
    if (typeof value === "string" && value) return parseDate_(value)
    return null
}

/** "yyyy-mm-dd" → Date at midnight in the script's time zone. */
function parseDate_(text) {
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(text || ""))
    if (!match) return null
    const date = new Date(
        Number(match[1]),
        Number(match[2]) - 1,
        Number(match[3]),
    )
    return isNaN(date) ? null : date
}

function formatDate_(date) {
    return date
        ? Utilities.formatDate(date, Session.getScriptTimeZone(), "yyyy-MM-dd")
        : ""
}

function endOfDay_(date) {
    return new Date(
        date.getFullYear(),
        date.getMonth(),
        date.getDate(),
        23,
        59,
        59,
    )
}

/** Adds months; Jan 31 + 1 month = Feb 28/29 (not Mar 3). */
function addMonths_(date, months) {
    const result = new Date(date.getFullYear(), date.getMonth() + months, 1)
    const lastDay = new Date(
        result.getFullYear(),
        result.getMonth() + 1,
        0,
    ).getDate()
    result.setDate(Math.min(date.getDate(), lastDay))
    return result
}

// ───────────────────────────── Sheet menu (for you, the owner) ─────────────────────────────

function onOpen() {
    SpreadsheetApp.getUi()
        .createMenu("CodeConfidence")
        .addItem("1. Set up sheets", "setupSheets")
        .addItem("Set password for selected user", "setPasswordForSelectedUser")
        .addItem("Log out selected user", "logoutSelectedUser")
        .addToUi()
}

/** Creates the Users, Plans, AuditLog, Feedback… tabs (keeps any that exist) and the SESSION_SECRET. Safe to run again. */
function setupSheets() {
    const book = SpreadsheetApp.getActiveSpreadsheet()
    const ui = SpreadsheetApp.getUi()

    const users =
        book.getSheetByName(SHEET_USERS) || book.insertSheet(SHEET_USERS)
    ensureHeaders_(users, USER_HEADERS)
    const index = headerIndex_(users)
    ;["start_date", "expiry_date"].forEach(function (h) {
        users
            .getRange(2, index[h], users.getMaxRows() - 1)
            .setNumberFormat("yyyy-mm-dd")
    })
    users
        .getRange(2, index.status, users.getMaxRows() - 1)
        .setDataValidation(
            SpreadsheetApp.newDataValidation()
                .requireValueInList(STATUSES, true)
                .build(),
        )
    users
        .getRange(2, index.role, users.getMaxRows() - 1)
        .setDataValidation(
            SpreadsheetApp.newDataValidation()
                .requireValueInList(["user", "admin"], true)
                .build(),
        )
    users.getRange(2, index.plan, users.getMaxRows() - 1).setDataValidation(
        SpreadsheetApp.newDataValidation()
            .requireValueInList(
                DEFAULT_PLANS.map(function (p) {
                    return p[0]
                }),
                true,
            )
            .build(),
    )
    // Hide the columns you never need to edit by hand.
    users.hideColumns(index.password_hash, 4)
    ;["price", "amount_due"].forEach(function (h) {
        users
            .getRange(2, index[h], users.getMaxRows() - 1)
            .setNumberFormat("0.00")
    })

    // Plans: an older sheet without a price column gets one, with the default prices filled in.
    const plans =
        book.getSheetByName(SHEET_PLANS) || book.insertSheet(SHEET_PLANS)
    const newPlansTab = plans.getLastRow() === 0
    const addedPlanColumns = ensureHeaders_(plans, PLAN_HEADERS)
    if (newPlansTab) {
        DEFAULT_PLANS.forEach(function (p) {
            plans.appendRow(p)
        })
    } else if (addedPlanColumns.indexOf("price") !== -1) {
        const planIndex = headerIndex_(plans)
        const codes = plans
            .getRange(1, planIndex.plan, plans.getLastRow(), 1)
            .getValues()
        for (let r = 1; r < codes.length; r++) {
            const known = DEFAULT_PLANS.filter(function (p) {
                return p[0] === String(codes[r][0]).trim().toUpperCase()
            })[0]
            if (known) plans.getRange(r + 1, planIndex.price).setValue(known[3])
        }
    }
    ;["price", "original_price"].forEach(function (h) {
        plans
            .getRange(2, headerIndex_(plans)[h], plans.getMaxRows() - 1)
            .setNumberFormat("0.00")
    })

    const discounts =
        book.getSheetByName(SHEET_DISCOUNTS) ||
        book.insertSheet(SHEET_DISCOUNTS)
    const newDiscountsTab = discounts.getLastRow() === 0
    ensureHeaders_(discounts, DISCOUNT_HEADERS)
    if (newDiscountsTab) {
        DEFAULT_DISCOUNTS.forEach(function (d) {
            discounts.appendRow(d)
        })
    }
    const discountIndex = headerIndex_(discounts)
    discounts
        .getRange(2, discountIndex.type, discounts.getMaxRows() - 1)
        .setDataValidation(
            SpreadsheetApp.newDataValidation()
                .requireValueInList(["percent", "amount"], true)
                .build(),
        )
    // Only rows with a code: checkboxes in empty rows would count as data and push new rows to the bottom.
    if (discounts.getLastRow() > 1)
        discounts
            .getRange(2, discountIndex.active, discounts.getLastRow() - 1)
            .insertCheckboxes()
    ;["starts", "ends"].forEach(function (h) {
        discounts
            .getRange(2, discountIndex[h], discounts.getMaxRows() - 1)
            .setNumberFormat("yyyy-mm-dd")
    })

    const settings =
        book.getSheetByName(SHEET_SETTINGS) || book.insertSheet(SHEET_SETTINGS)
    ensureHeaders_(settings, SETTINGS_HEADERS)
    const settingKeys = settings
        .getRange(1, 1, settings.getLastRow(), 1)
        .getValues()
        .map(function (r) {
            return String(r[0]).trim().toLowerCase()
        })
    DEFAULT_SETTINGS.forEach(function (s) {
        if (settingKeys.indexOf(s[0]) === -1) settings.appendRow(s)
    })

    const audit =
        book.getSheetByName(SHEET_AUDIT) || book.insertSheet(SHEET_AUDIT)
    if (audit.getLastRow() === 0) {
        audit.appendRow(AUDIT_HEADERS)
        audit.setFrozenRows(1)
        audit.getRange(1, 1, 1, AUDIT_HEADERS.length).setFontWeight("bold")
    }

    feedbackSheet_()
    ideasSheet_()
    setupStatusTabs_(book, users)

    const props = PropertiesService.getScriptProperties()
    if (!props.getProperty("SESSION_SECRET")) {
        props.setProperty(
            "SESSION_SECRET",
            Utilities.base64Encode(
                Utilities.computeDigest(
                    Utilities.DigestAlgorithm.SHA_256,
                    Utilities.getUuid() + Utilities.getUuid() + Date.now(),
                ),
            ),
        )
    }

    const missingKey = props.getProperty("LESSON_KEY")
        ? ""
        : "\n\nStill to do: add LESSON_KEY in Project Settings → Script Properties."
    ui.alert(
        "Sheets are ready.",
        "Users, Plans, Discounts, Settings, AuditLog, Feedback, ProjectIdeas and the Pending / Active / Expired / " +
            "Rejected Users tabs are set up and SESSION_SECRET was created." +
            missingKey,
        ui.ButtonSet.OK,
    )
}

/**
 * Pending / Active / Expired / Rejected Users: one FILTER formula each, reading the Users tab, so they are always
 * up to date (Expired changes by itself as days pass). Run "Set up sheets" again if you add or move Users columns.
 */
function setupStatusTabs_(book, users) {
    const index = headerIndex_(users)
    const lastColumn = columnLetter_(users.getLastColumn())
    const col = function (header) {
        return (
            "Users!" +
            columnLetter_(index[header]) +
            "2:" +
            columnLetter_(index[header])
        )
    }
    const status = "LOWER(TRIM(" + col("status") + "))"
    const role = "LOWER(TRIM(" + col("role") + "))"
    const isAdmin = "(" + role + '="admin")'
    const notAdmin = "(" + role + '<>"admin")'
    const expiry = col("expiry_date")
    const hasEmail = "(" + col("email") + '<>"")'
    const conditions = {
        "Pending Users": hasEmail + "*(" + status + '="pending")',
        "Rejected Users": hasEmail + "*(" + status + '="rejected")',
        "Active Users":
            hasEmail +
            "*(" +
            status +
            '="active")*((' +
            isAdmin +
            "+(" +
            expiry +
            ">=TODAY()))>0)",
        "Expired Users":
            hasEmail +
            "*(" +
            status +
            '="active")*' +
            notAdmin +
            "*(" +
            expiry +
            '<>"")*(' +
            expiry +
            "<TODAY())",
    }
    const columns = STATUS_TAB_COLUMNS.filter(function (h) {
        return index[h]
    })
    const picks = columns
        .map(function (h) {
            return index[h]
        })
        .join(",")

    STATUS_TABS.forEach(function (tab) {
        const sheet =
            book.getSheetByName(tab.name) || book.insertSheet(tab.name)
        sheet.clear()
        sheet
            .getRange(1, 1, 1, columns.length)
            .setValues([columns])
            .setFontWeight("bold")
        sheet.setFrozenRows(1)
        sheet.setTabColor(tab.color)
        sheet
            .getRange("A1")
            .setNote(
                "Read-only view of the Users tab (" +
                    tab.when +
                    "). Edit users in the Users tab " +
                    "or the admin panel; this tab updates by itself.",
            )
        sheet
            .getRange("A2")
            .setFormula(
                "=IFERROR(CHOOSECOLS(FILTER(Users!A2:" +
                    lastColumn +
                    ", " +
                    conditions[tab.name] +
                    "), " +
                    picks +
                    '), "No users")',
            )
        columns.forEach(function (h, i) {
            const range = sheet.getRange(2, i + 1, sheet.getMaxRows() - 1)
            if (h === "start_date" || h === "expiry_date")
                range.setNumberFormat("yyyy-mm-dd")
            else if (h === "created_at" || h === "last_login")
                range.setNumberFormat("yyyy-mm-dd hh:mm")
            else if (h === "amount_due") range.setNumberFormat("0.00")
        })
        sheet.autoResizeColumns(1, columns.length)
    })
}

/** 1 → "A", 27 → "AA". */
function columnLetter_(column) {
    let letters = ""
    while (column > 0) {
        const rest = (column - 1) % 26
        letters = String.fromCharCode(65 + rest) + letters
        column = Math.floor((column - 1) / 26)
    }
    return letters
}

/** Writes the header row of an empty tab, or adds the missing headers at the end. Returns the headers added. */
function ensureHeaders_(sheet, headers) {
    const existing =
        sheet.getLastRow() === 0
            ? []
            : sheet
                  .getRange(1, 1, 1, sheet.getLastColumn())
                  .getValues()[0]
                  .map(function (h) {
                      return String(h).trim()
                  })
    const missing = headers.filter(function (h) {
        return existing.indexOf(h) === -1
    })
    if (missing.length)
        sheet
            .getRange(1, existing.length + 1, 1, missing.length)
            .setValues([missing])
    sheet.setFrozenRows(1)
    sheet.getRange(1, 1, 1, sheet.getLastColumn()).setFontWeight("bold")
    return missing
}

/** Select any cell in a user's row in the Users tab, then run this from the CodeConfidence menu. */
function setPasswordForSelectedUser() {
    const ui = SpreadsheetApp.getUi()
    const user = selectedUser_()
    if (!user) return

    const answer = ui.prompt(
        "Set password for " + user.email,
        "New password (at least " + MIN_PASSWORD_LENGTH + " characters):",
        ui.ButtonSet.OK_CANCEL,
    )
    if (answer.getSelectedButton() !== ui.Button.OK) return
    const password = answer.getResponseText()
    if (password.length < MIN_PASSWORD_LENGTH) {
        ui.alert(
            "Password must be at least " + MIN_PASSWORD_LENGTH + " characters.",
        )
        return
    }

    const salt = newSalt_()
    const values = {
        password_hash: hashPassword_(password, salt),
        password_salt: salt,
        session_id: "",
        session_expires: "",
    }
    const start = asDate_(user.start_date)
    const months = planMonths_(user.plan)
    if (!asDate_(user.expiry_date) && start && months)
        values.expiry_date = addMonths_(start, months)
    if (!user.created_at) values.created_at = new Date()
    withLock_(function () {
        updateUserCells_(user.row, values)
    })
    audit_(
        Session.getActiveUser().getEmail() || "sheet owner",
        "set password (sheet)",
        user.email,
        "",
    )
    ui.alert("Password saved for " + user.email + ".")
}

function logoutSelectedUser() {
    const user = selectedUser_()
    if (!user) return
    withLock_(function () {
        updateUserCells_(user.row, { session_id: "", session_expires: "" })
    })
    audit_(
        Session.getActiveUser().getEmail() || "sheet owner",
        "log out user (sheet)",
        user.email,
        "",
    )
    SpreadsheetApp.getUi().alert(user.email + " is logged out on every device.")
}

function selectedUser_() {
    const ui = SpreadsheetApp.getUi()
    const sheet = SpreadsheetApp.getActiveSheet()
    const row = sheet.getActiveRange() ? sheet.getActiveRange().getRow() : 0
    if (sheet.getName() !== SHEET_USERS || row < 2) {
        ui.alert("Open the Users tab and click a cell in the user's row first.")
        return null
    }
    const user = readUsers_().filter(function (u) {
        return u.row === row
    })[0]
    if (!user) ui.alert("That row has no email yet. Fill in the email first.")
    return user || null
}

/**
 * Editing the Users sheet by hand:
 *   pick a plan     → start_date = today (if empty), expiry_date calculated, created_at = now (if empty)
 *   change the date → expiry_date recalculated
 *   status → active  → start_date = today (if empty, e.g. a user who signed up and just paid), expiry_date calculated;
 *                      no plan yet (bought the course on Topmate) → gets the first plan of the Plans tab
 */
function onEdit(e) {
    const sheet = e.range.getSheet()
    if (sheet.getName() !== SHEET_USERS || e.range.getRow() < 2) return
    const index = headerIndex_(sheet)
    const column = e.range.getColumn()
    const activated =
        column === index.status &&
        String(e.range.getValue()).trim().toLowerCase() === "active"
    if (column !== index.plan && column !== index.start_date && !activated)
        return
    const row = e.range.getRow()
    let plan = String(sheet.getRange(row, index.plan).getValue())
        .trim()
        .toUpperCase()
    if (!plan && activated) {
        const first = readPlans_()[0]
        if (first) {
            plan = first.plan
            sheet.getRange(row, index.plan).setValue(plan)
        }
    }
    const months = planMonths_(plan)
    if (!months) return

    let start = asDate_(sheet.getRange(row, index.start_date).getValue())
    if (!start && (column === index.plan || activated)) {
        const now = new Date()
        start = new Date(now.getFullYear(), now.getMonth(), now.getDate())
        sheet.getRange(row, index.start_date).setValue(start)
    }
    if (!start) return
    sheet.getRange(row, index.expiry_date).setValue(addMonths_(start, months))

    const created = sheet.getRange(row, index.created_at)
    if (!created.getValue()) created.setValue(new Date())
}
