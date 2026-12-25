const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000/api";

/** Sends one request to the API and returns the JSON response. Errors come back as { message }. */
export async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: { "Content-Type": "application/json", ...options.headers },
    });
  } catch {
    throw new Error("Cannot reach the store. Is the backend running?");
  }

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.message ?? `Request failed with status ${response.status}.`);
  }

  return response.status === 204 ? (undefined as T) : ((await response.json()) as T);
}
