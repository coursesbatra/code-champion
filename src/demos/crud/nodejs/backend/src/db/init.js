import { readFile } from "node:fs/promises";
import { pool } from "../config/db.js";

/** Creates the tasks table. Run once with: npm run db:init */
const schema = await readFile(new URL("./schema.sql", import.meta.url), "utf8");
await pool.query(schema);
console.log('✅ Database is ready: table "tasks" exists.');
await pool.end();
