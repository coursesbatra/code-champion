package com.example.tasks.repository;

import com.example.tasks.model.Task;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * All the SQL, written for us: save, findById, delete... come from JpaRepository.
 * Spring Data reads the method name below and builds: SELECT ... FROM tasks ORDER BY id.
 */
public interface TaskRepository extends JpaRepository<Task, Long> {

    List<Task> findAllByOrderByIdAsc();
}
