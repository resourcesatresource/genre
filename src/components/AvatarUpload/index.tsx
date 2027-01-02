import React, { useEffect, useRef, useState } from "react";

import Avatar from "../../ui/avatar";
import Button from "../../ui/button";
import Icon from "../../ui/icon";
import Spinner from "../../ui/spinner";
import { PATCH_USER } from "../../constants/api-endpoints";
import { compressProfileImage } from "../../helpers/utils/image";
import { usePatch } from "../../hooks/use-https";
import { useToast } from "../../hooks/use-toast";
import { t } from "../../services/i18n";
import "./styles.css";

interface AvatarUploadProps {
  src?: string | null;
  name?: string;
  size?: "sm" | "md" | "lg" | number;
  autoUpload?: boolean;
  allowRemove?: boolean;
  showHint?: boolean;
  disabled?: boolean;
  onSelectImage?: (base64: string | null) => void;
  onUploadSuccess?: (nextImage: string | null) => void;
}

const AvatarUpload: React.FC<AvatarUploadProps> = ({
  src = null,
  name = "",
  size = "lg",
  autoUpload = true,
  allowRemove = true,
  showHint = true,
  disabled = false,
  onSelectImage,
  onUploadSuccess,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const pendingImageRef = useRef<string | null | undefined>(undefined);
  const previousImageRef = useRef<string | null>(src);

  const [preview, setPreview] = useState<string | null>(src);
  const [isProcessing, setIsProcessing] = useState(false);

  const { openToast } = useToast();
  const {
    execute: patchProfileImage,
    loading: isUploading,
    error: uploadError,
    success: uploadSuccess,
  } = usePatch(PATCH_USER, { lazy: true });

  useEffect(() => {
    setPreview(src ?? null);
  }, [src]);

  useEffect(() => {
    if (pendingImageRef.current === undefined) {
      return;
    }

    if (uploadSuccess) {
      const nextImage = pendingImageRef.current;
      const wasRemoval = nextImage === null;
      pendingImageRef.current = undefined;
      openToast(
        wasRemoval
          ? t("profile.avatar.toasts.successful_remove")
          : t("profile.avatar.toasts.successful_update"),
        "success"
      );
      onUploadSuccess?.(nextImage);
      return;
    }

    if (uploadError) {
      pendingImageRef.current = undefined;
      setPreview(previousImageRef.current);
      openToast(uploadError, "error");
    }
  }, [uploadSuccess, uploadError]);

  const isBusy = disabled || isProcessing || isUploading;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    previousImageRef.current = preview;
    setIsProcessing(true);

    try {
      const compressedBase64 = await compressProfileImage(file);
      setPreview(compressedBase64);

      if (autoUpload) {
        pendingImageRef.current = compressedBase64;
        await patchProfileImage(PATCH_USER, {
          profileImage: compressedBase64,
        });
      } else {
        onSelectImage?.(compressedBase64);
      }
    } catch (err) {
      setPreview(previousImageRef.current);
      openToast(
        err instanceof Error
          ? err.message
          : t("profile.avatar.errors.upload_failed"),
        "error"
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRemoveImage = async () => {
    if (isBusy || !preview) return;

    previousImageRef.current = preview;
    setPreview(null);

    if (autoUpload) {
      pendingImageRef.current = null;
      await patchProfileImage(PATCH_USER, { profileImage: null });
    } else {
      onSelectImage?.(null);
    }
  };

  return (
    <div className="d-flex flex-column align-items-center gap-2">
      <button
        type="button"
        className="genre-avatar-upload-trigger"
        onClick={() => inputRef.current?.click()}
        disabled={isBusy}
        aria-label={t("profile.avatar.change_button")}
        title={t("profile.avatar.upload_hint")}
      >
        <Avatar src={preview} name={name} size={size} className="shadow-sm" />

        <span
          className={`genre-avatar-upload-overlay ${
            isBusy ? "is-uploading" : ""
          }`}
        >
          {isBusy ? (
            <Spinner active />
          ) : (
            <Icon name="camera" size={20} />
          )}
        </span>

        {!isBusy && (
          <span className="genre-avatar-upload-badge bg-primary text-white shadow-sm">
            <Icon name="camera" size={12} />
          </span>
        )}
      </button>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="d-none"
        onChange={handleFileChange}
        disabled={isBusy}
      />

      {showHint && (
        <small className="text-muted text-center">
          {t("profile.avatar.upload_hint")}
        </small>
      )}

      {allowRemove && preview && (
        <Button
          mode="outline-danger"
          size="sm"
          icon="trash"
          disabled={isBusy}
          isLoading={isUploading && pendingImageRef.current === null}
          onClick={handleRemoveImage}
        >
          {t("profile.avatar.remove_button")}
        </Button>
      )}
    </div>
  );
};

export default AvatarUpload;
