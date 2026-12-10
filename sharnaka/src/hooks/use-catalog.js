import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  getCatalogFacets,
  getCatalogItem,
  getCatalogItems,
  getItemAvailability,
  getPlans,
} from "../api/catalog";
import { normalizeList } from "../api/normalize";
import { qk } from "./query-keys";

// Public catalog hooks (work without login).

// params: { page, limit, search, category, size, condition, color, minPrice, maxPrice, mode, sort }
// -> data: { items, meta }
export const useCatalogItems = (params = {}, options = {}) =>
  useQuery({
    queryKey: qk.catalogItems(params),
    queryFn: () => getCatalogItems(params),
    select: normalizeList,
    placeholderData: keepPreviousData,
    ...options,
  });

// -> data: Item
export const useCatalogItem = (itemId) =>
  useQuery({
    queryKey: qk.catalogItem(itemId),
    queryFn: () => getCatalogItem(itemId),
    enabled: Boolean(itemId),
  });

// -> data: { booked: [{ startDate, endDate }] }
export const useItemAvailability = (itemId, options = {}) =>
  useQuery({
    queryKey: qk.availability(itemId),
    queryFn: () => getItemAvailability(itemId),
    enabled: Boolean(itemId) && (options.enabled ?? true),
  });

// params: { mode } -> data: { categories, sizes, conditions, colors, brands, priceRange }
export const useCatalogFacets = (params = {}) =>
  useQuery({
    queryKey: qk.facets(params),
    queryFn: () => getCatalogFacets(params),
    staleTime: 5 * 60 * 1000,
  });

// -> data: [plan] (active plans)
export const usePlans = () =>
  useQuery({
    queryKey: qk.plans,
    queryFn: getPlans,
    staleTime: 5 * 60 * 1000,
  });
