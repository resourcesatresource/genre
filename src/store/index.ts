import { useUser } from "../services/user";

/*
    This will fetch the data from UserContext (backed by localStorage)
*/
export const useAuthContext = () => {
  const { auth } = useUser();

  return {
    name: auth?.name,
    email: auth?.user,
    authToken: auth?.token,
    id: auth?._id ?? "",
    username: auth?.username,
    isAdmin: Boolean(auth?.isAdmin),
    isAuthenticated: Boolean(auth?.token),
  };
};
