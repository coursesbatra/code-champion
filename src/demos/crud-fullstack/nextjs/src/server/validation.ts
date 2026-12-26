import type { TaskInput } from "@/types/task";
import { HttpError } from "./HttpError";

/** Checks the [id] part of the URL: it must be a positive whole number. */
export function parseId(value: string): number {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) {
    throw new HttpError(400, "Task id must be a positive whole number.");
  }
  return id;
}

/** Reads the JSON body and checks it with the same rules as the React form. */
export async function readTaskInput(request: Request): Promise<TaskInput> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new HttpError(400, "Request body must be valid JSON.");
  }

  const { title, completed = false } = (body ?? {}) as { title?: unknown; completed?: unknown };

  if (typeof title !== "string" || title.trim() === "") {
    throw new HttpError(400, "Title is required.");
  }
  if (title.trim().length > 200) {
    throw new HttpError(400, "Title must be 200 characters or less.");
  }
  if (typeof completed !== "boolean") {
    throw new HttpError(400, "Completed must be true or false.");
  }

  return { title: title.trim(), completed };
}
