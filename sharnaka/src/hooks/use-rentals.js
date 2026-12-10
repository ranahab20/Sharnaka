import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { cancelRental, getMyRentals } from "../api/rentals";
import { normalizeList } from "../api/normalize";
import { useAuthStore } from "../Store/auth-store";
import { qk } from "./query-keys";

// -> data: { items, meta }
export const useMyRentals = (params = {}) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({
    queryKey: qk.myRentals(params),
    queryFn: () => getMyRentals(params),
    select: normalizeList,
    enabled: isAuthenticated,
  });
};

// mutate(rentalId). PENDING only; refunds the wallet.
export const useCancelRental = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: cancelRental,
    onSuccess: () => {
      [qk.rentals, qk.wallet, qk.profile, qk.catalog, ["wallet", "transactions"]].forEach(
        (queryKey) => queryClient.invalidateQueries({ queryKey }),
      );
    },
  });
};
