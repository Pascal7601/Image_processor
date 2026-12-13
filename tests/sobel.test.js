import test from 'node:test';
import assert from 'node:assert/strict';
import { sobel } from '../src/operations/sobel.js';
import { image } from './fixtures.js';

// Build an opaque grayscale image from rows of intensities.
const fromRows = (rows) => image(rows[0].length, rows.length,
  rows.flat().flatMap((v) => [v, v, v, 255]));
const redChannel = (img) => [...img.data].filter((_, i) => i % 4 === 0);

test('constant and 1x1 images have zero magnitude', () => {
  assert.deepEqual(redChannel(sobel(fromRows([[90, 90, 90], [90, 90, 90]]))), [0,0,0,0,0,0]);
  assert.deepEqual([...sobel(image(1, 1, [200, 10, 50, 77])).data], [0, 0, 0, 77]);
});

test('vertical step gives an edge in both directions of contrast', () => {
  for (const row of [[0, 0, 10, 10], [10, 10, 0, 0]]) {
    const result = sobel(fromRows([row, row, row]));
    assert.deepEqual(redChannel(result), [0,40,40,0, 0,40,40,0, 0,40,40,0]);
  }
});

test('horizontal step gives an edge', () => {
  const result = sobel(fromRows([[0, 0], [0, 0], [10, 10], [10, 10]]));
  assert.deepEqual(redChannel(result), [0,0, 40,40, 40,40, 0,0]);
});

test('combines signed Gx and Gy with hypot', () => {
  // At the centre Gx = -30 and Gy = -30, so magnitude = round(42.43) = 42.
  const result = sobel(fromRows([[30, 0, 0], [0, 0, 0], [0, 0, 0]]));
  assert.equal(result.data[4 * 4], 42);
});

test('large gradients clamp to 255', () => {
  const result = sobel(fromRows([[0, 255], [0, 255]]));
  assert.deepEqual(redChannel(result), [255, 255, 255, 255]);
});

test('uses luma weighting for colour input', () => {
  const red = [255, 0, 0, 255]; // luma 76
  const black = [0, 0, 0, 255];
  const result = sobel(image(2, 1, [...black, ...red]));
  assert.deepEqual(redChannel(result), [255, 255]); // 4 * 76, clamped
});

test('one noisy pixel produces a ring of false edges', () => {
  const result = sobel(fromRows([[100, 100, 100], [100, 130, 100], [100, 100, 100]]));
  assert.deepEqual(redChannel(result), [42,60,42, 60,0,60, 42,60,42]);
});

test('preserves source, alpha and dimensions', () => {
  const source = image(2, 2, [0,0,0,0, 255,255,255,64, 10,20,30,128, 40,50,60,255]);
  const before = [...source.data];
  const result = sobel(source);
  assert.deepEqual([...source.data], before);
  assert.notEqual(result.data, source.data);
  assert.deepEqual([result.width, result.height], [2, 2]);
  assert.deepEqual([3, 7, 11, 15].map((i) => result.data[i]), [0, 64, 128, 255]);
});

test('rejects an invalid buffer', () => {
  assert.throws(() => sobel({ width: 1, height: 1, data: [0, 0, 0, 0] }), TypeError);
});
