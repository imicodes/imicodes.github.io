import * as T from 'three';

export function createShipViewer(renderer, makeHull, releaseHull) {
  const dialog = document.getElementById('shipViewer');
  const viewport = document.getElementById('shipViewerViewport');
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(42, 1, 0.1, 80);
  const size = new T.Vector2();
  scene.background = new T.Color(0x111c2a);
  scene.add(new T.HemisphereLight(0xd1e9ff, 0x667187, 2.6));
  const key = new T.DirectionalLight(0xffe5c2, 3.1);
  key.position.set(-5, 7, 4);
  scene.add(key);
  const rim = new T.DirectionalLight(0x75bfff, 2.5);
  rim.position.set(5, 2, -5);
  scene.add(rim);
  const grid = new T.GridHelper(44, 44, 0x4d637c, 0x25364b);
  grid.position.y = -3;
  scene.add(grid);

  const pointers = new Map();
  let hull, yaw, pitch, zoom;
  function reset() {
    yaw = 2.45;
    pitch = 0.29;
    zoom = 1;
  }
  function move(dx, dy) {
    yaw -= dx;
    pitch = T.MathUtils.clamp(pitch + dy, -0.08, 1.2);
  }
  function scale(factor) {
    zoom = T.MathUtils.clamp(zoom * factor, 0.65, 1.65);
  }
  const gap = () => {
    const [a, b] = pointers.values();
    return b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
  };
  viewport.addEventListener('pointerdown', (event) => {
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    viewport.setPointerCapture(event.pointerId);
  });
  viewport.addEventListener('pointermove', (event) => {
    const previous = pointers.get(event.pointerId);
    if (!previous) return;
    const before = gap();
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const after = gap();
    if (before && after) scale(before / after);
    else if (pointers.size === 1) move((event.clientX - previous.x) * 0.01, (event.clientY - previous.y) * 0.01);
  });
  viewport.addEventListener('lostpointercapture', (event) => pointers.delete(event.pointerId));
  viewport.addEventListener('wheel', (event) => {
    event.preventDefault();
    scale(Math.exp(event.deltaY * 0.001));
  }, { passive: false });
  dialog.addEventListener('click', (event) => {
    const action = event.target.closest('[data-camera]')?.dataset.camera;
    if (action === 'left') move(-0.35, 0);
    if (action === 'right') move(0.35, 0);
    if (action === 'closer') scale(0.83);
    if (action === 'farther') scale(1.2);
    if (action === 'reset') reset();
  });
  dialog.addEventListener('close', () => {
    pointers.clear();
    if (hull) releaseHull(hull);
    hull = null;
  });

  let capital;
  return {
    draw() {
      if (!dialog.open) return false;
      if (!hull) {
        reset();
        const type = dialog.dataset.ship;
        capital = type === 'Leviathan';
        hull = makeHull(type);
        scene.add(hull);
      }
      for (const plume of hull.userData.plumes) plume.visible = false;
      if (renderer.domElement.parentElement !== viewport) viewport.append(renderer.domElement);
      const width = viewport.clientWidth;
      const height = viewport.clientHeight;
      if (!width || !height) return true;
      renderer.getSize(size);
      if (size.x !== width || size.y !== height) renderer.setSize(width, height, false);
      camera.aspect = width / height;
      const distance = (capital ? 18 : 11) * zoom * Math.max(1, 1.3 / camera.aspect);
      camera.position.setFromSphericalCoords(distance, Math.PI / 2 - pitch, yaw);
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
      return true;
    },
  };
}
