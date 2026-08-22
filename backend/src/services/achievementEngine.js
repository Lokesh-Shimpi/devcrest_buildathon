/**
 * Achievement definitions + the function that checks which ones a user
 * has newly unlocked. Kept data-driven so adding a new achievement is a
 * one-line addition to ACHIEVEMENT_DEFS, no other code changes needed.
 */

export const ACHIEVEMENT_DEFS = [
  {
    key: "first_task",
    title: "First Steps",
    description: "Complete your first task.",
    check: ({ completedCount }) => completedCount >= 1,
  },
  {
    key: "streak_3",
    title: "On a Roll",
    description: "Reach a 3-day completion streak.",
    check: ({ pet }) => pet.streakCount >= 3,
  },
  {
    key: "streak_7",
    title: "Habit Formed",
    description: "Reach a 7-day completion streak.",
    check: ({ pet }) => pet.streakCount >= 7,
  },
  {
    key: "level_5",
    title: "Growing Strong",
    description: "Reach level 5 with your pet.",
    check: ({ pet }) => pet.level >= 5,
  },
  {
    key: "level_10",
    title: "Legendary Companion",
    description: "Reach level 10 with your pet.",
    check: ({ pet }) => pet.level >= 10,
  },
  {
    key: "tasks_25",
    title: "Task Crusher",
    description: "Complete 25 tasks in total.",
    check: ({ completedCount }) => completedCount >= 25,
  },
];

/**
 * Returns the list of newly-unlocked achievement keys (ones that pass their
 * check but aren't already in `existingKeys`).
 */
export function checkNewAchievements({ pet, completedCount, existingKeys }) {
  const unlocked = [];

  for (const def of ACHIEVEMENT_DEFS) {
    if (existingKeys.includes(def.key)) continue;
    if (def.check({ pet, completedCount })) {
      unlocked.push(def.key);
    }
  }

  return unlocked;
}

export function getAchievementDef(key) {
  return ACHIEVEMENT_DEFS.find((a) => a.key === key);
}
