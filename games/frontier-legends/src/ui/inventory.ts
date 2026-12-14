import type { Save } from '../engine/simulation';
import { gear } from '../character/progression';
import { level } from '../character/skills';
import { tier } from '../towns/projects';
import { locations } from '../world/catalog';
import { escape } from './escape';
import './inventory.css';

const slots = ['hat','coat','boots','tool','mount'];
const goods = ['grain','timber','hide','ore','supplies'];
const filters = ['All','Gear','Goods'];
const sorts = ['Type','Name','Count'];
const equipment = slots.map(slot=>gear.find(g=>g.slot===slot)!);
const gearIndex = (name:string)=>equipment.findIndex(g=>g.name===name);
function artwork(name:string) {
  const id = gearIndex(name);
  const resource = goods.indexOf(name.toLowerCase());
  const frame = id>=0 ? id : resource>=0 ? 5+resource : 10;
  return `<i aria-hidden="true" class="item-art" style="background-position:${frame%4*100/3}% ${Math.floor(frame/4)*50}%"></i>`;
}

export function inventoryView() {
  let filter=0, sort=0, selected:string|undefined;
  function render(s:Save) {
    const worn = (item:string)=>s.equipment?.[equipment[gearIndex(item)]?.slot]===item;
    const count = (name:string)=>Object.hasOwn(s.stock,name) ? s.stock[name] : 0;
    const packed = (item:string)=>count(item)-Number(worn(item));
    const items=Object.keys(s.stock).filter(name=>packed(name)>0 && (!filter || (gearIndex(name)>=0?1:2)===filter));
    items.sort((a,b)=>{
      if (sort===2) return packed(b)-packed(a) || a.localeCompare(b);
      if (!sort) {
        const group=(name:string)=>gearIndex(name)<0 ? 5 : gearIndex(name);
        if (group(a)!==group(b)) return group(a)-group(b);
      }
      return a.localeCompare(b);
    });
    const item=selected===undefined ? items[0] :
      items.includes(selected)||gearIndex(selected)>=0 ? selected : undefined;
    const slot=(i:number)=>{
      const g=equipment[i], active=worn(g.name);
      const label=(active?'Equipped ':'Empty ')+g.slot+' · '+g.name;
      return `<button class="socket ${active?'filled':''}" data-inspect="${g.name}" data-pocket="${g.slot}"
        aria-pressed="${g.name===item}" title="${label}" aria-label="${label}" draggable="${active}">
        ${artwork(g.name)}<span>${g.slot}</span></button>`;
    };
    const tiles=items.map(name=>`<button class="tile" title="${escape(name)} × ${packed(name)}" draggable="${gearIndex(name)>=0}"
        aria-label="${escape(name)} × ${packed(name)}" data-inspect="${escape(name)}" aria-pressed="${item===name}">
        ${artwork(name)}${gearIndex(name)<0||packed(name)>1?`<b>${packed(name)}</b>`:''}</button>`);
    const e=s.equipment ?? {};
    const xp=Number(!!e.hat)+Number(!!e.coat);
    const energy=Number(!!e.tool)+Number(!!e.boots);
    function details() {
      if (!item && items.length) return '<div class="empty-note">'+artwork('bag')+'<strong>Select another item</strong></div>';
      if (!item) return `<div class="empty-note">${artwork('bag')}<div><strong>${filter?'No '+filters[filter].toLowerCase()+' packed':'Your satchel is empty'}</strong>
        <small>Earn goods from jobs or visit a trading post for gear.</small></div><button data-window="town">Trading post</button></div>`;
      const g=equipment[gearIndex(item)];
      const trading=locations[s.place].kind==='post' && !s.queue.length;
      const price=tier(s,s.place)?3:2;
      let type='Trade goods · '+count(item)+' held';
      let effect=trading?'Local price · $'+price+' each':'Sell at a trading post';
      let action=trading?`<button data-do="sell" data-item="${escape(item)}">Sell 1 · $${price}</button>`:'<button data-window="town">Find a post</button>';
      if (g) {
        const owned=count(item)>0;
        type=(worn(item)?'Equipped':owned?'In satchel':'Available for $'+g.price)+' · '+g.slot;
        effect=g.effect;
        action=owned?`<button data-do="equip" data-item="${g.name}">${worn(item)?'Unequip':'Equip'}</button>`:
          trading && s.cash>=g.price?`<button data-do="buy" data-item="${g.name}">Buy · $${g.price}</button>`:'<button data-window="town">Trading post</button>';
      }
      return `<div>${artwork(item)}<div><em>${type}</em><strong>${escape(item)}</strong><small>${effect}</small></div>${action}</div>`;
    }
    return `<div class="inventory">
      <section class="outfit" aria-label="Equipment">
        <h3>${escape(s.name)}</h3><small>${s.profession} · Level ${level(s.xp)}</small>
        <div class="outfit-grid">${slot(0)}${slot(3)}
          <div class="face face-${s.portrait??0}" role="img" aria-label="Settler portrait"></div>
          ${slot(1)}${slot(2)}${slot(4)}</div>
        <div class="perks"><span><b>${xp?'+'+xp:0}</b> Job XP</span><span><b>${energy?'−'+energy:0}</b> Energy cost</span><span><b>${e.mount?'−25':'0'}%</b> Ride time</span></div>
      </section>
      <section class="contents" aria-label="Satchel contents">
        <div class="bag-bar">${filters.map((f,i)=>`<button data-filter="${i}" aria-pressed="${i===filter}">${f}</button>`).join('')}
          <select aria-label="Sort items" id="bag-sort">${sorts.map((name,i)=>`<option value="${i}" ${i===sort?'selected':''}>By ${name.toLowerCase()}</option>`).join('')}</select></div>
        <div class="bag-grid" aria-label="Packed items">${tiles.join('')}${'<i class="tile blank" aria-hidden="true"></i>'.repeat(Math.max(0,15-items.length))}</div>
        <div class="item-note" aria-live="polite">${details()}</div>
      </section>
    </div>`;
  }

  function bind(root:HTMLElement, redraw:()=>void, move:(name:string,on:boolean)=>void) {
    let drag:HTMLElement|undefined;
    root.addEventListener('click',ev=>{
      const b=(ev.target as Element).closest('button');
      if (!b) return;
      if (b.closest('.item-note') && b.dataset.item!==undefined) {
        selected=b.dataset.item;
        if (b.dataset.do!=='sell' && filter===2) filter=0;
        return;
      }
      if (b.dataset.filter!==undefined) {
        filter=Number(b.dataset.filter);
        selected=undefined;
      } else if (b.dataset.inspect!==undefined) {
        selected=b.dataset.inspect;
      } else return;
      redraw();
    });
    root.addEventListener('change',ev=>{
      const field=ev.target as HTMLSelectElement;
      if (field.id==='bag-sort') { sort=Number(field.value); redraw(); }
    });
    function clean() {
      drag=undefined;
      root.querySelectorAll('.drop-ready').forEach(node=>node.classList.remove('drop-ready'));
    }
    root.addEventListener('dragstart',ev=>{
      const b=(ev.target as Element).closest<HTMLElement>('[data-inspect][draggable=true]');
      if (!b || !ev.dataTransfer) return;
      const g=equipment[gearIndex(b.dataset.inspect!)];
      drag=b;
      ev.dataTransfer.setData('text/plain',g.name);
      ev.dataTransfer.effectAllowed='move';
      root.querySelector(b.dataset.pocket?'.bag-grid':`[data-pocket="${g.slot}"]`)?.classList.add('drop-ready');
    });
    root.addEventListener('dragover',ev=>{
      if (drag && (ev.target as Element).closest('.drop-ready')) ev.preventDefault();
    });
    root.addEventListener('drop',ev=>{
      if (!drag || !(ev.target as Element).closest('.drop-ready')) return;
      ev.preventDefault();
      const on=!drag.dataset.pocket;
      selected=drag.dataset.inspect!;
      if (!on && filter===2) filter=0;
      clean();
      move(selected,on);
    });
    root.addEventListener('dragend',clean);
  }
  return {render,bind,reset(){ selected=undefined; filter=0; }};
}
