import axios from "axios";

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5001";

const API = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  timeout: 60000,
});

// Automatically inject JWT token into all outgoing requests if present
API.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    // If uploading FormData, delete Content-Type so browser sets correct boundary
    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    }
  } catch (err) {
    console.warn("Could not read token from localStorage", err);
  }
  return config;
});

export default API;
