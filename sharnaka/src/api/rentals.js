import api from "./axios";
import { cleanParams } from "./normalize";

// The parent's rentals (booked through cart -> checkout). Admin functions are in ./admin.js.

// -> rentals with clothingItem (and images); list shape may be an array or { data, meta }
export const getMyRentals = (params = {}) =>
  api.get("/rentals/mine", { params: cleanParams(params) });

// PENDING only -> CANCELLED (refunds the wallet when it was paid from it)
export const cancelRental = (id) => api.patch(`/rentals/${id}/cancel`);
