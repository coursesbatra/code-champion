import { Task } from "../models/task.model.js";
import { HttpError } from "../utils/HttpError.js";

const notFound = (id) => new HttpError(404, `Task ${id} not found.`);

/** READ all (oldest first) */
export async function findAll() {
  return Task.find().sort({ createdAt: 1 });
}

/** READ one */
export async function findById(id) {
  const task = await Task.findById(id);
  if (!task) throw notFound(id);
  return task;
}

/** CREATE: the schema validates the title before saving. */
export async function create({ title, completed }) {
  return Task.create({ title, completed });
}

/** UPDATE: returnDocument "after" gives back the updated task; runValidators applies the schema rules. */
export async function update(id, { title, completed }) {
  const task = await Task.findByIdAndUpdate(
    id,
    { title, completed },
    { returnDocument: "after", runValidators: true },
  );
  if (!task) throw notFound(id);
  return task;
}

/** DELETE */
export async function remove(id) {
  const task = await Task.findByIdAndDelete(id);
  if (!task) throw notFound(id);
}
