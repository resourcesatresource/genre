import React, { useState } from "react";

import type { RequestResetPasswordModalProps } from "./types";
import Modal from "../../ui/modal";
import InputText from "../../ui/input-text";
import ErrorView from "../../components/ErrorView";
import { t } from "../../services/i18n";

const RequestResetPasswordModal: React.FC<RequestResetPasswordModalProps> = ({
  isVisible,
  setIsVisible,
  onSave,
  error,
  isLoading,
}) => {
  const [email, setEmail] = useState("");
  const [validationError, setValidationError] = useState("");

  const onSaveClick = () => {
    if (!email?.length) {
      setValidationError(
        t("login.request_reset_password_modal.inputs.email.errors.empty.label")
      );
      return;
    }

    onSave(email);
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
      disabled={isLoading || !email?.trim()?.length}
      onSave={onSaveClick}
      setIsVisible={setIsVisible as () => {}}
    >
      <InputText
        value={email}
        label={t("login.request_reset_password_modal.inputs.email.label")}
        onChange={onChange}
        error={validationError}
      />
      <ErrorView error={error ?? undefined} mode="danger" />
    </Modal>
  );
};

export default RequestResetPasswordModal;
