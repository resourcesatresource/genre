import { PAGES } from "../../constants/navigation";
import type { AuthMode, AuthRedirectState } from "./types";

const AUTH_ROUTES = new Set([PAGES.AUTH, PAGES.LOGIN, PAGES.REGISTER]);

export const normalizeAuthMode = (modeParam?: string | null): AuthMode => {
  const normalized = modeParam?.trim().toLowerCase();
  if (normalized === "signup" || normalized === "register") {
    return "signup";
  }

  return "login";
};

export const resolvePostAuthRedirect = (state: unknown): string => {
  const from = (state as AuthRedirectState | null | undefined)?.from;
  if (!from?.pathname || AUTH_ROUTES.has(from.pathname)) {
    return PAGES.HOME;
  }

  return `${from.pathname}${from.search ?? ""}${from.hash ?? ""}`;
};
