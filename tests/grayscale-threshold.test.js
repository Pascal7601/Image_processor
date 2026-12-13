import test from 'node:test';
import assert from 'node:assert/strict';
import { grayscale, threshold } from '../src/operations/grayscale-threshold.js';
import { image } from './fixtures.js';

test('grayscale uses rounded weighted luma and preserves alpha', () => {
  const result = grayscale(image(2, 1, [100,150,200,77, 255,0,0,0]));
  assert.deepEqual([...result.data], [141,141,141,77, 76,76,76,0]);
});

test('threshold boundary: luma >= T is white', () => {
  const source = image(1, 1, [100,150,200,77]);
  assert.deepEqual([...threshold(source, { threshold: 141 }).data], [255,255,255,77]);
  assert.deepEqual([...threshold(source, { threshold: 142 }).data], [0,0,0,77]);
});

test('default threshold is 128', () => {
  const result = threshold(image(2, 1, [127,127,127,255, 128,128,128,255]));
  assert.deepEqual([...result.data], [0,0,0,255, 255,255,255,255]);
});

test('accepts the limits 0 and 255', () => {
  const source = image(1, 1, [0,0,0,255]);
  assert.equal(threshold(source, { threshold: 0 }).data[0], 255);
  assert.equal(threshold(source, { threshold: 255 }).data[0], 0);
});

test('rejects invalid thresholds', () => {
  const source = image(1, 1, [0,0,0,255]);
  for (const value of [-1, 256, 12.5, NaN, Infinity, '128', null]) {
    assert.throws(() => threshold(source, { threshold: value }), RangeError);
  }
});

test('leaves the input untouched and keeps dimensions', () => {
  const source = image(1, 2, [10,20,30,40, 200,210,220,230]);
  const before = [...source.data];
  for (const result of [grayscale(source), threshold(source)]) {
    assert.deepEqual([result.width, result.height], [1, 2]);
    assert.notEqual(result.data, source.data);
  }
  assert.deepEqual([...source.data], before);
});

test('rejects an invalid buffer', () => {
  const bad = { width: 1, height: 1, data: [0,0,0,0] };
  assert.throws(() => grayscale(bad), TypeError);
  assert.throws(() => threshold(bad), TypeError);
});
