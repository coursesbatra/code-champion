package com.example.auth.dto;

import jakarta.validation.constraints.NotBlank;
import java.util.Locale;

/** POST /api/auth/login: two non-empty strings. */
public record LoginRequest(
        @NotBlank(message = "Email and password are required.") String email,
        @NotBlank(message = "Email and password are required.") String password) {

    public String cleanEmail() {
        return email.strip().toLowerCase(Locale.ROOT);
    }
}
