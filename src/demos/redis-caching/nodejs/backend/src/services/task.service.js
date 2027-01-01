import { Task } from "../models/task.model.js";
import { HttpError } from "../utils/HttpError.js";
import { getOrLoad, invalidate } from "./cache.service.js";

const notFound = (id) => new HttpError(404, `Task ${id} not found.`);

/** Every cache key in one place, so reads and writes always use the same name. */
const keys = {
  all: "tasks:all",
  one: (id) => `tasks:${id.toLowerCase()}`, // "ABC…" and "abc…" are the same ObjectId
};

/** READ all (oldest first), from the cache when possible. Returns { data, cache }. */
export async function findAll() {
  return getOrLoad(keys.all, () => Task.find().sort({ createdAt: 1 }));
}

/** READ one, from the cache when possible. Returns { data, cache }. */
export async function findById(id) {
  return getOrLoad(keys.one(id), async () => {
    const task = await Task.findById(id);
    if (!task) throw notFound(id);
    return task;
  });
}

/** CREATE: save in MongoDB first, then clear the list, because it has a new task. */
export async function create({ title, completed }) {
  const task = await Task.create({ title, completed });
  await invalidate(keys.all);
  return task;
}

/** UPDATE: the list and this task are both out of date now. */
export async function update(id, { title, completed }) {
  const task = await Task.findByIdAndUpdate(
    id,
    { title, completed },
    { returnDocument: "after", runValidators: true },
  );
  if (!task) throw notFound(id);
  await invalidate(keys.all, keys.one(id));
  return task;
}

/** DELETE: also remove the task from the cache, or it would still be readable there. */
export async function remove(id) {
  const task = await Task.findByIdAndDelete(id);
  if (!task) throw notFound(id);
  await invalidate(keys.all, keys.one(id));
}
