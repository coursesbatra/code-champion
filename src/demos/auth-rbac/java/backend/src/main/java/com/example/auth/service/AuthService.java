package com.example.auth.service;

import com.example.auth.dto.LoginRequest;
import com.example.auth.dto.RegisterRequest;
import com.example.auth.dto.UserResponse;
import com.example.auth.exception.HttpError;
import com.example.auth.model.Role;
import com.example.auth.model.User;
import com.example.auth.repository.UserRepository;
import com.example.auth.security.TokenService;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Register, login, refresh and logout: all the auth rules in one class. */
@Service
@Transactional
public class AuthService {

    /** After register, login or refresh: the user plus a fresh pair of tokens. */
    public record Session(UserResponse user, String accessToken, String refreshToken) {
    }

    private static final String SESSION_EXPIRED = "Session expired. Please sign in again.";

    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final TokenService tokens;

    public AuthService(UserRepository users, PasswordEncoder passwordEncoder, TokenService tokens) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.tokens = tokens;
    }

    /** REGISTER: every new account starts with the "user" role. */
    public Session register(RegisterRequest request) {
        if (users.existsByEmail(request.cleanEmail())) {
            throw new HttpError(HttpStatus.CONFLICT, "An account with this email already exists.");
        }
        String hash = passwordEncoder.encode(request.password()); // never store the password itself
        User user = users.save(new User(request.cleanName(), request.cleanEmail(), hash, Role.USER));
        return issueTokens(user);
    }

    /** LOGIN: the same message for "no such email" and "wrong password", so attackers can't guess emails. */
    @Transactional(readOnly = true)
    public Session login(LoginRequest request) {
        User user = users.findByEmail(request.cleanEmail())
                .filter(found -> passwordEncoder.matches(request.password(), found.getPasswordHash()))
                .orElseThrow(() -> new HttpError(HttpStatus.UNAUTHORIZED, "Invalid email or password."));
        return issueTokens(user);
    }

    /** REFRESH: a valid refresh cookie gives a new access token (and a new refresh token). */
    @Transactional(readOnly = true)
    public Session refresh(String refreshToken) {
        if (refreshToken == null || refreshToken.isBlank()) {
            throw new HttpError(HttpStatus.UNAUTHORIZED, "Not signed in.");
        }
        Jwt jwt;
        try {
            jwt = tokens.verifyRefreshToken(refreshToken);
        } catch (JwtException ex) {
            throw new HttpError(HttpStatus.UNAUTHORIZED, SESSION_EXPIRED);
        }
        Number version = jwt.getClaim("version");
        User user = users.findById(UUID.fromString(jwt.getSubject()))
                .filter(found -> version != null && found.getTokenVersion() == version.intValue())
                .orElseThrow(() -> new HttpError(HttpStatus.UNAUTHORIZED, SESSION_EXPIRED));
        return issueTokens(user);
    }

    /** LOGOUT: raising tokenVersion cancels every refresh token of this user (all devices). */
    public void logout(String refreshToken) {
        if (refreshToken == null || refreshToken.isBlank()) {
            return;
        }
        try {
            Jwt jwt = tokens.verifyRefreshToken(refreshToken);
            users.findById(UUID.fromString(jwt.getSubject())).ifPresent(User::increaseTokenVersion);
        } catch (JwtException | IllegalArgumentException ex) {
            // Invalid or expired token: nothing to cancel. Logout still succeeds.
        }
    }

    private Session issueTokens(User user) {
        return new Session(UserResponse.from(user), tokens.signAccessToken(user), tokens.signRefreshToken(user));
    }
}
