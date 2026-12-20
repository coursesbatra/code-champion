import { User } from "../models/user.model.js";
import { HttpError } from "../utils/HttpError.js";
import { verifyAccessToken } from "../utils/tokens.js";

/**
 * AUTHENTICATION: "who are you?"
 * Reads "Authorization: Bearer <accessToken>", checks it and loads the user into req.user.
 * The user is loaded from the database, so a deleted user or a changed role takes effect at once.
 */
export async function authenticate(req, res, next) {
  const [scheme, token] = (req.headers.authorization ?? "").split(" ");
  if (scheme !== "Bearer" || !token) throw new HttpError(401, "Not signed in.");

  let payload;
  try {
    payload = verifyAccessToken(token);
  } catch {
    throw new HttpError(401, "Access token is invalid or expired.");
  }

  const user = await User.findById(payload.sub);
  if (!user) throw new HttpError(401, "This account no longer exists.");

  req.user = user;
  next();
}
