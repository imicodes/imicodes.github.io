
"use strict";
const $ = id => document.getElementById(id);
const canvas = $("world"), ctx = canvas.getContext("2d");
const saveKey = "thornmere-v1:" + location.pathname;
const start = { x: 330, y: 355 };
const skills = ["Woodcutting", "Mining", "Fishing", "Cooking", "Combat"];
let state = { xp: Object.fromEntries(skills.map(s => [s, 0])), bag: { stew: 2 }, hp: 24, blade: 0, kills: 0, quest: false };
try { const saved = JSON.parse(localStorage.getItem(saveKey)); if (saved) state = saved; } catch {}
const player = { ...start };
let target, destination, nextAction = 0, last = 0, hover, now = 0;
let view = { x: 0, y: 0 }, width, height;
const world = { w: 1550, h: 960 };
const objects = [], messages = [], hits = [];
const items = { wood: "Ash logs", ore: "Copper ore", fish: "Silverfin", stew: "Cooked silverfin", coins: "Crowns" };
function place(kind, name, x, y, extra = {}) { objects.push({ kind, name, x, y, ready: 0, ...extra }); }
[[415,266],[345,185],[255,240],[483,195],[570,266],[600,175],[690,235],[650,105],[277,112],[220,184],[505,100],[770,159],[155,259],[730,315],[225,705],[310,720],[345,800],[1160,775],[1290,790],[1345,720]].forEach(([x,y])=>place("tree","Ash tree",x,y));
[[585,536],[640,590],[705,625],[752,550],[815,634],[865,556],[900,690]].forEach(([x,y],i)=>place("rock",i<3?"Copper outcrop":"Deep copper outcrop",x,y,{ level:i<3?1:2 }));
[[211,425],[182,535],[140,630]].forEach(([x,y])=>place("fish","Silverfin shoal",x,y));
place("fire","Campfire",330,457);
place("forge","Wayside forge",475,460);
place("guide","Warden Elowen",446,345);
[[642,385],[737,414],[813,355],[892,431],[956,340],[1030,500],[1140,394],[1265,460],[1360,362]].forEach(([x,y],i)=>{
  const tough=i>=5, max=tough?30:13;
  place("enemy",tough?"Briarback boar":"Mire grub",x,y,{max,hp:max,damage:tough?5:2});
});
function level(skill) { return 1 + Math.floor(Math.sqrt(state.xp[skill]/45)); }
function maxHp(){ return 24 + (level("Combat")-1)*3; }
function count(item){ return state.bag[item] || 0; }
function add(item,n){ state.bag[item]=count(item)+n; }
function persist(){ try { localStorage.setItem(saveKey,JSON.stringify(state)); } catch {} }
function say(message){
  messages.push(message);
  $("log").replaceChildren(...messages.slice(-3).map(t=>{const row=document.createElement("div"); row.textContent=t; return row;}));
}
function xp(skill,n){
  const before=level(skill);
  state.xp[skill]+=n;
  if(level(skill)>before) say(skill+" reached level "+level(skill)+".");
}
function refresh(){
  $("health").textContent="♥ "+state.hp+" / "+maxHp()+" HP";
  $("zone").textContent=(player.x>980?"Briar Reach":player.y>515?"Copperbank":"Wayfarer’s Rest")+" · "+["Iron blade","Copper blade","Tempered blade"][state.blade];
  $("quest").textContent=state.quest?"A Safer Road completed. The Briar Reach lies east of camp.":"A Safer Road · Clear 3 mire grubs and report to Warden Elowen. "+Math.min(state.kills,3)+"/3";
  $("skills").replaceChildren(...skills.map(skill=>{
    const row=document.createElement("div"), bar=document.createElement("progress"), lv=level(skill);
    row.className="skill";
    row.append(skill+" · Lv. "+lv);
    bar.max=45*(2*lv-1); bar.value=state.xp[skill]-45*(lv-1)**2;
    bar.setAttribute("aria-label",skill+" progress"); row.append(bar); return row;
  }));
  $("bag").replaceChildren(...Object.entries(items).map(([key,label])=>{
    const row=document.createElement("div"); row.className="item";
    row.append(label+" × "+count(key));
    if(key==="stew"){
      const eat=document.createElement("button"); eat.textContent="Eat";
      eat.disabled=!count(key)||state.hp>=maxHp(); eat.onclick=()=>{
        add("stew",-1); state.hp=Math.min(maxHp(),state.hp+12); say("You recover health."); refresh(); persist();
      }; row.append(eat);
    }
    return row;
  }));
}
function stop(){target=null; destination=null;}
function gather(o,skill,item,amount){
  if(level(skill)<(o.level||1)){ say("This requires "+skill+" level "+o.level+"."); stop(); return; }
  add(item,1); say("You collect "+items[item].toLowerCase()+"."); xp(skill,amount);
  if(++o.uses >= 3){ o.uses=0; o.ready=now+6500; stop(); }
}
function action(o){
  if(o.ready>now){say(o.name+" will return shortly."); stop(); return;}
  switch(o.kind){
    case "tree": gather(o,"Woodcutting","wood",15); break;
    case "rock": gather(o,"Mining","ore",o.level===2?25:15); break;
    case "fish": gather(o,"Fishing","fish",15); break;
    case "fire":
      if(!count("fish")||!count("wood")){say("Cooking needs one silverfin and one ash log."); stop(); break;}
      add("fish",-1); add("wood",-1); add("stew",1); say("You cook a silverfin."); xp("Cooking",18); break;
    case "forge": {
      const cost=state.blade===0?3:6;
      if(state.blade===2) say("Your blade is fully upgraded.");
      else if(count("ore")<cost) say("The next blade upgrade needs "+cost+" copper ore.");
      else {add("ore",-cost); state.blade++; say("You upgrade your blade.");}
      stop(); break;
    }
    case "guide":
      if(state.quest) say("Elowen: Keep a meal handy if you head into Briar Reach.");
      else if(state.kills<3) say("Elowen: Clear three mire grubs to keep the eastern road safe.");
      else {state.quest=true; add("coins",25); add("stew",3); say("A Safer Road completed. You earn 25 crowns and three meals.");}
      stop(); break;
    case "enemy": {
      const damage=3+level("Combat")+state.blade*2+Math.floor(Math.random()*3);
      o.hp-=damage; hits.push({x:o.x,y:o.y-18,text:"−"+damage,color:"#ffe698",until:now+650});
      if(o.hp<=0){
        if(o.max===13) state.kills++;
        add("coins",o.max===13?3:9); say("You defeat the "+o.name.toLowerCase()+".");
        xp("Combat",o.max===13?18:32);
        o.ready=now+8500; stop();
      } else {
        state.hp-=o.damage; hits.push({x:player.x,y:player.y-18,text:"−"+o.damage,color:"#ff9183",until:now+650});
        if(state.hp<=0){Object.assign(player,start); state.hp=maxHp(); o.hp=o.max; stop(); say("You recover at camp.");}
      }
    }
  }
  refresh(); persist();
}
const clamp=(n,min,max)=>Math.max(min,Math.min(n,max));
const river=y=>155+48*Math.sin(y/145);
function crossWater(x,y){
  return Math.abs(x-river(y))<39 && Math.abs(y-352)>27;
}
function update(dt){
  for(const o of objects){
    if(o.ready && o.ready<=now){o.ready=0; if(o.kind==="enemy") o.hp=o.max;}
  }
  const aim=target||destination;
  if(!aim)return;
  const range=target?(target.kind==="fish"?44:30):2;
  const dx=aim.x-player.x, dy=aim.y-player.y, d=Math.hypot(dx,dy);
  if(d>range){
    const step=Math.min(d-range,190*dt), x=player.x+dx/d*step, y=player.y+dy/d*step;
    if(!crossWater(x,y)){player.x=x;player.y=y;}
    else{stop();say("Cross the river at the wooden bridge.");}
  }else if(target){
    if(now>=nextAction){nextAction=now+(target.kind==="enemy"?820:1050);action(target);}
  }else{destination=null;refresh();}
}
function ellipse(x,y,rx,ry,color){
  ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();
}
function path(points,color,width){
  ctx.beginPath();ctx.moveTo(...points[0]);for(const p of points.slice(1))ctx.lineTo(...p);
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap="round";ctx.lineJoin="round";ctx.stroke();
}
function polygon(points,color){
  ctx.beginPath();ctx.moveTo(...points[0]);for(const p of points.slice(1))ctx.lineTo(...p);
  ctx.closePath();ctx.fillStyle=color;ctx.fill();
}
let seed=470;
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
const ground=document.createElement("canvas"); ground.width=world.w;ground.height=world.h;
function terrain(){
  ctx.save();
  ctx.drawImage(ground,0,0);
  ctx.restore();
}
function paintGround(){
  ctx.save();
  const gradient=ctx.createLinearGradient(0,0,world.w,world.h);
  gradient.addColorStop(0,"#42664b");gradient.addColorStop(.55,"#527149");gradient.addColorStop(1,"#344d40");
  ctx.fillStyle=gradient;ctx.fillRect(0,0,world.w,world.h);
  for(let i=0;i<9500;i++){
    const x=random()*world.w,y=random()*world.h,r=random();
    ellipse(x,y,1+r*5,1+r*2,r>.54?"#b4bd6a20":"#122d292b");
  }
  path([[52,352],[330,352],[454,378],[624,409],[809,426],[1000,404],[1200,428],[1490,486]],"#434a34",44);
  path([[52,352],[330,352],[454,378],[624,409],[809,426],[1000,404],[1200,428],[1490,486]],"#8e8259",36);
  path([[455,380],[475,500],[558,560],[725,585],[879,654]],"#827651",29);
  const water=Array.from({length:51},(_,i)=>[river(i*20),i*20]);
  path(water,"#303e35",103);path(water,"#376e70",88);path(water,"#438789",65);
  for(let i=0;i<160;i++){const y=random()*world.h,x=river(y)+(random()-.5)*64;path([[x-3,y],[x+6,y]],"#9de0cd48",1.4);}
  ctx.fillStyle="#43362c";ctx.fillRect(130,325,132,54);
  for(let x=133;x<260;x+=8){ctx.fillStyle=x%3?"#92724c":"#aa8859";ctx.fillRect(x,330,6,44);}
  path([[132,327],[260,327]],"#be9d6a",4);path([[132,377],[260,377]],"#be9d6a",4);
  ctx.restore();
  ground.getContext("2d").drawImage(canvas,0,0);
}
function tree(){
  ellipse(9,3,30,11,"#142b235b");
  path([[0,2],[-1,-24]],"#594435",10);
  polygon([[-34,-20],[-25,-37],[-22,-51],[-6,-64],[8,-61],[26,-49],[34,-32],[28,-18],[11,-13],[-11,-15]],"#243f32");
  polygon([[-29,-28],[-17,-50],[-4,-58],[13,-54],[25,-39],[19,-25],[-4,-20]],"#466c48");
  polygon([[-23,-35],[-13,-49],[-3,-54],[8,-51],[4,-39],[-10,-33]],"#6a8a50");
}
function person(coat, hair){
  ellipse(0,3,15,7,"#17272190");
  path([[-4,-9],[-6,1]],"#332d29",5);path([[4,-9],[7,1]],"#332d29",5);
  polygon([[-9,-24],[8,-25],[12,-9],[0,-5],[-11,-9]],coat);
  path([[-8,-14],[9,-15]],"#e0ba69",2);
  ellipse(0,-28,6,7,"#e4b98f");ellipse(-1,-32,7,4,hair);
}
function model(o){
  ctx.save();ctx.translate(o.x,o.y);
  if(o===hover||o===target) ellipse(0,0,24,10,"#f9d57776");
  if(o.ready&&o.kind==="enemy"){ctx.restore();return;}
  if(o.ready)ctx.globalAlpha=.42;
  switch(o.kind){
    case "tree": tree();break;
    case "rock":
      ellipse(2,3,28,10,"#19292060");
      polygon([[-25,-2],[-19,-17],[-4,-25],[15,-19],[25,-4],[17,5],[-9,7]],"#666a61");
      polygon([[-19,-17],[-4,-25],[15,-19],[5,-10],[-11,-8]],"#a4a592");
      path([[-15,-7],[-7,-12],[1,-7],[9,-13]],"#d28b53",3);break;
    case "fish":
      for(let i=0;i<3;i++){const r=(now/80+i*8)%25;ctx.beginPath();ctx.ellipse(0,0,r,r/2,0,0,Math.PI*2);ctx.strokeStyle="rgba(189,243,225,"+(1-r/25)+")";ctx.stroke();}
      ellipse(1,-1,5,2,"#e3edbf");break;
    case "fire":
      ellipse(0,1,21,10,"#3b3b32");path([[-10,4],[9,-3]],"#6b4934",6);
      polygon([[-10,-2],[-12,-13],[-5,-9],[-1,-25-Math.sin(now/100)*4],[6,-10],[10,-16],[11,-2],[2,3]],"#f08a49");
      polygon([[-5,0],[-4,-9],[0,-15],[5,-4],[3,1]],"#ffdc7f");break;
    case "forge":
      ellipse(2,4,24,10,"#25352b");
      polygon([[-19,-18],[20,-21],[11,-12],[5,-11],[6,-3],[13,0],[-15,0],[-9,-5],[-9,-12]],"#929a97");
      path([[-15,-18],[16,-20]],"#d6d9cd",2);break;
    case "guide":person("#8c6444","#d9d7bc");break;
    case "enemy":
      ellipse(0,2,21,8,"#25342680");
      if(o.max===13){
        ellipse(-8,-6,12,8,"#835f3e");ellipse(5,-8,12,9,"#a2794f");ellipse(10,-8,2,2,"#f2d992");
      }else{
        ellipse(-4,-12,22,13,"#503a31");ellipse(14,-9,12,10,"#755149");
        polygon([[13,-17],[9,-29],[21,-19]],"#8c6554");ellipse(22,-6,5,3,"#b88470");ellipse(16,-12,2,2,"#ffc774");
      }
      if(o.hp<o.max){ctx.fillStyle="#382728";ctx.fillRect(-18,-34,36,4);ctx.fillStyle="#e07861";ctx.fillRect(-18,-34,36*o.hp/o.max,4);}
      break;
    default: person("#527f88","#514332");path([[11,-8],[18,-24]],"#d9e1d5",3);
  }
  ctx.restore();
}
function fit(){
  const size=canvas.getBoundingClientRect(), ratio=Math.min(2,devicePixelRatio||1);
  width=size.width;height=size.height;
  canvas.width=Math.max(1,Math.round(width*ratio));canvas.height=Math.max(1,Math.round(height*ratio));
  ctx.setTransform(ratio,0,0,ratio,0,0);
}
function frame(time){
  now=time; update(Math.min(.05,(time-last)/1000));last=time;
  view.x=clamp(player.x-width/2,0,Math.max(0,world.w-width));
  view.y=clamp(player.y-height/2,0,Math.max(0,world.h-height));
  ctx.fillStyle="#293e34";ctx.fillRect(0,0,width,height);
  ctx.save();ctx.translate(-view.x,-view.y); terrain();
  if(destination){ellipse(destination.x,destination.y,8,4,"#ffdc7c");}
  const visible=[...objects,player].sort((a,b)=>a.y-b.y);
  for(const o of visible)model(o);
  while(hits.length&&hits[0].until<now)hits.shift();
  ctx.textAlign="center";ctx.font="bold 15px system-ui";
  for(const h of hits){ctx.fillStyle=h.color;ctx.fillText(h.text,h.x,h.y-(650-(h.until-now))/31);}
  if(hover && !(hover.kind==="enemy"&&hover.ready)){
    ctx.font="bold 14px system-ui";
    const label=hover.name+(hover.ready?" · Depleted":"");
    const w=ctx.measureText(label).width+18;
    const x=clamp(hover.x,view.x+w/2+4,view.x+width-w/2-4);
    const y=Math.max(view.y+36,hover.y-(hover.kind==="tree"?71:42));
    ctx.fillStyle="#16221cf3";ctx.fillRect(x-w/2,y-19,w,25);
    ctx.fillStyle="#fae9b9";ctx.fillText(label,x,y-2);
  }
  ctx.restore();requestAnimationFrame(frame);
}
function pointer(event){
  const b=canvas.getBoundingClientRect();
  return {x:event.clientX-b.left+view.x,y:event.clientY-b.top+view.y};
}
function pick(p){
  return objects.filter(o=>!(o.kind==="enemy"&&o.ready)&&Math.abs(o.x-p.x)<(o.kind==="tree"?29:23)&&p.y>o.y-(o.kind==="tree"?64:30)&&p.y<o.y+13)
    .sort((a,b)=>b.y-a.y)[0];
}
canvas.addEventListener("pointermove",e=>{hover=pick(pointer(e));canvas.style.cursor=hover?"pointer":"crosshair";});
canvas.addEventListener("pointerleave",()=>{hover=null;});
canvas.addEventListener("click",e=>{
  const p=pointer(e);target=pick(p);destination=target?null:{x:clamp(p.x,12,world.w-12),y:clamp(p.y,12,world.h-12)};
});
canvas.width=world.w;canvas.height=world.h;paintGround();
objects.forEach(o=>o.uses=0);
fit(); new ResizeObserver(fit).observe(canvas);
refresh();say("Welcome to Blackwater Vale. Warden Elowen is beside the eastern road.");
requestAnimationFrame(frame);
