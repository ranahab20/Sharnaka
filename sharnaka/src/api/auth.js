
import axios from "axios";

const BASE_URL = "https://sharnaqa-production.up.railway.app/api";

export const loginUser = async (credentials) => {
  const response = await axios.post(
    `${BASE_URL}/auth/login`,
    credentials
  );

  return response.data;
};

export const registerUser = async (userData) => {
  const response = await axios.post(
    `${BASE_URL}/auth/register`,
    userData
  );

  return response.data;
};

// Refresh access token
export const refreshAccessToken = async (refreshToken) => {
  const response = await axios.post(
    `${BASE_URL}/auth/refresh`,
    {
      refreshToken,
    }
  );

  return response.data;
};
