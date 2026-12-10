import api from "./axios";
import { cleanParams } from "./normalize";

// The parent's purchases. All functions return the payload.

// params: page, limit, status (OrderStatus) -> { purchases: [...], pagination }
export const getMyPurchases = (params = {}) =>
  api.get("/purchases", { params: cleanParams(params) });

export const getPurchase = (id) => api.get(`/purchases/${id}`);
