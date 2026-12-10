import test from 'node:test';
import assert from 'node:assert/strict';
import '../frontier-galaxy.js';
const { routeThrough } = globalThis.FrontierGalaxy;
const lanes = [[0, 1], [1, 2], [1, 3], [3, 4]];
test('multi-stop routing follows legal lanes and preserves visit order', () => {
  assert.deepEqual(routeThrough(lanes, 0, [2, 4]), [0, 1, 2, 1, 3, 4]);
});
test('a disconnected later stop rejects the whole plan', () => {
  assert.deepEqual(routeThrough(lanes, 0, [2, 99]), []);
});
