// The only place that reads the API location.
// Set VITE_API_URL in .env (see .env.example). Default: the local backend.
const rawApiUrl = import.meta.env.VITE_API_URL || "http://localhost:3100/api";

// Base URL for every API call, without a trailing slash.
export const API_URL = rawApiUrl.replace(/\/+$/, "");

// Origin that serves uploaded files (/uploads/...): API_URL without the /api suffix.
export const ASSET_ORIGIN = API_URL.replace(/\/api$/, "");
