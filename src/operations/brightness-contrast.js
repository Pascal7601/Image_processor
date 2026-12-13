// WB-05: implement the agreed contract in docs/architecture.md.
import { cloneImage } from '../core/buffer.js';
import { clampByte } from '../core/pixels.js';

/**
 * Adjusts image brightness.
 * @param {object} image - Original image.
 * @param {number} amount - Brightness adjustment (-100 to +100).
 * @returns {object} A new adjusted image.
 */
export function Brightness(image, amount) {
  if (!Number.isFinite(amount) || amount < -100 || amount > 100) {
    throw new RangeError('Brightness must be between -100 and +100');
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
 * Adjusts image contrast.
 * @param {object} image - Original image.
 * @param {number} factor - Contrast factor (0 to 3).
 * @returns {object} A new adjusted image.
 */
export function Contrast(image, factor) {
  if (!Number.isFinite(factor) || factor < 0 || factor > 3) {
    throw new RangeError('Contrast factor must be between 0 and 3');
  }

  const output = cloneImage(image);

  for (let i = 0; i < output.data.length; i += 4) {
    output.data[i] = clampByte(128 + (image.data[i] - 128) * factor);
    output.data[i + 1] = clampByte(128 + (image.data[i + 1] - 128) * factor);
    output.data[i + 2] = clampByte(128 + (image.data[i + 2] - 128) * factor);
  }

  return output;
}