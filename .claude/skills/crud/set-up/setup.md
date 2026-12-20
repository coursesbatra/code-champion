# CRUD Project – Set-up

**CRUD** = **C**reate, **R**ead, **U**pdate, **D**elete: the four basic operations on data.

## Stage 1: React only (start here)

Build CRUD in React with no backend, saving data in `localStorage`:
[react-only.md](react-only.md)

## Stage 2: Choose ONE backend stack

| Option | Frontend | Backend            | Guide                                  |
|--------|----------|--------------------|----------------------------------------|
| 1      | React    | Node.js (Express)  | [react-nodejs.md](react-nodejs.md)     |
| 2      | React    | Java (Spring Boot) | [react-java.md](react-java.md)         |
| 3      | React    | Python (FastAPI)   | [react-fastapi.md](react-fastapi.md)   |

> Pick **only one** stack at a time. Finish it, then try another one if you want.

Every stack uses the same React frontend: [react-frontend.md](react-frontend.md).

---

## Common to every stack

### Tools to install
| Tool              | Why                                  |
|-------------------|--------------------------------------|
| VS Code           | Code editor                          |
| Git               | Version control                      |
| Node.js 20+ (LTS) | Needed for the React frontend         |
| PostgreSQL 16+    | Database: any PostgreSQL the learner can reach |
| uv (Python stack only) | Installs Python and packages (never pip) |
| Postman / Thunder Client | Test the API                  |

### Database: ask for the connection URL
Don't install or start a database for the learner, and don't run Docker. Ask:
"What is your PostgreSQL connection URL?" and put it in the backend's `.env`. If they don't have one
yet, write a placeholder (`postgresql://USER:PASSWORD@HOST:5432/DATABASE`) and tell them which key to
fill in. Only if they ask how to get PostgreSQL, list options (local install, a hosted service such as
Neon or Supabase, Docker if they already use it) and help with the one they choose.

### Project layout
```
crud-app/
├── frontend/      # React app (same for every stack)
├── backend/       # Node.js, Java or FastAPI (only the one you chose)
├── .gitignore
└── README.md
```

### The data: a Task
| Field     | Type      | Rules                      |
|-----------|-----------|----------------------------|
| id        | integer   | auto-generated             |
| title     | text      | required, 1–200 characters |
| completed | boolean   | default `false`            |
| createdAt | timestamp | auto-generated             |

### The API (same for every backend)
Base URL: `http://localhost:8000/api`

| Operation | Method | Route             | Success code   |
|-----------|--------|-------------------|----------------|
| Create    | POST   | `/api/tasks`      | 201 Created    |
| Read all  | GET    | `/api/tasks`      | 200 OK         |
| Read one  | GET    | `/api/tasks/{id}` | 200 OK         |
| Update    | PUT    | `/api/tasks/{id}` | 200 OK         |
| Delete    | DELETE | `/api/tasks/{id}` | 204 No Content |

Errors: `400` invalid input, `404` task not found, `500` server error.

### Professional standards (all stacks)
- **Layered code:** routes/controllers → services → database (repository).
- **Config in environment variables** (`.env`); never commit secrets.
- **Validate input** on the backend and show friendly errors on the frontend.
- **Consistent JSON:** fields in `camelCase` in the API.
- **CORS:** allow only the frontend URL (`http://localhost:5173`).
- **Git:** commit after each working step with a clear message.

### Set-up checklist
- [ ] Database is running
- [ ] Backend starts and `GET /api/tasks` returns `[]`
- [ ] Frontend starts at `http://localhost:5173`
- [ ] Frontend shows the task list from the backend
