import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';

const code = readFileSync(new URL('../save-reconciliation.js', import.meta.url), 'utf8');
const { reconcileSave, revisionOf } = await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));
const signature = x => JSON.stringify(x.progress);
const local = (revision, dirty, progress, last = 0) => ({ revision, dirty, state: { progress, last } });
const remote = (revision, progress, last = 0) => ({ revision, state: { progress, last } });
test('fresh accounts select a start before creating any cloud state', () => {
  assert.equal(reconcileSave(null,null,signature),'choose-start');
  assert.equal(reconcileSave(null,remote(5,'server'),signature),'take-cloud');
  assert.equal(reconcileSave(local(0,true,'mine'),null,signature),'publish-local');
});
test('only a dirty branch based on the same revision may upload', () => {
  assert.equal(reconcileSave(local(5,true,'mine',1),remote(5,'server',99999),signature),'publish-local');
  assert.equal(reconcileSave(local(5,true,'mine',99999),remote(6,'server',1),signature),'recover-local');
  assert.equal(reconcileSave(local(0,true,'mine',99999),remote(6,'server',1),signature),'recover-local');
});
test('older or missing server revisions cannot roll back local progress', () => {
  assert.equal(reconcileSave(local(5,false,'mine'),remote(4,'server'),signature),'retain-local');
  assert.equal(reconcileSave(local(5,true,'mine'),null,signature),'retain-local');
});
test('clean devices adopt cloud changes and identical progress is acknowledged', () => {
  assert.equal(reconcileSave(local(5,false,'mine'),remote(6,'server'),signature),'take-cloud');
  assert.equal(reconcileSave(local(5,true,'same',99999),remote(7,'same',1),signature),'same');
  assert.equal(revisionOf({revision: '999'}),0);
});
