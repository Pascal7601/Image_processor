import test from "node:test";
import assert from "node:assert/strict";

import { histogram, equalize } from "../src/operations/histogram.js";

import { image } from "./fixtures.js";

const gray = (values) =>
  image(
    values.length,
    1,
    values.flatMap((v) => [v, v, v, 255]),
  );

const red = (img) => [...img.data].filter((_, i) => i % 4 === 0);

// ========================================
// Histogram analysis
// ========================================

test("histogram counts 256 bins and all pixels", () => {
  const input = gray([0, 50, 50, 255]);

  const bins = histogram(input);

  assert.ok(bins instanceof Uint32Array);
  assert.equal(bins.length, 256);

  assert.equal(bins[0], 1);
  assert.equal(bins[50], 2);
  assert.equal(bins[255], 1);

  assert.equal(
    bins.reduce((sum, count) => sum + count, 0),
    4,
  );
});

test("histogram uses weighted luma, including transparent pixels", () => {
  const input = image(2, 1, [100, 150, 200, 0, 255, 0, 0, 128]);

  const bins = histogram(input);

  assert.equal(bins[141], 1);
  assert.equal(bins[76], 1);
});

// ========================================
// Histogram equalisation
// ========================================

test("CDF-min maps the required fixture", () => {
  const input = gray([50, 50, 100, 150]);

  const result = equalize(input);

  assert.deepEqual(red(result), [0, 0, 128, 255]);
});

test("constant grayscale and one pixel remain unchanged", () => {
  const inputs = [gray([90, 90, 90]), gray([127])];

  for (const input of inputs) {
    assert.deepEqual(equalize(input), input);
  }
});

test("constant colour becomes grayscale with preserved alpha", () => {
  const input = image(1, 1, [100, 150, 200, 77]);

  const result = equalize(input);

  assert.deepEqual([...result.data], [141, 141, 141, 77]);
});

test("equalisation preserves source, alpha and dimensions", () => {
  const source = image(2, 1, [50, 50, 50, 0, 150, 150, 150, 128]);

  const before = [...source.data];

  const result = equalize(source);

  assert.deepEqual([...result.data], [0, 0, 0, 0, 255, 255, 255, 128]);

  assert.deepEqual([...source.data], before);

  assert.notEqual(result.data, source.data);

  assert.deepEqual([result.width, result.height], [2, 1]);
});

test("both functions reject malformed input", () => {
  const bad = {
    width: 1,
    height: 1,
    data: [1, 2, 3, 4],
  };

  assert.throws(() => histogram(bad), TypeError);

  assert.throws(() => equalize(bad), TypeError);
});
