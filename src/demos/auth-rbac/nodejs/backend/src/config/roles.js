/**
 * RBAC (role-based access control) in one place.
 * Code never checks "is this an admin?". It checks "does this role have this permission?".
 * To change who can do what, edit this map only.
 */
export const ROLES = {
  USER: "user",
  MANAGER: "manager",
  ADMIN: "admin",
};

export const PERMISSIONS = {
  PROFILE_READ: "profile:read",
  USERS_READ: "users:read",
  USERS_UPDATE_ROLE: "users:update-role",
  USERS_DELETE: "users:delete",
};

const ROLE_PERMISSIONS = {
  [ROLES.USER]: [PERMISSIONS.PROFILE_READ],
  [ROLES.MANAGER]: [PERMISSIONS.PROFILE_READ, PERMISSIONS.USERS_READ],
  [ROLES.ADMIN]: Object.values(PERMISSIONS),
};

/** true if the role has the permission. */
export function can(role, permission) {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

/** All permissions of a role (sent to the frontend so it can show or hide buttons). */
export function permissionsOf(role) {
  return ROLE_PERMISSIONS[role] ?? [];
}
