import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuthStore } from "../Store/auth-store";

// Layout route for the admin panel.
// Logged out -> /login (with state.from). Logged in but not ADMIN -> /account.
function RequireAdmin({ children }) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isAdmin = useAuthStore((state) => state.isAdmin);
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

  if (!isAdmin) {
    return <Navigate to="/account" replace />;
  }

  return children ?? <Outlet />;
}

export default RequireAdmin;
