/**
 * Talks to the Apps Script web app (apps-script/Code.gs).
 * Requests are sent as text/plain so the browser doesn't need a CORS preflight, which Apps Script can't answer.
 */

const API_URL: string | undefined = import.meta.env.VITE_APPS_SCRIPT_URL;

export class ApiError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.code = code;
  }
}

/** Errors that mean "this session is over": the user must log in again. */
export const SESSION_ERRORS = ["SESSION_INVALID", "SESSION_EXPIRED", "SESSION_REPLACED", "ACCOUNT_BLOCKED", "PLAN_EXPIRED", "PAYMENT_PENDING", "ACCOUNT_REJECTED"];

export function isSessionError(error: unknown): error is ApiError {
  return error instanceof ApiError && SESSION_ERRORS.includes(error.code);
}

export async function callApi<T>(action: string, data: Record<string, unknown> = {}): Promise<T> {
  if (!API_URL) throw new ApiError("NOT_CONFIGURED", "The login server is not set up. Add VITE_APPS_SCRIPT_URL to .env.local.");

  let response: Response;
  try {
    response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action, ...data }),
    });
  } catch {
    throw new ApiError("NETWORK", "Can't reach the server. Check your internet connection and try again.");
  }

  const body = (await response.json().catch(() => null)) as
    | { ok: true; data: T }
    | { ok: false; error: { code: string; message: string } }
    | null;
  if (!body) throw new ApiError("SERVER_ERROR", "The server sent an unexpected answer. Please try again.");
  if (!body.ok) throw new ApiError(body.error.code, body.error.message);
  return body.data;
}
