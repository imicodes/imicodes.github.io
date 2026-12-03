
"use strict";
const $=id=>document.getElementById(id);
const classes={
  ward:{name:"Ironward",desc:"A durable melee fighter with heavy hits.",hp:40,power:7,guard:2,reach:36,pace:1.16,color:"#b9a0a1",weapon:"cleaver"},
  bow:{name:"Reedstrider",desc:"An archer who attacks quickly from a distance.",hp:29,power:5,guard:0,reach:135,pace:.86,color:"#a4c47b",weapon:"bow"},
  spark:{name:"Cinderweaver",desc:"A spellcaster with long range and powerful bursts.",hp:25,power:9,guard:0,reach:172,pace:1.48,color:"#d6a1db",weapon:"wand"}
};
const gear={
  cleaver:{name:"Copper cleaver",owner:"ward",slot:"weapon",power:5,cost:{ore:4,hide:2}},
  bow:{name:"Reedstring bow",owner:"bow",slot:"weapon",power:4,cost:{reed:4,hide:2}},
  wand:{name:"Emberwood wand",owner:"spark",slot:"weapon",power:6,cost:{reed:3,ember:2}},
  mantle:{name:"Hide mantle",slot:"armor",guard:2,cost:{hide:4,reed:2}},
  charm:{name:"Glowstone charm",slot:"charm",power:2,cost:{ore:2,ember:3}}
};
const materials={reed:"Sunglow reed",ore:"Copper shard",hide:"Bramble hide",ember:"Glow mote",meal:"Trail ration"};
const monsters={
  tuft:{name:"Bramble tuft",hp:15,damage:4,xp:9,crowns:2,loot:"hide",color:"#92b965"},
  beetle:{name:"Copperback",hp:30,damage:7,xp:19,crowns:4,loot:"ore",color:"#df9365"},
  wisp:{name:"Cave wisp",hp:43,damage:10,xp:30,crowns:7,loot:"ember",color:"#e3a0e4"}
};
const zones=[
  {name:"Camp",x:145,start:0,end:295,resource:"reed"},
  {name:"Reedbank",x:470,start:295,end:705,resource:"reed",enemy:"tuft"},
  {name:"Copper Slope",x:900,start:705,end:1130,resource:"ore",enemy:"beetle"},
  {name:"Glimmer Den",x:1360,start:1130,end:1570,resource:"ember",enemy:"wisp"}
];
const createHero=()=>({xp:0,hp:null,equip:{},mode:"rest",zone:0});
const key="embertrail-save-v1";
let state={selected:"ward",roster:Object.fromEntries(Object.keys(classes).map(id=>[id,createHero()])),bag:{meal:2},gear:{},crowns:0,kills:0,quest:false,saved:Date.now()};
try{const saved=JSON.parse(localStorage.getItem(key));if(saved?.roster&&classes[saved.selected])state=saved;}catch{}
const session=Object.fromEntries(Object.entries(state.roster).map(([id,h])=>[id,{x:zones[h.zone].x,enemy:null,wait:0,remaining:0,gather:0,flash:0}]));
const logs=[];
const hero=()=>state.roster[state.selected];
const count=id=>state.bag[id]||0;
const add=(id,n)=>{state.bag[id]=count(id)+n;};
const level=h=>1+Math.floor(Math.sqrt(h.xp/35));
const maxHp=(id,h)=>classes[id].hp+4*(level(h)-1);
const power=(id,h)=>classes[id].power+2*(level(h)-1)+Object.values(h.equip).reduce((sum,k)=>sum+(gear[k]?.power||0),0);
const guard=(id,h)=>classes[id].guard+(gear[h.equip.armor]?.guard||0);
function save(){state.saved=Date.now();try{localStorage.setItem(key,JSON.stringify(state));}catch{}}
function log(message){
  logs.push(message);if(logs.length>4)logs.shift();
  $("log").replaceChildren(...logs.map(t=>{const line=document.createElement("div");line.textContent=t;return line;}));
}
function gain(id,h,n,quiet){
  const old=level(h);h.xp+=n;
  if(level(h)>old){h.hp=Math.min(maxHp(id,h),h.hp+4);if(!quiet&&id===state.selected)log(classes[id].name+" reached level "+level(h)+".");}
}
function victory(id,h,type,quiet){
  const enemy=monsters[type];
  state.crowns+=enemy.crowns;
  add(enemy.loot,1);
  if(type==="tuft")state.kills++;
  if(Math.random()<.18)add("meal",1);
  gain(id,h,enemy.xp,quiet);
  if(!quiet&&id===state.selected)log("Defeated "+enemy.name+" · +"+enemy.crowns+" crowns · "+materials[enemy.loot]);
}
function resetActivity(runtime){runtime.enemy=null;runtime.wait=0;runtime.remaining=0;runtime.gather=0;}
function assignZone(id,index,mode){
  const h=state.roster[id];h.zone=index;
  if(mode)h.mode=mode;
  resetActivity(session[id]); render();save();
}
function update(dt,quiet=false){
  for(const [id,h] of Object.entries(state.roster)){
    const s=session[id],c=classes[id],z=zones[h.zone],hp=maxHp(id,h);
    h.hp??=hp;
    s.flash=Math.max(0,s.flash-dt);
    const moveTo=h.mode==="hunt"&&z.enemy?z.x+Math.max(0,82-c.reach*.4):z.x;
    const dx=moveTo-s.x;
    if(Math.abs(dx)>3){s.x+=Math.sign(dx)*Math.min(Math.abs(dx),205*dt);continue;}
    if(h.mode==="rest"||(h.mode==="hunt"&&!z.enemy)){
      h.hp=Math.min(hp,h.hp+dt*4);
      continue;
    }
    if(h.mode==="gather"){
      s.gather+=dt;
      if(s.gather>=3.6){
        s.gather-=3.6;add(z.resource,1);
        if(!quiet&&id===state.selected)log("Gathered "+materials[z.resource]+".");
      }
      continue;
    }
    if(s.wait>0){s.wait-=dt;continue;}
    if(!s.enemy){
      s.enemy={hp:monsters[z.enemy].hp,x:z.x+105};s.remaining=.25;
    }
    const enemy=monsters[z.enemy];
    if(s.enemy.x>s.x+c.reach)s.enemy.x=Math.max(s.x+c.reach,s.enemy.x-90*dt);
    s.remaining-=dt;
    if(s.remaining>0)continue;
    s.remaining=c.pace;
    s.enemy.hp-=power(id,h);s.flash=.23;
    if(s.enemy.hp<=0){
      victory(id,h,z.enemy,quiet);s.enemy=null;s.wait=1.05;continue;
    }
    h.hp-=Math.max(1,enemy.damage-guard(id,h));
    if(h.hp<=0){
      h.hp=hp;h.mode="rest";h.zone=0;resetActivity(s);
      if(!quiet&&id===state.selected)log(c.name+" retreated to camp. Upgrade gear or try an easier hunt.");
    }
  }
}
function row(parent,label,value,action,disabled=false){
  const line=document.createElement("div"),a=document.createElement("span");
  line.className="line itemline";a.textContent=label;line.append(a);
  const b=document.createElement(action?"button":"strong");
  b.textContent=value;
  if(action){b.onclick=action;b.disabled=disabled;}
  line.append(b);parent.append(line);
}
function commit(){render();save();}
let renderedKey;
function render(){
  const key=JSON.stringify([state.selected,state.bag,state.crowns,state.kills,state.quest,state.gear,Object.values(state.roster).map(h=>[h.xp,Math.ceil(h.hp??0),h.equip,h.mode,h.zone])]);
  if(key===renderedKey)return;
  renderedKey=key;
  const h=hero(),id=state.selected,c=classes[id],lv=level(h);
  const quest=$("quest"), q=$("claim");
  $("coins").textContent=state.crowns+" crowns";
  $("location").textContent=zones[h.zone].name;
  $("activity").textContent={hunt:zones[h.zone].enemy?"Auto-hunting · "+monsters[zones[h.zone].enemy].name:"Choose a hunting ground on the map",gather:"Gathering · "+materials[zones[h.zone].resource],rest:"Resting"}[h.mode];
  for(const b of document.querySelectorAll("[data-mode]"))b.setAttribute("aria-pressed",String(b.dataset.mode===h.mode));
  $("classes").replaceChildren(...Object.entries(classes).map(([k,v])=>{
    const b=document.createElement("button");b.textContent=v.name+" "+level(state.roster[k]);
    b.setAttribute("aria-pressed",String(k===id));b.onclick=()=>{state.selected=k;commit();};return b;
  }));
  $("class-desc").textContent=c.desc;
  const hp=maxHp(id,h), current=Math.ceil(h.hp??hp), next=35*(2*lv-1), xp=h.xp-35*(lv-1)**2;
  $("hero").innerHTML="<div class='line'><span>Level "+lv+" · "+power(id,h)+" ATK · "+guard(id,h)+" DEF</span><span>"+current+"/"+hp+" HP</span></div><div class='meter health' aria-label='Hit points'><i style='width:"+100*current/hp+"%'></i></div><small>"+xp+" / "+next+" XP to next level</small><div class='meter'><i style='width:"+100*xp/next+"%'></i></div>";
  const eq=$("equipment"),bag=$("bag"),forge=$("craft");
  eq.replaceChildren();bag.replaceChildren();forge.replaceChildren();
  for(const slot of ["weapon","armor","charm"]){
    const item=gear[h.equip[slot]];
    row(eq,slot[0].toUpperCase()+slot.slice(1),item?.name||(slot==="weapon"?"Starter weapon":"Empty"));
  }
  for(const [k,name] of Object.entries(materials)){
    row(bag,name+" × "+count(k),k==="meal"?"Eat":"",k==="meal"?()=>{
      add("meal",-1);h.hp=Math.min(hp,h.hp+18);log("Recovered health.");commit();
    }:null,!count(k)||current>=hp);
  }
  for(const [k,g] of Object.entries(gear)){
    if(g.owner&&g.owner!==id)continue;
    const cost=Object.entries(g.cost).map(([m,n])=>n+" "+materials[m].toLowerCase()).join(", ");
    const owned=state.gear[k]||0, equipped=Object.values(h.equip).includes(k);
    const inUse=Object.values(state.roster).filter(r=>Object.values(r.equip).includes(k)).length;
    const canEquip=owned>inUse;
    const title=document.createElement("small");title.textContent=canEquip?"Available in shared gear":cost;
    row(forge,g.name,equipped?"Equipped":canEquip?"Equip":"Craft",()=>{
      if(!canEquip){
        for(const [m,n] of Object.entries(g.cost))add(m,-n);
        state.gear[k]=owned+1;log("Crafted "+g.name+".");
      }
      h.equip[g.slot]=k;commit();
    },equipped||(!canEquip&&Object.entries(g.cost).some(([m,n])=>count(m)<n)));
    forge.append(title);
  }
  quest.textContent=state.quest?"Reedbank Patrol complete. Train your crew and explore the Copper Slope and Glimmer Den.":"Reedbank Patrol · Defeat 5 bramble tufts ("+Math.min(state.kills,5)+"/5). Reward: 15 crowns and 2 trail rations.";
  q.disabled=state.quest||state.kills<5;
}
$("claim").onclick=()=>{
  if(state.quest||state.kills<5)return;
  state.quest=true;state.crowns+=15;add("meal",2);log("Reedbank Patrol complete.");commit();
};
for(const b of document.querySelectorAll("[data-mode]"))b.onclick=()=>{
  const h=hero(),mode=b.dataset.mode;
  assignZone(state.selected,mode==="hunt"&&h.zone===0?1:h.zone,mode);
};
$("camp").onclick=()=>assignZone(state.selected,0,"rest");
const canvas=$("field"),ctx=canvas.getContext("2d");
let width=1,height=1,scale=1,camera=0,lastFrame=0,lastUi=0;
const landscape={width:1570};
const floor=()=>height*.74;
function resize(){
  const r=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);
  width=r.width;height=r.height;scale=Math.min(1.2,Math.max(.68,height/445));canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);
}
function ellipse(x,y,rx,ry,fill){
  ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();
}
function poly(points,fill){
  ctx.beginPath();ctx.moveTo(...points[0]);for(const p of points.slice(1))ctx.lineTo(...p);
  ctx.closePath();ctx.fillStyle=fill;ctx.fill();
}
function text(label,x,y,color="#f9e1ac",font="bold 15px system-ui"){
  ctx.font=font;ctx.textAlign="center";ctx.fillStyle=color;ctx.fillText(label,x,y);
}
function paint(t){
  const ground=floor(),s=session[state.selected],h=hero(),c=classes[state.selected],visible=width/scale;
  camera=Math.max(0,Math.min(landscape.width-visible,s.x-visible*.47));
  const sky=ctx.createLinearGradient(0,0,0,height);
  sky.addColorStop(0,"#4a3c63");sky.addColorStop(.75,"#e5a880");sky.addColorStop(1,"#443249");
  ctx.fillStyle=sky;ctx.fillRect(0,0,width,height);
  ellipse(width*.77,height*.25,40,40,"#ffd683b5");
  for(let i=-1;i<9;i++){
    const x=i*192-camera*.17;
    poly([[x-120,ground],[x+16,ground-125],[x+70,ground-169],[x+152,ground-90],[x+234,ground]],"#635371");
    poly([[x-110,ground],[x+24,ground-95],[x+96,ground-116],[x+175,ground]],"#50485f");
  }
  ctx.save();ctx.translate(-camera*scale,ground);ctx.scale(scale,scale);
  ctx.fillStyle="#383246";ctx.fillRect(0,0,landscape.width,height/scale);
  ctx.fillStyle="#66566a";ctx.fillRect(0,0,landscape.width,9);
  for(let i=0;i<145;i++){
    const x=i*11;
    if(x<camera-30||x>camera+visible+30)continue;
    const y=17+(i*37)%92;
    ellipse(x,y,3+(i%5),1+(i%3),"#92817c55");
    if(i%3===0)poly([[x,0],[x+5,-13-i%7],[x+8,-2],[x+13,-8],[x+13,0]],i>103?"#a18ba4":"#899774");
  }
  for(const [x,w,hue] of [[110,69,"#a77359"],[363,47,"#727c69"],[542,53,"#808967"],[785,48,"#a67a64"],[1008,62,"#ad836d"],[1230,58,"#66576e"],[1430,64,"#5d536b"]]){
    if(x<camera-95||x>camera+visible+95)continue;
    if(x===110){
      poly([[x-46,-3],[x-29,-51],[x+30,-57],[x+48,-3]],"#825365");
      poly([[x-46,-51],[x,-94],[x+53,-54],[x+18,-42]],"#d58772");
      ctx.fillStyle="#f2c483";ctx.fillRect(x-11,-29,21,28);
    }else if(x<700){
      ctx.fillStyle="#634d55";ctx.fillRect(x-6,-71,12,71);
      poly([[x-w,-49],[x-w/2,-105],[x+5,-132],[x+w,-73],[x+w/2,-43]],hue);
      poly([[x-w/2,-63],[x-15,-102],[x+5,-124],[x+17,-95],[x+7,-64]],"#ad9e78");
    }else{
      poly([[x-w,-4],[x-w/2,-43],[x+1,-112],[x+w*.6,-79],[x+w,-7]],hue);
      poly([[x-w/2,-43],[x+1,-112],[x+9,-55],[x-4,-24]],"#c7a29476");
      if(x>1100)for(let j=0;j<6;j++)ellipse(x-32+j*13,-20-(j*9)%28,2,3,"#f0b5ef");
    }
  }
  for(const z of zones) if(z.x>=camera-40&&z.x<camera+visible+40){
    ctx.fillStyle="#674b50";ctx.fillRect(z.x-4,5,8,28);
    ctx.fillStyle="#52404e";ctx.fillRect(z.x-63,21,126,23);
    text(z.name,z.x,38);
  }
  const enemy=s.enemy&&monsters[zones[h.zone].enemy];
  for(const [i,z] of zones.entries())if(z.enemy&&z!==zones[h.zone]&&z.x>camera-130&&z.x<camera+visible){
    const foe=monsters[z.enemy], x=z.x+77+Math.sin(t/1000+i)*16;
    ellipse(x,0,25,7,"#22213855");ellipse(x,-13,19,11,foe.color);ellipse(x+7,-16,2,2,"#332535");
  }
  if(enemy){
    const x=s.enemy.x,y=-14+Math.sin(t/185)*2;
    ellipse(x,0,24,7,"#27223c88");ellipse(x,y,23,13,enemy.color);
    ellipse(x-9,y-2,3,3,"#332535");ellipse(x-3,y-3,2,2,"#332535");
    ctx.fillStyle="#332535";ctx.fillRect(x-21,y-24,42,5);
    ctx.fillStyle="#f78c7c";ctx.fillRect(x-21,y-24,42*s.enemy.hp/enemy.hp,5);
    text(enemy.name,x,y-32,"#ffe4c0","12px system-ui");
  }
  const x=s.x,bob=Math.sin(t/125)*((h.mode==="rest")?1:2);
  ellipse(x,0,20,7,"#27223c88");
  poly([[x-10,-33+bob],[x+10,-33+bob],[x+14,-11],[x-13,-11]],c.color);
  ellipse(x,-41+bob,10,10,"#f2bb94");
  poly([[x-12,-42+bob],[x-7,-54+bob],[x+7,-55+bob],[x+12,-42+bob]],c.color);
  ctx.fillStyle="#322537";ctx.fillRect(x-9,-11,6,11);ctx.fillRect(x+4,-11,6,11);
  if(s.flash&&enemy){
    const reach=Math.min(s.enemy.x,x+150),glow=state.selected==="spark"?"#f6a0ff":"#ffe098";
    poly([[x+12,-31],[reach,-21],[reach,-14],[x+12,-24]],glow);
  }
  text(c.name,x,-65,"#fff0c4","bold 13px system-ui");
  ctx.restore();
}
function travel(index){
  const mode=index===0?"rest":hero().mode==="rest"?"hunt":hero().mode;
  assignZone(state.selected,index,mode);
}
for(const [i,z] of zones.entries()){
  const b=document.createElement("button");b.textContent=z.name;b.onclick=()=>travel(i);$("travel").append(b);
}
canvas.addEventListener("click",e=>{
  const rect=canvas.getBoundingClientRect(),x=camera+(e.clientX-rect.left)/scale;
  const index=zones.findIndex(z=>x>=z.start&&x<z.end);
  if(index<0)return;
  travel(index);
});
function catchUp(seconds){
  const elapsed=Math.min(4*3600,Math.max(0,Math.floor(seconds)));
  if(elapsed<2)return false;
  const previous=state.crowns,oldItems=Object.values(state.bag).reduce((sum,n)=>sum+n,0);
  for(let i=0;i<elapsed*2;i++)update(.5,true);
  const items=Object.values(state.bag).reduce((sum,n)=>sum+n,0)-oldItems;
  log("While you were away · "+(state.crowns-previous)+" crowns and "+items+" items from your crew.");
  return true;
}
if(!catchUp((Date.now()-state.saved)/1000))log("Click a region to travel. Each crew member keeps their activity when you switch.");
save();
new ResizeObserver(resize).observe(canvas);resize();render();
function frame(t){
  const seconds=lastFrame?Math.min(1,(t-lastFrame)/1000):0;
  lastFrame=t;
  if(!document.hidden){update(seconds);paint(t);}
  if(t-lastUi>550){render();lastUi=t;}
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
let hiddenAt=document.hidden?Date.now():0;
setInterval(()=>{if(!document.hidden)save();},5000);
document.addEventListener("visibilitychange",()=>{
  if(document.hidden){hiddenAt=Date.now();save();}
  else if(hiddenAt){catchUp((Date.now()-hiddenAt)/1000);hiddenAt=0;lastFrame=0;commit();}
});
window.addEventListener("pagehide",()=>{if(!document.hidden)save();});
