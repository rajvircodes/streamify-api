import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import userRouter from "./routes/user.routes.js";
import env from "./config/env.js";
import healthRoutes from "./routes/health.routes.js";
import errorMiddleware from "./middlewares/error.middleware.js";
import authRouter from "./routes/auth.routes.js";
import videoRouter from "./routes/video.routes.js";
import path from "path";

const app = express();

// Global Middlewares

app.use(express.json({ limit: "16kb" }));

app.use(
  express.urlencoded({
    extended: true,
    limit: "16kb",
  }),
);

app.use(
  cors({
    origin: env.CLIENT_URL || "*",
    credentials: true,
  }),
);

app.use(cookieParser());

app.use("/uploads", express.static(path.resolve("uploads")));

// API routes

app.use("/api/v1/health", healthRoutes);
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/users", userRouter);
app.use("/api/v1/videos", videoRouter);
// Centralized Error Handling
app.use(errorMiddleware);

export default app;
