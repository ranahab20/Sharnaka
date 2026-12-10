import { useQuery } from "@tanstack/react-query";
import { getDeliveryAreas } from "../api/deliveryAreas";
import { qk } from "./query-keys";

// Public. -> data: [{ id, governorate, area, shippingFee, isActive }]
export const useDeliveryAreas = () =>
  useQuery({
    queryKey: qk.deliveryAreas,
    queryFn: getDeliveryAreas,
    staleTime: 10 * 60 * 1000,
  });
