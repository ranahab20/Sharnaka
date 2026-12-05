import axios from "axios";

const BASE_URL = "https://sharnaqa-production.up.railway.app/api";

export const getCatalogItems = async (params = {}) => {
  const response = await axios.get(`${BASE_URL}/catalog/items`, { params });
  return response.data;
};

export const getClothingItems = async (params = {}) => {
  const response = await axios.get(`${BASE_URL}/clothing-item`, { params });
  return response.data;
};

export const getClothingItemById = async (id) => {
  const response = await axios.get(`${BASE_URL}/clothing-item/${id}`);
  return response.data;
};