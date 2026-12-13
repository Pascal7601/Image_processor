import test from "node:test";
import assert from "node:assert/strict";

import { decodeImage, exportPNG, MAX_FILE_SIZE } from "../src/canvas.js";

test("decode rejects missing, unsupported and oversized files", async () => {
  await assert.rejects(decodeImage(null), /select an image/);

  await assert.rejects(
    decodeImage({
      type: "image/gif",
      size: 10,
    }),
    /PNG and JPEG/,
  );

  await assert.rejects(
    decodeImage({
      type: "image/png",
      size: MAX_FILE_SIZE + 1,
    }),
    /10 MB/,
  );
});

test("export rejects invalid canvases", async () => {
  await assert.rejects(exportPNG(null), /valid canvas/);

  await assert.rejects(
    exportPNG({
      width: 0,
      height: 1,
      toBlob() {},
    }),
    /valid canvas/,
  );
});

test("export requests PNG and rejects failed conversion", async () => {
  const expected = new Blob(["test"], { type: "image/png" });

  const canvas = {
    width: 1,
    height: 1,

    toBlob(callback, type) {
      assert.equal(type, "image/png");

      callback(expected);
    },
  };

  assert.equal(await exportPNG(canvas), expected);

  canvas.toBlob = (callback) => callback(null);

  await assert.rejects(exportPNG(canvas), /export failed/);
});
