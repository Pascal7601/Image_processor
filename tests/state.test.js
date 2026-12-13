import test from "node:test";
import assert from "node:assert/strict";

import { createState } from "../src/state.js";
import { image } from "./fixtures.js";

const fixture = () => image(1, 1, [100, 50, 20, 128]);

function addRed(buffer, { amount }) {
  buffer.data[0] += amount;

  return buffer;
}

// ========================================
// Initial state
// ========================================

test("empty state rejects apply and reset", () => {
  const state = createState();

  assert.equal(state.getOriginal(), null);
  assert.equal(state.getWorking(), null);

  assert.throws(() => state.apply(addRed), /Load an image/);

  assert.throws(() => state.reset(), /No original/);
});

// ========================================
// Image independence
// ========================================

test("load and getters return independent buffers", () => {
  const state = createState();
  const input = fixture();

  const loaded = state.load(input);

  input.data[0] = 0;
  loaded.data[0] = 1;

  state.getOriginal().data[0] = 2;
  state.getWorking().data[0] = 3;

  assert.deepEqual(state.getOriginal(), fixture());
  assert.deepEqual(state.getWorking(), fixture());
});

test("state instances are independent", () => {
  const a = createState();

  a.load(fixture());

  const b = createState();

  b.load(image(1, 1, [10, 20, 30, 255]));

  assert.equal(a.getWorking().data[0], 100);
  assert.equal(b.getWorking().data[0], 10);
});

// ========================================
// Applying transformations
// ========================================

test("apply runs sequentially and preserves original", () => {
  const state = createState();

  state.load(fixture());

  state.apply(addRed, { amount: 20 });

  const result = state.apply(addRed, { amount: 10 });

  assert.deepEqual([...result.data], [130, 50, 20, 128]);

  assert.deepEqual(state.getOriginal(), fixture());

  result.data[0] = 0;

  assert.equal(state.getWorking().data[0], 130);
});

// ========================================
// Reset functionality
// ========================================

test("reset restores original pixels exactly", () => {
  const state = createState();

  state.load(fixture());

  state.apply(addRed, { amount: 40 });

  assert.deepEqual(state.reset(), fixture());
});

// ========================================
// Failure handling
// ========================================

test("failed transforms do not commit partial changes", () => {
  const state = createState();

  state.load(fixture());
  state.apply(addRed, { amount: 20 });

  const before = state.getWorking();

  assert.throws(
    () =>
      state.apply((buffer) => {
        buffer.data[0] = 0;

        throw new Error("failed");
      }),
    /failed/,
  );

  assert.throws(() => state.apply(() => null), TypeError);

  assert.throws(() => state.apply(null), TypeError);

  assert.throws(
    () => state.apply(() => image(2, 1, [1, 2, 3, 4, 5, 6, 7, 8])),
    /dimensions/,
  );

  assert.deepEqual(state.getWorking(), before);
  assert.deepEqual(state.getOriginal(), fixture());
});

test("invalid load preserves existing state", () => {
  const state = createState();

  state.load(fixture());
  state.apply(addRed, { amount: 20 });

  const before = state.getWorking();

  assert.throws(
    () =>
      state.load({
        width: 1,
        height: 1,
        data: [],
      }),
    TypeError,
  );

  assert.deepEqual(state.getOriginal(), fixture());
  assert.deepEqual(state.getWorking(), before);
});
