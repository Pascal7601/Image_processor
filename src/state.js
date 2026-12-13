import { validateImage, cloneImage } from "./core/buffer.js";

export function createState() {
  let original = null;
  let working = null;

  const getOriginal = () => (original ? cloneImage(original) : null);

  const getWorking = () => (working ? cloneImage(working) : null);

  return {
    load(image) {
      const nextOriginal = cloneImage(image);
      const nextWorking = cloneImage(nextOriginal);

      original = nextOriginal;
      working = nextWorking;

      return getWorking();
    },

    getOriginal,
    getWorking,

    apply(operation, options = {}) {
      if (!working) {
        throw new Error("Load an image first.");
      }

      if (typeof operation !== "function") {
        throw new TypeError("Invalid image operation.");
      }

      const result = operation(cloneImage(working), options);

      validateImage(result);

      if (result.width !== working.width || result.height !== working.height) {
        throw new Error("Image dimensions must remain unchanged.");
      }

      working = cloneImage(result);

      return getWorking();
    },

    reset() {
      if (!original) {
        throw new Error("No original image to restore.");
      }

      working = cloneImage(original);

      return getWorking();
    },
  };
}
