import React, { useEffect, useState } from "react";

import {
  ConnectionDataField,
  ConnectionFormData,
  EditModalProps,
} from "./typings";
import Modal from "../../ui/modal";
import InputText from "../../ui/input-text";
import { usePatch } from "../../hooks/use-https";
import { PATCH_CONNECTIONS } from "../../constants/api-endpoints";
import ErrorView from "../../components/ErrorView";
import Button from "../../ui/button";
import { getConnectProfileUrl, setClipboardText } from "../../helpers/utils";
import {
  CONNECTION_NAME_LIMIT,
  validateConnectionName,
  validateConnectionUrl,
} from "../../helpers/validation";
import Icon from "../../ui/icon";
import { useAuthContext } from "../../store";
import { STRINGS } from "./helpers";

const CreateModal: React.FC<EditModalProps> = ({ onSuccess, username }) => {
  const { id, username: authUsername } = useAuthContext();
  const [formData, setFormData] = useState<ConnectionFormData>({
    name: "",
    url: "",
    description: "",
  });
  const [errors, setErrors] = useState<ConnectionFormData>({
    name: "",
    url: "",
    description: "",
  });
  const [isVisible, setIsVisible] = useState(false);
  const [isURLCopied, setIsURLCopied] = useState(false);

  const { error, execute, success, loading } = usePatch(PATCH_CONNECTIONS, {
    sendAuthToken: true,
    lazy: true,
  });

  useEffect(() => {
    if (!error && success) {
      onSuccess();
      closeModal();
    }
  }, [error, success]);

  const getFieldError = (
    field: ConnectionDataField,
    data: ConnectionFormData = formData
  ): string => {
    if (field === ConnectionDataField.name) {
      return validateConnectionName(
        data.name,
        STRINGS.create_modal.error.empty_name.label,
        STRINGS.create_modal.error.invalid_name.label
      );
    }

    if (field === ConnectionDataField.url) {
      return validateConnectionUrl(
        data.url,
        STRINGS.create_modal.error.empty_url.label,
        STRINGS.create_modal.error.invalid_url.label
      );
    }

    return "";
  };

  const validateSingleField = (field: ConnectionDataField) => {
    const fieldError = getFieldError(field);
    setErrors((prev) => ({ ...prev, [field]: fieldError }));
  };

  const openModal = () => {
    resetFormData();
    resetErrors();
    setIsVisible(true);
  };

  const closeModal = () => {
    setIsVisible(false);
  };

  const resetErrors = () => {
    setErrors({
      name: "",
      url: "",
      description: "",
    });
  };

  const resetFormData = () => {
    setFormData({
      name: "",
      url: "",
      description: "",
    });
  };

  const handleFormSubmission = () => {
    const trimmedData: ConnectionFormData = {
      name: formData.name.trim(),
      url: formData.url.trim(),
      description: formData.description.trim(),
    };

    setFormData(trimmedData);

    const nextErrors: ConnectionFormData = {
      name: getFieldError(ConnectionDataField.name, trimmedData),
      url: getFieldError(ConnectionDataField.url, trimmedData),
      description: "",
    };

    setErrors(nextErrors);

    if (nextErrors.name || nextErrors.url) {
      return;
    }

    execute(PATCH_CONNECTIONS, {
      name: trimmedData.name,
      url: trimmedData.url,
      ...(trimmedData.description
        ? { description: trimmedData.description }
        : {}),
    });
  };

  const onChange = (field: ConnectionDataField, value: string) => {
    setErrors((prev) => ({ ...prev, [field]: "" }));
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const onCopyURL = async (text: string) => {
    await setClipboardText(text);
    setIsURLCopied(true);
  };

  const URL = getConnectProfileUrl(id, username ?? authUsername);

  useEffect(() => {
    setIsURLCopied(false);
  }, [URL]);

  return (
    <>
      <div className="d-flex justify-content-start align-items-center gap-3">
        <Button onClick={() => openModal()}>
          {STRINGS.create_modal.action.create.button.label}
        </Button>
        {URL && (
          <>
            <a href={URL} className="text-break">
              {URL}
            </a>
            <Icon
              name={isURLCopied ? "clipboard-check" : "clipboard"}
              size={24}
              onClick={() => onCopyURL(URL)}
            />
          </>
        )}
      </div>
      <Modal
        title={STRINGS.create_modal.title}
        onSave={handleFormSubmission}
        showFooter
        isLoading={loading}
        isVisible={isVisible}
        setIsVisible={setIsVisible as () => {}}
      >
        <InputText
          label={STRINGS.create_modal.input.name.label}
          value={formData.name}
          maxLength={CONNECTION_NAME_LIMIT.max}
          error={errors.name}
          onBlur={() => validateSingleField(ConnectionDataField.name)}
          onChange={(value: string) =>
            onChange(ConnectionDataField.name, value)
          }
        />
        <InputText
          type="url"
          label={STRINGS.create_modal.input.url.label}
          value={formData.url}
          error={errors.url}
          onBlur={() => validateSingleField(ConnectionDataField.url)}
          onChange={(value: string) => onChange(ConnectionDataField.url, value)}
        />
        <InputText
          label={`${STRINGS.create_modal.input.description.label} (Optional)`}
          value={formData.description}
          error={errors.description}
          onChange={(value: string) =>
            onChange(ConnectionDataField.description, value)
          }
        />
        <ErrorView error={error} mode="danger"></ErrorView>
      </Modal>
    </>
  );
};

export default CreateModal;
