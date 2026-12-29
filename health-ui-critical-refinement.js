/* V5.7SC UI: isolated, read-only access to the existing script state. */
(function(){'use strict';
const el=id=>document.getElementById(id), modal=el('sc-modal'), run=el('sc-run'), label=el('sc-run-label');
let timer=0, generation=0, completed=false, busy=false, previousFocus=null;
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function close(){generation++;cancelAnimationFrame(timer);busy=false;modal.hidden=true;refresh();label.textContent=completed?'Run Check Again':'Script Health Check';if(previousFocus?.isConnected)previousFocus.focus();}
function reset(){completed=false;close();label.textContent='Script Health Check';}
function requirement(){
 const core=selectedRoles().filter(r=>BASE_TEAMS.includes(r.team));
 const count=t=>core.filter(r=>r.team===t).length;
 const t=count('townsfolk'),m=count('minion'),d=count('demon');
 const solo=d===1&&core.some(r=>r.id==='legion'&&r.team==='demon');
 const needed=[];
 if(t<6)needed.push((6-t)+' more Townsfolk');
 if(!m&&!solo)needed.push('1 Minion');
 if(!d)needed.push('1 Demon');
 const total=Math.max(0,13-core.length);
 const list=needed.length>1?needed.slice(0,-1).join(', ')+' and '+needed.at(-1):needed[0];
 const left=Math.max(0,6-t)+Number(!m&&!solo)+Number(!d);
 if(!total&&!needed.length)return '';
 const teensy=t===6&&count('outsider')===2&&m===2&&d>=1&&d<=2;
 const add=total>left?total+' more core character'+(total===1?'':'s')+(list?', including '+list:''):list;
 return (teensy?'Teensyville isn’t supported yet. ':'')+'Add '+add+' to enable the Script Health Check.';
}
function refresh(){
 const hint=el('sc-hint'),gate=el('sc-gate'),why=requirement();
 run.disabled=busy||!!why;
 hint.textContent=why;
 hint.hidden=!why;
 if(why){
  gate.tabIndex=0;gate.setAttribute('role','group');gate.setAttribute('aria-label','Script Health Check unavailable');
  gate.setAttribute('aria-describedby','sc-hint');
 }else{
  for(const attr of ['tabindex','role','aria-label','aria-describedby'])gate.removeAttribute(attr);
 }
}
window.SSSHealthUI={reset,refresh};
refresh();

function snapshot(){
 const picked=selectedRoles(), jinxes=getJinxes();
 return {roles:picked.map(r=>{
  const source=officialSource(r),base=r.creationKind==='modified'&&source?state.official.find(o=>o.id===source):null;
  const unchanged=!!base&&r.team===base.team&&r.ability===base.ability&&!!r.setup===!!base.setup;
  const inherited=!source&&r.sssHealth?.complete===true?v91InheritedOfficial(r):null;
  return {inheritedOfficialKey:inherited?.name,id:unchanged?base.id:r.id,name:r.name,team:r.team,ability:r.ability,setup:!!r.setup,custom:unchanged?false:isCustom(r)||!!source,sssHealth:unchanged?undefined:r.creationKind==='modified'||source?undefined:r.sssHealth};
 }),creations:(state.custom||[]).filter(r=>r.edition==='homebrew'&&!officialSource(r)&&r.creationKind!=='modified').map(r=>({...r,custom:true})),unresolvedCount:Math.max(0,state.selected.length-picked.length),customRules:!!state.scriptRules.length,jinxAvailable:Array.isArray(state.jinxData)&&state.jinxData.length>0,jinxCount:state.jinxData?.length?jinxes.length:null,jinxPairs:jinxes};
}
function bar(n,max,tone='neutral',color=''){return `<div class="sc-meter ${tone}" aria-hidden="true"><i style="width:${Math.min(100,Math.max(0,n/Math.max(1,max)*100))}%;${color?'background:'+color:''}"></i></div>`;}
// The original death and protection profile still applies when information widens the range.
const paceCopy={
 'Very slow':'With few extra night deaths and extensive protection, several nights may pass without a death, making games much longer than usual.',
 Slow:'Protection and survival abilities may prevent enough deaths to make games last longer than usual.',
 protectedSlow:'Extensive protection may prevent enough of the extra night deaths to make games last longer than usual.',
 Standard:'With limited protection and few additional nighttime deaths, games are likely to progress at a steady pace.',
 Fast:'With limited protection, additional nighttime deaths may leave players with fewer days to identify the Demon.',
 protectedFast:'Even when some players are protected, several others could die in one night, leaving fewer days to identify the Demon.',
 'Very fast':'Multiple nighttime deaths and limited protection could bring games to an end very quickly.',
 Variable:'Games may progress quickly or slowly depending on how often additional deaths occur and how effectively players are protected.',
 'Highly variable':'Games could end very quickly or last considerably longer depending on which killing and protection abilities are in play.',
};
const paceOpening={
 'Very slow':'Few extra night deaths and extensive protection could make games last much longer than usual.',
 Slow:'Protection may prevent enough deaths to prolong the game.',
 protectedSlow:'Extensive protection may offset extra night deaths and prolong the game.',
 Standard:'With limited protection, games may progress at a steady pace.',
 Fast:'With limited protection, extra night deaths could shorten the game.',
 protectedFast:'Even with some protection, several players could die in one night.',
 'Very fast':'Multiple night deaths and limited protection could make games very short.',
 Variable:'Games may run long or finish quickly depending on how often protection prevents extra night deaths.',
 'Highly variable':'Extensive protection could prolong games, while multiple night deaths could end them very quickly.'
};
function paceExpectation(p){
 const key=p.speed===1&&p.shield===2?'protectedSlow':p.speed===2&&p.shield===1?'protectedFast':p.base;
 let text=p.speed==null?[
  'With limited protection, the pace depends on how often players die at night.',
  'The pace depends on how often players are attacked at night and how many attacks are prevented.',
  'Extensive protection could prolong games, depending on how often players are attacked at night.'
 ][p.shield]:(p.boost?paceOpening[key]:paceCopy[key]);
 if(p.boost===1)text+=' Reliable Townsfolk information could help good players identify and execute the Demon sooner.';
 if(p.boost===2)text+=p.base==='Standard'?
  ' However, an abundance of reliable Townsfolk information could allow good players to identify and execute the Demon very early.':
  ' An abundance of reliable Townsfolk information could help good players identify and execute the Demon very early.';
 return text+(p.speed!=null&&p.special?' Special rules make this estimate less certain.':'');
}
function pacePanel(p){
 if(!p)return '';
 const {label}=p;
 const ranges={'Very slow':[0,14],Slow:[14,36],Standard:[39,61],Fast:[64,86],'Very fast':[86,100],Variable:[25,75],'Highly variable':[0,100]};
 const [start,originalEnd]=ranges[p.base];
 const end=p.extended?[14,36,61,86,100][p.upper]:originalEnd;
 const backgroundSize=10000/(end-start);
 const backgroundPosition=end-start===100?0:100*start/(100-end+start);
 const ticks=['Very slow','Slow','Standard','Fast','Very fast'];
 return '<details class="pace-card"><summary><span class="pace-head">Estimated Game Pace<strong>'+label+' <span class="sc-chevron" aria-hidden="true">⌄</span></strong></span>'+
 '<span class="pace-track" aria-hidden="true"><span class="pace-scale"><i style="left:'+start+'%;width:'+(end-start)+'%;background-size:'+backgroundSize+'% 100%;background-position:'+backgroundPosition+'% 0"></i></span></span>'+
 '<span class="pace-labels" aria-hidden="true">'+ticks.map(t=>'<span>'+t+'</span>').join('')+'</span></summary>'+
 '<div class="sc-breakdown"><h4>What to expect</h4><p>'+paceExpectation(p)+'</p></div></details>';

}
function render(report){
 const critical=report.notes.filter(n=>n.severity==='dependency'),warnings=report.notes.filter(n=>n.severity==='warning'),cautions=report.notes.filter(n=>n.severity==='caution'),advisories=report.notes.filter(n=>n.severity==='advisory');
 const orderedNotes=[...critical,...warnings,...cautions,...advisories];
 const firstNotice=orderedNotes[0];
 const statusButton=(text,tone,id)=>`<button type="button" class="sc-status sc-notice-link ${tone}" data-notice-target="${esc(id)}" title="Jump to the relevant notice">${esc(text)}</button>`;
 const statusMarkup=c=>c.noticeId?statusButton(c.status,c.tone,c.noticeId):`<span class="sc-status ${c.tone}">${c.tone==='good'?'<span aria-hidden="true">✓ </span>':''}${esc(c.status)}</span>`;
 const counts=[critical.length?`${critical.length} needing attention`:'',warnings.length?`${warnings.length} warning${warnings.length===1?'':'s'}`:'',cautions.length?`${cautions.length} caution${cautions.length===1?'':'s'}`:'',advisories.length?`${advisories.length} advisor${advisories.length===1?'y':'ies'}`:''].filter(Boolean).join(' · ')||'0 notices';
 const categoryRoot=el('sc-categories');
 el('sc-notice-summary').innerHTML=firstNotice?`<div class="sc-notice-summary-row${critical.length||warnings.length?' sc-summary-critical':''}"><span class="sc-summary-count">${critical.length||warnings.length?'<span class="sc-critical-icon" aria-hidden="true">!</span>':''}${esc(counts)}</span>${statusButton('View notices',critical.length||warnings.length?'danger':cautions.length?'warn':'neutral',firstNotice.id)}</div>`:'';
 el('sc-notice-summary').hidden=!firstNotice;
 
 // Build the palette from this script, including local creations. Never interpret names as HTML.
 const order=['demon','minion','townsfolk','outsider','fabled','loric','traveller','other']
 const types=new Map()
 for(const r of selectedRoles()){
  const team=r.team==='traveler'?'traveller':order.includes(r.team)?r.team:'other'
  if(r.name){types.set(r.name,team);types.set(r.name+' (custom)',team)}
 }
 const type=n=>types.get(n)||'other'
 const ordered=names=>[...names].sort((a,b)=>order.indexOf(type(a))-order.indexOf(type(b))||a.localeCompare(b))
 const coloured=n=>'<span class="f4name f4-'+type(n)+'">'+esc(n)+'</span>'
 const namesLine=names=>ordered(names).map(coloured).join(' <span class="sc-name-separator">•</span> ')
 const characterNames=names=>names?.length?'<div class="sc-characters">'+namesLine(names)+'</div>':''
 const segments=(names,n,max,weights=null)=>{
  const bins=new Map()
  for(const name of names||[]){
   const team=type(name)
   bins.set(team,(bins.get(team)||0)+(weights?.get(name)??1))
  }
  if(!bins.size)return bar(n,max,'detail')
  const total=[...bins.values()].reduce((a,b)=>a+b,0)||1
  return '<div class="sc-meter detail f4segments" aria-hidden="true">'+order.filter(t=>bins.has(t)).map(t=>'<i class="f4-'+t+'" style="width:'+100*Math.min(1,n/Math.max(1,max))*bins.get(t)/total+'%"></i>').join('')+'</div>'
 }
 // Only name the exceptions that matter for this script.
 const note=t=>t?'<p class="sc-demon-note">'+esc(t)+'</p>':''
 const context=(title,body)=>'<details class="vf-context"><summary>'+esc(title)+'</summary><div class="sc-breakdown">'+body+'</div></details>'
 const globalNotes=[], omissions=[...new Set(report.unknown)]
 const picked=selectedRoles()
 const visitors=picked.filter(r=>/^travell?er$/i.test(r.team)).map(r=>r.name)
 if(visitors.length)globalNotes.push(['Optional Travellers ('+visitors.length+')',note('Travellers aren’t included in these ratings.')+characterNames(visitors)])
 if(omissions.length||report.unresolvedCount){
   const unresolved=report.unresolvedCount||0
   globalNotes.push(['Unrecognised characters',characterNames(omissions)+
    (unresolved?note(unresolved===1?'One character couldn’t be loaded.':unresolved+' characters couldn’t be loaded.'):'')+
    note('Check missing characters in the Library or review their keywords in the Workshop.')])
 }
 if(report.metadataGaps?.length)globalNotes.push(['Missing keywords',note('Check the keywords in the Character Workshop.')+characterNames(report.metadataGaps.map(g=>g.name))])
 for(const msg of report.global){
   if(/^(Optional Travellers|Only recognised abilities)/.test(msg)||msg.includes(' — '))continue
   if(msg.startsWith('With the Atheist'))globalNotes.push(['Atheist in play',note(msg)])
   else if(/^(Bootlegger|Custom rules)/.test(msg))globalNotes.push(['Custom rules',note(msg)])
   else if(msg.startsWith('Pope '))globalNotes.push(['Duplicate characters',note(msg)])
   else globalNotes.push(['About these results',note(msg)])
 }
 // Group each homebrew limitation once, even if it affects multiple categories.
 const customNotes=[...new Set([...report.global,...report.categories.flatMap(k=>k.limits)].filter(t=>t.includes(' — ')))]
 if(customNotes.length){
  const groups=new Map()
  for(const t of customNotes){
   const ix=t.lastIndexOf(' — '), who=t.slice(0,ix), what=t.slice(ix+3)
    .replace('Older survey. Review the suggested defaults for this character.','Review the suggested keywords in the Workshop.')
    .replace('Some answers were missing or invalid. Suggested defaults are in use.','Missing answers use the suggested defaults.')
    .replace('Special conditions are recorded for the Storyteller.','Check any special conditions separately.')
    .replace('Copied abilities depend on the effect chosen in play.','Copied abilities can vary.')
    .replace('Several effects may overlap. The strongest single disruption is used.','Only the strongest effect counts here.')
    .replace('The night kill replaces the Demon attack. It does not add to the total.', 'This kill replaces the Demon’s attack.')
    .replace('Fixed estimates exclude the unknown part.','')
    .replace('A duplicate official ability is counted separately. Named interactions use the first copy.', 'Only the first copy counts for jinxes.')
   if(!groups.has(who))groups.set(who,[])
   groups.get(who).push(what.trim())
  }
  globalNotes.push(['Custom abilities',[...groups].map(([who,tips])=>note(who+' — '+tips.join(' '))).join('')])
 }
 const divs=globalNotes.length?context(globalNotes.length===1?globalNotes[0][0]:'About these results',globalNotes.map(([title,body])=>
  (globalNotes.length>1&&title!=='About these results'?'<strong>'+esc(title)+'</strong>':'')+body).join('')):''
 const interactions=report.interactions||[]
 const jinxes=interactions.length?context('Jinxes ('+interactions.length+')',
  '<ul class="sc-jinx-list" role="list">'+interactions.map(x=>
   '<li>'+characterNames([x.a,x.b])+'<p>'+esc(x.note)+'</p></li>'
  ).join('')+'</ul>'):''
 const total=report.total+(report.unresolvedCount||0)
 el('sc-coverage').innerHTML=(total?'<div class="sc-coverage"><span><strong>'+report.known+'/'+total+'</strong> character '+(total===1?'ability':'abilities')+' recognised</span></div>':'')+divs+jinxes
 el('sc-script-format').textContent=report.format==='teensyville'?'Teensyville · 5–6 players':report.format==='standard'?'Standard script · 7–15+ players':'Custom script'
 el('sc-format-note').hidden=report.format!=='teensyville'
 function highlightNames(){
  const names=[...types.keys()].filter(n=>n.length&&!n.endsWith(' (custom)')).sort((a,b)=>b.length-a.length)
  if(!names.length)return
  const pattern=new RegExp('(?<![\\p{L}\\p{N}_])('+names.map(n=>n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')(?![\\p{L}\\p{N}_])','gu')
  const walker=document.createTreeWalker(modal,NodeFilter.SHOW_TEXT),nodes=[]
  while(walker.nextNode()){
   const t=walker.currentNode,p=t.parentElement
   if(p.closest('.sc-demon-note,.sc-notice,.vf-context p,.sc-limited,.sc-status')&&!p.closest('.f4name,.sc-jinx-list'))nodes.push(t)
  }
  for(const node of nodes){
   const parts=node.data.split(pattern)
   if(parts.length<2)continue
   const frag=document.createDocumentFragment()
   parts.forEach((v,i)=>{
    if(i%2===0){frag.append(v);return}
    const tag=document.createElement('span');tag.className='f4name f4-'+type(v);tag.textContent=v;frag.append(tag)
   })
   node.replaceWith(frag)
  }
 }
 el('sc-pace').innerHTML=pacePanel(report.pace);
 categoryRoot.innerHTML=report.categories.map(c=>{
  
  const single=c.id==='C7'&&c.count<=1;
  const tone=c.noticeId?c.tone:c.status==='Caution'?'warn':single||report.unknown.length||report.unresolvedCount||['Check capacity','Special setup','Variable','Needs a Demon','None + variable','Advisory'].includes(c.status)?'neutral':'good';
  const grade=({warning:'Warning',dependency:'Needs attention',caution:'Caution',advisory:'Advisory'})[c.noticeTitle];
  const levels=new Map([['None',0],['Low',25],['Medium',50],['High',75],['Very high',100]])
  const bands=c.status.split(' + variable')[0].split(' to ').map(label=>levels.get(label))
  const fill=bands.every(Number.isFinite)?bands.reduce((a,b)=>a+b,0)/bands.length:null
  const plain=c.id==='C3'&&!c.count&&c.details.some(d=>d.label==='Conditional protection')?'Conditional protection':
   c.id==='C3'&&!c.count&&c.details.some(d=>d.count)?'Indirect only':
   c.status==='None + variable'?'Variable':
   c.status==='Advisory'&&grade==='Caution'?'Possible tell':
   single&&c.noticeId&&c.count===1?'One Demon':
   c.status==='Needs a Demon'&&!c.noticeId?'Unavailable':
   c.id==='C5'&&c.status==='Check capacity'?'Check setup':
   c.id==='C6'&&c.status==='Capped (Spirit of Ivory)'?'Capped by Spirit of Ivory':c.status
  const status=c.noticeId&&grade!==plain&&plain!=='Needs a Demon'?plain+' · '+grade:plain;
  c={...c,tone,status};
  const max=Math.max(c.reference.max+2,c.count,1);
  const kill=c.kind==='killRange'?c.details[0]:null;
  function nightPanel(){
   const rows = [...report.sc2.results]
   const day = c.details[1], daytime = day?.characters || []
   const has = name => rows.some(r=>r.name===name)
   const each = array => array.length<2 ? array.join('') : array.slice(0,-1).join(', ')+' and '+array.at(-1)
   const row = (name, meter, total) => '<div class="f2row">'+name+meter+'<b>'+total+'</b></div>'
   const group = (label, content, rating='') => '<div class="f4part"><div class="sc-row"><b>'+label+'</b>'+rating+'</div>'+content+'</div>'
   const range = n => n==null ? 'Variable' : n ? '0–'+n : '0'
   const minions = [...new Set(rows.flatMap(r=>r.helpers))]
   const uncertain = r => r.cap==null || r.bonus==null
   const total = r => r.cap+r.bonus
   rows.sort((a,b)=>Number(uncertain(a))-Number(uncertain(b)) || (uncertain(a)?0:total(a)-total(b)) || a.name.localeCompare(b.name))
   const sources = rows.flatMap(r=>r.goodSources)
   const weights = new Map(sources), goodNames = [...weights.keys()]
   const good = sources.some(a=>a[1]==null)?null:Math.max(0,...rows.map(r=>r.goodSources.reduce((n,a)=>n+a[1],0)))
   const limit = Math.max(3,good||0,...rows.map(r=>uncertain(r)?0:total(r)))
   const tickCount = Math.min(5,limit)
   const ticks = Array.from({length:tickCount+1},(_,i)=>Math.round(limit*i/tickCount))
   const axis = ticks.map(n=>'<span style="left:'+100*n/limit+'%">'+n+'</span>').join('')
   const intro=[], kills=[], goodNotes=[], days=[], extra=[]
   if(rows.length){
    if(rows.length===1 && has('Al-Hadikhia'))
     intro.push(note('Al-Hadikhia can bring players back, so the pace can vary.'))
    else if(fixed.length && peak>0){
     const estimate=peak===1 && fixed.every(n=>n<=1) && !variable ? 'Expect up to one death per night.' :
       'Around '+peak+(peak===1?' death':' deaths')+' on a busy night, before protection.'
     const wild=ordered(rows.filter(r=>r.ceiling==null).map(r=>r.name))
     intro.push(note(estimate+(wild.length?' '+each(wild)+' can exceed this.':'')))
    }
   }
   // Collapse identical alternatives only if the Demon and Minion ranges match separately.
   const first=rows[0]
   const same=rows.length>1 && rows.every(r=>!uncertain(r) && r.cap===first.cap && r.bonus===first.bonus && r.imitation===first.imitation)
   const showKills=rows.some(r=>uncertain(r)||total(r)>0)
   if(showKills){
    if(rows.some(r=>!uncertain(r)) || goodNames.length)
     kills.push('<div class="f2row f4axis"><span></span><div class="f2axis">'+axis+'</div></div>')
    for(const r of same?[first]:rows){
     const varies=uncertain(r)
     const help=varies?'Deaths vary':r.cap+' Demon kill'+(r.cap===1?'':'s')+(r.bonus?' plus '+r.bonus+' extra Minion kill'+(r.bonus===1?'':'s'):'')
     const bars=varies?'':'<i style="width:'+100*r.cap/limit+'%"></i><i style="width:'+100*r.bonus/limit+'%"></i>'
     const meter='<div class="f2track'+(varies?' f3variable':'')+'" role="img" aria-label="'+esc(help)+'" title="'+esc(help)+'">'+bars+'</div>'
     kills.push(row(same?'<span>Each Demon</span>':coloured(r.name),meter,range(varies?null:total(r))))
    }
    if(same) kills.push('<div>'+characterNames(rows.map(r=>r.name))+'</div>')
    if(minions.length && !(minions.length===1 && minions[0]==='Assassin'))
     kills.push('<div class="f4helpers">Extra kills from '+namesLine(minions)+'</div>')
   }
   if(minions.includes('Assassin')) kills.push(note('Assassin can only kill once per game.'))
   if(rows.some(r=>r.detail?.includes('deathless-day'))) kills.push(note('Godfather and Zombuul can’t both kill on the same night.'))
   if(rows.length===1&&rows.some(r=>r.imitation)) kills.push(note('If Ojo picks an absent character, the Storyteller can mimic another Demon’s kills.'))
   if(has('Legion')) kills.push(note('After the first night, each living Legion can cause up to one death per night.'))
   if(has('Yaggababble')) kills.push(note('Each public use of the Yaggababble phrase can cause one death by dawn.'))
   if(has('Leviathan')) extra.push(note('With Leviathan, evil wins after day five or after a second good player is executed.'))
   if(type('Lycanthrope')==='townsfolk' && rows.some(r=>r.cap!==0)) kills.push(note('Lycanthrope can replace the Demon’s kill with its own.'))
   if(rows.some(r=>r.detail?.includes('Banshee'))) kills.push(note('Banshee can still die if chosen by '+each(rows.filter(r=>r.detail?.includes('Banshee')).map(r=>r.name))+'.'))
   if(goodNames.includes('Acrobat')){
    if(type('Drunk')==='outsider') goodNotes.push(note('The Drunk can trigger the Acrobat.'))
    if(report.sc2.warn.some(t=>t.startsWith('Spy poisoning'))) goodNotes.push(note('The Acrobat can die if the Spy poisons the Damsel.'))
    if(report.sc2.warn.some(t=>t.startsWith('Mass impairment'))) goodNotes.push(note('The Acrobat must be sober and healthy to die this way.'))
   }
   if(report.sc2.warn.some(t=>t.startsWith('Grandmother has'))) goodNotes.push(note('Grandmother needs the Demon to kill the grandchild.'))
   if(has('Riot')) days.push(note('Riot can end the game quickly on day three.'))
   if(type('Big Wig')==='loric' && !daytime.includes('Big Wig')) days.push(note('Breaking Big Wig’s madness can cause a daytime death.'))
   if(type('Fiddler')==='fabled') extra.push(note('Fiddler can end the game with a vote.'))
   const conditional=['Angel',"Hell's Librarian"].filter(n=>type(n)==='fabled')
   if(conditional.length) extra.push(note('The Storyteller decides what happens with '+each(conditional)+'.'))
   const key=showKills && minions.length?'<div class="f2key"><span>■ Demon kills</span><span>■ Extra Minion kills</span></div>':''
   const chart=[]
   if(kills.length)chart.push(group(showKills?(minions.length?'Demon &amp; Minion kills':'Demon kills'):'Night effects',kills.join(''),key))
   if(goodNames.length){
    const meter=good==null?'<div class="f4unknown"></div>':segments(goodNames,good,limit,weights)
    chart.push(group('Good-caused deaths at night',row(goodNames.length===1?coloured(goodNames[0]):'<span>Combined</span>',meter,range(good))+
     (goodNames.length>1?characterNames(goodNames):'')+goodNotes.join('')))
   }else chart.push(...goodNotes)
   if(daytime.length){
    const meter=segments(daytime,day.count,Math.max(5,day.count))
    chart.push(group('Characters that can cause daytime deaths',row(daytime.length===1?coloured(daytime[0]):'<span>Total</span>',meter,day.count)+
     (daytime.length>1?characterNames(daytime):'')+days.join(''),day.status?statusMarkup(day):''))
   }else chart.push(...days)
   return intro.join('')+(chart.length?'<div class="f2chart">'+chart.join('')+'</div>':'')+extra.join('')
  }
  const caps=report.sc2.results.map(r=>r.ceiling);
  const fixed=caps.filter(v=>v!=null);
  const peak=fixed.length?Math.ceil(report.sc2.metrics.night||0):0;
  const variable=fixed.length!==caps.length;
  const mainValue=c.id==='C3'&&c.details.some(d=>d.count&&d.label!=='Direct night protection')?c.count+' direct':kill?(!caps.length?'—':!fixed.length?'Variable':(peak>1?'≈ ':'')+peak+(variable?'+':'')):String(c.count);
  const mainMeter=fill!==null?bar(fill,100,tone):bar(single||kill?0:c.count,max,c.tone);
  const clues={
   Imp:'Can pass the Demon role to a Minion.',
   Zombuul:'Can only attack after a deathless day. Appears dead after its first death.',
   Pukka:'Poisons tonight’s target. The previous target dies.',
   Shabaloth:'Attacks twice. A previous target may return.',
   Po:'A quiet night can be followed by three attacks.',
   'Fang Gu':'Can turn an Outsider into the new Demon.',
   Vigormortis:'Minions killed by the Demon keep their abilities.',
   'No Dashii':'Poisons the nearest Townsfolk on each side.',
   Vortox:'Townsfolk get false information. Good loses if nobody is executed.',
   Kazali:'Chooses the Minions. The Outsider count can vary.',
   Lleech:'Survives until its poisoned host dies.',
   'Al-Hadikhia':'Public choices can lead to deaths or bring players back.',
   "Lil' Monsta":'An extra Minion starts in play. The babysitter can change each night.',
   'Lord of Typhon':'Evil players sit together with an extra Minion.',
   Legion:'Night deaths can mimic other Demons.',
   Yaggababble:'Listen for a phrase the same player keeps repeating.',
   Ojo:'If the chosen character is absent, the Storyteller decides who dies.',
   Riot:'Nominating a player can kill them immediately.',
   Leviathan:'Public countdown. No regular night kills.'
  }
  // Use each detail's source list for both its segments and its adjacent notes.
  const shortLabels={
   YSK:'Starting info','Ongoing Info':'Ongoing info','Once Per Game Info':'Once per game info',
   'Must-be-False Information':'Forced false information','Mistaken Identity':'Mistaken identity',
   'Execution Survival':'Execution survival','Ability Block':'Ability blocking',
   'Additional evil at setup':'Extra evil at setup','Potential evil recruitment':'Extra evil during play'
  }
  function setupNames(d){
   const unit=d.label.includes('Minion')?'Minion':'Outsider'
   const signed=n=>n<0?'−'+Math.abs(n):n>0?'+'+n:'0'
   return '<div class="sc-characters">'+ordered(d.characters).map(n=>{
    const v=d.modifiers?.[n]
    const values=Array.isArray(v)?[...new Set(v)].sort((a,b)=>a-b):[v]
    const options=values.map(signed)
    const change=options.length>1?options.slice(0,-1).join(', ')+' or '+options.at(-1):options[0]
    const text=values.every(Number.isFinite)&&values.length?change+' '+unit+(Math.abs(values.at(-1))===1?'':'s'):'Variable '+unit+' count'
    return '<span>'+coloured(n)+' <span class="sc-modifier">('+esc(text)+')</span></span>'
   }).join(' <span class="sc-name-separator">•</span> ')+'</div>'
  }
  function statsPanel(){
   const groups=c.details.filter(d=>d.count>0)
   const output=[], trailing=new Set(c.limits.filter(t=>!t.includes(' — ')))
   const firstNight=c.details.find(d=>d.label==='YSK')?.explanation
   const details=c.explain||[]
   const take=(pattern,copy)=>{
    const matched=details.find(t=>pattern.test(t))
    if(matched)trailing.add(copy||matched)
   }
   for(const d of groups){
    const label=shortLabels[d.label]||d.label
    const tips=[]
    const explain=(name,msg)=>{if(d.characters.includes(name))tips.push(msg)}
    switch(d.label){
     case 'Ongoing Info':
      if(firstNight)tips.push(firstNight.replace(/^Although there are no dedicated starting information roles, (.+) can receive or deduce information on the first night\.$/,'$1 may still learn something on night one.'))
      break
     case 'Poisoning':
      explain('Vigormortis','Each Minion killed by the Vigormortis poisons a neighbouring Townsfolk.')
      explain('Xaan','Xaan can poison all Townsfolk for one night and the following day.')
      break
     case 'Must-be-False Information':
      explain('Puzzlemaster','A wrong Puzzlemaster guess gives a false lead.')
      explain('Vortox','With Vortox, Townsfolk get false information even when drunk or poisoned.')
      break
     case 'Mistaken Identity':
      explain('Marionette','The Marionette thinks they’re good.')
      explain('Lunatic','The Lunatic thinks they’re the Demon.')
      break
     case 'Direct night protection':
      explain('Princess','If the Princess’s nominee is executed on their first day, the Demon can’t kill that night.')
      break
     case 'Changes the Outsider count':
      explain('Xaan','The Outsider count sets which night Xaan poisons the Townsfolk.')
      break
     case 'Potential evil recruitment':
      explain('Fang Gu','After a jump, the original Fang Gu still has a dead vote.')
      break
    }
    for(const t of trailing){
     if(d.characters.some(n=>t.startsWith(n+' '))){
      tips.push(t.replace('Storm Catcher protects one good character from everything except execution.','The named good character can only die by execution.'))
      trailing.delete(t)
     }
    }
    // Keep informative subheadings, even for a single source (e.g. poisoning).
    const redundant=groups.length===1&&['C4','C5','C6'].includes(c.id)
    const strength=d.status?statusMarkup(d):''
    const head=redundant?'':'<div class="sc-row"><span>'+esc(label)+'</span>'+strength+'<strong>'+d.count+'</strong></div>'
    output.push('<div class="sc-stat">'+head+segments(d.characters,d.count,Math.max(max,d.count))+
      (c.id==='C5'?setupNames(d):characterNames(d.characters))+tips.map(note).join('')+'</div>')
   }
   if(c.id==='C1'&&groups.length&&!c.noticeId){
    if(!firstNight)take(/^Few first-night/,'Good players may receive little information on the first night.')
    if(!details.some(t=>t.startsWith('Few first-night')))take(/^Few recurring/,'Few characters get regular information.')
   }
   if(c.id==='C4'&&groups.length){
    take(/^The Vizier is/,'The Vizier is announced publicly.')
    take(/^Some Vizier/,'A jinx can keep the Vizier hidden.')
    if(!c.noticeId)take(/^An unexplained/,'Surviving execution could reveal a good character.')
   }
   if(c.id==='C5'){
    take(/^All Outsiders/)
    take(/^If the Huntsman/,'Include the Damsel with the Huntsman.')
   }
   if(c.id==='C6')take(/^Spirit of Ivory/)
   return output.join('')+[...trailing].map(note).join('')
  }
  function demonPanel(){
   const options=report.sc2.results.map(x=>x.name)
   const show=options.length>1
   const cluesHTML=show?ordered(options).map(n=>{
    const text=Object.hasOwn(clues,n)?clues[n]:'Check the character’s ability for visible effects.'
    return '<div class="sc-demon-note f4pair"><b>'+coloured(n)+'</b><span>'+esc(text)+'</span></div>'
   }).join(''):''
   return cluesHTML+c.limits.filter(t=>!t.includes(' — ')).map(note).join('')
  }
  const panel=c.id==='C8'?nightPanel():c.id==='C7'?demonPanel():statsPanel()
  const header='<div class="sc-row"><span class="sc-cat-name">'+esc(c.name)+'</span>'+statusMarkup(c)+
   (panel?'<span class="sc-chevron" aria-hidden="true">⌄</span>':'')+'</div><div class="sc-row sc-summary-meter">'+mainMeter+'<strong class="sc-number">'+mainValue+'</strong></div>'
  return panel?'<details class="sc-category" data-category="'+esc(c.id)+'"><summary>'+header+'</summary><div class="sc-breakdown">'+panel+'</div></details>':
   '<div class="sc-category" data-category="'+esc(c.id)+'"><div class="sc-static">'+header+'</div></div>'

 }).join('');
 // Animated exclusive accordion. Native details remains keyboard accessible.
 const items=[...modal.querySelectorAll('details.sc-category,details.vf-context,details.pace-card')], animations=new WeakMap();
 function setExpanded(item,opening){
  const from=item.open?item.getBoundingClientRect().height:0;
  const prev=animations.get(item);if(prev)prev.cancel();
  item.style.height='';item.dataset.expanded=String(opening);
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduced||!item.animate){item.open=opening;return;}
  if(opening)item.open=true;
  const start=from||item.querySelector('summary').getBoundingClientRect().height;
  const end=opening?item.getBoundingClientRect().height:item.querySelector('summary').getBoundingClientRect().height;
  item.style.height=start+'px';
  const anim=item.animate([{height:start+'px'},{height:end+'px'}],{duration:250,easing:'cubic-bezier(.22,.75,.25,1)',fill:'forwards'});
  animations.set(item,anim);
  anim.onfinish=()=>{if(animations.get(item)!==anim)return;animations.delete(item);item.open=opening;item.style.height='';anim.cancel();};
 }
 for(const item of items){item.dataset.expanded='false';

  const content=item.querySelector('.sc-breakdown')
  let startPoint=null
  content.addEventListener('pointerdown',e=>{startPoint=[e.clientX,e.clientY]})
  content.addEventListener('click',e=>{
   const start=startPoint;startPoint=null
   if(e.defaultPrevented||e.target.closest('button,a,input,select,textarea,label,summary,[role="button"],[contenteditable]'))return
   if(e.detail&&start&&Math.hypot(e.clientX-start[0],e.clientY-start[1])>5)return
   const sel=window.getSelection()
   if(sel&&!sel.isCollapsed&&sel.containsNode(content,true))return
   if(item.dataset.expanded==='true')setExpanded(item,false)
  })
  item.querySelector('summary').addEventListener('click',e=>{
   if(e.target.closest('button[data-notice-target]')){e.preventDefault();return;}
   e.preventDefault();const opening=item.dataset.expanded!=='true';
   for(const other of items)if(other!==item&&other.classList.contains('sc-category')&&item.classList.contains('sc-category')&&other.dataset.expanded==='true')setExpanded(other,false);
   setExpanded(item,opening);
  });
 }
 el('sc-caution-title').hidden=!firstNotice;
 el('sc-notices').innerHTML=orderedNotes.length?orderedNotes.map(n=>`<article id="${esc(n.id)}" tabindex="-1" class="sc-notice ${n.severity==='dependency'||n.severity==='warning'?'dependency':n.severity==='advisory'?'sc-advisory':''}"><span class="sc-notice-icon${n.severity==='dependency'||n.severity==='warning'?' sc-critical-icon':''}" aria-hidden="true">${n.severity==='dependency'||n.severity==='warning'?'!':n.severity==='advisory'?'ⓘ':'△'}</span><div><h4>${esc(n.title)} <small class="sc-severity-label">${esc(n.severity==='dependency'?'Needs attention':n.severity==='warning'?'Warning':n.severity==='advisory'?'Advisory':'Caution')}</small></h4><p>${esc(n.message)}</p>${n.suggestion?`<p class="sc-suggestion">${esc(n.suggestion)}</p>`:''}</div></article>`).join(''):`<p class="sc-no-notices">No warnings or cautions.</p>`;
 highlightNames()
 // A shared notice is rendered once, even when multiple categories link to it.
 for(const link of modal.querySelectorAll('button[data-notice-target]'))link.addEventListener('click',e=>{
  e.preventDefault();e.stopPropagation();
  const target=el(link.dataset.noticeTarget);if(!target)return;
  target.focus({preventScroll:true});
  const panel=modal.querySelector('.sc-modal'),r=target.getBoundingClientRect(),box=panel.getBoundingClientRect();
  StudioMotion.scrollToY(panel,panel.scrollTop+r.top-box.top+(r.height-box.height)/2);
 });
 el('sc-script-name').textContent=state.title||'Untitled Script';
 el('sc-loading').hidden=true;el('sc-results').hidden=false;el('sc-done').textContent='Close';busy=false;completed=true;refresh();label.textContent='Run Check Again';el('sc-close').focus();modal.querySelector('.sc-modal').scrollTop=0;}
function start(){refresh();if(run.disabled)return;previousFocus=document.activeElement;busy=true;run.disabled=true;const token=++generation;el('sc-loading').hidden=false;el('sc-results').hidden=true;el('sc-progress-fill').style.width='0%';el('sc-progress-fill').parentElement.setAttribute('aria-valuenow','0');el('sc-progress-pct').textContent='0%';el('sc-progress-label').textContent='Checking abilities…';el('sc-done').textContent='Cancel';el('sc-script-name').textContent=state.title||'Untitled Script';el('sc-script-format').textContent='';el('sc-format-note').hidden=true;modal.hidden=false;el('sc-close').focus();let report;try{report=window.SSSHealth.evaluate(snapshot());}catch(e){
 console.error(e);
 el('sc-loading').hidden=true;
 el('sc-results').hidden=false;
 el('sc-coverage').textContent='We couldn’t check this script. Close this window and try again.';
 el('sc-categories').textContent='';el('sc-pace').replaceChildren();
 el('sc-notices').textContent='';
 el('sc-notice-summary').hidden=true;
 el('sc-caution-title').hidden=true;el('sc-done').textContent='Close';
 busy=false;
 refresh();
 return;
}
 const startAt=performance.now(),duration=window.matchMedia('(prefers-reduced-motion: reduce)').matches?0.01:550,messages=['Checking abilities…','Checking balance…','Checking interactions…','Preparing results…'];function frame(now){
  if(token!==generation||modal.hidden){busy=false;refresh();return;}
  const fraction=Math.min(1,(now-startAt)/duration),pct=Math.floor(fraction*100);
  el('sc-progress-fill').style.width=pct+'%';
  el('sc-progress-pct').textContent=pct+'%';
  el('sc-progress-label').textContent=messages[Math.min(3,Math.floor(fraction*4))];
  el('sc-progress-fill').parentElement.setAttribute('aria-valuenow',pct);
  if(fraction<1)timer=requestAnimationFrame(frame);else render(report);
 }timer=requestAnimationFrame(frame);}
 run.addEventListener('click',start);el('sc-close').addEventListener('click',close);el('sc-done').addEventListener('click',close);modal.addEventListener('click',e=>{if(e.target===modal)close();});
 document.addEventListener('keydown',e=>{
  if(modal.hidden)return;
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();}else if(e.key==='Tab'){
   const focusable=[...modal.querySelectorAll('button:not([disabled]),summary')].filter(x=>x.getClientRects().length);
   if(!focusable.length)return;
   const first=focusable[0],last=focusable.at(-1);
   if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
  }
 },true);
})();
