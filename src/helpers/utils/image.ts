const MAX_AVATAR_DIMENSION = 800;
const AVATAR_QUALITY_STEPS = [0.7, 0.55, 0.4];
const MAX_AVATAR_BASE64_LENGTH = 90_000;

const MAX_HEADER_WIDTH = 1500;
const MAX_HEADER_HEIGHT = 600;
const HEADER_QUALITY_STEPS = [0.82, 0.72, 0.6, 0.45];
const MAX_HEADER_BASE64_LENGTH = 350_000;

interface CompressOptions {
  maxWidth: number;
  maxHeight: number;
  qualitySteps: number[];
  maxBase64Length: number;
  tooLargeMessage: string;
}

const compressImageFile = (
  file: File,
  options: CompressOptions
): Promise<string> => {
  if (!file.type.startsWith("image/")) {
    return Promise.reject(new Error("Please select a valid image file."));
  }

  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      const widthScale = options.maxWidth / Math.max(img.width, 1);
      const heightScale = options.maxHeight / Math.max(img.height, 1);
      const scale = Math.min(1, widthScale, heightScale);
      const width = Math.max(1, Math.round(img.width * scale));
      const height = Math.max(1, Math.round(img.height * scale));

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Unable to process image in this browser."));
        return;
      }

      // Fill background so transparent PNG/WebP images convert cleanly to JPEG.
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);

      for (const quality of options.qualitySteps) {
        const dataUrl = canvas.toDataURL("image/jpeg", quality);
        if (dataUrl.length <= options.maxBase64Length) {
          resolve(dataUrl);
          return;
        }
      }

      reject(new Error(options.tooLargeMessage));
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Failed to read the selected image file."));
    };

    img.src = objectUrl;
  });
};

/**
 * Validates, resizes, and compresses a profile avatar into a JPEG data URL.
 */
export const compressProfileImage = (file: File): Promise<string> =>
  compressImageFile(file, {
    maxWidth: MAX_AVATAR_DIMENSION,
    maxHeight: MAX_AVATAR_DIMENSION,
    qualitySteps: AVATAR_QUALITY_STEPS,
    maxBase64Length: MAX_AVATAR_BASE64_LENGTH,
    tooLargeMessage:
      "Image is too large even after compression. Please choose a smaller image.",
  });

/**
 * Validates, resizes, and compresses a wide 3:1 profile header banner into a
 * JPEG data URL sized comfortably inside the backend's 1 MB JSON limit.
 */
export const compressProfileHeaderImage = (file: File): Promise<string> =>
  compressImageFile(file, {
    maxWidth: MAX_HEADER_WIDTH,
    maxHeight: MAX_HEADER_HEIGHT,
    qualitySteps: HEADER_QUALITY_STEPS,
    maxBase64Length: MAX_HEADER_BASE64_LENGTH,
    tooLargeMessage:
      "Header image is too large even after compression. Please choose a smaller image.",
  });
