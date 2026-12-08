
import { useQuery } from "@tanstack/react-query";
import { getSubscriptionPlans } from "../api/subscriptions";

export const useSubscriptionPlans = () => {
  return useQuery({
    queryKey: ["subscription-plans"],
    queryFn: getSubscriptionPlans,
  });
};
