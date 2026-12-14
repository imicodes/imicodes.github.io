import { Application, Container, Graphics, Sprite, Texture } from 'pixi.js';
import { surveyTexture } from '../assets/terrain';
import { HEIGHT, WIDTH, home, locations, type Place } from '../world/catalog';

const markerArt = ['grain','horse','ore','post','pine'];
const markerShapes = [
  'M12 21V4m0 11c-5 0-7-3-7-5 4 0 6 2 7 4m0 3c5 0 7-3 7-5-4 0-6 2-7 4m0-6c-4 0-5-2-5-4 3 0 4 1 5 3m0 2c4 0 5-2 5-4-3 0-4 1-5 3',
  'M7 4v10a5 5 0 0010 0V4h4v10a9 9 0 01-18 0V4zm-1 4h1m10 0h1',
  'M5 20L19 6M4 8c4-4 10-4 16-1l2 4M8 4l3 3',
  'M3 11l9-7 9 7v9H3zm7 9v-6h4v6M1 12l11-9 11 9',
  'M12 2L6 10h3l-5 6h7v5h2v-5h7l-5-6h3z',
];
export async function renderMap(host: HTMLElement, choose: (place: Place) => void) {
  const canvas = surveyTexture();
  const terrain = Texture.from(canvas);
  const app = new Application();
  await app.init({ resizeTo: host, preference:'webgl', antialias:true, background:'#3f4231' });
  app.canvas.className = "terrain";
  host.prepend(app.canvas);
  app.canvas.setAttribute('aria-label', 'Illustrated map of the Cinder Basin');
  const map = new Container();
  const route = new Graphics();
  app.stage.addChild(map);
  map.addChild(new Sprite(terrain), route);
  const overview = document.createElement('canvas');
  overview.width = 160;
  overview.height = 100;
  overview.className = 'overview';
  overview.setAttribute('aria-hidden', 'true');
  const overviewContext = overview.getContext('2d')!;
  host.append(overview);
  overview.addEventListener('click', event => {
    const rect = overview.getBoundingClientRect();
    x = (event.clientX - rect.left) / rect.width * WIDTH;
    y = (event.clientY - rect.top) / rect.height * HEIGHT;
    redraw();
  });
  const layer = document.createElement('div');
  layer.className = 'marker-layer';
  host.append(layer);
  const markers = locations.map(place => {
    const button = document.createElement('button');
    button.className = 'pin ' + markerArt[place.id % 5];
    button.title = place.name;
    if (place.kind === 'post') button.dataset.settlement = place.name.replace(' Trading Post','');
    button.setAttribute('aria-label', place.name);
    const path = new Path2D(markerShapes[place.id % 5]);
    const icon = document.createElement('canvas');
    icon.width = icon.height = 24;
    const ctx = icon.getContext('2d')!;
    ctx.strokeStyle = '#fbdeb0';
    ctx.lineWidth = 1.7;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke(path);
    button.append(icon);
    button.onclick = () => choose(place);
    layer.append(button);
    return button;
  });
  let x = locations[home].x, y = locations[home].y, zoom = 1, selected = home, occupied = home;
  let query = '', filter = '';
  let travel: { to: number; start: number; end: number } | undefined;
  const pointer = new Map<number, { x: number; y: number }>();
  const scale = () => Math.max(host.clientWidth/WIDTH,host.clientHeight/HEIGHT) * zoom;
  function redraw() {
    const s = scale();
    const marginX = Math.min(WIDTH/2,host.clientWidth/(2*s));
    x = Math.min(WIDTH-marginX,Math.max(marginX,x));
    const marginY = Math.min(HEIGHT/2,host.clientHeight/(2*s));
    y = Math.min(HEIGHT-marginY,Math.max(marginY,y));
    const ox = host.clientWidth/2 - x*s, oy = host.clientHeight/2 - y*s;
    map.scale.set(s);
    map.position.set(ox,oy);
    overviewContext.drawImage(canvas,0,0,160,100);
    overviewContext.strokeStyle = '#ffedbe';
    overviewContext.lineWidth = 1.5;
    overviewContext.strokeRect(-ox/s/10,-oy/s/10,host.clientWidth/s/10,host.clientHeight/s/10);
    overviewContext.fillStyle = '#fff6dc';
    const player = locations[occupied];
    overviewContext.fillRect(player.x/10-2,player.y/10-2,4,4);
    locations.forEach((place,i) => {
      const left = ox + place.x*s, top = oy + place.y*s;
      const marker = markers[i];
      marker.hidden = left < -16 || top < -16 || left > host.clientWidth+16 || top > host.clientHeight+16
        || !place.name.toLowerCase().includes(query) || (!!filter && place.kind !== filter);
      marker.style.transform = 'translate(' + left + 'px,' + top + 'px) translate(-50%,-50%)';
      marker.classList.toggle('active',i === selected);
      marker.classList.toggle('occupied',i === occupied);
    });
  }
  function drawRoute() {
    const from = locations[occupied], to = locations[travel?.to ?? selected];
    route.clear();
    if (from === to) return;
    route.moveTo(from.x,from.y).lineTo(to.x,to.y).stroke({ color:0xf6d387,width:4,alpha:.88 });
    if (travel) {
      const fraction = Math.min(1, Math.max(0,(Date.now()-travel.start)/Math.max(1,travel.end-travel.start)));
      const px = from.x+(to.x-from.x)*fraction;
      const py = from.y+(to.y-from.y)*fraction;
      const step = Math.sin(fraction * 300) * 2.2;
      route.ellipse(px+2,py+2,6,2.6).fill({color:0x302316,alpha:.5});
      route.moveTo(px-1,py-6).lineTo(px-2-step,py).moveTo(px+1,py-6).lineTo(px+2+step,py)
        .stroke({color:0x342820,width:2});
      route.roundRect(px-3,py-13,6,8,1.4).fill(0x86482c);
      route.circle(px,py-15,2.5).fill(0xe7b77f);
      route.ellipse(px,py-17,4.4,1.1).fill(0x4b3222);
    }
  }
  function changeZoom(factor: number, px = host.clientWidth/2, py = host.clientHeight/2) {
    const original = scale();
    zoom = Math.min(5,Math.max(.72,zoom * factor));
    x += (px-host.clientWidth/2)*(1/original-1/scale());
    y += (py-host.clientHeight/2)*(1/original-1/scale());
    redraw();
  }
  host.addEventListener('wheel', event => {
    if (event.target !== app.canvas && !(event.target as HTMLElement).closest('.marker-layer')) return;
    event.preventDefault();
    const rect = host.getBoundingClientRect();
    changeZoom(Math.exp(-event.deltaY*.001),event.clientX-rect.left,event.clientY-rect.top);
  }, { passive:false });
  app.canvas.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    app.canvas.setPointerCapture(event.pointerId);
    pointer.set(event.pointerId,{x:event.clientX,y:event.clientY});
  });
  app.canvas.addEventListener('pointermove', event => {
    const last = pointer.get(event.pointerId);
    if (!last) return;
    const other = [...pointer].find(([id]) => id !== event.pointerId)?.[1];
    if (other) {
      const oldDistance = Math.hypot(last.x-other.x,last.y-other.y);
      if (oldDistance > 5) {
        const rect = host.getBoundingClientRect();
        changeZoom(Math.hypot(event.clientX-other.x,event.clientY-other.y)/oldDistance,
          (other.x+event.clientX)/2-rect.left,(other.y+event.clientY)/2-rect.top);
      }
    } else {
      x -= (event.clientX-last.x)/scale();
      y -= (event.clientY-last.y)/scale();
    }
    pointer.set(event.pointerId,{x:event.clientX,y:event.clientY});
    redraw();
  });
  for (const event of ['pointerup','pointercancel','lostpointercapture']) {
    app.canvas.addEventListener(event, e => pointer.delete((e as PointerEvent).pointerId));
  }
  new ResizeObserver(redraw).observe(host);
  app.ticker.maxFPS = 30;
  app.ticker.add(() => { if (travel && !matchMedia('(prefers-reduced-motion: reduce)').matches) drawRoute(); });
  redraw();
  return {
    zoom: changeZoom,
    center(place: Place) { x = place.x; y = place.y; redraw(); },
    search(value: string, kind: string) { query = value.toLowerCase(); filter = kind; redraw(); },
    show(place: number, player: number, journey?: typeof travel) {
      selected = place; occupied = player; travel = journey; redraw(); drawRoute();
    },
  };
}