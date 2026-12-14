import { Navigation } from './navigation.mjs';
import { SimulationClock, stepEncounter } from './simulation.mjs';
import { marketConditions, operatingForecast, supportState, openTicket, supportStep } from './business.mjs';
export function runTests(){
let count=0;function check(ok,msg){if(!ok)throw Error(msg);count++}
let n=new Navigation();n.refresh([{type:'Inn',x:0,z:0}],[]);
let dest=n.nearest(0,0);check(Math.hypot(...dest)===2,'Inn approach must be within resting range');
let p={x:-5,z:0};for(let i=0;i<600;i++)n.move(p,0,0,1/30,2);check(Math.hypot(p.x-dest[0],p.z-dest[1])<.13,'Reach inn');
n=new Navigation();for(let z=-39;z<=39;z++)n.cells.set(n.key(0,z),Infinity);p={x:-1,z:0};check(n.plan(-1,0,1,0)===null,'Disconnected route');for(let i=0;i<100;i++)n.move(p,1,0,1/30,2);check(p.x===-1,'No movement through wall');
n=new Navigation();p={x:0,z:0};for(let i=0;i<300;i++)n.move(p,5,0,1/30,2);check(Math.abs(p.x-5)<.13,'Multi-waypoint arrival');
let clock=new SimulationClock(),ticks=0;clock.advance(.1,1,()=>ticks++);check(ticks===3,'Fixed clock');
let run={stage:0},players=[{name:'Tank',class:'Warrior',hp:1000,maxHp:1000,mana:100,level:1},{name:'Rogue',class:'Rogue',hp:1000,maxHp:1000,mana:100,level:1}];let hits=0;for(let i=0;i<300;i++){stepEncounter(run,{hp:10000,damage:1,packs:1},players,1/30);if(run.events.some(e=>e.source==='Rogue'&&e.kind==='hit'))hits++}check(hits>0,'Non-tank rogue attacks');let weak=marketConditions(1,30,20,20),strong=marketConditions(1,90,5,90);check(strong.share>weak.share,'Competitive appeal');check(weak.multiplier>=.25&&strong.multiplier<=1.5,'Conversion bounds');check(marketConditions(1,60,9,50).rivals.length===3,'Rival count');let f=operatingForecast([{revenue:10,expense:20}],100);check(f.runway===10&&f.monthly===-300,'Loss runway');check(operatingForecast([],100).runway===null,'Empty history');let b={};check(openTicket(b,'A','Queue',1),'Open ticket');check(!openTicket(b,'A','Queue',1),'Deduplicate ticket');check(supportStep(b,1,()=>{})===0&&supportState(b).tickets.length===1,'No staff no resolution');supportState(b).staff=1;let resolved=0;check(supportStep(b,.125,()=>resolved++)===2.5&&resolved===1,'Support resolution and payroll');check(supportState(b).tickets.length===0&&supportState(b).resolved===1,'Resolved queue');return count}
console.log(runTests()+' regression checks passed');
