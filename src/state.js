
import { validateImage, cloneImage } from './core/buffer.js';

export function createState() {
  let original = null;
  let working = null;

  return {
    load(image) {
      validateImage(image);
      original = cloneImage(image);
      working = cloneImage(image);
      return this.getWorking();
    },

    getOriginal() {
      return original ? cloneImage(original) : null;
    },

    getWorking() {
      return working ? cloneImage(working) : null;
    },

    apply(operation, options = {}) {
      if (!working) throw new Error('Load an image first.');
      if (typeof operation !== 'function') {
        throw new TypeError('Invalid image operation.');
      }

      const result = operation(cloneImage(working), options);
      validateImage(result);

      if (
        result.width !== working.width ||
        result.height !== working.height
      ) {
        throw new Error('Image dimensions must remain unchanged.');
      }

      working = cloneImage(result);
      return this.getWorking();
    },

    reset() {
      if (!original) throw new Error('No original image to restore.');
      working = cloneImage(original);
      return this.getWorking();
    }
  };
}
