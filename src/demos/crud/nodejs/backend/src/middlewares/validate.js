import { HttpError } from "../utils/HttpError.js";

/** Checks that :id in the URL is a positive whole number. */
export function validateId(req, res, next) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    throw new HttpError(400, "Task id must be a positive whole number.");
  }
  next();
}

/** Checks the task sent in the request body (same rules as the React form). */
export function validateTask(req, res, next) {
  const { title, completed = false } = req.body ?? {};

  if (typeof title !== "string" || title.trim() === "") {
    throw new HttpError(400, "Title is required.");
  }
  if (title.trim().length > 200) {
    throw new HttpError(400, "Title must be 200 characters or less.");
  }
  if (typeof completed !== "boolean") {
    throw new HttpError(400, "Completed must be true or false.");
  }

  req.body = { title: title.trim(), completed };
  next();
}
