import { validateImage, cloneImage } from "../core/buffer.js";

import { luminance, clampByte } from "../core/pixels.js";

export function histogram(image) {
  const { data } = validateImage(image);

  const bins = new Uint32Array(256);

  for (let i = 0; i < data.length; i += 4) {
    const level = luminance(data[i], data[i + 1], data[i + 2]);

    bins[level]++;
  }

  return bins;
}

export function equalize(image) {
  const output = cloneImage(image);
  const bins = histogram(image);

  const total = image.width * image.height;

  const first = bins.findIndex((count) => count > 0);

  const cdfMin = bins[first];

  const lookup = new Uint8ClampedArray(256);

  let cumulative = 0;

  for (let level = 0; level < 256; level++) {
    cumulative += bins[level];

    lookup[level] =
      total === cdfMin
        ? level
        : clampByte((255 * (cumulative - cdfMin)) / (total - cdfMin));
  }

  for (let i = 0; i < output.data.length; i += 4) {
    const level = luminance(
      image.data[i],
      image.data[i + 1],
      image.data[i + 2],
    );

    output.data.fill(lookup[level], i, i + 3);
  }

  return output;
}
