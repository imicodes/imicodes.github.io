import test from 'node:test';
import assert from 'node:assert/strict';
import '../frontier-galaxy.js';
const F = globalThis.FrontierGalaxy;
test('legacy and malformed itineraries are safe', () => {
  assert.equal(F.normaliseItinerary(null,3).destination,null);
  const r=F.normaliseItinerary({selected:99,waypoints:[0,-1,2,'1'],destination:2,pendingStops:[1],expected:1},3);
  assert.deepEqual(r,{selected:null,waypoints:[0,2],destination:null,expected:null,pendingStops:[]});
});
test('saved active itinerary resumes only after the current jump arrives', () => {
  let saved={selected:2,waypoints:[1],destination:2,expected:1,pendingStops:[1,2]};
  const state={loc:0,docked:false,busy:false,travel:{dest:1}}, jumps=[];
  const chart=F.create({systems:[0,1,2].map(i=>({region:0,resources:[],name:String(i)})),links:[[0,1],[1,2]],state:()=>state,jump:id=>{jumps.push(id);state.travel={dest:id};return true;},readRoute:()=>saved,writeRoute:r=>saved=r});
  chart.advance();assert.deepEqual(jumps,[]);
  state.loc=1;state.travel=null;chart.advance();assert.deepEqual(jumps,[2]);assert.equal(saved.expected,2);
  state.loc=2;state.travel=null;chart.advance();assert.equal(saved.destination,null);
  saved=null;chart.restore();chart.advance();assert.deepEqual(jumps,[2]);
});
