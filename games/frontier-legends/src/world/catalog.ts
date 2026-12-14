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
// Hand-surveyed in the painting's 1000 x 625 reference space. Keep IDs stable for saves.
const sites = [
  [[51,102],[109,120],[64,46],[120,73],[164,43]],
  [[263,119],[331,103],[212,67],[299,65],[365,54]],
  [[457,126],[394,110],[466,56],[414,70],[513,88]],
  [[565,119],[625,105],[695,54],[590,66],[738,90]],
  [[885,105],[953,138],[840,65],[782,115],[953,61]],
  [[53,161],[127,201],[88,239],[178,168],[37,217]],
  [[279,177],[353,145],[234,220],[397,224],[325,237]],
  [[451,185],[563,227],[566,168],[493,205],[457,259]],
  [[685,188],[745,221],[675,271],[774,179],[610,259]],
  [[940,196],[841,234],[909,257],[863,161],[967,283]],
  [[115,347],[208,344],[145,398],[87,321],[54,400]],
  [[301,378],[263,317],[406,349],[369,418],[322,470]],
  [[547,380],[574,301],[675,377],[605,333],[501,430]],
  [[745,390],[705,344],[778,309],[846,322],[791,442]],
  [[914,344],[948,415],[859,389],[921,464],[966,370]],
  [[125,558],[172,496],[73,507],[202,539],[57,598]],
  [[302,524],[347,575],[225,592],[384,501],[255,467]],
  [[498,523],[552,466],[570,553],[485,586],[632,596]],
  [[682,463],[766,510],[704,529],[637,501],[790,584]],
  [[894,564],[963,527],[823,517],[853,462],[939,601]],
];
export const locations = regions.flatMap(([name, biome], region) => landmarks.map((landmark, index) => ({
  id: region * 5 + index, name: name + ' ' + landmark.label, region, biome, ...landmark, jobs: regionalJobs[index][(region + 1) % 4],
  x: sites[region][index][0] * WIDTH / 1000,
  y: sites[region][index][1] * HEIGHT / 625,
})));
export const home = 58;
export type Place = (typeof locations)[number];