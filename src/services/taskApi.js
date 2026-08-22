import { mockTaskApi } from "./mockTasks";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";
const USE_MOCK = true;

async function request(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    let errorMessage = "Something went wrong";

    try {
      const errorData = await response.json();

      errorMessage = errorData.message || errorData.error || errorMessage;
    } catch {
      // Response wasn't JSON
    }

    throw new Error(errorMessage);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export const taskApi = {
  async getTasks() {
    if (USE_MOCK) {
      return mockTaskApi.getTasks();
    }

    const data = await request("/tasks");

    // Supports:
    // [task1, task2]
    // OR
    // { tasks: [...] }
    // OR
    // { data: [...] }

    if (Array.isArray(data)) {
      return data;
    }

    if (Array.isArray(data.tasks)) {
      return data.tasks;
    }

    if (Array.isArray(data.data)) {
      return data.data;
    }

    return [];
  },

  async createTask(task) {
    if (USE_MOCK) {
      return mockTaskApi.createTask(task);
    }

    const data = await request("/tasks", {
      method: "POST",
      body: JSON.stringify(task),
    });

    return data.task || data.data || data;
  },

  async updateTask(id, task) {
    if (USE_MOCK) {
      return mockTaskApi.updateTask(id, task);
    }

    const data = await request(`/tasks/${id}`, {
      method: "PUT",
      body: JSON.stringify(task),
    });

    return data.task || data.data || data;
  },

  async deleteTask(id) {
    if (USE_MOCK) {
      return mockTaskApi.deleteTask(id);
    }

    await request(`/tasks/${id}`, {
      method: "DELETE",
    });

    return true;
  },

  async toggleTask(id, completed) {
    if (USE_MOCK) {
      return mockTaskApi.toggleTask(id);
    }

    const data = await request(`/tasks/${id}`, {
      method: "PUT",
      body: JSON.stringify({
        completed,
      }),
    });

    return data.task || data.data || data;
  },
};
