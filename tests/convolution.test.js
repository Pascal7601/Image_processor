import test from "node:test";
import assert from "node:assert/strict";
import { convolve } from "../src/core/convolution.js";
import { gaussianBlur } from "../src/operations/filters.js";
import { image } from "./fixtures.js";

const identity = [0, 0, 0, 0, 1, 0, 0, 0, 0];
function solid(width, height, rgba) {
  return image(
    width,
    height,
    Array.from({ length: width * height }, () => rgba).flat(),
  );
}

test("Gaussian blur preserves a 1x1 colour image", () => {
  const input = solid(1, 1, [85, 140, 210, 180]);
  assert.deepEqual(gaussianBlur(input), input);
});

test("Gaussian blur preserves a uniform 3x3 image", () => {
  const input = solid(3, 3, [120, 120, 120, 255]);
  assert.deepEqual(gaussianBlur(input), input);
});

test("Gaussian blur matches the worked centre and replicated corner values", () => {
  const input = solid(3, 3, [20, 20, 20, 255]);
  input.data.set([100, 100, 100, 255], 16);
  const result = gaussianBlur(input);
  assert.deepEqual([...result.data.slice(16, 20)], [40, 40, 40, 255]);
  assert.deepEqual([...result.data.slice(0, 4)], [25, 25, 25, 255]);
});

test("public API accepts a flat kernel and an options object", () => {
  const input = image(2, 1, [20, 30, 40, 0, 80, 90, 100, 128]);
  const result = convolve(input, { kernel: identity, divisor: 1 });
  assert.deepEqual(result, input);
  assert.notEqual(result.data, input.data);
});

test("Gaussian blur preserves source, dimensions and non-uniform alpha", () => {
  const input = image(
    2,
    2,
    [0, 10, 20, 0, 80, 90, 100, 64, 120, 130, 140, 128, 240, 250, 255, 255],
  );
  const before = [...input.data];
  const result = gaussianBlur(input);
  assert.deepEqual([...input.data], before);
  assert.notEqual(result.data, input.data);
  assert.deepEqual([result.width, result.height], [2, 2]);
  assert.deepEqual(
    [3, 7, 11, 15].map((i) => result.data[i]),
    [0, 64, 128, 255],
  );
});

test("as-written kernel orientation and nearest-border replication", () => {
  const input = image(
    3,
    1,
    [10, 20, 30, 255, 40, 50, 60, 255, 70, 80, 90, 255],
  );
  const result = convolve(input, {
    kernel: [0, 0, 0, 1, 0, 0, 0, 0, 0],
    divisor: 1,
  });
  assert.deepEqual(
    [...result.data],
    [10, 20, 30, 255, 10, 20, 30, 255, 40, 50, 60, 255],
  );
});

test("sharpening consumer can reuse convolve with the agreed kernel", () => {
  const input = solid(3, 3, [20, 20, 20, 255]);
  input.data.set([100, 100, 100, 77], 16);
  const result = convolve(input, {
    kernel: [0, -1, 0, -1, 5, -1, 0, -1, 0],
    divisor: 1,
  });
  assert.deepEqual([...result.data.slice(16, 20)], [255, 255, 255, 77]);
  assert.deepEqual([...result.data.slice(4, 8)], [0, 0, 0, 255]);
});

test("rejects invalid buffers", () => {
  for (const input of [
    null,
    { width: 1, height: 1, data: [0, 0, 0, 0] },
    { width: 2, height: 1, data: new Uint8ClampedArray(4) },
  ]) {
    assert.throws(
      () => convolve(input, { kernel: identity, divisor: 1 }),
      TypeError,
    );
  }
});

test("rejects malformed, sparse and non-finite kernels", () => {
  const input = solid(1, 1, [20, 20, 20, 255]);
  for (const kernel of [
    undefined,
    [1],
    [
      [1, 2, 1],
      [2, 4, 2],
      [1, 2, 1],
    ],
    Array(9),
    ...[NaN, Infinity, "1"].map((v) => [v, ...identity.slice(1)]),
  ]) {
    assert.throws(() => convolve(input, { kernel, divisor: 1 }), TypeError);
  }
});

test("rejects missing, zero and non-finite divisors", () => {
  const input = solid(1, 1, [20, 20, 20, 255]);
  for (const divisor of [undefined, 0, -0, NaN, Infinity, -Infinity, "1"]) {
    assert.throws(
      () => convolve(input, { kernel: identity, divisor }),
      RangeError,
    );
  }
});
