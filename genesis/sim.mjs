export const N=32;
export const recipes={Cabin:{wood:12,stone:4},Farm:{wood:8,stone:2},Well:{wood:4,stone:8},Workshop:{wood:15,stone:10},Warehouse:{wood:18,stone:6},Sawmill:{wood:12,stone:8},Smelter:{wood:10,stone:16},Market:{wood:10,stone:5},School:{wood:20,stone:12},Bridge:{wood:12,stone:8}};
export function create(seed=12345){
let r=seed>>>0; const rand=()=>((r=(Math.imul(r,1664525)+1013904223)>>>0)/4294967296);
const tiles=Array.from({length:N*N},(_,i)=>{let x=i%N,y=Math.floor(i/N),river=Math.abs(x-(5+Math.sin(y/5)*2))<1.2;let t=river?'water':rand()<.24?'forest':rand()<.16?'rock':'grass';return {t,stock:t==='forest'?30:t==='rock'?40:0}});
for(let y=13;y<19;y++)for(let x=13;x<19;x++)tiles[y*N+x]={t:'grass',stock:0};
return {schema:1,seed,tick:0,resources:{wood:35,stone:25,food:100,water:100,tools:0},tiles,buildings:[{x:15,y:15,type:'Cabin',progress:100},{x:16,y:15,type:'Farm',progress:100},{x:15,y:16,type:'Well',progress:100}],people:Array.from({length:20},(_,i)=>({id:i,name:['Ari','Mira','Sol','Nia','Leo','Iris','Kai','Ada','Ren','Tess'][i%10]+' '+(i+1),x:14+i%4,y:14+Math.floor(i/4)%4,hunger:80+rand()*20,thirst:90,energy:70+rand()*30,health:100,skill:rand(),job:['Farmer','Gatherer','Builder','Water carrier'][i%4],action:'Arriving',alive:true})),events:[],savedAt:0};
}
export function build(s,type,x,y){let cost=recipes[type];if(!cost||!Number.isInteger(x)||!Number.isInteger(y)||x<0||y<0||x>=N||y>=N||(type==='Bridge'?s.tiles[y*N+x].t!=='water':s.tiles[y*N+x].t!=='grass')||s.buildings.some(b=>b.x===x&&b.y===y)||Object.keys(cost).some(k=>s.resources[k]<cost[k]))return false;for(let k in cost)s.resources[k]-=cost[k];s.buildings.push({type,x,y,progress:0});return true;}
const clamp=x=>Math.max(0,Math.min(100,x));
function nearest(p,items){return items.reduce((a,b)=>!a||Math.abs(b.x-p.x)+Math.abs(b.y-p.y)<Math.abs(a.x-p.x)+Math.abs(a.y-p.y)?b:a,null)}
function constructionTarget(s,p){
 const bridges=new Set(s.buildings.filter(b=>b.type==='Bridge'&&b.progress>=100).map(b=>b.y*N+b.x));
 const dist=new Int32Array(N*N).fill(-1),start=p.y*N+p.x,q=[start];dist[start]=0;
 const adjacent=(x,y)=>[[x-1,y],[x+1,y],[x,y-1],[x,y+1]].filter(([a,b])=>a>=0&&b>=0&&a<N&&b<N);
 for(let i=0;i<q.length;i++){let a=q[i];for(let [x,y] of adjacent(a%N,Math.floor(a/N))){let b=y*N+x;if(dist[b]<0&&(s.tiles[b].t!=='water'||bridges.has(b))){dist[b]=dist[a]+1;q.push(b)}}}
 let best=null;
 for(let site of s.buildings){if(site.progress>=100)continue;let options=site.type==='Bridge'?adjacent(site.x,site.y):[[site.x,site.y]];for(let [x,y] of options){let d=dist[y*N+x];if(d>=0&&(!best||d<best.distance))best={site,target:{x,y},distance:d}}}
 return best;
}
function move(s,p,t){if(!t)return false;if(p.x===t.x&&p.y===t.y)return true;let start=p.y*N+p.x,end=t.y*N+t.x,q=[start],prev=new Int32Array(N*N).fill(-1);prev[start]=start;for(let i=0;i<q.length&&prev[end]===-1;i++){let a=q[i],x=a%N,y=Math.floor(a/N);for(let [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){let xx=x+dx,yy=y+dy,b=yy*N+xx;if(xx>=0&&yy>=0&&xx<N&&yy<N&&prev[b]===-1&&(s.tiles[b].t!=='water'||s.buildings.some(v=>v.type==='Bridge'&&v.progress>=100&&v.x===xx&&v.y===yy))){prev[b]=a;q.push(b)}}}if(prev[end]===-1)return false;let n=end;while(prev[n]!==start)n=prev[n];p.x=n%N;p.y=Math.floor(n/N);return false;}
export function capacity(s,k){return (k==='food'||k==='water'?160:120)+s.buildings.filter(b=>b.progress>=100&&b.type==='Warehouse').length*200;}
export function migrate(s){for(const p of s.people){p.traits??={diligence:p.skill,sociability:(p.id%7)/6};p.xp??=0;p.happiness??=75;p.money??=20;p.wages??=0;p.age??=20+p.id%25;p.relationships??={};p.memories??=[];p.partner??=null;p.parents??=[];p.social??=75;p.education??=0;p.inheritance??=0;}for(const k of ['planks','ore','metal'])s.resources[k]??=0;s.economy??={treasury:500,revenue:0,wages:0,trades:0};for(const b of s.buildings)if(b.business){b.business.inventory??={};b.business.purchases??=0;}s.orders??=[];s.nextOrderId??=1;s.nextId??=Math.max(-1,...s.people.map(p=>p.id))+1;return s;}
export const industry={Sawmill:{input:{wood:2},output:'planks',quantity:2},Smelter:{input:{ore:2,wood:1},output:'metal',quantity:1},Workshop:{input:{planks:1,metal:1},output:'tools',quantity:1}};
export function price(s,k){return Math.max(1,Math.min(8,Math.ceil(4-3*(s.resources[k]||0)/capacity(s,k))));}
// Private enterprises operate completed production buildings; public work remains treasury funded.
export function enterprise(s,b,ownerId){migrate(s);const owner=s.people.find(p=>p.id===ownerId&&p.alive&&p.age>=18);if(!owner||!s.buildings.includes(b)||b.progress<100||!industry[b.type]||b.business||owner.money<10)return false;owner.money-=10;b.business={ownerId,balance:10,wages:0,sales:0,inventory:{},purchases:0};return true;}
const industryJobs={Workshop:'Artisan',Sawmill:'Sawyer',Smelter:'Smelter'};
export function cancelContract(p,manual=false){delete p.contract;if(manual)p.autoEmployment=false;}
export function validContract(s,p){return p.alive&&p.age>=18&&s.buildings.some(b=>b.business&&b.progress>=100&&industryJobs[b.type]===p.job&&p.contract?.x===b.x&&p.contract?.y===b.y);}
export function totalCurrency(s){migrate(s);return s.orders.reduce((n,o)=>n+(o.side==='buy'?o.n*o.limit:0),0)+s.economy.treasury+s.people.reduce((n,p)=>n+p.money,0)+s.buildings.reduce((n,b)=>n+(b.business?.balance||0),0);}
export function contract(s,p,b){if(!s.people.includes(p)||!p.alive||p.age<18||!s.buildings.includes(b)||!b.business||!industryJobs[b.type]||b.progress<100)return false;p.autoEmployment=true;p.contract={x:b.x,y:b.y};p.job={Workshop:'Artisan',Sawmill:'Sawyer',Smelter:'Smelter'}[b.type];return true;}
function wage(s,p,b){const account=b?.business;let n=Math.min(account?account.balance:s.economy.treasury,1);if(account){account.balance-=n;account.wages+=n}else s.economy.treasury-=n;p.money+=n;p.wages+=n;s.economy.wages+=n;}
function enterpriseDay(s){for(const b of s.buildings){if(b.progress<100||!industry[b.type])continue;if(!b.business){const owner=s.people.find(p=>p.alive&&p.age>=18&&p.money>=20&&!s.buildings.some(x=>x.business?.ownerId===p.id));if(owner)enterprise(s,b,owner.id)}if(!b.business)continue;if(!s.people.some(p=>p.alive&&p.contract?.x===b.x&&p.contract?.y===b.y)){const job={Workshop:'Artisan',Sawmill:'Sawyer',Smelter:'Smelter'}[b.type];const worker=s.people.find(p=>p.alive&&p.age>=18&&p.job===job&&!p.contract&&p.autoEmployment!==false);if(worker)contract(s,worker,b)}}}

function consume(s,p,k){if(s.resources[k]<1)return false;let cost=price(s,k);if(s.buildings.some(b=>b.type==='Market'&&b.progress>=100)&&p.money>=cost){p.money-=cost;s.economy.treasury+=cost;s.economy.revenue+=cost;s.economy.trades++;}s.resources[k]--;return true;}
export function tradeStock(s,b,k,n,buy){
 const a=b.business;if(!a||!s.buildings.includes(b)||!Object.hasOwn(s.resources,k)||!Number.isInteger(n)||n<=0)return false;
 const inv=a.inventory??={};const cost=price(s,k)*n;
 if(buy){if(s.resources[k]<n||a.balance<cost||(inv[k]||0)+reservedStock(s,b,k)+n>120)return false;s.resources[k]-=n;inv[k]=(inv[k]||0)+n;a.balance-=cost;s.economy.treasury+=cost;a.purchases=(a.purchases||0)+cost;}
 else{if((inv[k]||0)<n||s.economy.treasury<cost||s.resources[k]+n>capacity(s,k))return false;inv[k]-=n;s.resources[k]+=n;a.balance+=cost;s.economy.treasury-=cost;a.sales+=cost;}
 s.economy.trades++;return true;
}
// Direct business-to-business spot trades, settled atomically without treasury involvement.
export function peerTrade(s,buyer,seller,k,n,unitPrice){
 if(buyer===seller||!s.buildings.includes(buyer)||!s.buildings.includes(seller)||!buyer.business||!seller.business||!Object.hasOwn(s.resources,k)||!Number.isSafeInteger(n)||n<1||n>120||!Number.isSafeInteger(unitPrice)||unitPrice<1||unitPrice>100)return false;
 const a=buyer.business,b=seller.business,ai=a.inventory??={},bi=b.inventory??={},cost=n*unitPrice;
 if(a.balance<cost||(bi[k]||0)<n||(ai[k]||0)+reservedStock(s,buyer,k)+n>120)return false;
 a.balance-=cost;b.balance+=cost;bi[k]-=n;ai[k]=(ai[k]||0)+n;
 a.purchases=(a.purchases||0)+cost;b.sales=(b.sales||0)+cost;s.economy.trades++;return true;
}
export function capitalize(s,b,n){
 if(!s.buildings.includes(b)||!b.business||!Number.isSafeInteger(n)||n===0)return false;
 const a=b.business,p=s.people.find(p=>p.alive&&p.id===a.ownerId);
 if(!p||n>p.money||-n>a.balance)return false;
 p.money-=n;a.balance+=n;return true;
}

 // Standing orders reserve cash or goods immediately; remaining quantities survive saves.
export function placeOrder(s,b,side,k,n,limit){
 if(!s.buildings.includes(b)||!b.business||!['buy','sell'].includes(side)||!Object.hasOwn(s.resources,k)||!Number.isSafeInteger(n)||n<1||n>120||!Number.isSafeInteger(limit)||limit<1||limit>100)return false;
 migrate(s);const a=b.business,inv=a.inventory;
 if(s.orders.length>=500)return false;
 if(side==='buy'){if(a.balance<n*limit)return false;a.balance-=n*limit;}
 else{if((inv[k]||0)<n)return false;inv[k]-=n;}
 const id=s.nextOrderId++;s.orders.push({id,x:b.x,y:b.y,side,k,n,limit});return id;
}
function orderBuilding(s,o){return s.buildings.find(b=>b.x===o.x&&b.y===o.y&&b.business);}
export function cancelOrder(s,id){
 const i=(s.orders||[]).findIndex(o=>o.id===id);if(i<0)return false;
 const o=s.orders[i],b=orderBuilding(s,o);
 if(o.side==='buy'){if(b)b.business.balance+=o.n*o.limit;else s.economy.treasury+=o.n*o.limit;}
 else if(b)b.business.inventory[o.k]=(b.business.inventory[o.k]||0)+o.n;
 else s.resources[o.k]=(s.resources[o.k]||0)+o.n;
 s.orders.splice(i,1);return true;
}
function reservedStock(s,b,k){return (s.orders||[]).reduce((n,o)=>n+(o.side==='sell'&&o.x===b.x&&o.y===b.y&&o.k===k?o.n:0),0);}
export function matchOrders(s){
 migrate(s);for(const o of [...s.orders])if(!orderBuilding(s,o))cancelOrder(s,o.id);
 const buys=s.orders.filter(o=>o.side==='buy').sort((a,b)=>b.limit-a.limit||a.id-b.id);
 const sells=s.orders.filter(o=>o.side==='sell').sort((a,b)=>a.limit-b.limit||a.id-b.id);
 for(const buy of buys){const buyer=orderBuilding(s,buy),a=buyer.business;
 for(const sell of sells){if(!buy.n)break;if(!sell.n||buy.k!==sell.k||buy.limit<sell.limit)continue;
 const seller=orderBuilding(s,sell);if(seller===buyer)continue;
 const n=Math.min(buy.n,sell.n,120-(a.inventory[buy.k]||0)-reservedStock(s,buyer,buy.k));if(n<=0)continue;
 const p=buy.id<sell.id?buy.limit:sell.limit,cost=n*p;
 a.balance+=n*(buy.limit-p);seller.business.balance+=cost;a.inventory[buy.k]=(a.inventory[buy.k]||0)+n;
 a.purchases+=cost;seller.business.sales+=cost;s.economy.trades++;buy.n-=n;sell.n-=n;
 }}
 s.orders=s.orders.filter(o=>o.n>0);
}

// Daily enterprise orders supplement public procurement; manual orders are never replaced.
export function autonomousMarket(s){
 migrate(s);
 for(const o of [...s.orders])if(o.autoUntil!==undefined&&o.autoUntil<=s.tick)cancelOrder(s,o.id);
 for(const b of s.buildings){
  const a=b.business,r=industry[b.type];if(!a||!r||b.progress<100)continue;
  const pending=(side,k)=>s.orders.some(o=>o.x===b.x&&o.y===b.y&&o.side===side&&o.k===k);
  const submit=(side,k,n,p)=>{if(n<1||pending(side,k))return;const id=placeOrder(s,b,side,k,n,p);if(id)s.orders.find(o=>o.id===id).autoUntil=s.tick+480;};
  for(const [k,v] of Object.entries(r.input)){
   const p=price(s,k),need=Math.max(0,v*4-(a.inventory[k]||0)-reservedStock(s,b,k));
   submit('buy',k,Math.min(need,Math.max(0,Math.floor((a.balance-5)/p))),p);
  }
  const k=r.output;
  submit('sell',k,Math.max(0,Math.min(120,(a.inventory[k]||0)-r.quantity*2)),price(s,k));
 }
 matchOrders(s);
}

function canProduce(s,type,b){let a=industry[type];if(!b?.business)return Object.entries(a.input).every(([k,v])=>s.resources[k]>=v)&&s.resources[a.output]+a.quantity<=capacity(s,a.output);
 const account=b.business,inv=account.inventory||{};let cost=1;
 for(const [k,v] of Object.entries(a.input)){let missing=Math.max(0,v-(inv[k]||0));if(s.resources[k]<missing)return false;cost+=missing*price(s,k);}
 return account.balance>=cost&&(inv[a.output]||0)+reservedStock(s,b,a.output)+a.quantity<=120;
}
function produce(s,p,type,b){if(!canProduce(s,type,b))return;let a=industry[type],stock=s.resources;
 if(b.business){stock=b.business.inventory;for(const [k,v] of Object.entries(a.input)){let missing=Math.max(0,v-(stock[k]||0));if(missing&&!tradeStock(s,b,k,missing,true))return;}}
 for(const [k,v] of Object.entries(a.input))stock[k]-=v;stock[a.output]=(stock[a.output]||0)+a.quantity;p.xp++;wage(s,p,b);
 if(b.business)tradeStock(s,b,a.output,a.quantity,false);
}
export function step(s){migrate(s);s.tick++;matchOrders(s);let done=s.buildings.filter(b=>b.progress>=100),r=s.resources;for(let p of s.people){if(p.contract&&!validContract(s,p))cancelContract(p);if(!p.alive)continue;p.social=clamp(p.social-.12);p.hunger=clamp(p.hunger-.32);p.thirst=clamp(p.thirst-.45);p.energy=clamp(p.energy-(.20+.06*p.traits.diligence));let construction=null,target=null,act='Idle',work=()=>{};let homes=done.filter(b=>b.type==='Cabin');let home=homes[Math.floor(s.people.filter(q=>q.alive&&q.id<p.id).length/4)]||null;p.housed=!!home;p.happiness=clamp(p.happiness+(home?.type?0.08:-0.12)+(p.hunger<35||p.thirst<35?-0.3:0));if(p.thirst<55&&r.water>=1){act='Drinking';target=nearest(p,done.filter(b=>b.type==='Well'));work=()=>{if(consume(s,p,'water'))p.thirst=clamp(p.thirst+40)}}else if(p.hunger<55&&r.food>=1){act='Eating';target=home||nearest(p,done.filter(b=>b.type==='Farm'));work=()=>{if(consume(s,p,'food'))p.hunger=clamp(p.hunger+40)}}else if(p.energy<45){act='Resting';target=home||{x:p.x,y:p.y};work=()=>{p.energy=clamp(p.energy+(home?8:4))}}else if(p.social<40&&s.people.some(q=>q.alive&&q.id!==p.id)){let q=nearest(p,s.people.filter(q=>q.alive&&q.id!==p.id));act='Socializing';target=q;work=()=>{p.social=clamp(p.social+15);q.social=clamp(q.social+8);bond(p,q,3)}}else if(p.age<18){act='Learning';let school=nearest(p,done.filter(b=>b.type==='School'));target=school||home||{x:p.x,y:p.y};work=()=>{p.education=Math.min(100,p.education+(school?.type?0.5:0.05));p.xp+=.1}}else if(p.job==='Builder'&&(construction=constructionTarget(s,p))){act='Building';let {site,target:destination}=construction;target=destination;work=()=>{site.progress=Math.min(100,site.progress+3+p.skill*3);wage(s,p)}}else if(['Artisan','Sawyer','Smelter'].includes(p.job)){let type={Artisan:'Workshop',Sawyer:'Sawmill',Smelter:'Smelter'}[p.job];act='Producing '+industry[type].output;target=done.find(b=>b.type===type&&p.contract?.x===b.x&&p.contract?.y===b.y)||nearest(p,done.filter(b=>b.type===type&&!b.business));if(target&&!canProduce(s,type,target))target=null;work=()=>produce(s,p,type,target)}else if(p.job==='Miner'){act='Mining ore';target=nearest(p,s.tiles.flatMap((t,i)=>t.t==='rock'&&t.stock>0?[{x:i%N,y:Math.floor(i/N),tile:t}]:[]));work=()=>{if(target.tile.stock>0&&r.ore<capacity(s,'ore')){target.tile.stock--;r.ore++;p.xp++;wage(s,p)}}}else if(p.job==='Farmer'||r.food<25){act='Farming';target=nearest(p,done.filter(b=>b.type==='Farm'));work=()=>{target.crop=(target.crop||0)+(1+p.skill*.3)*(Math.floor(s.tick/240/12)%4===3?.5:1);if(target.crop>=5&&r.food+4<=capacity(s,'food')){target.crop=0;r.food+=4;p.xp++;wage(s,p)}}}else if(p.job==='Water carrier'||r.water<25){act='Drawing water';target=nearest(p,done.filter(b=>b.type==='Well'));work=()=>{let before=r.water;r.water=Math.min(capacity(s,'water'),r.water+1.2);if(r.water>before)wage(s,p)}}else{let kind=r.wood<capacity(s,'wood')&&(r.wood<r.stone*1.5||r.stone>=capacity(s,'stone')||!s.tiles.some(t=>t.t==='rock'&&t.stock>0))?'forest':'rock';act=kind==='forest'?'Logging':'Mining';target=nearest(p,s.tiles.flatMap((t,i)=>t.t===kind&&t.stock>0?[{x:i%N,y:Math.floor(i/N),tile:t}]:[]));work=()=>{if(target.tile.stock>0&&r[kind==='forest'?'wood':'stone']<capacity(s,kind==='forest'?'wood':'stone')){target.tile.stock--;r[kind==='forest'?'wood':'stone']++;p.xp++;wage(s,p)}}}p.action=target?act:'Idle';if(target&&move(s,p,target))work();if(p.hunger===0||p.thirst===0)p.health=clamp(p.health-1);else if(p.hunger>50&&p.thirst>50)p.health=clamp(p.health+.1);if(p.health===0){p.alive=false;inherit(s,p);p.action='Deceased';s.events.unshift(p.name+' died on day '+(1+Math.floor(s.tick/240)));s.events=s.events.slice(0,100)}}if(s.tick%240===0){society(s);enterpriseDay(s);autonomousMarket(s);}if(s.tick%240===0)for(let t of s.tiles)if(t.t==='forest')t.stock=Math.min(30,t.stock+3);}
export function catchup(s,now){let n=s.savedAt?Math.min(2400,Math.max(0,Math.floor((now-s.savedAt)/1000))):0;for(let i=0;i<n;i++)step(s);s.savedAt=now;return n;}

function remember(p,message){p.memories.unshift(message);p.memories=p.memories.slice(0,20)}
function bond(p,q,n){let v=clamp((p.relationships[q.id]||0)+n);p.relationships[q.id]=v;q.relationships[p.id]=v;}
function society(s){
 const alive=s.people.filter(p=>p.alive),day=s.tick/240;
 for(const p of [...alive]){
  if(day%12===0){p.age++;if(p.age>=85){p.alive=false;inherit(s,p);p.action='Deceased';s.events.unshift(p.name+' died of old age');continue}}
  if(p.partner!==null&&!alive.some(q=>q.id===p.partner&&q.alive)){p.partner=null;remember(p,'Lost my partner');}
  if(!p.alive||p.age<18)continue;
  const q=alive.find(q=>q.alive&&q.id!==p.id&&q.age>=18&&Math.abs(q.x-p.x)+Math.abs(q.y-p.y)<=2);
  if(q)bond(p,q,2);
  if(p.partner===null&&q&&q.partner===null&&(p.relationships[q.id]||0)>=60&&!related(s,p,q)){p.partner=q.id;q.partner=p.id;remember(p,'Partnered with '+q.name);remember(q,'Partnered with '+p.name);s.events.unshift(p.name+' and '+q.name+' formed a household');}
  const partner=alive.find(q=>q.id===p.partner&&q.alive);
  if(partner&&p.id<partner.id&&p.age<=45&&partner.age<=45&&day%12===0&&s.resources.food>=80&&s.resources.water>=80&&alive.length<s.buildings.filter(b=>b.type==='Cabin'&&b.progress>=100).length*4&&s.people.filter(q=>q.parents.includes(p.id)&&q.alive&&q.age<18).length<2){
   const id=s.nextId++;const child={id,name:'Child '+id,x:p.x,y:p.y,hunger:90,thirst:90,energy:90,health:100,skill:(p.skill+partner.skill)/2,job:'Gatherer',action:'Born',alive:true,age:0,parents:[p.id,partner.id],partner:null,relationships:{},memories:[],social:90,money:0,wages:0};
   s.people.push(child);alive.push(child);remember(p,'Birth of '+child.name);remember(partner,'Birth of '+child.name);s.events.unshift(child.name+' was born');
  }
 }
 migrate(s);s.events=s.events.slice(0,100);
}

function related(s,p,q){
 const ancestors=(person)=>{const seen=new Set(),queue=[...person.parents];while(queue.length){const id=queue.pop();if(seen.has(id))continue;seen.add(id);const a=s.people.find(x=>x.id===id);if(a)queue.push(...a.parents)}return seen};
 const a=ancestors(p),b=ancestors(q);return a.has(q.id)||b.has(p.id)||[...a].some(id=>b.has(id));
}
function inherit(s,p){
 const amount=p.money;cancelContract(p);
 const children=s.people.filter(q=>q.alive&&q.parents.includes(p.id));
 const partner=s.people.find(q=>q.alive&&q.id===p.partner);
 const heirs=[...children,...(partner?[partner]:[])];
 for(const b of s.buildings.filter(b=>b.business?.ownerId===p.id)){const successor=partner||children.find(q=>q.age>=18);if(successor){b.business.ownerId=successor.id;remember(successor,'Inherited '+b.type+' enterprise from '+p.name);}else{for(const o of [...s.orders])if(o.x===b.x&&o.y===b.y)cancelOrder(s,o.id);s.economy.treasury+=b.business.balance;for(const [k,v] of Object.entries(b.business.inventory||{}))s.resources[k]=(s.resources[k]||0)+v;delete b.business;for(const q of s.people)if(q.contract?.x===b.x&&q.contract?.y===b.y)cancelContract(q);}}
 if(!amount)return;
 if(heirs.length){let remaining=amount;heirs.forEach((q,i)=>{const share=i===heirs.length-1?remaining:Math.floor(amount/heirs.length);q.money+=share;q.inheritance+=share;remaining-=share;remember(q,'Inherited '+share+' credits from '+p.name)})}else s.economy.treasury+=amount;
 p.money=0;
}
