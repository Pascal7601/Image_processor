import test from 'node:test';
import assert from 'node:assert/strict';
import { clampByte, luminance, sampleClamped } from '../src/core/pixels.js';
import { image } from './fixtures.js';

test('byte rounding and saturation', () => {
  assert.deepEqual([-10, 0, 12.5, 254.6, 300].map(clampByte), [0,0,13,255,255]);
});
test('rejects non-finite values', () => {
  for (const value of [NaN, Infinity, -Infinity]) assert.throws(() => clampByte(value), TypeError);
});
test('luma weighting matches known RGB values', () => {
  assert.equal(luminance(100,150,200), 141);
  assert.equal(luminance(255,255,255), 255);
  assert.equal(luminance(0,0,0), 0);
});
test('replicates nearest border on a 2x2 image', () => {
  const source = image(2,2,[1,2,3,4, 5,6,7,8, 9,10,11,12, 13,14,15,16]);
  assert.equal(sampleClamped(source,-3,-1,0),1);
  assert.equal(sampleClamped(source,8,-2,1),6);
  assert.equal(sampleClamped(source,-1,9,2),11);
  assert.equal(sampleClamped(source,9,9,3),16);
});
