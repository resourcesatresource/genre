import React, { useCallback, useEffect, useState } from "react";
import {
  Navigate,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";

import Card from "../../ui/card";
import Icon from "../../ui/icon";
import { PAGES } from "../../constants/navigation";
import { POST_AUTH_REQUEST_RESET_PASSWORD } from "../../constants/api-endpoints";
import { usePost } from "../../hooks/use-https";
import { useToast } from "../../hooks/use-toast";
import { useAuthContext } from "../../store";
import { t } from "../../services/i18n";
import {Recovery} from "../../EmailFlow";
import LoginForm from "./login-form";
import SignupForm from "./signup-form";
import RequestResetPasswordModal from "./request-reset-password-modal";
import type { AuthMode } from "./types";
import { normalizeAuthMode, resolvePostAuthRedirect } from "./utils";

const AuthPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { isAuthenticated } = useAuthContext();
  const { openToast } = useToast();

  const activeMode: AuthMode = normalizeAuthMode(searchParams.get("mode"));
  const [email, setEmail] = useState("");
  const [isPasswordResetModalOpen, setIsPasswordResetModalOpen] =
    useState(false);

  const {
    execute: requestForResetPassword,
    error: requestResetPasswordError,
    loading: isRequestResetPasswordLoading,
    success: requestResetPasswordSuccess,
  } = usePost(POST_AUTH_REQUEST_RESET_PASSWORD, {
    lazy: true,
  });

  useEffect(() => {
    if (isAuthenticated) {
      const target = resolvePostAuthRedirect(location.state);
      navigate(target, { replace: true });
    }
  }, [isAuthenticated, location.state, navigate]);

  useEffect(() => {
    if (!requestResetPasswordError && requestResetPasswordSuccess) {
      setIsPasswordResetModalOpen(false);
      openToast("If the address is verified, check your inbox for a reset link.", "success");
    }
  }, [requestResetPasswordError, requestResetPasswordSuccess, openToast]);

  const setMode = useCallback(
    (nextMode: AuthMode) => {
      setIsPasswordResetModalOpen(false);
      setSearchParams(
        { mode: nextMode },
        { replace: true, state: location.state }
      );
    },
    [location.state, setSearchParams]
  );

  const onPasswordResetRequest = useCallback(
    (resetEmail: string) => {
      requestForResetPassword(POST_AUTH_REQUEST_RESET_PASSWORD, {
        email: resetEmail.trim(),
      });
    },
    [requestForResetPassword]
  );

  const isLoginMode = activeMode === "login";

  return (
    <div className="container my-3 my-sm-4">
      <div className="row justify-content-center">
        <div className="col-12 col-sm-10 col-md-8 col-lg-6">
          <div className={isPasswordResetModalOpen ? "d-none" : undefined}>
            <Card padding="xl" radius="lg" marginTop="none" marginBottom="lg">
              <div
                className="btn-group w-100 mb-3 mb-sm-4"
                role="tablist"
                aria-label="Authentication mode"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={isLoginMode}
                  className={`btn flex-fill w-50 d-flex align-items-center justify-content-center gap-2 text-nowrap px-2 px-sm-3 ${
                    isLoginMode
                      ? "btn-primary"
                      : "btn-outline-secondary text-body border-secondary-subtle"
                  }`}
                  onClick={() => setMode("login")}
                >
                  <Icon name="user" />
                  <span>{t("auth.tabs.login")}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={!isLoginMode}
                  className={`btn flex-fill w-50 d-flex align-items-center justify-content-center gap-2 text-nowrap px-2 px-sm-3 ${
                    !isLoginMode
                      ? "btn-primary"
                      : "btn-outline-secondary text-body border-secondary-subtle"
                  }`}
                  onClick={() => setMode("signup")}
                >
                  <Icon name="user-plus" />
                  <span>{t("auth.tabs.signup")}</span>
                </button>
              </div>

              <div className="text-center mb-4">
                <h1 className="h3 mb-1">
                  {isLoginMode ? t("auth.login.title") : t("auth.signup.title")}
                </h1>
                <p className="text-body-secondary mb-0">
                  {isLoginMode
                    ? t("auth.login.subtitle")
                    : t("auth.signup.subtitle")}
                </p>
              </div>

              {isLoginMode ? (
                <LoginForm
                  email={email}
                  onEmailChange={setEmail}
                  onForgotPassword={() => setIsPasswordResetModalOpen(true)}
                />
              ) : (
                <SignupForm
                  email={email}
                  onEmailChange={setEmail}
                  onSwitchToLogin={() => setMode("login")}
                />
              )}

              {isLoginMode&&<Recovery/>}
              <hr className="my-4 border-secondary opacity-25" />

              <p className="mb-0 text-center text-body-secondary">
                {isLoginMode
                  ? t("auth.login.switchPrompt")
                  : t("auth.signup.switchPrompt")}{" "}
                <button
                  type="button"
                  className="btn btn-link p-0 align-baseline"
                  onClick={() => setMode(isLoginMode ? "signup" : "login")}
                >
                  {isLoginMode
                    ? t("auth.login.switchAction")
                    : t("auth.signup.switchAction")}
                </button>
              </p>
            </Card>
          </div>

          <RequestResetPasswordModal
            error={requestResetPasswordError}
            isLoading={isRequestResetPasswordLoading}
            isVisible={isPasswordResetModalOpen}
            setIsVisible={setIsPasswordResetModalOpen}
            onSave={onPasswordResetRequest}
          />
        </div>
      </div>
    </div>
  );
};

export const AuthRouteAlias: React.FC<{ mode: AuthMode }> = ({ mode }) => {
  const location = useLocation();

  return (
    <Navigate
      to={`${PAGES.AUTH}?mode=${mode}`}
      replace
      state={location.state}
    />
  );
};

export default AuthPage;
