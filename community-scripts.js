/* SSS V7.4 R7 — read-only BOTC Scripts repository browser. No project mutation until the existing importer commits. */
(()=>{'use strict';
 const API='https://www.botcscripts.com/api/scripts/',ORIGIN=new URL(API).origin,PER_PAGE=10,BATCH=4,MAX_PAGES=40,MAX_CACHE=24;
 const norm=v=>String(v??'').trim().toLocaleLowerCase().replace(/\s+/g,' '),canon=v=>String(v??'').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g,'');
 const roleID=v=>typeof v==='string'?v:v?.id;
 const type=v=>{const k=canon(v);return k==='full'||k==='standard'?'Full':k==='teensyville'?'Teensyville':String(v??'Unknown');};
 function content(value){if(typeof value==='string'){try{value=JSON.parse(value);}catch{return null;}}if(value&&typeof value==='object'&&!Array.isArray(value))value=value.content??value.json;if(typeof value==='string'){try{value=JSON.parse(value);}catch{return null;}}return Array.isArray(value)?value:null;}
 function record(raw){if(!raw||!/^\d+$/.test(String(raw.pk??raw.id??''))||!String(raw.name??raw.title??'').trim())return null;const pk=String(raw.pk??raw.id),roster=content(raw.content);return {pk,scriptId:String(raw.script_id??pk),title:String(raw.name??raw.title).trim(),author:String(raw.author??'').trim(),version:String(raw.version??''),type:type(raw.script_type??raw.type),score:Number.isFinite(Number(raw.score??raw.votes))?Number(raw.score??raw.votes):0,ids:roster?new Set(roster.map(roleID).filter(x=>x&&x!=='_meta').map(canon)):null};}
 function rank(r,q){if(!q)return 0;const n=norm(r.title),a=norm(r.author);return n===q?0:a===q?1:n.includes(q)?2:a.includes(q)?3:Infinity;}
 function flatResults(records,{query='',ids=[],scriptType='All',sort='Most Popular'}={}){
  const q=norm(query),unique=new Map(),required=ids.map(id=>canon(id));
  for(const record of records)unique.set(record.pk,record);
  // Compute the match rank once per candidate, before sorting.
  const eligible=[];
  for(const record of unique.values()){
   if(scriptType!=='All'&&record.type!==scriptType)continue;
   if(required.length&&!required.every(id=>record.ids?.has(id)))continue;
   const relevance=rank(record,q);
   if(Number.isFinite(relevance))eligible.push({record,relevance});
  }
  const alpha=(a,b)=>a.localeCompare(b,undefined,{sensitivity:'base',numeric:true});
  function compare(a,b){
   if(sort==='Author A–Z'){
    const authors=Number(!a.author)-Number(!b.author)||alpha(a.author,b.author);
    if(authors)return authors;
   }
   const title=alpha(a.title,b.title),votes=b.score-a.score;
   return (sort==='Script Name A–Z'?title||votes:votes||title)||a.pk.localeCompare(b.pk);
  }
  eligible.sort((a,b)=>a.relevance-b.relevance||compare(a.record,b.record));
  return eligible.map(item=>item.record);
 }
 const providerName=r=>String(r.name).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/['’]/g,'').replace(/\s+/g,'_').toLowerCase();
 function catalogueURL(filters,field){
  const u=new URL(API);
  u.searchParams.set('latest','true');
  if(filters.query&&field)u.searchParams.set(field,filters.query.trim());else u.searchParams.set('ordering','-score');
  if(filters.roles?.length)u.searchParams.set('include',filters.roles.map(providerName).join(','));
  if(filters.scriptType!=='All')u.searchParams.set('script_type',filters.scriptType);
  return u.href;
 }
 function safeNext(value){if(!value)return null;const u=new URL(value,API);if(u.origin!==ORIGIN||u.pathname!==new URL(API).pathname)throw Error('Unexpected catalogue pagination URL.');return u.href;}
 async function request(url,signal){
  const ctl=new AbortController(),abort=()=>ctl.abort();
  if(signal?.aborted)ctl.abort();else signal?.addEventListener('abort',abort,{once:true});
  const timer=setTimeout(abort,15000);
  try{
   const r=await fetch(url,{signal:ctl.signal,credentials:'omit',headers:{Accept:'application/json'}});
   if(!r.ok)throw Error(`Repository returned HTTP ${r.status}.`);
   const raw=await r.text();
   if(raw.length>12*1024*1024)throw Error('Repository response exceeds size limit.');
   return JSON.parse(raw);
  }finally{clearTimeout(timer);signal?.removeEventListener('abort',abort);}
 }
 function decodeList(data){if(Array.isArray(data))return {rows:data,next:null,count:data.length};if(!Array.isArray(data?.results))throw Error('Unexpected repository catalogue format.');return {rows:data.results,next:safeNext(data.next),count:Number(data.count)||0};}
 function mergeMeta(raw,r,official=[]){
  const rows=content(raw);
  if(!rows||rows.length>500||!rows.some(x=>roleID(x)&&roleID(x)!=='_meta'))throw Error('The repository did not return a usable script JSON.');
  const result=structuredClone(rows),ids=new Map(official.map(x=>[canon(x.id),x.id]));
  let meta=result.find(x=>x&&typeof x==='object'&&!Array.isArray(x)&&x.id==='_meta');
  if(!meta){meta={id:'_meta'};result.unshift(meta);}
  const nonblank=v=>typeof v==='string'&&v.trim();
  if(!nonblank(meta.name)&&!nonblank(meta.name_en))meta.name=r.title;
  if(!nonblank(meta.author))meta.author=r.author;
  for(let i=0;i<result.length;i++){
   const x=result[i],id=roleID(x);
   if(id==='_meta'||!id)continue;
   const officialId=ids.get(canon(id));
   if(!officialId)continue;
   if(typeof x==='string')result[i]=officialId;else if(!['name','team','ability'].some(k=>Object.hasOwn(x,k)))x.id=officialId;
  }
  return result;
 }
 // Pure operations exposed to the included regression test, not to project persistence.
 const test={record,rank,flatResults,catalogueURL,decodeList,mergeMeta};if(typeof module!=='undefined'&&module.exports){module.exports=test;return;}
 const by=id=>document.getElementById(id),e=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n;};
 let session=null;
 const root=e('div','modal-backdrop');root.id='community-scripts-modal';root.hidden=true;root.innerHTML=`<section class="modal panel v74r6-community" role="dialog" aria-modal="true" aria-labelledby="community-title"><header class="community-head"><div><div class="eyebrow">ONLINE SCRIPT LIBRARY</div><h2 id="community-title">Browse Community Scripts</h2><p class="setting-note">Discover scripts from <a href="https://www.botcscripts.com/" target="_blank" rel="noopener noreferrer">BOTC Scripts</a>.</p></div><button type="button" class="modal-x" id="community-close" aria-label="Close Community Scripts">×</button></header><div class="community-columns"><section class="community-left"><div class="community-filters"><div class="community-search-pair"><div><label for="community-query" class="field-label">Search by script</label><input id="community-query" class="control" type="search" placeholder="Search by script name or author" autocomplete="off"></div><div><label class="field-label" for="community-character">Search by character</label><div class="community-character-picker"><input id="community-character" class="control" type="search" placeholder="Find a character..." autocomplete="off" aria-controls="community-character-results" aria-expanded="false"><div class="panel community-character-results" id="community-character-results" hidden></div></div><div id="community-chips" class="community-chips"></div></div></div><div class="community-options"><label>Script Type<select class="control" id="community-type"><option>All</option><option>Full</option><option>Teensyville</option></select></label><label>Sort by<select class="control" id="community-sort"><option>Most Popular</option><option>Script Name A–Z</option><option>Author A–Z</option></select></label></div></div><div id="community-status" role="status" aria-live="polite" class="community-status"></div><div class="community-table-head" aria-hidden="true"><span>Script name</span><span>Author</span><span>Votes</span><span>Version</span><span>Type</span><span></span></div><div class="community-results-viewport"><div class="community-results" id="community-results"></div></div><footer class="community-pages"><button type="button" class="button outline" id="community-prev">‹ Previous</button><span id="community-page"></span><button type="button" class="button outline" id="community-next">Next ›</button><button type="button" class="button outline" id="community-more" hidden>Load more results</button></footer></section><section class="community-right" aria-label="Script preview"><div class="community-preview-head"><span class="eyebrow">SCRIPT PREVIEW</span><div id="community-extras" class="community-extras"></div></div><div id="community-preview" class="community-preview"><p class="community-empty">Select a script to preview its characters.</p></div></section></div></section>`;
 document.body.append(root);
 const status=t=>by('community-status').textContent=t;
 const button=(txt,cls='button outline')=>{const b=e('button',cls,txt);b.type='button';return b;};
 function newSession(trigger){return {trigger,roles:[],query:'',scriptType:'All',records:new Map(),streams:[],results:[],page:0,sort:"Most Popular",movement:null,selected:null,cache:new Map(),pending:new Map(),controller:null,previewController:new AbortController(),searchSerial:0,previewSerial:0,timer:null,busy:false,importing:false,closed:false,loaded:0};}
 function open(trigger){
  if(session?.importing)return;
  if(session&&!session.closed){root.hidden=false;return;}
  session=newSession(trigger);
  for(const el of root.querySelectorAll('input,select'))el.disabled=false;
  by('community-query').value='';
  by('community-character').value='';
  // Keep the existing type selection across modal sessions. startSearch reads it below.
  by('community-sort').value='Most Popular';
  by('community-character-results').hidden=true;
  root.hidden=false;
  renderChips();
  clearPreview();
  startSearch();
  by('community-query').focus();
 }
 function close(){const s=session;if(!s||s.importing)return;s.closed=true;clearPageMovement(s);clearTimeout(s.timer);s.controller?.abort();s.previewController.abort();root.hidden=true;s.trigger?.focus({preventScroll:true});session=null;}
 function clearPreview(){by('community-extras').replaceChildren();if(session){session.selected=null;session.previewSerial++;}by('community-preview').replaceChildren(e('p','community-empty','Select a script to preview its characters.'));}
 function filters(){return {query:session.query,roles:session.roles,ids:session.roles.map(x=>x.id),scriptType:session.scriptType,sort:session.sort};}
 function renderChips(){
  const s=session;
  if(!s)return;
  const box=by('community-chips');
  box.replaceChildren();
  for(const r of s.roles){
   const chip=e('span','community-chip');
   chip.innerHTML=icon(r);
   chip.append(e('span','',r.name));
   const b=button('×','community-chip-remove');
   b.setAttribute('aria-label',`Remove ${r.name}`);
   b.onclick=()=>{
    s.roles=s.roles.filter(x=>x.id!==r.id);
    renderChips();
    startSearch();
   };
   chip.append(b);
   box.append(chip);
  }
 }
 function renderCharacterPicker(){
  const s=session;
  if(!s)return;
  const input=by('community-character'),box=by('community-character-results'),q=norm(input.value);
  box.replaceChildren();
  const list=state.official.filter(r=>!s.roles.some(x=>x.id===r.id)&&norm(r.name).includes(q)).sort((a,b)=>a.name.localeCompare(b.name)).slice(0,40);
  for(const r of list){
   const b=button('','community-character-option');
   b.innerHTML=icon(r);
   b.append(e('span','',r.name));
   b.onclick=()=>{
    s.roles.push(r);
    input.value='';
    box.hidden=true;
    input.setAttribute('aria-expanded','false');
    renderChips();
    startSearch();
    input.focus();
    box.hidden=true;
    input.setAttribute('aria-expanded','false');
   };
   box.append(b);
  }
  if(!list.length)box.append(e('p','setting-note','No matching characters.'));
  box.hidden=false;
  input.setAttribute('aria-expanded','true');
 }
 function startSearch(){
  const s=session;
  if(!s||s.closed||s.importing)return;
  clearTimeout(s.timer);
  s.controller?.abort();
  s.controller=new AbortController();
  s.searchSerial++;
  s.query=by('community-query').value.trim();
  s.scriptType=by('community-type').value;
  s.page=0;
  s.records.clear();
  s.results=[];
  clearPageMovement(s);
  s.loaded=0;
  s.streams=(s.query?['search','author']:[null]).map(field=>({next:catalogueURL(filters(),field),pages:0,count:0}));
  s.busy=true;
  clearPreview();
  renderResults();
  s.busy=false;
  loadBatch();
 }
 async function loadBatch(){const s=session;if(!s||s.busy||s.closed)return;const serial=s.searchSerial,signal=s.controller.signal;s.busy=true;status('Searching BOTC Scripts…');renderPaging();try{
  // Bounded provider pages per search: merge both phrase branches, then locally verify precise phrase and AND filters.
  for(let i=0;i<BATCH;i++){
   const streams=s.streams.filter(x=>x.next&&x.pages<MAX_PAGES);
   if(!streams.length)break;
   const responses=await Promise.all(streams.map(async stream=>({stream,data:decodeList(await request(stream.next,signal))})));
   if(session!==s||s.closed||serial!==s.searchSerial)return;
   for(const {stream,data} of responses){
    stream.pages++;
    stream.next=data.next;
    stream.count=data.count;
    for(const raw of data.rows){const r=record(raw);if(r)s.records.set(r.pk,r);}
    s.loaded+=data.rows.length;
   }
   if(i===0&&s.records.size){
    s.results=flatResults(s.records.values(),filters());
    renderResults();
   }
  }
  if(session!==s||s.closed||serial!==s.searchSerial)return;s.results=flatResults(s.records.values(),filters());s.busy=false;renderResults();showCount();
 }catch(err){if(session!==s||s.closed||serial!==s.searchSerial||signal.aborted)return;status(`Could not retrieve scripts: ${err.message||'Connection unavailable.'}`);const b=button('Retry');b.onclick=()=>loadBatch();by('community-results').prepend(b);}finally{if(session===s&&serial===s.searchSerial){s.busy=false;renderPaging();}}}
 function showCount(){
  const s=session;
  if(!s)return;
  const more=s.streams.some(x=>x.next),matched=s.results.length;
  status(`${matched} matching script${matched===1?'':'s'} · ${s.records.size} catalogue entries checked${more?(s.streams.some(x=>x.next&&x.pages<MAX_PAGES)?' · more results available; ranking is limited to retrieved entries':' · search limit reached; refine filters for more precise results') :''}.`);
 }
 function renderPaging(){
  const s=session;
  if(!s)return;
  const pages=Math.max(1,Math.ceil(s.results.length/PER_PAGE));
  by('community-page').textContent=`Page ${s.page+1} of ${pages}`;
  by('community-prev').disabled=s.page===0||s.importing;
  by('community-next').disabled=s.page>=pages-1||s.importing;
  const more=by('community-more');
  more.hidden=!s.streams.some(x=>x.next&&x.pages<MAX_PAGES);
  more.disabled=s.busy||s.importing;
 }
 function clearPageMovement(s=session){if(!s?.movement)return;const m=s.movement;s.movement=null;m.animations.forEach(a=>a.cancel());m.outgoing.remove();}
 function renderResults(){
  const s=session;
  if(!s)return;
  clearPageMovement(s);
  const box=by('community-results');
  box.replaceChildren();
  s.page=Math.max(0,Math.min(s.page,Math.ceil(s.results.length/PER_PAGE)-1));
  const rows=s.results.slice(s.page*PER_PAGE,(s.page+1)*PER_PAGE),visible=new Set(rows.map(r=>r.pk));
  for(const r of rows)box.append(row(r));
  if(!s.results.length&&!s.busy)box.append(e('p','community-empty','No matching scripts in the retrieved results.'));
  if(s.selected&&!visible.has(s.selected))clearPreview();
  renderPaging();
  syncTable();
 }
 function movePage(dir){
  const s=session;
  if(!s||s.importing)return;
  const next=s.page+dir;
  if(next<0||next>=Math.ceil(s.results.length/PER_PAGE))return;
  clearPageMovement(s);
  const box=by('community-results'),outgoing=box.cloneNode(true),oldScroll=box.scrollTop;
  s.page=next;
  renderResults();
  box.scrollTop=0;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||!box.animate)return;
  outgoing.removeAttribute('id');
  outgoing.classList.add('community-outgoing');
  outgoing.inert=true;
  outgoing.setAttribute('aria-hidden','true');
  outgoing.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));
  box.parentElement.insertBefore(outgoing,box);
  outgoing.scrollTop=oldScroll;
  const timing={duration:StudioMotion.slideMs,easing:'cubic-bezier(0.4,0,0.2,1)',fill:'both'},animations=[outgoing.animate([{transform:'translateX(0)',opacity:1},{transform:`translateX(${-dir*40}%)`,opacity:0}],timing),box.animate([{transform:`translateX(${dir*40}%)`,opacity:0},{transform:'translateX(0)',opacity:1}],timing)];
  const m={outgoing,animations};
  s.movement=m;
  Promise.all(animations.map(a=>a.finished)).then(()=>{if(s.movement===m)clearPageMovement(s);}).catch(()=>{});
 }
 function row(r){
  const s=session,n=e('div','community-row');
  n.dataset.communityPk=r.pk;
  const details=button('','community-row-select');
  details.setAttribute('aria-pressed',String(s.selected===r.pk));
  details.append(e('strong','community-cell',r.title),e('span','community-cell community-row-author',r.author||'Unknown author'),e('span','community-cell community-row-meta',String(r.score)),e('span','community-cell community-row-meta',r.version||'—'),e('span','community-cell community-row-meta',r.type));
  details.onclick=ev=>{ev.stopPropagation();preview(r);};
  const imp=button('Import','button outline community-import-action');
  imp.onclick=ev=>{ev.stopPropagation();doImport(r);};
  n.onclick=ev=>{if(!ev.target.closest('.community-import-action'))preview(r);};
  imp.disabled=s.importing;
  n.classList.toggle('selected',s.selected===r.pk);
  n.append(details,imp);
  return n;
 }
 async function scriptJSON(r,s){
  if(s.cache.has(r.pk))return structuredClone(s.cache.get(r.pk));
  if(s.pending.has(r.pk))return structuredClone(await s.pending.get(r.pk));
  const promise=(async()=>{
   const d=await request(`${API}${encodeURIComponent(r.pk)}/json/`,s.previewController.signal);
   const rows=content(d);
   if(!rows||rows.length>500)throw Error('Invalid script JSON returned.');
   s.cache.set(r.pk,rows);
   if(s.cache.size>MAX_CACHE)s.cache.delete(s.cache.keys().next().value);
   return rows;
  })();
  s.pending.set(r.pk,promise);
  try{return structuredClone(await promise);}finally{s.pending.delete(r.pk);}
 }
 function resolveRole(x){
  const id=roleID(x),official=state.official.find(r=>canon(r.id)===canon(id));
  if(typeof x==='object'&&x&&x.name&&CATEGORIES.includes(x.team)){
   const image=Array.isArray(x.image)?x.image[0]:x.image;
   return {id:String(id||''),name:String(x.name),team:x.team,ability:String(x.ability||''),image:typeof image==='string'&&/^https:\/\//i.test(image)?image:official?.image,edition:'homebrew',creationKind:'homebrew'};
  }
  return official||{id:String(id||''),name:String(x?.name||id||'Unknown character'),team:'unresolved',ability:''};
 }
 function closeExtras(returnFocus=false){const open=root.querySelector('.community-extra-button[aria-expanded="true"]');if(open){open.setAttribute('aria-expanded','false');open.nextElementSibling.hidden=true;if(returnFocus)open.focus();return true;}return false;}
 function renderExtras(roles){
  const host=by('community-extras');
  host.replaceChildren();
  for(const [team,label] of [['traveller','Travellers'],['fabled','Fabled'],['loric','Lorics'],['unresolved','Unresolved']]){
   const list=roles.filter(x=>x.team===team);
   if(!list.length)continue;
   const box=e('div','community-extra-group'),b=button(label+' · '+list.length,'community-extra-button'),panel=e('div','panel community-extra-panel');
   panel.id='community-extra-'+team;
   panel.hidden=true;
   b.setAttribute('aria-expanded','false');
   b.setAttribute('aria-controls',panel.id);
   panel.setAttribute('role','region');
   panel.setAttribute('aria-label',label);
   for(const role of list){
    const row=e('div','community-extra-role');
    row.innerHTML=team==='unresolved'?'<span class="icon-fallback">?</span>':icon(role);
    row.append(e('span','',role.name));
    panel.append(row);
   }
   b.onclick=()=>{
    const was=b.getAttribute('aria-expanded')==='true';
    closeExtras();
    if(!was){panel.hidden=false;b.setAttribute('aria-expanded','true');}
   };
   box.append(b,panel);
   host.append(box);
  }
 }
 document.addEventListener('pointerdown',ev=>{if(!ev.target.closest('.community-extras'))closeExtras();});
 function makePaper(title,roles,measuring=false){
   const paper=e('article','community-paper');
   paper.append(e('h3','',title));
   const sections=e('div','community-paper-sections');
   for(const team of BASE_TEAMS){
    const list=roles.filter(x=>x.team===team);
    if(!list.length)continue;
    if(!measuring)list.sort(compareSAO);
    const sec=e('section','community-roster '+team),label=e('h4','community-sidebar-label',LABELS[team]||'Unresolved characters');
    label.setAttribute('aria-label',label.textContent);
    if(team!=='unresolved'){
     const letters=label.textContent.toUpperCase();
     label.replaceChildren(...[...letters].map(ch=>e('span','',ch)));
    }
    sec.append(label);
    const grid=e('div','community-roster-grid');
    for(const role of list){
     const item=e('div','community-role');
     if(measuring)item.append(e('img','character-icon'));
     else item.innerHTML=icon(role);
     item.append(e('span','community-role-name',role.name));
     grid.append(item);
    }
    sec.append(grid);
    sections.append(sec);
   }
   paper.append(sections);
   return paper;
 }
 async function preview(r){
  const s=session;
  if(!s||s.importing)return;
  s.selected=r.pk;
  const serial=++s.previewSerial;
  renderResults();
  const p=by('community-preview');
  by('community-extras').replaceChildren();
  p.replaceChildren(e('p','community-empty','Loading script preview…'));
  try{
   const raw=await scriptJSON(r,s);
   if(session!==s||s.closed||serial!==s.previewSerial)return;
   const data=mergeMeta(raw,r,state.official),meta=data.find(x=>x?.id==='_meta'),roles=data.filter(x=>roleID(x)&&roleID(x)!=='_meta'&&x?.team!=='special_rule').map(resolveRole);
   renderExtras(roles);
   const paper=makePaper(meta.name_en||meta.name||r.title,roles);
   p.replaceChildren(paper);
   fitPreview();
   document.fonts?.ready.then(()=>{if(paper.isConnected)fitPreview();});
  }catch(err){
   if(session===s&&!s.closed&&serial===s.previewSerial){
    p.replaceChildren(e('p','community-empty',`Preview unavailable: ${err.message}`));
    const retry=button('Retry preview');
    retry.onclick=()=>preview(r);
    p.append(retry);
   }
  }
 }
 async function doImport(r){
  const s=session;
  if(!s||s.importing)return;
  s.importing=true;
  s.controller?.abort();
  s.searchSerial++;
  s.busy=false;
  status('Retrieving selected script…');
  for(const el of root.querySelectorAll('input,select'))el.disabled=true;
  renderResults();
  try{
   const raw=await scriptJSON(r,s);
   if(session!==s||s.closed)return;
   const data=mergeMeta(raw,r,state.official);
   root.hidden=true;
   const ok=await importBotc(null,'community',data);
   if(ok){
    s.closed=true;
    s.controller?.abort();
    s.previewController.abort();
    clearTimeout(s.timer);
    session=null;
   }else{
    root.hidden=false;
    s.controller=new AbortController();
    status('Import cancelled. Your previous project is retained.');
   }
  }catch(err){
   if(session===s&&!s.closed){
    root.hidden=false;
    s.controller=new AbortController();
    status(`Import failed: ${err.message}`);
   }
  }finally{
   if(session===s){
    s.importing=false;
    for(const el of root.querySelectorAll('input,select'))el.disabled=false;
    renderResults();
   }
  }
 }
 // Use the same paper, fonts, labels and column layout as Trouble Brewing. The
 // measuring copy has empty image slots so it never requests extra artwork.
 function troubleBrewingReference(){
  const roster=[];
  for(const [team,count] of Object.entries({townsfolk:13,outsider:4,minion:4,demon:1})){
   const teamRoles=state.official.filter(r=>r.edition==='tb'&&r.team===team);
   // Preserve the reference layout even when only starter data is available.
   for(let i=0;i<count;i++)roster.push(teamRoles[i]||{team,name:''});
  }
  const paper=makePaper('Trouble Brewing',roster,true);
  paper.setAttribute('aria-hidden','true');
  paper.style.cssText='position:fixed;top:0;left:0;visibility:hidden;pointer-events:none';
  return paper;
 }
 function setCharacterSize(paper,size){
  paper.style.setProperty('--mini-icon',size+'px');
  paper.style.setProperty('--mini-name',Math.max(13,Math.round(size*.54))+'px');
  paper.style.setProperty('--mini-label',Math.max(8,Math.min(12,Math.round(size*.29)))+'px');
 }
 // Measure layout pixels, unaffected by the opening animation's transform.
 function fitPaper(paper,available,ceiling){
  const title=paper.querySelector('h3');
  for(let size=32;size>=16;size--){
   title.style.fontSize=size+'px';
   if(title.scrollHeight<=size*1.2+1&&title.scrollWidth<=title.clientWidth+1)break;
  }
  let lo=24,hi=ceiling;
  while(lo<hi){
   const size=Math.ceil((lo+hi)/2);
   setCharacterSize(paper,size);
   if(parseFloat(getComputedStyle(paper).height)<=available)lo=size;
   else hi=size-1;
  }
  setCharacterSize(paper,lo);
  return lo;
 }
 function fitPreview(){
  const p=by('community-preview'),paper=p.querySelector('.community-paper');
  if(!paper||!paper.clientWidth||!p.clientHeight)return;
  const css=getComputedStyle(p),available=p.clientHeight-parseFloat(css.paddingTop)-parseFloat(css.paddingBottom)-3;
  const reference=troubleBrewingReference();
  reference.style.width=getComputedStyle(paper).width;
  p.append(reference);
  let ceiling,referenceHeight;
  try{
   ceiling=fitPaper(reference,available,48);
   referenceHeight=parseFloat(getComputedStyle(reference).height);
  }finally{reference.remove();}
  // Keep spare parchment below short scripts. Very large scripts still scroll
  // once the 24px readability floor has been reached.
  paper.style.minHeight=Math.max(0,Math.min(available,referenceHeight))+'px';
  let current=fitPaper(paper,available,ceiling);
  while(p.scrollHeight>p.clientHeight&&current>24)setCharacterSize(paper,--current);
 }
 function syncTable(){const box=by('community-results');root.querySelector('.community-left').style.setProperty('--community-scrollbar',Math.max(0,box.offsetWidth-box.clientWidth)+'px');}
 new ResizeObserver(()=>{fitPreview();syncTable();}).observe(by('community-preview'));
 new ResizeObserver(syncTable).observe(by('community-results'));
 const input=by('community-query');input.addEventListener('input',()=>{
  if(!session||session.importing)return;
  clearTimeout(session.timer);
  session.controller?.abort();
  session.searchSerial++;
  session.busy=true;
  session.results=[];
  clearPageMovement(session);
  session.page=0;
  session.streams=[];
  clearPreview();
  renderResults();
  status('Searching…');
  session.timer=setTimeout(startSearch,400);
 });by('community-type').onchange=startSearch;by('community-character').oninput=renderCharacterPicker;by('community-character').onfocus=renderCharacterPicker;
 document.addEventListener('focusin',ev=>{if(!ev.target.closest('.community-character-picker')){by('community-character-results').hidden=true;by('community-character').setAttribute('aria-expanded','false');}});
 document.addEventListener('pointerdown',ev=>{if(!ev.target.closest('.community-character-picker')){by('community-character-results').hidden=true;by('community-character').setAttribute('aria-expanded','false');}});
 by('community-sort').onchange=()=>{
  const s=session;
  if(!s||s.importing)return;
  s.sort=by('community-sort').value;
  s.page=0;
  s.results=flatResults(s.records.values(),filters());
  renderResults();
  by('community-results').scrollTop=0;
 };by('community-prev').onclick=()=>movePage(-1);by('community-next').onclick=()=>movePage(1);by('community-more').onclick=loadBatch;by('community-close').onclick=close;
 document.addEventListener('keydown',ev=>{
  if(root.hidden)return;
  if(ev.key==='Escape'){
   ev.preventDefault();
   ev.stopImmediatePropagation();
   if(closeExtras(true))return;
   if(!by('community-character-results').hidden){
    by('community-character-results').hidden=true;
    by('community-character').focus();
    by('community-character-results').hidden=true;
    by('community-character').setAttribute('aria-expanded','false');
   }else close();
  }else if(ev.key==='Tab'){
   const f=[...root.querySelectorAll('button:not([disabled]),input:not([disabled]),select,a[href]')].filter(x=>x.getClientRects().length&&!x.closest('[hidden]'));
   const i=f.indexOf(document.activeElement);
   if(ev.shiftKey&&i<=0||!ev.shiftKey&&i===f.length-1){ev.preventDefault();f[ev.shiftKey?f.length-1:0]?.focus();}
  }
 },true);
 for(const id of ['community-library','community-import'])by(id)?.addEventListener('click',ev=>open(ev.currentTarget));
 window.SSSCommunityScripts={open:()=>open(by('community-library'))};
})();
