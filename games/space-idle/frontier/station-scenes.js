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
function hangar(room) {
  segment(room, [27, 0.4, 26], [0, -2.9, -2], black);
  for (const side of [-1, 1]) {
    segment(room, [3.2, 0.25, 20], [side * 8.8, -2.61, -2], plating);
    segment(room, [0.08, 0.04, 20], [side * 6.9, -2.45, -2], cyan);
  }
  for (let i = 0; i < 11; i++) segment(room, [0.2, 0.05, 0.7], [0, -2.65, 10 - i * 1.6], amber);
  segment(room, [27, 0.5, 10], [0, 6, -7], plating);
  for (const side of [-1, 1]) {
    segment(room, [0.5, 8, 14], [side * 12, 1.4, -4], plating);
    segment(room, [0.075, 0.12, 12], [side * 11.7, 3.9, -4], cyan);
  }
  lamp(room, 0x559dff, 35, [-6, 4, 7]);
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
  lamp(room, 0x65bcff, 50, [0, 3, 2]);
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
const buildRoom = {
  Hangar: hangar,
  Fitting: hangar,
  Industry: fabrication,
  Refinery: refinery,
  Market: exchange,
  Skills: research,
};
export function stationRoom(view, quarters) {
  const room = new T.Group();
  // Back, sides and ceiling behind service-specific foreground geometry.
  segment(room, [36, 0.5, 38], [0, -3.65, -1], black);
  segment(room, [36, 0.5, 38], [0, 8, -1], black);
  segment(room, [36, 12, 0.5], [0, 2, -20], plating);
  segment(room, [36, 12, 0.5], [0, 2, 18], black);
  for (const side of [-1, 1]) {
    segment(room, [0.5, 12, 38], [side * 18, 2, -1], plating);
  }
  if (view === 'Quarters') quarters(room);
  else buildRoom[view](room);
  for (const asset of rooms[view]) place(room, ...asset);
  return room;
}
