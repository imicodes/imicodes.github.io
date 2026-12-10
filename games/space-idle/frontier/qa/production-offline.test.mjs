import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const source = fs.readFileSync(new URL('../production.js', import.meta.url), 'utf8');
const step = { type: 'build', inputs: { Iron: 1 }, output: 'Hull', seconds: 5, count: 1, q: 1 };
function order(steps = [step], extra = {}) {
  return { item: 'Hull', station: 2, q: 1, index: 0, ready: 1000, end: 0,
    stock: { Iron: steps.length }, status: 'queued', steps, ...extra };
}
function simulation(production, directBuild = false) {
  const s = { production, stations: {}, xp: 0 };
  const notes = [];
  const context = vm.createContext({ s, busy: () => directBuild, note: value => notes.push(value) });
  vm.runInContext(source, context);
  return { s, run: (...args) => context.runProduction(...args), notes };
}
test('a completed direct build establishes the earliest queue start', () => {
  const o = order();
  const sim = simulation([o]);
  sim.run(10_000, 9_000);
  assert.equal(o.end, 14_000);
  assert.equal(o.stock.Iron, 1);
  assert.equal(sim.s.xp, 0);
  sim.run(14_000);
  assert.equal(o.status, 'done');
  assert.equal(sim.s.stations[2].items.Hull, 1);
  sim.run(60_000);
  assert.equal(sim.s.stations[2].items.Hull, 1);
  assert.equal(sim.s.xp, 8);
});
test('offline steps and later orders run on a single chronological lane', () => {
  const first = order([step, step], { end: 5000, status: 'running' });
  const second = order([step], { ready: 2000 });
  const sim = simulation([first, second]);
  sim.run(10_000);
  assert.equal(first.status, 'done');
  assert.equal(second.end, 15_000);
  sim.run(24_000);
  assert.equal(sim.s.stations[2].items.Hull, 3);
});
test('active direct builds and paused orders block later work', () => {
  const queued = order();
  simulation([queued], true).run(80_000);
  assert.equal(queued.status, 'queued');
  const paused = order([step], { status: 'paused' });
  const sim = simulation([paused, queued]);
  sim.run(90_000);
  assert.equal(queued.status, 'queued');
  paused.status = 'cancelled';
  sim.run(90_000, 90_000);
  assert.equal(queued.end, 95_000);
});
test('missing reservations pause before consuming or awarding anything', () => {
  const o = order([step], { stock: {} });
  const sim = simulation([o]);
  sim.run(10_000);
  assert.equal(o.status, 'paused');
  assert.equal(o.error, 'Reserved material mismatch');
  assert.equal(o.index, 0);
  assert.equal(sim.s.xp, 0);
});
test('catch-up yields at the work limit and resumes from the saved deadline', () => {
  const o = order(Array(300).fill(step));
  const original = simulation([o]);
  original.run(2_000_000);
  assert.equal(o.index, 256);
  assert.equal(o.end, 1_286_000);
  const reloaded = simulation(structuredClone(original.s.production));
  reloaded.s.xp = original.s.xp;
  reloaded.run(2_000_000);
  assert.equal(reloaded.s.stations[2].items.Hull, 300);
  assert.equal(reloaded.s.xp, 2400);
  reloaded.run(9_000_000);
  assert.equal(reloaded.s.stations[2].items.Hull, 300);
});
