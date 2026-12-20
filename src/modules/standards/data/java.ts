import type { CodingStandard } from "./types";

export const javaStandard: CodingStandard = {
  id: "java",
  name: "Java + Spring Boot",
  kind: "language",
  tagline: "Clear naming, constructor injection, DTOs at the edges, exceptions handled in one place.",
  logo: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/java/java-original.svg",
  color: "#ea580c",
  tools: [
    { name: "Checkstyle (Google Java Style)", purpose: "Enforce naming and formatting rules", link: "https://checkstyle.org" },
    { name: "Spotless", purpose: "Format code automatically in the build", link: "https://github.com/diffplug/spotless" },
    { name: "SpotBugs", purpose: "Find common bugs such as null problems", link: "https://spotbugs.github.io" },
  ],
  sections: [
    {
      title: "Naming",
      rules: [
        {
          title: "Follow standard Java naming",
          why: "Every Java developer expects these names, so your code reads like everyone else's.",
          good: {
            language: "java",
            code: `package com.example.tasks;          // lowercase packages

public class TaskService { }        // PascalCase classes
private int maxTitleLength;         // camelCase fields and methods
public static final int MAX_TASKS = 100; // UPPER_SNAKE_CASE constants`,
          },
          bad: { language: "java", code: `public class task_service { }\nprivate int Max_Title_Length;` },
        },
        {
          title: "Name methods after what they do",
          why: "A method name that is a verb (findById, createTask) tells the reader what happens without opening it.",
          good: { language: "java", code: `Task findById(Long id)\nTask create(TaskRequest request)` },
          bad: { language: "java", code: `Task process(Long x)\nTask doIt(TaskRequest r)` },
        },
      ],
    },
    {
      title: "Spring structure",
      rules: [
        {
          title: "Layer the app: controller → service → repository",
          why: "Controllers handle HTTP, services hold business rules, repositories talk to the database.",
          good: {
            language: "text",
            code: `com.example.tasks/
├── controller/TaskController.java
├── service/TaskService.java
├── repository/TaskRepository.java
├── dto/TaskRequest.java
├── model/Task.java
└── exception/GlobalExceptionHandler.java`,
          },
        },
        {
          title: "Use constructor injection with final fields",
          why: "Dependencies are explicit, can't be null, and the class is easy to test without Spring.",
          good: {
            language: "java",
            code: `@Service
public class TaskService {
    private final TaskRepository repository;

    public TaskService(TaskRepository repository) {
        this.repository = repository;
    }
}`,
          },
          bad: { language: "java", code: `@Autowired\nprivate TaskRepository repository; // field injection` },
        },
        {
          title: "Use DTOs (records) for input and output, with validation",
          why: "Your database entity stays private, and invalid input is rejected before it reaches your logic.",
          good: {
            language: "java",
            code: `public record TaskRequest(
    @NotBlank @Size(max = 200) String title,
    boolean completed
) {}

@PostMapping
public ResponseEntity<Task> create(@Valid @RequestBody TaskRequest request) { ... }`,
          },
          bad: { language: "java", code: `@PostMapping\npublic Task create(@RequestBody Task task) { ... } // entity straight from the client` },
        },
      ],
    },
    {
      title: "Errors & nulls",
      rules: [
        {
          title: "Handle exceptions in one @RestControllerAdvice",
          why: "Every error returns the same JSON shape and the right status code.",
          good: {
            language: "java",
            code: `@RestControllerAdvice
public class GlobalExceptionHandler {
    @ExceptionHandler(TaskNotFoundException.class)
    public ResponseEntity<ErrorResponse> notFound(TaskNotFoundException ex) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(new ErrorResponse(ex.getMessage()));
    }
}`,
          },
        },
        {
          title: "Return Optional instead of null from lookups",
          why: "The caller is forced to handle the \"not found\" case instead of getting a NullPointerException later.",
          good: { language: "java", code: `return repository.findById(id)\n    .orElseThrow(() -> new TaskNotFoundException(id));` },
          bad: { language: "java", code: `Task task = repository.findById(id).get(); // throws if missing` },
        },
        {
          title: "Never swallow exceptions",
          why: "An empty catch hides bugs. Log the error or throw a meaningful one.",
          good: { language: "java", code: `catch (IOException ex) {\n    throw new StorageException("Could not save file", ex);\n}` },
          bad: { language: "java", code: `catch (Exception e) { }` },
        },
      ],
    },
  ],
};
