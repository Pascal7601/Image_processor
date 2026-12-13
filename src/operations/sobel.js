// WB-08: Sobel edge detection (cross-correlation convention, see docs/architecture.md).
import { cloneImage } from '../core/buffer.js';
import { clampByte, luminance, sampleClamped } from '../core/pixels.js';

const KERNEL_X = [-1, 0, 1, -2, 0, 2, -1, 0, 1];
const KERNEL_Y = [-1, -2, -1, 0, 0, 0, 1, 2, 1];

/**
 * Return a grayscale edge-magnitude image. Borders are replicated, gradients stay
 * signed until hypot(Gx, Gy), and alpha and the source buffer are preserved.
 */
export function sobel(image) {
  const gray = cloneImage(image); // validates the buffer
  const { width, height, data } = gray;
  for (let i = 0; i < data.length; i += 4) {
    data[i] = luminance(data[i], data[i + 1], data[i + 2]);
  }

  const output = cloneImage(image); // keeps the original alpha
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let gx = 0;
      let gy = 0;
      for (let k = 0; k < 9; k++) {
        const value = sampleClamped(gray, x + (k % 3) - 1, y + Math.floor(k / 3) - 1, 0);
        gx += KERNEL_X[k] * value;
        gy += KERNEL_Y[k] * value;
      }
      const offset = 4 * (y * width + x);
      output.data.fill(clampByte(Math.hypot(gx, gy)), offset, offset + 3);
    }
  }
  return output;
}
