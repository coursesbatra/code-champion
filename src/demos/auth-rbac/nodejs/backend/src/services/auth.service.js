import { User } from "../models/user.model.js";
import { HttpError } from "../utils/HttpError.js";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../utils/tokens.js";

/** After register, login or refresh: the user plus a fresh pair of tokens. */
function issueTokens(user) {
  return {
    user,
    accessToken: signAccessToken(user),
    refreshToken: signRefreshToken(user),
  };
}

/** REGISTER: every new account starts with the "user" role. */
export async function register({ name, email, password }) {
  const exists = await User.exists({ email: String(email).toLowerCase().trim() });
  if (exists) throw new HttpError(409, "An account with this email already exists.");

  const user = await User.create({ name, email, password }); // role is not taken from the client
  return issueTokens(user);
}

/** LOGIN: the same message for "no such email" and "wrong password", so attackers can't guess emails. */
export async function login({ email, password }) {
  const user = await User.findOne({ email: email.toLowerCase().trim() }).select("+password +tokenVersion");
  if (!user || !(await user.comparePassword(password))) {
    throw new HttpError(401, "Invalid email or password.");
  }
  return issueTokens(user);
}

/** REFRESH: a valid refresh cookie gives a new access token (and a new refresh token). */
export async function refresh(refreshToken) {
  if (!refreshToken) throw new HttpError(401, "Not signed in.");

  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw new HttpError(401, "Session expired. Please sign in again.");
  }

  const user = await User.findById(payload.sub).select("+tokenVersion");
  if (!user || user.tokenVersion !== payload.version) {
    throw new HttpError(401, "Session expired. Please sign in again.");
  }
  return issueTokens(user);
}

/** LOGOUT: raising tokenVersion cancels every refresh token of this user (all devices). */
export async function logout(refreshToken) {
  if (!refreshToken) return;
  try {
    const { sub } = verifyRefreshToken(refreshToken);
    await User.updateOne({ _id: sub }, { $inc: { tokenVersion: 1 } });
  } catch {
    // Invalid or expired token: nothing to cancel. Logout still succeeds.
  }
}
