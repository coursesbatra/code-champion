import pg from "pg";
import { env } from "./env.js";

/** One shared pool of database connections for the whole app. */
export const pool = new pg.Pool({ connectionString: env.databaseUrl });
