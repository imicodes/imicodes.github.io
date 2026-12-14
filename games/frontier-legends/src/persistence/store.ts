import { maxRank, skills } from '../character/skills';
import { buildings, tier } from '../towns/projects';
import { chapters } from '../quests/dispatch';
import { advance, newSave, professions, type Save } from '../engine/simulation';
import { locations } from '../world/catalog';

export const LEGACY_KEY = 'frontier-legends-v01';
const sites = [58, 66, 7, 82, 26, 63, 17, 96, 77, 52];
const resources = ['Wheat','Fish','Herbs','Beef','Horse feed','Hide','Copper','Iron','Gold dust',
  'Map fragments','Clay','Relics','Timber','Pelt','Berries','Letters','Boards','Silver','Stone','Antlers',
  'Coal','Badges','Cargo','Reports','Treasure','Gold','Crystals','Tools','Freight','Steel'];
const number = (value: unknown, fallback = 0) =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : fallback;

export function migrate(raw: string | null, now: number): Save | undefined {
  if (!raw) return;
  try {
    const old = JSON.parse(raw);
    if (typeof old?.name !== 'string' || !old.name.trim()) return;
    const save = newSave(old.name.trim().slice(0, 24), 'Adventurer', now);
    const level = Math.min(10000, Math.max(1, Math.floor(number(old.level, 1))));
    save.xp = number(old.xp) + 50 * (level - 1) * level;
    if (Array.isArray(old.skills)) {
      const legacy = [undefined,0,1,19,5,undefined,undefined,4,13,16,15,17,undefined,8,14,12,undefined,undefined,undefined,undefined];
      save.ranks = legacy.map(index => index === undefined ? 0 : Math.min(maxRank, Math.floor(number(old.skills[index]))));
    }
    save.workCount = Math.floor(number(old.jobs));
    save.cash = number(old.cash) + number(old.bank);
    save.energy = Math.min(100, number(old.energy, 100));
    save.last = Math.min(now, number(old.last, now));
    save.place = sites[old.location] ?? save.place;
    save.seen = [...new Set([save.place, ...(Array.isArray(old.visited) ? old.visited.flatMap(
      (id: number) => sites[id] === undefined ? [] : [sites[id]]) : [])])];
    save.stock = Object.fromEntries(Object.entries(old.inventory ?? {}).filter(([, count]) => number(count) > 0)) as Save['stock'];
    save.equipment = Object.fromEntries(Object.entries(old.equipment ?? {}).filter(([, item]) => typeof item === 'string')) as Record<string, string>;
    const oldClaims = [0, 3, 1, 5, 8];
    if (Array.isArray(old.quests)) save.claimed = oldClaims.flatMap((legacy, index) => old.quests.includes(legacy) ? [index] : []);
    const action = old.action;
    if (action && number(action.end) > 0) {
      if (action.type === 'travel' && sites[action.to] !== undefined) {
        save.queue.push({ kind: 'travel', place: sites[action.to], job: -1, minutes: 0, end: action.end });
      } else if (action.type === 'job' && resources[action.id]) {
        save.queue.push({ kind: 'job', place: save.place, job: action.id % 3, minutes: 1, end: action.end,
          legacy: { label: String(action.name ?? 'Legacy contract'), xp: number(action.xp),
            cash: number(action.cash), resource: resources[action.id], count: 1 } });
      }
    }
    save.entries = ['Imported your previous frontier record.'];
    advance(save, now);
    return save;
  } catch {
    return undefined;
  }
}

const safe = (value: unknown): value is number => typeof value === 'number' && number(value, -1) >= 0;
const bounded = (value: unknown, limit: number) => safe(value) && Number.isInteger(value) && value <= limit;
const site = (value: number) => Number.isInteger(value) && !!locations[value];
export function valid(value: unknown): value is Save {
  const s = value as Save | undefined;
  return !!s && s.schema === 1 && typeof s.name === 'string' && !!s.name.trim() && s.name.length <= 24
    && professions.includes(s.profession) && [s.xp, s.cash, s.energy, s.last].every(safe) && s.energy <= 100
    && (s.towns === undefined || (!!s.towns && typeof s.towns === 'object' && !Array.isArray(s.towns)
      && Object.entries(s.towns).every(([id, rank]) => String(Number(id)) === id && locations[Number(id)]?.kind === 'post' && bounded(rank, buildings.length))))
    && (s.project === undefined || (!!s.project && safe(s.project.end) && site(s.project.place)
      && locations[s.project.place].kind === 'post' && tier(s,s.project.place) < buildings.length))
    && (s.portrait === undefined || bounded(s.portrait, 3))
    && (s.workCount === undefined || bounded(s.workCount, Number.MAX_SAFE_INTEGER))
    && (s.chapter === undefined || bounded(s.chapter, chapters.length))
    && (s.chapterProgress === undefined || bounded(s.chapterProgress, chapters[s.chapter ?? 0]?.amount ?? 0))
    && (s.ranks === undefined || (Array.isArray(s.ranks) && s.ranks.length === skills.length && s.ranks.every(r => bounded(r, maxRank))))
    && site(s.place) && Array.isArray(s.seen) && s.seen.every(site)
    && !!s.stock && typeof s.stock === 'object' && !Array.isArray(s.stock) && Object.values(s.stock).every(safe)
    && (!s.equipment || (typeof s.equipment === "object" && !Array.isArray(s.equipment) && Object.values(s.equipment).every(item => typeof item === "string")))
    && (!s.claimed || (Array.isArray(s.claimed) && s.claimed.every(safe)))
    && Array.isArray(s.entries) && s.entries.every(line => typeof line === 'string')
    && Array.isArray(s.queue) && s.queue.length <= 8 && s.queue.every((o, i) =>
      !!o && site(o.place) && safe(o.end) && (!i || o.end >= s.queue[i - 1].end)
      && (o.start === undefined || (safe(o.start) && o.start < o.end))
      && (o.experience === undefined || safe(o.experience)) && (o.wage === undefined || safe(o.wage))
      && (o.kind === 'travel' ? o.job === -1 && o.minutes === 0 && !o.legacy :
        o.kind === 'job' && (o.reserved === undefined || (safe(o.reserved) && o.reserved <= 100)) && !!locations[o.place].jobs[o.job] && [1, 5, 15].includes(o.minutes)
        && (!o.legacy || (typeof o.legacy.label === 'string' && typeof o.legacy.resource === 'string'
          && [o.legacy.xp, o.legacy.cash, o.legacy.count].every(safe)))));
}

export function openStore(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('frontier-legends', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('records');
    request.onsuccess = () => {
      request.result.onversionchange = () => request.result.close();
      resolve(request.result);
    };
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error('Close older Frontier Legends tabs and reload.'));
  });
}

export function update(db: IDBDatabase, mutate?: (save: Save | undefined) => Save | undefined): Promise<Save | undefined> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction('records', 'readwrite');
    const store = tx.objectStore('records');
    const current = store.get('current');
    const backup = store.get('backup');
    let result: Save | undefined;
    let failure: unknown;
    backup.onsuccess = () => {
      try {
        const now = Date.now();
        const prior = valid(current.result) ? current.result : undefined;
        const fallback = valid(backup.result) ? backup.result : undefined;
        let legacy: string | null = null;
        if (!prior && !fallback) {
          try { legacy = localStorage.getItem(LEGACY_KEY); } catch { /* Storage can be restricted. */ }
        }
        result = prior ?? fallback ?? migrate(legacy, now);
        if (!result && current.result !== undefined) throw new Error('Your save is damaged. Restore a saved export.');
        const before = result && JSON.stringify(result);
        if (result) advance(result, now);
        if (mutate) result = mutate(result);
        if (result && (!prior || before !== JSON.stringify(result))) {
          store.put(prior && before ? JSON.parse(before) : result, 'backup');
          store.put(result, 'current');
        }
      } catch (error) {
        failure = error;
        tx.abort();
      }
    };
    tx.oncomplete = () => resolve(result);
    tx.onabort = () => reject(failure ?? tx.error);
  });
}

export function restore(db: IDBDatabase, candidate: Save): Promise<Save> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction('records', 'readwrite');
    const records = tx.objectStore('records');
    const current = records.get('current');
    current.onsuccess = () => {
      if (valid(current.result)) records.put(current.result, 'backup');
      advance(candidate, Date.now());
      records.put(candidate, 'current');
    };
    tx.oncomplete = () => resolve(candidate);
    tx.onabort = () => reject(tx.error);
  });
}