import { Router } from "express";
import { createSwipeController } from "../controllers/swipeController.js";

export function createSwipeRoutes(db) {
  const router = Router();
  router.post("/swipe", createSwipeController(db));
  return router;
}
