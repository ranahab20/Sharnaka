import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  addPurchaseToCart,
  addRentalToCart,
  addSubscriptionToCart,
  addToCart,
  getCart,
  removeCartItem,
} from "../api/cart";
import { useAuthStore } from "../Store/auth-store";
import { qk } from "./query-keys";

// Backend cart. Only runs for logged-in users (anonymous visitors get no request).
// -> data: { id, items, totalItems, total }
export const useCart = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({
    queryKey: qk.cart,
    queryFn: getCart,
    enabled: isAuthenticated,
  });
};

// Number of items in the cart (0 when logged out or loading).
export const useCartCount = () => {
  const { data } = useCart();
  return Number(data?.totalItems ?? data?.items?.length ?? 0);
};

function useCartMutation(mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: qk.cart });
    },
  });
}

// mutate({ type, clothingItemId?, startDate?, endDate?, planId?, childId? })
export const useAddToCart = () => useCartMutation(addToCart);

// mutate(clothingItemId)
export const useAddPurchaseToCart = () => useCartMutation(addPurchaseToCart);

// mutate({ clothingItemId, startDate, endDate })
export const useAddRentalToCart = () => useCartMutation(addRentalToCart);

// mutate({ planId, childId })
export const useAddSubscriptionToCart = () => useCartMutation(addSubscriptionToCart);

// mutate(cartItemId)
export const useRemoveCartItem = () => useCartMutation(removeCartItem);
