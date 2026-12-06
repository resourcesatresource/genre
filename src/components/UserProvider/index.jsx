import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";

import configs from "../../configs";
import {
  AUTH_STORAGE_KEY,
  clearStoredAuth,
  normalizeStoredAuth,
  readStoredAuth,
  writeStoredAuth,
} from "../../constants/auth";
import { POST_AUTH_VERIFY_TOKEN } from "../../constants/api-endpoints";
import { UserContext } from "../../services/user";

const PROFILE_IMAGE_STORAGE_KEY = "genre-profile-image";

const readCachedProfileImage = (userId) => {
  if (!userId) return null;
  try {
    const raw = localStorage.getItem(PROFILE_IMAGE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.userId === userId ? parsed.profileImage ?? null : null;
  } catch {
    return null;
  }
};

const writeCachedProfileImage = (userId, profileImage) => {
  try {
    if (!userId || !profileImage) {
      localStorage.removeItem(PROFILE_IMAGE_STORAGE_KEY);
      return;
    }
    localStorage.setItem(
      PROFILE_IMAGE_STORAGE_KEY,
      JSON.stringify({ userId, profileImage })
    );
  } catch {
    // Ignore storage quota / privacy mode errors
  }
};

const UserProvider = ({ children }) => {
  const [auth, setAuth] = useState(() => readStoredAuth());
  const [profileImage, setProfileImage] = useState(() =>
    readCachedProfileImage(auth?._id)
  );
  const [isProfileLoading, setIsProfileLoading] = useState(false);

  const token = auth?.token;
  const userId = auth?._id;

  const updateProfileImage = useCallback(
    (nextImage, targetUserId = userId) => {
      const normalized = nextImage ?? null;
      setProfileImage(normalized);
      writeCachedProfileImage(targetUserId, normalized);
    },
    [userId]
  );

  const authenticateUser = useCallback(
    (userData) => {
      setAuth((prev) => {
        const nextAuth = normalizeStoredAuth(userData, prev);
        writeStoredAuth(nextAuth);

        if (
          prev &&
          nextAuth &&
          prev.token === nextAuth.token &&
          prev.user === nextAuth.user &&
          prev.isAdmin === nextAuth.isAdmin &&
          prev._id === nextAuth._id &&
          prev.name === nextAuth.name &&
          prev.username === nextAuth.username
        ) {
          return prev;
        }

        return nextAuth;
      });

      if (Object.prototype.hasOwnProperty.call(userData ?? {}, "profileImage")) {
        updateProfileImage(
          userData.profileImage ?? null,
          userData?._id ?? userId
        );
      }
    },
    [updateProfileImage, userId]
  );

  const logout = useCallback(() => {
    clearStoredAuth();
    setAuth(null);
    setProfileImage(null);
    writeCachedProfileImage(null, null);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!token) {
      setProfileImage(null);
      return;
    }

    setIsProfileLoading(true);
    try {
      const response = await axios.post(
        `${configs.API_BASE_URL}${POST_AUTH_VERIFY_TOKEN}`,
        { token }
      );
      const verifiedUser = response?.data?.user;
      if (verifiedUser) {
        authenticateUser({ ...verifiedUser, token });
      }
    } catch (error) {
      const status = error?.response?.status;
      const message = error?.response?.data?.message;
      const isRejectedToken =
        status === 401 ||
        status === 403 ||
        ((status === 400 || status === 502) &&
          message === "Invalid credentials!");

      if (isRejectedToken) {
        logout();
      }
      // Keep existing state on transient network / server startup failures
    } finally {
      setIsProfileLoading(false);
    }
  }, [token, authenticateUser, logout]);

  useEffect(() => {
    const handleStorageChange = (event) => {
      if (event.key === AUTH_STORAGE_KEY) {
        const nextAuth = readStoredAuth();
        setAuth(nextAuth);
        if (!nextAuth?.token) {
          setProfileImage(null);
        }
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  useEffect(() => {
    if (!token) {
      setProfileImage(null);
      return;
    }

    const cached = readCachedProfileImage(userId);
    if (cached) {
      setProfileImage(cached);
    }
    refreshProfile();
  }, [token, userId, refreshProfile]);

  const contextValue = useMemo(
    () => ({
      auth,
      authenticateUser,
      logout,
      profileImage,
      isProfileLoading,
      refreshProfile,
      updateProfileImage,
    }),
    [
      auth,
      authenticateUser,
      logout,
      profileImage,
      isProfileLoading,
      refreshProfile,
      updateProfileImage,
    ]
  );

  return (
    <UserContext.Provider value={contextValue}>
      {children}
    </UserContext.Provider>
  );
};

export default UserProvider;
