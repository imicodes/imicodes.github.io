import { finishProject, tier, type Project, type Improvements } from '../towns/projects';
import { jobSkill, skills } from '../character/skills';
import { recordWork } from '../quests/dispatch';
import { home, locations } from '../world/catalog';

export const professions = ['Adventurer', 'Gunslinger', 'Worker', 'Merchant', 'Explorer'] as const;
export type Profession = typeof professions[number];
export type Order = { kind: 'travel' | 'job'; place: number; job: number; minutes: number; reserved?: number; end: number; start?: number; wage?: number; experience?: number; legacy?: { label: string; xp: number; cash: number; resource: string; count: number } };
export type Save = {
  schema: 1; name: string; profession: Profession; xp: number; cash: number; energy: number;
  place: number; seen: number[]; stock: Record<string, number>; queue: Order[]; last: number;
  project?: Project; towns?: Improvements;
  portrait?: number; ranks?: number[]; chapter?: number; chapterProgress?: number; workCount?: number;
  entries: string[]; equipment?: Record<string, string>; claimed?: number[];
};
export const durations = [1, 5, 15];
export function newSave(name: string, profession: Profession, now: number, portrait = 0): Save {
  return { schema: 1, portrait, name, profession, xp: 0, cash: 0, energy: 100, place: home, seen: [home],
    stock: {}, queue: [], last: now, entries: [] };
}
export function travelTime(from: number, to: number, profession: Profession, mounted = false) {
  const a = locations[from], b = locations[to];
  return Math.ceil(Math.hypot(a.x - b.x, a.y - b.y) * (profession === 'Explorer' ? 75 : 100) * (mounted ? .75 : 1));
}
export function contract(place: number, job: number, minutes: number, profession: Profession, equipment?: Save["equipment"], ranks?: number[], townRank = 0) {
  const grade = job + ((locations[place].region + 3) % 4);
  const bonus = profession === 'Gunslinger' && locations[place].kind === 'wilds';
  const skill = jobSkill(place, job);
  const rank = ranks?.[skill] ?? 0;
  const extra = rank * Math.ceil(minutes / 3);
  return { skill: skills[skill], rank, cost: Math.max(1, Math.ceil(4 + minutes * (profession === 'Worker' ? 0.7 : 1)) - Number(!!equipment?.tool) - Number(!!equipment?.boots)),
    xp: extra + (4 + grade) * minutes + (profession === 'Adventurer' ? minutes : 0) + Number(!!equipment?.hat) + Number(!!equipment?.coat),
    cash: extra + (townRank >= 3 ? 2 * minutes : 0) + (3 + grade) * minutes + (profession === 'Merchant' ? minutes : 0),
    count: Math.ceil(minutes / 2) + Number(bonus), resource: locations[place].resource };
}
function record(save: Save, line: string) {
  save.entries = [line, ...save.entries].slice(0, 20);
}
export function advance(save: Save, now: number) {
  while (save.queue[0]?.end <= now) {
    const order = save.queue.shift()!;
    const place = locations[order.place];
    if (order.kind === 'travel') {
      save.place = place.id;
      if (!save.seen.includes(place.id)) save.seen.push(place.id);
      record(save, 'Arrived at ' + place.name + '.');
    } else {
      const reward = order.legacy ?? contract(place.id, order.job, order.minutes, save.profession, save.equipment);
      const xp = order.experience ?? reward.xp;
      const cash = order.wage ?? reward.cash;
      save.xp += xp;
      save.cash += cash;
      save.workCount = (save.workCount ?? 0) + 1;
      if (!order.legacy) recordWork(save, place.id, order.job, order.minutes);
      save.stock[reward.resource] = (save.stock[reward.resource] ?? 0) + reward.count;
      record(save, (order.legacy?.label ?? place.jobs[order.job]) + ' completed · +' + xp + ' XP · $' + cash);
    }
  }
  const completed = finishProject(save, now);
  if (completed) record(save, completed);
  const recovered = Math.floor((now - save.last) / 60000);
  if (recovered > 0) {
    save.energy = Math.min(100, save.energy + recovered);
    save.last += recovered * 60000;
  }
}
export function schedule(save: Save, place: number, job: number, minutes: number, now: number) {
  advance(save, now);
  const reward = job < 0 ? null : contract(place, job, minutes, save.profession, save.equipment, save.ranks, tier(save, place));
  if (reward && reward.cost > save.energy) throw new Error('Rest to recover energy before taking this contract.');
  const tail = save.queue.at(-1);
  const from = tail?.place ?? save.place;
  const count = Number(from !== place) + Number(reward !== null);
  if (save.queue.length + count > 8) throw new Error('Your itinerary is full.');
  let end = Math.max(now, save.last, tail?.end ?? 0);
  if (from !== place) {
    const start = end;
    end += travelTime(from, place, save.profession, !!save.equipment?.mount);
    save.queue.push({ kind: 'travel', place, job: -1, minutes: 0, start, end });
  }
  if (reward) {
    save.energy -= reward.cost;
    save.queue.push({ kind: 'job', place, job, minutes, reserved: reward.cost,
      experience: reward.xp, wage: reward.cash, start: end, end: end + minutes * 60000 });
  }
}
export function cancel(save: Save, now: number) {
  advance(save, now);
  for (const order of save.queue) {
    if (order.kind === 'job' && !order.legacy) save.energy = Math.min(100, save.energy + (order.reserved ?? contract(order.place, order.job, order.minutes, save.profession, save.equipment).cost));
  }
  save.queue = [];
}
