import { useEffect, useState } from "react";
import { snakeCase } from "lodash";

import {useUser} from "../../services/user";
import Button from "../../ui/button";
import InputText from "../../ui/input-text";
import PageWrapper from "../../ui/page-wrapper";
import { InputFields } from "./types";
import { usePost } from "../../hooks/use-https";
import { POST_CHANGE_PASSWORD } from "../../constants/api-endpoints";
import { ERROR_KIND_MAP } from "./utils";
import { useToast } from "../../hooks/use-toast";
import { t } from "../../services/i18n";
import { useNavigation } from "../../hooks/use-navigation";
import { PAGES } from "../../constants/navigation";
import Card from "../../ui/card";
import {
  validateConfirmPassword,
  validateNewPassword,
  validateRequiredTrimmed,
} from "../../helpers/validation";

const ChangePassword = () => {
  const {logout}=useUser();
  const { openToast } = useToast();
  const { navigateTo } = useNavigation();

  const { execute, error, success, errorKind, loading } = usePost(
    POST_CHANGE_PASSWORD,
    {
      lazy: true,
    }
  );

  const [inputFields, setInputFields] = useState({
    currentPassword: "",
    newPassword: "",
    confirmedNewPassword: "",
  });

  const [errors, setErrors] = useState({
    currentPassword: "",
    newPassword: "",
    confirmedNewPassword: "",
  });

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

  const onChangePassword = () => {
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
      setInputFields({
        currentPassword: "",
        newPassword: "",
        confirmedNewPassword: "",
      });
      setErrors({
        currentPassword: "",
        newPassword: "",
        confirmedNewPassword: "",
      });
      logout();navigateTo(PAGES.AUTH);
    }
  }, [success, error, errorKind]);

  return (
    <PageWrapper>
      <Card padding="lg">
        <InputText
          type="password"
          showPasswordToggle
          autoComplete="current-password"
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
          label={t("change_password.inputs.confirmed_new_password.label")}
          value={inputFields.confirmedNewPassword}
          error={errors.confirmedNewPassword}
          onChange={(v: string) =>
            onInputChange(v, InputFields.confirmedNewPassword)
          }
          onBlur={() => validateSingleField(InputFields.confirmedNewPassword)}
        />

        <Button
          icon="pen-square"
          onClick={onChangePassword}
          isLoading={loading}
          disabled={loading}
        >
          {t("commons.buttons.update.label")}
        </Button>
      </Card>
    </PageWrapper>
  );
};

export default ChangePassword;
