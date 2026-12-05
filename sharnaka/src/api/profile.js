import axios from "axios";

const BASE_URL = "https://sharnaqa-production.up.railway.app/api";

export const getProfile = async (token) => {
  const response = await axios.get(`${BASE_URL}/users/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};
export const getWallet = async (token) => {
  const response = await axios.get(`${BASE_URL}/users/me/wallet`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};