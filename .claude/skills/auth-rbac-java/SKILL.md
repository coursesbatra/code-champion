---
name: auth-rbac-java
description: Sets up and builds a full-stack authentication + RBAC app with a Java Spring Boot 4 (Java 21) + Spring Security + Spring Data JPA + PostgreSQL API (BCrypt password hashing, JWT access token + httpOnly refresh cookie, refresh/logout, rate limiting, role → permission checks with hasAuthority) and a React + TypeScript + Vite + React Router frontend (auth context, route guards, silent token refresh), following the design of the website lesson /learn/java/auth-rbac. Asks for the user's PostgreSQL connection details instead of installing a database. Use when the user wants to create, scaffold or rebuild the React + Spring Boot authentication / RBAC project.
---

# Authentication & RBAC: React + Java (Spring Boot) + PostgreSQL

Build two apps in one folder:
- `backend/`: a Spring Boot + Spring Security REST API
- `frontend/`: a React app with Login, Register, a Dashboard, and a Users page that only some roles can open

The frontend is the same app as the Node.js and FastAPI versions of this lesson: the API keeps the same contract,
so not one frontend line depends on the backend language.

## 1. Ask first

Ask these questions together, in one message, before creating anything. Use the default for any question the user skips.

| Question | Default |
|----------|---------|
| Project folder name? | `auth-rbac-app` |
| PostgreSQL host, port, database, user and password (or a URL)? | none yet: use the placeholders below |
| First admin: name, email and password? | `Admin`, `admin@example.com`, and a generated strong password that you show to the user once |
| Build it all now, or teach step by step? | build |

### Database: ask, never install

This skill does **not** install, start or configure a database. Don't run Docker or installers, and
don't create users or databases.
- If the user gives details, write them to `backend/.env`:
  - `DATABASE_URL` as a JDBC URL: `jdbc:postgresql://HOST:PORT/DATABASE`. Rewrite `postgres://user:pass@host/db` URLs: move the user and password into the two keys below.
  - `DATABASE_USERNAME` and `DATABASE_PASSWORD`.
- If not, write these placeholders, finish the build, and tell the user:
  "Put your PostgreSQL details in `backend/.env`, then run the seed and start commands from step 5."
  ```
  DATABASE_URL=jdbc:postgresql://HOST:5432/auth_db
  DATABASE_USERNAME=USER
  DATABASE_PASSWORD=PASSWORD
  ```
- Only if the user **asks** how to get PostgreSQL, list options and help with the one they pick:
  - a local install
  - a hosted database (Neon, Supabase, ...)
  - Docker, if they already use it

### Secrets

Generate both token secrets yourself (64 random bytes as hex) and write them to `.env`. Never use example values.

## 2. Stack

- **Backend:**
  - Java 21, Spring Boot 4, Maven wrapper, created with Spring Initializr (`web,data-jpa,validation,security,postgresql`)
  - add `org.springframework.security:spring-security-oauth2-jose` for JWTs (Nimbus); no other libraries
  - `.env` loaded with `spring.config.import=optional:file:.env[.properties]`; no dotenv library
  - records for DTOs, one `@RestControllerAdvice`
- **Frontend:**
  - the Vite `react-ts` template
  - only `react-router-dom` on top of it
  - CSS Modules

## 3. Specification

**Roles → permissions.** This is the whole RBAC policy, kept in one file on each side
(`config/Permissions.java` and `frontend/src/config/roles.ts`).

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
| PATCH | `/users/{id}/role` | `users:update-role` | 200 | 400, 401, 403, 404 |
| DELETE | `/users/{id}` | `users:delete` | 204 | 400, 401, 403, 404 |
| GET | `/health` | public | 200 | |

**User JSON:** `{ id (UUID string), name, email, role: "user"|"manager"|"admin", permissions[], createdAt, updatedAt }`.
Never include the password hash or `tokenVersion`.

**User entity**
- `id`: UUID; `name`: required, trimmed, at most 50 characters
- `email`: required, unique, trimmed, lowercase, basic email pattern (`@Pattern`)
- `passwordHash`: `BCryptPasswordEncoder(12)`; the password must be at least 8 characters
- `role`: enum stored as a string, default `USER`; `tokenVersion`: int, default 0
- `createdAt` / `updatedAt` set with `@PrePersist` / `@PreUpdate`

**Tokens**
- **Access token:** a JWT `{ sub }` signed with HS256 and `ACCESS_TOKEN_SECRET`, valid for `ACCESS_TOKEN_TTL` (15m),
  sent as `Authorization: Bearer ...`, kept in memory by React, **never in localStorage**.
- **Refresh token:** a JWT `{ sub, version }` signed with `REFRESH_TOKEN_SECRET`, valid for `REFRESH_TOKEN_DAYS` (7),
  in the cookie `refreshToken`: `HttpOnly`, `SameSite=Strict`, `Path=/api/auth`, `Secure` when `COOKIE_SECURE=true`.
- **Logout** increments `tokenVersion`, so every refresh token for that user stops working on all devices.

**Security chain**
- Stateless sessions, CSRF off (no session cookie is used for auth), CORS with `allowCredentials(true)` for `CORS_ORIGIN`.
- `AuthenticationFilter` (`OncePerRequestFilter`): a valid Bearer token → load the user from the database and set
  an authentication whose authorities are the role's permissions. It **never blocks**; on a bad token it stores the
  reason in a request attribute, so `/auth/refresh` still works with an expired access token.
- `SecurityConfig` lists every rule: `/api/auth/me` authenticated; `GET /api/users` `hasAuthority("users:read")`;
  `PATCH /api/users/*/role` `users:update-role`; `DELETE /api/users/*` `users:delete`; everything else under `/api/auth` and `/api/health` public.
  Use permissions in the rules, never `hasRole`.
- The authentication entry point answers 401 (`Not signed in.` or the stored reason); the access-denied handler answers 403.
  Both write `{ message }` JSON.
- `RateLimitFilter`: 20 requests per 15 minutes per IP on register and login, then 429.

**Rules and messages**
- Register with a used email: 409 "An account with this email already exists."
- Wrong email or password: 401 "Invalid email or password.". Never say which one was wrong.
- Missing token: 401 "Not signed in."; bad or expired token: 401 "Access token is invalid or expired.";
  deleted user: 401 "This account no longer exists."
- Bad or outdated refresh token: 401 "Session expired. Please sign in again."
- Missing permission: 403 "You don't have permission to do this."
- Own role change: 403 "You cannot change your own role."; deleting yourself: 403 "You cannot delete your own account here."
- Unknown user: 404 "User not found."; bad role: 400 "Role must be user, manager or admin."
- Rate limit: 429 "Too many attempts. Please try again in 15 minutes."
- Never trust a role sent by the client. Registration always creates `user`.
- `AdminSeeder` (`@Profile("seed")`, `CommandLineRunner`) creates the first admin from `ADMIN_NAME`, `ADMIN_EMAIL` and `ADMIN_PASSWORD`.

**Frontend**
- **Routes:** `/login` and `/register` are for signed-out users only (GuestRoute). `/dashboard`, `/unauthorized` and `/users` need sign-in (ProtectedRoute + AppLayout); `/users` also needs `users:read` (RequirePermission). Any other URL redirects to `/dashboard`.
- **Silent refresh:** `apiClient` sends `credentials: "include"`. On a 401 it refreshes **once** and retries, and parallel refreshes share one request.
- **Session restore:** `AuthProvider` restores the session on page load through `/auth/refresh`, showing a LoadingScreen meanwhile.
- **Pages:** Dashboard shows the user, a role badge and their permissions. Users shows a table; admins get a role select and a Delete button, managers can only read.

## 4. Structure

```
auth-rbac-app/
├── backend/
│   ├── pom.xml, mvnw, .env, .gitignore
│   └── src/main/
│       ├── resources/application.properties   # port 8000, .env import, datasource, ddl-auto=update, app.* settings
│       └── java/com/example/auth/
│           ├── AuthApplication.java
│           ├── config/        Permissions.java, AdminSeeder.java
│           ├── model/         Role.java, User.java
│           ├── repository/    UserRepository.java
│           ├── dto/           RegisterRequest, LoginRequest, RoleRequest, UserResponse, AuthResponse
│           ├── exception/     HttpError, JsonError, GlobalExceptionHandler
│           ├── security/      TokenService, AuthenticationFilter, RateLimitFilter, SecurityConfig
│           ├── service/       AuthService, UserService
│           └── controller/    AuthController, UserController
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
- `DATABASE_URL`, `DATABASE_USERNAME`, `DATABASE_PASSWORD`
- `CORS_ORIGIN=http://localhost:5173`
- `ACCESS_TOKEN_SECRET`, `REFRESH_TOKEN_SECRET`
- `ACCESS_TOKEN_TTL=15m`, `REFRESH_TOKEN_DAYS=7`
- `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`

`backend/.gitignore` must contain `target/` and `.env`.

## 5. Build steps

1. Check `java -version` (21 or newer) and `node -v` (22 or newer).
2. Create `backend/` with Spring Initializr (`curl https://start.spring.io/starter.zip ... -d baseDir=backend`, then unzip),
   add `spring-security-oauth2-jose` to `pom.xml`, write `.env` (with the generated secrets), `.gitignore` and `application.properties`.
3. Write the backend in this order: Role/Permissions → User → repository → DTOs → exceptions → TokenService → filters →
   SecurityConfig → services → controllers → AdminSeeder.
4. With real database details, run `./mvnw spring-boot:run -Dspring-boot.run.profiles=seed` once (creates the admin),
   then `./mvnw spring-boot:run`, then test (step 6). With placeholders, skip running and tell the user.
   On Windows use `.\mvnw.cmd` and quote the `-D` option.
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
| Call `/api/auth/me` without a token | 401 "Not signed in." |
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
   - hashing vs encryption, and why BCrypt is slow on purpose
   - what's inside a JWT, and why there are two tokens
   - httpOnly cookies
   - the Spring Security filter chain: filters run before controllers
   - 401 (entry point) vs 403 (access denied)
   - RBAC policy as data: permissions as authorities, `hasAuthority` in one SecurityConfig
3. Then build the frontend: the auth context, then the route guards, then the pages.

The lesson at `/learn/java/auth-rbac` is the reference design.
