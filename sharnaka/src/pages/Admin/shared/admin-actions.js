import { toast } from "../../../Store/toast-store";
import { adminErrorMessage } from "./admin-errors";

// Runs a react-query mutation with the admin toasts.
// success: Arabic text shown on success. onSuccess(data) runs after it.
export function runMutation(mutation, variables, { success, onSuccess, onError } = {}) {
  mutation.mutate(variables, {
    onSuccess: (data) => {
      if (success) toast.success(success);
      onSuccess?.(data);
    },
    onError: (error) => {
      toast.error(adminErrorMessage(error));
      onError?.(error);
    },
  });
}
