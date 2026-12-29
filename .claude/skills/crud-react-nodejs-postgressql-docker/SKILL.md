---
name: crud-react-nodejs-postgressql-docker
description: Sets up and builds a full-stack CRUD Task Manager with a Node.js + Express 5 + PostgreSQL REST API and a React + TypeScript + Vite frontend connected to it, following the design of the website lesson /learn/nodejs/crud. Runs PostgreSQL in a Docker container on port 5433 and connects the backend to it. Use when the user wants to create, scaffold or rebuild the React + Node.js/Express CRUD project with the database in Docker.
---

# CRUD Task Manager: React + Node.js (Express) + PostgreSQL in Docker

Build two apps in one folder: a REST API (`backend/`) that stores tasks in PostgreSQL, and the React
Task Manager (`frontend/`) that calls it. The UI is the same as the React-only lesson.

## 1. Ask first

Ask these questions together, in one message, before creating anything. Use the default for any question the user skips.

| Question                                                     | Default                         |
| ------------------------------------------------------------ | ------------------------------- |
| Project folder name?                                         | `crud-react-nodejs-postgressql` |
| New PostgreSQL container, or one you already have in Docker? | new                             |
| Database password? (letters and numbers only)                | generate a random one           |
| Build it all now, or teach step by step?                     | build                           |

If they already have a container, also ask for its name, published port, username and password.

Symbols such as `@`, `/` or `#` in the password break the connection URL, so ask for letters and
numbers only. If an existing password has symbols, URL-encode it in `DATABASE_URL` (`@` becomes `%40`).

### Database: PostgreSQL in Docker

Settings for a new container:

| Setting   | Value                                                                           |
| --------- | ------------------------------------------------------------------------------- |
| Container | `taskmanager-postgres`                                                          |
| Image     | `postgres:17`                                                                   |
| User      | `crud`                                                                          |
| Database  | `crud_db`                                                                       |
| Port      | `5433` on the computer, so it doesn't clash with a PostgreSQL installed on 5432 |
| Volume    | `taskmanager-postgres-data`, so the tasks survive if the container is removed   |

Every command below works in PowerShell and in bash. Replace `YOUR_PASSWORD` everywhere.

**New container:**

1. Check that Docker is running: `docker info`. If it isn't, ask the user to install or open Docker Desktop
   and wait. Don't install it yourself.
2. Check that the names are free: `docker ps -a --filter name=taskmanager-postgres` and `docker volume ls --filter name=taskmanager-postgres-data`.
    - **A `taskmanager-postgres` container exists:** it was created before. Ask whether to use it (`docker start taskmanager-postgres`)
      or to create a new one under another name and volume.
    - **The `taskmanager-postgres-data` volume exists:** it keeps its old password and tasks, and `POSTGRES_PASSWORD` is
      ignored. Ask for the old password, or use another volume name.
3. Create the container:
    ```
    docker run -d --name taskmanager-postgres -e POSTGRES_USER=crud -e POSTGRES_PASSWORD=YOUR_PASSWORD -e POSTGRES_DB=crud_db -p 5433:5432 -v taskmanager-postgres-data:/var/lib/postgresql/data postgres:17
    ```
4. Wait until it answers `accepting connections` (retry for a few seconds):
    ```
    docker exec taskmanager-postgres pg_isready -U crud -d crud_db
    ```

**Existing container:** create only the database, then use its own username, password and port in `DATABASE_URL`:

```
docker exec THEIR_CONTAINER createdb -U THEIR_USER crud_db
```

**Never** remove a container or a volume, and never stop or rename one, unless the user says yes first.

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
DATABASE_URL=postgresql://crud:YOUR_PASSWORD@localhost:5433/crud_db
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

1. Check `node -v` (22 or newer), then get the database ready (section 1).
2. Create `backend/`:
    - run `npm init -y` and `npm install express cors pg`
    - set `"type": "module"` and the scripts `node --watch --env-file=.env src/server.js`, `node --env-file=.env src/server.js` and `node --env-file=.env src/db/init.js`
    - write `.env` and `.gitignore`
3. Write the backend layer by layer, following the structure in section 4.
4. Run `npm run db:init` (once per database; it prints `Database is ready: table "tasks" exists.`) and `npm run dev`, then test with curl (section 7). If the dev server was already running, restart it so it reads the new `.env`.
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

**The table is in Docker** (this must list `tasks`):

```
docker exec taskmanager-postgres psql -U crud -d crud_db -c "\dt"
```

**In the UI:**

1. Add, toggle, edit and delete tasks.
2. Open the app in another browser: the same tasks show.
3. Stop the backend and refresh: "Cannot reach the server…".

## 8. Tell the user when you finish

Give them these commands and settings.

| Task                             | Command                                                        |
| -------------------------------- | -------------------------------------------------------------- |
| Start the database               | `docker start taskmanager-postgres`                            |
| Stop the database                | `docker stop taskmanager-postgres`                             |
| See its status and port          | `docker ps -a --filter name=taskmanager-postgres`              |
| View logs                        | `docker logs taskmanager-postgres`                             |
| Open a SQL prompt (`\q` to quit) | `docker exec -it taskmanager-postgres psql -U crud -d crud_db` |

**See the tasks in pgAdmin (optional):** right-click **Servers > Register > Server**. Name it `Docker taskmanager-postgres`, then
in the Connection tab: host `localhost`, port `5433`, maintenance database `crud_db`, username `crud` and their password.
The table is under **Databases > crud_db > Schemas > public > Tables**.

**Reset the database.** This permanently deletes all tasks, so only explain it, never run it unasked:

```
docker rm -f taskmanager-postgres
docker volume rm taskmanager-postgres-data
```

Then create the container again and run `npm run db:init`.

## 9. Troubleshooting

| Error                                                      | Cause and fix                                                                                                                                 |
| ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `relation "tasks" does not exist`                          | The table isn't in this database yet. Run `npm run db:init`.                                                                                  |
| `permission denied for schema public`                      | The backend is probably connected to a PostgreSQL installed on the computer. Check that `DATABASE_URL` uses port `5433`.                      |
| `password authentication failed`                           | Wrong password or port in `DATABASE_URL`. `POSTGRES_PASSWORD` only applies when the volume is first created; changing it later has no effect. |
| `ECONNREFUSED`                                             | The container isn't running. Run `docker start taskmanager-postgres`.                                                                         |
| `port is already allocated`                                | Something else uses 5433. Remove the container that failed to start, publish another port such as `5434:5432`, and use it in `DATABASE_URL`.  |
| `container name "/taskmanager-postgres" is already in use` | It was already created. Run `docker start taskmanager-postgres`.                                                                              |

## 10. Teaching mode

1. Start with the database: explain image, container, port mapping (`5433:5432`) and volume.
2. Build the backend first and test it with curl before writing any frontend code.
3. Go one layer at a time, explaining REST, status codes, middleware and parameterized SQL.
4. Then change the React-only frontend: types → taskApi → useTasks → TaskApp.

The lesson at `/learn/nodejs/crud` is the reference design.
