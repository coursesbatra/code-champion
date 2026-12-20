import type { Permission, Role } from "../types/auth";

/**
 * Names only. The server decides who has which permission and sends user.permissions.
 * The UI uses them to show or hide things; the API still checks every request.
 */
export const ROLES: Role[] = ["user", "manager", "admin"];

export const PERMISSIONS = {
  PROFILE_READ: "profile:read",
  USERS_READ: "users:read",
  USERS_UPDATE_ROLE: "users:update-role",
  USERS_DELETE: "users:delete",
} as const satisfies Record<string, Permission>;

export const PERMISSION_LABELS: Record<Permission, string> = {
  "profile:read": "See my profile",
  "users:read": "See all users",
  "users:update-role": "Change a user's role",
  "users:delete": "Delete users",
};
