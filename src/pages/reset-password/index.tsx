import { useEffect, useState } from "react";
import { snakeCase } from "lodash";

import Button from "../../ui/button";
import InputText from "../../ui/input-text";
import PageWrapper from "../../ui/page-wrapper";
import { InputFields } from "./types";
import { usePost } from "../../hooks/use-https";
import {
  POST_AUTH_RESET_PASSWORD,
  POST_AUTH_VERIFY_RESET_TOKEN,
} from "../../constants/api-endpoints";
import { useToast } from "../../hooks/use-toast";
import { t } from "../../services/i18n";
import { PAGES } from "../../constants/navigation";
import { useNavigation } from "../../hooks/use-navigation";
import Card from "../../ui/card";
import ErrorView from "../../components/ErrorView";
import {
  validateConfirmPassword,
  validateNewPassword,
} from "../../helpers/validation";

const ResetPassword = () => {
  const { openToast } = useToast();
  const { getQueryParams, navigateTo } = useNavigation();

  const { token } = getQueryParams<{ token?: string }>();

  const [validationToken, setValidationToken] = useState<string>();

  const [inputFields, setInputFields] = useState({
    newPassword: "",
    confirmedNewPassword: "",
  });

  const [errors, setErrors] = useState({
    newPassword: "",
    confirmedNewPassword: "",
  });

  const {
    execute: verifyToken,
    error: verifyTokenError,
    loading: verifyTokenLoading,
  } = usePost(POST_AUTH_VERIFY_RESET_TOKEN, {
    lazy: true,
  });

  const { execute, error, success, errorKind, loading } = usePost(
    POST_AUTH_RESET_PASSWORD,
    {
      lazy: true,
    }
  );

  const onInputChange = (value: string, field: InputFields) => {
    setErrors((prev) => ({
      ...prev,
      [field]: "",
    }));
    setInputFields((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const getFieldError = (field: InputFields): string => {
    const emptyMessage = t(
      `reset_password.inputs.${snakeCase(field)}.errors.empty.label`
    );

    if (field === InputFields.newPassword) {
      return validateNewPassword(
        inputFields.newPassword,
        emptyMessage,
        t("reset_password.inputs.new_password.errors.minLength.label")
      );
    }

    return validateConfirmPassword(
      inputFields.newPassword,
      inputFields.confirmedNewPassword,
      emptyMessage,
      t("reset_password.inputs.confirmed_new_password.errors.notSame.label")
    );
  };

  const validateSingleField = (field: InputFields) => {
    const fieldError = getFieldError(field);
    setErrors((prev) => ({
      ...prev,
      [field]: fieldError,
    }));
  };

  const onResetPassword = () => {
    const nextErrors = {
      newPassword: getFieldError(InputFields.newPassword),
      confirmedNewPassword: getFieldError(InputFields.confirmedNewPassword),
    };

    setErrors(nextErrors);

    if (nextErrors.newPassword || nextErrors.confirmedNewPassword) {
      return;
    }

    execute(POST_AUTH_RESET_PASSWORD, {
      validationToken,
      newPassword: inputFields.newPassword.trim(),
    });
  };

  useEffect(() => {
    if (!error && success) {
      openToast(
        t("reset_password.toasts.successful_password_change.label"),
        "success"
      );

      setInputFields({ newPassword: "", confirmedNewPassword: "" });
      setErrors({ newPassword: "", confirmedNewPassword: "" });
      navigateTo(PAGES.AUTH);
    }
  }, [success, error, errorKind]);

  useEffect(() => {
    if (!token) {
      navigateTo(PAGES.HOME);

      return;
    }

    setValidationToken(token);
    verifyToken(POST_AUTH_VERIFY_RESET_TOKEN, { token });
  }, [token]);

  useEffect(() => {
    if (verifyTokenError) {
      openToast(t("reset_password.toasts.invalid_credentials.label"), "error");

      setInputFields({ newPassword: "", confirmedNewPassword: "" });
      setErrors({ newPassword: "", confirmedNewPassword: "" });
      navigateTo(PAGES.HOME);
    }
  }, [verifyTokenError]);

  return (
    <PageWrapper isLoading={verifyTokenLoading}>
      <ErrorView error={error ?? undefined} mode="danger"></ErrorView>
      <Card padding="lg">
        <InputText
          type="password"
          showPasswordToggle
          autoComplete="new-password"
          label={t("reset_password.inputs.new_password.label")}
          value={inputFields.newPassword}
          error={errors.newPassword}
          onChange={(v: string) => onInputChange(v, InputFields.newPassword)}
          onBlur={() => validateSingleField(InputFields.newPassword)}
        />

        <InputText
          type="password"
          showPasswordToggle
          autoComplete="new-password"
          label={t("reset_password.inputs.confirmed_new_password.label")}
          value={inputFields.confirmedNewPassword}
          error={errors.confirmedNewPassword}
          onChange={(v: string) =>
            onInputChange(v, InputFields.confirmedNewPassword)
          }
          onBlur={() => validateSingleField(InputFields.confirmedNewPassword)}
        />

        <Button
          icon="key"
          onClick={onResetPassword}
          isLoading={loading}
          disabled={loading}
        >
          {t("commons.buttons.update.label")}
        </Button>
      </Card>
    </PageWrapper>
  );
};

export default ResetPassword;
