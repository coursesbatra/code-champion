"""
RBAC (role-based access control) in one place.
Code never checks "is this an admin?". It checks "does this role have this permission?".
To change who can do what, edit ROLE_PERMISSIONS only.
"""

from enum import StrEnum


class Role(StrEnum):
    USER = "user"
    MANAGER = "manager"
    ADMIN = "admin"


class Permission(StrEnum):
    PROFILE_READ = "profile:read"
    USERS_READ = "users:read"
    USERS_UPDATE_ROLE = "users:update-role"
    USERS_DELETE = "users:delete"


ROLE_PERMISSIONS: dict[Role, list[Permission]] = {
    Role.USER: [Permission.PROFILE_READ],
    Role.MANAGER: [Permission.PROFILE_READ, Permission.USERS_READ],
    Role.ADMIN: list(Permission),
}


def can(role: str, permission: Permission) -> bool:
    """True if the role has the permission."""
    return permission in permissions_of(role)


def permissions_of(role: str) -> list[Permission]:
    """All permissions of a role (sent to the frontend so it can show or hide buttons)."""
    try:
        return ROLE_PERMISSIONS[Role(role)]
    except ValueError:
        return []
