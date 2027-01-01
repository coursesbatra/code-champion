import type { Lesson } from "../../types/lesson";

// The whole project on one page (drawn by scripts/overview-diagrams/draw.py).
import overviewDiagram from "../../assets/diagrams/crud/python.svg";

import { crudCurlTests, crudFrontendClasses, crudFrontendSteps, crudScenarios, crudScreenshots } from "./shared";

// The one skill file that builds this project (read from .claude/skills/).
import skillSrc from "../../../.claude/skills/crud-python/SKILL.md?raw";

// Backend code: demos/crud/python/backend
import pyprojectSrc from "../../demos/crud/python/backend/pyproject.toml?raw";
import gitignoreSrc from "../../demos/crud/python/backend/.gitignore?raw";
import configSrc from "../../demos/crud/python/backend/app/config.py?raw";
import databaseSrc from "../../demos/crud/python/backend/app/database.py?raw";
import modelsSrc from "../../demos/crud/python/backend/app/models.py?raw";
import schemasSrc from "../../demos/crud/python/backend/app/schemas.py?raw";
import errorsSrc from "../../demos/crud/python/backend/app/errors.py?raw";
import serviceSrc from "../../demos/crud/python/backend/app/services/task_service.py?raw";
import routerSrc from "../../demos/crud/python/backend/app/routers/tasks.py?raw";
import mainSrc from "../../demos/crud/python/backend/app/main.py?raw";

// Frontend: the shared React app (demos/crud/frontend), see ./shared.ts

const BACKEND_ENV = `DATABASE_URL=postgresql+psycopg://crud:crud@localhost:5432/crud_db
CORS_ORIGIN=http://localhost:5173`;


export const pythonCrudLesson: Lesson = {
  title: "CRUD API with React + Python (FastAPI)",
  subtitle: "Move your tasks from the browser to a Python API and a real database.",

  // 1. What is it?
  whatIs: {
    summary:
      "In the React-only lesson, tasks lived in your browser's localStorage, so they were gone on any other device. " +
      "Real apps keep data on a server. In this lesson you build a REST API in Python with FastAPI that saves tasks " +
      "in PostgreSQL, then connect your React app to it. FastAPI uses normal Python type hints to check every request " +
      "and even writes interactive API docs for you. Same Task Manager on screen, a real backend behind it.",
    image: {
      src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/fastapi/fastapi-original.svg",
      alt: "FastAPI logo",
      caption: "FastAPI: a modern, fast Python framework for building APIs",
    },
    overview: {
      src: overviewDiagram,
      alt: "CRUD API: React + FastAPI: User, then React, then FastAPI, then PostgreSQL. Below: the steps for create, read, update, delete.",
    },
    terms: [
      { term: "API", meaning: "A set of URLs your frontend calls to read or change data on the server." },
      { term: "REST", meaning: "A common API style: URLs are things (/api/tasks), HTTP methods are actions." },
      { term: "FastAPI", meaning: "A Python framework for APIs. It reads your type hints to validate input and build docs." },
      { term: "Type hint", meaning: "A label like task_id: int that says what type a value must be." },
      { term: "Pydantic", meaning: "The library FastAPI uses to check request bodies against a class (a schema)." },
      { term: "SQLAlchemy", meaning: "An ORM: you work with Python classes, it writes the SQL for PostgreSQL." },
      { term: "Session", meaning: "One conversation with the database. Changes are saved when you call commit()." },
      { term: "Dependency (Depends)", meaning: "Something FastAPI creates for each request and passes to your function, like a database session." },
      { term: "uv", meaning: "A fast tool that installs Python, creates the project's .venv and adds packages. It replaces pip and venv." },
      { term: "pyproject.toml", meaning: "The project's settings file: its name, Python version and the packages it needs." },
      { term: "422 Unprocessable Content", meaning: "FastAPI's status code for \"the JSON is fine, but the values are wrong\"." },
    ],
    problemStatement:
      "Your Task Manager only remembers tasks in one browser. Build a Python API that stores tasks in a database, " +
      "so every device sees the same list. The API must check the input, return clear error messages, " +
      "and the React app must show loading and error states.",
    goals: [
      "Build a REST API with FastAPI using routers, services and models",
      "Save data in PostgreSQL with SQLAlchemy 2 (typed models, sessions, commit)",
      "Validate input with Pydantic and return proper status codes (201, 204, 404, 422)",
      "Send every error in one JSON format with custom exception handlers",
      "Try the API in the automatic /docs page, then connect the React app with fetch",
    ],
    statusCodes: [200, 201, 204, 404, 422, 500],
  },

  // 2. Prerequisites
  prerequisites: [
    {
      name: "The React-only CRUD lesson",
      why: "We reuse its frontend. This lesson only replaces where the data is stored.",
    },
    {
      name: "uv",
      why: "Manages Python for this project: installs Python 3.12 if you don't have it, creates the .venv and adds packages. No pip needed.",
      check: "uv --version",
      link: "https://docs.astral.sh/uv/getting-started/installation/",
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
      name: "Basic Python",
      why: "Functions, classes, if and return. Type hints and decorators (@) are explained as they appear.",
    },
  ],

  // 3. How it flows
  flow: {
    intro:
      "Every action travels over the network: React sends an HTTP request, FastAPI checks it with Pydantic, " +
      "the service talks to PostgreSQL through SQLAlchemy, and the JSON answer comes back to update the screen.",
    nodes: [
      { id: "user", label: "User", icon: "👤" },
      { id: "ui", label: "React UI", icon: "⚛️" },
      { id: "api", label: "taskApi.ts", icon: "📡" },
      { id: "router", label: "FastAPI router", icon: "🚦" },
      { id: "service", label: "task_service", icon: "⚙️" },
      { id: "db", label: "PostgreSQL", icon: "🐘" },
    ],
    flows: [
      {
        name: "Create",
        steps: [
          { from: "user", to: "ui", label: "User types \"Buy milk\" and clicks Add task." },
          { from: "ui", to: "api", label: "useTasks calls taskApi.create({ title, completed })." },
          { from: "api", to: "router", label: "fetch sends POST /api/tasks with a JSON body." },
          { from: "router", to: "service", label: "Pydantic checks TaskInput, then create(db, data) runs." },
          { from: "service", to: "db", label: "db.add(task) and db.commit(): INSERT INTO tasks ..." },
          { from: "router", to: "api", label: "201 Created with the new task (TaskOut) as JSON." },
          { from: "ui", to: "user", label: "React adds the task to state and re-renders the list." },
        ],
      },
      {
        name: "Read",
        steps: [
          { from: "user", to: "ui", label: "User opens the app; \"Loading tasks…\" is shown." },
          { from: "api", to: "router", label: "fetch sends GET /api/tasks." },
          { from: "service", to: "db", label: "select(Task).order_by(Task.id)" },
          { from: "router", to: "api", label: "200 OK with a list of tasks." },
          { from: "ui", to: "user", label: "The loading text disappears and the tasks are shown." },
        ],
      },
      {
        name: "Update",
        steps: [
          { from: "user", to: "ui", label: "User edits a title (or ticks the checkbox) and saves." },
          { from: "api", to: "router", label: "fetch sends PUT /api/tasks/2 with the new title and completed." },
          { from: "router", to: "service", label: "task_id must be an int > 0, the body must pass TaskInput." },
          { from: "service", to: "db", label: "Load task 2, change its fields, commit(): UPDATE tasks ..." },
          { from: "router", to: "api", label: "200 OK with the updated task (or 404 if it doesn't exist)." },
          { from: "ui", to: "user", label: "React replaces that task in state; the list updates." },
        ],
      },
      {
        name: "Delete",
        steps: [
          { from: "user", to: "ui", label: "User clicks Delete." },
          { from: "api", to: "router", label: "fetch sends DELETE /api/tasks/2." },
          { from: "service", to: "db", label: "db.delete(task) and commit(): DELETE FROM tasks ..." },
          { from: "router", to: "api", label: "204 No Content: success, nothing to send back." },
          { from: "ui", to: "user", label: "React removes the task from state; it's gone everywhere." },
        ],
      },
    ],
  },

  // 4. HLD & scenarios
  hld: {
    intro:
      "Two apps talk over HTTP. Each layer has one job, so a bug is easy to find: wrong data on screen? Check React. " +
      "Wrong status code? Check the router or errors.py. Wrong row saved? Check the service.",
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
        name: "FastAPI app (port 8000)",
        description: "Creates the app, the table, CORS and the error handlers.",
        items: ["main.py", "CORSMiddleware", "errors.py"],
      },
      {
        name: "Router + schemas",
        description: "Matches the URL, checks the body and the id, picks the status code.",
        items: ["routers/tasks.py", "TaskInput", "TaskOut"],
      },
      {
        name: "Service",
        description: "The database logic. Raises NotFoundError when a task doesn't exist. Knows nothing about HTTP.",
        items: ["services/task_service.py"],
      },
      {
        name: "Data: SQLAlchemy + PostgreSQL",
        description: "The Task model maps to the tasks table. One session per request.",
        items: ["models.py: Task", "database.py: engine, get_db", "tasks (id, title, completed, created_at)"],
      },
    ],
    scenarios: [
      ...crudScenarios("422"),
      {
        title: "Send a wrong type",
        given: "Any state.",
        steps: ["POST /api/tasks with { \"title\": \"Read\", \"completed\": \"yes\" }"],
        result: "422 with { message: \"completed: Input should be a valid boolean\" }.",
      },
    ],
  },

  // 4b. LLD
  lld: {
    intro:
      "The class diagram shows every module with its data and functions, read left → right: React calls the router, " +
      "the router validates with the schemas and calls the service, and only the service uses the Task model and the database. " +
      "The sequence diagrams show the exact calls for one request, including the error paths.",
    classDiagram: {
      classes: [
        {
          id: "main",
          name: "main.py",
          stereotype: "FastAPI app",
          attributes: ["+ app: FastAPI"],
          methods: ["- lifespan(app): create_all()", "+ add_middleware(CORSMiddleware)", "+ include_router(tasks.router)", "+ health(): dict"],
          col: 0,
          row: 0,
        },
        ...crudFrontendClasses,
        {
          id: "errors",
          name: "errors.py",
          stereotype: "exception handlers",
          attributes: [],
          methods: ["+ register_error_handlers(app)", "  NotFoundError → 404", "  RequestValidationError → 422", "  HTTPException, Exception → 500"],
          col: 1,
          row: 0,
        },
        {
          id: "router",
          name: "tasks.router",
          stereotype: "APIRouter /api/tasks",
          attributes: ["Db = Depends(get_db)", "TaskId = Path(gt=0)"],
          methods: [
            "GET    \"\"          → get_all",
            "GET    /{task_id} → get_one",
            "POST   \"\"          → create (201)",
            "PUT    /{task_id} → update",
            "DELETE /{task_id} → remove (204)",
          ],
          col: 1,
          row: 1,
        },
        {
          id: "input",
          name: "TaskInput",
          stereotype: "Pydantic BaseModel",
          attributes: ["+ title: str", "+ completed: StrictBool = False"],
          methods: ["+ check_title(value): str  @field_validator"],
          col: 1,
          row: 2,
        },
        {
          id: "notFound",
          name: "NotFoundError",
          stereotype: "Exception",
          attributes: ["+ message: str"],
          methods: ["+ __init__(message)"],
          col: 2,
          row: 0,
        },
        {
          id: "service",
          name: "task_service",
          stereotype: "service",
          attributes: [],
          methods: [
            "+ find_all(db): list[Task]",
            "+ find_by_id(db, task_id): Task",
            "+ create(db, data): Task",
            "+ update(db, task_id, data): Task",
            "+ remove(db, task_id): None",
          ],
          col: 2,
          row: 1,
        },
        {
          id: "output",
          name: "TaskOut",
          stereotype: "Pydantic BaseModel",
          attributes: ["+ id: int", "+ title: str", "+ completed: bool", "+ created_at → \"createdAt\""],
          methods: [],
          col: 2,
          row: 2,
        },
        {
          id: "config",
          name: "Settings",
          stereotype: "BaseSettings",
          attributes: ["+ database_url: str", "+ cors_origin: str"],
          methods: [],
          col: 3,
          row: 0,
        },
        {
          id: "database",
          name: "database.py",
          stereotype: "module",
          attributes: ["+ engine: Engine", "+ SessionLocal: sessionmaker", "+ Base: DeclarativeBase"],
          methods: ["+ get_db(): Generator[Session]"],
          col: 3,
          row: 1,
        },
        {
          id: "model",
          name: "Task",
          stereotype: "SQLAlchemy model",
          attributes: ["+ id: Mapped[int]", "+ title: Mapped[str]", "+ completed: Mapped[bool]", "+ created_at: Mapped[datetime]"],
          methods: [],
          col: 4,
          row: 1,
        },
        {
          id: "table",
          name: "tasks",
          stereotype: "table",
          attributes: ["id: INTEGER  PK", "title: VARCHAR(200)  NOT NULL", "completed: BOOLEAN  DEFAULT false", "created_at: TIMESTAMPTZ  DEFAULT now()"],
          methods: [],
          col: 4,
          row: 2,
        },
      ],
      relations: [
        { from: "main", to: "errors", kind: "uses", label: "registers" },
        { from: "main", to: "router", kind: "has", label: "include_router" },
        { from: "hook", to: "api", kind: "uses", label: "calls" },
        { from: "api", to: "router", kind: "uses", label: "HTTP /api/tasks" },
        { from: "router", to: "input", kind: "uses", label: "validates body" },
        { from: "router", to: "output", kind: "uses", label: "response_model" },
        { from: "router", to: "service", kind: "uses", label: "calls" },
        { from: "router", to: "database", kind: "uses", label: "Depends(get_db)" },
        { from: "service", to: "notFound", kind: "uses", label: "raises" },
        { from: "errors", to: "notFound", kind: "uses", label: "→ 404" },
        { from: "service", to: "model", kind: "uses", label: "select / add / delete" },
        { from: "database", to: "config", kind: "uses", label: "database_url" },
        { from: "model", to: "table", kind: "realizes", label: "__tablename__" },
      ],
    },
    sequences: [
      {
        name: "Update a task (200)",
        participants: [
          { id: "hook", label: "useTasks" },
          { id: "api", label: "taskApi" },
          { id: "router", label: "tasks.router" },
          { id: "pydantic", label: "TaskInput" },
          { id: "service", label: "task_service" },
          { id: "db", label: "PostgreSQL" },
        ],
        messages: [
          { from: "hook", to: "api", label: "update(3, { title, completed })" },
          { from: "api", to: "router", label: "PUT /api/tasks/3" },
          { from: "router", to: "pydantic", label: "TaskInput(**body)" },
          { from: "pydantic", to: "pydantic", label: "check_title(): strip, length" },
          { from: "pydantic", to: "router", label: "data ✓", reply: true },
          { from: "router", to: "service", label: "update(db, 3, data)" },
          { from: "service", to: "db", label: "SELECT … WHERE id = 3" },
          { from: "service", to: "db", label: "commit(): UPDATE tasks …" },
          { from: "service", to: "router", label: "Task", reply: true },
          { from: "router", to: "api", label: "200 TaskOut { …, createdAt }", reply: true },
          { from: "api", to: "hook", label: "Task → setTasks(map)", reply: true },
        ],
      },
      {
        name: "Empty title (422)",
        participants: [
          { id: "client", label: "Client" },
          { id: "fastapi", label: "FastAPI" },
          { id: "pydantic", label: "TaskInput" },
          { id: "errors", label: "errors.py" },
        ],
        messages: [
          { from: "client", to: "fastapi", label: "POST /api/tasks { title: \"\" }" },
          { from: "fastapi", to: "pydantic", label: "validate body" },
          { from: "pydantic", to: "fastapi", label: "ValueError(\"Title is required.\")", reply: true },
          { from: "fastapi", to: "errors", label: "RequestValidationError → invalid_input()" },
          { from: "errors", to: "client", label: "422 { message: \"Title is required.\" }", reply: true },
        ],
      },
      {
        name: "Task not found (404)",
        participants: [
          { id: "client", label: "Client" },
          { id: "router", label: "tasks.router" },
          { id: "service", label: "task_service" },
          { id: "db", label: "PostgreSQL" },
          { id: "errors", label: "errors.py" },
        ],
        messages: [
          { from: "client", to: "router", label: "GET /api/tasks/999" },
          { from: "router", to: "service", label: "find_by_id(db, 999)" },
          { from: "service", to: "db", label: "db.get(Task, 999)" },
          { from: "db", to: "service", label: "None", reply: true },
          { from: "service", to: "errors", label: "raise NotFoundError(\"Task 999 not found.\")" },
          { from: "errors", to: "client", label: "404 { message: \"Task 999 not found.\" }", reply: true },
        ],
      },
    ],
    decisions: [
      { principle: "Single responsibility", how: "The router speaks HTTP, schemas validate, the service talks to the database, errors.py builds error responses." },
      { principle: "HTTP stays at the edge", how: "The service raises NotFoundError, not HTTPException, so it can be reused from a script or a test without FastAPI." },
      { principle: "Validate at the boundary", how: "Pydantic checks every body and id before your code runs; StrictBool rejects \"yes\" or 1." },
      { principle: "Dependency injection", how: "Depends(get_db) gives each request its own session and always closes it, even after an error." },
      { principle: "Separate input and output models", how: "TaskInput has only what a client may send; TaskOut decides exactly what goes back (and names it createdAt)." },
      { principle: "One error format", how: "Every error is { message }, the same as the Node.js lesson, so the React app works unchanged." },
    ],
  },

  // 5. Set-up
  setup: {
    tools: [
      { name: "uv", version: "latest", why: "Installs Python and the packages, runs the API", link: "https://docs.astral.sh/uv/" },
      { name: "Python", version: "3.12+", why: "Runs the API (uv installs it for you if it's missing)" },
      { name: "Node.js", version: "22+ (LTS)", why: "Runs the React dev server", link: "https://nodejs.org" },
      { name: "PostgreSQL", version: "16+", why: "Stores the tasks", link: "https://www.postgresql.org/download/" },
      { name: "Docker (optional)", version: "latest", why: "Run PostgreSQL with one command, no install", link: "https://www.docker.com/" },
      { name: "VS Code + Python extension", version: "latest", why: "Editor with type checking for Python", link: "https://code.visualstudio.com" },
    ],
    dependencies: [
      { name: "fastapi[standard]", kind: "dependency", why: "Backend: the framework, the uvicorn server and the fastapi dev command" },
      { name: "sqlalchemy", kind: "dependency", why: "Backend: models, sessions and queries (the ORM)" },
      { name: "psycopg[binary]", kind: "dependency", why: "Backend: the PostgreSQL driver SQLAlchemy uses" },
      { name: "pydantic-settings", kind: "dependency", why: "Backend: read DATABASE_URL and CORS_ORIGIN from .env" },
      { name: "react, react-dom, vite, typescript", kind: "dependency", why: "Frontend: same as the React-only lesson; fetch is built in, nothing extra" },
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
        label: "Install uv (once). Windows PowerShell:",
        command: 'powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"',
      },
      { label: "Install uv (once). macOS / Linux:", command: "curl -LsSf https://astral.sh/uv/install.sh | sh" },
      { label: "Create the project and the backend", command: "mkdir crud-app\ncd crud-app\nuv init backend --bare --python 3.12\ncd backend" },
      { label: "Add the 4 packages (uv creates .venv and uv.lock for you)", command: 'uv add "fastapi[standard]" sqlalchemy "psycopg[binary]" pydantic-settings' },
      { label: "Create the frontend (from the crud-app folder)", command: "npm create vite@latest frontend -- --template react-ts\ncd frontend\nnpm install" },
    ],
    note:
      "No activate step: uv run always uses the project's .venv. If uv can't find Python 3.12, it downloads it automatically.",
  },

  // 6. Walkthrough
  walkthrough: [
    {
      title: "Plan the folders",
      description:
        "One folder for each app. The backend is split into layers, exactly like the HLD. " +
        "The frontend reuses the React-only lesson and only changes how data is loaded.",
      files: [
        {
          file: "Folder structure",
          language: "text",
          code: `crud-app/
├── backend/
│   ├── .venv/                 # Created by uv (never commit it)
│   ├── .env
│   ├── .gitignore
│   ├── pyproject.toml         # Dependencies (written by uv add)
│   ├── uv.lock                # Exact versions (written by uv, commit it)
│   └── app/
│       ├── __init__.py        # Empty: makes app/ a Python package
│       ├── main.py            # Builds the FastAPI app
│       ├── config.py          # Reads .env settings
│       ├── database.py        # Engine, session, get_db
│       ├── models.py          # Task table (SQLAlchemy)
│       ├── schemas.py         # TaskInput / TaskOut (Pydantic)
│       ├── errors.py          # NotFoundError + error handlers
│       ├── services/
│       │   ├── __init__.py
│       │   └── task_service.py   # Database logic
│       └── routers/
│           ├── __init__.py
│           └── tasks.py          # URL → service
└── frontend/                  # React app (from the React-only lesson)
    ├── src/
    │   ├── types/task.ts
    │   ├── services/taskApi.ts   # NEW: replaces taskStorage.ts
    │   ├── hooks/useTasks.ts     # Now async, with loading + error
    │   └── components/           # Button, TaskForm, TaskList, TaskApp
    └── .env`,
        },
      ],
      tip: "Create the three __init__.py files empty. They tell Python that app/, services/ and routers/ are packages you can import from.",
    },
    {
      title: "Backend: the packages",
      description:
        "uv add wrote the four packages into pyproject.toml and pinned their exact versions in uv.lock. " +
        "Anyone who clones the project runs uv sync and gets the very same versions.",
      files: [
        { file: "backend/pyproject.toml", language: "toml", code: pyprojectSrc },
        { file: "backend/.gitignore", language: "text", code: gitignoreSrc },
      ],
      command: "uv sync",
      tip: "Commit pyproject.toml and uv.lock. Never commit .venv/: uv sync rebuilds it in seconds.",
    },
    {
      title: "Backend: settings",
      description:
        "Settings that change between computers go in .env, never in the code. pydantic-settings reads them into a typed Settings class " +
        "and refuses to start if DATABASE_URL is missing.",
      files: [
        { file: "backend/.env", language: "ini", code: BACKEND_ENV },
        { file: "backend/app/config.py", language: "python", code: configSrc },
      ],
      tip: "The .gitignore from the previous step already keeps .env out of GitHub, so the password stays on your computer.",
    },
    {
      title: "Backend: connect to PostgreSQL",
      description:
        "The engine keeps a pool of connections. get_db() is a dependency: it opens a session for one request, " +
        "hands it over with yield, and closes it in finally, even when something fails.",
      files: [{ file: "backend/app/database.py", language: "python", code: databaseSrc }],
    },
    {
      title: "Backend: the Task model",
      description:
        "A Python class that maps to the tasks table. Mapped[int] is a type hint SQLAlchemy reads to pick the column type. " +
        "server_default lets PostgreSQL fill in completed and created_at.",
      files: [{ file: "backend/app/models.py", language: "python", code: modelsSrc }],
    },
    {
      title: "Backend: the schemas (input and output)",
      description:
        "TaskInput is what a client may send: the validator uses the same rules as the React form. " +
        "TaskOut is what we send back. from_attributes lets it read a SQLAlchemy Task directly, and created_at goes out as createdAt.",
      files: [{ file: "backend/app/schemas.py", language: "python", code: schemasSrc }],
      tip: "Never trust the frontend: anyone can call your API with curl, so the server checks everything again.",
    },
    {
      title: "Backend: one error format",
      description:
        "FastAPI normally answers errors with { detail }. We register handlers so every error is { message }, exactly like the Node.js API, " +
        "so the React app doesn't need to change. Real bugs are logged, and the client only sees a safe message.",
      files: [{ file: "backend/app/errors.py", language: "python", code: errorsSrc }],
    },
    {
      title: "Backend: the service (all database work)",
      description:
        "Plain functions that take a session. db.add() + db.commit() saves, db.refresh() loads the id the database created. " +
        "find_by_id raises NotFoundError, so update and remove get the 404 for free.",
      files: [{ file: "backend/app/services/task_service.py", language: "python", code: serviceSrc }],
      tip: "SQLAlchemy always sends values separately from the SQL, so SQL injection is not possible here.",
    },
    {
      title: "Backend: the router",
      description:
        "Each function is one URL. FastAPI reads the type hints: data: TaskInput means \"validate the body\", TaskId means \"must be an int above 0\", " +
        "and Db means \"give me a session\". response_model picks the output shape, status_code the success code.",
      files: [{ file: "backend/app/routers/tasks.py", language: "python", code: routerSrc }],
    },
    {
      title: "Backend: build and start the app",
      description:
        "main.py puts everything together: create the table at start-up, allow the React app with CORS, register the error handlers and the router.",
      files: [{ file: "backend/app/main.py", language: "python", code: mainSrc }],
      command: "uv run fastapi dev app/main.py",
      tip: "uv run uses the project's .venv; fastapi dev restarts the server when you save a file. Open http://localhost:8000/docs: FastAPI built an interactive page for your API!",
    },
    {
      title: "Backend: test every endpoint",
      description:
        "Test the API before writing any frontend code. Use \"Try it out\" in /docs, or run these in a second terminal and compare with the HLD scenarios.",
      files: [
        {
          file: "Terminal",
          language: "bash",
          code: crudCurlTests("422"),
        },
      ],
      tip: "On Windows PowerShell, use curl.exe instead of curl, or test the same requests in /docs.",
    },
    ...crudFrontendSteps("uv run fastapi dev app/main.py"),
  ],

  // 7. Try it live
  demo: {
    intro:
      "The finished app looks exactly like the React-only version, but every task now lives in PostgreSQL behind a Python API. " +
      "Use the skill below (with Claude Code or GitHub Copilot) to build the full project (backend + frontend) in your own folder.",
    screenshots: crudScreenshots("{id}"),
    skill: {
      name: "crud-python",
      description:
        "Asks for your PostgreSQL URL (no Docker or installs), then sets up the FastAPI backend with uv and the React frontend, following the lesson's design, and tests every endpoint.",
      content: skillSrc,
    },
    nextSteps: [
      "Add GET /api/tasks?completed=true with a query parameter (completed: bool | None = None).",
      "Add pytest with uv add --dev pytest and test 201, 404 and 422 with FastAPI's TestClient (uv run pytest).",
      "Replace create_all() with Alembic migrations, the way real projects change tables.",
    ],
  },
};

export default pythonCrudLesson;
