// WB-10: pixel inspector. Reads values from the image buffer rather than from the
// canvas, so semi-transparent RGB values are not altered by alpha premultiplication.
import { validateImage } from './core/buffer.js';

export const EMPTY_READOUT = 'Pixel: —';

/**
 * Map a viewport point to a source pixel.
 * `rect` is getBoundingClientRect(); `insets` are border + padding widths in CSS px.
 * Returns null for points outside the rendered image content.
 */
export function mapClientToPixel(clientX, clientY, rect, insets, width, height) {
  const { left = 0, top = 0, right = 0, bottom = 0 } = insets;
  const contentWidth = rect.width - left - right;
  const contentHeight = rect.height - top - bottom;
  if (contentWidth <= 0 || contentHeight <= 0) return null;
  const dx = clientX - rect.left - left;
  const dy = clientY - rect.top - top;
  if (!(dx >= 0 && dy >= 0 && dx < contentWidth && dy < contentHeight)) return null;
  return {
    x: Math.min(width - 1, Math.floor((dx * width) / contentWidth)),
    y: Math.min(height - 1, Math.floor((dy * height) / contentHeight)),
  };
}

export function readPixel(image, x, y) {
  validateImage(image);
  if (!Number.isInteger(x) || !Number.isInteger(y) ||
      x < 0 || y < 0 || x >= image.width || y >= image.height) {
    throw new RangeError('Pixel coordinates are outside the image');
  }
  const offset = 4 * (y * image.width + x);
  const [r, g, b, a] = image.data.subarray(offset, offset + 4);
  return { r, g, b, a };
}

export function formatPixel(x, y, { r, g, b, a }) {
  return `Pixel (${x}, ${y}): R ${r}, G ${g}, B ${b}, A ${a}`;
}

function insetsOf(canvas) {
  const style = getComputedStyle(canvas);
  const side = (name) => (parseFloat(style[`border${name}Width`]) || 0) +
    (parseFloat(style[`padding${name}`]) || 0);
  return { left: side('Left'), top: side('Top'), right: side('Right'), bottom: side('Bottom') };
}

/**
 * Show the clicked pixel of `canvas` in `output`.
 * `getImage` returns the buffer currently drawn on that canvas, or null.
 * Call refresh() after load, apply or reset; detach() removes the listener.
 */
export function attachPixelInspector(canvas, output, getImage) {
  let selected = null;

  function refresh() {
    const image = selected && getImage();
    if (!image || selected.x >= image.width || selected.y >= image.height) {
      selected = null;
      output.textContent = EMPTY_READOUT;
      return;
    }
    const { x, y } = selected;
    output.textContent = formatPixel(x, y, readPixel(image, x, y));
  }

  function onClick(event) {
    const image = getImage();
    if (!image) return;
    const point = mapClientToPixel(event.clientX, event.clientY,
      canvas.getBoundingClientRect(), insetsOf(canvas), image.width, image.height);
    if (!point) return;
    selected = point;
    refresh();
  }

  canvas.addEventListener('click', onClick);
  return {
    refresh,
    clear() { selected = null; refresh(); },
    detach() { canvas.removeEventListener('click', onClick); },
  };
}
