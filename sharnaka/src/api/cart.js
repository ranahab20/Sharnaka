import api from "./axios";

// Backend cart (source of truth for logged-in users). All functions return the payload.

// -> { id | null, items: [{ id, type, clothingItem{images}, plan, child, startDate, endDate,
//      rentalDays, unitPrice, totalPrice }], totalItems, total }
export const getCart = () => api.get("/cart");

// { type: "PURCHASE" | "RENTAL" | "SUBSCRIPTION", clothingItemId?, startDate?, endDate?, planId?, childId? }
export const addToCart = (item) => api.post("/cart", item);

export const addPurchaseToCart = (clothingItemId) =>
  addToCart({ type: "PURCHASE", clothingItemId: Number(clothingItemId) });

// Dates as "YYYY-MM-DD" (max 14 days, not in the past).
export const addRentalToCart = ({ clothingItemId, startDate, endDate }) =>
  addToCart({ type: "RENTAL", clothingItemId: Number(clothingItemId), startDate, endDate });

export const addSubscriptionToCart = ({ planId, childId }) =>
  addToCart({ type: "SUBSCRIPTION", planId: Number(planId), childId: Number(childId) });

export const removeCartItem = (itemId) => api.delete(`/cart/${itemId}`);
