import { validateImage } from "./buffer.js";
import { clampByte, sampleClamped } from "./pixels.js";

/** Apply a flat 3×3 kernel with replicated borders. */
export function convolve(image, { kernel, divisor } = {}) {
  validateImage(image);

  if (
    !Array.isArray(kernel) ||
    kernel.length !== 9 ||
    !Array.from(kernel).every(Number.isFinite)
  ) {
    throw new TypeError("Kernel must contain nine finite numeric weights");
  }

  if (!Number.isFinite(divisor) || divisor === 0) {
    throw new RangeError("Divisor must be finite and non-zero");
  }

  const { width, height, data } = image;
  const output = new Uint8ClampedArray(data.length);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const offset = 4 * (y * width + x);

      for (let channel = 0; channel < 3; channel++) {
        let sum = 0;

        for (let ky = -1; ky <= 1; ky++) {
          for (let kx = -1; kx <= 1; kx++) {
            const weight = kernel[(ky + 1) * 3 + kx + 1];

            sum += sampleClamped(image, x + kx, y + ky, channel) * weight;
          }
        }

        output[offset + channel] = clampByte(sum / divisor);
      }

      output[offset + 3] = data[offset + 3];
    }
  }

  return { width, height, data: output };
}
