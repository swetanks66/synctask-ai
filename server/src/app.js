import express from "express";
import cors from "cors";
import helmet from "helmet";

import authRoutes from "./routes/authRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";

const app = express();

// Trust the configured production reverse proxy

if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}
// Security middleware

app.use(helmet());

// CORS configuration

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
  }),
);

// Parse incoming JSON requests

app.use(express.json({ limit: "1mb" }));

// Parse URL-encoded requests

app.use(express.urlencoded({ extended: true }));

// Root API

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to SyncTask AI API",
  });
});

// Health check API

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "SyncTask AI server is running",
    environment: process.env.NODE_ENV || "development",
    timestamp: new Date().toISOString(),
  });
});

// Application routes

app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/ai", aiRoutes);

// Handle unknown routes

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Global error handler

app.use((err, req, res, next) => {
  console.error(err.message);

  const statusCode =
    err.name === "ValidationError" || err.name === "CastError"
      ? 400
      : err.statusCode || err.status || 500;

  res.status(statusCode).json({
    success: false,
    message: statusCode >= 500 ? "Internal server error" : err.message,
  });
});

export default app;
