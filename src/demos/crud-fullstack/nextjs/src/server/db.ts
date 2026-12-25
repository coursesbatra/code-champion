import { Pool } from "pg";

// In development Next.js reloads your modules on every save. Keeping the pool on globalThis
// means a reload reuses it instead of opening a new set of database connections each time.
const globalForDb = globalThis as typeof globalThis & { pgPool?: Pool };

/** One shared PostgreSQL connection pool, created the first time it is needed. */
export function getPool(): Pool {
  if (!globalForDb.pgPool) {
    // Next.js loads .env.local for us. No NEXT_PUBLIC_ prefix, so it never reaches the browser.
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error("Missing environment variable: DATABASE_URL. Did you create .env.local?");
    }
    globalForDb.pgPool = new Pool({ connectionString });
  }
  return globalForDb.pgPool;
}
