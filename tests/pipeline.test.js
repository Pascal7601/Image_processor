import test from "node:test";
import assert from "node:assert/strict";

import { createState } from "../src/state.js";

import {
  getOperation,
  getAvailableOperations,
} from "../src/operations/registry.js";

import { image } from "./fixtures.js";

// ========================================
// Operation registry
// ========================================

test("registry exposes implemented operations", () => {
  const available = getAvailableOperations();

  for (const id of [
    "grayscale",
    "threshold",
    "brightness",
    "contrast",
    "gaussianBlur",
    "sharpen",
    "sobel",
    "equalize",
  ]) {
    assert.ok(available.includes(id));

    assert.equal(typeof getOperation(id), "function");
  }
});

test("registry rejects unsupported operations", () => {
  for (const id of ["unknown-operation", "constructor", "toString"]) {
    assert.throws(() => getOperation(id), /Unsupported image operation/);
  }
});

// ========================================
// Sequential image-processing pipeline
// ========================================

test("brightness and contrast work sequentially through state", () => {
  const state = createState();

  const original = image(1, 1, [100, 128, 150, 200]);

  state.load(original);

  state.apply(getOperation("brightness"), { amount: 20 });

  const result = state.apply(getOperation("contrast"), { factor: 2 });

  assert.deepEqual([...result.data], [112, 168, 212, 200]);

  assert.deepEqual(state.getOriginal(), original);
});

// ========================================
// Gaussian blur integration
// ========================================

test("Gaussian blur works through the operation registry", () => {
  const state = createState();

  const original = image(2, 1, [0, 0, 0, 128, 100, 100, 100, 255]);

  state.load(original);

  const result = state.apply(getOperation("gaussianBlur"));

  assert.deepEqual([...result.data], [25, 25, 25, 128, 75, 75, 75, 255]);

  assert.deepEqual(state.getOriginal(), original);
});

// ========================================
// Sobel integration
// ========================================

test("Sobel works through the operation registry", () => {
  const state = createState();

  state.load(image(2, 1, [0, 0, 0, 255, 10, 10, 10, 128]));

  const result = state.apply(getOperation("sobel"));

  assert.deepEqual([...result.data], [40, 40, 40, 255, 40, 40, 40, 128]);
});

// ========================================
// Failure recovery
// ========================================

test("invalid operation parameters preserve working state", () => {
  const state = createState();

  state.load(image(1, 1, [100, 50, 20, 128]));

  state.apply(getOperation("brightness"), { amount: 20 });

  const before = state.getWorking();

  assert.throws(
    () => state.apply(getOperation("contrast"), { factor: 10 }),
    RangeError,
  );

  assert.deepEqual(state.getWorking(), before);
});

// ========================================
// Reset after multiple transformations
// ========================================

test("reset restores original after multiple operations", () => {
  const state = createState();

  const original = image(2, 1, [100, 50, 20, 128, 200, 150, 100, 255]);

  state.load(original);

  state.apply(getOperation("brightness"), { amount: 30 });

  state.apply(getOperation("gaussianBlur"));

  state.apply(getOperation("sobel"));

  assert.deepEqual(state.reset(), original);
});

// ========================================
// Common operation contract
// ========================================

test("all registered operations preserve source, alpha and dimensions", () => {
  for (const id of getAvailableOperations()) {
    const original = image(
      2,
      2,
      [10, 20, 30, 0, 40, 50, 60, 64, 70, 80, 90, 128, 100, 110, 120, 255],
    );

    const snapshot = [...original.data];

    const operation = getOperation(id);

    const result = operation(original, {});

    assert.equal(result.width, original.width);
    assert.equal(result.height, original.height);

    assert.notEqual(result.data, original.data);

    assert.deepEqual([...original.data], snapshot);

    for (let i = 3; i < original.data.length; i += 4) {
      assert.equal(
        result.data[i],
        original.data[i],
        `${id} modified the alpha channel`,
      );
    }
  }
});
