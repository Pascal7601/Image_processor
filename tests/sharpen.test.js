import test from "node:test";
import assert from "node:assert/strict";

import {
  sharpen,
  SHARPEN_KERNEL,
  SHARPEN_DIVISOR,
} from "../src/operations/sharpen.js";

import { image } from "./fixtures.js";

const gray = (width, height, values) =>
  image(
    width,
    height,
    values.flatMap((v) => [v, v, v, 255]),
  );

const red = (img) => [...img.data].filter((_, i) => i % 4 === 0);

test("sharpen uses the specified kernel", () => {
  assert.deepEqual(SHARPEN_KERNEL, [0, -1, 0, -1, 5, -1, 0, -1, 0]);

  assert.equal(SHARPEN_DIVISOR, 1);
});

test("uniform and single pixel images remain unchanged", () => {
  const inputs = [gray(2, 2, [80, 80, 80, 80]), image(1, 1, [12, 34, 56, 77])];

  for (const input of inputs) {
    assert.deepEqual(sharpen(input), input);
  }
});

test("impulse centre and neighbours are clipped", () => {
  const input = gray(3, 3, [20, 20, 20, 20, 100, 20, 20, 20, 20]);

  const result = sharpen(input);

  assert.deepEqual(red(result), [20, 0, 20, 0, 255, 0, 20, 0, 20]);
});

test("replicates border pixels", () => {
  const input = gray(2, 1, [80, 100]);

  assert.deepEqual(red(sharpen(input)), [60, 120]);
});

test("preserves source, alpha and dimensions", () => {
  const input = image(2, 1, [80, 50, 30, 0, 100, 70, 60, 128]);

  const before = [...input.data];

  const output = sharpen(input);

  assert.deepEqual([...input.data], before);
  assert.notEqual(output.data, input.data);

  assert.deepEqual([output.width, output.height], [2, 1]);

  assert.deepEqual([output.data[3], output.data[7]], [0, 128]);
});

test("rejects malformed buffers", () => {
  assert.throws(
    () =>
      sharpen({
        width: 1,
        height: 1,
        data: [1, 2, 3, 4],
      }),
    TypeError,
  );
});
