import test from 'node:test';
import assert from 'node:assert/strict';
import economy from '../economy.js';

test('cash flow sums only recorded deltas in the requested interval', () => {
  const state = { credits: 800, loc: 0 };
  economy.recordCash(state, 150, 'Combat', 'Bounty', 1000);
  economy.recordCash(state, -45, 'Trading', 'Iron', 2000);
  economy.recordCash(state, 0, 'Trading', 'Ignored', 3000);
  assert.deepEqual(economy.cashTotals(state.cashLedger, 0), { income:150, expense:45, net:105 });
  assert.deepEqual(economy.cashTotals(state.cashLedger, 1500), { income:0, expense:45, net:-45 });
  assert.equal(state.credits, 800);
});
