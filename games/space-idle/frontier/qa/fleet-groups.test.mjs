import test from 'node:test';
import assert from 'node:assert/strict';
import fleet from '../fleet.js';
test('fleet labels survive serialization and reconciliation without changing ownership', () => {
 const stations = {0:{ships:{Frigate:2}}};
 const roster = fleet.reconcileVessels(null,'Frigate',0,stations,()=>true);
 roster.records[1].group='Mining';
 const restored = fleet.reconcileVessels(JSON.parse(JSON.stringify(roster)),'Frigate',0,stations,()=>true);
 assert.equal(restored.records.length,3);
 assert.equal(restored.records[1].group,'Mining');
 assert.equal(stations[0].ships.Frigate,2);
});
