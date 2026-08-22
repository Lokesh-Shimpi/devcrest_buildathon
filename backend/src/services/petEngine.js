/**
 * Pet Engine
 * ----------
 * All the "productivity pet" logic lives here in one place, so the rest of
 * the app never has to guess how mood/energy/xp/streak are derived.
 *
 * Design (kept intentionally simple for a 6-hour build):
 *  - XP goes up when a task is completed (more for higher priority/difficulty).
 *  - Energy goes up on completion, decays over idle time, drops on missed tasks.
 *  - Streak counts consecutive days with at least one on-time completion.
 *  - Mood is a pure function of energy + streak + idle time.
 *  - Level is a pure function of total XP.
 */

const ENERGY_MAX = 100;
const ENERGY_MIN = 0;

// Energy points lost per hour of inactivity, applied lazily whenever the
// pet is read (no cron job needed for a hackathon build).
const IDLE_DECAY_PER_HOUR = 1.5;
const IDLE_HOURS_BEFORE_DECAY = 6; // grace period before the pet starts drooping
const SLEEP_AFTER_HOURS = 24; // pet falls asleep after this long with no activity

const XP_TABLE = {
  priority: { low: 5, medium: 10, high: 15 },
  difficulty: { easy: 5, medium: 10, hard: 15 },
};

const LEVEL_XP_STEP = 100; // xp needed per level, flat curve for simplicity

export function defaultPetState() {
  const now = new Date().toISOString();
  return {
    energy: 70,
    mood: "neutral",
    xp: 0,
    level: 1,
    streakCount: 0,
    longestStreak: 0,
    lastActiveAt: now,
    lastCompletedDate: null, // yyyy-mm-dd, used for streak calculation
    evolutionStage: "egg",
    createdAt: now,
    updatedAt: now,
  };
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function hoursBetween(a, b) {
  return Math.abs(new Date(b) - new Date(a)) / (1000 * 60 * 60);
}

function todayStr(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

function isYesterday(dateStr, referenceStr) {
  const d = new Date(dateStr);
  const ref = new Date(referenceStr);
  const diffDays = Math.round((ref - d) / (1000 * 60 * 60 * 24));
  return diffDays === 1;
}

/** Apply passive idle decay based on time elapsed since lastActiveAt. */
export function applyIdleDecay(pet) {
  const now = new Date();
  const hoursIdle = hoursBetween(pet.lastActiveAt, now);

  if (hoursIdle > IDLE_HOURS_BEFORE_DECAY) {
    const decayableHours = hoursIdle - IDLE_HOURS_BEFORE_DECAY;
    const decay = decayableHours * IDLE_DECAY_PER_HOUR;
    pet.energy = clamp(pet.energy - decay, ENERGY_MIN, ENERGY_MAX);
  }

  pet.mood = deriveMood(pet, hoursIdle);
  pet.evolutionStage = deriveEvolutionStage(pet.level);
  pet.updatedAt = now.toISOString();

  return pet;
}

export function deriveMood(pet, hoursIdle = 0) {
  if (hoursIdle >= SLEEP_AFTER_HOURS) return "sleeping";
  if (pet.energy >= 75 && pet.streakCount >= 3) return "excited";
  if (pet.energy >= 60) return "happy";
  if (pet.energy >= 30) return "neutral";
  if (pet.energy > 0) return "sad";
  return "exhausted";
}

export function deriveLevel(xp) {
  return Math.max(1, Math.floor(xp / LEVEL_XP_STEP) + 1);
}

export function deriveEvolutionStage(level) {
  if (level >= 10) return "legendary";
  if (level >= 6) return "adult";
  if (level >= 3) return "child";
  return "egg";
}

/**
 * Called when a task is marked complete.
 * Mutates and returns the pet state.
 */
export function onTaskCompleted(pet, task) {
  const now = new Date();
  const today = todayStr(now);

  const priorityXp = XP_TABLE.priority[task.priority] ?? XP_TABLE.priority.medium;
  const difficultyXp = XP_TABLE.difficulty[task.difficulty] ?? XP_TABLE.difficulty.medium;
  let xpGain = priorityXp + difficultyXp;

  const wasOnTime = !task.dueDate || new Date(task.dueDate) >= now;
  if (wasOnTime) xpGain += 5;

  pet.xp += xpGain;
  pet.energy = clamp(pet.energy + 12, ENERGY_MIN, ENERGY_MAX);

  // Streak logic: only advances once per calendar day, only for on-time work.
  if (wasOnTime && pet.lastCompletedDate !== today) {
    if (pet.lastCompletedDate && isYesterday(pet.lastCompletedDate, today)) {
      pet.streakCount += 1;
    } else {
      pet.streakCount = 1;
    }
    pet.lastCompletedDate = today;
    pet.longestStreak = Math.max(pet.longestStreak, pet.streakCount);
  }

  pet.level = deriveLevel(pet.xp);
  pet.evolutionStage = deriveEvolutionStage(pet.level);
  pet.lastActiveAt = now.toISOString();
  pet.mood = deriveMood(pet, 0);
  pet.updatedAt = now.toISOString();

  return { pet, xpGain };
}

/** Called when a task's due date passes without completion. */
export function onTaskMissed(pet) {
  const now = new Date();
  pet.energy = clamp(pet.energy - 15, ENERGY_MIN, ENERGY_MAX);
  pet.streakCount = 0;
  pet.mood = deriveMood(pet, 0);
  pet.updatedAt = now.toISOString();
  return pet;
}

/** Called for a lightweight "pet the pet" / "feed the pet" interaction. */
export function onManualInteraction(pet, type = "pet") {
  const now = new Date();
  const boosts = { pet: 3, feed: 6, play: 8 };
  const boost = boosts[type] ?? 3;

  pet.energy = clamp(pet.energy + boost, ENERGY_MIN, ENERGY_MAX);
  pet.xp += 1;
  pet.level = deriveLevel(pet.xp);
  pet.evolutionStage = deriveEvolutionStage(pet.level);
  pet.lastActiveAt = now.toISOString();
  pet.mood = deriveMood(pet, 0);
  pet.updatedAt = now.toISOString();

  return pet;
}

export function xpForNextLevel(pet) {
  const currentLevelFloor = (pet.level - 1) * LEVEL_XP_STEP;
  const nextLevelFloor = pet.level * LEVEL_XP_STEP;
  return {
    xpIntoLevel: pet.xp - currentLevelFloor,
    xpNeededForLevel: LEVEL_XP_STEP,
    xpToNextLevel: nextLevelFloor - pet.xp,
  };
}
