import { ROLES } from "../config/roles.js";
import { User } from "../models/user.model.js";
import { HttpError } from "../utils/HttpError.js";

/** READ: every user, newest first. */
export async function listUsers() {
  return User.find().sort({ createdAt: -1 });
}

/** UPDATE ROLE: admins can't change their own role, so there is always at least one admin. */
export async function changeRole(actorId, userId, role) {
  if (!Object.values(ROLES).includes(role)) {
    throw new HttpError(400, "Role must be user, manager or admin.");
  }
  if (actorId === userId) throw new HttpError(403, "You cannot change your own role.");

  const user = await User.findByIdAndUpdate(userId, { role }, { returnDocument: "after", runValidators: true });
  if (!user) throw new HttpError(404, "User not found.");
  return user;
}

/** DELETE: admins can't delete themselves. */
export async function deleteUser(actorId, userId) {
  if (actorId === userId) throw new HttpError(403, "You cannot delete your own account here.");

  const user = await User.findByIdAndDelete(userId);
  if (!user) throw new HttpError(404, "User not found.");
}
