import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  confirmBoxReceipt,
  getBox,
  getBoxShippingStatus,
  getMyBoxes,
  requestPickup,
  updateBoxItems,
} from "../api/boxes";
import { normalizeList } from "../api/normalize";
import { useAuthStore } from "../Store/auth-store";
import { qk } from "./query-keys";

// params: { page, limit, status } -> data: { items, meta }
export const useMyBoxes = (params = {}) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({
    queryKey: qk.myBoxes(params),
    queryFn: () => getMyBoxes(params),
    select: normalizeList,
    enabled: isAuthenticated,
  });
};

// -> data: box
export const useBox = (boxId) =>
  useQuery({
    queryKey: qk.box(boxId),
    queryFn: () => getBox(boxId),
    enabled: Boolean(boxId),
  });

// -> data: { boxId, status, shippedAt, deliveredAt, returnedAt, address, pickupRequest }
export const useBoxShippingStatus = (boxId) =>
  useQuery({
    queryKey: qk.boxShipping(boxId),
    queryFn: () => getBoxShippingStatus(boxId),
    enabled: Boolean(boxId),
  });

function useBoxMutation(mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: qk.boxes });
      queryClient.invalidateQueries({ queryKey: qk.subscriptions });
    },
  });
}

// mutate({ boxId, clothingItemIds })
export const useUpdateBoxItems = () => useBoxMutation(updateBoxItems);

// mutate(boxId)
export const useConfirmBoxReceipt = () => useBoxMutation(confirmBoxReceipt);

// mutate(boxId)
export const useRequestPickup = () => useBoxMutation(requestPickup);
