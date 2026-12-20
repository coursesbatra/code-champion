package com.example.auth.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.Locale;

/** POST /api/auth/register. There is no role field: every new account is a plain "user". */
public record RegisterRequest(
        @NotBlank(message = "Name is required.")
        @Size(max = 50, message = "Name must be 50 characters or less.")
        String name,

        @NotBlank(message = "Email is required.")
        @Pattern(regexp = "^\\S+@\\S+\\.\\S+$", message = "Email is not valid.")
        String email,

        @NotBlank(message = "Password is required.")
        @Size(min = 8, message = "Password must be at least 8 characters.")
        String password) {

    public String cleanName() {
        return name.strip();
    }

    /** " Ana@Example.com " and "ana@example.com" are the same account. */
    public String cleanEmail() {
        return email.strip().toLowerCase(Locale.ROOT);
    }
}
