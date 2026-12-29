---
name: crud-react-nodejs-postgressql-pgadmin
description: Sets up and builds a full-stack CRUD Task Manager with a Node.js + Express 5 + PostgreSQL REST API and a React + TypeScript + Vite frontend connected to it, following the design of the website lesson /learn/nodejs/crud. Uses a PostgreSQL installed on the computer and guides the user through creating the login and database in pgAdmin. Use when the user wants to create, scaffold or rebuild the React + Node.js/Express CRUD project with pgAdmin, without Docker.
---

# CRUD Task Manager: React + Node.js (Express) + PostgreSQL with pgAdmin

Build two apps in one folder: a REST API (`backend/`) that stores tasks in PostgreSQL, and the React
Task Manager (`frontend/`) that calls it. The UI is the same as the React-only lesson.

## 1. Ask first

Ask these questions together, in one message, before creating anything. Use the default for any question the user skips.

| Question                                                           | Default                         |
| ------------------------------------------------------------------ | ------------------------------- |
| Project folder name?                                               | `crud-react-nodejs-postgressql` |
| Are PostgreSQL and pgAdmin installed?                              | yes                             |
| Create a new login in pgAdmin, or use a username you already have? | new login `crud`                |
| PostgreSQL port?                                                   | `5432`                          |
| Build it all now, or teach step by step?                           | build                           |

### Database: the user creates it in pgAdmin

The user does these steps in pgAdmin; you can't click there. Show them, and build the project while they do them.
Don't run Docker or database installers, and never ask for the `postgres` admin password.

If PostgreSQL isn't installed, point to https://www.postgresql.org/download/. The Windows installer includes pgAdmin 4.

1. Open pgAdmin and connect to the local server (**Servers > PostgreSQL**) with the admin password chosen during installation.
2. **Create the login** (skip this if they use a username they already have). Right-click **Login/Group Roles > Create > Login/Group Role**:
    - General tab: name `crud`
    - Definition tab: a password with letters and numbers only (symbols such as `@`, `/` or `#` break the connection URL)
    - Privileges tab: turn on **Can login?**
3. **Create the database.** Right-click **Databases > Create > Database**: name `crud_db`, owner `crud` (or their own username).
   The owner matters: without it the app gets `permission denied for schema public`.

Then set `DATABASE_URL` in `backend/.env`. The user can give you the password, or type it into the file themselves.
Until it's there, keep this placeholder, finish the build, and tell the user:
"Put your password in `backend/.env` (`DATABASE_URL`), then run `npm run db:init` and `npm run dev`."

```
DATABASE_URL=postgresql://crud:YOUR_PASSWORD@localhost:5432/crud_db
```

If an existing password has symbols, URL-encode it (`@` becomes `%40`, `#` becomes `%23`).

## 2. Stack

- **Backend:**
    - Node.js 22+ and Express 5 (ES modules, `"type": "module"`)
    - only three packages: `express`, `cors` and `pg`
    - no dotenv or nodemon: use Node's `--env-file` and `--watch`
- **Frontend:**
    - the Vite `react-ts` template
    - no extra packages: `fetch` is built in
    - CSS Modules

## 3. API contract

Base URL `http://localhost:8000/api`. Every error is JSON `{ "message": "..." }`.

| Method | URL          | Body                    | Success                      | Errors   |
| ------ | ------------ | ----------------------- | ---------------------------- | -------- |
| GET    | `/tasks`     |                         | 200 `Task[]` (ordered by id) |          |
| GET    | `/tasks/:id` |                         | 200 `Task`                   | 400, 404 |
| POST   | `/tasks`     | `{ title, completed? }` | 201 `Task`                   | 400      |
| PUT    | `/tasks/:id` | `{ title, completed }`  | 200 `Task`                   | 400, 404 |
| DELETE | `/tasks/:id` |                         | 204                          | 400, 404 |
| GET    | `/health`    |                         | 200 `{ status: "ok" }`       |          |

- `Task` = `{ id: number, title: string, completed: boolean, createdAt: string }`. The database columns are snake_case; the JSON is camelCase.
- **Validation messages:**
    - "Task id must be a positive whole number."
    - "Title is required."
    - "Title must be 200 characters or less."
    - "Completed must be true or false."
    - "Request body must be valid JSON."
- **404 messages:** `Task {id} not found.` for a missing task, and `Route {METHOD} {url} not found.` for an unknown URL.
- **500:** the response says "Something went wrong on the server.", and the real error is logged on the server only.

Table `tasks` columns:

- `id` SERIAL PRIMARY KEY
- `title` VARCHAR(200) NOT NULL
- `completed` BOOLEAN NOT NULL DEFAULT FALSE
- `created_at` TIMESTAMPTZ NOT NULL DEFAULT NOW()

## 4. Structure

```
crud-react-nodejs-postgressql/
├── backend/
│   ├── .env, .gitignore, package.json   # scripts: dev, start, db:init
│   └── src/
│       ├── config/env.js        # reads PORT, DATABASE_URL, CORS_ORIGIN; throws if DATABASE_URL is missing
│       ├── config/db.js         # one pg Pool; pool.on("error") logs, so the API survives a database stop
│       ├── db/schema.sql        # CREATE TABLE IF NOT EXISTS tasks
│       ├── db/init.js           # runs schema.sql (npm run db:init)
│       ├── utils/HttpError.js   # Error with a status
│       ├── services/task.service.js       # all SQL, parameterized ($1, $2), RETURNING rows
│       ├── middlewares/validate.js        # validateId, validateTask
│       ├── middlewares/errorHandler.js    # notFound + errorHandler
│       ├── controllers/task.controller.js # HTTP in/out, status codes, no try/catch (Express 5)
│       ├── routes/task.routes.js
│       ├── app.js               # cors → express.json → routes → notFound → errorHandler
│       └── server.js            # app.listen only
└── frontend/
    ├── .env                     # VITE_API_URL=http://localhost:8000/api
    └── src/  types/task.ts, services/taskApi.ts, hooks/useTasks.ts,
              components/{Button,TaskForm,TaskList,TaskApp}, App.tsx, main.tsx, index.css
```

`backend/.env`:

```
PORT=8000
DATABASE_URL=postgresql://crud:YOUR_PASSWORD@localhost:5432/crud_db
CORS_ORIGIN=http://localhost:5173
```

`.gitignore` must contain `node_modules` and `.env`.

## 5. Rules

- One-way layers: routes → validate → controller → service → pool. The service throws `HttpError(404)`; only `errorHandler` builds error responses.
- Never build SQL by joining strings together. Always use placeholders.
- **Frontend:**
    - `taskApi.ts` is the only file that knows the URL. Its `request<T>()` helper:
        - reads `message` from error responses
        - turns a network failure into "Cannot reach the server. Is the backend running?"
        - returns nothing for a 204
    - `useTasks` exposes `tasks`, `loading`, `error`, `createTask`, `updateTask` and `deleteTask`, and updates state only after the server succeeds.
    - `TaskApp` shows "Loading tasks…" and a red error box.
- Every React component in its own folder with a `.module.css`.

## 6. Build steps

1. Check `node -v` (22 or newer).
2. Create `backend/`:
    - run `npm init -y` and `npm install express cors pg`
    - set `"type": "module"` and the scripts `node --watch --env-file=.env src/server.js`, `node --env-file=.env src/server.js` and `node --env-file=.env src/db/init.js`
    - write `.env` and `.gitignore`
3. Write the backend layer by layer, following the structure in section 4.
4. If `DATABASE_URL` has the real password, run `npm run db:init` (once per database; it prints `Database is ready: table "tasks" exists.`) and `npm run dev`, then test with curl (section 7). If it's the placeholder, skip running and tell the user.
5. Create the frontend from `crud-react-nodejs-postgressql/`:
    - run `npm create vite@latest frontend -- --template react-ts`, then `npm install`
    - delete `src/App.css` and `src/assets/`
6. Write the frontend, then run `npm run build` (it must pass) and `npm run dev`.

## 7. Verify

```bash
curl -X POST http://localhost:8000/api/tasks -H "Content-Type: application/json" -d '{"title":"Buy milk"}'   # 201
curl http://localhost:8000/api/tasks                                                                          # 200
curl -X POST http://localhost:8000/api/tasks -H "Content-Type: application/json" -d '{"title":""}'             # 400
curl http://localhost:8000/api/tasks/999                                                                      # 404
curl -i -X DELETE http://localhost:8000/api/tasks/1                                                           # 204
```

On Windows PowerShell, use `curl.exe`.

**In pgAdmin:** right-click `crud_db` and choose **Refresh**. The table is under **Schemas > public > Tables**.
Right-click `tasks` and choose **View/Edit Data > All Rows** to see the saved tasks.

**In the UI:**

1. Add, toggle, edit and delete tasks.
2. Open the app in another browser: the same tasks show.
3. Stop the backend and refresh: "Cannot reach the server…".

## 8. Troubleshooting

| Error                                    | Cause and fix                                                                                                      |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `relation "tasks" does not exist`        | The table isn't in this database yet. Run `npm run db:init`.                                                       |
| `permission denied for schema public`    | The user in `DATABASE_URL` doesn't own the database. In pgAdmin: right-click `crud_db` > Properties > Owner.       |
| `password authentication failed`         | Wrong username, password or port in `DATABASE_URL`. Set a new password in the login's Properties > Definition tab. |
| `role "crud" is not permitted to log in` | Turn on **Can login?** in the login's Properties > Privileges tab.                                                 |
| `database "crud_db" does not exist`      | Create it in pgAdmin (section 1), on the same server and port as `DATABASE_URL`.                                   |
| `ECONNREFUSED`                           | PostgreSQL isn't running. On Windows, open Services and start the one named `postgresql-x64-<version>`.            |

## 9. Teaching mode

1. Start with the database: explain server, login role, database and owner in pgAdmin.
2. Build the backend first and test it with curl before writing any frontend code.
3. Go one layer at a time, explaining REST, status codes, middleware and parameterized SQL.
4. Then change the React-only frontend: types → taskApi → useTasks → TaskApp.

The lesson at `/learn/nodejs/crud` is the reference design.
