import { useQuery } from "@tanstack/react-query";
import {
  getCatalogItems,
  getClothingItems,
  getClothingItemById,
} from "../api/products";

export const useCatalogItems = (params = {}) => {
  return useQuery({
    queryKey: ["catalog-items", params],
    queryFn: () => getCatalogItems(params),
  });
};

export const useClothingItems = (params = {}) => {
  return useQuery({
    queryKey: ["clothing-items", params],
    queryFn: () => getClothingItems(params),
  });
};

export const useClothingItem = (id) => {
  return useQuery({
    queryKey: ["clothing-item", id],
    queryFn: () => getClothingItemById(id),
    enabled: Boolean(id),
  });
};