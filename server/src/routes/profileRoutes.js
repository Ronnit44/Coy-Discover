import { Router } from "express";
import { createProfileController } from "../controllers/profileController.js";

export function createProfileRoutes(db) {
  const router = Router();
  const controller = createProfileController(db);
  router.get("/feed", controller.getFeed);
  router.get("/matches", controller.getMatches);
  return router;
}
