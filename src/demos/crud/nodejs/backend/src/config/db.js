import pg from "pg";
import { env } from "./env.js";

/** One shared pool of database connections for the whole app. */
export const pool = new pg.Pool({ connectionString: env.databaseUrl });

// If PostgreSQL stops, idle connections emit "error". Without this listener, Node would crash.
pool.on("error", (err) => console.error("Database connection lost:", err.message));
