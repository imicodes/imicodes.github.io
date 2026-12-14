import { describe, expect, it } from 'vitest';
import { advance, cancel, contract, newSave, schedule } from '../src/engine/simulation';
import { migrate, valid } from '../src/persistence/store';
import { equip, town } from '../src/character/progression';
import { home, locations } from '../src/world/catalog';

describe('itinerary', () => {
  it('processes offline travel and sequential contracts exactly once', () => {
    const s = newSave('Ada','Explorer',1000);
    schedule(s,1,0,1,1000);
    schedule(s,1,1,5,1001);
    expect(s.queue.map(order => order.kind)).toEqual(['travel','job','job']);
    const until = s.queue.at(-1)!.end;
    advance(s,until);
    expect(s.place).toBe(1);
    expect(s.seen).toEqual([home,1]);
    expect(s.stock[locations[1].resource]).toBe(4);
    expect(s.xp).toBe(contract(1,0,1,'Explorer').xp + contract(1,1,5,'Explorer').xp);
    const snapshot = JSON.stringify(s);
    advance(s,until);
    expect(JSON.stringify(s)).toBe(snapshot);
  });
  it('refunds the reserved energy when equipment changed after scheduling', () => {
    const s = newSave('Ada','Worker',1000);
    s.stock['Work tool'] = 1;
    equip(s,'Work tool');
    schedule(s,home,0,15,1000);
    equip(s,'Work tool');
    cancel(s,1100);
    expect(s.energy).toBe(100);
    expect(s.xp).toBe(0);
  });
  it('preserves legacy funds and resolves an in-flight job without duplication', () => {
    const s = migrate(JSON.stringify({ name:'Ruth', level:3, xp:22, bank:7, cash:15, location:0, visited:[0,1],
      inventory:{'Trail boots':1}, equipment:{boots:'Trail boots'},
      action:{type:'job',id:0,name:'Harvest wheat',xp:25,cash:5,end:5000}, last:1000 }),2000)!;
    expect(valid(s)).toBe(true);
    expect(s.cash).toBe(22);
    expect(s.equipment?.boots).toBe('Trail boots');
    advance(s,5000);
    advance(s,5000);
    expect(s.cash).toBe(27);
    expect(s.stock['Wheat']).toBe(1);
    expect(s.xp).toBe(347);
  });
  it('rejects bad saves and overspending at the store', () => {
    expect(valid({schema:1,name:'Ace',queue:[null]})).toBe(false);
    expect(migrate('?',0)).toBeUndefined();
    const s = newSave('Ace','Merchant',0);
    expect(() => town(s,'buy','Work tool')).toThrow();
    expect(s.cash).toBe(0);
  });
});