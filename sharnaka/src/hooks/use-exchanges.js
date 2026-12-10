import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { cancelExchange, createExchange, getExchange, getMyExchanges } from "../api/exchanges";
import { normalizeList } from "../api/normalize";
import { useAuthStore } from "../Store/auth-store";
import { qk } from "./query-keys";

// -> data: { items, meta }
export const useMyExchanges = (params = {}) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({
    queryKey: qk.myExchanges(params),
    queryFn: () => getMyExchanges(params),
    select: normalizeList,
    enabled: isAuthenticated,
  });
};

// -> data: exchange
export const useExchange = (exchangeId) =>
  useQuery({
    queryKey: qk.exchange(exchangeId),
    queryFn: () => getExchange(exchangeId),
    enabled: Boolean(exchangeId),
  });

function useExchangeMutation(mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: qk.exchanges });
      queryClient.invalidateQueries({ queryKey: qk.boxes });
    },
  });
}

// mutate({ subscriptionId, oldBoxId, reason })
export const useCreateExchange = () => useExchangeMutation(createExchange);

// mutate(exchangeId)
export const useCancelExchange = () => useExchangeMutation(cancelExchange);
