import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useCookies } from "react-cookie";

import configs from "../../configs";
import { AUTH_COOKIE_KEYS, getAuthCookieOptions } from "../../constants/auth";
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
  const [cookies, setCookies, removeCookies] = useCookies(AUTH_COOKIE_KEYS);
  const [profileImage, setProfileImage] = useState(() =>
    readCachedProfileImage(cookies._id)
  );
  const [isProfileLoading, setIsProfileLoading] = useState(false);

  const token = cookies.token;
  const userId = cookies._id;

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
      const normalizedUser = {
        ...userData,
        user: userData?.user ?? userData?.email,
      };

      const cookieOptions = getAuthCookieOptions();

      AUTH_COOKIE_KEYS.forEach((key) => {
        if (normalizedUser[key] !== undefined && normalizedUser[key] !== null) {
          setCookies(key, normalizedUser[key], cookieOptions);
        }
      });

      if (Object.prototype.hasOwnProperty.call(userData ?? {}, "profileImage")) {
        updateProfileImage(
          userData.profileImage ?? null,
          userData?._id ?? userId
        );
      }
    },
    [setCookies, updateProfileImage, userId]
  );

  const logout = useCallback(() => {
    const cookieOptions = getAuthCookieOptions(false);
    AUTH_COOKIE_KEYS.forEach((key) => removeCookies(key, cookieOptions));
    setProfileImage(null);
    writeCachedProfileImage(null, null);
  }, [removeCookies]);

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
    } catch {
      // Keep existing state if background verification fails
    } finally {
      setIsProfileLoading(false);
    }
  }, [token, authenticateUser]);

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
      authenticateUser,
      logout,
      profileImage,
      isProfileLoading,
      refreshProfile,
      updateProfileImage,
    }),
    [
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
