/**
 * API Configuration
 */

// Backend API URL
export const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8000";

// API Endpoints
export const ENDPOINTS = {
  // Auth
  LOGIN: "/auth/login",
  REGISTER: "/auth/register",
  ME: "/auth/me",
  LOGOUT: "/auth/logout",

  // Movies
  MOVIES: "/movies",
  MOVIE: (id) => `/movies/${id}`,
  EXTRACT: (id) => `/movies/${id}/extract`,

  // Extraction
  EXTRACT_URL: "/extract",
  EXTRACT_INFO: "/extract/info", // FAST - movie info only
};

// Token storage key
export const TOKEN_KEY = "moviehub_token";
export const USER_KEY = "moviehub_user";
