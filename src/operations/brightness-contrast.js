// WB-05: Brightness and contrast operations.

import { cloneImage } from "../core/buffer.js";
import { clampByte } from "../core/pixels.js";

/**
 * Adjust image brightness by adding an amount to each RGB channel.
 * Preserves the original image and alpha channel.
 *
 * @param {object} image - Input RGBA image buffer.
 * @param {object} options - Brightness configuration.
 * @returns {object} Independent processed image buffer.
 */
export function brightness(image, { amount = 0 } = {}) {
  if (!Number.isFinite(amount) || amount < -100 || amount > 100) {
    throw new RangeError("Brightness must be between -100 and 100");
  }

  const output = cloneImage(image);

  for (let i = 0; i < output.data.length; i += 4) {
    output.data[i] = clampByte(image.data[i] + amount);

    output.data[i + 1] = clampByte(image.data[i + 1] + amount);

    output.data[i + 2] = clampByte(image.data[i + 2] + amount);
  }

  return output;
}

/**
 * Adjust image contrast around the intensity midpoint of 128.
 * A factor of 1 preserves the original contrast.
 *
 * @param {object} image - Input RGBA image buffer.
 * @param {object} options - Contrast configuration.
 * @returns {object} Independent processed image buffer.
 */
export function contrast(image, { factor = 1 } = {}) {
  if (!Number.isFinite(factor) || factor < 0 || factor > 3) {
    throw new RangeError("Contrast factor must be between 0 and 3");
  }

  const output = cloneImage(image);
  const pivot = 128;

  for (let i = 0; i < output.data.length; i += 4) {
    output.data[i] = clampByte(pivot + (image.data[i] - pivot) * factor);

    output.data[i + 1] = clampByte(
      pivot + (image.data[i + 1] - pivot) * factor,
    );

    output.data[i + 2] = clampByte(
      pivot + (image.data[i + 2] - pivot) * factor,
    );
  }

  return output;
}
