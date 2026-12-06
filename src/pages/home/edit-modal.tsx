import React, { useEffect, useState } from "react";

import { EditModalProps } from "./typings";
import Modal from "../../ui/modal";
import { STRINGS } from "./helpers";
import InputText from "../../ui/input-text";
import { usePut } from "../../hooks/use-https";
import { PUT_GENRE } from "../../constants/api-endpoints";
import { GENRE_CHARACTER_LIMIT } from "../../constants";
import ErrorView from "../../components/ErrorView";
import { useToast } from "../../hooks/use-toast";
import { validateGenreName } from "../../helpers/validation";

const EditModal: React.FC<EditModalProps> = ({
  data,
  isVisible,
  setIsVisible,
  onSuccess,
}) => {
  const { openToast } = useToast();
  const [name, setName] = useState("");
  const [errorMessage, setMessageError] = useState("");

  const { error, execute, success, loading } = usePut(PUT_GENRE, {
    sendAuthToken: true,
    lazy: true,
  });

  useEffect(() => {
    if (error) {
      setMessageError(error);
    }

    if (!error && success) {
      setIsVisible(false);
      openToast(
        STRINGS.editModal.successMessage.replace("{{name}}", name.trim()),
        "success"
      );
      onSuccess();
    }
  }, [error, success]);

  useEffect(() => {
    setMessageError("");
    setName(data.name);
  }, [data, isVisible]);

  const validate = (nextName: string) =>
    validateGenreName(
      nextName,
      STRINGS.errors.genreEmpty,
      STRINGS.errors.genreLengthRequirement
    );

  const handleGenreSubmission = () => {
    const validationError = validate(name);
    if (validationError) {
      setMessageError(validationError);
      return;
    }

    execute(PUT_GENRE.replace(":id", data.id), {
      name: name.trim(),
    });
  };

  const onChange = (nextName: string) => {
    if (errorMessage) {
      setMessageError("");
    }
    setName(nextName);
  };

  return (
    <Modal
      title={STRINGS.editModal.title}
      onSave={handleGenreSubmission}
      showFooter
      isLoading={loading}
      isVisible={isVisible}
      setIsVisible={setIsVisible as () => {}}
      disabled={data.name.trim() === name.trim()}
    >
      <InputText
        value={name}
        label={STRINGS.editModal.inputLabel}
        maxLength={GENRE_CHARACTER_LIMIT.max}
        onChange={onChange}
        onBlur={() => {
          const validationError = validate(name);
          if (validationError) {
            setMessageError(validationError);
          }
        }}
      />
      <ErrorView error={errorMessage} mode="danger"></ErrorView>
    </Modal>
  );
};

export default EditModal;
