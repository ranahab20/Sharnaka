import { getRedirectTarget } from "../../lib/navigation";

// Input class for the auth forms; red border and tint when the field has an error.
export function fieldClass(hasError) {
  return [
    "h-10 w-full rounded-xl border px-3 text-xs font-medium text-text placeholder:text-text/50 focus:outline-none",
    hasError
      ? "border-rose-ink bg-[#fff7f5] dark:bg-rose-soft focus:border-rose-ink"
      : "border-border/90 bg-[#f8faf9] focus:border-primary focus:bg-white dark:bg-surface-alt dark:focus:bg-surface",
  ].join(" ");
}

// Admins go to /admin, parents to /account, unless state.from names a page they may open.
export function targetAfterAuth(user, state) {
  if (user?.role === "ADMIN") {
    const from = getRedirectTarget(state, "/admin");
    return from.startsWith("/admin") ? from : "/admin";
  }
  const from = getRedirectTarget(state, "/account");
  return from.startsWith("/admin") ? "/account" : from;
}

// Backend rule: at least 8 characters with an upper-case letter, a lower-case letter and a digit.
export const isStrongPassword = (value) =>
  value.length >= 8 && /[a-z]/.test(value) && /[A-Z]/.test(value) && /\d/.test(value);

export const isValidEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

export const isValidPhone = (value) => /^\+?\d{8,15}$/.test(value);
