import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useAuthStore } from "../../Store/auth-store";
import { toast } from "../../Store/toast-store";
import { useAddPurchaseToCart, useCart } from "../../hooks/use-cart";
import { useMyCheckouts } from "../../hooks/use-checkout";
import { shopErrorMessage } from "./shop-errors";

// Returns ensureLogin(): true when logged in; otherwise sends the visitor to
// /login with state.from = the current page, and returns false.
export function useEnsureLogin() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const navigate = useNavigate();
  const location = useLocation();

  return useCallback(
    (message = "سجّلي الدخول أولاً لإضافة القطع إلى السلة.") => {
      if (isAuthenticated) return true;
      toast.info(message);
      navigate("/login", { state: { from: `${location.pathname}${location.search}` } });
      return false;
    },
    [isAuthenticated, navigate, location.pathname, location.search],
  );
}

// Set of clothing item ids already in the backend cart (empty when logged out).
export function useCartItemIds() {
  const { data } = useCart();
  return useMemo(
    () => new Set((data?.items ?? []).map((line) => line.clothingItemId).filter(Boolean)),
    [data],
  );
}

// "Add to cart" for a purchase. add(itemId) checks login, calls the backend
// and shows a toast. pendingId is the item being added.
export function useAddPurchase() {
  const ensureLogin = useEnsureLogin();
  const mutation = useAddPurchaseToCart();

  const add = useCallback(
    (itemId, { onSuccess } = {}) => {
      if (!ensureLogin()) return;
      mutation.mutate(itemId, {
        onSuccess: (cart) => {
          toast.success("تمت إضافة القطعة إلى السلة.");
          onSuccess?.(cart);
        },
        onError: (error) => toast.error(shopErrorMessage(error)),
      });
    },
    [ensureLogin, mutation],
  );

  return {
    add,
    pendingId: mutation.isPending ? mutation.variables : null,
    isPending: mutation.isPending,
  };
}

// The user's unpaid, unexpired checkout, or null. The backend allows only one
// at a time and has already emptied the cart into it.
export function usePendingCheckout() {
  const query = useMyCheckouts({ page: 1, limit: 5 });
  // Compare with the fetch time, so render stays pure.
  const fetchedAt = query.dataUpdatedAt;
  const checkout = useMemo(
    () =>
      (query.data?.items ?? []).find(
        (item) => item.status === "PENDING" && Date.parse(item.expiresAt) > fetchedAt,
      ) ?? null,
    [query.data, fetchedAt],
  );
  return { checkout, isLoading: query.isLoading };
}

// Catalog filters kept in the URL search params.
const FILTER_KEYS = ["search", "category", "size", "condition", "color", "minPrice", "maxPrice", "sort"];

// Filters set inside the filter panel (search and category sit above it).
const PANEL_FILTER_KEYS = ["size", "condition", "color", "minPrice", "maxPrice"];

export function countPanelFilters(filters) {
  return PANEL_FILTER_KEYS.filter((key) => filters?.[key]).length;
}

export function useCatalogUrlState({ mode = "buy", limit = 9 } = {}) {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters = useMemo(
    () => Object.fromEntries(FILTER_KEYS.map((key) => [key, searchParams.get(key) ?? ""])),
    [searchParams],
  );
  const page = Math.max(1, Number.parseInt(searchParams.get("page") ?? "1", 10) || 1);

  const apiParams = useMemo(
    () => ({ ...filters, sort: filters.sort || "newest", page, limit, mode }),
    [filters, page, limit, mode],
  );

  // update({ key: value }) sets or clears params. Any change other than the page
  // sends the user back to page 1.
  const update = useCallback(
    (changes, { replace = false } = {}) => {
      setSearchParams(
        (previous) => {
          const next = new URLSearchParams(previous);
          Object.entries(changes).forEach(([key, value]) => {
            if (value === "" || value === null || value === undefined) next.delete(key);
            else next.set(key, String(value));
          });
          if (!("page" in changes)) next.delete("page");
          return next;
        },
        { replace },
      );
    },
    [setSearchParams],
  );

  const reset = useCallback(() => setSearchParams({}), [setSearchParams]);

  const hasActiveFilters = FILTER_KEYS.some((key) => key !== "sort" && filters[key]);

  return { filters, page, apiParams, update, reset, hasActiveFilters };
}

// Search box text that is written to the URL 400 ms after the last keystroke.
// Returns { text, onChange(value), submit(), clear() }.
export function useDebouncedUrlSearch(urlSearch, update, delay = 400) {
  const [text, setText] = useState(urlSearch);
  const [lastUrl, setLastUrl] = useState(urlSearch);
  const timer = useRef(null);

  // The URL changed from outside (reset, back button): show its value.
  if (urlSearch !== lastUrl) {
    setLastUrl(urlSearch);
    if (urlSearch !== text.trim()) setText(urlSearch);
  }

  useEffect(() => () => clearTimeout(timer.current), []);

  const onChange = useCallback(
    (value) => {
      setText(value);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => update({ search: value.trim() }, { replace: true }), delay);
    },
    [update, delay],
  );

  const submit = useCallback(() => {
    clearTimeout(timer.current);
    update({ search: text.trim() });
  }, [update, text]);

  const clear = useCallback(() => {
    clearTimeout(timer.current);
    setText("");
    update({ search: "" });
  }, [update]);

  return { text, onChange, submit, clear };
}
