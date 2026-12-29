// F.6. A read-only index for discovery. No changes to Health Check tags or scoring.
(()=>{
'use strict';
const key=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const official=new Map(SSS_F_DB.map(r=>[key(r.name),r]));
const source=new Map(VersionFSurvey.groups.flatMap(([, ,rows])=>rows.map(([tag,label])=>[tag,label])));
const groups=[];
let group;
function start(title){group={title,items:[]};groups.push(group)}
// An explicit list replaces the broad tag for official characters. Otherwise use
// that tag with optional additions and exclusions. Custom roles use survey answers.
function option(label,tag='',ids=null,custom=null,aliases='',add='',remove=''){
 const words=s=>new Set(s.split(' ').filter(Boolean));
 const only=ids===null?null:words(ids),plus=words(add),minus=words(remove);
 const match=c=>c.known ? (only?only.has(c.id):!minus.has(c.id)&&(c.has(tag)||plus.has(c.id)))
   : custom?custom(c):c.has(tag);
 group.items.push({label,match,terms:[label,tag,source.get(tag),aliases].filter(Boolean)});
}
const anyTag=(...tags)=>c=>tags.some(c.has);
const publicRoles='alsaahir cultleader gossip juggler slayer damsel klutz moonchild goblin psychopath alhadikhia banshee vizier fearmonger leviathan yaggababble';
const publicTest=anyTag('Public Declaration','Public Announcement');
const declarations=label=>option(label,'Public Announcement',publicRoles,publicTest,'public declaration announce publicly');
const effect=(what,stem,mode,ids)=>option(mode==='self'?(stem==='drunk'?'Drunk':'Poisoned'):what,what,ids,
 c=>c.has(what)&&(mode==='cause'?!['self','detect','functional','duplicate'].includes(c.m[stem+'Target']):
 mode==='self'?['self','functional','duplicate'].includes(c.m[stem+'Target']):c.m[stem+'Target']==='detect'),stem);
const learnTag=c=>['YSK','Ongoing Info','Once Per Game Info','Learns Character','Learns Grimoire'].some(c.has);
const canLearn=c=>!c.m.recipient||c.m.recipient==='both'||c.m.recipient===c.teamSide;
const falseInfo='vortox puzzlemaster savant';
const block='preacher exorcist princess';
const abilityCopies='alchemist cannibal philosopher pixie hermit';
const deathProtection='fool innkeeper mayor monk pacifist sailor soldier tealady devilsadvocate vizier lleech psychopath zombuul';
start('Learn');
option('Starting information','YSK',null,c=>canLearn(c)&&c.has('YSK'),'first night starts knowing','godfather mezepheles yaggababble widow summoner eviltwin');
option('Ongoing information','Ongoing Info',null,c=>canLearn(c)&&c.has('Ongoing Info'),'recurring','', 'exorcist snakecharmer');
option('One-off information','Once Per Game Info',null,c=>canLearn(c)&&c.has('Once Per Game Info'),'one off once','widow','nightwatchman virgin slayer moonchild');
option('Another character','Learns Character','dreamer grandmother king pixie ravenkeeper undertaker boffin spy widow washerwoman investigator librarian godfather gambler cannibal',c=>canLearn(c)&&c.has('Learns Character'),'identity character names');
option('The Grimoire','Learns Grimoire');
start('Detect');
for(const [label,tag,ids] of [
 ['Good players','Good','grandmother steward villageidiot lycanthrope seamstress'],
 ['Evil players','Evil','bountyhunter chef clockmaker empath noble oracle shugenja villageidiot seamstress'],
 ['Townsfolk','Townsfolk','virgin washerwoman pixie professor'],
 ['Outsiders','Outsider','librarian godfather'],
 ['Minions','Minion','investigator towncrier clockmaker'],
 ['Demons','Demon','choirboy flowergirl fortuneteller knight sage slayer snakecharmer golem puzzlemaster clockmaker']
])option(label,tag+' Detection',ids);
effect('Drunkenness','drunk','detect','acrobat');effect('Poisoning','poison','detect','acrobat');
option('Ability failures','Ability Malfunction Detection');
start('Cause');
effect('Drunkenness','drunk','cause','courtier innkeeper minstrel philosopher sailor goon puzzlemaster sweetheart');
effect('Poisoning','poison','cause','snakecharmer poisoner widow xaan lleech nodashii pukka vigormortis');
option('Madness','Madness','cerenovus harpy',c=>c.has('Madness')&&c.m.madnessWho!=='self');
option('False information','Must-be-False Information',falseInfo,anyTag('Must-be-False Information','Misinformation'),'lies misinformation');
option('Misregistration','Misregistration','fortuneteller lycanthrope',c=>c.has('Misregistration')&&c.m.register!=='detect','register');
option('Mistaken identity','Mistaken Identity');
option('Extra deaths','Extra Deaths');
option('Executions','Causes Execution');
declarations('A public announcement');
start('Kill');
option('During the day','Day Kills',null,null,'daytime','', 'tinker');
option('At night','Night Kill',null,null,'nighttime','gossip moonchild');
option('Multiple players','Multi Kill',null,c=>c.has('Multi Kill')||+c.m.dayKills>1||+c.m.nightKills>1,'several','boomdandy riot harpy');
const protect=(self,exec=false)=>c=>{
 if(!c.has(exec?'Execution Survival':'Protection')||(!exec&&c.m.preventsNightDeath==='no'))return false;
 const s=c.r.ability||'';
 if(/not yourself|other players|neighbors|neighbours/i.test(s))return !self;
 if(/you (?:can.?t|cannot) die|you are safe|you don.t die|if you are executed/i.test(s))return self;
 return true;
};
start('Protect themselves from');
option('Demon attacks','Protection','soldier fool innkeeper mayor sailor lleech',protect(true));
option('Night deaths','Protection','fool innkeeper mayor sailor lleech',protect(true));
option('Executions','Execution Survival','fool pacifist sailor devilsadvocate psychopath vizier lleech',protect(true,true));
option('Their first death','First Death','fool zombuul');
start('Protect others from');
option('Demon attacks','Protection','innkeeper monk tealady princess lycanthrope exorcist',protect(false));
option('Night deaths','Protection','innkeeper tealady',protect(false));
option('Executions','Execution Survival','tealady devilsadvocate pacifist',protect(false,true));
start('Have an ability triggered by');
option('Their death','Upon Death',null,c=>c.has('Upon Death')&&!/another player dies/i.test(c.r.ability),'when killed','saint');
option('Another player’s death','Upon Death','grandmother pixie bountyhunter choirboy scarletwoman godfather minstrel mastermind cannibal',c=>c.has('Upon Death')&&/another|a player|other player/i.test(c.r.ability),'when killed');
option('Demon attacks','Demon Bane','banshee choirboy grandmother sage ravenkeeper');
option('Nominations','Nominations','virgin golem witch goblin riot princess fearmonger towncrier');
option('Voting','Voting','flowergirl vizier legion butler');
option('Executions','Execution','cannibal minstrel princess undertaker saint boomdandy eviltwin fearmonger goblin mastermind leviathan atheist devilsadvocate pacifist psychopath');
option('Madness','Madness','pixie mutant',c=>c.has('Madness')&&c.m.madnessWho!=='other');
start('Change');
option('Alignments','Alignment Change');
option('Characters','Character Change',null,null,'swap transform','fanggu imp');
option('The Demon','Demon Swapping',null,null,'swap change','barber hatter');
option('Ability targets','Bouncing',null,null,'redirection redirect');
option('Win conditions','Extra Win/Loss Condition');
option('Voting rules','Voting',null,anyTag('Voting','Voting Restriction'),'votes','', 'flowergirl');
option('Nomination rules','Nominations','golem banshee riot',c=>c.has('Nominations')&&/only nominate|nominate twice/i.test(c.r.ability));
start('Change the number of');
const countChange=(...types)=>c=>types.some(t=>c.m['setup'+t]&&c.m['setup'+t]!=='0');
option('Townsfolk/Outsiders','Outsider Manipulation',null,c=>c.has('Outsider Manipulation')||countChange('Townsfolk','Outsider')(c),'setup outsider count','atheist');
option('Minions/Demons','Modifies Setup','lilmonsta lordoftyphon legion summoner atheist',c=>countChange('Minion','Demon')(c),'setup');
option('Duplicate characters','','villageidiot legion',c=>/copies|duplicates/i.test(c.r.ability),'extra copies');
start('Give information to');
option('Good players','','nightwatchman widow eviltwin banshee vizier alhadikhia fearmonger leviathan',c=>learnTag(c)&&['both','good'].includes(c.m.recipient),'good info');
option('Evil players','Evil Info',null,c=>c.has('Evil Info')||(learnTag(c)&&['both','evil'].includes(c.m.recipient)),'evil information','nightwatchman preacher poppygrower banshee vizier alhadikhia fearmonger leviathan');
option('Everyone','Public Announcement','alhadikhia banshee fearmonger vizier leviathan');
start('Disrupt');
option('Evil information','Evil Info Disruption',null,c=>c.has('Evil Info Disruption')||c.m.falseScope==='evil','evil info','courtier innkeeper sailor goon sweetheart minstrel poisoner widow');
option('Good information','','vortox puzzlemaster courtier innkeeper minstrel philosopher sailor goon sweetheart poisoner widow snakecharmer xaan nodashii vigormortis lleech pukka drunk marionette lunatic spy recluse fortuneteller lycanthrope',c=>anyTag('Drunkenness','Poisoning','Misregistration','Must-be-False Information','Misinformation')(c)&&c.m.falseScope!=='evil'&&c.m.drunkTarget!=='detect'&&c.m.poisonTarget!=='detect','good info');
start('Prevent');
option('Abilities','Ability Block',block);
option('Demon attacks','','princess lycanthrope exorcist',c=>c.m.replacesDemonKill==='yes'||c.has('Ability Block')&&/demon/i.test(c.r.ability));
option('Deaths','Protection',deathProtection+' princess lycanthrope exorcist',anyTag('Protection','Execution Survival','First Death'));
option('Executions','','legion',c=>/execution(?:s)? (?:fail|cannot)|can.t be executed/i.test(c.r.ability));
option('Nominations','','golem',c=>c.has('Nominations')&&/only nominate|cannot nominate|can.t nominate/i.test(c.r.ability));
option('A player from voting','Voting Restriction','butler',c=>(c.has('Voting Restriction')||c.m.voteEffect==='limit')&&!/must vote/i.test(c.r.ability),'votes');
option('Information','','poppygrower organgrinder',c=>c.has('Evil Info Disruption')||c.m.voteEffect==='secret');
start('Resurrect');
const revive=side=>c=>c.has('Resurrection')&&(!side||!c.m.reviveWho||['both',side].includes(c.m.reviveWho));
option('Good characters','Resurrection','professor shabaloth alhadikhia',revive('good'));
option('Evil characters','Resurrection','shabaloth alhadikhia',revive('evil'));
option('Any character','Resurrection',null,revive(),'all');
start('Gain the ability of');
const copy=c=>c.has('Ability Copying')&&!['other','story'].includes(c.m.changeWho);
option('Good characters','Ability Copying','cannibal philosopher pixie hermit',c=>copy(c)&&!/only evil|any minion|any demon/i.test(c.m.changeWhat||''),'borrow');
option('Evil characters','Ability Copying','alchemist cannibal',c=>copy(c)&&!/only good|any townsfolk|any outsider/i.test(c.m.changeWhat||''),'borrow');
option('Any character','Ability Copying',abilityCopies,copy,'all borrow');
start('Give abilities to');
const grant=c=>c.has('Ability Copying')&&['other','both','story'].includes(c.m.changeWho);
// Keep custom-only options in the index even when they have no visible matches.
option('Good characters','','',c=>grant(c)&&c.m.changeWho!=='story'&&!/only evil/i.test(c.m.who||''));
option('Evil characters','','boffin',c=>grant(c)&&c.m.changeWho!=='story'&&!/only good/i.test(c.m.who||''));
option('Any character','','boffin plaguedoctor',grant,'all');
option('The Storyteller','','plaguedoctor',c=>grant(c)&&c.m.changeWho==='story');
start('Require');
option('Another character','Adds Character','choirboy huntsman',c=>!!c.m.requiredName||c.has('Adds Character'),'setup');
option('Duplicate characters','','legion',c=>/must.*(?:copies|duplicates)/i.test(c.r.ability),'multiple copies');
option('A player to vote','Voting Restriction','zealot',c=>anyTag('Voting Restriction','Voting')(c)&&/must vote/i.test(c.r.ability),'voting compulsory');
declarations('A public declaration');
option('Storyteller judgement','Storyteller Involvement',null,null,'ST decision judgment');
start('Use their ability');
option('Once per game','Once Per Game',null,null,'one use','artist fisherman juggler puzzlemaster princess virgin damsel');
option('Once per day','Once Per Day',null,null,'daily','alsaahir amnesiac gossip savant');
function timing(label,re,aliases){group.items.push({label,terms:[label,aliases],match:c=>re.test(c.r.ability)})}
timing('Every night',/\b(?:each|every) night(?![\w*])/i,'each night');
timing('Every night* (not the 1st night)',/\b(?:each|every) night\*/i,'each night* except first');
timing('Every day',/\b(?:each|every) day\b/i,'each day daily');
start('Confirm');
option('Their character','Self-confirming',null,null,'themselves self confirmation','eviltwin');
option('Their alignment','','',c=>c.has('Self-confirming')&&/alignment|you are (good|evil)/i.test(c.r.ability),'self confirmation');
option('Another player’s character','','grandmother undertaker ravenkeeper spy widow gambler',c=>c.has('Learns Character')&&/their character|grimoire/i.test(c.r.ability),'character names');
option('Another player’s alignment','','steward grandmother bountyhunter villageidiot spy widow',c=>c.has('Good Detection')||c.has('Evil Detection'),'good evil');
start('Become');
effect('Drunkenness','drunk','self','sailor organgrinder villageidiot drunk innkeeper courtier');
effect('Poisoning','poison','self','poisoner widow cannibal');
option('Mad','Madness','mutant pixie',c=>c.has('Madness')&&c.m.madnessWho!=='other');
start('Register as');
for(const [name,ids] of Object.entries({Good:'spy',Evil:'recluse',Townsfolk:'spy',Outsider:'spy',Minion:'recluse legion',Demon:'recluse',Dead:'zombuul'})){
 // Another sentence can mention an unrelated team or character type.
 const readsAs=new RegExp('\\b(?:mis)?register(?:s|ing)?\\b[^.!?;]*\\b'+name+'\\b','i');
 option(name,'Misregistration',ids,c=>c.has('Misregistration')&&c.m.register!=='detect'&&readsAs.test(c.r.ability),'misregister');
}
start('Die from');
option('Their own ability','','acrobat gambler grandmother gossip tinker imp fanggu lleech alhadikhia mutant boomdandy assassin yaggababble',c=>/you (?:might |may )?die|kill yourself/i.test(c.r.ability),'self death');
const root=$('vf-key-filter'),openButton=$('vf-filter-button'),column=root.querySelector('.vf-key-options'),
 search=root.querySelector('input[type=search]'),sentence=$('f6-sentence'),list=$('f6-list'),count=$('f6-count'),
 clear=root.querySelector('[data-clear]');
let current=null,selected=[],pool=[],available=new Set(),ready=false,delay,layoutFrame;
const normal=s=>String(s).toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9*]+/g,' ').trim();
function indexRole(r){
 const base=!isCustom(r)?r:state.official.find(x=>x.id===officialSource(r)&&x.team===r.team&&x.ability===r.ability)||v91InheritedOfficial(r);
 const id=base?key(base.id):'',entry=base&&(official.get(id)||official.get(key(base.name)));
 const known=!!entry,meta=r.sssHealth||{},m=meta.mechanics||{};
 const tags=new Set(known?entry.tags:Array.isArray(meta.tags)?meta.tags:[]);
 const ctx={r,id:entry?key(entry.name):id,known,m,has:t=>tags.has(t),teamSide:['demon','minion'].includes(r.team)?'evil':'good'};
 const hits=new Set();
 if(known||tags.size)for(const g of groups)for(const opt of g.items)if(opt.match(ctx))hits.add(opt);
 return {r,hits};
}
function buildIndex(){
 const unique=new Map();
 for(const r of roles())if(!unique.has(r.id)&&(BASE_TEAMS.includes(r.team)||r.sssHealth?.tags?.length))unique.set(r.id,r);
 pool=[...unique.values()].map(indexRole).filter(x=>x.hits.size).sort((a,b)=>CATEGORIES.indexOf(a.r.team)-CATEGORIES.indexOf(b.r.team)||a.r.name.localeCompare(b.r.name));
 // Availability comes from the same matches as the results. Rebuild when the
 // modal opens to pick up all homebrew additions, edits and removals.
 available=new Set();
 for(const {hits} of pool)for(const opt of hits)available.add(opt);
}
const animate=(el,frames,duration=195)=>v71Motion()&&el.animate&&el.animate(frames,{duration,easing:'cubic-bezier(.2,.75,.25,1)'});
const make=(tag,cls,txt)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(txt)el.textContent=txt;return el};
const button=(cls,txt)=>{const el=make('button',cls,txt);el.type='button';return el};
const lower=s=>s.replace(/^[A-Z]/,c=>c.toLowerCase());
const preserve=/^(Townsfolk|Outsiders?|Minions?|Demons?|Storyteller)\b/;
function renderSentence(){
 const old=new Map([...sentence.children].map(n=>[n.dataset.part,n]));
 const next=[];
 function phrase(txt,id,remove){
  let el=old.get(id);
  if(!el){
   el=button('f6-word',txt);el.dataset.part=id;
   el.setAttribute('aria-label','Remove '+txt);
   el.onclick=()=>{remove();(sentence.querySelector('button:last-of-type')||column.querySelector('[aria-expanded=true]')||search).focus({preventScroll:true})};
  }
  next.push(el)
 }
 if(!current)next.push('…');
 else{
  next.push(' ');phrase(lower(current.title),'title:'+current.title,()=>chooseGroup(null));
  selected.forEach((opt,i)=>{
   next.push(i?' or ':' ');
   phrase(preserve.test(opt.label)?opt.label:lower(opt.label),'end:'+opt.label,()=>toggle(opt));
  });
  next.push(selected.length?'.':'…')
 }
 sentence.classList.toggle('complete',ready);
 sentence.replaceChildren(...next);
 for(const n of sentence.children)if(!old.has(n.dataset.part))animate(n,[{opacity:0,translate:'-5px 0'},{opacity:1,translate:'0 0'}],145)
}
function syncOptions(){
 for(const g of groups){
  const active=g===current;
  g.node.classList.toggle('open',active);
  g.head.setAttribute('aria-expanded',String(active));
  g.section.inert=!active;
  g.count.textContent=active&&selected.length?selected.length+' selected':'';
  for(const opt of g.items){
   opt.box.checked=selected.includes(opt);
   opt.box.disabled=!available.has(opt)||(!opt.box.checked&&selected.length===2&&active);
  }
 }
 clear.disabled=!current&&!search.value;
}
function results(){
 const found=ready?pool.filter(x=>selected.some(opt=>x.hits.has(opt))):[];
 count.textContent=ready?String(found.length):'';
 const old=new Map();
 for(const row of [...list.children]){
  if(!row.dataset.key){row.remove();continue}
  const rect=row.getBoundingClientRect();
  row.getAnimations().forEach(a=>a.cancel());
  old.set(row.dataset.key,{row,rect})
 }
 const rows=[];
 function add(id,create){
  const prev=old.get(id);
  const row=prev?.row||create();
  row.dataset.key=id;
  rows.push({row,rect:prev?.rect});old.delete(id)
 }
 let last;
 for(const {r} of found){
  if(last!==r.team){
   add('team:'+r.team,()=>make('div','team-heading',LABELS[r.team]||r.team));last=r.team;
  }
  add('role:'+r.id,()=>{
   const tmp=make('template');tmp.innerHTML=libraryCharacterRow(r);
   return tmp.content.firstElementChild;
  })
 }
 const viewport=list.getBoundingClientRect();
 list.replaceChildren(...rows.map(x=>x.row));
 if(!rows.length||!rows.some(x=>x.rect))list.scrollTop=0;
 if(!rows.length){
  const empty=state.fullData?'No matches in your Library. Try another option.':'No matches in the starter Library. Load official data for more characters.';
  const msg=make('div','f6-empty',ready?empty:'Select a keyword to find matching characters.');
  list.append(msg);animate(msg,[{opacity:0},{opacity:1}],260)
 }
 if(!v71Motion())return;
 const positions=rows.map(({row})=>row.getBoundingClientRect());
 for(const {row,rect} of old.values()){
  if(rect.bottom<viewport.top||rect.top>viewport.bottom)continue;
  row.inert=true;row.setAttribute('aria-hidden','true');delete row.dataset.key;
  Object.assign(row.style,{position:'absolute',pointerEvents:'none',width:rect.width+'px',top:rect.top-viewport.top+list.scrollTop+'px',left:'0',margin:0,overflow:'hidden'});
  list.append(row);
  const a=animate(row,[{opacity:1,transform:'translateX(0)'},{opacity:0,transform:'translateX(9px)'}],125);
  if(a)a.onfinish=()=>row.remove();else row.remove()
 }
 rows.forEach(({row,rect},i)=>{
  const y=positions[i];
  if(y.bottom<viewport.top-15||y.top>viewport.bottom+15)return;
  if(!rect)animate(row,[{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}],220);
  else if(Math.abs(rect.top-y.top)>.5)animate(row,[{transform:'translateY('+(rect.top-y.top)+'px)'},{transform:'translateY(0)'}],235)
 })
}
function chooseGroup(g){
 clearTimeout(delay);cancelAnimationFrame(layoutFrame);
 current=g;selected=[];ready=false;
 if(search.value){search.value='';filterOptions()}
 syncOptions();renderSentence();results();
 if(g){
  const offset=g.node.offsetTop-column.scrollTop;
  const bottom=offset+g.head.offsetHeight+g.section.firstElementChild.scrollHeight;
  if(offset<0||bottom>column.clientHeight||groups.some(x=>x.node.offsetTop<g.node.offsetTop&&x.section.offsetHeight>0)){
   // Follow the header as the previous accordion contracts.
   const align=()=>{column.scrollTop=g.node.offsetTop};
   align();if(v71Motion()){
    const start=performance.now();
    function step(){align();if(performance.now()-start<245)layoutFrame=requestAnimationFrame(step)}
    layoutFrame=requestAnimationFrame(step)
   }
  }
 }
}
function toggle(opt){
 if(!current||!current.items.includes(opt)||!available.has(opt))return;
 const remove=selected.includes(opt);
 if(!remove&&selected.length>=2)return;
 selected=remove?selected.filter(o=>o!==opt):[...selected,opt];
 clearTimeout(delay);
 ready=remove&&!!selected.length;
 syncOptions();renderSentence();
 if(search.value)filterOptions();
 if(!selected.length||ready||!v71Motion()){ready=!!selected.length;sentence.classList.toggle('complete',ready);results();return}
 delay=setTimeout(()=>{ready=true;sentence.classList.add('complete');results()},220);
}
function filterOptions(){
 const q=normal(search.value);
 let visible=0;
 for(const g of groups){
  let matches=0;
  for(const o of g.items){
   const fits=available.has(o)&&(!q||q.split(' ').every(w=>o.lookup.includes(w)));
   if(fits)matches++;
   o.row.hidden=!fits&&!selected.includes(o);
  }
  g.node.hidden=!matches&&current!==g;
  if(matches)visible++;
  g.hint.textContent=q&&matches?g.items.filter(x=>!x.row.hidden).map(x=>x.label).join(' · '):'';
  g.hint.hidden=!g.hint.textContent||g===current;
 }
 noMatch.hidden=visible>0;
 clear.disabled=!current&&!search.value;
}
groups.sort((a,b)=>a.title.localeCompare(b.title,'en-GB'));
for(const [i,g] of groups.entries()){
 g.node=make('div','f6-group');g.head=button('f6-group-title',g.title+'…');
 g.count=make('small');g.head.append(g.count);
 g.hint=make('span','f6-hint');g.hint.hidden=true;g.head.append(g.hint);
 g.section=make('div','f6-fold');g.section.id='f6-options-'+i;
 g.head.setAttribute('aria-controls',g.section.id);
 const inside=make('div','f6-inside');g.section.append(inside);
 g.node.append(g.head,g.section);column.append(g.node);
 g.head.onclick=()=>chooseGroup(current===g?null:g);
 for(const opt of g.items){
  opt.lookup=normal([g.title,...opt.terms].join(' '));
  opt.row=make('label','f6-choice');opt.box=make('input');opt.box.type='checkbox';opt.box.value=opt.label;
  opt.row.append(opt.box,make('span','',opt.label));inside.append(opt.row);
  opt.box.onchange=()=>toggle(opt)
 }
}
const noMatch=make('p','f6-empty','No matching keywords. Try a shorter search.');column.append(noMatch);
column.addEventListener('wheel',()=>cancelAnimationFrame(layoutFrame),{passive:true});
column.addEventListener('touchstart',()=>cancelAnimationFrame(layoutFrame),{passive:true});
search.oninput=()=>{cancelAnimationFrame(layoutFrame);filterOptions();column.scrollTop=0};
function reset(){search.value='';chooseGroup(null);filterOptions();column.scrollTop=0}
openButton.onclick=()=>{
 buildIndex();reset();showModal(root.id);
 search.focus({preventScroll:true})
};
window.addEventListener('studio:library-loaded',()=>{
 if(root.hidden)return;
 // Data can arrive after the modal has opened on the starter library.
 buildIndex();
 if(current&&!current.items.some(o=>available.has(o)))current=null;
 selected=selected.filter(o=>available.has(o));
 if(!selected.length){clearTimeout(delay);ready=false}
 filterOptions();syncOptions();renderSentence();results()
});
function close(){clearTimeout(delay);cancelAnimationFrame(layoutFrame);root.hidden=true}
root.querySelector('.f6-close').onclick=root.querySelector('[data-done]').onclick=close;
root.addEventListener('click',e=>{if(e.target===root)close()});
clear.onclick=()=>{reset();search.focus({preventScroll:true})};
root.addEventListener('keydown',e=>{
 if(e.isComposing)return;
 if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();return}
 if(e.key!=='Backspace'||e.target===search||e.altKey||e.metaKey||e.ctrlKey||e.target.isContentEditable)return;
 e.preventDefault();e.stopPropagation();if(e.repeat)return;
 if(selected.length)toggle(selected.at(-1));else if(current)chooseGroup(null)
});
list.addEventListener('click',e=>{
 const btn=e.target.closest('.add-btn[data-role]');if(!btn||btn.closest('[inert]'))return;
 e.stopPropagation();
 const id=btn.dataset.role,library=$('character-list'),scroll=library.scrollTop;
 r17LibraryToggle(id,true);
 library.scrollTop=scroll;
 const added=state.selected.includes(id),r=byId(id);
 btn.classList.toggle('added',added);btn.textContent=added?'✓':'+';
 btn.dataset.tooltip=(added?'Remove ':'Add ')+(r?.name||'character');
 btn.setAttribute('aria-label',btn.dataset.tooltip);
});
})();
