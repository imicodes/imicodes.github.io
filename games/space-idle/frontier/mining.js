'use strict';

const miningCycleMs = 8000;

function miningCatchUp(now, deadline, unitYield, room, continuous) {
  if (
    ![now, deadline, unitYield, room].every(Number.isFinite) ||
    now < deadline ||
    unitYield <= 0 ||
    room <= 0
  )
    return { cycles: 0, amount: 0, next: null };

  const elapsedCycles = continuous ? 1 + Math.floor((now - deadline) / miningCycleMs) : 1;
  const cycles = Math.min(elapsedCycles, Math.ceil(room / unitYield));
  const amount = Math.min(room, cycles * unitYield);
  return {
    cycles,
    amount,
    next: continuous && amount < room ? deadline + cycles * miningCycleMs : null,
  };
}
