import React, { FormEvent, useEffect, useState } from "react";

import { usePost } from "../../hooks/use-https";
import { POST_USER } from "../../constants/api-endpoints";
import { useUser } from "../../services/user";
import { useToast } from "../../hooks/use-toast";
import { t } from "../../services/i18n";
import ErrorView from "../../components/ErrorView";
import Icon from "../../ui/icon";
import Button from "../../ui/button";
import {
  PASSWORD_MIN_LENGTH,
  validateEmail,
  validateNewPassword,
  validateRequiredTrimmed,
} from "../../helpers/validation";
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
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
  }>({});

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

  const validateField = (
    field: "name" | "email" | "password",
    value: string
  ): string => {
    if (field === "name") {
      return validateRequiredTrimmed(
        value,
        t("auth.inputs.name.errors.empty.label")
      );
    }

    if (field === "email") {
      return validateEmail(
        value,
        t("auth.inputs.email.errors.empty.label"),
        t("auth.inputs.email.errors.invalid.label")
      );
    }

    return validateNewPassword(
      value,
      t("auth.inputs.password.errors.empty.label"),
      t("auth.inputs.password.errors.minLength.label")
    );
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const nextErrors = {
      name: validateField("name", name),
      email: validateField("email", email),
      password: validateField("password", password),
    };

    setErrors(nextErrors);
    if (nextErrors.name || nextErrors.email || nextErrors.password) {
      return;
    }

    execute(POST_USER, {
      name: name.trim(),
      email: email.trim(),
      password: password.trim(),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="form" noValidate>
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
          onChange={(e) => {
            setName(e.target.value);
            if (errors.name) {
              setErrors((prev) => ({ ...prev, name: "" }));
            }
          }}
          onBlur={() =>
            setErrors((prev) => ({
              ...prev,
              name: validateField("name", name),
            }))
          }
          className={`form-control ${errors.name ? "is-invalid" : ""}`}
          aria-invalid={Boolean(errors.name)}
          required
        />
        {errors.name && (
          <div className="invalid-feedback d-block" role="alert">
            {errors.name}
          </div>
        )}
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
          onChange={(e) => {
            onEmailChange(e.target.value);
            if (errors.email) {
              setErrors((prev) => ({ ...prev, email: "" }));
            }
          }}
          onBlur={() =>
            setErrors((prev) => ({
              ...prev,
              email: validateField("email", email),
            }))
          }
          className={`form-control ${errors.email ? "is-invalid" : ""}`}
          aria-invalid={Boolean(errors.email)}
          required
        />
        {errors.email && (
          <div className="invalid-feedback d-block" role="alert">
            {errors.email}
          </div>
        )}
      </div>
      <div className="form-row mb-3">
        <label htmlFor="auth-signup-password" className="form-label">
          {t("auth.inputs.password.label")}:
        </label>
        <div className="input-group has-validation">
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            id="auth-signup-password"
            autoComplete="new-password"
            value={password}
            minLength={PASSWORD_MIN_LENGTH}
            onChange={(e) => {
              setPassword(e.target.value);
              if (errors.password) {
                setErrors((prev) => ({ ...prev, password: "" }));
              }
            }}
            onBlur={() =>
              setErrors((prev) => ({
                ...prev,
                password: validateField("password", password),
              }))
            }
            className={`form-control ${errors.password ? "is-invalid" : ""}`}
            aria-invalid={Boolean(errors.password)}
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
          {errors.password && (
            <div className="invalid-feedback d-block" role="alert">
              {errors.password}
            </div>
          )}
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
