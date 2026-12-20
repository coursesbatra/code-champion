---
name: auth-rbac-python
description: Sets up and builds a full-stack authentication + RBAC app with a Python FastAPI + SQLAlchemy 2 + PostgreSQL API managed with uv (bcrypt password hashing, PyJWT access token + httpOnly refresh cookie, refresh/logout, rate limiting, role → permission checks as FastAPI dependencies) and a React + TypeScript + Vite + React Router frontend (auth context, route guards, silent token refresh), following the design of the website lesson /learn/python/auth-rbac. Asks for the user's PostgreSQL connection URL instead of installing a database. Use when the user wants to create, scaffold or rebuild the React + FastAPI authentication / RBAC project.
---

# Authentication & RBAC: React + Python (FastAPI) + PostgreSQL

Build two apps in one folder:
- `backend/`: a FastAPI REST API, managed with uv
- `frontend/`: a React app with Login, Register, a Dashboard, and a Users page that only some roles can open

The frontend is the same app as the Node.js and Spring Boot versions of this lesson: the API keeps the same contract,
so not one frontend line depends on the backend language.

## 1. Ask first

Ask these questions together, in one message, before creating anything. Use the default for any question the user skips.

| Question | Default |
|----------|---------|
| Project folder name? | `auth-rbac-app` |
| PostgreSQL connection URL? | none yet: use the placeholder below |
| First admin: name, email and password? | `Admin`, `admin@example.com`, and a generated strong password that you show to the user once |
| Build it all now, or teach step by step? | build |

### Database: ask, never install

This skill does **not** install, start or configure a database. Don't run Docker or installers, and
don't create users or databases.
- If the user gives a URL, write it to `backend/.env` as `DATABASE_URL`, using the `postgresql+psycopg://` scheme. Rewrite `postgres://` or `postgresql://` URLs to that scheme.
- If not, write this placeholder, finish the build, and tell the user:
  "Put your PostgreSQL URL in `backend/.env` (`DATABASE_URL`), then run `uv run python -m app.seed_admin` and `uv run fastapi dev app/main.py`."
  ```
  DATABASE_URL=postgresql+psycopg://USER:PASSWORD@HOST:5432/auth_db
  ```
- Only if the user **asks** how to get PostgreSQL, list options and help with the one they pick:
  - a local install
  - a hosted database (Neon, Supabase, ...)
  - Docker, if they already use it

### Secrets

Generate both token secrets yourself and write them to `.env`. Never use example values:
```bash
uv run python -c "import secrets; print(secrets.token_hex(64))"
```

## 2. Stack

- **Backend:**
  - Python 3.12+, **uv only**: `uv init backend --bare`, `uv add`, `uv run`. Never pip, venv or requirements.txt.
  - only these packages: `"fastapi[standard]" sqlalchemy "psycopg[binary]" pydantic-settings bcrypt pyjwt`
  - SQLAlchemy 2 style (`Mapped`, `mapped_column`, `select()`), Pydantic v2
- **Frontend:**
  - the Vite `react-ts` template
  - only `react-router-dom` on top of it
  - CSS Modules

## 3. Specification

**Roles → permissions.** This is the whole RBAC policy, kept in one file on each side
(`app/roles.py` and `frontend/src/config/roles.ts`).

| Role | Permissions |
|------|-------------|
| user | `profile:read` |
| manager | `profile:read`, `users:read` |
| admin | `profile:read`, `users:read`, `users:update-role`, `users:delete` |

**API** (base `http://localhost:8000/api`). Every error is `{ "message": "..." }`. Validation errors are 422 (FastAPI's standard).

| Method | URL | Access | Success | Errors |
|--------|-----|--------|---------|--------|
| POST | `/auth/register` | public, rate limited | 201 `{ user, accessToken }` + cookie | 409, 422, 429 |
| POST | `/auth/login` | public, rate limited | 200 `{ user, accessToken }` + cookie | 401, 422, 429 |
| POST | `/auth/refresh` | refresh cookie | 200 `{ user, accessToken }` + new cookie | 401 |
| POST | `/auth/logout` | refresh cookie | 204, clears the cookie | |
| GET | `/auth/me` | signed in | 200 `{ user }` | 401 |
| GET | `/users` | `users:read` | 200 `User[]` | 401, 403 |
| PATCH | `/users/{id}/role` | `users:update-role` | 200 | 401, 403, 404, 422 |
| DELETE | `/users/{id}` | `users:delete` | 204 | 401, 403, 404, 422 |
| GET | `/health` | public | 200 | |

**User JSON:** `{ id (UUID string), name, email, role: "user"|"manager"|"admin", permissions[], createdAt, updatedAt }`
(camelCase via Pydantic aliases; `permissions` computed from the role). Never include the password hash or `token_version`.

**User model**
- `id`: UUID; `name`: required, trimmed, at most 50 characters
- `email`: required, unique, trimmed, lowercase, basic email pattern
- `password_hash`: bcrypt (12 rounds); the password must be at least 8 characters
- `role`: string, default `user`; `token_version`: int, default 0
- `created_at` / `updated_at` timestamps
- tables created at start-up in the app's `lifespan` (`Base.metadata.create_all`)

**Tokens**
- **Access token:** a JWT `{ sub }` signed with HS256 and `ACCESS_TOKEN_SECRET`, valid for `ACCESS_TOKEN_MINUTES` (15),
  sent as `Authorization: Bearer ...`, kept in memory by React, **never in localStorage**.
- **Refresh token:** a JWT `{ sub, version }` signed with `REFRESH_TOKEN_SECRET`, valid for `REFRESH_TOKEN_DAYS` (7),
  in the cookie `refreshToken`: `httponly`, `samesite="strict"`, `path="/api/auth"`, `secure` in production.
- **Logout** increments `token_version`, so every refresh token for that user stops working on all devices.

**Dependencies (`app/deps.py`)**
- `Db`: a session per request. `HTTPBearer(auto_error=False)`, so errors use our `{ message }` format.
- `get_current_user` (401): reads the Bearer token, verifies it, loads the user from the database. `CurrentUser` is its `Annotated` alias.
- `require_permission(permission)` (403): returns a dependency that uses `get_current_user` and checks `can(user.role, permission)`.
  Routes name their rule in the signature, e.g. `actor: CanDeleteUsers`.
- `auth_rate_limit` (429): 20 requests per 15 minutes per IP on register and login.
- CORS: `CORSMiddleware` with `allow_origins=[CORS_ORIGIN]` and `allow_credentials=True`.

**Rules and messages**
- Register with a used email: 409 "An account with this email already exists."
- Wrong email or password: 401 "Invalid email or password.". Never say which one was wrong.
- Missing token: 401 "Not signed in."; bad or expired token: 401 "Access token is invalid or expired.";
  deleted user: 401 "This account no longer exists."
- Bad or outdated refresh token: 401 "Session expired. Please sign in again."
- Missing permission: 403 "You don't have permission to do this."
- Own role change: 403 "You cannot change your own role."; deleting yourself: 403 "You cannot delete your own account here."
- Unknown user: 404 "User not found."; bad role: 422 "Role must be user, manager or admin."
- Rate limit: 429 "Too many attempts. Please try again in 15 minutes."
- Never trust a role sent by the client. Registration always creates `user`.
- `uv run python -m app.seed_admin` creates the first admin from `ADMIN_NAME`, `ADMIN_EMAIL` and `ADMIN_PASSWORD`.

**Frontend**
- **Routes:** `/login` and `/register` are for signed-out users only (GuestRoute). `/dashboard`, `/unauthorized` and `/users` need sign-in (ProtectedRoute + AppLayout); `/users` also needs `users:read` (RequirePermission). Any other URL redirects to `/dashboard`.
- **Silent refresh:** `apiClient` sends `credentials: "include"`. On a 401 it refreshes **once** and retries, and parallel refreshes share one request.
- **Session restore:** `AuthProvider` restores the session on page load through `/auth/refresh`, showing a LoadingScreen meanwhile.
- **Pages:** Dashboard shows the user, a role badge and their permissions. Users shows a table; admins get a role select and a Delete button, managers can only read.

## 4. Structure

```
auth-rbac-app/
├── backend/
│   ├── pyproject.toml, uv.lock, .env, .gitignore
│   └── app/
│       ├── __init__.py
│       ├── main.py          # lifespan (create tables), CORS, error handlers, routers, /api/health
│       ├── config.py        # Settings from .env (pydantic-settings), fails without the URL and secrets
│       ├── database.py      # engine, SessionLocal, Base, get_db
│       ├── roles.py         # Role, Permission, ROLE_PERMISSIONS, can(), permissions_of()
│       ├── models.py        # User
│       ├── schemas.py       # RegisterInput, LoginInput, RoleInput, UserOut, AuthOut
│       ├── security.py      # bcrypt, JWT sign/verify, set/clear the refresh cookie
│       ├── errors.py        # HttpError + handlers ({ message }; 422, 409, 500)
│       ├── deps.py          # Db, get_current_user, require_permission, auth_rate_limit
│       ├── services/        __init__.py, auth_service.py, user_service.py
│       ├── routers/         __init__.py, auth.py, users.py
│       └── seed_admin.py
└── frontend/
    ├── .env                                 # VITE_API_URL=http://localhost:8000/api
    └── src/
        ├── types/auth.ts, config/roles.ts
        ├── services/ apiClient.ts, authApi.ts, userApi.ts
        ├── auth/     AuthContext.ts, AuthProvider.tsx, useAuth.ts
        ├── components/ Alert, AppLayout, AuthCard, Button, TextField, RoleBadge, LoadingScreen,
        │               GuestRoute, ProtectedRoute, RequirePermission   (route guards have no CSS)
        ├── pages/    LoginPage, RegisterPage, DashboardPage, UsersPage, UnauthorizedPage
        ├── router.tsx, App.tsx, main.tsx, index.css
```

`backend/.env` keys:
- `DATABASE_URL`
- `CORS_ORIGIN=http://localhost:5173`
- `ENVIRONMENT=development`
- `ACCESS_TOKEN_SECRET`, `REFRESH_TOKEN_SECRET`
- `ACCESS_TOKEN_MINUTES=15`, `REFRESH_TOKEN_DAYS=7`
- `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`

`backend/.gitignore` must contain `.venv/`, `__pycache__/` and `.env`.

## 5. Build steps

1. Check `uv --version` and `node -v` (22 or newer). If uv is missing, tell the user how to install it.
2. Create `backend/`: `uv init backend --bare --python 3.12`, then `uv add` the six packages.
   Write `.env` (with the generated secrets) and `.gitignore`.
3. Write the backend in this order: config → database → roles → models → schemas → security → errors → deps →
   services → routers → main → seed_admin.
4. With a real URL, run `uv run python -m app.seed_admin`, then `uv run fastapi dev app/main.py`, then test (step 6).
   With the placeholder, skip running and tell the user.
5. Create the frontend:
   - run `npm create vite@latest frontend -- --template react-ts`, `npm install` and `npm install react-router-dom`
   - delete `src/App.css` and `src/assets/`
   - write the files in this order: types/config → services → auth → components → pages → router
   - run `npm run build` (it must pass) and `npm run dev`

## 6. Verify

| Check | Expect |
|-------|--------|
| Register a new user | 201, cookie set, Dashboard shows the role "user" |
| Register the same email again | 409 |
| Register with a 5-character password | 422 |
| Log in with a wrong password | 401 "Invalid email or password." |
| Call `/api/auth/me` without a token | 401 "Not signed in." |
| As a user, open `/users` | redirected to `/unauthorized`; the API answers 403 |
| As the admin, open `/users`, change a role, delete a user | works; your own row can't be changed |
| As a manager, open `/users` | sees the list, without role or delete controls |
| Refresh the page while signed in | still signed in (silent refresh) |
| Log out, then call `/auth/refresh` with the old cookie | 401 |
| 21 login attempts in 15 minutes | 429 |

`http://localhost:8000/docs` lists every route; use **Authorize** with an access token to try the protected ones.
With curl, use `-c cookies.txt -b cookies.txt` to keep the cookie. On Windows PowerShell, use `curl.exe`.

## 7. Teaching mode

1. Build the backend first and test each step with curl or `/docs`.
2. Explain each idea as it first appears:
   - hashing vs encryption, and why bcrypt is slow on purpose
   - what's inside a JWT, and why there are two tokens
   - httpOnly cookies
   - FastAPI dependencies: `Depends()` runs before the route; raising stops it
   - 401 (`get_current_user`) vs 403 (`require_permission`)
   - RBAC policy as data: `ROLE_PERMISSIONS` in one file
3. Then build the frontend: the auth context, then the route guards, then the pages.

The lesson at `/learn/python/auth-rbac` is the reference design.
