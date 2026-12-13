// Fixed-step simulation, independent of rendering.
export class SimulationClock {
 constructor(step=1/30,maxSteps=30){this.step=step;this.maxSteps=maxSteps;this.accumulator=0;this.ticks=0;this.dropped=0}
 advance(seconds,speed,update){if(!(speed>0))return 0;this.accumulator+=Math.max(0,Math.min(.25,seconds))*speed;let n=0;while(this.accumulator+1e-9>=this.step&&n<this.maxSteps){update(this.step);this.accumulator-=this.step;this.ticks++;n++}if(this.accumulator>=this.step){this.dropped+=this.accumulator;this.accumulator=0}return n}
}
export function moveToward(entity,x,z,dt,speed=3){let dx=x-entity.x,dz=z-entity.z,d=Math.hypot(dx,dz);if(d<.001)return true;let step=Math.min(d,dt*speed);entity.x+=dx/d*step;entity.z+=dz/d*step;return step>=d}
export function createEncounter(site,stage){let pack=stage<(site.packs??2),mult=({Normal:1,Heroic:1.5,Mythic:2.1}[site.difficulty]||1),count=pack?3:1,hp=site.hp*mult*(pack?.35:1)/count;return Array.from({length:count},(_,i)=>({id:stage+':'+i,x:pack?(i-1)*1.6:0,z:100+stage*14+2,hp,maxHp:hp,damage:(site.damage||28)*mult*(pack?.45:1)/count}))}
// Discrete attacks, threat and spell cooldowns.
export const abilities={Warrior:{name:'Shield strike',cd:1.5,power:10,mana:0,threat:5},Healer:{name:'Smite',cd:2,power:5,mana:0,threat:1},Mage:{name:'Fireball',cd:2,power:28,mana:8,threat:1},Ranger:{name:'Aimed shot',cd:1.6,power:20,mana:3,threat:1},Rogue:{name:'Backstab',cd:1.1,power:16,mana:3,threat:1}};
export function stepEncounter(run,site,players,dt){
 run.enemies??=createEncounter(site,run.stage||0);run.combatTime=(run.combatTime||0)+dt;let t=run.combatTime;run.cooldowns??={};run.events??=[];run.events=run.events.filter(e=>t-e.time<1.2);
 const emit=(kind,source,target,amount,ability)=>{run.events.push({kind,source,target,amount:Math.round(amount),ability,time:t});if(run.events.length>30)run.events.shift()};
 let alive=players.filter(p=>p.hp>0),enemies=run.enemies.filter(e=>e.hp>0);if(!alive.length)return;
 for(let p of alive){let cd=run.cooldowns[p.name]??={attack:0,heal:0};let a=abilities[p.class]||abilities.Warrior;
 if(p.class==='Healer'&&t>=cd.heal&&p.mana>=8){let low=alive.filter(q=>q.hp>0&&q.hp<q.maxHp*.9).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0];if(low){let amount=Math.min(low.maxHp-low.hp,35+p.level*2);low.hp+=amount;p.mana-=8;cd.heal=t+1.5;emit('heal',p.name,low.name,amount,'Heal');for(let e of enemies){e.threat??={};e.threat[p.name]=(e.threat[p.name]||0)+amount*.5}}}
 if(t<cd.attack)continue;let e=enemies.find(e=>e.hp>0);if(!e)continue;let powered=p.mana>=a.mana,amount=(a.power+p.level+(p.equipment?.power||0))*(powered?1:.5);if(powered)p.mana-=a.mana;e.hp=Math.max(0,e.hp-amount);cd.attack=t+a.cd;e.threat??={};e.threat[p.name]=(e.threat[p.name]||0)+amount*a.threat;emit('hit',p.name,e.id,amount,powered?a.name:'Basic attack')}
 for(let e of enemies){if(e.hp<=0)continue;e.threat??={};if(t<(e.nextAttack||0))continue;let victim=alive.filter(p=>p.hp>0).sort((a,b)=>(e.threat[b.name]||0)-(e.threat[a.name]||0))[0];if(!victim)break;let amount=e.damage*1.5*(victim.class==='Warrior'?.65:1.6);victim.hp=Math.max(0,victim.hp-amount);e.nextAttack=t+1.5;emit('hit',e.id,victim.name,amount,'Monster strike');if((run.stage||0)>=(site.packs??2)&&t>=(e.nextAoE??8)){e.nextAoE=t+8;for(let p of alive){let damage=e.damage*.45;p.hp=Math.max(0,p.hp-damage);emit('hit',e.id,p.name,damage,'Boss shockwave')}}}
 run.hp=run.enemies.reduce((n,e)=>n+e.hp,0)
}
