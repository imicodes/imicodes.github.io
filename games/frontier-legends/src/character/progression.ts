import { tier } from '../towns/projects';
import { level } from './skills';
import type { Save } from '../engine/simulation';
import { locations } from '../world/catalog';

export const gear = [
  { name: 'Work tool', price: 10, slot: 'tool', effect: 'One less energy per contract' },
  { name: 'Leather hat', price: 15, slot: 'hat', effect: 'One extra experience per contract' },
  { name: 'Trail boots', price: 20, slot: 'boots', effect: 'One less energy per contract' },
  { name: 'Riding horse', price: 60, slot: 'mount', effect: '25% less travel time' },
  { name: 'Canvas coat', price: 25, slot: 'coat', effect: 'One extra experience per contract' },
];
export const tutorial = [
  { name:'A new beginning', text:'Register your name in the Cinder Basin.', done: () => true },
  { name:'Beyond the crossroads', text:'Reach a second landmark.', done: (save: Save) => save.seen.length >= 2 },
  { name:'An honest wage', text:'Finish a contract and bring back supplies.', done: (save: Save) => !!save.workCount || locations.some(place => save.stock[place.resource] > 0) },
  { name:'Tools of the trade', text:'Equip a work tool.', done: (save: Save) => !!save.equipment?.tool },
  { name:'A name worth knowing', text:'Reach level three.', done: (save: Save) => level(save.xp) >= 3 },
];
export function equip(save: Save, item: string) {
  const match = gear.find(entry => entry.name === item);
  if (!match || !save.stock[item]) throw new Error('That equipment is unavailable.');
  save.equipment ??= {};
  if (save.equipment[match.slot] === item) delete save.equipment[match.slot];
  else save.equipment[match.slot] = item;
}
export function town(save: Save, action: string, item: string) {
  if (locations[save.place].kind !== 'post' || save.queue.length) throw new Error('Visit a trading post with an empty itinerary.');
  if (action === 'rest') {
    const price = tier(save,save.place) >= 2 ? 1 : 3;
    if (save.cash < price || save.energy === 100) throw new Error('Rest costs $' + price + ' and requires missing energy.');
    save.cash -= price;
    save.energy = 100;
  }
  if (action === 'buy') {
    const match = gear.find(entry => entry.name === item);
    if (!match || save.cash < match.price || save.stock[item]) throw new Error('You already own this item or lack the funds.');
    save.cash -= match.price;
    save.stock[item] = 1;
  }
  if (action === 'sell') {
    if (!Object.hasOwn(save.stock, item) || save.stock[item] < 1 || gear.some(entry => entry.name === item)) {
      throw new Error('You have no trade goods of that kind.');
    }
    save.stock[item]--;
    save.cash += tier(save,save.place) ? 3 : 2;
  }
}
