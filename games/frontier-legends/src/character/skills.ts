import { locations } from '../world/catalog';
import type { Save } from '../engine/simulation';

export const level = (xp: number) => Math.floor((1 + Math.sqrt(1 + xp / 12.5)) / 2);
export const threshold = (rank: number) => 50 * rank * (rank - 1);

export const skills = [
  'Farming', 'Construction', 'Endurance', 'Animal handling', 'Riding',
  'First aid', 'Mining', 'Strength', 'Repairing', 'Trading', 'Leadership',
  'Persuasion', 'Exploration', 'Stealth', 'Tracking', 'Crafting', 'Navigation',
  'Foraging', 'Surveying', 'Carpentry',
] as const;
export const maxRank = 10;

// Rows match the regional contract sets. Each name anchors a perk to a particular trade.
const trades: Record<string, (typeof skills)[number]> = {
  'Harvest grain':'Farming', 'Mend fencing':'Construction', 'Gather seed':'Foraging',
  'Thresh barley':'Farming', 'Dig an irrigation ditch':'Strength', 'Bundle hay':'Endurance',
  'Harvest cotton':'Farming', 'Clear a field':'Endurance', 'Pick orchard fruit':'Foraging',
  'Plant sorghum':'Farming', 'Repair a windmill':'Repairing', 'Grade a wagon lane':'Construction',
  'Herd cattle':'Riding', 'Brush horses':'Animal handling', 'Survey grazing':'Surveying',
  'Drive sheep':'Animal handling', 'Tend a foaling mare':'First aid', 'Patch a corral':'Carpentry',
  'Brand yearlings':'Animal handling', 'Train a pack mule':'Animal handling', 'Find a stray calf':'Tracking',
  'Water the herd':'Endurance', 'Inspect tack':'Crafting', 'Trail a remuda':'Riding',
  'Pan gravel':'Mining', 'Sort ore':'Mining', 'Brace tunnels':'Construction',
  'Mine copper':'Mining', 'Screen tailings':'Mining', 'Drain a shaft':'Endurance',
  'Wash silver':'Mining', 'Map an adit':'Surveying', 'Service a mine cart':'Repairing',
  'Quarry sandstone':'Strength', 'Inspect a hoist':'Repairing', 'Sift gold dust':'Mining',
  'Sort mail':'Trading', 'Load wagon':'Strength', 'Carry dispatch':'Riding',
  'Deliver freight':'Trading', 'Weigh grain sacks':'Trading', 'Guide a stagecoach':'Navigation',
  'Repair track':'Repairing', 'Tally rail cargo':'Trading', 'Set switch lamps':'Crafting',
  'Stack dry goods':'Strength', 'Carry a bank draft':'Persuasion', 'Escort a water wagon':'Leadership',
  'Scout trail':'Exploration', 'Gather kindling':'Foraging', 'Track wildlife':'Tracking',
  'Mark a ford':'Navigation', 'Harvest pine resin':'Foraging', 'Count elk':'Stealth',
  'Survey badlands':'Surveying', 'Map cave mouths':'Exploration', 'Collect saltbush':'Foraging',
  'Inspect a ruined cabin':'Exploration', 'Cut trail stakes':'Carpentry', 'Find a spring':'Exploration',
};

export function jobSkill(place: number, job: number) {
  return skills.indexOf(trades[locations[place].jobs[job]]);
}

export function availablePoints(s: Save) {
  const spent = (s.ranks ?? []).reduce((total, rank) => total + rank, 0);
  return Math.max(0, 2 * level(s.xp) - spent);
}

export function train(s: Save, index: number) {
  if (!Number.isInteger(index) || !skills[index] || !availablePoints(s)) throw new Error('No skill points available.');
  s.ranks ??= skills.map(() => 0);
  if (s.ranks[index] >= maxRank) throw new Error('This skill is fully trained.');
  s.ranks[index]++;
}
