---
name: auth-rbac-nodejs
description: Sets up and builds a full-stack authentication + RBAC app with an Express 5 + Mongoose + MongoDB API (bcrypt password hashing, JWT access token + httpOnly refresh cookie, refresh/logout, rate limiting, role → permission checks) and a React + TypeScript + Vite + React Router frontend (auth context, route guards, silent token refresh), following the design of the website lesson /learn/nodejs/auth-rbac. Asks for the user's MongoDB connection URI instead of installing a database. Use when the user wants to create, scaffold or rebuild the React + Express + MongoDB authentication / RBAC project.
---

# Authentication & RBAC: React + Express + MongoDB

Build two apps in one folder:
- `backend/`: a secure REST API
- `frontend/`: a React app with Login, Register, a Dashboard, and a Users page that only some roles can open

## 1. Ask first

Ask these questions together, in one message, before creating anything. Use the default for any question the user skips.

| Question | Default |
|----------|---------|
| Project folder name? | `auth-rbac-app` |
| MongoDB connection URI? (local or Atlas) | none yet: use the placeholder below |
| First admin: name, email and password? | `Admin`, `admin@example.com`, and a generated strong password that you show to the user once |
| Build it all now, or teach step by step? | build |

### Database: ask, never install

This skill does **not** install or start MongoDB. Don't run Docker or installers.
- If the user gives a URI, write it to `backend/.env` as `MONGODB_URI` (e.g. `.../auth_db`).
- If not, write this placeholder, finish the build, and tell the user:
  "Put your MongoDB URI in `backend/.env` (`MONGODB_URI`), then run `npm run seed:admin` and `npm run dev`."
  ```
  MONGODB_URI=mongodb://HOST:27017/auth_db
  ```
- Only if the user **asks** how to get MongoDB, list options and help with the one they pick:
  - a local install
  - MongoDB Atlas (free tier)
  - Docker, if they already use it

### Secrets

Generate both token secrets yourself and write them to `.env`. Never use example values:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

## 2. Stack

- **Backend:**
  - Node.js 22+, Express 5 (ES modules) and Mongoose
  - only these packages: `express mongoose bcryptjs jsonwebtoken cookie-parser cors express-rate-limit`
  - no dotenv or nodemon: use `--env-file` and `--watch`
- **Frontend:**
  - the Vite `react-ts` template
  - only `react-router-dom` on top of it
  - CSS Modules

## 3. Specification

**Roles → permissions.** This is the whole RBAC policy, kept in one file on each side.

| Role | Permissions |
|------|-------------|
| user | `profile:read` |
| manager | `profile:read`, `users:read` |
| admin | `profile:read`, `users:read`, `users:update-role`, `users:delete` |

**API** (base `http://localhost:8000/api`). Every error is `{ "message": "..." }`.

| Method | URL | Access | Success | Errors |
|--------|-----|--------|---------|--------|
| POST | `/auth/register` | public, rate limited | 201 `{ user, accessToken }` + cookie | 400, 409, 429 |
| POST | `/auth/login` | public, rate limited | 200 `{ user, accessToken }` + cookie | 400, 401, 429 |
| POST | `/auth/refresh` | refresh cookie | 200 `{ user, accessToken }` + new cookie | 401 |
| POST | `/auth/logout` | refresh cookie | 204, clears the cookie | |
| GET | `/auth/me` | signed in | 200 `{ user }` | 401 |
| GET | `/users` | `users:read` | 200 `User[]` | 401, 403 |
| PATCH | `/users/:id/role` | `users:update-role` | 200 | 400, 401, 403, 404 |
| DELETE | `/users/:id` | `users:delete` | 204 | 400, 401, 403, 404 |
| GET | `/health` | public | 200 | |

**User model**
- `name`: required, trimmed, at most 50 characters
- `email`: required, unique, trimmed, lowercase, must match a basic email pattern
- `password`: at least 8 characters, `select: false`, hashed with bcrypt (12 rounds) in a `pre("save")` hook
- `role`: an enum, default `user`
- `tokenVersion`: a number, default 0, `select: false`
- timestamps on
- the JSON output removes `_id`, `password` and `tokenVersion`, and adds `id` and `permissions`

**Tokens**
- **Access token:**
  - a JWT `{ sub }`, signed with `ACCESS_TOKEN_SECRET`, valid for 15 minutes
  - sent as `Authorization: Bearer ...`
  - kept in memory by React, **never in localStorage**
- **Refresh token:**
  - a JWT `{ sub, version }`, signed with `REFRESH_TOKEN_SECRET`, valid for 7 days
  - stored in the cookie `refreshToken`: `httpOnly`, `sameSite: "strict"`, `path: "/api/auth"`, and `secure` in production
- **Logout** increments `tokenVersion`, so every refresh token for that user stops working on all devices.

**Rules and messages**
- Register with an email that's already used: 409 "An account with this email already exists."
- Login with a wrong email or password: 401 "Invalid email or password.". Never say which one was wrong.
- Refresh with a bad or outdated token: 401 "Session expired. Please sign in again."
- Two middlewares guard the routes:
  - `authenticate` (401): who are you?
  - `authorize(permission)` (403): are you allowed?
- An admin can't change their own role or delete themselves (403).
- Never trust a role sent by the client. Never return the password hash.
- Rate limit `/auth/register` and `/auth/login`: 20 requests per 15 minutes per IP, then 429 "Too many attempts. Please try again in 15 minutes."
- `npm run seed:admin` creates the first admin from `ADMIN_NAME`, `ADMIN_EMAIL` and `ADMIN_PASSWORD`.

**Frontend**
- **Routes:** `/login` and `/register` are for signed-out users only (GuestRoute). `/dashboard`, `/unauthorized` and `/users` need sign-in (ProtectedRoute + AppLayout); `/users` also needs `users:read` (RequirePermission). Any other URL redirects to `/dashboard`.
- **Silent refresh:** `apiClient` sends `credentials: "include"`. On a 401 it refreshes **once** and retries, and parallel refreshes share one request.
- **Session restore:** `AuthProvider` restores the session on page load through `/auth/refresh`, showing a LoadingScreen meanwhile.
- **Pages:**
  - Dashboard shows the user, a role badge and their permissions.
  - Users shows a table. Admins get a role select and a Delete button; managers can only read.

## 4. Structure

```
auth-rbac-app/
├── backend/
│   ├── .env, .gitignore, package.json      # scripts: dev, start, seed:admin
│   └── src/
│       ├── config/   env.js (required secrets, fail fast), db.js, roles.js (ROLES, PERMISSIONS, can())
│       ├── models/user.model.js
│       ├── utils/    HttpError.js, tokens.js (sign/verify, cookie options)
│       ├── services/ auth.service.js (register, login, refresh, logout), user.service.js
│       ├── middlewares/ authenticate.js, authorize.js, validate.js, rateLimiter.js, errorHandler.js
│       ├── controllers/ auth.controller.js (sets/clears the cookie), user.controller.js
│       ├── routes/   auth.routes.js, user.routes.js (each route names its permission)
│       ├── app.js    # cors({ origin, credentials: true }), json, cookieParser, routes, errors
│       ├── server.js
│       └── scripts/seedAdmin.js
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
- `PORT=8000`
- `NODE_ENV=development`
- `MONGODB_URI`
- `CORS_ORIGIN=http://localhost:5173`
- `ACCESS_TOKEN_SECRET`
- `REFRESH_TOKEN_SECRET`
- `ACCESS_TOKEN_TTL=15m`
- `REFRESH_TOKEN_DAYS=7`
- `ADMIN_NAME`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`

The `.gitignore` must contain `node_modules` and `.env`.

## 5. Build steps

1. Check `node -v` (22 or newer).
2. Create `backend/`:
   - run `npm init -y` and install the seven packages
   - set `"type": "module"` and the scripts `node --watch --env-file=.env src/server.js`, `node --env-file=.env src/server.js` and `node --env-file=.env src/scripts/seedAdmin.js`
   - write `.env`, with the generated secrets, and `.gitignore`
3. Write the backend in this order: config → model → utils → services → middlewares → controllers → routes → app → server → seed.
4. With a real URI, run `npm run seed:admin`, then `npm run dev`, then test (step 6). With the placeholder, skip running and tell the user.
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
| Log in with a wrong password | 401 "Invalid email or password." |
| As a user, open `/users` | redirected to `/unauthorized`; the API answers 403 |
| As the admin, open `/users`, change a role, delete a user | works; your own row can't be changed |
| As a manager, open `/users` | sees the list, without role or delete controls |
| Refresh the page while signed in | still signed in (silent refresh) |
| Log out, then call `/auth/refresh` with the old cookie | 401 |
| 21 login attempts in 15 minutes | 429 |

With curl, use `-c cookies.txt -b cookies.txt` to keep the cookie. On Windows PowerShell, use `curl.exe`.

## 7. Teaching mode

1. Build the backend first and test each step with curl.
2. Explain each idea as it first appears:
   - hashing vs encryption
   - what's inside a JWT
   - why there are two tokens
   - httpOnly cookies
   - 401 vs 403
   - RBAC policy as data
3. Then build the frontend: the auth context, then the route guards, then the pages.

The lesson at `/learn/nodejs/auth-rbac` is the reference design.
