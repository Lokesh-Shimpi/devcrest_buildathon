import { Router } from "express";
import {
  getPet,
  interactWithPet,
  getPetHistory,
  getAnalyticsSummary,
  listAchievements,
} from "../controllers/pet.controller.js";

const router = Router();

router.get("/", getPet);
router.post("/interact", interactWithPet);
router.get("/history", getPetHistory);

export const analyticsRouter = Router();
analyticsRouter.get("/summary", getAnalyticsSummary);

export const achievementsRouter = Router();
achievementsRouter.get("/", listAchievements);

export default router;
