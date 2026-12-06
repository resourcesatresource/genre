import { useCookies } from "react-cookie";
import { AUTH_COOKIE_KEYS } from "../constants/auth";

/*
    This will fetch the data from the cookies
*/
export const useAuthContext = () => {
  const [userContext] = useCookies(AUTH_COOKIE_KEYS);

  return {
    name: userContext.name,
    email: userContext.user,
    authToken: userContext.token,
    id: userContext._id,
    username: userContext.username,
    isAdmin: userContext.isAdmin === true || userContext.isAdmin === "true",
    isAuthenticated: !!userContext.token,
  };
};
