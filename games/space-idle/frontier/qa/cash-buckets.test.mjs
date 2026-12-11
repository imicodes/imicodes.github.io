import test from 'node:test';
import assert from 'node:assert/strict';
import economy from '../economy.js';
test('cash buckets conserve signed totals and exclude out-of-window records', () => {
  const rows = [{at:0,amount:10},{at:10,amount:-4},{at:20,amount:7},{at:21,amount:100},{at:-1,amount:100}];
  const buckets = economy.cashBuckets(rows,20,10,2);
  assert.deepEqual(buckets.map(x=>[x.income,x.expense,x.net,x.transactions]),[[10,0,10,1],[7,4,3,2]]);
});
test('empty history remains empty and invalid bucket counts are rejected', () => {
  assert.ok(economy.cashBuckets([],20,10,2).every(x=>x.net===0 && x.transactions===0));
  assert.deepEqual(economy.cashBuckets([],20,10,101),[]);
});
