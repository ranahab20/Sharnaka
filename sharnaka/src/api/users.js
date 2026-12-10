import api from "./axios";

// Current user (profile + wallet balance). All functions return the payload.

// -> { id, name, email, phone, address, role, walletBalance, ... }
export const getMe = () => api.get("/users/me");

// { name?, phone?, address? } -> updated user
export const updateMe = (data) => api.patch("/users/me", data);

// { currentPassword, newPassword }
export const changePassword = (data) => api.patch("/users/me/password", data);

// -> { walletBalance } (string decimal; use Number())
export const getWalletBalance = () => api.get("/users/me/wallet");

// Older names, kept for existing imports.
export const getProfile = getMe;
export const getWallet = getWalletBalance;
