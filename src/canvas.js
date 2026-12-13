import { validateImage } from "./core/buffer.js";

export const MAX_IMAGE_DIMENSION = 2048;
export const MAX_FILE_SIZE = 10 * 1024 * 1024;

/**
 * Decode a local PNG or JPEG into an RGBA image buffer.
 */
export async function decodeImage(file) {
  if (!file) {
    throw new Error("Please select an image.");
  }

  if (!["image/png", "image/jpeg"].includes(file.type)) {
    throw new Error("Only PNG and JPEG images are supported.");
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error("Image must not exceed 10 MB.");
  }

  const url = URL.createObjectURL(file);

  try {
    const image = new Image();

    await new Promise((resolve, reject) => {
      image.onload = resolve;

      image.onerror = () => reject(new Error("Unable to decode this image."));

      image.src = url;
    });

    const width = image.naturalWidth;
    const height = image.naturalHeight;

    if (width < 1 || height < 1) {
      throw new Error("Invalid image dimensions.");
    }

    if (Math.max(width, height) > MAX_IMAGE_DIMENSION) {
      throw new Error("Image width and height must not exceed 2048 pixels.");
    }

    const canvas = document.createElement("canvas");

    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext("2d");

    if (!context) {
      throw new Error("Canvas is not supported.");
    }

    context.drawImage(image, 0, 0);

    const pixels = context.getImageData(0, 0, width, height);

    return validateImage({
      width,
      height,
      data: new Uint8ClampedArray(pixels.data),
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * Render an RGBA image buffer onto a canvas.
 */
export function renderImage(canvas, image) {
  validateImage(image);

  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Canvas is not supported.");
  }

  const pixels = new ImageData(
    new Uint8ClampedArray(image.data),
    image.width,
    image.height,
  );

  canvas.width = image.width;
  canvas.height = image.height;

  context.putImageData(pixels, 0, 0);
}

/**
 * Export a canvas as a PNG Blob.
 */
export async function exportPNG(canvas) {
  if (
    !canvas ||
    !canvas.width ||
    !canvas.height ||
    typeof canvas.toBlob !== "function"
  ) {
    throw new Error("No valid canvas available for export.");
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error("PNG export failed."));
      }
    }, "image/png");
  });
}
