// Utility-based player decisions; no external AI service required.
export function decideActivity(p,world,random=Math.random){
 const scores={Exploring:25,Questing:world.quests?38:-100,Hunting:world.monsters?35:-100,Socialising:world.inns?24:8,Shopping:world.shops&&p.gold>=5?25:-100,Resting:world.inns?12:4};
 const preferences={Explorer:{Exploring:30},'Quest enthusiast':{Questing:35},Hunter:{Hunting:35},Social:{Socialising:35},Collector:{Shopping:25,Hunting:15}};
 for(const [k,v] of Object.entries(preferences[p.personality]||{}))scores[k]+=v;
 if(p.hp/p.maxHp<.65)scores.Resting+=65;
 if(p.mana/p.maxMana<.3)scores.Resting+=20;
 if(p.equipment?.power>=8)scores.Shopping-=20;
 if(p.segment==='Completionist')scores.Questing+=12;
 if(p.segment==='Competitive')scores.Hunting+=12;
 for(const k of Object.keys(scores)){scores[k]+=random()*18;if(k===p.activity)scores[k]-12}
 return Object.keys(scores).sort((a,b)=>scores[b]-scores[a])[0]
}
export function dungeonInterest(p,site,clock){if(p.quest||p.resting||p.hp<p.maxHp*.8||p.level<site.level||(p.dungeonCooldown||0)>clock)return -1;return (p.segment==='Hardcore'?30:p.segment==='Competitive'?25:p.segment==='Completionist'?20:5)+Math.min(20,p.level-site.level)+Math.min(15,(p.session||0)/20)}
