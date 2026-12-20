# Stack 2: React + Java (Spring Boot)

Frontend: see [react-frontend.md](react-frontend.md).
Backend: Java 21, Spring Boot 3, Spring Data JPA, PostgreSQL, Maven. Runs at `http://localhost:8000`.

## 1. Install
- JDK 21 (e.g. Eclipse Temurin)
- VS Code "Extension Pack for Java" or IntelliJ IDEA

## 2. Create the backend
Go to https://start.spring.io and choose:
- Project: **Maven**, Language: **Java**, Java: **21**
- Group: `com.example`, Artifact: `backend`
- Dependencies: **Spring Web**, **Spring Data JPA**, **PostgreSQL Driver**, **Validation**

Download, unzip it into `crud-app/backend`.

## 3. Folder structure
```
backend/
├── src/main/java/com/example/backend/
│   ├── config/
│   │   └── CorsConfig.java
│   ├── controller/
│   │   └── TaskController.java       # HTTP endpoints
│   ├── service/
│   │   └── TaskService.java          # Business logic
│   ├── repository/
│   │   └── TaskRepository.java       # Database access
│   ├── model/
│   │   └── Task.java                 # JPA entity
│   ├── dto/
│   │   └── TaskRequest.java          # Validated input
│   ├── exception/
│   │   ├── TaskNotFoundException.java
│   │   └── GlobalExceptionHandler.java
│   └── BackendApplication.java
├── src/main/resources/
│   └── application.properties
└── pom.xml
```

## 4. Configuration
`src/main/resources/application.properties`
```properties
server.port=8000
spring.datasource.url=${DATABASE_URL:jdbc:postgresql://localhost:5432/crud_db}
spring.datasource.username=${DB_USER:crud}
spring.datasource.password=${DB_PASSWORD:crud}
spring.jpa.hibernate.ddl-auto=update
spring.jpa.open-in-view=false
app.cors.origin=${CORS_ORIGIN:http://localhost:5173}
```

## 5. Starter code

`model/Task.java`
```java
package com.example.backend.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "tasks")
public class Task {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(nullable = false)
    private boolean completed = false;

    @Column(nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    // getters and setters
}
```

`dto/TaskRequest.java`
```java
package com.example.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record TaskRequest(
    @NotBlank @Size(max = 200) String title,
    boolean completed
) {}
```

`repository/TaskRepository.java`
```java
package com.example.backend.repository;

import com.example.backend.model.Task;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TaskRepository extends JpaRepository<Task, Long> {}
```

`config/CorsConfig.java`
```java
package com.example.backend.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.*;

@Configuration
public class CorsConfig implements WebMvcConfigurer {
    @Value("${app.cors.origin}")
    private String origin;

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**").allowedOrigins(origin)
                .allowedMethods("GET", "POST", "PUT", "DELETE");
    }
}
```

`controller/TaskController.java`
```java
package com.example.backend.controller;

import com.example.backend.model.Task;
import com.example.backend.service.TaskService;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {
    private final TaskService service;

    public TaskController(TaskService service) {
        this.service = service;
    }

    @GetMapping
    public List<Task> getAll() {
        return service.findAll();
    }
    // Learner adds: GET /{id}, POST (201), PUT /{id}, DELETE /{id} (204)
}
```

`service/TaskService.java`
```java
package com.example.backend.service;

import com.example.backend.model.Task;
import com.example.backend.repository.TaskRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class TaskService {
    private final TaskRepository repository;

    public TaskService(TaskRepository repository) {
        this.repository = repository;
    }

    public List<Task> findAll() {
        return repository.findAll();
    }
}
```

## 6. Run
```bash
cd backend
./mvnw spring-boot:run        # Windows: mvnw.cmd spring-boot:run
```
Open `http://localhost:8000/api/tasks` → should return `[]`.

## Standards
- Controller → Service → Repository; no database code in controllers.
- Use constructor injection (no `@Autowired` on fields).
- Use DTOs (`TaskRequest`) with `@Valid` for input; never bind the entity directly.
- Handle errors in one `@RestControllerAdvice` (`400` validation, `404` not found).
