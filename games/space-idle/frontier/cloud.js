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
function shouldReview(local, remote) {
  return !!local && !!remote && (Number(local.last || 0) > Number(remote.last || 0) ||
    Number(local.kills || 0) > Number(remote.kills || 0) ||
    Number(local.xp || 0) > Number(remote.xp || 0));
}
function chooseLocal(local, remote, owner, uid) {
  return owner === uid && shouldReview(local, remote);
}
function rememberOwner(uid) {
  try { localStorage.setItem(ownerKey, uid); } catch {}
}
function forgetOwner() {
  try { localStorage.removeItem(ownerKey); } catch {}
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
      lastSave = Date.now();
      status('Cloud synced · ' + new Date().toLocaleTimeString());
    }
  } catch (err) {
    if (e === epoch) {
      if (err.message === 'Another device saved first') {
        ready = false;
        window.frontierPaused = true;
        status('Save conflict · local progress retained · reload to review');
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
      let owner = null;
      try { owner = localStorage.getItem(ownerKey); } catch {}
      const keepLocal = chooseLocal(local, remote, owner, u.uid) &&
        confirm('Local progress may be newer. Local victories: ' + local.kills +
          ', cloud victories: ' + remote.kills +
          '. OK keeps the entire local save and uploads it. Cancel reviews the cloud version.');
      if (!keepLocal && shouldReview(local, remote)) {
        // Never replace potentially newer progress without explicit consent.
        // Do not upload unverified local progress to another account.
        if (!confirm('Your local game may contain newer progress than the cloud save. Load the cloud version anyway? Cancel to keep local progress without cloud sync.')) {
          status('Cloud restore cancelled · local progress retained · sign out or reload to review');
          window.frontierPaused = false;
          return;
        }
      }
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
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pushSave();
  else if (ready) { pushSave(); publish(); }
});
