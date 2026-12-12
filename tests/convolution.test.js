import test from "node:test";
import assert from "node:assert/strict";
import { applyKernel3x3 } from "../src/core/convolution.js";
import { gaussianBlur } from "../src/operations/filters.js";

function createSolidBuffer(width, height, rgba) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < data.length; i += 4) {
    data[i] = rgba[0];
    data[i + 1] = rgba[1];
    data[i + 2] = rgba[2];
    data[i + 3] = rgba[3] ?? 255;
  }
  return { width, height, data };
}

test("1x1 image returns exact same colour under Gaussian blur (border replication)", () => {
  const input = createSolidBuffer(1, 1, [85, 140, 210, 180]);
  const output = gaussianBlur(input);

  assert.equal(output.width, 1);
  assert.equal(output.height, 1);
  assert.deepEqual([...output.data], [85, 140, 210, 180]);
});

test("Uniform 3x3 image remains completely uniform after Gaussian blur", () => {
  const input = createSolidBuffer(3, 3, [120, 120, 120, 255]);
  const output = gaussianBlur(input);

  assert.deepEqual([...output.data], [...input.data]);
});

test("Matches worked example: centre 100 surrounded by 20s outputs 40", () => {
  // 3x3 grayscale-like RGB image: neighbours = 20, centre = 100
  const input = createSolidBuffer(3, 3, [20, 20, 20, 255]);
  const centreIdx = 4 * (1 * 3 + 1);
  input.data[centreIdx] = 100;
  input.data[centreIdx + 1] = 100;
  input.data[centreIdx + 2] = 100;

  const output = gaussianBlur(input);

  // (4 * 100 + 12 * 20) / 16 = 640 / 16 = 40
  assert.equal(output.data[centreIdx], 40);
  assert.equal(output.data[centreIdx + 1], 40);
  assert.equal(output.data[centreIdx + 2], 40);
  assert.equal(output.data[centreIdx + 3], 255);
});

test("Does not mutate input buffer and rejects invalid divisors", () => {
  const input = createSolidBuffer(2, 2, [50, 100, 150, 200]);
  const snapshot = new Uint8ClampedArray(input.data);

  gaussianBlur(input);
  assert.deepEqual([...input.data], [...snapshot]);

  assert.throws(() =>
    applyKernel3x3(
      input,
      [
        [1, 1, 1],
        [1, 1, 1],
        [1, 1, 1],
      ],
      0,
    ),
  );
});
