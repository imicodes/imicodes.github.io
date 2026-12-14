import { drawLandmarks, drawPine } from '../assets/scenery';
import { HEIGHT, WIDTH, locations } from '../world/catalog';

const river = (y: number) => 925 - y * .44 + 80 * Math.sin(y / 111);
const palette = [[211,204,182], [98,108,63], [145,127,100], [125,131,72], [166,110,69], [210,168,107]];
const peaks = [[105,90,250],[603,95,250],[1021,120,290],[1485,276,220],[246,370,235],[410,580,155],[1080,665,208],[1320,903,190],[310,840,170]];
const height = (x: number, y: number) => peaks.reduce((sum,[a,b,r]) =>
  sum + Math.max(0, 1 - Math.hypot(x-a,(y-b)*1.23)/r) ** 2, 0)
  * (.83 + .14 * Math.sin(x / 13 + Math.sin(y / 24)) + .1 * Math.sin((x+y)/20) + .06*Math.sin(x/5-y/9));

export function surveyTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d')!;
  const pixels = ctx.createImageData(WIDTH, HEIGHT);
  let seed = 41832;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let y = 0; y < HEIGHT; y++) {
    for (let x = 0; x < WIDTH; x++) {
      const e = height(x, y);
      const slope = height(x + 3, y + 4) - e;
      const ripple = Math.sin(x/137 + y/83) + Math.cos(x/62 - y/57);
      const north = y + 85*ripple;
      const distance = Math.abs(x - river(y));
      const lake = Math.hypot((x - 795) * .55, (y - 375) * 1.4) + ripple*6;
      const water = distance < 10 + 2*ripple || lake < 55;
      const coast = distance < 16 || lake < 60;
      const blend = Math.max(0, Math.min(1,(north-490)/300 + .22*Math.sin(x/34+y/23)));
      const dry = palette[ripple < -.25 ? 4 : 5];
      const green = palette[north < 390 ? 1 : 3];
      const hue = water ? [52,88,83] : coast ? [175,152,103] : e > .50 && y < 300 ? palette[0] : e > .23 ? palette[2] : null;
      const grain = (random() - .5)*18 + ripple*5 + Math.sin(x/3.1+y/6.8)*2
        + Math.sin(y/12+x/19)*3 + Math.max(-78,Math.min(74,slope*(e>.19?2450:1120)));
      const strata = e > .22 ? Math.sin(e*113+y/15)*7 : 0;
      const i = (y * WIDTH + x) * 4;
      for (let c = 0; c < 3; c++) {
        const ground = green[c] + (dry[c]-green[c])*blend;
        pixels.data[i+c] = (hue?.[c] ?? ground) + grain + strata;
      }
      pixels.data[i+3] = 255;
    }
  }
  ctx.putImageData(pixels, 0, 0);
  const trees: Array<[number,number,number,number]> = [];
  for (let i = 0; i < 9400; i++) {
    const x = random()*WIDTH, y = random()*HEIGHT, size=.38+random()*.55;
    const grove = Math.sin(x/69+y/109)+Math.cos(y/38-x/97)+Math.sin(x/23+y/29)*.38;
    if (Math.abs(x-river(y)) < 23 || Math.hypot((x-795)*.55,(y-375)*1.4) < 63) continue;
    if (grove > .38 && y < 630 && height(x,y) < .24) {
      trees.push([x,y,size,random()]);
    } else {
      ctx.fillStyle = '#53432835';
      ctx.fillRect(x,y,size*3,size);
      ctx.fillStyle = '#ead59b54';
      ctx.fillRect(x-1,y-1,size*2,size);
    }
  }
  trees.sort((a,b)=>a[1]-b[1]);
  for (const [x,y,size,shade] of trees) drawPine(ctx,x,y,size,shade);
  for (const place of locations.filter(item => item.kind === 'post')) {
    for (const neighbor of [locations[place.id+5], locations[place.id+25]]) {
      if (!neighbor || neighbor.region - place.region === 1 && neighbor.region % 5 === 0) continue;
      ctx.beginPath();
      ctx.moveTo(place.x,place.y);
      ctx.quadraticCurveTo((place.x+neighbor.x)/2+12,(place.y+neighbor.y)/2-27,neighbor.x,neighbor.y);
      ctx.strokeStyle = 'rgba(240,215,163,.48)';
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.setLineDash(neighbor.region - place.region === 5 ? [1,4] : []);
      ctx.strokeStyle = 'rgba(69,51,36,.54)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  drawLandmarks(ctx);
  return canvas;
}