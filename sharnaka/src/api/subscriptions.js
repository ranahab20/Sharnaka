
import api from "./axios";

export const getSubscriptionPlans = async () => {
  const response = await api.get("/catalog/plans");
  return response.data;
};
