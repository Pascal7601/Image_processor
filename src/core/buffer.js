/** @typedef {{width:number, height:number, data:Uint8ClampedArray}} ImageBuffer */

/** Validate the common RGBA buffer contract. */
export function validateImage(image) {
  if (!image || !Number.isSafeInteger(image.width) || image.width < 1 ||
      !Number.isSafeInteger(image.height) || image.height < 1 ||
      !Number.isSafeInteger(image.width * image.height * 4) ||
      !(image.data instanceof Uint8ClampedArray) ||
      image.data.length !== image.width * image.height * 4) {
    throw new TypeError('Expected positive dimensions and a matching RGBA buffer');
  }
  return image;
}

export function cloneImage(image) {
  const { width, height, data } = validateImage(image);
  return { width, height, data: new Uint8ClampedArray(data) };
}
