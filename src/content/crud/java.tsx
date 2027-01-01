import type { Lesson } from "../../types/lesson";

// The whole project on one page (drawn by scripts/overview-diagrams/draw.py).
import overviewDiagram from "../../assets/diagrams/crud/java.svg";

import { CRUD_FRONTEND_ENV, crudCurlTests, crudFrontendClasses, crudScenarios, crudScreenshots } from "./shared";

// The one skill file that builds this project (read from .claude/skills/).
import skillSrc from "../../../.claude/skills/crud-java/SKILL.md?raw";

// Backend code: demos/crud/java/backend
import pomSrc from "../../demos/crud/java/backend/pom.xml?raw";
import propertiesSrc from "../../demos/crud/java/backend/src/main/resources/application.properties?raw";
import applicationSrc from "../../demos/crud/java/backend/src/main/java/com/example/tasks/TasksApplication.java?raw";
import taskSrc from "../../demos/crud/java/backend/src/main/java/com/example/tasks/model/Task.java?raw";
import repositorySrc from "../../demos/crud/java/backend/src/main/java/com/example/tasks/repository/TaskRepository.java?raw";
import requestSrc from "../../demos/crud/java/backend/src/main/java/com/example/tasks/dto/TaskRequest.java?raw";
import responseSrc from "../../demos/crud/java/backend/src/main/java/com/example/tasks/dto/TaskResponse.java?raw";
import httpErrorSrc from "../../demos/crud/java/backend/src/main/java/com/example/tasks/exception/HttpError.java?raw";
import handlerSrc from "../../demos/crud/java/backend/src/main/java/com/example/tasks/exception/GlobalExceptionHandler.java?raw";
import serviceSrc from "../../demos/crud/java/backend/src/main/java/com/example/tasks/service/TaskService.java?raw";
import controllerSrc from "../../demos/crud/java/backend/src/main/java/com/example/tasks/controller/TaskController.java?raw";
import corsSrc from "../../demos/crud/java/backend/src/main/java/com/example/tasks/config/CorsConfig.java?raw";

// Frontend code: demos/crud/java/frontend (this project's own React app, complete on its own)
import indexHtmlSrc from "../../demos/crud/java/frontend/index.html?raw";
import mainSrc from "../../demos/crud/java/frontend/src/main.tsx?raw";
import indexCssSrc from "../../demos/crud/java/frontend/src/index.css?raw";
import appSrc from "../../demos/crud/java/frontend/src/App.tsx?raw";
import taskTypeSrc from "../../demos/crud/java/frontend/src/types/task.ts?raw";
import taskApiSrc from "../../demos/crud/java/frontend/src/services/taskApi.ts?raw";
import useTasksSrc from "../../demos/crud/java/frontend/src/hooks/useTasks.ts?raw";
import buttonSrc from "../../demos/crud/java/frontend/src/components/Button/Button.tsx?raw";
import buttonCssSrc from "../../demos/crud/java/frontend/src/components/Button/Button.module.css?raw";
import taskFormSrc from "../../demos/crud/java/frontend/src/components/TaskForm/TaskForm.tsx?raw";
import taskFormCssSrc from "../../demos/crud/java/frontend/src/components/TaskForm/TaskForm.module.css?raw";
import taskListSrc from "../../demos/crud/java/frontend/src/components/TaskList/TaskList.tsx?raw";
import taskListCssSrc from "../../demos/crud/java/frontend/src/components/TaskList/TaskList.module.css?raw";
import taskAppSrc from "../../demos/crud/java/frontend/src/components/TaskApp/TaskApp.tsx?raw";
import taskAppCssSrc from "../../demos/crud/java/frontend/src/components/TaskApp/TaskApp.module.css?raw";

const BACKEND_ENV = `DATABASE_URL=jdbc:postgresql://localhost:5432/crud_db
DATABASE_USERNAME=crud
DATABASE_PASSWORD=crud
CORS_ORIGIN=http://localhost:5173`;

const PACKAGE = "backend/src/main/java/com/example/tasks";

export const javaCrudLesson: Lesson = {
  title: "CRUD API with React + Java (Spring Boot)",
  subtitle: "Move your tasks from the browser to a Spring Boot API and a real database.",

  // 1. What is it?
  whatIs: {
    summary:
      "In the React-only lesson, tasks lived in your browser's localStorage, so they were gone on any other device. " +
      "Real apps keep data on a server. In this lesson you build a REST API in Java with Spring Boot that saves tasks " +
      "in PostgreSQL, then connect your React app to it. Spring Boot is what most companies use for Java backends: " +
      "you write small classes with annotations, and Spring wires them together. Same Task Manager on screen, a real backend behind it.",
    image: {
      src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/spring/spring-original.svg",
      alt: "Spring logo",
      caption: "Spring Boot: the most popular framework for Java backends",
    },
    overview: {
      src: overviewDiagram,
      alt: "CRUD API: React + Spring Boot: User, then React, then Spring Boot, then PostgreSQL. Below: the steps for create, read, update, delete.",
    },
    terms: [
      { term: "API", meaning: "A set of URLs your frontend calls to read or change data on the server." },
      { term: "REST", meaning: "A common API style: URLs are things (/api/tasks), HTTP methods are actions." },
      { term: "Spring Boot", meaning: "A Java framework that starts a web server and wires your classes together for you." },
      { term: "Annotation", meaning: "A label like @RestController or @Service that tells Spring what a class or method is for." },
      { term: "Dependency injection", meaning: "Spring creates objects and passes them into constructors, so classes never build their own helpers." },
      { term: "JPA / Hibernate", meaning: "An ORM: you work with Java objects (@Entity), it writes the SQL for PostgreSQL." },
      { term: "Repository", meaning: "An interface that gives you save, findById, delete... without writing SQL." },
      { term: "DTO (record)", meaning: "A small class for the data that goes in or out of the API, separate from the database entity." },
      { term: "Maven", meaning: "Java's build tool: pom.xml lists the libraries, ./mvnw downloads them and runs the app." },
    ],
    problemStatement:
      "Your Task Manager only remembers tasks in one browser. Build a Java API that stores tasks in a database, " +
      "so every device sees the same list. The API must check the input, return clear error messages, " +
      "and the React app must show loading and error states.",
    goals: [
      "Build a REST API with Spring Boot using a controller, a service and a repository",
      "Save data in PostgreSQL with Spring Data JPA (entity, repository, transactions)",
      "Validate input with Bean Validation (@Valid, @NotBlank) and return proper status codes (201, 204, 400, 404)",
      "Send every error in one JSON format with @RestControllerAdvice",
      "Build the React frontend that calls it, with loading and error states",
    ],
    statusCodes: [200, 201, 204, 400, 404, 500],
  },

  // 2. Prerequisites
  prerequisites: [
    {
      name: "React basics (components, props, useState, useEffect)",
      why: "This lesson builds the whole React frontend too, step by step. The React-only CRUD lesson is a good warm-up, but you don't need its files.",
    },
    {
      name: "Java 21 (JDK)",
      why: "Spring Boot 4 needs Java 17 or newer; we use 21, the current long-term version.",
      check: "java -version",
      link: "https://adoptium.net",
    },
    {
      name: "Node.js 22 or newer",
      why: "Runs the React dev server (Vite).",
      check: "node -v",
      link: "https://nodejs.org",
    },
    {
      name: "PostgreSQL 16+ (or Docker)",
      why: "The database. The easiest way is one Docker command, shown in Set-up.",
      check: "psql --version",
      link: "https://www.postgresql.org/download/",
    },
    {
      name: "Basic Java",
      why: "Classes, constructors, interfaces and records. Annotations (@) are explained as they appear.",
    },
  ],

  // 3. How it flows
  flow: {
    intro:
      "Every action travels over the network: React sends an HTTP request, Spring finds the controller method and checks the body with @Valid, " +
      "the service changes the entity, JPA writes it to PostgreSQL, and the JSON answer comes back to update the screen.",
    nodes: [
      { id: "user", label: "User", icon: "👤" },
      { id: "ui", label: "React UI", icon: "⚛️" },
      { id: "api", label: "taskApi.ts", icon: "📡" },
      { id: "controller", label: "TaskController", icon: "🚦" },
      { id: "service", label: "TaskService", icon: "⚙️" },
      { id: "db", label: "PostgreSQL", icon: "🐘" },
    ],
    flows: [
      {
        name: "Create",
        steps: [
          { from: "user", to: "ui", label: "User types \"Buy milk\" and clicks Add task." },
          { from: "ui", to: "api", label: "useTasks calls taskApi.create({ title, completed })." },
          { from: "api", to: "controller", label: "fetch sends POST /api/tasks with a JSON body." },
          { from: "controller", to: "service", label: "@Valid checks the TaskRequest, then the controller calls create()." },
          { from: "service", to: "db", label: "repository.save(task): INSERT, and the new id comes back." },
          { from: "controller", to: "api", label: "201 Created with the new task as JSON." },
          { from: "ui", to: "user", label: "React adds the task to state and re-renders the list." },
        ],
      },
      {
        name: "Read",
        steps: [
          { from: "user", to: "ui", label: "User opens the app; useTasks shows \"Loading tasks…\"." },
          { from: "api", to: "controller", label: "fetch sends GET /api/tasks." },
          { from: "service", to: "db", label: "findAllByOrderByIdAsc(): SELECT ... FROM tasks ORDER BY id." },
          { from: "controller", to: "api", label: "200 OK with a list of tasks." },
          { from: "ui", to: "user", label: "The loading text disappears and the tasks are shown." },
        ],
      },
      {
        name: "Update",
        steps: [
          { from: "user", to: "ui", label: "User edits a title (or ticks the checkbox) and saves." },
          { from: "api", to: "controller", label: "fetch sends PUT /api/tasks/2 with the new title and completed." },
          { from: "controller", to: "service", label: "@Valid passes, the controller calls update(2, request)." },
          { from: "service", to: "db", label: "findById(2), task.update(...): JPA runs UPDATE when the transaction ends." },
          { from: "controller", to: "api", label: "200 OK with the updated task (or 404 if the id doesn't exist)." },
          { from: "ui", to: "user", label: "React replaces that task in state; the list updates." },
        ],
      },
      {
        name: "Delete",
        steps: [
          { from: "user", to: "ui", label: "User clicks Delete." },
          { from: "api", to: "controller", label: "fetch sends DELETE /api/tasks/2." },
          { from: "service", to: "db", label: "repository.delete(task): DELETE FROM tasks WHERE id = 2." },
          { from: "controller", to: "api", label: "204 No Content: success, nothing to send back." },
          { from: "ui", to: "user", label: "React removes the task from state; it's gone everywhere." },
        ],
      },
    ],
  },

  // 4. HLD & scenarios
  hld: {
    intro:
      "Two apps talk over HTTP. Each layer has one job, so a bug is easy to find: wrong data on screen? Check React. " +
      "Wrong status code? Check the controller. Wrong row saved? Check the service and the entity.",
    layers: [
      {
        name: "Frontend: React (port 5173)",
        description: "The Task Manager UI. It only talks to the API through taskApi.ts.",
        items: ["TaskApp", "TaskForm", "TaskList", "useTasks", "taskApi.ts"],
      },
      {
        name: "Spring MVC: controller + validation",
        description: "Matches the URL, checks the body with @Valid, picks the status code.",
        items: ["TaskController", "TaskRequest (@NotBlank, @Size)", "CorsConfig"],
      },
      {
        name: "Errors",
        description: "One class turns every exception into { message } JSON.",
        items: ["GlobalExceptionHandler", "HttpError"],
      },
      {
        name: "Service",
        description: "The business logic, inside transactions. Throws 404 when a task doesn't exist.",
        items: ["TaskService (@Transactional)"],
      },
      {
        name: "Data: Spring Data JPA",
        description: "The repository writes the SQL; the entity maps to the table.",
        items: ["TaskRepository", "Task (@Entity)"],
      },
      {
        name: "Database: PostgreSQL",
        description: "Stores tasks permanently in the tasks table.",
        items: ["tasks (id, title, completed, created_at)"],
      },
    ],
    scenarios: crudScenarios("400"),
  },

  // 4b. LLD: UML class diagram + sequence diagrams
  lld: {
    intro:
      "Read the class diagram left → right: React calls the controller, the controller calls the service, " +
      "the service uses the repository, and only the repository (through JPA) talks to PostgreSQL. " +
      "Spring creates every box with a stereotype like «controller» and passes it to the next one through its constructor.",
    classDiagram: {
      classes: [
        {
          id: "main",
          name: "TasksApplication",
          stereotype: "@SpringBootApplication",
          attributes: [],
          methods: ["+ main(args): starts Tomcat on port 8000"],
          col: 0,
          row: 0,
        },
        ...crudFrontendClasses,
        {
          id: "cors",
          name: "CorsConfig",
          stereotype: "@Configuration",
          attributes: ["- allowedOrigin: String"],
          methods: ["+ addCorsMappings(registry)"],
          col: 1,
          row: 0,
        },
        {
          id: "controller",
          name: "TaskController",
          stereotype: "@RestController /api",
          attributes: ["- service: TaskService"],
          methods: [
            "GET    /tasks      → getAll()",
            "GET    /tasks/{id} → getOne(id)",
            "POST   /tasks      → create(@Valid request)",
            "PUT    /tasks/{id} → update(id, @Valid request)",
            "DELETE /tasks/{id} → delete(id)",
          ],
          col: 1,
          row: 1,
        },
        {
          id: "dto",
          name: "TaskRequest / TaskResponse",
          stereotype: "records (DTO)",
          attributes: ["+ title: String  @NotBlank @Size(200)", "+ completed: boolean"],
          methods: ["+ cleanTitle(): String", "+ TaskResponse.from(task)"],
          col: 1,
          row: 2,
        },
        {
          id: "handler",
          name: "GlobalExceptionHandler",
          stereotype: "@RestControllerAdvice",
          attributes: [],
          methods: [
            "+ handleHttpError(HttpError) → status",
            "+ handleValidation(...) → 400",
            "+ handleNoRoute(...) → 404",
            "+ handleUnexpected(Exception) → 500",
          ],
          col: 2,
          row: 0,
        },
        {
          id: "service",
          name: "TaskService",
          stereotype: "@Service @Transactional",
          attributes: ["- repository: TaskRepository"],
          methods: [
            "+ findAll(): List<TaskResponse>",
            "+ findById(id): TaskResponse",
            "+ create(request): TaskResponse",
            "+ update(id, request): TaskResponse",
            "+ delete(id): void",
            "- getTask(id): Task",
          ],
          col: 2,
          row: 1,
        },
        {
          id: "httpError",
          name: "HttpError",
          stereotype: "extends RuntimeException",
          attributes: ["- status: HttpStatus"],
          methods: ["+ HttpError(status, message)"],
          col: 3,
          row: 0,
        },
        {
          id: "repository",
          name: "TaskRepository",
          stereotype: "interface extends JpaRepository",
          attributes: [],
          methods: ["+ findAllByOrderByIdAsc(): List<Task>", "+ save, findById, delete (inherited)"],
          col: 3,
          row: 1,
        },
        {
          id: "entity",
          name: "Task",
          stereotype: "@Entity",
          attributes: ["- id: Long  @Id IDENTITY", "- title: String", "- completed: boolean", "- createdAt: Instant"],
          methods: ["+ update(title, completed)", "@PrePersist onCreate()"],
          col: 4,
          row: 1,
        },
        {
          id: "table",
          name: "tasks",
          stereotype: "table",
          attributes: ["id: BIGINT  PK", "title: VARCHAR(200)  NOT NULL", "completed: BOOLEAN", "created_at: TIMESTAMP"],
          methods: [],
          col: 4,
          row: 2,
        },
      ],
      relations: [
        { from: "hook", to: "api", kind: "uses", label: "calls" },
        { from: "api", to: "controller", kind: "uses", label: "HTTP /api/tasks" },
        { from: "main", to: "controller", kind: "uses", label: "scans" },
        { from: "controller", to: "dto", kind: "uses", label: "in / out" },
        { from: "controller", to: "service", kind: "has", label: "injected" },
        { from: "service", to: "repository", kind: "has", label: "injected" },
        { from: "service", to: "httpError", kind: "uses", label: "throws 404" },
        { from: "handler", to: "httpError", kind: "uses", label: "reads status" },
        { from: "repository", to: "entity", kind: "uses", label: "manages" },
        { from: "entity", to: "table", kind: "realizes", label: "maps to" },
      ],
    },
    sequences: [
      {
        name: "Update a task (200)",
        participants: [
          { id: "hook", label: "useTasks" },
          { id: "api", label: "taskApi" },
          { id: "controller", label: "TaskController" },
          { id: "service", label: "TaskService" },
          { id: "repo", label: "TaskRepository" },
          { id: "db", label: "PostgreSQL" },
        ],
        messages: [
          { from: "hook", to: "api", label: "update(3, { title, completed })" },
          { from: "api", to: "controller", label: "PUT /api/tasks/3" },
          { from: "controller", to: "controller", label: "@Valid TaskRequest ✓" },
          { from: "controller", to: "service", label: "update(3, request)" },
          { from: "service", to: "repo", label: "findById(3)" },
          { from: "repo", to: "db", label: "SELECT … WHERE id = 3" },
          { from: "repo", to: "service", label: "Task", reply: true },
          { from: "service", to: "service", label: "task.update(title, completed)" },
          { from: "service", to: "db", label: "commit → UPDATE tasks SET …" },
          { from: "service", to: "controller", label: "TaskResponse", reply: true },
          { from: "controller", to: "api", label: "200 { id, title, completed, createdAt }", reply: true },
          { from: "api", to: "hook", label: "Task → setTasks(map)", reply: true },
        ],
      },
      {
        name: "Empty title (400)",
        participants: [
          { id: "client", label: "Client" },
          { id: "spring", label: "Spring MVC" },
          { id: "handler", label: "GlobalExceptionHandler" },
        ],
        messages: [
          { from: "client", to: "spring", label: "POST /api/tasks { title: \"\" }" },
          { from: "spring", to: "spring", label: "@Valid: @NotBlank fails" },
          { from: "spring", to: "handler", label: "MethodArgumentNotValidException" },
          { from: "handler", to: "client", label: "400 { message: \"Title is required.\" }", reply: true },
        ],
      },
      {
        name: "Task not found (404)",
        participants: [
          { id: "client", label: "Client" },
          { id: "controller", label: "TaskController" },
          { id: "service", label: "TaskService" },
          { id: "repo", label: "TaskRepository" },
          { id: "handler", label: "GlobalExceptionHandler" },
        ],
        messages: [
          { from: "client", to: "controller", label: "GET /api/tasks/999" },
          { from: "controller", to: "service", label: "findById(999)" },
          { from: "service", to: "repo", label: "findById(999)" },
          { from: "repo", to: "service", label: "Optional.empty()", reply: true },
          { from: "service", to: "handler", label: "throw HttpError(404, …)" },
          { from: "handler", to: "client", label: "404 { message: \"Task 999 not found.\" }", reply: true },
        ],
      },
    ],
    decisions: [
      { principle: "Single responsibility", how: "The controller speaks HTTP, the service holds the logic, the repository talks to the database. Each class has one reason to change." },
      { principle: "Dependency injection", how: "Classes ask for what they need in the constructor; Spring creates and passes them. Nothing calls new TaskService() itself." },
      { principle: "DTOs at the edge", how: "TaskRequest and TaskResponse are what the API sees. The Task entity never leaves the server, so the table can change without breaking clients." },
      { principle: "Validate at the door", how: "@Valid checks the body before the controller method runs; bad input never reaches the service." },
      { principle: "Centralized error handling", how: "Code just throws HttpError; GlobalExceptionHandler is the only place that builds error responses, always as { message }." },
      { principle: "Same contract, any backend", how: "Same URLs, JSON and errors as the Node.js and FastAPI APIs, so the React app works with all three unchanged." },
    ],
  },

  // 5. Set-up
  setup: {
    tools: [
      { name: "Java (JDK)", version: "21 (LTS)", why: "Compiles and runs the API", link: "https://adoptium.net" },
      { name: "Node.js", version: "22+ (LTS)", why: "Runs the React dev server", link: "https://nodejs.org" },
      { name: "PostgreSQL", version: "16+", why: "Stores the tasks", link: "https://www.postgresql.org/download/" },
      { name: "Docker (optional)", version: "latest", why: "Run PostgreSQL with one command, no install", link: "https://www.docker.com/" },
      { name: "IntelliJ IDEA or VS Code", version: "latest", why: "Code editor (VS Code: install the Extension Pack for Java)", link: "https://www.jetbrains.com/idea/" },
    ],
    dependencies: [
      { name: "spring-boot-starter-webmvc", kind: "dependency", why: "Backend: REST controllers, JSON and the embedded Tomcat server" },
      { name: "spring-boot-starter-data-jpa", kind: "dependency", why: "Backend: entities, repositories and transactions (Hibernate)" },
      { name: "spring-boot-starter-validation", kind: "dependency", why: "Backend: @Valid, @NotBlank and @Size on request bodies" },
      { name: "postgresql", kind: "dependency", why: "Backend: the JDBC driver that connects to PostgreSQL" },
      { name: "react, react-dom, vite, typescript", kind: "dependency", why: "Frontend: the Vite react-ts template; fetch is built in, nothing extra" },
    ],
    databaseNote: (
      <>
        <b>Docker or Windows install: pick one.</b> With Docker, just run command 1. No Docker? Install PostgreSQL on
        Windows with the{" "}
        <a href="https://www.postgresql.org/download/windows/" target="_blank" rel="noreferrer">
          official installer
        </a>{" "}
        (keep port 5432), skip command 1, and create the user and database once in SQL Shell (psql):{" "}
        <code>CREATE USER crud WITH PASSWORD 'crud';</code> <code>CREATE DATABASE crud_db OWNER crud;</code>
      </>
    ),
    commands: [
      {
        label: "Start PostgreSQL with Docker (skip if you installed PostgreSQL yourself)",
        command:
          "docker run --name crud-db -e POSTGRES_USER=crud -e POSTGRES_PASSWORD=crud -e POSTGRES_DB=crud_db -p 5432:5432 -d postgres:16",
      },
      { label: "Create the project folder", command: "mkdir crud-app\ncd crud-app" },
      {
        label: "Create the backend with Spring Initializr (same as start.spring.io in the browser)",
        command:
          "curl https://start.spring.io/starter.zip -d type=maven-project -d javaVersion=21 -d groupId=com.example -d artifactId=tasks-api -d packageName=com.example.tasks -d applicationName=TasksApplication -d dependencies=web,data-jpa,validation,postgresql -d baseDir=backend -o backend.zip\ntar -xf backend.zip",
      },
      { label: "Create the frontend (from the crud-app folder)", command: "npm create vite@latest frontend -- --template react-ts\ncd frontend\nnpm install" },
    ],
    note:
      "Prefer clicking? On start.spring.io pick Maven, Java 21, Group com.example, Artifact tasks-api, add Spring Web, Spring Data JPA, Validation and PostgreSQL Driver, then unzip it as backend/. The Maven Wrapper (mvnw) is included, so you don't need to install Maven.",
  },

  // 6. Walkthrough
  walkthrough: [
    {
      title: "Plan the folders",
      description:
        "One folder for each app. The backend follows the HLD layers: one Java package per layer. " +
        "The frontend is a complete React app: entry files, one folder per component, a hook for the logic and one API client.",
      files: [
        {
          file: "Folder structure",
          language: "text",
          code: `crud-app/
├── backend/                          # from Spring Initializr
│   ├── pom.xml                       # Libraries (Maven)
│   ├── mvnw, mvnw.cmd                # Maven Wrapper: runs Maven without installing it
│   ├── .env                          # Database settings (never committed)
│   └── src/main/
│       ├── resources/application.properties
│       └── java/com/example/tasks/
│           ├── TasksApplication.java # Starts the app
│           ├── config/CorsConfig.java
│           ├── model/Task.java       # @Entity: the tasks table
│           ├── repository/TaskRepository.java
│           ├── dto/TaskRequest.java, TaskResponse.java
│           ├── exception/HttpError.java, GlobalExceptionHandler.java
│           ├── service/TaskService.java
│           └── controller/TaskController.java
└── frontend/                         # from npm create vite (react-ts)
    ├── index.html                    # The one HTML page: <div id="root">
    ├── .env                          # VITE_API_URL
    └── src/
        ├── main.tsx                  # Starts React inside #root
        ├── index.css                 # Page-wide styles only
        ├── App.tsx                   # Root component
        ├── types/task.ts             # Task and TaskInput
        ├── services/taskApi.ts       # The only file that calls the API
        ├── hooks/useTasks.ts         # CRUD logic + loading + error
        └── components/
            ├── Button/               # Button.tsx + Button.module.css
            ├── TaskForm/             # Add and edit form
            ├── TaskList/             # Shows tasks, Edit / Delete
            └── TaskApp/              # Puts everything together`,
        },
      ],
    },
    {
      title: "Backend: the libraries (pom.xml)",
      description:
        "Spring Initializr wrote this for you. The parent picks versions that work together, so each dependency needs no version number.",
      files: [{ file: "backend/pom.xml", language: "xml", code: pomSrc }],
    },
    {
      title: "Backend: settings",
      description:
        "Secrets go in backend/.env, never in the code. spring.config.import reads that file, and ${DATABASE_URL} uses its values. " +
        "Port 8000 is the same as the other backends, so the React app doesn't change.",
      files: [
        { file: "backend/.env", language: "ini", code: BACKEND_ENV },
        { file: "backend/src/main/resources/application.properties", language: "ini", code: propertiesSrc },
      ],
      tip: "Add .env to backend/.gitignore so the password never ends up on GitHub.",
    },
    {
      title: "Backend: the entity (the tasks table)",
      description:
        "@Entity tells JPA this class is a table. @Id + IDENTITY lets PostgreSQL create the id. " +
        "ddl-auto=update creates the table on the first start, so there's no SQL file to run.",
      files: [
        { file: `${PACKAGE}/TasksApplication.java`, language: "java", code: applicationSrc },
        { file: `${PACKAGE}/model/Task.java`, language: "java", code: taskSrc },
      ],
    },
    {
      title: "Backend: the repository (no SQL to write)",
      description:
        "An interface is enough. Spring Data creates the class at start-up and even reads method names: findAllByOrderByIdAsc becomes ORDER BY id.",
      files: [{ file: `${PACKAGE}/repository/TaskRepository.java`, language: "java", code: repositorySrc }],
      tip: "JPA uses prepared statements, so values are never glued into SQL: SQL injection is not possible here.",
    },
    {
      title: "Backend: request and response (DTOs)",
      description:
        "TaskRequest is what a client may send, with the same rules as the React form. TaskResponse is what we send back: " +
        "the same JSON as the Node.js API. Records are short, read-only classes, perfect for data that just travels.",
      files: [
        { file: `${PACKAGE}/dto/TaskRequest.java`, language: "java", code: requestSrc },
        { file: `${PACKAGE}/dto/TaskResponse.java`, language: "java", code: responseSrc },
      ],
      tip: "Never trust the frontend: anyone can call your API with curl, so the server checks everything again.",
    },
    {
      title: "Backend: one error format",
      description:
        "HttpError carries a status code. GlobalExceptionHandler catches every exception and answers { message }, exactly like the other backends. " +
        "Real bugs are logged, and the client only sees a safe message.",
      files: [
        { file: `${PACKAGE}/exception/HttpError.java`, language: "java", code: httpErrorSrc },
        { file: `${PACKAGE}/exception/GlobalExceptionHandler.java`, language: "java", code: handlerSrc },
      ],
    },
    {
      title: "Backend: the service",
      description:
        "@Transactional wraps each method in a database transaction: all or nothing. In update() there's no save(): " +
        "JPA notices the changed fields and writes them when the method ends.",
      files: [{ file: `${PACKAGE}/service/TaskService.java`, language: "java", code: serviceSrc }],
    },
    {
      title: "Backend: the controller and CORS",
      description:
        "Each method maps one URL. @Valid checks the body first; ResponseEntity picks 201 and 204. " +
        "CorsConfig lets the React app on port 5173 call the API.",
      files: [
        { file: `${PACKAGE}/controller/TaskController.java`, language: "java", code: controllerSrc },
        { file: `${PACKAGE}/config/CorsConfig.java`, language: "java", code: corsSrc },
      ],
      command: "cd backend\n./mvnw spring-boot:run",
      tip: "On Windows use .\\mvnw.cmd spring-boot:run. The first start downloads the libraries, so give it a minute.",
    },
    {
      title: "Backend: test every endpoint with curl",
      description:
        "Test the API before touching the frontend. Run these in a second terminal and compare with the HLD scenarios.",
      files: [{ file: "Terminal", language: "bash", code: crudCurlTests("400") }],
      tip: "On Windows PowerShell, use curl.exe instead of curl, or test the same requests in Postman / Thunder Client.",
    },
    {
      title: "Frontend: clean up the Vite template and set the API URL",
      description:
        "npm create vite made a demo page. Delete src/App.css and the src/assets/ folder. Then create frontend/.env: " +
        "it tells the app where the Spring Boot API runs.",
      files: [{ file: "frontend/.env", language: "ini", code: CRUD_FRONTEND_ENV }],
      tip: "Vite only exposes variables that start with VITE_ to your React code. Restart npm run dev after changing .env.",
    },
    {
      title: "Frontend: the entry files (index.html, main.tsx, index.css)",
      description:
        "The browser loads index.html, which loads main.tsx. main.tsx finds <div id=\"root\"> and renders <App />. " +
        "Replace the template's main.tsx and index.css with these: index.css only holds page-wide styles.",
      files: [
        { file: "frontend/index.html", language: "html", code: indexHtmlSrc },
        { file: "frontend/src/main.tsx", language: "tsx", code: mainSrc },
        { file: "frontend/src/index.css", language: "css", code: indexCssSrc },
      ],
      tip: "StrictMode runs effects twice in development to catch bugs, so you may see GET /api/tasks twice in DevTools. That's normal.",
    },
    {
      title: "Frontend: the Task type",
      description: "The same shape as TaskResponse in Java. The database creates the id (1, 2, 3...), so it is a number.",
      files: [{ file: "frontend/src/types/task.ts", language: "ts", code: taskTypeSrc }],
    },
    {
      title: "Frontend: the API client",
      description:
        "taskApi.ts is the only file that knows the API URL. One request() helper handles JSON, " +
        "the server's { message } errors and the case where the server is not running.",
      files: [{ file: "frontend/src/services/taskApi.ts", language: "ts", code: taskApiSrc }],
    },
    {
      title: "Frontend: the useTasks hook (all CRUD logic)",
      description:
        "The hook loads tasks from the server, waits for each API call, and only updates state when the server says OK. " +
        "It also exposes loading and error for the UI.",
      files: [{ file: "frontend/src/hooks/useTasks.ts", language: "ts", code: useTasksSrc }],
      tip: "We update state only after the server succeeds, so the screen never shows a task that wasn't saved.",
    },
    {
      title: "Frontend: one reusable Button",
      description: "Every button in the app uses this component, with three looks: primary, secondary and danger.",
      files: [
        { file: "frontend/src/components/Button/Button.tsx", language: "tsx", code: buttonSrc },
        { file: "frontend/src/components/Button/Button.module.css", language: "css", code: buttonCssSrc },
      ],
    },
    {
      title: "Frontend: TaskForm (create and edit)",
      description:
        "One form for both actions: empty to add a task, pre-filled to edit one. It checks the title like the server does, " +
        "so the user sees mistakes before any request is sent.",
      files: [
        { file: "frontend/src/components/TaskForm/TaskForm.tsx", language: "tsx", code: taskFormSrc },
        { file: "frontend/src/components/TaskForm/TaskForm.module.css", language: "css", code: taskFormCssSrc },
      ],
    },
    {
      title: "Frontend: TaskList (read, update, delete)",
      description: "Shows every task with a checkbox, Edit and Delete. The task being edited turns into a TaskForm.",
      files: [
        { file: "frontend/src/components/TaskList/TaskList.tsx", language: "tsx", code: taskListSrc },
        { file: "frontend/src/components/TaskList/TaskList.module.css", language: "css", code: taskListCssSrc },
      ],
    },
    {
      title: "Frontend: TaskApp and App (put it together)",
      description:
        "TaskApp connects useTasks to the form and the list, and shows \"Loading tasks…\" and a red error box. " +
        "App.tsx just renders TaskApp.",
      files: [
        { file: "frontend/src/components/TaskApp/TaskApp.tsx", language: "tsx", code: taskAppSrc },
        { file: "frontend/src/components/TaskApp/TaskApp.module.css", language: "css", code: taskAppCssSrc },
        { file: "frontend/src/App.tsx", language: "tsx", code: appSrc },
      ],
    },
    {
      title: "Run both apps and test every scenario",
      description:
        "Keep the backend running (./mvnw spring-boot:run in backend/), start the frontend in another terminal, and open http://localhost:5173. " +
        "Go through the HLD scenarios, then stop the backend and refresh to see the error message.",
      command: "cd frontend\nnpm run dev",
      tip: "Open DevTools (F12) → Network to watch each request: method, URL, status code and JSON response.",
    },
  ],

  // 7. Try it live
  demo: {
    intro:
      "The finished app looks exactly like the React-only version, but every task now lives in PostgreSQL behind a Spring Boot API. " +
      "Use the skill below (with Claude Code or GitHub Copilot) to build the full project (backend + frontend) in your own folder.",
    screenshots: crudScreenshots("{id}"),
    skill: {
      name: "crud-java",
      description:
        "Asks for your PostgreSQL URL (no Docker or installs), then sets up the Spring Boot API and the React frontend, following the lesson's design, and tests every endpoint.",
      content: skillSrc,
    },
    nextSteps: [
      "Add GET /api/tasks?completed=true with @RequestParam(required = false) Boolean completed.",
      "Write a test with @SpringBootTest and MockMvc that checks 201, 400 and 404.",
      "Replace ddl-auto=update with Flyway migrations, the way real projects change tables.",
    ],
  },
};

export default javaCrudLesson;
