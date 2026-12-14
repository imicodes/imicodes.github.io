export const WIDTH = 1600;
export const HEIGHT = 1000;
export const regions = [
 ['Frostgate','snow'], ['Pine Divide','pine'], ['Runoff Ridge','rock'], ['Highwater','snow'], ['Alder Reach','pine'],
 ['Slate Crown','rock'], ['Juniper Bend','pine'], ['Bluewater','lake'], ['Willow Vale','grass'], ['Sundown Range','rock'],
 ['Copper Hills','rock'], ['Cinder Basin','grass'], ['Silver Crossing','grass'], ['Barley Flats','grass'], ['Red Bluff','canyon'],
 ['Painted Mesa','canyon'], ['Dry Wash','desert'], ['Saltbrush','desert'], ['Three Buttes','canyon'], ['Sage March','desert'],
] as const;
const landmarks = [
 { kind: 'farm', label: 'Homestead', resource: 'grain' },
 { kind: 'ranch', label: 'Stockyard', resource: 'hide' },
 { kind: 'mine', label: 'Diggings', resource: 'ore' },
 { kind: 'post', label: 'Trading Post', resource: 'supplies' },
 { kind: 'wilds', label: 'Trailhead', resource: 'timber' },
] as const;
const regionalJobs = [
  [['Harvest grain','Mend fencing','Gather seed'],['Thresh barley','Dig an irrigation ditch','Bundle hay'],
    ['Harvest cotton','Clear a field','Pick orchard fruit'],['Plant sorghum','Repair a windmill','Grade a wagon lane']],
  [['Herd cattle','Brush horses','Survey grazing'],['Drive sheep','Tend a foaling mare','Patch a corral'],
    ['Brand yearlings','Train a pack mule','Find a stray calf'],['Water the herd','Inspect tack','Trail a remuda']],
  [['Pan gravel','Sort ore','Brace tunnels'],['Mine copper','Screen tailings','Drain a shaft'],
    ['Wash silver','Map an adit','Service a mine cart'],['Quarry sandstone','Inspect a hoist','Sift gold dust']],
  [['Sort mail','Load wagon','Carry dispatch'],['Deliver freight','Weigh grain sacks','Guide a stagecoach'],
    ['Repair track','Tally rail cargo','Set switch lamps'],['Stack dry goods','Carry a bank draft','Escort a water wagon']],
  [['Scout trail','Gather kindling','Track wildlife'],['Mark a ford','Harvest pine resin','Count elk'],
    ['Survey badlands','Map cave mouths','Collect saltbush'],['Inspect a ruined cabin','Cut trail stakes','Find a spring']],
] as const;
const offsets = [[-80,-57],[64,-74],[-98,49],[54,42],[108,70]];
export const locations = regions.flatMap(([name, biome], region) => landmarks.map((landmark, index) => ({
  id: region * 5 + index, name: name + ' ' + landmark.label, region, biome, ...landmark, jobs: regionalJobs[index][(region + 1) % 4],
  x: 160 + (region % 5) * 320 + offsets[index][0] + (((region * 19 + index * 11) % 43) - 21),
  y: 125 + Math.floor(region / 5) * 250 + offsets[index][1] + (((region * 41 + index * 17) % 51) - 25),
})));
export const home = 58;
export type Place = (typeof locations)[number];