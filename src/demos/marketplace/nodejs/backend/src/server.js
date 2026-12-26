import app from "./app.js";
import { connectDB } from "./config/db.js";
import { env } from "./config/env.js";

// Connect to MongoDB first, so the API never runs without a database.
await connectDB();

app.listen(env.port, () => {
  console.log(`🛍️  Store API running on http://localhost:${env.port}/api/products`);
});
