import type { Lesson } from "../../types/lesson";

// The whole project on one page (drawn by scripts/overview-diagrams/draw.py).
import overviewDiagram from "../../assets/diagrams/crud-fullstack/nextjs.svg";

// The UI is the same as the React-only lesson, so its screenshots show this app too.
import editScreenshot from "../../assets/screenshots/crud/react/edit.png";
import listScreenshot from "../../assets/screenshots/crud/react/list.png";

// The one skill file that builds this project (read from .claude/skills/).
import skillSrc from "../../../.claude/skills/crud-nextjs/SKILL.md?raw";

// The walkthrough shows the exact code of the finished project in demos/crud-fullstack/nextjs.
import schemaSrc from "../../demos/crud-fullstack/nextjs/db/schema.sql?raw";
import dbInitSrc from "../../demos/crud-fullstack/nextjs/scripts/db-init.mjs?raw";
import taskTypeSrc from "../../demos/crud-fullstack/nextjs/src/types/task.ts?raw";
import httpErrorSrc from "../../demos/crud-fullstack/nextjs/src/server/HttpError.ts?raw";
import dbSrc from "../../demos/crud-fullstack/nextjs/src/server/db.ts?raw";
import serviceSrc from "../../demos/crud-fullstack/nextjs/src/server/taskService.ts?raw";
import validationSrc from "../../demos/crud-fullstack/nextjs/src/server/validation.ts?raw";
import handleRouteSrc from "../../demos/crud-fullstack/nextjs/src/server/handleRoute.ts?raw";
import tasksRouteSrc from "../../demos/crud-fullstack/nextjs/src/app/api/tasks/route.ts?raw";
import taskByIdRouteSrc from "../../demos/crud-fullstack/nextjs/src/app/api/tasks/[id]/route.ts?raw";
import healthRouteSrc from "../../demos/crud-fullstack/nextjs/src/app/api/health/route.ts?raw";
import catchAllRouteSrc from "../../demos/crud-fullstack/nextjs/src/app/api/[...slug]/route.ts?raw";
import taskApiSrc from "../../demos/crud-fullstack/nextjs/src/services/taskApi.ts?raw";
import useTasksSrc from "../../demos/crud-fullstack/nextjs/src/hooks/useTasks.ts?raw";
import buttonSrc from "../../demos/crud-fullstack/nextjs/src/components/Button/Button.tsx?raw";
import buttonCssSrc from "../../demos/crud-fullstack/nextjs/src/components/Button/Button.module.css?raw";
import taskFormSrc from "../../demos/crud-fullstack/nextjs/src/components/TaskForm/TaskForm.tsx?raw";
import taskFormCssSrc from "../../demos/crud-fullstack/nextjs/src/components/TaskForm/TaskForm.module.css?raw";
import taskListSrc from "../../demos/crud-fullstack/nextjs/src/components/TaskList/TaskList.tsx?raw";
import taskListCssSrc from "../../demos/crud-fullstack/nextjs/src/components/TaskList/TaskList.module.css?raw";
import taskAppSrc from "../../demos/crud-fullstack/nextjs/src/components/TaskApp/TaskApp.tsx?raw";
import taskAppCssSrc from "../../demos/crud-fullstack/nextjs/src/components/TaskApp/TaskApp.module.css?raw";
import layoutSrc from "../../demos/crud-fullstack/nextjs/src/app/layout.tsx?raw";
import pageSrc from "../../demos/crud-fullstack/nextjs/src/app/page.tsx?raw";
import pageCssSrc from "../../demos/crud-fullstack/nextjs/src/app/page.module.css?raw";
import globalsCssSrc from "../../demos/crud-fullstack/nextjs/src/app/globals.css?raw";

const ENV_LOCAL = `DATABASE_URL=postgres://crud:crud@localhost:5432/crud_db`;

const PACKAGE_SCRIPTS = `"scripts": {
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "lint": "eslint",
  "db:init": "node --env-file=.env.local scripts/db-init.mjs"
}`;

const CURL_TESTS = `# Create (201)
curl -X POST http://localhost:3000/api/tasks -H "Content-Type: application/json" -d '{"title":"Buy milk"}'

# Read all (200) and one (200)
curl http://localhost:3000/api/tasks
curl http://localhost:3000/api/tasks/1

# Update (200)
curl -X PUT http://localhost:3000/api/tasks/1 -H "Content-Type: application/json" -d '{"title":"Buy oat milk","completed":true}'

# Validation errors (400) and not found (404)
curl -X POST http://localhost:3000/api/tasks -H "Content-Type: application/json" -d '{"title":""}'
curl http://localhost:3000/api/tasks/abc
curl http://localhost:3000/api/tasks/999
curl http://localhost:3000/api/nope

# Delete (204)
curl -i -X DELETE http://localhost:3000/api/tasks/1`;

export const nextjsCrudLesson: Lesson = {
  title: "CRUD Task Manager with Next.js + PostgreSQL",
  subtitle: "Frontend and backend in one app: pages, API and database, all with Next.js.",

  // 1. What is it?
  whatIs: {
    summary:
      "In the frontend-only lessons, tasks lived in the browser. In the Express lesson, you needed two apps: a React frontend and " +
      "a separate API server. Next.js puts both halves in one project. Folders under app/api become API URLs (the backend), " +
      "and the page itself can run on the server and read the database before the browser even gets the HTML. " +
      "You build the same Task Manager one more time, so you can see exactly what Next.js changes.",
    image: {
      src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/nextjs/nextjs-original.svg",
      alt: "Next.js logo",
      caption: "Next.js: a React framework for full-stack web apps",
    },
    overview: {
      src: overviewDiagram,
      alt: "Next.js + PostgreSQL: User, then TaskApp, then Route handlers, then PostgreSQL. Below: the steps for first load, create, update, delete.",
    },
    terms: [
      { term: "Next.js", meaning: "A framework on top of React that adds routing, server rendering and API routes." },
      { term: "App Router", meaning: "Next.js routing by folders: src/app/page.tsx is \"/\", src/app/api/tasks/route.ts is \"/api/tasks\"." },
      { term: "Route handler", meaning: "A route.ts file that exports GET, POST, PUT or DELETE functions: your backend endpoints." },
      { term: "Server Component", meaning: "The default kind of component. It runs only on the server, so it can read the database directly." },
      { term: "Client Component", meaning: "A component marked \"use client\". It runs in the browser and can use state and click handlers." },
      { term: "Suspense + streaming", meaning: "Send the page at once with a placeholder, then stream in the part that waits for the database." },
      { term: "Dynamic segment", meaning: "A folder named [id]: its value from the URL arrives in params.id." },
      { term: "REST + status codes", meaning: "Same as the Express lesson: POST 201, GET 200, PUT 200, DELETE 204, bad input 400, missing 404." },
      { term: ".env.local", meaning: "Next.js loads secrets from it. Only variables starting with NEXT_PUBLIC_ ever reach the browser." },
    ],
    problemStatement:
      "You want your Task Manager online with a real database, but you don't want to run and deploy two separate apps. " +
      "Build it as one Next.js app: an API that stores tasks in PostgreSQL with proper validation and error messages, " +
      "and a page that is rendered on the server, so the tasks arrive inside the HTML.",
    goals: [
      "Create a Next.js project with the App Router and TypeScript",
      "Build a REST API with route handlers: GET, POST, PUT and DELETE",
      "Save tasks in PostgreSQL with safe, parameterized SQL",
      "Validate input and return clear JSON errors with the right status codes",
      "Understand Server vs. Client Components and where each piece of code runs",
    ],
    statusCodes: [200, 201, 204, 400, 404, 500],
  },

  // 2. Prerequisites
  prerequisites: [
    {
      name: "The Next.js (or React-only) CRUD lesson",
      why: "The components (Button, TaskForm, TaskList) are reused as they are. This lesson is about what the server side of Next.js adds.",
    },
    {
      name: "Node.js 20.9+ (22 LTS recommended)",
      why: "Runs Next.js, and runs the small script that creates the database table.",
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
      name: "Basic REST and SQL",
      why: "Helpful but not required: the Express CRUD lesson explains both, and every query here is explained again.",
    },
    {
      name: "curl, Postman or Thunder Client",
      why: "To test the API by itself before you use the page.",
      check: "curl --version",
    },
  ],

  // 3. How it flows
  flow: {
    intro:
      "There are two moments. When the page opens, the server reads the tasks and sends ready-made HTML. " +
      "After that, every click goes from the browser to a route handler in the same app, which talks to PostgreSQL.",
    nodes: [
      { id: "user", label: "User", icon: "👤" },
      { id: "client", label: "TaskApp (client)", icon: "⚛️" },
      { id: "page", label: "page.tsx (server)", icon: "🖥️" },
      { id: "route", label: "Route handler", icon: "🚦" },
      { id: "service", label: "taskService", icon: "⚙️" },
      { id: "db", label: "PostgreSQL", icon: "🐘" },
    ],
    flows: [
      {
        name: "Read",
        steps: [
          { from: "user", to: "page", label: "User opens http://localhost:3000." },
          { from: "page", to: "user", label: "The page shell arrives at once, with \"Loading tasks…\" (Suspense)." },
          { from: "page", to: "service", label: "TaskLoader (server) calls taskService.findAll() directly: no fetch." },
          { from: "service", to: "db", label: "SELECT id, title, completed, created_at FROM tasks ORDER BY id." },
          { from: "page", to: "client", label: "<TaskApp initialTasks={tasks} /> is rendered and streamed into the same response." },
          { from: "client", to: "user", label: "The list replaces the placeholder, then TaskApp becomes clickable." },
        ],
      },
      {
        name: "Create",
        steps: [
          { from: "user", to: "client", label: "User types \"Buy milk\" and clicks Add task." },
          { from: "client", to: "route", label: "taskApi sends POST /api/tasks with a JSON body." },
          { from: "route", to: "service", label: "readTaskInput checks the body, then the handler calls create()." },
          { from: "service", to: "db", label: "INSERT INTO tasks ... RETURNING the new row (with its id)." },
          { from: "route", to: "client", label: "The handler answers 201 Created with the new task." },
          { from: "client", to: "user", label: "useTasks adds it to state; the task appears." },
        ],
      },
      {
        name: "Update",
        steps: [
          { from: "user", to: "client", label: "User ticks a task (or edits the title and clicks Save)." },
          { from: "client", to: "route", label: "PUT /api/tasks/2 → the [id] folder gives params.id = \"2\"." },
          { from: "route", to: "service", label: "parseId and readTaskInput pass, the handler calls update()." },
          { from: "service", to: "db", label: "UPDATE tasks SET ... WHERE id = 2 RETURNING the row." },
          { from: "route", to: "client", label: "200 OK with the updated task (404 if the id doesn't exist)." },
          { from: "client", to: "user", label: "The task is crossed out (or renamed)." },
        ],
      },
      {
        name: "Delete",
        steps: [
          { from: "user", to: "client", label: "User clicks Delete." },
          { from: "client", to: "route", label: "DELETE /api/tasks/2." },
          { from: "service", to: "db", label: "DELETE FROM tasks WHERE id = 2." },
          { from: "route", to: "client", label: "204 No Content: done, nothing to send back." },
          { from: "client", to: "user", label: "useTasks removes it from state; it's gone everywhere." },
        ],
      },
    ],
  },

  // 4. HLD & scenarios
  hld: {
    intro:
      "One app, one port (3000), but still clear layers. The big rule: code in src/server/ (SQL, the database password) " +
      "is only used by the server side, page.tsx and the route handlers, never by a \"use client\" component.",
    layers: [
      {
        name: "Client Components (browser)",
        description: "The interactive UI. Same components as the React lesson.",
        items: ["TaskApp (\"use client\")", "TaskForm", "TaskList", "Button", "useTasks"],
      },
      {
        name: "API client",
        description: "The only browser code that calls the API. Same origin, so the URL is just /api.",
        items: ["services/taskApi.ts"],
      },
      {
        name: "Server Component + route handlers (server)",
        description: "page.tsx reads tasks for the first render; route.ts files answer the API requests.",
        items: ["app/page.tsx", "api/tasks/route.ts", "api/tasks/[id]/route.ts", "api/[...slug]/route.ts"],
      },
      {
        name: "Validation + errors",
        description: "Check every request and turn every error into the same { message } JSON.",
        items: ["validation.ts: parseId, readTaskInput", "handleRoute.ts", "HttpError"],
      },
      {
        name: "Service",
        description: "All the SQL. Throws 404 when a task doesn't exist.",
        items: ["server/taskService.ts"],
      },
      {
        name: "Database: PostgreSQL",
        description: "Stores tasks permanently.",
        items: ["tasks (id, title, completed, created_at)", "server/db.ts: one shared pg Pool"],
      },
    ],
    scenarios: [
      {
        title: "Open the app",
        given: "Three tasks are saved in the database.",
        steps: ["Open http://localhost:3000", "Right-click → View page source"],
        result: "The tasks show right away (at most a short \"Loading tasks…\"), and their titles are already in the page source.",
      },
      {
        title: "Create a task",
        given: "The app and database are running.",
        steps: ["POST /api/tasks with { \"title\": \"Buy milk\" }"],
        result: "201 Created with { id: 1, title: \"Buy milk\", completed: false, createdAt: ... }.",
      },
      {
        title: "Send an empty title",
        given: "Any state.",
        steps: ["POST /api/tasks with { \"title\": \"\" }"],
        result: "400 with { message: \"Title is required.\" } and nothing is saved.",
      },
      {
        title: "Ask for a task that doesn't exist",
        given: "There is no task with id 999.",
        steps: ["GET /api/tasks/999"],
        result: "404 Not Found with { message: \"Task 999 not found.\" }.",
      },
      {
        title: "Call an unknown API URL",
        given: "Any state.",
        steps: ["GET /api/nope"],
        result: "404 with JSON { message: \"Route GET /api/nope not found.\" }, not an HTML page.",
      },
      {
        title: "Database is down",
        given: "PostgreSQL is stopped.",
        steps: ["Refresh the page"],
        result: "A red message: \"Cannot load tasks. Is PostgreSQL running, and is DATABASE_URL set in .env.local?\"",
      },
    ],
  },

  // 4b. LLD: UML class diagram + sequence diagrams
  lld: {
    intro:
      "Read the class diagram left → right: browser code (column 0), Next.js entry points that run on the server (column 1), " +
      "the shared server helpers (column 2), and the database (column 3). Arrows only point right: " +
      "the browser never imports server code, and only the service talks to PostgreSQL.",
    classDiagram: {
      classes: [
        {
          id: "app",
          name: "TaskApp",
          stereotype: "client component",
          attributes: ["+ initialTasks: Task[]", "+ initialError?: string", "- editingId: number | null"],
          methods: ["renders TaskForm + TaskList"],
          col: 0,
          row: 0,
        },
        {
          id: "hook",
          name: "useTasks",
          stereotype: "hook",
          attributes: ["- tasks: Task[]", "- error: string"],
          methods: ["- run(action): Promise<void>", "+ createTask(input)", "+ updateTask(id, input)", "+ deleteTask(id)"],
          col: 0,
          row: 1,
        },
        {
          id: "api",
          name: "taskApi",
          stereotype: "browser service",
          attributes: ["- API_URL = \"/api\""],
          methods: [
            "- request<T>(path, options): Promise<T>",
            "+ getAll(): Promise<Task[]>",
            "+ create(input): Promise<Task>",
            "+ update(id, input): Promise<Task>",
            "+ remove(id): Promise<void>",
          ],
          col: 0,
          row: 2,
        },
        {
          id: "page",
          name: "HomePage (page.tsx)",
          stereotype: "server component",
          attributes: [],
          methods: ["+ default HomePage(): <Suspense>", "- async TaskLoader(): await connection(), findAll()"],
          col: 1,
          row: 0,
        },
        {
          id: "tasksRoute",
          name: "api/tasks/route.ts",
          stereotype: "route handler",
          attributes: [],
          methods: ["+ GET(): Response  → 200", "+ POST(request): Response  → 201"],
          col: 1,
          row: 1,
        },
        {
          id: "idRoute",
          name: "api/tasks/[id]/route.ts",
          stereotype: "route handler",
          attributes: ["context.params: Promise<{ id }>"],
          methods: ["+ GET(req, ctx) → 200", "+ PUT(req, ctx) → 200", "+ DELETE(req, ctx) → 204"],
          col: 1,
          row: 2,
        },
        {
          id: "handle",
          name: "handleRoute",
          stereotype: "server helper",
          attributes: [],
          methods: ["+ handleRoute(handler): Promise<Response>"],
          col: 2,
          row: 0,
        },
        {
          id: "validation",
          name: "validation",
          stereotype: "server helper",
          attributes: [],
          methods: ["+ parseId(value): number", "+ readTaskInput(request): Promise<TaskInput>"],
          col: 2,
          row: 1,
        },
        {
          id: "service",
          name: "taskService",
          stereotype: "service",
          attributes: ["- COLUMNS: string"],
          methods: [
            "- toTask(row): Task",
            "+ findAll(): Promise<Task[]>",
            "+ findById(id): Promise<Task>",
            "+ create(input): Promise<Task>",
            "+ update(id, input): Promise<Task>",
            "+ remove(id): Promise<void>",
          ],
          col: 2,
          row: 2,
        },
        {
          id: "httpError",
          name: "HttpError",
          stereotype: "class extends Error",
          attributes: ["+ status: number", "+ message: string"],
          methods: ["+ constructor(status, message)"],
          col: 3,
          row: 0,
        },
        {
          id: "pool",
          name: "getPool()",
          stereotype: "pg.Pool (on globalThis)",
          attributes: ["- DATABASE_URL (.env.local)"],
          methods: ["+ query<T>(sql, params): Promise<Result>"],
          col: 3,
          row: 1,
        },
        {
          id: "table",
          name: "tasks",
          stereotype: "table",
          attributes: ["id: SERIAL  PK", "title: VARCHAR(200)  NOT NULL", "completed: BOOLEAN  DEFAULT false", "created_at: TIMESTAMPTZ  DEFAULT NOW()"],
          methods: [],
          col: 3,
          row: 2,
        },
      ],
      relations: [
        { from: "page", to: "app", kind: "uses", label: "renders, passes initialTasks" },
        { from: "app", to: "hook", kind: "uses", label: "calls" },
        { from: "hook", to: "api", kind: "uses", label: "calls" },
        { from: "api", to: "tasksRoute", kind: "uses", label: "HTTP /api/tasks" },
        { from: "api", to: "idRoute", kind: "uses", label: "HTTP /api/tasks/:id" },
        { from: "page", to: "service", kind: "uses", label: "findAll() directly" },
        { from: "tasksRoute", to: "handle", kind: "uses", label: "wraps" },
        { from: "idRoute", to: "validation", kind: "uses", label: "checks" },
        { from: "tasksRoute", to: "service", kind: "uses", label: "calls" },
        { from: "idRoute", to: "service", kind: "uses", label: "calls" },
        { from: "service", to: "httpError", kind: "uses", label: "throws 404" },
        { from: "handle", to: "httpError", kind: "uses", label: "reads status" },
        { from: "service", to: "pool", kind: "has", label: "query($1…)" },
        { from: "pool", to: "table", kind: "uses", label: "SQL" },
      ],
    },
    sequences: [
      {
        name: "Open the page (server render)",
        participants: [
          { id: "browser", label: "Browser" },
          { id: "page", label: "page.tsx" },
          { id: "service", label: "taskService" },
          { id: "db", label: "PostgreSQL" },
          { id: "app", label: "TaskApp" },
        ],
        messages: [
          { from: "browser", to: "page", label: "GET /" },
          { from: "page", to: "browser", label: "shell + <Suspense> \"Loading tasks…\"", reply: true },
          { from: "page", to: "page", label: "TaskLoader: await connection()" },
          { from: "page", to: "service", label: "findAll()" },
          { from: "service", to: "db", label: "SELECT … ORDER BY id" },
          { from: "db", to: "service", label: "rows", reply: true },
          { from: "service", to: "page", label: "Task[] (rows.map(toTask))", reply: true },
          { from: "page", to: "app", label: "<TaskApp initialTasks={tasks} />" },
          { from: "page", to: "browser", label: "streamed HTML with the tasks inside", reply: true },
          { from: "browser", to: "app", label: "hydrate: buttons start working" },
        ],
      },
      {
        name: "Update a task (200)",
        participants: [
          { id: "hook", label: "useTasks" },
          { id: "api", label: "taskApi" },
          { id: "route", label: "[id]/route.ts PUT" },
          { id: "validation", label: "validation" },
          { id: "service", label: "taskService" },
          { id: "db", label: "PostgreSQL" },
        ],
        messages: [
          { from: "hook", to: "api", label: "update(3, { title, completed })" },
          { from: "api", to: "route", label: "PUT /api/tasks/3" },
          { from: "route", to: "validation", label: "parseId(await params) → readTaskInput(request)" },
          { from: "validation", to: "route", label: "3, { title (trimmed), completed }", reply: true },
          { from: "route", to: "service", label: "update(3, input)" },
          { from: "service", to: "db", label: "UPDATE … WHERE id = $3 RETURNING" },
          { from: "db", to: "service", label: "rows[0]", reply: true },
          { from: "service", to: "route", label: "Task", reply: true },
          { from: "route", to: "api", label: "200 { id, title, completed, createdAt }", reply: true },
          { from: "api", to: "hook", label: "Task → setTasks(map)", reply: true },
        ],
      },
      {
        name: "Task not found (404)",
        participants: [
          { id: "client", label: "Client" },
          { id: "handle", label: "handleRoute" },
          { id: "route", label: "[id]/route.ts GET" },
          { id: "service", label: "taskService" },
          { id: "db", label: "PostgreSQL" },
        ],
        messages: [
          { from: "client", to: "route", label: "GET /api/tasks/999" },
          { from: "route", to: "handle", label: "handleRoute(async () => …)" },
          { from: "handle", to: "service", label: "findById(999)" },
          { from: "service", to: "db", label: "SELECT … WHERE id = $1" },
          { from: "db", to: "service", label: "no rows", reply: true },
          { from: "service", to: "handle", label: "throw HttpError(404, \"Task 999 not found.\")" },
          { from: "handle", to: "client", label: "404 { message: \"Task 999 not found.\" }", reply: true },
        ],
      },
    ],
    decisions: [
      { principle: "Server/client boundary", how: "Only TaskApp has \"use client\". Database code lives in src/server/ and is imported only by page.tsx and route handlers, so it never ships to the browser." },
      { principle: "Secrets stay on the server", how: "DATABASE_URL has no NEXT_PUBLIC_ prefix, so Next.js never puts it in browser code." },
      { principle: "Centralized error handling", how: "Handlers just throw HttpError; handleRoute is the only place that builds error responses, and it hides real bugs behind a safe 500." },
      { principle: "Parameterized queries", how: "Values go in as $1, $2…, never glued into the SQL string, so SQL injection is not possible." },
      { principle: "One shared pool", how: "getPool() creates the pg Pool once and keeps it on globalThis, so hot reloads in development don't open new connections each time." },
      { principle: "Same API contract", how: "Same URLs, JSON and messages as the Express, FastAPI and Spring Boot lessons, so the same curl tests and the same UI work." },
    ],
  },

  // 5. Set-up
  setup: {
    tools: [
      { name: "Node.js", version: "20.9+ (22 LTS recommended)", why: "Runs Next.js and the db:init script", link: "https://nodejs.org" },
      { name: "PostgreSQL", version: "16+", why: "Stores the tasks", link: "https://www.postgresql.org/download/" },
      { name: "Docker (optional)", version: "latest", why: "Run PostgreSQL with one command, no install", link: "https://www.docker.com/" },
      { name: "VS Code", version: "latest", why: "Code editor", link: "https://code.visualstudio.com" },
      { name: "Postman / Thunder Client", version: "latest", why: "Test the API by hand (curl works too)" },
    ],
    dependencies: [
      { name: "next, react, react-dom", kind: "dependency", why: "Next.js and React. Installed by create-next-app." },
      { name: "pg", kind: "dependency", why: "Connect to PostgreSQL and run SQL queries from the server code" },
      { name: "@types/pg", kind: "devDependency", why: "TypeScript types for pg" },
      { name: "typescript, @types/react, @types/node, eslint", kind: "devDependency", why: "Type checking and linting. Installed by create-next-app." },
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
      {
        label: "Create the Next.js project (TypeScript, App Router, src/ folder, no Tailwind)",
        command:
          'npx create-next-app@latest crud-nextjs --ts --app --src-dir --no-tailwind --eslint --import-alias "@/*" --use-npm --yes',
      },
      { label: "Go into the project folder", command: "cd crud-nextjs" },
      { label: "Add the PostgreSQL driver and its types", command: "npm install pg\nnpm install -D @types/pg" },
      { label: "Start the dev server", command: "npm run dev" },
    ],
    note:
      "Open http://localhost:3000. If create-next-app asks extra questions, the default answers are fine. " +
      "No cors, dotenv or nodemon: one app means one origin, Next.js loads .env.local itself, and it reloads on save.",
  },

  // 6. Walkthrough
  walkthrough: [
    {
      title: "Plan the folders",
      description:
        "In the App Router, folders are URLs. src/app/page.tsx is the page at \"/\", and every route.ts under src/app/api " +
        "is an API endpoint. We keep database code in src/server/ so it's obvious what must never run in the browser.",
      files: [
        {
          file: "Folder structure",
          language: "text",
          code: `crud-nextjs/
├── .env.local                     # DATABASE_URL (git-ignored)
├── db/schema.sql                  # the tasks table
├── scripts/db-init.mjs            # npm run db:init
└── src/
    ├── app/
    │   ├── layout.tsx             # HTML shell
    │   ├── page.tsx               # "/"  (Server Component)
    │   ├── globals.css
    │   └── api/
    │       ├── tasks/route.ts         # /api/tasks       GET, POST
    │       ├── tasks/[id]/route.ts    # /api/tasks/:id   GET, PUT, DELETE
    │       ├── health/route.ts        # /api/health      GET
    │       └── [...slug]/route.ts     # any other /api URL → JSON 404
    ├── server/                    # runs on the server only
    │   ├── db.ts  HttpError.ts  validation.ts  handleRoute.ts  taskService.ts
    ├── types/task.ts
    ├── services/taskApi.ts        # browser → /api
    ├── hooks/useTasks.ts
    └── components/                # Button, TaskForm, TaskList, TaskApp`,
        },
      ],
      tip: "Delete the SVG files in public/ from the template: we don't use them. We replace page.tsx and page.module.css later.",
    },
    {
      title: "Settings: .env.local and the db:init script",
      description:
        "Next.js reads .env.local automatically, for the server only. The URL matches the Docker command from Set-up. " +
        "Then add a db:init script to package.json: it uses Node's --env-file to read the same file.",
      files: [
        { file: ".env.local", language: "ini", code: ENV_LOCAL },
        { file: "package.json (scripts)", language: "json", code: PACKAGE_SCRIPTS },
      ],
      tip: "create-next-app's .gitignore already ignores .env*, so your password never ends up on GitHub.",
    },
    {
      title: "Create the tasks table",
      description:
        "schema.sql describes the table; SERIAL makes PostgreSQL create the id. db-init.mjs runs it once. " +
        "It is a plain Node script, outside Next.js, because it only runs when you set up the project.",
      files: [
        { file: "db/schema.sql", language: "sql", code: schemaSrc },
        { file: "scripts/db-init.mjs", language: "js", code: dbInitSrc },
      ],
      command: "npm run db:init",
      tip: "You should see \"✅ Database ready\". If not, check that PostgreSQL is running and .env.local is correct.",
    },
    {
      title: "The Task type",
      description: "Shared by the server and the browser. The database creates the id, so it's a number.",
      files: [{ file: "src/types/task.ts", language: "ts", code: taskTypeSrc }],
    },
    {
      title: "Server: the database pool and HttpError",
      description:
        "getPool() creates one pg Pool the first time it's needed. In development Next.js reloads modules on every save, " +
        "so we keep the pool on globalThis to reuse it. HttpError is an Error that carries a status code.",
      files: [
        { file: "src/server/db.ts", language: "ts", code: dbSrc },
        { file: "src/server/HttpError.ts", language: "ts", code: httpErrorSrc },
      ],
    },
    {
      title: "Server: the task service (all the SQL)",
      description:
        "Every query uses $1, $2 placeholders, which prevents SQL injection. toTask() turns a database row " +
        "(created_at, a Date) into the JSON shape the UI expects (createdAt, a string).",
      files: [{ file: "src/server/taskService.ts", language: "ts", code: serviceSrc }],
      tip: "RETURNING sends back the saved row, so the browser gets the new id without a second query.",
    },
    {
      title: "Server: validation and one error handler",
      description:
        "validation.ts uses the same rules as the React form: never trust the browser, anyone can call your API with curl. " +
        "handleRoute wraps every handler: HttpError becomes { message } with its status, anything else is logged and becomes a safe 500.",
      files: [
        { file: "src/server/validation.ts", language: "ts", code: validationSrc },
        { file: "src/server/handleRoute.ts", language: "ts", code: handleRouteSrc },
      ],
    },
    {
      title: "API: /api/tasks (GET all, POST)",
      description:
        "A route.ts file exports one function per HTTP method. They use the standard Web Request and Response, " +
        "so Response.json(data, { status: 201 }) is all you need. await connection() means \"only run for a real request\": " +
        "without it, Next.js could try to build the list once at build time.",
      files: [{ file: "src/app/api/tasks/route.ts", language: "ts", code: tasksRouteSrc }],
    },
    {
      title: "API: /api/tasks/[id] (GET one, PUT, DELETE)",
      description:
        "The folder name [id] is a dynamic segment: /api/tasks/7 gives params.id = \"7\". In Next.js 15 and later " +
        "params is a Promise, so we await it, then parseId turns it into a checked number.",
      files: [{ file: "src/app/api/tasks/[id]/route.ts", language: "ts", code: taskByIdRouteSrc }],
      tip: "DELETE answers with new Response(null, { status: 204 }): success, but no body.",
    },
    {
      title: "API: health check and a JSON 404",
      description:
        "Without the catch-all, an unknown /api URL would get Next.js's HTML 404 page. [...slug] matches any API URL that " +
        "no other folder matched and answers in our JSON error shape.",
      files: [
        { file: "src/app/api/health/route.ts", language: "ts", code: healthRouteSrc },
        { file: "src/app/api/[...slug]/route.ts", language: "ts", code: catchAllRouteSrc },
      ],
    },
    {
      title: "Test the API with curl",
      description:
        "Start the app with npm run dev and test the backend before writing any UI. Run these in a second terminal and compare with the HLD scenarios.",
      command: "npm run dev",
      files: [{ file: "Terminal", language: "bash", code: CURL_TESTS }],
      tip: "On Windows PowerShell, use curl.exe instead of curl, or send the same requests from Postman / Thunder Client.",
    },
    {
      title: "Browser: the API client and the hook",
      description:
        "taskApi.ts is the same as in the Express lesson, with one difference: the URL is just \"/api\". " +
        "The page and the API share one origin, so there is no CORS and no API URL setting. " +
        "useTasks starts from the tasks the server already loaded, so it doesn't need its own loading state.",
      files: [
        { file: "src/services/taskApi.ts", language: "ts", code: taskApiSrc },
        { file: "src/hooks/useTasks.ts", language: "ts", code: useTasksSrc },
      ],
    },
    {
      title: "Browser: Button, TaskForm and TaskList (unchanged)",
      description:
        "Copy them from the React or Next.js frontend-only lesson. They have no \"use client\" line: because TaskApp imports them, they run in the browser too.",
      files: [
        { file: "src/components/Button/Button.tsx", language: "tsx", code: buttonSrc },
        { file: "src/components/Button/Button.module.css", language: "css", code: buttonCssSrc },
        { file: "src/components/TaskForm/TaskForm.tsx", language: "tsx", code: taskFormSrc },
        { file: "src/components/TaskForm/TaskForm.module.css", language: "css", code: taskFormCssSrc },
        { file: "src/components/TaskList/TaskList.tsx", language: "tsx", code: taskListSrc },
        { file: "src/components/TaskList/TaskList.module.css", language: "css", code: taskListCssSrc },
      ],
    },
    {
      title: "Browser: TaskApp, the client boundary",
      description:
        "\"use client\" on the first line marks where browser code starts. TaskApp gets initialTasks as a prop from the server " +
        "and handles every click from then on.",
      files: [
        { file: "src/components/TaskApp/TaskApp.tsx", language: "tsx", code: taskAppSrc },
        { file: "src/components/TaskApp/TaskApp.module.css", language: "css", code: taskAppCssSrc },
      ],
      tip: "Props from a Server Component to a Client Component must be plain data (strings, numbers, arrays, objects): that's why createdAt is a string.",
    },
    {
      title: "Server: the layout and the page",
      description:
        "Replace the template's files. page.tsx is a Server Component. HomePage sends the page shell at once with a <Suspense> " +
        "\"Loading tasks…\" placeholder; TaskLoader waits for a real request (connection()), calls taskService.findAll() directly " +
        "and passes the tasks to TaskApp, which streams into the same response. If the database is down it shows a friendly message instead of crashing.",
      files: [
        { file: "src/app/layout.tsx", language: "tsx", code: layoutSrc },
        { file: "src/app/page.tsx", language: "tsx", code: pageSrc },
        { file: "src/app/page.module.css", language: "css", code: pageCssSrc },
        { file: "src/app/globals.css", language: "css", code: globalsCssSrc },
      ],
    },
    {
      title: "Run it and test every scenario",
      description:
        "Open http://localhost:3000 and go through the HLD scenarios: add, empty title, tick, edit, delete, refresh. " +
        "Then open View page source: the task titles are already in the HTML. Finally run a production build.",
      command: "npm run dev\n\n# in another terminal, when you're done:\nnpm run build",
      tip: "DevTools (F12) → Network: the first page load makes no /api/tasks request, but every click does.",
    },
  ],

  // 7. Try it live
  demo: {
    intro:
      "The finished app looks exactly like the React version (screenshots below), but the list comes from PostgreSQL and " +
      "the page and the API are one Next.js app. Use the skill below (with Claude Code or GitHub Copilot) to build it in your own folder.",
    screenshots: [
      {
        src: listScreenshot,
        alt: "Task Manager with four tasks, one marked as done",
        caption: "The list is rendered on the server from PostgreSQL and streamed into the page.",
      },
      {
        src: editScreenshot,
        alt: "Task Manager with one task in edit mode showing Save and Cancel buttons",
        caption: "Saving an edit sends PUT /api/tasks/:id to a route handler in the same app.",
      },
    ],
    skill: {
      name: "crud-nextjs",
      description:
        "Asks for your PostgreSQL URL (no Docker or installs), then creates the Next.js app, writes the route handlers, server code and UI following the lesson's design, and tests every endpoint.",
      content: skillSrc,
    },
    nextSteps: [
      "Add import \"server-only\" at the top of the files in src/server/: the build then fails if a client component ever imports them.",
      "Try Server Actions: replace POST /api/tasks with an async function marked \"use server\" called from the form.",
      "Add a filter (All / Active / Done) with a search param: /?filter=done, read in page.tsx.",
      "Deploy it: push to GitHub, import it on a hosting service, and set DATABASE_URL there.",
    ],
  },
};

export default nextjsCrudLesson;
