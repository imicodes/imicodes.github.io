import { HEIGHT, WIDTH, locations, regions } from '../world/catalog';

const river = (y: number) => 925 - y * .44 + 80 * Math.sin(y / 111);
const palette = [[198,191,160], [114,126,83], [169,162,127], [144,156,99], [181,122,84], [207,168,107]];
const peaks = [[105,90,250],[603,95,250],[1021,120,290],[1485,276,220],[246,370,235],[410,580,155]];
const height = (x: number, y: number) => peaks.reduce((sum,[a,b,r]) =>
  sum + Math.max(0, 1 - Math.hypot(x-a,(y-b)*1.23)/r) ** 2, 0)
  * (.75 + .15 * Math.sin(x / 14 + Math.sin(y / 28)) + .1 * Math.sin((x+y)/27));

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
      const hue = water ? [63,107,110] : coast ? [207,189,144] : e > .46 && y < 300 ? palette[0]
        : e > .16 ? palette[2] : north < 360 ? palette[1] : north < 720 ? palette[3]
        : ripple < -.25 ? palette[4] : palette[5];
      const grain = (random() - .5)*15 + ripple*6 + Math.min(35, Math.max(-44, slope*1500));
      const contour = e > .09 && e*27 % 1 < .065 ? -11 : 0;
      const i = (y * WIDTH + x) * 4;
      for (let c = 0; c < 3; c++) pixels.data[i+c] = hue[c] + grain + contour;
      pixels.data[i+3] = 255;
    }
  }
  ctx.putImageData(pixels, 0, 0);
  for (let i = 0; i < 3800; i++) {
    const x = random()*WIDTH, y = random()*HEIGHT;
    if (Math.abs(x-river(y)) < 26 || Math.hypot((x-795)*.55,(y-375)*1.4) < 61) continue;
    const h = 3 + random()*9;
    const trees = y < 610 && height(x,y) < .19 && Math.sin(x/68+y/120)+Math.cos(y/33) > .32;
    ctx.fillStyle = trees ? 'rgba(38,61,40,.43)' : 'rgba(76,53,26,.16)';
    ctx.beginPath();
    ctx.moveTo(x-h*.49,y);
    ctx.lineTo(x-h*.22,y-h*.43);
    ctx.lineTo(x-h*.34,y-h*.43);
    ctx.lineTo(x,y-h);
    ctx.lineTo(x+h*.33,y-h*.41);
    ctx.lineTo(x+h*.19,y-h*.41);
    ctx.lineTo(x+h*.43,y);
    ctx.fill();
    if (trees) {
      ctx.fillStyle = 'rgba(201,209,143,.28)';
      ctx.fillRect(x-1,y-h*.67,1,h*.63);
    }
  }
  for (const place of locations.filter(item => item.kind === 'post')) {
    for (const neighbor of [locations[place.id+5], locations[place.id+25]]) {
      if (!neighbor || neighbor.region - place.region === 1 && neighbor.region % 5 === 0) continue;
      ctx.beginPath();
      ctx.moveTo(place.x,place.y);
      ctx.quadraticCurveTo((place.x+neighbor.x)/2+12,(place.y+neighbor.y)/2-27,neighbor.x,neighbor.y);
      ctx.strokeStyle = 'rgba(240,215,163,.48)';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.setLineDash([4,5]);
      ctx.strokeStyle = 'rgba(69,51,36,.54)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  ctx.font = 'italic bold 21px Georgia';
  ctx.textAlign = 'center';
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(225,210,163,.76)';
  ctx.fillStyle = '#352d22';
  regions.forEach(([name], index) => {
    const x = 160 + index % 5 * 320;
    const y = 135 + Math.floor(index / 5)*250;
    ctx.strokeText(name,x,y);
    ctx.fillText(name,x,y);
  });
  return canvas;
}