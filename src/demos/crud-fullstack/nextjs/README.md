# CRUD Task Manager: Next.js (frontend + backend in one app) + PostgreSQL

The same Task Manager as the React lesson, built as **one Next.js app** that is both the website and the API.
Tasks are stored in PostgreSQL, so every browser and device sees the same list.

- `src/app/api/...` are **route handlers**: the backend (REST API at `/api/tasks`).
- `src/app/page.tsx` is a **Server Component**: it reads the tasks on the server and sends ready HTML.
- `src/components/TaskApp` is a **Client Component**: it handles clicks and calls the API with `fetch`.

The API has the same contract as the Express, FastAPI and Spring Boot lessons, so the same curl tests work.

## Features

- Add, list, tick, edit and delete tasks (title required, max 200 characters)
- REST API: `GET/POST /api/tasks`, `GET/PUT/DELETE /api/tasks/:id`, `GET /api/health`
- Clear JSON errors `{ "message": "..." }` with the right status code (400, 404, 500)
- First list rendered on the server and streamed into the page (`<Suspense>` + `connection()`)
- No CORS and no API URL setting: the browser calls `/api` on the same app

## Tech

| What       | Used here                                                       |
|------------|-----------------------------------------------------------------|
| Framework  | Next.js (App Router), React, TypeScript                         |
| Backend    | Route handlers (`route.ts`) with the Web `Request` / `Response` |
| Database   | PostgreSQL through `pg` (parameterized SQL, one shared Pool)    |
| Styles     | CSS Modules, one file per component                             |

Extra packages: only `pg` and `@types/pg`. Everything else comes with `create-next-app`.

## Folder structure

```
crud-nextjs/
├── .env.local                     # DATABASE_URL (never committed)
├── db/schema.sql                  # the tasks table
├── scripts/db-init.mjs            # npm run db:init: creates the table
└── src/
    ├── app/
    │   ├── layout.tsx             # HTML shell
    │   ├── page.tsx               # Server Component: <Suspense> + TaskLoader (reads tasks), renders TaskApp
    │   ├── page.module.css        # the "Loading tasks…" placeholder
    │   ├── globals.css            # page background only
    │   └── api/
    │       ├── tasks/route.ts         # GET all, POST
    │       ├── tasks/[id]/route.ts    # GET one, PUT, DELETE
    │       ├── health/route.ts        # GET health check
    │       └── [...slug]/route.ts     # unknown API URL → JSON 404
    ├── server/                    # server-only code (never imported by client components)
    │   ├── db.ts                  # one pg Pool
    │   ├── HttpError.ts           # Error with a status code
    │   ├── validation.ts          # parseId, readTaskInput
    │   ├── handleRoute.ts         # errors → { message } JSON
    │   └── taskService.ts         # all SQL
    ├── types/task.ts
    ├── services/taskApi.ts        # browser → /api (fetch)
    ├── hooks/useTasks.ts          # CRUD state for the UI
    └── components/                # Button, TaskForm, TaskList, TaskApp ("use client")
```

## How it works

```
                  ┌──────────────────── one Next.js app (port 3000) ─────────────────────┐
First visit:      │ page.tsx (server) ──▶ taskService.findAll() ──▶ PostgreSQL           │
                  │     └─ HTML with the tasks ──▶ browser                               │
Clicks:           │ TaskApp ─▶ useTasks ─▶ taskApi ─fetch─▶ api/tasks/route.ts           │
                  │                                   └─▶ validation ─▶ taskService ─▶ PostgreSQL
                  └───────────────────────────────────────────────────────────────────────┘
```

## Run it

This folder holds the app's source files. Create a project with `create-next-app`, then copy them in.

Requirements: **Node.js 20.9+** (22 LTS recommended) and a **PostgreSQL** database you can connect to.

```bash
# 1. Create the project (TypeScript, App Router, src/ folder, no Tailwind)
npx create-next-app@latest crud-nextjs --ts --app --src-dir --no-tailwind --eslint --import-alias "@/*" --use-npm --yes
cd crud-nextjs

# 2. Add the PostgreSQL driver
npm install pg
npm install -D @types/pg

# 3. Delete the demo SVGs in public/ if you like, then copy this folder's db/, scripts/ and src/ into the project.

# 4. Add to "scripts" in package.json:
#    "db:init": "node --env-file=.env.local scripts/db-init.mjs"

# 5. Create .env.local with your database URL
#    DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/crud_db

# 6. Create the table and start the app
npm run db:init
npm run dev
```

Open http://localhost:3000.

## Try these

```bash
curl -X POST http://localhost:3000/api/tasks -H "Content-Type: application/json" -d '{"title":"Buy milk"}'   # 201
curl http://localhost:3000/api/tasks                                                                          # 200
curl -X POST http://localhost:3000/api/tasks -H "Content-Type: application/json" -d '{"title":""}'             # 400
curl http://localhost:3000/api/tasks/999                                                                      # 404
curl -i -X DELETE http://localhost:3000/api/tasks/1                                                           # 204
```

On Windows PowerShell, use `curl.exe`.

| Do this in the UI                     | You should see                                     |
|---------------------------------------|----------------------------------------------------|
| Add "Buy milk"                        | The task appears; "0 of 1 done"                    |
| Add with an empty input               | "Title is required."                               |
| Tick, edit, delete                    | The list updates; refresh shows the same result    |
| Open the app in another browser       | The same tasks                                     |
| Stop PostgreSQL, refresh              | "Cannot load tasks. Is PostgreSQL running…"        |

## Learn more

- Step-by-step lesson on the learning website: `/learn/nextjs/crud-fullstack`
- Claude Code skill that rebuilds this project: `.claude/skills/crud-nextjs/SKILL.md`
- The same API in Express: [`../../crud/nodejs`](../../crud/nodejs)
- The frontend-only Next.js version: [`../../crud/nextjs`](../../crud/nextjs)
