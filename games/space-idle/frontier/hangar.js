import * as T from 'three';

export function enclosedHangar() {
  const room = new T.Group();
  const steel = new T.MeshStandardMaterial({ color: 0x384756, metalness: 0.65, roughness: 0.53 });
  const frame = new T.MeshStandardMaterial({ color: 0x182431, metalness: 0.42, roughness: 0.68 });
  const amber = new T.MeshStandardMaterial({ color: 0xdaa540, emissive: 0xff920c, emissiveIntensity: 0.65 });
  const strip = new T.MeshStandardMaterial({ color: 0xb7eaff, emissive: 0x8adfff, emissiveIntensity: 2 });
  const box = (parent, size, position, material = steel) => {
    const mesh = new T.Mesh(new T.BoxGeometry(...size), material);
    mesh.position.set(...position);
    parent.add(mesh);
    return mesh;
  };

  box(room, [36, 0.8, 42], [0, -4.4, 0], frame);
  box(room, [36, 0.8, 42], [0, 12.4, 0], frame);
  for (const side of [-1, 1]) {
    box(room, [0.8, 16, 42], [side * 18, 4, 0]);
    box(room, [36, 16, 0.8], [0, 4, side * 21]);
    box(room, [0.22, 0.12, 29], [side * 7.5, -3.34, 0], amber);
    for (const z of [-16, -8, 0, 8, 16]) {
      box(room, [1.5, 16, 1.2], [side * 16.8, 4, z], frame);
      box(room, [0.22, 5.4, 0.28], [side * 15.98, 5.9, z], strip);
      box(room, [4, 0.28, 6.5], [side * 13.4, -3.78, z], steel);
    }
    for (const z of [-15, 9, 13]) {
      box(room, [3.7, 2, 3], [side * 13.1, -2.6, z], frame);
      for (const offset of [-1.35, 0, 1.35]) {
        box(room, [0.15, 2.12, 3.1], [side * 13.1 + offset, -2.52, z], steel);
      }
    }
    const pipe = new T.Mesh(new T.CylinderGeometry(0.26, 0.26, 38, 12), steel);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(side * 15.5, 8.8, 0);
    room.add(pipe);
    box(room, [0.35, 0.25, 35], [side * 10, 10.6, 0], strip);
  }

  box(room, [14.8, 0.65, 27], [0, -3.67, 0], steel);
  for (const z of [-11, -7, -3, 3, 7, 11]) box(room, [13, 0.03, 0.1], [0, -3.32, z], frame);
  for (const z of [-17, -9, 0, 9, 17]) box(room, [34, 0.65, 0.8], [0, 11.3, z], frame);
  box(room, [16, 9, 0.3], [0, 0.5, -20.45], frame);
  for (const x of [-7.8, 7.8]) box(room, [0.18, 9, 0.18], [x, 0.5, -20.2], amber);

  const crane = new T.Group();
  box(crane, [20, 0.65, 1.1], [0, 9.6, 0], steel);
  box(crane, [1.7, 0.8, 1.5], [5.9, 9, 0], amber);
  box(crane, [0.09, 4.1, 0.09], [5.9, 6.7, 0], frame);
  box(crane, [0.65, 0.5, 0.65], [5.9, 4.5, 0], amber);
  room.add(crane);

  const arm = new T.Group();
  arm.position.set(10.4, -2.05, -6.5);
  box(room, [2.2, 1.35, 2.2], [10.4, -2.7, -6.5], frame);
  box(arm, [0.62, 2.7, 0.62], [0, 1.1, 0], amber);
  box(arm, [2.8, 0.46, 0.62], [-1.2, 2.45, 0], steel);
  box(arm, [0.3, 0.68, 0.68], [-2.65, 2.15, 0], strip);
  room.add(arm);

  const mask = document.createElement('canvas');
  mask.width = mask.height = 64;
  const ctx = mask.getContext('2d');
  const fade = ctx.createRadialGradient(32, 32, 1, 32, 32, 31);
  fade.addColorStop(0, 'rgba(0,0,0,0.65)');
  fade.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, 64, 64);
  const shadow = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({
    map: new T.CanvasTexture(mask),
    transparent: true,
    depthWrite: false,
  }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -3.28;
  room.add(shadow);
  room.userData.update = (time, capital) => {
    crane.position.z = -7 + Math.sin(time * 0.32) * 2;
    arm.rotation.y = Math.sin(time * 0.39) * 0.34;
    shadow.scale.set(capital ? 10.5 : 5.5, capital ? 13 : 7, 1);
  };
  room.add(new T.HemisphereLight(0xb6d9ff, 0x596272, 2.5));
  for (const [x, z, color] of [[-8, 7, 0xc9e6ff], [8, -7, 0xffdbad]]) {
    const lamp = new T.PointLight(color, 490, 42);
    lamp.position.set(x, 7, z);
    room.add(lamp);
  }
  return room;
}

export function aimHangar(camera, yaw, pitch, zoom, capital) {
  const distance = T.MathUtils.clamp(zoom, capital ? 12 : 7, capital ? 16 : 13);
  const elevation = T.MathUtils.clamp(pitch, 0.04, 0.64);
  const horizontal = distance * Math.cos(elevation);
  camera.position.set(horizontal * Math.sin(yaw), distance * Math.sin(elevation) + 0.45, horizontal * Math.cos(yaw));
  camera.lookAt(0, 0.35, 0);
}
