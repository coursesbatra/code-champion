import type { AuthResponse, User } from "../types/auth";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000/api";

/** An error with the HTTP status, so pages can react to 401 / 403 / 409. */
export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

// The access token lives in memory only (not localStorage), so an XSS script can't read it from storage.
let accessToken: string | null = null;
let sessionListener: ((user: User | null) => void) | null = null;
let refreshing: Promise<AuthResponse> | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

/** AuthProvider listens here: a silent refresh updates the user, a failed one signs them out. */
export function setSessionListener(listener: ((user: User | null) => void) | null) {
  sessionListener = listener;
}

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  /** false for auth calls: a 401 there means "wrong password", not "token expired". */
  retry?: boolean;
}

async function send(path: string, { method = "GET", body }: RequestOptions): Promise<Response> {
  try {
    return await fetch(`${API_URL}${path}`, {
      method,
      credentials: "include", // send the httpOnly refresh cookie
      headers: {
        "Content-Type": "application/json",
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, "Cannot reach the server. Is the backend running?");
  }
}

async function parse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    // Our API always sends errors as { message: "..." }
    const data = await response.json().catch(() => null);
    throw new ApiError(response.status, data?.message ?? `Request failed with status ${response.status}.`);
  }
  // 204 No Content (logout, delete) has no body
  return response.status === 204 ? (undefined as T) : ((await response.json()) as T);
}

/** Gets a new access token with the refresh cookie. Parallel calls share one request. */
export function refreshSession(): Promise<AuthResponse> {
  refreshing ??= send("/auth/refresh", { method: "POST" })
    .then((response) => parse<AuthResponse>(response))
    .then((session) => {
      accessToken = session.accessToken;
      return session;
    })
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

/**
 * Sends a request with the access token. If it expired (401), refresh once and retry,
 * so the user never notices the 15-minute token lifetime.
 */
export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  let response = await send(path, options);

  if (response.status === 401 && options.retry !== false && accessToken) {
    try {
      const session = await refreshSession();
      sessionListener?.(session.user);
      response = await send(path, options);
    } catch {
      accessToken = null;
      sessionListener?.(null); // refresh failed too: the session is over
    }
  }

  return parse<T>(response);
}
