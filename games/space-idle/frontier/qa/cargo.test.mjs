import assert from 'node:assert/strict';
import test from 'node:test';
import cargo from '../cargo.js';

const { cargoAllocation, transferableQuantity } = cargo;
const isOre = item => item === 'Ferrite';

test('ore fills the dedicated hold before using general space', () => {
  assert.deepEqual(cargoAllocation({ Ferrite: 120, Iron: 15 }, isOre, 40, 100),
    { oreUsed: 100, generalUsed: 35, generalFree: 5, oreFree: 0, fits: true });
});
test('general items cannot consume unused ore space', () => {
  const holds = cargoAllocation({ Iron: 40 }, isOre, 40, 100);
  assert.equal(transferableQuantity(Infinity, 20, holds.generalFree), 0);
  assert.equal(transferableQuantity(Infinity, 20, holds.generalFree + holds.oreFree), 20);
});
test('legacy over-capacity cargo is detected without discarding or mutating it', () => {
  const items = { Ferrite: 140, Iron: 15 };
  assert.equal(cargoAllocation(items, isOre, 40, 100).fits, false);
  assert.deepEqual(items, { Ferrite: 140, Iron: 15 });
});
test('transfers cap at available stock and free space and reject invalid requests', () => {
  assert.equal(transferableQuantity(Infinity, 3, 25), 3);
  assert.equal(transferableQuantity(8, 30, 4), 4);
  assert.equal(transferableQuantity(-1, 30, 4), 0);
  assert.equal(transferableQuantity(NaN, 30, 4), 0);
});
