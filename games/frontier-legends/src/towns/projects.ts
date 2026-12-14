import type { Save } from '../engine/simulation';
import { locations } from '../world/catalog';

export type Improvements = Record<number, number>;
export type Project = { place: number; end: number };
export const buildings = [
  { name: 'Freight scale', text: 'The market pays $1 more for each resource.', cost: 10, goods: { supplies: 2 }, minutes: 2 },
  { name: 'Feed barn', text: 'The bunkhouse drops its price to $1.', cost: 25, goods: { grain: 2, timber: 1 }, minutes: 5 },
  { name: 'Stage depot', text: 'All work here pays $2 more per minute.', cost: 45, goods: { timber: 3, ore: 2, hide: 1 }, minutes: 15 },
];

export const tier = (s: Save, place: number) => s.towns?.[place] ?? 0;

export function commission(s: Save, place: number, now: number) {
  if (s.place !== place || locations[place].kind !== 'post' || s.queue.length) throw new Error('Return to the post with an empty itinerary.');
  if (s.project) throw new Error('Your crew is already at work.');
  const building = buildings[tier(s, place)];
  if (!building) throw new Error('All projects are complete.');
  const goods = Object.entries(building.goods);
  if (s.cash < building.cost || goods.some(([name,count]) => (s.stock[name] ?? 0) < count)) {
    throw new Error('Gather the listed funds and materials first.');
  }
  s.cash -= building.cost;
  for (const [name,count] of goods) s.stock[name] -= count;
  s.project = {place, end: now + building.minutes * 60000};
}

export function finishProject(s: Save, now: number) {
  if (!s.project || s.project.end > now) return;
  const {place} = s.project;
  const rank = tier(s,place);
  s.towns ??= {};
  s.towns[place] = rank + 1;
  delete s.project;
  return buildings[rank].name + ' built at ' + locations[place].name + '.';
}
