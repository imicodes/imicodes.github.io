import { reconcileSave, revisionOf } from './save-reconciliation.js';
import {
  firebaseConfig,
  appCheckSiteKey,
  databaseURL,
} from '../../fruit-legends/online/config.js?v=0.14.2';
import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import {
  initializeAppCheck,
  ReCaptchaEnterpriseProvider,
} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app-check.js';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import {
  getFirestore,
  doc,
  getDocFromServer,
  runTransaction,
  serverTimestamp,
} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';
import {
  getDatabase,
  ref,
  set,
  remove,
  onValue,
  onDisconnect,
  serverTimestamp as rtTime,
} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-database.js';
const $ = (id) => document.getElementById(id),
  status = (t) => ($('syncStatus').textContent = t),
  app = initializeApp({ ...firebaseConfig, databaseURL }, 'frontier');
if (appCheckSiteKey)
  initializeAppCheck(app, {
    provider: new ReCaptchaEnterpriseProvider(appCheckSiteKey),
    isTokenAutoRefreshEnabled: true,
  });
const auth = getAuth(app),
  db = getFirestore(app),
  rt = databaseURL ? getDatabase(app) : null,
  session = crypto.randomUUID();
let user = null;
let ready = false;
let epoch = 0;
let inFlight = null;
let starting = null;
let unsub = null;
let hook = null;
let presence = null;
let players = {};
let recoveryKey = null;
const cloud = () => window.frontierCloud;
const saveRef = (u) => doc(db, 'frontierPlayers', u.uid);
const actions = document.createElement('div');
actions.id = 'frontierSaveActions';
$('syncStatus').after(actions);
function action(label, callback) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.onclick = callback;
  actions.append(button);
}
function latestRecovery(uid) {
  try {
    const prefix = 'space-frontier-v3:profile:account:' + encodeURIComponent(uid) + ':recovery:';
    return (
      Object.keys(localStorage)
        .filter((key) => key.startsWith(prefix))
        .sort()
        .at(-1) || null
    );
  } catch {
    return null;
  }
}
function showRecovery() {
  actions.replaceChildren();
  if (!recoveryKey) return;
  action('Download saved recovery copy', () => {
    try {
      const data = localStorage.getItem(recoveryKey);
      if (!data) return;
      const url = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'frontier-recovery.json';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      status('Unable to read the local recovery copy');
    }
  });
}
function display() {
  let me = cloud().presence(),
    list = Object.entries(players).filter(
      ([id, p]) => id !== session && p && Date.now() - p.updatedAt < 90000,
    );
  $('onlineCount').textContent =
    list.length +
    ' other online · ' +
    list.filter(([id, p]) => p.system === me.system).length +
    ' in your system';
  $('nearbyCommanders').replaceChildren(
    ...list
      .filter(([id, p]) => p.system === me.system)
      .map(([id, p]) => {
        let el = document.createElement('p');
        el.textContent = p.name + ' · ' + p.ship + ' · ' + (p.docked ? 'Docked' : p.activity);
        return el;
      }),
  );
}
function pushSave() {
  if (!ready || !user) return Promise.resolve();
  if (inFlight?.epoch === epoch) return inFlight.task;
  const account = user,
    version = epoch;
  const local = cloud().activeProfile();
  if (local.uid !== account.uid) return Promise.resolve();
  const task = (async () => {
    try {
      const result = await runTransaction(db, async (tx) => {
        const ref = saveRef(account);
        const remote = (await tx.get(ref)).data();
        if (version !== epoch) return {};
        const revision = revisionOf(remote);
        if (revision !== local.revision) return { remote, changed: true };
        if (!local.dirty) return {};
        const next = revision + 1;
        tx.set(ref, { revision: next, state: local.state, updatedAt: serverTimestamp() });
        return { written: next };
      });
      if (version !== epoch) return;
      if (result.changed) {
        if (!result.remote?.state) {
          status('Cloud save unavailable · local progress retained');
          return;
        }
        // Do not use the copy from the start of the request: the player may
        // have earned rewards while the network awaited its response.
        const current = cloud().activeProfile();
        const decision = reconcileSave(current, result.remote, cloud().signature);
        if (decision === 'retain-local') {
          status('Cloud revision is older · local progress retained');
          return;
        }
        if (decision === 'recover-local') {
          recoveryKey = cloud().recover(account.uid, current);
          showRecovery();
        }
        if (decision === 'same')
          cloud().acknowledge(account.uid, revisionOf(result.remote), current.state);
        else
          cloud().restore(result.remote.state, {
            uid: account.uid,
            revision: revisionOf(result.remote),
            clean: true,
          });
        status(
          recoveryKey
            ? 'Cloud synced · local recovery copy available'
            : 'Cloud synced · updated from another device',
        );
      } else {
        if (result.written) cloud().acknowledge(account.uid, result.written, local.state);
        status(recoveryKey ? 'Cloud synced · local recovery copy available' : 'Cloud synced');
      }
    } catch {
      if (version === epoch) status('Cloud save pending · local progress retained · retrying');
    } finally {
      if (inFlight?.epoch === version) inFlight = null;
    }
  })();
  inFlight = { epoch: version, task };
  return task;
}

async function leave() {
  ready = false;
  const oldPresence = presence,
    oldHook = hook;
  unsub?.();
  unsub = null;
  presence = null;
  hook = null;
  players = {};
  $('nearbyCommanders').replaceChildren();
  try {
    if (oldPresence) await remove(oldPresence);
    await oldHook?.cancel();
  } catch {}
}

async function startPresence(account, version) {
  if (!rt || presence || !ready || version !== epoch) return;
  const nextPresence = ref(rt, 'frontier/v1/presence/' + account.uid + '/' + session);
  const nextHook = onDisconnect(nextPresence);
  await nextHook.remove();
  if (version !== epoch) {
    await nextHook.cancel();
    return;
  }
  presence = nextPresence;
  hook = nextHook;
  unsub = onValue(
    ref(rt, 'frontier/v1/presence'),
    (snap) => {
      if (version !== epoch) return;
      players = {};
      for (const [uid, sessions] of Object.entries(snap.val() || {}))
        if (uid !== account.uid) Object.assign(players, sessions);
      display();
    },
    (err) => {
      if (version === epoch) $('onlineCount').textContent = 'Presence unavailable: ' + err.code;
    },
  );
  await publish();
}

function activate(account, version, state, revision, clean) {
  if (version !== epoch) return;
  cloud().restore(state, { uid: account.uid, revision, clean });
  ready = true;
  window.frontierPaused = false;
  showRecovery();
  pushSave();
  startPresence(account, version).catch(() => {
    if (version === epoch) $('onlineCount').textContent = 'Presence unavailable';
  });
}

async function initialise(account, version) {
  if (starting === version) return;
  starting = version;
  const cached = cloud().localProfile(account.uid);
  try {
    status('Loading cloud save…');
    const snapshot = await getDocFromServer(saveRef(account));
    if (version !== epoch) return;
    const remote = snapshot.data();
    if (snapshot.exists() && !remote?.state) throw Error('Invalid cloud save');
    const revision = revisionOf(remote);
    switch (reconcileSave(cached, remote, cloud().signature)) {
      case 'choose-start':
        status('Choose how to start this account');
        actions.replaceChildren();
        action('Start a new commander', () => activate(account, version, null, 0, false));
        if (cloud().localProfile(null))
          action('Copy guest progress', () =>
            activate(account, version, cloud().localProfile(null).state, 0, false),
          );
        return;
      case 'retain-local':
        activate(account, version, cached.state, cached.revision, !cached.dirty);
        status('Cloud revision is older · local progress retained');
        return;
      case 'publish-local':
        activate(account, version, cached.state, revision, false);
        return;
      case 'same':
        activate(account, version, cached.state, revision, true);
        return;
      case 'recover-local':
        recoveryKey = cloud().recover(account.uid, cached);
        break;
    }
    activate(account, version, remote.state, revision, true);
  } catch {
    if (version !== epoch) return;
    if (cached) {
      // Keep the local revision. A future transaction will detect concurrent
      // changes, and must preserve this copy before adopting them.
      try {
        activate(account, version, cached.state, cached.revision, !cached.dirty);
        status('Using this account’s local save · cloud retry pending');
        return;
      } catch {}
    }
    status('Cloud save unavailable · progress is paused');
    actions.replaceChildren();
    action('Retry cloud save', () => initialise(account, version));
  } finally {
    if (starting === version) starting = null;
  }
}

$('frontierLogin').onclick = async () => {
  try {
    await signInWithPopup(auth, new GoogleAuthProvider());
  } catch (error) {
    status(error.message);
  }
};
$('frontierLogout').onclick = async () => {
  await pushSave();
  await signOut(auth);
};
onAuthStateChanged(auth, async (account) => {
  const version = ++epoch;
  if (!window.frontierPaused) cloud().flush();
  window.frontierPaused = true;
  actions.replaceChildren();
  await leave();
  if (version !== epoch) return;
  user = account;
  recoveryKey = account ? latestRecovery(account.uid) : null;
  $('frontierLogin').hidden = !!account;
  $('frontierLogout').hidden = !account;
  $('onlineCount').textContent = account
    ? 'Connecting to online presence…'
    : 'Sign in to see nearby commanders.';
  if (account) {
    await initialise(account, version);
  } else {
    const guest = cloud().localProfile(null);
    if (cloud().activeProfile().uid !== null) cloud().restore(guest?.state, { uid: null });
    window.frontierPaused = false;
    status('Guest mode · local save');
  }
});
async function publish() {
  if (!ready || !presence || !user) return;
  let p = cloud().presence();
  try {
    await set(presence, { ...p, name: 'Commander ' + user.uid.slice(0, 6), updatedAt: rtTime() });
    display();
  } catch (e) {
    $('onlineCount').textContent = 'Presence unavailable: ' + e.code;
  }
}
setInterval(() => {
  if (ready) {
    pushSave();
    publish();
  }
}, 20000);
window.addEventListener('online', () => {
  if (ready) pushSave();
  else if (user && actions.querySelector('button')?.textContent === 'Retry cloud save')
    initialise(user, epoch);
});
window.addEventListener('pagehide', () => {
  if (ready) pushSave();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pushSave();
  else if (ready) {
    pushSave();
    publish();
  }
});
