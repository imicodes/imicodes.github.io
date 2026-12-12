import {MeshoptDecoder} from './vendor/meshopt_decoder.module.js';
import * as T from './vendor/three.module.min.js';

const fields={
 body:['Build','Masculine','Feminine'],
 face:['Face','Navigator','Corsair','Scholar','Duelist','Rover'],
 cut:['Hair','Sea spray','Crop','Loose waves','Topknot','Gale','Side sweep','Ponytail','Crest','Long fringe','Shaved'],
 skin:['Skin','Honey','Amber','Bronze','Umber','Moon'],
 outfit:['Outfit','Crimson captain','Midnight officer','Pearl voyager','Reef runner','Storm raider'],
 pants:['Trousers','Graphite','Marine','Sand','Ivory','Aubergine'],
 boots:['Footwear','Deck shoes','Tall boots'],
 gloves:['Hands','Wrist wraps','Gloves'],
 mark:['Mark','None','Cross scar','Sun ink','Star ink'],
 beard:['Facial hair','None','Chin beard'],
 hat:['Headwear','None','Commodore'],
 pack:['Back','None','Compass pack'],
 jewel:['Jewellery','Compass & drops','None'],
 sash:['Waist','Gold streamer','Blue streamer','Short sash'],
 hide:['Combat style','Show equipment','Unarmed stance'],
 outline:['Outline','Off','Ink']
};
const colours={hairTint:'#191934',eyeTint:'#149ca6'};
const weapons=['Sword','Axe','Greatsword','Dagger','Staff'];
const clean=(v,n)=>Number.isInteger(v)&&v>=0&&v<n?v:0;
export function look(input={}){
 const out={};
 for(const [k,options] of Object.entries(fields))out[k]=clean(input[k],options.length-1);
 for(const k in colours)out[k]=/^#[a-f0-9]{6}$/i.test(input[k])?input[k]:colours[k];
 out.race=clean(input.race,5);
 return out;
}
export function encode(a,w,form,pose){
 const v=look(a);
 return [1,...Object.keys(fields).map(k=>v[k]),v.race,parseInt(v.hairTint.slice(1),16),parseInt(v.eyeTint.slice(1),16),weapons.indexOf(w),form,pose].join('.');
}
export function decode(text){
 if(typeof text!=='string'||text.length>110||!/^1(\.\d+)+$/.test(text))return null;
 const values=text.split('.').slice(1).map(Number),a={};
 if(values.length!==Object.keys(fields).length+6)return null;
 for(const k in fields)a[k]=values.shift();
 a.race=values.shift();
 for(const k in colours)a[k]='#'+clean(values.shift(),16777216).toString(16).padStart(6,'0');
 return {a:look(a),weapon:weapons[clean(values[0],5)],form:clean(values[1],3),pose:clean(values[2],32)};
}
const sources=new Map(),materials=new Map(),variants=new Map();
function source(level){
 if(!sources.has(level))sources.set(level,import("./vendor/addons.js").then(({GLTFLoader})=>new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(new URL('voyager'+level+'.glb?v=1',import.meta.url).href)).then(g=>g.scene));
 return sources.get(level);
}
function cloth(low){
 if(materials.has(low))return materials.get(low);
 const size=low?1024:2048;
 const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
 const ctx=canvas.getContext('2d');
 const ramp=ctx.createLinearGradient(0,0,0,size);
 ramp.addColorStop(0,'#dfdfed');ramp.addColorStop(.38,'#fafaff');ramp.addColorStop(1,'#ffffff');
 ctx.fillStyle=ramp;ctx.fillRect(0,0,size,size);
 ctx.fillStyle='rgba(45,26,54,.035)';
 for(let i=0;i<size;i+=4){ctx.fillRect(i,0,1,size);ctx.fillRect(0,i,size,1)}
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
 const mat=new T.MeshStandardMaterial({vertexColors:true,map:tex,roughness:.66,metalness:.04,side:T.DoubleSide});
 mat.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   float rim=pow(1.0-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
   outgoingLight+=diffuseColor.rgb*0.22+vec3(.19,.22,.27)*rim;
   #include <opaque_fragment>`);
 };
 materials.set(low,mat);return mat;
}
const ink=new T.MeshBasicMaterial({side:T.BackSide,color:0x17122a});
function wardrobe(mesh,a,level,form){
 const key=JSON.stringify([a,level,form]);
 let entry=variants.get(key);
 if(!entry){
  const g=mesh.geometry.clone(),p=g.attributes.position;
  const color=new T.BufferAttribute(new Float32Array(p.count*3),3);
  const palette={
   skin:[0xffbd8a,0xe89960,0xae6746,0x78402c,0xc7d8ed][a.skin],
   hair:a.hairTint,shine:new T.Color(a.hairTint).multiplyScalar(1.43),iris:form?0x5cffff:a.eyeTint,
   ink:0x1b101c,white:0xfff9ee,lining:0xffefda,gold:0xffb734,
   mark:[0,0x853b2d,0xdb4518,0x28224f][a.mark],leather:0x432139,
   sash:a.sash===1?0x00afd8:0xffa117,coat:[0xc01c36,0x192747,0xe3f1f5,0x148a89,0x473275][a.outfit],
   shirt:[0xffebca,0x571e35,0x246c89,0xf9eed7,0x262436][a.outfit],
   pants:[0x272339,0x253c65,0xb98553,0xe7dfd6,0x531e44][a.pants],aura:0x27deb9
  };
  palette.hand=a.gloves?palette.leather:palette.skin;
  if(form===2){palette.skin=0x25958c;palette.hand=0x105071;palette.coat=0x182d51}
  const mask={drake:form===2,ears:a.race===1,eye:form!==2,brow:form!==2,lid:form!==2,mouth:form!==2,torso:a.outfit===0,shirt:a.outfit!==0,coat:a.outfit!==3,sleeve:a.outfit!==3,bare:a.outfit===3,
   tails:[0,1,4].includes(a.outfit),leg:!a.boots,boot:a.boots,hat:a.hat,pack:a.pack,beard:a.beard,jewel:!a.jewel,
   scar:a.mark,hair:a.cut!==9,spikes:form!==2&&[0,2,4,7].includes(a.cut)&&!a.hat,
   locks:form!==2&&![1,9].includes(a.cut),bun:!a.hat&&[3,6].includes(a.cut),long:form!==2&&[2,6,8].includes(a.cut),ribbon:a.sash!==2,
   horn:a.race===2||a.race===4||form,wings:form===2||a.race===3,tail:form===2,claws:form};
  const indices=[],seen=new Set(),rgb=new T.Color();
  for(const [start,count,tone,slot] of mesh.userData.parts){
   if(slot in mask&&!mask[slot])continue;
   rgb.set(palette[tone]);
   for(let j=start;j<start+count;j++){
    const i=g.index.getX(j);indices.push(i);if(seen.has(i))continue;seen.add(i);
    let x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    if(a.body&&y>.89&&y<1.5){
     const waist=Math.max(0,1-Math.abs(y-1.09)*4);
     x*=1-.15*waist-.075*Math.max(0,1-Math.abs(y-1.393)*6);
     if(z>0&&Math.abs(x)<.18)z+=.029*Math.max(0,1-Math.abs(y-1.32)*13);
    }
    if(y>1.51&&Math.abs(x)<.18&&['base','eye','lid','brow','scar','mouth','beard'].includes(slot)){
      x*=[1,1.055,.97,.94,1.02][a.face];
      if(slot==='brow')y+=([0,-.009,.007,-.005,.003][a.face])*(1-Math.abs(x)*13);
      if(slot==='eye')y=1.645+(y-1.645)*[1,.83,1.16,.88,1.08][a.face];
    }
    if(slot==='scar'&&a.mark>1){if(x<0)x=-x;y+=.006*(a.mark-2);z+=.005}
    if(a.hat&&['hair','locks','long'].includes(slot)&&y>1.70){
      x*=.87;z*=.83;y=1.70+(y-1.70)*.56;
    }
    if(slot==='long'&&a.pack)y=Math.max(y,1.47+(y-1.47)*.18);
    if(slot==='spikes'){y+=a.cut===4?.08:a.cut===7?.13:0;x*=a.cut===7?.68:1}
    if(slot==='locks'){x+=a.cut===5?.051*(1.82-y)*5:0;if(a.cut===8&&x<0)y-=.044}
    if(slot==='long'&&a.cut===6)x*=.46;
    if(slot==='bun'&&a.cut===3)y+=.099;
    if(slot==='tails'&&a.outfit===1)y+=.09;
    p.setXYZ(i,x,y,z);color.setXYZ(i,rgb.r,rgb.g,rgb.b);
   }
  }
  g.setAttribute('color',color);g.setIndex(indices);
  entry={g,refs:0};variants.set(key,entry);
 }
 mesh.geometry=entry.g;entry.refs++;
 return ()=>{if(--entry.refs===0){entry.g.dispose();variants.delete(key)}};
}
export const emotes=['Wave','Sit','Laugh','Victory','Dance'];
export const actions=['Idle','Ready','Walk','Run','Sprint','Jump','Flip','Fall','Land','Swim','Dodge','Dash','Cut A','Cut B','Cut C','Heavy','Guard','Cast','Shoot','Hurt','Knockback','Defeat','Respawn',...emotes,'Punch A','Punch B','Punch C'];
const damp=T.MathUtils.damp;
function animator(mesh,b){
 let t=0,phase=0,last=-1,age=0;
 const initial=b.Hips.position.y;
 return (dt,id=0,speed=0)=>{
  if(id!==last){last=id;age=0}
  age+=dt;t+=dt;
  const stride=id===4?13:id===3?10:7;
  if(id!==6&&b.Hips.rotation.x>Math.PI)b.Hips.rotation.x-=Math.PI*2;phase+=dt*(speed?Math.min(16,Math.max(5,speed*1.3)):stride);
  const beat=Math.sin(phase),breath=Math.sin(t*2.7),walk=id>=2&&id<=4;
  const attack=(id>=12&&id<=15)||id>=28;
  const progress=Math.min(1,age/(id===15?.41:.3)),hit=Math.sin(progress*Math.PI);
  const lean=id===4?.29:id===3?.16:.06;
  const targets={};
  function pose(n,x=0,y=0,z=0){targets[n]=[x,y,z]}
  let drop=0;
  pose('Chest',walk?lean:.025*breath,walk?beat*.22:0,walk?.04*beat:0);
  pose('Head',walk?-lean*.58:breath*.023,walk?-beat*.11:Math.sin(t*.9)*.06);
  pose('Fringe',.045*breath+(walk?.077*Math.sin(phase*2):0));
  pose('Sash',-.16-(walk?.4:0)+.1*Math.sin(t*4),0,.09);
  if(walk)drop=Math.abs(beat)*.047;
  if(id===1||id===16){pose('Chest',.14,.43);drop=-.074}
  if(id===6)pose('Hips',Math.min(1,age/.39)*Math.PI*2);
  if(id===8)drop=-.13;
  if(id===9){pose('Hips',1.1);pose('Head',-.86);drop=-.2}
  if(id===10||id===11){pose('Chest',id===11?.76:.51);drop=id===11?-.12:-.21}
  if(attack)pose('Chest',.18*hit,(id===13||id===29?-1:1)*(.58-progress*1.35)*hit,.1*hit);
  if(id===17||id===18)pose('Chest',-.18*hit,-.39);
  if(id===19||id===20){pose('Chest',id===20?-.6:.34,.22);drop=-.13}
  if(id===21){pose('Hips',-1.49);drop=-.72}
  if(id===22)drop=-.52*Math.max(0,1-age*2);
  if(id===24)drop=-.715;
  if(id===25)pose('Head',-.28+.16*Math.sin(t*15));
  if(id===27){drop=Math.abs(Math.sin(t*6))*.1;pose('Chest',0,Math.sin(t*5)*.48,.24*Math.sin(t*6))}
  for(const s of [-1,1]){
   let arm=.02,elbow=-.18,spread=.09,thigh=0,knee=.05,twist=0;
   if(walk){thigh=beat*s*(id===2?.48:.85)-.16;knee=.15+Math.max(0,-s*Math.cos(phase))*(id===2?.64:1.18);arm=-s*beat*.63;elbow=id===2?-.35:-1.07}
   if(id===1||id===16){thigh=.32*s-.22;knee=.5;arm=id===16?-.84:-.25;elbow=id===16?-1.52:-.87;spread=.26}
   if(id>=5&&id<=7){thigh=s*.48-.48;knee=.83;spread=id===7?1.21:.65;arm=s*1.05}
   if(id===8||id===22){thigh=-.72;knee=1.16;arm=.42}
   if(id===9){arm=phase*s;spread=.54;thigh=s*beat*.38}
   if(id===10){thigh=s*.87-.48;knee=.88;arm=s*1.1;elbow=-.52}
   if(id===11){thigh=.55+s*.37;knee=.48;arm=1.13;spread=.39}
   if(attack){
    const lead=s===(id===29?1:-1);
    arm=lead?-(id===15?2.52:1.46)*hit:.36*hit;
    elbow=lead?-.36-.89*(1-hit):-1.04;
    if(id>=28&&lead){arm=-1.45*hit;elbow=-1.77+1.66*hit}
    twist=lead&&id<28?(id===13?-1:1)*(progress-.5)*2.3*hit:0;spread=lead?.35:.17;
    thigh=s*.36-.27;knee=.42;
   }
   if(id===17||id===18){arm=id===17?-1.58-hit*.51:s===-1?-1.5:-.23;spread=id===17?.54:.12;elbow=-.21}
   if(id===19||id===20||id===21){spread=.65;arm=id===20?1.25:-.5;elbow=-.64}
   if(id===23&&s===-1){spread=2.42+.26*Math.sin(t*9);elbow=-.49}
   if(id===24){thigh=-1.53;knee=.15;arm=-.65;elbow=-.57}
   if(id===25){arm=-.4;elbow=-1.6}
   if(id===26||id===27){spread=id===26?2.52:1.57+s*.9*Math.sin(t*6);elbow=-.5}
   pose('Arm'+s,arm,twist,spread*s);pose('Fore'+s,elbow);
   pose('Thigh'+s,thigh,0,.045*s);pose('Shin'+s,knee);pose('Foot'+s,-knee*.35);
   pose('Hem'+s,(walk?.45:.12)+.09*Math.sin(t*5+s)+Math.max(0,thigh)*.51,0,s*.08);
   pose('Wing'+s,0,s*(.43+.31*Math.sin(t*4)));
  }
  const rate=attack||id===6?34:16;
  for(const [n,bone] of Object.entries(b)){
   const r=bone.rotation,v=targets[n];
   if(n.startsWith('Digit')){r.z=damp(r.z,n.endsWith('-1')?.39:-.09,14,dt);continue}
   for(let k=0;k<3;k++){
    const axis='xyz'[k],goal=v?.[k]||0;
    r[axis]=damp(r[axis],goal,rate,dt);
   }
  }
  b.Hips.position.y=damp(b.Hips.position.y,initial+drop+.009*breath,rate,dt);
  mesh.morphTargetInfluences[0]=Math.max(0,1-Math.abs(t%3.7-.12)*12);
  mesh.morphTargetInfluences[1]=id>=23&&id<=27?1:0;
 };
}
const mobile=matchMedia('(pointer:coarse),(max-width:760px)').matches;
export function levelFor(quality,d=0){
 const limit=quality==='Low'?2:quality==='Medium'||mobile?1:0;
 return Math.max(limit,d>32?2:d>12?1:0);
}
const shadowTex=(()=>{
 const c=document.createElement('canvas');c.width=c.height=64;const ctx=c.getContext('2d');
 const grad=ctx.createRadialGradient(32,32,0,32,32,32);
 grad.addColorStop(0,'#110e22a8');grad.addColorStop(1,'#110e2200');ctx.fillStyle=grad;ctx.fillRect(0,0,64,64);
 return new T.CanvasTexture(c);
})();
const shadowGeo=new T.PlaneGeometry(1.28,.82),shadowMat=new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false});
const auraMat=new T.MeshBasicMaterial({color:0x42ffda,side:T.BackSide,transparent:true,opacity:.21,blending:T.AdditiveBlending,depthWrite:false});
export async function rig(a,level,form,item){
 const root=(await source(level)).clone(),mesh=root.getObjectByName('Voyager');
 const original=mesh.skeleton;mesh.bind(new T.Skeleton(original.bones.map(bone=>root.getObjectByName(bone.name)),original.boneInverses),mesh.bindMatrix);
 const b=Object.fromEntries(mesh.skeleton.bones.map(o=>[o.name,o]));
 const release=wardrobe(mesh,a,level,form);
 mesh.material=cloth(mobile||level>0);mesh.castShadow=true;mesh.receiveShadow=true;mesh.frustumCulled=false;
 const tick=animator(mesh,b);
 let grip;if(item&&!a.hide){
  grip=item.clone();grip.scale.setScalar(.67);grip.position.set(0,0,0);
  grip.rotation.set(1.68,0,-.38);b['Grip-1'].add(grip);
 }
 if((a.outline||form)&&level<2){
  const shell=new T.SkinnedMesh(mesh.geometry,form?auraMat:ink);
  shell.bind(mesh.skeleton,mesh.bindMatrix);shell.scale.setScalar(form?1.018:1.008);shell.position.y=form?-.018:-.008;
  shell.frustumCulled=false;mesh.parent.add(shell);
 }
 const shadow=new T.Mesh(shadowGeo,shadowMat);shadow.rotation.x=-Math.PI/2;shadow.position.y=.057;root.add(shadow);
 return {root,mesh,b,level,glow(color){mesh.material=color==null?cloth(mobile||level>0):lit(color,mobile||level>0)},tick(dt,id,speed){
    tick(dt,id,speed);
    if(grip){
     grip.visible=id<23&&id!==9&&id!==21;
     grip.rotation.x=damp(grip.rotation.x,id>=12&&id<=15?1.19:1.68,18,dt);
    }
    shadow.visible=![5,6,7,9].includes(id);
 },dispose(){root.removeFromParent();release();mesh.skeleton.dispose()}};
}
// Generation counter prevents slow detail loads from replacing newer choices.
export function mount(parent,ready,onError){
 let generation=0,key='',active=null,currentLook,detail,shape,prop;
 return {
  set(a,level,form,item,identity=''){
   if(a===currentLook&&level===detail&&shape===form&&prop===identity)return;
   currentLook=a;detail=level;shape=form;prop=identity;
   const signature=JSON.stringify([a,level,form,identity]);
   if(signature===key)return;
   key=signature;const token=++generation;
   rig(a,level,form,item).then(r=>{
    if(token!==generation){r.dispose();return}
    active?.dispose();active=r;parent.add(r.root);ready(r);
   }).catch(e=>{if(token===generation){console.warn('Voyager fallback',e);if(!active)onError?.()}});
  },
  tick(dt,id,speed){active?.tick(dt,id,speed)},
  get current(){return active},
  dispose(){generation++;active?.dispose();active=null}
 };
}

export function studio(a,name,commit){
 const dialog=document.createElement('dialog');
 dialog.id='voyagerStudio';
 dialog.innerHTML=`<style>
 #voyagerStudio{width:min(880px,96vw);max-width:none;height:min(715px,94dvh);padding:0;color:#fff4d9;border:1px solid #bb934d;border-radius:18px;background:#101d32;font:15px system-ui}
 #voyagerStudio::backdrop{background:#020a18c9}
 #voyagerStudio form{height:100%;display:grid;grid-template-columns:46% 54%;grid-template-rows:auto 1fr auto}
 #voyagerStudio header,#voyagerStudio footer{grid-column:1/-1;display:flex;align-items:center;gap:8px;padding:12px 16px;background:#172a44;flex-wrap:wrap}
 #voyagerStudio strong{font:700 21px Georgia;margin-right:auto;color:#ffda88}
 #voyagerStudio button{font:600 14px system-ui;padding:9px;background:#244563;border:1px solid #43718a;border-radius:8px;color:white;cursor:pointer}
 #voyagerStudio button[type=submit]{background:#ffd183;color:#142138;margin-left:auto}
 #voyagerStudio section{overflow:auto;display:grid;grid-template-columns:1fr 1fr;align-content:start;gap:12px;padding:16px}
 #voyagerStudio label{font-size:13px;display:grid;min-width:0;gap:5px;color:#c4dbea}
 #voyagerStudio input,#voyagerStudio select{font:15px system-ui;width:100%;box-sizing:border-box;min-width:0;border:1px solid #42627a;background:#0b1426;color:#fff;padding:6px;height:39px;border-radius:7px}
 #voyagerStudio article{position:relative;min-height:0;min-width:0;background:radial-gradient(ellipse at 50% 36%,#497d8e,#14293f 75%);overflow:hidden}
 #voyagerStudio canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}
 #voyagerStudio article button{position:absolute;bottom:8px;left:10px}
 @media(max-width:620px){#voyagerStudio form{grid-template-columns:100%;grid-template-rows:auto 37% 1fr auto}#voyagerStudio section{padding:9px}#voyagerStudio footer{padding:7px}#voyagerStudio button{font-size:12px;padding:7px}}
 </style><form><header><strong>Sunwake • Character studio</strong><button type="button" id="leaveStudio">Close</button></header>
 <article><button type="button" id="zoomHero">Face view</button></article><section>
 <label style="grid-column:1/-1">Adventurer name<input maxlength="24" name="heroName"></label>
 ${Object.entries(fields).map(([k,[label,...choices]])=>`<label>${label}<select name="${k}">${choices.map((v,i)=>`<option value="${i}">${v}</option>`).join('')}</select></label>`).join('')}
 <label>Hair colour<input type="color" name="hairTint"></label><label>Eye colour<input type="color" name="eyeTint"></label></section>
 <footer><button type="button" id="shuffleHero">Randomise</button><button type="button" id="resetHero">Reset</button><button type="submit">Save appearance</button></footer></form>`;
 document.body.append(dialog);dialog.showModal();
 const form=dialog.querySelector('form'),controls=form.elements,view=dialog.querySelector('article');
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true});
 view.prepend(renderer.domElement);renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.01,20);
 const key=new T.DirectionalLight(0xffebcb,2.3),rim=new T.DirectionalLight(0xaceaff,3);
 key.position.set(3,4,5);rim.position.set(-2,2,-4);scene.add(key,rim,new T.HemisphereLight(0xfffaff,0xd3acaa,1.7));
 const model=mount(scene,()=>{},()=>{view.dataset.error='Model unavailable';view.append('Model unavailable. Close and retry.')});
 let draft=look(a),angle=-.29,drag=null,zoom=false,spin=true,raf,previous=performance.now();
 const show=()=>{
  for(const k of [...Object.keys(fields),...Object.keys(colours)])controls[k].value=draft[k];
  model.set(draft,levelFor('High'),0);
 };
 controls.heroName.value=name;show();
 form.oninput=e=>{
  const k=e.target.name;if(k==='heroName')return;
  draft[k]=k in colours?e.target.value:+e.target.value;show();
 };
 controls.shuffleHero.onclick=()=>{
  for(const k in fields)draft[k]=Math.floor(Math.random()*(fields[k].length-1));
  for(const k in colours)draft[k]='#'+Math.floor(Math.random()*16777216).toString(16).padStart(6,'0');
  show();
 };
 controls.resetHero.onclick=()=>{draft=look({race:a.race});controls.heroName.value=name;show()};
 controls.zoomHero.onclick=()=>{zoom=!zoom;spin=!zoom;angle=0;controls.zoomHero.textContent=zoom?'Full view':'Face view'};
 controls.leaveStudio.onclick=()=>dialog.close();
 form.onsubmit=e=>{e.preventDefault();commit({...draft,name:controls.heroName.value.trim().slice(0,24)||'Adventurer'});dialog.close()};
 const canvas=renderer.domElement;
 canvas.onpointerdown=e=>{drag=e.clientX;spin=false;canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(drag!==null){angle+=(e.clientX-drag)*.016;drag=e.clientX}};
 canvas.onlostpointercapture=()=>drag=null;
 function paint(now){
  if(raf&&now-previous<31){raf=requestAnimationFrame(paint);return}
  const dt=Math.min(.06,(now-previous)/1000);previous=now;
  const w=view.clientWidth,h=view.clientHeight;
  if(w&&h){
   if(camera.aspect!==w/h||!raf){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
   camera.position.set(0,zoom?1.61:1.02,(zoom?1.04:3.72)*Math.max(1,.52/camera.aspect));
   camera.lookAt(0,zoom?1.61:.919,0);
   if(spin)angle+=dt*.32;
   scene.rotation.y=angle;model.tick(dt,0);renderer.render(scene,camera);
  }
  raf=requestAnimationFrame(paint);
 }
 dialog.onclose=()=>{cancelAnimationFrame(raf);model.dispose();renderer.dispose();renderer.forceContextLoss();dialog.remove()};
 paint(previous);
}

const glows=new Map();
function lit(color,low){
 const key=color+':'+low;
 if(!glows.has(key)){
   const normal=cloth(low),mat=normal.clone();
   mat.onBeforeCompile=normal.onBeforeCompile;mat.emissive.set(color);mat.emissiveIntensity=.41;
   glows.set(key,mat);
 }
 return glows.get(key);
}
