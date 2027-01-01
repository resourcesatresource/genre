import { createContext, useContext } from "react";

export const UserContext = createContext({
  /** @type {import("../../constants/auth").StoredAuth | null} */
  auth: null,
  /** @type {import("react").ReactNode} */
  verificationGate: null,
  /** @type {"user" | "admin" | "superUser" | null} */
  verifiedRole: null,
  authenticateUser: (user) => user,
  logout: () => {},
  /** @type {string | null} */
  profileImage: null,
  isProfileLoading: false,
  refreshProfile: async () => {},
  updateProfileImage: (image, targetUserId) => ({
    image,
    targetUserId,
  }),
});

export const useUser = () => {
  return useContext(UserContext);
};
