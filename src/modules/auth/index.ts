/** Auth module: login against the Apps Script backend, one device per user, paid lessons, admin panel. */
export { authRoutes } from "./routes";
export { AuthProvider } from "./context/AuthProvider";
export { useAuth } from "./context/useAuth";
export { UserMenu } from "./components/UserMenu";
export { MembersLock } from "./components/MembersLock";
export { MembersOnly } from "./components/MembersOnly";
export { Watermark } from "./components/Watermark";
export { callApi, isSessionError } from "./data/api";
export type { User } from "./data/types";
