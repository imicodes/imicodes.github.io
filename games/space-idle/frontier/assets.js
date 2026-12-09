import { GLTFLoader } from './vendor/loaders/GLTFLoader.js';
import { Box3, Vector3 } from 'three';

const loader = new GLTFLoader();
const templates = new Map();
function model(name) {
  if (!templates.has(name))
    templates.set(
      name,
      loader.loadAsync('assets/models/' + name + '.glb').then((gltf) => {
        const source = gltf.scene;
        const bounds = new Box3().setFromObject(source);
        source.position.sub(bounds.getCenter(new Vector3()));
        return { source, size: Math.max(...bounds.getSize(new Vector3()).toArray()) };
      }),
    );
  return templates.get(name);
}
export async function place(parent, name, size, position = [0, 0, 0], angle = 0) {
  try {
    const { source, size: original } = await model(name);
    const wrapper = source.clone(true);
    const scale = size / original;
    wrapper.scale.setScalar(scale);
    wrapper.position.multiplyScalar(scale);
    const assembly = new source.constructor();
    assembly.add(wrapper);
    assembly.position.set(...position);
    assembly.rotation.y = angle;
    parent.add(assembly);
    return assembly;
  } catch (error) {
    console.warn('Frontier model unavailable', name, error);
    return null;
  }
}
const fleet = {
  Shuttle: 'craft_speederA',
  Prospector: 'craft_miner',
  Sentinel: 'craft_speederC',
  Leviathan: 'craft_cargoB',
  Interceptor: 'craft_racer',
  Hauler: 'craft_cargoA',
};
const detailedFleet = {
  Shuttle: 'frontier-shuttle',
  Prospector: 'frontier-freighter',
  Sentinel: 'frontier-shuttle',
  Leviathan: 'frontier-capital',
};
// Rear nozzle centers measured on the rendered models at a five-unit scale.
const engineSockets = {
  'frontier-shuttle': [1.09, -0.22, 2.37, 0.19],
  'frontier-freighter': [0.57, -0.02, 2.48, 0.24],
  'frontier-capital': [0.57, -0.44, 2.26, 0.105],
  craft_speederA: [0.89, -0.19, 2.46, 0.23],
  craft_speederB: [0.78, -0.32, 2.46, 0.24],
  craft_speederC: [0.76, -0.2, 1.7, 0.19],
  craft_speederD: [0.95, -0.24, 1.74, 0.2],
  craft_miner: [0.77, -0.21, 2.46, 0.23],
};
export function hull(group, type, enemy, background, addExhaust) {
  const fallback = [...group.children];
  const cleaned = () => group.userData.released;
  const name = enemy
    ? 'craft_speederB'
    : (!background && detailedFleet[type]) || fleet[type] || 'craft_speederD';
  const size = type === 'Leviathan' ? 10 : 5;
  const detailed = name.startsWith('frontier-');
  place(group, name, size, [0, 0, 0], detailed ? Math.PI : 0).then((asset) => {
    if (!asset) return;
    asset.position.set(0, 0, 0);
    if (cleaned()) {
      asset.removeFromParent();
      return;
    }
    for (const mesh of fallback) mesh.visible = false;
    group.userData.plumes.length = 0;
    const socket = engineSockets[name];
    group.userData.muzzleZ = detailed ? -size * 0.44 : -1.52;
    if (socket) {
      const [x, y, z, r] = socket.map((value) => (value * size) / 5);
      const offsets = name === 'frontier-capital' ? [-x, -x / 3, x / 3, x] : [-x, x];
      for (const offset of offsets) addExhaust(offset, y, z, r);
    }
  });
}
export function releaseHull(group) {
  group.userData.released = true;
  for (const child of group.children) {
    if (child.isMesh) child.geometry.dispose();
  }
  group.userData.ownedMaterials.forEach((material) => material.dispose());
  group.removeFromParent();
}
export const rooms = {
  Hangar: [
    ['frontier-landing-pad', 9, [0, -3.7, 1]],
    ['frontier-corridor', 11, [0, 0, -10]],
    ['hangar_largeA', 9, [-8, -0.5, -7]],
    ['hangar_largeA', 9, [8, -0.5, -7], Math.PI],
  ],
  Industry: [
    ['frontier-reactor', 4, [2, -0.25, -6]],
    ['machine_generatorLarge', 5, [-7, 0, -3]],
    ['monorail_trainCargo', 5, [-2, -1.8, -8]],
    ['monorail_trackStraight', 11, [-2, -2.7, -8]],
  ],
  Refinery: [
    ['machine_barrelLarge', 5, [-7, -0.2, -5]],
    ['machine_barrelLarge', 5, [7, -0.2, -7]],
    ['frontier-reactor', 6.5, [0, -0.15, -2]],
  ],
  Market: [
    ['frontier-command', 7, [0, -1, 0]],
    ['hangar_roundGlass', 10, [0, -0.6, -8]],
    ['desk_computer', 3, [-7, -1.6, 1]],
    ['desk_computer', 3, [7, -1.6, 1], Math.PI],
  ],
  Skills: [
    ['frontier-terminal', 3, [0, -1.1, -3]],
    ['frontier-terminal', 3, [-6, -1.1, -7], -0.48],
    ['satelliteDish_detailed', 6, [4, -0.6, -7]],
    ['desk_computer', 4, [-6, -1, -3]],
  ],
  Quarters: [
    ['frontier-command', 4.6, [4.5, -1.15, 2.5]],
    ['desk_chairArms', 1.8, [1.2, -1.8, 0.7], -0.55],
    ['desk_chairArms', 1.8, [7.7, -1.8, 2.8], 1.9],
  ],
  Fitting: [
    ['frontier-cockpit', 4, [3.5, -0.6, -5]],
    ['machine_generatorLarge', 5, [-7, -0.2, -4]],
    ['hangar_largeA', 7, [7, -0.5, -7]],
  ],
};
