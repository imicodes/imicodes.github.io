import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const code = readFileSync(new URL('../production.js', import.meta.url), 'utf8');
test('shared intermediate dependencies reserve direct stock exactly once', () => {
  const items = { Circuit: 1, Iron: 3 };
  const s = { docked: true, bp: { Ship: {}, Engine: {}, Frame: {}, Circuit: {} }, skills: { Industry: 0 } };
  const recipes = { Ship: [{ Engine: 1, Frame: 1 }, 1], Engine: [{ Circuit: 1 }, 1],
    Frame: [{ Circuit: 1 }, 1], Circuit: [{ Iron: 3 }, 1] };
  const plan = vm.runInNewContext(code + '\nJSON.stringify(productionPlan("Ship", 1))',
    { s, recipes, ores: {}, store: () => ({ items }) });
  assert.deepEqual(JSON.parse(plan).reserved, { Circuit: 1, Iron: 3 });
  assert.deepEqual(JSON.parse(plan).steps.map(step => step.item), ['Engine', 'Circuit', 'Frame', 'Ship']);
  assert.deepEqual(items, { Circuit: 1, Iron: 3 });
});
