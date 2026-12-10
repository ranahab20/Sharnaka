import { useEffect, useState } from "react";

// Returns `value` after it has stopped changing for `delay` ms.
// Use it for search inputs: const debouncedSearch = useDebouncedValue(search);
export function useDebouncedValue(value, delay = 350) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}
