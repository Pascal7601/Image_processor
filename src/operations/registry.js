import { grayscale, threshold } from "./grayscale-threshold.js";

import { brightness, contrast } from "./brightness-contrast.js";

import { gaussianBlur } from "./filters.js";
import { sharpen } from "./sharpen.js";
import { sobel } from "./sobel.js";
import { equalize } from "./histogram.js";

export const operations = Object.freeze({
  grayscale,
  threshold,
  brightness,
  contrast,
  gaussianBlur,
  sharpen,
  sobel,
  equalize,
});

export function getAvailableOperations() {
  return Object.keys(operations);
}

export function getOperation(id) {
  if (!Object.hasOwn(operations, id)) {
    throw new Error(`Unsupported image operation: ${id}`);
  }

  return operations[id];
}
