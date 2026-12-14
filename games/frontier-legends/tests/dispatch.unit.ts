import { describe, it, expect } from 'vitest';
import { jobSkill, skills, train } from '../src/character/skills';
import { advance, contract, newSave, schedule } from '../src/engine/simulation';
import { collectDispatch, chapters, dispatch } from '../src/quests/dispatch';
import { commission, tier } from '../src/towns/projects';
import { valid } from '../src/persistence/store';
import { home, locations } from '../src/world/catalog';

describe('The lost survey', () => {
  it('lets a settler finish each chapter and pays each dispatch once', () => {
    const s = newSave('Cal','Worker',1000);
    let now = 1000;
    for (const [index,chapter] of chapters.entries()) {
      const {place, job, amount} = chapter;
      for (let i=0; i<amount; i++) schedule(s,place,job,1,now);
      collectDispatch(s,index);
      expect(dispatch(s)?.index).toBe(index);
      now = s.queue.at(-1)!.end;
      advance(s,now);
      expect(dispatch(s)?.complete).toBe(true);
      const before = s.cash;
      collectDispatch(s,index);
      collectDispatch(s,index);
      expect(s.cash).toBe(before + chapter.cash);
      expect(valid(s)).toBe(true);
    }
    expect(dispatch(s)).toBeUndefined();
  });

  it('uses every skill, caps available points and locks accepted quotes', () => {
    const used = new Set(locations.flatMap(p=>p.jobs.map((_,j)=>jobSkill(p.id,j))));
    expect(used.size).toBe(skills.length);
    const s = newSave('Cal','Worker',1000);
    const quote = contract(home,0,1,s.profession);
    schedule(s,home,0,1,1000);
    train(s,jobSkill(home,0));
    train(s,jobSkill(home,0));
    expect(()=>train(s,0)).toThrow();
    const better = contract(home,0,1,s.profession,s.equipment,s.ranks);
    expect(better.cash).toBeGreaterThan(quote.cash);
    advance(s,s.queue[0].end);
    expect(s.cash).toBe(quote.cash);
    expect(valid({...s,ranks:[-1]})).toBe(false);
  });

  it('charges a project once and completes only at its home post across reload', () => {
    const s = newSave('Cal','Worker',1000);
    s.cash = 15;
    expect(()=>commission(s,home,1000)).toThrow();
    expect(s.cash).toBe(15);
    s.stock.supplies = 2;
    commission(s,home,1000);
    expect(valid(s)).toBe(true);
    expect(()=>commission(s,home,1001)).toThrow();
    expect(s.cash).toBe(5);
    const copy = JSON.parse(JSON.stringify(s));
    advance(copy,copy.project.end-1);
    expect(tier(copy,home)).toBe(0);
    advance(copy,copy.project.end);
    advance(copy,2000000);
    expect(tier(copy,home)).toBe(1);
    expect(tier(copy,63)).toBe(0);
    expect(copy.stock.supplies).toBe(0);
    expect(valid(copy)).toBe(true);
  });
});