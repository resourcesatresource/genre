import React, { FormEvent, useEffect, useState } from "react";

import { usePost } from "../../hooks/use-https";
import { POST_USER } from "../../constants/api-endpoints";
import { useUser } from "../../services/user";
import { useToast } from "../../hooks/use-toast";
import { t } from "../../services/i18n";
import ErrorView from "../../components/ErrorView";
import Icon from "../../ui/icon";
import Button from "../../ui/button";
import type { SignupApiResponse } from "./types";

interface SignupFormProps {
  email: string;
  onEmailChange: (email: string) => void;
  onSwitchToLogin: () => void;
}

const SignupForm: React.FC<SignupFormProps> = ({
  email,
  onEmailChange,
  onSwitchToLogin,
}) => {
  const { authenticateUser } = useUser();
  const { openToast } = useToast();

  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const { data, error, execute, loading } = usePost<SignupApiResponse>(
    POST_USER,
    {
      lazy: true,
    }
  );

  useEffect(() => {
    if (!error && data) {
      openToast(t("auth.signup.toasts.successful_signup.label"), "success");

      if (data.token) {
        authenticateUser(data);
      } else {
        onSwitchToLogin();
      }
    }
  }, [data, error, authenticateUser, openToast, onSwitchToLogin]);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    execute(POST_USER, {
      name: name.trim(),
      email: email.trim(),
      password,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="form">
      <div className="form-row mb-3">
        <label htmlFor="auth-signup-name" className="form-label">
          {t("auth.inputs.name.label")}:
        </label>
        <input
          type="text"
          name="name"
          id="auth-signup-name"
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="form-control"
          required
        />
      </div>
      <div className="form-row mb-3">
        <label htmlFor="auth-signup-email" className="form-label">
          {t("auth.inputs.email.label")}:
        </label>
        <input
          type="email"
          name="email"
          id="auth-signup-email"
          autoComplete="email"
          value={email}
          onChange={(e) => onEmailChange(e.target.value)}
          className="form-control"
          required
        />
      </div>
      <div className="form-row mb-3">
        <label htmlFor="auth-signup-password" className="form-label">
          {t("auth.inputs.password.label")}:
        </label>
        <div className="input-group">
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            id="auth-signup-password"
            autoComplete="new-password"
            value={password}
            minLength={5}
            onChange={(e) => setPassword(e.target.value)}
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
          type="submit"
          icon="user-plus"
          disabled={loading}
          isLoading={loading}
        >
          {t("auth.signup.submit")}
        </Button>
      </div>
      <ErrorView mode="danger" error={error ?? undefined} />
    </form>
  );
};

export default SignupForm;
