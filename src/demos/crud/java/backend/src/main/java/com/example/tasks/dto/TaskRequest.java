package com.example.tasks.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** The body of POST and PUT: { title, completed }. Checked by @Valid before the controller runs. */
public record TaskRequest(
        @NotBlank(message = "Title is required.")
        @Size(max = 200, message = "Title must be 200 characters or less.")
        String title,

        boolean completed) { // missing → false

    /** Saves "  Buy milk  " as "Buy milk". */
    public String cleanTitle() {
        return title.strip();
    }
}
