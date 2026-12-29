/* VersionF. Friendly wording lives here. Stored tag identifiers stay stable. */
(function(root){
'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const groups=[
 ['Getting information','When does someone learn something?',[
  ['YSK','Starts knowing something','Information received at the start, as with the Washerwoman.',/you start knowing|start(?:s)? (?:by )?knowing/i],
  ['Ongoing Info','Can learn more than once','For example, the Empath gets a number each night.',/each (?:night|day).*?learn/i],
  ['Once Per Game Info','Gets information once during play','A single opportunity to get information, like the Artist’s question.',/once per game.*(?:learn|question)/i],
  ['Learns Character','Learns a character’s name','For example, the Undertaker learns who was executed.'],
  ['Learns Grimoire','Sees inside the Grimoire','Can view some or all of the Grimoire.',/grimoire/i],
  ['Ability Malfunction Detection','Spots a faulty ability','Learns that something worked differently, like the Mathematician.'],
  ['Evil Info','Gives evil information','For example, the Snitch gives Minions bluff options.']]],
 ['Who can they spot?','Pick any alignments or character types their information can identify.',[
  ['Good Detection','Good players','Finds good players or learns how many there are.'],
  ['Evil Detection','Evil players','Finds evil players or learns how many there are.'],
  ...['Townsfolk','Outsider','Minion','Demon'].map(t=>[t+' Detection',t+(t==='Townsfolk'?'':'s'),'Can identify or count players of this type.'])]],
 ['Drunkenness, poisoning & confusion','Only pick “must be false” if the rule guarantees a false result.',[
  ['Drunkenness','Drunkenness','Makes someone drunk, or checks for drunkenness. You can tell us which next.',/\bdrunk(?:en(?:ness)?)?\b/i],
  ['Poisoning','Poisoning','Poisons someone, or checks for poison. You can tell us which next.',/\bpoison(?:s|ed|ing)?\b/i],
  ['Must-be-False Information','Information must be false','A lie is required, even if nobody is drunk or poisoned.',/must be false|false (?:info|information)|learn (?:a )?false/i],
  ['Misregistration','Can count as someone else','A check can see a different character, type or alignment, like the Recluse.',/\bregister(?:s|ing)?\b/i],
  ['Mistaken Identity','Thinks they’re someone else','The player believes they have a different character, like the Drunk.',/you think you are/i],
  ['Madness','Madness','Someone must convince the group of something, like a Cerenovus target.',/\bmad(?:ness)?\b/i],
  ['Evil Info Disruption','Hides or distorts information for evil','For example, the Poppy Grower hides who the evil team are.'],
  ['Ability Block','Stops an ability','Stops a player using their power, like the Preacher. Drunkenness and poisoning have their own boxes.',/no ability|does not wake/i]]],
 ['Deaths, survival & protection','A chosen kill and a death caused by a condition are different. Count each death once.',[
  ['Night Kill','Kills at night','A direct kill, like an Imp or Assassin.',/night.*(?:they die|one dies|both die|kill)/i],
  ['Day Kills','Kills during the day','A direct daytime kill outside an execution, like the Slayer.'],
  ['Multi Kill','Can kill several in a night','Can directly kill more than one player in a night.'],
  ['Extra Deaths','Someone dies as a consequence','A death that follows a condition, like a Gambler guessing wrong.',/if .*?\bdie(?:s)?\b|might die/i],
  ['Upon Death','Something happens when someone dies','For example, a Sweetheart makes someone drunk on death.',/when(?:ever)? .*?\bdie(?:s)?\b|if you die/i],
  ['First Death','The first death works differently','The first time someone would die, a special rule applies.',/first time .*?die/i],
  ['Protection','Protects a player','Stops harm reaching someone. You can specify what it stops next.',/safe from|can(?:not|’t|'t) die|protected/i],
  ['Execution Survival','Can survive execution','A player is executed and visibly stays alive.'],
  ['Resurrection','Brings someone back to life','A dead player becomes alive again.',/resurrect|becomes? alive|return.*life/i],
  ['Bouncing','Redirects an effect','An effect can move to another player, like the Mayor’s death.'],
  ['Demon Bane','Makes attacking risky for the Demon','For example, the Ravenkeeper learns something when killed at night.']]],
 ['Setup, characters & alignments','What can change before or during play?',[
  ['Alignment Change','Changes someone’s side','A player becomes good or evil.',/becomes? (?:good|evil)|changes? alignment/i],
  ['Character Change','Changes someone’s character','A player becomes a different character, like a Pit-Hag target.'],
  ['Ability Copying','Borrows or gives a power','Someone gains another character’s ability without becoming them.',/gain.*ability|have .*?ability/i],
  ['Demon Swapping','Moves or creates the Demon','Someone else can become a Demon during play.'],
  ['Adds Character','Adds a particular character','Requires a named character, like the Huntsman adding the Damsel.'],
  ['Outsider Manipulation','Changes the starting Outsider count','Adds or removes Outsiders at setup.',/[+-]\s*\d+\s*outsider/i],
  ['Modifies Setup','Changes the starting mix','Changes the number of one or more character types before play.',/\[[^\]]*[+-]\s*\d/i]]],
 ['Nominations, votes & executions','Choose the parts of the day this ability uses.',[
  ['Nominations','Uses nominations','Affects who nominates, who can be nominated, or what someone learns from nominations.',/nominat/i],
  ['Voting','Uses votes','Changes votes or learns from them.',/\bvot(?:e|es|ed|ing)\b/i],
  ['Voting Restriction','Limits who can vote','For example, the Butler can only vote with their master.'],
  ['Execution','Uses executions','Responds to an execution or changes how it works.',/execut/i],
  ['Causes Execution','Forces an execution','Can execute someone without the usual vote, like the Virgin.']]],
 ['Timing, announcements & other rules','Anything else about how it works?',[
  ['Once Per Game','Only once per game','A power or effect can be used once across the whole game.',/once per game/i],
  ['Once Per Day','Once a day','A power or effect can be used once each day.',/once (?:per |a )day/i],
  ['Public Declaration','A player must say something publicly','For example, the Juggler announces guesses.',/publicly/i],
  ['Public Announcement','Everyone is told something','A public announcement is part of the ability.',/announc|all players (?:know|learn)/i],
  ['Self-confirming','Can prove who they are','Can show their character or alignment to at least one other player.'],
  ['Extra Win/Loss Condition','Another way to win or lose','Adds a special ending or outcome, like the Saint.',/\b(?:win|lose)s?\b/i],
  ['Storyteller Involvement','The Storyteller makes a special choice','A judgement call matters to the effect, beyond running the normal rules.',/storyteller (?:may|might|chooses?)/i]]]
];
const data=new Map(groups.flatMap(g=>g[2].map(([k,...row])=>[k,row])));
const bank=[...data.keys(),'Misinformation'];
const stages=groups.map(([name,guide,list])=>[name,guide,Object.fromEntries(list.map(([k,l,h])=>[k,h]))]);
const label=k=>k==='Misinformation'?'Misinformation (old tag)':data.get(k)?.[0]||k;
const uniq=xs=>[...new Set(xs)];
const groupMatches=(g,query)=>g[2].filter(([k,l,h])=>(g[0]+' '+l+' '+k+' '+h).toLowerCase().includes(query.trim().toLowerCase()));
const suggested=ability=>[...data].filter(([k,[l,h,re]])=>re?.test(ability)).map(([k])=>k);
function box(k,tags,short=false){
 const [l,h]=data.get(k);
 return '<label class="vf-box"><input type="checkbox" data-v6-keyword="'+esc(k)+'" '+(tags.includes(k)?'checked':'')+'><span>'+esc(l)+(short?'':'<small>'+esc(h)+'</small>')+'</span></label>';
}
function picked(tags){
 return tags.map(k=>'<button type="button" class="vf-chip" data-vf-remove="'+esc(k)+'" aria-label="Remove '+esc(label(k))+'">'+esc(label(k))+' <span aria-hidden="true">×</span></button>').join('');
}
function options(tags,ability,query='',open=[]){
 const suggestions=suggested(ability);
 const picks=!query&&suggestions.length?'<div class="vf-suggestions"><small>From the ability text · tick any that fit</small><div class="vf-grid">'+suggestions.map(k=>box(k,tags,true)).join('')+'</div></div>':'';
 const items=groups.map((g,i)=>{
  const list=groupMatches(g,query);
  return !list.length?'':'<details class="vf-group" data-vf-group="'+i+'" '+(query||open.includes(i)?'open':'')+'><summary>'+esc(g[0])+' <span class="vf-count">'+(g[2].filter(([k])=>tags.includes(k)).length||'')+'</span></summary><p>'+esc(g[1])+'</p><div class="vf-grid">'+list.map(([k])=>box(k,tags)).join('')+'</div></details>';
 }).join('');
 return picks+(items||'<p>No match. Try a shorter word or leave a note on the next screen.</p>');
}
function chooser(work,ability){
 const legacy=work.tags.includes('Misinformation');
 return '<h3>What does this character do?</h3><p>Tick anything that fits. You can add a special rule in your own words next.</p>'+
 (legacy?'<aside class="vf-old">This character has the old “Misinformation” tag. Choose what actually happens below. The old tag will be retired when you finish.</aside>':'')+
 '<input type="search" class="control" id="vf-find" placeholder="Find an effect, like poison or voting" aria-label="Find an effect" autocomplete="off">'+
 '<div id="vf-picked">'+picked(work.tags.filter(k=>k!=='Misinformation'))+'</div><div id="vf-options">'+options(work.tags,ability,'',legacy?[2]:[])+'</div>';
}
function field(f,m){
 const key=esc(f.id),val=m[f.id]??f.default??'',attrs='data-v6-mechanic="'+key+'" id="vf-a-'+key+'"'+(f.required?' required':'');
 const makeText=f.type==='text';
 const control=makeText?'<textarea class="control" '+attrs+' rows="2" maxlength="'+(f.maxLength||1500)+'" placeholder="'+esc(f.placeholder||'')+'">'+esc(val)+'</textarea>':
 '<select class="control" '+attrs+'>'+(!f.options.some(([v])=>String(v)===val)?'<option value="" selected>Choose an answer</option>':'')+f.options.map(([v,l])=>'<option value="'+esc(v)+'"'+(String(v)===val?' selected':'')+'>'+esc(l)+'</option>').join('')+'</select>';
 return '<label class="vf-field '+(makeText?'vf-wide':'')+'"><span>'+esc(f.label)+'</span>'+control+(f.hint?'<small>'+esc(f.hint)+'</small>':'')+'</label>';
}
function fieldsHtml(fields,m){
 const sets=new Map();
 for(const f of fields){const g=f.group||'Details';if(!sets.has(g))sets.set(g,[]);sets.get(g).push(f)}
 return [...sets].map(([title,items])=>'<fieldset class="vf-fields"><legend>'+esc(title)+'</legend><div class="vf-grid">'+items.map(f=>field(f,m)).join('')+'</div></fieldset>').join('');
}
function summary(fields,m){
 const items=fields.filter(f=>m[f.id]!=null&&m[f.id]!=='' ).map(f=>'<div><dt>'+esc(f.label)+'</dt><dd>'+esc(f.options?.find(([v])=>v===m[f.id])?.[1]||m[f.id])+'</dd></div>');
 return items.length?'<details class="vf-group"><summary>See your answers</summary><dl class="vf-summary">'+items.join('')+'</dl></details>':'';
}
root.VersionFSurvey={bank,stages,groups,label,chooser,picked,options,fieldsHtml,summary,suggested};
})(window);

