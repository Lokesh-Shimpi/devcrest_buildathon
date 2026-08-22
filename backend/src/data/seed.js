import { v4 as uuidv4 } from "uuid";
import { getDB } from "../config/db.js";
import { DEMO_USER_ID } from "../middleware/currentUser.js";
import { defaultPetState } from "../services/petEngine.js";

async function seed() {
  const db = await getDB();

  db.data.tasks = db.data.tasks.filter((t) => t.userId !== DEMO_USER_ID);

  const now = new Date();
  const inDays = (n) => new Date(now.getTime() + n * 86400000).toISOString();

  const sampleTasks = [
    {
      title: "Complete React CRUD",
      description: "Build create, read, update and delete functionality.",
      priority: "high",
      difficulty: "hard",
      dueDate: inDays(2),
      completed: false,
    },
    {
      title: "Practice DSA",
      description: "Solve 3 array problems.",
      priority: "medium",
      difficulty: "medium",
      dueDate: inDays(1),
      completed: false,
    },
    {
      title: "Read documentation",
      description: "Read React documentation for useEffect.",
      priority: "low",
      difficulty: "easy",
      dueDate: inDays(3),
      completed: true,
    },
  ].map((t) => ({
    id: uuidv4(),
    userId: DEMO_USER_ID,
    createdAt: now.toISOString(),
    ...t,
  }));

  db.data.tasks.push(...sampleTasks);

  if (!db.data.pets[DEMO_USER_ID]) {
    db.data.pets[DEMO_USER_ID] = defaultPetState();
  }

  await db.write();
  console.log(`Seeded ${sampleTasks.length} tasks for user "${DEMO_USER_ID}".`);
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
