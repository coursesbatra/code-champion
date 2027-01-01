---
name: redis-caching-nodejs
description: Sets up and builds a full-stack CRUD Task Manager with Redis caching, using an Express 5 + Mongoose + MongoDB API with a cache-aside layer in Redis (TTL, invalidation on every write, X-Cache header, MongoDB fallback when Redis is down) and a React + TypeScript + Vite frontend that shows cache HIT or MISS, following the design of the website lesson /learn/nodejs/redis-caching. Asks for the user's MongoDB and Redis connection URLs instead of installing them. Use when the user wants to create, scaffold or rebuild the Express + Redis caching project.
---

# Redis Caching: React + Node.js (Express) + MongoDB + Redis

Build two apps in one folder: a REST API (`backend/`) that stores tasks in MongoDB and caches reads in Redis, and a
React Task Manager (`frontend/`) that shows where each read came from. MongoDB is the source of truth; Redis only
holds temporary copies.

## 1. Ask first

Ask these questions together, in one message, before creating anything. Use the default for any question the user skips.

| Question | Default |
|----------|---------|
| Project folder name? | `redis-caching-app` |
| MongoDB connection URI? (local or Atlas) | none yet: use the placeholder below |
| Redis connection URL? (local or Redis Cloud) | none yet: use the placeholder below |
| How long should cached data live? | 60 seconds |
| Build it all now, or teach step by step? | build |

### Databases: ask, never install

This skill does **not** install or start MongoDB or Redis. Don't run Docker or installers.
- If the user gives the URLs, write them to `backend/.env`.
- If not, write these placeholders, finish the build, and tell the user which keys to fill in:
  ```
  MONGODB_URI=mongodb://HOST:27017/redis_tasks_db
  REDIS_URL=redis://HOST:6379
  ```
- Only if the user **asks** how to get them, list options and help with the one they pick:
  - MongoDB: a local install, MongoDB Atlas (free tier), or Docker
  - Redis: Docker, WSL on Windows, or Redis Cloud (free tier)

## 2. Stack

- **Backend:**
  - Node.js 22+, Express 5 (ES modules), Mongoose 9 and node-redis 6
  - only four packages: `express`, `cors`, `mongoose` and `redis`
  - no dotenv or nodemon: use `--env-file` and `--watch`
- **Frontend:**
  - the Vite `react-ts` template
  - no extra packages
  - CSS Modules

## 3. Specification

Base URL `http://localhost:8000/api`. Every error is JSON `{ "message": "..." }`.

| Method | URL | Body | Success | Cache | Errors |
|--------|-----|------|---------|-------|--------|
| GET | `/tasks` | | 200 `Task[]` (oldest first) | reads `tasks:all` | |
| GET | `/tasks/:id` | | 200 | reads `tasks:<id>` | 400, 404 |
| POST | `/tasks` | `{ title, completed? }` | 201 | deletes `tasks:all` | 400 |
| PUT | `/tasks/:id` | `{ title, completed }` | 200 | deletes `tasks:all` and `tasks:<id>` | 400, 404 |
| DELETE | `/tasks/:id` | | 204 | deletes `tasks:all` and `tasks:<id>` | 400, 404 |
| GET | `/health` | | 200 `{ status: "ok", redis: "up" or "down" }` | | |

- `Task` JSON = `{ id: string, title, completed, createdAt, updatedAt }`. Never send `_id` or `__v`. It has the same shape on a HIT and a MISS.
- **Cache rules:**
  - cache-aside: `GET` in Redis; if the key is missing, read MongoDB and save the JSON with `setEx(key, CACHE_TTL_SECONDS, json)`
  - both GET routes send `X-Cache`: `HIT` (Redis), `MISS` (MongoDB, then saved) or `BYPASS` (Redis not available)
  - write to MongoDB first, then delete the keys
  - lowercase the id in the key, because ObjectIds are case-insensitive
  - never cache errors such as 404
- **Redis is optional at run time:** if it is down, every route still works and the error is only logged.
- **Schema rules:**
  - `title`: required ("Title is required."), trimmed, at most 200 characters ("Title must be 200 characters or less.")
  - `completed`: Boolean, default `false`
  - `timestamps: true`
- **400 errors:**
  - an id that isn't an ObjectId: "Task id is not a valid MongoDB ObjectId."
  - a Mongoose ValidationError: its first message
  - a CastError: `Invalid value for "<field>".`
  - bad JSON: "Request body must be valid JSON."
- **404:** `Task {id} not found.`, or `Route {METHOD} {url} not found.` for an unknown URL.
- **500:** a safe message to the client; the real error is logged on the server only.
- **UI:** add, edit, tick and delete tasks; loading and error states; a status bar with HIT / MISS / BYPASS, the time in
  ms and a Reload button. After a change, the bar says "No read since the last change. Click Reload."

## 4. Structure

```
redis-caching-app/
├── backend/
│   ├── .env, .gitignore, package.json      # scripts: dev, start
│   └── src/
│       ├── config/env.js           # PORT, MONGODB_URI, REDIS_URL (both required), CACHE_TTL_SECONDS, CORS_ORIGIN
│       ├── config/db.js            # mongoose.connect once at start-up
│       ├── config/redis.js         # one shared client, error listener, connect in the background
│       ├── models/task.model.js    # schema = validation + JSON shape
│       ├── utils/HttpError.js
│       ├── services/cache.service.js       # getFromCacheOrDatabase(key, loadFromDatabase), deleteFromCache(cacheKeys): the only file that reads and writes Redis
│       ├── services/task.service.js        # Mongoose calls + cache keys; deleteTaskListFromCache(), deleteTaskAndListFromCache(id)
│       ├── middlewares/validateId.js       # mongoose.isObjectIdOrHexString
│       ├── middlewares/errorHandler.js     # notFound + Mongoose errors → 400
│       ├── controllers/task.controller.js  # sets the X-Cache header
│       ├── routes/task.routes.js
│       ├── app.js                  # CORS with exposedHeaders: ["X-Cache"]
│       └── server.js               # start Redis (no await), await MongoDB, THEN listen
└── frontend/
    ├── .env                        # VITE_API_URL=http://localhost:8000/api
    └── src/
        ├── types/task.ts           # Task, TaskInput, CacheStatus, ReadInfo
        ├── services/taskApi.ts     # the only file that knows the URL; reads X-Cache and measures the time
        ├── hooks/useTasks.ts       # all CRUD state
        └── components/             # Button, TaskForm, TaskList, CacheStatusBar, TaskApp
```

`backend/.env` holds `PORT=8000`, `MONGODB_URI`, `REDIS_URL`, `CACHE_TTL_SECONDS=60` and `CORS_ORIGIN=http://localhost:5173`.
The `.gitignore` must contain `node_modules` and `.env`.

## 5. Rules

- Create the Redis client with `disableOfflineQueue: true`. Otherwise requests wait while Redis is down.
- Function names say what they do. Don't use generic names such as `invalidate`, `load` or `read`.
- Always add an `error` listener to the client, or a lost connection stops Node.js.
- Don't `await` the Redis connection at start-up: the client keeps retrying in the background.
- `cache.service.js` catches every Redis error. Errors from the database must still reach `errorHandler`.
- Updates use `findByIdAndUpdate(id, data, { runValidators: true, returnDocument: "after" })`.
- Never use `KEYS *` or `FLUSHALL` in the app: delete only the keys that changed.
- The frontend fetches the list with `cache: "no-store"`, so the browser's own cache doesn't hide what Redis does.
- `useTasks` updates state only after the server succeeds.

## 6. Build steps

1. Check `node -v` (22 or newer).
2. Create `backend/`:
   - run `npm init -y` and `npm install express cors mongoose redis`
   - set `"type": "module"` and the scripts `node --watch --env-file=.env src/server.js` and `node --env-file=.env src/server.js`
   - write `.env` and `.gitignore`
3. Write the backend: env → db → redis → model → cache service → task service → middlewares → controller → routes → app → server.
4. With real URLs, run `npm run dev` and test (step 7). With placeholders, skip running and tell the user.
5. Create the frontend:
   - run `npm create vite@latest frontend -- --template react-ts`, then `npm install`
   - delete `src/App.css` and `src/assets/`
   - write the files
   - run `npm run build` (it must pass) and `npm run dev`

## 7. Verify

Use `curl -i` to see the `X-Cache` header. On Windows PowerShell, use `curl.exe`.

1. POST a task: 201.
2. GET `/tasks` twice: `X-Cache: MISS`, then `HIT`, with the same JSON.
3. PUT the task, then GET `/tasks`: `MISS`, with the new title.
4. GET `/tasks/:id` twice: `MISS`, then `HIT`. DELETE it (204) and GET it again: 404.
5. Wait longer than the TTL and GET `/tasks`: `MISS`.
6. GET `/tasks/abc`: 400.
7. Ask the user to stop Redis, then GET `/tasks`: 200 with `BYPASS`. Start it again: caching comes back without a restart.
8. In the UI: click Reload twice to see HIT, then add a task and click Reload to see MISS.

## 8. Teaching mode

1. Build the API with MongoDB only and test it with curl.
2. Explain cache-aside, then add `redis.js` and `getFromCacheOrDatabase` to the GET routes. Look at `X-Cache`.
3. Before deleting old copies, update a task and read the list: the old title is still there. Then add `deleteTaskAndListFromCache`.
4. Explain the TTL as the safety net, and stop Redis to show the fallback.
5. Then build the frontend: types → taskApi → useTasks → CacheStatusBar → TaskApp.

The lesson at `/learn/nodejs/redis-caching` is the reference design.
