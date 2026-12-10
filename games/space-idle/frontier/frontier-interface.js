(() => {
  const button = document.getElementById('interfaceToggle');
  const key = 'frontier-interface';
  function apply(next) {
    document.body.dataset.interface = next ? 'next' : 'classic';
    button.textContent = next ? 'Switch to Classic' : 'Try Frontier Next';
    button.setAttribute('aria-pressed', String(next));
  }
  let next = false;
  try { next = localStorage.getItem(key) === 'next'; } catch {}
  apply(next);
  button.addEventListener('click', () => {
    next = !next;
    apply(next);
    try { localStorage.setItem(key, next ? 'next' : 'classic'); } catch {}
  });

  let rendererLoad;
  function loadVisuals(){return rendererLoad ||= import('./rendering.js?v=0.6.13').catch(e=>{console.warn('Optional visual mode unavailable',e);});}
  document.getElementById('ambientOpen').addEventListener('click',loadVisuals);
  const viewer = document.getElementById('shipViewer');
  const title = document.getElementById('shipViewerTitle');
  const status = document.getElementById('shipViewerStatus');
  document.addEventListener('click', async (event) => {
    const launch = event.target.closest('button[data-ship-viewer]');
    if (!launch) return;
    const name = launch.dataset.shipViewer;
    await loadVisuals();
    viewer.dataset.ship = name;
    title.textContent = name;
    status.textContent = window.frontier3D
      ? 'Drag to orbit. Scroll or pinch to zoom.'
      : '3D preview requires WebGL.';
    viewer.querySelector('.ship-viewer-controls').hidden = !window.frontier3D;
    document.getElementById('shipViewerViewport').hidden = !window.frontier3D;
    viewer.showModal();
  });
})();
