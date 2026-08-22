import { getDB } from "../config/db.js";
import { defaultPetState, applyIdleDecay } from "./petEngine.js";

/** Fetch (and lazily create) a user's pet, with idle decay already applied. */
export async function getOrCreatePet(userId) {
  const db = await getDB();

  if (!db.data.pets[userId]) {
    db.data.pets[userId] = defaultPetState();
    await db.write();
  }

  const pet = db.data.pets[userId];
  applyIdleDecay(pet);
  await db.write();

  return pet;
}

export async function savePet(userId, pet) {
  const db = await getDB();
  db.data.pets[userId] = pet;
  await db.write();
  return pet;
}

export async function logActivity({ userId, type, taskId = null, meta = {} }) {
  const db = await getDB();
  const entry = {
    id: crypto.randomUUID(),
    userId,
    type, // task_completed | task_missed | interaction | login
    taskId,
    meta,
    timestamp: new Date().toISOString(),
  };
  db.data.activityLogs.push(entry);
  await db.write();
  return entry;
}

export async function getActivityHistory(userId, { limit = 100 } = {}) {
  const db = await getDB();
  return db.data.activityLogs
    .filter((log) => log.userId === userId)
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .slice(0, limit);
}

export async function getUnlockedAchievementKeys(userId) {
  const db = await getDB();
  return db.data.achievements
    .filter((a) => a.userId === userId)
    .map((a) => a.key);
}

export async function unlockAchievements(userId, keys) {
  if (!keys.length) return [];
  const db = await getDB();
  const now = new Date().toISOString();
  const created = keys.map((key) => ({ userId, key, unlockedAt: now }));
  db.data.achievements.push(...created);
  await db.write();
  return created;
}
