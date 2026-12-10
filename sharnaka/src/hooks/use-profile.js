import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { changePassword, getMe, updateMe } from "../api/users";
import { useAuthStore } from "../Store/auth-store";
import { qk } from "./query-keys";

// -> data: user { id, name, email, phone, address, role, walletBalance, ... }
export const useProfile = (options = {}) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({
    queryKey: qk.profile,
    queryFn: getMe,
    enabled: isAuthenticated && (options.enabled ?? true),
  });
};

// mutate({ name?, phone?, address? })
export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateMe,
    onSuccess: (user) => {
      if (user) useAuthStore.getState().setUser(user);
      queryClient.invalidateQueries({ queryKey: qk.profile });
    },
  });
};

// mutate({ currentPassword, newPassword })
export const useChangePassword = () => useMutation({ mutationFn: changePassword });

// Wallet hooks used to live here; re-exported for existing imports.
export { useWallet, useTopUpWallet } from "./use-wallet";
