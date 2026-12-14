import { Application, Container, Graphics, Rectangle, Sprite, Texture } from 'pixi.js';
import landscape from '../assets/basin.webp';
import atlas from '../assets/places.webp';
import { HEIGHT, WIDTH, home, locations, type Place } from '../world/catalog';

type Journey = { to: number; start: number; end: number };
type Point = { x: number; y: number };
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

async function loadImage(url: string) {
  const image = new Image();
  image.src = url;
  await image.decode();
  return image;
}

function spriteAtlas(image: HTMLImageElement) {
  // Soft translucent atlas gutters should disappear against dark or sunlit ground.
  const buffer = document.createElement('canvas');
  buffer.width = image.width;
  buffer.height = image.height;
  const context = buffer.getContext('2d')!;
  context.drawImage(image, 0, 0);
  const pixels = context.getImageData(0,0,buffer.width,buffer.height);
  for (let i=3; i<pixels.data.length; i+=4) pixels.data[i] = (pixels.data[i]-36) * 1.2;
  context.putImageData(pixels,0,0);
  const source = Texture.from(buffer).source;
  source.autoGenerateMipmaps = true;
  const width = image.width / 4, height = image.height / 4;
  // Leave the transparent gutter out of each frame to prevent texture bleed.
  return Array.from({ length: 16 }, (_, i) => new Texture({
    source, frame: new Rectangle(i % 4 * width + 3, Math.floor(i / 4) * height + 2, width - 6, height - 4),
  }));
}

function spriteIndex(place: Place) {
  const { kind, region } = place;
  if (kind === 'post') return region % 4;
  if (kind === 'farm') return 4 + region % 4;
  if (kind === 'ranch') return 8 + region % 2;
  if (kind === 'mine') return 10 + region % 2;
  return 12 + region % 2;
}

function scenery(place: Place, frames: Texture[], choose: (place: Place) => void) {
  const town = place.kind === 'post';
  const building = new Sprite(frames[spriteIndex(place)]);
  building.anchor.set(.5, .55);
  building.position.set(place.x, place.y);
  const button = document.createElement('button');
  button.className = 'pin ' + place.kind;
  button.setAttribute('aria-label', place.name);
  const label = document.createElement('span');
  label.textContent = town ? place.name.replace(' Trading Post','') : place.label;
  button.append(label);
  button.title = place.name + ' · ' + place.jobs.join(' / ');
  button.onclick = () => choose(place);
  return { place, building, button, width: town ? 71 : place.kind === 'wilds' ? 37 : 48 };
}

export async function renderMap(host: HTMLElement, choose: (place: Place) => void, dismiss:()=>void) {
  const wheel = host.querySelector<HTMLElement>('#wheel')!;
  const app = new Application();
  const [background, sheet] = await Promise.all([
    loadImage(landscape), loadImage(atlas),
    app.init({ resizeTo: host, preference:'webgl', antialias:false, background:'#75633f',
      resolution: Math.min(1.5, devicePixelRatio), autoDensity: true }),
  ]);
  app.canvas.className = 'terrain';
  app.canvas.setAttribute('aria-label', 'The Cinder Basin territory');
  const terrain = new Sprite(Texture.from(background));
  terrain.width = WIDTH;
  terrain.height = HEIGHT;
  const map = new Container();
  const route = new Graphics();
  const frames = spriteAtlas(sheet);
  const rider = new Sprite(frames[14]);
  const wagon = new Sprite(frames[15]);
  rider.anchor.set(.5,.88);
  wagon.anchor.set(.5,.85);
  wagon.scale.set(.083);
  const entries = locations.map(place => scenery(place,frames,choose));
  const layer = document.createElement('div');
  layer.className = 'marker-layer';
  layer.append(...entries.map(entry=>entry.button));
  app.stage.addChild(map);
  map.addChild(terrain,route,wagon);
  for (const entry of entries) map.addChild(entry.building);
  map.addChild(rider);

  const overview = document.querySelector<HTMLCanvasElement>('#overview')!;
  const ctx = overview.getContext('2d')!;
  ctx.scale(overview.width / WIDTH, overview.height / HEIGHT);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let x = locations[home].x, y = locations[home].y;
  let zoom = Math.max(1.38, Math.min(2.95,host.clientWidth / 850));
  let selected: number | undefined, occupied = home, objective: number | undefined;
  let query = '', filter = '', travel: Journey | undefined;
  let scale = 1;
  const pointer = new Map<number, Point>();
  let movingUntil = 0;

  function minimap() {
    ctx.drawImage(background,0,0,WIDTH,HEIGHT);
    for (const {place} of entries) {
      if (place.kind !== 'post') continue;
      ctx.fillStyle = '#402615';
      ctx.fillRect(place.x-18,place.y-18,36,36);
      ctx.fillStyle = '#ffdd95';
      ctx.fillRect(place.x-10,place.y-10,20,20);
    }
    const player = locations[occupied];
    ctx.fillStyle = '#fffef2';
    ctx.beginPath();
    ctx.arc(player.x,player.y,30,0,2*Math.PI);
    ctx.fill();
    ctx.strokeStyle = '#ffefbd';
    ctx.lineWidth = 12;
    ctx.strokeRect(-map.x/scale,-map.y/scale,host.clientWidth/scale,host.clientHeight/scale);
  }
  function actors() {
    const from = locations[occupied];
    const to = locations[travel?.to ?? occupied];
    const t = travel ? clamp((Date.now()-travel.start)/(travel.end-travel.start),0,1) : 0;
    const direction = to.x < from.x ? -1 : 1;
    rider.position.set(mix(from.x,to.x,t) + 25, mix(from.y,to.y,t) + 21);
    rider.scale.set(direction * .092,.092);
    // The southern mail wagon follows the switchback on the painted road.
    const phase = motion.matches ? .4 : (Date.now() % 94000) / 94000;
    const u = 1 - Math.abs(2 * phase - 1);
    const road = [[190,533],[236,525],[303,507],[323,467],[386,432]];
    const index = Math.min(3,Math.floor(u*4));
    const [a,b] = [road[index],road[index+1]];
    wagon.position.set(mix(a[0],b[0],u*4-index)*1.6,mix(a[1],b[1],u*4-index)*1.6);
    wagon.scale.x = phase > .5 ? -.083 : .083;
  }
  function drawRoute() {
    route.clear();
    const target = travel?.to ?? selected;
    if (target === undefined || target === occupied) return;
    const from = locations[occupied], to = locations[target];
    const steps = Math.ceil(Math.hypot(to.x-from.x,to.y-from.y)/5);
    for (let i=0;i<steps;i++) {
      route.moveTo(mix(from.x,to.x,i/steps),mix(from.y,to.y,i/steps))
        .lineTo(mix(from.x,to.x,(i+.58)/steps),mix(from.y,to.y,(i+.58)/steps));
    }
    route.stroke({color:0x492512,width:2.7,cap:'round'})
      .stroke({color:0xffdd85,width:1.4,cap:'round'});
  }
  function redraw() {
    movingUntil = performance.now() + 220;
    app.ticker.maxFPS = 45;
    const w = host.clientWidth, h = host.clientHeight;
    scale = Math.max(w/WIDTH,h/HEIGHT,zoom);
    x = clamp(x,w/(2*scale),WIDTH-w/(2*scale));
    y = clamp(y,h/(2*scale),HEIGHT-h/(2*scale));
    map.scale.set(scale);
    map.position.set(w/2-x*scale,h/2-y*scale);
    let detached = false;
    if (selected !== undefined) {
      const site = locations[selected];
      const side = w>=700;
      const minY = side ? 142 : Math.min(285,Math.max(135,h-495));
      const maxY = h-(side ? (h>540?245:164) : 495);
      const cx = !side ? w/2 : clamp(map.x+site.x*scale,145,w-145);
      const cy = clamp(map.y+site.y*scale,minY,Math.max(minY,maxY));
      // A small increase in scale can keep the actual landmark inside the ring on narrow screens.
      const required = Math.max(cx/site.x,(w-cx)/(WIDTH-site.x),cy/site.y,(h-cy)/(HEIGHT-site.y));
      if (required>scale && required<=scale*1.2 && required<=6) {
        scale=required;
        map.scale.set(scale);
      }
      // Pan only as far as necessary to make room for the complete ring.
      x=clamp(site.x+(w/2-cx)/scale,w/(2*scale),WIDTH-w/(2*scale));
      y=clamp(site.y+(h/2-cy)/scale,h/(2*scale),HEIGHT-h/(2*scale));
      map.position.set(w/2-x*scale,h/2-y*scale);
      wheel.style.left=cx+'px';
      wheel.style.top=cy+'px';
      wheel.classList.toggle('flip',cx>w/2);
      detached=Math.hypot(cx-map.x-site.x*scale,cy-map.y-site.y*scale)>25;
      wheel.classList.toggle('offset',detached);
      const tile=spriteIndex(site);
      wheel.style.setProperty('--site', (tile%4)*100/3+'% '+Math.floor(tile/4)*100/3+'%');
    }
    rider.visible = !detached || occupied!==selected || !!travel;
    minimap();
    for (const {place,building,button,width} of entries) {
      const left = map.x + place.x*scale, top = map.y + place.y*scale;
      const size = clamp(width * scale,42,width * 5);
      const visible = left > -size && left < w + size && top > -size && top < h + size;
      // For outermost sites the hub supplies the only drawing of the selected building.
      building.visible = visible && !(detached && place.id===selected);
      const matches = (!filter || place.kind === filter) && (place.name+' '+place.jobs.join(' ')).toLowerCase().includes(query);
      button.hidden = !visible || !matches;
      if (!visible) continue;
      building.scale.set(size / scale / building.texture.width);
      building.alpha = matches ? 1 : .32;
      button.style.width = size + 'px';
      button.style.height = Math.max(40,size*.67) + 'px';
      button.style.transform = 'translate(' + left + 'px,' + top + 'px) translate(-50%,-50%)';
      button.classList.toggle('active', place.id === selected);
      button.classList.toggle('occupied', place.id === occupied);
      button.classList.toggle('objective', place.id === objective);
      button.classList.toggle('compact', scale < 1.16);
    }
  }
  function center(place: Point) {
    x = place.x;
    y = place.y;
    redraw();
  }
  function changeZoom(factor: number, px = host.clientWidth/2, py = host.clientHeight/2) {
    const min = Math.max(host.clientWidth/WIDTH,host.clientHeight/HEIGHT,.86);
    zoom = clamp(scale * factor,min,Math.max(6,min));
    x += (px-host.clientWidth/2)*(1/scale-1/zoom);
    y += (py-host.clientHeight/2)*(1/scale-1/zoom);
    redraw();
  }
  overview.onclick = event => {
    const rect = overview.getBoundingClientRect();
    center({x: (event.clientX - rect.left) / rect.width * WIDTH,
      y: (event.clientY - rect.top) / rect.height * HEIGHT});
  };
  host.addEventListener('wheel', event => {
    if (event.target !== app.canvas && !(event.target as HTMLElement).closest('.marker-layer')) return;
    event.preventDefault();
    const rect = host.getBoundingClientRect();
    changeZoom(Math.exp(-event.deltaY*.0015),event.clientX-rect.left,event.clientY-rect.top);
  }, { passive:false });

  // A press on a building can become a drag. Capture only after movement to preserve clicks.
  const origins = new Map<number, Point>();
  host.addEventListener('pointerdown', event => {
    if (event.button !== 0 || (event.target !== app.canvas && !(event.target as HTMLElement).closest('.pin'))) return;
    const point = {x:event.clientX,y:event.clientY};
    pointer.set(event.pointerId,point);
    origins.set(event.pointerId,point);
    if (pointer.size > 1) for (const id of pointer.keys()) host.setPointerCapture(id);
  });
  host.addEventListener('pointermove', event => {
    const id = event.pointerId, last = pointer.get(id), start = origins.get(id);
    if (!last || !start) return;
    if (!host.hasPointerCapture(id)) {
      if (Math.hypot(event.clientX-start.x,event.clientY-start.y)<5) return;
      host.setPointerCapture(id);
    }
    if (selected!==undefined) dismiss();
    const other = [...pointer].find(([key])=>key!==id)?.[1];
    if (other) {
      const oldDistance = Math.hypot(last.x-other.x,last.y-other.y);
      if (oldDistance > 5) {
        const rect = host.getBoundingClientRect();
        changeZoom(Math.hypot(event.clientX-other.x,event.clientY-other.y)/oldDistance,
          (other.x+event.clientX)/2-rect.left,(other.y+event.clientY)/2-rect.top);
      }
    } else {
      x -= (event.clientX-last.x)/scale;
      y -= (event.clientY-last.y)/scale;
      redraw();
    }
    pointer.set(id,{x:event.clientX,y:event.clientY});
  });
  const release = (event: PointerEvent) => {
    pointer.delete(event.pointerId);
    origins.delete(event.pointerId);
  };
  window.addEventListener('pointerup',release);
  window.addEventListener('pointercancel',release);
  new ResizeObserver(redraw).observe(host);
  // Camera gestures benefit from fast frames. Idle scenery only moves a few pixels per second.
  app.ticker.minFPS = 1;
  app.ticker.add(() => {
    if (performance.now() > movingUntil && app.ticker.maxFPS > 20) app.ticker.maxFPS = travel ? 18 : 5;
    actors();
  });
  actors();
  redraw();
  app.render();
  host.prepend(app.canvas,layer);
  return {
    zoom: changeZoom, center,
    follow() { center(rider.position); },
    search(value: string, kind: string) { query = value.toLowerCase(); filter = kind; redraw(); },
    show(place: number | undefined, player: number, goal?: number, journey?: Journey) {
      selected = place;
      occupied = player;
      travel = journey;
      objective = goal;
      actors();
      redraw();
      drawRoute();
    },
  };
}
