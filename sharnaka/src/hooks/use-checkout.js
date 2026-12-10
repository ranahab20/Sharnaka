import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { confirmCheckout, createCheckout, getCheckout, getMyCheckouts } from "../api/checkout";
import { normalizeList } from "../api/normalize";
import { useAuthStore } from "../Store/auth-store";
import { qk } from "./query-keys";

// mutate({ deliveryAreaId?, recipientName?, deliveryPhone?, detailedAddress?, preferredDeliveryTime? })
// -> checkout (PENDING). The backend empties the cart.
export const useCreateCheckout = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createCheckout,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: qk.cart });
      queryClient.invalidateQueries({ queryKey: qk.checkouts });
    },
  });
};

// mutate(checkoutId) -> { alreadyPaid, checkout }. Pays from the wallet.
// On "Insufficient wallet balance" use isInsufficientBalanceError(error).
export const useConfirmCheckout = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: confirmCheckout,
    onSettled: () => {
      [
        qk.cart,
        qk.checkouts,
        qk.wallet,
        qk.profile,
        qk.subscriptions,
        qk.rentals,
        qk.purchases,
        qk.boxes,
        qk.catalog,
        ["wallet", "transactions"],
      ].forEach((queryKey) => queryClient.invalidateQueries({ queryKey }));
    },
  });
};

// -> data: checkout
export const useCheckout = (checkoutId) =>
  useQuery({
    queryKey: qk.checkout(checkoutId),
    queryFn: () => getCheckout(checkoutId),
    enabled: Boolean(checkoutId),
  });

// -> data: { items, meta }
export const useMyCheckouts = (params = {}) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({
    queryKey: qk.myCheckouts(params),
    queryFn: () => getMyCheckouts(params),
    select: normalizeList,
    placeholderData: keepPreviousData,
    enabled: isAuthenticated,
  });
};
