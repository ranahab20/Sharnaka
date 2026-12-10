import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { addChild, deleteChild, getChild, getChildren, updateChild } from "../api/children";
import { useAuthStore } from "../Store/auth-store";
import { qk } from "./query-keys";

// -> data: [child]
export const useChildren = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({
    queryKey: qk.children,
    queryFn: getChildren,
    enabled: isAuthenticated,
  });
};

// -> data: child
export const useChild = (childId) =>
  useQuery({
    queryKey: qk.child(childId),
    queryFn: () => getChild(childId),
    enabled: Boolean(childId),
  });

function useChildMutation(mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: qk.children });
    },
  });
}

// mutate({ name, birthDate, height, stylePrefs? })
export const useAddChild = () => useChildMutation(addChild);

// mutate({ childId, childData })
export const useUpdateChild = () => useChildMutation(updateChild);

// mutate(childId)
export const useDeleteChild = () => useChildMutation(deleteChild);
