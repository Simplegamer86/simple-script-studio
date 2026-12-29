/* VersionF. Keep project data read-only. Retain the Studio dependency, format,
   suggestion and compatibility checks and use SC2 for the eight main results. */
(function(root){
'use strict';
const legacy=root.SSSHealth, db=root.SSS_F_DB, core=['townsfolk','outsider','minion','demon'];
const key=x=>String(x||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const all=[1,2,3,4,5,6,7,8];
const list = values => values.length < 3 ? values.join(' and ') : values.slice(0,-1).join(', ')+' and '+values.at(-1);

// Use current display counts for all three bands. The earlier Townsfolk-only
// counts omit non-Townsfolk sources (e.g. Moonchild) and can point to filtered notices.
function infoRows(details,rows,name) {
 const {ysk,ongoing,opg}=legacy.thresholds.town;
 const bands=[ysk,ongoing,opg];
 return details.map((d,i)=>{
   const characters=rows.filter(r=>r.info[d.label]).map(r=>name(r.name)).sort();
   const count=characters.length,b=bands[i];
   const status=!count?'None':count<=b.low?'Low':count<=b.medium?'Medium':'High';
   const {noticeId,explanation,...plain}=d;
   return {...plain,characters,count,status,tone:'good',explanation:count?undefined:explanation};
 });
}

// Keep the underlying compatibility rules and their notice ids intact. Only
// change the reader-facing copy once the relevant checks have been selected.
function compactNotice(n,soloLegion){
 const suggested=n.suggestion?.split('from My Creations.')[0].split('Alternatively, consider using your ')[1];
 const more=suggested?' Or try '+suggested.trim()+' from My Creations.':'';
 const set=(title,message,suggestion='')=>Object.assign(n,{title,message,suggestion});
 switch(n.title){
  case 'Low Town information':return set('Limited Town information','Consider adding a character who gets regular information.');
  case 'High Town information':return set('High Town information','Consider how evil could make players doubt their information.');
  case 'Combined voting influence':return set('Good could struggle to control executions','The Organ Grinder hides votes and the Vizier can force an execution.');
  case 'Execution Survival — Good Only':return set('Surviving execution could reveal a good player',soloLegion?'Only good characters here can survive execution.':'Only good characters here can survive execution. Consider adding the Devil’s Advocate.'+more);
  case 'Potential Character Confirmation':return set('A resurrection could reveal a character',n.message.split(' is the only resurrection source')[0]+' is the only character who can bring players back. Consider adding the Shabaloth.'+more);
  case 'Potential Alignment Confirmation':return set('A resurrection could reveal a good player','Only good characters can bring players back. Consider adding the Shabaloth.'+more);
  case 'Predictable Outsider Count':return set('Fixed Outsider count','Evil may struggle to bluff as Outsiders. Consider adding the Sentinel.'+more);
  case 'Observable Outsider abilities':return set('Outsider claims may be easy to check',n.message.split(' have observable abilities')[0]+' have abilities other players can see.');
  case 'Limited character usefulness':return set('Check the Exorcist','Check whether the Exorcist can stop any Demon on this script.');
  case 'No Demon selected':return set(n.title,'Add a Demon for a standard game.');
  case 'Missing required character':return set(n.title,n.message.replace(' requires the ',' needs the ').replace(' on the script.','.'));
 }
 if(n.title.endsWith(' — Potential Demon Identification'))set('Night deaths could reveal the Demon',n.message.replace(' in a single night may reveal ',' in one night could reveal ').replace(' as the Demon.','.'));
}

// Each short jinx is tied to the wording of the rule reviewed for this build.
// If imported wording changes or a new pair appears, show the supplied text.
// The stamp only tracks text edits and never affects legality or scoring.
const pairKey=(a,b)=>[key(a),key(b)].sort().join('/');
function noteStamp(s){
 let v=0;
 for(const c of s.trim().replace(/\s+/g,' '))v=(Math.imul(31,v)+c.charCodeAt(0))>>>0;
 return v;
}
const briefJinx=new Map([
 ["alsaahir/vizier",[840825827,"The Storyteller skips the Vizier announcement."]],
 ["alchemist/boffin",[618879548,"The Alchemist doesn’t learn which ability the Demon gets."]],
 ["alchemist/marionette",[2913136163,"The Marionette is in play. The Alchemist gets no Marionette ability."]],
 ["alchemist/mastermind",[3712055686,"The Mastermind is out of play. The Alchemist gets no Mastermind ability."]],
 ["alchemist/organgrinder",[3676143417,"The Organ Grinder is in play. If both are sober, both become drunk."]],
 ["alchemist/spy",[824997640,"The Spy is in play. Instead of copying them, the living Alchemist may publicly guess which living player is the Spy after each execution. If right, the Demon must choose the Spy tonight."]],
 ["alchemist/summoner",[3676348533,"Start without a Demon. The Alchemist gets no bluffs and chooses only the Demon type. Evil wins if the Alchemist dies before choosing."]],
 ["alchemist/widow",[191609416,"The Widow is in play. Instead of copying them, the living Alchemist may publicly guess which living player is the Widow after each execution. If right, the Demon must choose the Widow tonight."]],
 ["alchemist/wraith",[229252146,"The Wraith is in play. Instead of copying them, the living Alchemist may publicly guess which living player is the Wraith after each execution. If right, the Demon must choose the Wraith tonight."]],
 ["atheist/riot",[1554772351,"During Riot, vote if the Storyteller is nominated. If they would die, the game ends. Otherwise, they nominate again."]],
 ["butler/cannibal",[1535136689,"Tell the Cannibal if they gain the Butler ability."]],
 ["cannibal/juggler",[3324886072,"If the Juggler guesses on their first day and dies by execution, the living Cannibal learns how many were right that night."]],
 ["cannibal/princess",[1365844791,"If the Cannibal nominates the Princess, who then dies by execution, the Demon can’t kill that night."]],
 ["cannibal/zealot",[3667896270,"Tell the Cannibal if they gain the Zealot ability."]],
 ["balloonist/marionette",[590939751,"A Marionette who thinks they’re the Balloonist may still add an Outsider."]],
 ["bountyhunter/kazali",[3550714824,"If Kazali makes the Bounty Hunter a Minion, no Townsfolk turns evil."]],
 ["bountyhunter/philosopher",[3336293169,"If the Philosopher gains the Bounty Hunter ability, a Townsfolk may turn evil."]],
 ["banshee/leviathan",[86198067,"Each night after the first, Leviathan picks a different living good player. A chosen Banshee dies and gains their ability."]],
 ["banshee/riot",[2566370450,"Each night after the first, Riot picks a different living good player. A chosen Banshee dies and gains their ability."]],
 ["banshee/vortox",[3429261469,"If Vortox kills the Banshee, announce the Banshee’s death truthfully."]],
 ["chambermaid/mathematician",[3920717933,"The Chambermaid can tell if the Mathematician will wake tonight."]],
 ["clockmaker/summoner",[49460355,"The Clockmaker sees the Summoner as the Demon."]],
 ["courtier/summoner",[3641168403,"If the living Summoner has no ability, the Storyteller takes over."]],
 ["courtier/vizier",[2938672123,"Tell the Vizier if they lose their ability. They still can’t die by day."]],
 ["boffin/cultleader",[761599465,"The Cult Leader ability can’t turn the Demon good."]],
 ["cultleader/pithag",[4154464444,"If the Pit-Hag makes an evil player the Cult Leader, their new ability can’t turn them good."]],
 ["farmer/leviathan",[1436383810,"Each night after the first, Leviathan picks a different living good player. A chosen Farmer uses their ability and stays alive."]],
 ["farmer/riot",[4263123105,"Each night after the first, Riot picks a different living good player. A chosen Farmer uses their ability and stays alive."]],
 ["engineer/legion",[3131518645,"If Legion starts in play, the Engineer knows and has no ability. Creating Legion turns all evil players into Legion."]],
 ["engineer/summoner",[1363919440,"If the Engineer removes a living Summoner, the Storyteller takes over summoning."]],
 ["exorcist/leviathan",[3577564869,"Good wins if Leviathan nominates and executes the player chosen by the Exorcist."]],
 ["exorcist/riot",[145908896,"Good wins if Riot nominates and executes the player chosen by the Exorcist."]],
 ["exorcist/yaggababble",[2992853950,"If the Exorcist chooses Yaggababble, it can’t kill that night."]],
 ["grandmother/leviathan",[1411156654,"Evil wins if the Grandchild dies by execution."]],
 ["grandmother/riot",[1711496009,"Evil wins if the Grandchild dies by execution."]],
 ["huntsman/marionette",[2952870005,"Add the Damsel if the Marionette thinks they’re the Huntsman."]],
 ["investigator/vizier",[840825827,"The Storyteller skips the Vizier announcement."]],
 ["innkeeper/leviathan",[2772129713,"Good wins if Leviathan nominates and executes a player protected by the Innkeeper."]],
 ["innkeeper/riot",[3415584758,"Good wins if Riot nominates and executes a player protected by the Innkeeper."]],
 ["king/leviathan",[4011995871,"While anyone is dead, the King learns a living character each night."]],
 ["king/riot",[4130226746,"While anyone is dead, the King learns a living character each night."]],
 ["leviathan/mayor",[2952654679,"Good wins if both are alive on day five and nobody is executed."]],
 ["mayor/riot",[3623979512,"If the Mayor stops Riot, good wins with exactly one living Riot. Otherwise, evil wins."]],
 ["drunk/mathematician",[1502595567,"The Mathematician learns if the Drunk’s apparent ability fails or gives false information."]],
 ["lunatic/mathematician",[3265580927,"The Mathematician learns if the Lunatic and Demon attack different players."]],
 ["marionette/mathematician",[3227285627,"The Mathematician learns if the Marionette’s apparent ability fails or gives false information."]],
 ["legion/magician",[1791482403,"When Demons learn their team, wake Legion in separate groups. Show each group the good players except the Magician."]],
 ["lilmonsta/magician",[13094448,"While the Magician lives, the Storyteller picks which Minion babysits."]],
 ["magician/marionette",[1551417575,"While the Magician lives, the Demon doesn’t learn which neighbour is the Marionette."]],
 ["magician/spy",[3810683825,"Remove the Demon and Magician tokens before showing the Spy the Grimoire."]],
 ["magician/vizier",[2568461294,"The Magician loses their ability but is safe from the Vizier’s ability."]],
 ["magician/widow",[2317420271,"Remove the Demon and Magician tokens before showing the Widow the Grimoire."]],
 ["magician/wraith",[292802739,"After each execution, a living Magician may publicly guess which living player is the Wraith. If right, the Demon must choose the Wraith tonight."]],
 ["legion/minstrel",[3331938820,"If Legion dies by execution, Legion keeps its ability. The Minstrel may learn they were Legion."]],
 ["leviathan/monk",[966433899,"Good wins if Leviathan nominates and executes the player protected by the Monk."]],
 ["monk/riot",[1687019312,"Good wins if Riot nominates and executes the player protected by the Monk."]],
 ["legion/preacher",[848202471,"If the Preacher chooses Legion, Legion keeps its ability. The Preacher may learn they chose Legion."]],
 ["preacher/summoner",[3641168403,"If the living Summoner has no ability, the Storyteller takes over."]],
 ["preacher/vizier",[2938672123,"Tell the Vizier if they lose their ability. They still can’t die by day."]],
 ["lilmonsta/poppygrower",[3257656848,"While both live, wake Minions one at a time until one agrees to babysit."]],
 ["poppygrower/spy",[3857166303,"While the Poppy Grower has their ability, the Spy can’t see the Grimoire."]],
 ["poppygrower/summoner",[3551057697,"If the Poppy Grower is alive on night three, the Summoner chooses the Demon character only."]],
 ["poppygrower/widow",[657659745,"While the Poppy Grower has their ability, the Widow can’t see the Grimoire."]],
 ["leviathan/ravenkeeper",[1703017316,"Each night after the first, Leviathan picks a different living player. A chosen Ravenkeeper uses their ability and stays alive."]],
 ["ravenkeeper/riot",[2791019616,"Each night after the first, Riot picks a different living good player. A chosen Ravenkeeper uses their ability and stays alive."]],
 ["alhadikhia/princess",[3782565046,"If the Princess’s first-day nominee is executed, nobody dies to Al-Hadikhia that night."]],
 ["leviathan/sage",[1278265369,"Each night after the first, Leviathan picks a different living good player. A chosen Sage uses their ability and stays alive."]],
 ["recluse/sage",[427870288,"The Sage may see the Recluse as the Demon."]],
 ["riot/sage",[1504670264,"Each night after the first, Riot picks a different living good player. A chosen Sage uses their ability and stays alive."]],
 ["lleech/slayer",[1188298988,"The Slayer can kill the Lleech’s host."]],
 ["leviathan/soldier",[347544364,"Good wins if Leviathan nominates and executes the Soldier."]],
 ["riot/soldier",[841116337,"Good wins if Riot nominates and executes the Soldier."]],
 ["boffin/villageidiot",[3186148038,"The Boffin needs a spare Village Idiot token to give that ability to the Demon."]],
 ["pithag/villageidiot",[1979462615,"With a spare token, the Pit-Hag can add a Village Idiot. Which one is drunk may change."]],
 ["butler/organgrinder",[1527644385,"With eyes closed, the Butler can vote freely. Count the vote only if their master voted too."]],
 ["damsel/pithag",[4226167935,"If the Pit-Hag creates a Damsel, the Storyteller picks who becomes the Damsel."]],
 ["damsel/spy",[197269299,"The Damsel is poisoned if the Spy is or was in play."]],
 ["damsel/widow",[2192543665,"The Damsel is poisoned if the Widow is or was in play."]],
 ["baron/heretic",[2626975520,"Only one of these two can be in play."]],
 ["boffin/heretic",[2754226100,"The Boffin can’t give the Demon the Heretic ability."]],
 ["godfather/heretic",[2626975520,"Only one of these two can be in play."]],
 ["heretic/lleech",[2626975520,"Only one of these two can be in play."]],
 ["heretic/pithag",[2626975520,"Only one of these two can be in play."]],
 ["heretic/spy",[2626975520,"Only one of these two can be in play."]],
 ["heretic/widow",[2626975520,"Only one of these two can be in play."]],
 ["hatter/legion",[1251343637,"Legion blocks the Hatter’s ability. Creating Legion turns all evil players into Legion."]],
 ["hatter/leviathan",[2473024449,"Leviathan can only enter play up to day five."]],
 ["hatter/lilmonsta",[189950094,"When the Hatter dies, a Demon choosing Lil’ Monsta also picks a Minion to become."]],
 ["hatter/summoner",[2698740832,"If the Summoner creates a second living Demon, the Storyteller decides who dies that night."]],
 ["boffin/drunk",[1061963502,"The Boffin can’t give the Demon the Drunk ability."]],
 ["boffin/goon",[609135801,"The Goon ability can’t turn the Demon good."]],
 ["goon/pithag",[3454937958,"If the Pit-Hag makes an evil player the Goon, their new ability can’t turn them good."]],
 ["boffin/ogre",[1569527115,"The Boffin can’t give the Demon the Ogre ability."]],
 ["ogre/pithag",[4185954474,"If the Pit-Hag makes an evil player the Ogre, their new ability can’t turn them good."]],
 ["ogre/recluse",[4059547494,"If the Recluse registers as evil to the Ogre, tell the Ogre they’re evil."]],
 ["ogre/spy",[1034645328,"The Ogre always sees the Spy as evil."]],
 ["baron/plaguedoctor",[188854741,"Instead of giving the Storyteller the Baron ability, turn up to two players into Outsiders."]],
 ["boomdandy/plaguedoctor",[1174649667,"A player becomes the Boomdandy instead of the Storyteller gaining that ability."]],
 ["eviltwin/plaguedoctor",[4272785937,"A player becomes the Evil Twin instead of the Storyteller gaining that ability."]],
 ["fearmonger/plaguedoctor",[1276014050,"A Minion gains the Fearmonger ability instead of the Storyteller. Tell them."]],
 ["goblin/plaguedoctor",[4127465315,"A Minion gains the Goblin ability instead of the Storyteller. Tell them."]],
 ["marionette/plaguedoctor",[1766810136,"A good neighbour of the Demon becomes the Marionette instead of the Storyteller gaining that ability."]],
 ["plaguedoctor/scarletwoman",[3277267114,"A Minion gains the Scarlet Woman ability instead of the Storyteller. Tell them."]],
 ["plaguedoctor/spy",[2774544938,"A Minion gains the Spy ability instead of the Storyteller. Tell them."]],
 ["plaguedoctor/wraith",[171688259,"A Minion gains the Wraith ability instead of the Storyteller. Tell them."]],
 ["boffin/politician",[607242290,"The Boffin can’t give the Demon the Politician ability."]],
 ["legion/politician",[799438420,"The Politician may register as evil to Legion."]],
 ["pithag/politician",[1557567395,"If the Pit-Hag makes an evil player the Politician, their new ability can’t turn them good."]],
 ["politician/vizier",[2588999216,"The Politician may register as evil to the Vizier."]],
 ["legion/zealot",[3096119115,"The Zealot may register as evil to Legion."]],
 ["vizier/zealot",[201735079,"The Zealot may register as evil to the Vizier."]],
 ["cerenovus/goblin",[1946398775,"The Cerenovus can make someone mad that they’re the Goblin."]],
 ["fearmonger/vizier",[1525858639,"The Vizier wakes with the Fearmonger, learns their choice and can’t force that player’s execution."]],
 ["kazali/marionette",[568911920,"The Marionette enters play after the Demon and must start next to them."]],
 ["lilmonsta/marionette",[568911920,"The Marionette enters play after the Demon and must start next to them."]],
 ["marionette/summoner",[568911920,"The Marionette enters play after the Demon and must start next to them."]],
 ["leviathan/pithag",[2473024449,"Leviathan can only enter play up to day five."]],
 ["pithag/summoner",[2698740832,"If the Summoner creates a second living Demon, the Storyteller decides who dies that night."]],
 ["alhadikhia/mastermind",[1577180009,"If Al-Hadikhia dies by execution while the Mastermind lives, Al-Hadikhia picks three good players that night. Evil wins if all three choose life. Otherwise, good wins."]],
 ["lleech/mastermind",[2215976100,"If the host dies by execution while the Mastermind lives, the Lleech survives but loses its ability."]],
 ["mastermind/vigormortis",[3783545123,"If the Mastermind still has their ability when Vigormortis dies, they keep it."]],
 ["lilmonsta/psychopath",[3328267244,"While babysitting, the Psychopath dies if executed."]],
 ["alhadikhia/scarletwoman",[4229635395,"If the Scarlet Woman becoming the Demon would leave two Demons, they stay the Scarlet Woman."]],
 ["fanggu/scarletwoman",[2969681000,"If the Scarlet Woman becoming the Demon would leave two Demons, they stay the Scarlet Woman."]],
 ["lilmonsta/scarletwoman",[2582223658,"If Lil’ Monsta dies with at least five players alive, the Scarlet Woman babysits for the rest of the game."]],
 ["kazali/summoner",[2698740832,"If the Summoner creates a second living Demon, the Storyteller decides who dies that night."]],
 ["legion/summoner",[4073782255,"Summoning Legion turns all evil players into Legion."]],
 ["lordoftyphon/summoner",[1807634383,"Summon Lord of Typhon next to a Minion. The other neighbour becomes an evil Minion."]],
 ["pukka/summoner",[3352620663,"The Summoner may bring Pukka into play on night two instead of night three."]],
 ["summoner/zombuul",[1501066105,"A dead player summoned as Zombuul has already died once."]],
 ["lilmonsta/vizier",[2817201922,"While babysitting, the Vizier dies if executed."]]
]);
function jinxRows(saved,input,roles){
 const byId=new Map(roles.map(r=>[key(r.id||r.name),r]));
 const teamRank={demon:0,minion:1,townsfolk:2,outsider:3,fabled:4,loric:5};
 const rank=n=>teamRank[byId.get(key(n))?.team]??6;
 const compare=(a,b)=>rank(a)-rank(b)||a.localeCompare(b);
 const selected=new Map(saved.map(([a,b,exclusive,note])=>[pairKey(a,b),{a,b,exclusive,note}]));
 const custom=new Map();
 if(input.jinxAvailable&&Array.isArray(input.jinxPairs)){
  // A live update to a known rule takes priority. Keep the local fallback
  // for scripts opened with only a partial or offline character database.
  for(const {a,b,reason} of input.jinxPairs){
   if(!a||!b)continue;
   const k=pairKey(a,b);
   if(!selected.has(k))selected.set(k,{a:byId.get(key(a))?.name||a,b:byId.get(key(b))?.name||b,exclusive:false,note:''});
   if(typeof reason==='string'&&reason.trim())custom.set(k,reason.trim());
  }
 }
 return Array.from(selected,([k,r])=>{
  const loaded=custom.get(k);
  const quick=briefJinx.get(k);
  const note=loaded&&(!quick||quick[0]!==noteStamp(loaded))?loaded:quick?.[1]||r.note;
  const [a,b]=[r.a,r.b].sort(compare);
  return {...r,a,b,note};
 }).filter(r=>r.note).sort((l,r)=>compare(l.a,r.a)||compare(l.b,r.b));
}

const situational=new Set('Sailor|Preacher|Cult Leader|Innkeeper|Monk|Lycanthrope|Alsaahir|Courtier|Huntsman|Professor|Cannibal|Farmer|Minstrel|Tea Lady|Pacifist|Golem|Klutz|Lunatic'.split('|'));
function gamePace(m,demons,boost){
 if(!demons.length)return null;
 const speed=m.night==null?null:m.night<=1.5?0:m.night<=4?1:2;
 const shield=m.protection<=2?0:m.protection<=3?1:2;
 const base=speed==null?'Variable':[['Standard','Slow','Very slow'],['Fast','Variable','Slow'],['Very fast','Fast','Highly variable']][speed][shield];
 const steps=['Very slow','Slow','Standard','Fast','Very fast'];
 const low=base==='Variable'?1:base==='Highly variable'?0:steps.indexOf(base);
 const high=base==='Variable'?3:base==='Highly variable'?4:low;
 const upper=Math.min(4,high+boost);
 const label=upper===high?base:steps[low]+' to '+(upper===4?'Very Fast':steps[upper]);
 return {label,base,boost,extended:upper>high,upper,speed,shield,special:m.balance==null||demons.some(d=>d.peak==null)};
}
function evaluate(input={}){
 const roles=input.roles||[], labels=new Map(),known=[],missing=[],gaps=[],s={roles:[],rules:!!input.customRules},extra=[];
 const ids=new Set(), seen=new Set(), translated=[];
 for(const raw of roles){
  if(!raw||ids.has(raw.id||raw.name))continue;
  ids.add(raw.id||raw.name);
  if(!core.includes(raw.team)){
   if(['traveller','traveler','loric','fabled'].includes(raw.team)){
    if(raw.custom){const tag='⟦extra'+extra.length+'⟧';labels.set(tag,raw.name);s.roles.push(tag);extra.push({name:tag,team:raw.team});}
    else s.roles.push(raw.name);
    translated.push(raw);
   }
   continue
  }
  let original=root.VersionFData.resolve(raw,db);
  if(original&&!original.custom&&situational.has(original.name))
    original={...original,info:{...original.info,Situational:.25}};
  if(!original){
   missing.push(raw.name||raw.id);
   translated.push({...raw,custom:true,sssHealth:undefined});
   continue;
  }
  let row=original;
  if(original.custom||seen.has(original.name)){
   const marker='⟦role'+known.length+'⟧';
   labels.set(marker,(raw.name||'Homebrew')+(db.some(d=>key(d.name)===key(raw.name))?' (custom)':''));
   row={...original,name:marker};
   if(row.uncertain?.length)gaps.push({name:raw.name,fields:row.uncertain});
   if(!original.custom)gaps.push({name:raw.name,fields:['A duplicate official ability is counted separately. Named interactions use the first copy.']});
  }else if(raw.custom)labels.set(original.name,raw.name+' ('+original.name+')');
  if(original.custom)translated.push({...raw,sssHealth:{...raw.sssHealth,mechanics:original.mechanics}});
  else translated.push({...raw,custom:false,id:raw.custom?raw.id:key(original.name),name:original.name});
  seen.add(original.name);known.push(row);s.roles.push(row.name);
 }
 const name=x=>String(x??'').replace(/⟦(?:role|extra)\d+⟧/g,k=>labels.get(k)||k);
 const baseline=legacy.evaluate({...input,roles:translated});
 s.teensy=baseline.format==='teensyville';
 const result=root.SSS_F_SCORE(s,known);
 const coverage=root.SSS_F_COVERAGE(s,[...known,...extra],result);
 if(missing.length||input.unresolvedCount)coverage.push({checks:all,reason:'Only recognised abilities are included. Complete missing keywords before relying on absence checks.'});
 const affected=(msg)=>/kill|death/i.test(msg)?[7,8]:/protec/i.test(msg)?[3,8]:/evil/i.test(msg)?[6]:/outsider|minion count|starting/i.test(msg)?[5]:/information|disruption|Acrobat/.test(msg)?[1,2,8]:all;
 for(const g of gaps)for(const f of g.fields)coverage.push({checks:affected(f),reason:g.name+' — '+f});
 const has=n=>known.some(r=>r.name===n),solo=has('Legion')&&known.filter(r=>r.team==='demon').length===1;
 const valid=known.filter(r=>!solo||r.team!=='minion');
 const usable=!missing.length&&!input.unresolvedCount;
 const demons=known.filter(r=>r.team==='demon')
 const multi=demons.length>1
 const extraCover=valid.filter(r=>r.team==='minion'&&r.night||r.team==='demon'&&['Ojo','Al-Hadikhia','Legion'].includes(r.name));
 const repeatCover=demons.some(d=>['Shabaloth','Po','Yaggababble'].includes(d.name)||d.custom&&d.demon[0]>1&&d.demon[2]>1);
 const goodExtra=Math.max(0,...result.results.map(r=>r.goodSources.length));
 const notes=baseline.notes.map(n=>({...n})).filter(n=>{
  if(!multi&&n.cat==='C7'&&(n.title==='Demon visibility'||n.title.includes('Identification')))return false
  if(n.title.startsWith('Execution Survival')&&s.roles.includes('Ventriloquist'))return false
  if(n.title==='Demon visibility'){
   n.message=n.message.replace(/ publicly reveals? (?:its|their) presence during play\..*$/,match=>match.startsWith(' publicly reveals ')?' publicly reveals which Demon is in play.':' can each reveal which Demon is in play.')
   n.suggestion=''
  }
  if(n.title.startsWith('Extra nighttime')){
   if(repeatCover||extraCover.length>1)return false;
   const limited=extraCover.length===1&&!(goodExtra>=2&&extraCover[0].sc2?.extraFrequency==='once');
   n.related=[];n.severity=limited?'advisory':'caution';
   n.title=limited?'Extra deaths may support good claims':'Extra night deaths could reveal a good character';
   n.message=limited?'Evil has limited ways to imitate extra night deaths.':extraCover.length?'One extra kill may not explain several good players’ claims.':'Only good characters here have an obvious way to cause extra night deaths.';
   n.suggestion='';
  }
  if(n.title==='Legion — Minion Visibility Warning'){
   n.title='Public Minion abilities'
   n.message='A confirmed Minion could rule out Legion.'
   n.suggestion=''
  }
  if(n.title==='High number of jinxes'){
   n.severity=input.jinxCount>=6?'caution':'advisory';
   n.message='Extra rules can make the game harder to run.'
   n.suggestion=''
  }
  if(n.cat==='compatibility'||n.severity==='dependency')return true;
  if(!usable)return false;
  if(n.cat==='C1')return false;
  if(n.cat==='C7')return n.title==='Public Minion abilities'||n.title==='Demon visibility'||n.title.includes('Identification');
  if(n.cat==='C4'||n.cat==='C3')return /resurrect|Execution Survival|Potential (Character|Alignment) Confirmation/i.test(n.title);
  if(n.cat==='C8')return n.title.startsWith('Extra ')&&!solo&&!result.warn.some(t=>t.startsWith('Acrobat cannot')||t.startsWith('Acrobat has no'));
  if(n.cat==='C5')return /^Predictable Outsider|Observable Outsider/.test(n.title)&&baseline.complete&&!known.some(r=>r.outsiders);
  return false;
 });
 for(const n of notes){
  if(/^Potential (Character|Alignment) Confirmation/.test(n.title))n.severity='warning';
  compactNotice(n,solo);
  if(n.title==='A resurrection could reveal a good player'||(n.title==='A resurrection could reveal a character'&&has('Philosopher')&&has('Professor'))){
    n.severity='caution';n.title='Resurrection could reveal a good player';
    n.message='Only good characters can resurrect players here. Consider adding the Shabaloth.';n.suggestion='';
  }
 }
 function add(id,title,message,severity='caution',suggestion=''){
  notes.push({id:'vf-note-'+notes.length,cat:'C'+id,title,message:name(message),severity,related:[],suggestion})
 }
 const c=result.out,m=result.metrics;
 const assess=usable&&(baseline.complete||(!s.teensy&&(known.length>=20||baseline.teamCounts.townsfolk>=13)&&demons.length>0));
 const capped=s.roles.includes('Spirit of Ivory')&&m.growth>0
 if(capped)c[5].value='Capped (Spirit of Ivory)'
 else c[5].value=m.growth>=3?'High':m.growth?'Possible':'None'
 if(multi&&notes.some(n=>n.title==='Demon visibility'))c[6].value='Publicly identifiable'
 if(!multi&&demons.length)c[6].value='Not applicable'
 const setupText=[]
 const hidden=['Drunk','Lunatic'].filter(has)
 if(s.roles.includes('Sentinel'))setupText.push('The Sentinel lets you add or remove one Outsider.')
 if(has('Xaan'))setupText.push('With the Xaan in play, you choose the Outsider count. That number sets the night the Xaan poisons the Townsfolk.')
 if(has('Huntsman')&&has('Damsel'))setupText.push('If the Huntsman is in play, include the Damsel once.')
 if(has('Lord of Typhon')||has('Kazali'))setupText.push('The '+['Lord of Typhon','Kazali'].filter(has).join(' and the ')+' can change how many Outsiders start in play.')
 if(assess&&!capped&&m.growth>=1.5){
   const sources=result.combo.map(name);
   add(6,'Evil could gain extra votes',list(sources)+' could increase evil’s voting power. Check which abilities can combine.',m.growth>=3?'warning':m.growth>=2?'caution':'advisory');
 }
 if(s.roles.includes('Spirit of Ivory'))c[5].details.push('Spirit of Ivory allows at most one extra evil player.')
 
 for(const r of valid.filter(x=>x.custom&&x.requiredName)){
  const wanted=r.requiredName.trim().toLowerCase();
  if(!input.unresolvedCount&&!roles.some(x=>x?.name?.trim().toLowerCase()===wanted))
   add(5,'Missing required character',name(r.name)+' needs '+r.requiredName+' on the script.','dependency');
 }
 if(usable&&has('Acrobat')&&!result.acroPossible)add(8,'Acrobat needs a trigger','Can anyone be drunk or poisoned while the Acrobat’s ability still works?');
 if(usable&&multi&&has('Lleech')&&!valid.some(r=>r.cover&&(r.custom?['good','both'].includes(r.mechanics?.survival):['townsfolk','outsider'].includes(r.team))))
  add(7,'Lleech may be easy to spot','No good character here can explain surviving execution.','caution');
 const infoSources=valid.filter(r=>r.info&&Object.keys(r.info).length&&(r.name!=='Acrobat'||result.acroPossible)&&(r.name!=='Choirboy'||has('King')));
 const infoBy=label=>infoSources.filter(r=>r.info[label]);
 // Keep the highest numerical disruption scenario. Break ties by evil contribution.
 const strongest=result.scenarios.reduce((a,b)=>!a||b.value>a.value||(a.value===b.value&&b.evil>a.evil)?b:a,null);
 m.netInfo=m.town-m.disruption-.5*(strongest?.evil||0);
 // Run balance checks independently from completeness. Keep setup and timing safeguards.
 const assessInfo=assess||(usable&&!s.teensy&&known.length>=13&&baseline.teamCounts.townsfolk>=6&&
   (baseline.teamCounts.minion>0||solo)&&demons.length>0);
 const net=m.netInfo;
 if(assessInfo&&(net<.75||net>7)){
   if(net<.75){
     const severe=net< -1, scarce=m.town<6, disrupted=m.disruption>6;
     const severity=severe?'warning':'caution';
     if(scarce&&disrupted){
       add(1,severe?'Severe information imbalance':'Information imbalance','Good players have very few sources of information and several ways for that information to become unreliable, making it extremely difficult to identify the Demon.',severity,'Consider adding information-gathering Townsfolk and reducing the number of abilities that cause misinformation.');
       notes.at(-1).related=['C2'];
     }else if(scarce){
       if(severe)add(1,'Insufficient Town information','Good players may have very little information available to identify the Demon, leaving them heavily reliant on guesswork.',severity,'Consider adding Townsfolk who receive starting information or gain information each night.');
       else add(1,'Limited Town information','Good players may struggle to gather enough reliable information to identify the Demon.',severity,'Consider adding more Townsfolk who gain information throughout the game.');
     }else if(disrupted){
       if(severe)add(2,'Overwhelming information disruption','Good players may receive so much misinformation that reliably identifying the Demon becomes extremely difficult.',severity,'Consider replacing some characters that cause misinformation with characters that provide reliable information.');
       else add(2,'High information disruption','The amount of misinformation in play may make it difficult for good players to determine which information they can trust.',severity,'Consider reducing the number of abilities that cause drunkenness, poisoning or false information.');
     }else{
       add(1,'Unreliable Town information','Good players may struggle to identify the Demon because too much of the available information could be unreliable.',severity,'Consider adding more information-gathering Townsfolk or reducing information disruption.');
       notes.at(-1).related=['C2'];
     }
   }else if(net>=7.75)add(1,'Overwhelming Town information','Evil may have too few ways to disrupt the information available to good players, making it extremely difficult to build believable false worlds and conceal the Demon.','warning','Consider replacing some information-gathering Townsfolk or introducing more evil characters that can disrupt information.');
   else add(1,'High Town information','Good players may have enough reliable information to identify the Demon too easily, making it difficult for evil players to maintain convincing bluffs.','caution','Consider reducing the number of information-gathering Townsfolk or adding more information disruption.');
   notes.at(-1).netBalance=true;
 }
 if(assess){
   const first=new Set(['Balloonist','Chambermaid','Dreamer','Empath','Fortune Teller','General','High Priestess','Mathematician','Snake Charmer','Village Idiot']);
   const covered=valid.filter(r=>r.team==='townsfolk'&&(r.custom?r.mechanics?.firstNightInfo==='yes':first.has(r.name))).length>=2;
   for(const [label,title,min,max] of [['YSK','starting',covered?0:1,4],['Ongoing Info','ongoing',3,7],['Once Per Game Info','single-use',0,4]]){
     if(net>7&&label==='Ongoing Info'&&infoBy(label).length>7)continue;
     const num=infoBy(label).length;
     if(net< -1&&m.town<6&&num<min)continue;
     if(num<min||num>max)add(1,(num<min?'Limited ':'Excessive ')+title+' information',
       num<min?'Consider adding more '+title+' information to help good compare claims.':
       num+' characters can provide '+title+' information. Consider mixing in other ability types.');
   }
  if(m.confirmation>=3)add(4,'Several roles can confirm themselves','Check that evil still has believable bluffs.','caution');
 }
 if((assess||s.teensy&&usable)&&!solo&&result.setup.length){
   const count=baseline.teamCounts.outsider,need=result.potential,slots=baseline.teamCounts.minion;
   if(need>count){
     const reason=has('Hermit')&&need===count+1?' The Hermit’s −1 modifier can bring that setup within range.':
       has('Balloonist')&&result.required<=count?' The Balloonist’s extra Outsider is optional.':'';
     add(5,'Outsider shortage','Some setups could require '+need+' Outsiders, but only '+count+' are listed.'+reason,'warning');
   }else if(need===count&&need>0){
     add(5,'All Outsiders could be in play',hidden.length?'The '+hidden.join(' and the ')+' may conceal the true Outsider count, leaving evil more room to bluff.':'All Outsiders could be accounted for, potentially limiting evil’s bluffing opportunities.',hidden.length?'advisory':'caution');
   }
   if(baseline.complete&&m.need>slots)add(5,'Minion shortage','Some setups could require '+m.need+' Minions, but only '+slots+' are listed.','warning');
   else if(baseline.complete&&m.need===slots&&slots>3&&c[4].value==='Limited variety')add(5,'Limited Minion variety','All '+slots+' Minions could be in play.','advisory');
 }
 if(usable&&multi&&c[6].value==='Advisory'&&!has('Legion')&&!has('Lleech')&&!notes.some(n=>n.cat==='C7'))
   add(7,'The Demon may be easy to spot',c[6].why,c[6].why.includes('returning player')?'caution':'advisory');
 const infoNotice=net>7&&notes.find(n=>n.netBalance&&n.cat==='C1');
 const pace=gamePace(m,result.results,infoNotice?(infoNotice.severity==='warning'?2:1):0);
 const unique=xs=>[...new Set(xs)];
 const global=unique(coverage.filter(g=>g.checks.length===8).map(g=>name(g.reason)));
 const scoped=coverage.filter(g=>g.checks.length!==8);
 const categories=baseline.categories.map((cat,i)=>{
   const x=c[i],warnings=notes.filter(n=>n.cat===cat.id||n.related?.includes(cat.id));
   const first=['warning','dependency','caution','advisory'].map(k=>warnings.find(n=>n.severity===k)).find(Boolean);
   let status=x.value,why=x.why;
   if(i===1&&result.boundsC2[0]!==result.boundsC2[1])status=result.boundsC2.join(' to ');
   if(i===3&&status==='None'&&first){status='Check interactions';why='A public effect may confirm a claim even without a direct confirmation ability.';}
   if(i===6&&status==='Not applicable')why='There is only one Demon option, so players already know which Demon to expect.';
   if(i===7)why='Possible burst of deaths before protection.';
   if(i===4&&s.teensy)why='Setup uses the smaller Teensyville starting counts.';
   if(!known.some(r=>r.team==='demon')&&[1,4,5,6,7].includes(i)){status='Needs a Demon';why='Choose a Demon to compare these effects.';}
   const details=x.details.filter(t=>!t.endsWith(' — None')&&!t.startsWith('Acrobat cannot')&&!t.startsWith('Acrobat has no')).map(name);
   if(i===1){
    if(!result.scenarios.length)details.splice(0,details.length);
   }
   if(i===1){
    const byBand=new Map();
    for(const a of result.scenarios){
     const band=a.rating+(a.forced?' · forced false Townsfolk information':'');
     if(!byBand.has(band))byBand.set(band,[]);
     byBand.get(band).push(name(a.demon));
    }
    details.splice(0,result.scenarios.length,...[...byBand].map(([band,names])=>band+' — '+names.join(', ')));
   }
   if(i===7){
    const demonCaps=known.filter(r=>r.team==='demon').map(r=>name(r.name)+' '+(r.demon[0]??'variable'));
    if(demonCaps.length)details.unshift('Demon alone — '+demonCaps.join(', '));
    const minions=valid.filter(r=>r.team==='minion'&&r.night).map(r=>name(r.name)+' '+(r.night[0]??'variable'));
    if(minions.length)details.unshift('Possible additional Minion deaths — '+minions.join(', '));
   }
   if(i===4){
    details.splice(0,details.length,...setupText)
    // Count identities before translating custom names. A dual modifier appears in both lists.
    const outsiders=valid.filter(r=>r.outsiders)
    const sentinel=s.roles.includes('Sentinel')
    cat.sentinel=sentinel
    cat.count=valid.filter(r=>r.outsiders||r.minions).length+Number(sentinel)
    const characters=outsiders.map(r=>name(r.name)).sort()
    if(sentinel)characters.push('Sentinel')
    const modifiers=Object.fromEntries(outsiders.map(r=>[name(r.name),r.outsiders]))
    if(sentinel)modifiers.Sentinel=[-1,0,1]
    cat.details=[{label:'Changes the Outsider count',characters,count:characters.length,sentinel,modifiers}]
    const minions=valid.filter(r=>r.minions)
    const minionMods=minions.map(r=>name(r.name))
    if(minionMods.length)cat.details.push({label:'Changes the Minion count',count:minionMods.length,characters:minionMods,modifiers:Object.fromEntries(minions.map(r=>[name(r.name),r.minions]))})
   }
   if(i===2){
    const direct=valid.filter(r=>r.defence||r.name==='Princess').map(r=>name(r.name))
    cat.count=direct.length
    const redirects=valid.filter(r=>r.tags.includes('Protection')&&!r.defence&&!r.tags.includes('Execution Survival')&&r.name!=='Princess').map(r=>name(r.name))
    if(redirects.length)cat.details.push({label:'Other protection or redirection',characters:redirects,count:redirects.length})
    cat.details=[{label:'Direct night protection',characters:direct,count:direct.length},...cat.details.filter(d=>d.label!=='Protection')]
    if(s.roles.includes('Storm Catcher'))cat.details.push({label:'Conditional protection',characters:['Storm Catcher'],count:1})
    if(s.roles.includes('Ventriloquist'))cat.details.push({label:'Possible execution survival',characters:['Ventriloquist'],count:1})
   }
   if(i===7){
    const day=cat.details[1]
    for(const f of ['Big Wig','Doomsayer'])if(s.roles.includes(f)&&!day.characters.includes(f)){day.characters.push(f);day.count++;day.status=null}
   }
   if(i===5){
    cat.spirit=false
    cat.count=valid.filter(r=>r.growth&&r.growth!=='majority'&&result.setup.length).length
    cat.details=cat.details.map(d=>{const characters=d.characters.filter(x=>x!=='Legion'&&result.setup.length);return {...d,characters,count:characters.length}})
   }
   const limits=unique(scoped.filter(g=>g.checks.includes(i+1)).map(g=>name(g.reason)));
   const bySource=details.map(t=>{
     const idx=t.indexOf(' — ');
     if(idx<0)return t;
     const label=t.slice(0,idx),members=t.slice(idx+3);
     const lists=['Starting','Ongoing','Single-use or triggered','Drunkenness','Poisoning','Must-be-False Information','Misregistration','Mistaken Identity','Direct night protection','Other protection or redirection','Ability blocks','Resurrection','Public','Private','Possible execution cover','Potential good-only survival','Setup','In play','Reversible','Additional night sources','Day sources','Separate endgame','Recurring extra night potential','Variable or inherited effects'];
     return lists.includes(label)&&!valid.some(r=>r.custom&&name(r.name).includes(','))?label+' ('+members.split(', ').length+') — '+members:t;
   });
   // The meter counts distinct sources. Bands use the weighted model.
   if(i===1){
    const tags=['Drunkenness','Poisoning','Must-be-False Information','Misregistration','Mistaken Identity'];
    const seen=new Set();
    cat.details=tags.map(t=>{
     const rows=valid.filter(r=>r.tags.includes(t)&&r.name!=='Acrobat'&&!r.detectTags?.includes(t));
     rows.forEach(r=>seen.add(r.name));
     return {label:t,characters:rows.map(r=>name(r.name)).sort(),count:rows.length}
    }).filter(d=>d.count||tags.indexOf(d.label)<2||d.label==='Misregistration');
    cat.count=seen.size;
   }
   if(i===0){
    cat.count=infoSources.length;
    cat.details=infoRows(cat.details,infoSources,name);
    const indirect=infoBy('Situational').map(r=>name(r.name)).sort();
    if(indirect.length)cat.details.push({label:'Situational information',count:indirect.length,characters:indirect});
   }
   if(i===7&&!result.acroPossible){
     const row=cat.details[2];
     if(row.characters.includes('Acrobat')){row.characters=row.characters.filter(n=>n!=='Acrobat');row.count=row.characters.length;row.status=null}
   }
   return {...cat,name:i===7?'Nighttime lethality':i===4?'Outsider & Minion setup':x.name,status,why:name(why),explain:unique(bySource),limits,noticeId:first?.id,noticeTitle:first?.severity,tone:!first||first.severity==='advisory'?'neutral':first.severity==='caution'?'warn':'danger'};
 });
 const interactions=jinxRows(result.interactions,input,translated);
 for(const row of result.results){
  row.name=name(row.name);row.helpers=row.helpers.map(name);row.goodSources=row.goodSources.map(([n,v])=>[name(n),v])
 }
 return {...baseline,pace,categories,notes,known:known.length,unknown:missing,metadataGaps:[],partial:!!(global.length||scoped.length),global,interactions,sc2:result};
}
root.SSSHealth=Object.freeze({...legacy,evaluate,version:'Beta v2.3'});
})(window);
