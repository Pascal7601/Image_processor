import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('demo images are 320x200 RGBA PNG files', () => {
  for (const name of ['noise', 'low-contrast', 'edges']) {
    const file = readFileSync(new URL(`../assets/${name}.png`, import.meta.url));
    assert.equal(file.toString('latin1', 1, 4), 'PNG');
    assert.deepEqual([file.readUInt32BE(16), file.readUInt32BE(20), file[25]], [320, 200, 6]);
  }
});
