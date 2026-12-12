import {look,encode,decode,actions,rig} from './voyager.js?v=0.27';
function assert(ok,message){if(!ok)throw Error(message)}
export async function check(){
 const results=[];
 for(let i=0;i<10;i++){
  const a=look({body:i%2,cut:i,outfit:i%5,face:i%5,hairTint:'#fca623',eyeTint:'#6133cf'});
  const d=decode(encode(a,'Staff',i%3,i));
  assert(JSON.stringify(a)===JSON.stringify(d.a)&&d.weapon==='Staff'&&d.form===i%3&&d.pose===i,'Cosmetic round trip');
 }
 assert(!decode('abc')&&!decode('1.0'),'Malformed input');
 for(const [level,lo,hi] of [[0,12000,18000],[1,6000,9000],[2,2000,4000]]){
  const m=await rig(look(),level,0);
  const triangles=m.mesh.geometry.index.count/3;
  try{
   assert(triangles>=lo&&triangles<=hi,'Unexpected LOD size');
   assert(m.b.Head&&m.b['Grip-1']&&m.b.Foot1&&m.b['Foot-1']&&m.mesh.skeleton.bones.length===62,'Incomplete rig');
   assert(m.mesh.morphTargetInfluences.length===2,'Missing facial morphs');
   for(let id=0;id<actions.length;id++){
    for(let j=0;j<12;j++)m.tick(1/30,id,7);
    m.root.updateMatrixWorld();m.mesh.skeleton.update();
    assert(m.mesh.skeleton.boneMatrices.every(Number.isFinite),actions[id]);
   }
   results.push({level,triangles,actions:actions.length});
  }finally{m.dispose()}
 }
 return results;
}
