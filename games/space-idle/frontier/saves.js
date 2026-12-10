'use strict';

const legacySaveKey = 'space-frontier-v3';
const profilePrefix = 'space-frontier-v3:profile:';
const legacyOwnerKey = 'space-frontier-cloud-owner';
const legacyRevisionKey = 'space-frontier-cloud-revision';
const profileKey = (uid) => profilePrefix + (uid ? 'account:' + encodeURIComponent(uid) : 'guest');

function readSaveValue(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

function isSaveState(value) {
  return !!(
    value &&
    typeof value === 'object' &&
    value.cargo &&
    Array.isArray(value.jobs) &&
    value.skills
  );
}

const unsavedProfiles = new Map();
function profileFor(uid) {
  if (unsavedProfiles.has(uid)) return unsavedProfiles.get(uid);
  const stored = readSaveValue(profileKey(uid));
  if (stored?.uid === uid && isSaveState(stored.state)) return stored;
  try {
    const owner = localStorage.getItem(legacyOwnerKey);
    const legacy = readSaveValue(legacySaveKey);
    if (isSaveState(legacy) && (uid ? owner === uid : !owner)) {
      const revision = Number(localStorage.getItem(legacyRevisionKey));
      return {
        uid,
        state: legacy,
        revision: uid && Number.isSafeInteger(revision) && revision > 0 ? revision : 0,
        dirty: !!uid,
      };
    }
  } catch {}
  return null;
}

// Firestore may return map fields in a different order. The simulation clock
// alone cannot turn an idle snapshot into an unsynced gameplay change.
function progressSignature(state) {
  const { last, ...progress } = state;
  return JSON.stringify(progress, (_, value) => {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return value;
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [key, value[key]]),
    );
  });
}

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

try {
  const old = localStorage.getItem('space-frontier-v1');
  if (old && !localStorage.getItem('space-frontier-legacy-backup'))
    localStorage.setItem('space-frontier-legacy-backup', old);
} catch {}

const initialGuest = profileFor(null);
let s = { ...fresh(), ...initialGuest?.state };
let activeSaveUid = null;
let activeSaveRevision = 0;
let cleanProgress = null;

function selectSaveScope(uid, revision, baseline) {
  activeSaveUid = uid;
  activeSaveRevision = revision;
  cleanProgress = baseline ? progressSignature(baseline) : null;
}

function acknowledgeSave(uid, revision, state) {
  if (activeSaveUid !== uid) return false;
  activeSaveRevision = revision;
  cleanProgress = progressSignature(state);
  return save();
}

function activeSaveProfile() {
  const state = JSON.parse(JSON.stringify(s));
  return {
    uid: activeSaveUid,
    revision: activeSaveRevision,
    dirty: cleanProgress === null || progressSignature(state) !== cleanProgress,
    state,
  };
}

function recoverSave(uid, profile) {
  const key = profileKey(uid) + ':recovery:' + Date.now() + ':' + crypto.randomUUID();
  localStorage.setItem(key, JSON.stringify({ ...profile, savedAt: Date.now() }));
  return key;
}

// Keep local persistence status separate from cloud sync status.
let localSaveWarning = null;
function reportLocalSaveFailure() {
  if (localSaveWarning) return;
  const warning = document.createElement('p');
  warning.setAttribute('role', 'alert');
  warning.textContent =
    'Local save failed. Keep this tab open, free browser storage or allow site storage, and wait for saving to retry. Cloud sync status is separate.';
  warning.style.cssText =
    'position:fixed;bottom:5rem;left:1rem;right:1rem;z-index:1000;padding:1rem;background:#44251b;color:#fff;border:1px solid #ffb86c;border-radius:8px';
  document.body.appendChild(warning);
  localSaveWarning = warning;
}
function save() {
  try {
    const profile = activeSaveProfile();
    unsavedProfiles.set(profile.uid, profile);
    localStorage.setItem(profileKey(profile.uid), JSON.stringify(profile));
    unsavedProfiles.delete(profile.uid);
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
