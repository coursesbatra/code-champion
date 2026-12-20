package com.example.auth.security;

import com.example.auth.exception.JsonError;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Slows down password guessing: at most 20 register/login requests per 15 minutes per IP address (then 429).
 * Kept in memory, so it works for one server. With several servers, store the counters in Redis.
 */
public class RateLimitFilter extends OncePerRequestFilter {

    private static final int LIMIT = 20;
    private static final Duration WINDOW = Duration.ofMinutes(15);
    private static final Set<String> LIMITED_PATHS = Set.of("/api/auth/login", "/api/auth/register");

    private record Window(Instant start, AtomicInteger count) {
    }

    private final Map<String, Window> windows = new ConcurrentHashMap<>();

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return !"POST".equals(request.getMethod()) || !LIMITED_PATHS.contains(request.getRequestURI());
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        Instant now = Instant.now();
        Window window = windows.compute(request.getRemoteAddr(), (ip, old) ->
                old == null || old.start().plus(WINDOW).isBefore(now) ? new Window(now, new AtomicInteger()) : old);

        if (window.count().incrementAndGet() > LIMIT) {
            JsonError.write(response, 429, "Too many attempts. Please try again in 15 minutes.");
            return;
        }
        chain.doFilter(request, response);
    }
}
