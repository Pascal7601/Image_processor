// WB-07: Image sharpening using the shared convolution engine.

import { convolve } from "../core/convolution.js";

export const SHARPEN_KERNEL = Object.freeze([0, -1, 0, -1, 5, -1, 0, -1, 0]);

export const SHARPEN_DIVISOR = 1;

/**
 * Enhance image edges and fine details.
 *
 * Preserves image dimensions, alpha and the source buffer.
 */
export function sharpen(image) {
  return convolve(image, {
    kernel: SHARPEN_KERNEL,
    divisor: SHARPEN_DIVISOR,
  });
}
