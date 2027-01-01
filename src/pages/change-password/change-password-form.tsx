import React, { FormEvent, useEffect, useState } from "react";
import { snakeCase } from "lodash";

import { useUser } from "../../services/user";
import Button from "../../ui/button";
import InputText from "../../ui/input-text";
import ErrorView from "../../components/ErrorView";
import { InputFields } from "./types";
import { usePost } from "../../hooks/use-https";
import { POST_CHANGE_PASSWORD } from "../../constants/api-endpoints";
import { ERROR_KIND_MAP } from "./utils";
import { useToast } from "../../hooks/use-toast";
import { t } from "../../services/i18n";
import { useNavigation } from "../../hooks/use-navigation";
import { PAGES } from "../../constants/navigation";
import {
  validateConfirmPassword,
  validateNewPassword,
  validateRequiredTrimmed,
} from "../../helpers/validation";

interface ChangePasswordFormProps {
  inModal?: boolean;
  onCancel?: () => void;
  onLoadingChange?: (loading: boolean) => void;
  onSuccess?: () => void;
}

const initialFields = {
  currentPassword: "",
  newPassword: "",
  confirmedNewPassword: "",
};

const ChangePasswordForm: React.FC<ChangePasswordFormProps> = ({
  inModal = false,
  onCancel,
  onLoadingChange,
  onSuccess,
}) => {
  const { logout } = useUser();
  const { openToast } = useToast();
  const { navigateTo } = useNavigation();

  const { execute, error, success, errorKind, loading } = usePost(
    POST_CHANGE_PASSWORD,
    {
      lazy: true,
    }
  );

  const [inputFields, setInputFields] = useState(initialFields);
  const [errors, setErrors] = useState(initialFields);

  useEffect(() => {
    onLoadingChange?.(loading);
  }, [loading, onLoadingChange]);

  useEffect(() => {
    return () => {
      onLoadingChange?.(false);
    };
  }, [onLoadingChange]);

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

  const getFieldError = (
    field: InputFields,
    fields = inputFields
  ): string => {
    const emptyMessage = t(
      `change_password.inputs.${snakeCase(field)}.errors.empty.label`
    );

    if (field === InputFields.currentPassword) {
      return validateRequiredTrimmed(fields.currentPassword, emptyMessage);
    }

    if (field === InputFields.newPassword) {
      const lengthError = validateNewPassword(
        fields.newPassword,
        emptyMessage,
        t("change_password.inputs.new_password.errors.minLength.label")
      );
      if (lengthError) {
        return lengthError;
      }

      if (
        fields.currentPassword.trim() &&
        fields.newPassword.trim() === fields.currentPassword.trim()
      ) {
        return t(
          "change_password.inputs.new_password.errors.sameAsCurrent.label"
        );
      }

      return "";
    }

    return validateConfirmPassword(
      fields.newPassword,
      fields.confirmedNewPassword,
      emptyMessage,
      t("change_password.inputs.confirmed_new_password.errors.notSame.label")
    );
  };

  const validateSingleField = (field: InputFields) => {
    const fieldError = getFieldError(field);
    setErrors((prev) => ({
      ...prev,
      [field]: fieldError,
    }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors = {
      currentPassword: getFieldError(InputFields.currentPassword),
      newPassword: getFieldError(InputFields.newPassword),
      confirmedNewPassword: getFieldError(InputFields.confirmedNewPassword),
    };

    setErrors(nextErrors);

    if (
      nextErrors.currentPassword ||
      nextErrors.newPassword ||
      nextErrors.confirmedNewPassword
    ) {
      return;
    }

    execute(POST_CHANGE_PASSWORD, {
      old: inputFields.currentPassword.trim(),
      new: inputFields.newPassword.trim(),
    });
  };

  useEffect(() => {
    if (error && errorKind) {
      const targetField =
        ERROR_KIND_MAP[errorKind as keyof typeof ERROR_KIND_MAP];
      if (targetField) {
        setErrors((prev) => ({
          ...prev,
          [targetField]: error,
        }));
      }
    }

    if (!error && success) {
      openToast(
        t("change_password.toasts.successful_password_change.label"),
        "success"
      );
      setInputFields(initialFields);
      setErrors(initialFields);
      onSuccess?.();
      logout();
      navigateTo(PAGES.AUTH);
    }
  }, [success, error, errorKind]);

  const mappedFieldError = Boolean(
    error &&
      errorKind &&
      ERROR_KIND_MAP[errorKind as keyof typeof ERROR_KIND_MAP]
  );

  return (
    <form onSubmit={handleSubmit} noValidate>
      <InputText
        type="password"
        showPasswordToggle
        autoComplete="current-password"
        disabled={loading}
        label={t("change_password.inputs.current_password.label")}
        value={inputFields.currentPassword}
        error={errors.currentPassword}
        onChange={(v: string) =>
          onInputChange(v, InputFields.currentPassword)
        }
        onBlur={() => validateSingleField(InputFields.currentPassword)}
      />

      <InputText
        type="password"
        showPasswordToggle
        autoComplete="new-password"
        disabled={loading}
        label={t("change_password.inputs.new_password.label")}
        value={inputFields.newPassword}
        error={errors.newPassword}
        onChange={(v: string) => onInputChange(v, InputFields.newPassword)}
        onBlur={() => validateSingleField(InputFields.newPassword)}
      />

      <InputText
        type="password"
        showPasswordToggle
        autoComplete="new-password"
        disabled={loading}
        label={t("change_password.inputs.confirmed_new_password.label")}
        value={inputFields.confirmedNewPassword}
        error={errors.confirmedNewPassword}
        onChange={(v: string) =>
          onInputChange(v, InputFields.confirmedNewPassword)
        }
        onBlur={() => validateSingleField(InputFields.confirmedNewPassword)}
      />

      {!mappedFieldError && error && (
        <ErrorView mode="danger" error={error} marginBottom="sm" />
      )}

      <div
        className={
          inModal
            ? "d-flex flex-wrap justify-content-end gap-2 pt-3 mt-3 border-top"
            : "d-flex flex-wrap gap-2 mt-2"
        }
      >
        {onCancel && (
          <Button
            type="button"
            mode="secondary"
            icon="close"
            disabled={loading}
            onClick={onCancel}
          >
            {t("commons.buttons.cancel.label")}
          </Button>
        )}
        <Button
          type="submit"
          icon="pen-square"
          isLoading={loading}
          disabled={loading}
        >
          {t("commons.buttons.update.label")}
        </Button>
      </div>
    </form>
  );
};

export default ChangePasswordForm;
