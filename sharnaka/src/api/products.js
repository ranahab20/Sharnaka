
import api from "./axios";

// GET catalog items
export const getCatalogItems = async (params = {}) => {
  const response = await api.get("/clothing-item", {
    params,
  });

  return response.data.data;
};

// GET all clothing items
export const getClothingItems = async (params = {}) => {
  const response = await api.get("/clothing-item", {
    params,
  });

  return response.data.data;
};

// GET clothing item by ID
export const getClothingItemById = async (id) => {
  const response = await api.get(`/clothing-item/${id}`);

  return response.data.data;
};
