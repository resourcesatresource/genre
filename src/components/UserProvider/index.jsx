import { EmailFlow } from "../../EmailFlow";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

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
const PROFILE_HEADER_STORAGE_KEY = "genre-profile-header";

const readCachedImage = (storageKey, fieldKey, userId) => {
  if (!userId) return null;
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.userId === userId ? (parsed[fieldKey] ?? null) : null;
  } catch {
    return null;
  }
};

const writeCachedImage = (storageKey, fieldKey, userId, value) => {
  try {
    if (!userId || !value) {
      localStorage.removeItem(storageKey);
      return;
    }
    localStorage.setItem(
      storageKey,
      JSON.stringify({ userId, [fieldKey]: value }),
    );
  } catch {
    // Ignore storage quota / privacy mode errors
  }
};

const readCachedProfileImage = (userId) =>
  readCachedImage(PROFILE_IMAGE_STORAGE_KEY, "profileImage", userId);

const writeCachedProfileImage = (userId, profileImage) =>
  writeCachedImage(
    PROFILE_IMAGE_STORAGE_KEY,
    "profileImage",
    userId,
    profileImage,
  );

const readCachedProfileHeader = (userId) =>
  readCachedImage(PROFILE_HEADER_STORAGE_KEY, "profileHeader", userId);

const writeCachedProfileHeader = (userId, profileHeader) =>
  writeCachedImage(
    PROFILE_HEADER_STORAGE_KEY,
    "profileHeader",
    userId,
    profileHeader,
  );

const UserProvider = ({ children }) => {
  const [check, setCheck] = useState(null);
  const [failed, setFailed] = useState(false);
  const [auth, setAuth] = useState(() => readStoredAuth());
  const [profileImage, setProfileImage] = useState(() =>
    readCachedProfileImage(auth?._id),
  );
  const [profileHeader, setProfileHeader] = useState(() =>
    readCachedProfileHeader(auth?._id),
  );
  const [isProfileLoading, setIsProfileLoading] = useState(false);
  const [verifiedAccess, setVerifiedAccess] = useState(null);
  const requestVersion = useRef(0);

  const token = auth?.token;
  const userId = auth?._id;
  const verifiedRole =
    verifiedAccess && token && verifiedAccess.token === token
      ? verifiedAccess.role
      : null;

  const updateProfileImage = useCallback(
    (nextImage, targetUserId = userId) => {
      const normalized = nextImage ?? null;
      setProfileImage(normalized);
      writeCachedProfileImage(targetUserId, normalized);
    },
    [userId],
  );

  const updateProfileHeader = useCallback(
    (nextHeader, targetUserId = userId) => {
      const normalized = nextHeader ?? null;
      setProfileHeader(normalized);
      writeCachedProfileHeader(targetUserId, normalized);
    },
    [userId],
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

      if (
        Object.prototype.hasOwnProperty.call(userData ?? {}, "profileImage")
      ) {
        updateProfileImage(
          userData.profileImage ?? null,
          userData?._id ?? userId,
        );
      }

      if (
        Object.prototype.hasOwnProperty.call(userData ?? {}, "profileHeader")
      ) {
        updateProfileHeader(
          userData.profileHeader ?? null,
          userData?._id ?? userId,
        );
      }
    },
    [updateProfileImage, updateProfileHeader, userId],
  );

  const logout = useCallback(() => {
    requestVersion.current++;
    setVerifiedAccess(null);
    clearStoredAuth();
    setAuth(null);
    setProfileImage(null);
    setProfileHeader(null);
    writeCachedProfileImage(null, null);
    writeCachedProfileHeader(null, null);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!token) {
      setProfileImage(null);
      setProfileHeader(null);
      return;
    }

    const version = ++requestVersion.current;
    setFailed(false);
    setVerifiedAccess(null);
    setIsProfileLoading(true);
    try {
      const response = await axios.post(
        `${configs.API_BASE_URL}${POST_AUTH_VERIFY_TOKEN}`,
        { token },
      );
      const verifiedUser = response?.data?.user;
      if (
        version !== requestVersion.current ||
        readStoredAuth()?.token !== token
      )
        return;
      setCheck({
        token,
        email: verifiedUser?.email,
        pending: !!response.data.verificationRequired,
      });
      if (
        verifiedUser &&
        ["user", "admin", "superUser"].includes(verifiedUser.role)
      ) {
        setVerifiedAccess({ token, role: verifiedUser.role });
        authenticateUser({ ...verifiedUser, token });
      }
    } catch (error) {
      if (
        version !== requestVersion.current ||
        readStoredAuth()?.token !== token
      )
        return;
      setFailed(true);
      const status = error?.response?.status;
      const message = error?.response?.data?.message;
      const isRejectedToken =
        status === 401 ||
        status === 403 ||
        ((status === 400 || status === 502) &&
          message === "Invalid credentials!");

      if (isRejectedToken) {
        toast.error(
          "Your session has expired or is no longer valid. Please sign in again.",
        );
        logout();
      }
      // Keep existing state on transient network / server startup failures
    } finally {
      if (version === requestVersion.current) setIsProfileLoading(false);
    }
  }, [token, authenticateUser, logout]);

  useEffect(() => {
    const handleStorageChange = (event) => {
      if (event.key === AUTH_STORAGE_KEY) {
        const nextAuth = readStoredAuth();
        setAuth(nextAuth);
        if (!nextAuth?.token) {
          setProfileImage(null);
          setProfileHeader(null);
        }
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  useEffect(() => {
    if (!token) {
      setProfileImage(null);
      setProfileHeader(null);
      return;
    }

    const cachedImage = readCachedProfileImage(userId);
    if (cachedImage) {
      setProfileImage(cachedImage);
    }
    const cachedHeader = readCachedProfileHeader(userId);
    if (cachedHeader) {
      setProfileHeader(cachedHeader);
    }
    refreshProfile();
  }, [token, userId, refreshProfile]);

  useEffect(() => {
    if (!token) {
      setVerifiedAccess(null);
      return;
    }
    const refresh = () => refreshProfile();
    window.addEventListener("focus", refresh);
    window.addEventListener("role-access-denied", refresh);
    return () => {
      window.removeEventListener("focus", refresh);
      window.removeEventListener("role-access-denied", refresh);
    };
  }, [token, refreshProfile]);

  const contextValue = useMemo(
    () => ({
      auth,
      verifiedRole,
      authenticateUser,
      logout,
      profileImage,
      profileHeader,
      isProfileLoading,
      refreshProfile,
      updateProfileImage,
      updateProfileHeader,
    }),
    [
      auth,
      verifiedRole,
      authenticateUser,
      logout,
      profileImage,
      profileHeader,
      isProfileLoading,
      refreshProfile,
      updateProfileImage,
      updateProfileHeader,
    ],
  );

  let verificationGate = null;
  if (token && check?.token !== token)
    verificationGate = (
      <main className="email-check">
        {failed ? (
          <>
            <p>Unable to check your account.</p>
            <button
              onClick={() => {
                setFailed(false);
                refreshProfile();
              }}
            >
              Try again
            </button>{" "}
            <button onClick={logout}>Sign out</button>
          </>
        ) : (
          <p role="status">Checking your account…</p>
        )}
      </main>
    );
  else if (token && check?.pending)
    verificationGate = (
      <main className="email-check">
        <h1>Verify your email</h1>
        <p>
          Confirm your address or correct it below. To use a different address,
          enter your current password.
        </p>
        <EmailFlow
          key={token}
          purpose="account"
          current={check.email}
          token={token}
          cancel={logout}
          done={(token, user) => authenticateUser({ ...user, token })}
        />
        <a href="/recover">Recover an account</a>
      </main>
    );
  return (
    <UserContext.Provider value={{ ...contextValue, verificationGate }}>
      {children}
    </UserContext.Provider>
  );
};

export default UserProvider;
