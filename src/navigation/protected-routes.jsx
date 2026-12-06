import { Outlet, Navigate, useLocation } from "react-router-dom";

import { PAGES } from "../constants/navigation";
import { useAuthContext } from "../store";

const ProtectedRoutes = () => {
  const { isAuthenticated } = useAuthContext();
  const location = useLocation();

  return isAuthenticated ? (
    <Outlet />
  ) : (
    <Navigate to={PAGES.AUTH} replace state={{ from: location }} />
  );
};

export default ProtectedRoutes;
