import { getDB } from "../config/db.js";
import { ApiError, asyncHandler } from "../middleware/errorHandler.js";
import {
  getOrCreatePet,
  savePet,
  logActivity,
  getActivityHistory,
  getUnlockedAchievementKeys,
  unlockAchievements,
} from "../services/petRepository.js";
import { onManualInteraction, xpForNextLevel } from "../services/petEngine.js";
import { checkNewAchievements, getAchievementDef } from "../services/achievementEngine.js";

const VALID_INTERACTIONS = ["pet", "feed", "play"];

export const getPet = asyncHandler(async (req, res) => {
  const pet = await getOrCreatePet(req.userId);
  res.json({ data: { ...pet, ...xpForNextLevel(pet) } });
});

export const interactWithPet = asyncHandler(async (req, res) => {
  const { type = "pet" } = req.body;
  if (!VALID_INTERACTIONS.includes(type)) {
    throw new ApiError(400, `type must be one of: ${VALID_INTERACTIONS.join(", ")}`);
  }

  const pet = await getOrCreatePet(req.userId);

  // Simple cooldown so users can't spam-click their way to max level.
  const COOLDOWN_MINUTES = 5;
  const minutesSinceUpdate = (Date.now() - new Date(pet.updatedAt).getTime()) / 60000;
  if (minutesSinceUpdate < COOLDOWN_MINUTES) {
    throw new ApiError(
      429,
      `Your pet needs a short rest. Try again in ${Math.ceil(
        COOLDOWN_MINUTES - minutesSinceUpdate,
      )} minute(s).`,
    );
  }

  onManualInteraction(pet, type);
  await savePet(req.userId, pet);
  await logActivity({ userId: req.userId, type: "interaction", meta: { interactionType: type } });

  res.json({ data: { ...pet, ...xpForNextLevel(pet) } });
});

export const getPetHistory = asyncHandler(async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 100, 500);
  const history = await getActivityHistory(req.userId, { limit });
  res.json({ data: history });
});

export const getAnalyticsSummary = asyncHandler(async (req, res) => {
  const db = await getDB();
  const tasks = db.data.tasks.filter((t) => t.userId === req.userId);
  const pet = await getOrCreatePet(req.userId);

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.completed).length;
  const pendingTasks = totalTasks - completedTasks;
  const completionRate = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  const byPriority = { low: 0, medium: 0, high: 0 };
  for (const t of tasks) {
    if (t.completed) byPriority[t.priority] = (byPriority[t.priority] || 0) + 1;
  }

  res.json({
    data: {
      totalTasks,
      completedTasks,
      pendingTasks,
      completionRate,
      streakCount: pet.streakCount,
      longestStreak: pet.longestStreak,
      petLevel: pet.level,
      petMood: pet.mood,
      completedByPriority: byPriority,
    },
  });
});

export const listAchievements = asyncHandler(async (req, res) => {
  const db = await getDB();
  const unlockedRows = db.data.achievements.filter((a) => a.userId === req.userId);

  const pet = await getOrCreatePet(req.userId);
  const completedCount = db.data.tasks.filter(
    (t) => t.userId === req.userId && t.completed,
  ).length;

  // Re-check in case something unlocked without a client ever calling GET /pet.
  const existingKeys = unlockedRows.map((a) => a.key);
  const newlyUnlocked = checkNewAchievements({ pet, completedCount, existingKeys });
  const created = await unlockAchievements(req.userId, newlyUnlocked);

  const allUnlocked = [...unlockedRows, ...created].map((row) => ({
    ...row,
    ...getAchievementDef(row.key),
  }));

  res.json({ data: allUnlocked });
});
