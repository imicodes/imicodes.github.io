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
function capacity(ship = s.ship) {
  return ships[ship][2] + Object.values(s.fittings[ship] || {}).reduce((total, item) => total + (modules[item]?.cargo || 0), 0);
}

function fittingChanges(current, target, stock, slotTypes, definitions) {
  const delta = new Map();
  const change = (item, amount) => delta.set(item, (delta.get(item) || 0) + amount);
  for (const item of Object.values(current)) {
    if (Object.hasOwn(definitions, item)) change(item, 1);
  }
  for (const [slot, item] of Object.entries(target)) {
    if (!Object.hasOwn(slotTypes, slot) || !Object.hasOwn(definitions, item) ||
        definitions[item].slot !== slotTypes[slot]) return { error: 'Incompatible slot or module' };
    change(item, -1);
  }
  for (const [item, amount] of delta) {
    if (amount < 0 && (!Number.isFinite(stock[item]) || stock[item] + amount < 0)) {
      return { error: 'Insufficient local stock: ' + item };
    }
  }
  return { delta: [...delta].filter(([, amount]) => amount !== 0) };
}

if (typeof module === 'object') module.exports = { fittingChanges };

function reconcileVessels(previous, activeType, activeLocation, stations, supported) {
  const groups = new Map();
  let count = 1;
  for (const [loc, station] of Object.entries(stations)) {
    for (const [type, quantity] of Object.entries(station.ships || {})) {
      if (!supported(type) || !Number.isSafeInteger(quantity) || quantity <= 0) continue;
      count += quantity;
      if (count > 500) return null;
      groups.set(loc + ':' + type, { type, loc: Number(loc), quantity, records: [] });
    }
  }
  const old = Array.isArray(previous?.records) ? previous.records : [];
  let next = Math.max(Number.isSafeInteger(previous?.next) ? previous.next : 0, 0);
  const active = old.find(vessel => vessel.active && vessel.type === activeType);
  const create = (type, loc, isActive = false) => ({ id: ++next, type, loc, active: isActive, name: '' });
  const records = [active ? { ...active, loc: activeLocation } : create(activeType, activeLocation, true)];
  for (const vessel of old) {
    if (vessel.active) continue;
    const group = groups.get(vessel.loc + ':' + vessel.type);
    if (group && group.records.length < group.quantity) group.records.push(vessel);
  }
  for (const group of groups.values()) {
    records.push(...group.records);
    for (let index = group.records.length; index < group.quantity; index++) records.push(create(group.type, group.loc));
  }
  return { next, records };
}

if (typeof module === 'object') Object.assign(module.exports, { reconcileVessels });
