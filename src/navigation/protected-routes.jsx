import { Outlet, Navigate, useLocation } from "react-router-dom";
import { useCookies } from "react-cookie";

import { PAGES } from "../constants/navigation";

const ProtectedRoutes = () => {
  const [userContext] = useCookies();
  const location = useLocation();

  const isAuthenticated = !!userContext.token;

  return isAuthenticated ? (
    <Outlet />
  ) : (
    <Navigate to={PAGES.AUTH} replace state={{ from: location }} />
  );
};

export default ProtectedRoutes;
