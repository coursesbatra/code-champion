package com.example.auth.security;

import com.example.auth.config.Permissions;
import com.example.auth.model.User;
import com.example.auth.repository.UserRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.Optional;
import java.util.UUID;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Gate 1, AUTHENTICATION: "who are you?"
 * Reads "Authorization: Bearer <accessToken>", checks it and loads the user from the database,
 * so a deleted user or a changed role takes effect at once. The user's permissions become Spring authorities.
 * It never blocks a request itself: SecurityConfig decides which URLs need a signed-in user (401 if missing).
 */
public class AuthenticationFilter extends OncePerRequestFilter {

    /** Why the token was rejected; read by the 401 handler in SecurityConfig. */
    public static final String ERROR_ATTRIBUTE = "auth.error";

    private final TokenService tokens;
    private final UserRepository users;

    public AuthenticationFilter(TokenService tokens, UserRepository users) {
        this.tokens = tokens;
        this.users = users;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String header = request.getHeader("Authorization");
        if (header != null && header.startsWith("Bearer ")) {
            try {
                Jwt jwt = tokens.verifyAccessToken(header.substring(7));
                Optional<User> user = users.findById(UUID.fromString(jwt.getSubject()));
                if (user.isPresent()) {
                    signIn(user.get());
                } else {
                    request.setAttribute(ERROR_ATTRIBUTE, "This account no longer exists.");
                }
            } catch (JwtException | IllegalArgumentException ex) {
                request.setAttribute(ERROR_ATTRIBUTE, "Access token is invalid or expired.");
            }
        }
        chain.doFilter(request, response);
    }

    /** Tells Spring Security who is calling, and what they may do (their permissions). */
    private static void signIn(User user) {
        var authorities = Permissions.of(user.getRole()).stream().map(SimpleGrantedAuthority::new).toList();
        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(UsernamePasswordAuthenticationToken.authenticated(user, null, authorities));
        SecurityContextHolder.setContext(context);
    }
}
