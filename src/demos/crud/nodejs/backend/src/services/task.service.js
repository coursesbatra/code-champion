import { pool } from "../config/db.js";
import { HttpError } from "../utils/HttpError.js";

// created_at (database style) → createdAt (JavaScript style)
const COLUMNS = `id, title, completed, created_at AS "createdAt"`;

/** READ all */
export async function findAll() {
  const { rows } = await pool.query(`SELECT ${COLUMNS} FROM tasks ORDER BY id`);
  return rows;
}

/** READ one */
export async function findById(id) {
  const { rows } = await pool.query(`SELECT ${COLUMNS} FROM tasks WHERE id = $1`, [id]);
  if (!rows[0]) throw new HttpError(404, `Task ${id} not found.`);
  return rows[0];
}

/** CREATE */
export async function create({ title, completed }) {
  const { rows } = await pool.query(
    `INSERT INTO tasks (title, completed) VALUES ($1, $2) RETURNING ${COLUMNS}`,
    [title, completed],
  );
  return rows[0];
}

/** UPDATE */
export async function update(id, { title, completed }) {
  const { rows } = await pool.query(
    `UPDATE tasks SET title = $1, completed = $2 WHERE id = $3 RETURNING ${COLUMNS}`,
    [title, completed, id],
  );
  if (!rows[0]) throw new HttpError(404, `Task ${id} not found.`);
  return rows[0];
}

/** DELETE */
export async function remove(id) {
  const { rowCount } = await pool.query("DELETE FROM tasks WHERE id = $1", [id]);
  if (rowCount === 0) throw new HttpError(404, `Task ${id} not found.`);
}
