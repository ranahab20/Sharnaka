import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getWalletBalance } from "../api/users";
import { getWalletTransactions } from "../api/wallet";
import { topUpWallet } from "../api/payments";
import { normalizeList } from "../api/normalize";
import { useAuthStore } from "../Store/auth-store";
import { qk } from "./query-keys";

// -> data: { walletBalance } (string; use Number())
export const useWallet = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({
    queryKey: qk.wallet,
    queryFn: getWalletBalance,
    enabled: isAuthenticated,
  });
};

// params: { page, limit, type } -> data: { items, meta }
export const useWalletTransactions = (params = {}) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({
    queryKey: qk.walletTransactions(params),
    queryFn: () => getWalletTransactions(params),
    select: normalizeList,
    placeholderData: keepPreviousData,
    enabled: isAuthenticated,
  });
};

// mutate(amount) or mutate({ amount, idempotencyKey }).
// Creates the mock top-up and confirms it, then refreshes balance and history.
export const useTopUpWallet = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: topUpWallet,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: qk.wallet });
      queryClient.invalidateQueries({ queryKey: qk.profile });
    },
  });
};
