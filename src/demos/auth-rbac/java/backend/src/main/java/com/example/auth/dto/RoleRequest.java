package com.example.auth.dto;

/** PATCH /api/users/{id}/role: { "role": "manager" }. Checked in UserService. */
public record RoleRequest(String role) {
}
