import test from 'node:test';
import assert from 'node:assert/strict';
import { mapClientToPixel, readPixel, formatPixel, attachPixelInspector, EMPTY_READOUT }
  from '../src/pixel-inspector.js';
import { image } from './fixtures.js';

const rect = { left: 10, top: 20, width: 202, height: 102 };
const border = { left: 1, top: 1, right: 1, bottom: 1 };
const map = (x, y) => mapClientToPixel(x, y, rect, border, 400, 200);

test('maps a scaled, bordered canvas to source pixels', () => {
  assert.deepEqual(map(11, 21), { x: 0, y: 0 });
  assert.deepEqual(map(111, 71), { x: 200, y: 100 });
  assert.deepEqual(map(210.9, 120.9), { x: 399, y: 199 });
});
test('rejects border, outside and degenerate clicks', () => {
  for (const [x, y] of [[10.5, 50], [211, 50], [50, 20.5], [50, 121], [NaN, 50]]) {
    assert.equal(map(x, y), null);
  }
  assert.equal(mapClientToPixel(0, 0, { left: 0, top: 0, width: 0, height: 0 }, {}, 4, 4), null);
});
test('maps an upscaled canvas', () => {
  assert.deepEqual(mapClientToPixel(99, 0, { left: 0, top: 0, width: 100, height: 100 }, {}, 2, 2),
    { x: 1, y: 0 });
});
test('reads exact RGBA and does not modify the source', () => {
  const source = image(2, 1, [1, 2, 3, 4, 250, 100, 50, 7]);
  const before = [...source.data];
  assert.deepEqual(readPixel(source, 1, 0), { r: 250, g: 100, b: 50, a: 7 });
  assert.deepEqual([...source.data], before);
  assert.equal(formatPixel(1, 0, readPixel(source, 1, 0)), 'Pixel (1, 0): R 250, G 100, B 50, A 7');
});
test('rejects invalid coordinates', () => {
  const source = image(1, 1, [0, 0, 0, 0]);
  for (const [x, y] of [[-1, 0], [1, 0], [0, 1], [0.5, 0]]) {
    assert.throws(() => readPixel(source, x, y), RangeError);
  }
});
test('refresh follows buffer changes and clears when unloaded', (t) => {
  globalThis.getComputedStyle = () => ({});
  t.after(() => delete globalThis.getComputedStyle);
  let click;
  let current = null;
  const canvas = {
    addEventListener: (_, fn) => { click = fn; },
    removeEventListener: () => { click = null; },
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 1, height: 1 }),
  };
  const output = { textContent: '' };
  const inspector = attachPixelInspector(canvas, output, () => current);
  click({ clientX: 0, clientY: 0 });
  assert.equal(output.textContent, '');
  current = image(1, 1, [9, 9, 9, 255]);
  click({ clientX: 0, clientY: 0 });
  current = image(1, 1, [1, 1, 1, 255]);
  inspector.refresh();
  assert.match(output.textContent, /R 1, G 1/);
  current = null;
  inspector.refresh();
  assert.equal(output.textContent, EMPTY_READOUT);
  inspector.detach();
  assert.equal(click, null);
});
