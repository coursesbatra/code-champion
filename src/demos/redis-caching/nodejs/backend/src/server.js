import app from "./app.js";
import { connectDB } from "./config/db.js";
import { env } from "./config/env.js";
import { connectRedis } from "./config/redis.js";

connectRedis(); // optional: no await, the API works without the cache
await connectDB(); // required: never run without the database

app.listen(env.port, () => {
  console.log(`🚀 API running on http://localhost:${env.port}/api/tasks`);
});
