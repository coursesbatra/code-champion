import { can } from "../config/roles.js";
import { HttpError } from "../utils/HttpError.js";

/**
 * AUTHORIZATION: "are you allowed to do this?"
 * Always runs after authenticate. Usage: router.get("/", authorize(PERMISSIONS.USERS_READ), handler)
 *   401 = we don't know who you are, 403 = we know who you are, but you're not allowed.
 */
export function authorize(...permissions) {
  return (req, res, next) => {
    if (!req.user) throw new HttpError(401, "Not signed in.");

    const allowed = permissions.every((permission) => can(req.user.role, permission));
    if (!allowed) throw new HttpError(403, "You don't have permission to do this.");
    next();
  };
}
