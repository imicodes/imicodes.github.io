(() => {
  'use strict';
  const files = { music: 'somnium.mp3', dock: 'spaceEngine_000.ogg', flight: 'spaceEngine_001.ogg' };
  const effects = {
    mining: 'laserSmall_002.ogg',
    build: 'forceField_001.ogg',
    refine: 'forceField_001.ogg',
    combat: 'explosionCrunch_000.ogg',
    travel: 'spaceEngine_002.ogg',
    ui: 'computerNoise_000.ogg',
  };
  const sounds = new Map();
  let unlocked = false,
    phase = null;
  function get(filename, loop) {
    if (!sounds.has(filename)) {
      const sound = new Audio('assets/audio/' + filename);
      sound.loop = loop;
      sound.preload = 'none';
      sounds.set(filename, sound);
    }
    return sounds.get(filename);
  }
  function play(filename, level, loop = false) {
    if (!unlocked || document.hidden || !filename || !level) return;
    const sound = get(filename, loop);
    sound.volume = level;
    if (!loop) sound.currentTime = 0;
    if (sound.paused) sound.play().catch(() => {});
  }
  function mix(docked) {
    if (typeof docked === 'boolean') phase = docked ? 'dock' : 'flight';
    if (!unlocked || !window.frontierVisual) return;
    const state = window.frontierVisual;
    const menu = document.getElementById('premiumMenu').open;
    for (const key of ['music', 'dock', 'flight']) {
      const active = key === 'music' || (!menu && key === phase);
      const level = key === 'music' ? state.musicVolume : state.ambientVolume;
      if (active && level && !document.hidden)
        play(files[key], (level / 100) * (key === 'music' ? 0.64 : 0.38), true);
      else sounds.get(files[key])?.pause();
    }
  }
  function effect(kind) {
    const state = window.frontierVisual;
    if (!state) return;
    play(effects[kind], ((kind === 'ui' ? state.interfaceVolume : state.effectsVolume) / 100) * 0.67);
  }
  function activate() {
    unlocked = true;
    mix();
  }
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (e.isTrusted) activate();
    },
    { capture: true, once: true },
  );
  document.addEventListener(
    'keydown',
    (e) => {
      if (e.isTrusted) activate();
    },
    { capture: true, once: true },
  );
  document.addEventListener('visibilitychange', () => mix());
  document.addEventListener('click', (e) => {
    if (e.target.closest('button:not(:disabled)')) effect('ui');
    queueMicrotask(() => mix());
  });
  window.FrontierAudio = { mix, effect };
})();
