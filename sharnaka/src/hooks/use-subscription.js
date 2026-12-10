import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  cancelSubscription,
  getSubscription,
  getSubscriptions,
  pauseSubscription,
  payMonthlyPayment,
  resumeSubscription,
} from "../api/subscriptions";
import { normalizeList } from "../api/normalize";
import { useAuthStore } from "../Store/auth-store";
import { usePlans } from "./use-catalog";
import { qk } from "./query-keys";

// Older name, kept for existing imports. -> data: [plan]
export const useSubscriptionPlans = usePlans;

// params: { page, limit, status, childId } -> data: { items, meta }
export const useSubscriptions = (params = {}) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({
    queryKey: qk.mySubscriptions(params),
    queryFn: () => getSubscriptions(params),
    select: normalizeList,
    placeholderData: keepPreviousData,
    enabled: isAuthenticated,
  });
};

// -> data: subscription (with child, plan, monthlyPayments)
export const useSubscription = (subscriptionId) =>
  useQuery({
    queryKey: qk.subscription(subscriptionId),
    queryFn: () => getSubscription(subscriptionId),
    enabled: Boolean(subscriptionId),
  });

function useSubscriptionMutation(mutationFn, { touchesWallet = false } = {}) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: qk.subscriptions });
      queryClient.invalidateQueries({ queryKey: qk.boxes });
      if (touchesWallet) {
        [qk.wallet, qk.profile, ["wallet", "transactions"]].forEach((queryKey) =>
          queryClient.invalidateQueries({ queryKey }),
        );
      }
    },
  });
}

// mutate({ subscriptionId, paymentId })
export const usePayMonthlyPayment = () =>
  useSubscriptionMutation(payMonthlyPayment, { touchesWallet: true });

// mutate(subscriptionId)
export const usePauseSubscription = () => useSubscriptionMutation(pauseSubscription);
export const useResumeSubscription = () => useSubscriptionMutation(resumeSubscription);
export const useCancelSubscription = () => useSubscriptionMutation(cancelSubscription);
