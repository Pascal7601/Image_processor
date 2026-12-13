// WB-04: grayscale and thresholding (see docs/architecture.md).
import { cloneImage } from '../core/buffer.js';
import { luminance } from '../core/pixels.js';

/** Copy the image, replacing R, G and B with map(luma). Alpha is preserved. */
function mapLuma(image, map) {
  const output = cloneImage(image); // validates the buffer
  const { data } = output;
  for (let i = 0; i < data.length; i += 4) {
    data.fill(map(luminance(data[i], data[i + 1], data[i + 2])), i, i + 3);
  }
  return output;
}

/** Weighted grayscale: round(0.299R + 0.587G + 0.114B). */
export function grayscale(image) {
  return mapLuma(image, (luma) => luma);
}

/** White where luma >= threshold, otherwise black. */
export function threshold(image, { threshold: level = 128 } = {}) {
  if (!Number.isInteger(level) || level < 0 || level > 255) {
    throw new RangeError('Threshold must be an integer from 0 to 255');
  }
  return mapLuma(image, (luma) => (luma >= level ? 255 : 0));
}
