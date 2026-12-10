import api from "./axios";
import { cleanParams } from "./normalize";

// Parent size exchanges for a box. Admin functions are in ./admin.js.

// { subscriptionId, oldBoxId, reason }
export const createExchange = ({ subscriptionId, oldBoxId, reason }) =>
  api.post("/exchanges", {
    subscriptionId: Number(subscriptionId),
    oldBoxId: Number(oldBoxId),
    reason,
  });

export const getMyExchanges = (params = {}) =>
  api.get("/exchanges", { params: cleanParams(params) });

export const getExchange = (id) => api.get(`/exchanges/${id}`);

export const cancelExchange = (id) => api.patch(`/exchanges/${id}/cancel`);
