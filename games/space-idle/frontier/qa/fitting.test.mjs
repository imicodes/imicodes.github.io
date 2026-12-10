import test from 'node:test';
import assert from 'node:assert/strict';
import fleet from '../fleet.js';
const slots = { High: 'High', High2: 'High', Low: 'Low' };
const modules = { Laser: { slot:'High' }, Railgun: { slot:'High' }, Expander: { slot:'Low' } };

test('installed items can move or be reused without extra stock', () => {
  assert.deepEqual(fleet.fittingChanges({ High:'Laser' }, { High2:'Laser' }, {}, slots, modules), { delta: [] });
});
test('replacement returns the old module and consumes the new one once', () => {
  assert.deepEqual(fleet.fittingChanges({ High:'Laser' }, { High:'Railgun' }, { Railgun:1 }, slots, modules),
    { delta: [['Laser',1],['Railgun',-1]] });
});
test('a wrong slot or missing second module rejects the whole loadout', () => {
  assert.match(fleet.fittingChanges({}, { Low:'Laser' }, { Laser:4 }, slots, modules).error, /Incompatible/);
  assert.match(fleet.fittingChanges({}, { High:'Laser', High2:'Laser' }, { Laser:1 }, slots, modules).error, /stock/);
});

test('legacy aggregate inventory gains identities without changing ship counts', () => {
  const stations = { 0: { ships: { Prospector: 2 } }, 1: { ships: { Sentinel: 1 } } };
  const known = key => ['Shuttle', 'Prospector', 'Sentinel'].includes(key);
  const first = fleet.reconcileVessels(null, 'Shuttle', 0, stations, known);
  assert.equal(first.records.length, 4);
  const named = first.records.find(vessel => vessel.type === 'Prospector');
  named.name = 'Ore runner';
  const restored = fleet.reconcileVessels(structuredClone(first), 'Shuttle', 1, stations, known);
  assert.equal(restored.records.find(vessel => vessel.id === named.id).name, 'Ore runner');
  assert.equal(restored.records.find(vessel => vessel.active).loc, 1);
  assert.deepEqual(stations, { 0: { ships: { Prospector: 2 } }, 1: { ships: { Sentinel: 1 } } });
});
