// npm install --no-save meshoptimizer@0.22.0; run after forge.py.
// Preserve vertex and index order so that wardrobe masks and morphs stay aligned.
const fs=require('node:fs');
const {MeshoptEncoder:encoder,MeshoptDecoder:decoder}=require('meshoptimizer');
const ext='EXT_meshopt_compression';
async function build(){
 await Promise.all([encoder.ready,decoder.ready]);
 for(const file of process.argv.length>2?process.argv.slice(2):['voyager0.glb','voyager1.glb','voyager2.glb']){
  const raw=fs.readFileSync(file),end=20+raw.readUInt32LE(12);
  const g=JSON.parse(raw.subarray(20,end).toString());
  if(g.extensionsRequired)throw Error('Run forge.py before compress.cjs');
  const pieces=[];let offset=0;
  for(const [i,v] of g.bufferViews.entries()){
    const count=g.accessors[i].count,byteStride=v.byteLength/count;
    const src=raw.subarray(end+8+v.byteOffset,end+8+v.byteOffset+v.byteLength);
    const mode=byteStride===2?'INDICES':'ATTRIBUTES';
    const data=encoder.encodeGltfBuffer(src,count,byteStride,mode);
    const check=Buffer.alloc(src.length);
    decoder.decodeGltfBuffer(check,count,byteStride,data,mode);
    if(!check.equals(src))throw Error('Lossy round trip');
    v.buffer=1;
    v.extensions={[ext]:{buffer:0,byteOffset:offset,byteLength:data.length,byteStride,count,mode}};
    const padding=(-data.length)&3;
    pieces.push(data,Buffer.alloc(padding));offset+=data.length+padding;
  }
  g.extensionsRequired=[ext];g.extensionsUsed=[ext];
  g.buffers=[{byteLength:offset},{...g.buffers[0],extensions:{[ext]:{fallback:true}}}];
  const json=Buffer.from(JSON.stringify(g)),size=json.length+((-json.length)&3);
  const header=Buffer.alloc(20+size+8,32);
  header.write('glTF');header.writeUInt32LE(2,4);header.writeUInt32LE(header.length+offset,8);
  header.writeUInt32LE(size,12);header.write('JSON',16);json.copy(header,20);
  header.writeUInt32LE(offset,20+size);header.write('BIN\0',24+size);
  fs.writeFileSync(file,Buffer.concat([header,...pieces]));
  console.log(file,raw.length,'=>',header.length+offset);
 }
}
build().catch(e=>{console.error(e);process.exitCode=1});
