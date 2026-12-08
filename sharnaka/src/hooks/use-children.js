
import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getChildren,
  addChild,
  updateChild,
  deleteChild,
} from "../api/children";

export const useChildren = () => {
  return useQuery({
    queryKey: ["children"],
    queryFn: getChildren,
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

export const useUpdateChild = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateChild,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["children"],
      });
    },
  });
};

export const useDeleteChild = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteChild,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["children"],
      });
    },
  });
};
