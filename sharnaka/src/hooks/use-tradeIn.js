
import { useMutation } from "@tanstack/react-query";
import { createTradeInRequest } from "../api/tradeIn";

export const useTradeIn = () => {
  return useMutation({
    mutationFn: createTradeInRequest,
  });
};
