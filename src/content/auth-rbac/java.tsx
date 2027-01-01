import type { Lesson } from "../../types/lesson";

// The whole project on one page (drawn by scripts/overview-diagrams/draw.py).
import overviewDiagram from "../../assets/diagrams/auth-rbac/java.svg";

import { AUTH_FRONTEND_TREE, authCurlTests, authFrontendClasses, authFrontendSteps, authScenarios } from "./shared";

// The one skill file that builds this project (read from .claude/skills/).
import skillSrc from "../../../.claude/skills/auth-rbac-java/SKILL.md?raw";

// Backend code: demos/auth-rbac/java/backend
import pomSrc from "../../demos/auth-rbac/java/backend/pom.xml?raw";
import propertiesSrc from "../../demos/auth-rbac/java/backend/src/main/resources/application.properties?raw";
import roleSrc from "../../demos/auth-rbac/java/backend/src/main/java/com/example/auth/model/Role.java?raw";
import permissionsSrc from "../../demos/auth-rbac/java/backend/src/main/java/com/example/auth/config/Permissions.java?raw";
import userSrc from "../../demos/auth-rbac/java/backend/src/main/java/com/example/auth/model/User.java?raw";
import repositorySrc from "../../demos/auth-rbac/java/backend/src/main/java/com/example/auth/repository/UserRepository.java?raw";
import registerRequestSrc from "../../demos/auth-rbac/java/backend/src/main/java/com/example/auth/dto/RegisterRequest.java?raw";
import loginRequestSrc from "../../demos/auth-rbac/java/backend/src/main/java/com/example/auth/dto/LoginRequest.java?raw";
import roleRequestSrc from "../../demos/auth-rbac/java/backend/src/main/java/com/example/auth/dto/RoleRequest.java?raw";
import userResponseSrc from "../../demos/auth-rbac/java/backend/src/main/java/com/example/auth/dto/UserResponse.java?raw";
import authResponseSrc from "../../demos/auth-rbac/java/backend/src/main/java/com/example/auth/dto/AuthResponse.java?raw";
import httpErrorSrc from "../../demos/auth-rbac/java/backend/src/main/java/com/example/auth/exception/HttpError.java?raw";
import jsonErrorSrc from "../../demos/auth-rbac/java/backend/src/main/java/com/example/auth/exception/JsonError.java?raw";
import handlerSrc from "../../demos/auth-rbac/java/backend/src/main/java/com/example/auth/exception/GlobalExceptionHandler.java?raw";
import tokenServiceSrc from "../../demos/auth-rbac/java/backend/src/main/java/com/example/auth/security/TokenService.java?raw";
import authFilterSrc from "../../demos/auth-rbac/java/backend/src/main/java/com/example/auth/security/AuthenticationFilter.java?raw";
import rateLimitSrc from "../../demos/auth-rbac/java/backend/src/main/java/com/example/auth/security/RateLimitFilter.java?raw";
import securityConfigSrc from "../../demos/auth-rbac/java/backend/src/main/java/com/example/auth/security/SecurityConfig.java?raw";
import authServiceSrc from "../../demos/auth-rbac/java/backend/src/main/java/com/example/auth/service/AuthService.java?raw";
import userServiceSrc from "../../demos/auth-rbac/java/backend/src/main/java/com/example/auth/service/UserService.java?raw";
import authControllerSrc from "../../demos/auth-rbac/java/backend/src/main/java/com/example/auth/controller/AuthController.java?raw";
import userControllerSrc from "../../demos/auth-rbac/java/backend/src/main/java/com/example/auth/controller/UserController.java?raw";
import seederSrc from "../../demos/auth-rbac/java/backend/src/main/java/com/example/auth/config/AdminSeeder.java?raw";
import applicationSrc from "../../demos/auth-rbac/java/backend/src/main/java/com/example/auth/AuthApplication.java?raw";

// Frontend: the shared React app (demos/auth-rbac/frontend), see ./shared.ts

const BACKEND_ENV = `DATABASE_URL=jdbc:postgresql://localhost:5432/auth_db
DATABASE_USERNAME=auth
DATABASE_PASSWORD=auth
CORS_ORIGIN=http://localhost:5173

# Two long random strings (see the command in Set-up). Never commit real secrets.
ACCESS_TOKEN_SECRET=paste-a-long-random-string-here
REFRESH_TOKEN_SECRET=paste-another-long-random-string-here
ACCESS_TOKEN_TTL=15m
REFRESH_TOKEN_DAYS=7

# Used once, by the "seed" profile
ADMIN_NAME=Admin
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=ChangeMe123!`;

const PACKAGE = "backend/src/main/java/com/example/auth";

const JWT_EXAMPLE = `// An access token is three base64 parts: header.payload.signature
eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiI3YjFm...In0.Qm9yZ...

// The payload decoded (anyone can read it, nobody can change it without the secret):
{
  "sub": "7b1f0c2e-5a4d-4e8b-9c3a-1f2e3d4c5b6a",   // the user id (a UUID)
  "iat": 1765445400,                                // issued at
  "exp": 1765446300                                 // expires 15 minutes later
}`;

export const javaAuthRbacLesson: Lesson = {
  title: "Authentication & RBAC with React + Spring Boot",
  subtitle: "Register, log in, stay signed in, log out, and give each role only the access it needs, with Spring Security.",

  // 1. What is it?
  whatIs: {
    summary:
      "Almost every real app needs two answers for each request: who are you (authentication) and what are you allowed to do (authorization). " +
      "In this lesson you build both with Spring Boot and Spring Security, the standard for Java backends, plus PostgreSQL. " +
      "Passwords are hashed with BCrypt, users get a short-lived JWT access token plus a refresh token in an httpOnly cookie, " +
      "and RBAC (role-based access control) decides what a user, a manager and an admin can do. " +
      "The React app is the same one as in the Node.js lesson: the API keeps the same contract.",
    image: {
      src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/spring/spring-original.svg",
      alt: "Spring logo",
      caption: "Spring Security: authentication and access control for Spring apps",
    },
    overview: {
      src: overviewDiagram,
      alt: "Authentication & RBAC: Spring Boot: User, then React, then Spring Security, then PostgreSQL. Below: the steps for login, protected call, silent refresh, logout.",
    },
    terms: [
      { term: "Authentication", meaning: "Proving who you are, e.g. with email + password. Fails with 401 Unauthorized." },
      { term: "Authorization", meaning: "Deciding what you may do once we know who you are. Fails with 403 Forbidden." },
      { term: "RBAC", meaning: "Role-Based Access Control: users get a role, roles get permissions, rules check permissions." },
      { term: "Spring Security", meaning: "A chain of filters that runs before your controllers and decides who may pass." },
      { term: "Filter", meaning: "Code that sees every request before the controller, like Express middleware." },
      { term: "Authority", meaning: "Spring's name for a permission a user has, e.g. \"users:read\". Rules use hasAuthority(...)." },
      { term: "BCrypt", meaning: "Turns a password into a one-way, salted hash. We store the hash, never the password." },
      { term: "JWT", meaning: "JSON Web Token: a signed string holding the user id. The server can verify it without storing it." },
      { term: "Access / refresh token", meaning: "Access: 15 minutes, sent on every call. Refresh: 7 days, only used to get a new access token." },
      { term: "httpOnly cookie", meaning: "A cookie JavaScript can't read, so a malicious script can't steal the refresh token." },
    ],
    problemStatement:
      "Build an app where anyone can register and log in, the session survives a page reload, and logout really ends it. " +
      "New accounts are plain users. Managers can see the list of users. Admins can also change roles and delete users. " +
      "Every rule must be enforced by the API: hiding a button in React is not security.",
    goals: [
      "Hash and check passwords with Spring Security's BCryptPasswordEncoder",
      "Sign and verify JWT access and refresh tokens, and keep users signed in with silent refresh",
      "Write an authentication filter (401) and access rules with hasAuthority (403) in one SecurityConfig",
      "Design RBAC as a role → permissions map, so rules live in one place",
      "Reuse the React app from the Node.js lesson unchanged: same API, same JSON, same cookie",
      "Defend the basics: generic login errors, rate limiting, httpOnly cookies, separate secrets",
    ],
    statusCodes: [200, 201, 204, 400, 401, 403, 404, 409, 429, 500],
  },

  // 2. Prerequisites
  prerequisites: [
    {
      name: "The Java CRUD lesson",
      why: "We reuse its structure: controller → service → repository → entity, DTO records and one error handler.",
    },
    { name: "Java 21 (JDK)", why: "Spring Boot 4 and Spring Security 7 need Java 17+; we use 21.", check: "java -version", link: "https://adoptium.net" },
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
      "Every protected request goes through two gates inside Spring Security: AuthenticationFilter (who are you?) and the access rules " +
      "in SecurityConfig (are you allowed?). Only then does a controller run. Pick a flow to see each step.",
    nodes: [
      { id: "user", label: "User", icon: "👤" },
      { id: "ui", label: "React + guards", icon: "⚛️" },
      { id: "client", label: "apiClient", icon: "📡" },
      { id: "gate", label: "Security filter chain", icon: "🛡️" },
      { id: "service", label: "AuthService / UserService", icon: "⚙️" },
      { id: "db", label: "PostgreSQL", icon: "🐘" },
    ],
    flows: [
      {
        name: "Register",
        steps: [
          { from: "user", to: "ui", label: "User fills in name, email and password." },
          { from: "client", to: "gate", label: "POST /api/auth/register: RateLimitFilter counts it, the URL is public." },
          { from: "gate", to: "service", label: "@Valid RegisterRequest ✓ → AuthService.register()." },
          { from: "service", to: "db", label: "Email free? BCrypt hashes the password; the user is saved with role USER." },
          { from: "service", to: "client", label: "201: { user, accessToken } and Set-Cookie: refreshToken; HttpOnly." },
          { from: "ui", to: "user", label: "Signed in: GuestRoute redirects to the dashboard." },
        ],
      },
      {
        name: "Login",
        steps: [
          { from: "user", to: "ui", label: "User types email and password." },
          { from: "client", to: "service", label: "POST /api/auth/login → AuthService.login()." },
          { from: "service", to: "db", label: "findByEmail, then passwordEncoder.matches(password, hash)." },
          { from: "service", to: "client", label: "Match: 200 + tokens. No match: 401 \"Invalid email or password.\"" },
          { from: "ui", to: "user", label: "Dashboard shows the role and its permissions." },
        ],
      },
      {
        name: "Protected call",
        steps: [
          { from: "user", to: "ui", label: "A manager opens the Users page." },
          { from: "client", to: "gate", label: "GET /api/users with Authorization: Bearer <accessToken>." },
          { from: "gate", to: "db", label: "AuthenticationFilter: verify the JWT, load the user, permissions → authorities." },
          { from: "gate", to: "service", label: "Rule: GET /api/users needs users:read. Manager has it → UserService.listUsers()." },
          { from: "service", to: "client", label: "200 with the list of users." },
        ],
      },
      {
        name: "Silent refresh",
        steps: [
          { from: "client", to: "gate", label: "15 minutes later the access token has expired → 401." },
          { from: "client", to: "service", label: "apiClient calls POST /api/auth/refresh; the browser sends the cookie." },
          { from: "service", to: "db", label: "Verify the refresh JWT, check that tokenVersion still matches." },
          { from: "service", to: "client", label: "200: new access token + new refresh cookie." },
          { from: "client", to: "gate", label: "The original request is retried and succeeds. The user noticed nothing." },
        ],
      },
      {
        name: "Forbidden (403)",
        steps: [
          { from: "user", to: "ui", label: "A manager tries DELETE /api/users/:id (e.g. with curl)." },
          { from: "client", to: "gate", label: "AuthenticationFilter passes: we know who it is." },
          { from: "gate", to: "client", label: "Rule: DELETE needs users:delete. Manager doesn't have it → accessDeniedHandler → 403." },
          { from: "ui", to: "user", label: "In React the Delete button was never shown anyway." },
        ],
      },
      {
        name: "Logout",
        steps: [
          { from: "user", to: "ui", label: "User clicks Log out." },
          { from: "client", to: "service", label: "POST /api/auth/logout with the cookie." },
          { from: "service", to: "db", label: "user.increaseTokenVersion(): every refresh token of this user stops working." },
          { from: "service", to: "client", label: "204 and a Set-Cookie with Max-Age=0 deletes the cookie." },
          { from: "ui", to: "user", label: "Access token dropped from memory → back to /login." },
        ],
      },
    ],
  },

  // 4. HLD & scenarios
  hld: {
    intro:
      "The same layers as the Java CRUD lesson, plus Spring Security in front: a filter chain that authenticates every request " +
      "and checks the access rules before any controller runs. The RBAC rules live in Permissions.java and SecurityConfig.java.",
    layers: [
      {
        name: "Frontend: React + React Router (port 5173)",
        description: "The same app as the Node.js lesson: pages, route guards and an auth context.",
        items: ["AuthProvider", "ProtectedRoute", "RequirePermission", "GuestRoute", "apiClient (silent refresh)"],
      },
      {
        name: "Spring Security filter chain",
        description: "Runs first: CORS with credentials, rate limit, authentication, then the access rules.",
        items: ["RateLimitFilter", "AuthenticationFilter", "SecurityConfig (hasAuthority)", "401 / 403 handlers"],
      },
      {
        name: "Controllers",
        description: "Speak HTTP: set or clear the refresh cookie, pick status codes.",
        items: ["AuthController", "UserController", "GlobalExceptionHandler"],
      },
      {
        name: "Services + RBAC",
        description: "Register, login, refresh, logout, role changes. Permissions maps roles to permissions.",
        items: ["AuthService", "UserService", "TokenService", "Permissions"],
      },
      {
        name: "Data: Spring Data JPA",
        description: "User entity: unique email, BCrypt hash (never returned), role, tokenVersion.",
        items: ["UserRepository", "User (@Entity)", "Role (enum)"],
      },
      {
        name: "Database: PostgreSQL",
        description: "The users table.",
        items: ["auth_db → users"],
      },
    ],
    scenarios: authScenarios("400"),
  },

  // 4b. LLD
  lld: {
    intro:
      "The class diagram shows who depends on whom: the React side on the left, then the security filters, the controllers, " +
      "the services and RBAC, and the User entity. The sequence diagrams trace login, silent refresh and a 403, method by method.",
    classDiagram: {
      classes: [
        ...authFrontendClasses,
        {
          id: "config",
          name: "SecurityConfig",
          stereotype: "@Configuration",
          attributes: [],
          methods: [
            "/api/auth/me          → authenticated()",
            "GET    /api/users     → hasAuthority(users:read)",
            "PATCH  /api/users/*/role → users:update-role",
            "DELETE /api/users/*   → users:delete",
            "+ passwordEncoder(): BCrypt(12)",
          ],
          col: 1,
          row: 0,
        },
        {
          id: "authFilter",
          name: "AuthenticationFilter",
          stereotype: "OncePerRequestFilter",
          attributes: ["- tokens: TokenService", "- users: UserRepository"],
          methods: ["+ doFilterInternal(req, res, chain)", "  Bearer → verify → load user → authorities"],
          col: 1,
          row: 1,
        },
        {
          id: "rateLimit",
          name: "RateLimitFilter",
          stereotype: "OncePerRequestFilter",
          attributes: ["- windows: Map<ip, Window>"],
          methods: ["+ doFilterInternal(): 429 after 20 / 15 min"],
          col: 1,
          row: 2,
        },
        {
          id: "authController",
          name: "AuthController",
          stereotype: "@RestController /api/auth",
          attributes: [],
          methods: ["+ register(@Valid request)", "+ login(@Valid request)", "+ refresh(@CookieValue token)", "+ logout(@CookieValue token)", "+ me(@AuthenticationPrincipal user)"],
          col: 2,
          row: 0,
        },
        {
          id: "userController",
          name: "UserController",
          stereotype: "@RestController /api/users",
          attributes: [],
          methods: ["+ list()", "+ updateRole(actor, id, request)", "+ delete(actor, id)"],
          col: 2,
          row: 2,
        },
        {
          id: "authService",
          name: "AuthService",
          stereotype: "@Service @Transactional",
          attributes: [],
          methods: ["+ register(request): Session", "+ login(request): Session", "+ refresh(token): Session", "+ logout(token)", "- issueTokens(user)"],
          col: 3,
          row: 0,
        },
        {
          id: "permissions",
          name: "Permissions",
          stereotype: "RBAC config",
          attributes: ["+ USERS_READ, USERS_DELETE…", "- ROLE_PERMISSIONS: Map<Role, List>"],
          methods: ["+ of(role): List<String>"],
          col: 3,
          row: 1,
        },
        {
          id: "userService",
          name: "UserService",
          stereotype: "@Service @Transactional",
          attributes: [],
          methods: ["+ listUsers()", "+ changeRole(actorId, userId, role)", "+ deleteUser(actorId, userId)"],
          col: 3,
          row: 2,
        },
        {
          id: "tokens",
          name: "TokenService",
          stereotype: "@Service (Nimbus JWT)",
          attributes: ["+ REFRESH_COOKIE = \"refreshToken\""],
          methods: ["+ signAccessToken(user)", "+ signRefreshToken(user)", "+ verifyAccessToken(token): Jwt", "+ verifyRefreshToken(token): Jwt", "+ refreshCookie(token)"],
          col: 4,
          row: 0,
        },
        {
          id: "user",
          name: "User",
          stereotype: "@Entity",
          attributes: ["- id: UUID", "- name, email (unique)", "- passwordHash: String", "- role: Role", "- tokenVersion: int"],
          methods: ["+ setRole(role)", "+ increaseTokenVersion()"],
          col: 4,
          row: 1,
        },
        {
          id: "repository",
          name: "UserRepository",
          stereotype: "JpaRepository<User, UUID>",
          attributes: [],
          methods: ["+ findByEmail(email)", "+ existsByEmail(email)", "+ findAllByOrderByCreatedAtDesc()"],
          col: 4,
          row: 2,
        },
      ],
      relations: [
        { from: "guards", to: "provider", kind: "uses", label: "useAuth()" },
        { from: "provider", to: "client", kind: "uses", label: "authApi" },
        { from: "client", to: "authFilter", kind: "uses", label: "Bearer token" },
        { from: "config", to: "authFilter", kind: "has", label: "adds" },
        { from: "config", to: "rateLimit", kind: "has", label: "adds" },
        { from: "authFilter", to: "tokens", kind: "uses", label: "verify" },
        { from: "authFilter", to: "permissions", kind: "uses", label: "authorities" },
        { from: "authController", to: "authService", kind: "uses", label: "calls" },
        { from: "userController", to: "userService", kind: "uses", label: "calls" },
        { from: "authService", to: "tokens", kind: "uses", label: "sign / verify" },
        { from: "authService", to: "repository", kind: "uses", label: "find / save" },
        { from: "userService", to: "repository", kind: "uses", label: "find / delete" },
        { from: "repository", to: "user", kind: "uses", label: "manages" },
        { from: "user", to: "permissions", kind: "uses", label: "Permissions.of(role)" },
      ],
    },
    sequences: [
      {
        name: "Login",
        participants: [
          { id: "client", label: "apiClient" },
          { id: "ctrl", label: "AuthController" },
          { id: "svc", label: "AuthService" },
          { id: "repo", label: "UserRepository" },
          { id: "tokens", label: "TokenService" },
        ],
        messages: [
          { from: "client", to: "ctrl", label: "POST /api/auth/login (RateLimitFilter ✓, @Valid ✓)" },
          { from: "ctrl", to: "svc", label: "login(request)" },
          { from: "svc", to: "repo", label: "findByEmail(email)" },
          { from: "repo", to: "svc", label: "User with passwordHash", reply: true },
          { from: "svc", to: "svc", label: "passwordEncoder.matches() ✓" },
          { from: "svc", to: "tokens", label: "signAccessToken + signRefreshToken" },
          { from: "svc", to: "ctrl", label: "Session(user, access, refresh)", reply: true },
          { from: "ctrl", to: "client", label: "200 { user, accessToken } + Set-Cookie (httpOnly)", reply: true },
        ],
      },
      {
        name: "Silent refresh",
        participants: [
          { id: "client", label: "apiClient" },
          { id: "chain", label: "Security filters" },
          { id: "ctrl", label: "AuthController" },
          { id: "svc", label: "AuthService" },
          { id: "users", label: "UserController" },
        ],
        messages: [
          { from: "client", to: "chain", label: "GET /api/users  Bearer <expired>" },
          { from: "chain", to: "chain", label: "verifyAccessToken ✗ → not authenticated" },
          { from: "chain", to: "client", label: "401 Access token is invalid or expired.", reply: true },
          { from: "client", to: "ctrl", label: "POST /api/auth/refresh + cookie" },
          { from: "ctrl", to: "svc", label: "refresh(token): verify, tokenVersion ✓" },
          { from: "ctrl", to: "client", label: "200 { user, accessToken } + new cookie", reply: true },
          { from: "client", to: "chain", label: "retry GET /api/users  Bearer <new>" },
          { from: "chain", to: "users", label: "authenticated, users:read ✓ → list()" },
          { from: "users", to: "client", label: "200 [users]", reply: true },
        ],
      },
      {
        name: "RBAC: forbidden (403)",
        participants: [
          { id: "client", label: "Manager's client" },
          { id: "filter", label: "AuthenticationFilter" },
          { id: "rules", label: "SecurityConfig rules" },
          { id: "denied", label: "accessDeniedHandler" },
        ],
        messages: [
          { from: "client", to: "filter", label: "DELETE /api/users/:id  Bearer <token>" },
          { from: "filter", to: "filter", label: "verify JWT, findById → authorities [profile:read, users:read]" },
          { from: "filter", to: "rules", label: "chain.doFilter()" },
          { from: "rules", to: "rules", label: "hasAuthority(\"users:delete\")? ✗" },
          { from: "rules", to: "denied", label: "AccessDeniedException" },
          { from: "denied", to: "client", label: "403 You don't have permission to do this.", reply: true },
        ],
      },
    ],
    decisions: [
      { principle: "Never store passwords", how: "BCryptPasswordEncoder(12) hashes them. UserResponse has no hash field, so it can't leak into JSON." },
      { principle: "Short access, long refresh", how: "A stolen access token works for 15 minutes at most. The refresh token sits in an httpOnly, SameSite=Strict cookie scoped to /api/auth." },
      { principle: "Check permissions, not roles", how: "Rules say hasAuthority(\"users:delete\"), never hasRole(\"ADMIN\"). Moving a right means editing Permissions.java only." },
      { principle: "All rules in one place", how: "SecurityConfig lists every protected URL with the permission it needs: the access policy at a glance." },
      { principle: "401 vs 403", how: "No or bad token → authenticationEntryPoint (401). Known user without the permission → accessDeniedHandler (403)." },
      { principle: "Fresh role on every request", how: "AuthenticationFilter loads the user from PostgreSQL, so a role change or deleted account takes effect immediately." },
      { principle: "Real logout", how: "tokenVersion + 1 invalidates every refresh token of the user, on every device." },
      { principle: "Same contract, any backend", how: "Same URLs, JSON, cookie and errors as the Node.js API, so the React app works unchanged." },
    ],
  },

  // 5. Set-up
  setup: {
    tools: [
      { name: "Java (JDK)", version: "21 (LTS)", why: "Compiles and runs the API", link: "https://adoptium.net" },
      { name: "Node.js", version: "22+ (LTS)", why: "Runs the React dev server", link: "https://nodejs.org" },
      { name: "PostgreSQL", version: "16+", why: "Stores the users", link: "https://www.postgresql.org/download/" },
      { name: "Docker (optional)", version: "latest", why: "Run PostgreSQL with one command", link: "https://www.docker.com/" },
    ],
    dependencies: [
      { name: "spring-boot-starter-webmvc", kind: "dependency", why: "Backend: REST controllers, JSON and Tomcat" },
      { name: "spring-boot-starter-data-jpa", kind: "dependency", why: "Backend: the User entity, repository and transactions" },
      { name: "spring-boot-starter-validation", kind: "dependency", why: "Backend: @Valid, @NotBlank, @Size, @Pattern" },
      { name: "spring-boot-starter-security", kind: "dependency", why: "Backend: the filter chain, access rules and BCrypt" },
      { name: "spring-security-oauth2-jose", kind: "dependency", why: "Backend: sign and verify JWTs (Nimbus)" },
      { name: "postgresql", kind: "dependency", why: "Backend: the JDBC driver" },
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
      { label: "Create the project folder", command: "mkdir auth-rbac-app\ncd auth-rbac-app" },
      {
        label: "Create the backend with Spring Initializr",
        command:
          "curl https://start.spring.io/starter.zip -d type=maven-project -d javaVersion=21 -d groupId=com.example -d artifactId=auth-api -d packageName=com.example.auth -d applicationName=AuthApplication -d dependencies=web,data-jpa,validation,security,postgresql -d baseDir=backend -o backend.zip\ntar -xf backend.zip",
      },
      {
        label: "Generate two secrets (run twice, paste into backend/.env)",
        command: "node -e \"console.log(require('crypto').randomBytes(64).toString('hex'))\"",
      },
      {
        label: "Create the frontend (from the auth-rbac-app folder)",
        command: "npm create vite@latest frontend -- --template react-ts\ncd frontend\nnpm install\nnpm install react-router-dom",
      },
    ],
    note:
      "Then add spring-security-oauth2-jose to pom.xml (shown in the walkthrough). The first admin is created with the \"seed\" profile, never through the API: nobody can make themselves admin.",
  },

  // 6. Walkthrough
  walkthrough: [
    {
      title: "Plan the folders",
      description:
        "Same layers as the Java CRUD lesson, plus a security/ package (token service, two filters, the access rules) and Permissions (RBAC). " +
        "The frontend is the React app from the Node.js lesson, unchanged.",
      files: [
        {
          file: "Folder structure",
          language: "text",
          code: `auth-rbac-app/
├── backend/                       # from Spring Initializr
│   ├── pom.xml, mvnw, .env
│   └── src/main/
│       ├── resources/application.properties
│       └── java/com/example/auth/
│           ├── AuthApplication.java
│           ├── config/        Permissions.java      ← RBAC map
│           │                  AdminSeeder.java      ← first admin ("seed" profile)
│           ├── model/         Role.java, User.java
│           ├── repository/    UserRepository.java
│           ├── dto/           RegisterRequest, LoginRequest, RoleRequest, UserResponse, AuthResponse
│           ├── exception/     HttpError, JsonError, GlobalExceptionHandler
│           ├── security/      TokenService, AuthenticationFilter, RateLimitFilter, SecurityConfig
│           ├── service/       AuthService, UserService
│           └── controller/    AuthController, UserController
${AUTH_FRONTEND_TREE}`,
        },
      ],
    },
    {
      title: "Backend: libraries and settings",
      description:
        "Initializr added web, JPA, validation, security and the driver; add spring-security-oauth2-jose by hand for JWTs. " +
        "Every secret lives in backend/.env, read by spring.config.import.",
      files: [
        { file: "backend/pom.xml", language: "xml", code: pomSrc },
        { file: "backend/.env", language: "ini", code: BACKEND_ENV },
        { file: "backend/src/main/resources/application.properties", language: "ini", code: propertiesSrc },
      ],
      tip: "Add .env to backend/.gitignore. Anyone with ACCESS_TOKEN_SECRET can create a token for any user.",
    },
    {
      title: "RBAC: roles and permissions in one place",
      description:
        "Role is the job title; Permissions says what each role may do. Permissions.of(role) becomes the user's Spring authorities " +
        "and is also sent to React. No other class ever checks \"is this an admin?\".",
      files: [
        { file: `${PACKAGE}/model/Role.java`, language: "java", code: roleSrc },
        { file: `${PACKAGE}/config/Permissions.java`, language: "java", code: permissionsSrc },
      ],
    },
    {
      title: "The User entity and repository",
      description:
        "A UUID id (hard to guess), a unique email, the BCrypt hash, the role and tokenVersion. The table is created at start-up.",
      files: [
        { file: `${PACKAGE}/AuthApplication.java`, language: "java", code: applicationSrc },
        { file: `${PACKAGE}/model/User.java`, language: "java", code: userSrc },
        { file: `${PACKAGE}/repository/UserRepository.java`, language: "java", code: repositorySrc },
      ],
    },
    {
      title: "Request and response records",
      description:
        "RegisterRequest has no role field, so a client can never register as admin. UserResponse is the exact JSON the React app expects: " +
        "no password hash, and the role's permissions included.",
      files: [
        { file: `${PACKAGE}/dto/RegisterRequest.java`, language: "java", code: registerRequestSrc },
        { file: `${PACKAGE}/dto/LoginRequest.java`, language: "java", code: loginRequestSrc },
        { file: `${PACKAGE}/dto/RoleRequest.java`, language: "java", code: roleRequestSrc },
        { file: `${PACKAGE}/dto/UserResponse.java`, language: "java", code: userResponseSrc },
        { file: `${PACKAGE}/dto/AuthResponse.java`, language: "java", code: authResponseSrc },
      ],
    },
    {
      title: "Tokens: what a JWT is",
      description:
        "A JWT is readable by anyone but can't be changed without the secret, so it only holds the user id. " +
        "TokenService uses Nimbus (part of Spring Security) to sign with HS256 and builds the httpOnly refresh cookie.",
      files: [
        { file: "What's inside an access token", language: "js", code: JWT_EXAMPLE },
        { file: `${PACKAGE}/security/TokenService.java`, language: "java", code: tokenServiceSrc },
      ],
      tip: "HS256 needs a secret of at least 32 bytes. The 64-byte hex strings from Set-up are plenty.",
    },
    {
      title: "Errors: one JSON shape everywhere",
      description:
        "HttpError carries a status. GlobalExceptionHandler handles controller errors; JsonError is for the security filters, " +
        "which run before any controller.",
      files: [
        { file: `${PACKAGE}/exception/HttpError.java`, language: "java", code: httpErrorSrc },
        { file: `${PACKAGE}/exception/JsonError.java`, language: "java", code: jsonErrorSrc },
        { file: `${PACKAGE}/exception/GlobalExceptionHandler.java`, language: "java", code: handlerSrc },
      ],
    },
    {
      title: "The auth service: register, login, refresh, logout",
      description:
        "All the auth rules in one class: 409 for a used email, one generic 401 for bad credentials, " +
        "tokenVersion checked on refresh and raised on logout.",
      files: [{ file: `${PACKAGE}/service/AuthService.java`, language: "java", code: authServiceSrc }],
    },
    {
      title: "Gate 1: the authentication filter (401)",
      description:
        "Runs once per request. A valid Bearer token → the user is loaded and their permissions become authorities. " +
        "It never blocks by itself: it notes what was wrong, and SecurityConfig answers 401 only where sign-in is required.",
      files: [{ file: `${PACKAGE}/security/AuthenticationFilter.java`, language: "java", code: authFilterSrc }],
      tip: "Why not block bad tokens right here? /api/auth/refresh must still work when the access token has expired.",
    },
    {
      title: "Gate 2: the access rules (403) and rate limiting",
      description:
        "SecurityConfig is the access policy: each protected URL names the permission it needs. " +
        "It also adds both filters, turns on CORS with credentials, and defines BCrypt. RateLimitFilter answers 429 after 20 tries.",
      files: [
        { file: `${PACKAGE}/security/SecurityConfig.java`, language: "java", code: securityConfigSrc },
        { file: `${PACKAGE}/security/RateLimitFilter.java`, language: "java", code: rateLimitSrc },
      ],
    },
    {
      title: "Controllers and the user service",
      description:
        "AuthController puts the refresh token in the cookie and only { user, accessToken } in the JSON. " +
        "UserService keeps the business rules: no changing your own role, no deleting yourself.",
      files: [
        { file: `${PACKAGE}/controller/AuthController.java`, language: "java", code: authControllerSrc },
        { file: `${PACKAGE}/service/UserService.java`, language: "java", code: userServiceSrc },
        { file: `${PACKAGE}/controller/UserController.java`, language: "java", code: userControllerSrc },
      ],
    },
    {
      title: "The first admin, then start the API",
      description:
        "AdminSeeder only runs with the \"seed\" profile. Start once with it to create the admin, stop with Ctrl+C, then start normally.",
      files: [{ file: `${PACKAGE}/config/AdminSeeder.java`, language: "java", code: seederSrc }],
      command: "cd backend\n./mvnw spring-boot:run -Dspring-boot.run.profiles=seed\n./mvnw spring-boot:run",
      tip: "On Windows use .\\mvnw.cmd and put the -D option in quotes: \"-Dspring-boot.run.profiles=seed\".",
    },
    {
      title: "Test the API with curl",
      description: "-c saves cookies to a file and -b sends them, like a browser. Copy the accessToken from the login response.",
      files: [{ file: "Terminal", language: "bash", code: authCurlTests() }],
      tip: "On Windows PowerShell use curl.exe.",
    },
    ...authFrontendSteps("./mvnw spring-boot:run"),
  ],

  // 7. Try it live
  demo: {
    intro:
      "Use the skill below (with Claude Code or GitHub Copilot) to build the full project (Spring Boot backend + React frontend) in your own folder, then log in with each role.",
    screenshots: [],
    skill: {
      name: "auth-rbac-java",
      description:
        "Asks for your PostgreSQL details and the first admin, generates the token secrets, then sets up the Spring Security API and the React app, and checks every role.",
      content: skillSrc,
    },
    nextSteps: [
      "Add a \"moderator\" role with a new permission, by editing Role and Permissions only.",
      "Add PATCH /api/auth/me so users can change their own name.",
      "Add \"change password\" that also raises tokenVersion (logs out other devices).",
      "Write @SpringBootTest + MockMvc tests for 401, 403 and 409.",
    ],
  },
};

export default javaAuthRbacLesson;
