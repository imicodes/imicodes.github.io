import test from 'node:test';
import assert from 'node:assert/strict';
import technology from '../technology.js';
test('training projection uses queued levels and places prerequisites first', () => {
  const plan = technology.trainingPlan({}, { Missiles: 2 }, [{ k: 'Combat', end: 61000 }], 1000);
  assert.deepEqual(plan.steps.map(row => [row.skill, row.level]), [['Gunnery',1],['Missiles',1],['Missiles',2]]);
  assert.equal(plan.cost, 600);
  assert.equal(plan.seconds, 360);
  assert.equal(plan.wait, 60);
});
