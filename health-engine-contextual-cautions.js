/* V5.7SC: deterministic advisory engine. No DOM, network or storage access. */
(function(root){'use strict';
const key=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const teams=['townsfolk','outsider','minion','demon'];
// Display groups are intentionally disjoint. Interaction rules below still use all tags.
// Internal mechanic slots remain stable; report order follows the agreed C1–C8.
const defs=[
 ['C2','Misinformation',['Drunkenness','Poisoning','Misinformation','Misregistration']],
 ['C1','Town information',['YSK','Ongoing Info','Once Per Game Info']],
 ['C4','Self-confirmation',['Self-confirming roles']],
 ['C5','Outsider manipulation',['Outsider Manipulation']],
 ['C8','Script lethality',['Demon kills (+Minion kills)','Additional deaths (day)','Additional deaths (night)']],
 ['C3','Protection/survival',['Protection','Execution Survival','Resurrection','Ability Block']],
 ['C7','Demon ambiguity',[]],
 ['C6','Evil team growth',['Additional evil at setup','Potential evil recruitment']]
];
// All numerical thresholds are here. Inclusive upper limits; null means no upper limit.
// For banded metrics, values beyond the last finite band are High unless a caution applies.
const thresholds=Object.freeze({
 town:{total:{min:4,max:12,low:5,medium:10},ysk:{min:1,max:4,low:1,medium:3},firstNightCompensation:2,ongoing:{min:3,max:7,low:3,medium:6},opg:{low:2,medium:4}},
 misinformation:{total:{min:3,max:10,low:3,medium:6},emptyCaution:2},
 survival:{low:3,medium:7},
 confirmation:{caution:3},
 outsider:{min:1,max:3,passedMax:2},
 growth:{caution:2},
 death:{nightKills:{low:1,medium:2},minionMedium:2,additionalDay:{low:1,medium:3},additionalNight:{low:1,medium:3},limitedProtection:2},
 jinxCaution:4
});
const band=(n,b)=>n<=b.low?'Low':n<=b.medium?'Medium':'High';
const outOfRange=(n,b)=>(b.min!=null&&n<b.min)||(b.max!=null&&n>b.max);
const ordered=xs=>[...xs].sort((a,b)=>a.id.localeCompare(b.id));
const source=root.SSS_HEALTH_KEYWORDS||[];const db=new Map(source.map(r=>[key(r.name),r]));
const tag=(r,t)=>r.tags.includes(t);const any=(r,ts)=>ts.some(t=>tag(r,t));
const good=r=>['townsfolk','outsider'].includes(r.team);const evil=r=>['minion','demon'].includes(r.team);
const ids=(rows,list)=>rows.filter(r=>matches(r,list));
const directDisruption=['poisoner','widow','xaan','nodashii','pukka','vigormortis','lleech','vortox','wizard'];
// Reviewed official ongoing information roles able to obtain information on night one.
// An asterisk excludes first-night use. Waking alone does not establish information;
// indirect/variable roles such as Amnesiac and Preacher are not presumed to qualify.
const firstNightOngoing=['balloonist','chambermaid','dreamer','empath','fortuneteller','general','highpriestess','mathematician','snakecharmer','villageidiot'];
const getsFirstNightInfo=r=>r.team==='townsfolk'&&tag(r,'Ongoing Info')&&(r.custom?r.mechanics?.firstNightInfo==='yes':firstNightOngoing.includes(r.k)&&!(/each night\s*\*/i.test(r.ability||'')));
// Explicit timing/recipient metadata: tags alone do not establish these properties.
// The range is a nominal single-night potential, not a prediction or a simulation.
// + denotes a variable upper bound, not a fixed cap. Legion has no regular Minions.
const killProfiles=Object.freeze({imp:[1,false],zombuul:[1,false],pukka:[1,false],shabaloth:[2,false],po:[3,false],fanggu:[1,false],vigormortis:[1,false],nodashii:[1,false],vortox:[1,false],alhadikhia:[3,false],kazali:[1,false],legion:[1,true],leviathan:[0,false],lilmonsta:[1,false],lleech:[1,false],lordoftyphon:[1,false],ojo:[1,false],riot:[0,false],yaggababble:[3,true]});
const minionKills=Object.freeze({assassin:1,godfather:1});
// Phase-specific effects are distinct from the evil night-kill profile.
const extraDay=['slayer','golem','boomdandy','harpy','psychopath','witch','riot','tinker'];
const otherNight=['acrobat','grandmother','gambler','gossip','moonchild','tinker','harpy'];
// Lycanthrope's kill replaces, rather than adds to, the Demon's kill. It is
// not an extra death source and is not part of the evil kill range.
const extraNight=[...otherNight,...Object.keys(minionKills)];
const parseKills=v=>v==='Variable'?[0,true]:[Math.max(0,parseInt(v,10)||0),String(v).endsWith('+')];
const profile=r=>r.custom?parseKills(r.mechanics?.nightKills):killProfiles[r.k];
const minionProfile=r=>r.custom?(!tag(r,'Night Kill')||r.mechanics?.replacesDemonKill==='yes'?[0,false]:parseKills(r.mechanics?.nightKills)):[minionKills[r.k]||0,false];
const extraPhase=(r,phase)=>tag(r,'Extra Deaths')&&['both',phase].includes(r.mechanics?.extraTiming)&&r.mechanics?.extraCount!=='0';
const customDay=r=>tag(r,'Day Kills')&&r.mechanics?.dayKills!=='0'||extraPhase(r,'day');
const customOtherNight=r=>extraPhase(r,'night')||r.team!=='demon'&&r.team!=='minion'&&tag(r,'Night Kill')&&r.mechanics?.replacesDemonKill!=='yes'&&r.mechanics?.nightKills!=='0';
function deathMetric(rows){
 const demons=rows.filter(r=>r.team==='demon'&&profile(r));const options=demons.map(profile);
 const variable=options.some(x=>x[1]);const demonMax=Math.max(0,...options.map(x=>x[0]));
 const minions=rows.filter(r=>r.team==='minion'&&minionProfile(r).some(Boolean));
 const eligible=demons.some(r=>r.k!=='legion')?minions:[];
 const bonus=eligible.reduce((sum,r)=>sum+minionProfile(r)[0],0),bonusVariable=eligible.some(r=>minionProfile(r)[1]);
 const killingDemons=demons.filter(r=>profile(r).some(Boolean));
 const day=ids(rows,extraDay),night=ids(rows,otherNight);
 const range={label:'Demon kills (+Minion kills)',count:demonMax+bonus,kind:'killRange',demonMax,variable,bonus,bonusVariable,characters:[...names(killingDemons),...eligible.sort((a,b)=>a.name.localeCompare(b.name)).map(r=>r.name+' (+'+minionProfile(r)[0]+(minionProfile(r)[1]?'+':'')+')')],uncertain:variable||bonusVariable};
 return {count:demonMax,kind:'killRange',bonus,variable,details:[range,detail('Additional deaths (day)',day),detail('Additional deaths (night)',night)]};
}
const nightPrevention=['monk','soldier','mayor','innkeeper','tealady','sailor','fool','exorcist','courtier','preacher','minstrel','goon','princess','lycanthrope','poisoner','widow','xaan','pukka'];
const noNight=['leviathan','riot'];const variableNight=['po','zombuul','pukka','yaggababble','legion','lilmonsta','alhadikhia'];
const announced=['leviathan','riot','alhadikhia'];
// C8 measures actual potential increases or influence, not generic voting or
// alignment-change tags. Conditional effects are potential, not guaranteed.
const setupEvil=['bountyhunter','legion','lordoftyphon'];
const recruit=['cultleader','goon','ogre','mezepheles','fanggu'];
function matches(r,ls){if(!r.custom)return ls.includes(r.k);const m=r.mechanics||{};
 if(ls===directDisruption)return m.evilControl==='yes';
 if(ls===nightPrevention)return r.team!=='demon'&&m.preventsNightDeath==='yes';
 if(ls===noNight)return r.team==='demon'&&m.nightKills==='0';
 if(ls===variableNight)return r.team==='demon'&&m.deathless==='yes';
 if(ls===announced)return m.announced==='yes';
 if(ls===setupEvil)return ['setup','both'].includes(m.evilGrowth);
 if(ls===recruit)return ['during','both'].includes(m.evilGrowth);
 if(ls===extraDay)return customDay(r);
 if(ls===otherNight)return customOtherNight(r);
 if(ls===extraNight)return customOtherNight(r)||r.team==='minion'&&minionProfile(r).some(Boolean);
 return false;
}
const allowedTags=new Set([...source.flatMap(r=>r.tags),'Modifies Setup']);
function reviewedHomebrew(raw){if(raw.custom&&raw.sssHealth?.mechanics?.versionF==='1')return !!root.VersionFData.resolve(raw,[]);const h=raw.sssHealth,m=h?.mechanics,t=h?.tags;if(!raw.custom||h?.schema!==1||h.team!==raw.team||h.complete!==true||h.ability!==raw.ability||!Array.isArray(t)||t.some(x=>!allowedTags.has(x))||!m||typeof m!=='object')return false;
 const has=k=>t.includes(k),any=ks=>ks.some(has),yesNo=k=>['yes','no'].includes(m[k]),kills=k=>['0','1','1+','2','3','3+','4','5','Variable'].includes(m[k]);
 if((raw.team==='demon'||has('Night Kill')||has('Multi Kill'))&&!kills('nightKills'))return false;
 if(has('Day Kills')&&!kills('dayKills'))return false;
 if(has('Extra Deaths')&&(!['day','night','both'].includes(m.extraTiming)||!kills('extraCount')))return false;
 if(has('Night Kill')&&raw.team!=='demon'&&!yesNo('replacesDemonKill'))return false;
 if(has('Ongoing Info')&&raw.team==='townsfolk'&&!yesNo('firstNightInfo'))return false;
 if((any(['Alignment Change','Adds Character','Character Change','Demon Swapping','Outsider Manipulation'])||raw.team==='demon')&&!['none','setup','during','both'].includes(m.evilGrowth))return false;
 if(has('Execution Survival')&&!['good','evil','both'].includes(m.survival))return false;
 if((any(['Poisoning','Drunkenness','Misinformation','Misregistration'])||raw.team==='minion'&&has('Storyteller Involvement'))&&!yesNo('evilControl'))return false;
 if(raw.team!=='demon'&&any(['Protection','Ability Block','Drunkenness','Poisoning','Execution Survival','Night Kill','Bouncing'])&&!yesNo('preventsNightDeath'))return false;
 if(raw.team==='demon'&&(!yesNo('deathless')||!yesNo('announced')))return false;
 return true;
}
const names=rows=>rows.map(r=>r.name||r.id).sort((a,b)=>a.localeCompare(b,'en'));
const list=xs=>{const a=[...new Set(xs)];return a.length<2?(a[0]||'none'):a.length===2?a.join(' and '):a.slice(0,-1).join(', ')+' and '+a.at(-1);};
const subjects=xs=>list(names(xs));
const detail=(label,rows)=>({label,count:rows.length,characters:names(rows)});
// Use the same conservative recipient check for C3 and the C6 caution.
// An ability can enable evil survival even when its owner is good (e.g. Tea Lady + Spy).
function alignmentConfirmingSurvival(rows){
 const has=k=>rows.some(r=>r.k===k);
 const evilCanSurvive=rows.some(r=>r.custom?tag(r,'Execution Survival')&&['evil','both'].includes(r.mechanics?.survival):evil(r)&&tag(r,'Execution Survival'))||['devilsadvocate','psychopath','lleech','vizier','bountyhunter','mezepheles','pithag','boffin','barber'].some(has)||((has('tealady')||has('pacifist'))&&has('spy'));
 return evilCanSurvive?[]:rows.filter(r=>good(r)&&tag(r,'Execution Survival')&&(!r.custom||r.mechanics?.survival==='good'));
}
function metric(rows,i,coverageKnown=true){
 if(i===4)return deathMetric(rows);
 // Count simultaneous setup sources, not alternative Demon choices. All names remain visible.
 if(i===3){const modifiers=rows.filter(r=>tag(r,'Outsider Manipulation')||r.custom&&sc2Setup(r,'outsider')!==0&&sc2Setup(r,'outsider')!==null);const demonSources=modifiers.filter(r=>r.team==='demon').length;return {count:modifiers.length-demonSources+Math.min(1,demonSources),details:[detail('Outsider Manipulation',modifiers)],alternativeDemons:demonSources>1};}
 if(i===2){const conditional=new Set((coverageKnown?alignmentConfirmingSurvival(rows):[]).map(r=>r.k));const roles=rows.filter(r=>good(r)&&(tag(r,'Self-confirming')||conditional.has(r.k)));return {count:roles.length,details:[detail('Self-confirming roles',roles)]};}
 if(i===7){const setup=ids(rows,setupEvil),recruitment=ids(rows,recruit);return {count:new Set([...setup,...recruitment].map(r=>r.k)).size,details:[detail(defs[i][2][0],setup),detail(defs[i][2][1],recruitment)]};}
 const ts=defs[i][2];const scope=i===0?rows.filter(r=>r.k!=='magician'):i===1?rows.filter(r=>r.team==='townsfolk'):i===6?rows.filter(r=>r.team==='demon'):rows;
 const main=i===2?scope.filter(r=>good(r)&&tag(r,'Self-confirming')):i===6?scope:scope.filter(r=>any(r,ts));
 return {count:main.length,details:ts.map(t=>detail(t,(i===2&&t==='Self-confirming'?scope.filter(good):scope).filter(r=>tag(r,t))))};
}
const editions=['Trouble Brewing','Bad Moon Rising','Sects & Violets'];
const benchmarks=defs.map((_,i)=>{const counts=editions.map(e=>metric(source.filter(r=>r.edition===e).map(r=>({...r,k:key(r.name)})),i).count);return {counts,min:Math.min(...counts),max:Math.max(...counts),mean:counts.reduce((a,b)=>a+b,0)/3};});

// SC2 metadata is optional on legacy reviewed Homebrew. Never silently interpret a missing answer as zero.
const sc2Types=['townsfolk','outsider','minion','demon'];
const setupValue=v=>v==='Variable'||/^[+-]?[0-5]$/.test(String(v??''));
function sc2Missing(r){if(r.mechanics?.versionF==='1')return [];const m=r.mechanics||{},missing=[];
 if(['minion','demon'].includes(r.team)&&!['Quiet','Medium','Loud'].includes(m.visibility))missing.push('visibility');
 if((tag(r,'Extra Deaths')||r.team!=='demon'&&tag(r,'Night Kill')&&m.replacesDemonKill!=='yes')&&!['once','recurring'].includes(m.extraFrequency))missing.push('extraFrequency');
 if(r.team==='demon'&&m.nightKills!=='0'&&!['recurring','conditional','once'].includes(m.nightPattern))missing.push('nightPattern');
 if(tag(r,'Outsider Manipulation')&&!setupValue(m.setupOutsider))missing.push('setupOutsider');
 if(tag(r,'Modifies Setup')||r.setup)for(const t of sc2Types){const k='setup'+t[0].toUpperCase()+t.slice(1);if(!setupValue(m[k]))missing.push(k);}
 return [...new Set(missing)];}
function sc2Setup(r,t){if(!r.custom)return r.sc2?.setupModifiers?.[t]??0;const relevant=tag(r,'Modifies Setup')||r.setup||t==='outsider'&&tag(r,'Outsider Manipulation');if(!relevant)return 0;const v=r.mechanics?.['setup'+t[0].toUpperCase()+t.slice(1)];return v==='Variable'?v:setupValue(v)?Number(v):null;}
function sc2Recommend(input,rows,predicate,officialCount=0){const picked=new Set(rows.map(r=>key(r.id||r.name))),pickedNames=new Set(rows.map(r=>key(r.name)));const found=(input.creations||[]).filter(r=>reviewedHomebrew(r)&&!picked.has(key(r.id||r.name))&&!pickedNames.has(key(r.name))).map(r=>({...r,tags:r.sssHealth.tags,mechanics:r.sssHealth.mechanics})).filter(predicate).sort((a,b)=>a.name.localeCompare(b.name));const options=[...new Set(found.map(r=>r.name))].slice(0,Math.max(0,3-officialCount));return options.length?' Alternatively, consider using your '+list(options)+' from My Creations.':'';}
function sc2Source(r){if(r.team==='demon')return null;const m=r.custom?r.mechanics:r.sc2;const additional=tag(r,'Extra Deaths')&&['night','both'].includes(m?.extraTiming);const direct=r.custom&&tag(r,'Night Kill')&&m?.replacesDemonKill!=='yes';if(!additional&&!direct||!['once','recurring'].includes(m?.extraFrequency))return null;
 const parts=[];if(additional)parts.push(parseKills(m.extraCount));if(direct)parts.push(parseKills(m.nightKills));
 const n=parts.reduce((sum,p)=>sum+p[0],0),variable=parts.some(p=>p[1]);if(!n&&!variable)return null;
 return {r,n,variable,recurring:m.extraFrequency==='recurring',conditional:r.k==='godfather'||r.k==='harpy'};
}
function sc2Capacity(d){const p=d.custom?{max:d.mechanics?.nightKills,pattern:d.mechanics?.nightPattern}:d.sc2?.demonProfile; if(!p)return null;const [n,variable]=parseKills(p.max);return {n,variable,pattern:p.pattern};}
const sc2Max=(xs,n)=>xs.sort((a,b)=>b-a).slice(0,Math.max(0,n)).reduce((a,b)=>a+b,0);
const sc2Fixed=v=>typeof v==='number'?v:0;
function sc2Pair(input,a,b){return (input.jinxPairs||[]).find(j=>[key(j.a),key(j.b)].includes(a)&&[key(j.a),key(j.b)].includes(b));}
function sc2Incompatible(input,a,b){return /cannot (?:both be|be) in play (?:together|at the same time)|only one of (?:them|these characters|the two) can be in play/i.test(sc2Pair(input,a.k,b.k)?.reason||'');}
function sc2CanCopy(input,r){return !/cannot (?:have|gain)|can't (?:have|gain)|not (?:have|gain)/i.test(sc2Pair(input,'alchemist',r.k)?.reason||'');}
// Compute compatible maximums per Demon. Only relevant positive/negative setup modifiers
// need to be enumerated; ordinary Minions fill remaining slots. Bounded DP retains the
// best Outsider contribution for every selected count and Minion-count delta.
function sc2SetupWorld(d,nonD,teensy=false,input={},sentinel=false){
 const base=teensy?1:3,obase=teensy?1:2;
 const others=nonD.filter(r=>r.team!=='minion'&&!sc2Incompatible(input,d,r));
 const minions=nonD.filter(r=>r.team==='minion'&&!sc2Incompatible(input,d,r));
 const alchemist=others.find(r=>r.k==='alchemist');
 const goodM=others.reduce((n,r)=>n+Math.max(0,sc2Fixed(sc2Setup(r,'minion'))),0);
 const goodO=others.reduce((n,r)=>n+Math.max(0,sc2Fixed(sc2Setup(r,'outsider'))),0);
 const bM=Math.max(0,base+sc2Fixed(sc2Setup(d,'minion'))+goodM),bO=obase+sc2Fixed(sc2Setup(d,'outsider'))+goodO+(sentinel?1:0);
 const mods=minions.filter(r=>sc2Fixed(sc2Setup(r,'minion'))!==0||sc2Fixed(sc2Setup(r,'outsider'))!==0);
 const copies=[null,...(alchemist?mods.filter(r=>sc2CanCopy(input,r)):[])];
 let maxM=0,bestO=-Infinity,bestNames=[],minionNames=[];
 for(const copy of copies){const cm=copy?Math.max(0,sc2Fixed(sc2Setup(copy,'minion'))):0,co=copy?Math.max(0,sc2Fixed(sc2Setup(copy,'outsider'))):0;
  // In ordinary scripts there are very few setup modifiers. For unusually large
  // homebrew rosters, DP keeps the largest Outsider adjustment per count/delta.
  let states=new Map([['0,0',{n:0,m:0,o:0,chosen:[]}]]);
  for(const r of mods){const next=new Map(states);for(const st of states.values()){if(st.n>=15||st.chosen.some(q=>sc2Incompatible(input,r,q)))continue;const x={n:st.n+1,m:st.m+sc2Fixed(sc2Setup(r,'minion')),o:st.o+sc2Fixed(sc2Setup(r,'outsider')),chosen:[...st.chosen,r]};const k=x.n+','+x.m;const prev=next.get(k);if(!prev||prev.o<x.o)next.set(k,x);}states=next;}
  for(const st of states.values()){const reqM=Math.max(0,Math.min(15,bM+cm+st.m));if(st.n>reqM)continue;if(reqM>maxM){maxM=reqM;minionNames=[...others.filter(r=>sc2Fixed(sc2Setup(r,'minion'))>0),...st.chosen.filter(r=>sc2Fixed(sc2Setup(r,'minion'))>0)].map(r=>r.name);if(sc2Fixed(sc2Setup(d,'minion'))>0)minionNames.push(d.name);if(copy&&cm>0)minionNames.push('Alchemist ('+copy.name+')');}const reqO=Math.max(0,Math.min(15,bO+co+st.o));if(reqO>bestO){bestO=reqO;bestNames=[...others.filter(r=>sc2Fixed(sc2Setup(r,'outsider'))>0),...st.chosen.filter(r=>sc2Fixed(sc2Setup(r,'outsider'))>0)].map(r=>r.name);if(sc2Fixed(sc2Setup(d,'outsider'))>0)bestNames.push(d.name);if(copy&&co>0)bestNames.push('Alchemist ('+copy.name+')');if(sentinel)bestNames.push('Sentinel');}}
 }
 return {d,minions:maxM,outsiders:Math.max(0,bestO),names:bestNames,minionNames};
}
function sc2Slots(d,teensy=false,nonD=[],input={}){return sc2SetupWorld(d,nonD,teensy,input).minions;}
// Bounds are conservative possible capacities, not a game simulation. For alternate worlds, never sum alternate Demons.
function sc2Ambiguity(demons,nonD,notice,teensy=false,input={}){const secret=demons.filter(r=>!matches(r,announced)&&r.sc2?.visibility!=='Loud'&&r.mechanics?.visibility!=='Loud');if(secret.length<2)return;const ps=secret.map(d=>({d,p:sc2Capacity(d)}));if(ps.some(x=>!x.p))return;
 const all=nonD.map(sc2Source).filter(Boolean);
 const maxNative=Math.max(1,...ps.filter(x=>!x.p.variable&&x.p.pattern!=='imitation').map(x=>x.p.n));
 for(const {d,p} of ps){if(p.variable||p.n<=1||p.pattern==='imitation')continue;const others=ps.filter(x=>x.d!==d);const covered=others.some(({d:a,p:q})=>{if(q.pattern==='legion')return true;if(q.variable)return true;const sources=all.filter(x=>!sc2Incompatible(input,a,x.r));if(sources.some(x=>x.variable))return true;const max=q.pattern==='imitation'?maxNative:q.n;return max+sources.filter(x=>x.r.team!=='minion').reduce((n,x)=>n+x.n,0)+sc2Max(sources.filter(x=>x.r.team==='minion').map(x=>x.n),sc2Slots(a,teensy,nonD,input))>=p.n;});if(!covered){const word=({2:'Two',3:'Three',4:'Four',5:'Five'})[p.n]||String(p.n);notice(d.name+' — Potential Demon Identification',`${word} deaths in a single night may reveal ${d.name} as the Demon.`, 'Consider including other characters capable of causing enough additional nighttime deaths to disguise this.');}}
}
function sc2Checks({input,rows,known,kd,demons,nonD,soloLegion,teamCounts,teensy,fabled,coverageKnown,metaGaps,add}){
 const gap=prefix=>metaGaps.some(g=>g.fields.some(f=>f.startsWith(prefix)));
 const advise=(cat,title,msg,sug='')=>add(cat,title,msg,sug,'advisory',[],true);
 if(!soloLegion&&kd.some(d=>d.k==='legion')&&demons.length>1)advise('C7','Legion — Minion Visibility Warning',"If a Minion's ability is publicly confirmed during play, it may rule out Legion as the Demon. Consider how easily the selected Minions could reveal their presence.");
 const loud=kd.filter(r=>(r.custom?r.mechanics?.visibility:r.sc2?.visibility)==='Loud');
 if(loud.length){const mixed=kd.some(r=>['Quiet','Medium'].includes(r.custom?r.mechanics?.visibility:r.sc2?.visibility));advise('C7','Demon visibility',`${subjects(loud)} ${loud.length===1?'publicly reveals its presence':'publicly reveal their presence'} during play.${mixed?' This can make it easier to determine which Demon is in play. If this is intentional, no changes are necessary.':' This is a distinctive design choice, not a compatibility problem.'}`,mixed?'Otherwise, consider replacing '+(loud.length===1?'it':'them')+' with a quieter Demon to preserve the mystery.':'');}
 const worlds=kd.filter(d=>d.k!=='legion');
 if(!soloLegion&&worlds.length&&!gap('setup')&&coverageKnown){
  const setupRows=nonD.filter(r=>r.k!=='huntsman'||rows.some(x=>x.k==='damsel'));
  const scenarios=worlds.map(d=>sc2SetupWorld(d,setupRows,teensy,input,fabled.has('sentinel')));
  const minReq=Math.max(...scenarios.map(x=>x.minions));const modifiers=[...new Set(scenarios.filter(x=>x.minions>(teensy?1:3)).flatMap(x=>x.minionNames))];const missing=minReq-teamCounts.minion;
  const varMin=known.filter(r=>sc2Setup(r,'minion')==='Variable');const minNote=varMin.length?' '+subjects(varMin)+' '+(varMin.length===1?'has a variable Minion count and is':'have variable Minion counts and are')+' excluded from this calculation.':'';
  if(missing>0)add('C5','Minion shortage',`Your script could require ${minReq} Minions${modifiers.length?' with '+list(modifiers):''}, but only ${teamCounts.minion} ${teamCounts.minion===1?'is':'are'} available.${minNote}`,`Consider adding ${missing} more Minion${missing===1?'':'s'}.`,'warning');
  else if(missing===0&&modifiers.length)advise('C5','Limited Minion Variety',`With ${list(modifiers)}, all ${minReq} Minions may be in play.${minNote}`,`Consider adding another Minion.`);
  const variable=known.filter(r=>sc2Setup(r,'outsider')==='Variable');const variableNote=variable.length?' '+subjects(variable)+' '+(variable.length===1?'has a variable Outsider count and is':'have variable Outsider counts and are')+' excluded from this calculation.':'';
  const maxWorld=scenarios.sort((a,b)=>b.outsiders-a.outsiders)[0];const shortage=maxWorld.outsiders-teamCounts.outsider;
  if(shortage>0)add('C5','Outsider shortage',`${maxWorld.names.length?list(maxWorld.names)+' may require':'Your script could require'} ${maxWorld.outsiders} Outsider${maxWorld.outsiders===1?'':'s'}, but only ${teamCounts.outsider} ${teamCounts.outsider===1?'is':'are'} available.${variableNote}`,`Consider adding ${shortage} Outsider${shortage===1?'':'s'}.`,'warning');
  else if(shortage===0&&maxWorld.outsiders>0&&!known.some(r=>r.team==='outsider'&&(['drunk','lunatic'].includes(r.k)||r.custom&&tag(r,'Mistaken Identity'))))advise('C5','Limited Outsider Variety',`${maxWorld.outsiders===1?'The only Outsider':`All ${maxWorld.outsiders} Outsiders`} could be in play, limiting evil bluffing opportunities.${variableNote}`,'Consider adding another Outsider.');
 }
 if(!coverageKnown)return;
 const res=known.filter(r=>tag(r,'Resurrection')),goodRes=res.filter(good),evilRes=res.filter(evil);
 if(goodRes.length&&!evilRes.length){const sug='Consider adding the Shabaloth.'+sc2Recommend(input,rows,r=>evil(r)&&tag(r,'Resurrection'),1);advise('C4',goodRes.length===1?'Potential Character Confirmation':'Potential Alignment Confirmation',goodRes.length===1?`${goodRes[0].name} is the only resurrection source, making them easier to confirm.`:'Only good characters can resurrect, potentially confirming their alignment.',sug);}
 if(!gap('extraFrequency')&&!gap('nightPattern')&&kd.length){
  const src=nonD.map(sc2Source).filter(Boolean),goodSrc=src.filter(x=>good(x.r));
  if(goodSrc.length){const evilSrc=src.filter(x=>evil(x.r));
   const cover=kd.map(d=>{
    const own=goodSrc.filter(x=>!sc2Incompatible(input,d,x.r));const gmax=own.reduce((n,x)=>n+x.n,0),grec=own.filter(x=>x.recurring).reduce((n,x)=>n+x.n,0);
    if(!own.length)return {any:false,full:true};
    // Good additional deaths may be explained by another Demon, but never count
    // the normal kills of the same Demon as independent additional deaths.
    const current=sc2Capacity(d);const normal=current?.pattern==='charge'?1:current?.n||0;
    const alternatives=kd.map(a=>{const ap=sc2Capacity(a);const es=a.k==='legion'?[]:evilSrc.filter(x=>!sc2Incompatible(input,a,x.r));const slot=sc2Slots(a,teensy,nonD,input);
     const m=es.filter(x=>x.r.team==='minion'),o=es.filter(x=>x.r.team!=='minion');const amount=sc2Max(m.map(x=>x.n),slot)+o.reduce((n,x)=>n+x.n,0);
     const recurring=es.filter(x=>x.recurring&&!x.conditional);const sustained=sc2Max(recurring.filter(x=>x.r.team==='minion').map(x=>x.n),slot)+recurring.filter(x=>x.r.team!=='minion').reduce((n,x)=>n+x.n,0);
     const clean=es.filter(x=>!x.conditional);const unconditional=sc2Max(clean.filter(x=>x.r.team==='minion').map(x=>x.n),slot)+clean.filter(x=>x.r.team!=='minion').reduce((n,x)=>n+x.n,0);
     const extra=a===d?0:Math.max(0,(ap?.n||0)-normal),recurringExtra=ap?.pattern==='recurring'?extra:0;const variable=a!==d&&(ap?.variable||ap?.pattern==='imitation');
     return {any:amount+extra>0||variable||es.some(x=>x.variable),full:!own.some(x=>x.variable)&&amount+extra>=gmax&&sustained+recurringExtra>=grec&&unconditional+extra>=gmax};
    });return {any:alternatives.some(x=>x.any),full:alternatives.some(x=>x.full)};
   });if(cover.some(x=>!x.full)){const some=cover.some(x=>x.any);add('C8','Extra nighttime deaths — '+(some?'Limited evil cover':'Good confirmation'),some?'Evil has some alternative explanations for extra nighttime deaths, but the frequency or capacity may not match good-caused deaths.':'Extra nighttime deaths may confirm good character claims.','Consider adding evil characters that can also cause additional nighttime deaths.',some?'caution':'warning',['C4']);}
  }
 }
}
function sc2Consolidate(notes,cats){const titles=['Low information disruption','Limited misinformation variety','No clear evil-controlled disruption'];const group=notes.filter(n=>titles.includes(n.title));if(group.length<2)return;const first=group[0],ids=new Set(group.map(n=>n.id)),rules=group.map(n=>n.title);const low=rules.includes(titles[0]),variety=rules.includes(titles[1]),control=rules.includes(titles[2]);first.title='Insufficient Misinformation';first.message=[low?'Good information may be too reliable because there are too few disruption sources.':'',variety?'The range of misinformation mechanics is limited.':'',control?'No recognised Minion or Demon gives evil direct control over information disruption.':''].filter(Boolean).join(' ');first.suggestion=control?'Consider adding an evil-controlled source of drunkenness, poisoning or misregistration'+(variety?' and increasing the variety of disruption.':'.'):'Consider adding a wider variety of drunkenness, poisoning or misregistration sources.';first.mergedRules=rules;for(let i=notes.length-1;i>=0;i--)if(notes[i]!==first&&ids.has(notes[i].id))notes.splice(i,1);for(const c of cats){if(ids.has(c.noticeId))c.noticeId=first.id;for(const d of c.details)if(ids.has(d.noticeId))d.noticeId=first.id;}}

function evaluate(input={}){
 const rows=[],unknown=[],seen=new Set(),fabled=new Set();
 for(const raw of input.roles||[]){if(!raw)continue;const k=key(raw.id||raw.name),n=key(raw.name);if(raw.team==='fabled'||raw.team==='loric'){if(!raw.custom)fabled.add(k);continue;}if(!teams.includes(raw.team))continue;if(seen.has(k))continue;seen.add(k);
 const entry=db.get(k)||(!raw.custom?db.get(n):null);const inherited=raw.inheritedOfficialKey&&raw.sssHealth?.inheritedOfficial&&raw.sssHealth.complete===true&&raw.sssHealth.ability===raw.ability&&raw.sssHealth.team===raw.team?db.get(key(raw.inheritedOfficialKey)):null;
 // UI passes an inherited key only after matching the official ability, category,
 // setup and tags. Keep the actual homebrew ID for distinct selected identities.
 if(inherited&&inherited.team===raw.team&&Array.isArray(raw.sssHealth.tags)&&JSON.stringify([...new Set(raw.sssHealth.tags)].sort())===JSON.stringify([...new Set(inherited.tags)].sort())){rows.push({...raw,custom:false,k:key(inherited.name),tags:inherited.tags,sc2:inherited.sc2||{},known:true});}else if(reviewedHomebrew(raw)){const m=raw.sssHealth.mechanics;rows.push({...raw,k:'custom:'+k,tags:[...new Set(raw.sssHealth.tags)],mechanics:m,known:true});}else if(raw.custom||!entry||entry.team!==raw.team){unknown.push(raw.name||raw.id);rows.push({...raw,k,tags:[],known:false});}else rows.push({...raw,k:key(entry.name),tags:entry.tags,sc2:entry.sc2||{},known:true});}
 const actualKnown=rows.filter(r=>r.known),demons=rows.filter(r=>r.team==='demon'),kd=demons.filter(r=>r.known),soloLegion=demons.length===1&&kd[0]?.k==='legion',known=soloLegion?actualKnown.filter(r=>r.team!=='minion'):actualKnown,town=known.filter(r=>r.team==='townsfolk'),nonD=known.filter(r=>r.team!=='demon');
 const has=k=>known.some(r=>r.k===k), allHas=k=>rows.some(r=>r.k===k), hasAny=ks=>known.some(r=>matches(r,ks));
 const complete=rows.filter(r=>r.team==='townsfolk').length>=13&&rows.filter(r=>r.team==='outsider').length>=4&&rows.filter(r=>r.team==='minion').length>=4&&demons.length>=1;
 const teamCounts=Object.fromEntries(teams.map(t=>[t,rows.filter(r=>r.team===t).length]));
 const teensy=teamCounts.townsfolk===6&&teamCounts.outsider===2&&teamCounts.minion===2&&[1,2].includes(teamCounts.demon);
 const format=teensy?'teensyville':complete?'standard':'custom';
 const coverageKnown=!rows.some(r=>!r.known&&(!soloLegion||r.team!=='minion'))&&!input.unresolvedCount&&!input.customRules;
 const metaGaps=known.filter(r=>r.custom&&sc2Missing(r).length).map(r=>({name:r.name,fields:sc2Missing(r)}));
 const partial=!coverageKnown;
 const notes=[];const add=(cat,title,message,suggestion='',severity='caution',related=[],noPenalty=false)=>notes.push({id:'sc-notice-'+(notes.length+1),cat,related,title,message,suggestion,severity,noPenalty});
 const cats=defs.map(([id,name],i)=>({id,name,...metric(known,i,coverageKnown),reference:benchmarks[i],status:'Passed',tone:'good'}));
 cats[4].details[0].incomplete=demons.length!==kd.length||!soloLegion&&rows.some(r=>r.team==='minion'&&!r.known);
 // Demon count represents the actual selected roster, even when some abilities are unclassified.
 cats[6].count=demons.length;cats[6].characters=names(demons);
 function caution(i,title,message,suggestion,related=[]){add(defs[i][0],title,message,suggestion,'caution',related);}
 const count=i=>cats[i].count, sufficientlyKnown=coverageKnown;
 // Descriptive bands are independent of cautions. A genuine finding takes priority.
 cats[0].status=band(count(0),thresholds.misinformation.total);
 cats[1].status=band(count(1),thresholds.town.total);
 cats[2].status=count(2)===0?'None':count(2)===1?'Low':'High';
 cats[3].status=count(3)>thresholds.outsider.passedMax?'High':'Passed';
 if(fabled.has('sentinel')){cats[3].sentinel=true;cats[3].details[0].sentinel=true;if(count(3)===0)cats[3].status='Passed (Sentinel)';}
 cats[5].status=band(count(5),thresholds.survival);
 cats[7].status=count(7)===0?'None':count(7)===1?'Medium':'High';
 const [kill,day,night]=cats[4].details;
 const demonBand=band(kill.demonMax,thresholds.death.nightKills);
 const lethality=demonBand==='Low'&&kill.bonus>=thresholds.death.minionMedium?'Medium':demonBand;
 const deathBands=[lethality,band(day.count,thresholds.death.additionalDay),band(night.count,thresholds.death.additionalNight)];
 // Additional death counts are descriptive only. Retain the wider risk check below.
 cats[4].status=known.some(r=>r.custom&&(r.mechanics?.nightKills==='Variable')&&['minion','demon'].includes(r.team))?'Variable':lethality;
 const highDeathRisk=band(kill.count,thresholds.death.nightKills)==='High'||deathBands.slice(1).includes('High');
 cats[4].details.forEach((d,i)=>{d.status=deathBands[i];d.tone='good';});
 const townBands=[thresholds.town.ysk,thresholds.town.ongoing,thresholds.town.opg];
 cats[1].details.forEach((d,i)=>{d.status=i===2&&d.count===0?'None':band(d.count,townBands[i]);d.tone='good';});
 // Apply the agreed ranges to recognised rosters, including non-standard sizes.
 if(sufficientlyKnown){
  const mis=thresholds.misinformation.total;
  const misNames=[...new Set(cats[0].details.flatMap(d=>d.characters))].sort();
  const emptyTypes=cats[0].details.filter(d=>d.count===0).map(d=>d.label.toLowerCase());
  const selfNames=cats[2].details[0].characters;
  const outsiderNames=cats[3].details[0].characters;
  const growthNames=[...new Set(cats[7].details.flatMap(d=>d.characters))].sort();
  if(count(0)<mis.min)caution(0,'Low information disruption',`${misNames.length?`Only ${list(misNames)} ${misNames.length===1?'is a recognised source':'are recognised sources'} of information disruption`:'No recognised sources of information disruption are present'} (${count(0)}; suggested minimum ${mis.min}). Good information may be too reliable.`,'Consider adding a source of drunkenness, poisoning or misregistration.');
  if(count(0)>mis.max)caution(0,'High information disruption',`${list(misNames)} provide ${count(0)} potential sources of information disruption (suggested maximum ${mis.max}). Good may struggle to trust its information.`,'Consider adding reliable information or reducing disruption.');
  if(cats[0].details.filter(d=>d.count===0).length>=thresholds.misinformation.emptyCaution)caution(0,'Limited misinformation variety',`No recognised sources of ${list(emptyTypes)} are present. Evil may struggle to build believable alternative worlds.`,'Consider adding a different type of information disruption.');
  if(!hasAny(directDisruption))caution(0,'No clear evil-controlled disruption',`No recognised Minion or Demon lets evil deliberately disrupt good information${misNames.length?`; existing disruption sources are ${list(misNames)}`:''}.`,'Consider a Minion or Demon that can disrupt good information.');
  const firstNight=town.filter(getsFirstNightInfo);
  const ysk=cats[1].details[0];
  if(ysk.count===0&&firstNight.length>=thresholds.town.firstNightCompensation){
   ysk.status='None (covered by ongoing info)';ysk.explanation=`Although there are no dedicated starting information roles, ${subjects(firstNight)} can receive or deduce information on the first night.`;
  }
  const infoChecks=[{label:'Town information',count:count(1),range:thresholds.town.total,characters:[...new Set(cats[1].details.flatMap(d=>d.characters))].sort()},...cats[1].details.map((d,i)=>({label:d.label==='YSK'?'YSK/Starting info':d.label,count:d.count,range:townBands[i],detail:d,characters:d.characters}))];
  for(const x of infoChecks){if(!outOfRange(x.count,x.range)||x.detail===ysk&&ysk.explanation)continue;const low=x.count<x.range.min;const label=x.label;
   caution(1,`${low?'Low':'High'} ${label}`,`${x.count?`${x.count} qualifying Townsfolk (${list(x.characters)})`:'No qualifying Townsfolk'}; the suggested range is ${x.range.min}–${x.range.max}. ${low?'Good may lack this information.':'Evil may have fewer bluffing opportunities.'}${x.detail===ysk&&low?` Only ${firstNight.length} recognised ongoing information role${firstNight.length===1?'':'s'} can provide first-night information${firstNight.length?` (${subjects(firstNight)})`:''}.`:''}`,'Consider adjusting this information type to suit the script.');
   if(x.detail){x.detail.status='Caution: See below';x.detail.tone='warn';x.detail.noticeId=notes.at(-1).id;}
  }
  if(count(2)>=thresholds.confirmation.caution)caution(2,'High number of self-confirming roles',`${list(selfNames)} can confirm their identity or alignment in some circumstances. This may limit evil’s bluffs and narrow Demon candidates.`,'Consider fewer self-confirming characters or alternative explanations.');
  if(count(3)<thresholds.outsider.min&&!fabled.has('sentinel'))caution(3,'Predictable Outsider Count','No characters on your script modify the starting Outsider count, making it harder for evil to bluff as Outsiders.','Consider adding the Sentinel or an Outsider-modifying character.'+sc2Recommend(input,rows,r=>tag(r,'Outsider Manipulation')||[1,2,3,4,5,-1,-2,-3,-4,-5,'Variable'].includes(sc2Setup(r,'outsider')),1));
  if(count(3)>thresholds.outsider.max)caution(3,'High Outsider manipulation',`${list(outsiderNames)} can modify the Outsider count. There are ${count(3)} effective modifier sources, counting alternative Demons once. Good may struggle to use Outsider claims to narrow down worlds.`,'Consider reducing Outsider manipulation.');
  if(count(3)===0&&!fabled.has('sentinel')&&known.filter(r=>r.team==='outsider'&&tag(r,'Self-confirming')).length>=2)caution(3,'Observable Outsider abilities',`${subjects(known.filter(r=>r.team==='outsider'&&tag(r,'Self-confirming')))} have observable abilities, and there is no recognised Outsider count modification.`,'Consider whether evil can plausibly bluff as an Outsider.');
  const extra=ids(nonD,extraNight).length, multi=kd.some(r=>r.custom?(profile(r)?.[0]>1||profile(r)?.[1]):tag(r,'Multi Kill'));
  const protection=ids(known,nightPrevention).length;
  const severeCustom=kd.some(r=>r.custom&&profile(r)[0]>=4);
  if(highDeathRisk&&(count(5)<thresholds.death.limitedProtection||severeCustom&&ids(known.filter(good),nightPrevention).length<Math.max(4,kill.demonMax))&&!kd.every(r=>matches(r,noNight)))caution(4,'High killing potential with limited protection',`${list([...new Set(cats[4].details.flatMap(d=>d.characters))])} provide substantial killing potential, but ${count(5)?`only ${list([...new Set(cats[5].details.flatMap(d=>d.characters))])} contribute to protection or survival`:'there are no recognised protection or survival roles'}. Shorter games may leave good too little time to gather information.`,'Consider adding protection or resurrection.',['C3']);
  if(kd.length&&kd.every(r=>!matches(r,noNight))&&cats[5].status==='High'&&protection>=5&&extra===0&&!multi)caution(5,'High survivability',`${subjects(ids(known,nightPrevention))} can prevent deaths, with few additional night-death sources. Games may run long.`,'Consider reducing protection or adding night deaths.',['C8']);
  if(kd.length&&kd.every(r=>!matches(r,noNight)&&matches(r,variableNight))&&extra===0&&protection>=3)caution(4,'Potentially slow games',`${subjects(kd)} can all have deathless nights, with few other night-death sources. Games may run long.`,'Consider whether game length suits your group.');
  const spirit=fabled.has('spiritofivory');
  if(spirit&&count(7)>=thresholds.growth.caution&&!has('legion')){cats[7].status='Passed (Spirit of Ivory)';cats[7].spirit=true;}
  if(count(7)>=thresholds.growth.caution&&!spirit)caution(7,'Potential for excessive evil players',`${list(growthNames)} can ${growthNames.length===2?'both ':growthNames.length>2?'all ':''}increase the number of evil players in some circumstances, giving evil more voting power.${kd.filter(r=>matches(r,setupEvil)||matches(r,recruit)).length>1?' Alternative Demons are not necessarily simultaneous.':''}`,has('legion')?'Consider adding the Spirit of Ivory for ordinary team distributions. Legion’s intentional starting distribution needs separate consideration.':'Consider adding Spirit of Ivory to limit evil team growth.');
  // Legion is deliberately built around a different starting distribution. Do not
  // imply that Spirit of Ivory fixes the intended Legion setup.
  if(has('legion'))caution(7,'Unusual evil team size: Legion','Legion deliberately starts with a majority-evil team. The usual team-size expectations do not apply.','Consider the different voting and bluffing dynamics of a Legion game.');
  if(has('vizier')&&has('organgrinder'))add('compatibility','Combined voting influence','The Vizier and Organ Grinder can complicate voting and execution decisions.','Consider their combined impact on good’s ability to control executions.');
 }
 // Observable interactions are useful even on unfinished scripts; unknown abilities suppress absence-based deductions.
 if(coverageKnown){
  const confirming=alignmentConfirmingSurvival(known);
  if(confirming.length)caution(5,'Execution Survival — Good Only','Only good characters can prevent execution deaths, making survival harder for evil to explain.','Consider adding the Devil’s Advocate.'+sc2Recommend(input,rows,r=>tag(r,'Execution Survival')&&['evil','both'].includes(r.mechanics?.survival),1),['C4']);
 }
 // Single-demon and intentionally announced demons are exempt from identity deductions.
 if(demons.length<=1){cats[6].status=demons.length===1?'Not applicable':'No Demon';cats[6].tone='neutral';}
 else if(coverageKnown){
  const secret=kd.filter(r=>!matches(r,announced));
  if(!metaGaps.some(g=>g.fields.some(f=>['extraFrequency','nightPattern'].includes(f))))sc2Ambiguity(kd,nonD,(title,msg,sug)=>add('C7',title,msg,sug,'caution',[],true),teensy,input);
  const canSkip=secret.filter(r=>matches(r,variableNight)||matches(r,noNight));
  if(canSkip.length===1&&secret.length>1&&!hasAny(nightPrevention)&&!hasAny(['assassin','pithag']))caution(6,'Limited Demon ambiguity: deathless nights',`The ${canSkip[0].name} can cause deathless nights through its ability, unlike the other unannounced Demons. This may narrow Demon candidates, though ordinary sinking remains possible.`,'Consider adding a way to prevent Demon deaths.');
  const resurrect=secret.filter(r=>tag(r,'Resurrection'));
  if(resurrect.length===1&&secret.length>1&&!nonD.some(r=>tag(r,'Resurrection'))&&!hasAny(['pithag','engineer','boffin','philosopher']))caution(6,'Limited Demon ambiguity: resurrection',`The ${resurrect[0].name} is the only recognised resurrection source. A returning player may reveal the Demon.`,'Consider another explanation for resurrection.');
  const survives=secret.filter(r=>tag(r,'Execution Survival'));
  if(survives.length===1&&secret.length>1&&!nonD.some(r=>tag(r,'Execution Survival'))&&!hasAny(['vizier','pithag','engineer','boffin','barber']))caution(6,'Limited Demon ambiguity: execution survival',`The ${survives[0].name} has a distinctive execution-survival effect. With few alternative explanations, survival may reveal the Demon.`, 'Consider another way for a player to survive execution.');
  const poison=secret.filter(r=>r.custom?any(r,['Poisoning','Drunkenness','Misinformation','Misregistration']):['nodashii','lleech','pukka','vigormortis','vortox'].includes(r.k));
  if(poison.length===1&&secret.length>1&&!nonD.some(r=>any(r,['Poisoning','Drunkenness','Misinformation','Misregistration']))&&!hasAny(['pithag','engineer']))caution(6,'Limited Demon ambiguity: unreliable information',`The ${poison[0].name} is the only recognised unannounced Demon causing information disruption. Unreliable information may narrow Demon candidates.`,'Consider alternative sources of unreliable information.');
  // Multiple intentionally announced Demons are assessed without penalising announcements.
 }
 sc2Checks({input,rows,known,kd,demons,nonD,soloLegion,teamCounts,teensy,fabled,coverageKnown,metaGaps,add});
 // Dependencies still run on unfinished scripts, with known official character identities only.
 for(const [a,b] of [['huntsman','damsel'],['choirboy','king']])if(actualKnown.some(r=>r.k===a)&&!allHas(b))add('compatibility','Missing required character',`${db.get(a).name} requires the ${db.get(b).name} on the script.`,`Consider adding the ${db.get(b).name}.`,'dependency');
 if(demons.length===0&&!has('summoner'))add('compatibility','No Demon selected','No Demon is on the script.','Add a Demon before running a standard game.','dependency',['C7']);
 // Leviathan/Exorcist have an official jinx; do not claim the ability is useless.
 if(has('exorcist')&&demons.length&&kd.length===demons.length&&kd.every(r=>!r.custom&&matches(r,noNight))){
  const covered=kd.every(d=>(input.jinxPairs||[]).some(p=>[key(p.a),key(p.b)].includes('exorcist')&&[key(p.a),key(p.b)].includes(d.k))||d.k==='leviathan');
  if(!covered&&input.jinxAvailable)add('compatibility','Limited character usefulness',`The Exorcist is paired only with ${subjects(kd)}, which ${kd.length===1?'does':'do'} not normally kill at night, and no matching jinx is loaded.`,'Check whether the Exorcist has a meaningful role.');
 }
 const jinxCount=Number.isInteger(input.jinxCount)?input.jinxCount:null;
 if(jinxCount!==null&&jinxCount>=thresholds.jinxCaution)add('compatibility','High number of jinxes',`${jinxCount} jinxes detected. Extra rules may make the script harder to run and understand.`,'Consider changing some characters to reduce the number of additional rules.');
 // Status reflects actual findings, not raw reference-range differences.
 // Preserve a single shared notice for mechanics relevant to multiple categories.
 for(const c of cats){
  const relevant=notes.filter(n=>n.cat===c.id||n.related.includes(c.id));
  const critical=relevant.find(n=>n.severity==='dependency'||n.severity==='warning');
  const warning=relevant.find(n=>n.severity==='caution'&&!n.noPenalty&&n.related.length)||relevant.find(n=>n.severity==='caution'&&!n.noPenalty);
  const nonScoring=relevant.find(n=>n.severity==='caution'&&n.noPenalty);
  const target=critical||warning||nonScoring;
  if(target){c.status=critical?(critical.severity==='warning'?'Warning: See below':'Needs Attention: See below'):c.id==='C6'&&c.count>=thresholds.growth.caution?'High · Caution: See below':'Caution: See below';c.tone=critical?'danger':'warn';c.noticeId=target.id;}
  else if(c.id==='C7'&&demons.length<=1){c.status='Not Applicable';c.tone='neutral';}
  else if(partial||metaGaps.some(g=>g.fields.some(f=>c.id==='C5'&&f.startsWith('setup')||c.id==='C7'&&['visibility','nightPattern','extraFrequency'].includes(f)||c.id==='C8'&&['nightPattern','extraFrequency'].includes(f)))){c.status='Limited Assessment';c.tone='neutral';}
  else {c.tone='good';}
  if(partial)for(const d of c.details){if(d.status){delete d.status;delete d.tone;}}
 }

 sc2Consolidate(notes,cats);
 return {categories:ordered(cats),notes,known:actualKnown.length,total:rows.length,unknown,partial:partial||metaGaps.length>0,metadataGaps:metaGaps,complete,format,teamCounts,jinxCount,unresolvedCount:input.unresolvedCount||0,customRules:!!input.customRules};
}
root.SSSHealth=Object.freeze({evaluate,benchmarks:ordered(benchmarks.map((b,i)=>({...b,id:defs[i][0]}))),defs:[...defs].sort((a,b)=>a[0].localeCompare(b[0])),thresholds,killProfiles,version:'2.0-r1'});
})(typeof window!=='undefined'?window:globalThis);
