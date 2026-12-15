import { brightness, contrast } from "./brightness-contrast.js";

import { gaussianBlur } from "./filters.js";
import { sobel } from "./sobel.js";
import { grayscale, threshold } from "./grayscale-threshold.js";

/**
 * Registry of implemented and reviewed image transformations.
 *
 * Each operation accepts an image buffer and an options object.
 */
export const operations = Object.freeze({
  grayscale,
  threshold,
  brightness,
  contrast,
  gaussianBlur,
  sobel,
});
/**
 * Return the identifiers of available operations.
 */
export function getAvailableOperations() {
  return Object.keys(operations);
}

/**
 * Retrieve an operation by its identifier.
 */
export function getOperation(id) {
  if (!Object.hasOwn(operations, id)) {
    throw new Error(`Unsupported image operation: ${id}`);
  }

  return operations[id];
}
