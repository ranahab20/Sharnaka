import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuthStore } from "../Store/auth-store";

// Layout route for pages that need a logged-in user.
// Logged out -> /login with state.from = the current path (login sends them back).
function RequireAuth({ children }) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const location = useLocation();

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }

  return children ?? <Outlet />;
}

export default RequireAuth;
