import * as T from 'three';
import { createShipViewer } from './ship-viewer.js?v=0.6.12';
import { hull as loadHull, releaseHull, place } from './assets.js';
import { stationRoom } from './station-scenes.js?v=0.6.11';
import { aimHangar, enclosedHangar } from './hangar.js?v=0.6.11';
const host = document.getElementById('space3d'),
  status = document.getElementById('rendererStatus');
try {
  const mobile = matchMedia('(max-width:1049px) and (pointer:coarse)').matches;
  const renderer = new T.WebGLRenderer({ antialias: !mobile, alpha: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.25 : 1.75));
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;
  host.append(renderer.domElement);
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(48, 1, 0.1, 3000);
  const stationScene = new T.Scene();
  stationScene.name = 'Frontier station interior';
  scene.name = 'Frontier exterior';
  stationScene.background = new T.Color(0x141e2a);
  stationScene.add(new T.HemisphereLight(0xc1ddff, 0x4e5860, 1.8));
  scene.background = new T.Color(0x030711);
  scene.add(new T.AmbientLight(0x829fc9, 1.1));
  let sun = new T.DirectionalLight(0xffe4c0, 3.4);
  sun.position.set(-30, 25, 18);
  scene.add(sun);
  let rim = new T.DirectionalLight(0x459dff, 2.5);
  rim.position.set(20, -10, -15);
  scene.add(rim);
  let seed = 543;
  function rnd() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  const starGeo = new T.BufferGeometry(),
    pos = [],
    colors = [];
  for (let i = 0; i < (mobile ? 2500 : 6500); i++) {
    let a = rnd() * Math.PI * 2,
      b = Math.acos(2 * rnd() - 1),
      r = 450 + rnd() * 400;
    pos.push(r * Math.sin(b) * Math.cos(a), r * Math.cos(b), r * Math.sin(b) * Math.sin(a));
    let c = 0.4 + rnd() * 0.6;
    colors.push(c * 0.85, c * 0.94, c);
  }
  starGeo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  starGeo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  const stars = new T.Points(
    starGeo,
    new T.PointsMaterial({ size: 1.2, vertexColors: true, sizeAttenuation: false }),
  );
  scene.add(stars);
  const nebulaCanvas = document.createElement('canvas');
  nebulaCanvas.width = 512;
  nebulaCanvas.height = 256;
  const nx = nebulaCanvas.getContext('2d');
  for (let i = 0; i < 65; i++) {
    let x = rnd() * 512,
      y = 70 + rnd() * 116,
      r = 20 + rnd() * 85,
      g = nx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, i % 3 === 0 ? 'rgba(116,74,174,.10)' : 'rgba(42,102,155,.09)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    nx.fillStyle = g;
    nx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const nebulaTex = new T.CanvasTexture(nebulaCanvas);
  nebulaTex.colorSpace = T.SRGBColorSpace;
  const nebula = new T.Group();
  for (let i = 0; i < 5; i++) {
    let sprite = new T.Sprite(
      new T.SpriteMaterial({ map: nebulaTex, transparent: true, opacity: 0.65, depthWrite: false }),
    );
    let a = (i * Math.PI * 2) / 5;
    sprite.position.set(Math.sin(a) * 280, 35 + Math.sin(i) * 75, Math.cos(a) * 280);
    sprite.scale.set(260, 130, 1);
    nebula.add(sprite);
  }
  scene.add(nebula);
  function texture(kind = 0, cloud = false) {
    const c = document.createElement('canvas');
    c.width = mobile ? 512 : 1024;
    c.height = c.width / 2;
    const x = c.getContext('2d'),
      w = c.width,
      h = c.height,
      img = x.createImageData(w, h);
    const palettes = [
      [18, 51, 83, 101, 130, 91],
      [65, 36, 28, 190, 115, 66],
      [19, 48, 58, 99, 174, 161],
      [48, 37, 77, 147, 115, 186],
      [75, 49, 25, 204, 169, 105],
      [22, 30, 48, 126, 149, 176],
      [32, 65, 91, 180, 212, 223],
    ];
    let p = palettes[kind % 7];
    for (let y = 0; y < h; y++)
      for (let a = 0; a < w; a++) {
        let u = (a / w) * Math.PI * 2,
          v = (y / h) * Math.PI,
          xx = Math.cos(u) * Math.sin(v),
          zz = Math.sin(u) * Math.sin(v),
          yy = Math.cos(v),
          f =
            Math.sin(xx * 7 + yy * 4 + Math.sin(zz * 5) * 2) +
            Math.sin(zz * 11 - yy * 7 + Math.cos(xx * 8)) +
            Math.sin(xx * 19 + zz * 13) * 0.35 +
            Math.sin(yy * 39 + zz * 29) * 0.12;
        let j = (y * w + a) * 4;
        if (cloud) {
          let alpha = Math.max(0, Math.min(1, (f - 0.5) * 0.8));
          img.data.set([225, 237, 250, Math.round(alpha * 135)], j);
        } else {
          let land = Math.max(0, Math.min(1, (f + 0.3) * 0.65)),
            ice = Math.pow(Math.abs(yy), 18) * 0.7,
            grain = Math.sin(a * 13.17 + y * 71.7) * 5;
          for (let k = 0; k < 3; k++)
            img.data[j + k] = Math.max(
              0,
              Math.min(255, (p[k] * (1 - land) + p[k + 3] * land) * (1 - ice) + 230 * ice + grain),
            );
          img.data[j + 3] = 255;
        }
      }
    x.putImageData(img, 0, 0);
    let tex = new T.CanvasTexture(c);
    tex.colorSpace = T.SRGBColorSpace;
    return tex;
  }
  const surfaceNames = [
    'earth_daymap',
    'mars',
    'neptune',
    'jupiter',
    'saturn',
    'venus_surface',
    'mercury',
  ];
  const imageLoader = new T.TextureLoader();
  const planetTextures = new Map();
  function imageTexture(name, onLoad) {
    const map = imageLoader.load('assets/textures/' + name + '.webp', onLoad, undefined, (error) =>
      console.warn('Frontier texture unavailable', name, error),
    );
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), mobile ? 2 : 8);
    return map;
  }
  function setSurface(planet, index) {
    const name = surfaceNames[index % surfaceNames.length];
    if (!planetTextures.has(name)) {
      planetTextures.set(
        name,
        imageTexture(name, (map) => {
          if (surfaceNames[lastPlanet % surfaceNames.length] === name) {
            planet.material.map = map;
            planet.material.needsUpdate = true;
          }
        }),
      );
    }
    const cached = planetTextures.get(name);
    if (cached.image?.complete) {
      planet.material.map = cached;
      planet.material.needsUpdate = true;
    }
  }
  const sky = new T.Mesh(
    new T.SphereGeometry(700, 32, 20),
    new T.MeshBasicMaterial({
      map: imageTexture('stars_milky_way'),
      color: 0x516289,
      side: T.BackSide,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  sky.rotation.set(0.12, 0.6, -0.46);
  scene.add(sky);
  const planet = new T.Mesh(
    new T.SphereGeometry(13, 64, 48),
    new T.MeshStandardMaterial({ map: texture(0), roughness: 0.86 }),
  );
  planet.position.set(23, -4, -30);
  scene.add(planet);
  const atmosphere = new T.Mesh(
    new T.SphereGeometry(13.35, 48, 32),
    new T.ShaderMaterial({
      transparent: true,
      side: T.BackSide,
      depthWrite: false,
      uniforms: {},
      vertexShader:
        'varying vec3 n; varying vec3 v; void main(){n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
      fragmentShader:
        'varying vec3 n; varying vec3 v; void main(){float a=pow(1.-abs(dot(n,v)),2.5);gl_FragColor=vec4(.2,.55,1.,a*.65);}',
    }),
  );
  planet.add(atmosphere);
  const clouds = new T.Mesh(
    new T.SphereGeometry(13.12, 48, 32),
    new T.MeshStandardMaterial({
      map: texture(0, true),
      transparent: true,
      depthWrite: false,
      roughness: 1,
      opacity: 0.8,
    }),
  );
  planet.add(clouds);
  let lastPlanet = -1;
  const metal = new T.MeshStandardMaterial({ color: 0x8496a5, metalness: 0.65, roughness: 0.38 }),
    dark = new T.MeshStandardMaterial({ color: 0x26394a, metalness: 0.5, roughness: 0.45 }),
    light = new T.MeshStandardMaterial({ color: 0x62dfff, emissive: 0x32aaff, emissiveIntensity: 3 });
  function box(g, w, h, d, x, y, z, m = metal) {
    let o = new T.Mesh(new T.BoxGeometry(w, h, d), m);
    o.position.set(x, y, z);
    g.add(o);
    return o;
  }
  function shipModel(type, enemy = false, background = false) {
    const g = new T.Group(),
      palette = { Shuttle: 0x9ab8ce, Prospector: 0xdca33d, Sentinel: 0x873b48, Leviathan: 0x687b99 },
      paint = new T.MeshStandardMaterial({
        color: palette[type] || palette.Shuttle,
        metalness: 0.65,
        roughness: 0.38,
      }),
      glow = new T.MeshStandardMaterial({
        color: enemy
          ? 0xff7044
          : type === 'Prospector'
            ? 0xffc45c
            : type === 'Sentinel'
              ? 0xff5468
              : 0x65dfff,
        emissive: enemy
          ? 0xff3300
          : type === 'Prospector'
            ? 0xff8800
            : type === 'Sentinel'
              ? 0xff2244
              : 0x2299ff,
        emissiveIntensity: 2.5,
      });
    g.userData.ownedMaterials = [paint, glow];
    g.userData.plumes = [];
    function hull(w, h, d, x, y, z) {
      return box(g, w, h, d, x, y, z, paint);
    }
    function wedge(w, h, d, x, y, z) {
      const shape = new T.Shape();
      shape.moveTo(-w / 2, d / 2);
      shape.lineTo(w / 2, d / 2);
      shape.lineTo(w * 0.25, -d * 0.18);
      shape.lineTo(0, -d / 2);
      shape.lineTo(-w * 0.25, -d * 0.18);
      shape.closePath();
      const geo = new T.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false });
      geo.rotateX(Math.PI / 2);
      geo.translate(0, h / 2, 0);
      const mesh = new T.Mesh(geo, paint);
      mesh.position.set(x, y, z);
      g.add(mesh);
      return mesh;
    }
    function exhaust(x, y, z, radius) {
      const length = Math.max(0.65, radius * 5.5);
      const geometry = new T.ConeGeometry(radius, length, 12);
      geometry.translate(0, length / 2, 0);
      const plume = new T.Mesh(
        geometry,
        new T.MeshBasicMaterial({
          color: enemy ? 0xff7644 : 0x6ce3ff,
          transparent: true,
          opacity: 0.66,
          depthWrite: false,
          blending: T.AdditiveBlending,
        }),
      );
      plume.rotation.x = Math.PI / 2;
      plume.position.set(x, y, z);
      g.add(plume);
      g.userData.plumes.push(plume);
      g.userData.ownedMaterials.push(plume.material);
    }
    function engine(x, y, z, r) {
      const nozzle = new T.Mesh(new T.CylinderGeometry(r * 0.8, r, 1, 12), dark);
      nozzle.rotation.x = Math.PI / 2;
      nozzle.position.set(x, y, z);
      g.add(nozzle);
      exhaust(x, y, z + 0.49, r * 0.69);
    }
    const variants = {
      Frigate: [2.4, 0.7, 4.8, 1, 0x8eaac2],
      Destroyer: [3.8, 0.8, 6.5, 2, 0xa9b5c9],
      'Industrial Hauler': [5, 2, 7, 3, 0xc5a26a],
      Cruiser: [5.8, 1.1, 7.5, 2, 0x7495bd],
      'Mining Barge': [6, 1.7, 5.8, 3, 0xd0a14c],
      Battleship: [6.2, 1.7, 9, 3, 0x9d7680],
      Orca: [7, 2.2, 8, 4, 0xbda36c],
      Dreadnought: [7.2, 2.3, 11, 4, 0x667d9b],
      Titan: [9, 2.8, 13, 5, 0x9176d9],
    };
    if (variants[type]) {
      let [w, h, d, count, col] = variants[type];
      paint.color.setHex(col);
      wedge(w, h, d, 0, 0, 0);
      hull(w * 0.42, h * 0.7, d * 0.6, 0, h * 0.65, 0);
      for (let side of [-1, 1]) {
        for (let j = 0; j < count; j++) {
          let z = -d * 0.32 + (j * d * 0.64) / Math.max(1, count - 1);
          hull(w * 0.19, h * 0.65, d * 0.16, side * w * 0.39, 0, z);
          box(g, 0.16, 0.15, d * 0.09, side * w * 0.48, h * 0.2, z, glow);
        }
        engine(side * w * 0.27, 0, d * 0.45, Math.min(0.85, w * 0.12));
      }
    } else if (type === 'Prospector') {
      hull(2.3, 1.3, 5, 0, 0, 0);
      hull(1.5, 0.8, 1.8, 0, 0.7, -1.4);
      box(g, 1.2, 0.18, 0.8, 0, 1.15, -1.6, glow);
      for (const side of [-1, 1]) {
        hull(1.5, 1.5, 4, side * 2, 0, 0.4);
        for (let i = 0; i < 4; i++) box(g, 1.6, 1.55, 0.12, side * 2, 0, -1 + i * 0.9, dark);
        hull(0.6, 0.5, 2, side * 1.7, -0.3, -2.5);
        box(g, 0.45, 0.45, 0.4, side * 1.7, -0.3, -3.5, glow);
        engine(side * 2, 0, 2.7, 0.6);
      }
    } else if (type === 'Sentinel') {
      wedge(6.8, 0.45, 5.8, 0, 0, 0);
      wedge(1.6, 0.9, 6.4, 0, 0.4, -0.3);
      box(g, 0.7, 0.25, 1.2, 0, 0.98, -1.2, glow);
      for (const side of [-1, 1]) {
        let wing = hull(2.8, 0.2, 1.6, side * 2.1, 0, 0.7);
        wing.rotation.y = side * 0.48;
        hull(0.45, 0.5, 3, side * 2.65, 0.15, -0.4);
        box(g, 0.22, 0.22, 1.4, side * 2.65, 0.15, -2.2, dark);
        engine(side * 1.2, 0, 2.5, 0.5);
      }
    } else if (type === 'Leviathan') {
      wedge(5.2, 1.4, 10, 0, 0, 0);
      hull(3.6, 1.3, 6, 0, 0.8, 1);
      hull(2.2, 1, 2, 0, 1.8, 0.2);
      box(g, 1.8, 0.2, 0.5, 0, 2.35, -0.45, glow);
      for (const side of [-1, 1]) {
        hull(1.4, 1.5, 6, side * 2.6, 0, 1);
        for (let i = 0; i < 5; i++) {
          hull(1.5, 0.35, 0.8, side * 2.6, 0.9, -1 + i * 1.15);
          box(g, 0.12, 0.18, 0.5, side * 3.34, 0.2, -1 + i * 1.15, glow);
        }
        engine(side * 2.6, 0, 4.2, 0.65);
        engine(side * 0.9, 0, 4.8, 0.75);
      }
    } else {
      wedge(2.8, 0.65, 4.4, 0, 0, 0);
      wedge(1.4, 0.55, 2.4, 0, 0.5, -0.6);
      box(g, 0.85, 0.2, 0.85, 0, 0.84, -0.9, glow);
      for (const side of [-1, 1]) {
        let wing = hull(1.4, 0.15, 1.3, side * 1.25, -0.1, 0.65);
        wing.rotation.y = side * 0.35;
        engine(side * 0.75, 0, 2.05, 0.32);
      }
    }
    if (enemy) g.rotation.y = Math.PI;
    loadHull(g, type, enemy, background, exhaust);
    return g;
  }
  let ship = shipModel('Shuttle');
  scene.add(ship);
  const shipViewer = createShipViewer(renderer, shipModel, releaseHull);
  document.getElementById('shipViewer').addEventListener('close', () => {
    if (!window.frontier3D) return;
    host.append(renderer.domElement);
    resize();
  });
  let current = 'Shuttle';
  let inspectionHull;
  let inspectedType;
  let enemyType = 'Sentinel',
    enemy = shipModel(enemyType, true);
  enemy.position.set(8, 1, -7);
  scene.add(enemy);
  const station = new T.Group();
  let ring = new T.Mesh(new T.TorusGeometry(5, 0.45, 12, 64), metal);
  ring.rotation.x = Math.PI / 2;
  station.add(ring);
  let core = new T.Mesh(new T.CylinderGeometry(1.1, 1.6, 9, 8), dark);
  station.add(core);
  for (let i = 0; i < 8; i++) {
    let a = (i * Math.PI) / 4;
    let b = box(station, 4, 0.55, 0.8, Math.cos(a) * 2.6, 0, Math.sin(a) * 2.6);
    b.rotation.y = -a;
    box(station, 0.6, 0.6, 0.6, Math.cos(a) * 5, 0, Math.sin(a) * 5, light);
  }
  station.position.set(9, 1, -8);
  scene.add(station);
  const stationDetail = new T.Group();
  station.add(stationDetail);
  for (let i = 0; i < 12; i++) {
    let a = (i * Math.PI) / 6,
      x = Math.cos(a) * 5.5,
      z = Math.sin(a) * 5.5;
    let pod = box(stationDetail, 1.8, 1.1, 2.4, x, 0, z);
    pod.rotation.y = -a;
    for (let j = 0; j < 3; j++)
      box(
        stationDetail,
        0.16,
        0.13,
        0.25,
        x + Math.cos(a) * 0.9,
        0.25 + j * 0.22,
        z + Math.sin(a) * 0.9,
        light,
      );
  }
  for (let side of [-1, 1]) {
    let panel = box(stationDetail, 5, 0.12, 2.4, side * 8, 2, 0, dark);
    for (let j = 0; j < 8; j++)
      box(stationDetail, 0.48, 0.15, 2.1, side * 8 - 2 + j * 0.55, 2, 0, metal);
  }
  const traffic = new T.Group();
  for (let i = 0; i < (mobile ? 3 : 7); i++) {
    let craft = shipModel(i % 2 ? 'Shuttle' : 'Prospector', false, true);
    craft.scale.setScalar(0.24);
    traffic.add(craft);
  }
  scene.add(traffic);
  const interior = new T.Group();
  stationScene.add(interior);
  function dressQuarters(room) {
    const deck = new T.Mesh(new T.CylinderGeometry(11, 11, 0.45, 28), metal);
    deck.position.set(4, -2.75, 1.6);
    room.add(deck);
    const stage = new T.Mesh(new T.CylinderGeometry(4.7, 4.7, 0.16, 32), dark);
    stage.position.set(4, -2.47, 1.6);
    room.add(stage);
    const strip = new T.Mesh(new T.TorusGeometry(4.66, 0.035, 6, 72), light);
    strip.rotation.x = Math.PI / 2;
    strip.position.set(4, -2.38, 1.6);
    room.add(strip);
    const frame = new T.Group();
    frame.rotation.y = -0.36;
    frame.position.set(9, 0, -7);
    room.add(frame);
    for (const x of [-8.6, 8.6]) {
      box(frame, 0.46, 8, 0.5, x, 1.25, 0, dark);
      box(frame, 0.06, 7, 0.04, x * 0.97, 1.25, 0.28, light);
    }
    for (const y of [-2.58, 4.95]) {
      box(frame, 17.8, 0.5, 0.7, 0, y, 0, dark);
      box(frame, 16, 0.05, 0.08, 0, y + (y < 0 ? 0.33 : -0.33), 0.41, light);
    }
    const glass = new T.Mesh(
      new T.PlaneGeometry(17, 7.5),
      new T.MeshBasicMaterial({
        color: 0x5caade,
        transparent: true,
        opacity: 0.065,
        depthWrite: false,
        side: T.DoubleSide,
      }),
    );
    glass.position.y = 1.2;
    frame.add(glass);
  }
  const roomSets = new Map();
  const flightLook = new T.Vector3(2, 0, -2);
  const ambientLook = flightLook.clone();
  const ambientPoses = [
    { yaw: 0.45, pitch: 0.27, distance: 21, look: flightLook },
    { yaw: -0.43, pitch: 0.32, distance: 28, look: new T.Vector3(8, 1, -7) },
    { yaw: 0.83, pitch: 0.2, distance: 35, portraitDistance: 48, look: new T.Vector3(23, -4, -30) },
    { yaw: 0.73, pitch: 0.17, distance: 25, look: new T.Vector3(10, 0, -12) },
  ];
  let flightCamera = null;
  const menuCanvas = document.getElementById('menuFlight'),
    menuArt = menuCanvas.parentElement;
  let detailedStation = false;
  const stationFallback = [...station.children];
  place(station, 'haven-station', 13, [0, 0.1, 0], Math.PI / 5).then((model) => {
    if (model) {
      detailedStation = true;
      for (const part of stationFallback) part.visible = false;
    }
  });
  const menuSize = new T.Vector2();
  const rockFallbackHidden = new T.MeshBasicMaterial({ visible: false });
  const belt = new T.Group();
  for (let i = 0; i < (mobile ? 28 : 65); i++) {
    let r = 0.3 + rnd() * 1.5,
      geo = new T.IcosahedronGeometry(r, 1),
      p = geo.attributes.position;
    for (let j = 0; j < p.count; j++) {
      let f = 0.8 + 0.2 * Math.sin(p.getX(j) * 7 + p.getY(j) * 5 + p.getZ(j) * 3);
      p.setXYZ(j, p.getX(j) * f, p.getY(j) * f, p.getZ(j) * f);
    }
    geo.computeVertexNormals();
    let rock = new T.Mesh(
      geo,
      new T.MeshStandardMaterial({ color: 0x77706b, roughness: 1, flatShading: true }),
    );
    rock.position.set(4 + rnd() * 22, (rnd() - 0.5) * 14, -3 - rnd() * 20);
    rock.rotation.set(rnd() * 6, rnd() * 6, rnd() * 6);
    if (i % 3 === 0) {
      let seam = new T.Mesh(
        new T.IcosahedronGeometry(r * 0.22, 0),
        new T.MeshStandardMaterial({
          color: i % 2 ? 0xb69a62 : 0x729eb4,
          metalness: 0.55,
          roughness: 0.65,
        }),
      );
      seam.position.set(r * 0.65, r * 0.35, 0);
      rock.add(seam);
    }
    belt.add(rock);
    if (i < 24)
      place(rock, i % 3 === 0 ? 'rock_crystalsLargeA' : 'meteor_detailed', r * 2).then((model) => {
        if (model) {
          rock.material.dispose();
          rock.material = rockFallbackHidden;
        }
      });
  }
  scene.add(belt);
  const miningTarget = new T.Vector3(7, 0, -6);
  const beam = new T.Group();
  const beamMaterial = (color, opacity) =>
    new T.MeshBasicMaterial({
      color,
      opacity,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    });
  for (const [width, color, opacity] of [
    [0.04, 0xc8ffff, 1],
    [0.13, 0x4edcff, 0.36],
    [0.25, 0x39a9ff, 0.14],
  ]) {
    beam.add(
      new T.Mesh(new T.CylinderGeometry(width, width, 1, 8, 1, true), beamMaterial(color, opacity)),
    );
  }
  scene.add(beam);
  const oreFlash = new T.Mesh(new T.SphereGeometry(0.36, 14, 10), beamMaterial(0xa9eaff, 0.6));
  scene.add(oreFlash);
  const shots = new T.Group();
  for (let i = 0; i < 8; i++) {
    let o = new T.Mesh(
      new T.CylinderGeometry(0.075, 0.075, 1, 10),
      new T.MeshBasicMaterial({
        color: i < 4 ? 0x79eaff : 0xff8844,
        transparent: true,
        opacity: 0.9,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    );
    shots.add(o);
  }
  scene.add(shots);
  const impacts = [0x66cfff, 0xff8844].map((color) => {
    const o = new T.Mesh(
      new T.SphereGeometry(1, 16, 12),
      new T.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0,
        wireframe: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    );
    scene.add(o);
    return o;
  });
  const up = new T.Vector3(0, 1, 0),
    from = new T.Vector3(),
    to = new T.Vector3(),
    dir = new T.Vector3();
  let yaw = 0.45,
    pitch = 0.27,
    dist = 21,
    drag = false,
    lastX = 0,
    lastY = 0,
    rotate = true;
  const pointers = new Map();
  let pinch = 0;
  const separation = () => {
    const [a, b] = [...pointers.values()];
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
  };
  host.addEventListener('pointerdown', (e) => {
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    drag = true;
    pinch = separation();
    host.setPointerCapture(e.pointerId);
  });
  host.addEventListener('pointermove', (e) => {
    const p = pointers.get(e.pointerId);
    if (!p) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size >= 2) {
      const next = separation();
      if (pinch > 0 && next > 0) dist = Math.max(7, Math.min(55, (dist * pinch) / next));
      pinch = next;
    } else {
      yaw -= (e.clientX - p.x) * 0.008;
      pitch = Math.max(-1.2, Math.min(1.2, pitch + (e.clientY - p.y) * 0.008));
    }
  });
  function release(e) {
    pointers.delete(e.pointerId);
    drag = pointers.size > 0;
    pinch = separation();
  }
  host.addEventListener('pointerup', release);
  host.addEventListener('pointercancel', release);
  host.addEventListener('lostpointercapture', release);
  host.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      dist = Math.max(7, Math.min(55, dist + e.deltaY * 0.025));
    },
    { passive: false },
  );
  document.getElementById('cameraReset').onclick = () => {
    yaw = 0.45;
    pitch = 0.27;
    dist = 21;
  };
  document.getElementById('cameraPause').onclick = (e) => {
    rotate = !rotate;
    e.target.textContent = rotate ? 'Camera: Cinematic' : 'Camera: Manual';
  };
  function resize() {
    if (document.getElementById('premiumMenu').open) return;
    let w = host.clientWidth,
      h = host.clientHeight;
    if (w && h) {
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
  }
  host.style.display = 'block';
  resize();
  new ResizeObserver(resize).observe(host);
  window.frontier3D = true;
  status.textContent = 'WEBGL • Drag to orbit / pinch or scroll to zoom';
  const warpCount = mobile ? 100 : 240,
    warpData = Array.from({ length: warpCount }, () => ({
      x: (rnd() - 0.5) * 65,
      y: (rnd() - 0.5) * 65,
      z: rnd() * 110,
    })),
    warpPositions = new Float32Array(warpCount * 6),
    warpGeo = new T.BufferGeometry();
  warpGeo.setAttribute('position', new T.BufferAttribute(warpPositions, 3));
  const warpMat = new T.LineBasicMaterial({
      color: 0x80caff,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
    warpLines = new T.LineSegments(warpGeo, warpMat);
  warpLines.frustumCulled = false;
  camera.add(warpLines);
  scene.add(camera);
  let warpPower = 0;
  let orbitAngle = 0;
  let prev = 0,
    lastDraw = 0,
    lastQuality = '';
  let flightInView = true;
  const flightObserver = new IntersectionObserver(([entry]) => {
    flightInView = entry.isIntersecting;
  });
  flightObserver.observe(host.parentElement);
  function frame(ms) {
    if (!window.frontier3D) return;
    const previewOpen = document.getElementById('shipViewer').open;
    if (document.hidden || (!flightInView && !previewOpen && !document.getElementById('premiumMenu').open)) {
      requestAnimationFrame(frame);
      return;
    }
    let settings = window.frontierVisual || {},
      quality = settings.quality || 'High';
    if (quality !== lastQuality) {
      renderer.setPixelRatio(
        Math.min(
          devicePixelRatio,
          (mobile
            ? { Low: 0.65, Medium: 0.9, High: 1.2, Ultra: 1.5 }
            : { Low: 0.65, Medium: 1, High: 1.5, Ultra: 2 })[quality] || 1,
        ),
      );
      lastQuality = quality;
    }
    if (ms - lastDraw < 1000 / (settings.fps || 60) - 1) {
      requestAnimationFrame(frame);
      return;
    }
    lastDraw = ms;
    if (previewOpen && shipViewer.draw()) {
      requestAnimationFrame(frame);
      return;
    }
    let t = settings.reduceMotion ? 0 : ms / 1000,
      dt = Math.min(0.05, (ms - prev) / 1000);
    prev = ms;
    let s = window.frontierState(),
      menuOpen = document.getElementById('premiumMenu').open,
      ambient = window.FrontierShell.cameraAt(ms);
    if (menuOpen) s = { ...s, docked: true, view: 'Station', job: null, aftermath: null };
    else if (s.docked && ambient !== null) ambient = 0;
    else if (ambient !== null && ambient !== 0)
      s = {
        ...s,
        docked: ambient === 1,
        view: ambient === 3 ? 'Mining' : 'Station',
        job: null,
        aftermath: null,
      };
    const aftermath = s.job ? null : s.aftermath;
    if (aftermath) s = { ...s, job: aftermath.finalShot, enemyModel: aftermath.model };
    let mode = s.docked ? 'DOCKED' : s.job ? s.job.type.toUpperCase() : 'IN ORBIT';
    const hullType = s.docked ? s.ship : s.visualShip || s.ship;
    if (hullType !== current) {
      releaseHull(ship);
      ship = shipModel(hullType);
      scene.add(ship);
      current = hullType;
    }
    const jumping = mode === 'TRAVEL' && !settings.reduceMotion,
      remaining = jumping ? Math.max(0, (s.job.end - Date.now()) / 1000) : 0,
      progress = jumping ? Math.max(0, Math.min(1, 1 - remaining / 12)) : 0,
      target = jumping ? Math.min(1, progress * 8, remaining / 1.5) : 0;
    warpPower += (target - warpPower) * Math.min(1, dt * 5);
    warpLines.visible = warpPower > 0.015;
    warpMat.opacity = warpPower * 0.85;
    for (let i = 0; i < warpCount; i++) {
      const p = warpData[i];
      p.z -= dt * (15 + warpPower * 95);
      if (p.z < 1) p.z += 110;
      const j = i * 6;
      warpPositions.set([p.x, p.y, -p.z, p.x, p.y, -p.z - 1 - warpPower * 16], j);
    }
    warpGeo.attributes.position.needsUpdate = true;
    planet.visible = warpPower < 0.35;
    camera.fov = 48 + warpPower * 15;
    camera.updateProjectionMatrix();
    for (const plume of ship.userData.plumes) {
      plume.visible = !s.docked;
      plume.scale.y = 1 + warpPower * 3;
      plume.material.opacity = 0.6 + warpPower * 0.35;
    }
    if (ambient === null) {
      if (flightCamera) {
        ({ yaw, pitch, dist } = flightCamera);
        flightCamera = null;
      }
      if (rotate && !drag && !jumping && !settings.reduceMotion && !menuOpen) yaw += dt * 0.045;
    } else {
      if (!flightCamera) {
        flightCamera = { yaw, pitch, dist };
        ambientLook.copy(flightLook);
      }
      const pose = ambientPoses[ambient];
      const factor = settings.reduceMotion ? 1 : 1 - Math.exp(-dt * 1.4);
      const drift = rotate && !settings.reduceMotion ? Math.sin(t * 0.12) * 0.13 : 0;
      if (!drag) {
        const turn = pose.yaw + drift - yaw;
        yaw += Math.atan2(Math.sin(turn), Math.cos(turn)) * factor;
        pitch += (pose.pitch - pitch) * factor;
        const targetDistance =
          camera.aspect < 1 ? (pose.portraitDistance ?? pose.distance) : pose.distance;
        dist += (targetDistance - dist) * factor;
      }
      ambientLook.lerp(pose.look, factor);
    }
    camera.position.set(
      Math.sin(yaw) * Math.cos(pitch) * dist,
      Math.sin(pitch) * dist,
      Math.cos(yaw) * Math.cos(pitch) * dist,
    );
    camera.position.multiplyScalar(1 + warpPower * 0.15);
    camera.lookAt(ambient === null ? flightLook : ambientLook);
    if (menuOpen) {
      const drift = settings.reduceMotion ? 0 : Math.sin(t * 0.042) * 2;
      camera.position.set(8 + drift, 6.8, 24);
      camera.lookAt(2, 0.5, -8);
    }
    ship.position.y = Math.sin(t * 1.3) * 0.18;
    ship.rotation.z = Math.sin(t * 0.7) * 0.035;
    planet.rotation.y += settings.reduceMotion ? 0 : dt * 0.025;
    if (lastPlanet !== s.loc) {
      lastPlanet = s.loc;
      setSurface(planet, s.loc);
    }
    const detail = quality === 'High' || quality === 'Ultra';
    clouds.visible = quality !== 'Low';
    clouds.rotation.y += settings.reduceMotion ? 0 : dt * 0.012;
    nebula.visible = quality !== 'Low' && !jumping;
    const inside = s.docked;
    const roomId = ['Industry', 'Refinery', 'Market', 'Skills', 'Quarters', 'Fitting'].includes(s.view)
      ? s.view
      : 'Hangar';
    const hangar = roomId === 'Hangar';
    if (inside && !roomSets.has(roomId)) {
      const room = hangar ? enclosedHangar() : stationRoom(roomId, dressQuarters);
      roomSets.set(roomId, room);
      interior.add(room);
    }
    for (const [id, room] of roomSets) room.visible = inside && id === roomId;
    const requestedInspection = inside && hangar && s.visualShip !== s.ship ? s.visualShip : null;
    if (inspectedType !== requestedInspection) {
      if (inspectionHull) releaseHull(inspectionHull);
      inspectionHull = requestedInspection ? shipModel(requestedInspection) : null;
      inspectedType = requestedInspection;
      if (inspectionHull) {
        inspectionHull.position.set(-8, -0.7, -4);
        inspectionHull.scale.setScalar(0.54);
        stationScene.add(inspectionHull);
      }
    }
    if (inside) {
      if (hangar) {
        const idleYaw = rotate && !drag && !settings.reduceMotion ? Math.sin(t * 0.22) * 0.25 : 0;
        aimHangar(camera, yaw + idleYaw, pitch, dist * 0.55, s.ship === 'Leviathan');
        roomSets.get(roomId).userData.update(t, s.ship === 'Leviathan');
      } else if (roomId === 'Quarters' && !drag) {
        camera.position.set(1.8, 1.45, 10);
        camera.lookAt(9, 0, -9);
      } else {
        const ratio = Math.max(0.52, Math.min(1, dist / 24));
        camera.position.set(1.1 + Math.sin(yaw) * 4.2, 1.1 + pitch * 2.1, (10.9 + 1.8 * Math.cos(yaw)) * ratio);
        camera.lookAt(0, -0.55, -4.8);
      }
    }
    station.visible = s.docked && !inside;
    stationDetail.visible = detail && !detailedStation;
    station.rotation.y += settings.reduceMotion ? 0 : dt * 0.045;
    traffic.visible = s.docked && !inside && quality !== 'Low';
    traffic.children.forEach((craft, i) => {
      craft.visible = detail || i < 2;
      let a = i * 1.9 + (settings.reduceMotion ? 0 : t * 0.09);
      craft.position.set(
        9 + Math.cos(a) * (8 + i * 0.35),
        1 + Math.sin(a * 2) * 1.4,
        -8 + Math.sin(a) * (8 + i * 0.35),
      );
      craft.rotation.y = -a + Math.PI / 2;
    });
    belt.visible = mode === 'MINING' || (!s.docked && s.view === 'Mining');
    belt.children.forEach((rock, i) => {
      rock.visible = quality !== 'Low' || i < 12;
      rock.rotation.y += settings.reduceMotion ? 0 : dt * 0.13;
      rock.children.forEach((seam) => {
        if (seam.isMesh) seam.visible = detail;
      });
    });
    beam.visible = oreFlash.visible = mode === 'MINING';
    if (beam.visible) {
      const rock = belt.children[0];
      miningTarget.copy(rock.position);
      from.copy(ship.position);
      from.z -= 2;
      dir.subVectors(miningTarget, from);
      const length = dir.length();
      beam.position.copy(from).lerp(miningTarget, 0.5);
      beam.quaternion.setFromUnitVectors(up, dir.normalize());
      beam.scale.y = length;
      oreFlash.position.copy(miningTarget);
      oreFlash.scale.setScalar(1 + Math.sin(t * 18) * 0.3);
    }
    if (mode === 'COMBAT' && s.enemyModel !== enemyType) {
      releaseHull(enemy);
      enemyType = s.enemyModel;
      enemy = shipModel(enemyType, true);
      scene.add(enemy);
    }
    enemy.visible = shots.visible = mode === 'COMBAT';
    const j = s.job,
      combat = mode === 'COMBAT';
    if (combat) {
      const range = 5 + (j.range || 12) * 0.45;
      orbitAngle += dt * (j.stance === 'orbit' ? 0.24 : 0);
      const angle = orbitAngle;
      const targetX = Math.sin(angle) * range * 0.5,
        targetZ = -Math.cos(angle) * range * 0.5;
      ship.position.x += (-targetX - ship.position.x) * Math.min(1, dt * 3);
      ship.position.z += (-targetZ - ship.position.z) * Math.min(1, dt * 3);
      enemy.position.x += (targetX - enemy.position.x) * Math.min(1, dt * 3);
      enemy.position.z += (targetZ - enemy.position.z) * Math.min(1, dt * 3);
      enemy.position.y = 1 + Math.sin(t * 1.1) * 0.4;
      ship.rotation.y = Math.atan2(
        ship.position.x - enemy.position.x,
        ship.position.z - enemy.position.z,
      );
      enemy.rotation.y = Math.atan2(
        enemy.position.x - ship.position.x,
        enemy.position.z - ship.position.z,
      );
      ship.rotation.z = Math.sin(t * 1.6) * 0.12;
      enemy.rotation.z = -Math.sin(t * 1.4) * 0.15;
    } else {
      ship.rotation.y = 0;
      ship.position.x *= Math.max(0, 1 - dt * 4);
      ship.position.z *= Math.max(0, 1 - dt * 4);
      orbitAngle = 0;
    }
    const shotTime = Date.now();
    shots.children.forEach((bolt, i) => {
      const player = i < 4;
      const lane = i % 4;
      const age = (shotTime - (player ? j?.playerShot : j?.enemyShot)) / 1000 - lane * 0.06;
      const duration = settings.reduceMotion ? 0.56 : 0.62;
      bolt.visible = combat && age >= 0 && age < duration && (!settings.reduceMotion || lane === 0);
      if (!bolt.visible) return;
      const source = player ? ship : enemy;
      const target = player ? enemy : ship;
      from
        .set(lane % 2 ? 0.55 : -0.55, 0.13, source.userData.muzzleZ ?? -1.8)
        .applyQuaternion(source.quaternion)
        .add(source.position);
      to.copy(target.position);
      dir.subVectors(to, from);
      const distance = dir.length();
      if (distance < 0.05) {
        bolt.visible = false;
        return;
      }
      const progress = age / duration;
      const head = settings.reduceMotion ? 0.9 : Math.min(1, 0.17 + progress * 1.08);
      const tail = settings.reduceMotion ? 0.08 : Math.max(0, head - 0.29);
      bolt.position.copy(from).lerp(to, (head + tail) * 0.5);
      bolt.quaternion.setFromUnitVectors(up, dir.multiplyScalar(1 / distance));
      const width = player && shotTime - (j.overload || 0) < 600 ? 1.9 : 1.3;
      bolt.scale.set(width, distance * (head - tail), width);
      bolt.material.opacity = 0.92 - Math.max(0, progress - 0.67) * 2;
    });
    impacts.forEach((o, i) => {
      const age = (Date.now() - (i === 0 ? j?.playerShot : j?.enemyShot)) / 1000 - 0.4;
      o.visible = combat && age >= 0 && age < 0.45;
      if (o.visible) {
        o.position.copy(i === 0 ? enemy.position : ship.position);
        o.scale.setScalar(settings.reduceMotion ? 1.3 : 1.2 + age * 4);
        o.material.opacity = (1 - age / 0.45) * 0.65;
      }
    });
    stars.rotation.y += settings.reduceMotion ? 0 : dt * (jumping ? 0.8 : 0.002);
    document.getElementById('flightMode').textContent = jumping
      ? progress < 0.15
        ? 'ALIGNING JUMP'
        : remaining < 1.5
          ? 'EXITING WARP'
          : 'HYPERSPACE'
      : aftermath
        ? aftermath.outcome.toUpperCase()
        : mode;
    document.getElementById('flightInfo').textContent = jumping
      ? s.system + ' → ' + s.job.item + ' · ' + Math.round(progress * 100) + '%'
      : s.system + ' / ' + s.ship + (s.job ? ' / ' + s.job.item : '');
    const source = renderer.domElement;
    if (menuOpen) {
      if (source.parentElement !== menuArt) {
        menuArt.append(source);
        menuCanvas.hidden = true;
        source.classList.add('menu-flight');
      }
      renderer.getSize(menuSize);
      const width = menuArt.clientWidth,
        height = menuArt.clientHeight;
      if (width && height && (menuSize.x !== width || menuSize.y !== height)) {
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
      }
    } else if (source.parentElement !== host) {
      host.append(source);
      source.classList.remove('menu-flight');
      menuCanvas.hidden = false;
      resize();
    }
    const visibleScene = inside ? stationScene : scene;
    if (ship.parent !== visibleScene) visibleScene.add(ship);
    ship.visible = !inside || hangar || roomId === 'Fitting';
    if (inside) {
      ship.position.set(0, 0, 0);
      if (inspectionHull) for (const plume of inspectionHull.userData.plumes) plume.visible = false;
      ship.rotation.set(0, 0, 0);
      for (const plume of ship.userData.plumes) plume.visible = false;
    }
    renderer.render(visibleScene, camera);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  renderer.domElement.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    window.frontier3D = false;
    host.style.display = 'none';
    status.textContent = '2D fallback';
    menuCanvas.hidden = false;
    flightObserver.disconnect();
    renderer.domElement.remove();
    window.frontierRestartFallback();
  });
} catch (e) {
  host.style.display = 'none';
  status.textContent = '2D fallback';
  console.warn(e);
}
