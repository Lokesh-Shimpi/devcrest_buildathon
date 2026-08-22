import express from "express";
import cors from "cors";
import morgan from "morgan";

import { currentUser } from "./middleware/currentUser.js";
import { notFoundHandler, errorHandler } from "./middleware/errorHandler.js";

import taskRoutes from "./routes/tasks.routes.js";
import petRoutes, { analyticsRouter, achievementsRouter } from "./routes/pet.routes.js";

export function createApp() {
  const app = express();

  const clientOrigin = process.env.CLIENT_ORIGIN || "*";
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || clientOrigin === "*") return callback(null, true);
        const allowedOrigins = clientOrigin.split(",").map((o) => o.trim());
        if (allowedOrigins.includes(origin) || allowedOrigins.includes("*")) {
          return callback(null, true);
        }
        return callback(null, true); // Allow request for hackathon deployment flexibility
      },
      credentials: true,
    })
  );
  app.use(express.json());
  app.use(morgan("dev"));
  app.use(currentUser);

  app.get("/", (req, res) => {
    res.json({
      message: "🐾 Productivity Pet API Backend is Running!",
      status: "online",
      healthCheck: "/api/health",
      timestamp: new Date().toISOString(),
    });
  });

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  app.use("/api/tasks", taskRoutes);
  app.use("/api/pet", petRoutes);
  app.use("/api/analytics", analyticsRouter);
  app.use("/api/achievements", achievementsRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
