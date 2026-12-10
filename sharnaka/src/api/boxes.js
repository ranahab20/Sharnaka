import api from "./axios";
import { cleanParams } from "./normalize";

// Parent side of subscription boxes and their shipping. Admin functions are in ./admin.js.
// All functions return the payload.

// params: page, limit, status (BoxStatus) -> { data: [box], pagination }
export const getMyBoxes = (params = {}) => api.get("/boxes", { params: cleanParams(params) });

export const getBox = (id) => api.get(`/boxes/${id}`);

// Change the items while the box is PREPARING.
export const updateBoxItems = ({ boxId, clothingItemIds }) =>
  api.patch(`/boxes/${boxId}/items`, { clothingItemIds: clothingItemIds.map(Number) });

export const confirmBoxReceipt = (boxId) => api.post(`/boxes/${boxId}/confirm-receipt`);

export const requestPickup = (boxId) => api.post(`/shipping/boxes/${boxId}/request-pickup`);

// -> { boxId, status, shippedAt, deliveredAt, returnedAt, address, pickupRequest }
export const getBoxShippingStatus = (boxId) => api.get(`/shipping/boxes/${boxId}`);
