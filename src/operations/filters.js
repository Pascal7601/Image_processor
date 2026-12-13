import { convolve } from "../core/convolution.js";

export const GAUSSIAN_KERNEL = Object.freeze([1, 2, 1, 2, 4, 2, 1, 2, 1]);

export const GAUSSIAN_DIVISOR = 16;

/** Smooth RGB channels while preserving alpha. */
export function gaussianBlur(image) {
  return convolve(image, {
    kernel: GAUSSIAN_KERNEL,
    divisor: GAUSSIAN_DIVISOR,
  });
}
