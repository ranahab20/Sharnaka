import { create } from "zustand";

// Tiny toast queue. Render <Toaster /> once (App.jsx does), then call
// toast.success("تم الحفظ"), toast.error(getErrorMessage(err)), toast.info("...").

let nextId = 1;
const DEFAULT_DURATION = 4000;

export const useToastStore = create((set, get) => ({
  toasts: [],
  show: ({ type = "info", message, duration = DEFAULT_DURATION }) => {
    if (!message) return null;
    const id = nextId++;
    set({ toasts: [...get().toasts, { id, type, message }] });
    if (duration > 0) {
      setTimeout(() => get().dismiss(id), duration);
    }
    return id;
  },
  dismiss: (id) => set({ toasts: get().toasts.filter((item) => item.id !== id) }),
  clear: () => set({ toasts: [] }),
}));

const show = (type) => (message, options = {}) =>
  useToastStore.getState().show({ type, message, ...options });

export const toast = {
  success: show("success"),
  error: show("error"),
  info: show("info"),
  dismiss: (id) => useToastStore.getState().dismiss(id),
};
