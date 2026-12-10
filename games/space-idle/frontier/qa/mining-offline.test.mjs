import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const context = vm.createContext({});
vm.runInContext(fs.readFileSync(new URL('../mining.js', import.meta.url), 'utf8'), context);
const run = (...args) => ({ ...context.miningCatchUp(...args) });

test('an automatic job preserves the next cycle deadline', () => {
  assert.deepEqual(run(22100, 6000, 8, 40, true), { cycles: 3, amount: 24, next: 30000 });
});
test('an old automatic job stops at cargo capacity with a partial final cycle', () => {
  assert.deepEqual(run(1e13, 6000, 8, 35, true), { cycles: 5, amount: 35, next: null });
});
test('manual mining cannot turn into offline automation', () => {
  assert.deepEqual(run(1e13, 6000, 8, 40, false), { cycles: 1, amount: 8, next: null });
});
test('invalid, future, or blocked jobs produce no reward', () => {
  for (const args of [[5000,6000,8,40,true],[7000,6000,0,40,true],[7000,6000,8,0,true]]) {
    assert.deepEqual(run(...args), { cycles: 0, amount: 0, next: null });
  }
});
