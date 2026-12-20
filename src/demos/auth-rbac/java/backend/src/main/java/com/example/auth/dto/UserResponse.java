package com.example.auth.dto;

import com.example.auth.config.Permissions;
import com.example.auth.model.User;
import java.time.Instant;
import java.util.List;

/**
 * The user as the API sends it: the same JSON as the Node.js API.
 * No passwordHash, no tokenVersion: the entity never leaves the server, only this copy of it.
 */
public record UserResponse(
        String id,
        String name,
        String email,
        String role,
        List<String> permissions,
        Instant createdAt,
        Instant updatedAt) {

    public static UserResponse from(User user) {
        return new UserResponse(
                user.getId().toString(),
                user.getName(),
                user.getEmail(),
                user.getRole().value(),
                Permissions.of(user.getRole()), // the React app shows or hides buttons with these
                user.getCreatedAt(),
                user.getUpdatedAt());
    }
}
