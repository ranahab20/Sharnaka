// Older hook names kept for existing pages. They now use the public catalog
// (GET /catalog/items), which works without login. New code: use ./use-catalog.
// Admin listing of all clothing items: useAdminClothingItems in ./use-admin.
export {
  useCatalogItems,
  useCatalogItems as useClothingItems,
  useCatalogItem as useClothingItem,
} from "./use-catalog";
