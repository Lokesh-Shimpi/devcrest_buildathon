import { getApiBaseUrl } from "./config";

async function request(endpoint, options = {}) {
  const baseUrl = getApiBaseUrl();
  const response = await fetch(`${baseUrl}${endpoint}`, {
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

  return response.json();
}

export const petApi = {
  async getPet() {
    const res = await request("/pet");
    return res.data;
  },

  async interact(type = "pet") {
    const res = await request("/pet/interact", {
      method: "POST",
      body: JSON.stringify({ type }),
    });
    return res.data;
  },

  async getHistory(limit = 50) {
    const res = await request(`/pet/history?limit=${limit}`);
    return res.data || [];
  },

  async getAnalytics() {
    const res = await request("/analytics/summary");
    return res.data;
  },

  async getAchievements() {
    const res = await request("/achievements");
    return res.data || [];
  },
};
