package com.example.auth.model;

import java.util.Arrays;
import java.util.Locale;
import java.util.Optional;

/** The three roles. ADMIN in Java and in the database, "admin" in JSON (what the React app expects). */
public enum Role {
    USER,
    MANAGER,
    ADMIN;

    public String value() {
        return name().toLowerCase(Locale.ROOT);
    }

    /** "manager" → MANAGER; anything else → empty. */
    public static Optional<Role> from(String value) {
        return Arrays.stream(values()).filter(role -> role.value().equals(value)).findFirst();
    }
}
