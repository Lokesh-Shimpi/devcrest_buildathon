export function getApiBaseUrl() {
  let url =
    localStorage.getItem("custom_api_url") ||
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:5000/api";

  url = url.trim();
  // Strip trailing slash if present
  if (url.endsWith("/")) {
    url = url.slice(0, -1);
  }

  // Ensure /api path suffix if missing and not a full endpoint
  if (!url.endsWith("/api") && !url.includes("/api/")) {
    url = `${url}/api`;
  }

  return url;
}

export function setCustomApiUrl(url) {
  if (!url) {
    localStorage.removeItem("custom_api_url");
  } else {
    localStorage.setItem("custom_api_url", url.trim());
  }
}
