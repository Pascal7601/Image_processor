import { applyKernel3x3 } from "../core/convolution.js";

export const GAUSSIAN_KERNEL = [
  [1, 2, 1],
  [2, 4, 2],
  [1, 2, 1],
];

export const GAUSSIAN_DIVISOR = 16;

/**
 * Applies a 3x3 Gaussian blur to smooth noise while preserving alpha.
 *
 * @param {Object} image - Input ImageBuffer
 * @returns {Object} Blurred ImageBuffer
 */
export function gaussianBlur(image) {
  return applyKernel3x3(image, GAUSSIAN_KERNEL, GAUSSIAN_DIVISOR);
} // WB-06/WB-07: implement the agreed contract in docs/architecture.md.
