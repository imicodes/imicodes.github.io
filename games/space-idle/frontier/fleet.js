'use strict';

function slotKeys(type) {
  return ['High', 'Medium', 'Low'].flatMap((slot, i) =>
    Array.from({ length: slotCounts[type][i] }, (_, n) => (n ? slot + (n + 1) : slot)),
  );
}
function freeSlot(m) {
  return slotKeys(s.ship).find((k) => k.replace(/\d+$/, '') === m.slot && !fitted()[k]);
}

function fitted() {
  return s.fittings[s.ship] || (s.fittings[s.ship] = {});
}
function bonus(stat) {
  return Object.values(fitted()).reduce((a, k) => a + (modules[k]?.[stat] || 0), 0);
}
function capacity() {
  return ships[s.ship][2] + bonus('cargo');
}
