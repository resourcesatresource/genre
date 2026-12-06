export const AUTH_STORAGE_KEY = "genre-auth";

const LEGACY_AUTH_COOKIE_KEYS = [
  "token",
  "user",
  "isAdmin",
  "_id",
  "name",
  "username",
];

export interface StoredAuth {
  token?: string;
  user?: string;
  isAdmin?: boolean;
  _id?: string;
  name?: string;
  username?: string;
}

const normalizeIsAdmin = (value: unknown): boolean =>
  value === true || value === "true";

export const normalizeStoredAuth = (
  data: Record<string, any> | null | undefined,
  previous?: StoredAuth | null
): StoredAuth | null => {
  if (!data && !previous) {
    return null;
  }

  const next: StoredAuth = {
    ...(previous ?? {}),
  };

  if (data?.token !== undefined && data?.token !== null) {
    next.token = String(data.token);
  }
  const email = data?.user ?? data?.email;
  if (email !== undefined && email !== null) {
    next.user = String(email);
  }
  if (data?.isAdmin !== undefined && data?.isAdmin !== null) {
    next.isAdmin = normalizeIsAdmin(data.isAdmin);
  }
  if (data?._id !== undefined && data?._id !== null) {
    next._id = String(data._id);
  }
  if (data?.name !== undefined && data?.name !== null) {
    next.name = String(data.name);
  }
  if (data?.username !== undefined && data?.username !== null) {
    next.username = String(data.username);
  }

  return next.token ? next : null;
};

export const readStoredAuth = (): StoredAuth | null => {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") {
      return null;
    }
    return normalizeStoredAuth(parsed);
  } catch {
    return null;
  }
};

export const writeStoredAuth = (auth: StoredAuth | null): void => {
  if (typeof window === "undefined") {
    return;
  }

  try {
    if (!auth?.token) {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
      return;
    }
    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(auth));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
};

export const clearLegacyAuthCookies = (): void => {
  if (typeof document === "undefined") {
    return;
  }

  LEGACY_AUTH_COOKIE_KEYS.forEach((key) => {
    document.cookie = `${key}=; path=/; max-age=0; expires=Thu, 01 Jan 1970 00:00:01 GMT`;
  });
};

export const clearStoredAuth = (): void => {
  writeStoredAuth(null);
  clearLegacyAuthCookies();
};
