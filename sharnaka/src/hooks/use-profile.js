import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getProfile, getWallet, topUpWallet } from "../api/profile";

export const useProfile = () => {
  return useQuery({
    queryKey: ["profile"],
    queryFn: getProfile,
  });
};
// GET wallet
export const useWallet = () => {
  return useQuery({
    queryKey: ["wallet"],
    queryFn: getWallet,
  });
};

// POST wallet top-up
export const useTopUpWallet = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: topUpWallet,

    onSuccess: () => {
      // Refresh wallet balance after successful top-up
      queryClient.invalidateQueries({
        queryKey: ["wallet"],
      });

      // Refresh profile too, in case its balance is updated
      queryClient.invalidateQueries({
        queryKey: ["profile"],
      });
    },
  });
};