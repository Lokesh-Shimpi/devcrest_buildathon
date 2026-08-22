import { v4 as uuidv4 } from "uuid";
import { getDB } from "../config/db.js";
import { buildTaskFromInput } from "../models/task.model.js";
import { ApiError, asyncHandler } from "../middleware/errorHandler.js";
import {
  getOrCreatePet,
  savePet,
  logActivity,
  getUnlockedAchievementKeys,
  unlockAchievements,
} from "../services/petRepository.js";
import { onTaskCompleted, onTaskMissed } from "../services/petEngine.js";
import { checkNewAchievements } from "../services/achievementEngine.js";

function getUserTasks(db, userId) {
  return db.data.tasks.filter((t) => t.userId === userId);
}

/** Runs the full pet-update pipeline whenever a task flips to completed. */
async function handleTaskCompletion(userId, task) {
  const pet = await getOrCreatePet(userId);
  const { xpGain } = onTaskCompleted(pet, task);
  await savePet(userId, pet);

  await logActivity({
    userId,
    type: "task_completed",
    taskId: task.id,
    meta: { xpGain, priority: task.priority, difficulty: task.difficulty },
  });

  const db = await getDB();
  const completedCount = getUserTasks(db, userId).filter((t) => t.completed).length;
  const existingKeys = await getUnlockedAchievementKeys(userId);
  const newlyUnlocked = checkNewAchievements({ pet, completedCount, existingKeys });
  await unlockAchievements(userId, newlyUnlocked);

  return { pet, xpGain, newlyUnlocked };
}

async function handleTaskMissed(userId, task) {
  const pet = await getOrCreatePet(userId);
  onTaskMissed(pet);
  await savePet(userId, pet);
  await logActivity({ userId, type: "task_missed", taskId: task.id });
  return pet;
}

export const listTasks = asyncHandler(async (req, res) => {
  const db = await getDB();
  const tasks = getUserTasks(db, req.userId).sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
  );
  res.json({ data: tasks });
});

export const getTask = asyncHandler(async (req, res) => {
  const db = await getDB();
  const task = db.data.tasks.find((t) => t.id === req.params.id && t.userId === req.userId);
  if (!task) throw new ApiError(404, "Task not found.");
  res.json({ data: task });
});

export const createTask = asyncHandler(async (req, res) => {
  const db = await getDB();
  const shaped = buildTaskFromInput(req.body);

  const task = {
    id: uuidv4(),
    userId: req.userId,
    ...shaped,
    createdAt: new Date().toISOString(),
  };

  db.data.tasks.unshift(task);
  await db.write();

  // Ensure the pet exists so the frontend can fetch it immediately.
  await getOrCreatePet(req.userId);

  res.status(201).json({ data: task });
});

export const updateTask = asyncHandler(async (req, res) => {
  const db = await getDB();
  const index = db.data.tasks.findIndex(
    (t) => t.id === req.params.id && t.userId === req.userId,
  );
  if (index === -1) throw new ApiError(404, "Task not found.");

  const existing = db.data.tasks[index];
  const wasCompleted = existing.completed;
  const shaped = buildTaskFromInput(req.body, existing);

  const updated = { ...existing, ...shaped, id: existing.id, userId: existing.userId };
  db.data.tasks[index] = updated;
  await db.write();

  let petUpdate = null;
  if (!wasCompleted && updated.completed) {
    petUpdate = await handleTaskCompletion(req.userId, updated);
  } else if (wasCompleted && !updated.completed) {
    // Un-completing a task doesn't punish the pet, just logs it.
    await logActivity({ userId: req.userId, type: "task_reopened", taskId: updated.id });
  }

  res.json({ data: updated, pet: petUpdate?.pet, newlyUnlocked: petUpdate?.newlyUnlocked ?? [] });
});

export const deleteTask = asyncHandler(async (req, res) => {
  const db = await getDB();
  const index = db.data.tasks.findIndex(
    (t) => t.id === req.params.id && t.userId === req.userId,
  );
  if (index === -1) throw new ApiError(404, "Task not found.");

  db.data.tasks.splice(index, 1);
  await db.write();

  res.status(204).send();
});

/** Dedicated "mark complete" endpoint — same effect as PUT {completed:true}. */
export const completeTask = asyncHandler(async (req, res) => {
  const db = await getDB();
  const index = db.data.tasks.findIndex(
    (t) => t.id === req.params.id && t.userId === req.userId,
  );
  if (index === -1) throw new ApiError(404, "Task not found.");

  const task = db.data.tasks[index];
  if (task.completed) {
    return res.json({ data: task, pet: null, newlyUnlocked: [] });
  }

  task.completed = true;
  db.data.tasks[index] = task;
  await db.write();

  const petUpdate = await handleTaskCompletion(req.userId, task);

  res.json({ data: task, pet: petUpdate.pet, newlyUnlocked: petUpdate.newlyUnlocked });
});

/** Sweeps overdue, incomplete tasks and applies the "missed" penalty once each. */
export const sweepMissedTasks = asyncHandler(async (req, res) => {
  const db = await getDB();
  const now = new Date();
  const candidates = getUserTasks(db, req.userId).filter(
    (t) => !t.completed && !t.missedPenaltyApplied && t.dueDate && new Date(t.dueDate) < now,
  );

  let pet = null;
  for (const task of candidates) {
    task.missedPenaltyApplied = true;
    pet = await handleTaskMissed(req.userId, task);
  }
  await db.write();

  res.json({ data: { sweptCount: candidates.length }, pet });
});
