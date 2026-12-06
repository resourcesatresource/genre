const MAX_DIMENSION = 800;
const QUALITY_STEPS = [0.7, 0.55, 0.4];
const MAX_BASE64_LENGTH = 90_000;

/**
 * Validates, resizes, and compresses an image file into a JPEG data URL
 * small enough to fit comfortably within the backend's 100 KB JSON limit.
 */
export const compressProfileImage = (file: File): Promise<string> => {
  if (!file.type.startsWith("image/")) {
    return Promise.reject(new Error("Please select a valid image file."));
  }

  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      const maxSide = Math.max(img.width, img.height, 1);
      const scale = Math.min(1, MAX_DIMENSION / maxSide);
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

      for (const quality of QUALITY_STEPS) {
        const dataUrl = canvas.toDataURL("image/jpeg", quality);
        if (dataUrl.length <= MAX_BASE64_LENGTH) {
          resolve(dataUrl);
          return;
        }
      }

      reject(
        new Error(
          "Image is too large even after compression. Please choose a smaller image."
        )
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Failed to read the selected image file."));
    };

    img.src = objectUrl;
  });
};
