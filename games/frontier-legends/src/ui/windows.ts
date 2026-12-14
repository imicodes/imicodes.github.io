import { contract, travelTime, durations, type Save } from '../engine/simulation';
import { gear, tutorial } from '../character/progression';
import { level, availablePoints, maxRank, skills, jobSkill } from '../character/skills';
import { locations, type Place } from '../world/catalog';
import { dispatch, chapters } from '../quests/dispatch';
import { buildings, tier } from '../towns/projects';
import { time, portraitChoices } from './hud';

export const escape = (value: string) => value.replace(/[&<>"']/g, char =>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]!));

function work(s: Save, selected: Place, minutes: number) {
  const from = s.queue.at(-1)?.place ?? s.place;
  const travel = travelTime(from,selected.id,s.profession,!!s.equipment?.mount);
  const quest = dispatch(s);
  const jobs = selected.jobs.map((job,index) => {
    const r = contract(selected.id,index,minutes,s.profession,s.equipment,s.ranks,tier(s,selected.id));
    const tracked = quest?.place === selected.id && quest.job === index && !quest.complete;
    return `<li class="${tracked?'tracked':''}">
      <div><strong>${job}</strong>
      <small>${r.skill} ${r.rank} · ${r.cost} energy${tracked?' · Quest':''}</small>
      <small>$${r.cash} · ${r.xp} XP · ${r.resource} × ${r.count}</small></div>
      <button data-do="work" data-job="${index}">${s.queue.length ? 'Queue' : 'Accept'}</button></li>`;
  });
  return `<div class="route">${travel ? 'Travel · ' + time(travel) : s.queue.length ? 'Last queued stop' : 'At this landmark'}
    ${travel ? '<button data-do="travel">Travel here</button>' :
      selected.kind === 'post' && !s.queue.length ? '<button data-window="town">Visit town</button>' : ''}</div>
    <label class="duration">Contract length<select id="duration">${durations.map(value =>
      '<option value="' + value + '"' + (value === minutes ? ' selected' : '') + '>' + value + ' min</option>').join('')}</select></label>
    <ul class="contracts">${jobs.join('')}</ul>`;
}

function character(s: Save) {
  const points = availablePoints(s);
  const nearby = [...locations].sort((a,b)=>travelTime(s.place,a.id,s.profession)-travelTime(s.place,b.id,s.profession));
  const examples = new Map<number,string>();
  for (const p of nearby) {
    p.jobs.forEach((name,j) => {
      const skill = jobSkill(p.id,j);
      if (!examples.has(skill)) examples.set(skill,name);
    });
  }
  const list = skills.map((skill,index) => {
    const rank = s.ranks?.[index] ?? 0;
    const example = examples.get(index);
    return `<li><div><strong>${skill} · ${rank}/${maxRank}</strong><small><button class="find-job" data-find="${example}" title="Find this contract">${example} ›</button></small></div>
      <button aria-label="Train ${skill}" data-do="train" data-job="${index}" ${!points || rank >= maxRank ? 'disabled':''}>+</button></li>`;
  });
  return `<div class="portraits">${portraitChoices(s.portrait ?? 0,true)}</div>
    <div class="record">Level ${level(s.xp)} · ${s.xp} XP · ${s.seen.length} of ${locations.length} landmarks</div>
    <h3>Skills · ${points} ${points===1?'point':'points'} available</h3>
    <small>Each rank adds $1 and 1 XP per three minutes of matching work, rounded up. Earn two points per level.</small>
    <ul class="contracts skills">${list.join('')}</ul>`;
}

function pack(s: Save) {
  const items = Object.entries(s.stock).filter(([,count]) => count > 0);
  if (!items.length) return '<p>Your satchel is empty. Complete a contract to earn supplies.</p>';
  return '<ul class="contracts">' + items.map(([item,count]) => {
    const g = gear.find(entry => entry.name === item);
    return `<li><div><strong>${escape(item)} × ${count}</strong>${g ? '<small>' + g.effect + '</small>' : ''}</div>
      ${g ? '<button data-do="equip" data-item="' + escape(item) + '">' + (s.equipment?.[g.slot] === item ? 'Unequip' : 'Equip') + '</button>' : ''}</li>`;
  }).join('') + '</ul>';
}

function project(s: Save) {
  if (s.project) {
    return `<p>${buildings[tier(s,s.project.place)].name} at ${locations[s.project.place].name} · <b data-until="${s.project.end}"></b></p>`;
  }
  const next = buildings[tier(s,s.place)];
  if (!next) return '<p>All local improvements complete.</p>';
  const goods = Object.entries(next.goods).map(([key,value])=>key + ' ' + (s.stock[key]??0) + '/' + value);
  return `<div class="improve"><strong>${next.name}</strong><small>${next.text}</small>
    <p>${goods.join(' · ')}</p><button data-do="build">Build · $${next.cost} · ${next.minutes} min</button></div>`;
}
function tradingPost(s: Save) {
  const rank = tier(s,s.place);
  if (locations[s.place].kind !== 'post' || s.queue.length) {
    return (s.project ? project(s) : '') +
      '<p>Arrive at a trading post with an empty itinerary to use its services.</p><button data-do="posts">Find trading posts</button>';
  }
  const sale = rank ? 3 : 2;
  const items = gear.map(g => `<li><div><strong>${g.name}</strong><small>${g.effect}</small></div><button data-do="buy" data-item="${g.name}" ${s.stock[g.name] ? 'disabled' : ''}>${s.stock[g.name] ? 'Owned' : 'Buy · $' + g.price}</button></li>`);
  const goods = Object.entries(s.stock).filter(([item,count]) => count > 0 && !gear.some(g => g.name === item))
    .map(([item,count]) => `<li><strong>${escape(item)} × ${count}</strong><button data-do="sell" data-item="${escape(item)}">Sell · $${sale}</button></li>`);
  return `<div class="route">Bunkhouse<button data-do="rest">Rest · $${rank>=2?1:3}</button></div>
    <h3>Town projects · ${rank}/3</h3>${project(s)}
    <h3>General store</h3><ul class="contracts">${items.join('')}${goods.join('')}</ul>`;
}
function quests(s: Save) {
  const current = dispatch(s);
  const story = current ? `<div class="dispatch"><div class="kicker">Chapter ${current.index+1} of ${chapters.length}</div>
    <h3>${current.title}</h3><p>“${current.line}” <i>— ${current.npc}</i></p>
    <strong>${current.action} · ${current.progress}/${current.amount} min</strong><small>${current.landmark} · $${current.cash} · ${current.xp} XP</small>
    <button data-do="${current.complete?'dispatch':'locate'}" data-job="${current.index}">${current.complete?'Collect reward':'Show on map'}</button></div>`
    : '<p>The valley is free. All eight dispatches have been delivered.</p>';
  return story + '<h3>First days in the Basin</h3><ul class="contracts">' +
    tutorial.map((quest,i) => `<li><div><strong>${quest.name}</strong><small>${quest.text}</small></div>
      ${s.claimed?.includes(i) ? '<span>Claimed</span>' : quest.done(s) ? '<button data-do="claim" data-job="' + i + '">Claim</button>' : '<span>In progress</span>'}</li>`).join('') + '</ul>';
}

function journal(s: Save) {
  const list = s.queue.map(order => {
    const label = order.kind === 'travel' ? 'Travel to ' + locations[order.place].name :
      order.legacy?.label ?? locations[order.place].jobs[order.job];
    return `<li>${escape(label)} · <b data-until="${order.end}"></b></li>`;
  });
  return (list.length ? '<ol>' + list.join('') + '</ol><button data-do="cancel">Cancel remaining itinerary</button>' : '<p>Itinerary clear</p>') +
    (s.project ? project(s) : '') +
    '<ul class="entries">' + s.entries.map(line => '<li>' + escape(line) + '</li>').join('') + '</ul>';
}

export function windowContent(tab: string, s: Save | undefined, selected: Place, minutes: number) {
  if (tab === 'settings') return ['Save & settings','Frontier Legends · v0.4.2',
    '<p>Your settler is saved in this browser. Keep an export to carry your progress to another device.</p>' +
    (s ? '<button data-do="export">Export save</button>' : '') +
    '<label class="import">Restore save<input id="import" type="file" accept=".json,application/json"></label>'];
  if (!s) return;
  switch(tab) {
    case 'character': return [s.name, s.profession, character(s)];
    case 'pack': return ['Satchel', 'Inventory', pack(s)];
    case 'town': return ['Trading post', locations[s.place].name, tradingPost(s)];
    case 'quests': return ['The lost survey', 'Quest book', quests(s)];
    case 'journal': return ['Trail journal','Itinerary and dispatches',journal(s)];
    case 'work': return [selected.name, s.seen.includes(selected.id)?'Surveyed':'Unvisited',work(s,selected,minutes)];
  }
}
