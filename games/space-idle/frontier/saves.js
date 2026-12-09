'use strict';

const key = 'space-frontier-v3';
try {
  const old = localStorage.getItem('space-frontier-v1');
  if (old && !localStorage.getItem('space-frontier-legacy-backup'))
    localStorage.setItem('space-frontier-legacy-backup', old);
} catch (e) {}
const fresh = () => ({
  credits: 800,
  loc: 0,
  docked: true,
  ship: 'Shuttle',
  hangar: { Shuttle: 1 },
  cargo: {},
  bp: { Circuit: { me: 0, te: 0 }, Hull: { me: 0, te: 0 }, Engine: { me: 0, te: 0 } },
  jobs: [],
  log: ['Welcome to Haven. Open Career to begin your flight academy.'],
  kills: 0,
  xp: 0,
  skills: { Mining: 0, Industry: 0, Combat: 0 },
  auto: null,
  prices: {},
  stock: {},
  last: Date.now(),
});
let s = fresh();
try {
  const v = JSON.parse(localStorage.getItem(key));
  if (v && v.cargo && v.jobs) s = { ...s, ...v };
} catch (e) {}

// Keep local persistence status separate from cloud sync status.
let localSaveWarning = null;
function reportLocalSaveFailure() {
  if (localSaveWarning) return;
  const warning = document.createElement('p');
  warning.setAttribute('role', 'alert');
  warning.textContent = 'Local save failed. Keep this tab open, free browser storage or allow site storage, and wait for saving to retry. Cloud sync status is separate.';
  warning.style.cssText = 'position:fixed;bottom:5rem;left:1rem;right:1rem;z-index:1000;padding:1rem;background:#44251b;color:#fff;border:1px solid #ffb86c;border-radius:8px';
  document.body.appendChild(warning);
  localSaveWarning = warning;
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(s));
  } catch {
    reportLocalSaveFailure();
    return false;
  }
  if (localSaveWarning) {
    localSaveWarning.remove();
    localSaveWarning = null;
  }
  return true;
}
