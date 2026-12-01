import express from "express";
import cors from "cors";
import { createProfileRoutes } from "./routes/profileRoutes.js";
import { createSwipeRoutes } from "./routes/swipeRoutes.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";

export function createApp(db) {
  const app = express();
  app.use(cors());
  app.use(express.json({ limit: "10kb" }));
  app.get("/health", (_request, response) => response.json({ status: "ok" }));
  app.use(createProfileRoutes(db));
  app.use(createSwipeRoutes(db));
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
