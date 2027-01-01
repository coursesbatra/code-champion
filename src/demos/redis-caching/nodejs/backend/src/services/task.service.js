import { Task } from "../models/task.model.js";
import { HttpError } from "../utils/HttpError.js";
import { deleteFromCache, getFromCacheOrDatabase } from "./cache.service.js";

const taskNotFoundError = (id) => new HttpError(404, `Task ${id} not found.`);

/** The Redis key of the full task list. */
const TASK_LIST_KEY = "tasks:all";

/** The Redis key of one task. Lowercase, because "ABC…" and "abc…" are the same ObjectId. */
const getTaskKey = (id) => `tasks:${id.toLowerCase()}`;

/** Deletes the saved task list. Call it after a create: the saved list doesn't have the new task. */
async function deleteTaskListFromCache() {
  await deleteFromCache([TASK_LIST_KEY]);
}

/** Deletes one saved task and the saved list. Call it after an update or delete: both show the old task. */
async function deleteTaskAndListFromCache(id) {
  await deleteFromCache([getTaskKey(id), TASK_LIST_KEY]);
}

/** READ all (oldest first), from Redis when possible. Returns { data, cache }. */
export async function findAll() {
  return getFromCacheOrDatabase(TASK_LIST_KEY, () => Task.find().sort({ createdAt: 1 }));
}

/** READ one, from Redis when possible. Returns { data, cache }. */
export async function findById(id) {
  return getFromCacheOrDatabase(getTaskKey(id), async () => {
    const task = await Task.findById(id);
    if (!task) throw taskNotFoundError(id);
    return task;
  });
}

/** CREATE: save in MongoDB first, then delete the old list from Redis. */
export async function create({ title, completed }) {
  const task = await Task.create({ title, completed });
  await deleteTaskListFromCache();
  return task;
}

/** UPDATE: save in MongoDB first, then delete the old task and the old list from Redis. */
export async function update(id, { title, completed }) {
  const task = await Task.findByIdAndUpdate(
    id,
    { title, completed },
    { returnDocument: "after", runValidators: true },
  );
  if (!task) throw taskNotFoundError(id);
  await deleteTaskAndListFromCache(id);
  return task;
}

/** DELETE: remove from MongoDB first, then from Redis, or it would still be readable there. */
export async function remove(id) {
  const task = await Task.findByIdAndDelete(id);
  if (!task) throw taskNotFoundError(id);
  await deleteTaskAndListFromCache(id);
}
