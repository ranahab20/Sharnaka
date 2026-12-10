import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getMyPurchases, getPurchase } from "../api/purchases";
import { normalizeList } from "../api/normalize";
import { useAuthStore } from "../Store/auth-store";
import { qk } from "./query-keys";

// params: { page, limit, status } -> data: { items, meta }
export const useMyPurchases = (params = {}) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({
    queryKey: qk.myPurchases(params),
    queryFn: () => getMyPurchases(params),
    select: normalizeList,
    placeholderData: keepPreviousData,
    enabled: isAuthenticated,
  });
};

// -> data: purchase
export const usePurchase = (purchaseId) =>
  useQuery({
    queryKey: qk.purchase(purchaseId),
    queryFn: () => getPurchase(purchaseId),
    enabled: Boolean(purchaseId),
  });
