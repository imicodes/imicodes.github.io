// Greenwood models. Each section is [height, radius, forward offset, lateral offset].
// Bake flat shaded faces and vertex colours once, then share geometry across actors.
function greenwood(B, scene) {
  const ink='#202039', brass='#ffba46', ivory='#fff2bf', silver='#aac2da',
    leather='#643642', mint='#70ffcd', ruby='#ff4453';
  const finish=new B.StandardMaterial('enamel',scene);
  finish.specularColor=B.Color3.Black();
  const library={};
  function model(name,build){
    const positions=[],indices=[],colors=[];
    function section(color,x,z,depth,rows,n=8,rough=0){
      const c=B.Color3.FromHexString(color);
      rows.forEach(([y,r,dz=0,dx=0],j)=>{
        for(let i=0;i<n;i++){
          const a=(i+.5)*2*Math.PI/n,k=positions.length/3;
          positions.push(x+dx+Math.cos(a)*r,y-(i%2?rough:0),z+dz+Math.sin(a)*r*depth);
          colors.push(c.r,c.g,c.b,1);
          if(j){
            const next=i===n-1?k-n+1:k+1;
            indices.push(k-n,next-n,k,k,next-n,next);
          }
        }
      });
    }
    build(section);
    const data=new B.VertexData(),normals=[];
    B.VertexData.ComputeNormals(positions,indices,normals);
    Object.assign(data,{positions,indices,colors,normals});
    const base=new B.Mesh(name,scene);
    data.applyToMesh(base);
    base.convertToFlatShadedMesh();
    base.material=finish;
    base.setEnabled(false);
    library[name]=base;
  }
  function place(name,parent,x=0,y=0,z=0){
    const part=library[name].createInstance(name);
    part.parent=parent;
    part.position.set(x,y,z);
    part.setEnabled(true);
    return part;
  }
  model('boot',s=>{
    s(ink,0,0,1,[[0,.13],[-.46,.15],[-.56,.18,.06],[-.63,.18,.06],[-.64,0]]);
    s(leather,0,0,1,[[-.44,.16],[-.25,.17],[-.24,0]]);
  });
  const dyes={Warrior:'#2856ac',Hunter:'#16916f',Mage:'#5442cc',Imp:'#ce393c',Goblin:'#9ab633',Guardian:'#8338a9'};
  for(const [name,dye] of Object.entries(dyes)){
    const boss=name==='Guardian',monster=boss||name==='Goblin'||name==='Imp';
    const trim=monster?ivory:brass,hood=name==='Warrior'?silver:dye;
    model(name,s=>{
      s(dye,0,0,.77,[[.48,0],[.49,.43],[.83,.32],[1.22,.45],[1.38,.22]]);
      s(leather,0,0,.84,[[.76,.36],[.92,.37]]);
      s(trim,0,.29,.4,[[.74,0],[.84,.13],[.94,0]],4);
      if(!monster||boss){
        s(boss?ink:name==='Warrior'?'#be253e':dye,0,-.22,.45,[[.21,.64,-.26],[1.34,.42],[1.4,0]],10,.09);
        s(trim,0,-.22,.46,[[.22,.65,-.26],[.3,.64,-.24]],10,.09);
      }
      s(hood,0,0,.96,[[1.21,0],[1.29,.43],[1.72,.53],[1.99,.39],[2.1,0]]);
      s(ink,0,.33,.54,[[1.31,0],[1.47,.36],[1.72,.4],[1.81,0]]);
      for(const side of [-1,1]){
        s(monster?ruby:mint,side*.155,.528,.36,[[1.5,0],[1.59,.085],[1.68,0]],5);
        s(name==='Warrior'||boss?silver:leather,side*.45,0,1,[[1.12,.24],[1.32,.26],[1.48,0]]);
        if(monster||name==='Hunter'){
          s(hood,side*.38,0,.69,[[1.42,0],[1.66,.23],[1.94,0,0,side*.48]],5);
        }
        if(boss||name==='Imp'){
          s(ivory,side*.34,0,1,[[1.78,.17],[2.05,.13,0,side*.19],[boss?2.66:2.32,0,0,side*.28]],6);
        }
      }
      if(name==='Mage'){
        s(dye,0,0,1,[[1.81,0],[1.86,.79],[1.98,.48],[2.39,.27,-.13],[2.55,.14,-.26,.15],[2.48,0,-.36,.45]],10);
        s(brass,0,0,1,[[1.96,.52],[2.07,.45,-.03]]);
        s(mint,0,.48,.55,[[1.84,0],[2,.13],[2.16,0]],4);
      }else if(name==='Warrior'){
        s(brass,0,0,1,[[1.68,.54],[1.8,.51]]);
        s('#ee3849',0,0,2.35,[[1.96,.08],[2.24,.14,-.12],[2.39,.07,-.33],[2.22,0,-.67]]);
      }else if(boss){
        s(brass,0,0,1,[[1.85,.49],[2.4,.52]],12,.38);
      }else if(!monster){
        s(dye,0,0,1,[[1.74,.52],[2.06,.39,-.12],[2.16,0,-.52]]);
      }
    });
    model(name+' sleeve',s=>{
      s(dye,0,0,1,[[0,.15],[-.4,.16]]);
      s(trim,0,0,1,[[-.36,.17],[-.45,.17]]);
      s(ink,0,0,1,[[-.44,.15],[-.58,.16],[-.66,0]]);
    });
  }
  model('fir',s=>{
    s('#523037',0,0,1,[[0,.39],[3,.13]]);
    for(let j=0;j<4;j++){
      const y=1+j*.86,r=1.72-j*.25;
      s(['#103d41','#15544b','#237159','#45945f'][j],0,0,1,
        [[y,0],[y+.24,r],[y+.64,r*.72],[y+2.1,0]],16,.36);
    }
  });
  const shade=new B.StandardMaterial('contact',scene);
  shade.diffuseColor=B.Color3.Black();
  shade.alpha=.36;
  const disc=B.MeshBuilder.CreateDisc('shade',{radius:.81,tessellation:16},scene);
  disc.material=shade;
  disc.setEnabled(false);
  function shadow(root,size){
    const a=disc.createInstance('shade');
    a.parent=root;
    a.rotation.x=Math.PI/2;
    a.position.y=.025;
    a.scaling.setAll(size);
    a.setEnabled(true);
  }
  function actor(name,boss=false){
    const root=new B.TransformNode(name,scene),limbs=[];
    place(name,root);
    for(const side of [-1,1]){
      limbs.push(place('boot',root,side*.19,.65),place(name+' sleeve',root,side*.5,1.23));
    }
    root.scaling.setAll(boss?2.5:name==='Imp'||name==='Goblin'?.88:1.14);
    shadow(root,1);
    return {root,limbs};
  }
  function tree(x,z,scale){
    const root=new B.TransformNode('pine',scene);
    root.position.set(x,0,z);
    root.scaling.setAll(scale);
    root.rotation.y=x;
    place('fir',root);
    shadow(root,2.2);
  }
  return {actor,tree};
}

// Render a repeatable meadow tile once, including patches across tile edges.
function meadow(B,scene){
  const tile=new B.DynamicTexture('meadow',1024,scene,true);
  const c=tile.getContext();
  let seed=718;
  function random(){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  c.fillStyle='#326246';
  c.fillRect(0,0,1024,1024);
  for(let i=0;i<300;i++){
    const x=random()*1024,y=random()*1024,r=40+random()*112;
    c.fillStyle=i%2?'#97b94a18':'#093d4025';
    for(const dx of [-1024,0,1024])for(const dy of [-1024,0,1024]){
      c.beginPath();
      c.ellipse(x+dx,y+dy,r,r*.72,0,0,Math.PI*2);
      c.fill();
    }
  }
  for(let i=0;i<630;i++){
    const x=14+random()*996,y=18+random()*988;
    c.fillStyle='#113c3866';
    c.beginPath();
    c.ellipse(x,y,12,4,0,0,Math.PI*2);
    c.fill();
    for(let j=-1;j<=1;j++){
      c.fillStyle=j===0?'#83a856':'#628d47';
      c.beginPath();
      c.moveTo(x+j*4-3,y);
      c.lineTo(x+j*10,y-6-random()*10);
      c.lineTo(x+j*4+3,y);
      c.fill();
      if(i%18===0){
        c.fillStyle=j?'#ffda79':'#fff3cf';
        c.fillRect(x+j*8-3,y-12+j*4,6,6);
      }
    }
  }
  tile.update();
  tile.wrapU=tile.wrapV=B.Texture.WRAP_ADDRESSMODE;
  tile.uScale=tile.vScale=6;
  return tile;
}
