
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { addChild, getChildren } from "../api/children";

export const useChildren = () => {
  return useQuery({
    queryKey: ["children"],
    queryFn: getChildren,
    retry: false,
  });
};
export const useAddChild = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: addChild,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["children"],
      });
    },
  });
};