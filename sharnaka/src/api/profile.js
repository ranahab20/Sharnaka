
import api from "./axios";

export const getProfile = async () => {
  const response = await api.get("/users/me");
  return response.data;
};
export const getWallet = async () => {
  const response = await api.get("/users/me/wallet");
  return response.data;
};

// POST wallet top-up
export const topUpWallet = async (paymentData) => {
  const response = await api.post(
    "/payments/mock/top-up",
    paymentData
  );

  return response.data;
};
