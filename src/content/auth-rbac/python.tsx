import type { Lesson } from "../../types/lesson";

// The whole project on one page (drawn by scripts/overview-diagrams/draw.py).
import overviewDiagram from "../../assets/diagrams/auth-rbac/python.svg";

import { AUTH_FRONTEND_TREE, authCurlTests, authFrontendClasses, authFrontendSteps, authScenarios } from "./shared";

// The one skill file that builds this project (read from .claude/skills/).
import skillSrc from "../../../.claude/skills/auth-rbac-python/SKILL.md?raw";

// Backend code: demos/auth-rbac/python/backend
import pyprojectSrc from "../../demos/auth-rbac/python/backend/pyproject.toml?raw";
import gitignoreSrc from "../../demos/auth-rbac/python/backend/.gitignore?raw";
import configSrc from "../../demos/auth-rbac/python/backend/app/config.py?raw";
import databaseSrc from "../../demos/auth-rbac/python/backend/app/database.py?raw";
import rolesSrc from "../../demos/auth-rbac/python/backend/app/roles.py?raw";
import modelsSrc from "../../demos/auth-rbac/python/backend/app/models.py?raw";
import schemasSrc from "../../demos/auth-rbac/python/backend/app/schemas.py?raw";
import securitySrc from "../../demos/auth-rbac/python/backend/app/security.py?raw";
import errorsSrc from "../../demos/auth-rbac/python/backend/app/errors.py?raw";
import depsSrc from "../../demos/auth-rbac/python/backend/app/deps.py?raw";
import authServiceSrc from "../../demos/auth-rbac/python/backend/app/services/auth_service.py?raw";
import userServiceSrc from "../../demos/auth-rbac/python/backend/app/services/user_service.py?raw";
import authRouterSrc from "../../demos/auth-rbac/python/backend/app/routers/auth.py?raw";
import usersRouterSrc from "../../demos/auth-rbac/python/backend/app/routers/users.py?raw";
import mainSrc from "../../demos/auth-rbac/python/backend/app/main.py?raw";
import seedSrc from "../../demos/auth-rbac/python/backend/app/seed_admin.py?raw";

// Frontend: the shared React app (demos/auth-rbac/frontend), see ./shared.ts

const BACKEND_ENV = `DATABASE_URL=postgresql+psycopg://auth:auth@localhost:5432/auth_db
CORS_ORIGIN=http://localhost:5173
ENVIRONMENT=development

# Two long random strings (see the command in Set-up). Never commit real secrets.
ACCESS_TOKEN_SECRET=paste-a-long-random-string-here
REFRESH_TOKEN_SECRET=paste-another-long-random-string-here
ACCESS_TOKEN_MINUTES=15
REFRESH_TOKEN_DAYS=7

# Used once, by: uv run python -m app.seed_admin
ADMIN_NAME=Admin
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=ChangeMe123!`;

const JWT_EXAMPLE = `# An access token is three base64 parts: header.payload.signature
eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiI3YjFm...In0.Qm9yZ...

# The payload decoded (anyone can read it, nobody can change it without the secret):
{
  "sub": "7b1f0c2e-5a4d-4e8b-9c3a-1f2e3d4c5b6a",   # the user id (a UUID)
  "iat": 1765445400,                                # issued at
  "exp": 1765446300                                 # expires 15 minutes later
}`;

export const pythonAuthRbacLesson: Lesson = {
  title: "Authentication & RBAC with React + FastAPI",
  subtitle: "Register, log in, stay signed in, log out, and give each role only the access it needs, with FastAPI dependencies.",

  // 1. What is it?
  whatIs: {
    summary:
      "Almost every real app needs two answers for each request: who are you (authentication) and what are you allowed to do (authorization). " +
      "In this lesson you build both with FastAPI, SQLAlchemy and PostgreSQL. Passwords are hashed with bcrypt, users get a short-lived JWT " +
      "access token plus a refresh token in an httpOnly cookie, and RBAC (role-based access control) decides what a user, a manager and an admin can do. " +
      "In FastAPI every check is a dependency: a small function a route asks for with Depends(). " +
      "The React app is the same one as in the Node.js lesson: the API keeps the same contract.",
    image: {
      src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/fastapi/fastapi-original.svg",
      alt: "FastAPI logo",
      caption: "FastAPI: dependencies make auth checks reusable and visible in the route signature",
    },
    overview: {
      src: overviewDiagram,
      alt: "Authentication & RBAC: FastAPI: User, then React, then FastAPI, then PostgreSQL. Below: the steps for login, protected call, silent refresh, logout.",
    },
    terms: [
      { term: "Authentication", meaning: "Proving who you are, e.g. with email + password. Fails with 401 Unauthorized." },
      { term: "Authorization", meaning: "Deciding what you may do once we know who you are. Fails with 403 Forbidden." },
      { term: "RBAC", meaning: "Role-Based Access Control: users get a role, roles get permissions, routes check permissions." },
      { term: "Dependency", meaning: "A function FastAPI runs before your route, via Depends(). Its return value is passed in; if it raises, the route never runs." },
      { term: "bcrypt", meaning: "Turns a password into a one-way, salted hash. We store the hash, never the password." },
      { term: "JWT", meaning: "JSON Web Token: a signed string holding the user id. The server can verify it without storing it." },
      { term: "Access / refresh token", meaning: "Access: 15 minutes, sent on every call. Refresh: 7 days, only used to get a new access token." },
      { term: "httpOnly cookie", meaning: "A cookie JavaScript can't read, so a malicious script can't steal the refresh token." },
      { term: "HTTPBearer", meaning: "FastAPI's helper that reads \"Authorization: Bearer <token>\" and adds a lock icon in /docs." },
    ],
    problemStatement:
      "Build an app where anyone can register and log in, the session survives a page reload, and logout really ends it. " +
      "New accounts are plain users. Managers can see the list of users. Admins can also change roles and delete users. " +
      "Every rule must be enforced by the API: hiding a button in React is not security.",
    goals: [
      "Hash and check passwords with bcrypt",
      "Sign and verify JWT access and refresh tokens with PyJWT, and keep users signed in with silent refresh",
      "Write get_current_user (401) and require_permission (403) as reusable FastAPI dependencies",
      "Design RBAC as a role → permissions map, so rules live in one place",
      "Reuse the React app from the Node.js lesson unchanged: same API, same JSON, same cookie",
      "Defend the basics: generic login errors, rate limiting, httpOnly cookies, separate secrets",
    ],
    statusCodes: [200, 201, 204, 401, 403, 404, 409, 422, 429, 500],
  },

  // 2. Prerequisites
  prerequisites: [
    {
      name: "The Python CRUD lesson",
      why: "We reuse its structure: routers → services → SQLAlchemy models, Pydantic schemas, uv and one error format.",
    },
    { name: "uv", why: "Installs Python and the packages, and runs the API.", check: "uv --version", link: "https://docs.astral.sh/uv/" },
    { name: "Node.js 22 or newer", why: "Runs the React dev server.", check: "node -v", link: "https://nodejs.org" },
    { name: "PostgreSQL 16+ (or Docker)", why: "Stores the users.", check: "psql --version", link: "https://www.postgresql.org/download/" },
    {
      name: "Browser DevTools",
      why: "Application → Cookies shows the refresh cookie; Network shows the Authorization header and status codes.",
    },
  ],

  // 3. How it flows
  flow: {
    intro:
      "Every protected route asks for two dependencies: get_current_user (who are you?) and require_permission (are you allowed?). " +
      "FastAPI runs them before the route body. Pick a flow to see each step.",
    nodes: [
      { id: "user", label: "User", icon: "👤" },
      { id: "ui", label: "React + guards", icon: "⚛️" },
      { id: "client", label: "apiClient", icon: "📡" },
      { id: "gate", label: "FastAPI dependencies", icon: "🛡️" },
      { id: "service", label: "auth / user services", icon: "⚙️" },
      { id: "db", label: "PostgreSQL", icon: "🐘" },
    ],
    flows: [
      {
        name: "Register",
        steps: [
          { from: "user", to: "ui", label: "User fills in name, email and password." },
          { from: "client", to: "gate", label: "POST /api/auth/register: auth_rate_limit counts it; Pydantic validates RegisterInput." },
          { from: "gate", to: "service", label: "Valid → auth_service.register()." },
          { from: "service", to: "db", label: "Email free? bcrypt hashes the password; the user is saved with role user." },
          { from: "service", to: "client", label: "201: { user, accessToken } and Set-Cookie: refreshToken; HttpOnly." },
          { from: "ui", to: "user", label: "Signed in: GuestRoute redirects to the dashboard." },
        ],
      },
      {
        name: "Login",
        steps: [
          { from: "user", to: "ui", label: "User types email and password." },
          { from: "client", to: "service", label: "POST /api/auth/login → auth_service.login()." },
          { from: "service", to: "db", label: "Find by email, then bcrypt.checkpw(password, hash)." },
          { from: "service", to: "client", label: "Match: 200 + tokens. No match: 401 \"Invalid email or password.\"" },
          { from: "ui", to: "user", label: "Dashboard shows the role and its permissions." },
        ],
      },
      {
        name: "Protected call",
        steps: [
          { from: "user", to: "ui", label: "A manager opens the Users page." },
          { from: "client", to: "gate", label: "GET /api/users with Authorization: Bearer <accessToken>." },
          { from: "gate", to: "db", label: "get_current_user: verify the JWT, load the user from PostgreSQL." },
          { from: "gate", to: "service", label: "require_permission(USERS_READ): manager has it → user_service.list_users()." },
          { from: "service", to: "client", label: "200 with the list of users." },
        ],
      },
      {
        name: "Silent refresh",
        steps: [
          { from: "client", to: "gate", label: "15 minutes later the access token has expired → 401." },
          { from: "client", to: "service", label: "apiClient calls POST /api/auth/refresh; the browser sends the cookie." },
          { from: "service", to: "db", label: "Verify the refresh JWT, check that token_version still matches." },
          { from: "service", to: "client", label: "200: new access token + new refresh cookie." },
          { from: "client", to: "gate", label: "The original request is retried and succeeds. The user noticed nothing." },
        ],
      },
      {
        name: "Forbidden (403)",
        steps: [
          { from: "user", to: "ui", label: "A manager tries DELETE /api/users/{id} (e.g. with curl)." },
          { from: "client", to: "gate", label: "get_current_user passes: we know who it is." },
          { from: "gate", to: "client", label: "require_permission(USERS_DELETE): manager doesn't have it → 403." },
          { from: "ui", to: "user", label: "In React the Delete button was never shown anyway." },
        ],
      },
      {
        name: "Logout",
        steps: [
          { from: "user", to: "ui", label: "User clicks Log out." },
          { from: "client", to: "service", label: "POST /api/auth/logout with the cookie." },
          { from: "service", to: "db", label: "token_version + 1: every refresh token of this user stops working." },
          { from: "service", to: "client", label: "204 and a Set-Cookie that deletes the cookie." },
          { from: "ui", to: "user", label: "Access token dropped from memory → back to /login." },
        ],
      },
    ],
  },

  // 4. HLD & scenarios
  hld: {
    intro:
      "The same layers as the Python CRUD lesson, plus auth dependencies in front of the routes. " +
      "The RBAC rules live in roles.py; each route says which permission it needs in its own signature.",
    layers: [
      {
        name: "Frontend: React + React Router (port 5173)",
        description: "The same app as the Node.js lesson: pages, route guards and an auth context.",
        items: ["AuthProvider", "ProtectedRoute", "RequirePermission", "GuestRoute", "apiClient (silent refresh)"],
      },
      {
        name: "FastAPI app + dependencies",
        description: "CORS with credentials, then the dependencies each route asks for.",
        items: ["CORSMiddleware", "auth_rate_limit", "get_current_user (401)", "require_permission (403)"],
      },
      {
        name: "Routers",
        description: "Speak HTTP: set or clear the refresh cookie, pick status codes.",
        items: ["routers/auth.py", "routers/users.py", "errors.py (one { message } format)"],
      },
      {
        name: "Services + RBAC",
        description: "Register, login, refresh, logout, role changes. roles.py maps roles to permissions.",
        items: ["auth_service", "user_service", "security.py (bcrypt + JWT)", "roles.py"],
      },
      {
        name: "Data: SQLAlchemy 2",
        description: "User model: unique email, bcrypt hash (never returned), role, token_version.",
        items: ["database.py (engine + session)", "models.User", "schemas (Pydantic)"],
      },
      {
        name: "Database: PostgreSQL",
        description: "The users table.",
        items: ["auth_db → users"],
      },
    ],
    scenarios: authScenarios("422"),
  },

  // 4b. LLD
  lld: {
    intro:
      "The class diagram shows who depends on whom: the React side on the left, then the dependencies, the routers, " +
      "the services and RBAC, and the User model. The sequence diagrams trace login, silent refresh and a 403, function by function.",
    classDiagram: {
      classes: [
        ...authFrontendClasses,
        {
          id: "main",
          name: "main.py",
          stereotype: "FastAPI app",
          attributes: ["+ app: FastAPI", "+ CORSMiddleware(allow_credentials=True)"],
          methods: ["+ lifespan(): create tables", "+ include_router(auth, users)", "+ register_error_handlers(app)"],
          col: 1,
          row: 0,
        },
        {
          id: "deps",
          name: "deps.py",
          stereotype: "dependencies",
          attributes: ["+ Db", "+ CurrentUser", "- bearer = HTTPBearer(auto_error=False)"],
          methods: ["+ get_current_user(): User  → 401", "+ require_permission(p): check → 403", "+ auth_rate_limit(): 429 after 20 / 15 min"],
          col: 1,
          row: 1,
        },
        {
          id: "errors",
          name: "errors.py",
          stereotype: "error handlers",
          attributes: ["+ HttpError(status, message)"],
          methods: ["+ register_error_handlers(app)", "  422 validation, 409 IntegrityError, 500"],
          col: 1,
          row: 2,
        },
        {
          id: "authRouter",
          name: "routers/auth.py",
          stereotype: "APIRouter /api/auth",
          attributes: ["+ RefreshCookie = Cookie(alias=\"refreshToken\")"],
          methods: ["+ register(data)", "+ login(data)", "+ refresh(refresh_token)", "+ logout(refresh_token)", "+ me(user: CurrentUser)"],
          col: 2,
          row: 0,
        },
        {
          id: "usersRouter",
          name: "routers/users.py",
          stereotype: "APIRouter /api/users",
          attributes: ["+ CanReadUsers, CanUpdateRoles, CanDeleteUsers"],
          methods: ["+ list_users(actor: CanReadUsers)", "+ update_role(id, data, actor)", "+ delete_user(id, actor)"],
          col: 2,
          row: 2,
        },
        {
          id: "authService",
          name: "auth_service",
          stereotype: "service",
          attributes: ["+ AuthSession(user, access, refresh)"],
          methods: ["+ register(db, data)", "+ login(db, data)", "+ refresh(db, token)", "+ logout(db, token)"],
          col: 3,
          row: 0,
        },
        {
          id: "roles",
          name: "roles.py",
          stereotype: "RBAC config",
          attributes: ["+ Role, Permission (StrEnum)", "- ROLE_PERMISSIONS: dict"],
          methods: ["+ can(role, permission): bool", "+ permissions_of(role): list"],
          col: 3,
          row: 1,
        },
        {
          id: "userService",
          name: "user_service",
          stereotype: "service",
          attributes: [],
          methods: ["+ list_users(db)", "+ change_role(db, actor, id, role)", "+ delete_user(db, actor, id)"],
          col: 3,
          row: 2,
        },
        {
          id: "security",
          name: "security.py",
          stereotype: "bcrypt + PyJWT",
          attributes: ["+ ALGORITHM = \"HS256\""],
          methods: ["+ hash_password / verify_password", "+ sign_access_token(user)", "+ sign_refresh_token(user)", "+ verify_access_token(token)", "+ set_refresh_cookie(response, token)"],
          col: 4,
          row: 0,
        },
        {
          id: "user",
          name: "User",
          stereotype: "SQLAlchemy model",
          attributes: ["+ id: UUID", "+ name, email (unique)", "+ password_hash: str", "+ role: str", "+ token_version: int"],
          methods: [],
          col: 4,
          row: 1,
        },
        {
          id: "schemas",
          name: "schemas.py",
          stereotype: "Pydantic",
          attributes: ["+ RegisterInput, LoginInput, RoleInput", "+ UserOut (permissions computed)", "+ AuthOut (accessToken)"],
          methods: [],
          col: 4,
          row: 2,
        },
      ],
      relations: [
        { from: "guards", to: "provider", kind: "uses", label: "useAuth()" },
        { from: "provider", to: "client", kind: "uses", label: "authApi" },
        { from: "client", to: "deps", kind: "uses", label: "Bearer token" },
        { from: "main", to: "authRouter", kind: "has", label: "includes" },
        { from: "main", to: "errors", kind: "uses", label: "registers" },
        { from: "authRouter", to: "authService", kind: "uses", label: "calls" },
        { from: "usersRouter", to: "deps", kind: "uses", label: "Depends()" },
        { from: "usersRouter", to: "userService", kind: "uses", label: "calls" },
        { from: "deps", to: "security", kind: "uses", label: "verify" },
        { from: "deps", to: "roles", kind: "uses", label: "can()" },
        { from: "authService", to: "security", kind: "uses", label: "hash / sign" },
        { from: "authService", to: "user", kind: "uses", label: "query / add" },
        { from: "userService", to: "user", kind: "uses", label: "query / delete" },
        { from: "schemas", to: "roles", kind: "uses", label: "permissions_of()" },
      ],
    },
    sequences: [
      {
        name: "Login",
        participants: [
          { id: "client", label: "apiClient" },
          { id: "router", label: "routers/auth.py" },
          { id: "svc", label: "auth_service" },
          { id: "db", label: "Session (PostgreSQL)" },
          { id: "security", label: "security.py" },
        ],
        messages: [
          { from: "client", to: "router", label: "POST /api/auth/login (rate limit ✓, LoginInput ✓)" },
          { from: "router", to: "svc", label: "login(db, data)" },
          { from: "svc", to: "db", label: "select User where email = …" },
          { from: "db", to: "svc", label: "User with password_hash", reply: true },
          { from: "svc", to: "security", label: "verify_password() ✓" },
          { from: "svc", to: "security", label: "sign_access_token + sign_refresh_token" },
          { from: "svc", to: "router", label: "AuthSession(user, access, refresh)", reply: true },
          { from: "router", to: "client", label: "200 { user, accessToken } + Set-Cookie (httpOnly)", reply: true },
        ],
      },
      {
        name: "Silent refresh",
        participants: [
          { id: "client", label: "apiClient" },
          { id: "deps", label: "get_current_user" },
          { id: "router", label: "routers/auth.py" },
          { id: "svc", label: "auth_service" },
          { id: "users", label: "routers/users.py" },
        ],
        messages: [
          { from: "client", to: "deps", label: "GET /api/users  Bearer <expired>" },
          { from: "deps", to: "deps", label: "verify_access_token ✗" },
          { from: "deps", to: "client", label: "401 Access token is invalid or expired.", reply: true },
          { from: "client", to: "router", label: "POST /api/auth/refresh + cookie" },
          { from: "router", to: "svc", label: "refresh(db, token): verify, token_version ✓" },
          { from: "router", to: "client", label: "200 { user, accessToken } + new cookie", reply: true },
          { from: "client", to: "deps", label: "retry GET /api/users  Bearer <new>" },
          { from: "deps", to: "users", label: "user ✓, users:read ✓ → list_users()" },
          { from: "users", to: "client", label: "200 [users]", reply: true },
        ],
      },
      {
        name: "RBAC: forbidden (403)",
        participants: [
          { id: "client", label: "Manager's client" },
          { id: "current", label: "get_current_user" },
          { id: "check", label: "require_permission" },
          { id: "roles", label: "roles.can()" },
        ],
        messages: [
          { from: "client", to: "current", label: "DELETE /api/users/{id}  Bearer <token>" },
          { from: "current", to: "check", label: "User(role=manager)" },
          { from: "check", to: "roles", label: "can(\"manager\", USERS_DELETE)" },
          { from: "roles", to: "check", label: "False", reply: true },
          { from: "check", to: "client", label: "403 You don't have permission to do this.", reply: true },
        ],
      },
    ],
    decisions: [
      { principle: "Never store passwords", how: "bcrypt hashes them. UserOut has no hash field, so it can't leak into JSON." },
      { principle: "Short access, long refresh", how: "A stolen access token works for 15 minutes at most. The refresh token sits in an httpOnly, SameSite=Strict cookie scoped to /api/auth." },
      { principle: "Check permissions, not roles", how: "Routes ask for require_permission(Permission.USERS_DELETE), never \"is admin\". Moving a right means editing roles.py only." },
      { principle: "Rules in the signature", how: "actor: CanDeleteUsers in the route's parameters shows the access rule right where the route is defined." },
      { principle: "401 vs 403", how: "get_current_user raises 401 (who are you?); require_permission raises 403 (you can't do this)." },
      { principle: "Fresh role on every request", how: "get_current_user loads the user from PostgreSQL, so a role change or deleted account takes effect immediately." },
      { principle: "Real logout", how: "token_version + 1 invalidates every refresh token of the user, on every device." },
      { principle: "Same contract, any backend", how: "Same URLs, JSON, cookie and errors as the Node.js API (validation is 422, FastAPI's standard), so the React app works unchanged." },
    ],
  },

  // 5. Set-up
  setup: {
    tools: [
      { name: "uv", version: "latest", why: "Installs Python and the packages, runs the API", link: "https://docs.astral.sh/uv/" },
      { name: "Python", version: "3.12+", why: "Runs the API (uv installs it for you if it's missing)" },
      { name: "Node.js", version: "22+ (LTS)", why: "Runs the React dev server", link: "https://nodejs.org" },
      { name: "PostgreSQL", version: "16+", why: "Stores the users", link: "https://www.postgresql.org/download/" },
      { name: "Docker (optional)", version: "latest", why: "Run PostgreSQL with one command", link: "https://www.docker.com/" },
    ],
    dependencies: [
      { name: "fastapi[standard]", kind: "dependency", why: "Backend: the framework, uvicorn and the fastapi dev command" },
      { name: "sqlalchemy", kind: "dependency", why: "Backend: the User model, sessions and queries" },
      { name: "psycopg[binary]", kind: "dependency", why: "Backend: the PostgreSQL driver" },
      { name: "pydantic-settings", kind: "dependency", why: "Backend: read the database URL and secrets from .env" },
      { name: "bcrypt", kind: "dependency", why: "Backend: hash and check passwords" },
      { name: "pyjwt", kind: "dependency", why: "Backend: sign and verify the access and refresh tokens" },
      { name: "react-router-dom", kind: "dependency", why: "Frontend: pages, layouts and the route guards" },
    ],
    databaseNote: (
      <>
        <b>Docker or Windows install: pick one.</b> With Docker, just run command 1. No Docker? Install PostgreSQL on
        Windows with the{" "}
        <a href="https://www.postgresql.org/download/windows/" target="_blank" rel="noreferrer">
          official installer
        </a>{" "}
        (keep port 5432), skip command 1, and create the user and database once in SQL Shell (psql):{" "}
        <code>CREATE USER auth WITH PASSWORD 'auth';</code> <code>CREATE DATABASE auth_db OWNER auth;</code>
      </>
    ),
    commands: [
      {
        label: "Start PostgreSQL with Docker (skip if you installed PostgreSQL yourself)",
        command: "docker run --name auth-db -e POSTGRES_USER=auth -e POSTGRES_PASSWORD=auth -e POSTGRES_DB=auth_db -p 5432:5432 -d postgres:16",
      },
      {
        label: "Install uv (once). Windows PowerShell:",
        command: 'powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"',
      },
      { label: "Install uv (once). macOS / Linux:", command: "curl -LsSf https://astral.sh/uv/install.sh | sh" },
      { label: "Create the project and the backend", command: "mkdir auth-rbac-app\ncd auth-rbac-app\nuv init backend --bare --python 3.12\ncd backend" },
      {
        label: "Add the 6 packages (uv creates .venv and uv.lock for you)",
        command: 'uv add "fastapi[standard]" sqlalchemy "psycopg[binary]" pydantic-settings bcrypt pyjwt',
      },
      {
        label: "Generate two secrets (run twice, paste into backend/.env)",
        command: 'uv run python -c "import secrets; print(secrets.token_hex(64))"',
      },
      {
        label: "Create the frontend (from the auth-rbac-app folder)",
        command: "npm create vite@latest frontend -- --template react-ts\ncd frontend\nnpm install\nnpm install react-router-dom",
      },
    ],
    note:
      "No activate step: uv run always uses the project's .venv. The first admin is created by a script (uv run python -m app.seed_admin), never through the API: nobody can make themselves admin.",
  },

  // 6. Walkthrough
  walkthrough: [
    {
      title: "Plan the folders",
      description:
        "Same layers as the Python CRUD lesson, plus roles.py (RBAC), security.py (bcrypt + JWT) and deps.py (the auth dependencies). " +
        "The frontend is the React app from the Node.js lesson, unchanged.",
      files: [
        {
          file: "Folder structure",
          language: "text",
          code: `auth-rbac-app/
├── backend/
│   ├── pyproject.toml, uv.lock, .env, .gitignore
│   └── app/
│       ├── main.py            # the app: CORS, routers, error handlers
│       ├── config.py          # settings from .env
│       ├── database.py        # engine + session
│       ├── roles.py           # RBAC: role → permissions
│       ├── models.py          # User
│       ├── schemas.py         # request / response shapes
│       ├── security.py        # bcrypt + JWT + cookie
│       ├── errors.py          # one { message } format
│       ├── deps.py            # get_current_user, require_permission, rate limit
│       ├── services/          auth_service.py, user_service.py
│       ├── routers/           auth.py, users.py
│       └── seed_admin.py      # creates the first admin
${AUTH_FRONTEND_TREE}`,
        },
      ],
    },
    {
      title: "Backend: packages and settings",
      description:
        "uv add wrote pyproject.toml. Every secret lives in backend/.env; config.py reads it with pydantic-settings and refuses to start without the database URL and both secrets.",
      files: [
        { file: "backend/pyproject.toml", language: "toml", code: pyprojectSrc },
        { file: "backend/.env", language: "ini", code: BACKEND_ENV },
        { file: "backend/.gitignore", language: "text", code: gitignoreSrc },
        { file: "backend/app/config.py", language: "python", code: configSrc },
        { file: "backend/app/database.py", language: "python", code: databaseSrc },
      ],
      tip: "Create empty app/__init__.py, app/routers/__init__.py and app/services/__init__.py so Python treats the folders as packages.",
    },
    {
      title: "RBAC: roles and permissions in one place",
      description:
        "Role is the job title; Permission is what it allows. ROLE_PERMISSIONS is the only place that knows which role can do what. " +
        "can() is used by the routes, permissions_of() is sent to React.",
      files: [{ file: "backend/app/roles.py", language: "python", code: rolesSrc }],
    },
    {
      title: "The User model and the schemas",
      description:
        "A UUID id (hard to guess), a unique email, the bcrypt hash, the role and token_version. " +
        "RegisterInput has no role field, so nobody can register as admin. UserOut is the exact JSON the React app expects: camelCase, permissions included, no hash.",
      files: [
        { file: "backend/app/models.py", language: "python", code: modelsSrc },
        { file: "backend/app/schemas.py", language: "python", code: schemasSrc },
      ],
    },
    {
      title: "Passwords and tokens",
      description:
        "A JWT is readable by anyone but can't be changed without the secret, so it only holds the user id. " +
        "security.py hashes with bcrypt, signs with PyJWT (HS256), and builds the httpOnly refresh cookie.",
      files: [
        { file: "What's inside an access token", language: "python", code: JWT_EXAMPLE },
        { file: "backend/app/security.py", language: "python", code: securitySrc },
      ],
    },
    {
      title: "Errors: one JSON shape everywhere",
      description:
        "HttpError carries a status and a message. The handlers turn it, validation errors (422), duplicate emails (409) and crashes (500) into { message }.",
      files: [{ file: "backend/app/errors.py", language: "python", code: errorsSrc }],
    },
    {
      title: "The auth service: register, login, refresh, logout",
      description:
        "All the auth rules in one module: 409 for a used email, one generic 401 for bad credentials, " +
        "token_version checked on refresh and raised on logout.",
      files: [{ file: "backend/app/services/auth_service.py", language: "python", code: authServiceSrc }],
    },
    {
      title: "The dependencies: 401, 403 and 429",
      description:
        "get_current_user reads the Bearer token, verifies it and loads the user (or 401). require_permission(p) builds a dependency " +
        "that uses get_current_user and answers 403 when the role lacks p. auth_rate_limit answers 429 after 20 tries.",
      files: [{ file: "backend/app/deps.py", language: "python", code: depsSrc }],
      tip: "HTTPBearer(auto_error=False) lets us send our own { message } instead of FastAPI's default error.",
    },
    {
      title: "Routers and the user service",
      description:
        "routers/auth.py puts the refresh token in the cookie and only { user, accessToken } in the JSON. " +
        "In routers/users.py the permission is part of each route's signature. user_service keeps the business rules: no changing your own role, no deleting yourself.",
      files: [
        { file: "backend/app/routers/auth.py", language: "python", code: authRouterSrc },
        { file: "backend/app/services/user_service.py", language: "python", code: userServiceSrc },
        { file: "backend/app/routers/users.py", language: "python", code: usersRouterSrc },
      ],
    },
    {
      title: "The app, the first admin, then start",
      description:
        "main.py creates the tables at start-up, turns on CORS with credentials and adds the routers. " +
        "Run seed_admin once to create the admin from .env, then start the API.",
      files: [
        { file: "backend/app/main.py", language: "python", code: mainSrc },
        { file: "backend/app/seed_admin.py", language: "python", code: seedSrc },
      ],
      command: "cd backend\nuv run python -m app.seed_admin\nuv run fastapi dev app/main.py",
      tip: "Open http://localhost:8000/docs: click Authorize, paste an access token, and try every route.",
    },
    {
      title: "Test the API with curl",
      description: "-c saves cookies to a file and -b sends them, like a browser. Copy the accessToken from the login response.",
      files: [{ file: "Terminal", language: "bash", code: authCurlTests() }],
      tip: "On Windows PowerShell use curl.exe.",
    },
    ...authFrontendSteps("uv run fastapi dev app/main.py"),
  ],

  // 7. Try it live
  demo: {
    intro:
      "Use the skill below (with Claude Code or GitHub Copilot) to build the full project (FastAPI backend + React frontend) in your own folder, then log in with each role.",
    screenshots: [],
    skill: {
      name: "auth-rbac-python",
      description:
        "Asks for your PostgreSQL URL and the first admin, generates the token secrets, then sets up the FastAPI API with uv and the React app, and checks every role.",
      content: skillSrc,
    },
    nextSteps: [
      "Add a \"moderator\" role with a new permission, by editing roles.py only.",
      "Add PATCH /api/auth/me so users can change their own name.",
      "Add \"change password\" that also raises token_version (logs out other devices).",
      "Write pytest tests with TestClient for 401, 403 and 409.",
    ],
  },
};

export default pythonAuthRbacLesson;
