// WB-06: implement convolve(image, { kernel, divisor }) here.
// Contract: docs/architecture.md. Do not modify the source buffer.
/**
 * Clamps a coordinate to valid image boundaries [0, max - 1] (Border Replication).
 */
export function clampCoord(value, max) {
  if (value < 0) return 0;
  if (value >= max) return max - 1;
  return value;
}

/**
 * Clamps and rounds a numeric channel value to an 8-bit integer [0, 255].
 */
export function clampByte(value) {
  return Math.max(0, Math.min(255, Math.round(value)));
}

/**
 * Applies a 3x3 spatial kernel to an ImageBuffer without mutating the input.
 *
 * @param {Object} image - { width: number, height: number, data: Uint8ClampedArray }
 * @param {number[][]} kernel - 3x3 matrix of numeric weights
 * @param {number} [divisor=1] - Normalization divisor (e.g., 16 for Gaussian, 1 for Sharpen)
 * @returns {Object} New ImageBuffer { width, height, data }
 */
export function applyKernel3x3(image, kernel, divisor = 1) {
  if (!image || !image.data || image.width <= 0 || image.height <= 0) {
    throw new Error("Invalid ImageBuffer provided to applyKernel3x3.");
  }
  if (
    !Array.isArray(kernel) ||
    kernel.length !== 3 ||
    kernel.some((row) => row.length !== 3)
  ) {
    throw new Error("Kernel must be a 3x3 array.");
  }
  if (typeof divisor !== "number" || Number.isNaN(divisor) || divisor === 0) {
    throw new Error("Divisor must be a non-zero number.");
  }

  const { width, height, data } = image;
  const outputData = new Uint8ClampedArray(data.length);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let sumR = 0;
      let sumG = 0;
      let sumB = 0;

      // Convolve over the 3x3 neighbourhood
      for (let ky = -1; ky <= 1; ky++) {
        const sampleY = clampCoord(y + ky, height);
        const kernelRow = kernel[ky + 1];

        for (let kx = -1; kx <= 1; kx++) {
          const sampleX = clampCoord(x + kx, width);
          const weight = kernelRow[kx + 1];
          const sampleIdx = 4 * (sampleY * width + sampleX);

          sumR += data[sampleIdx] * weight;
          sumG += data[sampleIdx + 1] * weight;
          sumB += data[sampleIdx + 2] * weight;
        }
      }

      const outIdx = 4 * (y * width + x);
      outputData[outIdx] = clampByte(sumR / divisor);
      outputData[outIdx + 1] = clampByte(sumG / divisor);
      outputData[outIdx + 2] = clampByte(sumB / divisor);
      outputData[outIdx + 3] = data[outIdx + 3]; // Preserve alpha channel
    }
  }

  return {
    width,
    height,
    data: outputData,
  };
}
