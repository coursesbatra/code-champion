import type { Task, TaskInput } from "@/types/task";
import { getPool } from "./db";
import { HttpError } from "./HttpError";

/** One row of the tasks table, exactly as PostgreSQL returns it. */
interface TaskRow {
  id: number;
  title: string;
  completed: boolean;
  created_at: Date;
}

const COLUMNS = "id, title, completed, created_at";

/** Database row (snake_case, Date) → JSON-friendly Task (camelCase, ISO string). */
function toTask(row: TaskRow): Task {
  return { id: row.id, title: row.title, completed: row.completed, createdAt: row.created_at.toISOString() };
}

/** READ all */
export async function findAll(): Promise<Task[]> {
  const { rows } = await getPool().query<TaskRow>(`SELECT ${COLUMNS} FROM tasks ORDER BY id`);
  return rows.map(toTask);
}

/** READ one */
export async function findById(id: number): Promise<Task> {
  const { rows } = await getPool().query<TaskRow>(`SELECT ${COLUMNS} FROM tasks WHERE id = $1`, [id]);
  if (!rows[0]) throw new HttpError(404, `Task ${id} not found.`);
  return toTask(rows[0]);
}

/** CREATE */
export async function create({ title, completed }: TaskInput): Promise<Task> {
  const { rows } = await getPool().query<TaskRow>(
    `INSERT INTO tasks (title, completed) VALUES ($1, $2) RETURNING ${COLUMNS}`,
    [title, completed],
  );
  return toTask(rows[0]);
}

/** UPDATE */
export async function update(id: number, { title, completed }: TaskInput): Promise<Task> {
  const { rows } = await getPool().query<TaskRow>(
    `UPDATE tasks SET title = $1, completed = $2 WHERE id = $3 RETURNING ${COLUMNS}`,
    [title, completed, id],
  );
  if (!rows[0]) throw new HttpError(404, `Task ${id} not found.`);
  return toTask(rows[0]);
}

/** DELETE */
export async function remove(id: number): Promise<void> {
  const { rowCount } = await getPool().query("DELETE FROM tasks WHERE id = $1", [id]);
  if (rowCount === 0) throw new HttpError(404, `Task ${id} not found.`);
}
