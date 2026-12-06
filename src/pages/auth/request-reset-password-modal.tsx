import React, { useEffect, useState } from "react";

import type { RequestResetPasswordModalProps } from "./types";
import Modal from "../../ui/modal";
import InputText from "../../ui/input-text";
import ErrorView from "../../components/ErrorView";
import { t } from "../../services/i18n";
import { validateEmail } from "../../helpers/validation";

const RequestResetPasswordModal: React.FC<RequestResetPasswordModalProps> = ({
  isVisible,
  setIsVisible,
  onSave,
  error,
  isLoading,
}) => {
  const [email, setEmail] = useState("");
  const [validationError, setValidationError] = useState("");

  useEffect(() => {
    if (isVisible) {
      setValidationError("");
    }
  }, [isVisible]);

  const validate = (nextEmail: string) =>
    validateEmail(
      nextEmail,
      t("login.request_reset_password_modal.inputs.email.errors.empty.label"),
      t("login.request_reset_password_modal.inputs.email.errors.invalid.label")
    );

  const onSaveClick = () => {
    const emailError = validate(email);
    if (emailError) {
      setValidationError(emailError);
      return;
    }

    onSave(email.trim());
  };

  const onChange = (nextEmail: string) => {
    setValidationError("");
    setEmail(nextEmail);
  };

  return (
    <Modal
      title={t("login.request_reset_password_modal.title")}
      isLoading={isLoading}
      showFooter
      isVisible={isVisible}
      disabled={isLoading}
      onSave={onSaveClick}
      setIsVisible={setIsVisible}
    >
      <InputText
        type="email"
        autoComplete="email"
        value={email}
        label={t("login.request_reset_password_modal.inputs.email.label")}
        onChange={onChange}
        onBlur={() => setValidationError(validate(email))}
        error={validationError}
      />
      <ErrorView error={error ?? undefined} mode="danger" />
    </Modal>
  );
};

export default RequestResetPasswordModal;
