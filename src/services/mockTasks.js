let tasks = [
  {
    id: "1",
    title: "Complete React CRUD",
    description: "Build create, read, update and delete functionality.",
    priority: "high",
    difficulty: "hard",
    dueDate: "2026-08-25",
    completed: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: "2",
    title: "Practice DSA",
    description: "Solve 3 array problems.",
    priority: "medium",
    difficulty: "medium",
    dueDate: "2026-08-24",
    completed: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: "3",
    title: "Read documentation",
    description: "Read React documentation for useEffect.",
    priority: "low",
    difficulty: "easy",
    dueDate: "2026-08-26",
    completed: true,
    createdAt: new Date().toISOString(),
  },
];

const delay = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms));

export const mockTaskApi = {
  async getTasks() {
    await delay();

    return [...tasks];
  },

  async createTask(task) {
    await delay();

    const newTask = {
      ...task,
      id: crypto.randomUUID(),
      completed: false,
      createdAt: new Date().toISOString(),
    };

    tasks = [newTask, ...tasks];

    return newTask;
  },

  async updateTask(id, updatedTask) {
    await delay();

    tasks = tasks.map((task) =>
      task.id === id
        ? {
            ...task,
            ...updatedTask,
          }
        : task,
    );

    return tasks.find((task) => task.id === id);
  },

  async deleteTask(id) {
    await delay();

    tasks = tasks.filter((task) => task.id !== id);

    return true;
  },

  async toggleTask(id) {
    await delay();

    tasks = tasks.map((task) =>
      task.id === id
        ? {
            ...task,
            completed: !task.completed,
          }
        : task,
    );

    return tasks.find((task) => task.id === id);
  },
};
