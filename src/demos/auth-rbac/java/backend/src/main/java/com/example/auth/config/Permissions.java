package com.example.auth.config;

import com.example.auth.model.Role;
import java.util.List;
import java.util.Map;

/**
 * RBAC (role-based access control) in one place.
 * Code never checks "is this an admin?". It checks "does this user have this permission?".
 * To change who can do what, edit this map only.
 */
public final class Permissions {

    public static final String PROFILE_READ = "profile:read";
    public static final String USERS_READ = "users:read";
    public static final String USERS_UPDATE_ROLE = "users:update-role";
    public static final String USERS_DELETE = "users:delete";

    private static final Map<Role, List<String>> ROLE_PERMISSIONS = Map.of(
            Role.USER, List.of(PROFILE_READ),
            Role.MANAGER, List.of(PROFILE_READ, USERS_READ),
            Role.ADMIN, List.of(PROFILE_READ, USERS_READ, USERS_UPDATE_ROLE, USERS_DELETE));

    private Permissions() {
    }

    /** All permissions of a role: given to Spring Security as authorities, and sent to the React app. */
    public static List<String> of(Role role) {
        return ROLE_PERMISSIONS.getOrDefault(role, List.of());
    }
}
