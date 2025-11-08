/**
 * API Client - Axios instance with interceptors
 * Replaces Angular HTTP client
 */
import axios, { AxiosInstance, AxiosError } from "axios";
import { cookies } from "@/lib/utils/cookies";
import { useAuthStore } from "@/store/authStore";

// Create axios instance
// No baseURL - services specify full relative paths (/api0/* or /api1/*)
// Next.js rewrites will proxy these to external API endpoints
const apiClient: AxiosInstance = axios.create({
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 30000,
});

// Request interceptor - Add auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = cookies.get("cnsSsnUserToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle errors
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error: AxiosError) => {
    // Handle 401 - Unauthorized
    if (error.response?.status === 401) {
      // Clear auth cookies
      cookies.remove("cnsSsnUserToken");
      cookies.remove("cnsSsnUser");

      // Clear auth store (only on client side)
      if (typeof window !== "undefined") {
        useAuthStore.getState().logout();
        window.location.href = "/login";
      }
    }

    // Handle 500 - Server error
    if (error.response?.status === 500) {
      console.error("Server error:", error.response.data);
    }

    return Promise.reject(error);
  }
);

export default apiClient;

