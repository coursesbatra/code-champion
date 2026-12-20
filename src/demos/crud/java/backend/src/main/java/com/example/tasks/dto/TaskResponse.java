package com.example.tasks.dto;

import com.example.tasks.model.Task;
import java.time.Instant;

/** What the API sends back: { id, title, completed, createdAt }, the same JSON as the Node.js API. */
public record TaskResponse(Long id, String title, boolean completed, Instant createdAt) {

    public static TaskResponse from(Task task) {
        return new TaskResponse(task.getId(), task.getTitle(), task.isCompleted(), task.getCreatedAt());
    }
}
