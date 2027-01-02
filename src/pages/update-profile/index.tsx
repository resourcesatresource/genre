import { useEffect, useState } from "react";

import Button from "../../ui/button";
import InputText from "../../ui/input-text";
import PageWrapper from "../../ui/page-wrapper";
import { InputFields } from "./types";
import { usePatch, usePost } from "../../hooks/use-https";
import {
  PATCH_USER,
  POST_AUTH_VERIFY_TOKEN,
} from "../../constants/api-endpoints";
import { useToast } from "../../hooks/use-toast";
import { t } from "../../services/i18n";
import { useNavigation } from "../../hooks/use-navigation";
import { PAGES } from "../../constants/navigation";
import Card from "../../ui/card";
import { User } from "../../types/commons";
import ErrorView from "../../components/ErrorView";
import { useAuthContext } from "../../store";
import { useUser } from "../../services/user";
import AvatarUpload from "../../components/AvatarUpload";
import ProfileHeaderUpload from "../../components/ProfileHeaderUpload";
import {
  validateProfileName,
  validateUsername,
} from "../../helpers/validation";

const UpdateProfile = () => {
  const { openToast } = useToast();
  const { navigateTo } = useNavigation();
  const { authToken } = useAuthContext();
  const {
    authenticateUser,
    profileImage: contextProfileImage,
    profileHeader: contextProfileHeader,
    updateProfileImage,
    updateProfileHeader,
  } = useUser();

  const {
    data: verifiedData,
    error: verifyTokenError,
    loading: verifyTokenLoading,
  } = usePost<{ user: User }>(POST_AUTH_VERIFY_TOKEN, {
    payload: {
      token: authToken,
    },
  });

  const {
    execute: patchProfile,
    error: patchProfileError,
    errorKind: patchProfileErrorKind,
    success: patchProfileSuccess,
    loading: patchProfileLoading,
  } = usePatch(PATCH_USER, {
    lazy: true,
  });

  const [inputFields, setInputFields] = useState({
    name: "",
    username: "",
  });

  const [errors, setErrors] = useState({
    name: "",
    username: "",
  });

  const [selectedImage, setSelectedImage] = useState<string | null>(
    contextProfileImage
  );
  const [isImageDirty, setIsImageDirty] = useState(false);

  const [selectedHeader, setSelectedHeader] = useState<string | null>(
    contextProfileHeader
  );
  const [isHeaderDirty, setIsHeaderDirty] = useState(false);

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
    if (field === InputFields.name) {
      return validateProfileName(
        inputFields.name,
        t("edit_profile.inputs.name.errors.empty.label")
      );
    }

    return validateUsername(
      inputFields.username,
      t("edit_profile.inputs.username.errors.empty.label"),
      t("edit_profile.inputs.username.errors.invalid.label")
    );
  };

  const validateSingleField = (field: InputFields) => {
    const fieldError = getFieldError(field);
    setErrors((prev) => ({
      ...prev,
      [field]: fieldError,
    }));
  };

  const onEditProfile = () => {
    const nextErrors = {
      name: getFieldError(InputFields.name),
      username: getFieldError(InputFields.username),
    };

    setErrors(nextErrors);

    if (nextErrors.name || nextErrors.username) {
      return;
    }

    patchProfile(PATCH_USER, {
      name: inputFields.name.trim(),
      username: inputFields.username.trim(),
      ...(isImageDirty ? { profileImage: selectedImage } : {}),
      ...(isHeaderDirty ? { profileHeader: selectedHeader } : {}),
    });
  };

  useEffect(() => {
    if (verifyTokenLoading) {
      return;
    }

    if (!verifyTokenError && verifiedData) {
      setInputFields({
        name: verifiedData.user.name || "",
        username: verifiedData.user.username || "",
      });

      if (!isImageDirty) {
        setSelectedImage(verifiedData.user.profileImage ?? null);
      }

      if (!isHeaderDirty) {
        setSelectedHeader(verifiedData.user.profileHeader ?? null);
      }

      authenticateUser(verifiedData.user);
    }
  }, [verifiedData, verifyTokenError, verifyTokenLoading]);

  useEffect(() => {
    if (patchProfileError && patchProfileErrorKind === "usernameAlreadyTaken") {
      setErrors((prev) => ({
        ...prev,
        username: patchProfileError,
      }));
    }

    if (!patchProfileError && patchProfileSuccess) {
      if (isImageDirty) {
        updateProfileImage(selectedImage);
      }
      if (isHeaderDirty) {
        updateProfileHeader(selectedHeader);
      }
      openToast(
        t("edit_profile.toasts.successful_profile_update.label"),
        "success"
      );
      setInputFields({ name: "", username: "" });
      setErrors({ name: "", username: "" });
      navigateTo(PAGES.PROFILE);
    }
  }, [patchProfileSuccess, patchProfileError, patchProfileErrorKind]);

  return (
    <PageWrapper isLoading={verifyTokenLoading}>
      <Card padding="lg">
        <div className="border rounded-3 overflow-hidden bg-light-subtle mb-3">
          <ProfileHeaderUpload
            autoUpload={false}
            compact
            src={selectedHeader}
            disabled={patchProfileLoading}
            onSelectImage={(nextHeader) => {
              setSelectedHeader(nextHeader);
              setIsHeaderDirty(true);
            }}
          />
          <div className="d-flex flex-column align-items-center pb-3 px-3">
            <div className="genre-profile-hero-avatar is-compact">
              <AvatarUpload
                autoUpload={false}
                src={selectedImage}
                name={inputFields.name || verifiedData?.user.email || ""}
                disabled={patchProfileLoading}
                onSelectImage={(nextImage) => {
                  setSelectedImage(nextImage);
                  setIsImageDirty(true);
                }}
              />
            </div>
          </div>
        </div>
        <InputText
          label={t("edit_profile.inputs.name.label")}
          placeholder={t("edit_profile.inputs.name.placeholder")}
          value={inputFields.name}
          error={errors.name}
          onChange={(v: string) => onInputChange(v, InputFields.name)}
          onBlur={() => validateSingleField(InputFields.name)}
        />

        <InputText
          label={t("edit_profile.inputs.username.label")}
          placeholder={t("edit_profile.inputs.username.placeholder")}
          value={inputFields.username}
          error={errors.username}
          onChange={(v: string) => onInputChange(v, InputFields.username)}
          onBlur={() => validateSingleField(InputFields.username)}
        />

        <ErrorView
          error={
            verifyTokenError ||
            (patchProfileErrorKind !== "usernameAlreadyTaken"
              ? patchProfileError
              : undefined)
          }
          mode="danger"
          marginBottom="md"
        ></ErrorView>

        <Button
          icon="pen-square"
          onClick={onEditProfile}
          isLoading={patchProfileLoading}
          disabled={patchProfileLoading}
        >
          {t("commons.buttons.update.label")}
        </Button>
      </Card>
    </PageWrapper>
  );
};

export default UpdateProfile;
