import { perks, filterSkills } from './ui/character';
import './ui/style.css';
import './ui/paper.css';
import { actionWheel } from './ui/wheel';
import { cancel, newSave, professions, schedule, travelTime, type Save } from './engine/simulation';
import { collectDispatch, dispatch } from './quests/dispatch';
import { train } from './character/skills';
import { commission } from './towns/projects';
import { hud, portraitChoices, windows, updateHud, updateClock } from './ui/hud';
import { escape } from './ui/escape';
import { inventory, windowContent } from './ui/windows';
import { equip, gear, town, tutorial } from './character/progression';
import { openStore, restore, update, valid } from './persistence/store';
import { renderMap } from './rendering/map';
import { home, locations, type Place } from './world/catalog';

const app = document.querySelector<HTMLDivElement>('#app')!;
app.innerHTML = `
<main id="map" aria-label="Territory map">
  ${hud()}
  <section id="wheel" aria-labelledby="site-name" hidden></section>
  <aside id="window" class="paper" aria-labelledby="heading" hidden></aside>
  <div id="message" role="status"></div>
</main>
<dialog id="create"><form id="register">
  <div class="kicker">Cinder Basin Territory</div><h1>Frontier Legends</h1>
  <fieldset><legend>Choose your portrait</legend><div class="portraits">${portraitChoices(0)}</div></fieldset>
  <label>Settler name<input name="name" maxlength="24" required autocomplete="off" placeholder="Enter your name"></label>
  <label>Profession<select name="profession">${professions.map(name => '<option>' + name + '</option>').join('')}</select></label>
  <p id="perk"></p><button class="primary" type="submit">Enter the territory</button><details><summary>Restore a save</summary><input aria-label="Restore a save" id="create-import" type="file" accept=".json,application/json"></details>
</form></dialog>`;

const $ = <T extends HTMLElement = HTMLElement>(select: string) => document.querySelector<T>(select)!;
const pane = $('#window');
const ring = $('#wheel');
const wheel = actionWheel(ring);
const dialog = $<HTMLDialogElement>('#create');
const search = $<HTMLInputElement>('#search');
const kind = $<HTMLSelectElement>('#kind');
let db: IDBDatabase | undefined;
let map: Awaited<ReturnType<typeof renderMap>> | undefined;
let save: Save | undefined;
let selected = locations[home], tab = '', minutes = 1;
let messageTimer: number | undefined;

function notify(message: string) {
  $('#message').textContent = message;
  clearTimeout(messageTimer);
  messageTimer = window.setTimeout(() => { $('#message').textContent = ''; }, 6500);
}
function dismiss() {
  if (tab === 'work') { tab = ''; show(); }
}
function select(place: Place, job = -1) {
  if (!save) return;
  if (search.value || kind.value) { search.value=''; kind.value=''; matchPlaces(); }
  wheel.open(job);
  selected = place;
  tab = 'work';
  if (innerWidth < 761) search.blur();
  show();
}
function matchPlaces() {
  const value = search.value.trim().toLowerCase();
  map?.search(value, kind.value);
  const found = locations.filter(place => (place.name+' '+place.jobs.join(' ')).toLowerCase().includes(value) && (!kind.value || place.kind === kind.value));
  $('#results').innerHTML = value || kind.value ? found.map(place =>
    '<button data-location="' + place.id + '">' + place.name + '</button>').join('') || '<p>No landmarks found.</p>' : '';
}
function moveMarker() {
  const active = save?.queue[0];
  const quest = save && dispatch(save);
  map?.show(tab === 'work' ? selected.id : undefined,save?.place ?? home,quest?.complete ? undefined : quest?.place,active?.kind === 'travel' && save ? {
    to:active.place,end:active.end,start:active.start ?? active.end-travelTime(save.place,active.place,save.profession,!!save.equipment?.mount),
  } : undefined);
}
function status() {
  if (save) updateClock(save, Date.now());
}
function show() {
  if (save) updateHud(save);
  ring.hidden = tab !== 'work' || !save;
  if (save && !ring.hidden) wheel.draw(save,selected,minutes);
  moveMarker();
  if (tab!=='pack') inventory.reset();
  const content = windowContent(tab,save);
  pane.hidden = !content;
  if (content) {
    const [title, kicker, html] = content;
    const previousTop = pane.dataset.tab === tab ? pane.querySelector('.paper-body')?.scrollTop ?? 0 : 0;
    const active=(tab==='pack' || tab==='character') && pane.contains(document.activeElement) ? document.activeElement as HTMLElement : null;
    const controls='button,select';
    const index=active ? [...pane.querySelectorAll(controls)].indexOf(active) : -1;
    const gridTop=pane.querySelector('.bag-grid')?.scrollTop ?? 0;
    const sheet = tab==='character' && pane.dataset.tab===tab ? pane.querySelector<HTMLElement>('.training') : null;
    const skillTop = sheet?.querySelector('.skills')?.scrollTop ?? 0;
    pane.dataset.tab = tab;
    pane.innerHTML = `<div class="paper-head"><div><div class="kicker">${escape(kicker)}</div><h2 id="heading">${escape(title)}</h2></div>
      <button class="close" data-do="close" aria-label="Close window">×</button></div><div class="paper-body">${html}</div>`;
    $('.paper-body').scrollTop = previousTop;
    if (tab==='pack') {
      $('.bag-grid').scrollTop=gridTop;
      if (active) {
        const next=[...pane.querySelectorAll<HTMLElement>(controls)].find(el=>
          active.dataset.do==='equip' ? el.dataset.do==='equip' :
          active.dataset.inspect!==undefined ? el.dataset.inspect===active.dataset.inspect && el.dataset.pocket===active.dataset.pocket :
          el.isEqualNode(active));
        (next ?? pane.querySelectorAll<HTMLElement>(controls)[index])?.focus({preventScroll:true});
      }
    }
    if (sheet) {
      filterSkills($('.training'), sheet.dataset.filter ?? 'all');
      $('.skills').scrollTop = skillTop;
      const next = pane.querySelectorAll<HTMLButtonElement>(controls)[index];
      if (next?.disabled) next.closest('li')?.querySelector<HTMLButtonElement>('.find-job')?.focus({preventScroll:true});
      else next?.focus({preventScroll:true});
    }
    keepInView();
  }
  for (const button of document.querySelectorAll<HTMLElement>('nav button')) {
    button.setAttribute('aria-pressed',String(button.dataset.window === tab));
  }
  status();
}
function focusSite(place: Place, job?: number) {
  const term = search.value.trim().toLowerCase();
  const match = term ? place.jobs.findIndex(name=>name.toLowerCase().includes(term)) : -1;
  map?.center(place);
  select(place,job ?? Math.max(0,match));
}

async function change(mutate?: (s: Save | undefined) => Save | undefined, refresh = false) {
  if (!db) return;
  try {
    const previous = JSON.stringify(save);
    save = await update(db,mutate);
    if (refresh || JSON.stringify(save) !== previous) show();
    else status();
  } catch (error) {
    const message = error instanceof Error ? error.message : 'The save could not be updated.';
    if (dialog.open) $('#perk').textContent = message;
    else notify(message);
  }
}
inventory.bind(pane,show,(name,on)=>{
  void change(s=>{
    const g=gear.find(g=>g.name===name);
    if (s && g && (s.equipment?.[g.slot]===name)!==on) equip(s,name);
    return s;
  });
});

$('#register').addEventListener('submit', async event => {
  event.preventDefault();
  const fields = new FormData(event.target as HTMLFormElement);
  const name = String(fields.get('name')).trim();
  const profession = String(fields.get('profession')) as Save['profession'];
  if (!name) { $('#perk').textContent = 'Enter a name for your settler.'; return; }
  if (!professions.includes(profession)) return;
  await change(current => current ?? newSave(name,profession,Date.now(),Number(fields.get('portrait'))),true);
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
  if (data.location !== undefined) focusSite(locations[Number(data.location)]);
  if (data.length !== undefined) { minutes=Number(data.length); show(); }
  if (data.ride !== undefined) { wheel.open(3); show(); }
  if (data.skillFilter) {
    filterSkills($('.training'), data.skillFilter);
    $('.skills').scrollTop = 0;
  }
  if (data.face !== undefined) {
    void change(s => {
      if (s) s.portrait = Number(data.face);
      return s;
    });
  }
  if (data.do === 'close') { tab = ''; show(); }
  if (data.do === 'posts' || data.find) {
    tab = '';
    show();
    search.value = data.find ?? '';
    kind.value = data.find ? '' : 'post';
    matchPlaces();
    search.focus();
  }
  if (data.do === 'locate' && save) {
    const quest = dispatch(save);
    if (quest) {
      minutes = quest.amount - quest.progress > 1 ? 5 : 1;
      focusSite(locations[quest.place],quest.job);
    }
  }
  if (data.do === 'export' && save) {
    const download = document.createElement('a');
    download.href = URL.createObjectURL(new Blob([JSON.stringify(save,null,2)], {type:'application/json'}));
    download.download = 'frontier-legends-save.json';
    download.click();
    setTimeout(() => URL.revokeObjectURL(download.href),1000);
  }
  const action = data.do;
  if (!action || !['travel','work','cancel','equip','buy','sell','rest','claim','train','dispatch','build'].includes(action)) return;
  const place = selected.id, length = minutes, index = Number(data.job);
  const currentPlace = save?.place;
  void change(s => {
    if (!s) return;
    if (action === 'train') train(s,index);
    if (action === 'dispatch') collectDispatch(s,index);
    if (action === 'build' && currentPlace !== undefined) commission(s,currentPlace,Date.now());
    if (action === 'travel' || action === 'work') {
      schedule(s,place,action === 'work' ? index : -1,length,Date.now());
      if (innerWidth <= 760 || action==='travel') tab = '';
    }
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
$('#map').addEventListener('pointerdown',e=>{
  if ((e.target as Element).closest('.terrain,#survey')) dismiss();
},true);
$('#map').addEventListener('wheel',e=>{
  if ((e.target as Element).closest('.terrain,.pin')) dismiss();
},true);
search.addEventListener('focus',dismiss);
search.addEventListener('input',matchPlaces);
kind.addEventListener('change',matchPlaces);
$('#zoomin').onclick = () => map?.zoom(1.35);
$('#zoomout').onclick = () => map?.zoom(1/1.35);
$('#recenter').onclick = () => map?.follow();
$('#toggle-quest').onclick = () => {
  const content = $('#objective');
  content.hidden = !content.hidden;
  $('#toggle-quest').setAttribute('aria-expanded', String(!content.hidden));
};
document.addEventListener('keydown', event => {
  if (dialog.open || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === 'Escape') {
    if (!ring.hidden) {
      const pin = document.querySelector<HTMLElement>('.pin.active');
      dismiss();
      pin?.focus({preventScroll:true});
      return;
    }
    if (search.value || kind.value) { search.value=''; kind.value=''; matchPlaces(); }
    else { tab = ''; show(); }
    return;
  }
  if ((event.target as HTMLElement).matches('input, select, textarea')) return;
  if (['+','=','-'].includes(event.key)) dismiss();
  if (event.key === '+' || event.key === '=') map?.zoom(1.35);
  if (event.key === '-') map?.zoom(1/1.35);
  if (event.key === '/') { event.preventDefault(); search.focus(); }
  const item = windows[Number(event.key)-1];
  if (item) { tab = tab===item[0] ? '' : item[0]; show(); }
});
function keepInView() {
  if (!pane.style.left || pane.hidden || innerWidth < 761) return;
  pane.style.left = Math.max(0,Math.min(innerWidth-pane.offsetWidth,pane.offsetLeft)) + 'px';
  pane.style.top = Math.max(0,Math.min(innerHeight-pane.offsetHeight,pane.offsetTop)) + 'px';
}
window.addEventListener('resize',keepInView);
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
    if (save) { selected = locations[save.place]; map?.center(selected); }
    else dialog.showModal();
    show();

  } catch (error) { notify(error instanceof Error ? error.message : 'Browser storage is unavailable.'); }
}
void start();
void renderMap($('#map'),p=>{
  if (tab==='work' && selected.id===p.id) { dismiss(); return; }
  const keyboard = document.activeElement?.matches('.pin:focus-visible');
  select(p);
  if (keyboard) ring.querySelector('button')?.focus({preventScroll:true});
},dismiss).then(result => {
  map = result;
  map.center(selected);
  matchPlaces();
  moveMarker();
}).catch(() => notify('The illustrated map requires WebGL. You can still find landmarks using search.'));
