
import { validateImage, cloneImage } from './core/buffer.js';

let originalImage = null;
let workingImage = null;

// Load an image and preserve two independent copies.
export function createState() {
  originalImage = null;
  workingImage = null;

  return {
    load(image) {
      validateImage(image);

      originalImage = cloneImage(image);
      workingImage = cloneImage(image);

      return this.getWorking();
    },

    getOriginal() {
      return originalImage ? cloneImage(originalImage) : null;
    },

    getWorking() {
      return workingImage ? cloneImage(workingImage) : null;
    },

    // Apply an image-processing function to the working image.
    apply(operation, options = {}) {
      if (!workingImage) {
        throw new Error('Please load an image first.');
      }

      if (typeof operation !== 'function') {
        throw new TypeError('Operation must be a function.');
      }

      const result = operation(cloneImage(workingImage), options);

      validateImage(result);

      if (
        result.width !== workingImage.width ||
        result.height !== workingImage.height
      ) {
        throw new Error('Image dimensions must remain unchanged.');
      }

      workingImage = cloneImage(result);

      return this.getWorking();
    },

    // Restore the original image.
    reset() {
      if (!originalImage) {
        throw new Error('No original image is available.');
      }

      workingImage = cloneImage(originalImage);

      return this.getWorking();
    }
  };
}
