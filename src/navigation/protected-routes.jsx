import { Outlet, Navigate, useLocation } from "react-router-dom";

import { useUser } from "../services/user";
import { PAGES } from "../constants/navigation";
import { useAuthContext } from "../store";

const ProtectedRoutes = ({ superUserOnly = false }) => {
  const { isAuthenticated, isSuperAdmin, role, isRoleLoading } = useAuthContext();
  const location = useLocation();
  const { verificationGate } = useUser();
  if (isAuthenticated && verificationGate) return verificationGate;

  if (isAuthenticated && superUserOnly && !isSuperAdmin) {
    return <main className="container"><h1>{isRoleLoading ? "Checking access…" : "Access unavailable"}</h1><p>{role ? "Only the super user can access this page." : "Your access could not be verified. Try again when the connection is available."}</p></main>;
  }

  return isAuthenticated ? (
    <Outlet />
  ) : (
    <Navigate to={PAGES.AUTH} replace state={{ from: location }} />
  );
};

export default ProtectedRoutes;
