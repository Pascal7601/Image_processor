import test from "node:test";
import assert from "node:assert/strict";

import { renderHistogram } from "../src/histogram-view.js";

function fakeCanvas() {
  const bars = [];

  const context = {
    clearRect() {},
    beginPath() {},
    moveTo() {},
    lineTo() {},
    stroke() {},

    fillRect(...args) {
      bars.push(args);
    },
  };

  return {
    canvas: {
      width: 256,
      height: 100,

      getContext: () => context,
    },

    bars,
  };
}

test("draws bins using the shared peak", () => {
  const { canvas, bars } = fakeCanvas();

  const bins = new Uint32Array(256);

  bins[50] = 2;
  bins[150] = 1;

  renderHistogram(canvas, bins, 4);

  assert.deepEqual(bars, [
    [0, 0, 256, 100],
    [50, 50, 1, 50],
    [150, 75, 1, 25],
  ]);
});

test("empty histogram only draws background", () => {
  const { canvas, bars } = fakeCanvas();

  renderHistogram(canvas, new Uint32Array(256));

  assert.deepEqual(bars, [[0, 0, 256, 100]]);
});

test("rejects invalid bins and scale", () => {
  const { canvas } = fakeCanvas();

  assert.throws(() => renderHistogram(canvas, []), TypeError);

  const bins = new Uint32Array(256);

  bins[0] = 3;

  assert.throws(() => renderHistogram(canvas, bins, 2), RangeError);
});
