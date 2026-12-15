import { professions, travelTime, type Save } from '../engine/simulation';
import { level, threshold, availablePoints, maxRank, skills, jobSkill } from '../character/skills';
import { locations } from '../world/catalog';
import { portraitChoices, portraits } from './hud';
import './character.css';

export const perks = ['Earn extra experience on every contract.','Bring back extra resources from trailhead contracts.',
  'Spend less energy on every contract.','Earn more money on every contract.','Travel 25% faster.'];

export function filterSkills(sheet: HTMLElement, filter: string) {
  sheet.dataset.filter = filter;
  for (const button of sheet.querySelectorAll<HTMLButtonElement>('[data-skill-filter]')) {
    button.setAttribute('aria-pressed', String(button.dataset.skillFilter === filter));
  }
}

export function character(s: Save) {
  const points = availablePoints(s);
  const face = s.portrait ?? 0;
  const current = level(s.xp);
  const start = threshold(current);
  const next = threshold(current + 1);
  const nearby = [...locations].sort((a,b)=>travelTime(s.place,a.id,s.profession)-travelTime(s.place,b.id,s.profession));
  const examples = new Map<number,string>();
  for (const p of nearby) {
    p.jobs.forEach((name,j) => {
      const skill = jobSkill(p.id,j);
      if (!examples.has(skill)) examples.set(skill,name);
    });
  }
  const local = locations[s.place].jobs.map((_,i)=>jobSkill(s.place,i));
  const list = skills.map((skill,index) => {
    const rank = s.ranks?.[index] ?? 0;
    const example = examples.get(index);
    return `<li class="${rank ? 'trained':''} ${local.includes(index) ? 'local':''}">
      <div><strong>${skill} <span>· ${rank}/${maxRank}</span></strong>
      <div class="ranks" aria-hidden="true">${Array.from({length:maxRank},(_,i)=>`<i class="${i<rank?'filled':''}"></i>`).join('')}</div>
      <button class="find-job" data-find="${example}" title="Find this contract">${example} ›</button></div>
      <button aria-label="Train ${skill}" data-do="train" data-job="${index}" ${!points || rank >= maxRank ? 'disabled':''}>${rank===maxRank?'✓':'+'}</button></li>`;
  });
  return `<section class="dossier" aria-label="Settler record">
    <div class="likeness">
      <div class="face face-${face}" role="img" aria-label="${portraits[face]}"></div>
      <div class="portraits">${portraitChoices(face,true)}</div>
    </div>
    <div class="history">
      <h3>Level ${current}</h3>
      <div class="experience"><i style="width:${100*(s.xp-start)/(next-start)}%"></i></div>
      <div>${s.xp} XP · ${next-s.xp} to level ${current+1}</div>
      <p>${perks[professions.indexOf(s.profession)]}</p>
      <div>Contracts <b>${s.workCount ?? 0}</b></div>
      <div>Landmarks <b>${s.seen.length} / ${locations.length}</b></div>
    </div>
  </section>
  <section class="training" data-filter="all">
    <h3>Skills <span role="status">${points} ${points===1?'point':'points'} available</span></h3>
    <small>Earn 2 points per level. Each rank adds $1 and 1 XP per 3 minutes of matching work, rounded up.</small>
    <div class="skill-filters">
      <button data-skill-filter="all" aria-pressed="true">All skills</button>
      <button data-skill-filter="local" aria-pressed="false">Local jobs</button>
      <button data-skill-filter="trained" aria-pressed="false">Trained</button>
    </div>
    <ul class="skills">${list.join('')}</ul>
    ${!s.ranks?.some(Boolean) ? '<p class="untrained">Choose All skills and press + to train your first skill.</p>' : ''}
  </section>`;
}
