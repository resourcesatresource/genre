import React, { FormEvent, useEffect, useState } from "react";

import { usePost } from "../../hooks/use-https";
import { POST_AUTH } from "../../constants/api-endpoints";
import { useUser } from "../../services/user";
import ErrorView from "../../components/ErrorView";
import Icon from "../../ui/icon";
import Button from "../../ui/button";
import { t } from "../../services/i18n";
import type { LoginApiResponse } from "./types";

interface LoginFormProps {
  email: string;
  onEmailChange: (email: string) => void;
  onForgotPassword: () => void;
}

const LoginForm: React.FC<LoginFormProps> = ({
  email,
  onEmailChange,
  onForgotPassword,
}) => {
  const { authenticateUser } = useUser();

  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const {
    execute: loginUser,
    error: authenticationError,
    data: authContext,
    loading,
  } = usePost<LoginApiResponse>(POST_AUTH, {
    lazy: true,
  });

  useEffect(() => {
    if (!authenticationError && authContext?.secureToken && authContext?.user) {
      authenticateUser({
        ...authContext.user,
        token: authContext.secureToken,
      });
    }
  }, [authContext, authenticationError, authenticateUser]);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    loginUser(POST_AUTH, {
      email: email.trim(),
      password,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="form">
      <div className="form-row mb-3">
        <label htmlFor="auth-login-email" className="form-label">
          {t("auth.inputs.email.label")}:
        </label>
        <input
          type="email"
          name="email"
          id="auth-login-email"
          autoComplete="email"
          onChange={(e) => onEmailChange(e.target.value)}
          value={email}
          className="form-control"
          required
        />
      </div>
      <div className="form-row mb-3">
        <label htmlFor="auth-login-password" className="form-label">
          {t("auth.inputs.password.label")}:
        </label>
        <div className="input-group">
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            id="auth-login-password"
            autoComplete="current-password"
            onChange={(e) => setPassword(e.target.value)}
            value={password}
            className="form-control"
            required
          />
          <button
            className="btn border border-secondary-subtle"
            type="button"
            aria-label={showPassword ? "Hide password" : "Show password"}
            onClick={() => setShowPassword((prev) => !prev)}
          >
            <Icon type="solid" name={showPassword ? "eye-slash" : "eye"} />
          </button>
        </div>
      </div>
      <div className="d-grid">
        <Button
          icon="sign-in-alt"
          type="submit"
          disabled={loading}
          isLoading={loading}
        >
          {t("auth.login.submit")}
        </Button>
      </div>
      <ErrorView mode="danger" error={authenticationError ?? undefined} />
      <p className="mt-3 mb-0 text-center">
        <strong className="text-danger">
          {t("auth.login.forgotPasswordPrompt")}
        </strong>{" "}
        <button
          type="button"
          className="btn btn-link p-0 align-baseline"
          onClick={onForgotPassword}
        >
          {t("auth.login.forgotPasswordAction")}
        </button>
      </p>
    </form>
  );
};

export default LoginForm;
