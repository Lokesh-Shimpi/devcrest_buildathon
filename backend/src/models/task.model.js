import { ApiError } from "../middleware/errorHandler.js";

const VALID_PRIORITIES = ["low", "medium", "high"];
const VALID_DIFFICULTIES = ["easy", "medium", "hard"];

/**
 * Builds a clean task object from user input, matching the shape the
 * frontend (src/services/mockTasks.js) already expects:
 * { id, title, description, priority, difficulty, dueDate, completed, createdAt }
 */
export function buildTaskFromInput(input, existing = {}) {
  const title = (input.title ?? existing.title ?? "").trim();
  if (!title) {
    throw new ApiError(400, "Task title is required.");
  }

  const priority = input.priority ?? existing.priority ?? "medium";
  if (!VALID_PRIORITIES.includes(priority)) {
    throw new ApiError(400, `priority must be one of: ${VALID_PRIORITIES.join(", ")}`);
  }

  const difficulty = input.difficulty ?? existing.difficulty ?? "medium";
  if (!VALID_DIFFICULTIES.includes(difficulty)) {
    throw new ApiError(400, `difficulty must be one of: ${VALID_DIFFICULTIES.join(", ")}`);
  }

  return {
    ...existing,
    title,
    description: input.description ?? existing.description ?? "",
    priority,
    difficulty,
    dueDate: input.dueDate ?? existing.dueDate ?? null,
    completed:
      typeof input.completed === "boolean" ? input.completed : existing.completed ?? false,
  };
}
