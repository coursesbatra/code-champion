package com.example.tasks.service;

import com.example.tasks.dto.TaskRequest;
import com.example.tasks.dto.TaskResponse;
import com.example.tasks.exception.HttpError;
import com.example.tasks.model.Task;
import com.example.tasks.repository.TaskRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** The business logic. Knows nothing about HTTP requests: it works with Java objects only. */
@Service
@Transactional(readOnly = true)
public class TaskService {

    private final TaskRepository repository;

    // Constructor injection: Spring passes the repository in for us.
    public TaskService(TaskRepository repository) {
        this.repository = repository;
    }

    public List<TaskResponse> findAll() {
        return repository.findAllByOrderByIdAsc().stream().map(TaskResponse::from).toList();
    }

    public TaskResponse findById(Long id) {
        return TaskResponse.from(getTask(id));
    }

    @Transactional
    public TaskResponse create(TaskRequest request) {
        Task task = new Task(request.cleanTitle(), request.completed());
        return TaskResponse.from(repository.save(task)); // INSERT, then the new id is filled in
    }

    @Transactional
    public TaskResponse update(Long id, TaskRequest request) {
        Task task = getTask(id);
        task.update(request.cleanTitle(), request.completed());
        // No save() needed: JPA sees the change and runs UPDATE when the transaction ends.
        return TaskResponse.from(task);
    }

    @Transactional
    public void delete(Long id) {
        repository.delete(getTask(id));
    }

    private Task getTask(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new HttpError(HttpStatus.NOT_FOUND, "Task " + id + " not found."));
    }
}
