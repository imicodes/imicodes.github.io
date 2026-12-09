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
let user = null,
  rev = 0,
  ready = false,
  busy = false,
  epoch = 0,
  unsub = null,
  hook = null,
  presence = null,
  players = {},
  lastPresence = '',
  lastSave = 0;
const cloud = () => window.frontierCloud,
  saveRef = (u) => doc(db, 'frontierPlayers', u.uid);
const ownerKey = 'space-frontier-cloud-owner';
const revisionKey = 'space-frontier-cloud-revision';
function saveTime(state) {
  const t = Number(state?.last);
  return Number.isFinite(t) && t > 0 ? t : 0;
}
function decideSave(local, remote, owner, uid, base, remoteRevision) {
  if (owner !== uid || saveTime(local) <= saveTime(remote)) return 'remote';
  if (base !== null && Number(base) === remoteRevision) return 'local';
  // A missing revision or interrupted acknowledgement is common on mobile.
  // Prefer the newer account-linked snapshot; preserve both before replacing.
  return 'local';
}
function rememberOwner(uid) {
  try {
    localStorage.setItem(ownerKey, uid);
    localStorage.setItem(revisionKey, String(rev));
  } catch {}
}
function forgetOwner() {
  try { localStorage.removeItem(ownerKey); localStorage.removeItem(revisionKey); } catch {}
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
async function pushSave() {
  if (!ready || busy || !user) return;
  busy = true;
  let u = user,
    e = epoch,
    snapshot = cloud().snapshot(),
    expected = rev;
  try {
    await runTransaction(db, async (tx) => {
      let d = await tx.get(saveRef(u));
      if ((d.data()?.revision || 0) !== expected) throw Error('Another device saved first');
      tx.set(saveRef(u), { revision: expected + 1, state: snapshot, updatedAt: serverTimestamp() });
    });
    if (e === epoch) {
      rev++;
      rememberOwner(u.uid);
      lastSave = Date.now();
      status('Cloud synced · ' + new Date().toLocaleTimeString());
    }
  } catch (err) {
    if (e === epoch) {
      if (err.message === 'Another device saved first') {
        ready = false;
        window.frontierPaused = true;
        status('Another device saved · local progress retained · reopen to synchronise');
      } else {
        status('Cloud save pending · local progress retained · retrying');
      }
    }
  } finally {
    busy = false;
  }
}
async function leave() {
  ready = false;
  unsub?.();
  unsub = null;
  try {
    if (presence) await remove(presence);
    await hook?.cancel();
  } catch {}
  presence = null;
  hook = null;
  players = {};
  $('nearbyCommanders').replaceChildren();
}
$('frontierLogin').onclick = async () => {
  try {
    await signInWithPopup(auth, new GoogleAuthProvider());
  } catch (e) {
    status(e.message);
  }
};
$('frontierLogout').onclick = async () => {
  await pushSave();
  await signOut(auth);
};
onAuthStateChanged(auth, async (u) => {
  let e = ++epoch;
  window.frontierPaused = true;
  await leave();
  if (e !== epoch) return;
  user = u;
  $('frontierLogin').hidden = !!u;
  $('frontierLogout').hidden = !u;
  if (!u) {
    forgetOwner();
    window.frontierPaused = false;
    status('Guest mode · local save');
    $('onlineCount').textContent = 'Sign in to see nearby commanders.';
    return;
  }
  try {
    status('Loading cloud save…');
    let d = await getDocFromServer(saveRef(u));
    if (e !== epoch) return;
    rev = d.data()?.revision || 0;
    if (d.exists()) {
      const local = cloud().snapshot(), remote = d.data().state;
      let owner = null, base = null;
      try {
        owner = localStorage.getItem(ownerKey);
        base = localStorage.getItem(revisionKey);
      } catch {}
      const decision = decideSave(local, remote, owner, u.uid, base, rev);
      const keepLocal = decision === 'local';
      // Preserve a recovery point before replacing the active save.
      try {
        localStorage.setItem('space-frontier-before-cloud-restore', JSON.stringify(local));
      } catch {
        status('Cloud restore paused: unable to back up local progress');
        window.frontierPaused = false;
        return;
      }
      if (keepLocal) {
        localStorage.setItem('space-frontier-before-local-upload', JSON.stringify(remote));
      } else {
        cloud().restore(remote);
      }
    } else {
      if (!confirm('No cloud save exists. Link the current local game to this Google account?')) {
        await signOut(auth);
        return;
      }
    }
    rememberOwner(u.uid);
    ready = true;
    window.frontierPaused = false;
    await pushSave();
    if (!ready || e !== epoch) return;
    if (rt) {
      presence = ref(rt, 'frontier/v1/presence/' + u.uid + '/' + session);
      hook = onDisconnect(presence);
      await hook.remove();
      unsub = onValue(
        ref(rt, 'frontier/v1/presence'),
        (snap) => {
          players = {};
          for (const [uid, sessions] of Object.entries(snap.val() || {}))
            if (uid !== u.uid) Object.assign(players, sessions);
          display();
        },
        (err) => {
          $('onlineCount').textContent = 'Presence unavailable: ' + err.code;
        },
      );
      await publish();
    }
  } catch (err) {
    status('Online setup failed: ' + err.message);
    window.frontierPaused = false;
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
window.addEventListener('online', () => { if (ready) pushSave(); });
window.addEventListener('pagehide', () => { if (ready) pushSave(); });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pushSave();
  else if (ready) { pushSave(); publish(); }
});
