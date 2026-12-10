import api from "./axios";

// All functions return the payload (see ./axios.js).

// { identifier (email or phone), password } -> { user, accessToken, refreshToken }
export const login = (credentials) => api.post("/auth/login", credentials);

// { name, email, phone, address?, password, confirmPassword } -> { user, accessToken, refreshToken }
export const register = (data) => api.post("/auth/register", data);

// refreshToken -> { accessToken, refreshToken }. The axios layer refreshes by itself;
// this is here for completeness.
export const refresh = (refreshToken) => api.post("/auth/refresh", { refreshToken });

export const logoutAll = () => api.post("/auth/logout-all");
export const logoutOthers = () => api.post("/auth/logout-others");

// Older names, kept for existing imports.
export const loginUser = login;
export const registerUser = register;
export const refreshAccessToken = refresh;
