'use strict';

function cargoAllocation(items, isOre, generalCapacity, oreCapacity) {
  let ore = 0;
  let other = 0;
  for (const [item, quantity] of Object.entries(items)) {
    if (!Number.isFinite(quantity) || quantity <= 0) continue;
    if (isOre(item)) ore += quantity;
    else other += quantity;
  }
  const oreUsed = Math.min(ore, oreCapacity);
  const generalUsed = other + ore - oreUsed;
  return {
    oreUsed,
    generalUsed,
    generalFree: Math.max(0, generalCapacity - generalUsed),
    oreFree: oreCapacity - oreUsed,
    fits: generalUsed <= generalCapacity,
  };
}

function transferableQuantity(requested, available, free) {
  if (!(requested > 0) || !(available > 0) || !(free > 0)) return 0;
  return Math.floor(Math.min(requested, available, free));
}

if (typeof module === 'object') module.exports = { cargoAllocation, transferableQuantity };
