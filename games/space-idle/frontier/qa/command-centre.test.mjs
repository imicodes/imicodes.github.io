import test from 'node:test';
import assert from 'node:assert/strict';
import command from '../command-centre.js';

test('new notifications retain order, unread status and a bounded saved history', () => {
  const state = {};
  for (let i = 1; i <= 100; i++) command.recordCommandNotice(state, 'Manufactured Hull', 'Industry', 'Hull', i);
  assert.equal(state.commandNotices.length, 80);
  assert.deepEqual(state.commandNotices[0], { id: 100, message: 'Manufactured Hull', category: 'Industry', target: 'Hull', at: 100, read: false });
  assert.equal(state.commandNotices.at(-1).id, 21);
});
test('estimated stock value counts only positive priced inventory', () => {
  assert.equal(command.quotedStock({ Iron: 12, Silicon: -1, Shuttle: 1 }, k => ({ Iron: 2, Silicon: 9 })[k]), 24);
});

test('facility observations report consumed and produced units independently', () => {
  const state = {};
  command.recordFacilityRun(state, { loc: 3, type: 'refinery', level: 2 },
    { inputs: { Ferrite: 10 }, output: 'Iron', quantity: 4 }, 3, 50, 7000);
  assert.deepEqual(command.summarizeFacilityRuns(state.facilityRuns, 6000), {
    cost: 50, materials: [['Ferrite', [60, 0]], ['Iron', [0, 24]]],
  });
  assert.deepEqual(command.summarizeFacilityRuns(state.facilityRuns, 8000), { cost: 0, materials: [] });
});
