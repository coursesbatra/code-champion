import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import { errorHandler, notFound } from "./middlewares/errorHandler.js";
import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";

const app = express();

// credentials: true lets the browser send the refresh cookie from the React app
app.use(cors({ origin: env.corsOrigin, credentials: true }));
app.use(express.json()); // read JSON request bodies into req.body
app.use(cookieParser()); // read cookies into req.cookies

app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
