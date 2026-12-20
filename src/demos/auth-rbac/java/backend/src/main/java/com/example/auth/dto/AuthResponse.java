package com.example.auth.dto;

/** What register, login and refresh return. The refresh token goes in an httpOnly cookie, never in the JSON. */
public record AuthResponse(UserResponse user, String accessToken) {
}
