import type { Save } from '../engine/simulation';
import { availablePoints, level, threshold } from '../character/skills';
import { dispatch, chapters } from '../quests/dispatch';
import { locations } from '../world/catalog';

export const windows = [
  ['character','Character'], ['pack','Satchel'], ['town','Trading post'],
  ['quests','Quests'], ['journal','Journal'], ['settings','Save & settings'],
];

export const portraits = ['Red scarf', 'Prairie hat', 'Buckskin jacket', 'Black hat'];

export function portraitChoices(selected: number, editing = false) {
  return portraits.map((label,i) => editing ?
    `<button class="face face-${i}" aria-label="${label}" aria-pressed="${selected===i}" title="${label}" data-face="${i}"></button>` :
    `<label title="${label}"><input type="radio" name="portrait" value="${i}" aria-label="${label}" ${i===selected?'checked':''}><span class="face face-${i}"></span></label>`
  ).join('');
}

export function time(ms: number) {
  const seconds = Math.max(0,Math.ceil(ms/1000));
  return seconds >= 60 ? Math.floor(seconds/60) + 'm ' + seconds%60 + 's' : seconds + 's';
}

export function hud() {
  return `
  <section id="stats" class="frame">
    <button data-window="character" id="profile" title="Character and skills" aria-label="Open settler profile"></button>
    <div class="identity">
      <strong id="settler"></strong>
      <div id="profession"></div>
      <div class="meter energy"><i></i><span></span></div>
      <div class="meter xp"><i></i><span></span></div>
    </div>
    <span id="balance"><i class="art icon-6"></i><b></b></span>
  </section>
  <div id="titleplate" class="frame">
    <strong>Frontier Legends</strong>
    <span id="position"></span>
  </div>
  <div id="survey" class="frame">
    <canvas id="overview" title="Jump to a point on the map" width="320" height="200"></canvas>
    <div class="zoom">
      <button id="zoomout" aria-label="Zoom out" title="Zoom out">−</button>
      <button id="recenter" aria-label="Center on settler" title="Center on settler"><i class="art icon-7"></i></button>
      <button id="zoomin" aria-label="Zoom in" title="Zoom in">+</button>
    </div>
    <div class="search">
      <input id="search" type="search" autocomplete="off" aria-label="Search landmarks and jobs" placeholder="Find a landmark">
      <select id="kind" aria-label="Location type"><option value="">All</option><option value="farm">Farms</option><option value="ranch">Ranches</option><option value="mine">Mines</option><option value="post">Trading posts</option><option value="wilds">Trailheads</option></select>
      <div id="results"></div>
    </div>
  </div>
  <section id="trail" class="frame" aria-label="Tracked quest">
    <button id="toggle-quest" type="button" aria-expanded="true" aria-controls="objective"><span>The lost survey</span><small></small></button>
    <div id="objective"></div>
  </section>
  <nav class="frame" aria-label="Game windows">
    ${windows.map(([id,label],i)=>`<button data-window="${id}" aria-label="${label}" title="${label} (${i+1})"><i class="art icon-${i}"></i><span>${i===5?'Settings':label}</span></button>`).join('')}
  </nav>
  <button id="orders" class="frame" data-window="journal" title="View itinerary" aria-label="View itinerary">
    <span id="order-count"></span><strong id="activity"></strong><progress id="elapsed" max="1" value="0"></progress>
  </button>`;
}

export function updateHud(s: Save) {
  const rank = level(s.xp);
  const xp = s.xp - threshold(rank);
  document.querySelector('#settler')!.textContent = s.name + ' · Lv ' + rank;
  const points = availablePoints(s);
  document.querySelector('#profession')!.textContent = s.profession + (points ? ' · ' + points + (points===1?' skill pt':' skill pts') : '');
  document.querySelector('#profile')!.className = 'face face-' + (s.portrait ?? 0);
  document.querySelector('#balance b')!.textContent = '$' + s.cash;
  document.querySelector('#position')!.textContent = locations[s.place].name;
  for (const [key,current,total,label] of [['energy',Math.floor(s.energy),100,'Energy'],['xp',xp,100*rank,'XP']] as const) {
    document.querySelector<HTMLElement>('.' + key + ' i')!.style.width = (100*current/total)+'%';
    document.querySelector('.' + key + ' span')!.textContent = label + '  ' + current + ' / ' + total;
  }
  const quest = dispatch(s);
  document.querySelector('#toggle-quest small')!.textContent = quest ? (quest.index + 1) + ' / ' + chapters.length : 'Complete';
  document.querySelector('#objective')!.innerHTML = quest ? `
    <strong>${quest.title}</strong>
    <span>${quest.action} · ${quest.progress}/${quest.amount} min</span>
    <button data-do="${quest.complete?'dispatch':'locate'}" data-job="${quest.index}">${quest.complete?'Collect $'+quest.cash+' · '+quest.xp+' XP':quest.landmark}</button>`
    : '<span>Water rights secured for the valley.</span>';
}

export function updateClock(s: Save, now: number) {
  const active = s.queue[0];
  const activity = document.querySelector('#activity')!;
  const bar = document.querySelector<HTMLProgressElement>('#elapsed')!;
  const label = active && (active.kind === 'travel' ? 'Travelling to ' + locations[active.place].name :
    active.legacy?.label ?? locations[active.place].jobs[active.job]);
  activity.textContent = active ? label + ' · ' + time(active.end-now) : 'Itinerary clear';
  const start = active?.start ?? (active ? active.end - 60000 * (active.minutes || 1) : now);
  bar.hidden = !active;
  if (active) bar.value = Math.max(0, (now-start)/(active.end-start));
  document.querySelector('#order-count')!.textContent = active ? 'Itinerary · ' + s.queue.length + ' / 8' : locations[s.place].name;
  for (const el of document.querySelectorAll<HTMLElement>('[data-until]')) el.textContent = time(Number(el.dataset.until)-now);
}
