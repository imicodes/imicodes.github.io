// Island folk share the player's Sunwake rig. Wild species have their own skeletons.
import * as T from './vendor/three.module.min.js';
import {MeshoptDecoder} from './vendor/meshopt_decoder.module.js';
import {look,mount,levelFor} from './voyager.js?v=0.27';

const tribes=['crew','prowler','scorpion','titan','drake','titan','titan','crew','titan','crew','crew','drake','crew','titan','drake','serpent'];
const palettes=[
 [0x963d46,0xffb854],[0x23634e,0xacfa44],[0xad4228,0xffb637],[0x4597dd,0xaeffff],
 [0x651638,0xff540f],[0x086a83,0xff7a89],[0x623796,0xffce34],[0x473462,0xad8dff],
 [0x382449,0xff234b],[0x3f559a,0xffda70],[0x147967,0x6fffab],[0x741c47,0xff4262],
 [0x4ca8ba,0xffeb91],[0x6168af,0x91edff],[0x9b2827,0xffc23a],[0x16797e,0x43f7ee],
 [0x342861,0xef60ff],[0x132650,0xf8be4c]
];
const hair=['#251932','#794235','#e6d0ac','#a13537','#234059','#ddd9f8','#5a2c44','#162e35'];
const leaderWomen=[1,3,5,7,9,12];
function uniform(role,n,j,boss){
 const id=(n*7+j*3)%8;
 let a={hairTint:hair[id],eyeTint:'#'+palettes[n][1].toString(16).padStart(6,'0'),face:(n+j)%5,skin:(n+j)%4,boots:1};
 switch(role){
 case 'quest':
  if(j===0)Object.assign(a,{body:+leaderWomen.includes(n),outfit:[1,3,2,4,0][n%5],cut:n%2?2:0,hat:+(n===0||n===6),mark:n%2?0:1,pack:1,sash:1});
  if(j===1)Object.assign(a,{outfit:3,beard:1,cut:1,gloves:1,pants:1,sash:2,skin:2});
  if(j===2)Object.assign(a,{outfit:0,body:+(n%2===0),cut:6,pack:1,gloves:1,hairTint:'#af3425',pants:2});
  if(j===3)Object.assign(a,{outfit:4,body:1,cut:2,mark:3,pants:3,hairTint:'#e8d4ff',eyeTint:'#8047e9'});
  break;
 case 'vendor':
  Object.assign(a,[{cut:9,beard:1,gloves:1,outfit:3,mark:1,skin:3,pants:2},
   {cut:3,body:1,hairTint:'#a92456',outfit:2,pants:4,sash:1},
   {cut:1,hat:1,pack:1,outfit:1,sash:2,pants:1}][j]);break;
 case 'officer':
  Object.assign(a,{hat:1,outfit:[0,2,3][j],cut:[1,5,7][j],body:+(j===1),beard:+(j===0),gloves:1,pants:[0,1,2][j]});break;
 case 'steward':Object.assign(a,{outfit:1,hat:1,beard:1,cut:1,hairTint:'#dddbcd',gloves:1,pants:3});break;
 case 'rescue':Object.assign(a,{outfit:3,cut:8,mark:1,pants:2,boots:0});break;
 case 'crew':
  Object.assign(a,{body:+(n===7||n===9||n===12),outfit:boss?1:({0:0,7:4,9:2,10:3,12:2}[n]??1),
   cut:boss?2:[0,5,7,1][j%4],mark:boss?3:1,hat:+(boss&&n===0),gloves:1,
   beard:+(boss&&(n===0||n===10)),race:n===12?3:n===7?2:0,hairTint:boss?'#eff4ff':hair[id],pack:+boss});break;
 default:Object.assign(a,{outfit:(j+n)%5,body:(j+n)%2,cut:(n+j*2)%10,pants:(j+2)%5,boots:j%2,sash:j%3,pack:+(j===1)});
 }
 return look(a);
}

const files=new Map(),variants=new Map();
const shadeGeometry=new T.PlaneGeometry(1,1);
const shadeMaterial=(()=>{
 const c=document.createElement('canvas');c.width=c.height=64;
 const ctx=c.getContext('2d'),gradient=ctx.createRadialGradient(32,32,0,32,32,32);
 gradient.addColorStop(0,'#12132bc0');gradient.addColorStop(.58,'#1512267a');gradient.addColorStop(1,'#12132b00');
 ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64);
 return new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false});
})();
const hide=new T.MeshStandardMaterial({vertexColors:true,roughness:.53,metalness:.13,side:T.DoubleSide});
hide.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
  float rim=pow(1.0-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
  outgoingLight+=diffuseColor.rgb*(.105+.27*step(.997,max(vColor.r,max(vColor.g,vColor.b))))+rim*vec3(.13,.2,.25);
  #include <opaque_fragment>`);
};
async function template(kind){
 if(!files.has(kind))files.set(kind,import('./vendor/addons.js').then(({GLTFLoader})=>
  new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(new URL('wild-'+kind+'.glb?v=1',import.meta.url).href)).then(g=>g.scene));
 return files.get(kind);
}
function skin(mesh,kind,n,boss){
 const key=kind+n+boss;
 if(variants.has(key))return variants.get(key);
 const [base,accent]=palettes[n],c=new T.Color(base);
 const colors={hide:c,light:c.clone().lerp(new T.Color(0xfff5c1),.47),
  plate:c.clone().multiplyScalar(.64),dark:0x191831,void:0x0d0a20,
  ivory:0xfff1ca,gem:new T.Color(accent).lerp(new T.Color(0xffffff),.51),accent,gold:boss?0xffb839:accent};
 const g=mesh.geometry.clone(),rgb=new T.BufferAttribute(new Float32Array(g.attributes.position.count*3),3),indices=[];
 const tint=new T.Color();
 for(const [start,count,tone,slot] of mesh.userData.parts){
  if(slot==='royal'&&!boss)continue;
  tint.set(colors[tone]);
  for(let i=start;i<start+count;i++){
   const v=g.index.getX(i);indices.push(v);rgb.setXYZ(v,tint.r,tint.g,tint.b);
  }
 }
 g.setIndex(indices);g.setAttribute('color',rgb);variants.set(key,g);return g;
}

export async function beast(kind,n,boss){
 const root=(await template(kind)).clone(),mesh=root.getObjectByName('Voyager');
 const original=mesh.skeleton;
 mesh.bind(new T.Skeleton(original.bones.map(b=>root.getObjectByName(b.name)),original.boneInverses),mesh.bindMatrix);
 mesh.geometry=skin(mesh,kind,n,boss);mesh.material=hide;mesh.castShadow=true;mesh.receiveShadow=true;
 mesh.frustumCulled=false;
 const b=Object.fromEntries(mesh.skeleton.bones.map(o=>[o.name,o]));
 const water=kind==='serpent';
 if(kind==='titan'){
  if(n===5)root.scale.set(1.08,.86,1.08);
  if(n===6)root.scale.set(.81,1.12,.87);
  if(n===8)root.scale.set(1.21,1.04,1.19);
 }
 if(water)root.scale.setScalar(n===11?1.1:1.87+(n-15)*.44);
 if(!water){
  const shade=new T.Mesh(shadeGeometry,shadeMaterial);
  shade.scale.set(kind==='prowler'||kind==='drake'?2.25:3.46,kind==='titan'?1.96:3.18,1);
  shade.position.y=.047;shade.rotation.x=-Math.PI/2;root.add(shade);
 }
 let phase=0,move=0;
 return {root,mesh,b,dispose(){root.removeFromParent();mesh.skeleton.dispose()},
  tick(dt,t,moving,hit){
   move=T.MathUtils.damp(move,moving?1:0,12,dt);phase+=dt*(2+move*7);
   const step=Math.sin(phase);
   b.Chest.position.y=1+.011*Math.sin(t*2.7)-step*step*move*.09-.05*hit;
   b.Chest.rotation.x=hit*.29;
   if(b.Mask){b.Mask.rotation.y=.084*Math.sin(t*1.8);b.Mask.rotation.x=-.06*step-.21*hit}
   if(b.Jaw)b.Jaw.rotation.x=.08+.06*Math.sin(t*3)+hit*.76;
   if(b.Tail){
    b.Tail.rotation.y=.41*Math.sin(t*2.4);
    b.Tail.rotation.x=kind==='scorpion'?hit*1.05+.09*Math.sin(t*3):-.18*step;
   }
   for(const s of [-1,1]){
    if(b['Fist'+s]){
     b['Stride'+s].rotation.x=step*s*move*.43;
     b['Fist'+s].rotation.x=-step*s*move*.42-(s===1?1.62:.62)*hit;
    }
    if(b['Sail'+s])b['Sail'+s].rotation.z=s*(.24*Math.sin(t*4.1)+hit*.44);
    if(b['Pincer'+s]){
     b['Pincer'+s].rotation.y=s*(.18*Math.sin(t*3)-.39*hit);
     b['Pincer'+s].rotation.x=-.42*hit;
     for(let j=0;j<4;j++){
      const leg=b['Leg'+j+s],a=phase+j*Math.PI;
      leg.rotation.y=.35*Math.sin(a)*move;
      leg.rotation.z=s*.26*Math.max(0,s*Math.cos(a))*move;
     }
    }
    for(let j=0;j<2;j++)if(b['Paw'+j+s])b['Paw'+j+s].rotation.x=(j?1:-1)*s*step*.59*move-(j?0:.72)*hit;
   }
   if(water)for(let j=0;j<9;j++){
    const link=b['Wake'+j];link.position.x=.098*j*Math.sin(t*3-j*.53);
    link.position.y=-.9+.21*Math.cos(t*3-j*.65);
    link.rotation.y=.41*Math.cos(t*3-j*.53);
   }
  }};
}

// Keep quest sprites, collision anchors, network identities and health on the game groups.
export function islandCast({citizens,questNPCs,questMarkers,vendors,factionHQ,steward,islands,seaEnemies,showArt}){
 const actors=new Map(),pos=new T.Vector3();
 function register(g,role,n=0,j=0,e=null){
  const boss=!!e?.boss||role==='serpent'&&n===17;
  const kind=role==='enemy'?(boss&&n===11?'serpent':tribes[n]):role;
  const wild=['titan','drake','prowler','scorpion','serpent'].includes(kind);
  const entry={g,kind,n,j,e,wild,boss,elapsed:0,phase:actors.size*2.39,old:[...g.children],
   last:new T.Vector3(),a:wild?null:uniform(kind,n,j,boss)};
  if(kind==='crew'){
   const holder={userData:{elbows:[null,new T.Group()]}};
   showArt.equip(holder,boss?'Greatsword':n===7?'Staff':'Dagger',palettes[n][1]);
   entry.item=holder.userData.item;
  }
  actors.set(g,entry);
 }
 for(const {g,n,j} of questNPCs)register(g,'quest',n,j);
 for(const {g,n} of questMarkers)register(g,'rescue',n);
 for(const {g,n,f} of factionHQ)register(g,'officer',n,f);
 vendors.forEach(({g,n},i)=>register(g,'vendor',n,i%3));
 citizens.forEach(({g,n},i)=>register(g,'town',n,i%5));
 for(const e of seaEnemies)if(e.monster)register(e.g,'serpent',15+e.tier,0,e);
 register(steward,'steward');
 function start(a){
  const {g,kind,n,boss}=a;
  const token=a.token=Symbol();
  const ready=r=>{
   if(actors.get(g)!==a||a.token!==token){r.dispose();return}
   for(const o of a.old)o.visible=false;
   a.active=r;r.root.visible=a.visible;
   if(a.wild)g.add(r.root);
  };
  if(a.wild){
   a.loading=true;
   beast(kind,n,boss).then(ready).catch(err=>console.warn('Wildlife fallback',kind,err));
  }else a.controller=mount(g,ready);
 }
 function unload(a){
  a.token=null;a.level=undefined;a.loading=false;
  if(a.controller)a.controller.dispose();else a.active?.dispose();
  a.active=null;a.controller=null;a.started=false;
 }
 function tick(dt,time,player,quality,enemies,raid){
  for(let i=0;i<enemies.length;i++){
   const e=enemies[i];
   if(!actors.has(e.g))register(e.g,'enemy',islands.indexOf(e.i),i%4,e);
  }
  for(const a of actors.values()){
   const {g,kind,e}=a;
   if(!g.parent){actors.delete(g);unload(a);continue}
   g.getWorldPosition(pos);
   const d=pos.distanceTo(player.position);
   const range=kind==='serpent'?155:103;
   const visible=a.visible=!!e?.raid===!!raid&&d<range;
   if(!visible){
    if(a.active)a.active.root.visible=false;
    if(!a.far){for(const o of a.old)o.visible=false;a.far=true}
    if(d>range+24&&(a.active||a.controller||a.loading))unload(a);
    continue;
   }
   if(e?.dead||!g.visible)continue;
   if(a.far&&!a.active)for(const o of a.old)o.visible=true;
   a.far=false;
   if(a.active)a.active.root.visible=true;
   else if(!a.loading&&!a.controller){for(const o of a.old)o.visible=true;start(a)}
   a.elapsed+=dt;
   if(a.elapsed<(d>42?.16:d>18?.075:0))continue;
   const delta=Math.min(a.elapsed,.2);a.elapsed=0;
   if(a.controller){
    const lod=levelFor(quality,d);
    if(lod!==a.level){a.level=lod;a.controller.set(a.a,lod,0,a.item)}
   }
   if(!a.active){
    if(e&&!e.monster)showArt.animateEnemy(e,delta,time,player);
    continue;
   }
   if(e?.freeze>0)continue;
   const moving=kind==='town'||(e&&a.started&&a.last.distanceToSquared(pos)>.00001);
   a.started=true;
   a.last.copy(pos);

   const t=time+a.phase;
   const cooldown=e?.monster?e.cd:e?.hit;
   const hit=e&&d<(e.monster?26:6)?Math.max(0,1-Math.abs(cooldown-(e.monster?2.82:1.06))*5):0;
   if(a.wild)a.active.tick(delta,t,moving,hit);
   else{
    if(!e&&kind!=='town'){
     const angle=d<6?Math.atan2(player.position.x-pos.x,player.position.z-pos.z):0;
     const diff=angle-g.rotation.y;
     g.rotation.y+=Math.atan2(Math.sin(diff),Math.cos(diff))*(1-Math.exp(-delta*5));
    }
    const action=e?(e.recoil>0?19:hit>0?12+a.j%3:moving?3:d<10?1:0):
      kind==='town'?2:kind==='rescue'?24:kind==='officer'?1:d<5&&t%7<1.55?23:0;
    a.active.tick(delta,action,moving?(e?5:2):0);
   }
   a.active.mesh.castShadow=d<23&&quality!=='Low';
  }
 }
 return {tick,actors};
}
