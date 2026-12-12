
import { validateImage } from './core/buffer.js';

// Decode and validate a local PNG or JPEG image.
export async function decodeImage(file) {
  if (!file) throw new Error('Please select an image.');

  if (!['image/png', 'image/jpeg'].includes(file.type)) {
    throw new Error('Only PNG and JPEG images are supported.');
  }

  if (file.size > 10 * 1024 * 1024) {
    throw new Error('Image must not exceed 10 MB.');
  }

  const url = URL.createObjectURL(file);

  try {
    const image = new Image();

    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = () => reject(new Error('Unable to decode this image.'));
      image.src = url;
    });

    let width = image.naturalWidth;
    let height = image.naturalHeight;

    // Resize images proportionally if the longest side exceeds 2048px.
    const scale = Math.min(1, 2048 / Math.max(width, height));
    width = Math.round(width * scale);
    height = Math.round(height * scale);

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas is not supported.');

    context.drawImage(image, 0, 0, width, height);

    const pixels = context.getImageData(0, 0, width, height);

    return validateImage({
      width,
      height,
      data: new Uint8ClampedArray(pixels.data)
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

// Display an image on the canvas.
export function renderImage(canvas, image) {
  validateImage(image);

  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas is not supported.');

  canvas.width = image.width;
  canvas.height = image.height;

  const pixels = new ImageData(
    new Uint8ClampedArray(image.data),
    image.width,
    image.height
  );

  context.putImageData(pixels, 0, 0);
}

// Export the canvas as a PNG image.
export async function exportPNG(canvas) {
  if (!canvas || !canvas.width || !canvas.height) {
    throw new Error('No image available for export.');
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => {
      if (blob) resolve(blob);
      else reject(new Error('PNG export failed.'));
    }, 'image/png');
  });
}
