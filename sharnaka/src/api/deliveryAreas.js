import api from "./axios";

// Public list of active delivery areas. Admin functions live in ./admin.js.
// -> [{ id, governorate, area, shippingFee, isActive }]
export const getDeliveryAreas = () => api.get("/delivery-areas");
