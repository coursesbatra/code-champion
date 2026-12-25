import { readFile } from "node:fs/promises";
import pg from "pg";

/** Creates the tasks table. Run once with: npm run db:init (it loads .env.local). */
if (!process.env.DATABASE_URL) {
  throw new Error("Missing environment variable: DATABASE_URL. Did you create .env.local?");
}

const schema = await readFile(new URL("../db/schema.sql", import.meta.url), "utf8");
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });

await client.connect();
await client.query(schema);
await client.end();
console.log("✅ Database ready: tasks table exists");
