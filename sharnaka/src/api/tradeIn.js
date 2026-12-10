import api from "./axios";

// Parent trade-in (sell) requests. Admin functions are in ./admin.js.

// Multipart: { description, size (SIZE_*), condition (NEW|LIKE_NEW|GOOD|FAIR), images: File[1..5],
// brand?, category? (CATEGORIES), color? (COLORS) }. Empty optional fields are left out.
// A ready FormData is sent as is.
export function createTradeIn(input) {
  if (typeof FormData !== "undefined" && input instanceof FormData) {
    return api.post("/trade-in", input);
  }
  const { description, size, condition, brand, category, color, images = [] } = input ?? {};
  const form = new FormData();
  if (description !== undefined) form.append("description", description);
  if (size) form.append("size", size);
  if (condition) form.append("condition", condition);
  if (brand?.trim()) form.append("brand", brand.trim());
  if (category) form.append("category", category);
  if (color) form.append("color", color);
  images.filter(Boolean).forEach((file) => form.append("images", file));
  return api.post("/trade-in", form);
}

// -> the parent's trade-in requests
export const getMyTradeIns = () => api.get("/trade-in/mine");

// Older name, kept for existing imports.
export const createTradeInRequest = createTradeIn;
