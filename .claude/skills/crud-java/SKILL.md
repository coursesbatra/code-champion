---
name: crud-java
description: Sets up and builds a full-stack CRUD Task Manager with a Java Spring Boot 4 (Java 21) + Spring Data JPA + PostgreSQL REST API (Bean Validation, one { message } error format, CORS) and a React + TypeScript + Vite frontend connected to it, following the design of the website lesson /learn/java/crud. Asks for the user's PostgreSQL connection details instead of installing a database. Use when the user wants to create, scaffold or rebuild the React + Spring Boot CRUD project.
---

# CRUD Task Manager: React + Java (Spring Boot) + PostgreSQL

Build two apps in one folder: a Spring Boot REST API (`backend/`) that stores tasks in PostgreSQL, and
the React Task Manager (`frontend/`) that calls it. The project is complete on its own: write every frontend file
(`index.html`, `main.tsx`, `index.css`, `App.tsx`, all components), never ask the user to copy files from another lesson.

## 1. Ask first

Ask these questions together, in one message, before creating anything. Use the default for any question the user skips.

| Question | Default |
|----------|---------|
| Project folder name? | `crud-app` |
| PostgreSQL host, port, database, user and password (or a URL)? | none yet: use the placeholders below |
| Build it all now, or teach step by step? | build |

### Database: ask, never install

This skill does **not** install, start or configure a database. Don't run Docker or installers, and
don't create users or databases.
- If the user gives details, write them to `backend/.env`:
  - `DATABASE_URL` as a JDBC URL: `jdbc:postgresql://HOST:PORT/DATABASE`. Rewrite `postgres://user:pass@host/db` URLs: move the user and password into the two keys below.
  - `DATABASE_USERNAME` and `DATABASE_PASSWORD`.
- If not, write these placeholders, finish the build, and tell the user:
  "Put your PostgreSQL details in `backend/.env`, then run `./mvnw spring-boot:run` in `backend/`."
  ```
  DATABASE_URL=jdbc:postgresql://HOST:5432/DATABASE
  DATABASE_USERNAME=USER
  DATABASE_PASSWORD=PASSWORD
  ```
- Only if the user **asks** how to get PostgreSQL, list options and help with the one they pick:
  - a local install
  - a hosted database (Neon, Supabase, ...)
  - Docker, if they already use it

The `tasks` table is created by Hibernate at start-up (`ddl-auto=update`), so there's nothing to run by hand.

## 2. Stack

- **Backend:**
  - Java 21, Spring Boot 4.0.x, Maven with the Maven Wrapper (`mvnw`): no global Maven install
  - only four dependencies: `spring-boot-starter-webmvc`, `spring-boot-starter-data-jpa`,
    `spring-boot-starter-validation` and `org.postgresql:postgresql` (runtime)
  - no Lombok, no MapStruct: plain classes and records
- **Frontend:**
  - the Vite `react-ts` template, Node.js 22+
  - no extra packages
  - CSS Modules

## 3. API contract

Base URL `http://localhost:8000/api` (port 8000, like the other backends). Every error is JSON `{ "message": "..." }`.

| Method | URL | Body | Success | Errors |
|--------|-----|------|---------|--------|
| GET | `/tasks` | | 200 `Task[]` (ordered by id) | |
| GET | `/tasks/{id}` | | 200 | 400, 404 |
| POST | `/tasks` | `{ title, completed? }` | 201 + `Location` | 400 |
| PUT | `/tasks/{id}` | `{ title, completed }` | 200 | 400, 404 |
| DELETE | `/tasks/{id}` | | 204 | 400, 404 |
| GET | `/health` | | 200 `{ status: "ok" }` | |

- `Task` JSON = `{ id: number, title: string, completed: boolean, createdAt: string (ISO-8601) }`.
- **Validation (400):**
  - `title`: `@NotBlank` "Title is required."; `@Size(max = 200)` "Title must be 200 characters or less."; saved trimmed
  - `completed` is a `boolean` (missing → false); a wrong type or bad JSON: "Request body must be valid JSON (completed must be true or false)."
  - a non-number id: "Task id must be a positive whole number."
- **404:** `Task {id} not found.`; an unknown URL: `Route {METHOD} /{path} not found.`
- **500:** "Something went wrong on the server." The real error is logged on the server only.

Table `tasks` (from the `Task` entity):
- `id` BIGINT identity primary key
- `title` VARCHAR(200) NOT NULL
- `completed` BOOLEAN NOT NULL
- `created_at` timestamp, set in `@PrePersist`, not updatable

## 4. Structure

```
crud-app/
├── backend/                                  # from Spring Initializr
│   ├── pom.xml, mvnw, mvnw.cmd, .mvn/
│   ├── .env                                  # DATABASE_URL, DATABASE_USERNAME, DATABASE_PASSWORD, CORS_ORIGIN
│   ├── .gitignore                            # add .env
│   └── src/main/
│       ├── resources/application.properties  # port 8000, spring.config.import=optional:file:.env[.properties], ddl-auto=update, open-in-view=false
│       └── java/com/example/tasks/
│           ├── TasksApplication.java         # @SpringBootApplication
│           ├── config/CorsConfig.java        # WebMvcConfigurer: /api/** from CORS_ORIGIN, GET POST PUT DELETE
│           ├── model/Task.java               # @Entity; protected no-arg constructor; update(title, completed)
│           ├── repository/TaskRepository.java  # JpaRepository<Task, Long> + findAllByOrderByIdAsc()
│           ├── dto/TaskRequest.java          # record with validation annotations + cleanTitle()
│           ├── dto/TaskResponse.java         # record + static from(Task)
│           ├── exception/HttpError.java      # RuntimeException with an HttpStatus
│           ├── exception/GlobalExceptionHandler.java  # @RestControllerAdvice → { message }
│           ├── service/TaskService.java      # @Service @Transactional(readOnly = true); writes @Transactional
│           └── controller/TaskController.java  # @RestController @RequestMapping("/api"), incl. /health
└── frontend/
    ├── index.html                            # <div id="root">, loads /src/main.tsx
    ├── .env                                  # VITE_API_URL=http://localhost:8000/api
    └── src/  types/task.ts, services/taskApi.ts, hooks/useTasks.ts,
              components/{Button,TaskForm,TaskList,TaskApp}, App.tsx, main.tsx, index.css
```

## 5. Rules

- **Layers:** controller → service → repository → entity. The controller never touches the repository; the service never
  builds HTTP responses. The entity never leaves the service: controllers return DTO records.
- **Dependency injection:** constructor injection only (no `@Autowired` fields).
- **Transactions:** the service class is `@Transactional(readOnly = true)`; create, update and delete are `@Transactional`.
  `update` changes the managed entity and relies on dirty checking (no `save()`).
- **Errors:** code throws `HttpError`; `GlobalExceptionHandler` is the only place that builds error JSON. It handles
  `HttpError`, `MethodArgumentNotValidException`, `HttpMessageNotReadableException`, `MethodArgumentTypeMismatchException`,
  `NoResourceFoundException` and a final `Exception` (logged, generic message).
- **Secrets:** only in `backend/.env`, read through `spring.config.import`; `application.properties` uses `${...}` placeholders.
- **Frontend:**
  - `taskApi.ts` is the only file that knows the URL. It reads `message`, and turns a network failure into "Cannot reach the server. Is the backend running?".
  - `useTasks` updates state only after the server succeeds.
  - Show loading and error states.
- Every React component in its own folder with a `.module.css`.

## 6. Build steps

1. Check the tools: `java -version` (21 or newer) and `node -v` (22 or newer). If Java is missing, point the user to
   adoptium.net and stop until it's installed.
2. Create the backend with Spring Initializr:
   ```bash
   mkdir crud-app && cd crud-app
   curl https://start.spring.io/starter.zip -d type=maven-project -d javaVersion=21 -d groupId=com.example -d artifactId=tasks-api -d packageName=com.example.tasks -d applicationName=TasksApplication -d dependencies=web,data-jpa,validation,postgresql -d baseDir=backend -o backend.zip
   tar -xf backend.zip && rm backend.zip
   ```
   On Windows PowerShell use `curl.exe` and `del backend.zip`.
3. Write `.env`, add `.env` to `.gitignore`, then `application.properties`, then the Java files in this order:
   model → repository → dto → exception → service → controller → config.
4. With real database details, run `./mvnw spring-boot:run` (Windows: `.\mvnw.cmd spring-boot:run`) in `backend/` and test (step 7).
   With the placeholders, run `./mvnw compile` only, and tell the user what to fill in.
5. Create the frontend from `crud-app/`:
   - run `npm create vite@latest frontend -- --template react-ts`, then `npm install`
   - delete `src/App.css` and `src/assets/`
   - replace `src/main.tsx`, `src/index.css` and `src/App.tsx`, then write the other files
     (types → services → hooks → Button → TaskForm → TaskList → TaskApp)
   - run `npm run build` (it must pass) and `npm run dev`

## 7. Verify

```bash
curl -X POST http://localhost:8000/api/tasks -H "Content-Type: application/json" -d '{"title":"Buy milk"}'   # 201
curl http://localhost:8000/api/tasks                                                                          # 200
curl -X POST http://localhost:8000/api/tasks -H "Content-Type: application/json" -d '{"title":""}'             # 400
curl http://localhost:8000/api/tasks/999                                                                      # 404
curl -i -X DELETE http://localhost:8000/api/tasks/1                                                           # 204
```
On Windows PowerShell, use `curl.exe`.

**In the UI:**
1. Add, toggle, edit and delete tasks.
2. Open the app in another browser: the same tasks show.
3. Stop the backend and refresh: "Cannot reach the server. Is the backend running?".

## 8. Teaching mode

1. Build the backend one layer at a time: entity and repository first, then DTOs, errors, service and controller, testing with curl after the controller.
2. Explain each idea as it first appears:
   - annotations and how Spring finds classes (component scanning)
   - constructor injection
   - entity vs DTO
   - `@Transactional` and dirty checking
   - `@Valid` and `@RestControllerAdvice`
3. Compare with the Node.js lesson: routes ↔ `@GetMapping`, validate middleware ↔ `@Valid`, errorHandler ↔ `@RestControllerAdvice`, SQL in the service ↔ repository.

The lesson at `/learn/java/crud` is the reference design.
