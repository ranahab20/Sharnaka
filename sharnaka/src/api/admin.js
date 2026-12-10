import api from "./axios";
import { cleanParams } from "./normalize";

// Every ADMIN-only endpoint (api-contract.md sections 3-8 plus backend-audit.md).
// All functions return the payload. Paginated lists return { data, meta }
// (or { data, pagination }); pass them through normalizeList().
// Mutations that need an id and a body take ({ id, data }).

const get = (url, params) => api.get(url, { params: cleanParams(params) });

// ---------- Dashboard ----------
// -> { financial, monthlyStats[], users, clothing, subscriptions, purchases, rentals, tradeIns, boxes }
export const getDashboardStats = () => api.get("/admin/dashboard/stats");

// ---------- People ----------
// params: page, limit, search -> parents with walletBalance and _count { children, subscriptions, purchases, rentals }
export const getAdminUsers = (params) => get("/admin/users", params);

// params: page, limit, search -> children with user { id, name, phone } and _count { subscriptions }
export const getAdminChildren = (params) => get("/admin/children", params);

// params: page, limit -> ADMIN users
export const getTeam = (params) => get("/admin/team", params);

// { name, email, phone, password } -> new ADMIN
export const createTeamMember = (data) => api.post("/admin/team", data);

// ---------- Subscriptions ----------
// params: page, limit, status, planId, search -> rows with user, child, plan, _count.boxes
export const getAdminSubscriptions = (params) => get("/admin/subscriptions", params);

// ---------- Purchases ----------
// params: page, limit, status, search -> rows with user and clothingItem (images)
export const getAdminPurchases = (params) => get("/admin/purchases", params);

// status: SHIPPED | DELIVERED | CANCELLED (CANCELLED refunds the wallet)
export const updatePurchaseStatus = ({ id, status }) =>
  api.patch(`/admin/purchases/${id}/status`, { status });

// ---------- Trade-ins ----------
// params: page, limit, status
export const getAdminTradeIns = (params) => get("/admin/trade-ins", params);
export const getTradeIn = (id) => api.get(`/trade-in/${id}`);

// data: { name, category, salePrice, rentPrice, creditValue } -> creates the catalog item and credits the wallet
export const approveTradeIn = ({ id, data }) => api.post(`/trade-in/${id}/approve`, data);
export const rejectTradeIn = (id) => api.post(`/trade-in/${id}/reject`);
export const deleteTradeIn = (id) => api.delete(`/trade-in/${id}`);

// ---------- Boxes and shipping ----------
// params: page, limit, status, planId, search, month ("YYYY-MM")
// -> { data: [box with subscription { user, child, plan }, boxItems, hasOpenExchange], meta }
export const getShippingBoxes = (params) => get("/shipping/boxes", params);

// { subscriptionId, clothingItemIds: number[] } -> new PREPARING box
export const createBox = ({ subscriptionId, clothingItemIds }) =>
  api.post("/boxes", {
    subscriptionId: Number(subscriptionId),
    clothingItemIds: clothingItemIds.map(Number),
  });

export const shipBox = (boxId) => api.patch(`/shipping/boxes/${boxId}/ship`); // PREPARING -> SHIPPED
export const deliverBox = (boxId) => api.patch(`/shipping/boxes/${boxId}/deliver`); // SHIPPED -> DELIVERED
export const returnBox = (boxId) => api.patch(`/shipping/boxes/${boxId}/return`); // -> RETURNED

export const getPickupRequests = () => api.get("/shipping/pickup-requests");

// scheduledAt: ISO date-time
export const schedulePickup = ({ id, scheduledAt }) =>
  api.patch(`/shipping/pickup-requests/${id}/schedule`, { scheduledAt });
export const cancelPickup = (id) => api.patch(`/shipping/pickup-requests/${id}/cancel`);

// AVAILABLE items for the "add box" and "create rental" pickers.
// params: search, size, category (and page, limit) -> { data, meta }
export const getAvailableItems = (params) => get("/admin/available-items", params);

// ---------- Rentals ----------
// params: page, limit, status, search -> rows with user { id, name, phone } and clothingItem { id, name, size, images }
export const getAdminRentals = (params) => get("/rentals", params);

// { userId, clothingItemId, startDate, endDate, notes? } -> PENDING rental (paid in store)
export const createAdminRental = ({ userId, clothingItemId, startDate, endDate, notes }) =>
  api.post(
    "/rentals/admin",
    cleanParams({
      userId: Number(userId),
      clothingItemId: Number(clothingItemId),
      startDate,
      endDate,
      notes,
    }),
  );

export const activateRental = (id) => api.patch(`/rentals/${id}/activate`); // PENDING -> ACTIVE
export const returnRental = (id) => api.patch(`/rentals/${id}/return`); // ACTIVE|OVERDUE -> RETURNED
export const cancelRentalAsAdmin = (id) => api.patch(`/rentals/${id}/cancel`); // PENDING -> CANCELLED

// ---------- Plans ----------
export const getAllPlansAdmin = () => api.get("/catalog/plans/admin/all");

// { name, monthlyPrice, itemsCount, durationMonths (6|12|24), isActive? }
export const createPlan = (data) => api.post("/catalog/plans", data);
export const updatePlan = ({ id, data }) => api.patch(`/catalog/plans/${id}`, data);
export const deletePlan = (id) => api.delete(`/catalog/plans/${id}`); // soft-deactivates

// ---------- Clothing items ----------
// params: page, limit, status, category, size, condition, search -> { data: [item + images], meta }
export const getClothingItems = (params) => get("/clothing-item", params);
export const getClothingItem = (id) => api.get(`/clothing-item/${id}`);

// { name, description?, brand?, color?, category, size, condition, salePrice, rentPrice, status? }
export const createClothingItem = (data) => api.post("/clothing-item", data);
export const updateClothingItem = ({ id, data }) => api.patch(`/clothing-item/${id}`, data);
export const deleteClothingItem = (id) => api.delete(`/clothing-item/${id}`);

// files: File[] (max 5, 5 MB each, jpeg/png/webp)
export function uploadClothingItemImages({ id, files }) {
  const form = new FormData();
  Array.from(files ?? []).forEach((file) => form.append("images", file));
  return api.post(`/clothing-item/${id}/images`, form);
}

// -> the item with its remaining images
export const deleteClothingItemImage = ({ id, imageId }) =>
  api.delete(`/clothing-item/${id}/images/${imageId}`);

// ---------- Delivery areas ----------
export const getAdminDeliveryAreas = () => api.get("/delivery-areas/admin/all");

// { governorate, area, shippingFee }
export const createDeliveryArea = (data) => api.post("/delivery-areas", data);

// data: { governorate?, area?, shippingFee?, isActive? }
export const updateDeliveryArea = ({ id, data }) => api.patch(`/delivery-areas/${id}`, data);

// ---------- Exchanges ----------
// params: page, limit, status
export const getAdminExchanges = (params) => get("/exchanges/admin/all", params);
export const approveExchange = (id) => api.patch(`/exchanges/${id}/approve`);
export const rejectExchange = (id) => api.patch(`/exchanges/${id}/reject`);
export const completeExchange = (id) => api.patch(`/exchanges/${id}/complete`);

// ---------- Cleaning records ----------
export const getCleaningRecords = (params) => get("/cleaning-record", params);
export const getCleaningRecord = (id) => api.get(`/cleaning-record/${id}`);
export const completeCleaningRecord = (id) => api.patch(`/cleaning-record/${id}/complete`);
