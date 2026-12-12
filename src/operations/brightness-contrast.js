// WB-05: implement the agreed contract in docs/architecture.md.
/**
 * Clamps and rounds a numeric channel value to an integer in [0, 255].
 *
 * @param {number} value
 * @returns {number}
 */
function clampByte(value) {
  const rounded = Math.round(value);
  if (rounded < 0) return 0;
  if (rounded > 255) return 255;
  return rounded;
}

/**
 * Validates the input RGBA image buffer structure and returns a fresh output copy.
 *
 * @param {{ width: number, height: number, data: Uint8ClampedArray | Uint8Array }} image
 * @returns {{ width: number, height: number, data: Uint8ClampedArray }}
 */
function createOutputImage(image) {
  if (!image || typeof image !== "object") {
    throw new TypeError("Invalid image: expected an image object.");
  }

  const { width, height, data } = image;

  if (
    !Number.isInteger(width) ||
    width <= 0 ||
    !Number.isInteger(height) ||
    height <= 0
  ) {
    throw new RangeError(
      "Invalid image dimensions: width and height must be positive integers.",
    );
  }

  const expectedLength = width * height * 4;
  if (!ArrayBuffer.isView(data) || data.length !== expectedLength) {
    throw new TypeError(
      `Invalid image buffer: expected RGBA typed array of length ${expectedLength}.`,
    );
  }

  return {
    width,
    height,
    data: new Uint8ClampedArray(data.length),
  };
}

/**
 * Validates a finite numeric parameter within an inclusive [min, max] range.
 *
 * @param {number} value
 * @param {number} min
 * @param {number} max
 * @param {string} name
 */
function validateRange(value, min, max, name) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new TypeError(`Invalid ${name}: expected a finite number.`);
  }
  if (value < min || value > max) {
    throw new RangeError(
      `Invalid ${name}: expected value between ${min} and ${max}, got ${value}.`,
    );
  }
}

/**
 * Adjusts image brightness by adding `amount` (-100 to 100) to RGB channels.
 * Preserves alpha and returns a separate output buffer.
 *
 * @param {{ width: number, height: number, data: Uint8ClampedArray | Uint8Array }} image
 * @param {number} [amount=0]
 * @returns {{ width: number, height: number, data: Uint8ClampedArray }}
 */
export function adjustBrightness(image, amount = 0) {
  validateRange(amount, -100, 100, "brightness amount");
  const output = createOutputImage(image);
  const src = image.data;
  const dst = output.data;

  for (let i = 0; i < src.length; i += 4) {
    dst[i] = clampByte(src[i] + amount);
    dst[i + 1] = clampByte(src[i + 1] + amount);
    dst[i + 2] = clampByte(src[i + 2] + amount);
    dst[i + 3] = src[i + 3]; // Preserve alpha
  }

  return output;
}

/**
 * Adjusts image contrast by scaling RGB channels around pivot 128 by `factor` (0 to 3).
 * Preserves alpha and returns a separate output buffer.
 *
 * @param {{ width: number, height: number, data: Uint8ClampedArray | Uint8Array }} image
 * @param {number} [factor=1]
 * @returns {{ width: number, height: number, data: Uint8ClampedArray }}
 */
export function adjustContrast(image, factor = 1) {
  validateRange(factor, 0, 3, "contrast factor");
  const output = createOutputImage(image);
  const src = image.data;
  const dst = output.data;

  for (let i = 0; i < src.length; i += 4) {
    dst[i] = clampByte((src[i] - 128) * factor + 128);
    dst[i + 1] = clampByte((src[i + 1] - 128) * factor + 128);
    dst[i + 2] = clampByte((src[i + 2] - 128) * factor + 128);
    dst[i + 3] = src[i + 3]; // Preserve alpha
  }

  return output;
}

/**
 * Applies both brightness (`amount`: -100 to 100) and contrast (`factor`: 0 to 3)
 * in a single pass around pivot 128, preserving alpha and returning a separate buffer.
 *
 * @param {{ width: number, height: number, data: Uint8ClampedArray | Uint8Array }} image
 * @param {{ amount?: number, factor?: number }} [options={}]
 * @returns {{ width: number, height: number, data: Uint8ClampedArray }}
 */
export function adjustBrightnessContrast(
  image,
  { amount = 0, factor = 1 } = {},
) {
  validateRange(amount, -100, 100, "brightness amount");
  validateRange(factor, 0, 3, "contrast factor");
  const output = createOutputImage(image);
  const src = image.data;
  const dst = output.data;

  for (let i = 0; i < src.length; i += 4) {
    dst[i] = clampByte((src[i] + amount - 128) * factor + 128);
    dst[i + 1] = clampByte((src[i + 1] + amount - 128) * factor + 128);
    dst[i + 2] = clampByte((src[i + 2] + amount - 128) * factor + 128);
    dst[i + 3] = src[i + 3]; // Preserve alpha
  }

  return output;
}
