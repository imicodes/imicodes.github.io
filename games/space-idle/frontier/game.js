'use strict';
const systems = [
  ['Haven', 1, 90, 160, ['Ferrite', 'Silicate']],
  ['Meridian', 0.8, 235, 85, ['Ferrite', 'Cobaltite']],
  ['Vesper', 0.5, 245, 245, ['Silicate', 'Cobaltite']],
  ['Rift', 0.3, 410, 100, ['Cobaltite', 'Voidstone']],
  ['Ashfall', 0.1, 420, 260, ['Voidstone', 'Ferrite']],
  ['Obsidian', 0, 590, 170, ['Voidstone', 'Aetherite']],
  ['Echo', -0.1, 730, 75, ['Aetherite', 'Cobaltite']],
];
const links = [
  [0, 1],
  [0, 2],
  [1, 2],
  [1, 3],
  [2, 4],
  [3, 4],
  [3, 5],
  [4, 5],
  [5, 6],
];
const ores = {
  Ferrite: ['Iron', 4],
  Silicate: ['Silicon', 3],
  Cobaltite: ['Cobalt', 3],
  Voidstone: ['Iridium', 2],
  Aetherite: ['Aether', 1],
};
const recipes = {
  Circuit: [{ Silicon: 8, Cobalt: 3 }, 12, 120],
  Hull: [{ Iron: 20, Cobalt: 4 }, 15, 160],
  Engine: [{ Iron: 10, Silicon: 5, Cobalt: 8 }, 20, 240],
  Laser: [{ Circuit: 2, Iron: 12 }, 25, 350],
  Shield: [{ Circuit: 2, Iridium: 5 }, 30, 500],
  Prospector: [{ Hull: 3, Engine: 2, Circuit: 2 }, 60, 1200],
  Sentinel: [{ Hull: 5, Engine: 3, Laser: 2, Shield: 1 }, 90, 2500],
  Leviathan: [{ Hull: 15, Engine: 10, Laser: 6, Shield: 5, Aether: 10 }, 180, 9000],
};
const ships = {
  Shuttle: [8, 8, 40],
  Prospector: [25, 15, 180],
  Sentinel: [10, 18, 100],
  Leviathan: [12, 24, 500],
};
const base = {
  Ferrite: 4,
  Silicate: 6,
  Cobaltite: 10,
  Voidstone: 22,
  Aetherite: 60,
  Iron: 2,
  Silicon: 4,
  Cobalt: 8,
  Iridium: 20,
  Aether: 65,
  Circuit: 95,
  Hull: 120,
  Engine: 170,
  Laser: 350,
  Shield: 450,
  Prospector: 2200,
  Sentinel: 6500,
  Leviathan: 30000,
};
const modules = {
  'Mining Array': { slot: 'High', mining: 5 },
  'Pulse Cannon': { slot: 'High', combat: 20 },
  'Shield Booster': { slot: 'Medium', combat: 12 },
  'Cargo Expander': { slot: 'Low', cargo: 40 },
  'Armour Plating': { slot: 'Low', combat: 15 },
};
Object.assign(recipes, {
  'Mining Array': [{ Laser: 1, Circuit: 2 }, 35, 400],
  'Pulse Cannon': [{ Laser: 2, Iron: 15 }, 40, 550],
  'Shield Booster': [{ Shield: 1, Circuit: 2 }, 40, 600],
  'Cargo Expander': [{ Hull: 1, Iron: 20 }, 30, 350],
  'Armour Plating': [{ Hull: 1, Cobalt: 10 }, 30, 450],
});
Object.assign(base, {
  'Mining Array': 700,
  'Pulse Cannon': 900,
  'Shield Booster': 1000,
  'Cargo Expander': 650,
  'Armour Plating': 750,
});
Object.assign(modules, {
  'Beam Laser': { slot: 'High', combat: 16, laser: 1 },
  Railgun: { slot: 'High', combat: 24, rail: 1 },
  'Missile Launcher': { slot: 'High', combat: 32, missile: 1 },
  'Drone Bay': { slot: 'High', combat: 12, drone: 1 },
  'Capacitor Bank': { slot: 'Medium', energy: 4 },
  Afterburner: { slot: 'Medium', speed: 1 },
  'Armour Repairer': { slot: 'Low', repair: 1 },
});
Object.assign(recipes, {
  'Beam Laser': [{ Laser: 2, Circuit: 1 }, 45, 650],
  Railgun: [{ Hull: 2, Laser: 1 }, 55, 850],
  'Missile Launcher': [{ Engine: 1, Laser: 2 }, 60, 950],
  'Drone Bay': [{ Engine: 1, Circuit: 3 }, 50, 800],
  'Capacitor Bank': [{ Circuit: 3, Shield: 1 }, 45, 650],
  Afterburner: [{ Engine: 2, Circuit: 1 }, 40, 600],
  'Armour Repairer': [{ Hull: 2, Circuit: 2 }, 45, 650],
  'Missile Ammo': [{ Iron: 2, Cobalt: 1 }, 3, 100],
});
Object.assign(base, {
  'Beam Laser': 1200,
  Railgun: 1600,
  'Missile Launcher': 1900,
  'Drone Bay': 1500,
  'Capacitor Bank': 1000,
  Afterburner: 950,
  'Armour Repairer': 1100,
  'Missile Ammo': 20,
});
const electronicWarfare={
 web:{name:'Stasis Webifier',cost:15,range:12,duration:5},
 jam:{name:'Targeting Disruptor',cost:20,range:22,duration:4},
 neut:{name:'Energy Neutraliser',cost:25,range:15,duration:5}
};
for(const [key,v] of Object.entries(electronicWarfare)){
 modules[v.name]={slot:'Medium',[key]:1};
 recipes[v.name]=[{Circuit:3,Shield:1},55,850];
 base[v.name]=1400;
}
const harvestResources={'Glacial Ice':{module:'Ice Harvester',key:'ice'},'Nebula Gas':{module:'Gas Harvester',key:'gas'}};
Object.assign(ores,{'Glacial Ice':['Coolant',4],'Nebula Gas':['Reactive Gas',3]});
Object.assign(base,{'Glacial Ice':12,'Nebula Gas':18,Coolant:25,'Reactive Gas':45,'Ice Harvester':1600,'Gas Harvester':1800,'Mining Drone Bay':1400,'Strip Miner':2200});
Object.assign(modules,{'Ice Harvester':{slot:'High',ice:1},'Gas Harvester':{slot:'High',gas:1},'Mining Drone Bay':{slot:'High',mining:8},'Strip Miner':{slot:'High',mining:15}});
Object.assign(recipes,{'Ice Harvester':[{Laser:2,Circuit:2},60,900],'Gas Harvester':[{Engine:1,Circuit:3},70,1000],'Mining Drone Bay':[{Engine:1,Circuit:2},50,800],'Strip Miner':[{Laser:3,Hull:2},80,1200],'Cryogenic Cell':[{Coolant:8,Circuit:1},45,600],'Reactive Catalyst':[{ 'Reactive Gas':6,Cobalt:4},45,650]});
Object.assign(base,{'Cryogenic Cell':350,'Reactive Catalyst':450});
for(const k of Object.keys(ores))base['Compressed '+k]=base[k]*10;
const inventionTargets={'Mining Array':'Mining Array II','Pulse Cannon':'Pulse Cannon II','Shield Booster':'Shield Booster II'};
Object.assign(modules,{'Mining Array II':{slot:'High',mining:12},'Pulse Cannon II':{slot:'High',combat:32},'Shield Booster II':{slot:'Medium',combat:18,defence:24}});
Object.assign(recipes,{'Mining Array II':[{'Mining Array':1,'Cryogenic Cell':2,Circuit:3},100,1800],'Pulse Cannon II':[{'Pulse Cannon':1,'Reactive Catalyst':2,Laser:2},120,2200],'Shield Booster II':[{'Shield Booster':1,'Cryogenic Cell':2,Shield:2},120,2200]});
Object.assign(base,{'Mining Array II':2400,'Pulse Cannon II':3200,'Shield Booster II':3400});
Object.assign(recipes,{'Quantum Processor':[{Circuit:4,'Ancient Data':1},120,1800],'Advanced Alloy':[{Iron:30,Iridium:4,'Reactive Catalyst':1},90,1200],'Fusion Reactor':[{Engine:3,'Cryogenic Cell':2,'Quantum Processor':1},180,2500]});
Object.assign(base,{'Quantum Processor':1600,'Advanced Alloy':900,'Fusion Reactor':4200});
const slotCounts = {
  Shuttle: [1, 1, 1],
  Prospector: [2, 2, 3],
  Sentinel: [4, 3, 3],
  Leviathan: [8, 6, 6],
};
Object.assign(modules['Shield Booster'], { defence: 12 });
Object.assign(modules['Armour Plating'], { defence: 15 });
Object.assign(recipes, {
  'Capital Hull': [{ Hull: 8, Iridium: 12 }, 180, 1800],
  'Capital Drive': [{ Engine: 6, Aether: 4 }, 240, 2200],
  'Capital Shield': [{ Shield: 5, Iridium: 8 }, 180, 1800],
  'Command Core': [{ Circuit: 12, 'Recovered Technology': 3, 'Ancient Data': 3 }, 300, 3000],
});
recipes.Leviathan = [
  { 'Capital Hull': 12, 'Capital Drive': 6, 'Capital Shield': 6, Laser: 20, 'Command Core': 1 },
  1800,
  25000,
];
recipes.Sentinel = [{ Hull: 12, Engine: 8, Laser: 5, Shield: 3 }, 300, 5000];
Object.assign(base, {
  'Capital Hull': 3000,
  'Capital Drive': 4500,
  'Capital Shield': 4000,
  'Command Core': 8000,
  'Recovered Technology': 1500,
  'Ancient Data': 800,
  Leviathan: 250000,
  Sentinel: 25000,
});
s.stations = s.stations || {};
s.docked = s.docked ?? false;
s.fittings = s.fittings || {};
s.stationVersion = 2;
if (s.docked && s.shipMigration)
  s.hangar = (s.stations[s.loc] || (s.stations[s.loc] = { items: {}, ships: {} })).ships;
let tab = 'Command';
const tabs = [
  'Command',
  'Finance',
  'Galaxy',
  'Station',
  'Fitting',
  'Mining',
  'Refinery',
  'Industry',
  'Market',
  'Hangar',
  'Combat',
  'Exploration',
  'Skills',
  'Operations',
  'Career',
  'Quarters',
];
const E = (id) => document.getElementById(id),
  n = (x) => Math.floor(x).toLocaleString(),
  own = (k) => inventory()[k] || 0,
  add = (k, v) => (inventory()[k] = own(k) + v),
  sys = () => systems[s.loc],
  has = (c) => Object.entries(c).every(([k, v]) => own(k) >= v),
  pay = (c) => Object.entries(c).forEach(([k, v]) => add(k, -v)),
  cost = (c) =>
    Object.entries(c)
      .map(([k, v]) => v + ' ' + k)
      .join(' · '),
  note = (m, category, target) => {
    if (category) {
      recordCommandNotice(s, m, category, target);
      window.FrontierAudio?.effect('notice');
    }
    s.log.unshift(m);
    s.log = s.log.slice(0, 20);
    showEvent(m);
  },
  cargo = () => Object.values(s.cargo).reduce((a, b) => a + b, 0);
const stationNames = [
  'Haven Trade Hub',
  'Meridian Industrial Exchange',
  'Vesper Refinery',
  'Rift Freeport',
  'Ashfall Anchorage',
  'Obsidian Citadel',
  'Echo Research Outpost',
];
// v2.1–2.9 integrated progression systems
const newShips = {
  Frigate: [5, 10, 55, 2, 1, 2, 1, 1, 'Shuttle'],
  Destroyer: [6, 13, 75, 3, 2, 2, 2, 2, 'Sentinel'],
  'Industrial Hauler': [4, 5, 650, 1, 2, 4, 2, 2, 'Prospector'],
  Cruiser: [8, 16, 120, 4, 2, 3, 3, 3, 'Sentinel'],
  'Mining Barge': [48, 6, 400, 3, 3, 4, 3, 3, 'Prospector'],
  Battleship: [8, 22, 250, 6, 4, 5, 5, 5, 'Leviathan'],
  Orca: [65, 9, 1200, 4, 4, 6, 5, 5, 'Prospector'],
  Dreadnought: [8, 30, 750, 10, 7, 7, 8, 8, 'Leviathan'],
  'Assault Frigate': [5, 15, 65, 3, 2, 3, 3, 3, 'Shuttle'],
  'Battlecruiser': [7, 19, 180, 5, 3, 4, 4, 4, 'Sentinel'],
  'Mining Frigate': [24, 4, 180, 2, 2, 2, 1, 1, 'Prospector'],
  Exhumer: [58, 7, 550, 3, 4, 4, 4, 4, 'Prospector'],
  Freighter: [2, 3, 3500, 1, 2, 5, 6, 6, 'Prospector'],
  'Exploration Vessel': [5, 7, 150, 2, 4, 3, 2, 2, 'Shuttle'],
  Carrier: [6, 25, 900, 7, 6, 7, 8, 8, 'Leviathan'],
  Titan: [8, 36, 1500, 12, 9, 9, 10, 10, 'Leviathan'],
};
const shipModels = {};
for (const [k, v] of Object.entries(newShips)) {
  ships[k] = v.slice(0, 3);
  slotCounts[k] = v.slice(3, 6);
  shipModels[k] = v[8];
  let tier = v[6];
  recipes[k] =
    tier >= 8
      ? [
          {
            'Capital Hull': tier * 3,
            'Capital Drive': tier,
            'Capital Shield': tier,
            'Command Core': tier - 5,
            'Alien Relic': tier - 6,
          },
          tier * 600,
          tier * 10000,
        ]
      : [
          { Hull: tier * 4, Engine: tier * 2, Circuit: tier * 3, Shield: tier, Laser: tier },
          tier * 100,
          tier * 1500,
        ];
  base[k] = tier * 8000;
}
const factions = ['Union', 'Free Traders', 'Outer Alliance', 'Ancient Collective'];
const extraSkills = [
  'Command',
  'Gunnery',
  'Missiles',
  'Drones',
  'Engineering',
  'Science',
  'Trade',
  'Leadership',
  'Mass Production', 'Industrial Command', 'Mining Vessels', 'Combat Vessels', 'Exploration Vessels', 'Capital Command',
];
for (const k of extraSkills) s.skills[k] ??= 0;
const world = s.world || (s.world = {});
function initialiseWorld() {
  world.training ??= [];
  world.rep ??= {};
  world.pilots ??= [];
  world.outposts ??= {};
  world.planets ??= {};
  world.claims ??= {};
  world.missions ??= {};
  world.completed ??= 0;
  world.alienKills ??= 0;
  world.academy ??= { index: 0, count: 0 };
}
initialiseWorld();
const academy = [
  { name: 'First flight', hint: 'Undock from Haven.', event: 'undock', target: 1, cr: 150 },
  { name: 'Mining licence', hint: 'Complete three mining cycles.', event: 'mine', target: 3, cr: 250 },
  { name: 'Return to base', hint: 'Dock and unload your cargo.', event: 'unload', target: 1, cr: 150 },
  {
    name: 'Industrial basics',
    hint: 'Refine ore at the station.',
    event: 'refine',
    target: 1,
    cr: 200,
  },
  { name: 'First jump', hint: 'Travel to a neighbouring system.', event: 'travel', target: 1, cr: 300 },
  {
    name: 'Survey pilot',
    hint: 'Complete a relic exploration or combat scan.',
    event: 'explore',
    target: 1,
    cr: 300,
  },
  {
    name: 'Combat training',
    hint: 'Defeat a pirate patrol. Fit your starter Pulse Cannon first.',
    event: 'combat',
    target: 1,
    cr: 500,
  },
  { name: 'Manufacturer', hint: 'Complete any manufacturing job.', event: 'build', target: 1, cr: 500 },
  {
    name: 'Corporate agent',
    hint: 'Claim a mission reward in Operations.',
    event: 'mission',
    target: 1,
    cr: 600,
  },
];
world.academy ??= { index: 0, count: 0 };
function academyEvent(k, count = 1) {
  let a = academy[world.academy.index];
  if (a && a.event === k) world.academy.count = Math.min(a.target, world.academy.count + count);
}
function academyClaim() {
  let a = academy[world.academy.index];
  if (!a || world.academy.count < a.target) return;
  changeCredits(a.cr, 'Career', a.name);
  world.academy.index++;
  world.academy.count = 0;
  note('Career milestone completed: ' + a.name);
}
function careerUI() {
  let a = academy[world.academy.index];
  return (
    '<div class="panel"><h2>Flight academy</h2><p>' +
    world.academy.index +
    ' / ' +
    academy.length +
    ' milestones completed</p>' +
    (a
      ? '<h3>' +
        a.name +
        '</h3><p>' +
        a.hint +
        ' · ' +
        world.academy.count +
        '/' +
        a.target +
        ' · Reward ' +
        a.cr +
        ' CR</p>' +
        button('Claim milestone', 'academyclaim', world.academy.count < a.target)
      : '<p>Academy complete. Build your corporation in Operations.</p>') +
    '</div><div class="grid">' +
    academy
      .map((x, i) =>
        card(
          x.name,
          (i < world.academy.index
            ? 'Completed · '
            : i === world.academy.index
              ? 'Current · '
              : 'Upcoming · ') + x.hint,
        ),
      )
      .join('') +
    '</div>'
  );
}
function grantStarterKit() {
  if (!world.starterKit) {
    world.starterKit = true;
    let st = s.stations[0] || (s.stations[0] = { items: {}, ships: {} });
    st.items['Pulse Cannon'] = (st.items['Pulse Cannon'] || 0) + 1;
    st.items['Mining Array'] = (st.items['Mining Array'] || 0) + 1;
    st.items['Iron'] = (st.items['Iron'] || 0) + 20;
    st.items['Cobalt'] = (st.items['Cobalt'] || 0) + 4;
  }
}
grantStarterKit();
const regionNames = ['High Security', 'Low Security', 'Null Security', 'Uncharted', 'Deep Space'];
function region(i) {
  return i < 25 ? 0 : i < 50 ? 1 : i < 80 ? 2 : i < 95 ? 3 : 4;
}
function faction(i) {
  return factions[Math.min(3, region(i))];
}
function security(i) {
  return [0.8, 0.3, 0, -0.3, -0.8][region(i)];
}
for (let i = 7; i < 100; i++) {
  let r = region(i),
    x = 35 + (i % 10) * 80,
    y = 360 + Math.floor(i / 10) * 55;
  systems.push([
    ['Union', 'Frontier', 'Outer', 'Unknown', 'Abyss'][r] + '-' + String(i + 1).padStart(3, '0'),
    security(i),
    x,
    y,
    [
      ['Ferrite', 'Silicate'],
      ['Cobaltite', 'Voidstone'],
      ['Voidstone', 'Aetherite'],
      ['Aetherite', 'Cobaltite'],
      ['Aetherite', 'Voidstone'],
    ][r],
  ]);
  links.push([i - 1, i]);
  if (i >= 17) links.push([i - 10, i]);
  stationNames.push(systems[i][0] + ' Exchange');
}
base['Alien Relic'] = 12000;
const specialisedShips = {
  'Assault Frigate': ['Combat Vessels', 2], Battlecruiser: ['Combat Vessels', 3],
  'Mining Frigate': ['Mining Vessels', 1], Exhumer: ['Mining Vessels', 4],
  Freighter: ['Industrial Command', 3], 'Exploration Vessel': ['Exploration Vessels', 1],
  Carrier: ['Capital Command', 3],
};
function shipRequirement(k) {
  if (!newShips[k]) return '';
  if ((s.skills.Command || 0) < newShips[k][6]) return 'Command ' + newShips[k][6];
  const spec = specialisedShips[k];
  if (spec && (s.skills[spec[0]] || 0) < spec[1]) return spec.join(' ');
  return '';
}
function shipUnlocked(k) { return !shipRequirement(k); }
function trainingTime(k) {
  return 60 * (s.skills[k] + 1) ** 2;
}
function trainingCost(k) {
  return 100 * (s.skills[k] + 1) ** 2;
}
function trainSkill(k) {
  if (
    !FrontierTechnology.prerequisiteMet(k, s.skills) ||
    !Object.hasOwn(s.skills, k) ||
    s.skills[k] >= 10 ||
    world.training.some((t) => t.k === k) ||
    world.training.length >= 5 ||
    s.credits < trainingCost(k)
  )
    return;
  changeCredits(-trainingCost(k), 'Training', k);
  let start = Math.max(Date.now(), world.training.at(-1)?.end || 0);
  world.training.push({ k, end: start + trainingTime(k) * 1000 });
  note('Training queued: ' + k);
}
function worldTick(now) {
  empireTick(now);
  while (world.training.length && world.training[0].end <= now) {
    let t = world.training.shift();
    s.skills[t.k] = Math.min(10, s.skills[t.k] + 1);
    note(t.k + ' training completed', "Skills", t.k);
  }
  for (const p of world.pilots) {
    if (!p.job || p.end > now) continue;
    let st = s.stations[p.loc] || (s.stations[p.loc] = { items: {}, ships: {} });
    let q = Math.min(100, Math.floor((now - p.end) / 60000) + 1);
    if (p.job === 'mine') {
      let ore = systems[p.loc][4][0];
      st.items[ore] = (st.items[ore] || 0) + q * 5;
    } else {
      changeCredits(q * 25, 'NPC operations', 'Pilot patrol');
    }
    p.end = now + 60000;
  }
  for (const [loc, p] of Object.entries(world.planets)) {
    if (p.end <= now) {
      let q = Math.min(120, Math.floor((now - p.end) / 120000) + 1),
        st = s.stations[loc] || (s.stations[loc] = { items: {}, ships: {} });
      st.items[p.ore] = (st.items[p.ore] || 0) + q * p.level * 3;
      p.end = now + 120000;
    }
  }
}
function mission() {
  return (
    world.missions[s.loc] ||
    (world.missions[s.loc] = {
      kind: ['mine', 'combat', 'explore'][(s.loc + world.completed) % 3],
      count: 0,
      target: 3 + region(s.loc) * 2,
    })
  );
}
function missionEvent(kind, count = 1) {
  academyEvent(kind, count);
  let m = mission();
  if (m && m.kind === kind) m.count = Math.min(m.target, m.count + count);
}
function claimMission() {
  let m = mission();
  if (m.count < m.target) return;
  let f = faction(s.loc);
  world.rep[f] = (world.rep[f] || 0) + 5;
  world.completed++;
  academyEvent('mission');
  changeCredits(m.target * 150 * (region(s.loc) + 1), 'Missions');
  s.xp += 10;
  delete world.missions[s.loc];
  note('Mission completed — reputation gained');
}
function worldUI() {
  let m = mission(),
    f = faction(s.loc),
    o = world.outposts[s.loc],
    p = world.planets[s.loc],
    claim = world.claims[s.loc];
  return (
    '<div class="panel"><h2>Operations — ' +
    sys()[0] +
    '</h2><p>' +
    regionNames[region(s.loc)] +
    ' · ' +
    f +
    ' reputation ' +
    (world.rep[f] || 0) +
    '</p></div><div class="grid">' +
    card(
      'Mission agent',
      m.kind + ' operations ' + m.count + '/' + m.target,
      button('Claim reward', 'world:mission', m.count < m.target),
    ) +
    card(
      'NPC fleet',
      'Pilots ' + world.pilots.length + ' / ' + (1 + s.skills.Leadership),
      button(
        'Hire pilot · 2500 CR',
        'world:hire',
        !s.docked || s.credits < 2500 || world.pilots.length >= 1 + s.skills.Leadership,
      ),
    ) +
    world.pilots
      .map((p, i) =>
        card(
          'Pilot ' + (i + 1),
          p.job ? p.job + ' in ' + systems[p.loc][0] : 'Idle',
          button('Assign mining', 'pilotmine:' + i, !s.docked) +
            button('Assign patrol', 'pilotpatrol:' + i, !s.docked) +
            button('Recall', 'pilotstop:' + i),
        ),
      )
      .join('') +
    card(
      'Owned outpost',
      o ? 'Level ' + o.level + ' · local production bonus' : 'Build for 20,000 CR + 20 Hull',
      button(
        o ? 'Upgrade · 20,000 CR' : 'Construct outpost',
        'world:outpost',
        !s.docked || s.credits < 20000 || own('Hull') < 20,
      ),
    ) +
    card(
      'Planetary extraction',
      p ? 'Level ' + p.level + ' · ' + p.ore + ' every 2 min' : 'Install for 10,000 CR + 10 Engine',
      button(
        p ? 'Upgrade extractor' : 'Install extractor',
        'world:planet',
        !s.docked || s.credits < 10000 || own('Engine') < 10,
      ),
    ) +
    card(
      'Territorial claim',
      claim
        ? 'Controlled by your corporation'
        : 'Requires local outpost, 25 faction reputation and 50,000 CR',
      button(
        'Claim system',
        'world:claim',
        !!claim || !o || region(s.loc) < 2 || (world.rep[f] || 0) < 25 || s.credits < 50000,
      ),
    ) +
    card(
      'Alien incursion',
      'Deep-space endgame · victories ' + world.alienKills,
      button('Engage alien guardian', 'world:alien', region(s.loc) < 4 || spaceBusy() || s.docked),
    ) +
    '</div>'
  );
}
function worldAction(k) {
  if (k === 'mission') claimMission();
  if (k === 'hire' && s.docked && s.credits >= 2500 && world.pilots.length < 1 + s.skills.Leadership) {
    changeCredits(-2500, 'Empire operations');
    world.pilots.push({ loc: s.loc });
  }
  if (k === 'outpost' && s.docked && s.credits >= 20000 && own('Hull') >= 20) {
    changeCredits(-20000, 'Empire operations');
    add('Hull', -20);
    world.outposts[s.loc] = { level: (world.outposts[s.loc]?.level || 0) + 1 };
  }
  if (k === 'planet' && s.docked && s.credits >= 10000 && own('Engine') >= 10) {
    changeCredits(-10000, 'Empire operations');
    add('Engine', -10);
    world.planets[s.loc] = {
      level: (world.planets[s.loc]?.level || 0) + 1,
      ore: sys()[4][0],
      end: Date.now() + 120000,
    };
  }
  if (
    k === 'claim' &&
    region(s.loc) >= 2 &&
    world.outposts[s.loc] &&
    !world.claims[s.loc] &&
    (world.rep[faction(s.loc)] || 0) >= 25 &&
    s.credits >= 50000
  ) {
    changeCredits(-50000, 'Empire operations');
    world.claims[s.loc] = true;
    note('Territory claimed');
  }
  if (k === 'alien' && region(s.loc) === 4 && !s.docked && !spaceBusy()) {
    startBattle(450 + region(s.loc) * 100, false, 5);
    let j = battle();
    if (j) j.alien = true;
  }
}
function store() {
  return s.stations[s.loc] || (s.stations[s.loc] = { items: {}, ships: {} });
}
function inventory() {
  return s.docked ? store().items : s.cargo;
}
function load() {
  return Object.values(s.cargo).reduce((a, b) => a + b, 0);
}
function transfer(k, q, toStation) {
  if (!s.docked) return 0;
  let from = toStation ? s.cargo : store().items,
    to = toStation ? store().items : s.cargo;
  q = transferableQuantity(q, from[k], toStation ? Infinity : cargoSpace(k));
  if (q > 0) {
    from[k] -= q;
    to[k] = (to[k] || 0) + q;
  }
  return q;
}
function queue(type, item, seconds, data = {}) {
  if (type==='build'?directBuildBusy():s.jobs.some((j) => j.type === type)) return false;
  s.jobs.push({ type, item, startedAt:Date.now(), end: Date.now() + seconds * 1000, ...data });
  return true;
}
function localHarvestResources(){
 const list=[...sys()[4]];
 if(s.loc%3===0)list.push('Glacial Ice');
 if(s.loc%4===2)list.push('Nebula Gas');
 return [...new Set(list)];
}
function oreGrade(loc,ore){
 if(harvestResources[ore])return {name:'Standard',multiplier:1};
 const code=(loc*17+Object.keys(ores).indexOf(ore)*7)%10;
 return code>=8?{name:'Pristine',multiplier:1.25}:code>=5?{name:'Rich',multiplier:1.1}:{name:'Standard',multiplier:1};
}
function harvestRequirement(k){
 const h=harvestResources[k];
 return h&&!bonus(h.key)?'Requires '+h.module:'';
}
const miningHoldBonus={Prospector:180,'Mining Frigate':120,'Mining Barge':600,Exhumer:900,Orca:1800};
function oreHoldCapacity(ship=s.ship){return miningHoldBonus[ship]||0;}
function oreHoldUsed(){return Object.entries(s.cargo).reduce((n,[k,v])=>n+(ores[k]?v:0),0);}
function cargoHolds(ship = s.ship, generalCapacity = capacity(ship)) {
  return cargoAllocation(s.cargo, item => Object.hasOwn(ores, item), generalCapacity, oreHoldCapacity(ship));
}
function cargoSpace(item) {
  const { generalFree, oreFree } = cargoHolds();
  return generalFree + (Object.hasOwn(ores, item) ? oreFree : 0);
}
function miningFreeSpace(item = s.auto) {
  const { generalFree, oreFree } = cargoHolds();
  return item ? cargoSpace(item) : generalFree + oreFree;
}
function miningFleetMultiplier(ship,skills,pilots,loc){
 const hull=({Prospector:1.05,'Mining Frigate':1.1,'Mining Barge':1.15,Exhumer:1.2,Orca:1.15})[ship]||1;
 const support=ship==='Orca'?Math.min(.25,pilots.filter(p=>p.job==='mine'&&p.loc===loc).length*.05):0;
 return hull*(1+support);
}
function compressOre(k,reverse=false){
 if(!s.docked||!ores[k])return;
 const packed='Compressed '+k;
 const count=reverse?own(packed):Math.floor(own(k)/10);
 if(!count)return;
 add(reverse?packed:k,-count*(reverse?1:10));
 add(reverse?k:packed,count*(reverse?10:1));
 note((reverse?'Decompressed ':'Compressed ')+k);
}
function harvestYield(k){
 const h=harvestResources[k];
 const power=h?bonus(h.key)*12:ships[s.ship][0]+bonus('mining');
 return Math.floor(power*(1+s.skills.Mining*.15)*oreGrade(s.loc,k).multiplier*miningFleetMultiplier(s.ship,s.skills,world.pilots,s.loc));
}
function depositCapacity(loc,ore){
 const rarity=Math.max(0,Object.keys(ores).indexOf(ore));
 return Math.max(600,Math.floor((2400+((loc*137+rarity*311)%1200))*(1-rarity*.12)));
}
function depositSnapshot(record,max,now){
 const previous=record&&Number.isFinite(record.remaining)?Math.max(0,Math.min(max,record.remaining)):max;
 const elapsed=record&&Number.isFinite(record.at)?Math.max(0,now-record.at):0;
 return Math.min(max,previous+Math.floor(elapsed/60000)*Math.ceil(max/60));
}
function depositInfo(ore,now=Date.now()){
 const max=depositCapacity(s.loc,ore),key=s.loc+':'+ore;
 const record=s.deposits?.[key];
 return {key,max,remaining:depositSnapshot(record,max,now)};
}
function consumeDeposit(ore,amount,now){
 const d=depositInfo(ore,now);
 (s.deposits||={})[d.key]={remaining:Math.max(0,d.remaining-amount),at:now};
}
function depositLabel(ore){
 const d=depositInfo(ore);
 return (harvestResources[ore]?'Harvesting site':oreGrade(s.loc,ore).name+' asteroid deposit')+' · '+d.remaining.toLocaleString()+' / '+d.max.toLocaleString()+' ore · '+Math.round(d.remaining/d.max*100)+'% remaining · regenerates over 60 min';
}
function canMine(k) {
  return (
    !s.docked &&
    miningFreeSpace(k)>0 &&
    localHarvestResources().includes(k) &&
    !harvestRequirement(k) &&
    depositInfo(k).remaining > 0 &&
    !s.jobs.some((j) => ['travel', 'combat', 'explore'].includes(j.type))
  );
}
function mining(k, end = Date.now() + miningCycleMs) {
  if (!canMine(k)) return;
  queue('mining', k, miningCycleMs / 1000, {
    end,
    amount: harvestYield(k),
  });
}
function finish(j, now) {
  FrontierAudio.effect(j.type);
  if (j.type === 'mining') {
    const continuous = s.auto === j.item && canMine(j.item);
    const available=depositInfo(j.item,now).remaining;
    const result = miningCatchUp(now, j.end, j.amount, Math.min(miningFreeSpace(j.item),available), continuous);
    if(result.amount>0)consumeDeposit(j.item,result.amount,now);
    if (result.cycles) {
      add(j.item, result.amount);
      missionEvent('mine', result.cycles);
      s.xp += 2 * result.cycles;
      note(
        'Mined ' +
          result.amount +
          ' ' +
          j.item +
          (result.cycles > 1 ? ' across ' + result.cycles + ' cycles' : ''),
      );
    }
    if (result.next !== null && depositInfo(j.item,now).remaining>0) mining(j.item, result.next);
    else {
      if (s.auto && miningFreeSpace()<=0) note('Mining holds full — auto-mining stopped', "Station");
      else if(s.auto && depositInfo(j.item,now).remaining===0)note('Deposit depleted — survey another belt or wait for regeneration', "Mining");
      s.auto = null;
    }
  }
  if (j.type === 'travel') {
    academyEvent('travel');
    s.loc = j.dest;
    note('Arrived at ' + sys()[0]);
  }
  if (j.type === 'build') {
    academyEvent('build');
    j.station = j.station ?? s.loc;
    let st = s.stations[j.station] || (s.stations[j.station] = { items: {}, ships: {} });
    const q = j.quantity || 1;
    st.items[j.item] = (st.items[j.item] || 0) + q;
    (s.industryHistory||=[]).unshift({item:j.item,quantity:q,at:j.end,station:j.station});s.industryHistory=s.industryHistory.slice(0,100);
    s.xp += Math.max(1, Math.ceil(q * 2));
    note('Manufactured ' + q + ' × ' + j.item, "Industry", j.item);
  }
  if(j.type==='invention'){if(j.success){(s.blueprintCopies||=[]).push({item:j.item,me:0,te:0,runs:j.runs});note('Invention successful: '+j.item);}else note('Invention failed: '+j.item);}
  if(j.type==='copy'){(s.blueprintCopies||=[]).push({item:j.item,me:j.me,te:j.te,runs:j.runs});note(j.item+' blueprint copy complete');}
  if (j.type === 'research') {
    s.bp[j.item][j.field]++;
    note(j.item + ' research complete', "Industry", j.item);
  }
  if (j.type === 'combat') {
    let win = j.power >= j.enemy || Math.random() < j.power / (j.power + j.enemy);
    if (win) {
      s.kills++;
      changeCredits(j.enemy * 8, 'Combat', 'Bounty');
      s.xp += 15;
      add('Cobalt', Math.min(Math.ceil(j.enemy / 8), cargoSpace()));
      if (Math.random() < 0.25) {
        let missing = Object.keys(recipes).filter((k) => !s.bp[k]&&!inventionOnly(k));
        if (missing.length) {
          let k = missing[Math.floor(Math.random() * missing.length)];
          s.bp[k] = { me: 0, te: 0 };
          note('Recovered ' + k + ' blueprint');
        }
      }
      note('Pirates defeated. Bounty ' + j.enemy * 8);
    } else {
      let loss = Math.min(s.credits, j.enemy * 3);
      changeCredits(-loss, 'Combat', 'Repairs');
      note('Retreated. Repair cost ' + loss);
    }
  }
  if (j.type === 'explore') {
    missionEvent('explore');
    (s.galaxyExplored ||= {})[s.loc] = true;
  }
  if (j.type === 'explore' && j.combatScan) {
    let found = discoveries().slice();
    let candidates = [3, 4, 5].filter((i) => !found.includes(i));
    if (candidates.length) {
      let i = candidates[Math.floor(Math.random() * candidates.length)];
      found.push(i);
      s.combatSites[s.loc] = found;
      note('Discovered ' + encounterTypes[i].name);
    } else note('All local combat signatures discovered');
    s.xp += 5;
    return;
  }
  if (j.type === 'explore') {
    if (s.loc >= 2 && Math.random() < 0.45 && cargoSpace() > 0) {
      add('Ancient Data', 1);
      note('Recovered Ancient Data');
    }
    s.xp += 5;
    let reward = 40 + Math.floor(Math.random() * 200 * (s.loc + 1));
    changeCredits(reward, 'Exploration', 'Relic recovery');
    add('Silicon', Math.min(3 + s.loc, cargoSpace()));
    note('Relic site recovered: ' + reward + ' credits');
  }
}
function showEvent(m) {
  const host = E('floatingEvents');
  if (!host) return;
  const el = document.createElement('div');
  el.className =
    'floating-event' +
    (/full|retreat|repair|undock first/i.test(m)
      ? ' warn'
      : /mined|manufactured|defeated|recovered|refined|complete/i.test(m)
        ? ' good'
        : '');
  el.textContent = m;
  host.prepend(el);
  while (host.children.length > 3) host.lastElementChild.remove();
  setTimeout(() => el.remove(), 3500);
}
document.addEventListener('change', (e) => {
  const k = e.target.dataset.batch;
  if (k && s.bp[k]) {
    buildQty[k] = Math.max(1, Math.min(999, Math.floor(Number(e.target.value) || 1)));
    render();
  }
});
function battle() {
  return s.jobs.find((j) => j.type === 'combat' && j.tactical);
}
const encounterTypes = [
  {
    name: 'Pirate patrol',
    enemy: 'Raider frigate',
    factor: 1,
    model: 'Shuttle',
    loot: 'Cobalt',
    reward: 1,
  },
  {
    name: 'Raider squadron',
    enemy: 'Raider cruiser',
    factor: 3,
    model: 'Sentinel',
    loot: 'Iron',
    reward: 1.2,
  },
  {
    name: 'Pirate stronghold',
    enemy: 'Armoured battlecruiser',
    factor: 8,
    model: 'Prospector',
    loot: 'Iridium',
    reward: 1.4,
  },
  {
    name: 'Smuggler convoy',
    enemy: 'Smuggler escort',
    factor: 4,
    model: 'Prospector',
    loot: 'Circuit',
    reward: 1.6,
  },
  {
    name: 'Military blacksite',
    enemy: 'Blacksite guardian',
    factor: 7,
    model: 'Sentinel',
    loot: 'Shield',
    reward: 2,
  },
  {
    name: 'Dreadnought encounter',
    enemy: 'Dreadnought boss',
    factor: 12,
    model: 'Leviathan',
    loot: 'Aether',
    reward: 3,
  },
];
function sitePower(i) {
  return Math.round(
    encounterTypes[i].factor * (8 + Math.min(15, s.loc) * 5 + region(s.loc) * 22) * (i >= 3 ? 1.35 : 1),
  );
}
function discoveries() {
  return (s.combatSites || (s.combatSites = {}))[s.loc] || [];
}
function spaceBusy() {
  return s.jobs.some((j) => ['travel', 'combat', 'mining', 'explore'].includes(j.type));
}
function scanCombat() {
  if (s.docked || spaceBusy()) return;
  queue('explore', 'Combat signatures', 12, { combatScan: true });
}
function combatSitesUI(){
 return '<section class="os-heading"><small>NAVIGATION / TACTICAL CONTROL</small><h2>Combat terminal</h2><p>'+sys()[0]+' · Security '+sys()[1]+'</p></section><div class="os-metrics">'+[['Victories',n(s.kills)],['Weapon power',weaponPower()],['Local wrecks',wrecks().length],['Missile ammo',own('Missile Ammo')]].map(([k,v])=>'<div><small>'+k+'</small><strong>'+v+'</strong></div>').join('')+'</div>'+combatProfileUI()+'<section class="panel"><h3>Encounter overview</h3>'+button('Scan combat signatures','combatscan',spaceBusy())+osTable(['Site / Target','Damage','Power','Bounty','Salvage','Actions'],encounterTypes.map((e,i)=>{const unlocked=i<3||discoveries().includes(i),p=sitePower(i);return unlocked?[e.name+'<small>'+e.enemy+'</small>',damageTypes[i%4],p,n(Math.round(p*8*e.reward))+' CR',e.loot,button('Engage','sitefight:'+i,spaceBusy())+(i<3?button('Auto-farm','siteauto:'+i,spaceBusy()):'')]:[e.name,'—','—','—','—','Scan required'];}))+'</section>';
}
function wrecks() {
  return (s.wrecks || (s.wrecks = [])).filter((w) => w.loc === s.loc);
}
function salvageWreck(id) {
  if (s.docked || spaceBusy()) return;
  let w = wrecks().find((w) => w.id === id);
  if (!w) return;
  let q = Math.min(w.q, cargoSpace());
  if (!q) {
    note('Cargo full — salvage unavailable');
    return;
  }
  add(w.item, q);
  const report = (s.battleReports || []).find(entry => entry.wreckId === id);
  if (report) report.salvaged += q;
  w.q -= q;
  if (!w.q) s.wrecks = s.wrecks.filter((x) => x !== w);
  note('Salvaged ' + q + ' ' + w.item);
}
function wreckUI() {
  return wrecks().length
    ? '<div class="panel"><h2>Local wrecks</h2>' +
        wrecks()
          .map(
            (w) =>
              '<p>' +
              w.item +
              ' × ' +
              w.q +
              ' ' +
              button('Salvage', 'salvage:' + w.id, spaceBusy() || cargoSpace() === 0) +
              '</p>',
          )
          .join('') +
        '</div>'
    : '';
}
function weaponPower() {
  return Object.values(fitted()).reduce(
    (a, k) => a + (modules[k]?.slot === 'High' ? modules[k].combat || 0 : 0),
    0,
  );
}
function startBattle(enemy, auto = false, site = 0) {
  if (s.docked || s.jobs.some((j) => ['travel', 'mining', 'combat', 'explore'].includes(j.type)))
    return;
  let power =
      (ships[s.ship][1] + weaponPower()) * (1 + s.skills.Combat * 0.08 + s.skills.Gunnery * 0.04),
    hp = 70 + ships[s.ship][1] * 3 + bonus('defence') * 4;
  queue('combat', encounterTypes[site].name, 3600, {
    tactical: true,
    telemetry: { dealt: 0, received: 0, ammo: 0 },
    balance2: true,
    site,
    enemy,
    power,
    auto,
    shield: hp,
    armour: hp * 0.8,
    hull: hp * 0.7,
    max: hp,
    es: enemy * 2,
    ea: enemy * 2,
    eh: enemy * 2,
    cap: 100,
    range: 12,
    stance: 'orbit',
    mode: 'auto',
    fire: true,
    round: 0,
    next: Date.now() + 1000,
    cool: 0,
    events: [],
  });
  s.auto = null;
  note('Combat initiated', "Combat");
}
function battleHit(j, keys, d) {
  for (const k of keys) {
    let a = Math.min(j[k], d);
    j[k] -= a;
    d -= a;
    if (d <= 0) break;
  }
}
function battleLog(j, m) {
  j.events.unshift(m);
  j.events = j.events.slice(0, 5);
}
let battleResult = null;
function recordBattleReport(j, result, salvaged) {
  const list = s.battleReports ||= [];
  list.unshift({
    at: result.ended, ship: result.ship, target: result.target, outcome: result.outcome,
    credits: result.credits, elapsed: j.startedAt ? Math.max(0, (result.ended - j.startedAt) / 1000) : null,
    rounds: j.round || 0, dealt: j.telemetry?.dealt ?? null, received: j.telemetry?.received ?? null,
    ammo: j.telemetry?.ammo ?? null, salvaged, wreckId: result.wreckId,
  });
  list.splice(60);
}
function battleHistoryUI() {
  const reports = s.battleReports || [];
  if (!reports.length) return '<section class="panel"><h3>Battle reports</h3><p>Completed tactical engagements will appear here.</p></section>';
  const observed = value => value === null ? '—' : n(value);
  return '<section class="panel"><h3>Battle reports</h3><p>' + reports.filter(report => report.outcome === 'Victory').length +
    ' victories in ' + reports.length + ' retained engagements. Older engagements may lack telemetry.</p>' +
    osTable(['Engagement', 'Outcome', 'Rounds / elapsed', 'Damage out / in', 'Missiles used', 'Net credits', 'Recovered salvage'],
      reports.map(report => [
        escapeText(report.ship) + ' / ' + escapeText(report.target), escapeText(report.outcome),
        n(report.rounds) + ' / ' + (report.elapsed === null ? '—' : icDuration(report.elapsed)),
        observed(report.dealt) + ' / ' + observed(report.received), observed(report.ammo), n(report.credits) + ' CR', n(report.salvaged),
      ])) + '</section>';
}
function endBattle(j, win, retreat = false) {
  if (!retreat) FrontierAudio.effect('combat');
  s.jobs = s.jobs.filter((x) => x !== j);
  const i = j.site || 0,
    e = encounterTypes[i];
  battleResult = {
    outcome: win ? 'Victory' : retreat ? 'Retreated' : 'Ship disabled',
    target: e.enemy,
    model: e.model,
    loc: s.loc,
    ship: s.ship,
    ended: Date.now(),
    finalShot: retreat ? null : j,
    credits: 0,
    wreckId: null,
  };
  let salvaged = 0;
  if (win) {
    missionEvent('combat');
    if (j.alien) {
      world.alienKills++;
      s.wrecks = s.wrecks || [];
      s.wrecks.push({ id: Date.now() + '-alien', loc: s.loc, item: 'Alien Relic', q: 2 });
    }
    s.kills++;
    let bounty = Math.round(j.enemy * 8 * e.reward);
    battleResult.credits = bounty;
    changeCredits(bounty, 'Combat', 'Bounty');
    s.xp += 5 + i * 4;
    let q = Math.ceil(j.enemy / (i >= 3 ? 18 : 8));
    if (j.auto) {
      let loot = Math.min(q, cargoSpace());
      if (loot) { add(e.loot, loot); salvaged = loot; }
      q -= loot;
    }
    if (q) {
      s.wrecks = s.wrecks || [];
      battleResult.wreckId = Date.now() + '-' + s.kills;
      s.wrecks.push({ id: battleResult.wreckId, loc: s.loc, item: e.loot, q });
    }
    if (Math.random() < 0.07 + i * 0.035) {
      let missing = Object.keys(recipes).filter((k) => !s.bp[k]&&!inventionOnly(k));
      if (missing.length) {
        let k = missing[Math.floor(Math.random() * missing.length)];
        s.bp[k] = { me: 0, te: 0 };
        note('Recovered ' + k + ' blueprint');
      }
    }
    if (i >= 3) {
      discoveries();
      s.combatSites[s.loc] = discoveries().filter((x) => x !== i);
      if (i >= 4) {
        s.wrecks = s.wrecks || [];
        s.wrecks.push({
          id: Date.now() + '-tech-' + s.kills,
          loc: s.loc,
          item: 'Recovered Technology',
          q: i === 5 ? 3 : 1,
        });
      }
    }
    note(
      e.enemy +
        ' defeated · ' +
        bounty +
        ' CR · ' +
        (q ? 'Wreck available for salvage' : 'Salvage recovered'),
    );
    recordBattleReport(j, battleResult, salvaged);
    if (j.auto && i < 3 && j.hull > j.max * 0.45 && cargoSpace() > 0) startBattle(j.enemy, true, i);
  } else {
    let loss = Math.min(s.credits, Math.ceil(j.enemy * (retreat ? 1 : 3)));
    changeCredits(-loss, 'Combat', 'Repairs');
    battleResult.credits = -loss;
    recordBattleReport(j, battleResult, 0);
    note(
      (retreat ? 'Retreated' : 'Ship disabled — emergency recovery') + '. Repair cost ' + loss + ' CR',
    );
  }
}
// Weapon application: range falloff and angular movement are independent factors.
function weaponApplication(range, optimal, falloff, angular=0, tracking=1){
 return 1/(1+(Math.max(0,range-optimal)/falloff)**2+(angular/tracking)**2);
}
function tacticalApplication(j){
 const angular=j.stance==='orbit'?.65:j.stance==='approach'?.25:.15;
 return {laser:weaponApplication(j.range,12,8,angular,.8),rail:weaponApplication(j.range,22,10,angular,.45),drone:weaponApplication(j.range,18,12,angular,1.5),missile:weaponApplication(j.range,24,12,angular,1.2)};
}
function damageResistance(fit){
 const count=name=>Object.values(fit||{}).filter(k=>k===name).length;
 return {shield:Math.min(.45,count('Shield Booster')*.08),armour:Math.min(.45,count('Armour Plating')*.08),hull:0};
}
function resistedHit(j, damage, resistance){
 let remaining=damage, applied=0;
 for(const layer of ['shield','armour','hull']){
  const multiplier=1-(resistance[layer]||0);
  const hit=Math.min(j[layer],remaining*multiplier);
  j[layer]-=hit; applied+=hit; remaining-=hit/multiplier;
  if(remaining<=0)break;
 }
 return applied;
}
const damageTypes=['EM','Thermal','Kinetic','Explosive'];
const layerProfiles={shield:[0,.10,.20,.30],armour:[.30,.20,.10,0],hull:[0,0,0,0]};
function typedResistance(fit,type){
 const base=damageResistance(fit), index=damageTypes.indexOf(type);
 return Object.fromEntries(Object.entries(base).map(([layer,v])=>[layer,1-(1-v)*(1-(layerProfiles[layer][index]||0))]));
}
function combatProfile(){
 const p=s.combatProfile||{};
 const clamp=(v,fallback,min,max)=>Number.isFinite(Number(v))&&v!=null?Math.max(min,Math.min(max,Number(v))):fallback;
 return {range:clamp(p.range,12,2,30),boost:clamp(p.boost,30,0,90),repair:clamp(p.repair,0,0,90),retreat:clamp(p.retreat,36,0,90),ammo:p.ammo===true};
}
function combatProfileUI(){
 const p=combatProfile();
 return '<div class="panel"><h3>Automatic combat profile</h3><p>Set preferred range and safety thresholds before engaging.</p>'+[['range','Preferred range (km)',2,30],['boost','Shield boost below (%)',0,90],['repair','Armour repair below (%)',0,90],['retreat','Retreat below hull (%)',0,90]].map(([k,label,min,max])=>'<label class="sim-slot">'+label+'<select data-combat-profile="'+k+'">'+Array.from(new Set([min,max,p[k],...Array.from({length:Math.floor(max/5)+1},(_,i)=>i*5).filter(v=>v>=min&&v<=max)])).sort((a,b)=>a-b).map(v=>'<option '+(v===p[k]?'selected':'')+'>'+v+'</option>').join('')+'</select></label>').join('')+'<label><input type="checkbox" data-combat-profile="ammo" '+(p.ammo?'checked':'')+'> Retreat when missile ammunition runs out</label><p>Zero disables the corresponding safety threshold.</p></div>';
}
document.addEventListener('change',e=>{
 const k=e.target.dataset.combatProfile;
 if(!['range','boost','repair','retreat','ammo'].includes(k))return;
 s.combatProfile={...combatProfile(),[k]:k==='ammo'?e.target.checked:Number(e.target.value)};
 save();render();
});
function ewAvailable(j,key){
 const v=electronicWarfare[key];
 return !!v&&bonus(key)>0&&j.cap>=v.cost&&j.range<=v.range&&!(j.ewCooldown?.[key]>j.round);
}
function activateEW(j,key){
 if(!ewAvailable(j,key))return;
 const v=electronicWarfare[key];
 j.cap-=v.cost;
 (j.ewUntil||={})[key]=j.round+v.duration;
 (j.ewCooldown||={})[key]=j.round+12;
 if(key==='neut')j.enemyCap=Math.max(0,(j.enemyCap??100)-45);
 battleLog(j,v.name+' activated');
}
function enemyTypedHit(j,damage,type){
 const target={shield:j.es,armour:j.ea,hull:j.eh};
 const dealt=resistedHit(target,damage,typedResistance({},type));
 j.es=target.shield;j.ea=target.armour;j.eh=target.hull;
 return dealt;
}
function battleStep(now) {
  let j = battle();
  if (!j) return;
  if (!j.balance2) {
    j.power = (ships[s.ship][1] + weaponPower()) * (1 + s.skills.Combat * 0.08);
    j.balance2 = true;
  }
  if (j.next > now) return;
  j.next = now + 1000;
  j.end = now + 3600000;
  j.round++;
  const ew=key=>(j.ewUntil?.[key]||0)>=j.round;
  j.enemyCap=Math.min(100,(j.enemyCap??100)+ (ew('neut')?0:8));
  j.cool = Math.max(0, j.cool - 1);
  j.cap = Math.min(100, j.cap + 5 + bonus('energy') + s.skills.Engineering);
  const profile=combatProfile();
  if(j.auto){j.stance=j.range>profile.range+1?'approach':j.range<profile.range-1?'keep':'orbit';if(profile.ammo&&bonus('missile')&&!own('Missile Ammo')){endBattle(j,false,true);return;}}
  j.range = Math.max(
    2,
    Math.min(
      30,
      j.range +
        (j.stance === 'approach'
          ? -(2 + bonus('speed'))
          : j.stance === 'keep'
            ? 2 + bonus('speed')
            : 0),
    ),
  );
  let hit = j.stance === 'orbit' ? (s.ship === 'Leviathan' ? 0.92 : 0.65) : 1,
    rangeFactor = j.range > 18 ? 0.55 : j.range < 5 ? 1.15 : 1;
  let i = j.site || 0;
  let d = Math.max(
    1,
    Math.round(j.enemy * 0.19 * hit * (j.range > 18 ? 0.6 : 1) * (0.8 + Math.random() * 0.4)),
  );
  if (i === 1 && j.round % 4 === 0 && !ew('web')) {
    j.range = Math.max(2, j.range - 3);
    battleLog(j, 'Raider closes distance');
  }
  if (i === 2 && j.round % 6 === 0) {
    j.ea = Math.min(j.enemy * 2, j.ea + j.enemy * 0.5);
    battleLog(j, 'Enemy repairs armour');
  }
  if (i === 3 && j.round % 5 === 0 && !ew('web')) {
    j.range = Math.min(30, j.range + 4);
    battleLog(j, 'Smuggler attempts escape');
  }
  if (i === 4 && j.round % 5 === 0 && j.enemyCap>=30) {
    j.cap = Math.max(0, j.cap - 18);
    battleLog(j, 'Guardian drains capacitor');
  }
  if (i === 5) {
    if (j.eh < j.enemy && !j.enraged) {
      j.enraged = true;
      battleLog(j, 'BOSS PHASE 2 — weapons overloaded');
    }
    if (j.enraged) d = Math.ceil(d * 1.5);
    if (j.round % 7 === 0) {
      d *= 2;
      battleLog(j, 'Dreadnought heavy salvo');
    }
  }
  const application=tacticalApplication(j);
  if(ew('web'))for(const k of Object.keys(application))application[k]=Math.min(1,application[k]*1.25);
  if(ew('jam'))d*=.55;
  if(j.enemyCap<30)d*=.7;
  if (j.fire && j.cap >= 4) {
    let shot = Math.max(
      1,
      Math.round(
        j.power *
          0.35 *
          (s.ship === 'Leviathan' && i < 2 ? 0.55 : 1) *
          rangeFactor *
          (0.8 + Math.random() * 0.4),
      ),
    );
    let dealt=enemyTypedHit(j,shot,'Kinetic');
    if (bonus('laser')) dealt += enemyTypedHit(j, Math.round(bonus('laser') * 10 * (j.es > 0 ? 1.6 : 0.8) * application.laser),'EM');
    if (bonus('rail')) dealt += enemyTypedHit(j,Math.round(bonus('rail') * 14 * application.rail),'Kinetic');
    if (bonus('drone')) dealt += enemyTypedHit(j,Math.round(bonus('drone') * (9 + s.skills.Drones) * application.drone),'Thermal');
    if (bonus('missile')) {
      let ammo = Math.min(own('Missile Ammo'), bonus('missile'));
      if (ammo) {
        add('Missile Ammo', -ammo);
        if (j.telemetry) j.telemetry.ammo += ammo;
        dealt += enemyTypedHit(j,Math.round(ammo * (24 + s.skills.Missiles * 2) * application.missile),'Explosive');
        j.missileShot = Date.now();
      } else if (j.round % 5 === 1) battleLog(j, 'Missile ammunition depleted');
    }
    j.cap -= 4;
    if (j.telemetry) j.telemetry.dealt += dealt;
    shot=Math.round(dealt*10)/10;
    j.playerShot = Date.now();
    j.playerDamage = shot;
    battleLog(j, 'Weapons hit −' + shot);
    if (j.eh <= 0) {
      endBattle(j, true);
      return;
    }
  }
  const incomingType=damageTypes[i%4];
  const applied = resistedHit(j,d,typedResistance(fitted(),incomingType));
  if (j.telemetry) j.telemetry.received += applied;
  d = Math.round(applied*10)/10;
  j.enemyShot = Date.now();
  j.enemyDamage = d;
  battleLog(j, incomingType+' incoming damage −' + d);
  if (j.hull <= 0) {
    endBattle(j, false);
    return;
  }
  if(j.auto){if(profile.retreat&&j.hull<j.max*.7*profile.retreat/100){endBattle(j,false,true);return;}if(profile.boost&&j.shield<j.max*profile.boost/100)battleAbility(j,'boost');if(profile.repair&&j.armour<j.max*.8*profile.repair/100)battleAbility(j,'repair');}
}
function battleAbility(j, a) {
  if(electronicWarfare[a]){activateEW(j,a);return;}
  if (a === 'repair' && bonus('repair') && j.cap >= 20 && !j.cool) {
    j.cap -= 20;
    j.armour = Math.min(j.max * 0.8, j.armour + j.max * 0.25 * bonus('repair'));
    j.cool = 8;
    battleLog(j, 'Armour repaired');
  }
  if (a === 'boost' && j.cap >= 25 && !j.cool) {
    j.cap -= 25;
    j.shield = Math.min(j.max, j.shield + j.max * 0.35);
    j.cool = 8;
    battleLog(j, 'Shield boost activated');
  }
  if (a === 'burst' && j.cap >= 30 && !j.cool) {
    j.cap -= 30;
    j.cool = 8;
    let d = Math.round(j.power * 1.8);
    const before = j.es + j.ea + j.eh;
    battleHit(j, ['es', 'ea', 'eh'], d);
    if (j.telemetry) j.telemetry.dealt += before - j.es - j.ea - j.eh;
    j.playerShot = Date.now();
    j.playerDamage = d;
    j.overload = Date.now();
    battleLog(j, 'Overload strike −' + d);
    if (j.eh <= 0) endBattle(j, true);
  }
}
function currentBattleResult() {
  return battleResult?.loc === s.loc && battleResult.ship === s.ship ? battleResult : null;
}
function combatAftermath() {
  const result = currentBattleResult();
  if (!s.docked && result?.finalShot && Date.now() - result.ended < 960) return result;
  return null;
}
function battleResultUI(result) {
  const wreck = wrecks().find((entry) => entry.id === result.wreckId);
  const cargoFull = cargoSpace() === 0;
  const credits =
    result.outcome === 'Victory'
      ? '+' + n(result.credits) + ' CR bounty'
      : n(-result.credits) + ' CR repairs';
  return (
    '<section class="panel combat-debrief" data-outcome="' +
    (result.outcome === 'Victory' ? 'won' : 'lost') +
    '">' +
    '<div role="status"><h2>' +
    result.outcome +
    '</h2><p>' +
    result.target +
    ' · ' +
    credits +
    '</p></div>' +
    (wreck
      ? '<div><p>' +
        wreck.q +
        ' × ' +
        wreck.item +
        ' in wreck' +
        (cargoFull ? ' · Cargo hold full' : '') +
        '</p>' +
        button('Recover salvage', 'salvage:' + wreck.id, s.docked || spaceBusy() || cargoFull) +
        '</div>'
      : '') +
    '</section>'
  );
}
function battleUI(j) {
  function bar(label, v, max, color) {
    return (
      '<div class="combat-stat"><span>' +
      label +
      ' ' +
      Math.ceil(v) +
      ' / ' +
      Math.ceil(max) +
      '</span><div><i style="width:' +
      Math.max(0, Math.min(100, (v / max) * 100)) +
      '%;background:' +
      color +
      '"></i></div></div>'
    );
  }
  return (
    '<div class="panel combat-panel"><h2>Tactical battle · ' +
    j.range +
    ' km</h2><p>Weapon application: '+Object.entries(tacticalApplication(j)).map(([k,v])=>k+' '+Math.round(v*100)+'%').join(' · ')+'</p><div class="combat-grid"><section><h3>' +
    s.ship +
    '</h3>' +
    bar('Shield', j.shield, j.max, '#429fff') +
    bar('Armour', j.armour, j.max * 0.8, '#e3b254') +
    bar('Hull', j.hull, j.max * 0.7, '#62c994') +
    bar('Capacitor', j.cap, 100, '#a990ff') +
    '</section><section><h3>' +
    encounterTypes[j.site || 0].enemy +
    (j.enraged ? ' · PHASE 2' : '') +
    '</h3>' +
    bar('Shield', j.es, j.enemy * 2, '#429fff') +
    bar('Armour', j.ea, j.enemy * 2, '#e3b254') +
    bar('Hull', j.eh, j.enemy * 2, '#e66b7a') +
    '</section></div><p>Missile ammo: ' +
    own('Missile Ammo') +
    ' · Stance: ' +
    j.stance +
    ' · Round ' +
    j.round +
    ' · Ability cooldown ' +
    j.cool +
    's</p>' +
    '<p>Enemy capacitor: '+Math.round(j.enemyCap??100)+'% · Electronic warfare: '+Object.keys(electronicWarfare).filter(k=>(j.ewUntil?.[k]||0)>j.round).map(k=>electronicWarfare[k].name).join(', ')+'</p>'+Object.entries(electronicWarfare).filter(([k])=>bonus(k)).map(([k,v])=>button(v.name+' ('+v.cost+' cap)', 'tactic:'+k,!ewAvailable(j,k))).join('')+
    button(j.fire ? 'Cease fire' : 'Fire weapons', 'tactic:fire') +
    button('Shield boost', 'tactic:boost', j.cap < 25 || j.cool > 0) +
    button('Overload strike', 'tactic:burst', j.cap < 30 || j.cool > 0) +
    (bonus('repair') ? button('Repair armour', 'tactic:repair', j.cap < 20 || j.cool > 0) : '') +
    button('Approach', 'tactic:approach', j.stance === 'approach') +
    button('Orbit', 'tactic:orbit', j.stance === 'orbit') +
    button('Keep range', 'tactic:keep', j.stance === 'keep') +
    button(j.auto ? 'Stop auto-farm' : 'Enable auto-farm', 'tactic:auto') +
    button('Retreat', 'tactic:retreat') +
    '<section class="tactical-events"><h3>Combat telemetry</h3>' +
    (j.events||[]).map(event=>'<p>'+String(event).replace(/[&<>]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[ch]))+'</p>').join('') +
    '</section></div>'
  );
}
window.frontierCloud = {
  snapshot: () => JSON.parse(JSON.stringify(s)),
  localProfile: profileFor,
  activeProfile: activeSaveProfile,
  acknowledge: acknowledgeSave,
  flush: save,
  signature: progressSignature,
  recover: recoverSave,
  restore: (value, { uid = null, revision = 0, clean = false } = {}) => {
    const v = value ?? fresh();
    if (!isSaveState(v) || !ships[v.ship] || !systems[v.loc]) throw Error('Invalid save');
    const snapshot = JSON.parse(JSON.stringify(v));
    const restoredWorld = snapshot.world || {};
    battleResult = null;
    for (const name of Object.keys(world)) delete world[name];
    Object.assign(world, restoredWorld);
    s = { ...fresh(), ...snapshot, world };
    s.stations ??= {};
    s.fittings ??= {};
    s.docked ??= false;
    s.stationVersion = 2;
    for (const skill of extraSkills) s.skills[skill] ??= 0;
    initialiseWorld();
    grantStarterKit();
    if (s.docked && s.shipMigration) s.hangar = store().ships;
    galaxyChart.restore();
    selectedTree = null;
    E('industryDialog').close();
    previewShip = null;
    selectSaveScope(uid, revision, null);
    render();
    if (clean) selectSaveScope(uid, revision, s);
    save();
  },
  presence: () => ({
    system: s.loc,
    ship: s.ship,
    docked: s.docked,
    activity:
      s.jobs.find((j) => ['travel', 'mining', 'combat', 'explore'].includes(j.type))?.type || 'idle',
  }),
};
function tick() {
  if (window.frontierPaused) return;
  let now = Date.now();
  worldTick(now);
  battleStep(now);
  let productionLaneAvailable = 0;
  for (let j of [...s.jobs])
    if (!j.tactical && j.end <= now) {
      s.jobs = s.jobs.filter((x) => x !== j);
      finish(j, now);
      if (j.type === 'build') productionLaneAvailable = Math.max(productionLaneAvailable, j.end);
    }
  galaxyChart.advance();
  runProduction(now, productionLaneAvailable);
  s.last = now;
  save();
  if (!document.hidden) render();
}
function button(label, action, disabled = false) {
  return '<button data-a="' + action + '" ' + (disabled ? 'disabled' : '') + '>' + label + '</button>';
}
function itemIcon(title) {
  let k = title.split(' ')[0],
    ore = Object.keys(ores).includes(k),
    ship = Object.keys(ships).includes(k),
    col = ore ? '#b9a17a' : ship ? '#9dd8f0' : '#75a9c4';
  let path = ore
    ? 'M7 20L12 7 24 5 32 17 26 31 12 30Z'
    : ship
      ? 'M4 19L13 11 17 4 23 11 34 19 23 27 17 34 13 27Z'
      : 'M8 8H30V30H8Z M12 12H26V26H12Z';
  return (
    '<span class="item-icon"><svg viewBox="0 0 38 38"><path d="' +
    path +
    '" fill="' +
    col +
    '" fill-opacity=".55" stroke="' +
    col +
    '"/><path d="M12 20H26M19 12V26" stroke="#e0f5ff" opacity=".6"/></svg></span>'
  );
}
function card(title, body, buttons = '') {
  return (
    '<article><h3>' + itemIcon(title) + title + '</h3><p>' + body + '</p>' + buttons + '</article>'
  );
}
let industryFilter = 'All',
  industrySearch = '',
  selectedTree = null;
const shipGroups = {
 'Starter and multipurpose':['Shuttle'],
 'Mining and extraction':['Mining Frigate','Prospector','Mining Barge','Exhumer','Orca'],
 'Hauling and logistics':['Industrial Hauler','Freighter'],
 'Combat vessels':['Frigate','Assault Frigate','Destroyer','Sentinel','Cruiser','Battlecruiser','Battleship','Leviathan'],
 'Exploration':['Exploration Vessel'],
 'Capital vessels':['Carrier','Dreadnought','Titan']
};
function shipCategory(k){return Object.keys(shipGroups).find(g=>shipGroups[g].includes(k))||'Other ships';}
function groupedCatalogue(keys, renderCard, gridClass){
 const groups=[...Object.keys(shipGroups),'Other ships','Equipment','Components','Capital parts','Consumables'];
 return groups.map(g=>{const members=keys.filter(k=>(ships[k]?shipCategory(k):industryCategory(k))===g);return members.length?'<section class="ship-category"><h3>'+g+' · '+members.length+'</h3><div class="'+gridClass+'">'+members.map(renderCard).join('')+'</div></section>':'';}).join('');
}
function showShipInfo(k){
 if(!ships[k])return;
 const v=ships[k], slots=slotCounts[k], recipe=recipes[k], spec=specialisedShips[k];
 const role=shipCategory(k);
 const description={
 'Starter and multipurpose':'General-purpose starter hull for learning basic operations.',
 'Mining and extraction':'Designed for ore extraction and cargo collection. Mining arrays improve yield.',
 'Hauling and logistics':'Large cargo capacity for transporting materials between stations.',
 'Combat vessels':'Designed for combat encounters; weapon and defensive fittings determine effectiveness.',
 'Exploration':'Suitable for survey operations and carrying recovered loot. Dedicated scan bonuses are not yet implemented.',
 'Capital vessels':'Large advanced hull with substantial fitting capacity and expensive construction.'
 }[role]||'General-purpose vessel.';
 const requirements=[...(newShips[k]?[['Command',newShips[k][6]]]:[]),...(spec?[spec]:[])];
 E('shipInfoContent').innerHTML='<h2 id="shipInfoTitle">'+itemIcon(k)+k+'</h2><p class="ship-role">'+role+'</p><p>'+description+'</p><h3>Base attributes</h3><dl class="ship-stat-grid">'+[['Mining power',v[0]],['Combat power',v[1]],['Cargo capacity',v[2]],['High slots',slots[0]],['Medium slots',slots[1]],['Low slots',slots[2]]].map(([a,b])=>'<div><dt>'+a+'</dt><dd>'+b+'</dd></div>').join('')+'</dl><h3>Required skills</h3>'+ (requirements.length?'<ul>'+requirements.map(([skill,lv])=>'<li>'+skill+' '+lv+' — '+((s.skills[skill]||0)>=lv?'Trained':'Current level '+(s.skills[skill]||0))+'</li>').join('')+'</ul>':'<p>No additional skills required.</p>')+'<h3>Manufacturing</h3>'+ (recipe?'<p>Base build time: '+Math.ceil(recipe[1]/60)+' min · Blueprint: '+recipe[2]+' CR</p><p>'+cost(recipe[0])+'</p>':'<p>No manufacturing blueprint.</p>')+'<p>Blueprint: '+(s.bp[k]?'Owned':'Not owned')+' · Hangar: '+(s.hangar[k]||0)+'</p><p>Attributes exclude fitted modules and skill bonuses.</p>';
 E('shipInfoDialog').showModal();
}
const fittingResources = {
 'Mining Array II':[22,22], 'Pulse Cannon II':[22,30], 'Shield Booster II':[24,22],
 'Ice Harvester':[18,20], 'Gas Harvester':[20,18], 'Mining Drone Bay':[16,12], 'Strip Miner':[24,28],
 'Stasis Webifier':[12,8], 'Targeting Disruptor':[18,10], 'Energy Neutraliser':[16,18],
 'Mining Array':[12,10], 'Pulse Cannon':[10,14], 'Shield Booster':[12,10], 'Cargo Expander':[5,3], 'Armour Plating':[6,12],
 'Beam Laser':[14,16], Railgun:[12,22], 'Missile Launcher':[18,20], 'Drone Bay':[16,12], 'Capacitor Bank':[8,10], Afterburner:[10,12], 'Armour Repairer':[12,16]
};
function fittingBudget(ship, fit, engineering=0){
 const slots=slotCounts[ship]||[1,1,1], count=slots.reduce((a,b)=>a+b,0);
 const factor=1+Math.max(0,Math.min(10,engineering||0))*.05;
 const limit=[Math.floor((20+count*10)*factor),Math.floor((20+count*12)*factor)];
 const used=Object.values(fit||{}).reduce((a,k)=>{const b=fittingResources[k]||[0,0];return [a[0]+b[0],a[1]+b[1]]},[0,0]);
 return {limit,used};
}
function fittingBlock(k){
 if(!s.docked)return 'Dock to equip';
 if(!own(k))return 'No local stock';
 if(!freeSlot(modules[k]))return 'No free '+modules[k].slot+' slot';
 const {limit,used}=fittingBudget(s.ship,fitted(),s.skills.Engineering);
 const need=fittingResources[k]||[0,0];
 if(used[0]+need[0]>limit[0])return 'Insufficient CPU';
 if(used[1]+need[1]>limit[1])return 'Insufficient power grid';
 return '';
}
function fittingStats(ship, fit, skills){
 const sum=key=>Object.values(fit).reduce((a,k)=>a+(modules[k]?.[key]||0),0);
 const weapon=Object.values(fit).reduce((a,k)=>a+(modules[k]?.slot==='High'?(modules[k].combat||0):0),0);
 const hp=70+ships[ship][1]*3+sum('defence')*4;
 return {shield:hp,armour:hp*.8,hull:hp*.7,total:hp*2.5,cap:100,recharge:5+sum('energy')+(skills.Engineering||0),damage:(ships[ship][1]+weapon)*(1+(skills.Combat||0)*.08+(skills.Gunnery||0)*.04)*.35,cargo:ships[ship][2]+sum('cargo'),mining:ships[ship][0]+sum('mining')};
}
function fittingStatsUI(ship,fit){
 const a=fittingStats(ship,fit,s.skills); const resist=damageResistance(fit);
 return '<dl class="ship-stat-grid">'+[['Shield HP',a.shield],['Armour HP',a.armour],['Hull HP',a.hull],['Total raw HP',a.total],['Shield resistance %',resist.shield*100],['Armour resistance %',resist.armour*100],['Effective HP',a.shield/(1-resist.shield)+a.armour/(1-resist.armour)+a.hull],['Capacitor',a.cap],['Recharge / round',a.recharge],['Base shot estimate',a.damage],['Cargo',a.cargo],['Mining power',a.mining]].map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+Math.round(v*10)/10+'</dd></div>').join('')+'</dl><p>Base shot excludes range, ammunition, special weapon effects and random variation. Effective HP shown uses module resistance only; incoming damage types also have layer-specific resistance.</p>';
}
let simulatedFit=null, simulationShip=null;
function showFitSimulation(reset=false){
 if(reset||simulationShip!==s.ship||!simulatedFit){simulationShip=s.ship;simulatedFit={...fitted()};}
 const d=E('fitSimulation'), panel=E('fitSimulationContent');
 const {limit,used}=fittingBudget(simulationShip,simulatedFit,s.skills.Engineering);
 panel.innerHTML='<h2>Fitting simulator · '+simulationShip+'</h2><p>No inventory or credits are consumed.</p><p>CPU '+used[0]+'/'+limit[0]+' · Power grid '+used[1]+'/'+limit[1]+' · '+(used.some((v,i)=>v>limit[i])?'Over budget':'Within budget')+'</p>'+fittingStatsUI(simulationShip,simulatedFit)+slotKeys(simulationShip).map(slot=>'<label class="sim-slot">'+slot+'<select data-sim-slot="'+slot+'"><option value="">Empty</option>'+Object.entries(modules).filter(([k,m])=>slot.startsWith(m.slot)).map(([k])=>'<option '+(simulatedFit[slot]===k?'selected':'')+'>'+k+'</option>').join('')+'</select></label>').join('')+'<p><button type="button" id="simSave">Save configuration</button> <button type="button" id="simLoad">Load saved configuration</button> <button type="button" id="simReset">Reset to equipped</button></p><p id="simStatus" role="status"></p>';
 if(!d.open)d.showModal();
}
document.addEventListener('change',e=>{if(e.target.matches('[data-sim-slot]')&&simulatedFit){const slot=e.target.dataset.simSlot;if(e.target.value)simulatedFit[slot]=e.target.value;else delete simulatedFit[slot];showFitSimulation();}});
document.addEventListener('click',e=>{
 if(!['simSave','simLoad','simReset'].includes(e.target.id))return;
 if(e.target.id==='simReset'){showFitSimulation(true);return;}
 try{
 const key='frontier-fit-plan:'+simulationShip;
 if(e.target.id==='simSave'){localStorage.setItem(key,JSON.stringify(simulatedFit));E('simStatus').textContent='Configuration saved on this browser.';}
 else {const raw=localStorage.getItem(key);if(!raw){E('simStatus').textContent='No saved configuration.';return;}const plan=JSON.parse(raw);simulatedFit=Object.fromEntries(slotKeys(simulationShip).filter(slot=>modules[plan[slot]]&&slot.startsWith(modules[plan[slot]].slot)).map(slot=>[slot,plan[slot]]));showFitSimulation();E('simStatus').textContent='Configuration loaded.';}
 }catch{E('simStatus').textContent='Unable to access saved configuration.';}
});
function fittingBudgetUI(){
 const {limit,used}=fittingBudget(s.ship,fitted(),s.skills.Engineering);
 return '<div class="fit-budget">'+['CPU (tf)','Power grid (MW)'].map((label,i)=>'<div><strong>'+label+'</strong><span>'+used[i]+' / '+limit[i]+'</span><progress max="'+limit[i]+'" value="'+Math.min(used[i],limit[i])+'"></progress></div>').join('')+'</div>'+ (used.some((v,i)=>v>limit[i])?'<p>Legacy fitting exceeds current limits. Existing modules remain active; remove modules before adding more.</p>':'')+'<p>Engineering increases both fitting budgets by 5% per level.</p>';
}
function industryCategory(k) {
  return ships[k]
    ? 'Ships'
    : modules[k]
      ? 'Equipment'
      : k.includes('Capital') || k === 'Command Core'
        ? 'Capital parts'
        : k.includes('Ammo')
          ? 'Consumables'
          : 'Components';
}
function facilityProfile(loc,level=0){
 const types=['General industry','Shipyard','Equipment works','Research laboratory'];
 const type=loc%4;
 return {name:types[type],type,level,feeRate:[.02,.025,.018,.015][type],labFactor:(type===3?.75:1)*(1-level*.05)};
}
function localFacility(){const f=facilityProfile(s.loc,Math.max(0,Math.min(3,Number(s.facilityUpgrades?.[s.loc])||0)));f.labFactor*=1-(empireLocal('laboratory')?.level||0)*.05;return f;}
function facilityQuote(k,materials,seconds){
 const f=localFacility(),cost=Object.entries(materials).reduce((n,[m,q])=>n+(base[m]||0)*q,0);
 const specialised=(f.type===1&&ships[k])||(f.type===2&&modules[k]);
 return {fee:Math.ceil(cost*f.feeRate*(1-f.level*.1)),seconds:Math.max(1,Math.ceil(seconds*(specialised?.8:1)*(1-f.level*.05)*(ships[k]?1-(empireLocal('shipyard')?.level||0)*.05:1))),cost};
}
const empireDefinitions={
 shipyard:{name:'Orbital shipyard',cost:18000,materials:{Hull:20,Engine:8,Circuit:12},output:'Hull',inputs:{Iron:8},wage:12},
 refinery:{name:'Industrial refinery',cost:9000,materials:{Hull:8,Engine:4,Circuit:6},output:'Iron',inputs:{Ferrite:10},wage:5},
 laboratory:{name:'Research complex',cost:14000,materials:{Hull:10,Circuit:20,Shield:4},output:'Circuit',inputs:{Iron:2,Silicon:3},wage:8},
 warehouse:{name:'Logistics warehouse',cost:7000,materials:{Hull:10,Circuit:5},output:null,inputs:{},wage:0}
};
function empireFacilities(){return s.industrialEmpire|| (s.industrialEmpire={});}
function empireKey(loc,type){return loc+'-'+type;}
function empireLocal(type){return empireFacilities()[empireKey(s.loc,type)];}
function empireQuote(type,level){const d=empireDefinitions[type];return {cost:d.cost*(level+1),materials:Object.fromEntries(Object.entries(d.materials).map(([k,v])=>[k,v*(level+1)]))};}
function empireLedger(kind,cost,detail){const l=s.empireLedger|| (s.empireLedger={expenses:0,produced:{},entries:[]});l.expenses+=cost;l.entries.unshift({kind,cost,detail,at:Date.now()});l.entries=l.entries.slice(0,80);}
function empireBuild(type){
 const d=empireDefinitions[type];if(!d||!s.docked)return;
 const old=empireLocal(type),level=old?.level||0,q=empireQuote(type,level);
 if(old?.constructionEnd||level>=3||s.credits<q.cost||!has(q.materials))return;
 pay(q.materials);changeCredits(-q.cost, 'Facility construction', d.name);empireLedger('Construction',q.cost,d.name);
 empireFacilities()[empireKey(s.loc,type)]={...old,loc:s.loc,type,level,active:false,constructionEnd:Date.now()+120000*(level+1),next:0};
}
function empireWorker(type){
 const f=empireLocal(type),d=empireDefinitions[type];if(!s.docked||!f?.level||f.constructionEnd||!d?.output||f.worker||s.credits<1500)return;
 changeCredits(-1500, 'Industrial wages', d.name);f.worker=true;empireLedger('Hiring',1500,d.name);
}
function empireToggle(type){const f=empireLocal(type);if(!s.docked||!f?.worker||f.constructionEnd||!empireDefinitions[type]?.output)return;f.active=!f.active;f.next=Date.now()+60000;}
const empireOrders={shipyard:['Hull','Engine','Shield'],laboratory:['Circuit','Quantum Processor','Advanced Alloy'],refinery:['Iron','Silicon','Cobalt']};
function empireRecipe(f){
 const d=empireDefinitions[f.type],k=f.order;
 if(!k||!empireOrders[f.type]?.includes(k))return {...d,quantity:f.type==='refinery'?4:1};
 if(f.type==='refinery'){const entry=Object.entries(ores).find(([o,v])=>v[0]===k);if(entry)return {...d,output:k,inputs:{[entry[0]]:10},quantity:entry[1][1]};}
 if(recipes[k]&&s.bp[k])return {...d,output:k,inputs:recipes[k][0],quantity:1};
 return {...d,quantity:f.type==='refinery'?4:1};
}
function empireSetOrder(type,k){const f=empireLocal(type);if(!s.docked||!f?.level||f.constructionEnd||!empireOrders[type]?.includes(k)||(type!=='refinery'&&!s.bp[k]))return;f.order=k;f.active=false;}
function empireCycles(f,d,items,credits,now){
 if(!f.active||!f.worker||!d.output||now<f.next)return 0;
 let cycles=Math.min(480,Math.floor((now-f.next)/60000)+1,Math.floor(credits/Math.max(1,(d.wage+2)*f.level)));
 for(const [k,v] of Object.entries(d.inputs))cycles=Math.min(cycles,Math.floor((items[k]||0)/(v*f.level)));
 return Math.max(0,cycles);
}
function empireShipments(){return s.empireShipments||(s.empireShipments=[]);}
function empireDispatch(dest,item,source=s.loc,automatic=false){
 const f=empireFacilities()[empireKey(source,'warehouse')],to=Number(dest),target=empireFacilities()[empireKey(to,'warehouse')],qty=10,st=s.stations[source];
 if((!automatic&&!s.docked)||!f?.level||f.constructionEnd||!target?.level||target.constructionEnd||to===source||!Object.hasOwn(base,item)||ships[item]||(st?.items?.[item]||0)<qty||s.credits<50||empireShipments().filter(j=>j.from===source).length>=f.level*3)return false;
 st.items[item]-=qty;changeCredits(-50, 'Freight', item);empireLedger('Freight',50,item);
 empireShipments().push({from:source,to,item,qty,end:Date.now()+120000+Math.abs(to-source)*10000});return true;
}
function empireRoutes(){return s.empireRoutes||(s.empireRoutes=[]);}
function empireRouteToggle(dest,item){if(!s.docked||!empireLocal('warehouse')?.level||!empireFacilities()[empireKey(Number(dest),'warehouse')]?.level||!Object.hasOwn(base,item)||ships[item])return;const routes=empireRoutes(),i=routes.findIndex(x=>x.from===s.loc&&x.to===Number(dest)&&x.item===item);if(i>=0)routes.splice(i,1);else if(routes.length<20)routes.push({from:s.loc,to:Number(dest),item,next:Date.now()});}
function empireTick(now){
 for(const route of empireRoutes())if(now>=route.next){empireDispatch(route.to,route.item,route.from,true);route.next=now+120000;}
 for(const j of [...empireShipments()])if(j.end<=now){const st=s.stations[j.to]||(s.stations[j.to]={items:{},ships:{}});st.items[j.item]=(st.items[j.item]||0)+j.qty;s.empireShipments=s.empireShipments.filter(x=>x!==j);note('Delivered '+j.qty+' '+j.item+' to '+systems[j.to][0], 'Operations');}
 for(const f of Object.values(empireFacilities())){
  if(f.constructionEnd&&f.constructionEnd<=now){f.level++;delete f.constructionEnd;note(empireDefinitions[f.type].name+' construction complete');}
  const d=empireRecipe(f);if(!d||!f.active||f.constructionEnd||now<f.next)continue;
  const st=s.stations[f.loc]||(s.stations[f.loc]={items:{},ships:{}}),q=empireCycles(f,d,st.items,s.credits,now);
  if(q){for(const [k,v] of Object.entries(d.inputs))st.items[k]-=v*f.level*q;const cost=(d.wage+2)*f.level*q,output=q*f.level*d.quantity;changeCredits(-cost, 'Industrial wages', d.output);st.items[d.output]=(st.items[d.output]||0)+output;f.completed=(f.completed||0)+q;empireLedger('Operations',cost,d.output+' × '+output);recordFacilityRun(s,f,d,q,cost,now);s.empireLedger.produced[d.output]=(s.empireLedger.produced[d.output]||0)+output;}
  f.next=now+60000;
  if(!q){f.active=false;note(d.name+' stopped: insufficient inputs or operating funds', "Operations");}
 }
}
function empireLogisticsUI(){
 const f=empireLocal('warehouse'),l=s.empireLedger||{expenses:0,produced:{},entries:[]};
 return '<section class="ic-work"><h3>Automatic supply routes</h3>'+empireRoutes().map(x=>'<p>'+systems[x.from][0]+' → '+systems[x.to][0]+' · '+x.item+' × 10 '+(x.from===s.loc?button('Remove','empireroute'+x.to+':'+x.item,!s.docked):'')+'</p>').join('')+'<h3>Warehouse freight</h3><p>Send ten units per shipment to another owned warehouse. Freight costs 50 CR and arrives after a timed journey.</p>'+(f?.level&&!f.constructionEnd?Object.values(empireFacilities()).filter(x=>x.type==='warehouse'&&x.loc!==s.loc&&x.level&&!x.constructionEnd).map(x=>'<div class="ic-tile"><strong>'+systems[x.loc][0]+'</strong><div class="ic-filters">'+Object.keys(store().items).filter(k=>own(k)>=10&&!ships[k]&&Object.hasOwn(base,k)).map(k=>button('Send 10 '+k,'empirefreight'+x.loc+':'+k,!s.docked||s.credits<50)+button('Toggle auto '+k,'empireroute'+x.loc+':'+k,!s.docked)).join('')+'</div></div>').join(''):'<p>Construct a local warehouse first.</p>')+empireShipments().map(j=>'<p>'+j.qty+' '+j.item+' → '+systems[j.to][0]+' · '+icDuration((j.end-Date.now())/1000)+'</p>').join('')+'<h3>Industrial operating ledger</h3><p>Recorded cash expenses: '+n(l.expenses)+' CR · produced stock value is not realised revenue.</p>'+Object.entries(l.produced).map(([k,v])=>'<p>'+k+' × '+n(v)+'</p>').join('')+l.entries.slice(0,15).map(e=>'<p>'+e.kind+' · '+e.detail+' · −'+n(e.cost)+' CR</p>').join('')+'</section>';
}
function empireUI(){
 return '<section class="ic-work"><div class="ic-label">PLAYER-OWNED INDUSTRIAL INFRASTRUCTURE</div><p>Build at your current station. Operators consume local stock and credits every minute, including up to eight hours of catch-up per offline interval.</p><div class="ic-empire-grid">'+Object.entries(empireDefinitions).map(([type,d])=>{
 const f=empireLocal(type),level=f?.level||0,q=empireQuote(type,level),order=f?empireRecipe(f):d;
 return '<div class="ic-tile"><div class="ic-label">'+(level?'OWNED · LEVEL '+level:'AVAILABLE FOR CONSTRUCTION')+'</div><h2>'+d.name+'</h2>'+icProgress(level,3)+'<p>'+(type==='warehouse'?'Timed freight between owned warehouses':type==='shipyard'?'Ship manufacturing duration bonus':type==='laboratory'?'Laboratory duration bonus':'Automated ore refining')+'</p>'+(f?.constructionEnd?'<p>Construction · '+icDuration((f.constructionEnd-Date.now())/1000)+'</p>':level<3?'<p>'+n(q.cost)+' CR · '+Object.entries(q.materials).map(([m,v])=>m+' '+own(m)+'/'+v).join(' · ')+'</p>'+button(level?'Upgrade facility':'Construct facility','empirebuild:'+type,!s.docked||s.credits<q.cost||!has(q.materials)):'<p>Maximum level</p>')+(f?.level&&!f.constructionEnd&&d.output?'<p>Operator: '+(f.worker?'Hired':'Vacant')+' · '+(f.active?'Running':'Stopped')+'</p><p>Per minute: '+Object.entries(order.inputs).map(([m,v])=>v*level+' '+m).join(' + ')+' + '+(d.wage+2)*level+' CR → '+level*order.quantity+' '+order.output+'</p><div class="ic-filters">'+(empireOrders[type]||[]).map(k=>button(k,'empireorder'+type+':'+k,type!=='refinery'&&!s.bp[k])).join('')+'</div>'+(!f.worker?button('Hire operator · 1,500 CR','empirehire:'+type,!s.docked||s.credits<1500):button(f.active?'Stop production':'Start production','empiretoggle:'+type,!s.docked)):'')+'</div>';
 }).join('')+'</div><h3>Regional facility portfolio</h3>'+Object.values(empireFacilities()).map(f=>'<p>'+systems[f.loc][0]+' · '+empireDefinitions[f.type].name+' · Level '+f.level+' · '+(f.active?'Running':'Idle')+'</p>').join('')+'</section>'+empireLogisticsUI();
}
function facilityUI(){
 const f=localFacility(),price=2500*(f.level+1);
 return '<section class="panel"><h2>Local industrial facility · '+f.name+'</h2><p>Access upgrade '+f.level+'/3 · Installation fee '+(f.feeRate*(1-f.level*.1)*100).toFixed(2)+'% of base material value · Laboratory time '+Math.round(f.labFactor*100)+'%</p>'+button('Upgrade facility access · '+price+' CR','facilityupgrade',!s.docked||f.level>=3||s.credits<price)+'<p>Shipyards accelerate ships; equipment works accelerate modules. Fees apply to direct builds, not existing production plans.</p></section>';
}
function upgradeFacility(){
 const f=localFacility(),price=2500*(f.level+1);
 if(!s.docked||f.level>=3||s.credits<price)return;
 changeCredits(-price, 'Facility upgrade', f.name);(s.facilityUpgrades||={})[s.loc]=f.level+1;note('Industrial facility access upgraded');
}
function inventionChance(me,te){return Math.min(.85,.4+.045*(me+te));}
function labBusy(){return ['research','copy','invention'].some(k=>busy(k));}
function inventionReady(k){return s.docked&&inventionTargets[k]&&qualifiedInventionCopy(k)&&!labBusy()&&s.credits>=500&&has({'Ancient Data':1,'Recovered Technology':1});}
function startInvention(k){
 if(!inventionReady(k))return;
 const target=inventionTargets[k],b=qualifiedInventionCopy(k);
 if(queue('invention',target,Math.ceil(90*localFacility().labFactor),{success:Math.random()<inventionChance(b.me,b.te),runs:3})){
  b.runs--;s.blueprintCopies=s.blueprintCopies.filter(x=>x.runs>0);pay({'Ancient Data':1,'Recovered Technology':1});changeCredits(-500, 'Blueprint invention', target);note('Invention started: '+target);
 }
}
function inventionOnly(k){return Object.values(inventionTargets).includes(k);}
function estimatedCopyProfit(k,b){
 const materials=copyRequirements(k,b,1);
 const quote=facilityQuote(k,materials,recipes[k][1]);return (base[k]||0)-quote.cost-quote.fee;
}
function researchQuote(k,field){
 const level=(s.bp[k]?.[field]||0)+1;
 return {cost:100*level*level,seconds:Math.ceil(25*level*level*localFacility().labFactor)};
}
function blueprintCopyQuote(k){
 return {cost:Math.max(50,Math.ceil(recipes[k][2]*.1)),seconds:Math.max(15,Math.ceil(recipes[k][1]*.25*localFacility().labFactor)),runs:5};
}
function blueprintCopies(k){return (s.blueprintCopies||[]).filter(b=>b.item===k&&b.runs>0);}
function copyRequirements(k,b,q){
 return Object.fromEntries(Object.entries(recipes[k][0]).map(([m,v])=>[m,Math.max(q,Math.ceil(v*(1-b.me*.05)) * q)]));
}
function copyBuild(k){
 const b=blueprintCopies(k)[0];
 if(!s.docked||!b||directBuildBusy()||productionActive())return;
 const materials=copyRequirements(k,b,1);
 if(!has(materials))return;
 const seconds=Math.max(1,Math.ceil(recipes[k][1]*(1-b.te*.05)));
 const quote=facilityQuote(k,materials,seconds);
 if(s.credits<quote.fee)return;
 if(queue('build',k,quote.seconds,{station:s.loc,quantity:1,blueprintCopy:true})){changeCredits(-quote.fee, 'Manufacturing fee', k);
  pay(materials);b.runs--;s.blueprintCopies=s.blueprintCopies.filter(x=>x.runs>0);
  note('Manufacturing '+k+' from blueprint copy');
 }
}
function blueprintLabUI(){
 const jobs=s.jobs.filter(j=>j.type==='research'||j.type==='copy'||j.type==='invention');
 return '<section class="panel"><h2>Blueprint laboratory</h2><p>Originals have unlimited runs. Standard copies contain five runs; invented Tier II copies contain three. Invention requires ME 2, TE 2, 500 CR, Ancient Data and Recovered Technology.</p>'+jobs.map(j=>'<p>'+j.item+' · '+j.type+' · '+Math.max(0,Math.ceil((j.end-Date.now())/1000))+'s</p>').join('')+'<p>'+ (s.blueprintCopies||[]).reduce((n,b)=>n+b.runs,0)+' copy runs available</p></section>';
}
let industryPage='Manufacture',industrySelected='';
const industryPages=['Overview','Networks','Blueprints','Manufacture','Research','Copying','Invention','Jobs','Facilities','Profits'];
function industrySlotLimit(){return 1+Math.min(3,Math.floor((s.skills['Mass Production']||0)/2));}
function directBuildBusy(){return s.jobs.filter(j=>j.type==='build').length>=industrySlotLimit();}
function qualifiedInventionCopy(k){return blueprintCopies(k).find(b=>b.me>=2&&b.te>=2);}
function npcCopyPrice(k,buy){return Math.max(1,Math.ceil(recipes[k][2]*(buy?.22:.035)));}
function buyNpcCopy(k){
 if(!s.docked||!recipes[k]||inventionOnly(k)||s.credits<npcCopyPrice(k,true))return;
 changeCredits(-npcCopyPrice(k,true), 'Blueprint purchase', k);(s.blueprintCopies||=[]).push({item:k,me:0,te:0,runs:1});note('Purchased one-run NPC blueprint copy');
}
function sellNpcCopy(k){
 const b=blueprintCopies(k)[0];if(!s.docked||!b||inventionOnly(k))return;
 b.runs--;changeCredits(npcCopyPrice(k,false), 'Blueprint sale', k);s.blueprintCopies=s.blueprintCopies.filter(x=>x.runs>0);note('Sold one blueprint run to NPC broker');
}
function icDependency(k,q){
 const stock={...(s.docked?store().items:s.cargo)};
 function branch(item,count,root=false,path=[]){
  const have=root?0:Math.min(count,Math.max(0,stock[item]||0));if(!root)stock[item]=(stock[item]||0)-have;
  const missing=count-have;let children=[];
  if(missing&&!path.includes(item)&&path.length<12){
   if(recipes[item])children=Object.entries(req(item)).map(([m,v])=>branch(m,v*missing,false,[...path,item]));
   else {const ore=Object.entries(ores).find(([o,[m]])=>m===item);if(ore)children=[branch(ore[0],Math.ceil(missing/ore[1][1])*10,false,[...path,item])];}
  }
  return '<li><div class="ic-dep '+(root?'ic-dep-root':missing?'ic-dep-need':'ic-dep-ready')+'">'+itemIcon(item)+'<span><strong>'+item+' × '+n(count)+'</strong><small>'+(root?'Final assembly':n(have)+' allocated · '+n(missing)+' missing')+(recipes[item]&&!s.bp[item]?' · Original required':'')+'</small></span></div>'+(children.length?'<ul>'+children.join('')+'</ul>':'')+'</li>';
 }
 return '<div class="ic-dep-scroll"><ul class="ic-dep-tree">'+branch(k,q,true)+'</ul></div>';
}
function industryShoppingUI(k) {
  const quantity = batchQty(k);
  const plan = productionPlan(k, quantity);
  const missing = Object.entries(plan.missing);
  const ready = !plan.blueprints.length && !missing.length;
  const consumed = { ...plan.reserved };
  for (const [item, amount] of missing) consumed[item] = (consumed[item] || 0) + amount;
  const materialsValue = quotedStock(consumed, item => base[item]);
  const bid = Object.hasOwn(base, k) ? Math.floor(price(k) * 0.8) * quantity : null;
  const stockRows = Object.entries(consumed).map(([item, amount]) => {
    const remote = Object.entries(s.stations).filter(([loc, station]) => Number(loc) !== s.loc && systems[loc] && station.items?.[item] > 0)
      .map(([loc, station]) => systems[loc][0] + ' × ' + n(station.items[item])).join(' · ');
    const actions = [
      Object.hasOwn(base, item) ? button('Market', 'searchmarket:' + item, !s.docked) : '',
      button('Locate stock', 'searchasset:' + item),
      recipes[item] ? button('Manufacture', 'searchrecipe:' + item) : '',
      ores[item] ? '<button data-tab="Mining">Mining</button>' : '',
    ].join('');
    return [itemIcon(item) + escapeText(item), n(amount), n(plan.reserved[item] || 0),
      n(plan.missing[item] || 0), escapeText(remote || '—'), actions];
  });
  const metrics = [
    ['Chain steps', plan.steps.length], ['Estimated active time', icDuration(plan.seconds)],
    ['Materials at base prices', n(materialsValue) + ' CR'],
    ['Estimated local sale', bid === null ? 'No quote' : n(bid) + ' CR'],
    ['Estimated margin before trading impact', bid === null ? '—' : n(bid - materialsValue) + ' CR'],
  ].map(([label, value]) => icMetric(label, value)).join('');
  return '<h3>Production chain</h3><div class="ic-metrics">' + metrics + '</div>' +
    '<p>Chain estimates use available stock and base prices. Direct manufacturing shows its installation fee separately.</p>' +
    icDependency(k, quantity) + '<h3>Procurement checklist</h3>' +
    (stockRows.length ? osTable(['Material', 'Required', 'Local allocation', 'Missing', 'Remote stock', 'Actions'], stockRows) : '<p>No raw inputs required.</p>') +
    plan.blueprints.map(item => '<p class="industry-missing">Original required: ' + escapeText(item) + ' ' +
      button('Open blueprint', 'searchblueprint:' + item) + '</p>').join('') +
    '<h3>Execution sequence</h3><div class="ic-sequence">' +
    plan.steps.map((step, index) => '<div><small>' + (index + 1) + '</small>' + itemIcon(step.item) +
      '<span>' + escapeText(step.item) + ' × ' + n(step.q) + '</span><small>' + step.type + '</small></div>').join('') +
    '</div><div class="ic-action">' + button('Queue complete production chain', 'pqueue:' + k,
      !s.docked || !ready || s.jobs.some(job => job.type === 'build')) + '</div>';
}
function icBatchControls(k,b){const q=batchQty(k);return '<div class="ic-tile"><div class="ic-label">BATCH QUANTITY</div><div class="ic-batch">'+button('−','treeminus:'+k,!b||q<=1)+'<strong>'+q+'</strong>'+button('+','treeplus:'+k,!b||q>=999)+[1,5,10,25,100].map(v=>button('×'+v,'icbatch'+v+':'+k,!b)).join('')+'</div></div>';}
function icShipPreview(k){if(!ships[k])return '';const v=ships[k],slots=slotCounts[k]||[];return '<div class="ic-ship-preview">'+itemIcon(k)+'<div class="ic-label">HULL SPECIFICATION · '+shipCategory(k)+'</div><div class="ic-metrics">'+icMetric('MINING',v[0])+icMetric('COMBAT',v[1])+icMetric('CARGO',n(v[2]))+'</div><p>High '+(slots[0]||0)+' · Medium '+(slots[1]||0)+' · Low '+(slots[2]||0)+' slots</p>'+button('Full ship information','shipinfo:'+k)+shipViewerButton(k)+'</div>';}
function icMetric(label,value){return '<div><small>'+label+'</small><strong>'+value+'</strong></div>';}
function icProgress(value,max){return '<div class="ic-progress"><b style="width:'+Math.max(0,Math.min(100,value/Math.max(1,max)*100))+'%"></b></div>';}
function icDuration(seconds){seconds=Math.max(0,Math.ceil(seconds));return Math.floor(seconds/3600)+'h '+Math.floor(seconds%3600/60)+'m '+seconds%60+'s';}
function icJobs(active){
 return '<section class="ic-work"><div class="ic-label">ACTIVE OPERATIONS</div>'+ (active.map(j=>{const left=Math.max(0,(j.end-Date.now())/1000);return '<div class="ic-tile"><div class="ic-line">'+itemIcon(j.item)+'<strong>'+j.item+'</strong><small>'+j.type.toUpperCase()+' · '+icDuration(left)+'</small></div>'+(j.startedAt?icProgress(Date.now()-j.startedAt,j.end-j.startedAt):'<small>Legacy job · remaining time shown</small>')+'</div>';}).join('')||'<p>No active industrial jobs.</p>')+'<h3>Completed manufacturing</h3><div class="ic-table-wrap"><table class="ic-table"><thead><tr><th>Product</th><th>Units</th><th>Completed</th></tr></thead><tbody>'+ (s.industryHistory||[]).slice(0,20).map(j=>'<tr><td>'+j.item+'</td><td>'+j.quantity+'</td><td>'+new Date(j.at).toLocaleString()+'</td></tr>').join('')+'</tbody></table></div></section>';
}
let icProfitSort='margin';
function icProfitTable(keys){
 const rows=keys.map(k=>{const b=s.bp[k],cp=blueprintCopies(k)[0];if(!b&&!cp)return null;const m=b?req(k):copyRequirements(k,cp,1),q=facilityQuote(k,m,b?buildTime(k,1):Math.ceil(recipes[k][1]*(1-cp.te*.05))),sale=Math.floor(price(k)*.8),margin=sale-q.cost-q.fee;return {k,cost:q.cost+q.fee,sale,margin,hour:Math.round(margin*3600/q.seconds)};}).filter(Boolean).sort((a,b)=>icProfitSort==='name'?a.k.localeCompare(b.k):b[icProfitSort]-a[icProfitSort]);
 return '<section class="ic-work"><div class="ic-label">PROFIT OPPORTUNITIES · OWNED BLUEPRINTS</div><p>Estimated base material costs and regional sale values; excludes blueprint acquisition, invention and market fees.</p><div class="ic-filters">'+['margin','hour','name'].map(x=>button(x==='hour'?'Profit / hour':x==='name'?'Product name':'Unit margin','icprofits:'+x)).join('')+'</div><div class="ic-table-wrap"><table class="ic-table"><thead><tr><th>Product</th><th>Cost</th><th>Sale</th><th>Margin</th><th>CR/h</th></tr></thead><tbody>'+rows.map(x=>'<tr><td>'+button(x.k,'industryselect:'+x.k)+'</td><td>'+n(x.cost)+'</td><td>'+n(x.sale)+'</td><td class="'+(x.margin>=0?'industry-ready':'industry-missing')+'">'+n(x.margin)+'</td><td>'+n(x.hour)+'</td></tr>').join('')+'</tbody></table></div></section>';
}
function measuredNetworkUI() {
  const history = s.facilityRuns || [];
  if (!history.length) return '<h3>Recorded operations</h3><p>New completed facility cycles will appear here.</p>';
  const now = Date.now(), cutoff = now - 3600000;
  const recent = summarizeFacilityRuns(history, cutoff);
  const net = recent.materials.map(([item, [used, produced]]) =>
    [escapeText(item), n(used), n(produced), n(produced - used)]);
  return '<h3>Recorded operations · last hour</h3><p>Costs: ' + n(recent.cost) +
    ' CR. Offline catch-up posts when processed. History retains up to 120 entries.</p>' +
    osTable(['Material', 'Consumed', 'Produced', 'Net'], net) +
    '<h4>Latest facility runs</h4>' + osTable(['System', 'Cycles', 'Output', 'Expense'], history.slice(0, 8).map(run =>
      [escapeText(systems[run.loc]?.[0] || 'Unknown'), n(run.cycles),
        Object.entries(run.output).map(([item, units]) => escapeText(item) + ' × ' + n(units)).join(', '), n(run.cost) + ' CR']));
}
function facilityRunwayUI(facilities){
 const forecast=facilityRunway(facilities.map(f=>({facility:f,recipe:empireRecipe(f)})),(loc,item)=>s.stations[loc]?.items?.[item]||0,s.credits);
 return '<h3>Operating runway</h3><p>Conservative forecast at current configured rates; excludes incoming freight, production and other spending. Shared station inputs are counted together.</p><p>Operating wages: '+n(forecast.wage)+' CR/min · Credit runway: '+(forecast.creditMinutes===null?'Inactive':n(forecast.creditMinutes)+' min')+'</p>'+osTable(['System','Input','Stock','Demand/min','Full minutes remaining'],forecast.materials.map(x=>[escapeText(systems[x.loc]?.[0]||'Unknown'),escapeText(x.item),n(x.stock),n(x.perMinute),n(x.minutes)]));
}
function industrialNetworkUI(){
 const facilities=Object.values(empireFacilities()).filter(f=>empireDefinitions[f.type]), balances={}, shortages=[];
 const cards=facilities.map(f=>{
 const d=empireRecipe(f),level=f.level||0,stock=s.stations[f.loc]?.items||{},running=!!(f.active&&f.worker&&level&&!f.constructionEnd&&d.output);
 const inputs=Object.entries(d.inputs||{}).map(([k,v])=>{const need=v*level,have=stock[k]||0;if(running){balances[k]=(balances[k]||0)-need;}if(level&&d.output&&have<need)shortages.push([systems[f.loc]?.[0]||f.loc,k,need-have]);return '<div class="net-node '+(have<need?'net-short':'')+'">'+itemIcon(k)+'<strong>'+k+'</strong><small>'+need+'/min · '+n(have)+' stored</small></div>';}).join('');
 if(running)balances[d.output]=(balances[d.output]||0)+level*d.quantity;
 const status=f.constructionEnd?'Construction':!d.output?'Storage':!f.worker?'No operator':running?'Running':'Stopped';
 return '<article class="net-facility"><header><strong>'+empireDefinitions[f.type].name+' · '+(systems[f.loc]?.[0]||f.loc)+'</strong><small>'+status+' / L'+level+'</small></header>'+(d.output?'<div class="net-flow"><div>'+inputs+'</div><span class="net-arrow">→</span><div class="net-node net-machine"><strong>'+empireDefinitions[f.type].name+'</strong><small>'+((d.wage+2)*level)+' CR/min</small></div><span class="net-arrow">→</span><div class="net-node">'+itemIcon(d.output)+'<strong>'+d.output+'</strong><small>'+level*d.quantity+'/min capacity</small></div></div>':'<p>Warehouse · freight storage</p>')+'</article>';
 });
 return '<section class="os-heading"><small>INDUSTRY / AUTOMATION NETWORK</small><h2>Production networks</h2><p>Configured material flows and nominal rates. Actual output depends on local stock and funds.</p></section><div class="os-metrics">'+icMetric('FACILITIES',facilities.length)+icMetric('ACTIVE',facilities.filter(f=>f.active&&!f.constructionEnd).length)+icMetric('INPUT SHORTAGES',shortages.length)+'</div><div class="net-board">'+(cards.join('')||'<p>No owned facilities yet. Construct a facility to begin.</p>')+'</div>'+facilityRunwayUI(facilities)+measuredNetworkUI()+'<h3>Nominal active material balance / minute</h3>'+osTable(['Material','Net rate'],Object.entries(balances).sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>[itemIcon(k)+k,'<span class="'+(v<0?'net-deficit':'os-state')+'">'+(v>0?'+':'')+v+'</span>']))+'<h3>Local input shortages</h3>'+osTable(['System','Material','Missing for one cycle'],shortages.map(([loc,k,v])=>[loc,itemIcon(k)+k,n(v)]))+button('Manage facilities','industrypage:Facilities')+'<h3>Plan a manufacturing chain</h3><p>Select a blueprint in Manufacture to inspect its material dependency tree and queue the existing production plan.</p>'+button('Open manufacturing planner','industrypage:Manufacture');
}
function industryCommandUI(){
 const keys=Object.keys(recipes),k=keys.includes(industrySelected)?industrySelected:keys[0],b=s.bp[k],copies=blueprintCopies(k),cp=copies[0],runs=copies.reduce((n,x)=>n+x.runs,0);
 const materials=b?batchReq(k):cp?copyRequirements(k,cp,1):recipes[k][0],q=b?batchQty(k):1;
 const quote=facilityQuote(k,materials,b?buildTime(k,q):recipes[k][1]);
 const active=s.jobs.filter(j=>['build','research','copy','invention'].includes(j.type));
 const nav='<section class="panel ic-nav"><h2>Industry command centre</h2><p>'+localFacility().name+' · '+Object.keys(s.bp).length+' originals · '+(s.blueprintCopies||[]).reduce((n,x)=>n+x.runs,0)+' copy runs · '+active.length+' active jobs · '+industrySlotLimit()+' direct build slots</p><div class="industry-toolbar">'+industryPages.map(p=>'<button data-a="industrypage:'+p+'" class="'+(industryPage===p?'active':'')+'">'+p+'</button>').join('')+'</div></section>';
 if(industryPage==='Networks')return nav+industrialNetworkUI();
 if(industryPage==='Facilities'){const f=localFacility(),level=s.skills['Mass Production']||0;return nav+'<section class="ic-work"><div class="ic-label">LOCAL FACILITY</div><div class="ic-hero"><div><h2>'+f.name+'</h2><p>Station industrial services</p></div></div><div class="ic-metrics">'+icMetric('ACCESS LEVEL',f.level+' / 3')+icMetric('INSTALLATION',(f.feeRate*(1-f.level*.1)*100).toFixed(2)+'%')+icMetric('LAB TIME',Math.round(f.labFactor*100)+'%')+'</div>'+icProgress(f.level,3)+facilityUI()+'<div class="ic-tile"><h3>Mass Production</h3><p>Level '+level+' · '+industrySlotLimit()+' manufacturing slots</p>'+icProgress(level,6)+button('Train Mass Production','train:Mass Production',level>=6)+'</div></section>'+empireUI();}
 if(industryPage==='Jobs')return nav+icJobs(active)+productionPanel();
 if(industryPage==='Overview')return nav+'<section class="ic-work"><div class="ic-metrics">'+icMetric('MANUFACTURING',active.filter(j=>j.type==='build').length+' / '+industrySlotLimit())+icMetric('LABORATORY',active.filter(j=>j.type!=='build').length+' / 1')+icMetric('COMPLETED BUILDS',(s.industryHistory||[]).length)+'</div></section>'+icJobs(active)+productionPanel()+facilityUI();
 const visible=keys.filter(x=>(industryFilter==='All'||industryFilter==='Owned'&&(s.bp[x]||blueprintCopies(x).length)||industryCategory(x)===industryFilter)&&x.toLowerCase().includes(industrySearch.toLowerCase()));
 const groups={};for(const x of visible)(groups[ships[x]?shipCategory(x):industryCategory(x)]||=[]).push(x);
 const picker='<aside class="ic-browser"><div class="ic-label">BLUEPRINT LIBRARY · '+visible.length+'</div><input id="industrySearch" placeholder="Search blueprints…" maxlength="80"><div class="ic-filters">'+['All','Owned','Ships','Equipment','Components','Capital parts','Consumables'].map(x=>'<button class="'+(industryFilter===x?'active':'')+'" data-a="industryfilter:'+x+'">'+x+'</button>').join('')+'</div><div class="ic-list">'+Object.entries(groups).map(([g,items])=>'<div class="ic-group">'+g+'</div>'+items.map(x=>'<button class="ic-product '+(x===k?'active':'')+'" data-a="industryselect:'+x+'">'+itemIcon(x)+'<span><strong>'+x+'</strong><small>'+(s.bp[x]?'Original · ME '+s.bp[x].me:blueprintCopies(x).length?'Copy available':'Not owned')+'</small></span></button>').join('')).join('')+(!visible.length?'<p>No matching blueprints</p>':'')+'</div></aside>';

 let body='<section class="ic-work"><div class="ic-label">'+industryPage.toUpperCase()+' / '+(ships[k]?shipCategory(k):industryCategory(k))+'</div><div class="ic-hero">'+itemIcon(k)+'<div><h2>'+k+'</h2><p>'+(b?'Original · ME '+b.me+' · TE '+b.te:'No original')+' · '+runs+' copy runs</p></div></div>';
 if(industryPage==='Blueprints')body+=(!b&&!inventionOnly(k)?button('Buy original · '+recipes[k][2]+' CR','bp:'+k,!s.docked||s.credits<recipes[k][2]):'')+(!inventionOnly(k)?button('Buy NPC copy · '+npcCopyPrice(k,true)+' CR','npcbpcbuy:'+k,!s.docked||s.credits<npcCopyPrice(k,true))+button('Sell one run to NPC · '+npcCopyPrice(k,false)+' CR','npcbpcsell:'+k,!s.docked||!cp):'')+'<h3>Blueprint copies</h3>'+ (copies.map(x=>'<div class="ic-tile"><div class="ic-line"><strong>Limited-run copy</strong><small>'+x.runs+' runs left</small></div><div class="ic-metrics">'+icMetric('ME',x.me)+icMetric('TE',x.te)+icMetric('RUNS',x.runs)+'</div></div>').join('')||'<p>No copies owned.</p>');
 if(industryPage==='Research')body+=b?['me','te'].map(f=>{const quote=researchQuote(k,f);return '<div class="ic-tile"><div class="ic-line"><strong>'+(f==='me'?'Material efficiency':'Time efficiency')+'</strong><small>LEVEL '+b[f]+' / 5</small></div>'+icProgress(b[f],5)+'<p>'+(f==='me'?'Reduces material requirements':'Reduces manufacturing duration')+'</p>'+(b[f]>=5?'<p>Maximum research reached.</p>':'<div class="ic-metrics">'+icMetric('NEXT LEVEL',b[f]+1)+icMetric('COST',n(quote.cost)+' CR')+icMetric('TIME',icDuration(quote.seconds))+'</div>'+button('Start research',f+':'+k,!s.docked||labBusy()||s.credits<quote.cost))+'</div>';}).join(''):'<p>Purchase an original first.</p>'+button('Open blueprints','industrypage:Blueprints');
 if(industryPage==='Copying')body+=b?'<div class="ic-metrics">'+icMetric('OUTPUT RUNS',5)+icMetric('COST',n(blueprintCopyQuote(k).cost)+' CR')+icMetric('DURATION',icDuration(blueprintCopyQuote(k).seconds))+'</div>'+button('Create five-run copy · '+blueprintCopyQuote(k).cost+' CR','bpcopy:'+k,!s.docked||labBusy()||s.credits<blueprintCopyQuote(k).cost)+'<p>Sell runs to the NPC broker or consume them in invention.</p>':'<p>Original required.</p>';
 if(industryPage==='Invention'){const eligible=qualifiedInventionCopy(k),chance=eligible?inventionChance(eligible.me,eligible.te):0;body+=inventionTargets[k]?'<div class="ic-tile"><div class="ic-line"><strong>Invention output</strong>'+itemIcon(inventionTargets[k])+'<strong>'+inventionTargets[k]+'</strong></div><div class="ic-metrics">'+icMetric('SUCCESS',Math.round(chance*100)+'%')+icMetric('OUTPUT RUNS',3)+icMetric('DURATION',icDuration(90*localFacility().labFactor))+'</div>'+icProgress(chance,1)+'<h3>Required inputs</h3><p class="'+(eligible?'industry-ready':'industry-missing')+'">Researched copy run · '+(eligible?'Ready':'Requires ME 2 and TE 2')+'</p>'+['Ancient Data','Recovered Technology'].map(m=>'<div class="ic-material">'+itemIcon(m)+'<span>'+m+'</span><strong class="'+(own(m)>=1?'industry-ready':'industry-missing')+'">'+own(m)+' / 1</strong></div>').join('')+'<p>500 CR · inputs consumed even if invention fails.</p>'+button('Start invention','invent:'+k,!inventionReady(k))+button('Create source copy','industrypage:Copying')+'</div>':'<p>No invention path for this product.</p>';}
 if(industryPage==='Manufacture'||industryPage==='Profits'){
 if(industryPage==='Manufacture')body+=icShipPreview(k)+icBatchControls(k,b);
 body+='<div class="ic-metrics"><div><small>OUTPUT</small><strong>× '+q+'</strong></div><div><small>DURATION</small><strong>'+Math.floor(quote.seconds/60)+'m '+quote.seconds%60+'s</strong></div><div><small>INSTALLATION</small><strong>'+n(quote.fee)+' CR</strong></div></div><div class="ic-label">MATERIAL REQUIREMENTS</div><div class="ic-materials">'+Object.entries(materials).map(([m,v])=>'<div class="ic-material">'+itemIcon(m)+'<span>'+m+'<i><b style="width:'+Math.min(100,own(m)/Math.max(1,v)*100)+'%"></b></i></span><strong class="'+(own(m)>=v?'industry-ready':'industry-missing')+'">'+n(own(m))+' / '+n(v)+'</strong></div>').join('')+'</div>'+'<p>Base material value '+quote.cost+' CR · estimated regional sale '+Math.floor(price(k)*.8)*q+' CR · estimated margin '+(Math.floor(price(k)*.8)*q-quote.cost-quote.fee)+' CR (excludes blueprint and market fees)</p>';
 if(industryPage==='Manufacture')body+='<div class="ic-action">'+(b?button('Manufacture × '+q,'build:'+k,!s.docked||!has(materials)||directBuildBusy()||productionActive()||s.credits<quote.fee):'')+(cp?button('Manufacture from copy','copybuild:'+k,!s.docked||directBuildBusy()||productionActive()||!has(copyRequirements(k,cp,1))):'')+button('Expand production tree','tree:'+k)+'</div>'+(b?industryShoppingUI(k):'');
 }
 return nav+'<div class="ic-layout">'+picker+body+'</section></div>'+(industryPage==='Profits'?icProfitTable(keys):'');
}
function shipViewerButton(name) {
  return Object.hasOwn(ships, name)
    ? '<button type="button" data-ship-viewer="' + name + '">View ' + name + ' in 3D</button>'
    : '';
}
function industryUI() { return industryCommandUI(); }
function legacyIndustryUI() {
  let keys = Object.keys(recipes).filter(
    (k) =>
      (industryFilter === 'All' ||
        (industryFilter === 'Owned' && s.bp[k]) ||
        industryCategory(k) === industryFilter) &&
      k.toLowerCase().includes(industrySearch.toLowerCase()),
  );
  return (
    productionPanel() + facilityUI() + blueprintLabUI() +
    '<div class="panel"><h2>Manufacturing catalogue</h2><p>' +
    Object.keys(s.bp).length +
    ' blueprints owned · ' +
    (s.docked ? 'Local station inventory' : 'Flight planning · cargo only') +
    '</p><div class="industry-toolbar">' +
    ['All', 'Owned', 'Ships', 'Equipment', 'Components', 'Capital parts', 'Consumables']
      .map(
        (k) =>
          '<button data-a="industryfilter:' +
          k +
          '" class="' +
          (industryFilter === k ? 'active' : '') +
          '">' +
          k +
          '</button>',
      )
      .join('') +
    '<input id="industrySearch" placeholder="Search blueprints" maxlength="80"></div><small>' +
    keys.length +
    ' blueprints shown</small></div>' +
    groupedCatalogue(keys, (k) => {
        let b = s.bp[k],
          ready = b && has(batchReq(k));
        return card(
          k,
          '<span class="industry-tag">' +
            (ships[k]?shipCategory(k):industryCategory(k)) +
            '</span><br><span class="' +
            (ready ? 'industry-ready' : 'industry-missing') +
            '">' +
            (b ? (ready ? 'Materials ready' : 'Materials required') : 'Blueprint locked') +
            '</span><br>' +
            (b
              ? 'Original · unlimited runs · ME ' + b.me + ' · TE ' + b.te + ' · Max batch ' + buildMax(k)
              : recipes[k][2] + ' CR') +
            '<br>' +
            cost(batchReq(k)),
          (ships[k]?button('Ship information','shipinfo:'+k):'') + (b
            ? button(
                'Manufacture × ' + batchQty(k),
                'build:' + k,
                !s.docked || !ready || busy('build') || productionActive(),
              ) +
              button(
                'Research ME · '+researchQuote(k,'me').cost+' CR',
                'me:' + k,
                !s.docked || b.me >= 5 || labBusy() || s.credits < researchQuote(k,'me').cost,
              ) +
              button(
                'Research TE · '+researchQuote(k,'te').cost+' CR',
                'te:' + k,
                !s.docked || b.te >= 5 || labBusy() || s.credits < researchQuote(k,'te').cost,
              )
            : inventionOnly(k)?'<span>Tier II · invention only</span>':button('Buy blueprint', 'bp:' + k, !s.docked || s.credits < recipes[k][2])) + (b?button('Copy · 5 runs · '+blueprintCopyQuote(k).cost+' CR','bpcopy:'+k,!s.docked||labBusy()||s.credits<blueprintCopyQuote(k).cost):'')+(inventionTargets[k]&&b?button('Invent Tier II · '+Math.round(inventionChance(b.me,b.te)*100)+'%','invent:'+k,!inventionReady(k)):'')+(blueprintCopies(k).length?'<p>Estimated base-price margin: '+estimatedCopyProfit(k,blueprintCopies(k)[0])+' CR (includes installation fee; excludes invention and market fees)</p>'+button('Build from copy · '+blueprintCopies(k).reduce((n,b)=>n+b.runs,0)+' runs','copybuild:'+k,!s.docked||directBuildBusy()||productionActive()||!has(copyRequirements(k,blueprintCopies(k)[0],1))):'') +
            '<button class="tree-launch" data-a="tree:' +
            k +
            '">Open resource tree ↗</button>',
        );
      }, 'industry-grid')
  );
}
function treeContent(k) {
  const p = productionPlan(k, batchQty(k)),
    stock = { ...(s.docked ? store().items : s.cargo) };
  function node(item, q, root = false) {
    let have = root ? 0 : Math.min(q, stock[item] || 0);
    stock[item] = (stock[item] || 0) - have;
    let need = q - have,
      children = [];
    if (need && recipes[item]) children = Object.entries(req(item)).map(([m, v]) => node(m, v * need));
    else if (need) {
      let ore = Object.entries(ores).find(([o, [m]]) => m === item);
      if (ore) children = [node(ore[0], Math.ceil(need / ore[1][1]) * 10)];
    }
    let label =
      '<span class="dep-node ' +
      (root ? 'root' : need ? 'need' : 'good') +
      '">' +
      itemIcon(item) +
      '<span><strong>' +
      item +
      ' × ' +
      n(q) +
      '</strong><small>' +
      (root ? 'Final product' : have + ' allocated · ' + need + ' needed') +
      (recipes[item] && !s.bp[item] ? ' · Blueprint locked' : '') +
      '</small></span></span>';
    return (
      '<li>' +
      (children.length
        ? '<details ' +
          (root ? 'open' : '') +
          '><summary>' +
          label +
          '</summary><ul>' +
          children.join('') +
          '</ul></details>'
        : label) +
      '</li>'
    );
  }
  let missing = Object.entries(p.missing),
    ok = !missing.length && !p.blueprints.length;
  return (
    '<div class="tree-head"><h2>' +
    k +
    ' · Production planner</h2>' +
    button('−', 'treeminus:' + k, batchQty(k) <= 1) +
    '<strong>× ' +
    batchQty(k) +
    '</strong>' +
    button('+', 'treeplus:' + k, batchQty(k) >= 999) +
    button('Close ✕', 'treeclose') +
    '</div><div class="tree-body"><div class="tree-metrics"><div><small>Production steps</small><strong>' +
    p.steps.length +
    '</strong></div><div><small>Estimated time</small><strong>' +
    Math.ceil(p.seconds / 60) +
    ' min</strong></div><div><small>Missing resources</small><strong>' +
    missing.length +
    '</strong></div><div><small>Missing blueprints</small><strong>' +
    p.blueprints.length +
    '</strong></div></div><p>Estimated input value: ' +
    n(
      Object.entries(p.reserved)
        .concat(missing)
        .reduce((a, [m, v]) => a + (base[m] ? price(m) : 0) * v, 0),
    ) +
    ' CR · Output sale estimate: ' +
    n(Math.floor(price(k) * 0.8) * batchQty(k)) +
    ' CR</p><p>Expand branches to inspect components and raw materials. Branch allocations are illustrative; the combined production plan below accounts for refining surplus.</p>' +
    button('Expand all', 'treeexpand') +
    button('Collapse branches', 'treecollapse') +
    '<div class="tree-scroll"><ul class="dep-tree">' +
    node(k, batchQty(k), true) +
    '</ul></div><div class="tree-lists"><section><h3>Mining & missing materials</h3>' +
    (missing
      .map(
        ([m, v]) =>
          '<p class="industry-missing">' +
          m +
          ' × ' +
          n(v) +
          (ores[m]
            ? ' · ' +
              systems
                .filter((a) => a[4].includes(m))
                .slice(0, 4)
                .map((a) => a[0])
                .join(', ')
            : '') +
          '</p>',
      )
      .join('') || '<p class="industry-ready">All materials available</p>') +
    '</section><section><h3>Reserved inventory</h3>' +
    (Object.entries(p.reserved)
      .filter(([m, v]) => v)
      .map(([m, v]) => '<p>' + m + ' × ' + n(v) + '</p>')
      .join('') || 'None') +
    '</section><section><h3>Blueprint requirements</h3>' +
    (p.blueprints
      .map(
        (m) =>
          '<p>' +
          m +
          ' ' +
          button('Buy · ' + recipes[m][2] + ' CR', 'bp:' + m, !s.docked || s.credits < recipes[m][2]) +
          '</p>',
      )
      .join('') || '<p class="industry-ready">All blueprints owned</p>') +
    '</section></div><details><summary>Sequential production steps (' +
    p.steps.length +
    ')</summary>' +
    p.steps
      .map((j, i) => '<p>' + (i + 1) + '. ' + j.type + ' ' + j.q + ' × ' + j.item + '</p>')
      .join('') +
    '</details></div><div class="tree-footer"><span>' +
    (!s.docked
      ? 'Dock to queue production'
      : ok
        ? 'Ready to manufacture'
        : 'Obtain missing resources and blueprints') +
    '</span>' +
    button('Queue full production', 'pqueue:' + k, !s.docked || !ok) +
    '</div>'
  );
}
function refreshTree() {
  let d = E('industryDialog');
  if (!selectedTree || !d.open) return;
  let host = E('industryDialogContent'),
    html = treeContent(selectedTree);
  if (host.dataset.key === html) return;
  let scroll = host.querySelector('.tree-scroll'),
    top = scroll?.scrollTop || 0,
    left = scroll?.scrollLeft || 0,
    states = [...host.querySelectorAll('.dep-tree details')].map((x) => x.open);
  host.innerHTML = html;
  host.dataset.key = html;
  host.querySelectorAll('.dep-tree details').forEach((x, i) => {
    if (states[i] !== undefined) x.open = states[i];
  });
  scroll = host.querySelector('.tree-scroll');
  scroll.scrollTop = top;
  scroll.scrollLeft = left;
  mountIndustryPlanner(host, selectedTree);
}
function mountIndustryPlanner(host, item) {
  const plan = productionPlan(item, batchQty(item));
  const missing = Object.entries(plan.missing);
  const inputValue = [...Object.entries(plan.reserved), ...missing].reduce(
    (total, [material, count]) => total + (base[material] ? price(material) : 0) * count,
    0,
  );
  const saleValue = Math.floor(price(item) * 0.8) * batchQty(item);
  function leavePlanner(destination) {
    E('industryDialog').close();
    selectedTree = null;
    tab = destination;
    render();
  }
  window.FrontierIndustryGraph?.(host, {
    item,
    profit: n(saleValue - inputValue) + ' CR',
    inventory: s.docked ? 'Inventory at ' + stationNames[s.loc] : 'Planning from active ship cargo',
    missing: missing.map(([material]) => ({
      onMarket: base[material]
        ? () => {
            exchangeV5.select(material);
            leavePlanner('Market');
            E('view').scrollIntoView({ block: 'start' });
          }
        : null,
      locations: systems.flatMap(([name, security, x, y, resources], index) =>
        resources.includes(material)
          ? [
              {
                name,
                open: () => {
                  if (index === s.loc) {
                    leavePlanner('Mining');
                    E('view').scrollIntoView({ block: 'start' });
                    return;
                  }
                  window.frontierOpenGalaxy(index);
                  leavePlanner('Galaxy');
                  const heading = [...E('view').querySelectorAll('h3')].find(
                    (el) => el.textContent.trim() === name,
                  );
                  (heading ?? E('view')).scrollIntoView({ block: 'start' });
                },
              },
            ]
          : [],
      ),
    })),
  });
}
document.addEventListener('input', (e) => {
  if(e.target.id==='assetSearch'){assetSearch=e.target.value;const pos=e.target.selectionStart;render();const el=E('assetSearch');if(el){el.focus();el.setSelectionRange(pos,pos);}return;}
  if (e.target.id === 'industrySearch') {
    industrySearch = e.target.value;
    render();
    let el = E('industrySearch');
    if (el) {
      el.focus();
      el.setSelectionRange(industrySearch.length, industrySearch.length);
    }
  }
});
const openRecipes = new Set();
document.addEventListener(
  'toggle',
  (e) => {
    if (e.target.isConnected && e.target.matches('details[data-recipe]')) {
      if (e.target.open) openRecipes.add(e.target.dataset.recipe);
      else openRecipes.delete(e.target.dataset.recipe);
    }
  },
  true,
);
function busy(t) {
  return s.jobs.some((j) => j.type === t);
}
const premium = {
  quality: 'High',
  fps: 60,
  reduceMotion: false,
  masterVolume: 100,
  animationIntensity: 100,
  ambientVolume: 0,
  effectsVolume: 0,
  musicVolume: 28,
  interfaceVolume: 25,
  uiScale: 1,
};
try {
  Object.assign(premium, JSON.parse(localStorage.getItem('frontier-visual-v4') || '{}'));
} catch {}
window.frontierVisual = Object.create(premium);
function audioUpdate() {
  FrontierAudio.mix(s.docked);
}
function applyPremium() {
  const motion = premium.reduceMotion || premium.animationIntensity === 0 || matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.frontierVisual.reduceMotion = motion;
  document.body.classList.toggle('reduce-motion', motion);
  document.documentElement.style.setProperty('--ui-scale', premium.uiScale);
  document.documentElement.style.setProperty('--frontier-feedback-opacity', motion ? 0.85 : Math.max(0.85, Number(premium.animationIntensity) / 100));
  document.documentElement.style.setProperty('--frontier-feedback-duration', (0.6 + 2.4 * Math.max(0, Math.min(1, Number(premium.animationIntensity) / 100))) + 's');
  try {
    localStorage.setItem('frontier-visual-v4', JSON.stringify(premium));
  } catch {}
}
window.frontierApplyVisual = applyPremium;
FrontierShell.mount();
for (let id of [
  'quality',
  'fps',
  'reduceMotion',
  'masterVolume',
  'animationIntensity',
  'ambientVolume',
  'effectsVolume',
  'musicVolume',
  'interfaceVolume',
  'uiScale',
]) {
  let el = E(id);
  if (el.type === 'checkbox') el.checked = premium[id];
  else el.value = premium[id];
  el.addEventListener('change', () => {
    premium[id] = el.type === 'checkbox' ? el.checked : id === 'quality' ? el.value : +el.value;
    applyPremium();
    if (id.endsWith('Volume')) audioUpdate();
  });
}
applyPremium();
E('menuOpen').onclick = () => E('premiumMenu').showModal();
E('menuContinue').onclick = () => {
  E('premiumMenu').close();
  audioUpdate();
};
E('settingsOpen').onclick = () => E('premiumSettings').showModal();
E('menuSettings').onclick = () => {
  E('premiumMenu').close();
  E('premiumSettings').showModal();
};
E('settingsClose').onclick = () => E('premiumSettings').close();
E('railToggle').onclick = () => document.body.classList.toggle('rail-compact');
E('ambientOpen').onclick = () => document.body.classList.add('ambient');
E('ambientExit').onclick = () => document.body.classList.remove('ambient');
function quartersUI() {
  const stores = Object.values(s.stations || {});
  const fleet = { [s.ship]: 1 };
  let assets = s.credits;
  function tally(stock, includeShips) {
    for (const [item, quantity] of Object.entries(stock || {})) {
      if (quantity <= 0) continue;
      assets += (base[item] || 0) * quantity;
      if (includeShips) fleet[item] = (fleet[item] || 0) + quantity;
    }
  }
  tally(s.cargo);
  for (const station of stores) {
    tally(station.items);
    tally(station.ships, true);
  }
  const infrastructure = [
    ...Object.entries(world.outposts).map(([loc, item]) => [
      'Outpost · ' + systems[loc][0],
      'Level ' + item.level,
    ]),
    ...Object.entries(world.planets).map(([loc, item]) => [
      'Colony · ' + systems[loc][0],
      'Level ' + item.level,
    ]),
    ...Object.keys(world.claims).map((loc) => ['Territorial claim · ' + systems[loc][0], null]),
  ];
  const operations = [
    ...s.jobs.map((job) => [job.item, job.type]),
    ...orders()
      .filter((order) => !['done', 'cancelled'].includes(order.status))
      .map((order) => [order.item, order.status]),
    ...world.pilots.filter((pilot) => pilot.job).map((pilot) => [systems[pilot.loc][0], pilot.job]),
  ];
  return FrontierQuarters.render({
    commander: s.ship,
    location: stationNames[s.loc],
    wealth: n(assets),
    liquid: n(s.credits),
    fleet: Object.entries(fleet),
    infrastructure,
    operations,
    pilots: world.pilots.length,
    victories: s.kills,
    completed: academy.slice(0, world.academy.index).map((milestone) => milestone.name),
    goals: academy
      .slice(world.academy.index, world.academy.index + 3)
      .map((milestone) => [milestone.name, milestone.hint]),
    missions: world.completed,
  });
}
let previewShip = null;

let refineryStockOnly=false;
function extractionTerminal(){
 const job=s.jobs.find(j=>j.type==='mining'),hold=oreHoldCapacity(),ore=oreHoldUsed(),general=Math.max(0,cargo()-Math.min(ore,hold));
 const rows=localHarvestResources().map(k=>{const d=depositInfo(k),yieldPerCycle=harvestYield(k),blocked=harvestRequirement(k),disabled=!canMine(k)||busy('mining');return [itemIcon(k)+k+'<small>'+(harvestResources[k]?'Harvesting site':oreGrade(s.loc,k).name)+'</small>',n(d.remaining)+' / '+n(d.max)+icProgress(d.remaining,d.max),n(yieldPerCycle)+' / cycle<small>'+n(Math.round(yieldPerCycle*60000/miningCycleMs))+'/min theoretical</small>',n(s.cargo[k]||0),button(blocked||'Mine','mine:'+k,disabled)+button('Auto mine','auto:'+k,disabled)];});
 return '<section class="os-heading"><small>INDUSTRY / RESOURCE EXTRACTION</small><h2>Mining terminal</h2><p>'+sys()[0]+' · '+s.ship+' · Deposits regenerate over time</p></section><div class="os-metrics">'+icMetric('EXTRACTION SPACE',n(miningFreeSpace()))+icMetric('FLEET MULTIPLIER',miningFleetMultiplier(s.ship,s.skills,world.pilots,s.loc).toFixed(2)+'×')+icMetric('AUTOMATION',s.auto||'Inactive')+'</div><div class="resource-holds"><section class="panel"><h3>General cargo allocation</h3><p>'+n(general)+' / '+n(capacity())+'</p>'+icProgress(general,capacity())+'</section><section class="panel"><h3>Dedicated ore hold</h3><p>'+n(Math.min(ore,hold))+' / '+n(hold)+'</p>'+(hold?icProgress(Math.min(ore,hold),hold):'<p>No dedicated hold on this hull.</p>')+'</section></div><section class="panel"><h3>Extraction control</h3><p>'+(job?job.item+' · '+Math.max(0,Math.ceil((job.end-Date.now())/1000))+'s remaining · '+n(job.amount)+' planned units':'No extraction cycle active')+'</p>'+button('Stop automation','stop',!s.auto)+'</section><section class="panel"><h3>Local resource deposits</h3>'+osTable(['Resource','Deposit remaining','Yield','Cargo','Actions'],rows)+'</section>';
}
const refinerySelection = new Set();
let refineryBatches = '', refineryMode = 'refine', refineryMessage = '';
function refineryQuote(key, mode, requested) {
  const [material, yieldAmount] = ores[key];
  const compressed = 'Compressed ' + key;
  const input = mode === 'decompress' ? compressed : key;
  const output = mode === 'decompress' ? key : mode === 'compress' ? compressed : material;
  const inputSize = mode === 'decompress' ? 1 : 10;
  const outputSize = mode === 'decompress' ? 10 : mode === 'compress' ? 1 : yieldAmount;
  const stock = own(input);
  const batches = Math.min(Math.floor(stock / inputSize), requested);
  return { input, output, consumed: batches * inputSize, produced: batches * outputSize, remainder: stock - batches * inputSize };
}
function requestedRefineryBatches() {
  if (!refineryBatches.trim()) return Infinity;
  const value = Number(refineryBatches);
  return Number.isSafeInteger(value) && value > 0 ? value : 0;
}
function refineryTerminal() {
  const list = Object.keys(ores).filter(key => !refineryStockOnly || own(key) || own('Compressed ' + key));
  const choices = [['refine', 'Refine'], ['compress', 'Compress'], ['decompress', 'Decompress']];
  const rows = list.map(key => {
    const plan = refineryQuote(key, refineryMode, requestedRefineryBatches());
    return [itemIcon(key) + escapeText(key), n(own(key)) + ' raw · ' + n(own('Compressed ' + key)) + ' packed',
      n(plan.consumed) + ' ' + plan.input + ' → ' + n(plan.produced) + ' ' + plan.output,
      n(plan.remainder) + ' ' + plan.input,
      '<label><input type="checkbox" data-process-ore="' + escapeText(key) + '"' +
        (refinerySelection.has(key) ? ' checked' : '') + '> Select ' + escapeText(key) + '</label>'];
  });
  return '<section class="os-heading"><small>INDUSTRY / MATERIAL PROCESSING</small><h2>Refining terminal</h2><p>' +
    stationNames[s.loc] + ' · Station inventory</p></section><section class="panel"><div class="asset-toolbar">' +
    choices.map(([mode, label]) => '<button type="button" data-a="refmode:' + mode + '" aria-pressed="' + (mode === refineryMode) + '">' + label + '</button>').join('') +
    '<label>Batches per selected material <input id="refBatches" inputmode="numeric" placeholder="All" value="' + escapeText(refineryBatches) + '"></label>' +
    button(refineryStockOnly ? 'Show all resources' : 'Show stocked resources', 'refstock') +
    button('Process selected', 'refprocess', !list.some(key => refinerySelection.has(key))) + '</div><p role="status">' +
    escapeText(refineryMessage) + '</p>' + osTable(['Resource','Stock','Batch preview','Remainder','Select'],rows) + '</section>';
}
document.addEventListener('change', event => {
  const key = event.target.dataset.processOre;
  if (!key) return;
  if (event.target.checked) refinerySelection.add(key);
  else refinerySelection.delete(key);
  render();
});
document.addEventListener('input', event => {
  if (event.target.id !== 'refBatches') return;
  refineryBatches = event.target.value;
  render();
});
function miningHeader() {
  let rate = harvestYield(sys()[4][0]);
  return (
    '<div class="panel"><h2>Industrial mining operations</h2><p>Dedicated ore hold: '+Math.min(oreHoldUsed(),oreHoldCapacity())+' / '+oreHoldCapacity()+' · Extraction space remaining: '+miningFreeSpace()+' · Hull/fleet yield multiplier: '+miningFleetMultiplier(s.ship,s.skills,world.pilots,s.loc).toFixed(2)+'×</p><h2>' +
    rate +
    ' ore / cycle</h2><progress max="' +
    capacity() +
    '" value="' +
    cargo() +
    '"></progress><p>Cargo ' +
    cargo() +
    ' / ' +
    capacity() +
    ' · ' +
    Math.round(rate * 7.5) +
    ' ore/min theoretical</p></div>'
  );
}
let assetScope = 'cargo', assetSearch = '', assetSort = 'name', assetLayout = 'table';
let assetAmount = '';
const assetSelection = new Set();
const assetKinds = { cargo: 'Ship cargo', items: 'Item hangar', ships: 'Ship hangar', blueprints: 'Blueprints', all: 'All locations' };
function assetRows() {
  const stacks = (stock, kind, loc) => Object.entries(stock || {}).map(([key, quantity]) => ({
    key, quantity, kind, loc, id: kind + '|' + loc + '|' + key,
  })).filter(row => row.quantity > 0);
  const cargoRows = stacks(s.cargo, 'cargo', s.loc);
  const blueprints = stacks(Object.fromEntries(Object.keys(s.bp).map(key => [key, 1])), 'blueprints', null);
  const stations = Object.entries(s.stations);
  const local = s.stations[s.loc];
  if (assetScope === 'cargo') return cargoRows;
  if (assetScope === 'blueprints') return blueprints;
  if (assetScope !== 'all') return stacks(local?.[assetScope], assetScope, s.loc);
  return [
    ...cargoRows, ...blueprints,
    ...stations.flatMap(([id, storage]) => ['items', 'ships'].flatMap(kind => stacks(storage[kind], kind, Number(id)))),
  ];
}
const assetLocation = loc => loc === null ? 'Blueprint library' : stationNames[loc] || systems[loc]?.[0] || 'Unknown station';
const transferableAsset = row => s.docked && row.loc === s.loc && ['cargo', 'items'].includes(row.kind);
const matchesAsset = (row, query) => [row.key, assetKinds[row.kind], assetLocation(row.loc)].join(' ').toLowerCase().includes(query);
function inventoryTerminal() {
  const available = assetRows();
  const value = row => (base[row.key] || 0) * row.quantity;
  const location = row => assetLocation(row.loc);
  const comparators = {
    name: (a, b) => a.key.localeCompare(b.key),
    quantity: (a, b) => b.quantity - a.quantity,
    value: (a, b) => value(b) - value(a),
    location: (a, b) => location(a).localeCompare(location(b)),
    category: (a, b) => a.kind.localeCompare(b.kind),
  };
  const filtered = available.filter(row => matchesAsset(row, assetSearch.toLowerCase())).sort(comparators[assetSort]);
  const holds = cargoHolds();
  const selected = filtered.filter(row => transferableAsset(row) && assetSelection.has(row.id));
  const metrics = [
    ['General cargo', n(holds.generalUsed) + ' / ' + n(capacity())],
    ['Dedicated ore hold', n(holds.oreUsed) + ' / ' + n(oreHoldCapacity())],
    ['Visible stacks', filtered.length],
    ['Visible items at base prices', n(filtered.filter(row => row.kind !== 'blueprints').reduce((total, row) => total + value(row), 0)) + ' CR'],
  ];
  const actions = row => {
    const { key, kind, id } = row;
    const objectKind = kind === 'blueprints' ? 'Blueprints' : ships[key] ? 'Ships' : modules[key] ? 'Modules' : 'Items';
    const info = button('Info', escapeText(objectInfoAction(objectKind, key)));
    if (!transferableAsset(row)) return info;
    return info + '<label><input type="checkbox" data-asset-select="' + escapeText(id) + '"' +
      (assetSelection.has(id) ? ' checked' : '') + '> Select ' + escapeText(key) + '</label>' +
      (kind === 'items' ? '<small>Can load up to ' + n(Math.min(row.quantity, cargoSpace(key))) + '</small>' : '');
  };
  const options = Object.entries(assetKinds).map(([key, label]) => [label, 'assetscope:' + key, key === assetScope]);
  const scopes = options.map(([label, action, pressed]) => '<button type="button" data-a="' + action +
    '" aria-pressed="' + pressed + '">' + label + '</button>').join('');
  const sort = Object.keys(comparators).map(key => '<option value="' + key + '"' +
    (assetSort === key ? ' selected' : '') + '>' + key + '</option>').join('');
  const rows = filtered.map(row => [itemIcon(row.key) + escapeText(row.key), n(row.quantity),
    escapeText(location(row)) + '<small>' + assetKinds[row.kind] + '</small>',
    row.kind === 'blueprints' ? '—' : n(value(row)) + ' CR', actions(row)]);
  return '<section class="os-heading"><small>FLEET / ASSET MANAGEMENT</small><h2>Inventory terminal</h2><p>' +
    escapeText(assetLocation(s.loc)) + ' · ' + (s.docked ? 'Docked' : 'In space — transfers locked') + '</p></section>' +
    '<div class="os-metrics">' + metrics.map(([label, total]) => icMetric(label, total)).join('') + '</div>' +
    '<div class="asset-toolbar">' + scopes + '</div><div class="asset-toolbar"><input id="assetSearch" aria-label="Search inventory" value="' +
    escapeText(assetSearch) + '"><label>Sort <select id="assetSort">' + sort + '</select></label>' +
    button(assetLayout === 'table' ? 'Grid view' : 'Table view', 'assetlayout') + '</div>' +
    (s.docked ? '<div class="asset-toolbar"><label>Units per selected stack <input id="assetAmount" inputmode="numeric" placeholder="All" value="' +
      escapeText(assetAmount) + '"></label>' + button('Transfer selected (' + selected.length + ')', 'assettransfer', !selected.length) +
      button('Load up to capacity', 'assetloadall', !filtered.some(row => row.kind === 'items' && transferableAsset(row))) +
      button('Unload all cargo', 'unload') + '</div>' : '') +
    (!rows.length ? '<p class="panel">No matching assets.</p>' : assetLayout === 'grid'
      ? '<div class="asset-grid">' + rows.map(([item, quantity, station, worth, action]) =>
        '<article><strong>' + item + '</strong><small>× ' + quantity + ' · ' + station + ' · ' + worth + '</small>' + action + '</article>').join('') + '</div>'
      : osTable(['Item', 'Quantity', 'Location', 'Base value', 'Actions'], rows));
}
document.addEventListener('change', event => {
  const id = event.target.dataset.assetSelect;
  if (id) {
    if (event.target.checked) assetSelection.add(id);
    else assetSelection.delete(id);
    render();
  }
  if (event.target.id === 'assetSort') { assetSort = event.target.value; render(); }
});
document.addEventListener('input', event => {
  if (event.target.id === 'assetAmount') assetAmount = event.target.value;
});
let fleetPage='Owned',empirePage='Overview';
function osTabs(pages,active,action){return '<div class="asset-toolbar">'+pages.map(p=>'<button data-a="'+action+':'+p+'" class="'+(active===p?'active':'')+'">'+p+'</button>').join('')+'</div>';}
function osTable(headers,rows){return '<div class="asset-table-wrap"><table class="asset-table"><thead><tr>'+headers.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';}
function vesselRoster() {
  const roster = reconcileVessels(s.vesselRoster, s.ship, s.loc, s.stations, type => Object.hasOwn(ships, type));
  if (roster) s.vesselRoster = roster;
  return roster?.records;
}
function vesselRosterTable(roster) {
  const sorted = [...roster].sort((a,b) => String(a.group || '').localeCompare(String(b.group || '')) || Number(b.active)-Number(a.active) || a.id-b.id);
  return '<p>Fleet groups are organisational labels only; they do not assign pilots or start operations.</p>' + osTable(['Vessel', 'Group', 'Class', 'System', 'Status', 'Actions'], sorted.map(vessel => [
    '<input id="vessel-name-' + vessel.id + '" maxlength="32" aria-label="Name for vessel ' + vessel.id + '" value="' + escapeText(vessel.name) +
      '" placeholder="' + escapeText(vessel.type + ' #' + vessel.id) + '">',
    '<input id="vessel-group-' + vessel.id + '" maxlength="32" aria-label="Group for vessel ' + vessel.id + '" value="' + escapeText(String(vessel.group || '')) + '" placeholder="Ungrouped">',
    itemIcon(vessel.type) + escapeText(vessel.type),
    escapeText(systems[vessel.loc]?.[0] || 'Unknown'),
    vessel.active ? 'Active vessel' : vessel.loc === s.loc ? 'Local hangar' : 'Remote hangar',
    button('Name vessel', 'vesselname:' + vessel.id) + button('Save group', 'vesselgroup:' + vessel.id) + button('Information', 'shipinfo:' + vessel.type) +
      (vessel.active ? '<button data-tab="Fitting">Fit ship</button>' :
        vessel.loc === s.loc ? button('Board', 'boardvessel:' + vessel.id,
          !s.docked || !shipUnlocked(vessel.type) || s.jobs.length > 0) : ''),
  ]));
}
function fleetTerminal(){
 const owned=Object.entries(s.stations||{}).flatMap(([loc,a])=>Object.entries(a.ships||{}).filter(([k,q])=>q>0&&ships[k]).map(([k,q])=>[Number(loc),k,q]));
 const head='<section class="os-heading"><small>FLEET / PROPERTY CONTROL</small><h2>Fleet command</h2><p>Active vessel · '+s.ship+' · '+sys()[0]+'</p></section>'+osTabs(['Owned','Catalogue','Pilots'],fleetPage,'fleetpage');
 if(fleetPage==='Catalogue')return head+groupedCatalogue(Object.keys(ships), (k) => {
          const v=ships[k]; return card(
            k,
            'Mining ' +
              v[0] +
              ' · Combat ' +
              v[1] +
              ' · Cargo ' +
              v[2] +
              ' · Owned ' +
              (s.hangar[k] || 0),
            button('Ship information', 'shipinfo:' + k) + button('Inspect 3D', 'preview:' + k) + shipViewerButton(k) +
              button('Assemble', 'assemble:' + k, !s.docked||!own(k)) +
              button(
                shipRequirement(k) ? 'Requires ' + shipRequirement(k) : 'Board',
                'board:' + k,
                !s.docked || !shipUnlocked(k) || !s.hangar[k] || s.ship === k || s.jobs.length > 0,
              ),
          );}, 'grid');
 if(fleetPage==='Pilots')return head+pilotTerminal();
 const roster = vesselRoster();
 if (roster) return head + vesselRosterTable(roster);
 const rows=[[itemIcon(s.ship)+s.ship,'1',sys()[0],'<span class="os-state">Active vessel</span>', '<button data-tab="Fitting">Fit ship</button>'+button('Information','shipinfo:'+s.ship)],...owned.map(([loc,k,q])=>[itemIcon(k)+k,n(q),systems[loc]?.[0]||loc,loc===s.loc?'Local hangar':'Remote hangar',button('Information','shipinfo:'+k)+(loc===s.loc?button(shipRequirement(k)||'Board','board:'+k,!s.docked||!shipUnlocked(k)||s.ship===k||s.jobs.length>0):'')])];
 return head+'<div class="os-metrics"><div><small>Owned vessels</small><strong>'+ (1+owned.reduce((n,r)=>n+r[2],0))+'</strong></div><div><small>Storage systems</small><strong>'+new Set(owned.map(r=>r[0])).size+'</strong></div><div><small>NPC pilots</small><strong>'+world.pilots.length+'</strong></div></div>'+osTable(['Vessel','Quantity','System','Status','Actions'],rows);
}
function pilotTerminal(){
 return '<section class="panel"><h3>NPC fleet assignments</h3><p>'+world.pilots.length+' / '+(1+s.skills.Leadership)+' pilots</p>'+button('Hire pilot · 2,500 CR','world:hire',!s.docked||s.credits<2500||world.pilots.length>=1+s.skills.Leadership)+'</section>'+osTable(['Pilot','Assignment','System','Actions'],world.pilots.map((p,i)=>['Pilot '+(i+1),p.job||'Idle',systems[p.loc]?.[0]||'—',button('Mine','pilotmine:'+i,!s.docked)+button('Patrol','pilotpatrol:'+i,!s.docked)+button('Recall','pilotstop:'+i)]));
}
function empireTerminal(){
 const fs=Object.values(empireFacilities()),routes=empireRoutes(),shipments=empireShipments();
 const head='<section class="os-heading"><small>COMMAND / EMPIRE CONTROL</small><h2>Empire operations</h2><p>Regional property and operational intelligence</p></section>'+osTabs(['Overview','Facilities','Logistics','Pilots','Local operations'],empirePage,'empirepage');
 if(empirePage==='Local operations')return head+worldUI();
 if(empirePage==='Pilots')return head+pilotTerminal();
 if(empirePage==='Facilities')return head+osTable(['Facility','System','Level','Operator','Status'],fs.map(f=>[empireDefinitions[f.type]?.name||f.type,systems[f.loc]?.[0]||f.loc,f.level,f.worker?'Hired':'Vacant',f.constructionEnd?'Construction · '+icDuration(Math.max(0,(f.constructionEnd-Date.now())/1000)):f.active?'Running':'Idle']))+button('Manage local facilities','empiremanage');
 if(empirePage==='Logistics')return head+'<h3>Supply routes</h3>'+osTable(['Origin','Destination','Cargo'],routes.map(r=>[systems[r.from]?.[0]||r.from,systems[r.to]?.[0]||r.to,r.item+' × 10']))+'<h3>In transit</h3>'+osTable(['Origin','Destination','Cargo','ETA'],shipments.map(r=>[systems[r.from]?.[0]||r.from,systems[r.to]?.[0]||r.to,r.item+' × '+r.qty,icDuration(Math.max(0,(r.end-Date.now())/1000))]))+button('Manage freight and routes','empiremanage');
 return head+'<div class="os-metrics">'+[['Facilities',fs.length],['Running',fs.filter(f=>f.active).length],['Pilots',world.pilots.length],['Supply routes',routes.length],['Freight in transit',shipments.length],['Operating expenses',n(s.empireLedger?.expenses||0)+' CR']].map(([k,v])=>'<div><small>'+k+'</small><strong>'+v+'</strong></div>').join('')+'</div><h3>Regional holdings</h3>'+osTable(['System','Outpost','Extractor','Claim'],[...new Set([...Object.keys(world.outposts||{}),...Object.keys(world.planets||{}),...Object.keys(world.claims||{})])].map(i=>[systems[i]?.[0]||i,world.outposts[i]?.level||'—',world.planets[i]?.level||'—',world.claims[i]?'Controlled':'—']))+'<button data-tab="Hangar">Fleet command</button>'+button('Manage industry','empiremanage');
}
let selectedFitSlot=null,selectedFitShip=null;
const slotType = slot => slot.replace(/\d+$/, '');
function validateLoadout(target) {
  if (!s.docked) return { error: 'Dock to change the fitting' };
  const slots = Object.fromEntries(slotKeys(s.ship).map(slot => [slot, slotType(slot)]));
  const result = fittingChanges(fitted(), target, store().items, slots, modules);
  if (result.error) return result;
  const { used, limit } = fittingBudget(s.ship, target, s.skills.Engineering);
  if (used[0] > limit[0]) return { error: 'Insufficient CPU' };
  if (used[1] > limit[1]) return { error: 'Insufficient power grid' };
  const nextCapacity = ships[s.ship][2] + Object.values(target).reduce((sum, item) => sum + (modules[item]?.cargo || 0), 0);
  if (!cargoHolds(s.ship, nextCapacity).fits) return { error: 'Unload cargo before reducing capacity' };
  return result;
}
function applyLoadout(target) {
  const { error, delta } = validateLoadout(target);
  if (error) return error;
  for (const [item, amount] of delta) add(item, amount);
  s.fittings[s.ship] = { ...target };
  return '';
}
function slotEquipBlock(slot, key) {
  return validateLoadout({ ...fitted(), [slot]: key }).error || '';
}
const presetCategories = ['Mining', 'Combat', 'Exploration', 'Hauling', 'Industrial support'];
let presetStatus = '';
function fitPresets() {
  return (s.fittingPresets || []).filter(preset => preset.ship === s.ship);
}
function presetsUI() {
  const categories = presetCategories.map(category => '<option>' + category + '</option>').join('');
  return '<section class="panel"><h3>Saved loadouts</h3><form id="fitPresetForm" class="asset-toolbar">' +
    '<label>Name <input name="name" maxlength="32" required></label><label>Category <select name="category">' + categories +
    '</select></label><button>Save current loadout</button></form><p role="status">' + escapeText(presetStatus) + '</p>' +
    (fitPresets().length ? osTable(['Name', 'Category', 'Modules', 'Actions'], fitPresets().map(preset => [
      '<input data-preset-name="' + preset.id + '" aria-label="Loadout name" maxlength="32" value="' + escapeText(preset.name) + '">',
      escapeText(preset.category), escapeText(Object.values(preset.slots).join(', ') || 'Empty fitting'),
      button('Apply', 'presetapply:' + preset.id, !s.docked) + button('Rename', 'presetrename:' + preset.id) + button('Delete', 'presetdelete:' + preset.id),
    ])) : '<p>No saved loadouts for this hull.</p>') + '</section>';
}
document.addEventListener('submit', event => {
  if (event.target.id !== 'fitPresetForm') return;
  event.preventDefault();
  if (window.frontierPaused) return;
  const data = new FormData(event.target);
  const name = String(data.get('name') || '').trim().slice(0, 32);
  const category = data.get('category');
  const presets = s.fittingPresets ||= [];
  if (!name || !presetCategories.includes(category)) return;
  if (presets.length >= 40) { presetStatus = 'Delete a loadout before saving another.'; render(); return; }
  presets.push({ id: crypto.randomUUID(), name, category, ship: s.ship, slots: { ...fitted() } });
  presetStatus = 'Saved ' + name;
  save(); render();
});
function openSlotPicker(slot){
 if(!slotKeys(s.ship).includes(slot))return;
 selectedFitSlot=slot;selectedFitShip=s.ship;
 let dialog=E('slotPicker');
 if(!dialog){dialog=document.createElement('dialog');dialog.id='slotPicker';dialog.className='slot-picker';document.body.append(dialog);}
 const current=fitted()[slot],list=Object.entries(modules).filter(([k,m])=>slotType(slot)===m.slot&&(own(k)>0||current===k));
 dialog.innerHTML='<div class="slot-picker-head"><div><small>FLEET / EQUIPMENT</small><h2>'+slot+'</h2></div><button data-a="slotclose">Close</button></div><p>'+s.ship+' · '+(current?'Equipped: '+current:'Empty slot')+'</p>'+(current?button('Remove current module','slotremove',!s.docked):'')+fittingBudgetUI()+(list.length?osTable(['Compatible module','Stock','CPU / Grid','Action'],list.map(([k,m])=>[itemIcon(k)+k+'<small>'+Object.entries(m).filter(([a])=>a!=='slot').map(([a,v])=>'+'+v+' '+a).join(' · ')+'</small>',n(own(k)),(fittingResources[k]||[0,0]).join(' / '),button(slotEquipBlock(slot,k)||'Equip here','slotequip:'+k,!!slotEquipBlock(slot,k))])):'<p>No compatible modules in local inventory.</p>')+'<p role="status" id="slotPickerStatus"></p>';
 if(!dialog.open)dialog.showModal();
}
let fitFilter='All',fitStockOnly=false;
function fittingTerminal(){
 const f=fitted(),slots=slotKeys(s.ship),groups=['High','Medium','Low'];
 const rows=groups.map(g=>{const keys=slots.filter(k=>k.toLowerCase().startsWith(g.toLowerCase())||(g==='Medium'&&k.toLowerCase().startsWith('mid')));return '<section class="fit-bank"><header><strong>'+g+' slots</strong><small>'+keys.filter(k=>f[k]).length+' / '+keys.length+'</small></header><div class="fit-sockets">'+keys.map(k=>'<button type="button" data-a="slotpick:'+k+'" class="fit-socket '+(f[k]?'occupied':'')+'"><small>'+k+'</small>'+(f[k]?itemIcon(f[k])+'<strong>'+f[k]+'</strong>':'<span class="fit-empty">＋</span><small>Empty · select module</small>')+'</button>').join('')+'</div></section>';}).join('');
 const unmatched=slots.filter(k=>!groups.some(g=>k.toLowerCase().startsWith(g.toLowerCase()))&&!k.toLowerCase().startsWith('mid'));
 const list=Object.entries(modules).filter(([k,m])=>(fitFilter==='All'||m.slot===fitFilter)&&(!fitStockOnly||own(k)>0));
 return '<section class="os-heading"><small>FLEET / EQUIPMENT CONTROL</small><h2>Ship fitting</h2><p>'+s.ship+' · '+(s.docked?'Docked — fitting enabled':'In space — read only')+'</p></section><div class="fit-terminal"><section class="panel fit-hull"><div class="fit-hull-icon">'+itemIcon(s.ship)+'</div><h3>'+s.ship+'</h3>'+button('Ship information','shipinfo:'+s.ship)+shipViewerButton(s.ship)+button('Simulate fitting','fitsim')+fittingBudgetUI()+rows+unmatched.map(k=>'<p>'+k+' · '+(f[k]||'Empty')+(f[k]?button('Remove','unfit:'+k,!s.docked):'')+'</p>').join('')+'</section><section class="panel"><h3>Module browser</h3>'+osTabs(['All',...groups],fitFilter,'fitfilter')+button(fitStockOnly?'Show all modules':'Local stock only','fitstock')+osTable(['Module','Stock','CPU / Grid','Action'],list.map(([k,m])=>[itemIcon(k)+k+'<small>'+m.slot+' · '+Object.entries(m).filter(([a])=>a!=='slot').map(([a,v])=>'+'+v+' '+a).join(' · ')+'</small>',n(own(k)),(fittingResources[k]||[0,0]).join(' / '),button(fittingBlock(k)||'Equip','fit:'+k,!!fittingBlock(k))]))+'</section></div><section class="panel"><h3>Fitted ship performance</h3>'+fittingStatsUI(s.ship,f)+'</section>'+presetsUI();
}
function objectInfoAction(kind, key) {
  return 'objectinfo:' + kind + ':' + key;
}
function showObjectInfo(kind, key) {
  const rows = [];
  const actions = [];
  const add = (label, value) => rows.push([label, value]);
  if (kind === 'Systems' && systems[Number(key)]) {
    const system = systems[Number(key)];
    add('System', system[0]); add('Station', stationNames[Number(key)]);
    add('Security', system[1]); add('Ore deposits', system[4].join(', '));
    actions.push(['Open galaxy', 'searchsystem:' + key]);
  } else if (kind === 'Skills' && Object.hasOwn(s.skills, key)) {
    add('Level', s.skills[key] || 0);
    actions.push(['Open training', 'searchskill:' + key]);
  } else if (kind === 'Facilities' && Object.hasOwn(empireDefinitions, key)) {
    const facility = empireDefinitions[key];
    add('Facility', facility.name);
    add('Local level', empireLocal(key)?.level || 0);
    add('Owned locations', Object.values(empireFacilities()).filter(row => row.type === key).map(row => systems[row.loc]?.[0]).join(', ') || 'None');
    actions.push(['Open facilities', 'empiremanage']);
  } else if (kind === 'Blueprints' && Object.hasOwn(recipes, key)) {
    add('Product', key);
    add('Original', s.bp[key] ? 'Owned' : 'Not owned');
    add('Base recipe', cost(recipes[key][0]));
    actions.push(['Open blueprint', 'searchblueprint:' + key], ['Manufacture', 'searchrecipe:' + key]);
  } else if (['Items', 'Modules', 'Ships'].includes(kind) && (Object.hasOwn(base, key) || Object.hasOwn(ships, key))) {
    add('Local station stock', s.stations[s.loc]?.items?.[key] || 0);
    add('Ship cargo', s.cargo[key] || 0);
    add('Remote station stock', Object.entries(s.stations).filter(([id]) => Number(id) !== s.loc)
      .map(([id, station]) => [systems[Number(id)]?.[0], (station.items?.[key] || 0) + (station.ships?.[key] || 0)])
      .filter(([name, quantity]) => name && quantity > 0).map(([name, quantity]) => name + ' × ' + quantity).join(', ') || 'None');
    if (ships[key]) add('Mining / combat / cargo', ships[key].join(' / '));
    if (modules[key]) {
      add('Compatible slot', modules[key].slot);
      add('CPU / power grid', (fittingResources[key] || [0, 0]).join(' / '));
      actions.push(['Open fitting', 'searchmodule:' + key]);
    }
    if (Object.hasOwn(base, key)) {
      add('Local market ask', n(price(key)) + ' CR');
      actions.push(['View market', 'searchmarket:' + key]);
    }
    if (ores[key]) add('Ore deposits', systems.filter(system => system[4].includes(key)).map(system => system[0]).join(', ') || 'None listed');
    if (recipes[key]) {
      add('Base recipe', cost(recipes[key][0]));
      actions.push(['View blueprint', 'searchblueprint:' + key]);
    }
    actions.push(['Locate inventory', 'searchasset:' + key]);
  } else return;
  const dialog = E('objectInfo');
  E('objectInfoTitle').textContent = kind === 'Systems' ? systems[Number(key)][0] : kind === 'Facilities' ? empireDefinitions[key].name : key;
  E('objectInfoBody').innerHTML = osTable(['Attribute', 'Value'], rows.map(row => row.map(escapeText))) +
    '<div class="asset-toolbar">' + actions.map(([label, action]) => button(label, escapeText(action))).join('') + '</div>';
  if (E('universalSearch').open) E('universalSearch').close();
  if (!dialog.open) dialog.showModal();
}
document.addEventListener('contextmenu', event => {
  const trigger = event.target.closest('[data-object-info]');
  if (!trigger) return;
  const [kind, key] = trigger.dataset.objectInfo.split(':');
  event.preventDefault();
  showObjectInfo(kind, key);
});
function openUniversalSearch(){
 const dialog=E('universalSearch');if(!dialog.open)dialog.showModal();E('universalQuery').focus();renderUniversalSearch();
}
function renderUniversalSearch(){
 const query=E('universalQuery').value.trim().toLowerCase(),scope=E('universalScope').value;
 const esc=v=>String(v).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
 const entries=[...tabs.map(k=>({name:k,type:'Menus',detail:'Open workspace',actions:[['Open','searchmenu:'+k]]})),...systems.map((v,i)=>({name:v[0],type:'Systems',detail:'Security '+v[1],id:String(i),actions:[['Inspect system','searchsystem:'+i]]})),...Object.keys(base).map(k=>({name:k,type:ships[k]?'Ships':modules[k]?'Modules':'Items',detail:'Local stock '+n(own(k))+' · Base value '+n(base[k])+' CR',actions:[...(ships[k]?[['Ship info','searchship:'+k]]:[]),...(modules[k]?[['Fitting','searchmenu:Fitting']]:[]),['Market','searchmarket:'+k],...(recipes[k]?[['Manufacture','searchrecipe:'+k]]:[])]})),...Object.keys(recipes).map(k=>({name:k+' blueprint',id:k,type:'Blueprints',detail:s.bp[k]?'Original owned':'Original not owned',actions:[['Blueprint','searchblueprint:'+k],['Manufacture','searchrecipe:'+k]]})),...Object.entries(empireDefinitions).map(([id,f])=>({name:f.name,id,type:'Facilities',detail:'Station infrastructure',actions:[['Open facilities','empiremanage']]})),...Object.keys(s.skills).map(k=>({name:k,type:'Skills',detail:'Level '+s.skills[k],actions:[['Training','searchskill:'+k]]}))];
 const matches=entries.filter(e=>(scope==='All'||e.type===scope)&&(!query||(e.name+' '+e.type).toLowerCase().includes(query))).sort((a,b)=>Number(b.name.toLowerCase().startsWith(query))-Number(a.name.toLowerCase().startsWith(query))||a.name.localeCompare(b.name));
 E('universalCount').textContent=matches.length+' results'+(matches.length>60?' · showing first 60':'');
 E('universalResults').innerHTML=matches.slice(0,60).map(e=>'<article class="universal-result"><div><small>'+esc(e.type)+'</small><strong>'+esc(e.name)+'</strong><small>'+esc(e.detail)+'</small></div><div>'+(e.type==='Menus'?'':'<button type="button" data-a="'+esc(objectInfoAction(e.type,e.id??e.name))+'" data-object-info="'+esc(e.type+':'+(e.id??e.name))+'">Information</button>')+e.actions.map(([label,action])=>button(esc(label),esc(action))).join('')+'</div></article>').join('')||'<p>No matching results.</p>';
}
let noticeFilter = 'All';
const escapeText = value => String(value).replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[c]));
let financeFilter = 'All';
function cashChart(ledger, now, duration, count, title) {
  const buckets = cashBuckets(ledger, now, duration, count);
  const max = Math.max(1, ...buckets.flatMap(b => [b.income, b.expense]));
  const width = 600, height = 150, step = width / count;
  const bars = buckets.map((b, i) => {
    const x = i * step, a = b.income / max * 120, e = b.expense / max * 120;
    const label = new Date(b.start).toLocaleString() + ' — ' + new Date(b.end).toLocaleString() +
      ': income ' + n(b.income) + ', expense ' + n(b.expense) + ', net ' + n(b.net) + ' CR';
    return '<g><title>' + escapeText(label) + '</title><rect x="' + (x+1) + '" y="' + (125-a) +
      '" width="' + (step/2-2) + '" height="' + a + '" fill="#79c8db"/><rect x="' + (x+step/2) +
      '" y="' + (125-e) + '" width="' + (step/2-2) + '" height="' + e + '" fill="#c6a36c"/></g>';
  }).join('');
  return '<section class="panel"><h3>' + title + '</h3><p>Income (cyan) · Expenses (amber) · Scale: ' +
    n(max) + ' CR</p><svg role="img" aria-label="' + title + '" viewBox="0 0 600 150" style="width:100%;max-height:180px">' +
    '<path d="M0 125H600" stroke="currentColor" opacity=".4"/>' + bars +
    '<text x="0" y="145" fill="currentColor" font-size="11">Oldest</text><text x="600" y="145" text-anchor="end" fill="currentColor" font-size="11">Now</text></svg>' +
    '<details><summary>Cash flow data</summary>' + osTable(['Period start','Income','Expense','Net','Transactions'],
      buckets.map(b => [escapeText(new Date(b.start).toLocaleString()),n(b.income),n(b.expense),n(b.net),b.transactions])) +
    '</details></section>';
}
function financeTerminal() {
  const ledger = s.cashLedger || [];
  const now = Date.now();
  const hour = cashTotals(ledger, now - 3600000);
  const day = cashTotals(ledger, now - 86400000);
  const categories = ['All', ...new Set(ledger.map(entry => entry.category))];
  const display = ledger.filter(entry => financeFilter === 'All' || entry.category === financeFilter);
  const money = amount => (amount < 0 ? '−' : '') + n(Math.abs(amount)) + ' CR';
  const summary = osTable(['Period', 'Income', 'Expense', 'Net'], [
    ['Last hour', hour], ['Last 24 hours', day],
  ].map(([period, totals]) => [period, money(totals.income), money(totals.expense), money(totals.net)]));
  return '<section class="os-heading"><small>COMMAND / ACCOUNTING</small><h2>Finance</h2><p>Available balance: ' +
    money(s.credits) + '</p></section><section class="panel"><h3>Recorded cash flow</h3>' + summary +
    '<p>Records begin when this version is first played. Rolling totals include only the latest 200 transactions retained here.</p>' +
    cashChart(display, Math.floor(now / 60000) * 60000 + 59999, 300000, 12, 'Last hour · 5-minute buckets') +
    cashChart(display, Math.floor(now / 60000) * 60000 + 59999, 3600000, 24, 'Last 24 hours · hourly buckets') +
    osTabs(categories, financeFilter, 'financefilter') + (display.length ? osTable(['Time', 'Category', 'Detail', 'System', 'Amount'],
      display.map(entry => [escapeText(new Date(entry.at).toLocaleString()), escapeText(entry.category), escapeText(entry.detail || '—'),
        escapeText(systems[entry.loc]?.[0] || '—'), money(entry.amount)])) : '<p>No recorded transactions.</p>') + '</section>';
}
const frontierObjectives = {
  reserve: { label: 'Hold 10,000 CR', target: 10000, tab: 'Finance', value: () => s.credits },
  combat: { label: 'Win ten engagements', target: 10, tab: 'Combat', value: () => s.kills },
  industry: { label: 'Own three completed facilities', target: 3, tab: 'Industry',
    value: () => Object.values(empireFacilities()).filter(facility => facility.level > 0).length },
  exploration: { label: 'Survey five systems', target: 5, tab: 'Galaxy',
    value: () => Object.values(s.galaxyExplored || {}).filter(Boolean).length },
  fleet: { label: 'Own five vessels', target: 5, tab: 'Hangar',
    value: () => 1 + Object.values(s.stations).reduce((sum, station) => sum + Object.values(station.ships || {}).reduce((total, qty) => total + qty, 0), 0) },
  capital: { label: 'Own a capital vessel', target: 1, tab: 'Hangar',
    value: () => (shipCategory(s.ship) === 'Capital vessels' ? 1 : 0) +
      Object.values(s.stations).reduce((sum, station) => sum + Object.entries(station.ships || {})
        .filter(([ship]) => ships[ship] && shipCategory(ship) === 'Capital vessels').reduce((total, [, qty]) => total + qty, 0), 0) },
};
function objectivesUI(full = false) {
  const active = s.frontierObjective;
  const entries = Object.entries(frontierObjectives).filter(([key]) => full || key === active);
  if (!entries.length) return '<section class="panel"><h3>Personal objective</h3><button data-tab="Career">Choose an objective</button></section>';
  return '<section class="panel"><h3>' + (full ? 'Personal objectives' : 'Tracked objective') + '</h3>' +
    entries.map(([key, objective]) => {
      const value = objective.value();
      return '<div class="ic-tile"><strong>' + objective.label + '</strong><p>' +
        n(value) + ' / ' + n(objective.target) + (value >= objective.target ? ' · Met' : '') + '</p>' +
        '<progress aria-label="' + objective.label + '" max="' + objective.target + '" value="' + Math.min(value, objective.target) + '"></progress>' +
        button(active === key ? 'Untrack' : 'Track', 'trackobjective:' + key) +
        '<button data-tab="' + objective.tab + '">Open workspace</button></div>';
    }).join('') + '</section>';
}
function commandCentre() {
  const facilities = Object.values(empireFacilities());
  const stations = Object.values(s.stations);
  const valueOf = item => base[item];
  const held = stations.reduce((sum, station) =>
    sum + quotedStock(station.items, valueOf) + quotedStock(station.ships, valueOf), 0);
  const wealth = s.credits + held + quotedStock(s.cargo, valueOf) + (base[s.ship] || 0);
  const trades = world.tradeHistory || [];
  const tradeTotal = side => trades.filter(trade => String(trade.side).toLowerCase() === side).reduce((sum, trade) => sum + (trade.total ?? trade.q * trade.p), 0);
  const stats = [
    ['Available credits', n(s.credits) + ' CR'],
    ['Estimated priced assets + cash', n(wealth) + ' CR'],
    ['Retained market sales', n(tradeTotal('sell')) + ' CR'],
    ['Retained market purchases', n(tradeTotal('buy')) + ' CR'],
    ['Industrial expenses', n(s.empireLedger?.expenses || 0) + ' CR'],
    ['Fleet vessels', 1 + stations.reduce((sum, station) => sum + Object.values(station.ships || {}).reduce((a, b) => a + b, 0), 0)],
    ['Pilots assigned', world.pilots.filter(p => p.job).length],
    ['Running facilities', facilities.filter(f => f.active).length + ' / ' + facilities.length],
    ['Production orders', (s.production || []).length],
    ['Skills queued', world.training.length],
    ['Freight in transit', empireShipments().length],
    ['Active ship jobs', s.jobs.length],
  ];
  const notifications = s.commandNotices || [];
  const categories = ['All', ...new Set(notifications.map(notice => notice.category))];
  const filtered = notifications.filter(notice => noticeFilter === 'All' || notice.category === noticeFilter);
  const jobs = s.jobs.length ? osTable(['Operation', 'Target'], s.jobs.map(job => [escapeText(job.type), escapeText(job.item)])) : '<p>No active ship jobs.</p>';
  return '<section class="os-heading"><small>FRONTIER / COMMAND NETWORK</small><h2>Command centre</h2><p>' + sys()[0] + '</p></section>' +
    '<div class="os-metrics">' + stats.map(([name, value]) => icMetric(name, value)).join('') + '</div>' +
    '<p><small>Estimates use base prices and omit unpriced assets. Market totals cover retained trades.</small></p>' +
    '<div class="os-command-grid"><section class="panel"><h3>Active ship operations</h3>' + jobs +
    '<div class="os-shortcuts">' + [['Galaxy','Navigation'],['Hangar','Fleet'],['Station','Inventory'],['Industry','Production'],['Mining','Extraction'],['Market','Exchange'],['Skills','Training'],['Operations','Empire']].map(([tab, label]) => '<button data-tab="' + tab + '">' + label + '</button>').join('') +
    '</div></section><section class="panel"><h3>Notifications · ' + notifications.filter(notice => !notice.read).length + ' unread</h3>' +
    osTabs(categories, noticeFilter, 'noticefilter') + button('Mark all read', 'noticereadall', !notifications.some(notice => !notice.read)) +
    (filtered.length ? osTable(['Status', 'Event', ''], filtered.map(notice => [
      notice.read ? 'Read' : 'New',
      '<small>' + escapeText(notice.category) + ' · ' + new Date(notice.at).toLocaleTimeString() + '</small><br>' + escapeText(notice.message),
      button('Open', 'noticeopen:' + notice.id),
    ])) : '<p>New operation alerts will appear here as events occur.</p>') + '</section></div>';
}
function render() {
  FrontierShell.update({
    tab,
    ship: s.ship,
    security: sys()[1],
    system: sys()[0],
    credits: n(s.credits),
    cargo: n(cargo()),
    capacity: capacity(),
    jobs: s.jobs.length,
    docked: s.docked,
  });
  FrontierAudio.mix(s.docked);
  E('commandContext').textContent = 'Command deck / ' + tab + ' / ' + sys()[0];
  const combat = battle(),
    host = E('flightCombat');
  const result = tab === 'Combat' ? currentBattleResult() : null;
  const html = tab === 'Combat' ? '' : combat ? '<div class="panel tactical-alert"><strong>Engagement active · '+combat.range+' km</strong> <button data-tab="Combat">Open tactical terminal</button></div>' : '';
  host.hidden = !html;
  if (host.dataset.key !== html) {
    host.innerHTML = html;
    host.dataset.key = html;
  }
  const summaryHTML=button(s.docked?'Undock':'Dock',s.docked?'undock':'dock',s.jobs.some(j=>['travel','mining','combat','explore'].includes(j.type)))+'<button data-tab="Quarters">Commander</button>';
  const summary = E('summary');
  if (summary.dataset.key !== summaryHTML) {
    summary.innerHTML = summaryHTML;
    summary.dataset.key = summaryHTML;
  }
  E('job').innerHTML = s.jobs
    .map(
      (j) =>
        '<p>' +
        j.type.toUpperCase() +
        ' — ' +
        (j.quantity ? j.quantity + ' × ' : '') +
        j.item +
        (j.tactical
          ? ' · Engagement active'
          : ' · ' + Math.max(0, Math.ceil((j.end - Date.now()) / 1000)) + 's') +
        '</p>',
    )
    .join('');
  const navHTML = FrontierShell.navHTML(tabs, tab);
  if (E('nav').innerHTML !== navHTML) E('nav').innerHTML = navHTML;
  let out = '';
  if (tab === 'Command') out = commandCentre() + objectivesUI();
  if (tab === 'Finance') out = financeTerminal();
  if (tab === 'Galaxy') out = FrontierGalaxy.markup;
  if (tab === 'Station') out = inventoryTerminal();
  if (tab === 'Fitting') out = fittingTerminal();
  if (tab === 'Mining') out = extractionTerminal();
  if (tab === 'Refinery') out = refineryTerminal();
  if (tab === 'Industry') out = industryUI();
  if (tab === 'Market') out = '<section id="exchangeV5" class="exchange-v5"></section>';
  if (tab === 'Hangar') out = fleetTerminal();
  if (tab === 'Combat') out = combat ? '<section class="os-heading"><small>NAVIGATION / TACTICAL CONTROL</small><h2>Active engagement</h2><p>'+sys()[0]+' · '+(combat.auto?'Auto-farm enabled':'Single engagement')+'</p></section>'+battleUI(combat) : (result?battleResultUI(result):'')+combatSitesUI()+wreckUI()+battleHistoryUI();
  if (tab === 'Exploration')
    out =
      card(
        'Scan cosmic signatures',
        'Recover relics and credits from hidden sites.',
        button('Scan and explore', 'explore', spaceBusy()),
      ) +
      card(
        'Combat signatures',
        'Discover hidden combat encounters.',
        button('Scan combat signatures', 'combatscan', spaceBusy()),
      ) +
      wreckUI();
  if (tab === 'Quarters') out = quartersUI();
  if (tab === 'Career') out = careerUI() + objectivesUI(true);
  if (tab === 'Operations') out = empireTerminal();
  if (tab === 'Skills') out = '<section id="techV5" class="tech-v5"></section>';
  if (s.docked && ['Mining', 'Combat', 'Exploration'].includes(tab))
    out = card('Docked', 'Undock before beginning space operations.', button('Undock', 'undock'));
  if (!s.docked && ['Refinery', 'Market'].includes(tab))
    out = card(
      'Station services',
      'Dock at the local station to use this service.',
      button(
        'Dock',
        'dock',
        s.jobs.some((j) => ['travel', 'mining', 'combat', 'explore'].includes(j.type)),
      ),
    );
  if (E('view').dataset.renderKey !== out) {
    const root = E('view');
    const same = root.dataset.osTab === tab;
    const scrollers = () => [...root.querySelectorAll('.ic-list,.ic-dep-scroll,.asset-table-wrap,.os-table-wrap')];
    const scrolls = same ? scrollers().map(el => [el.scrollTop, el.scrollLeft]) : [];
    const focus = same && root.contains(document.activeElement) ? document.activeElement : null;
    const focusKey = focus?.id || focus?.dataset.a;
    const selection = focus?.tagName === 'INPUT' ? [focus.selectionStart, focus.selectionEnd] : null;
    root.innerHTML = out;
    root.dataset.osTab=tab;
    scrollers().forEach((el, index) => {
      if (scrolls[index]) [el.scrollTop, el.scrollLeft] = scrolls[index];
    });
    if (focusKey) {
      const replacement = [...root.querySelectorAll('[id],[data-a]')]
        .find(el => (el.id || el.dataset.a) === focusKey && el.tagName === focus.tagName && !el.disabled);
      if (replacement) {
        if (selection && selection[0] !== null && ['text', 'search'].includes(replacement.type)) {
          replacement.value = focus.value;
          replacement.setSelectionRange(...selection);
        }
        replacement.focus({ preventScroll: true });
      }
    }
    root.dataset.renderKey = out;
  }
  if (tab === 'Galaxy') galaxyChart.mount(E('view'));
  exchangeV5.refresh(E('exchangeV5'));
  techV5.refresh(E('techV5'));
  if (tab === 'Industry' && E('industrySearch') && E('industrySearch').value !== industrySearch)
    E('industrySearch').value = industrySearch;
  refreshTree();
  E('latestLog').textContent = s.log[0] || 'No recent activity';
  const log = E('log');
  const logKey = JSON.stringify(s.log);
  if (log.dataset.key !== logKey) {
    log.replaceChildren(
      ...s.log.map((m) => {
        const line = document.createElement('div');
        line.textContent = m;
        return line;
      }),
    );
    log.dataset.key = logKey;
  }
}
document.addEventListener('click', (e) => {
  if (window.frontierPaused) return;
  let b = e.target.closest('[data-a],[data-tab]');
  if (!b || b.disabled) return;
  if (b.dataset.tab) {
    tab = b.dataset.tab;
    render();
    if (matchMedia('(max-width:1049px)').matches) E('view').scrollIntoView({ block: 'start' });
    return;
  }
  let [a, k, objectKey] = b.dataset.a.split(':');
  if (a === 'objectinfo') { showObjectInfo(k, objectKey); return; }
  if (b.closest('#objectInfo') && E('objectInfo').open) E('objectInfo').close();
  if(a==='universalsearch'){openUniversalSearch();return;}
  if (a === 'trackobjective' && Object.hasOwn(frontierObjectives, k)) {
    s.frontierObjective = s.frontierObjective === k ? null : k;
    save(); render(); return;
  }
  if (a === 'financefilter') { financeFilter = k; render(); return; }
  if (a === 'noticefilter') { noticeFilter = k; render(); return; }
  if (a === 'noticereadall') {
    for (const notice of s.commandNotices || []) notice.read = true;
    save(); render(); return;
  }
  if (a === 'noticeopen') {
    const notice = (s.commandNotices || []).find(entry => entry.id === Number(k));
    if (!notice || !tabs.includes(notice.category)) return;
    notice.read = true;
    tab = notice.category;
    if (tab === 'Industry' && recipes[notice.target]) {
      industrySelected = notice.target;
      industryPage = 'Manufacture';
    }
    if (tab === 'Operations') empirePage = 'Overview';
    save(); render(); return;
  }
  if(['searchmenu','searchsystem','searchship','searchmarket','searchrecipe','searchblueprint','searchskill','searchasset','searchmodule'].includes(a)){
    if (E('universalSearch').open) E('universalSearch').close();
    if (a === 'searchskill' && Object.hasOwn(s.skills,k)) { tab = 'Skills'; techV5.select(k); }
    if (a === 'searchasset') { tab = 'Station'; assetScope = 'all'; assetSearch = k; }
    if (a === 'searchmodule' && modules[k]) { tab = 'Fitting'; fitFilter = modules[k].slot; fitStockOnly = false; }
    if(a==='searchship'&&ships[k]){showShipInfo(k);return;}
    if(a==='searchmenu'&&tabs.includes(k))tab=k;
    if(a==='searchsystem'&&systems[Number(k)]){tab='Galaxy';render();galaxyChart.open(Number(k));return;}
    if(a==='searchmarket'&&Object.hasOwn(base,k)){tab='Market';exchangeV5.select(k);}
    if((a==='searchrecipe'||a==='searchblueprint')&&recipes[k]){tab='Industry';industrySelected=k;industryPage=a==='searchrecipe'?'Manufacture':'Blueprints';}
    render();
    if (a === 'searchmodule') [...E('view').querySelectorAll('[data-a]')].find(el => el.dataset.a === 'fit:' + k)?.closest('tr')?.scrollIntoView({ block: 'nearest' });
    return;
  }
  if (a === 'refmode' && ['refine', 'compress', 'decompress'].includes(k)) {
    refineryMode = k; refineryMessage = ''; render(); return;
  }
  if (a === 'refprocess') {
    if (!s.docked || tab !== 'Refinery') return;
    const batchCount = requestedRefineryBatches();
    if (!batchCount) { refineryMessage = 'Enter a positive whole number of batches.'; render(); return; }
    let processed = 0;
    for (const key of refinerySelection) {
      if (!Object.hasOwn(ores, key)) continue;
      const plan = refineryQuote(key, refineryMode, batchCount);
      if (!plan.consumed) continue;
      add(plan.input, -plan.consumed);
      add(plan.output, plan.produced);
      processed += 1;
    }
    if (processed && refineryMode === 'refine') academyEvent('refine');
    if (processed) FrontierAudio.effect('refine');
    refineryMessage = processed ? 'Processed ' + processed + ' material stacks.' : 'No complete batches in station stock.';
    save(); render(); return;
  }
  if(a==='refstock'){refineryStockOnly=!refineryStockOnly;render();return;}
  if(a==='slotpick'){openSlotPicker(k);return;}
  if(a==='slotclose'){E('slotPicker').close();return;}
  if(a==='slotequip'||a==='slotremove'){
    const slot=selectedFitSlot;
    if(selectedFitShip!==s.ship||!slotKeys(s.ship).includes(slot)){E('slotPicker').close();return;}
    if(a==='slotequip'){const reason=applyLoadout({...fitted(),[slot]:k});if(reason){E('slotPickerStatus').textContent=reason;return;}note('Equipped '+k+' in '+slot);}
    else {const target={...fitted()}, item=target[slot];delete target[slot];const reason=applyLoadout(target);if(reason){E('slotPickerStatus').textContent=reason;return;}if(item)note('Removed '+item);}
    save();render();openSlotPicker(slot);return;
  }
  if(a==='fitfilter'&&['All','High','Medium','Low'].includes(k)){fitFilter=k;render();return;}
  if(a==='fitstock'){fitStockOnly=!fitStockOnly;render();return;}
  if (['presetapply', 'presetrename', 'presetdelete'].includes(a)) {
    const preset = fitPresets().find(row => row.id === k);
    if (!preset) return;
    if (a === 'presetapply') presetStatus = applyLoadout(preset.slots) || 'Applied ' + preset.name;
    if (a === 'presetrename') {
      const name = [...E('view').querySelectorAll('[data-preset-name]')].find(input => input.dataset.presetName === k)?.value.trim();
      if (!name) return;
      preset.name = name.slice(0, 32);
      presetStatus = 'Renamed loadout';
    }
    if (a === 'presetdelete') {
      s.fittingPresets = s.fittingPresets.filter(row => row.id !== k);
      presetStatus = 'Deleted ' + preset.name;
    }
    save(); render(); return;
  }
  if (a === 'vesselgroup') {
    const group = E('vessel-group-' + k)?.value.trim();
    const vessel = vesselRoster()?.find(row => row.id === Number(k));
    if (vessel && group !== undefined) { vessel.group = group.slice(0, 32); save(); render(); }
    return;
  }
  if (a === 'vesselname') {
    const name = E('vessel-name-' + k)?.value.trim();
    const vessel = vesselRoster()?.find(row => row.id === Number(k));
    if (vessel && name !== undefined) { vessel.name = name.slice(0, 32); save(); render(); }
    return;
  }
  let requestedVessel = null;
  if (a === 'boardvessel') {
    requestedVessel = vesselRoster()?.find(row => row.id === Number(k) && row.loc === s.loc && !row.active);
    if (!requestedVessel) return;
    a = 'board';
    k = requestedVessel.type;
  }
  if(a==='fleetpage'&&['Owned','Catalogue','Pilots'].includes(k)){fleetPage=k;render();return;}
  if(a==='empirepage'&&['Overview','Facilities','Logistics','Pilots','Local operations'].includes(k)){empirePage=k;render();return;}
  if(a==='empiremanage'){tab='Industry';industryPage='Facilities';render();return;}
  if (a === 'assetscope' && Object.hasOwn(assetKinds, k)) {
    assetScope = k; assetSelection.clear(); render(); return;
  }
  if (a === 'assettransfer' || a === 'assetloadall') {
    if (!s.docked || tab !== 'Station') return;
    const all = a === 'assetloadall' || !assetAmount.trim();
    const quantity = all ? Infinity : Number(assetAmount);
    if (!all && (!Number.isSafeInteger(quantity) || quantity <= 0)) {
      note('Enter a positive whole transfer quantity'); render(); return;
    }
    const query = assetSearch.toLowerCase();
    const rows = assetRows().filter(row => transferableAsset(row) && matchesAsset(row, query) &&
      (a === 'assetloadall' ? row.kind === 'items' : assetSelection.has(row.id)));
    const moved = rows.sort((left, right) => Number(right.kind === 'cargo') - Number(left.kind === 'cargo'))
      .reduce((sum, row) => sum + transfer(row.key, quantity, row.kind === 'cargo'), 0);
    assetSelection.clear();
    note(moved ? 'Transferred ' + n(moved) + ' units' : 'No compatible cargo space or stock');
    save(); render(); return;
  }
  if(a==='assetlayout'){assetLayout=assetLayout==='table'?'grid':'table';render();return;}
  if (a === 'fitsim') {showFitSimulation(true);return;}
  if (a === 'shipinfo') { showShipInfo(k); return; }
  if (a === 'preview') {
    previewShip = k;
    render();
    const inspect = [...document.querySelectorAll('button[data-ship-viewer]')].find(b=>b.dataset.shipViewer===k);if(inspect)inspect.click();
    return;
  }
  if (a === 'marketselect') {
    exchangeV5.select(k);
    render();
    return;
  }
  if(/^empireroute\d+$/.test(a))empireRouteToggle(a.slice(11),k);
  if(a.startsWith('empireorder'))empireSetOrder(a.slice(11),k);
  if(/^empirefreight\d+$/.test(a))empireDispatch(a.slice(13),k);
  if(a==='empirebuild')empireBuild(k);
  if(a==='empirehire')empireWorker(k);
  if(a==='empiretoggle')empireToggle(k);
  if(a==='icprofits'&&['margin','hour','name'].includes(k)){icProfitSort=k;render();return;}
  if(a==='industrypage'&&industryPages.includes(k)){industryPage=k;render();return;}
  if(a==='industryselect'&&recipes[k]){industrySelected=k;render();return;}
  if(a==='npcbpcbuy')buyNpcCopy(k);
  if(a==='npcbpcsell')sellNpcCopy(k);
  if (a === 'industryfilter') {
    industryFilter = k;
    render();
    return;
  }
  if (a === 'tree') {
    selectedTree = k;
    E('industryDialogContent').dataset.key = '';
    E('industryDialog').showModal();
    refreshTree();
    return;
  }
  if (a === 'treeclose') {
    E('industryDialog').close();
    selectedTree = null;
    return;
  }
  if (a === 'treeexpand' || a === 'treecollapse') {
    E('industryDialog')
      .querySelectorAll('.dep-tree details')
      .forEach((d, i) => (d.open = a === 'treeexpand' || i === 0));
    return;
  }
  if(/^icbatch(1|5|10|25|100)$/.test(a)&&recipes[k]&&s.bp[k]){buildQty[k]=Number(a.slice(7));render();return;}
  if (a === 'treeplus' || a === 'treeminus') {
    buildQty[k] = Math.max(1, Math.min(999, batchQty(k) + (a === 'treeplus' ? 1 : -1)));
    render();
    return;
  }
  if (a === 'academyclaim') academyClaim();
  if (a === 'world') worldAction(k);
  if (a === 'train') trainSkill(k);
  if (['pilotmine', 'pilotpatrol', 'pilotstop'].includes(a) && world.pilots[+k]) {
    let p = world.pilots[+k];
    if (a === 'pilotstop') p.job = null;
    else if (s.docked) {
      p.job = a === 'pilotmine' ? 'mine' : 'patrol';
      p.loc = s.loc;
      p.end = Date.now() + 60000;
    }
  }
  if (a === 'combatview') {
    E('view').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    return;
  }
  if (a === 'pqueue' && s.docked && recipes[k] && !s.jobs.some(j=>j.type==='build')) {
    const p = productionPlan(k, batchQty(k));
    if (!p.blueprints.length && !Object.keys(p.missing).length && has(p.reserved)) {
      for (const [m, v] of Object.entries(p.reserved)) if (v) store().items[m] -= v;
      orders().push({
        id: String(Date.now()) + '-' + orders().length,
        item: k,
        q: batchQty(k),
        station: s.loc,
        stock: p.reserved,
        steps: p.steps,
        index: 0,
        status: 'queued',
        ready: Date.now(),
        end: 0,
      });
      note('Queued production: ' + batchQty(k) + ' × ' + k);
      runProduction(Date.now());
    }
    save();
    render();
    return;
  }
  if (['ppause', 'presume', 'pcancel'].includes(a)) {
    const o = orders().find((x) => x.id === k);
    if (o && !['done', 'cancelled'].includes(o.status)) {
      const now = Date.now();
      const releasesLane =
        a === 'pcancel' && orders().find((x) => !['done', 'cancelled'].includes(x.status)) === o;
      if (a === 'pcancel') {
        releaseOrder(o);
        o.status = 'cancelled';
        note('Production cancelled: ' + o.item);
      } else if (a === 'ppause' && o.status !== 'paused') {
        o.remaining = o.end ? Math.max(0, o.end - Date.now()) : null;
        o.end = 0;
        o.status = 'paused';
      } else if (a === 'presume' && o.status === 'paused') {
        o.status = 'queued';
        o.ready = Date.now();
        o.end = o.remaining === null ? 0 : Date.now() + o.remaining;
        delete o.error;
      }
      runProduction(now, releasesLane ? now : 0);
      save();
      render();
    }
    return;
  }
  if (['batchminus', 'batchplus', 'batchmax'].includes(a) && s.bp[k]) {
    buildQty[k] = Math.max(
      1,
      Math.min(999, a === 'batchmax' ? buildMax(k) : batchQty(k) + (a === 'batchplus' ? 1 : -1)),
    );
    render();
    return;
  }
  if (a === 'dock' && !s.jobs.some((j) => ['travel', 'mining', 'combat', 'explore'].includes(j.type))) {
    s.docked = true;
    s.auto = null;
    store();
    if (!s.shipMigration) {
      for (let [name, count] of Object.entries(s.hangar || {})) {
        let spare = count - (name === s.ship ? 1 : 0);
        if (spare > 0) store().ships[name] = (store().ships[name] || 0) + spare;
      }
      s.shipMigration = true;
    }
    s.hangar = store().ships;
    tab = 'Hangar';
    note('Docked at ' + stationNames[s.loc]);
  }
  if (a === 'fit' && modules[k] && !fittingBlock(k)) {
    add(k, -1);
    fitted()[freeSlot(modules[k])] = k;
    note('Equipped ' + k);
  }
  if (a === 'unfit' && s.docked && fitted()[k]) {
    let m = fitted()[k];
    if (cargoHolds(s.ship, capacity() - (modules[m]?.cargo || 0)).fits) {
      add(m, 1);
      delete fitted()[k];
      note('Removed ' + m);
    }
  }
  if (a === 'undock') {
    academyEvent('undock');
    s.docked = false;
    tab = 'Galaxy';
    note('Undocked');
  }
  if (s.docked) {
    if (a === 'unload') {
      if (load() > 0) academyEvent('unload');
      for (let item of Object.keys(s.cargo)) transfer(item, Infinity, true);
    }
    if (a === 'deposit') transfer(k, Infinity, true);
    if (a === 'withdraw') transfer(k, 10, false);
    if (a === 'withdrawall') transfer(k, Infinity, false);
  }
  if (
    [
      'refine',
      'refineall',
      'bp',
      'build',
      'me',
      'te',
      'buy',
      'sell',
      'sellall',
      'assemble',
      'board',
    ].includes(a) &&
    !s.docked
  )
    return;
  if (['mine', 'auto', 'fight', 'explore', 'travel'].includes(a) && s.docked) {
    note('Undock first');
    render();
    return;
  }
  if (a === 'travel') beginGalaxyJump(Number(k));
  if (a === 'mine' || a === 'auto') {
    if (miningFreeSpace(k) <= 0) {
      s.auto = null;
      note('Cargo hold full');
    } else {
      if (a === 'auto') s.auto = k;
      mining(k);
    }
  }
  if (a === 'stop') s.auto = null;
  if(a==='compress'||a==='decompress')compressOre(k,a==='decompress');
  if (s.docked && Object.hasOwn(ores, k) && (a === 'refine' || a === 'refineall')) {
    let q = a === 'refine' ? 1 : Math.floor(own(k) / 10);
    if (q > 0 && own(k) >= q * 10) {
      add(k, -q * 10);
      add(ores[k][0], q * ores[k][1]);
      academyEvent('refine');
      note('Refined ' + k);
    }
  }
  if(a==='invent')startInvention(k);
  if(a==='copybuild')copyBuild(k);
  if(a==='bpcopy'&&s.docked&&s.bp[k]&&recipes[k]&&!labBusy()){const q=blueprintCopyQuote(k);if(s.credits>=q.cost&&queue('copy',k,q.seconds,{me:s.bp[k].me,te:s.bp[k].te,runs:q.runs}))changeCredits(-q.cost, 'Blueprint copying', k);}
  if (a === 'bp' && !inventionOnly(k) && !s.bp[k] && s.credits >= recipes[k][2]) {
    changeCredits(-recipes[k][2], 'Blueprint purchase', k);
    s.bp[k] = { me: 0, te: 0 };
  }
  if(a==='facilityupgrade')upgradeFacility();
  if (a === 'build' && s.docked && s.bp[k] && has(batchReq(k)) && !directBuildBusy() && !productionActive()) {
    const q = batchQty(k);
    const materials=batchReq(k,q), quote=facilityQuote(k,materials,buildTime(k,q));
    if(s.credits>=quote.fee&&queue('build',k,quote.seconds,{station:s.loc,quantity:q})){pay(materials);changeCredits(-quote.fee, 'Manufacturing fee', k);note('Manufacturing '+q+' × '+k+' · installation '+quote.fee+' CR');}else note('Insufficient installation funds');
  }
  if (
    (a === 'me' || a === 'te') &&
    s.bp[k] &&
    s.bp[k][a] < 5 &&
    s.docked && s.credits >= researchQuote(k,a).cost &&
    !labBusy()
  ) {
    const q=researchQuote(k,a);
    if(queue('research', k, q.seconds, { field: a }))changeCredits(-q.cost, 'Blueprint research', k);
  }
  if (a === 'buy') FrontierExchange.execute(exchangeApi, k, 'buy', 1);
  if (a === 'sell' || a === 'sellall')
    FrontierExchange.execute(exchangeApi, k, 'sell', a === 'sell' ? 1 : own(k));
  if (a === 'assemble' && ships[k] && own(k) > 0) {
    add(k, -1);
    store().ships[k] = (store().ships[k] || 0) + 1;
    s.hangar = store().ships;
  }
  if (
    a === 'board' &&
    shipUnlocked(k) &&
    store().ships[k] &&
    !s.jobs.length &&
    s.docked &&
    cargoHolds(k).fits &&
    (s.ship !== k || requestedVessel)
  ) {
    const roster = vesselRoster();
    const outgoing = roster?.find(row => row.active);
    const incoming = requestedVessel || roster?.find(row => !row.active && row.type === k && row.loc === s.loc);
    if (outgoing && incoming) {
      outgoing.active = false;
      outgoing.loc = s.loc;
      // The explicit selection may have come from the previous reconciliation.
      roster.find(row => row.id === incoming.id).active = true;
    }
    store().ships[k]--;
    store().ships[s.ship] = (store().ships[s.ship] || 0) + 1;
    s.ship = k;
    s.hangar = store().ships;
  }
  if (a === 'combatscan') scanCombat();
  if (a === 'salvage') salvageWreck(k);
  if (a === 'sitefight' || a === 'siteauto') {
    let i = +k;
    if (encounterTypes[i] && (i < 3 || discoveries().includes(i))) {
      startBattle(sitePower(i), a === 'siteauto' && i < 3, i);
      render();
      if (battle()) E('view').scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
  }
  if (a === 'fight' || a === 'autofight') {
    startBattle(+k, a === 'autofight');
    render();
    if (battle()) E('view').scrollIntoView({ block: 'start', behavior: 'smooth' });
  }
  if (a === 'tactic') {
    let j = battle();
    if (j) {
      if (k === 'retreat') endBattle(j, false, true);
      else if (k === 'fire') j.fire = !j.fire;
      else if (k === 'auto') j.auto = !j.auto;
      else if (['approach', 'orbit', 'keep'].includes(k)) j.stance = k;
      else battleAbility(j, k);
    }
  }
  if (a === 'explore' && !s.jobs.some((j) => ['travel', 'combat', 'mining'].includes(j.type)))
    queue('explore', 'Relic site', FrontierTechnology.explorationTime(20, s.skills.Science));
  if (a === 'skill' && s.skills[k] < 10 && s.xp >= (s.skills[k] + 1) ** 2 * 35) {
    s.xp -= (s.skills[k] + 1) ** 2 * 35;
    s.skills[k]++;
  }
  save();
  render();
  if (((a === 'dock' && s.docked) || a === 'undock') && matchMedia('(max-width:1049px)').matches)
    E('view').scrollIntoView({ block: 'start' });
});
function beginGalaxyJump(id) {
  if (
    window.frontierPaused ||
    s.docked ||
    spaceBusy() ||
    id === s.loc ||
    !systems[id] ||
    !links.some(([a, b]) => (a === s.loc && b === id) || (b === s.loc && a === id))
  )
    return false;
  s.auto = null;
  return queue('travel', systems[id][0], 12, { dest: id });
}
const galaxyChart = FrontierGalaxy.create({
  systems: systems.map(([name, security, , , resources], id) => ({
    name,
    security,
    resources,
    region: region(id),
    regionName: regionNames[region(id)],
    faction: faction(id),
    station: stationNames[id],
  })),
  links,
  state: () => ({
    loc: s.loc,
    docked: s.docked,
    busy: !!window.frontierPaused || spaceBusy(),
    travel: s.jobs.find((job) => job.type === 'travel'),
    explored: new Set([
      ...Object.keys(s.galaxyExplored || {})
        .filter((id) => s.galaxyExplored[id])
        .map(Number),
      ...Object.keys(s.combatSites || {})
        .filter((id) => s.combatSites[id]?.length)
        .map(Number),
    ]),
    facilities: new Set(
      Object.keys({ ...world.outposts, ...world.planets, ...world.claims }).map(Number),
    ),
  }),
  readRoute: () => s.galaxyItinerary,
  writeRoute: (route) => { s.galaxyItinerary = route; save(); },
  jump: beginGalaxyJump,
});
window.frontierOpenGalaxy = (id) => {
  tab = 'Galaxy';
  galaxyChart.open(Number(id));
  render();
  E('view').scrollIntoView({ block: 'start' });
};
const exchangeApi = {
  state: () => s,
  history: () => world.tradeHistory || [],
  base,
  ores,
  ships,
  modules,
  systems,
  region,
  regionNames,
  stationNames,
  price,
  buyable: marketBuyable,
  own,
  add,
  inventory,
  record: tradeRecord,
  save,
  render,
};
const exchangeV5 = FrontierExchange.install({ ...exchangeApi, shipViewerButton });
const techV5 = FrontierTechnology.install({
  state: () => s,
  queue: () => world.training,
  time: trainingTime,
  cost: trainingCost,
  newShips,
  shipRequirement,
  specialisedShips,
});
E('fullscreen').onclick = () => {
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen?.().catch(() => {});
};
E('universalQuery').addEventListener('input',renderUniversalSearch);
E('universalScope').addEventListener('change',renderUniversalSearch);
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!window.frontierPaused&&!document.querySelector('dialog[open]')){e.preventDefault();openUniversalSearch();}});
tick();
setInterval(tick, 1000);
function flushLocalSave() {
  if (!window.frontierPaused) save();
}
window.addEventListener('pagehide', flushLocalSave);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) flushLocalSave();
  else tick();
});
const flight = E('flight'),
  fx = flight.getContext('2d');
const menu = E('menuFlight'),
  menuContext = menu.getContext('2d');
let seed = 71;
function rand() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
const stars = Array.from({ length: 240 }, () => [rand(), rand(), rand() * 1.6 + 0.2, rand()]);
const rocks = Array.from({ length: 22 }, () => [rand(), rand(), rand() * 22 + 7, rand() * 6]);
function shape(points, fill, stroke) {
  fx.beginPath();
  points.forEach(([x, y], i) => (i ? fx.lineTo(x, y) : fx.moveTo(x, y)));
  fx.closePath();
  fx.fillStyle = fill;
  fx.fill();
  if (stroke) {
    fx.strokeStyle = stroke;
    fx.stroke();
  }
}
function vessel(x, y, scale, enemy = false) {
  fx.save();
  fx.translate(x, y);
  fx.scale(scale, scale);
  if (enemy) fx.rotate(Math.PI);
  let g = fx.createLinearGradient(0, -30, 0, 30);
  g.addColorStop(0, '#c6d7e2');
  g.addColorStop(0.5, '#52677e');
  g.addColorStop(1, '#182c42');
  let glow = fx.createLinearGradient(-85, 0, -25, 0);
  glow.addColorStop(0, 'transparent');
  glow.addColorStop(1, enemy ? '#ff633e' : '#50dfff');
  shape(
    [
      [-85, -9],
      [-25, -15],
      [-25, 15],
      [-85, 9],
    ],
    glow,
  );
  shape(
    [
      [-38, -13],
      [-22, -28],
      [18, -22],
      [48, 0],
      [18, 22],
      [-22, 28],
      [-38, 13],
    ],
    g,
    '#8297aa',
  );
  shape(
    [
      [-22, -10],
      [10, -12],
      [29, 0],
      [10, 12],
      [-22, 10],
    ],
    '#23394d',
    '#6d8fa7',
  );
  shape(
    [
      [-5, -5],
      [16, -5],
      [23, 0],
      [16, 5],
      [-5, 5],
    ],
    enemy ? '#ff8260' : '#77efff',
  );
  if (s.ship !== 'Shuttle' && !enemy) {
    shape(
      [
        [-30, -20],
        [-10, -40],
        [20, -33],
        [13, -19],
      ],
      g,
      '#748fa5',
    );
    shape(
      [
        [-30, 20],
        [-10, 40],
        [20, 33],
        [13, 19],
      ],
      g,
      '#748fa5',
    );
  }
  fx.restore();
}
let fallbackLastFrame = -Infinity;
function drawFlight(ms) {
  if (window.frontier3D) return;
  if (!document.body.classList.contains('ambient')) {requestAnimationFrame(drawFlight);return;}
  if (document.hidden || ms - fallbackLastFrame < 1000 / Math.min(45, premium.fps || 60) - 1) {
    requestAnimationFrame(drawFlight);
    return;
  }
  fallbackLastFrame = ms;
  let w = flight.clientWidth,
    h = flight.clientHeight,
    d = Math.min(devicePixelRatio || 1, 2);
  if (flight.width !== Math.round(w * d) || flight.height !== Math.round(h * d)) {
    flight.width = Math.round(w * d);
    flight.height = Math.round(h * d);
  }
  fx.setTransform(d, 0, 0, d, 0, 0);
  let t = window.frontierVisual.reduceMotion ? 0 : ms / 1000,
    job = s.jobs.find((j) => ['travel', 'mining', 'combat', 'explore'].includes(j.type)),
    aftermath = job ? null : combatAftermath(),
    mode = s.docked ? 'DOCKED' : job ? job.type.toUpperCase() : aftermath ? 'COMBAT' : 'IN ORBIT';
  job ||= aftermath?.finalShot;
  const ambientCamera = s.docked ? 0 : FrontierShell.cameraAt(ms);
  if (ambientCamera > 0) {
    job = null;
    mode = ambientCamera === 1 ? 'STATION VIEW' : ambientCamera === 2 ? 'PLANET VIEW' : 'ASTEROID BELT';
  }
  const stationInterior = s.docked && !(ambientCamera > 0);
  if (stationInterior) {
    fx.fillStyle = '#263441';
    fx.fillRect(0, 0, w, h);
    fx.fillStyle = '#131d27';
    fx.fillRect(w * 0.2, h * 0.16, w * 0.6, h * 0.49);
    fx.fillRect(0, h * 0.67, w, h * 0.33);
    fx.fillStyle = '#3b4a57';
    fx.fillRect(w * 0.17, h * 0.65, w * 0.66, h * 0.14);
    for (const x of [0.11, 0.2, 0.8, 0.89]) {
      fx.fillStyle = '#405362';
      fx.fillRect(w * x - 6, 0, 12, h * 0.68);
      fx.fillStyle = '#8acfe8';
      fx.fillRect(w * x - 1, h * 0.18, 2, h * 0.4);
    }
    fx.fillStyle = '#dfa846';
    fx.fillRect(w * 0.17, h * 0.77, w * 0.66, 3);
  } else {
    let bg = fx.createRadialGradient(w * 0.7, h * 0.4, 0, w * 0.7, h * 0.4, w * 0.8);
    bg.addColorStop(
      0,
      ['#19344d', '#302745', '#173b40', '#482c32', '#3b3026', '#29213f', '#1d394c'][s.loc] || '#19344d',
    );
    bg.addColorStop(1, '#030711');
    fx.fillStyle = bg;
    fx.fillRect(0, 0, w, h);
    for (let [x, y, r, a] of stars) {
      let xx = (((x * w - (mode === 'TRAVEL' ? t * 220 : t * 2) * a) % w) + w) % w;
      fx.fillStyle = 'rgba(200,225,255,' + (0.25 + a * 0.65) + ')';
      fx.fillRect(xx, y * h, mode === 'TRAVEL' ? r * 18 : r, r);
    }
    let px = w * (ambientCamera === 2 ? 0.6 : 0.81),
      py = h * 0.47,
      pr = h * (ambientCamera === 2 ? 0.54 : 0.36);
    let planet = fx.createRadialGradient(px - pr * 0.35, py - pr * 0.4, 0, px, py, pr);
    planet.addColorStop(0, '#b4d9e8');
    planet.addColorStop(0.35, '#547e9c');
    planet.addColorStop(0.75, '#203650');
    planet.addColorStop(1, '#080e1d');
    fx.fillStyle = planet;
    fx.beginPath();
    fx.arc(px, py, pr, 0, Math.PI * 2);
    fx.fill();
    if (ambientCamera === 1 || (ambientCamera <= 0 && s.docked)) {
      fx.save();
      fx.translate(w * 0.67, h * 0.43);
      fx.scale(h / 300, h / 300);
      fx.strokeStyle = '#728b9f';
      fx.lineWidth = 12;
      fx.beginPath();
      fx.ellipse(0, 0, 105, 52, -0.18, 0, Math.PI * 2);
      fx.stroke();
      fx.fillStyle = '#344c63';
      fx.fillRect(-25, -105, 50, 210);
      fx.fillStyle = '#91a8b8';
      fx.fillRect(-12, -105, 12, 210);
      fx.fillStyle = '#182b3e';
      fx.fillRect(-55, -24, 110, 48);
      for (let i = 0; i < 8; i++) {
        fx.fillStyle = '#70d9f0';
        fx.fillRect(-45 + i * 12, -8, 5, 3);
      }
      fx.restore();
    }
    if (mode === 'MINING' || ambientCamera === 3) {
      for (let [x, y, r, a] of rocks) {
        let xx = w * 0.5 + x * w * 0.47,
          yy = y * h;
        fx.save();
        fx.translate(xx, yy);
        fx.rotate(a + t * 0.06);
        shape(
          Array.from({ length: 7 }, (_, i) => [
            Math.cos((i * 6.283) / 7) * r * (0.8 + 0.2 * Math.sin(i * 3 + a)),
            Math.sin((i * 6.283) / 7) * r,
          ]),
          '#52606c',
          '#89919a',
        );
        fx.restore();
      }
      if (mode === 'MINING') {
        fx.strokeStyle = 'rgba(90,240,255,' + (0.5 + 0.4 * Math.sin(t * 9)) + ')';
        fx.lineWidth = 3;
        fx.beginPath();
        fx.moveTo(w * 0.35, h * 0.46);
        fx.lineTo(w * 0.62, h * 0.36);
        fx.stroke();
      }
    }
    if (mode === 'COMBAT') {
      vessel(w * 0.7, h * 0.4, 0.85, true);
      const motion = window.frontierVisual.reduceMotion;
      const time = Date.now();
      for (const [timestamp, color, origin, target] of [
        [job.playerShot, '#87e8ff', [w * 0.29 + 26, h * 0.48], [w * 0.7, h * 0.4]],
        [job.enemyShot, '#ffad77', [w * 0.7 - 26, h * 0.4], [w * 0.29, h * 0.48]],
      ]) {
        const age = (time - timestamp) / 620;
        if (!(age >= 0 && age < 1)) continue;
        const head = motion ? 0.92 : Math.min(1, 0.18 + age * 1.02);
        const tail = motion ? 0.08 : Math.max(0, head - 0.27);
        const dx = target[0] - origin[0],
          dy = target[1] - origin[1];
        fx.strokeStyle = color;
        fx.lineWidth = 3;
        fx.beginPath();
        fx.moveTo(origin[0] + dx * tail, origin[1] + dy * tail);
        fx.lineTo(origin[0] + dx * head, origin[1] + dy * head);
        fx.stroke();
      }
    }
  }
  vessel(w * (stationInterior ? 0.5 : 0.29), h * (stationInterior ? 0.55 : 0.48) + Math.sin(t * 1.5) * 4, Math.min(1.25, w / 420));
  E('flightViewLabel').textContent = stationInterior ? 'Station interior · 2D view' : 'Live flight view';
  E('flightMode').textContent =
    aftermath && !(ambientCamera > 0) ? aftermath.outcome.toUpperCase() : mode;
  E('flightInfo').textContent = sys()[0] + ' / ' + s.ship + (job ? ' / ' + job.item : '');
  if (E('premiumMenu').open) {
    menu.width = flight.width;
    menu.height = flight.height;
    menuContext.drawImage(flight, 0, 0);
  }
  if (!window.frontier3D) requestAnimationFrame(drawFlight);
}
window.frontierRestartFallback = () => requestAnimationFrame(drawFlight);
requestAnimationFrame(drawFlight);

window.frontierState = () => ({
  ship: s.ship,
  loc: s.loc,
  docked: s.docked,
  system: sys()[0],
  view: tab,
  industryPage,
  visualShip: tab === 'Hangar' && s.docked ? previewShip || s.ship : s.ship,
  enemyModel: encounterTypes[battle()?.site || 0].model,
  aftermath: combatAftermath(),
  job: s.jobs.find((j) => ['travel', 'mining', 'combat', 'explore'].includes(j.type)),
});
