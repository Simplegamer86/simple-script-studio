// Active records remain readable by the existing renderer. Siblings never contain other siblings.
window.rev24=(()=>{
 const flat=x=>{const {variants,...rest}=x;return structuredClone(rest)};
 const key=x=>x?.rid||'0', label=x=>key(x)==='0'?(x.format?'Original':'Custom Homebrew'):(x.rname||'Original');
 const list=x=>[flat(x),...(x.variants||[]).map(flat)].map(v=>({...v,id:x.id,rid:key(v),rname:label(v),...(x.format?{title:x.title}:{})})).sort((a,b)=>a.rid==='0'?-1:b.rid==='0'?1:0);
 const pack=(all,id)=>({...all.find(v=>v.rid===id),variants:all.filter(v=>v.rid!==id)});
 const role=id=>state.custom.find(r=>r.id===id);
 const linked=()=>editor.mode==='homebrew'&&!!role(editor.editingId)&&list(role(editor.editingId)).some(v=>v.rid===key(editor.baseRole));
 const glyph='<svg width="12" height="12" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 3h12M2 8h12M2 13h12" stroke="currentColor" stroke-width="1.7"/></svg>';
 const button=(kind,id)=>`<button type="button" class="modal-x revBtn" data-revs="${kind}" data-item="${safe(id)}" title="Revisions" aria-label="Revisions">${glyph}</button>`;
 const dlg=document.createElement('dialog');
 dlg.id='revision24';dlg.className='panel';document.body.append(dlg);
 const q=s=>dlg.querySelector(s);
 let busy=false,baseline='',savingForSwitch=false;
 const error=e=>{if(dlg.open)q('output').textContent=e.message;else announce(e.message,5000,'error')};
 const run=fn=>async e=>{if(busy)return;busy=true;try{await fn(e)}catch(err){error(err)}finally{busy=false}};
 function modal(title,body){
  dlg.innerHTML='<button aria-label="Close" class="modal-x revClose">×</button><h2>'+title+'</h2>'+body+'<output role="alert"></output>';
  q('.revClose').onclick=()=>{if(!busy)dismiss()};
  if(!dlg.open){
   dlg.showModal();
   if(v71Motion()){
    const a=studioPanelMotion(dlg,true);
    a.finished.then(()=>a.cancel(),()=>{});
   }
  }
 }
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 async function hide(){
  if(!dlg.open)return;
  dlg.classList.add('revLeaving');
  dlg.getAnimations().filter(a=>a.id==='v72-modal').forEach(a=>a.cancel());
  const a=v71Motion()?studioPanelMotion(dlg,false):null;
  if(a)await a.finished.catch(()=>{});
  dlg.close();a?.cancel();dlg.classList.remove('revLeaving');
 }
 const dismiss=run(hide);
 dlg.oncancel=e=>{e.preventDefault();dismiss()};
 window.addEventListener('keydown',e=>{if(dlg.open&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.stopImmediatePropagation();e.preventDefault()}if(dlg.open&&e.key==='Escape'){e.stopImmediatePropagation();e.preventDefault();if(!busy)dismiss()}},true);
 function signature(){return JSON.stringify([Array.from(document.querySelectorAll('#custom-view input,#custom-view textarea,#custom-view select'),x=>[x.value,x.checked]),editor.reminders,editor.image,editor.v6Priority,editor.imageRemoved,editor.baseRole?.sssHealth])}
 function updateHeader(){
  const b=$('revWorkshop'),r=editor.baseRole;
  const text=b.hidden?'Character Workshop':label(r);
  b.title='Revisions · '+text;
  const heading=$('custom-editor-heading').parentNode.querySelector('.eyebrow');
  heading.textContent=text.toUpperCase();heading.title=text;
 }
 function workshop(){
  const b=$('revWorkshop');b.hidden=editor.mode!=='homebrew'||!editor.editingId||!['builder','homebrew'].includes(editor.returnView);
  updateHeader();

  baseline=signature();
 }
 function pin(id){
  if(state.selected.includes(id)&&!state.scriptRoles[id]&&role(id))state.scriptRoles[id]=flat(role(id));
 }
 function storeRole(record){
  const old=state.custom;pin(record.id);
  state.custom=[...old.filter(r=>r.id!==record.id),record];
  if(!persist()){state.custom=old;throw Error('Unable to save revisions. Check browser storage.')}
 }
 async function manage(kind,id,inside=false){
  const project=kind==='project';
  if(v68ActiveSave)await v68ActiveSave;
  const read=async()=>project?(await dbGetAll()).find(x=>x.id===id):role(id)||editor.baseRole;
  const record=await read();if(!record)throw Error('This item is no longer available.');
  const all=list(record);
  const selected=inside?key(editor.baseRole):key(record);
  if(!project&&!all.some(v=>v.rid==='0'))all.unshift({...flat(record),rid:'0',rname:'Custom Homebrew'});
  if(inside&&!project&&!all.some(v=>v.rid===selected)){
   const retained=flat(editor.baseRole);
   retained.rid=selected;retained.rname=retained.rname||'Saved script copy';
   all.push(retained);
  }
  const active=all.find(v=>v.rid===selected);
  if(!active)throw Error('This revision is no longer in My Creations. Save the character first.');
  async function apply(action,rid,name){
   const switching=['create','choose'].includes(action);
   const current=project&&state.projectId===id;
   const modify=async()=>{
    const latest=await read();
    if(!latest||key(latest)!==key(record))throw Error('Reopen Revisions to see the latest changes.');
    const rows=list(latest);
    if(!project&&!rows.some(v=>v.rid==='0'))rows.unshift({...flat(latest),rid:'0',rname:'Custom Homebrew'});
    if(!project&&inside&&!rows.some(v=>v.rid===selected))rows.push(active);
    const target=rows.find(v=>v.rid===rid);
    if(!target)throw Error('Revision missing. Reopen Revisions.');
    if(project&&current&&action==='create'&&canonicalProjectName(state.title)!==canonicalProjectName(latest.title))throw Error('Save the project name change before creating a revision.');
    let next=key(latest);
    if(action==='rename')target.rname=name;
    if(!project&&inside&&!role(id)&&action==='choose'&&rid==='0')return true;
    if(action==='delete')rows.splice(rows.indexOf(target),1);
    if(action==='choose')next=rid;
    if(action==='create'){
     next=makeId();
     const source=current&&state.dirty?projectPayload():target;
     rows.push({...flat(source),id,rid:next,rname:name,...(project?{title:latest.title,modified:new Date().toISOString()}:{librarySaved:true})});
    }
    const result=pack(rows,next);
    if(project){
     if(current&&switching)v68ValidateProject(result);
     await dbSave(result);
     if(current&&switching){
      const view=state.view;
      restoreProjectObj(structuredClone(result),false);
      v68SavedTitle=canonicalProjectName(result.title);
      v68SyncSaveMenu();updateSaveStatus();
      if(view==='projects')switchView(view);
     }
     await renderProjects();
    }else{
     storeRole(result);renderHomebrew();renderLibrary();
     if(inside&&switching)openCharacterEditor(id,editor.returnView,flat(result));
     if(inside&&!switching&&rid===selected&&action==='rename'){editor.baseRole.rname=name;updateHeader()}
    }
    return true;
   };
   if(switching)await hide();
   if(current&&action==='choose'){
    if(!await v68ReplaceProject('switching revisions',modify))return;
   }else{
    if(v68ActiveSave)await v68ActiveSave;
    await modify();
   }
   if(action!=='choose')await manage(kind,id,inside);
  }
  modal('Revisions',`<p>${safe(record.title||record.name)}</p><div class="revList"></div><button class="button primary revNew">+ Create new revision</button>`);
  const rows=q('.revList');
  function input(row,v){
   const field=row.querySelector('input[type=text]');
   const save=run(async()=>{
    const name=field.value.trim();
    if(!name||all.some(x=>x!==v&&canonicalProjectName(label(x))===canonicalProjectName(name)))throw Error('Choose a unique revision name.');
    if(!v||name!==label(v))await apply(v?'rename':'create',v?.rid||selected,name);
   });
   field.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();save()}};
   if(v){field.title='Click to rename';field.onchange=save;}else row.querySelector('button').onclick=save;
  }
  for(const v of all){
   const row=document.createElement('div');row.className='revRow';
   row.innerHTML=`<input type="checkbox" role="switch" class="v71-switch" aria-label="Use ${safe(label(v))}" ${v.rid===selected?'checked disabled':''}><input type="text" aria-label="Revision name" maxlength="60" value="${safe(label(v))}" ${v.rid==='0'?'readonly':''}>`;
   rows.append(row);
   row.firstChild.onchange=run(async()=>{
    const switches=[...rows.querySelectorAll('[role=switch]')];
    for(const sw of switches){sw.checked=sw===row.firstChild;sw.disabled=true}
    if(v71Motion()){
     // Let the browser paint both switch positions before starting the exit.
     await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
     await Promise.allSettled(switches.flatMap(sw=>sw.getAnimations({subtree:true})).map(a=>a.finished));
     await wait(160);
    }
    await apply('choose',v.rid);
   });
   if(v.rid!=='0')input(row,v);
   if(v.rid!=='0'&&v.rid!==selected&&v.rid!==key(record)){
    const del=document.createElement('button');del.textContent='×';del.className='revRemove';del.title='Delete revision';del.ariaLabel='Delete '+label(v);row.append(del);
    del.onclick=()=>{row.innerHTML='<span>Delete '+safe(label(v))+'?</span><button>Cancel</button><button>Delete</button>';row.children[1].onclick=run(()=>manage(kind,id,inside));row.lastChild.onclick=run(()=>apply('delete',v.rid))};
   }
  }
  q('.revNew').onclick=()=>{
   q('.revNew').hidden=true;
   const row=document.createElement('div');row.className='revRow';row.innerHTML='<input type="text" maxlength="60" placeholder="Revision name" aria-label="New revision name"><button class="button primary">Save</button>';rows.append(row);input(row);row.firstChild.focus();
  };
 }
 // Existing library actions (night order and imports) must preserve sibling revisions.
 function replaceSaved(base,changed,active=false){
  if(!base||(!base.variants&&!base.rid))return flat(changed);
  const entries=list(base);
  const dest=entries.find(v=>v.rid===(active?key(base):key(changed)));
  if(!dest)return base;
  Object.assign(changed,{rid:dest.rid,rname:dest.rname});
  entries[entries.indexOf(dest)]=flat(changed);
  return pack(entries,key(base));
 }
 function commit(result){
  const id=result.id,base=role(id),rid=key(editor.baseRole);
  const entries=list(base),i=entries.findIndex(v=>key(v)===rid);
  entries[i]={...flat(result),rid,rname:label(entries[i])};
  try{storeRole(pack(entries,key(base)))}catch(e){v69WorkshopNotice(e.message,'error');return}
  pendingRoleSave=pendingRoleConflict=null;
  if(savingForSwitch){renderHomebrew();renderLibrary();return;}
  closeModals();closeCharacterModal();clearPendingNight();render();
  announce(result.name+' saved to '+label(entries[i])+'.',2800,'success');
  offer(entries[i]).catch(error);
 }
 async function offer(character){
  if(v68ActiveSave)await v68ActiveSave;
  const {id,name}=character,rname=label(character);
  const matches=p=>{
   if(!p.selected.includes(id))return false;
   const current=p.scriptRoles?.[id]||p.custom?.find(r=>r.id===id)||{};
   const comparable=x=>{const {rname,rid,librarySaved,...rest}=flat(x);return JSON.stringify(Object.entries(rest).sort(([a],[b])=>a.localeCompare(b)))};
   return key(current)!==key(character)||comparable(current)!==comparable(character);
  };
  const targets=[];
  if(matches(state))targets.push({title:'Current Script'+(state.projectId?' · '+state.title:''),live:true});
  for(const p of await dbGetAll())for(const v of list(p)){
   if(p.id===state.projectId&&key(v)===(state.activeRid||'0'))continue;
   if(matches(v))targets.push({title:p.title+' · '+label(v),pid:p.id,rid:key(v)});
  }
  if(!targets.length)return;
  modal('Update Character Revision',`<p>Would you like to update <strong>${safe(name)}</strong> to <strong>${safe(rname)}</strong> on any of the following scripts?</p><label><input type="checkbox" id="revAll"> Select all</label><div class="revList">${targets.map(t=>'<label><input type="checkbox"> '+safe(t.title)+'</label>').join('')}</div><footer><button>Skip</button><button class="button primary" disabled>Update selected</button></footer>`);
  const checks=[...dlg.querySelectorAll('.revList input')],submit=q('footer .primary');
  const all=q('#revAll');
  all.closest('label').hidden=checks.length<2;
  checks.forEach((c,i)=>{c.checked=!!targets[i].live});
  function sync(){submit.disabled=!checks.some(c=>c.checked);all.checked=checks.every(c=>c.checked)}
  sync();
  checks.forEach(c=>c.onchange=sync);
  q('#revAll').onchange=e=>{checks.forEach(c=>c.checked=e.target.checked);sync()};
  q('footer button').onclick=dismiss;
  submit.onclick=run(async()=>{
   const chosen=targets.filter((t,i)=>checks[i].checked);
   if(v68ActiveSave)await v68ActiveSave;
   const projects=await dbGetAll(),updates=new Set();
   const apply=p=>{
    const old=p.scriptRoles?.[id]||p.custom?.find(x=>x.id===id);
    if(old?.team!==character.team&&character.team==='traveller'&&p.selected.filter(k=>(p.scriptRoles?.[k]||byId(k))?.team==='traveller').length>=5)throw Error('A selected script already has five Travellers.');
    (p.scriptRoles??={})[id]=flat(character);
    for(const night of ['firstNight','otherNight']){
     const order=p.nightOverrides?.[night];
     if(!Array.isArray(order)||nightValueFor(old||{},night)===nightValueFor(character,night))continue;
     const kept=order.filter(k=>k!==id);
     if(nightValueFor(character,night)>0){
      const ix=kept.findIndex(k=>nightValueFor(p.scriptRoles[k]||byId(k)||{},night)>nightValueFor(character,night));
      kept.splice(ix<0?kept.length:ix,0,id);
     }
     p.nightOverrides[night]=kept;
    }
   };
   let live;
   for(const t of chosen){
    if(t.live){live=structuredClone(projectPayload());apply(live);continue}
    const p=projects.find(p=>p.id===t.pid);
    const target=p&&[p,...p.variants||[]].find(v=>key(v)===t.rid);
    if(!target?.selected.includes(id))throw Error('A project changed. Please try again.');
    apply(target);target.modified=new Date().toISOString();updates.add(p);
   }
   if(updates.size){
    const db=await initDB();
    await new Promise((resolve,reject)=>{
     const tx=db.transaction('projects','readwrite');
     tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error||Error('Unable to update projects.'));
     for(const p of updates)tx.objectStore('projects').put(p);
    });
   }
   if(live){state.scriptRoles=live.scriptRoles;state.nightOverrides=live.nightOverrides;markDirty();render()}
   await hide();await renderProjects();announce('Selected scripts updated.',2400,'success');
  });
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-revs]');if(!b)return;
  e.stopImmediatePropagation();run(()=>manage(b.dataset.revs,b.dataset.item))();
 },true);
 document.getElementById('revMenu').onclick=run(()=>{v68CloseSaveMenu();return manage('project',state.projectId)});
 document.getElementById('revWorkshop').innerHTML=glyph;
 document.getElementById('revWorkshop').onclick=run(async()=>{
  if(v62SaveBusy||window.SSSWorkshop?.surveyActive())return;
  if(signature()!==baseline){
   modal('Unsaved changes','<p>Save your changes before managing revisions?</p><footer><button>Cancel</button><button>Discard changes</button><button class="button primary">Save changes</button></footer>');
   const [cancel,discard,save]=dlg.querySelectorAll('footer button');
   cancel.onclick=dismiss;
   discard.onclick=run(async()=>{await hide();openCharacterEditor(editor.editingId,editor.returnView,editor.baseRole);await manage('character',editor.editingId,true)});
   save.onclick=run(async()=>{
    await hide();
    if(!linked())return saveCustom({preventDefault(){}});
    savingForSwitch=true;
    const before=role(editor.editingId);
    try{await saveCustom({preventDefault(){}})}finally{savingForSwitch=false}
    if(before===role(editor.editingId))return;
    openCharacterEditor(editor.editingId,editor.returnView,list(role(editor.editingId)).find(v=>key(v)===key(editor.baseRole)));
    await manage('character',editor.editingId,true);
   });
  }else await manage('character',editor.editingId,true);
 });
 return {flat,replaceSaved,button,linked,workshop,commit};
})();
