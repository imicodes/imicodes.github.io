import * as T from 'three';
import { place, rooms } from './assets.js';

const shellMaterials = new Map();
function finish(tone, matte, gain = 0) {
  const key = [tone, matte, gain].join('/');
  if (!shellMaterials.has(key))
    shellMaterials.set(
      key,
      new T.MeshStandardMaterial({
        color: tone,
        metalness: matte ? 0.22 : 0.72,
        roughness: matte ? 0.68 : 0.35,
        emissive: gain ? tone : 0,
        emissiveIntensity: gain,
      }),
    );
  return shellMaterials.get(key);
}
function segment(room, dimensions, position, material, turn = 0) {
  const mesh = new T.Mesh(new T.BoxGeometry(...dimensions), material);
  mesh.position.set(...position);
  mesh.rotation.y = turn;
  room.add(mesh);
}
function cylinder(room, radius, height, position, material, sides = 32) {
  const mesh = new T.Mesh(new T.CylinderGeometry(radius, radius, height, sides), material);
  mesh.position.set(...position);
  room.add(mesh);
}
function ring(room, radius, position, material) {
  const mesh = new T.Mesh(new T.TorusGeometry(radius, 0.034, 7, 60), material);
  mesh.rotation.x = Math.PI / 2;
  mesh.position.set(...position);
  room.add(mesh);
}
function lamp(room, color, intensity, position) {
  const light = new T.PointLight(color, intensity, 24, 1.5);
  light.position.set(...position);
  room.add(light);
}
const plating = finish(0x425363, false);
const black = finish(0x101b29, true);
const amber = finish(0xffa052, true, 1.1);
const cyan = finish(0x57cbff, true, 1.4);
const mint = finish(0x41ebb2, true, 0.95);
const white = finish(0xc9d8e0, true);
const violet = finish(0xc290ff, true, 1.2);
const fabric = finish(0x53697b, true);
const wood = finish(0x765143, true);

function fitting(room) {
  segment(room, [11, 0.4, 13], [0, -2.95, 0], black);
  for (const x of [-5.5, 5.5]) {
    segment(room, [0.24, 0.08, 13], [x, -2.68, 0], cyan);
    segment(room, [1.6, 7.2, 2.5], [x, 0.3, -2], plating);
    segment(room, [1.2, 0.6, 4.5], [x * 0.78, 2.9, -2], amber, x > 0 ? 0.9 : -0.9);
    segment(room, [2.8, 1.2, 1.4], [x * 1.55, -2.1, 2], plating);
  }
  segment(room, [14, 0.35, 2.5], [0, 5.7, 1], white);
  segment(room, [12, 0.06, 0.36], [0, 5.48, 1], cyan);
  lamp(room, 0xc6e6ff, 125, [0, 4.8, 3]);
}

function fabrication(room) {
  segment(room, [27, 0.5, 21], [0, -3.1, -2], black);
  for (const side of [-1, 1]) {
    segment(room, [4, 0.4, 20], [side * 8, -2.66, -2], plating);
    segment(room, [0.12, 0.07, 18], [side * 4.8, -2.6, -1], amber);
  }
  for (const z of [-10, -5, 0]) {
    for (const x of [-7, 7]) segment(room, [0.45, 7, 0.6], [x, 0.5, z], plating);
    segment(room, [14, 0.7, 0.6], [0, 3.85, z], black);
    segment(room, [12, 0.08, 0.07], [0, 3.43, z], amber);
  }
  segment(room, [21, 0.45, 10], [0, 5.15, -7], black);
  segment(room, [0.6, 7.6, 15], [-10.5, 0.55, -4], plating);
  segment(room, [0.11, 0.11, 12], [-10.13, 3.6, -4], amber);
  lamp(room, 0xff9c53, 66, [-4, 2.5, -5]);
}
function refinery(room) {
  cylinder(room, 11.5, 0.32, [0, -3.15, -3], black, 12);
  cylinder(room, 4.75, 0.38, [0, -2.81, -2], plating);
  ring(room, 4.67, [0, -2.6, -2], mint);
  for (const x of [-6, 6]) {
    cylinder(room, 2, 0.38, [x, -2.72, -6], black, 12);
    ring(room, 1.91, [x, -2.5, -6], amber);
  }
  ring(room, 8.7, [0, 4.7, -2], plating);
  for (const x of [-8.7, 8.7]) segment(room, [0.7, 7.4, 1], [x, 1, -2], plating);
  lamp(room, 0x57ffc9, 58, [0, 1, -2]);
}
function exchange(room) {
  cylinder(room, 15, 0.5, [0, -3.17, -3], plating, 16);
  cylinder(room, 5.1, 0.32, [0, -2.73, -1], black);
  ring(room, 5, [0, -2.55, -1], cyan);
  for (const x of [-7, 7]) {
    segment(room, [0.4, 6, 0.8], [x, 0.1, -7], plating);
    segment(room, [0.07, 5.4, 0.04], [x, 0.32, -6.55], cyan);
  }
  ring(room, 9.5, [0, 5.1, -1], plating);
  ring(room, 9.4, [0, 5, -1], cyan);
  for (const x of [-8.4, 8.4]) {
    for (const z of [-9, -4, 1]) {
      segment(room, [3.8, 1, 2.3], [x, -2.35, z], white);
      segment(room, [3.9, 0.3, 2.45], [x, -1.74, z], black);
      segment(room, [3.3, 0.62, 0.1], [x, 0.45, z + 0.84], cyan);
      segment(room, [0.15, 3.2, 0.18], [x + 1.5, -0.45, z + 0.75], plating);
    }
  }
  lamp(room, 0x65bcff, 78, [0, 3, 2]);
}
function research(room) {
  segment(room, [25, 0.45, 23], [0, -3.06, -3], plating);
  for (const [x, z] of [
    [-6, -7],
    [0, -3],
    [6, -7],
  ]) {
    cylinder(room, 2.8, 0.28, [x, -2.68, z], white, 8);
    ring(room, 2.66, [x, -2.52, z], mint);
  }
  for (const side of [-1, 1]) segment(room, [0.08, 0.055, 15], [side * 3.75, -2.78, -0.1], mint);
  segment(room, [19, 0.3, 8], [0, 5.65, -6], white);
  for (const x of [-7, 0, 7]) segment(room, [2, 0.075, 6], [x, 5.45, -6], mint);
  lamp(room, 0x97ffe4, 65, [0, 4, -4]);
}
function invention(room) {
  cylinder(room, 3.9, 0.7, [0, -2.95, -3], black, 8);
  cylinder(room, 1.5, 4.8, [0, -0.05, -3], plating, 8);
  for (const y of [-1.65, 0.4, 2.44]) ring(room, 1.72, [0, y, -3], violet);
  for (const side of [-1, 1]) {
    segment(room, [4.8, 1.1, 1.5], [side * 5.3, -2.1, 0], white, side * 0.35);
    segment(room, [1, 6.4, 1], [side * 4.3, 0.1, -5], black);
    segment(room, [0.15, 5.9, 0.13], [side * 4.3, 0.1, -4.44], violet);
  }
  const specimen = new T.Mesh(new T.OctahedronGeometry(0.95), violet);
  specimen.position.set(0, 3.5, -3);
  room.add(specimen);
  room.userData.update = (time) => {
    specimen.rotation.set(time * 0.22, time * 0.38, 0);
    specimen.position.y = 3.5 + Math.sin(time * 0.9) * 0.22;
  };
  lamp(room, 0xb37cff, 145, [0, 4, -1]);
}

function warehouse(room) {
  for (const x of [-6.8, 6.8]) {
    for (const z of [-11, -5, 1]) {
      for (const dx of [-1.8, 1.8]) segment(room, [0.18, 6.4, 0.2], [x + dx, 0, z + 1.6], amber);
      for (const y of [-3, -0.7, 1.6]) {
        segment(room, [4.1, 0.22, 3.6], [x, y, z], black);
        for (const dx of [-0.88, 0.88]) {
          segment(room, [1.55, 1.43, 2.35], [x + dx, y + 0.85, z], plating);
          segment(room, [0.66, 0.33, 0.05], [x + dx, y + 0.95, z + 1.2], white);
        }
      }
    }
    segment(room, [0.15, 0.09, 23], [x * 0.55, -3.32, -4], amber);
  }
  const pallet = new T.Group();
  segment(pallet, [2.7, 0.3, 2.2], [0, -3, 0], black);
  segment(pallet, [2.25, 1.7, 1.8], [0, -2, 0], plating);
  segment(pallet, [0.52, 0.32, 0.05], [0, -1.9, 0.92], amber);
  room.add(pallet);
  room.userData.update = (time) => { pallet.position.z = -5 + Math.sin(time * 0.36) * 3; };
  lamp(room, 0xffdeb5, 115, [0, 5, 1]);
}

function fleetCommand(room) {
  for (const z of [1, -3.2, -7.4]) {
    segment(room, [16, 0.3, 2.8], [0, -3 + (1 - z) * 0.13, z], black);
    for (const x of [-5.5, 5.5]) {
      segment(room, [3.3, 0.95, 1.35], [x, -1.8 + (1 - z) * 0.13, z], plating);
      segment(room, [2.8, 0.08, 0.85], [x, -1.29 + (1 - z) * 0.13, z], cyan);
    }
  }
  segment(room, [13, 5, 0.25], [0, 2.6, -11], black);
  for (const y of [0.3, 2.6, 4.9]) segment(room, [12.5, 0.055, 0.05], [0, y, -10.83], cyan);
  const tactical = new T.Group();
  tactical.position.set(0, 0.4, -4);
  ring(tactical, 2.22, [0, 0, 0], cyan);
  ring(tactical, 1.4, [0, 0, 0], cyan);
  for (const [x, z] of [[1.4, 0.2], [-1.9, 0.4], [0.4, -1.2]]) {
    const marker = new T.Mesh(new T.OctahedronGeometry(0.2), cyan);
    marker.position.set(x, 0.12, z);
    tactical.add(marker);
  }
  room.add(tactical);
  room.userData.update = (time) => { tactical.rotation.y = time * 0.15; };
  lamp(room, 0x66b0ff, 115, [0, 4, -5]);
}

function quarters(room) {
  segment(room, [18, 0.4, 14], [0, -3.23, -4], wood);
  segment(room, [6.8, 0.22, 5.3], [0, -2.99, -1], fabric);
  segment(room, [7, 0.85, 3.25], [-4, -2.45, -7], black);
  segment(room, [6.7, 0.46, 3.05], [-4, -1.84, -7], fabric);
  segment(room, [1.6, 0.3, 2.4], [-6, -1.47, -7], white);
  segment(room, [0.44, 3, 3.25], [-7.65, -1.5, -7], wood);
  segment(room, [5, 1.2, 2.05], [4.2, -2.35, -3], fabric);
  segment(room, [5, 1.5, 0.5], [4.2, -1.85, -4], fabric);
  cylinder(room, 1.45, 0.16, [3, -1.82, 0], wood, 20);
  cylinder(room, 0.17, 1.05, [3, -2.37, 0], black, 12);
  for (const x of [-5.4, -0.4, 4.6]) {
    segment(room, [4.7, 4.2, 0.14], [x, 0.3, -9.25], wood);
    segment(room, [3.8, 0.07, 0.06], [x, 2.45, -9.17], amber);
  }
  lamp(room, 0xffbb82, 130, [1, 4, 0]);
}

const services = {
  Fitting: { label: 'Ship fitting bay', build: fitting, camera: [5.5, 3.5, 12], focus: [0, 0, -0.7] },
  Industry: { label: 'Manufacturing facility', build: fabrication, camera: [4.9, 3.15, 12], focus: [-1, 0, -4] },
  Refinery: { label: 'Ore refinery', build: refinery, camera: [5, 3.7, 11], focus: [0, -0.1, -3] },
  Research: { label: 'Research laboratory', build: research, assets: 'Skills', camera: [5.2, 3, 10], focus: [-0.4, -0.4, -4] },
  Invention: { label: 'Invention laboratory', build: invention, camera: [4.7, 2.7, 11], focus: [0, 0.65, -3] },
  Market: { label: 'Market exchange', build: exchange, camera: [4, 4.3, 11], focus: [0, -0.1, -3] },
  Warehouse: { label: 'Logistics warehouse', build: warehouse, camera: [1, 3.6, 12.8], focus: [0, -0.2, -5] },
  Fleet: { label: 'Fleet command centre', build: fleetCommand, camera: [4, 3.2, 11], focus: [0, 0.2, -5] },
  Quarters: { label: 'Captain’s quarters', build: quarters, camera: [4.7, 2.6, 8.8], focus: [-0.4, -0.8, -4.2] },
};

export function stationRoom(id) {
  const { label, build, assets = id, camera, focus } = services[id];
  const room = new T.Group();
  room.name = label;
  room.userData.camera = camera;
  room.userData.focus = focus;
  segment(room, [36, 0.5, 38], [0, -3.65, -1], black);
  segment(room, [36, 0.5, 38], [0, 8, -1], black);
  segment(room, [36, 12, 0.5], [0, 2, -20], plating);
  segment(room, [36, 12, 0.5], [0, 2, 18], black);
  for (const side of [-1, 1]) segment(room, [0.5, 12, 38], [side * 18, 2, -1], plating);
  build(room);
  for (const asset of rooms[assets] || []) place(room, ...asset);
  return room;
}

export function stationRoomFor(view, industryPage) {
  if (view === 'Station') return 'Warehouse';
  if (view === 'Operations') return 'Fleet';
  if (view === 'Skills') return 'Research';
  if (view === 'Industry' && ['Research', 'Copying', 'Invention', 'Facilities'].includes(industryPage)) {
    return { Research: 'Research', Copying: 'Research', Invention: 'Invention', Facilities: 'Warehouse' }[industryPage];
  }
  return Object.hasOwn(services, view) ? view : 'Hangar';
}

export function frameService(camera, room, yaw, pitch, zoom) {
  const [x, y, z] = room.userData.camera;
  const [fx, fy, fz] = room.userData.focus;
  const ratio = T.MathUtils.clamp(zoom / 21, 0.65, 1.12);
  camera.position.set(
    x + Math.sin(yaw - 0.45) * 3.8,
    T.MathUtils.clamp(y + (pitch - 0.27) * 2.5, 0.25, 6.5),
    T.MathUtils.clamp(fz + (z - fz) * ratio, 6, 16),
  );
  camera.lookAt(fx, fy, fz);
}
