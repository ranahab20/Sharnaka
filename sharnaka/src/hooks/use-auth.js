import { useMutation } from "@tanstack/react-query";
import { login, register } from "../api/auth";
import { useAuthStore } from "../Store/auth-store";

function storeSession(payload) {
  if (payload?.accessToken && payload?.user) {
    useAuthStore.getState().setSession({
      user: payload.user,
      accessToken: payload.accessToken,
      refreshToken: payload.refreshToken,
    });
  }
}

// mutate({ identifier, password }). On success the session is stored;
// onSuccess receives { user, accessToken, refreshToken }.
export const useLogin = () =>
  useMutation({
    mutationFn: login,
    onSuccess: storeSession,
  });

// mutate({ name, email, phone, address?, password, confirmPassword }).
// Stores both tokens and the user, like login.
export const useRegister = () =>
  useMutation({
    mutationFn: register,
    onSuccess: storeSession,
  });

// Returns a function that clears the session and every cached query.
export const useLogout = () => useAuthStore((state) => state.logout);
