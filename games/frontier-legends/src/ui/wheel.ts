import { contract, durations, travelTime, type Save } from '../engine/simulation';
import { dispatch } from '../quests/dispatch';
import { tier } from '../towns/projects';
import type { Place } from '../world/catalog';
import { time } from './hud';
import './wheel.css';

// Each row follows the four regional variants of the three contracts at a site.
const art = {
  farm: [[0,1,2],[0,3,0],[0,3,2],[0,1,3]],
  ranch:[[4,5,15],[6,5,1],[4,7,4],[4,7,5]],
  mine: [[8,9,1],[8,9,10],[9,15,10],[8,11,9]],
  post: [[12,13,14],[14,0,15],[1,13,11],[13,12,14]],
  wilds:[[15,1,11],[15,13,11],[15,11,2],[11,1,15]],
};
const badge = (id:number) => `<i class="trade" style="background-position:${id%4*100/3}% ${Math.floor(id/4)*100/3}%"></i>`;

export function actionWheel(root: HTMLElement) {
  let choice = -1;
  let hover = -1;
  let refresh: () => void;
  const card = document.createElement('div');
  card.className = 'quote';
  card.setAttribute('aria-live','polite');

  function preview() {
    const job = hover < 0 ? choice : hover;
    root.querySelectorAll('[data-pick]').forEach((b,i)=>{
      b.classList.toggle('lit', i===job);
      b.setAttribute('aria-pressed', String(i===choice));
    });
    refresh();
  }
  root.addEventListener('pointerover',e=>{
    if (e.pointerType !== 'mouse' || matchMedia('(max-width:699px) and (max-height:620px)').matches) return;
    const target = (e.target as Element).closest<HTMLElement>('[data-pick]');
    if (target && hover !== Number(target.dataset.pick)) {
      hover = Number(target.dataset.pick);
      preview();
    }
  });
  root.addEventListener('pointerout',e=>{
    const target = (e.target as Element).closest('[data-pick]');
    if (target && !target.contains(e.relatedTarget as Node) && hover>=0) {
      hover = -1;
      preview();
    }
  });
  root.addEventListener('click',e=>{
    const target = (e.target as Element).closest<HTMLElement>('[data-pick]');
    if (!target) return;
    choice = Number(target.dataset.pick);
    hover = -1;
    preview();
  });
  root.addEventListener('focusin',e=>{
    const b=e.target as HTMLElement;
    if (b.matches('[data-pick]:focus-visible')) {
      hover=Number(b.dataset.pick);
      preview();
    }
  });
  root.addEventListener('keydown',e=>{
    if (!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key)) return;
    const buttons = [...root.querySelectorAll<HTMLButtonElement>('.medal')];
    const i = buttons.indexOf(e.target as HTMLButtonElement);
    if (i<0) return;
    e.preventDefault();
    const next = buttons[(i+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1)+buttons.length)%buttons.length];
    next.focus();
    hover = next.dataset.pick === undefined ? -1 : Number(next.dataset.pick);
    preview();
  });
  return {
    open(index:number) { choice=index; hover=-1; },
    draw(s:Save, p:Place, minutes:number) {
      const from=s.queue.at(-1)?.place ?? s.place;
      const ride=travelTime(from,p.id,s.profession,!!s.equipment?.mount);
      const q=dispatch(s);
      const tracked=q && !q.complete && q.place===p.id ? q.job : -1;
      const icons=art[p.kind][(p.region+1)%4];
      const nav=ride ? ['Ride · '+time(ride),'data-ride','icon-7'] :
        s.queue.length ? ['Itinerary','data-window="journal"','icon-4'] :
        p.kind==='post' ? ['Visit town','data-window="town"','icon-2'] : ['Satchel','data-window="pack"','icon-1'];
      const focus = root.contains(document.activeElement) ? (document.activeElement as HTMLElement).dataset.slot : undefined;
      root.innerHTML=`<h2 id="site-name">${p.name}</h2>
        ${p.jobs.map((name,i)=>`<button class="medal" data-pick="${i}" data-slot="${i}" aria-label="${name}" aria-controls="estimate">
          ${badge(icons[i])}${i===tracked?'<b aria-label="Quest">!</b>':''}</button>`).join('')}
        <button class="medal" data-slot="route" ${nav[1]} aria-label="${nav[0]}"><i class="art ${nav[2]}"></i><span>${nav[0]}</span></button>
        <button class="medal dismiss" data-slot="close" data-do="close" aria-label="Close wheel">×</button>
        <button class="medal length" data-slot="length" data-length="${durations[(durations.indexOf(minutes)+1)%durations.length]}" aria-label="Change contract length, ${minutes} min">
        <strong>${minutes}</strong><small>MIN</small></button>`;
      root.append(card);
      card.id='estimate';
      refresh=()=>{
        const i=hover<0?choice:hover;
        card.hidden=i===-1;
        card.classList.toggle('tracked',i===tracked && i>=0);
        if (i===-1) {card.replaceChildren(); return;}
        if (i===3) {
          card.innerHTML=`<h3>Ride to ${p.name}</h3><p>Travel · ${time(ride)}</p><button data-do="travel">${s.queue.length?'Queue travel':'Travel here'}</button>`;
          return;
        }
        const r=contract(p.id,i,minutes,s.profession,s.equipment,s.ranks,tier(s,p.id));
        card.innerHTML=`<h3>${p.jobs[i]}</h3>
          <small>${i===tracked?'Quest · ':''}${r.skill} ${r.rank}</small>
          <p>${minutes} min · ${r.cost} energy${ride?'<br>Travel · '+time(ride):''}</p>
          <strong>$${r.cash} · ${r.xp} XP · ${r.resource} × ${r.count}</strong>
          ${i===choice?`<button data-slot="accept" data-do="work" data-job="${i}">${s.queue.length?'Queue':'Accept'}</button>`:'<small>Select to review</small>'}`;
      };
      if (!ride && choice===3) choice=-1;
      hover=-1;
      preview();
      if (focus) root.querySelector<HTMLElement>('[data-slot="'+focus+'"]')?.focus({preventScroll:true});
    },
  };
}
