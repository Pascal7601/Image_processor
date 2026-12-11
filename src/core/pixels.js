/** Round then clamp a finite channel value to 8 bits. */
export function clampByte(value) {
  if (!Number.isFinite(value)) throw new TypeError('Expected a finite channel');
  return Math.min(255, Math.max(0, Math.round(value)));
}

/** Luma-style weighting of encoded RGB channels. */
export function luminance(r, g, b) {
  return clampByte(0.299 * r + 0.587 * g + 0.114 * b);
}

/** Read a validated image with replicated borders; no per-pixel allocation. */
export function sampleClamped(image, x, y, channel) {
  const sx = Math.max(0, Math.min(image.width - 1, x));
  const sy = Math.max(0, Math.min(image.height - 1, y));
  return image.data[4 * (sy * image.width + sx) + channel];
}
