/**
 * Parts shared by every "React + backend" CRUD lesson (Node.js, Python, Java).
 * The React app is the same for all of them (demos/crud/frontend): only the backend changes,
 * because every backend speaks the same API: /api/tasks, JSON { id, title, completed, createdAt }, errors as { message }.
 * (.ts, not .tsx: content/index.ts only treats .tsx files as lessons.)
 */
import type { HldScenario, Image, UmlClass, WalkthroughStep } from "../../types/lesson";

// The frontend looks exactly like the React-only lesson (same components and styles).
import editScreenshot from "../../assets/screenshots/crud/react/edit.png";
import listScreenshot from "../../assets/screenshots/crud/react/list.png";

// The one shared React frontend: demos/crud/frontend
import taskTypeSrc from "../../demos/crud/frontend/src/types/task.ts?raw";
import taskApiSrc from "../../demos/crud/frontend/src/services/taskApi.ts?raw";
import useTasksSrc from "../../demos/crud/frontend/src/hooks/useTasks.ts?raw";
import taskListSrc from "../../demos/crud/frontend/src/components/TaskList/TaskList.tsx?raw";
import taskAppSrc from "../../demos/crud/frontend/src/components/TaskApp/TaskApp.tsx?raw";
import taskAppCssSrc from "../../demos/crud/frontend/src/components/TaskApp/TaskApp.module.css?raw";

export const CRUD_FRONTEND_ENV = `VITE_API_URL=http://localhost:8000/api`;

/** The frontend steps of the walkthrough. `runBackend` is the command that starts this lesson's API. */
export function crudFrontendSteps(runBackend: string): WalkthroughStep[] {
  return [
    {
      title: "Frontend: copy the React-only app and set the API URL",
      description:
        "Copy src/ from the React-only lesson into frontend/src (Button, TaskForm and the styles stay exactly the same). " +
        "Delete services/taskStorage.ts: the server replaces it. Then create frontend/.env.",
      files: [{ file: "frontend/.env", language: "ini", code: CRUD_FRONTEND_ENV }],
      tip: "Vite only exposes variables that start with VITE_ to your React code.",
    },
    {
      title: "Frontend: the id is now a number",
      description: "The database creates ids (1, 2, 3...), so the Task type changes from string to number.",
      files: [{ file: "frontend/src/types/task.ts", language: "ts", code: taskTypeSrc }],
    },
    {
      title: "Frontend: the API client",
      description:
        "taskApi.ts replaces the localStorage code. One request() helper handles the URL, JSON, " +
        "the server's { message } errors and the case where the server is not running.",
      files: [{ file: "frontend/src/services/taskApi.ts", language: "ts", code: taskApiSrc }],
    },
    {
      title: "Frontend: make useTasks async",
      description:
        "The hook now loads tasks from the server, waits for each API call, and only updates state when the server says OK. " +
        "It also exposes loading and error for the UI.",
      files: [{ file: "frontend/src/hooks/useTasks.ts", language: "ts", code: useTasksSrc }],
      tip: "We update state only after the server succeeds, so the screen never shows a task that wasn't saved.",
    },
    {
      title: "Frontend: show loading and errors",
      description: "TaskList only changes its id types to number. TaskApp shows \"Loading tasks…\" and a red error box.",
      files: [
        { file: "frontend/src/components/TaskList/TaskList.tsx", language: "tsx", code: taskListSrc },
        { file: "frontend/src/components/TaskApp/TaskApp.tsx", language: "tsx", code: taskAppSrc },
        { file: "frontend/src/components/TaskApp/TaskApp.module.css", language: "css", code: taskAppCssSrc },
      ],
    },
    {
      title: "Run both apps and test every scenario",
      description:
        `Keep the backend running (${runBackend} in backend/), start the frontend in another terminal, and open http://localhost:5173. ` +
        "Go through the HLD scenarios, then stop the backend and refresh to see the error message.",
      command: "cd frontend\nnpm run dev",
      tip: "Open DevTools (F12) → Network to watch each request: method, URL, status code and JSON response.",
    },
  ];
}

/** "Try it live" screenshots. `idParam` is how this backend writes the id in a URL: ":id" or "{id}". */
export function crudScreenshots(idParam: string): Image[] {
  return [
    {
      src: listScreenshot,
      alt: "Task Manager with four tasks loaded from the API, one marked as done",
      caption: "Tasks loaded from the API (GET /api/tasks).",
    },
    {
      src: editScreenshot,
      alt: "Task Manager with one task in edit mode showing Save and Cancel buttons",
      caption: `Saving an edit sends PUT /api/tasks/${idParam}.`,
    },
  ];
}

/** HLD scenarios: the same API, so the same results. `validationStatus` is 400 (Express, Spring) or 422 (FastAPI). */
export function crudScenarios(validationStatus: string): HldScenario[] {
  return [
    {
      title: "Create a task",
      given: "The API and database are running.",
      steps: ["POST /api/tasks with { \"title\": \"Buy milk\" }"],
      result: "201 Created with { id: 1, title: \"Buy milk\", completed: false, createdAt: ... }.",
    },
    {
      title: "Send an empty title",
      given: "Any state.",
      steps: ["POST /api/tasks with { \"title\": \"\" }"],
      result: `${validationStatus} with { message: "Title is required." } and nothing is saved.`,
    },
    {
      title: "Ask for a task that doesn't exist",
      given: "There is no task with id 999.",
      steps: ["GET /api/tasks/999"],
      result: "404 Not Found with { message: \"Task 999 not found.\" }.",
    },
    {
      title: "Same tasks on every device",
      given: "You added 3 tasks on your laptop.",
      steps: ["Open the app in another browser"],
      result: "The same 3 tasks appear, because they come from the database.",
    },
    {
      title: "Backend is stopped",
      given: "The React app is open but the API is not running.",
      steps: ["Refresh the page"],
      result: "A red message: \"Cannot reach the server. Is the backend running?\"",
    },
    {
      title: "Delete a task",
      given: "Task 2 exists.",
      steps: ["DELETE /api/tasks/2"],
      result: "204 No Content, then GET /api/tasks/2 returns 404.",
    },
  ];
}

/** The curl checks: same URLs and bodies for every backend. */
export function crudCurlTests(validationStatus: string): string {
  return `# Create (201)
curl -X POST http://localhost:8000/api/tasks -H "Content-Type: application/json" -d '{"title":"Buy milk"}'

# Read all (200) and one (200)
curl http://localhost:8000/api/tasks
curl http://localhost:8000/api/tasks/1

# Update (200)
curl -X PUT http://localhost:8000/api/tasks/1 -H "Content-Type: application/json" -d '{"title":"Buy oat milk","completed":true}'

# Validation error (${validationStatus}) and not found (404)
curl -X POST http://localhost:8000/api/tasks -H "Content-Type: application/json" -d '{"title":""}'
curl http://localhost:8000/api/tasks/999

# Delete (204)
curl -i -X DELETE http://localhost:8000/api/tasks/1`;
}

/** The two frontend boxes of the LLD class diagram (column 0). */
export const crudFrontendClasses: UmlClass[] = [
  {
    id: "api",
    name: "taskApi",
    stereotype: "frontend service",
    attributes: ["- API_URL: string"],
    methods: [
      "- request<T>(path, options): Promise<T>",
      "+ getAll(): Promise<Task[]>",
      "+ create(input): Promise<Task>",
      "+ update(id, input): Promise<Task>",
      "+ remove(id): Promise<void>",
    ],
    col: 0,
    row: 1,
  },
  {
    id: "hook",
    name: "useTasks",
    stereotype: "hook",
    attributes: ["- tasks: Task[]", "- loading: boolean", "- error: string"],
    methods: ["- run(action): Promise<void>", "+ createTask(input: TaskInput)", "+ updateTask(id: number, input)", "+ deleteTask(id: number)"],
    col: 0,
    row: 2,
  },
];
