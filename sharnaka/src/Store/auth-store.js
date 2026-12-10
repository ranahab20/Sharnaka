import { create } from "zustand";
import {
  readSession,
  writeSession,
  logout as clearStoredSession,
} from "../utils/token-storage";
import { queryClient } from "../lib/query-client";

function derive({ user, accessToken, refreshToken }) {
  return {
    user: user ?? null,
    accessToken: accessToken ?? null,
    refreshToken: refreshToken ?? null,
    isAuthenticated: Boolean(accessToken && user),
    isAdmin: Boolean(accessToken && user?.role === "ADMIN"),
  };
}

// Session state. Starts synchronously from localStorage, so a reload does not
// flash a redirect. Components: `const user = useAuthStore((s) => s.user)`.
// Non-React code: `useAuthStore.getState()`.
export const useAuthStore = create((set, get) => ({
  ...derive(readSession()),

  // After login or register: { user, accessToken, refreshToken }.
  setSession: ({ user, accessToken, refreshToken }) => {
    writeSession({ user, accessToken, refreshToken });
    set(derive({ user, accessToken, refreshToken }));
  },

  // After a token refresh. Keeps the user.
  setTokens: ({ accessToken, refreshToken }) => {
    const next = {
      user: get().user,
      accessToken,
      refreshToken: refreshToken ?? get().refreshToken,
    };
    writeSession(next);
    set(derive(next));
  },

  // After a profile update (name, phone, address).
  setUser: (user) => {
    const next = { ...get(), user: { ...get().user, ...user } };
    writeSession({ user: next.user });
    set(derive(next));
  },

  // Clears tokens, user and every cached query (cart, profile, ...).
  logout: () => {
    clearStoredSession();
    queryClient.clear();
    set(derive({}));
  },
}));

// Selectors
export const selectUser = (state) => state.user;
export const selectIsAuthenticated = (state) => state.isAuthenticated;
export const selectIsAdmin = (state) => state.isAdmin;
