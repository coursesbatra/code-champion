import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import { redis } from "./config/redis.js";
import { errorHandler, notFound } from "./middlewares/errorHandler.js";
import taskRoutes from "./routes/task.routes.js";

/** Builds the Express app: middleware first, then routes, then error handling. */
const app = express();

// Only our React app may call the API. exposedHeaders lets its JavaScript read X-Cache.
app.use(cors({ origin: env.corsOrigin, exposedHeaders: ["X-Cache"] }));
app.use(express.json()); // read JSON request bodies into req.body

app.get("/api/health", (req, res) => res.json({ status: "ok", redis: redis.isReady ? "up" : "down" }));
app.use("/api/tasks", taskRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
