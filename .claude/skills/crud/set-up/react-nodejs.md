# Stack 1: React + Node.js (Express)

> **Up to date version:** the full project (Express 5, `pg`, Node's `--env-file`/`--watch`,
> no dotenv/nodemon) is the `crud-react-nodejs-postgressql-docker` skill: `.claude/skills/crud-react-nodejs-postgressql-docker/SKILL.md`, and the website
> lesson `/learn/nodejs/crud`. Prefer those; this page is the original outline.

Frontend: see [react-frontend.md](react-frontend.md).
Backend: Node.js 20+, Express, PostgreSQL (`pg`). Runs at `http://localhost:8000`.

## 1. Create the backend
```bash
cd crud-app
mkdir backend && cd backend
npm init -y
npm install express cors dotenv pg
npm install --save-dev nodemon
```

In `package.json`, add:
```json
"type": "module",
"scripts": {
  "dev": "nodemon src/server.js",
  "start": "node src/server.js"
}
```

## 2. Folder structure
```
backend/
├── src/
│   ├── config/
│   │   └── db.js               # Database connection
│   ├── routes/
│   │   └── task.routes.js      # URL → controller
│   ├── controllers/
│   │   └── task.controller.js  # Request/response handling
│   ├── services/
│   │   └── task.service.js     # Business logic + SQL
│   ├── middlewares/
│   │   └── errorHandler.js     # One place for errors
│   ├── app.js                  # Express app
│   └── server.js               # Starts the server
├── .env
└── package.json
```

## 3. Environment variables
`backend/.env`
```
PORT=8000
DATABASE_URL=postgres://crud:crud@localhost:5432/crud_db
CORS_ORIGIN=http://localhost:5173
```

## 4. Create the table
```sql
CREATE TABLE IF NOT EXISTS tasks (
  id SERIAL PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

## 5. Starter code

`src/config/db.js`
```js
import pg from "pg";
export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
```

`src/app.js`
```js
import express from "express";
import cors from "cors";
import taskRoutes from "./routes/task.routes.js";
import { errorHandler } from "./middlewares/errorHandler.js";

const app = express();
app.use(cors({ origin: process.env.CORS_ORIGIN }));
app.use(express.json());
app.use("/api/tasks", taskRoutes);
app.use(errorHandler);

export default app;
```

`src/server.js`
```js
import "dotenv/config";
import app from "./app.js";

const port = process.env.PORT || 8000;
app.listen(port, () => console.log(`API running on http://localhost:${port}`));
```

`src/middlewares/errorHandler.js`
```js
export function errorHandler(err, req, res, next) {
  const status = err.status || 500;
  res.status(status).json({ message: status === 500 ? "Internal server error" : err.message });
}
```

`src/routes/task.routes.js`
```js
import { Router } from "express";
import * as controller from "../controllers/task.controller.js";

const router = Router();
router.get("/", controller.getAll);
// Learner adds: GET /:id, POST /, PUT /:id, DELETE /:id
export default router;
```

`src/controllers/task.controller.js`
```js
import * as service from "../services/task.service.js";

export async function getAll(req, res) {
  res.json(await service.findAll());
}
```

`src/services/task.service.js`
```js
import { pool } from "../config/db.js";

export async function findAll() {
  const { rows } = await pool.query(
    `SELECT id, title, completed, created_at AS "createdAt" FROM tasks ORDER BY id`
  );
  return rows;
}
```

> Express 5 passes errors from `async` handlers to the error middleware automatically.

## 6. Run
```bash
npm run dev
```
Open `http://localhost:8000/api/tasks` → should return `[]`.

## Standards
- Routes → controllers → services; SQL only in services.
- Always use parameterized queries (`$1`, `$2`), never string concatenation.
- Validate `title` (required, max 200) before saving; return `400` if invalid.
- Return `404` when a task id does not exist.
