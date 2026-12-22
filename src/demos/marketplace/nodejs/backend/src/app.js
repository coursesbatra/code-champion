import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import { errorHandler, notFound } from "./middlewares/errorHandler.js";
import catalogRoutes from "./routes/catalog.routes.js";
import orderRoutes from "./routes/order.routes.js";

/** Builds the Express app: middleware first, then routes, then error handling. */
const app = express();

app.use(cors({ origin: env.corsOrigin })); // only our React app may call the API
app.use(express.json({ limit: "20kb" })); // read JSON bodies; a cart is small, so refuse huge ones

app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/api", catalogRoutes);
app.use("/api/orders", orderRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
