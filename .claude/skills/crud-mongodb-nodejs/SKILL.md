---
name: crud-mongodb-nodejs
description: Sets up and builds a full-stack CRUD Task Manager with a Node.js + Express 5 + Mongoose + MongoDB REST API and a React + TypeScript + Vite frontend connected to it, following the design of the website lesson /learn/nodejs/crud-mongodb. Asks for the user's MongoDB connection URI instead of installing a database. Use when the user wants to create, scaffold or rebuild the React + Express + MongoDB CRUD project.
---

# CRUD Task Manager: React + Node.js (Express) + MongoDB

Build two apps in one folder: a REST API (`backend/`) that stores each task as a **document** in the
MongoDB `tasks` collection, and the React Task Manager (`frontend/`) that calls it.

## 1. Ask first

Ask these questions together, in one message, before creating anything. Use the default for any question the user skips.

| Question | Default |
|----------|---------|
| Project folder name? | `crud-mongodb-app` |
| MongoDB connection URI? (local or Atlas) | none yet: use the placeholder below |
| Build it all now, or teach step by step? | build |

### Database: ask, never install

This skill does **not** install or start MongoDB. Don't run Docker or installers.
- If the user gives a URI, write it to `backend/.env` as `MONGODB_URI`. The last path part is the database name, e.g. `/crud_db`.
- If not, write this placeholder, finish the build, and tell the user:
  "Put your MongoDB URI in `backend/.env` (`MONGODB_URI`), then run `npm run dev`."
  ```
  MONGODB_URI=mongodb://HOST:27017/crud_db
  ```
- Only if the user **asks** how to get MongoDB, list options and help with the one they pick:
  - a local install
  - MongoDB Atlas (free tier)
  - Docker, if they already use it

MongoDB creates the database and the collection on the first insert, so there are no tables to create.

## 2. Stack

- **Backend:**
  - Node.js 22+, Express 5 (ES modules) and Mongoose
  - only three packages: `express`, `cors` and `mongoose`
  - no dotenv or nodemon: use `--env-file` and `--watch`
- **Frontend:**
  - the Vite `react-ts` template
  - no extra packages
  - CSS Modules

## 3. API contract

Base URL `http://localhost:8000/api`. Every error is JSON `{ "message": "..." }`.

| Method | URL | Body | Success | Errors |
|--------|-----|------|---------|--------|
| GET | `/tasks` | | 200 `Task[]` (oldest first) | |
| GET | `/tasks/:id` | | 200 | 400, 404 |
| POST | `/tasks` | `{ title, completed? }` | 201 | 400 |
| PUT | `/tasks/:id` | `{ title, completed }` | 200 | 400, 404 |
| DELETE | `/tasks/:id` | | 204 | 400, 404 |
| GET | `/health` | | 200 | |

- `Task` JSON = `{ id: string, title, completed, createdAt, updatedAt }`. Never send `_id` or `__v`.
- **Schema rules:**
  - `title`: required ("Title is required."), trimmed, at most 200 characters ("Title must be 200 characters or less.")
  - `completed`: Boolean, default `false`
  - `timestamps: true`
  - a `toJSON` transform that adds the `id` virtual and removes `_id` and `__v`
- **400 errors:**
  - an id that isn't an ObjectId: "Task id is not a valid MongoDB ObjectId."
  - a Mongoose ValidationError: its first message
  - a CastError: `Invalid value for "<field>".`
  - bad JSON: "Request body must be valid JSON."
- **404:** `Task {id} not found.`, or `Route {METHOD} {url} not found.` for an unknown URL.
- **500:** a safe message to the client; the real error is logged on the server only.

## 4. Structure

```
crud-mongodb-app/
├── backend/
│   ├── .env, .gitignore, package.json      # scripts: dev, start
│   └── src/
│       ├── config/env.js           # PORT, MONGODB_URI (required), CORS_ORIGIN
│       ├── config/db.js            # mongoose.connect once at start-up
│       ├── models/task.model.js    # schema = validation + JSON shape
│       ├── utils/HttpError.js
│       ├── services/task.service.js        # one Mongoose call per operation
│       ├── middlewares/validateId.js       # mongoose.isObjectIdOrHexString
│       ├── middlewares/errorHandler.js     # notFound + Mongoose errors → 400
│       ├── controllers/task.controller.js
│       ├── routes/task.routes.js
│       ├── app.js
│       └── server.js               # connect to MongoDB, THEN listen
└── frontend/                       # same as the Node + PostgreSQL lesson, but Task.id is a string
```

`backend/.env` holds `PORT=8000`, `MONGODB_URI=<from the user or the placeholder>` and `CORS_ORIGIN=http://localhost:5173`.
The `.gitignore` must contain `node_modules` and `.env`.

## 5. Rules

- Validation lives in the schema. Updates use `findByIdAndUpdate(id, data, { runValidators: true, returnDocument: "after" })`. Don't use the deprecated `new: true`.
- The service throws `HttpError(404)` when a document is `null`; only `errorHandler` builds error responses.
- **Frontend:**
  - `taskApi.ts` is the only file that knows the URL, with one `request<T>()` helper (it reads `message`, handles network errors and 204).
  - `useTasks` updates state only after the server succeeds.
  - Show loading and error states.

## 6. Build steps

1. Check `node -v` (22 or newer).
2. Create `backend/`:
   - run `npm init -y` and `npm install express cors mongoose`
   - set `"type": "module"` and the scripts `node --watch --env-file=.env src/server.js` and `node --env-file=.env src/server.js`
   - write `.env` and `.gitignore`
3. Write the backend: env → db → model → service → middlewares → controller → routes → app → server.
4. With a real URI, run `npm run dev` and test (step 7). With the placeholder, skip running and tell the user.
5. Create the frontend:
   - run `npm create vite@latest frontend -- --template react-ts`, then `npm install`
   - delete `src/App.css` and `src/assets/`
   - write the files
   - run `npm run build` (it must pass) and `npm run dev`

## 7. Verify

1. POST a task: 201, with a string `id`.
2. GET the list: 200.
3. PUT the task: 200, and `updatedAt` changes.
4. GET `/tasks/abc`: 400.
5. GET a valid but unknown ObjectId: 404.
6. DELETE: 204.
7. In the UI: add, toggle, edit and delete tasks. Stop the backend and refresh to see the error box.

On Windows PowerShell, use `curl.exe`.

## 8. Teaching mode

1. Build the backend first and test it with curl.
2. Explain documents, collections, ObjectIds and why validation lives in the schema.
3. Then change the frontend: types → taskApi → useTasks → TaskApp.

The lesson at `/learn/nodejs/crud-mongodb` is the reference design.
