import api from "./axios";
import { cleanParams } from "./normalize";
import { getPlans } from "./catalog";

// The parent's subscriptions (created through cart -> checkout). All functions return the payload.

// params: page, limit, status, childId -> { data: [{ ...child, plan, monthlyPayments[] }], pagination }
export const getSubscriptions = (params = {}) =>
  api.get("/subscriptions", { params: cleanParams(params) });

export const getSubscription = (id) => api.get(`/subscriptions/${id}`);

// Pays one monthly payment from the wallet.
export const payMonthlyPayment = ({ subscriptionId, paymentId }) =>
  api.post(`/subscriptions/${subscriptionId}/monthly-payments/${paymentId}/pay`);

export const pauseSubscription = (id) => api.patch(`/subscriptions/${id}/pause`);
export const resumeSubscription = (id) => api.patch(`/subscriptions/${id}/resume`);
export const cancelSubscription = (id) => api.patch(`/subscriptions/${id}/cancel`);

// Older name, kept for existing imports: active plans from the public catalog.
export const getSubscriptionPlans = getPlans;
