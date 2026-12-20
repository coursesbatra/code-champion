package com.example.auth.exception;

import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;

/**
 * Writes { "message": "..." } straight to the response.
 * Used by the security filters (401, 403, 429): they run before any controller, so @RestControllerAdvice can't help there.
 */
public final class JsonError {

    private JsonError() {
    }

    public static void write(HttpServletResponse response, int status, String message) throws IOException {
        response.setStatus(status);
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        String safe = message.replace("\\", "\\\\").replace("\"", "\\\"");
        response.getWriter().write("{\"message\":\"" + safe + "\"}");
    }
}
