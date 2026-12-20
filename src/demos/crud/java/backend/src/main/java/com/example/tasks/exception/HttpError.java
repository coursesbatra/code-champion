package com.example.tasks.exception;

import org.springframework.http.HttpStatus;

/** An error that carries an HTTP status, e.g. new HttpError(HttpStatus.NOT_FOUND, "Task 9 not found."). */
public class HttpError extends RuntimeException {

    private final HttpStatus status;

    public HttpError(HttpStatus status, String message) {
        super(message);
        this.status = status;
    }

    public HttpStatus getStatus() {
        return status;
    }
}
