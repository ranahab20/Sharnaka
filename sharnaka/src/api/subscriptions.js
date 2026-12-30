
import api from "./axios";

export const getSubscriptionPlans = async () => {
  const response = await api.get("/catalog/plans");
  return response.data;
};

export const addSubscriptionToCart = async ({
  planId,
  childId,
}) => {
  const response = await api.post("/cart", {
    type: "SUBSCRIPTION",
    planId: Number(planId),
    childId: Number(childId),
  });

  return response.data;
};

export const getServerCart = async () => {
  const response = await api.get("/cart");
  return response.data;
};
