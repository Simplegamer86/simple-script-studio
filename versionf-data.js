/* VersionF • Homebrew classification. Field metadata is shared by the editor,
   import validation and the calculation adapter. All answers are stored as strings. */
(function(root){
'use strict';
const tags=["Ability Block","Ability Copying","Ability Malfunction Detection","Adds Character","Alignment Change","Bouncing","Causes Execution","Character Change","Day Kills","Demon Bane","Demon Detection","Demon Swapping","Drunkenness","Evil Detection","Evil Info","Evil Info Disruption","Execution","Execution Survival","Extra Deaths","Extra Win/Loss Condition","First Death","Good Detection","Learns Character","Learns Grimoire","Madness","Minion Detection","Misinformation","Misregistration","Mistaken Identity","Modifies Setup","Multi Kill","Must-be-False Information","Night Kill","Nominations","Once Per Day","Once Per Game","Once Per Game Info","Ongoing Info","Outsider Detection","Outsider Manipulation","Poisoning","Protection","Public Announcement","Public Declaration","Resurrection","Self-confirming","Storyteller Involvement","Townsfolk Detection","Upon Death","Voting","Voting Restriction","YSK"];
const yes=[['yes','Yes'],['no','No']];
const count=Array.from({length:15},(_,i)=>[String(i+1),String(i+1)]).concat([['Variable','It varies']]);
const kill=[['0','None'],...count,['1+','At least 1'],['3+','At least 3']];
const setup=[['0','No change'],...Array.from({length:15},(_,i)=>['+'+(i+1),'Add '+(i+1)]),...Array.from({length:15},(_,i)=>['-'+(i+1),'Remove '+(i+1)]),['Variable','It varies']];
const period=[['recurring','Every time'],['once','Once per game'],['conditional','When a condition is met'],['limited','A few times per game']];
const duration=[['phase','This phase only'],['cycle','One night and day'],['alive','Until death'],['game','The rest of the game'],['next','Until a new target is picked'],['limited','For a set number of nights'],['custom','It depends']];
const timing=[['night','At night'],['day','During the day'],['both','Either'],['start','From setup'],['ongoing','All the time']];
const target=[['target','A chosen player'],['self','The character themselves'],['chooser','Whoever chooses them'],['duplicate','One copy of the character'],['functional','They think they have a working ability'],['per Minion','One for each Minion affected'],['town','All Townsfolk'],['mass','A whole group'],['detect','Only checks for it']];
const growth=[['none','No'],['setup','At setup'],['during','During play'],['both','At setup and during play']];
const channels=['YSK','Ongoing Info','Once Per Game Info'];
const readTags=['Learns Character','Good Detection','Evil Detection','Townsfolk Detection','Outsider Detection','Minion Detection','Demon Detection','Learns Grimoire'];
const effects=[['Drunkenness','drunk','Drunkenness'],['Poisoning','poison','Poisoning']];
const key=n=>String(n||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
function fields(team,selected=[],m={},setupEnabled=false){
 const list=[],has=t=>selected.includes(t),any=ts=>ts.some(has),demon=team==='demon',evil=demon||team==='minion',once=has('Once Per Game');
 let group='';
 function add(id,label,options,def,hint='',refresh=false){
  const f={id,label,options:options||[],type:options?'select':'text',default:def??'',hint,group,refresh,required:def==null};
  list.push(f);
  return options&&!options.some(([k])=>k===m[id])?f.default:m[id]??f.default;
 }
 function freq(k,label='How often can this happen?',def=once?'once':'recurring'){
  const f=add(k,label,period,def,'',true);
  if(f==='limited') add(k+'Uses','How many times per game?',count,'2');
 }
 function lasts(k,def){
  const d=add(k+'Duration','How long does it last?',duration,def,'',true);
  if(d==='limited')add(k+'Nights','For how many nights?',count,'2');
 }
 if(any(channels)){
  group='Information';
  add('recipient','Who gets the information?',[['good','Good players'],['evil','Evil players'],['both','Either team']],evil?'evil':'good');
  if(has('Ongoing Info'))add('firstNightInfo','Can they learn something on the first night?',yes,'yes');
  add('infoStyle','How do they get it?',[['direct','They’re told directly'],['indirect','They work it out from what happens'],['conditional','Only if something else happens']],'direct');
 }
 if(has('Self-confirming')){group='Proof';add('confirmation','Who can confirm their identity?',[['public','The whole group'],['private','Specific players only']],'public');}
 for(const [tag,k,title] of effects)if(has(tag)){
  group=title;
  const who=add(k+'Target','Who can be '+(k==='drunk'?'drunk':'poisoned')+'?',target,'target','Choose “Only checks for it” if the character never causes it.',true);
  if(who==='detect')continue;
  if(who==='target')add(k+'Count','How many at once?',count,'1');
  add(k+'Timing','When can it start?',timing,'night');
  freq(k+'Frequency');
  lasts(k,once?'alive':'cycle');
  add(k+'Scope','Can it spoil information for good players?',[['yes','Yes'],['no','No'],['conditional','Only sometimes']],'yes','',true);
 }
 if(has('Must-be-False Information')){
  group='False information';
  add('falseScope','Whose information must be false?',[['all','All Townsfolk, all the time'],['one','One specific result or player'],['some','Some players or some of the time'],['evil','Only evil players'],['detect','They only check for it']],'one','A drunk player can still get true information.',true);
 }
 if(has('Misregistration')){
  group='Registration';
  add('register','How often can they register differently?',[['always','Always'],['sometimes','Sometimes'],['specific','For a specific check'],['detect','They only check for it']],'sometimes','',true);
  add('registerAs','What can look different?',[['type','Character type'],['team','Alignment'],['character','Character'],['several','More than one']],'several');
 }
 if(has('Mistaken Identity')){
  group='Identity';
  add('identity','Could they pass unreliable information to town?',[['sometimes','Yes, if they believe it'],['yes','Yes, throughout play'],['no','No']],'sometimes');
 }
 if(effects.some(([name,k])=>has(name)&&m[k+'Target']!=='detect'&&m[k+'Scope']!=='no')||has('Misregistration')&&m.register!=='detect'||has('Misinformation')||has('Must-be-False Information')&&!['detect','evil'].includes(m.falseScope)){
  group='Control';
  add('evilControl','Does evil choose whose information to disrupt?',yes,evil?'yes':'no');
 }
 if(has('Protection')){
  group='Protection';
  if(add('preventsNightDeath','Can they directly save someone from a Demon attack?',yes,'yes','Blocking the Demon, redirecting an attack and bringing someone back are separate effects.',true)==='yes'){
   add('protectCount','How many people can be safe at once?',count,'1');
   freq('protectFrequency','How often can they protect someone?');
   lasts('protect','phase');
  }
 }
 if(has('Execution Survival')){
  group='Surviving execution';
  add('survival','Who could survive?',[['good','Good players'],['evil','Evil players'],['both','Either team']],'both');
  add('executionCover','Could someone else plausibly claim this survival?',yes,'yes','Choose No if the escape gives away the character.');
 }
 if(demon||any(['Night Kill','Multi Kill'])){
  group='Night kills';
  const n=add('nightKills','How many people can they kill directly in one night?',kill,has('Multi Kill')?'2':has('Night Kill')?'1':'0','Leave any knock-on deaths for Extra deaths.',true);
  if(n!=='0'){
   add('nightPattern','How often can they reach that number?',period.concat([['charge','After charging'],['delayed','After a delay']]),once?'once':'recurring','',true);
   if(m.nightPattern==='limited')add('nightPatternUses','How many times per game?',count,'2');
   if(!demon)add('replacesDemonKill','Does this take the place of the Demon’s kill?',yes,'no');
  }
 }
 if(has('Day Kills')){
  group='Day kills';
  add('dayKills','How many can they kill directly in one day?',kill,'1','Skip ordinary executions.');
  freq('dayFrequency');
 }
 if(has('Extra Deaths')){
  group='Extra deaths';
  add('extraTiming','When can the extra deaths happen?',timing.slice(0,3),'night');
  add('extraCount','How many more could die at once?',count,'1','Count only deaths you haven’t already included.');
  freq('extraFrequency');
  add('deathControl','Who decides?',[['player','A player'],['story','The Storyteller'],['auto','It happens automatically']],'auto');
 }
 if(evil){
  group='Visibility';
  add('visibility','How easy is it to spot them?',[['Quiet','Usually hidden'],['Medium','Some effects are visible'],['Loud','Usually obvious']],'Quiet');
 }
 if(demon){
  group='Demon';
  add('deathless','Can their own ability cause a night with no kills?',yes,(m.nightKills??(any(['Night Kill','Multi Kill'])?'1':'0'))==='0'||m.nightPattern==='charge'?'yes':'no','Ignore protection and picking a dead player.');
  add('announced','Does the game announce which Demon it is?',yes,has('Public Announcement')?'yes':'no');
 }
 if(has('Modifies Setup')||setupEnabled||has('Outsider Manipulation')){
  group='Setup';
  for(const who of ['Outsider','Minion','Townsfolk','Demon']){
   if(who!=='Outsider'&&!setupEnabled&&!has('Modifies Setup'))continue;
   const a=add('setup'+who,'Starting number of '+(who==='Townsfolk'?who:who+'s'),setup,'0','',who==='Outsider');
   if(who==='Outsider'&&a!=='Variable')add('outsiderAlternative','Is another Outsider change possible?',[['same','No'],...setup],'same','For an optional extra Outsider, select No change here.');
  }
 }
 if(has('Adds Character')){
  group='Required character';
  add('requiredName','Does a specific character need to be on the script?',null,'','Optional. Enter one exact character name, such as Damsel. Leave this blank if the choice varies.');
 }
 if(demon||any(['Modifies Setup','Adds Character','Alignment Change','Character Change','Demon Swapping','Outsider Manipulation'])||setupEnabled){
  group='Evil players';
  const g=add('evilGrowth','Could the evil team gain another player?',growth,'none','Include a dead player keeping their last vote after a Demon jump.',true);
  if(g==='during'||g==='both')add('growthType','How do they join?',[['recruit','They become evil'],['unaware','They join without knowing'],['jump','A Demon jumps to them'],['reversible','They can switch back'],['majority','Evil starts to outnumber good']],'recruit');
 }
 group='Other details';
 if(add('fineTune','Any special timing or exceptions?',[['no','No'],['yes','Add details']],'no','Optional. These details are saved for review and won’t change the ratings.',true)==='yes'){
  add('timing','When does it happen?',timing.concat([['trigger','After a trigger'],['death','On death'],['execution','On execution'],['nomination','On nomination'],['endgame','At the end of the game']]),'trigger');
  freq('frequency');lasts('other','phase');
  // Keep rarely needed details off the main form. These are documentation,
  // not assertions that an unusual interaction has been simulated.
  const side=[['both','Either team'],['good','Good only'],['evil','Evil only']];
  if(any(['Voting','Voting Restriction'])){
   add('voteEffect','How does voting change?',[['limit','Someone may be unable to vote'],['weight','Votes count differently'],['ghost','Dead players gain or lose votes'],['secret','Votes are hidden'],['other','Another rule']],'limit');
   add('voteCount','How many votes can change?',count,'1');
  }
  if(has('Madness')){
   add('madnessWho','Who has to act mad?',[['self','This character'],['other','Someone else'],['both','Either']],'other');
   add('madnessCost','What might happen if they break madness?',[['execution','Execution'],['death','A death without execution'],['lost','An ability stops working'],['other','Something else']],'execution');
  }
  if(has('Resurrection')){
   add('reviveWho','Who can come back?',side,'both');
   add('reviveCount','How many people at once?',count,'1');
   freq('reviveFrequency','How often can they bring people back?');
  }
  if(any(['Adds Character','Character Change','Demon Swapping','Ability Copying'])){
   add('changeWho','Who gets the new character or ability?',[['self','This character'],['other','Someone else'],['both','Either'],['story','The Storyteller']],'self');
   add('changeWhat','Which characters or abilities are possible?',null,'','For example, “any Minion not already in play”.');
  }
  if(has('Alignment Change')){
   add('alignmentTo','How can alignment change?',[['either','In either direction'],['evil','Only to evil'],['good','Only to good'],['swap','Two players swap alignments']],'either');
   add('alignmentCount','How many players can change at once?',count,'1');
  }
  if(any(['Nominations','Execution','Causes Execution'])){
   add('nominationTrigger','Which part matters?',[['nominate','Making a nomination'],['nominated','Being nominated'],['execute','Being executed'],['attempt','Surviving an execution'],['other','Something else']],'other');
  }
  if(any(['Ability Block','Bouncing'])){
   add('preventWho','Whose ability can be stopped or redirected?',side,'both');
   add('preventCount','How many targets?',count,'1');
  }
  if(has('Extra Win/Loss Condition'))add('winCondition','Which side can win this way?',side,'both');
  add('who','Who can be affected?',null,'','For example, “both living neighbours”.');
  add('trigger','What sets it off?',null,'');
 }
 add('notes','Anything else the Storyteller should know?',null,'','Optional. Notes are saved for review and do not change the calculations.');
 return list;
}
// Resolve dependencies twice so omitted controls receive the same defaults
// whether the editor opened with empty answers or with an older classification.
function finalize(team,selected,m={},setupEnabled=false){
 const clean=o=>Object.fromEntries(fields(team,selected,o,setupEnabled).map(f=>[f.id,
  f.type==='text'?String(o[f.id]??'').slice(0,4000):f.options.some(([v])=>v===o[f.id])?o[f.id]:f.default]));
 const a=clean({...m,nightPattern:m.nightPattern||(!selected.includes('Extra Deaths')&&m.extraFrequency)||undefined});
 const r=clean({...m,...a});
 r.versionF='1';
 r.extraFrequency ||=r.nightPattern==='once'?'once':'recurring';
 r.replacesDemonKill||='no';
 r.evilControl||='no';
 r.preventsNightDeath||=r.replacesDemonKill==='yes'?'yes':'no';
 r.evilGrowth||='none';
 return r;
}
const rate=(p,uses)=>p==='once'?.25:p==='limited'?Math.min(1,.25*(Number(uses)||2)):p==='conditional'?.5:p==='charge'?.5:p==='delayed'?.75:1;
function resolve(raw,db=root.SSS_F_DB||[]){
 if(!raw)return null;
 const h=raw.sssHealth,team=raw.team,home=raw.custom??(raw.edition==='homebrew'||!!h);
 const find=n=>n&&db.find(x=>key(x.name)===key(n)&&(!team||x.team===team));
 if(!home)return find(raw.id)||find(raw.name)||null;
 if(!h||h.schema!==1||h.complete!==true||h.team!==team||h.ability!==raw.ability||!Array.isArray(h.tags)||h.tags.some(x=>!tags.includes(x))||!h.mechanics||typeof h.mechanics!=='object'||Array.isArray(h.mechanics))return null;
 if(raw.inheritedOfficialKey&&h.inheritedOfficial){
  const ref=find(raw.inheritedOfficialKey);
  if(ref&&[ref.original,ref.tags].some(ts=>ts&&JSON.stringify([...new Set(h.tags)].sort())===JSON.stringify([...ts].sort())))return ref;
 }
 const t=[...new Set(h.tags)],has=x=>t.includes(x),any=ts=>ts.some(has),demon=team==='demon';
 const m=finalize(team,t,h.mechanics,!!raw.setup),uncertain=[];
 const issue=msg=>{if(!uncertain.includes(msg))uncertain.push(msg)};
 if(h.mechanics.versionF!=='1')issue('Older survey. Review the suggested defaults for this character.');
 if(has('Misinformation'))issue('Choose how this character changes information.');
 if(fields(team,t,h.mechanics,!!raw.setup).some(f=>f.type==='select'&&!f.options.some(([v])=>v===h.mechanics[f.id]))&&h.mechanics.versionF==='1')issue('Some answers were missing or invalid. Suggested defaults are in use.');
 if(m.notes||m.trigger||m.who||m.fineTune==='yes')issue('Special conditions are recorded for the Storyteller.');
 if(has('Ability Copying'))issue('Copied abilities depend on the effect chosen in play.');
 const r={custom:true,name:String(raw.name||raw.id||'Homebrew'),team,tags:t,mechanics:m,uncertain,info:{},reason:'Homebrew ability',sc2:{}};
 if(m.visibility)r.sc2.visibility=m.visibility;
 if(m.requiredName?.trim())r.requiredName=m.requiredName.trim();
 if(m.recipient!=='evil')for(const c of channels)if(has(c))r.info[c]=m.infoStyle==='direct'?1:.5;
 r.reads=any(readTags);
 if(r.reads&&!any(channels)&&!has('Evil Info'))issue('Select when they get information to include it in town leads.');
 r.timing=m.timing|| (has('Ongoing Info')?(m.firstNightInfo==='yes'?'Nightly':'Night*'):has('YSK')?'Start':has('Once Per Game')?'Once':'Conditional');
 if(m.confirmation)r.confirmation=m.confirmation;
 if(m.executionCover==='yes')r.cover=true;
 if(m.announced==='yes')r.announced=true;
 if(m.deathless==='yes')r.skip=true;
 const variable=msg=>{r.variable=true;issue(msg)};
 function number(x,label){
  if(x==null)return 0;
  if(!Number.isFinite(+x)||/[+]$/.test(x)){variable(label+' can vary. Fixed estimates exclude the unknown part.');return null}
  return Number(x);
 }
 const n=number(m.nightKills,'Night kills'),day=number(m.dayKills,'Day kills'),extra=number(m.extraCount,'Extra deaths');
 const en=['both','night'].includes(m.extraTiming)?extra:0,ed=['both','day'].includes(m.extraTiming)?extra:0;
 if(m.extraTiming==='both')issue('Extra deaths can occur by day or night. Check the shared limit.');
 if(has('Extra Deaths'))Object.assign(r.sc2,{extraFrequency:m.extraFrequency,extraTiming:m.extraTiming,extraCount:m.extraCount});
 if(day===null||ed===null)r.day='variable';else if(day+ed)r.day=day+ed;
 const nf=rate(m.nightPattern,m.nightPatternUses),ef=rate(m.extraFrequency,m.extraFrequencyUses)*(m.deathControl==='story'?.5:1);
 const peak=m.nightPattern==='conditional'?.75:1,extraPeak=m.deathControl==='story'?.5:m.extraFrequency==='conditional'?.5:1;
 if(demon){
  r.demon=n===null||en===null?[null,null,null]:[n+en,n*peak+en*extraPeak,n*nf+en*ef];
  r.sc2.demonProfile={max:n===null?'Variable':n,pattern:m.nightPattern||'none'};
  r.reason=n===null?'Variable nightly kills':n===0?'No direct night kill':(n===1?'One possible night kill':n+' possible night kills')+(m.nightPattern==='recurring'?'':' under certain conditions');
 }else{
  const x=m.replacesDemonKill==='yes'?0:n;
  if(x===null||en===null)r.night=[null,null,null];
  else if((x||0)+(en||0)>0)r.night=[(x||0)+(en||0),(x||0)*peak+(en||0)*extraPeak,(x||0)*nf+(en||0)*ef];
  if(m.replacesDemonKill==='yes')issue('The night kill replaces the Demon attack. It does not add to the total.');
 }
 if(has('Protection')&&m.preventsNightDeath==='yes'){
  const q=number(m.protectCount,'Protection');
  if(q)r.defence=[q,q*(m.protectDuration==='game'||m.protectDuration==='alive'?1:rate(m.protectFrequency,m.protectFrequencyUses))];
 }
 if(m.setupOutsider){
  const a=number(m.setupOutsider,'Outsider count'),b=m.outsiderAlternative==='same'?a:number(m.outsiderAlternative,'Outsider count');
  if(a==null||b==null)r.outsiders='variable';
  else if(a||b)r.outsiders=[...new Set([a,b])].sort((a,b)=>a-b);
 }
 if(m.setupMinion)r.minions=number(m.setupMinion,'Minion count')||0;
 for(const k of ['Townsfolk','Demon'])if(m['setup'+k]&&m['setup'+k]!=='0')issue('Check changes to the starting '+k+' count separately.');
 if(m.evilGrowth!=='none'){
  r.growth=m.evilGrowth==='setup'?'setup':m.growthType||'recruit';
  if(m.evilGrowth==='both')issue('Evil can grow twice. The general estimate counts this source once.');
  if(r.growth==='majority')issue('An evil majority calls for a special setup.');
 }
 if(m.register&&m.register!=='detect')r.registration=m.register==='specific'?.25:m.register==='always'?1:.5;
 // Effects on the same character can overlap. Keep all answers and use the
 // strongest single channel for the ordinary disruption calculation.
 const risks=[];r.acrobatTrigger=false;
 for(const [tag,k] of effects)if(has(tag)){
  const who=m[k+'Target'];
  if(who==='detect'){r.interactionOnly=true;continue;}
  const mass=['town','mass'].includes(who);
  const q=mass?null:who==='target'?number(m[k+'Count'],'Affected players'):1;
  if(m[k+'Timing']!=='day'||m[k+'Duration']!=='phase'){
   if(!mass)r.acrobatTrigger=true;
   else if(who==='mass')issue('Check whether the group also disables the Acrobat.');
  }
  const persistent=['alive','game','next'].includes(m[k+'Duration']);
  const scale=m[k+'Scope']==='no'?0:m[k+'Scope']==='conditional'?.5:1;
  const reach=mass?1:(q||0),weight=reach*scale*(persistent&&m[k+'Frequency']==='once'?1:rate(m[k+'Frequency'],m[k+'FrequencyUses']));
  risks.push([mass?'mass':who,q,weight]);
 }
 if(m.identity&&m.identity!=='no')risks.push(['identity',1,m.identity==='yes'?1:.25]);
 if(m.falseScope==='all'){r.forcedFalse=true;risks.push(['forced',null,2])}
 if(['one','some'].includes(m.falseScope))risks.push(['result',1,m.falseScope==='one'?.25:.5]);
 if(risks.length){
  const eligible=risks.filter(v=>v[0]!=='forced').sort((a,b)=>b[2]-a[2]);
  r.impairment=eligible[0]||risks[0];
  r.direct=r.impairment[0]==='target'&&r.impairment[1]!=null&&r.impairment[1]===r.impairment[2];
  if(eligible.length>1)issue('Several effects may overlap. The strongest single disruption is used.');
 }
 const modes={'Drunkenness':m.drunkTarget,'Poisoning':m.poisonTarget,'Misregistration':m.register,'Must-be-False Information':m.falseScope};
 r.detectTags=t.filter(k=>modes[k]==='detect');
 r.detectorOnly=r.detectTags.length>0&&t.every(k=>!modes[k]||modes[k]==='detect');
 r.interactionOnly=r.detectorOnly;
 if(r.variable)r.reason+=' · variable effects';
 return r;
}
root.VersionFData=Object.freeze({tags:Object.freeze(tags),fields,finalize,resolve});
})(typeof window==='undefined'?globalThis:window);
