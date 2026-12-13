import test from 'node:test';
import assert from 'node:assert/strict';

import {
  Brightness,
  Contrast
} from '../src/operations/brightness-contrast.js';

function createImage(data) {
  return {
    width: 1,
    height: 1,
    data: new Uint8ClampedArray(data)
  };
}

test('brightness increases RGB values and preserves alpha', () => {
  const image = createImage([100, 50, 200, 128]);

  const result = Brightness(image, 30);

  assert.deepEqual([...result.data], [130, 80, 230, 128]);
  assert.deepEqual([...image.data], [100, 50, 200, 128]);
});

test('brightness clamps values between 0 and 255', () => {
  const image = createImage([250, 10, 100, 255]);

  const result = Brightness(image, 30);

  assert.deepEqual([...result.data], [255, 40, 130, 255]);
});

test('contrast factor 1 leaves the image unchanged', () => {
  const image = createImage([50, 128, 200, 255]);

  const result = Contrast(image, 1);

  assert.deepEqual([...result.data], [50, 128, 200, 255]);
});

test('contrast factor 0 changes RGB values to 128', () => {
  const image = createImage([50, 128, 200, 255]);

  const result = Contrast(image, 0);

  assert.deepEqual([...result.data], [128, 128, 128, 255]);
});

test('contrast rejects values outside the allowed range', () => {
  const image = createImage([50, 128, 200, 255]);

  assert.throws(() => Contrast(image, -1), RangeError);
  assert.throws(() => Contrast(image, 4), RangeError);
});

test('brightness rejects invalid values', () => {
  const image = createImage([50, 128, 200, 255]);

  assert.throws(() => Brightness(image, -101), RangeError);
  assert.throws(() => Brightness(image, 101), RangeError);
});