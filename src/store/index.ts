import { useUser } from "../services/user";

/*
    This will fetch the data from UserContext (backed by localStorage)
*/
export const useAuthContext = () => {
  const { auth, verifiedRole, isProfileLoading } = useUser();

  return {
    name: auth?.name,
    email: auth?.user,
    authToken: auth?.token,
    id: auth?._id ?? "",
    username: auth?.username,
    role: verifiedRole,
    isRoleLoading: isProfileLoading,
    isAdmin: verifiedRole === "admin" || verifiedRole === "superUser",
    isSuperAdmin: verifiedRole === "superUser",
    isAuthenticated: Boolean(auth?.token),
  };
};
