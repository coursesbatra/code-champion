---
name: crud-python
description: Sets up and builds a full-stack CRUD Task Manager with a Python FastAPI + SQLAlchemy 2 + PostgreSQL REST API (managed with uv, Pydantic v2 validation, one error format, CORS) and a React + TypeScript + Vite frontend connected to it, following the design of the website lesson /learn/python/crud. Asks for the user's PostgreSQL connection URL instead of installing a database. Use when the user wants to create, scaffold or rebuild the React + FastAPI CRUD project.
---

# CRUD Task Manager: React + Python (FastAPI) + PostgreSQL

Build two apps in one folder: a FastAPI REST API (`backend/`) that stores tasks in PostgreSQL, and
the React Task Manager (`frontend/`) that calls it. The UI is the same as the React-only lesson.

## 1. Ask first

Ask these questions together, in one message, before creating anything. Use the default for any question the user skips.

| Question | Default |
|----------|---------|
| Project folder name? | `crud-app` |
| PostgreSQL connection URL? | none yet: use the placeholder below |
| Build it all now, or teach step by step? | build |

### Database: ask, never install

This skill does **not** install, start or configure a database. Don't run Docker or installers, and
don't create users or databases.
- If the user gives a URL, write it to `backend/.env` as `DATABASE_URL`, using the `postgresql+psycopg://` scheme. Rewrite `postgres://` or `postgresql://` URLs to that scheme.
- If not, write this placeholder, finish the build, and tell the user:
  "Put your PostgreSQL URL in `backend/.env` (`DATABASE_URL`), then run `uv run fastapi dev app/main.py`."
  ```
  DATABASE_URL=postgresql+psycopg://USER:PASSWORD@HOST:5432/DATABASE
  ```
- Only if the user **asks** how to get PostgreSQL, list options and help with the one they pick:
  - a local install
  - a hosted database (Neon, Supabase, ...)
  - Docker, if they already use it

The `tasks` table is created by the app at start-up, so there's nothing to run by hand.

## 2. Stack

- **Python tooling: always uv.**
  - Never use `pip`, `python -m venv`, `requirements.txt` or virtual-environment activation.
  - Packages go in `pyproject.toml` with `uv add`, exact versions in `uv.lock`, and everything runs with `uv run`.
- **Backend:**
  - Python 3.12+ (uv downloads it if it's missing)
  - FastAPI, SQLAlchemy 2 (typed `Mapped[...]` models) and Pydantic v2
  - only four packages: `fastapi[standard]`, `sqlalchemy`, `psycopg[binary]` and `pydantic-settings`
- **Frontend:**
  - the Vite `react-ts` template, Node.js 22+
  - no extra packages
  - CSS Modules

## 3. API contract

Base URL `http://localhost:8000/api`. Interactive docs are at `/docs`. Every error is JSON `{ "message": "..." }`.

| Method | URL | Body | Success | Errors |
|--------|-----|------|---------|--------|
| GET | `/tasks` | | 200 `Task[]` (ordered by id) | |
| GET | `/tasks/{task_id}` | | 200 | 404, 422 |
| POST | `/tasks` | `{ title, completed? }` | 201 | 422 |
| PUT | `/tasks/{task_id}` | `{ title, completed }` | 200 | 404, 422 |
| DELETE | `/tasks/{task_id}` | | 204 | 404, 422 |
| GET | `/health` | | 200 `{ status: "ok" }` | |

- `Task` JSON = `{ id: number, title: string, completed: boolean, createdAt: string }`. The model field is `created_at`; it's sent as `createdAt`.
- **Validation (422):**
  - `title` is trimmed; when empty: "Title is required."; over 200 characters: "Title must be 200 characters or less."
  - `completed` is a `StrictBool`, so `"yes"` and `1` are rejected
  - `task_id` must be an int above 0
  - bad JSON: "The request body is not valid JSON."
  - any other field error: `"<field>: <pydantic message>"`
- **404:** `Task {id} not found.`; other HTTP errors also come back as `{ message }`.
- **500:** "Something went wrong on the server." The real error is logged on the server only.

Table `tasks` columns:
- `id` integer primary key
- `title` VARCHAR(200)
- `completed` BOOLEAN, server default false
- `created_at` TIMESTAMPTZ, server default now()

## 4. Structure

```
crud-app/
├── backend/
│   ├── pyproject.toml, uv.lock     # written by uv (commit both)
│   ├── .env, .gitignore            # .gitignore: .venv/, __pycache__/, .env
│   └── app/
│       ├── __init__.py
│       ├── config.py               # Settings(BaseSettings): database_url (required), cors_origin
│       ├── database.py             # engine, SessionLocal, Base(DeclarativeBase), get_db() dependency
│       ├── models.py               # Task model
│       ├── schemas.py              # TaskInput (field_validator on title), TaskOut (from_attributes, createdAt alias)
│       ├── errors.py               # NotFoundError + register_error_handlers(app)
│       ├── services/task_service.py   # find_all, find_by_id, create, update, remove (no FastAPI imports)
│       ├── routers/tasks.py        # APIRouter(prefix="/api/tasks"); Db and TaskId Annotated types
│       └── main.py                 # lifespan → create_all, CORS, error handlers, router, /api/health
└── frontend/
    ├── .env                        # VITE_API_URL=http://localhost:8000/api
    └── src/  types/task.ts, services/taskApi.ts, hooks/useTasks.ts,
              components/{Button,TaskForm,TaskList,TaskApp}, App.tsx, main.tsx, index.css
```
`services/` and `routers/` each have an empty `__init__.py`.

`backend/.env` holds `DATABASE_URL=<from the user or the placeholder>` and `CORS_ORIGIN=http://localhost:5173`.

## 5. Rules

- **Layers:** router → service → model. The service raises `NotFoundError`, never `HTTPException`; `errors.py` maps it to 404.
- **Sessions:** use dependency injection with `Annotated[Session, Depends(get_db)]`. `get_db` closes the session in `finally`.
- **Responses:** set `response_model` on every route; use `status_code=201` for POST and 204 for DELETE.
- **Code style:** type hints everywhere; no raw SQL strings.
- **Frontend:**
  - `taskApi.ts` is the only file that knows the URL. It reads `message`, and turns a network failure into "Cannot reach the server. Is the backend running?".
  - `useTasks` updates state only after the server succeeds.
  - Show loading and error states.
- Every React component in its own folder with a `.module.css`.

## 6. Build steps

1. Check the tools.
   - Run `uv --version`. If uv is missing, install it and stop for the user to restart the terminal:
     - Windows (PowerShell): `powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"`
     - macOS / Linux: `curl -LsSf https://astral.sh/uv/install.sh | sh`
   - Run `node -v` (22 or newer).
2. Create the backend:
   ```bash
   mkdir crud-app && cd crud-app
   uv init backend --bare --python 3.12
   cd backend
   uv add "fastapi[standard]" sqlalchemy "psycopg[binary]" pydantic-settings
   ```
3. Write `.env` and `.gitignore`, then the files in this order: config → database → models → schemas → errors → service → router → main.
4. With a real URL, run `uv run fastapi dev app/main.py` and test (step 7). With the placeholder, skip running and tell the user.
5. Create the frontend from `crud-app/`:
   - run `npm create vite@latest frontend -- --template react-ts`, then `npm install`
   - delete `src/App.css` and `src/assets/`
   - write the files
   - run `npm run build` (it must pass) and `npm run dev`

## 7. Verify

```bash
curl -X POST http://localhost:8000/api/tasks -H "Content-Type: application/json" -d '{"title":"Buy milk"}'   # 201
curl http://localhost:8000/api/tasks                                                                          # 200
curl -X POST http://localhost:8000/api/tasks -H "Content-Type: application/json" -d '{"title":""}'             # 422
curl http://localhost:8000/api/tasks/999                                                                      # 404
curl -i -X DELETE http://localhost:8000/api/tasks/1                                                           # 204
```
On Windows PowerShell, use `curl.exe`, or the "Try it out" button in `/docs`.

**In the UI:**
1. Add, toggle, edit and delete tasks.
2. Open the app in another browser: the same tasks show.
3. Stop the backend and refresh: "Cannot reach the server. Is the backend running?".

## 8. Teaching mode

1. Build the backend one file at a time, testing in `/docs` after the router.
2. Explain each idea as it first appears:
   - uv
   - type hints
   - Pydantic validation
   - `Depends`
   - sessions and `commit()`
3. Compare with the Node.js lesson: routes ↔ router, validate middleware ↔ Pydantic, errorHandler ↔ exception handlers.

The lesson at `/learn/python/crud` is the reference design.
