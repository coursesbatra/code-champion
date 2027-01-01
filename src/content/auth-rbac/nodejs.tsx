import type { Lesson } from "../../types/lesson";

// The whole project on one page (drawn by scripts/overview-diagrams/draw.py).
import overviewDiagram from "../../assets/diagrams/auth-rbac/nodejs.svg";

import { AUTH_FRONTEND_TREE, authCurlTests, authFrontendClasses, authFrontendSteps, authScenarios } from "./shared";

// The one skill file that builds this project (read from .claude/skills/).
import skillSrc from "../../../.claude/skills/auth-rbac-nodejs/SKILL.md?raw";

// Backend code: demos/auth-rbac/nodejs/backend
import packageJsonSrc from "../../demos/auth-rbac/nodejs/backend/package.json?raw";
import envSrc from "../../demos/auth-rbac/nodejs/backend/src/config/env.js?raw";
import dbSrc from "../../demos/auth-rbac/nodejs/backend/src/config/db.js?raw";
import rolesSrc from "../../demos/auth-rbac/nodejs/backend/src/config/roles.js?raw";
import userModelSrc from "../../demos/auth-rbac/nodejs/backend/src/models/user.model.js?raw";
import httpErrorSrc from "../../demos/auth-rbac/nodejs/backend/src/utils/HttpError.js?raw";
import tokensSrc from "../../demos/auth-rbac/nodejs/backend/src/utils/tokens.js?raw";
import authServiceSrc from "../../demos/auth-rbac/nodejs/backend/src/services/auth.service.js?raw";
import userServiceSrc from "../../demos/auth-rbac/nodejs/backend/src/services/user.service.js?raw";
import authenticateSrc from "../../demos/auth-rbac/nodejs/backend/src/middlewares/authenticate.js?raw";
import authorizeSrc from "../../demos/auth-rbac/nodejs/backend/src/middlewares/authorize.js?raw";
import validateSrc from "../../demos/auth-rbac/nodejs/backend/src/middlewares/validate.js?raw";
import rateLimiterSrc from "../../demos/auth-rbac/nodejs/backend/src/middlewares/rateLimiter.js?raw";
import errorHandlerSrc from "../../demos/auth-rbac/nodejs/backend/src/middlewares/errorHandler.js?raw";
import authControllerSrc from "../../demos/auth-rbac/nodejs/backend/src/controllers/auth.controller.js?raw";
import userControllerSrc from "../../demos/auth-rbac/nodejs/backend/src/controllers/user.controller.js?raw";
import authRoutesSrc from "../../demos/auth-rbac/nodejs/backend/src/routes/auth.routes.js?raw";
import userRoutesSrc from "../../demos/auth-rbac/nodejs/backend/src/routes/user.routes.js?raw";
import appSrc from "../../demos/auth-rbac/nodejs/backend/src/app.js?raw";
import serverSrc from "../../demos/auth-rbac/nodejs/backend/src/server.js?raw";
import seedAdminSrc from "../../demos/auth-rbac/nodejs/backend/src/scripts/seedAdmin.js?raw";

// Frontend: the shared React app (demos/auth-rbac/frontend), see ./shared.ts

const BACKEND_ENV = `PORT=8000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/auth_db
CORS_ORIGIN=http://localhost:5173

# Two long random strings (see the command in Set-up). Never commit real secrets.
ACCESS_TOKEN_SECRET=paste-a-long-random-string-here
REFRESH_TOKEN_SECRET=paste-another-long-random-string-here
ACCESS_TOKEN_TTL=15m
REFRESH_TOKEN_DAYS=7

# Used once by: npm run seed:admin
ADMIN_NAME=Admin
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=ChangeMe123!`;


const JWT_EXAMPLE = `// An access token is three base64 parts: header.payload.signature
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI2NzUw...In0.Qm9yZ...

// The payload decoded (anyone can read it, nobody can change it without the secret):
{
  "sub": "6750c3e2a1b2c3d4e5f60718",   // the user id
  "iat": 1765445400,                    // issued at
  "exp": 1765446300                     // expires 15 minutes later
}`;

export const nodejsAuthRbacLesson: Lesson = {
  title: "Authentication & RBAC with React + Express + MongoDB",
  subtitle: "Register, log in, stay signed in, log out, and give each role only the access it needs.",

  // 1. What is it?
  whatIs: {
    summary:
      "Almost every real app needs two answers for each request: who are you (authentication) and what are you allowed to do (authorization). " +
      "In this lesson you build both with the stack most Node.js teams use today: Express + MongoDB on the server and React on the client. " +
      "Passwords are hashed with bcrypt, users get a short-lived JWT access token plus a refresh token in an httpOnly cookie, " +
      "and RBAC (role-based access control) decides what a user, a manager and an admin can do.",
    overview: {
      src: overviewDiagram,
      alt: "Authentication & RBAC: Express: User, then React, then Express API, then MongoDB. Below: the steps for login, protected call, silent refresh, logout.",
    },
    terms: [
      { term: "Authentication", meaning: "Proving who you are, e.g. with email + password. Fails with 401 Unauthorized." },
      { term: "Authorization", meaning: "Deciding what you may do once we know who you are. Fails with 403 Forbidden." },
      { term: "RBAC", meaning: "Role-Based Access Control: users get a role, roles get permissions, code checks permissions." },
      { term: "Role", meaning: "A job title in the app: user, manager or admin. Each user has exactly one." },
      { term: "Permission", meaning: "One allowed action, like \"users:read\" or \"users:delete\"." },
      { term: "Hashing (bcrypt)", meaning: "Turns a password into a one-way scrambled string. We store the hash, never the password." },
      { term: "JWT", meaning: "JSON Web Token: a signed string holding the user id. The server can verify it without a database lookup." },
      { term: "Access token", meaning: "A JWT that lives 15 minutes, sent as \"Authorization: Bearer …\" on every API call." },
      { term: "Refresh token", meaning: "A JWT that lives 7 days, only used to get a new access token." },
      { term: "httpOnly cookie", meaning: "A cookie JavaScript can't read, so a malicious script can't steal the refresh token." },
    ],
    problemStatement:
      "Build an app where anyone can register and log in, the session survives a page reload, and logout really ends it. " +
      "New accounts are plain users. Managers can see the list of users. Admins can also change roles and delete users. " +
      "Every rule must be enforced by the API: hiding a button in React is not security.",
    goals: [
      "Hash and check passwords safely with bcrypt",
      "Issue and verify JWT access and refresh tokens, and keep users signed in with silent refresh",
      "Protect Express routes with authenticate (401) and authorize (403) middleware",
      "Design RBAC as a role → permissions map, so rules live in one place",
      "Guard React routes and hide UI by permission with React Router and a context",
      "Defend the basics: generic login errors, rate limiting, httpOnly cookies, separate secrets",
    ],
    statusCodes: [200, 201, 204, 400, 401, 403, 404, 409, 429, 500],
  },

  // 2. Prerequisites
  prerequisites: [
    {
      name: "The MongoDB CRUD lesson",
      why: "We reuse its Express + Mongoose structure (routes → controllers → services → model).",
    },
    {
      name: "Node.js 22 or newer",
      why: "Runs the API with the built-in --watch and --env-file. Mongoose 9 needs Node 20.19+.",
      check: "node -v",
      link: "https://nodejs.org",
    },
    {
      name: "MongoDB 7+ (Docker, Windows install or Atlas)",
      why: "Stores the users.",
      check: "docker -v",
      link: "https://www.mongodb.com/try/download/community",
    },
    {
      name: "React Router basics",
      why: "Routes, layouts with <Outlet />, <Navigate /> and useNavigate. The guards are built from these.",
      link: "https://reactrouter.com",
    },
    {
      name: "Browser DevTools",
      why: "Application → Cookies shows the refresh cookie; Network shows the Authorization header and status codes.",
    },
  ],

  // 3. How it flows
  flow: {
    intro:
      "Every protected request goes through two gates: authenticate (who are you?) and authorize (are you allowed?). " +
      "Pick a flow to see each step.",
    nodes: [
      { id: "user", label: "User", icon: "👤" },
      { id: "ui", label: "React + guards", icon: "⚛️" },
      { id: "client", label: "apiClient", icon: "📡" },
      { id: "gate", label: "authenticate / authorize", icon: "🛡️" },
      { id: "service", label: "auth / user service", icon: "⚙️" },
      { id: "db", label: "MongoDB", icon: "🍃" },
    ],
    flows: [
      {
        name: "Register",
        steps: [
          { from: "user", to: "ui", label: "User fills in name, email and password." },
          { from: "client", to: "service", label: "POST /api/auth/register (rate limited)." },
          { from: "service", to: "db", label: "Email free? The schema validates, bcrypt hashes the password, the user is saved with role \"user\"." },
          { from: "service", to: "client", label: "201: { user, accessToken } and a refreshToken httpOnly cookie." },
          { from: "ui", to: "user", label: "Signed in: GuestRoute redirects to the dashboard." },
        ],
      },
      {
        name: "Login",
        steps: [
          { from: "user", to: "ui", label: "User types email and password." },
          { from: "client", to: "service", label: "POST /api/auth/login." },
          { from: "service", to: "db", label: "Find the user (with its password hash), then bcrypt.compare." },
          { from: "service", to: "client", label: "Match: 200 + tokens. No match: 401 \"Invalid email or password.\"" },
          { from: "client", to: "ui", label: "The access token is kept in memory; the cookie is stored by the browser." },
          { from: "ui", to: "user", label: "Dashboard shows the role and its permissions." },
        ],
      },
      {
        name: "Protected call",
        steps: [
          { from: "user", to: "ui", label: "A manager opens the Users page." },
          { from: "client", to: "gate", label: "GET /api/users with Authorization: Bearer <accessToken>." },
          { from: "gate", to: "db", label: "authenticate: verify the JWT, load the user (fresh role from the database)." },
          { from: "gate", to: "service", label: "authorize(\"users:read\"): manager has it → userService.listUsers()." },
          { from: "service", to: "client", label: "200 with the list of users." },
          { from: "ui", to: "user", label: "The table appears (read-only for a manager)." },
        ],
      },
      {
        name: "Silent refresh",
        steps: [
          { from: "client", to: "gate", label: "15 minutes later: the access token has expired → 401." },
          { from: "client", to: "service", label: "apiClient calls POST /api/auth/refresh; the browser sends the cookie." },
          { from: "service", to: "db", label: "Verify the refresh token and check tokenVersion still matches." },
          { from: "service", to: "client", label: "200: new access token + new refresh cookie." },
          { from: "client", to: "gate", label: "The original request is retried and succeeds. The user noticed nothing." },
        ],
      },
      {
        name: "Forbidden (403)",
        steps: [
          { from: "user", to: "ui", label: "A manager tries DELETE /api/users/:id (e.g. with curl)." },
          { from: "client", to: "gate", label: "authenticate passes: we know who it is." },
          { from: "gate", to: "client", label: "authorize(\"users:delete\"): manager doesn't have it → 403." },
          { from: "ui", to: "user", label: "In React the Delete button was never shown, and /users/… pages redirect to /unauthorized." },
        ],
      },
      {
        name: "Logout",
        steps: [
          { from: "user", to: "ui", label: "User clicks Log out." },
          { from: "client", to: "service", label: "POST /api/auth/logout with the cookie." },
          { from: "service", to: "db", label: "tokenVersion + 1: every refresh token of this user stops working." },
          { from: "service", to: "client", label: "204 and the cookie is cleared." },
          { from: "ui", to: "user", label: "Access token dropped from memory → back to /login." },
        ],
      },
    ],
  },

  // 4. HLD & scenarios
  hld: {
    intro:
      "The same layers as the CRUD lessons, plus two security layers: authenticate and authorize middleware on the server, " +
      "and route guards on the client. The RBAC rules live in one file: config/roles.js.",
    layers: [
      {
        name: "Frontend: React + React Router (port 5173)",
        description: "Pages, route guards and an auth context. Hides what the role can't use.",
        items: ["AuthProvider", "ProtectedRoute", "RequirePermission", "GuestRoute", "apiClient (silent refresh)"],
      },
      {
        name: "Express: routes + security middleware",
        description: "CORS with credentials, cookie parsing, rate limiting, and the two gates.",
        items: ["auth.routes", "user.routes", "authLimiter", "authenticate", "authorize(permission)"],
      },
      {
        name: "Controllers",
        description: "Speak HTTP: set or clear the refresh cookie, send status codes.",
        items: ["auth.controller", "user.controller"],
      },
      {
        name: "Services + RBAC",
        description: "Register, login, refresh, logout, role changes. roles.js maps roles to permissions.",
        items: ["auth.service", "user.service", "config/roles.js", "utils/tokens.js"],
      },
      {
        name: "Model: Mongoose",
        description: "User schema: unique email, hashed password (never returned), role, tokenVersion.",
        items: ["user.model.js"],
      },
      {
        name: "Database: MongoDB",
        description: "The users collection.",
        items: ["auth_db → users"],
      },
    ],
    scenarios: authScenarios(),
  },

  // 4b. LLD: UML class diagram + sequence diagrams
  lld: {
    intro:
      "The class diagram shows every important module and who depends on whom: the React side on the left, then routes, " +
      "middleware and controllers, services and RBAC, and the User model. The sequence diagrams trace the four flows that " +
      "matter most in auth, function by function.",
    classDiagram: {
      classes: [
        ...authFrontendClasses,
        {
          id: "authRoutes",
          name: "authRoutes",
          stereotype: "Router /api/auth",
          attributes: [],
          methods: [
            "POST /register → authLimiter, register",
            "POST /login    → authLimiter, validateLogin, login",
            "POST /refresh  → refresh",
            "POST /logout   → logout",
            "GET  /me       → authenticate, me",
          ],
          col: 1,
          row: 0,
        },
        {
          id: "app",
          name: "app",
          stereotype: "Express app",
          attributes: [],
          methods: ["+ use(cors({ credentials: true }))", "+ use(express.json()), use(cookieParser())", "+ use(notFound), use(errorHandler)"],
          col: 1,
          row: 1,
        },
        {
          id: "userRoutes",
          name: "userRoutes",
          stereotype: "Router /api/users",
          attributes: [],
          methods: [
            "use(authenticate)",
            "GET    /          → authorize(users:read)",
            "PATCH  /:id/role  → authorize(users:update-role)",
            "DELETE /:id       → authorize(users:delete)",
          ],
          col: 1,
          row: 2,
        },
        {
          id: "authController",
          name: "authController",
          stereotype: "controller",
          attributes: [],
          methods: [
            "- sendSession(res, status, session)",
            "+ register(req, res)",
            "+ login(req, res)",
            "+ refresh(req, res)",
            "+ logout(req, res)",
            "+ me(req, res)",
          ],
          col: 2,
          row: 0,
        },
        {
          id: "errors",
          name: "errorHandler",
          stereotype: "middleware",
          attributes: [],
          methods: ["+ notFound(req, res)", "+ errorHandler(err, req, res, next)", "  HttpError, ValidationError, 11000 → JSON"],
          col: 2,
          row: 1,
        },
        {
          id: "gates",
          name: "authenticate + authorize",
          stereotype: "middleware",
          attributes: [],
          methods: [
            "+ authenticate(req, res, next)",
            "  Bearer → verify JWT → req.user",
            "+ authorize(...permissions)",
            "  → 403 unless can(role, permission)",
          ],
          col: 2,
          row: 2,
        },
        {
          id: "authService",
          name: "authService",
          stereotype: "service",
          attributes: [],
          methods: [
            "- issueTokens(user): Session",
            "+ register({ name, email, password })",
            "+ login({ email, password })",
            "+ refresh(refreshToken)",
            "+ logout(refreshToken)",
          ],
          col: 3,
          row: 0,
        },
        {
          id: "roles",
          name: "roles",
          stereotype: "RBAC config",
          attributes: ["+ ROLES: user | manager | admin", "+ PERMISSIONS: 4 permissions", "- ROLE_PERMISSIONS: role → permission[]"],
          methods: ["+ can(role, permission): boolean", "+ permissionsOf(role): permission[]"],
          col: 3,
          row: 1,
        },
        {
          id: "userController",
          name: "userController",
          stereotype: "controller",
          attributes: [],
          methods: ["+ list(req, res)", "+ updateRole(req, res)", "+ remove(req, res)"],
          col: 3,
          row: 2,
        },
        {
          id: "tokens",
          name: "tokens",
          stereotype: "utils (jsonwebtoken)",
          attributes: ["+ REFRESH_COOKIE = \"refreshToken\"", "+ refreshCookieOptions: httpOnly, strict"],
          methods: [
            "+ signAccessToken(user): string",
            "+ signRefreshToken(user): string",
            "+ verifyAccessToken(token): payload",
            "+ verifyRefreshToken(token): payload",
          ],
          col: 4,
          row: 0,
        },
        {
          id: "user",
          name: "User",
          stereotype: "Mongoose model",
          attributes: [
            "+ name: String  required, max 50",
            "+ email: String  unique, lowercase",
            "- password: String  hashed, select: false",
            "+ role: user | manager | admin",
            "- tokenVersion: Number",
          ],
          methods: ["+ comparePassword(candidate): Promise<boolean>", "pre(\"save\"): bcrypt.hash(password, 12)"],
          col: 4,
          row: 1,
        },
        {
          id: "userService",
          name: "userService",
          stereotype: "service",
          attributes: [],
          methods: ["+ listUsers(): Promise<User[]>", "+ changeRole(actorId, userId, role)", "+ deleteUser(actorId, userId)"],
          col: 4,
          row: 2,
        },
      ],
      relations: [
        { from: "guards", to: "provider", kind: "uses", label: "useAuth()" },
        { from: "provider", to: "client", kind: "uses", label: "authApi" },
        { from: "client", to: "authRoutes", kind: "uses", label: "cookie" },
        { from: "client", to: "userRoutes", kind: "uses", label: "Bearer token" },
        { from: "app", to: "authRoutes", kind: "has", label: "mounts" },
        { from: "app", to: "userRoutes", kind: "has", label: "mounts" },
        { from: "app", to: "errors", kind: "has", label: "last" },
        { from: "authRoutes", to: "authController", kind: "uses", label: "calls" },
        { from: "userRoutes", to: "gates", kind: "uses", label: "runs first" },
        { from: "gates", to: "userController", kind: "uses", label: "next()" },
        { from: "gates", to: "roles", kind: "uses", label: "can()" },
        { from: "authController", to: "authService", kind: "uses", label: "calls" },
        { from: "authService", to: "tokens", kind: "uses", label: "sign / verify" },
        { from: "authService", to: "user", kind: "uses", label: "find / create" },
        { from: "user", to: "roles", kind: "uses", label: "permissionsOf" },
        { from: "userController", to: "userService", kind: "uses", label: "calls" },
        { from: "userService", to: "user", kind: "uses", label: "find / update" },
      ],
    },
    sequences: [
      {
        name: "Login",
        participants: [
          { id: "page", label: "LoginPage" },
          { id: "provider", label: "AuthProvider" },
          { id: "client", label: "apiClient" },
          { id: "ctrl", label: "authController" },
          { id: "svc", label: "authService" },
          { id: "db", label: "User / MongoDB" },
        ],
        messages: [
          { from: "page", to: "provider", label: "login({ email, password })" },
          { from: "provider", to: "client", label: "authApi.login(input)" },
          { from: "client", to: "ctrl", label: "POST /api/auth/login (limiter, validateLogin ✓)" },
          { from: "ctrl", to: "svc", label: "login(req.body)" },
          { from: "svc", to: "db", label: "findOne({ email }).select(\"+password\")" },
          { from: "db", to: "svc", label: "user with password hash", reply: true },
          { from: "svc", to: "svc", label: "comparePassword() → bcrypt.compare ✓" },
          { from: "svc", to: "svc", label: "issueTokens(user)" },
          { from: "svc", to: "ctrl", label: "{ user, accessToken, refreshToken }", reply: true },
          { from: "ctrl", to: "client", label: "200 { user, accessToken } + Set-Cookie (httpOnly)", reply: true },
          { from: "client", to: "client", label: "setAccessToken(token) in memory" },
          { from: "client", to: "provider", label: "user", reply: true },
          { from: "provider", to: "page", label: "status = authenticated → GuestRoute redirects", reply: true },
        ],
      },
      {
        name: "Silent refresh",
        participants: [
          { id: "page", label: "UsersPage" },
          { id: "client", label: "apiClient" },
          { id: "gate", label: "authenticate" },
          { id: "refresh", label: "authService.refresh" },
          { id: "ctrl", label: "userController" },
        ],
        messages: [
          { from: "page", to: "client", label: "userApi.list()" },
          { from: "client", to: "gate", label: "GET /api/users  Bearer <expired>" },
          { from: "gate", to: "gate", label: "verifyAccessToken ✗ expired" },
          { from: "gate", to: "client", label: "401 Access token is invalid or expired.", reply: true },
          { from: "client", to: "refresh", label: "refreshSession(): POST /api/auth/refresh + cookie" },
          { from: "refresh", to: "refresh", label: "verify refresh JWT, tokenVersion matches ✓" },
          { from: "refresh", to: "client", label: "200 { user, accessToken } + new cookie", reply: true },
          { from: "client", to: "gate", label: "retry GET /api/users  Bearer <new>" },
          { from: "gate", to: "ctrl", label: "req.user ✓ → authorize(users:read) ✓ → list()" },
          { from: "ctrl", to: "client", label: "200 [users]", reply: true },
          { from: "client", to: "page", label: "users", reply: true },
        ],
      },
      {
        name: "RBAC: forbidden (403)",
        participants: [
          { id: "client", label: "Manager's client" },
          { id: "gate", label: "authenticate" },
          { id: "authz", label: "authorize" },
          { id: "roles", label: "roles" },
          { id: "errors", label: "errorHandler" },
        ],
        messages: [
          { from: "client", to: "gate", label: "DELETE /api/users/:id  Bearer <token>" },
          { from: "gate", to: "gate", label: "verify JWT, findById → req.user (manager)" },
          { from: "gate", to: "authz", label: "next()" },
          { from: "authz", to: "roles", label: "can(\"manager\", \"users:delete\")" },
          { from: "roles", to: "authz", label: "false", reply: true },
          { from: "authz", to: "errors", label: "throw HttpError(403)" },
          { from: "errors", to: "client", label: "403 You don't have permission to do this.", reply: true },
        ],
      },
      {
        name: "Logout",
        participants: [
          { id: "layout", label: "AppLayout" },
          { id: "provider", label: "AuthProvider" },
          { id: "client", label: "apiClient" },
          { id: "ctrl", label: "authController" },
          { id: "svc", label: "authService" },
          { id: "db", label: "User / MongoDB" },
        ],
        messages: [
          { from: "layout", to: "provider", label: "logout()" },
          { from: "provider", to: "client", label: "authApi.logout()" },
          { from: "client", to: "ctrl", label: "POST /api/auth/logout + cookie" },
          { from: "ctrl", to: "svc", label: "logout(refreshToken)" },
          { from: "svc", to: "db", label: "updateOne({ _id }, { $inc: { tokenVersion: 1 } })" },
          { from: "ctrl", to: "client", label: "204 + clearCookie", reply: true },
          { from: "client", to: "client", label: "setAccessToken(null)" },
          { from: "provider", to: "layout", label: "user = null → navigate(\"/login\")", reply: true },
        ],
      },
    ],
    decisions: [
      { principle: "Never store passwords", how: "bcrypt hashes them with 12 salt rounds in a pre-save hook. The hash has select: false and toJSON removes it." },
      { principle: "Short access, long refresh", how: "A stolen access token works for 15 minutes at most. The refresh token sits in an httpOnly, SameSite=strict cookie scoped to /api/auth." },
      { principle: "Check permissions, not roles", how: "Code asks can(role, \"users:delete\"), never role === \"admin\". Adding a role or moving a right means editing roles.js only." },
      { principle: "401 vs 403", how: "authenticate answers 401 (who are you?), authorize answers 403 (you can't do this). The frontend reacts differently to each." },
      { principle: "Server is the source of truth", how: "React hides buttons and guards routes for a good experience, but every rule is checked again by the API. Register ignores any role sent by the client." },
      { principle: "Fresh role on every request", how: "authenticate loads the user from MongoDB, so a role change or deleted account takes effect immediately, not when the token expires." },
      { principle: "Real logout", how: "tokenVersion + 1 invalidates every refresh token of the user, on every device." },
      { principle: "Don't help attackers", how: "Same message for unknown email and wrong password; rate limiting on register and login; separate secrets for the two token types." },
    ],
  },

  // 5. Set-up
  setup: {
    tools: [
      { name: "Node.js", version: "22+ (LTS)", why: "Runs the API and the React dev server", link: "https://nodejs.org" },
      { name: "MongoDB", version: "7+", why: "Stores the users", link: "https://www.mongodb.com/try/download/community" },
      { name: "Docker (optional)", version: "latest", why: "Run MongoDB with one command", link: "https://www.docker.com/" },
      { name: "MongoDB Compass (optional)", version: "latest", why: "See the users and their hashed passwords", link: "https://www.mongodb.com/products/tools/compass" },
    ],
    dependencies: [
      { name: "express", kind: "dependency", why: "Backend: routes, middleware and JSON responses" },
      { name: "mongoose", kind: "dependency", why: "Backend: User schema, validation and queries" },
      { name: "bcryptjs", kind: "dependency", why: "Backend: hash and compare passwords (pure JavaScript, no native build on Windows)" },
      { name: "jsonwebtoken", kind: "dependency", why: "Backend: sign and verify access and refresh tokens" },
      { name: "cookie-parser", kind: "dependency", why: "Backend: read the refresh token cookie into req.cookies" },
      { name: "cors", kind: "dependency", why: "Backend: allow the React app, with credentials (cookies)" },
      { name: "express-rate-limit", kind: "dependency", why: "Backend: limit login and register attempts (429)" },
      { name: "react-router-dom", kind: "dependency", why: "Frontend: pages, layouts and the route guards" },
    ],
    databaseNote: (
      <>
        <b>Docker or Windows install: pick one.</b> With Docker, just run command 1. No Docker? Install{" "}
        <a href="https://www.mongodb.com/try/download/community" target="_blank" rel="noreferrer">
          MongoDB Community Server
        </a>{" "}
        on Windows (.msi), tick <i>Install MongoDB as a Service</i> so it runs on port 27017, and skip command 1.
        Can't install anything? Use a free MongoDB Atlas cluster and paste its connection string into{" "}
        <code>MONGODB_URI</code>.
      </>
    ),
    commands: [
      { label: "Start MongoDB with Docker", command: "docker run --name auth-mongo -p 27017:27017 -d mongo:8" },
      { label: "Create the project folder", command: "mkdir auth-rbac-app\ncd auth-rbac-app" },
      {
        label: "Create the backend and install its dependencies",
        command: "mkdir backend\ncd backend\nnpm init -y\nnpm install express mongoose bcryptjs jsonwebtoken cookie-parser cors express-rate-limit",
      },
      {
        label: "Generate two secrets (run twice, paste into .env)",
        command: "node -e \"console.log(require('crypto').randomBytes(64).toString('hex'))\"",
      },
      {
        label: "Create the frontend (from the auth-rbac-app folder)",
        command: "npm create vite@latest frontend -- --template react-ts\ncd frontend\nnpm install\nnpm install react-router-dom",
      },
    ],
    note: "The first admin is created by a script (npm run seed:admin), never through the API: nobody can make themselves admin.",
  },

  // 6. Walkthrough
  walkthrough: [
    {
      title: "Plan the folders",
      description:
        "Same layers as the MongoDB CRUD lesson, plus config/roles.js (RBAC), utils/tokens.js (JWT) and the two security middlewares. " +
        "The frontend adds an auth/ folder (context) and route guard components.",
      files: [
        {
          file: "Folder structure",
          language: "text",
          code: `auth-rbac-app/
├── backend/src/
│   ├── config/        env.js, db.js, roles.js      ← RBAC map
│   ├── models/        user.model.js                ← hashing + comparePassword
│   ├── utils/         HttpError.js, tokens.js      ← JWT helpers + cookie options
│   ├── middlewares/   authenticate.js, authorize.js, validate.js, rateLimiter.js, errorHandler.js
│   ├── services/      auth.service.js, user.service.js
│   ├── controllers/   auth.controller.js, user.controller.js
│   ├── routes/        auth.routes.js, user.routes.js
│   ├── scripts/       seedAdmin.js
│   ├── app.js
│   └── server.js
${AUTH_FRONTEND_TREE}`,
        },
      ],
    },
    {
      title: "Backend: package.json and .env",
      description:
        "Seven dependencies, plus a seed:admin script. The .env holds the two token secrets: generate them with the command from Set-up.",
      files: [
        { file: "backend/package.json", language: "json", code: packageJsonSrc },
        { file: "backend/.env", language: "ini", code: BACKEND_ENV },
        { file: "backend/src/config/env.js", language: "js", code: envSrc },
        { file: "backend/src/config/db.js", language: "js", code: dbSrc },
      ],
      tip: "Add .env to .gitignore. Anyone with ACCESS_TOKEN_SECRET can create a token for any user.",
    },
    {
      title: "RBAC: roles and permissions in one file",
      description:
        "This file is the whole access policy. A role is a list of permissions; can(role, permission) answers every \"may they?\" question. " +
        "Notice that no other file ever mentions \"admin\" in an if.",
      files: [{ file: "backend/src/config/roles.js", language: "js", code: rolesSrc }],
    },
    {
      title: "The User model: hashing built in",
      description:
        "The pre(\"save\") hook hashes the password with bcrypt; comparePassword checks a login. " +
        "select: false keeps the hash out of every query unless asked for, and toJSON removes it and adds the role's permissions.",
      files: [{ file: "backend/src/models/user.model.js", language: "js", code: userModelSrc }],
      tip: "Open Compass after registering: the password field looks like $2b$12$…: that's the bcrypt hash, salt included.",
    },
    {
      title: "Tokens: what a JWT is",
      description:
        "A JWT is readable by anyone but can't be changed without the secret. That's why it only holds the user id, never the password or anything secret.",
      files: [
        { file: "What's inside an access token", language: "js", code: JWT_EXAMPLE },
        { file: "backend/src/utils/HttpError.js", language: "js", code: httpErrorSrc },
        { file: "backend/src/utils/tokens.js", language: "js", code: tokensSrc },
      ],
      tip: "Paste a token into jwt.io to see its payload. Never paste real production tokens into websites.",
    },
    {
      title: "The auth service: register, login, refresh, logout",
      description:
        "All the auth rules in one file: 409 for a used email, one generic 401 for bad credentials, " +
        "tokenVersion checked on refresh and raised on logout.",
      files: [{ file: "backend/src/services/auth.service.js", language: "js", code: authServiceSrc }],
    },
    {
      title: "Gate 1: authenticate (401)",
      description:
        "Reads the Bearer token, verifies it and loads the user into req.user. Anything wrong → 401.",
      files: [{ file: "backend/src/middlewares/authenticate.js", language: "js", code: authenticateSrc }],
    },
    {
      title: "Gate 2: authorize (403)",
      description:
        "A middleware factory: authorize(\"users:delete\") returns a middleware that only lets through roles with that permission.",
      files: [{ file: "backend/src/middlewares/authorize.js", language: "js", code: authorizeSrc }],
    },
    {
      title: "Validation, rate limiting and errors",
      description:
        "validateLogin and validateId stop bad input early, authLimiter answers 429 after 20 tries, " +
        "and errorHandler also maps MongoDB's duplicate-key error (11000) to 409.",
      files: [
        { file: "backend/src/middlewares/validate.js", language: "js", code: validateSrc },
        { file: "backend/src/middlewares/rateLimiter.js", language: "js", code: rateLimiterSrc },
        { file: "backend/src/middlewares/errorHandler.js", language: "js", code: errorHandlerSrc },
      ],
    },
    {
      title: "Controllers: where the cookie is set",
      description:
        "sendSession puts the refresh token in the httpOnly cookie and only { user, accessToken } in the JSON. logout clears the cookie.",
      files: [
        { file: "backend/src/controllers/auth.controller.js", language: "js", code: authControllerSrc },
        { file: "backend/src/services/user.service.js", language: "js", code: userServiceSrc },
        { file: "backend/src/controllers/user.controller.js", language: "js", code: userControllerSrc },
      ],
    },
    {
      title: "Routes: the access rules, readable at a glance",
      description:
        "Read user.routes.js like a policy: everyone must authenticate, then each route names the permission it needs.",
      files: [
        { file: "backend/src/routes/auth.routes.js", language: "js", code: authRoutesSrc },
        { file: "backend/src/routes/user.routes.js", language: "js", code: userRoutesSrc },
      ],
    },
    {
      title: "App, server and the first admin",
      description:
        "cors needs credentials: true, or the browser won't send the cookie. Then create the first admin with the seed script and start the API.",
      files: [
        { file: "backend/src/app.js", language: "js", code: appSrc },
        { file: "backend/src/server.js", language: "js", code: serverSrc },
        { file: "backend/src/scripts/seedAdmin.js", language: "js", code: seedAdminSrc },
      ],
      command: "npm run seed:admin\nnpm run dev",
    },
    {
      title: "Test the API with curl",
      description:
        "-c saves cookies to a file and -b sends them, like a browser. Copy the accessToken from the login response.",
      files: [
        {
          file: "Terminal",
          language: "bash",
          code: authCurlTests(),
        },
      ],
      tip: "On Windows PowerShell use curl.exe.",
    },
    ...authFrontendSteps("npm run dev"),
  ],

  // 7. Try it live
  demo: {
    intro:
      "Use the skill below (with Claude Code or GitHub Copilot) to build the full project (backend + frontend) in your own folder, then log in with each role.",
    screenshots: [],
    skill: {
      name: "auth-rbac-nodejs",
      description:
        "Asks for your MongoDB URI and the first admin, generates the token secrets, then sets up and builds the secure API and the React app, and checks every role.",
      content: skillSrc,
    },
    nextSteps: [
      "Add a \"moderator\" role with a new permission, by editing roles.js only.",
      "Add PATCH /api/auth/me so users can change their own name.",
      "Add \"change password\" that also raises tokenVersion (logs out other devices).",
      "Lock an account for 15 minutes after 5 wrong passwords.",
    ],
  },
};

export default nodejsAuthRbacLesson;
