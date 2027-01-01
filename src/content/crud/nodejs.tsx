import type { Lesson } from "../../types/lesson";

// The whole project on one page (drawn by scripts/overview-diagrams/draw.py).
import overviewDiagram from "../../assets/diagrams/crud/nodejs.svg";

import { DOCKER_DATABASE_URL, PGADMIN_DATABASE_URL, postgresInstall } from "./postgresInstall";
import { crudCurlTests, crudFrontendClasses, crudFrontendSteps, crudScenarios, crudScreenshots } from "./shared";

// The two skill files that build this project: same app, different database set-up (read from .claude/skills/).
import dockerSkillSrc from "../../../.claude/skills/crud-react-nodejs-postgressql-docker/SKILL.md?raw";
import pgAdminSkillSrc from "../../../.claude/skills/crud-react-nodejs-postgressql-pgadmin/SKILL.md?raw";

// Backend code: demos/crud/nodejs/backend
import packageJsonSrc from "../../demos/crud/nodejs/backend/package.json?raw";
import envSrc from "../../demos/crud/nodejs/backend/src/config/env.js?raw";
import dbSrc from "../../demos/crud/nodejs/backend/src/config/db.js?raw";
import schemaSrc from "../../demos/crud/nodejs/backend/src/db/schema.sql?raw";
import initSrc from "../../demos/crud/nodejs/backend/src/db/init.js?raw";
import httpErrorSrc from "../../demos/crud/nodejs/backend/src/utils/HttpError.js?raw";
import serviceSrc from "../../demos/crud/nodejs/backend/src/services/task.service.js?raw";
import validateSrc from "../../demos/crud/nodejs/backend/src/middlewares/validate.js?raw";
import errorHandlerSrc from "../../demos/crud/nodejs/backend/src/middlewares/errorHandler.js?raw";
import controllerSrc from "../../demos/crud/nodejs/backend/src/controllers/task.controller.js?raw";
import routesSrc from "../../demos/crud/nodejs/backend/src/routes/task.routes.js?raw";
import appSrc from "../../demos/crud/nodejs/backend/src/app.js?raw";
import serverSrc from "../../demos/crud/nodejs/backend/src/server.js?raw";

// Frontend: the shared React app (demos/crud/frontend), see ./shared.ts

const backendEnv = (databaseUrl: string) => `PORT=8000
DATABASE_URL=${databaseUrl}
CORS_ORIGIN=http://localhost:5173`;

const USEFUL_SQL = `-- Get all records
SELECT * FROM public.tasks;

-- Get only first 10 records
SELECT * FROM public.tasks LIMIT 10;

-- Count total records
SELECT COUNT(*) FROM public.tasks;

-- Get latest records (if id is sequential)
SELECT * FROM public.tasks ORDER BY id DESC LIMIT 10;`;

export const nodejsCrudLesson: Lesson = {
    title: "CRUD API with React + Node.js (Express)",
    subtitle: "Move your tasks from the browser to a real server and database.",

    // 1. What is it?
    whatIs: {
        summary:
            "In the React-only lesson, tasks lived in your browser's localStorage. That works on one computer, " +
            "but open the app on your phone and your tasks are gone. Real apps keep data on a server. " +
            "In this lesson you build a REST API with Node.js and Express that saves tasks in a PostgreSQL database, " +
            "then connect your React app to it. Same Task Manager on screen, a real backend behind it.",
        image: {
            src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/express/express-original.svg",
            alt: "Express logo",
            caption: "Express: a minimal web framework for Node.js",
        },
        overview: {
            src: overviewDiagram,
            alt: "CRUD API: React + Express: User, then React, then Express API, then PostgreSQL. Below: the steps for create, read, update, delete.",
        },
        terms: [
            { term: "API", meaning: "A set of URLs your frontend calls to read or change data on the server." },
            { term: "REST", meaning: "A common API style: URLs are things (/api/tasks), HTTP methods are actions." },
            { term: "HTTP method", meaning: "POST = Create, GET = Read, PUT = Update, DELETE = Delete." },
            { term: "Status code", meaning: "The server's answer: 200 OK, 201 Created, 204 No Content, 400 Bad input, 404 Not found." },
            { term: "Express", meaning: "A small Node.js framework for building APIs with routes and middleware." },
            { term: "Middleware", meaning: "A function that runs before your route, e.g. to check the input." },
            { term: "PostgreSQL", meaning: "A popular, free SQL database that stores the tasks permanently." },
            { term: "CORS", meaning: "A browser rule: the API must say which website (our React app) may call it." },
        ],
        problemStatement:
            "Your Task Manager only remembers tasks in one browser. Build an API that stores tasks in a database, " +
            "so every device sees the same list. The API must check the input, return clear error messages, " +
            "and the React app must show loading and error states.",
        goals: [
            "Build a REST API with Express 5 using routes, controllers and services",
            "Save data in PostgreSQL with safe, parameterized SQL queries",
            "Validate input and return proper status codes (201, 204, 400, 404)",
            "Handle every error in one place and send clean JSON messages",
            "Connect the React app to the API with fetch, plus loading and error states",
        ],
        statusCodes: [200, 201, 204, 400, 404, 500],
    },

    // 2. Prerequisites
    prerequisites: [
        {
            name: "The React-only CRUD lesson",
            why: "We reuse its frontend. This lesson only replaces where the data is stored.",
        },
        {
            name: "Node.js 22 or newer",
            why: "Runs the API. We use Node's built-in --watch and --env-file, so no extra tools are needed.",
            check: "node -v",
            link: "https://nodejs.org",
        },
        {
            name: "Docker Desktop, or PostgreSQL 16+ with pgAdmin",
            why: "The database. You need only one of them. Set-up shows both ways, step by step (with pgAdmin, just open it to check).",
            check: "docker --version",
            link: "https://www.docker.com/products/docker-desktop/",
        },
        {
            name: "An API client",
            why: "To test the API before the frontend exists: curl (built in), Postman or Thunder Client.",
            check: "curl --version",
        },
        {
            name: "Basic SQL",
            why: "You'll read simple SELECT, INSERT, UPDATE and DELETE queries. Each one is explained.",
        },
    ],

    // 3. How it flows
    flow: {
        intro:
            "Now every action travels over the network: the React app sends an HTTP request, Express checks it, " +
            "the service talks to PostgreSQL, and the JSON answer comes back to update the screen.",
        nodes: [
            { id: "user", label: "User", icon: "👤" },
            { id: "ui", label: "React UI", icon: "⚛️" },
            { id: "api", label: "taskApi.ts", icon: "📡" },
            { id: "express", label: "Express route", icon: "🚦" },
            { id: "service", label: "task.service", icon: "⚙️" },
            { id: "db", label: "PostgreSQL", icon: "🐘" },
        ],
        flows: [
            {
                name: "Create",
                steps: [
                    { from: "user", to: "ui", label: 'User types "Buy milk" and clicks Add task.' },
                    { from: "ui", to: "api", label: "useTasks calls taskApi.create({ title, completed })." },
                    { from: "api", to: "express", label: "fetch sends POST /api/tasks with a JSON body." },
                    { from: "express", to: "service", label: "validateTask checks the title, then the controller calls create()." },
                    { from: "service", to: "db", label: "INSERT INTO tasks ... RETURNING the new row (with its id)." },
                    { from: "express", to: "api", label: "Express answers 201 Created with the new task as JSON." },
                    { from: "ui", to: "user", label: "React adds the task to state and re-renders the list." },
                ],
            },
            {
                name: "Read",
                steps: [
                    { from: "user", to: "ui", label: 'User opens the app; useTasks starts and shows "Loading tasks…".' },
                    { from: "api", to: "express", label: "fetch sends GET /api/tasks." },
                    { from: "service", to: "db", label: "SELECT id, title, completed ... FROM tasks ORDER BY id." },
                    { from: "express", to: "api", label: "Express answers 200 OK with an array of tasks." },
                    { from: "ui", to: "user", label: "The loading text disappears and the tasks are shown." },
                ],
            },
            {
                name: "Update",
                steps: [
                    { from: "user", to: "ui", label: "User edits a title (or ticks the checkbox) and saves." },
                    { from: "api", to: "express", label: "fetch sends PUT /api/tasks/2 with the new title and completed." },
                    { from: "express", to: "service", label: "validateId and validateTask pass, the controller calls update()." },
                    { from: "service", to: "db", label: "UPDATE tasks SET ... WHERE id = 2 RETURNING the updated row." },
                    { from: "express", to: "api", label: "200 OK with the updated task (or 404 if the id doesn't exist)." },
                    { from: "ui", to: "user", label: "React replaces that task in state; the list updates." },
                ],
            },
            {
                name: "Delete",
                steps: [
                    { from: "user", to: "ui", label: "User clicks Delete." },
                    { from: "api", to: "express", label: "fetch sends DELETE /api/tasks/2." },
                    { from: "service", to: "db", label: "DELETE FROM tasks WHERE id = 2." },
                    { from: "express", to: "api", label: "204 No Content: success, nothing to send back." },
                    { from: "ui", to: "user", label: "React removes the task from state; it's gone everywhere." },
                ],
            },
        ],
    },

    // 4. HLD & scenarios
    hld: {
        intro:
            "Two apps talk over HTTP. Each layer has one job, so a bug is easy to find: wrong data on screen? Check React. " +
            "Wrong status code? Check the controller. Wrong row saved? Check the service.",
        layers: [
            {
                name: "Frontend: React (port 5173)",
                description: "Same UI as before, plus loading and error states.",
                items: ["TaskApp", "TaskForm", "TaskList", "useTasks"],
            },
            {
                name: "API client",
                description: "The only frontend file that knows the server's URL.",
                items: ["services/taskApi.ts: fetch + error handling"],
            },
            {
                name: "Express: routes + middleware",
                description: "Matches the URL and checks the input before anything else runs.",
                items: ["task.routes.js", "validateId", "validateTask", "cors", "express.json"],
            },
            {
                name: "Controller",
                description: "Speaks HTTP: reads the request, picks the status code, sends JSON.",
                items: ["task.controller.js"],
            },
            {
                name: "Service",
                description: "The business logic and SQL. Throws 404 when a task doesn't exist.",
                items: ["task.service.js"],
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
            "HLD showed the layers. LLD (low-level design) opens them up: every module with its data and functions " +
            "(class diagram), and the exact order of function calls for one request (sequence diagrams). " +
            "Read the class diagram left → right: the React app calls the router, the router calls middleware and the controller, " +
            "the controller calls the service, and only the service talks to PostgreSQL.",
        classDiagram: {
            classes: [
                {
                    id: "server",
                    name: "server.js",
                    stereotype: "entry point",
                    attributes: [],
                    methods: ["+ app.listen(env.port)"],
                    col: 0,
                    row: 0,
                },
                ...crudFrontendClasses,
                {
                    id: "app",
                    name: "app",
                    stereotype: "Express app",
                    attributes: [],
                    methods: ["+ use(cors), use(express.json())", '+ get("/api/health")', '+ use("/api/tasks", taskRoutes)', "+ use(notFound), use(errorHandler)"],
                    col: 1,
                    row: 0,
                },
                {
                    id: "routes",
                    name: "taskRoutes",
                    stereotype: "Router",
                    attributes: [],
                    methods: [
                        "GET    /     → getAll",
                        "GET    /:id  → validateId, getOne",
                        "POST   /     → validateTask, create",
                        "PUT    /:id  → validateId, validateTask, update",
                        "DELETE /:id  → validateId, remove",
                    ],
                    col: 1,
                    row: 1,
                },
                {
                    id: "errors",
                    name: "errorHandler",
                    stereotype: "middleware",
                    attributes: [],
                    methods: ["+ notFound(req, res): void", "+ errorHandler(err, req, res, next): void"],
                    col: 2,
                    row: 0,
                },
                {
                    id: "controller",
                    name: "taskController",
                    stereotype: "controller",
                    attributes: [],
                    methods: [
                        "+ getAll(req, res): Promise<void>",
                        "+ getOne(req, res): Promise<void>",
                        "+ create(req, res): Promise<void>",
                        "+ update(req, res): Promise<void>",
                        "+ remove(req, res): Promise<void>",
                    ],
                    col: 2,
                    row: 1,
                },
                {
                    id: "validate",
                    name: "validate",
                    stereotype: "middleware",
                    attributes: [],
                    methods: ["+ validateId(req, res, next): void", "+ validateTask(req, res, next): void"],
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
                    id: "service",
                    name: "taskService",
                    stereotype: "service",
                    attributes: ["- COLUMNS: string"],
                    methods: ["+ findAll(): Promise<Task[]>", "+ findById(id): Promise<Task>", "+ create(input): Promise<Task>", "+ update(id, input): Promise<Task>", "+ remove(id): Promise<void>"],
                    col: 3,
                    row: 1,
                },
                {
                    id: "pool",
                    name: "pool",
                    stereotype: "pg.Pool",
                    attributes: ["- connectionString: DATABASE_URL"],
                    methods: ["+ query(sql, params): Promise<Result>"],
                    col: 4,
                    row: 1,
                },
                {
                    id: "table",
                    name: "tasks",
                    stereotype: "table",
                    attributes: ["id: SERIAL  PK", "title: VARCHAR(200)  NOT NULL", "completed: BOOLEAN  DEFAULT false", "created_at: TIMESTAMPTZ  DEFAULT NOW()"],
                    methods: [],
                    col: 4,
                    row: 2,
                },
            ],
            relations: [
                { from: "server", to: "app", kind: "uses", label: "starts" },
                { from: "hook", to: "api", kind: "uses", label: "calls" },
                { from: "api", to: "routes", kind: "uses", label: "HTTP /api/tasks" },
                { from: "app", to: "routes", kind: "has", label: "mounts" },
                { from: "app", to: "errors", kind: "has", label: "last middleware" },
                { from: "routes", to: "controller", kind: "uses", label: "calls" },
                { from: "routes", to: "validate", kind: "uses", label: "runs first" },
                { from: "controller", to: "service", kind: "uses", label: "calls" },
                { from: "service", to: "httpError", kind: "uses", label: "throws 404" },
                { from: "errors", to: "httpError", kind: "uses", label: "reads status" },
                { from: "service", to: "pool", kind: "has", label: "query($1…)" },
                { from: "pool", to: "table", kind: "uses", label: "SQL" },
            ],
        },
        sequences: [
            {
                name: "Update a task (200)",
                participants: [
                    { id: "hook", label: "useTasks" },
                    { id: "api", label: "taskApi" },
                    { id: "router", label: "taskRoutes" },
                    { id: "validate", label: "validate" },
                    { id: "controller", label: "taskController" },
                    { id: "service", label: "taskService" },
                    { id: "db", label: "PostgreSQL" },
                ],
                messages: [
                    { from: "hook", to: "api", label: "update(3, { title, completed })" },
                    { from: "api", to: "router", label: "PUT /api/tasks/3" },
                    { from: "router", to: "validate", label: "validateId → validateTask" },
                    { from: "validate", to: "validate", label: "trim title, check types" },
                    { from: "validate", to: "controller", label: "next() → update(req, res)" },
                    { from: "controller", to: "service", label: "update(3, req.body)" },
                    { from: "service", to: "db", label: "UPDATE … WHERE id = $3 RETURNING" },
                    { from: "db", to: "service", label: "rows[0]", reply: true },
                    { from: "service", to: "controller", label: "Task", reply: true },
                    { from: "controller", to: "api", label: "200 { id, title, completed, createdAt }", reply: true },
                    { from: "api", to: "hook", label: "Task → setTasks(map)", reply: true },
                ],
            },
            {
                name: "Empty title (400)",
                participants: [
                    { id: "client", label: "Client" },
                    { id: "router", label: "taskRoutes" },
                    { id: "validate", label: "validate" },
                    { id: "errors", label: "errorHandler" },
                ],
                messages: [
                    { from: "client", to: "router", label: 'POST /api/tasks { title: "" }' },
                    { from: "router", to: "validate", label: "validateTask(req, res, next)" },
                    { from: "validate", to: "validate", label: 'title.trim() === ""' },
                    { from: "validate", to: "errors", label: 'throw HttpError(400, "Title is required.")' },
                    { from: "errors", to: "client", label: '400 { message: "Title is required." }', reply: true },
                ],
            },
            {
                name: "Task not found (404)",
                participants: [
                    { id: "client", label: "Client" },
                    { id: "router", label: "taskRoutes" },
                    { id: "controller", label: "taskController" },
                    { id: "service", label: "taskService" },
                    { id: "db", label: "PostgreSQL" },
                    { id: "errors", label: "errorHandler" },
                ],
                messages: [
                    { from: "client", to: "router", label: "GET /api/tasks/999" },
                    { from: "router", to: "controller", label: "validateId ✓ → getOne(req, res)" },
                    { from: "controller", to: "service", label: "findById(999)" },
                    { from: "service", to: "db", label: "SELECT … WHERE id = $1" },
                    { from: "db", to: "service", label: "no rows", reply: true },
                    { from: "service", to: "errors", label: "throw HttpError(404) (Express 5 forwards it)" },
                    { from: "errors", to: "client", label: '404 { message: "Task 999 not found." }', reply: true },
                ],
            },
            {
                name: "Database down (500)",
                participants: [
                    { id: "client", label: "Client" },
                    { id: "router", label: "taskRoutes" },
                    { id: "controller", label: "taskController" },
                    { id: "service", label: "taskService" },
                    { id: "db", label: "PostgreSQL" },
                    { id: "errors", label: "errorHandler" },
                ],
                messages: [
                    { from: "client", to: "router", label: "GET /api/tasks" },
                    { from: "router", to: "controller", label: "getAll(req, res)" },
                    { from: "controller", to: "service", label: "findAll()" },
                    { from: "service", to: "db", label: "SELECT … ORDER BY id" },
                    { from: "db", to: "service", label: "ECONNREFUSED", reply: true },
                    { from: "service", to: "errors", label: "pool.query() rejects (Express 5 forwards it)" },
                    { from: "errors", to: "errors", label: "no err.status → 500, console.error(err)" },
                    { from: "errors", to: "client", label: '500 { message: "Something went wrong on the server." }', reply: true },
                ],
            },
        ],
        decisions: [
            { principle: "Single responsibility", how: "Routes route, middleware validates, controllers speak HTTP, services speak SQL. Each file has one reason to change." },
            { principle: "Fail fast", how: "validateId and validateTask stop bad requests before the database; env.js stops the server if DATABASE_URL is missing." },
            { principle: "Centralized error handling", how: "Code just throws HttpError; errorHandler is the only place that builds error responses." },
            { principle: "Parameterized queries", how: "Values go in as $1, $2…, never glued into the SQL string, so SQL injection is not possible." },
            { principle: "One-way dependencies", how: "React → routes → controller → service → database. The service never imports the controller, and React never knows about SQL." },
        ],
    },

    // 5. Set-up
    setup: {
        tools: [
            { name: "Node.js", version: "22+ (LTS)", why: "Runs the API and the React dev server", link: "https://nodejs.org" },
            { name: "Docker Desktop", version: "latest", why: "Way 1: run PostgreSQL with one command, no install", link: "https://www.docker.com/products/docker-desktop/" },
            { name: "PostgreSQL + pgAdmin 4", version: "16+", why: "Way 2: PostgreSQL on your computer, managed with clicks", link: "https://www.postgresql.org/download/" },
            { name: "VS Code", version: "latest", why: "Code editor", link: "https://code.visualstudio.com" },
            { name: "Postman / Thunder Client", version: "latest", why: "Test the API by hand (curl works too)" },
        ],
        dependencies: [
            { name: "express", kind: "dependency", why: "Backend: routes, middleware and JSON responses" },
            { name: "cors", kind: "dependency", why: "Backend: allow the React app (port 5173) to call the API" },
            { name: "pg", kind: "dependency", why: "Backend: connect to PostgreSQL and run SQL queries" },
            { name: "react, react-dom, vite, typescript", kind: "dependency", why: "Frontend: same as the React-only lesson; fetch is built in, nothing extra" },
        ],
        databaseInstall: postgresInstall,
        commands: [
            { label: "Create the project folder", command: "mkdir crud-app\ncd crud-app" },
            { label: "Create the backend and install its 3 dependencies", command: "mkdir backend\ncd backend\nnpm init -y\nnpm install express cors pg" },
            { label: "Create the frontend (from the crud-app folder)", command: "npm create vite@latest frontend -- --template react-ts\ncd frontend\nnpm install" },
        ],
        note: "No dotenv or nodemon needed: Node 22 can load .env files (--env-file) and restart on changes (--watch) by itself.",
    },

    // 6. Walkthrough
    walkthrough: [
        {
            title: "Plan the folders",
            description: "One folder for each app. The backend is split into layers, exactly like the HLD. " + "The frontend reuses the React-only lesson and only changes how data is loaded.",
            files: [
                {
                    file: "Folder structure",
                    language: "text",
                    code: `crud-app/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── env.js              # Reads .env settings
│   │   │   └── db.js               # PostgreSQL connection pool
│   │   ├── db/
│   │   │   ├── schema.sql          # The tasks table
│   │   │   └── init.js             # Creates the table
│   │   ├── utils/HttpError.js      # Error with a status code
│   │   ├── middlewares/
│   │   │   ├── validate.js         # Checks id and body
│   │   │   └── errorHandler.js     # 404 + all errors as JSON
│   │   ├── services/task.service.js        # SQL queries
│   │   ├── controllers/task.controller.js  # HTTP in/out
│   │   ├── routes/task.routes.js           # URL → controller
│   │   ├── app.js                  # Builds the Express app
│   │   └── server.js               # Starts it
│   ├── .env
│   └── package.json
└── frontend/                       # React app (from the React-only lesson)
    ├── src/
    │   ├── types/task.ts
    │   ├── services/taskApi.ts     # NEW: replaces taskStorage.ts
    │   ├── hooks/useTasks.ts       # Now async, with loading + error
    │   └── components/             # Button, TaskForm, TaskList, TaskApp
    └── .env`,
                },
            ],
        },
        {
            title: "Backend: add the scripts to package.json",
            description: '"type": "module" lets us use import/export. The scripts use Node\'s built-in --env-file to load .env ' + "and --watch to restart when you save a file.",
            files: [{ file: "backend/package.json", language: "json", code: packageJsonSrc }],
        },
        {
            title: "Backend: create the .env file",
            description:
                "Settings that change between computers go here, never in the code. Create one .env file: use the Docker or the pgAdmin version, " +
                "whichever you chose in Set-up, and replace YOUR_PASSWORD. Using your own PostgreSQL login? Replace crud with your username too.",
            files: [
                { file: "backend/.env (Docker, port 5433)", language: "ini", code: backendEnv(DOCKER_DATABASE_URL) },
                { file: "backend/.env (pgAdmin, port 5432)", language: "ini", code: backendEnv(PGADMIN_DATABASE_URL) },
            ],
            tip: "Add .env and node_modules to a .gitignore file so passwords never end up on GitHub.",
        },
        {
            title: "Backend: read the settings",
            description: "env.js reads the settings once and stops with a clear message if DATABASE_URL is missing.",
            files: [{ file: "backend/src/config/env.js", language: "js", code: envSrc }],
        },
        {
            title: "Backend: connect to PostgreSQL",
            description:
                "A pool keeps a few database connections open and shares them between requests. The error listener keeps the API running if PostgreSQL stops: requests get a 500 until it's back.",
            files: [{ file: "backend/src/config/db.js", language: "js", code: dbSrc }],
        },
        {
            title: "Backend: create the tasks table",
            description:
                "schema.sql describes the table. SERIAL makes PostgreSQL create the id for us. init.js runs the SQL once. Already created the table in Set-up? Running it again is safe: IF NOT EXISTS skips it.",
            files: [
                { file: "backend/src/db/schema.sql", language: "sql", code: schemaSrc },
                { file: "backend/src/db/init.js", language: "js", code: initSrc },
            ],
            command: "npm run db:init",
            tip: 'You should see "✅ Database ready". If not, check that PostgreSQL is running and the .env is correct.',
        },
        {
            title: "Backend: an error with a status code",
            description: 'Throwing new HttpError(404, "...") anywhere tells the error handler exactly what to send back.',
            files: [{ file: "backend/src/utils/HttpError.js", language: "js", code: httpErrorSrc }],
        },
        {
            title: "Backend: the service (all the SQL)",
            description: "Every query uses $1, $2 placeholders instead of putting values into the SQL string. " + "This prevents SQL injection, the most common database attack.",
            files: [{ file: "backend/src/services/task.service.js", language: "js", code: serviceSrc }],
            tip: "RETURNING sends back the saved row, so the frontend gets the new id without a second query.",
        },
        {
            title: "Backend: validate input and handle errors",
            description:
                "validate.js uses the same rules as the React form. Never trust the frontend: anyone can call your API with curl. " +
                "errorHandler.js turns every error into JSON and hides real bugs behind a safe message.",
            files: [
                { file: "backend/src/middlewares/validate.js", language: "js", code: validateSrc },
                { file: "backend/src/middlewares/errorHandler.js", language: "js", code: errorHandlerSrc },
            ],
        },
        {
            title: "Backend: the controller",
            description:
                "Each function is one line of real work: call the service and send the right status code. " + "Express 5 catches errors from async functions for you, so there's no try/catch here.",
            files: [{ file: "backend/src/controllers/task.controller.js", language: "js", code: controllerSrc }],
        },
        {
            title: "Backend: the routes",
            description: 'Each line reads like a sentence: "PUT /:id → check the id → check the body → update".',
            files: [{ file: "backend/src/routes/task.routes.js", language: "js", code: routesSrc }],
        },
        {
            title: "Backend: build and start the app",
            description: "app.js puts everything together in order: CORS and JSON parsing first, then routes, then the 404 and error handlers last. " + "server.js only starts listening.",
            files: [
                { file: "backend/src/app.js", language: "js", code: appSrc },
                { file: "backend/src/server.js", language: "js", code: serverSrc },
            ],
            command: "npm run dev",
        },
        {
            title: "Backend: test every endpoint with curl",
            description: "Test the API before writing any frontend code. Run these in a second terminal and compare with the HLD scenarios.",
            files: [
                {
                    file: "Terminal",
                    language: "bash",
                    code: crudCurlTests("400"),
                },
            ],
            tip: "On Windows PowerShell, use curl.exe instead of curl, or test the same requests in Postman / Thunder Client.",
        },
        ...crudFrontendSteps("npm run dev"),
        {
            title: "Some useful SQL queries",
            description:
                "Look inside PostgreSQL to see the tasks your app saved. With Docker, open a SQL prompt with the command below " +
                "(type \\q to quit). In pgAdmin, right-click crud_db > Query Tool. Then run any of these queries.",
            command: "docker exec -it taskmanager-postgres psql -U crud -d crud_db",
            files: [{ file: "PostgreSQL", language: "sql", code: USEFUL_SQL }],
            tip: "In pgAdmin you can also see the tasks without SQL: right-click the tasks table > View/Edit Data > All Rows.",
        },
    ],

    // 7. Try it live
    demo: {
        intro:
            "The finished app looks exactly like the React-only version, but every task now lives in PostgreSQL. " +
            "Use a skill below (with Claude Code or GitHub Copilot) to build the full project (backend + frontend) in your own folder. " +
            "Pick the one that matches your database: Docker or pgAdmin.",
        screenshots: crudScreenshots(":id"),
        skill: [
            {
                label: "Database in Docker",
                name: "crud-react-nodejs-postgressql-docker",
                description:
                    "Runs PostgreSQL in a Docker container (port 5433), then sets up and builds the Express API and the React frontend, following the lesson's design, and tests every endpoint.",
                content: dockerSkillSrc,
            },
            {
                label: "Database in pgAdmin",
                name: "crud-react-nodejs-postgressql-pgadmin",
                description:
                    "Guides you through creating the login and database in pgAdmin (no Docker), then sets up and builds the Express API and the React frontend, following the lesson's design, and tests every endpoint.",
                content: pgAdminSkillSrc,
            },
        ],
        nextSteps: [
            "Add GET /api/tasks?completed=true to filter tasks on the server.",
            'Add a "Clear completed" endpoint: DELETE /api/tasks?completed=true.',
            "Show a small spinner on the button while a request is running.",
        ],
    },
};

export default nodejsCrudLesson;
