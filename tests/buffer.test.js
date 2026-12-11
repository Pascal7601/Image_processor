import test from 'node:test';
import assert from 'node:assert/strict';
import { validateImage, cloneImage } from '../src/core/buffer.js';
import { image } from './fixtures.js';

test('accepts a valid RGBA buffer', () => {
  const source = image(1, 1, [10, 20, 30, 40]);
  assert.equal(validateImage(source), source);
});
test('rejects missing, zero-sized, fractional and mismatched buffers', () => {
  for (const candidate of [null, {}, {width:0,height:1,data:new Uint8ClampedArray(0)},
    {width:1.5,height:1,data:new Uint8ClampedArray(6)},
    {width:1,height:1,data:new Uint8ClampedArray(3)},
    {width:1,height:1,data:[1,2,3,4]}]) {
    assert.throws(() => validateImage(candidate), TypeError);
  }
});
test('clone preserves dimensions and bytes without aliasing', () => {
  const source = image(1, 1, [1, 2, 3, 4]);
  const copy = cloneImage(source);
  assert.deepEqual(copy, source);
  assert.notEqual(copy.data, source.data);
  copy.data[0] = 99;
  assert.equal(source.data[0], 1);
});
