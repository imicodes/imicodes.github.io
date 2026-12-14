import { locations } from '../world/catalog';

type Point = [number, number];
function shape(ctx: CanvasRenderingContext2D, color: string, ...points: Point[]) {
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

export function drawPine(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, shade: number) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(size,size);
  shape(ctx,'#23291938',[-2,0],[3,-2],[12,2],[6,4]);
  shape(ctx,'#473b25',[-.7,1],[-.4,-7],[.7,-7],[1,1]);
  for (let i=0;i<3;i++) {
    const tip = -13+i*3, spread = 2+i*.75;
    shape(ctx,shade > .53 ? '#54603a' : '#424e30',[0,tip],[-spread,tip+5],[0,tip+4.3]);
    shape(ctx,'#293820',[0,tip],[spread,tip+5.6],[0,tip+4.3]);
  }
  ctx.restore();
}

function building(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, color: string, roof: string) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(w,w);
  shape(ctx,'#37291460',[0,0],[15,-8],[25,-2],[22,5],[11,10]);
  shape(ctx,'#765035',[0,0],[0,-10],[13,-4],[13,6]);
  shape(ctx,color,[13,6],[13,-4],[25,-11],[25,-2]);
  shape(ctx,'#392f26',[-1,-10],[11,-17],[26,-12],[13,-3]);
  shape(ctx,roof,[-1,-11],[5,-17],[18,-11],[13,-4]);
  shape(ctx,'#8c6647',[5,-17],[13,-22],[26,-12],[18,-11]);
  ctx.strokeStyle = '#2c231d66';
  ctx.lineWidth = .55;
  for (let i=0;i<4;i++) {
    ctx.beginPath();
    ctx.moveTo(.6,-7+i*1.8);
    ctx.lineTo(12.5,-1+i*1.8);
    ctx.stroke();
  }
  shape(ctx,'#372a20',[17,4],[17,-2],[20,-4],[20,2]);
  shape(ctx,'#e6be77',[21,-3],[21,-7],[24,-8.5],[24,-4.5]);
  shape(ctx,'#34281d',[3,-4],[3,-8],[6,-6.5],[6,-2.5]);
  ctx.restore();
}

function field(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save();
  ctx.translate(x,y);
  shape(ctx,'#927139',[0,0],[29,-13],[55,0],[26,15]);
  ctx.lineWidth = 1.45;
  for (let row=0;row<11;row++) {
    ctx.strokeStyle = row%3 === 0 ? '#ba9b53' : '#726330';
    ctx.beginPath();
    ctx.moveTo(3+row*2.18,row*1.17);
    ctx.lineTo(30+row*2.18,-11+row*1.17);
    ctx.stroke();
  }
  ctx.restore();
}

function corral(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save();
  ctx.translate(x,y);
  const outline: Point[] = [[0,0],[25,-12],[51,0],[26,13],[0,0]];
  shape(ctx,'#a48855',...outline);
  ctx.lineWidth = 1.25;
  for (let i=1;i<outline.length;i++) {
    const [ax,ay]=outline[i-1], [bx,by]=outline[i];
    ctx.strokeStyle = i<3 ? '#a27f52' : '#523625';
    for (const h of [3,7]) {
      ctx.beginPath();
      ctx.moveTo(ax,ay-h);
      ctx.lineTo(bx,by-h);
      ctx.stroke();
    }
    for (let n=0;n<=4;n++) {
      const px=ax+(bx-ax)*n/4, py=ay+(by-ay)*n/4;
      ctx.fillStyle='#59412b';
      ctx.fillRect(px-.6,py-9,1.5,9);
    }
  }
  for (const [dx,dy] of [[15,-1],[26,3],[33,-3]]) {
    shape(ctx,'#583929',[dx,dy],[dx+5,dy-4],[dx+9,dy-2],[dx+4,dy+1]);
    ctx.fillStyle='#432b1f';
    ctx.fillRect(dx+1,dy-1,1,4);
    ctx.fillRect(dx+6,dy-2,1,4);
  }
  ctx.restore();
}

export function drawLandmarks(ctx: CanvasRenderingContext2D) {
  for (const {x,y,kind,id} of [...locations].sort((a,b)=>a.y-b.y)) {
    const ground = ctx.createRadialGradient(x,y,2,x,y,38);
    ground.addColorStop(0,'#c5a36eb0');
    ground.addColorStop(1,'#c5a36e00');
    ctx.fillStyle=ground;
    ctx.fillRect(x-38,y-38,76,76);
    if (kind==='post') {
      building(ctx,x-20,y-8,1.12,'#a1774b','#bc935a');
      building(ctx,x+5,y-12,1,'#b28d58','#80604a');
      building(ctx,x-38,y+6,1.02,'#c2ac83','#615e54');
      building(ctx,x-8,y+11,1.12,'#9d6841',id%3===0?'#804838':'#c29459');
      building(ctx,x+17,y+3,.8,'#ad7d46','#9e724c');
    } else if (kind==='farm') {
      field(ctx,x-24,y+9);
      building(ctx,x-14,y+1,1.1,'#af754b','#894639');
      building(ctx,x+5,y-7,.6,'#af8655','#aa8760');
    } else if (kind==='ranch') {
      building(ctx,x-18,y-4,.85,'#9d7950','#977044');
      corral(ctx,x-25,y+7);
    } else if (kind==='mine') {
      shape(ctx,'#6e5d49',[x-27,y+7],[x-15,y-7],[x-8,y-20],[x+6,y-27],[x+19,y-17],[x+27,y+2],[x+10,y+13]);
      shape(ctx,'#b0a083',[x-21,y],[x-8,y-20],[x+6,y-27],[x+19,y-17],[x+12,y-10],[x+4,y-17],[x-4,y-8]);
      shape(ctx,'#3c3329',[x-8,y+5],[x-7,y-7],[x+3,y-12],[x+11,y-5],[x+11,y+8]);
      shape(ctx,'#af8051',[x-9,y+5],[x-9,y-8],[x+3,y-14],[x+12,y-7],[x+10,y-5],[x+3,y-11],[x-6,y-6],[x-6,y+6]);
      shape(ctx,'#9d7b52',[x-3,y+3],[x+1,y+2],[x+15,y+17],[x+11,y+19]);
    } else {
      drawPine(ctx,x-18,y,1.6,1);
      drawPine(ctx,x+11,y-4,1.35,0);
      shape(ctx,'#c5aa76',[x-11,y+8],[x-3,y-7],[x+9,y+2],[x+11,y+10]);
      shape(ctx,'#826549',[x-11,y+8],[x-3,y-7],[x+1,y+8]);
      ctx.fillStyle='#c16b31';
      ctx.fillRect(x+12,y+9,3,3);
    }
  }
}