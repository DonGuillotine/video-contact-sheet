import assert from 'node:assert/strict';
import test from 'node:test';
import { sampleFrameTimes } from './frame-times.js';

test('samples six points inside the visible video range', () => {
  assert.deepEqual(sampleFrameTimes(10, 22).times, [11, 13, 15, 17, 19, 21]);
  assert.deepEqual(sampleFrameTimes(-2, 12).times, [1, 3, 5, 7, 9, 11]);
  assert.throws(() => sampleFrameTimes(0, 0), /no visible frames/);
});
