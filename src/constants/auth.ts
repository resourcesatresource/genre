import type { CookieSetOptions } from "universal-cookie";

export const AUTH_COOKIE_KEYS = [
  "token",
  "user",
  "isAdmin",
  "_id",
  "name",
  "username",
];

export const AUTH_COOKIE_MAX_AGE_SECONDS = 7 * 24 * 60 * 60;

const isHttpsContext = (): boolean =>
  typeof window !== "undefined" && window.location?.protocol === "https:";

/**
 * Builds consistent cookie attributes so auth cookies persist for 7 days
 * across mobile browser restarts and are removed cleanly on logout.
 */
export const getAuthCookieOptions = (
  includeExpiry = true
): CookieSetOptions => ({
  path: "/",
  sameSite: "lax",
  ...(isHttpsContext() && { secure: true }),
  ...(includeExpiry && { maxAge: AUTH_COOKIE_MAX_AGE_SECONDS }),
});
