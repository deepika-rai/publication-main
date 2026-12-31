import { Navigate, Outlet } from "react-router-dom";
import { useAppContext } from "../context/AppContext";

/**
 * Redirects to home (which triggers the Login modal) if the user is not
 * authenticated. Uses the cookie-based `user` from AppContext — not localStorage.
 */
const ProtectedUserRoute = () => {
  const { user, authLoading } = useAppContext();

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-400 text-sm">Loading…</p>
      </div>
    );
  }

  return user ? <Outlet /> : <Navigate to="/" replace />;
};

export default ProtectedUserRoute;
