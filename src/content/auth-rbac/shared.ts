/**
 * Parts shared by every "React + backend" Authentication & RBAC lesson (Node.js, Java, Python).
 * The React app is the same for all of them (demos/auth-rbac/frontend): every backend speaks the same API:
 * /api/auth/{register,login,refresh,logout,me} and /api/users, the refreshToken httpOnly cookie, errors as { message }.
 * (.ts, not .tsx: content/index.ts only treats .tsx files as lessons.)
 */
import type { HldScenario, UmlClass, WalkthroughStep } from "../../types/lesson";

// The one shared React frontend: demos/auth-rbac/frontend
import authTypesSrc from "../../demos/auth-rbac/frontend/src/types/auth.ts?raw";
import frontendRolesSrc from "../../demos/auth-rbac/frontend/src/config/roles.ts?raw";
import apiClientSrc from "../../demos/auth-rbac/frontend/src/services/apiClient.ts?raw";
import authApiSrc from "../../demos/auth-rbac/frontend/src/services/authApi.ts?raw";
import userApiSrc from "../../demos/auth-rbac/frontend/src/services/userApi.ts?raw";
import authContextSrc from "../../demos/auth-rbac/frontend/src/auth/AuthContext.ts?raw";
import authProviderSrc from "../../demos/auth-rbac/frontend/src/auth/AuthProvider.tsx?raw";
import useAuthSrc from "../../demos/auth-rbac/frontend/src/auth/useAuth.ts?raw";
import protectedRouteSrc from "../../demos/auth-rbac/frontend/src/components/ProtectedRoute/ProtectedRoute.tsx?raw";
import guestRouteSrc from "../../demos/auth-rbac/frontend/src/components/GuestRoute/GuestRoute.tsx?raw";
import requirePermissionSrc from "../../demos/auth-rbac/frontend/src/components/RequirePermission/RequirePermission.tsx?raw";
import routerSrc from "../../demos/auth-rbac/frontend/src/router.tsx?raw";
import appTsxSrc from "../../demos/auth-rbac/frontend/src/App.tsx?raw";
import appLayoutSrc from "../../demos/auth-rbac/frontend/src/components/AppLayout/AppLayout.tsx?raw";
import loginPageSrc from "../../demos/auth-rbac/frontend/src/pages/LoginPage/LoginPage.tsx?raw";
import dashboardPageSrc from "../../demos/auth-rbac/frontend/src/pages/DashboardPage/DashboardPage.tsx?raw";
import usersPageSrc from "../../demos/auth-rbac/frontend/src/pages/UsersPage/UsersPage.tsx?raw";

export const AUTH_FRONTEND_ENV = `VITE_API_URL=http://localhost:8000/api`;

/** The frontend files in the "Plan the folders" tree. */
export const AUTH_FRONTEND_TREE = `└── frontend/src/                  # the same React app for every backend
    ├── types/auth.ts, config/roles.ts
    ├── services/      apiClient.ts, authApi.ts, userApi.ts
    ├── auth/          AuthContext.ts, AuthProvider.tsx, useAuth.ts
    ├── components/    GuestRoute, ProtectedRoute, RequirePermission, AppLayout, AuthCard, TextField, Alert, RoleBadge, Button
    ├── pages/         LoginPage, RegisterPage, DashboardPage, UsersPage, UnauthorizedPage
    ├── router.tsx, App.tsx, main.tsx, index.css`;

/** The frontend steps of the walkthrough. `runBackend` is the command that starts this lesson's API. */
export function authFrontendSteps(runBackend: string): WalkthroughStep[] {
  return [
    {
      title: "Frontend: types, roles and .env",
      description:
        "The frontend only knows permission names. Which role has which permission comes from the server in user.permissions.",
      files: [
        { file: "frontend/.env", language: "ini", code: AUTH_FRONTEND_ENV },
        { file: "frontend/src/types/auth.ts", language: "ts", code: authTypesSrc },
        { file: "frontend/src/config/roles.ts", language: "ts", code: frontendRolesSrc },
      ],
    },
    {
      title: "Frontend: the API client with silent refresh",
      description:
        "The heart of the frontend. The access token stays in a variable (not localStorage). On a 401, request() refreshes once and retries; " +
        "parallel requests share a single refresh call.",
      files: [
        { file: "frontend/src/services/apiClient.ts", language: "ts", code: apiClientSrc },
        { file: "frontend/src/services/authApi.ts", language: "ts", code: authApiSrc },
        { file: "frontend/src/services/userApi.ts", language: "ts", code: userApiSrc },
      ],
      tip: "Why not localStorage? Any script on the page (e.g. an XSS bug) can read localStorage. A variable and an httpOnly cookie are much harder to steal.",
    },
    {
      title: "Frontend: the auth context",
      description:
        "AuthProvider holds the user for the whole app. On start it calls restore() (the refresh endpoint) so a page reload keeps you signed in.",
      files: [
        { file: "frontend/src/auth/AuthContext.ts", language: "ts", code: authContextSrc },
        { file: "frontend/src/auth/AuthProvider.tsx", language: "tsx", code: authProviderSrc },
        { file: "frontend/src/auth/useAuth.ts", language: "ts", code: useAuthSrc },
      ],
    },
    {
      title: "Frontend: route guards with React Router",
      description:
        "Guards are layout routes that render <Outlet /> or <Navigate />. ProtectedRoute remembers where you wanted to go; " +
        "GuestRoute sends you back there after login.",
      files: [
        { file: "frontend/src/components/ProtectedRoute/ProtectedRoute.tsx", language: "tsx", code: protectedRouteSrc },
        { file: "frontend/src/components/GuestRoute/GuestRoute.tsx", language: "tsx", code: guestRouteSrc },
        { file: "frontend/src/components/RequirePermission/RequirePermission.tsx", language: "tsx", code: requirePermissionSrc },
        { file: "frontend/src/router.tsx", language: "tsx", code: routerSrc },
        { file: "frontend/src/App.tsx", language: "tsx", code: appTsxSrc },
      ],
    },
    {
      title: "Frontend: layout and pages",
      description:
        "AppLayout shows the Users link only with users:read. UsersPage shows the role dropdown and Delete button only to admins. " +
        "The full set of components and CSS Modules is in the skill file below.",
      files: [
        { file: "frontend/src/components/AppLayout/AppLayout.tsx", language: "tsx", code: appLayoutSrc },
        { file: "frontend/src/pages/LoginPage/LoginPage.tsx", language: "tsx", code: loginPageSrc },
        { file: "frontend/src/pages/DashboardPage/DashboardPage.tsx", language: "tsx", code: dashboardPageSrc },
        { file: "frontend/src/pages/UsersPage/UsersPage.tsx", language: "tsx", code: usersPageSrc },
      ],
    },
    {
      title: "Run both apps and try every role",
      description:
        `Keep the backend running (${runBackend} in backend/) and start the frontend. Register a new account (user), ` +
        "log in as the seeded admin in a private window, promote the new account to manager, and watch what each role can see and do.",
      command: "cd frontend\nnpm run dev",
      tip: "DevTools → Application → Cookies: refreshToken is marked HttpOnly. Try document.cookie in the console: it's not there.",
    },
  ];
}

/** The three frontend boxes of the LLD class diagram (column 0). */
export const authFrontendClasses: UmlClass[] = [
  {
    id: "guards",
    name: "Route guards",
    stereotype: "components",
    attributes: [],
    methods: ["+ GuestRoute(): Outlet | Navigate", "+ ProtectedRoute(): Outlet | Navigate", "+ RequirePermission({ permission })"],
    col: 0,
    row: 0,
  },
  {
    id: "provider",
    name: "AuthProvider",
    stereotype: "context provider",
    attributes: ["- user: User | null", "- status: loading | authenticated | guest"],
    methods: ["+ login(input): Promise<void>", "+ register(input): Promise<void>", "+ logout(): Promise<void>", "+ can(permission): boolean"],
    col: 0,
    row: 1,
  },
  {
    id: "client",
    name: "apiClient",
    stereotype: "frontend service",
    attributes: ["- accessToken: string | null  (memory)", "- refreshing: Promise | null"],
    methods: ["+ request<T>(path, options): Promise<T>", "+ refreshSession(): Promise<AuthResponse>", "+ setAccessToken(token)"],
    col: 0,
    row: 2,
  },
];

/** HLD scenarios: the same API, so the same results on every backend. `validationStatus`: 400 or 422 (FastAPI). */
export function authScenarios(validationStatus = "400"): HldScenario[] {
  return [
    {
      title: "Register",
      given: "No account with ana@example.com.",
      steps: ["POST /api/auth/register { name, email, password }"],
      result: "201 with the user (role \"user\", no password field), an accessToken, and a Set-Cookie: refreshToken; HttpOnly.",
    },
    {
      title: "Password too short",
      given: "Any state.",
      steps: ["Register with the password \"abc\""],
      result: `${validationStatus} { message: "Password must be at least 8 characters." } and nothing is saved.`,
    },
    {
      title: "Email already used",
      given: "ana@example.com exists.",
      steps: ["Register again with the same email"],
      result: "409 { message: \"An account with this email already exists.\" }",
    },
    {
      title: "Wrong password",
      given: "ana@example.com exists.",
      steps: ["POST /api/auth/login with a wrong password"],
      result: "401 \"Invalid email or password.\": the same message as for an unknown email.",
    },
    {
      title: "No token",
      given: "Any state.",
      steps: ["GET /api/users without an Authorization header"],
      result: "401 \"Not signed in.\"",
    },
    {
      title: "User opens the users list",
      given: "Signed in as a plain user.",
      steps: ["GET /api/users with a valid token", "Open /users in the browser"],
      result: "API: 403. React: redirected to /unauthorized, and the Users link is hidden.",
    },
    {
      title: "Manager tries to delete",
      given: "Signed in as a manager.",
      steps: ["DELETE /api/users/:id"],
      result: "403 \"You don't have permission to do this.\"",
    },
    {
      title: "Admin changes a role",
      given: "Signed in as admin.",
      steps: ["PATCH /api/users/:id/role { \"role\": \"manager\" }"],
      result: "200; that user's next request already has manager rights (the role is read from the database).",
    },
    {
      title: "Admin changes own role",
      given: "Signed in as admin.",
      steps: ["PATCH /api/users/<own id>/role { \"role\": \"user\" }"],
      result: "403 \"You cannot change your own role.\": the app can never lose its last admin this way.",
    },
    {
      title: "Page reload",
      given: "Signed in.",
      steps: ["Press F5"],
      result: "\"Checking your session…\", then still signed in: /auth/refresh used the cookie.",
    },
    {
      title: "Too many logins",
      given: "Any state.",
      steps: ["21 login attempts within 15 minutes from one IP"],
      result: "429 \"Too many attempts. Please try again in 15 minutes.\"",
    },
  ];
}

/** The curl checks: same URLs, bodies and results for every backend. `adminPassword` matches the lesson's .env. */
export function authCurlTests(adminPassword = "ChangeMe123!"): string {
  return `# Register (201) and log in (200): -c stores the refresh cookie
curl -c cookies.txt -X POST http://localhost:8000/api/auth/register -H "Content-Type: application/json" -d '{"name":"Ana","email":"ana@example.com","password":"secret123"}'
curl -c cookies.txt -X POST http://localhost:8000/api/auth/login -H "Content-Type: application/json" -d '{"email":"ana@example.com","password":"secret123"}'

# Protected (200) and no token (401)
curl http://localhost:8000/api/auth/me -H "Authorization: Bearer <accessToken>"
curl http://localhost:8000/api/auth/me

# RBAC: Ana is a "user" → 403
curl http://localhost:8000/api/users -H "Authorization: Bearer <accessToken>"

# Refresh with the cookie (200), then log out (204)
curl -b cookies.txt -c cookies.txt -X POST http://localhost:8000/api/auth/refresh
curl -b cookies.txt -X POST http://localhost:8000/api/auth/logout -i

# Log in as the seeded admin, then list users (200) and promote Ana (200)
curl -X POST http://localhost:8000/api/auth/login -H "Content-Type: application/json" -d '{"email":"admin@example.com","password":"${adminPassword}"}'
curl http://localhost:8000/api/users -H "Authorization: Bearer <adminToken>"
curl -X PATCH http://localhost:8000/api/users/<anaId>/role -H "Authorization: Bearer <adminToken>" -H "Content-Type: application/json" -d '{"role":"manager"}'`;
}
