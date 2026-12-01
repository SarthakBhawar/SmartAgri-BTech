import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Automatically attach JWT token to outgoing requests
api.interceptors.request.use(
  (config) => {
    try {
      const stored = localStorage.getItem("user");
      if (stored) {
        const user = JSON.parse(stored);
        if (user && user.token) {
          config.headers = config.headers || {};
          config.headers.Authorization = `Bearer ${user.token}`;
        }
      }
    } catch (e) {
      console.log("Error reading user token from storage", e);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to catch authorization errors gracefully
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      console.warn("Authorization header missing or expired:", error.response.data?.message);
    }
    return Promise.reject(error);
  }
);

export default api;
