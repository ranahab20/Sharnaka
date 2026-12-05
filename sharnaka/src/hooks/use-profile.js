import { useQuery } from "@tanstack/react-query";
import { getProfile, getWallet } from "../api/profile";

export const useProfile = (token) => {
  return useQuery({
    queryKey: ["profile", token],
    queryFn: () => getProfile(token),
    enabled: !!token,
  });
};

export const useWallet = (token) => {
  return useQuery({
    queryKey: ["wallet", token],
    queryFn: () => getWallet(token),
    enabled: !!token,
  });
};