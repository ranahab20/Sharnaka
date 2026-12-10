import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createTradeIn, getMyTradeIns } from "../api/tradeIn";
import { normalizeList } from "../api/normalize";
import { useAuthStore } from "../Store/auth-store";
import { qk } from "./query-keys";

// mutate({ description, size, condition, images: File[] }) or mutate(formData)
export const useCreateTradeIn = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createTradeIn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: qk.tradeIns });
    },
  });
};

// Older name, kept for existing imports.
export const useTradeIn = useCreateTradeIn;

// -> data: { items, meta }
export const useMyTradeIns = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({
    queryKey: qk.myTradeIns,
    queryFn: getMyTradeIns,
    select: normalizeList,
    enabled: isAuthenticated,
  });
};
