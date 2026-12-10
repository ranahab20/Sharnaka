// Lets non-React code (the axios layer) navigate with React Router.
// <NavigationBridge /> registers the router's navigate function on mount.

let navigateFn = null;

export function registerNavigate(fn) {
  navigateFn = fn;
  return () => {
    if (navigateFn === fn) navigateFn = null;
  };
}

const AUTH_PATHS = ["/login", "/register"];

// Current path + query string, used as `state.from` for the login page.
export function currentPath() {
  const { pathname, search } = window.location;
  return `${pathname}${search}`;
}

// Sends the user to /login and remembers where they were.
export function redirectToLogin(from = currentPath()) {
  if (AUTH_PATHS.some((path) => window.location.pathname.startsWith(path))) {
    return;
  }
  const state = { from };
  if (navigateFn) {
    navigateFn("/login", { replace: true, state });
  } else {
    window.location.assign("/login");
  }
}

// Reads `state.from` (a path string or a location object) and returns a safe
// in-app path to go back to after login or register.
export function getRedirectTarget(state, fallback = "/account") {
  const from = state?.from;
  let path = null;
  if (typeof from === "string") {
    path = from;
  } else if (from?.pathname) {
    path = `${from.pathname}${from.search ?? ""}${from.hash ?? ""}`;
  }
  if (!path || !path.startsWith("/") || path.startsWith("//")) return fallback;
  if (AUTH_PATHS.some((authPath) => path.startsWith(authPath))) return fallback;
  return path;
}
