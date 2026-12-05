import type { Dispatch, SetStateAction } from "react";

import type { User } from "../../types/commons";

export type AuthMode = "login" | "signup";

export interface LoginApiResponse {
  secureToken: string;
  user: User;
}

export interface SignupApiResponse extends User {
  token?: string;
}

export interface AuthRedirectLocation {
  pathname?: string;
  search?: string;
  hash?: string;
}

export interface AuthRedirectState {
  from?: AuthRedirectLocation;
}

export interface RequestResetPasswordModalProps {
  error: string | null;
  isLoading: boolean;
  isVisible: boolean;
  setIsVisible: Dispatch<SetStateAction<boolean>>;
  onSave: (email: string) => void;
}
