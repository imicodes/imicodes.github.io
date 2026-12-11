import test from 'node:test';
import assert from 'node:assert/strict';
import cc from '../command-centre.js';
const facility={active:true,worker:true,level:2,loc:0};
const recipe={output:'Iron',inputs:{Ferrite:10},wage:5};
test('shared stock and wages are aggregated',()=>{
 const result=cc.facilityRunway([{facility,recipe},{facility,recipe}],()=>100,140);
 assert.deepEqual(result,{materials:[{loc:0,item:'Ferrite',stock:100,perMinute:40,minutes:2}],wage:28,creditMinutes:5});
});
test('inactive facilities consume nothing',()=>{
 assert.deepEqual(cc.facilityRunway([{facility:{...facility,active:false},recipe}],()=>100,140),{materials:[],wage:0,creditMinutes:null});
});
