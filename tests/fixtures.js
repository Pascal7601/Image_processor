import { validateImage } from '../src/core/buffer.js';

export function image(width, height, rgba) {
  return validateImage({ width, height, data: new Uint8ClampedArray(rgba) });
}
