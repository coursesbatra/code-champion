export type StatusGroup = "success" | "redirect" | "client-error" | "server-error";

export interface HttpStatusCode {
  code: number;
  name: string;
  meaning: string;
  example: string;
  group: StatusGroup;
}

export const STATUS_GROUPS: { group: StatusGroup; range: string; title: string; description: string }[] = [
  { group: "success", range: "2xx", title: "Success", description: "The request worked." },
  { group: "redirect", range: "3xx", title: "Redirection", description: "Look somewhere else, or use your cached copy." },
  { group: "client-error", range: "4xx", title: "Client error", description: "The request was wrong. Fix it and try again." },
  { group: "server-error", range: "5xx", title: "Server error", description: "The server failed. The request may be fine." },
];

/** The HTTP status codes a web developer meets most often. Shared by every API lesson. */
export const httpStatusCodes: HttpStatusCode[] = [
  // 2xx Success
  { code: 200, name: "OK", group: "success", meaning: "The request worked and the response has the data.", example: "GET /api/tasks returns the list of tasks." },
  { code: 201, name: "Created", group: "success", meaning: "A new item was created.", example: "POST /api/tasks returns the new task with its id." },
  { code: 204, name: "No Content", group: "success", meaning: "It worked, and there is nothing to send back.", example: "DELETE /api/tasks/1 removed the task." },

  // 3xx Redirection
  { code: 301, name: "Moved Permanently", group: "redirect", meaning: "The URL changed for good; use the new one.", example: "http://site.com redirects to https://site.com." },
  { code: 304, name: "Not Modified", group: "redirect", meaning: "Nothing changed since last time; use your cached copy.", example: "The browser reuses an image it already downloaded." },

  // 4xx Client errors
  { code: 400, name: "Bad Request", group: "client-error", meaning: "The data sent is wrong or missing.", example: "POST /api/tasks with an empty title." },
  { code: 401, name: "Unauthorized", group: "client-error", meaning: "You must log in first (no or invalid credentials).", example: "Calling a private API without a token." },
  { code: 403, name: "Forbidden", group: "client-error", meaning: "You are logged in but not allowed to do this.", example: "A normal user trying to delete another user's task." },
  { code: 404, name: "Not Found", group: "client-error", meaning: "The URL or the item doesn't exist.", example: "GET /api/tasks/999 when there is no task 999." },
  { code: 405, name: "Method Not Allowed", group: "client-error", meaning: "The URL exists but not for this HTTP method.", example: "PATCH on a route that only supports PUT." },
  { code: 409, name: "Conflict", group: "client-error", meaning: "The request clashes with the current data.", example: "Signing up with an email that's already used." },
  { code: 422, name: "Unprocessable Content", group: "client-error", meaning: "The format is right but the values break a rule.", example: "FastAPI returns this when validation fails." },
  { code: 429, name: "Too Many Requests", group: "client-error", meaning: "Slow down: you sent too many requests.", example: "Calling an API in a loop with no delay." },

  // 5xx Server errors
  { code: 500, name: "Internal Server Error", group: "server-error", meaning: "A bug or crash on the server.", example: "The database is down or the code throws an error." },
  { code: 502, name: "Bad Gateway", group: "server-error", meaning: "A server in the middle got a bad answer from the next one.", example: "A proxy can't reach the API behind it." },
  { code: 503, name: "Service Unavailable", group: "server-error", meaning: "The server is overloaded or down for maintenance.", example: "The API is restarting during a deploy." },
];
