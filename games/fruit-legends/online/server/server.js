import http from 'node:http';
import {WebSocketServer,WebSocket} from 'ws';
import {createClient} from '@supabase/supabase-js';
const {SUPABASE_URL,SUPABASE_KEY,PORT=10000,ALLOWED_ORIGIN='https://imicodes.github.io'}=process.env;
if(!SUPABASE_URL||!SUPABASE_KEY)throw Error('Missing Supabase configuration');
const auth=createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
const server=http.createServer((req,res)=>{res.writeHead(req.url==='/health'?200:404,{'Content-Type':'application/json'});res.end(JSON.stringify({ok:req.url==='/health'}))});
const wss=new WebSocketServer({noServer:true,maxPayload:4096});
const players=new Map();
server.on('upgrade',(req,socket,head)=>{if(req.url!='/world'||req.headers.origin!==ALLOWED_ORIGIN||wss.clients.size>=50){socket.destroy();return}wss.handleUpgrade(req,socket,head,ws=>wss.emit('connection',ws))});
wss.on('connection',ws=>{
 let id=null,busy=false,last=0,alive=true,expires=0;const timeout=setTimeout(()=>ws.close(1008,'Authentication timeout'),10000);
 ws.on('pong',()=>alive=true);ws.check=()=>{if(!alive||id&&Date.now()>expires){ws.terminate();return}alive=false;ws.ping()};
 ws.on('message',async raw=>{try{const m=JSON.parse(raw.toString());if(!id){if(busy||m.type!=='auth'||typeof m.token!=='string')return;busy=true;const {data,error}=await auth.auth.getUser(m.token);if(error||!data.user||ws.readyState!==WebSocket.OPEN){ws.close(1008,'Invalid session');return}id=data.user.id;expires=Date.now()+15*60*1000;clearTimeout(timeout);for(const [other,p] of players)if(p.id===id)other.close(1008,'New session');players.set(ws,{id,name:'Adventurer '+id.slice(0,5),x:0,z:0,yaw:0});ws.send(JSON.stringify({type:'ready',id}));return}
 if(m.type!=='move'||Date.now()-last<90)return;last=Date.now();if(![m.x,m.z,m.yaw].every(Number.isFinite)||Math.abs(m.x)>1200||Math.abs(m.z)>600)return;const p=players.get(ws);if(!p)return;Object.assign(p,{x:m.x,z:m.z,yaw:m.yaw});
 }catch{ws.close(1007,'Invalid message')}});
 ws.on('close',()=>{clearTimeout(timeout);players.delete(ws)});ws.on('error',()=>ws.terminate());
});
setInterval(()=>{const msg=JSON.stringify({type:'snapshot',players:[...players.values()]});for(const ws of players.keys())if(ws.readyState===WebSocket.OPEN&&ws.bufferedAmount<65536)ws.send(msg)},200);
setInterval(()=>{for(const ws of wss.clients)ws.check?.()},30000);
server.listen(Number(PORT),'0.0.0.0');
