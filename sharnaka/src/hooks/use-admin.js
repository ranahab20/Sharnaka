import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as adminApi from "../api/admin";
import { normalizeList } from "../api/normalize";
import { useAuthStore } from "../Store/auth-store";
import { adminRoot, qk } from "./query-keys";

// Admin hooks. List hooks take filter params and return data: { items, meta }.
// Mutations invalidate their admin group, the dashboard stats and any parent-side
// cache they affect. Queries only run for a logged-in admin.

function useIsAdmin() {
  return useAuthStore((state) => state.isAdmin);
}

function useAdminList(queryKey, fetcher, params) {
  const isAdmin = useIsAdmin();
  return useQuery({
    queryKey,
    queryFn: () => fetcher(params),
    select: normalizeList,
    placeholderData: keepPreviousData,
    enabled: isAdmin,
  });
}

function useAdminQuery(queryKey, fetcher, enabled = true) {
  const isAdmin = useIsAdmin();
  return useQuery({ queryKey, queryFn: fetcher, enabled: isAdmin && enabled });
}

// keys: array of query keys (prefixes) to refresh after success.
function useAdminMutation(mutationFn, keys) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => {
      [...keys, qk.admin.stats].forEach((queryKey) =>
        queryClient.invalidateQueries({ queryKey }),
      );
    },
  });
}

// ---------- Dashboard ----------
export const useDashboardStats = () =>
  useAdminQuery(qk.admin.stats, adminApi.getDashboardStats);

// ---------- People ----------
export const useAdminUsers = (params = {}) =>
  useAdminList(qk.admin.users(params), adminApi.getAdminUsers, params);

export const useAdminChildren = (params = {}) =>
  useAdminList(qk.admin.children(params), adminApi.getAdminChildren, params);

// params: { page, limit } -> data: { items, meta }
export const useTeam = (params = {}) =>
  useAdminList([...qk.admin.team, params], adminApi.getTeam, params);

// mutate({ name, email, phone, password })
export const useCreateTeamMember = () =>
  useAdminMutation(adminApi.createTeamMember, [qk.admin.team]);

// ---------- Subscriptions ----------
export const useAdminSubscriptions = (params = {}) =>
  useAdminList(qk.admin.subscriptions(params), adminApi.getAdminSubscriptions, params);

// ---------- Purchases ----------
export const useAdminPurchases = (params = {}) =>
  useAdminList(qk.admin.purchases(params), adminApi.getAdminPurchases, params);

// mutate({ id, status })
export const useUpdatePurchaseStatus = () =>
  useAdminMutation(adminApi.updatePurchaseStatus, [
    adminRoot("purchases"),
    adminRoot("users"), // CANCELLED refunds the wallet
    adminRoot("clothing"),
    adminRoot("available-items"),
    qk.catalog,
  ]);

// ---------- Trade-ins ----------
export const useAdminTradeIns = (params = {}) =>
  useAdminList(qk.admin.tradeIns(params), adminApi.getAdminTradeIns, params);

export const useAdminTradeIn = (tradeInId) =>
  useAdminQuery(qk.admin.tradeIn(tradeInId), () => adminApi.getTradeIn(tradeInId), Boolean(tradeInId));

// mutate({ id, data: { name, category, salePrice, rentPrice, creditValue } })
export const useApproveTradeIn = () =>
  useAdminMutation(adminApi.approveTradeIn, [
    adminRoot("trade-ins"),
    adminRoot("users"), // credits the wallet
    adminRoot("clothing"),
    adminRoot("available-items"),
    qk.catalog,
  ]);

// mutate(id)
export const useRejectTradeIn = () =>
  useAdminMutation(adminApi.rejectTradeIn, [adminRoot("trade-ins")]);

export const useDeleteTradeIn = () =>
  useAdminMutation(adminApi.deleteTradeIn, [adminRoot("trade-ins")]);

// ---------- Boxes and shipping ----------
// params: { page, limit, status, planId, search, month }
export const useAdminBoxes = (params = {}) =>
  useAdminList(qk.admin.boxes(params), adminApi.getShippingBoxes, params);

const BOX_KEYS = [adminRoot("boxes"), adminRoot("available-items"), adminRoot("subscriptions"), adminRoot("clothing")];

// mutate({ subscriptionId, clothingItemIds })
export const useCreateBox = () => useAdminMutation(adminApi.createBox, BOX_KEYS);

// mutate(boxId)
export const useShipBox = () => useAdminMutation(adminApi.shipBox, BOX_KEYS);
export const useDeliverBox = () => useAdminMutation(adminApi.deliverBox, BOX_KEYS);
export const useReturnBox = () =>
  useAdminMutation(adminApi.returnBox, [...BOX_KEYS, adminRoot("pickup-requests"), adminRoot("cleaning")]);

export const usePickupRequests = () =>
  useAdminList(qk.admin.pickupRequests, adminApi.getPickupRequests);

// mutate({ id, scheduledAt })
export const useSchedulePickup = () =>
  useAdminMutation(adminApi.schedulePickup, [adminRoot("pickup-requests"), adminRoot("boxes")]);

// mutate(id)
export const useCancelPickup = () =>
  useAdminMutation(adminApi.cancelPickup, [adminRoot("pickup-requests"), adminRoot("boxes")]);

// params: { search, size, category }
export const useAvailableItems = (params = {}) =>
  useAdminList(qk.admin.availableItems(params), adminApi.getAvailableItems, params);

// ---------- Rentals ----------
// params: { page, limit, status, search }
export const useAdminRentals = (params = {}) =>
  useAdminList(qk.admin.rentals(params), adminApi.getAdminRentals, params);

const RENTAL_KEYS = [adminRoot("rentals"), adminRoot("available-items"), adminRoot("clothing"), qk.catalog];

// mutate({ userId, clothingItemId, startDate, endDate, notes? })
export const useCreateAdminRental = () => useAdminMutation(adminApi.createAdminRental, RENTAL_KEYS);

// mutate(rentalId)
export const useActivateRental = () => useAdminMutation(adminApi.activateRental, RENTAL_KEYS);
export const useReturnRental = () =>
  useAdminMutation(adminApi.returnRental, [...RENTAL_KEYS, adminRoot("cleaning")]);
export const useCancelRentalAsAdmin = () =>
  useAdminMutation(adminApi.cancelRentalAsAdmin, [...RENTAL_KEYS, adminRoot("users")]); // may refund the wallet

// ---------- Plans ----------
// -> data: { items, meta } (all plans, inactive included)
export const useAdminPlans = () => useAdminList(qk.admin.plans, adminApi.getAllPlansAdmin);

const PLAN_KEYS = [qk.admin.plans, qk.plans];

// mutate({ name, monthlyPrice, itemsCount, durationMonths, isActive? })
export const useCreatePlan = () => useAdminMutation(adminApi.createPlan, PLAN_KEYS);

// mutate({ id, data })
export const useUpdatePlan = () => useAdminMutation(adminApi.updatePlan, PLAN_KEYS);

// mutate(id) (soft-deactivates)
export const useDeletePlan = () => useAdminMutation(adminApi.deletePlan, PLAN_KEYS);

// ---------- Clothing items ----------
// params: { page, limit, status, category, size, condition, search }
export const useAdminClothingItems = (params = {}) =>
  useAdminList(qk.admin.clothing(params), adminApi.getClothingItems, params);

export const useAdminClothingItem = (itemId) =>
  useAdminQuery(qk.admin.clothingItem(itemId), () => adminApi.getClothingItem(itemId), Boolean(itemId));

const CLOTHING_KEYS = [adminRoot("clothing"), adminRoot("available-items"), qk.catalog];

// mutate({ name, description?, brand?, color?, category, size, condition, salePrice, rentPrice, status? })
export const useCreateClothingItem = () => useAdminMutation(adminApi.createClothingItem, CLOTHING_KEYS);

// mutate({ id, data })
export const useUpdateClothingItem = () => useAdminMutation(adminApi.updateClothingItem, CLOTHING_KEYS);

// mutate(id)
export const useDeleteClothingItem = () => useAdminMutation(adminApi.deleteClothingItem, CLOTHING_KEYS);

// mutate({ id, files })
export const useUploadClothingItemImages = () =>
  useAdminMutation(adminApi.uploadClothingItemImages, CLOTHING_KEYS);

// mutate({ id, imageId }) -> item with its remaining images
export const useDeleteClothingItemImage = () =>
  useAdminMutation(adminApi.deleteClothingItemImage, [...CLOTHING_KEYS, adminRoot("boxes")]);

// ---------- Delivery areas ----------
// -> data: { items, meta } (all areas, inactive included)
export const useAdminDeliveryAreas = () =>
  useAdminList(qk.admin.deliveryAreas, adminApi.getAdminDeliveryAreas);

const AREA_KEYS = [qk.admin.deliveryAreas, qk.deliveryAreas];

// mutate({ governorate, area, shippingFee })
export const useCreateDeliveryArea = () => useAdminMutation(adminApi.createDeliveryArea, AREA_KEYS);

// mutate({ id, data: { governorate?, area?, shippingFee?, isActive? } })
export const useUpdateDeliveryArea = () => useAdminMutation(adminApi.updateDeliveryArea, AREA_KEYS);

// ---------- Exchanges ----------
// params: { page, limit, status }
export const useAdminExchanges = (params = {}) =>
  useAdminList(qk.admin.exchanges(params), adminApi.getAdminExchanges, params);

const EXCHANGE_KEYS = [adminRoot("exchanges"), adminRoot("boxes")];

// mutate(id)
export const useApproveExchange = () => useAdminMutation(adminApi.approveExchange, EXCHANGE_KEYS);
export const useRejectExchange = () => useAdminMutation(adminApi.rejectExchange, EXCHANGE_KEYS);
export const useCompleteExchange = () => useAdminMutation(adminApi.completeExchange, EXCHANGE_KEYS);

// ---------- Cleaning records ----------
export const useCleaningRecords = (params = {}) =>
  useAdminList(qk.admin.cleaning(params), adminApi.getCleaningRecords, params);

export const useCleaningRecord = (recordId) =>
  useAdminQuery(qk.admin.cleaningRecord(recordId), () => adminApi.getCleaningRecord(recordId), Boolean(recordId));

// mutate(id) -> item back to AVAILABLE
export const useCompleteCleaningRecord = () =>
  useAdminMutation(adminApi.completeCleaningRecord, [adminRoot("cleaning"), adminRoot("clothing"), adminRoot("available-items"), qk.catalog]);
