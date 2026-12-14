import './ui/style.css';
import { cancel, contract, durations, newSave, professions, schedule, travelTime, type Save } from './engine/simulation';
import { gear, equip, level, town, tutorial } from './character/progression';
import { openStore, restore, update, valid } from './persistence/store';
import { renderMap } from './rendering/map';
import { home, locations, regions, type Place } from './world/catalog';

const app = document.querySelector<HTMLDivElement>('#app')!;
app.innerHTML = `
<header class="bar">
  <a class="brand" href="./"><span class="brand-mark">✦</span><span>Frontier <em>Legends</em><small>CINDER BASIN TERRITORY</small></span></a>
  <nav aria-label="Game windows"><button data-window="character">Character</button><button data-window="pack">Satchel</button><button data-window="town">Trading post</button><button data-window="quests">Quests</button><button data-window="journal">Journal</button></nav>
  <div id="stats" class="stats"></div>
</header>
<main id="map" aria-label="Territory map">
  <div class="search"><label for="search">Survey map</label><input id="search" type="search" autocomplete="off" placeholder="Find a landmark"><select id="kind" aria-label="Location type"><option value="">All landmarks</option><option value="farm">Farms</option><option value="ranch">Ranches</option><option value="mine">Mines</option><option value="post">Trading posts</option><option value="wilds">Trailheads</option></select><div id="results"></div></div>
  <div class="compass" aria-hidden="true"><b>N</b><span>✧</span></div>
  <div class="zoom"><button id="zoomin" aria-label="Zoom in">+</button><button id="zoomout" aria-label="Zoom out">−</button><button id="recenter" aria-label="Center on settler">⌖</button></div>
  <aside id="window" class="paper" aria-labelledby="heading" hidden></aside>
  <div id="message" role="status"></div>
</main>
<footer class="ribbon"><span id="position"></span><span id="activity"></span><button data-window="settings">Save & settings</button><span class="version">v0.4.0</span></footer>
<dialog id="create"><form id="register">
  <div class="kicker">CINDER BASIN TERRITORY</div><h1>Stake your claim</h1>
  <p>The railway has reached the Cinder Basin. From its last stop, farms, mines and timber trails stretch across a territory still being surveyed.</p>
  <label>Settler name<input name="name" maxlength="24" required autocomplete="off" placeholder="Enter your name"></label>
  <label>Profession<select name="profession">${professions.map(name => '<option>' + name + '</option>').join('')}</select></label>
  <p id="perk"></p><button class="primary" type="submit">Enter the territory</button><label class="import">Restore a save<input id="create-import" type="file" accept=".json,application/json"></label>
</form></dialog>`;

const $ = <T extends HTMLElement = HTMLElement>(select: string) => document.querySelector<T>(select)!;
const pane = $('#window');
const dialog = $<HTMLDialogElement>('#create');
const search = $<HTMLInputElement>('#search');
const kind = $<HTMLSelectElement>('#kind');
const escape = (value: string) => value.replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]!));
const perks = ['Earn extra experience on every contract.','Bring back extra resources from trailhead contracts.',
  'Spend less energy on every contract.','Earn more money on every contract.','Travel 25% faster.'];
let db: IDBDatabase | undefined;
let map: Awaited<ReturnType<typeof renderMap>> | undefined;
let save: Save | undefined;
let selected = locations[home], tab = 'work', minutes = 1;
let messageTimer: number | undefined;

function notify(message: string) {
  $('#message').textContent = message;
  clearTimeout(messageTimer);
  messageTimer = window.setTimeout(() => { $('#message').textContent = ''; }, 6500);
}
const time = (ms: number) => {
  const seconds = Math.max(0,Math.ceil(ms/1000));
  return seconds >= 60 ? Math.floor(seconds/60) + 'm ' + seconds%60 + 's' : seconds + 's';
};
function select(place: Place) {
  selected = place;
  tab = 'work';
  show();
}
function matchPlaces() {
  const value = search.value.trim().toLowerCase();
  map?.search(value, kind.value);
  const found = locations.filter(place => place.name.toLowerCase().includes(value) && (!kind.value || place.kind === kind.value));
  $('#results').innerHTML = value || kind.value ? found.slice(0,8).map(place =>
    '<button data-location="' + place.id + '">' + place.name + '</button>').join('') || '<p>No landmarks found.</p>' : '';
}
function moveMarker() {
  const active = save?.queue[0];
  map?.show(selected.id,save?.place ?? home,active?.kind === 'travel' && save ? {
    to:active.place,end:active.end,start:active.end-travelTime(save.place,active.place,save.profession,!!save.equipment?.mount),
  } : undefined);
}
function status() {
  if (!save) return;
  const active = save.queue[0];
  $('#stats').textContent = save.name + ' · Lv ' + level(save.xp) + '   $' + save.cash + '   ' + Math.floor(save.energy) + ' energy';
  $('#position').textContent = locations[save.place].name;
  $('#activity').textContent = active ? (active.kind === 'travel' ? 'Travelling to ' + locations[active.place].name :
    active.legacy?.label ?? locations[active.place].jobs[active.job]) + ' · ' + time(active.end-Date.now()) : 'Itinerary clear';
  const countdown = $('#countdown');
  if (countdown) countdown.textContent = $('#activity').textContent;
}
function show() {
  status();
  moveMarker();
  if (!tab || (!save && tab !== 'settings')) { pane.hidden = true; return; }
  const s = save;
  let title = '', kicker = '', html = '';
  if (tab === 'work' && s) {
    title = selected.name;
    kicker = regions[selected.region][1] + ' / ' + (s.seen.includes(selected.id) ? 'surveyed' : 'unvisited');
    const from = s.queue.at(-1)?.place ?? s.place;
    const travel = travelTime(from,selected.id,s.profession,!!s.equipment?.mount);
    html = `<div class="route">${travel ? 'Travel · ' + time(travel) : 'At this landmark'}
      ${travel ? '<button data-do="travel">Travel here</button>' : ''}</div>
      <label class="duration">Contract length<select id="duration">${durations.map(value =>
      '<option value="' + value + '"' + (value === minutes ? ' selected' : '') + '>' + value + ' min</option>').join('')}</select></label>
      <ul class="contracts">${selected.jobs.map((job,index) => {
        const r = contract(selected.id,index,minutes,s.profession,s.equipment);
        return `<li><div><strong>${job}</strong><small>${r.cost} energy · $${r.cash} · ${r.xp} XP</small></div>
          <button data-do="work" data-job="${index}">${s.queue.length ? 'Queue' : 'Accept'}</button></li>`;
      }).join('')}</ul>`;
  } else if (tab === 'character' && s) {
    title = s.name;
    kicker = s.profession;
    html = `<dl class="ledger"><dt>Level</dt><dd>${level(s.xp)}</dd><dt>Experience</dt><dd>${s.xp}</dd>
      <dt>Cash</dt><dd>$${s.cash}</dd><dt>Energy</dt><dd>${Math.floor(s.energy)} / 100</dd>
      <dt>Landmarks surveyed</dt><dd>${s.seen.length} / ${locations.length}</dd></dl>`;
  } else if (tab === 'pack' && s) {
    title = 'Satchel';
    kicker = 'Inventory';
    html = '<ul class="contracts">' + Object.entries(s.stock).filter(([,count]) => count > 0).map(([item,count]) => {
      const g = gear.find(entry => entry.name === item);
      return `<li><div><strong>${escape(item)} × ${count}</strong>${g ? '<small>' + g.effect + '</small>' : ''}</div>
        ${g ? '<button data-do="equip" data-item="' + escape(item) + '">' + (s.equipment?.[g.slot] === item ? 'Unequip' : 'Equip') + '</button>' : ''}</li>`;
    }).join('') + '</ul>';
    if (!Object.values(s.stock).some(Boolean)) html = '<p>Your satchel is empty. Complete a contract to earn supplies.</p>';
  } else if (tab === 'town' && s) {
    title = 'Trading post';
    kicker = 'Frontier services';
    html = locations[s.place].kind === 'post' && !s.queue.length ?
      '<div class="route">Bunkhouse<button data-do="rest">Rest · $3</button></div><h3>General store</h3><ul class="contracts">'
      + gear.map(g => `<li><div><strong>${g.name}</strong><small>${g.effect}</small></div><button data-do="buy" data-item="${g.name}" ${s.stock[g.name] ? 'disabled' : ''}>${s.stock[g.name] ? 'Owned' : 'Buy · $' + g.price}</button></li>`).join('')
      + Object.entries(s.stock).filter(([item,count]) => count > 0 && !gear.some(g => g.name === item))
        .map(([item,count]) => `<li><strong>${escape(item)} × ${count}</strong><button data-do="sell" data-item="${escape(item)}">Sell · $2</button></li>`).join('') + '</ul>'
      : '<p>Arrive at a trading post with an empty itinerary to use its services.</p><button data-do="posts">Find trading posts</button>';
  } else if (tab === 'quests' && s) {
    title = 'First days in the Basin';
    kicker = 'Quests';
    html = '<ul class="contracts">' + tutorial.map((quest,i) => `<li><div><strong>${quest.name}</strong><small>${quest.text}</small></div>
      ${s.claimed?.includes(i) ? '<span>Claimed</span>' : quest.done(s) ? '<button data-do="claim" data-job="' + i + '">Claim</button>' : '<span>In progress</span>'}</li>`).join('') + '</ul>';
  } else if (tab === 'journal' && s) {
    title = 'Trail journal';
    kicker = 'Itinerary and dispatches';
    html = '<p id="countdown"></p>' + (s.queue.length ? '<ol>' + s.queue.map(order => '<li>' +
      escape(order.kind === 'travel' ? 'Travel to ' + locations[order.place].name : order.legacy?.label ?? locations[order.place].jobs[order.job]) +
      '</li>').join('') + '</ol><button data-do="cancel">Cancel remaining itinerary</button>' : '') +
      '<ul class="entries">' + s.entries.map(line => '<li>' + escape(line) + '</li>').join('') + '</ul>';
  } else if (tab === 'settings') {
    title = 'Save & settings';
    kicker = 'Local progress';
    html = '<p>Your settler is saved in this browser. Keep an export to carry your progress to another device.</p>'
      + (s ? '<button data-do="export">Export save</button>' : '') + '<label class="import">Restore save<input id="import" type="file" accept=".json,application/json"></label>';
  }
  pane.innerHTML = `<div class="paper-head"><div><div class="kicker">${escape(kicker)}</div><h2 id="heading">${escape(title)}</h2></div>
    <button class="close" data-do="close" aria-label="Close window">×</button></div><div class="paper-body">${html}</div>`;
  pane.hidden = false;
  status();
}

async function change(mutate?: (s: Save | undefined) => Save | undefined, refresh = false) {
  if (!db) return;
  try {
    const previous = JSON.stringify(save);
    save = await update(db,mutate);
    if (refresh || JSON.stringify(save) !== previous) show();
    else status();
  } catch (error) {
    notify(error instanceof Error ? error.message : 'The save could not be updated.');
  }
}
$('#register').addEventListener('submit', async event => {
  event.preventDefault();
  const fields = new FormData(event.target as HTMLFormElement);
  const name = String(fields.get('name')).trim();
  const profession = String(fields.get('profession')) as Save['profession'];
  if (!name || !professions.includes(profession)) return;
  await change(current => current ?? newSave(name,profession,Date.now()),true);
  if (save) { dialog.close(); map?.center(locations[save.place]); }
});
dialog.addEventListener('cancel',event => event.preventDefault());
$<HTMLSelectElement>('[name=profession]').addEventListener('change', event => {
  $('#perk').textContent = perks[(event.target as HTMLSelectElement).selectedIndex];
});
$('#perk').textContent = perks[0];

document.addEventListener('click', event => {
  const button = (event.target as HTMLElement).closest('button');
  if (!button) return;
  const data = button.dataset;
  if (data.window) { tab = tab === data.window ? '' : data.window; show(); }
  if (data.location) {
    const place = locations[Number(data.location)];
    search.value = '';
    kind.value = '';
    matchPlaces();
    map?.center(place);
    select(place);
  }
  if (data.do === 'close') { tab = ''; show(); }
  if (data.do === 'posts') { kind.value = 'post'; matchPlaces(); search.focus(); }
  if (data.do === 'export' && save) {
    const download = document.createElement('a');
    download.href = URL.createObjectURL(new Blob([JSON.stringify(save,null,2)], {type:'application/json'}));
    download.download = 'frontier-legends-save.json';
    download.click();
    setTimeout(() => URL.revokeObjectURL(download.href),1000);
  }
  const action = data.do;
  if (!action || !['travel','work','cancel','equip','buy','sell','rest','claim'].includes(action)) return;
  const place = selected.id, length = minutes, index = Number(data.job);
  void change(s => {
    if (!s) return;
    if (action === 'travel' || action === 'work') schedule(s,place,action === 'work' ? index : -1,length,Date.now());
    if (action === 'cancel') cancel(s,Date.now());
    if (action === 'equip') equip(s,data.item ?? '');
    if (['buy','sell','rest'].includes(action)) town(s,action,data.item ?? '');
    if (action === 'claim' && tutorial[index]?.done(s) && !s.claimed?.includes(index)) {
      (s.claimed ??= []).push(index);
      s.cash += 5;
      s.xp += 20;
    }
    return s;
  },true);
});
document.addEventListener('change', async event => {
  const field = event.target as HTMLInputElement;
  if (field.id === 'duration') { minutes = Number(field.value); show(); $('#duration')?.focus(); }
  if ((field.id === 'import' || field.id === 'create-import') && field.files?.[0] && db) {
    try {
      const candidate: unknown = JSON.parse(await field.files[0].text());
      if (!valid(candidate)) throw new Error('The file is not a supported Frontier Legends save.');
      if (save && !window.confirm('Replace your active settler with this save?')) return;
      save = await restore(db,candidate);
      dialog.close();
      selected = locations[save.place];
      map?.center(selected);
      show();
      notify('Save restored.');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'The file could not be restored.';
      if (dialog.open) $('#perk').textContent = message;
      else notify(message);
    }
  }
});
search.addEventListener('input',matchPlaces);
kind.addEventListener('change',matchPlaces);
$('#zoomin').onclick = () => map?.zoom(1.35);
$('#zoomout').onclick = () => map?.zoom(1/1.35);
$('#recenter').onclick = () => map?.center(locations[save?.place ?? home]);
let drag: { x:number; y:number; left:number; top:number } | undefined;
pane.addEventListener('pointerdown',event => {
  if (!matchMedia('(min-width: 761px) and (pointer: fine)').matches || event.button !== 0 ||
    !(event.target as HTMLElement).closest('.paper-head') || (event.target as HTMLElement).closest('button')) return;
  pane.setPointerCapture(event.pointerId);
  drag = {x:event.clientX,y:event.clientY,left:pane.offsetLeft,top:pane.offsetTop};
});
pane.addEventListener('pointermove',event => {
  if (!drag) return;
  pane.style.left = Math.max(0,Math.min($('#map').clientWidth-pane.offsetWidth,drag.left+event.clientX-drag.x)) + 'px';
  pane.style.top = Math.max(0,Math.min($('#map').clientHeight-pane.offsetHeight,drag.top+event.clientY-drag.y)) + 'px';
});
pane.addEventListener('lostpointercapture',() => { drag = undefined; });

async function start() {
  try {
    db = await openStore();
    setInterval(() => { if (save) void change(); },1000);
    try { save = await update(db); }
    catch {
      tab = 'settings';
      show();
      notify('Your save could not be read. Restore a saved export.');
      return;
    }
    if (save) selected = locations[save.place];
    else dialog.showModal();
    show();

  } catch (error) { notify(error instanceof Error ? error.message : 'Browser storage is unavailable.'); }
}
void start();
void renderMap($('#map'),select).then(result => {
  map = result;
  map.center(selected);
  moveMarker();
}).catch(() => notify('The illustrated map requires WebGL. You can still find landmarks using search.'));
