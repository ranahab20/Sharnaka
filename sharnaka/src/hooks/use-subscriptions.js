
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { addSubscriptionToCart } from "../api/subscriptions";

export const useAddSubscriptionToCart = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: addSubscriptionToCart,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["cart"],
      });
    },
  });
};
