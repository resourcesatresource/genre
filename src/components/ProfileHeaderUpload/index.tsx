import React, { useEffect, useRef, useState } from "react";

import Icon from "../../ui/icon";
import Spinner from "../../ui/spinner";
import { PATCH_USER } from "../../constants/api-endpoints";
import { compressProfileHeaderImage } from "../../helpers/utils/image";
import { usePatch } from "../../hooks/use-https";
import { useToast } from "../../hooks/use-toast";
import { t } from "../../services/i18n";
import "./styles.css";

interface ProfileHeaderUploadProps {
  src?: string | null;
  autoUpload?: boolean;
  allowRemove?: boolean;
  disabled?: boolean;
  compact?: boolean;
  onSelectImage?: (base64: string | null) => void;
  onUploadSuccess?: (nextImage: string | null) => void;
}

const ProfileHeaderUpload: React.FC<ProfileHeaderUploadProps> = ({
  src = null,
  autoUpload = true,
  allowRemove = true,
  disabled = false,
  compact = false,
  onSelectImage,
  onUploadSuccess,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const pendingHeaderRef = useRef<string | null | undefined>(undefined);
  const previousHeaderRef = useRef<string | null>(src);

  const [preview, setPreview] = useState<string | null>(src);
  const [isProcessing, setIsProcessing] = useState(false);

  const { openToast } = useToast();
  const {
    execute: patchProfileHeader,
    loading: isUploading,
    error: uploadError,
    success: uploadSuccess,
  } = usePatch(PATCH_USER, { lazy: true });

  useEffect(() => {
    setPreview(src ?? null);
  }, [src]);

  useEffect(() => {
    if (pendingHeaderRef.current === undefined) {
      return;
    }

    if (uploadSuccess) {
      const nextHeader = pendingHeaderRef.current;
      const wasRemoval = nextHeader === null;
      pendingHeaderRef.current = undefined;
      openToast(
        wasRemoval
          ? t("profile.header.toasts.successful_remove")
          : t("profile.header.toasts.successful_update"),
        "success"
      );
      onUploadSuccess?.(nextHeader);
      return;
    }

    if (uploadError) {
      pendingHeaderRef.current = undefined;
      setPreview(previousHeaderRef.current);
      openToast(uploadError, "error");
    }
  }, [uploadSuccess, uploadError]);

  const isBusy = disabled || isProcessing || isUploading;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    previousHeaderRef.current = preview;
    setIsProcessing(true);

    try {
      const compressedBase64 = await compressProfileHeaderImage(file);
      setPreview(compressedBase64);

      if (autoUpload) {
        pendingHeaderRef.current = compressedBase64;
        await patchProfileHeader(PATCH_USER, {
          profileHeader: compressedBase64,
        });
      } else {
        onSelectImage?.(compressedBase64);
      }
    } catch (err) {
      setPreview(previousHeaderRef.current);
      openToast(
        err instanceof Error
          ? err.message
          : t("profile.header.errors.upload_failed"),
        "error"
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRemoveHeader = async () => {
    if (isBusy || !preview) return;

    previousHeaderRef.current = preview;
    setPreview(null);

    if (autoUpload) {
      pendingHeaderRef.current = null;
      await patchProfileHeader(PATCH_USER, { profileHeader: null });
    } else {
      onSelectImage?.(null);
    }
  };

  return (
    <div
      className={`genre-profile-header${compact ? " is-compact" : ""}`}
      title={t("profile.header.upload_hint")}
    >
      {preview ? (
        <img
          src={preview}
          alt=""
          className="genre-profile-header-img"
        />
      ) : (
        <div
          className="genre-profile-header-fallback"
          aria-hidden="true"
        />
      )}

      <div className="genre-profile-header-actions">
        <button
          type="button"
          className="genre-profile-header-btn"
          onClick={() => inputRef.current?.click()}
          disabled={isBusy}
          aria-label={
            preview
              ? t("profile.header.change_button")
              : t("profile.header.upload_button")
          }
          title={t("profile.header.upload_hint")}
        >
          {isBusy ? <Spinner active /> : <Icon name="camera" size={14} />}
          <span className="d-none d-sm-inline">
            {preview
              ? t("profile.header.change_button")
              : t("profile.header.upload_button")}
          </span>
        </button>

        {allowRemove && preview && (
          <button
            type="button"
            className="genre-profile-header-btn genre-profile-header-btn-danger"
            onClick={handleRemoveHeader}
            disabled={isBusy}
            aria-label={t("profile.header.remove_button")}
            title={t("profile.header.remove_button")}
          >
            <Icon name="trash" size={14} />
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="d-none"
        onChange={handleFileChange}
        disabled={isBusy}
      />
    </div>
  );
};

export default ProfileHeaderUpload;
