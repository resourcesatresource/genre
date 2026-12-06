import { createContext, useContext } from "react";

export const UserContext = createContext({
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
