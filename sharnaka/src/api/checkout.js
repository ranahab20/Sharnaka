import api from "./axios";
import { cleanParams } from "./normalize";

// Checkout flow: POST /cart ... -> createCheckout -> confirmCheckout (pays from wallet).
// All functions return the payload.

// { deliveryAreaId?, recipientName?, deliveryPhone?, detailedAddress?, preferredDeliveryTime? }
// (the first four are required when the cart has a PURCHASE) -> checkout (PENDING, 1 h expiry).
// Empties the cart.
export const createCheckout = (data = {}) => api.post("/checkout", cleanParams(data));

// -> { alreadyPaid, checkout }. 400 "Insufficient wallet balance" when the wallet is too low.
export const confirmCheckout = (checkoutId) => api.post(`/checkout/${checkoutId}/confirm`);

// Owner only. -> checkout (status CANCELLED). Releases the holds and puts the
// lines back in the cart. 404 when not the caller's, 409 "Checkout is not pending".
export const cancelCheckout = (checkoutId) => api.post(`/checkout/${checkoutId}/cancel`);

// -> checkout with the same includes as the create response
export const getCheckout = (checkoutId) => api.get(`/checkout/${checkoutId}`);

// -> { data: [checkout summary], meta }, newest first
export const getMyCheckouts = (params = {}) =>
  api.get("/checkout/mine", { params: cleanParams(params) });
