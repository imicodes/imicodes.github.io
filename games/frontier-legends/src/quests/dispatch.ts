import type { Save } from '../engine/simulation';
import { locations } from '../world/catalog';

export const chapters = [
  { title: 'The missing postbag', npc: 'Mara Holt', line: 'The mail coach tipped on the bend. Help me sort what we brought back.',
    place: 58, job: 0, amount: 1, cash: 8, xp: 25 },
  { title: 'Winter stores', npc: 'Levi Pike', line: 'There’s a survey tucked into the miller’s letter. Bring the wheat in before we ride out.',
    place: 55, job: 0, amount: 2, cash: 14, xp: 35 },
  { title: 'Hooves in the dust', npc: 'Levi Pike', line: 'See that broken fence? We need every head back in the yard.',
    place: 56, job: 0, amount: 1, cash: 12, xp: 35 },
  { title: 'Where the mail went', npc: 'Mara Holt', line: 'Hoofprints lead east from the wash. Follow the ridge before the wind buries them.',
    place: 59, job: 0, amount: 2, cash: 20, xp: 55 },
  { title: 'At the waterline', npc: 'Rosa Westfall', line: 'My father staked his claim by this creek. The survey puts his mark beneath the gravel.',
    place: 57, job: 0, amount: 2, cash: 24, xp: 60 },
  { title: 'A river to cross', npc: 'Rosa Westfall', line: 'The mailbag holds the only copy of our water rights. Mark the ford for our riders.',
    place: 64, job: 0, amount: 1, cash: 22, xp: 70 },
  { title: 'Second crossing', npc: 'Mara Holt', line: 'A wagon train is leaving Silver Crossing at dawn. Get our papers on board.',
    place: 63, job: 0, amount: 2, cash: 32, xp: 90 },
  { title: 'The free valley', npc: 'Mara Holt', line: 'All five homesteads keep their river access. Take the decision back to Cinder Basin.',
    place: 58, job: 2, amount: 1, cash: 60, xp: 125 },
];

export function dispatch(s: Save) {
  const index = s.chapter ?? 0;
  const chapter = chapters[index];
  if (!chapter) return;
  const place = locations[chapter.place];
  const progress = s.chapterProgress ?? 0;
  return { ...chapter, index, progress, complete: progress >= chapter.amount,
    landmark: place.name, action: place.jobs[chapter.job] };
}

export function recordWork(s: Save, place: number, job: number, minutes: number) {
  const current = dispatch(s);
  if (current && current.place === place && current.job === job) {
    s.chapterProgress = Math.min(current.amount, current.progress + minutes);
  }
}

export function collectDispatch(s: Save, index: number) {
  const current = dispatch(s);
  if (!current?.complete || current.index !== index) return;
  s.chapter = index + 1;
  s.chapterProgress = 0;
  s.cash += current.cash;
  s.xp += current.xp;
  s.entries = [current.title + ' · +$' + current.cash + ' · +' + current.xp + ' XP', ...s.entries].slice(0,20);
}
