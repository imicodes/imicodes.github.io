// Fruit Legends • Tidefire
// Batch each rigid piece as one vertex-coloured mesh. No per-frame geometry builds.
export function createArt(T, scene){
  const ink=0x19223d,gold=0xffbd43,ivory=0xffefbf,red=0xcd2546;
  const metal=new T.MeshStandardMaterial({vertexColors:true,metalness:.21,roughness:.51,flatShading:true});
  const prism=new T.OctahedronGeometry(1),block=new T.BoxGeometry(1,1,1);
  const bead=new T.IcosahedronGeometry(1,0),band=new T.CylinderGeometry(1,1,1,12);
  const cache=new Map(),node=new T.Object3D(),v=new T.Vector3(),pigment=new T.Color();
  function piece(parent,key,make){
    if(!cache.has(key)){
      const xyz=[],rgb=[];
      function part(geo,tint,x,y,z,w,h,d,rz=0,rx=0,ry=0){
        node.position.set(x,y,z);node.scale.set(w,h,d);node.rotation.set(rx,ry,rz);node.updateMatrix();
        pigment.set(tint);
        const pos=geo.attributes.position;
        for(let k=0;k<(geo.index?.count||pos.count);k++){
          v.fromBufferAttribute(pos,geo.index?geo.index.getX(k):k).applyMatrix4(node.matrix);
          xyz.push(v.x,v.y,v.z);rgb.push(pigment.r,pigment.g,pigment.b);
        }
      }
      make(part);
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
      geo.computeVertexNormals();geo.userData.sharedArt=true;cache.set(key,geo);
    }
    const m=new T.Mesh(cache.get(key),metal);parent.add(m);m.castShadow=true;return m;
  }
  function hinge(limb,y){
    const joint=new T.Group();joint.position.y=y;
    for(const child of [...limb.children])if(child.position.y<y){
      child.position.y-=y;joint.add(child);
    }
    limb.add(joint);
    return joint;
  }
  function outfit(g,enemy=false,boss=false){
    const u=g.userData;
    u.knees=[hinge(u.left,-.46),hinge(u.right,-.46)];
    u.elbows=[hinge(u.la,-.39),hinge(u.ra,-.39)];
    const scarf=enemy?(boss?0xff4b2e:0x3e2241):red;
    piece(g,'coat'+scarf,p=>{
      p(band,scarf,0,1.77,0,.45,.17,.43);
      p(band,gold,0,1.69,0,.44,.035,.42);
      p(prism,ivory,0,1.66,.44,.1,.15,.06);
      p(band,scarf,0,1.06,0,.383,.095,.38);
      for(const side of [-1,1]){
        p(block,ink,side*.21,1.34,-.32,.12,.61,.065,side*.48);
        p(block,gold,side*.22,1.32,.316,.063,.07,.08);
        p(prism,0xffffff,side*.15,2.24,.363,.017,.019,.014);
      }
      if(enemy){
        p(band,gold,0,2.62,0,.397,.089,.397);
        p(prism,ivory,0,2.68,.423,.12,.16,.08);
        p(block,ink,.15,2.22,.36,.21,.155,.034,-.12);
        p(block,ink,0,2.32,.36,.51,.045,.035,-.47);
        p(prism,boss?gold:red,-.34,2.91,0,.14,boss?.62:.32,.09,.52);
      }
    });
    for(const [i,arm] of [u.la,u.ra].entries()){
      piece(arm,'epaulet',p=>{
        p(bead,ink,0,.025,0,.266,.18,.25);
        p(band,gold,0,-.046,0,.236,.062,.223);
        p(prism,ivory,0,.075,.22,.064,.076,.048);
      });
      piece(u.elbows[i],'cuff',p=>{
        p(band,ink,0,-.102,0,.134,.16,.14);
        p(band,gold,0,-.177,0,.139,.046,.142);
      });
    }
    u.tails=[-1,1].map(side=>{
      const m=piece(g,'silk'+scarf,p=>{
        p(block,scarf,0,-.37,0,.18,.76,.05);
        p(block,gold,0,-.66,0,.19,.063,.055);
        p(prism,scarf,0,-.78,0,.118,.2,.022);
      });
      m.position.set(.19,1.73,-.35);m.rotation.z=side*.31;return m;
    });
  }
  function equip(g,type,color){
    const arm=g.userData.elbows[1];
    const item=piece(arm,type+':'+color,p=>{
      p(band,ink,0,0,0,.063,.64,.063);
      p(bead,gold,0,-.33,0,.091,.11,.091);
      if(type==='Staff'){
        p(band,0x713754,0,.13,0,.065,2.1,.065);
        for(const side of [-1,1])p(prism,gold,side*.21,1.24,0,.108,.49,.098,-side*.37);
        p(prism,color,0,1.48,0,.195,.365,.195);
        p(bead,ivory,0,1.51,.12,.085,.128,.08);
      }else if(type==='Axe'){
        p(band,0x553049,0,.37,0,.072,1.55,.072);
        for(const side of [-1,1]){
          p(prism,color,side*.24,1,0,.29,.47,.12,-side*.29);
          p(prism,ivory,side*.43,1,0,.155,.51,.08);
        }
        p(bead,gold,0,1,0,.22,.22,.145);
      }else{
        const length=type==='Dagger'?.81:type==='Greatsword'?2.05:1.46;
        const width=type==='Greatsword'?.215:.129;
        p(prism,gold,0,.21,0,.411,.102,.1);
        p(prism,ivory,0,.2+length*.5,0,width,length*.54,.079);
        p(prism,color,0,.2+length*.46,.026,width*.69,length*.47,.083);
        p(prism,0x4defff,0,.2+length*.42,.086,width*.26,length*.38,.033);
        p(bead,0x29dace,0,.22,.095,.09,.11,.064);
      }
    });
    item.position.set(0,-.26,.025);
    item.rotation.set(1.29,.22,-.44);
    g.userData.item=item;
  }
  function attach(g,model){
    let hand;
    model.traverse(o=>{
      if(o.isBone&&/^(right_?hand|hand[._-]?r|handright|r_hand|mixamorigrighthand)$/i.test(o.name))hand??=o;
    });
    if(!hand)return false;
    const item=g.userData.item;
    hand.add(item);item.position.set(0,0,0);
    const scale=hand.getWorldScale(new T.Vector3());
    item.scale.setScalar(1/Math.max(.001,Math.abs(scale.x)));
    item.rotation.set(Math.PI/2,0,-Math.PI/2);
    return true;
  }
  function beast(g,n,boss,col,accent){
    const u=g.userData;u.family=n;
    const crystal=[3,6,9,12,13].includes(n),winged=[4,7,11,14].includes(n);
    piece(g,'beast'+n+boss,p=>{
      if(n===2){
        for(let j=0;j<5;j++){
          p(bead,j%2?ink:0x8b4a32,0,.87,-.86+j*.32,.78-j*.044,.38,.32);
          p(prism,accent,0,1.19,-.86+j*.32,.12,.17,.135);
        }
        for(const side of [-1,1])p(prism,ivory,side*.19,.59,1.15,.1,.34,.08,side*.19,.47);
        return;
      }
      p(bead,ink,0,2.35,.317,.44,.215,.124);
      p(prism,gold,0,2.57,.36,.086,.19,.068);
      for(const side of [-1,1]){
        p(prism,accent,side*.181,2.38,.44,.155,.058,.056,side*.24);
        p(prism,ivory,side*.18,2.19,.39,.068,.17,.053,side*.18);
        for(let j=0;j<3;j++){
          p(block,j===0?gold:ink,side*.29,1.68-j*.186,.454,.46,.071,.088,side*.41);
          p(prism,crystal?accent:col,side*(.64+.12*j),2+j*.062,-.03,.18,.43+j*.104,.19,-side*(.22+j*.32));
        }
        if(!crystal&&!winged)for(let j=0;j<4;j++)
          p(prism,j%2?col:accent,side*(.29+j*.1),2.38-j*.105,.18,.158,.441,.147,side*.67);
      }
      if(boss)for(let j=0;j<12;j++){
        const a=j*Math.PI/6;
        p(prism,accent,1.15*Math.sin(a),2.35+1.15*Math.cos(a),-.61,.102,.285,.1,-a);
      }
    });
    if(winged||boss)u.fins=[-1,1].map(side=>{
      const fin=piece(g,'fin'+n+side,p=>{
        for(let j=0;j<5;j++){
          const a=.42+j*.257;
          p(prism,j%2?accent:col,side*Math.sin(a)*.89,Math.cos(a)*.84,0,.201,1.14-j*.093,.12,-side*a);
        }
      });
      fin.position.set(.47*side,n===2?.86:1.74,-.47);
      return fin;
    });
  }
  function stride(u,phase,amount,hit,cast){
    for(let i=0;i<2;i++){
      const a=phase+i*Math.PI,w=Math.sin(a)*amount;
      const leg=i?u.right:u.left,arm=i?u.ra:u.la;
      leg.rotation.x=w*.62-.12*amount;
      u.knees[i].rotation.x=.09+.82*Math.max(0,-Math.cos(a))*amount;
      arm.rotation.x=-w*.47-hit*(i?1.57:cast?1.22:.28);
      arm.rotation.z=(i?1:-1)*(.11+hit*.45);
      u.elbows[i].rotation.x=-.28-.52*amount-hit*.24;
      u.tails[i].rotation.x=.29+amount*.86+.11*Math.sin(phase+i);
    }
  }
  function hero(g,dt,moving,sprint,air,attack,cast,guard,charge){
    const u=g.userData;
    u.motion=T.MathUtils.damp(u.motion||0,moving?1:0,13,dt);
    u.step=(u.step||0)+dt*(sprint?14:9)*u.motion;
    const t=1-attack/.3,hit=Math.sin(t*Math.PI);
    if(!u.professionalModel){
      stride(u,u.step,u.motion,hit,cast);
      if(air){u.left.rotation.x=-.75;u.right.rotation.x=.36;u.knees[0].rotation.x=1}
      if(guard||charge)u.ra.rotation.x=charge?-1.85:-1.1;
      u.item.rotation.x=(u.motion*.25+1.13)+hit*(cast?.12:.97);
      u.item.rotation.z=-.42+hit*(t-.5)*3;
      g.rotation.y=hit*(cast?-.29:1.35-2.86*t);
      g.position.y=Math.abs(Math.sin(u.step))*.065*u.motion+.018*Math.sin(performance.now()*.003);
    }
  }
  function animateEnemy(e,dt,time,player){
    const g=e.g,u=g.userData;
    if(e.dead||!g.visible||g.position.distanceToSquared(player.position)>3600||e.freeze>0)return;
    const moved=u.last?Math.min(1,u.last.distanceTo(g.position)/Math.max(.001,dt*2)):0;
    (u.last??=new T.Vector3()).copy(g.position);
    u.motion=T.MathUtils.damp(u.motion||0,moved,11,dt);
    u.step=(u.step||0)+dt*(1+9*u.motion);
    const a=u.step,hit=Math.max(0,1-Math.abs((e.hit||0)-1.08)*6);
    g.rotation.x=.06*u.motion+.26*hit+.02*Math.sin(time*2+g.id);
    if(u.knees)stride(u,a,u.motion,hit,false);
    else u.limbs?.forEach((part,i)=>{
      if(u.family===2){
        part.rotation.x=i%4===3?-hit*1.32:Math.sin(a+i*Math.PI)*u.motion*.43;
        part.rotation.y=i%4===3?Math.sin(time*3)*.13:Math.cos(a+i*Math.PI)*u.motion*.26;
      }else{
        const side=i<2?1:-1;
        part.rotation.x=i%2?side*Math.sin(a)*u.motion*.52:-side*Math.sin(a)*u.motion*.48-hit*1.55-.18;
      }
    });
    u.fins?.forEach((m,i)=>m.rotation.y=(i?1:-1)*(.53+.25*Math.sin(time*3+g.id)+.5*hit));
  }
  // Taper the ends of a circular ribbon for the slash silhouette.
  const ribbon=new T.RingGeometry(.68,1,48,1,-1.86,3.72);
  const coords=ribbon.attributes.position;
  for(let i=0;i<=48;i++){
    const k=1-.32*Math.sin(Math.PI*i/48);
    coords.setXYZ(i,k*coords.getX(i+49),k*coords.getY(i+49),0);
  }
  function batch(geometry,size){
    const m=new T.InstancedMesh(geometry,new T.MeshBasicMaterial({
      side:T.DoubleSide,toneMapped:false,transparent:true,opacity:.92,depthWrite:false
    }),size);
    m.material.forceSinglePass=true;
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);
    m.count=0;m.frustumCulled=false;scene.add(m);return m;
  }
  const shards=batch(prism,480),rings=batch(new T.RingGeometry(.954,1,56),64),cuts=batch(ribbon,72);
  const pools=[rings,cuts,shards],events=[];
  function stamp(m,c,x,y,z,w,h,d,rx,ry,rz){
    if(m.count>=m.instanceMatrix.count)return;
    node.position.set(x,y,z);node.scale.set(w,h,d);node.rotation.set(rx,ry,rz,'YXZ');
    node.updateMatrix();m.setMatrixAt(m.count,node.matrix);m.setColorAt(m.count++,pigment.set(c));
  }
  function burst(pos,color,r,yaw=null,combo=1){
    if(events.length>=24)events.shift();
    events.push({pos:pos.clone(),color,r,yaw,combo,age:0,
      edge:new T.Color(color).offsetHSL(.14,.3,.08)});
  }
  function tick(dt,shots,quality){
    for(const m of pools)m.count=0;
    for(let i=events.length-1;i>=0;i--){
      const e=events[i],{pos:{x,y,z},r,color,edge,yaw,combo}=e;
      const t=(e.age+=dt)/(yaw!==null?.32:r<2?.36:.64);
      if(t>=1){events.splice(i,1);continue}
      const fade=1-t,bloom=Math.sin(t*Math.PI),radius=r*(1-fade**3);
      if(yaw!==null){
        const turn=yaw-Math.PI/2+(combo===2?-1:1)*(t-.5)*3;
        for(let j=0;j<3;j++){
          const size=r*(.83+.19*bloom-j*.085);
          stamp(cuts,[edge,color,0xffffff][j],x,y+1.23+j*.035,z,size,size,1,Math.PI/2+(combo-2)*.34,turn,0);
        }
        continue;
      }
      stamp(rings,color,x,y+.25,z,radius,radius,1,Math.PI/2,0,0);
      stamp(rings,0xfffae6,x,y+.29,z,radius*.91,radius*.91,1,Math.PI/2,0,0);
      if(r>2)for(let j=0;j<2;j++){
        const size=radius*(.83-j*.19);
        stamp(cuts,j?edge:color,x,y+.4+Math.min(r,6)*bloom*.23,z,size,size,1,1.32,t*5+j*Math.PI,0);
      }
      const count=(quality==='Low'?6:quality==='Medium'?10:16)*(r>3?2:1);
      for(let j=0;j<count;j++){
        const a=j*2.4,dist=radius*(.47+.5*(j%7)/6),h=Math.min(r,6)*(.28+.38*(j%5)/4);
        const w=h*fade*(j%2?.063:.17);
        stamp(shards,j%3===0?0xffffff:j%3===1?edge:color,
          x+Math.sin(a)*dist,y+.32+h*bloom,z+Math.cos(a)*dist,w,h*fade*.85,w,.55+t,a,0);
      }
    }
    for(const q of shots)if(q.color!=null){
      for(let j=0;j<8;j++){
        v.copy(q.m.position).addScaledVector(q.dir,-.39*j);
        const w=.32-.036*j;
        stamp(shards,j<2?0xffffff:q.color,v.x,v.y,v.z,w,w,.65,0,Math.atan2(q.dir.x,q.dir.z),j);
      }
    }
    for(const m of pools)if(m.count){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
  }
  return {outfit,equip,attach,beast,hero,animateEnemy,burst,tick};
}
