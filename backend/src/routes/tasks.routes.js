import { Router } from "express";
import {
  listTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
  completeTask,
  sweepMissedTasks,
} from "../controllers/tasks.controller.js";

const router = Router();

router.get("/", listTasks);
router.post("/", createTask);
router.post("/sweep-missed", sweepMissedTasks);
router.get("/:id", getTask);
router.put("/:id", updateTask);
router.patch("/:id", updateTask);
router.delete("/:id", deleteTask);
router.post("/:id/complete", completeTask);

export default router;
