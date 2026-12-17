import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5001/api",

  headers: {
    "Content-Type": "application/json",
  },

  timeout: 15000,
});

// Attach JWT to outgoing requests

api.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem("synctask_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },

  (error) => Promise.reject(error),
);

// Handle expired or invalid sessions

api.interceptors.response.use(
  (response) => response,

  (error) => {
    const isAuthRequest =
      error.config?.url?.startsWith("/auth/login") ||
      error.config?.url?.startsWith("/auth/register");

    if (error.response?.status === 401 && !isAuthRequest) {
      sessionStorage.removeItem("synctask_token");

      window.dispatchEvent(new Event("synctask:unauthorized"));
    }

    return Promise.reject(error);
  },
);

export default api;
