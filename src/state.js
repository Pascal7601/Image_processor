
import { validateImage } from './core/buffer.js';

// Decode and validate a local PNG or JPEG.
export async function decodeImage(file) {
  if (!file) {
    throw new Error('Please select an image.');
  }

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
      image.onerror = () => reject(
        new Error('Unable to decode this image.')
      );
      image.src = url;
    });

    if (
      Math.max(image.naturalWidth, image.naturalHeight) > 2048
    ) {
      throw new Error(
        'Image dimensions must not exceed 2048 pixels.'
      );
    }

    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;

    const context = canvas.getContext('2d');

    if (!context) {
      throw new Error('Canvas is not supported.');
    }

    context.drawImage(image, 0, 0);

    const pixels = context.getImageData(
      0, 0, canvas.width, canvas.height
    );

    return validateImage({
      width: canvas.width,
      height: canvas.height,
      data: new Uint8ClampedArray(pixels.data)
    });

  } finally {
    URL.revokeObjectURL(url);
  }
}

// Display image pixels on a canvas.
export function renderImage(canvas, image) {
  validateImage(image);

  const context = canvas.getContext('2d');

  if (!context) {
    throw new Error('Canvas is not supported.');
  }

  canvas.width = image.width;
  canvas.height = image.height;

  const pixels = new ImageData(
    new Uint8ClampedArray(image.data),
    image.width,
    image.height
  );

  context.putImageData(pixels, 0, 0);
}

// Export the current canvas as a PNG Blob.
export async function exportPNG(canvas) {
  if (!canvas || !canvas.width || !canvas.height) {
    throw new Error('No image available for export.');
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error('PNG export failed.'));
      }
    }, 'image/png');
  });
}
