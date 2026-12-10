import api from "./axios";
import { cleanParams } from "./normalize";

// Public catalog (no login needed). All functions return the payload.

// params: page, limit (<=100), search, category, size, condition, color,
// minPrice, maxPrice, mode ("buy" | "rent"), sort ("newest" | "price_asc" | "price_desc")
// -> { data: [Item], meta }   Item = { id, name, description, brand, color, category,
//    size, condition, salePrice, rentPrice, status, createdAt, images: [{ id, imageUrl }] }
export const getCatalogItems = (params = {}) =>
  api.get("/catalog/items", { params: cleanParams(params) });

// -> Item (any status; 404 if missing)
export const getCatalogItem = (id) => api.get(`/catalog/items/${id}`);

// -> { booked: [{ startDate, endDate }] } for the next 90 days
export const getItemAvailability = (id) => api.get(`/catalog/items/${id}/availability`);

// params: { mode } -> { categories, sizes, conditions, colors, brands: [{ value, count }], priceRange: { min, max } }
export const getCatalogFacets = (params = {}) =>
  api.get("/catalog/facets", { params: cleanParams(params) });

// -> [{ id, name, monthlyPrice, itemsCount, durationMonths, isActive }] (active plans)
export const getPlans = () => api.get("/catalog/plans");
