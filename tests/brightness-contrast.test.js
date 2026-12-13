import test from "node:test";
import assert from "node:assert/strict";

import { brightness, contrast } from "../src/operations/brightness-contrast.js";

function createImage(data, width = 1, height = 1) {
  return {
    width,
    height,
    data: new Uint8ClampedArray(data),
  };
}

// ========================================
// Brightness tests
// ========================================

test("brightness increases RGB values and preserves alpha", () => {
  const image = createImage([100, 50, 200, 128]);

  const result = brightness(image, { amount: 30 });

  assert.deepEqual([...result.data], [130, 80, 230, 128]);
});

test("brightness clamps values above 255", () => {
  const image = createImage([250, 10, 100, 255]);

  const result = brightness(image, { amount: 30 });

  assert.deepEqual([...result.data], [255, 40, 130, 255]);
});

test("negative brightness clamps values below zero", () => {
  const image = createImage([10, 50, 200, 128]);

  const result = brightness(image, { amount: -30 });

  assert.deepEqual([...result.data], [0, 20, 170, 128]);
});

test("brightness amount zero preserves pixel values", () => {
  const image = createImage([100, 50, 200, 128]);

  const result = brightness(image, { amount: 0 });

  assert.deepEqual(result.data, image.data);
  assert.notEqual(result.data, image.data);
});

test("brightness defaults to zero adjustment", () => {
  const image = createImage([100, 50, 200, 128]);

  const result = brightness(image);

  assert.deepEqual(result.data, image.data);
  assert.notEqual(result.data, image.data);
});

test("brightness rejects invalid amounts", () => {
  const image = createImage([50, 128, 200, 255]);

  const invalidAmounts = [-101, 101, NaN, Infinity, -Infinity, "30", null];

  for (const amount of invalidAmounts) {
    assert.throws(() => brightness(image, { amount }), RangeError);
  }
});

test("brightness preserves the original image and dimensions", () => {
  const image = createImage([100, 50, 200, 128, 20, 40, 60, 255], 2, 1);

  const snapshot = [...image.data];

  const result = brightness(image, { amount: 20 });

  assert.deepEqual([...image.data], snapshot);
  assert.notEqual(result.data, image.data);
  assert.equal(result.width, image.width);
  assert.equal(result.height, image.height);

  assert.deepEqual([...result.data], [120, 70, 220, 128, 40, 60, 80, 255]);
});

// ========================================
// Contrast tests
// ========================================

test("contrast factor one preserves pixel values", () => {
  const image = createImage([50, 128, 200, 255]);

  const result = contrast(image, { factor: 1 });

  assert.deepEqual(result.data, image.data);
  assert.notEqual(result.data, image.data);
});

test("contrast defaults to factor one", () => {
  const image = createImage([50, 128, 200, 255]);

  const result = contrast(image);

  assert.deepEqual(result.data, image.data);
  assert.notEqual(result.data, image.data);
});

test("contrast factor zero sets RGB channels to 128", () => {
  const image = createImage([50, 128, 200, 255]);

  const result = contrast(image, { factor: 0 });

  assert.deepEqual([...result.data], [128, 128, 128, 255]);
});

test("contrast increases differences around the midpoint", () => {
  const image = createImage([100, 128, 150, 200]);

  const result = contrast(image, { factor: 2 });

  assert.deepEqual([...result.data], [72, 128, 172, 200]);
});

test("contrast below one reduces intensity differences", () => {
  const image = createImage([100, 128, 200, 255]);

  const result = contrast(image, { factor: 0.5 });

  assert.deepEqual([...result.data], [114, 128, 164, 255]);
});

test("contrast clamps values to the valid RGB range", () => {
  const image = createImage([0, 128, 255, 128]);

  const result = contrast(image, { factor: 3 });

  assert.deepEqual([...result.data], [0, 128, 255, 128]);
});

test("contrast rejects invalid factors", () => {
  const image = createImage([50, 128, 200, 255]);

  const invalidFactors = [-1, 4, NaN, Infinity, -Infinity, "2", null];

  for (const factor of invalidFactors) {
    assert.throws(() => contrast(image, { factor }), RangeError);
  }
});

test("contrast preserves source, alpha and dimensions", () => {
  const image = createImage([100, 128, 150, 0, 50, 128, 200, 128], 2, 1);

  const snapshot = [...image.data];

  const result = contrast(image, { factor: 2 });

  assert.deepEqual([...image.data], snapshot);
  assert.notEqual(result.data, image.data);
  assert.equal(result.width, image.width);
  assert.equal(result.height, image.height);
  assert.equal(result.data[3], 0);
  assert.equal(result.data[7], 128);
});

// ========================================
// Shared contract tests
// ========================================

test("both operations reject malformed image buffers", () => {
  const invalidImage = {
    width: 1,
    height: 1,
    data: [100, 50, 200, 255],
  };

  assert.throws(() => brightness(invalidImage), TypeError);

  assert.throws(() => contrast(invalidImage), TypeError);
});

test("brightness and contrast can be applied sequentially", () => {
  const original = createImage([100, 128, 150, 200]);

  const brightened = brightness(original, { amount: 20 });

  const result = contrast(brightened, { factor: 2 });

  assert.deepEqual([...result.data], [112, 168, 212, 200]);

  assert.deepEqual([...original.data], [100, 128, 150, 200]);
});
