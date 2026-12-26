---
name: crud-nextjs
description: Sets up and builds a full-stack CRUD Task Manager as ONE Next.js (App Router) + TypeScript app, where route handlers (src/app/api) are the REST API, a Server Component renders the first list, and PostgreSQL (pg) stores the tasks, following the design of the website lesson /learn/nextjs/crud-fullstack. Asks for the user's PostgreSQL connection URL instead of installing a database. Use when the user wants to create, scaffold or rebuild the Next.js CRUD project, or a Next.js frontend + backend task manager.
---

# CRUD Task Manager: Next.js (frontend + backend) + PostgreSQL

Build **one** Next.js app that is both the website and the API. Route handlers in `src/app/api/` are
the backend; the page is a Server Component that reads the tasks on the server; a Client Component
handles clicks and calls the API with `fetch`. The UI is the same as the React-only lesson, and the API
has the same contract as the Express, FastAPI and Spring Boot lessons.

## 1. Ask first

Ask these questions together, in one message, before creating anything. Use the default for any question the user skips.

| Question | Default |
|----------|---------|
| Project folder name? | `crud-nextjs` (in the current directory; stop if it already exists) |
| PostgreSQL connection URL? | none yet: use the placeholder below |
| Build it all now, or teach step by step? | build |

### Database: ask, never install

This skill does **not** install, start or configure a database. Don't run Docker or installers, and
don't create users or databases.
- If the user gives a URL, write it to `.env.local` as `DATABASE_URL`.
- If not, write this placeholder, finish the build, and tell the user:
  "Put your PostgreSQL URL in `.env.local` (`DATABASE_URL`), then run `npm run db:init` and `npm run dev`."
  ```
  DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DATABASE
  ```
- Only if the user **asks** how to get PostgreSQL, list options and help with the one they pick:
  - a local install
  - a hosted database (Neon, Supabase, ...)
  - Docker, if they already use it

## 2. Stack

- Node.js 20.9+ (22 LTS recommended), Next.js latest with the **App Router**, React, TypeScript, `src/` folder, `@/*` import alias.
- Only two extra packages: `pg` and `@types/pg` (dev). No ORM, no axios, no dotenv, no Tailwind, no UI library.
- CSS Modules for every component; `globals.css` holds only the page background.
- Route handlers use the Web `Request` / `Response` API (`Response.json(...)`), not Express.
- The current template turns on `cacheComponents` in `next.config.ts`. **Never** use `export const dynamic`:
  it breaks the build there. Use `await connection()` (from `next/server`) before reading the database,
  inside a `<Suspense>` boundary in pages. This also works when `cacheComponents` is off.

## 3. Specification

**Task** = `{ id: number, title: string, completed: boolean, createdAt: string }` (ISO date).
`TaskInput` = `title` + `completed`.

**API** (same origin, base `/api`; every error is JSON `{ "message": "..." }`):

| Method | URL | Body | Success | Errors |
|--------|-----|------|---------|--------|
| GET | `/api/tasks` | | 200 `Task[]` (ordered by id) | |
| GET | `/api/tasks/:id` | | 200 `Task` | 400, 404 |
| POST | `/api/tasks` | `{ title, completed? }` | 201 `Task` | 400 |
| PUT | `/api/tasks/:id` | `{ title, completed }` | 200 `Task` | 400, 404 |
| DELETE | `/api/tasks/:id` | | 204 | 400, 404 |
| GET | `/api/health` | | 200 `{ status: "ok" }` | |
| any | other `/api/...` | | | 404 `Route {METHOD} {path} not found.` |

- **Validation messages** (exact text):
  - "Task id must be a positive whole number."
  - "Title is required." (missing, not a string, or blank after trimming)
  - "Title must be 200 characters or less."
  - "Completed must be true or false."
  - "Request body must be valid JSON."
- **404:** `Task {id} not found.`
- **500:** the response says "Something went wrong on the server."; the real error is only logged.

**Table `tasks`** (`db/schema.sql`, `CREATE TABLE IF NOT EXISTS`):
`id` SERIAL PRIMARY KEY, `title` VARCHAR(200) NOT NULL, `completed` BOOLEAN NOT NULL DEFAULT FALSE,
`created_at` TIMESTAMPTZ NOT NULL DEFAULT NOW(). Rows are snake_case with a `Date`; the service maps them
to `Task` (camelCase, `createdAt` as an ISO string).

**UI:** title "My Tasks"; add form; list with checkbox (done = crossed out), Edit (inline form with
Save / Cancel) and Delete; "X of Y done"; red error box with the API's message; empty state
"No tasks yet. Add your first one above!". The first list is rendered on the server: the page shell shows
"Loading tasks…" (a `<Suspense>` fallback) until the list streams in; the client has no loading state of its own.
If the database can't be read, the page shows "Cannot load tasks. Is PostgreSQL running, and is DATABASE_URL set in .env.local?"

## 4. Structure

```
crud-nextjs/
├── .env.local                   # DATABASE_URL (git-ignored by create-next-app's .gitignore)
├── db/schema.sql                # the tasks table
├── scripts/db-init.mjs          # runs schema.sql with pg.Client; fails clearly without DATABASE_URL
├── package.json                 # add "db:init": "node --env-file=.env.local scripts/db-init.mjs"
└── src/
    ├── app/
    │   ├── layout.tsx           # <html><body>, metadata, imports globals.css
    │   ├── page.tsx             # Server Component: <Suspense fallback="Loading tasks…"><TaskLoader/></Suspense>; TaskLoader: await connection(), findAll() in try/catch → <TaskApp initialTasks initialError>
    │   ├── page.module.css      # .loading (the fallback)
    │   ├── globals.css          # body background only
    │   └── api/
    │       ├── tasks/route.ts       # GET (await connection() first), POST
    │       ├── tasks/[id]/route.ts  # GET, PUT, DELETE; context { params: Promise<{ id: string }> }, await params
    │       ├── health/route.ts      # GET
    │       └── [...slug]/route.ts   # JSON 404 for unknown API URLs (GET, POST, PUT, PATCH, DELETE)
    ├── server/                  # server-only code: never imported by a "use client" file
    │   ├── db.ts                # getPool(): one pg Pool, cached on globalThis (survives dev hot reload), created lazily
    │   ├── HttpError.ts         # class HttpError extends Error { status }
    │   ├── validation.ts        # parseId(value), readTaskInput(request): parse JSON, validate, trim
    │   ├── handleRoute.ts       # handleRoute(fn): HttpError → { message } + status; anything else → log + 500
    │   └── taskService.ts       # findAll, findById, create, update, remove: parameterized SQL, RETURNING, toTask()
    ├── types/task.ts            # Task, TaskInput
    ├── services/taskApi.ts      # request<T>() to "/api"; getAll, create, update, remove
    ├── hooks/useTasks.ts        # useTasks(initialTasks, initialError): tasks, error, createTask, updateTask, deleteTask
    └── components/
        ├── Button/              # variant primary | secondary | danger
        ├── TaskForm/            # add + edit form, validation
        ├── TaskList/            # list, checkbox, Edit, Delete
        └── TaskApp/             # "use client"; connects useTasks to the UI
```
Each component folder has `Name.tsx` + `Name.module.css`.

## 5. Rules

- **Server vs. client:** only `TaskApp.tsx` has `"use client"`. `page.tsx` and `layout.tsx` stay Server Components.
  Code in `src/server/` (pg, SQL, `DATABASE_URL`) is imported only by `page.tsx` and route handlers.
- `DATABASE_URL` has **no** `NEXT_PUBLIC_` prefix, so it never reaches the browser. Never hard-code it.
- One-way layers: route handler → validation → taskService → pool. The service throws `HttpError(404)`;
  only `handleRoute` builds error responses. Every handler body is wrapped in `handleRoute`.
- Never build SQL by joining values into the string: always `$1, $2` placeholders.
- `taskApi.ts` is the only browser file that calls `fetch`. Its `request<T>()` reads `message` from errors,
  turns a network failure into "Cannot reach the server. Is the Next.js app running?", and returns nothing for 204.
- `useTasks` updates state only after the API succeeds. No CORS setup: browser and API share one origin.

## 6. Build steps

1. Check `node -v` (20.9 or newer).
2. Scaffold (if it still asks questions, the defaults are fine):
   ```bash
   npx create-next-app@latest crud-nextjs --ts --app --src-dir --no-tailwind --eslint --import-alias "@/*" --use-npm --yes
   cd crud-nextjs
   npm install pg
   npm install -D @types/pg
   ```
3. Delete the demo SVGs in `public/` (`page.tsx` and `page.module.css` get replaced). Write `.env.local`, add the `db:init` script.
4. Write the backend in order: `db/schema.sql`, `scripts/db-init.mjs`, `types/task.ts`, `server/HttpError.ts`,
   `server/db.ts`, `server/taskService.ts`, `server/validation.ts`, `server/handleRoute.ts`, then the four `route.ts` files.
5. Write the frontend: `services/taskApi.ts`, `hooks/useTasks.ts`, Button, TaskForm, TaskList, TaskApp,
   then `app/globals.css`, `app/layout.tsx`, `app/page.tsx`.
6. Run `npm run build`: it must pass (it does not need the database).
7. If `DATABASE_URL` is real: `npm run db:init`, then `npm run dev` and test (section 7). If it's the placeholder, skip running and tell the user.

## 7. Verify

```bash
curl -X POST http://localhost:3000/api/tasks -H "Content-Type: application/json" -d '{"title":"Buy milk"}'   # 201
curl http://localhost:3000/api/tasks                                                                          # 200
curl -X PUT http://localhost:3000/api/tasks/1 -H "Content-Type: application/json" -d '{"title":"Buy oat milk","completed":true}'  # 200
curl -X POST http://localhost:3000/api/tasks -H "Content-Type: application/json" -d '{"title":""}'             # 400 Title is required.
curl http://localhost:3000/api/tasks/abc                                                                      # 400
curl http://localhost:3000/api/tasks/999                                                                      # 404
curl http://localhost:3000/api/nope                                                                           # 404 JSON
curl -i -X DELETE http://localhost:3000/api/tasks/1                                                           # 204
```
On Windows PowerShell, use `curl.exe`.

**In the UI** (http://localhost:3000):
1. Add, tick, edit and delete tasks; refresh: the same list comes back.
2. View the page source: the task titles are already in the HTML (server rendering).
3. Open another browser: the same tasks show.
4. Empty title → "Title is required." and nothing is sent.

## 8. Teaching mode

1. Start with the idea: one app, two halves. Folders under `app/api` become URLs; `route.ts` exports GET/POST/....
2. Build and curl-test the API first: schema → service → validation → handleRoute → routes.
3. Then the page: explain Server vs. Client Components, why `page.tsx` can call the service without fetch,
   and why only `TaskApp` needs `"use client"`.
4. Finish with the client: taskApi → useTasks → TaskApp. Compare with the Express lesson: no CORS, no second server.

The lesson at `/learn/nextjs/crud-fullstack` is the reference design.
