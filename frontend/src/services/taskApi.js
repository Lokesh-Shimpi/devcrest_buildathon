import { mockTaskApi } from "./mockTasks";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";
const USE_MOCK = false;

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

    const res = await request("/tasks");

    if (Array.isArray(res)) return res;
    if (Array.isArray(res?.tasks)) return res.tasks;
    if (Array.isArray(res?.data)) return res.data;

    return [];
  },

  async createTask(task) {
    if (USE_MOCK) {
      return mockTaskApi.createTask(task);
    }

    const res = await request("/tasks", {
      method: "POST",
      body: JSON.stringify(task),
    });

    return res.data || res.task || res;
  },

  async updateTask(id, task) {
    if (USE_MOCK) {
      return mockTaskApi.updateTask(id, task);
    }

    const res = await request(`/tasks/${id}`, {
      method: "PUT",
      body: JSON.stringify(task),
    });

    return res;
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

    if (completed) {
      // Dedicated complete endpoint that triggers pet update
      const res = await request(`/tasks/${id}/complete`, {
        method: "POST",
      });
      return res;
    } else {
      const res = await request(`/tasks/${id}`, {
        method: "PUT",
        body: JSON.stringify({ completed: false }),
      });
      return res;
    }
  },

  async sweepMissedTasks() {
    if (USE_MOCK) return null;
    const res = await request("/tasks/sweep-missed", {
      method: "POST",
    });
    return res;
  },
};

