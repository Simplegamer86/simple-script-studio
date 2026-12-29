/* V6 Character Workshop. Local, deterministic, no external services. */
(function(){'use strict';
const $=id=>document.getElementById(id), q=(s,p=document)=>p.querySelector(s), qa=(s,p=document)=>[...p.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const VF=window.VersionFSurvey,VFD=window.VersionFData;
const {stages,bank}=VF;
let artPending=null,lastPriority={};
const nightKeys=['firstNight','otherNight'];
let nightPanel=null,nightConfirmed=false,nightSnapshot=null;
const invalidPositions=new Set();
const nightEl=(id,n)=>$(id+(n==='otherNight'?'-other':''));
const cardFor=n=>q(`.v64-night-row[data-v63-night="${n}"]`);
let activeTab='general',scope={firstNight:'script',otherNight:'script'},question=-1,working=null,classification=null,art=null,artGeneration=0;
const core=()=>['townsfolk','outsider','minion','demon'].includes($('custom-team').value);
const tags=()=>working?.tags||[];
const has=t=>tags().includes(t);
const any=ts=>ts.some(has);
const team=()=>$('custom-team').value;
function tab(t){
 if(trace)return;
 if(nightPanel)return;
 if(working&&t!=='keywords')return;
 if(t==='keywords'&&(editor.mode!=='homebrew'))t='general';
 if(t==='keywords'&&!team()){
  v69WorkshopNotice('Please select a character type in the General tab.');
  return;
 }
 if(activeTab==='general'&&t!=='general'&&!team())v69WorkshopNotice('Please select a character type in the General tab.');
 const finish=completionReady?StudioMotion.tabs(document.querySelector('.v6-workshop-tabs'),document.querySelector('[data-workshop-tab="'+t+'"]')):null;
 activeTab=t;
 qa('[data-workshop-tab]').forEach(b=>{
  b.classList.toggle('active',b.dataset.workshopTab===t);
  b.setAttribute('aria-selected',String(b.dataset.workshopTab===t));
 });
 qa('[data-workshop-panel]').forEach(p=>p.hidden=p.dataset.workshopPanel!==t);
 q('.character-modal-fields',$('custom-view')).scrollTop=0;
 if(t==='night'){refreshNight();}
 if(t==='keywords')renderKeywords();
 if(t==='artwork')renderArt();
 finish?.();
 completion();
}
function updateSetup(){const input=$('v6-setup-text');input.value=input.value.replace(/[\[\]]/g,'');const on=$('custom-setup').checked;$('v6-setup-fields').hidden=!on;const limit=Math.max(40,((editor.baseRole?.ability||'').match(/\[([^\[\]]*)\]\s*$/)?.[1]||'').length);input.maxLength=limit;$('v6-setup-count').textContent=input.value.length+'/'+limit;}
function ability(){let base=$('custom-ability').value.trim(),setup=$('v6-setup-text').value.trim().replace(/^\[|\]$/g,'').trim();return base+($('custom-setup').checked&&setup?' ['+setup+']':'');}
let completionReady=false;
function open(){endTrace();completionReady=false;qa('[data-workshop-tab]').forEach(b=>b.querySelector('.v63-completion-tick path')?.getAnimations().forEach(a=>a.cancel()));nightKeys.forEach(stopNightLocate);const r=editor.baseRole;editor.v6Priority={};for(const n of nightKeys){
 const value=r?nightValueFor(r,n):0;
 editor.v6Priority[n]=!r||r.sssNightUnresolved?.includes(n)||(r.sssNightConfirmed===false&&!Array.isArray(r.sssNightUnresolved)&&value<=0)?0:value>0?value:-1;
}
 lastPriority={...editor.v6Priority};nightPanel=null;nightSnapshot=null;editorMode(false);nightConfirmed=false;invalidPositions.clear();for(const n of nightKeys)if(editor.v6Priority[n]===0)invalidPositions.add(n);for(const n of nightKeys){nightEl('custom-reminder',n).value=editor.reminders[n]||'';}scope={firstNight:'script',otherNight:'script'};for(const n of ['firstNight','otherNight'])if(!nightRows(n,'script').length)scope[n]='all';
 $('v6-setup-text').value='';if(r?.setup){const m=(r.ability||'').match(/\s*\[([^\[\]]*)\]\s*$/);if(m){$('custom-ability').value=r.ability.slice(0,m.index).trim();$('v6-setup-text').value=m[1];}}updateSetup();
 classification=r?.sssHealth?.schema===1?structuredClone(r.sssHealth):null;const inherited=v91InheritedOfficial(r,classification,true);if(inherited)classification.inheritedOfficial=inherited.id;working=null;question=-1;lockSurvey();updateKeywordTab();
 const initial=r?.sssArtwork?.source||editor.image;art=null;artPending=null;artGeneration++;renderArt();if(initial){artPending=loadArt(initial,r?.sssArtwork?.transform||null,false,r?.sssArtwork?.ink,r?.sssArtwork?.poses).catch(()=>renderArt());}else renderArt();tab('general');refreshNight();completionReady=true;}
function updateKeywordTab(){const b=q('[data-workshop-tab="keywords"]');b.hidden=editor.mode!=='homebrew';if(b.hidden&&activeTab==='keywords')tab('general');}
function nightRows(n,mode=scope[n]){const list=mode==='all'?[...selectedRoles(),...roles()]:selectedRoles();const seen=new Set();return list.filter(r=>r&&r.id!==editor.editingId&&nightValueFor(r,n)>0&&!seen.has(r.id)&&seen.add(r.id)).sort((a,b)=>nightValueFor(a,n)-nightValueFor(b,n)||a.name.localeCompare(b.name));}
const fmt=n=>String(Number(Number(n).toPrecision(12)));
function renderNight(n){if(!n){nightKeys.forEach(renderNight);return;}const el=nightEl('custom-night-position',n),pos=editor.v6Priority?.[n]??-1;if(pos<0){el.innerHTML='';return;}const list=nightRows(n).map(r=>({r,n:nightValueFor(r,n)}));list.push({r:null,n:pos>0?pos:Infinity});list.sort((a,b)=>a.n-b.n||(a.r?.name||$('custom-name').value||'New character').localeCompare(b.r?.name||$('custom-name').value||'New character'));const top=el.scrollTop;
 el.innerHTML=list.map(({r,n})=>r?`<div class="v6-night-row" data-v6-night-row="${esc(r.id)}" data-priority="${n}">${icon(r)}<span>${esc(r.name)}</span><small>${fmt(n)}</small></div>`:`<div class="v6-night-row v6-night-custom" tabindex="0" data-v6-own="true" data-priority="${Number.isFinite(n)?n:0}"><span class="v6-grip" aria-hidden="true">⠿</span>${art?`<img src="${esc(cropped())}" alt="">`:editorAvatar()}<strong>${esc($('custom-name').value||'New character')}</strong><small>${Number.isFinite(n)?fmt(n):'–'}</small></div>`).join('');el.scrollTop=top;}
// Locate the custom row only when it is clipped or outside the scrollport.
const nightScrollFrames=new Map();
function stopNightLocate(n){const frame=nightScrollFrames.get(n);if(frame!==undefined)cancelAnimationFrame(frame);nightScrollFrames.delete(n);}
function centreOwn(n){
 stopNightLocate(n);const el=nightEl('custom-night-position',n),own=q('[data-v6-own]',el);if(!own||!el.clientHeight)return;
 const box=el.getBoundingClientRect(),row=own.getBoundingClientRect(),top=box.top+el.clientTop,bottom=top+el.clientHeight;
 if(row.top>=top-0.5&&row.bottom<=bottom+0.5)return;
 const start=el.scrollTop,partial=row.bottom>top&&row.top<bottom;
 const offset=partial?(row.top<top?row.top-top:row.bottom-bottom):(row.top+row.bottom-top-bottom)/2;
 const target=Math.max(0,Math.min(el.scrollHeight-el.clientHeight,start+offset));if(Math.abs(target-start)<1)return;
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){el.scrollTop=target;return;}
 const began=performance.now(),duration=360;
 function tick(now){if(nightPanel?.n!==n||drag){stopNightLocate(n);return;}const t=Math.min(1,(now-began)/duration),ease=1-Math.pow(1-t,3);el.scrollTop=start+(target-start)*ease;if(t<1)nightScrollFrames.set(n,requestAnimationFrame(tick));else nightScrollFrames.delete(n);}
 nightScrollFrames.set(n,requestAnimationFrame(tick));
}
function validNights(){return !!editor.v6Priority&&nightKeys.every(n=>!invalidPositions.has(n)&&Number.isFinite(editor.v6Priority[n])&&(editor.v6Priority[n]===-1||editor.v6Priority[n]>0));}
function refreshNight(){
 if(!editor.v6Priority)return;
 for(const n of nightKeys){
  const on=editor.v6Priority[n]>=0,card=cardFor(n);
  nightEl('custom-no-night',n).checked=on;
  const input=nightEl('custom-night-select',n);
  input.value=on?(editor.v6Priority[n]>0&&!invalidPositions.has(n)?fmt(editor.v6Priority[n]):'–'):'';
  q('.v64-night-actions',card).hidden=!on;
  q('.v64-no-wake',card).hidden=on;
  const instr=nightEl('v63-instructions',n);
  instr.classList.toggle('v65-night-disabled',!on);
  instr.inert=!on;
  nightEl('custom-reminder',n).disabled=!on;
  const pane=nightEl('v61-night-expanded',n),active=nightPanel?.n===n;
  pane.hidden=!active;
  pane.inert=!active;
  qa('[data-v6-scope]',pane).forEach(b=>b.classList.toggle('active',b.dataset.v6Scope===scope[n]));
  renderNight(n);
 }
 if(nightPanel){
  const n=nightPanel.n;
  $('v65-draft-position').value=editor.v6Priority[n]>0&&!invalidPositions.has(n)?fmt(editor.v6Priority[n]):'';
  $('v65-night-update').disabled=invalidPositions.has(n)||editor.v6Priority[n]<=0;
  centreOwn(n);
 }
 completion();
}
function editorMode(on){
 const modal=$('custom-view'),heading=$('custom-editor-heading'),sub=q('.section-heading p',modal),eyebrow=q('.section-heading .eyebrow',modal);
 modal.classList.toggle('v65-position-mode',on);
 $('back-homebrew').setAttribute('aria-label',on?'Cancel night order positioning':'Close character editor');
 $('back-homebrew').title=on?'Cancel positioning':'Close editor';
 $('v65-night-config').hidden=on;
 $('v65-night-editor').hidden=!on;
 $('v65-night-footer').hidden=!on;
 const nav=q('.v6-workshop-tabs',modal),footer=q('#homebrew-form > .form-actions:not(#v65-night-footer)',modal);
 nav.inert=on;
 footer.inert=on;
 if(on){
  heading.textContent=(nightPanel.n==='firstNight'?'First Night':'Other Nights')+' — Night Order Position';
  sub.textContent='Position your character within the Night Order.';
  eyebrow.textContent='CHARACTER WORKSHOP';
 }else if(nightSnapshot){
  heading.textContent=nightSnapshot.heading;
  sub.textContent=nightSnapshot.sub;
 }
}
function toggleNight(n,kind){
 if(kind!=='order'||editor.v6Priority[n]<0||nightPanel)return;
 nightSnapshot={priority:editor.v6Priority[n],confirmed:nightConfirmed,invalid:invalidPositions.has(n),heading:$('custom-editor-heading').textContent,sub:q('.section-heading p',$('custom-view')).textContent,scroll:q('.character-modal-fields',$('custom-view')).scrollTop};
 nightPanel={n,kind};
 editorMode(true);
 refreshNight();
 $('v65-draft-position').focus({preventScroll:true});
}
function closeNightEditor(update){
 if(!nightPanel)return;
 stopNightLocate(nightPanel.n);
 if(drag){drag=null;stopDragScroll();}
 const n=nightPanel.n,snap=nightSnapshot;
 if(update&&(invalidPositions.has(n)||editor.v6Priority[n]<=0))return;
 if(!update){
  editor.v6Priority[n]=snap.priority;
  nightConfirmed=snap.confirmed;
  if(snap.invalid)invalidPositions.add(n);else invalidPositions.delete(n);
 }else nightConfirmed=snap.confirmed&&editor.v6Priority[n]===snap.priority;
 nightPanel=null;
 editorMode(false);
 nightSnapshot=null;
 refreshNight();
 q('.character-modal-fields',$('custom-view')).scrollTop=snap.scroll;
 q('[data-v63-toggle="order"]',cardFor(n)).focus({preventScroll:true});
}
function setNightPosition(v,scroll=false,n=editor.night){
 let num=Number(v);
 if(!String(v).trim()||!Number.isFinite(num)||num<=0){
  invalidPositions.add(n);
  nightConfirmed=false;
  if(nightPanel?.n===n)$('v65-night-update').disabled=true;
  completion();
  return;
 }
 invalidPositions.delete(n);
 if(editor.v6Priority[n]!==num)nightConfirmed=false;
 editor.v6Priority[n]=num;
 nightEl('custom-night-select',n).value=fmt(num);
 if(nightPanel?.n===n){$('v65-night-update').disabled=false;}
 renderNight(n);
 if(scroll)centreOwn(n);
 completion();
}
function choosePriority(before,after,n=editor.night){
 const a=before?Number(before.dataset.priority):0,b=after?Number(after.dataset.priority):null;
 const occupied=new Set([...nightRows(n,'all').map(r=>nightValueFor(r,n)),...(state.nights[n]||[]).flatMap((id,i)=>SPECIAL_NIGHTS[id]?[i+1]:[])]);
 if(b===null){let n=Math.floor(a)+1;while(occupied.has(n))n++;return n;}
 if(b===a)return a; // A shared official priority cannot be split by a numeric value.
 const mid=(a+b)/2,lo=Math.floor(a)+1,hi=Math.ceil(b)-1;
 if(lo<=hi){const near=Math.min(hi,Math.max(lo,Math.round(mid)));for(let d=0;d<=Math.max(near-lo,hi-near);d++){for(const n of [near+d,near-d])if(n>=lo&&n<=hi&&!occupied.has(n))return n;}}
 const bounds=[a,...[...occupied].filter(n=>n>a&&n<b).sort((x,y)=>x-y),b];let candidate=mid;
 if(occupied.has(candidate)){const gaps=bounds.slice(1).map((x,i)=>(x+bounds[i])/2).filter(x=>x>a&&x<b&&!occupied.has(x));gaps.sort((x,y)=>Math.abs(x-mid)-Math.abs(y-mid)||y-x);candidate=gaps[0]??mid;}
 return candidate;
}
let drag=null,dragScrollTimer=null;
function stopDragScroll(){if(dragScrollTimer!==null){clearInterval(dragScrollTimer);dragScrollTimer=null;}}
function updateDragScroll(e){
 if(!drag||e.pointerId!==drag.id)return;
 drag.lastY=e.clientY;
 const el=nightEl('custom-night-position',drag.n),r=el.getBoundingClientRect();
 if(e.clientY>=r.top+24&&e.clientY<=r.bottom-24){stopDragScroll();return;}
 if(dragScrollTimer===null)dragScrollTimer=setInterval(()=>{
  if(!drag){stopDragScroll();return;}
  const list=nightEl('custom-night-position',drag.n),b=list.getBoundingClientRect(),y=drag.lastY;
  if((y<b.top+24&&list.scrollTop>0)||(y>b.bottom-24&&list.scrollTop+list.clientHeight<list.scrollHeight-1))dragMove({pointerId:drag.id,clientY:y});
 },65);
}
function dragStart(e){const own=e.target.closest('[data-v6-own]');if(!own||e.button!==0)return;e.preventDefault();own.setPointerCapture(e.pointerId);const n=own.closest('[data-v63-night]').dataset.v63Night;drag={own,n,start:editor.v6Priority[n],id:e.pointerId};own.classList.add('v6-dragging');}
function dragMove(e){
 if(!drag||e.pointerId!==drag.id)return;
 updateDragScroll(e);
 const {own,n}=drag,el=nightEl('custom-night-position',n),rect=el.getBoundingClientRect();
 if(e.clientY<rect.top+24)el.scrollTop-=12;else if(e.clientY>rect.bottom-24)el.scrollTop+=12;
 const rows=qa('[data-v6-night-row]',el),target=rows.find(r=>e.clientY<r.getBoundingClientRect().top+r.getBoundingClientRect().height/2)||null;
 if(target===own.nextElementSibling||!target&&!own.nextElementSibling)return;
 const old=new Map([...el.children].map(r=>[r,r.getBoundingClientRect().top]));
 el.insertBefore(own,target);
 try{own.setPointerCapture(e.pointerId);}catch{}
 for(const r of rows){
  const delta=old.get(r)-r.getBoundingClientRect().top;
  if(Math.abs(delta)>1)r.animate([{transform:`translateY(${delta}px)`},{transform:'translateY(0)'}],{duration:140,easing:'ease-out'});
 }
 const num=choosePriority(own.previousElementSibling,own.nextElementSibling,n);
 editor.v6Priority[n]=num;
 own.dataset.priority=num;
 own.querySelector('small').textContent=fmt(num);
 nightEl('custom-night-select',n).value=fmt(num);
 $('v65-draft-position').value=fmt(num);
}
function dragEnd(e){if(!drag||e.pointerId!==drag.id)return;stopDragScroll();if(e.type==='pointercancel')editor.v6Priority[drag.n]=drag.start;else if(editor.v6Priority[drag.n]!==drag.start)nightConfirmed=false;if(editor.v6Priority[drag.n]>0)invalidPositions.delete(drag.n);else invalidPositions.add(drag.n);drag=null;refreshNight();}
// Artwork: keep the source and both editing modes independent.
const canvas=$('art-canvas'),infill=window.WorkshopInfill;
let pan=null,tipTimer,trace=null;
const fresh=()=>({zoom:100,x:0,y:0});
function dimensions(im){return [im.naturalWidth||im.width,im.naturalHeight||im.height];}
function fitArt(centreOnly=false){
 const im=art.img,[w,h]=dimensions(im),max=Math.max(w,h);
 const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*640/max));c.height=Math.max(1,Math.round(h*640/max));
 const ctx=c.getContext('2d');ctx.drawImage(im,0,0,c.width,c.height);
 const data=ctx.getImageData(0,0,c.width,c.height).data;
 let l=c.width,r=-1,t=c.height,b=-1;
 for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(data[(y*c.width+x)*4+3]>16){
  l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
 }
 if(r<0)return;
 const zoom=centreOnly?art.transform.zoom:60*640/Math.max(r-l+1,b-t+1);
 Object.assign(art.transform,{zoom,x:(c.width-l-r-1)*.004*zoom,y:(c.height-t-b-1)*.004*zoom,manual:centreOnly});
 art.changed=true;
}
function paintInk(refit=false){
 if(!art?.mask||!art.ink.enabled)return;
 art.img=art.mask.paint(team(),art.ink);art.changed=true;
 if(refit)fitArt();
}
// The selected tool panel is independent of the rendered artwork.
function mode(styled){
 if(!art?.readable||!!art.styling===styled)return;
 const finish=StudioMotion.start($('mode-adjust').parentElement,$(styled?'art-adjust':'art-style'),styled?1:-1);
 art.styling=styled;
 hideTip();renderArt();finish($(styled?'art-style':'art-adjust'));
}
$('mode-adjust').onclick=()=>mode(false);
$('mode-style').onclick=()=>mode(true);
$('apply-style').onclick=()=>{mode(false);$('mode-adjust').focus();};
$('ink-enable').onchange=e=>{
 if(!art?.mask)return;
 const on=e.target.checked,finish=StudioMotion.start($('art-style'),$(on?'ink-intro':'ink-tools'),on?1:-1);
 art.ink.enabled=on;
 if(on){
  const first=!art.poses.styled;
  const manual=art.transform.edited||art.transform.manual;
  art.transform=art.poses.styled??=(manual?{...art.transform}:fresh());
  paintInk(first&&!manual);
 }else{
  art.img=art.original;
  art.transform=art.poses.original??=fresh();
  art.changed=!!(art.transform.edited||art.transform.manual||art.transform.wasCropped);
 }
 hideTip();renderArt();finish($(on?'ink-tools':'ink-intro'));
};
$('ink-invert').onchange=e=>{art.ink.invert=e.target.checked;paintInk();renderArt();};
$('ink-bg').oninput=e=>{
 art.ink.bg=Number(e.target.value);delete art.ink.path;delete art.ink.nodes;
 paintInk(!art.transform.manual);renderArt();
};
function hideTip(){clearTimeout(tipTimer);$('art-tip').hidden=true;}
function updateTip(){const v=$('ink-balance').value;$('art-tip').textContent=v+'%';$('art-tip').style.left=v+'%';}
$('ink-balance').onpointerenter=()=>{hideTip();tipTimer=setTimeout(()=>{updateTip();$('art-tip').hidden=false;},500);};
$('ink-balance').onpointerleave=hideTip;
$('ink-balance').onblur=hideTip;
$('ink-balance').oninput=e=>{art.ink.balance=Number(e.target.value);updateTip();paintInk();drawArt();};
$('ink-auto').onclick=()=>{art.ink={enabled:true,bg:art.mask.auto,invert:false};paintInk(false);renderArt();};
$('custom-team').addEventListener('change',()=>{if(art?.ink.enabled){paintInk();renderArt();}});
async function loadArt(source,transform=null,fit=true,saved=null,poses=null){
 const gen=++artGeneration;
 const read=async cors=>{
  const im=new Image();if(cors&&source.startsWith('https:'))im.crossOrigin='anonymous';
  im.src=source;await im.decode();return im;
 };
 let img,readable=true;
 try{img=await read(true);}catch{
  try{img=await read(false);readable=false;}catch{throw Error('Unable to open this image. Try a local file.');}
 }
 if(gen!==artGeneration)return;
 let mask=null;
 if(readable){
  try{await infill.init();mask=infill.analyse(img);}catch{readable=false;}
 }
 if(gen!==artGeneration)return;
 const ink={bg:mask?.auto||0,invert:false,...structuredClone(saved),enabled:!!mask&&!!saved?.enabled};
 const pose=transform?{...transform}:fresh(),all=structuredClone(poses||{});
 if(!ink.enabled&&transform&&pose.wasCropped===undefined)pose.wasCropped=!!(pose.edited||pose.manual||pose.x||pose.y||pose.zoom!==100);
 all[ink.enabled?'styled':'original']=pose;
 art={source,img,original:img,mask,ink,readable,transform:pose,poses:all,changed:ink.enabled||!!(pose.wasCropped||pose.edited||pose.manual)};
 if(ink.enabled)paintInk(!transform);
 if(fit){editor.image=source;editor.imageRemoved=false;}
 renderArt();
}
function drawArt(target=canvas){
 if(!art?.readable)return;
 const ctx=target.getContext('2d'),[w,h]=dimensions(art.img),{zoom,x,y}=art.transform;
 const scale=512/Math.max(w,h)*zoom/100;
 ctx.clearRect(0,0,512,512);ctx.imageSmoothingQuality='high';
 ctx.drawImage(art.img,(512-w*scale)/2+x,(512-h*scale)/2+y,w*scale,h*scale);
}
function renderArt(){
 const loaded=!!(art||editor.image),ok=!!art?.readable,styled=!!art?.ink.enabled;
 $('custom-icon-preview').hidden=loaded;canvas.hidden=!ok;
 $('art-linked').hidden=!loaded||ok;
 if(loaded&&!ok)$('art-linked').src=art?.source||editor.image;
 $('remove-custom-image').hidden=!loaded;
 $('custom-icon-status').textContent=!loaded?'':ok?(styled&&art.mask.empty?'No artwork left. Reduce Background Removal.':'Drag to reposition · Scroll to zoom'):'Upload a local copy to edit this image.';
 for(const id of ['mode-adjust','mode-style','art-adjust','art-style'])$(id).disabled=!ok;
 const editing=!!art?.styling;
 $('mode-adjust').setAttribute('aria-selected',String(!editing));$('mode-style').setAttribute('aria-selected',String(editing));
 $('ink-enable').checked=styled;
 $('ink-tools').hidden=!styled;$('ink-intro').hidden=styled;
 $('apply-style').disabled=!!art?.mask?.empty;
 $('art-adjust').hidden=editing;$('art-style').hidden=!editing;canvas.classList.toggle('styled',styled);
 $('art-level').textContent=Math.round(art?.transform.zoom??100)+'%';
 $('art-zoom').max=Math.max(500,Math.ceil(art?.transform.zoom||0));
 $('art-zoom').value=art?.transform.zoom??100;
 if(styled){
  infill.circles(team());$('ink-invert').checked=art.ink.invert;$('ink-bg').value=art.ink.bg;
  $('ink-balance').value=art.ink.balance;
  $('art-trace').lastChild.textContent=art.ink.path?' Edit Outline':' Trace Outline';
  $('ink-bg').disabled=!!art.ink.path;
  if(editing&&art.ink.path&&!art.mask.empty)$('custom-icon-status').textContent='Manual outline · Reset to Auto to restore background removal';
 }
 drawArt();completion();
}
async function saveImage(){
 if(artPending)await artPending;
 const url=$('custom-image-url').value.trim();
 if(url&&!validIcon(url))throw Error('Please enter a valid HTTPS icon URL.');
 if(url&&url!==art?.source&&url!==editor.image)await loadArt(url);
 if(!art)return editor.imageRemoved?'':editor.image;
 if(!art.readable||!art.changed)return art.source;
 if(art.ink.enabled&&art.mask.empty)throw Error('Reduce Background Removal before saving.');
 return cropped();
}
function cropped(){
 if(!art?.readable||!art.changed)return art?.source||"";
 const c=document.createElement('canvas');c.width=c.height=512;drawArt(c);
 return c.toDataURL(art.ink.enabled?'image/webp':'image/png',.95);
}
function edited(){art.changed=art.transform.edited=true;art.transform.manual=true;}
canvas.onpointerdown=e=>{
 if(e.button||!art?.readable)return;
 canvas.setPointerCapture(e.pointerId);pan={x:e.clientX,y:e.clientY,tx:art.transform.x,ty:art.transform.y};
};
canvas.onpointermove=e=>{
 if(!pan||!art)return;const s=512/canvas.getBoundingClientRect().width;
 art.transform.x=pan.tx+(e.clientX-pan.x)*s;art.transform.y=pan.ty+(e.clientY-pan.y)*s;edited();drawArt();
};
canvas.onlostpointercapture=()=>pan=null;
$('art-zoom').oninput=e=>{let z=Number(e.target.value),t=art.transform;t.x*=z/t.zoom;t.y*=z/t.zoom;t.zoom=z;edited();renderArt();};
$('art-fit').onclick=()=>{fitArt();art.transform.edited=true;art.transform.manual=true;renderArt();};
$('art-centre').onclick=()=>{fitArt(true);edited();renderArt();};
$('art-reset').onclick=()=>{
 Object.assign(art.transform,fresh(),{manual:false,edited:false,wasCropped:false});
 art.changed=art.ink.enabled;if(art.changed)fitArt();renderArt();
};
$('custom-icon-preview').onclick=()=>$('custom-image-file').click();
function upload(source){
 const gen=++artGeneration;
 const job=Promise.resolve(source).then(s=>{if(gen===artGeneration)return loadArt(s);});
 artPending=job;
 job.catch(e=>announce(e.message,4600,'error')).finally(()=>{if(artPending===job)artPending=null;});
}
function uploadFile(f){if(f){$('custom-image-url').value='';upload(imageAsData(f));}}
$('custom-image-file').onchange=e=>{uploadFile(e.target.files[0]);e.target.value='';};
const stage=$('art-stage');
stage.ondragover=e=>{e.preventDefault();stage.classList.add('over');};
stage.ondragleave=()=>stage.classList.remove('over');
stage.ondrop=e=>{e.preventDefault();stage.classList.remove('over');uploadFile(e.dataTransfer.files[0]);};
$('custom-image-url').onchange=e=>{
 const url=e.target.value.trim();if(!url)return;
 if(!validIcon(url))return announce('Please enter a valid HTTPS icon URL.',4600,'error');
 if(url!==art?.source)upload(url);
};
$('custom-image-url').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();e.target.blur();}};
$('custom-image-url').onpaste=e=>{const value=e.clipboardData.getData('text').trim();if(validIcon(value)){e.preventDefault();e.target.value=value;upload(value);}};
$('remove-custom-image').onclick=()=>{artGeneration++;art=null;artPending=null;editor.image='';editor.imageRemoved=true;$('custom-image-file').value='';$('custom-image-url').value='';renderArt();};
canvas.onwheel=e=>{
 if(!art?.readable)return;e.preventDefault();
 const t=art.transform,z=clamp(t.zoom*Math.exp(-e.deltaY*.001),5,Math.max(t.zoom,500));
 t.x*=z/t.zoom;t.y*=z/t.zoom;t.zoom=z;edited();renderArt();
};
// Magnetic tracing: interpolate between guides and choose a continuous path
// through a narrow ribbon of candidate pixels normal to the rough line.
const pad=$('trace-pad'),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function snap(nodes,closed){
 const {gradient,w,h}=art.mask,s=Number($('trace-power').value)/100;
 const radius=Math.round(s*40),out=[];
 if(!nodes.length)return out;
 for(let seg=0;seg<nodes.length-(closed?0:1);seg++){
  const a=nodes[seg],b=nodes[(seg+1)%nodes.length],len=dist(a,b)||1,steps=Math.ceil(len/2);
  const ux=(b[0]-a[0])/len,uy=(b[1]-a[1])/len;
  let prev=[{score:0,k:0}];
  for(let j=1;j<=steps;j++){
   const layer=[],limit=Math.min(radius,Math.ceil(Math.min(j,steps-j)*1.6));
   for(let k=-limit;k<=limit;k++){
    const x=clamp(a[0]+ux*len*j/steps-uy*k,0,w-1),y=clamp(a[1]+uy*len*j/steps+ux*k,0,h-1);
    let best=-Infinity,parent;
    for(let ix=Math.max(0,k+((prev.length-1)>>1)-6);ix<prev.length&&ix<=k+((prev.length-1)>>1)+6;ix++){
     const p=prev[ix],value=p.score-5*(p.k-k)**2;
     if(value>best){best=value;parent=p;}
    }
    const edge=gradient[Math.round(y)*w+Math.round(x)];
    layer.push({x,y,k,parent,score:best+Math.min(160,edge)*s-Math.abs(k)*1.5});
   }
   prev=layer;
  }
  const pts=[];for(let p=prev[0];p?.parent;p=p.parent)pts.push([p.x,p.y]);
  out.push(a,...pts.reverse().slice(0,-1));
 }
 if(!closed)out.push(nodes.at(-1));
 return out;
}
// Search on both sides of the user stroke, favouring edges that continue
// along it. Keep the original guides immutable as sensitivity changes.
function guideNodes(t){
 const {gradient,w,h}=art.mask,raw=t.raw,n=raw.length;
 const strength=+$('trace-power').value/100,radius=Math.round(56*strength);
 if(!radius||n<2)return raw.slice();
 const edge=(x,y)=>gradient[clamp(Math.round(y),0,h-1)*w+clamp(Math.round(x),0,w-1)];
 const candidates=raw.map((p,i)=>{
  const base={p,dx:0,dy:0,score:0};
  if(t.locked[i])return [base];
  const a=raw[i-1]||(t.closed?raw[n-1]:p),b=raw[i+1]||(t.closed?raw[0]:p);
  const len=dist(a,b)||1,tx=(b[0]-a[0])/len,ty=(b[1]-a[1])/len;
  const peaks=[base];
  for(let k=-radius;k<=radius;k++){
   const x=p[0]-ty*k,y=p[1]+tx*k;
   if(x<0||x>=w||y<0||y>=h)continue;
   const along=d=>Math.max(edge(x+tx*d,y+ty*d),edge(x+tx*d+ty,y+ty*d-tx),edge(x+tx*d-ty,y+ty*d+tx));
   const local=edge(x,y);
   const value=.5*local+.17*(along(-3)+along(3))+.08*(along(-6)+along(6));
   const score=value*(1-.32*Math.abs(k)/radius)-Math.abs(k)*(.48+1.1*(1-strength))-5;
   if(score>0)peaks.push({p:[x,y],dx:x-p[0],dy:y-p[1],score});
  }
  peaks.sort((a,b)=>b.score-a.score);
  const picks=[];
  for(const c of peaks){
   if(!picks.some(v=>dist(v.p,c.p)<3))picks.push(c);
   if(picks.length===6)break;
  }
  if(!picks.includes(base))picks.push(base);
  return picks;
 });
 // Compare nearby alternatives together so a small highlight is less
 // attractive than a continuous silhouette. Also score the closing seam.
 function penalty(a,b,i){
  const spacing=dist(raw[i],raw[(i+n-1)%n]);
  return Math.hypot(a.dx-b.dx,a.dy-b.dy)*1.8+Math.max(0,spacing*.55-dist(a.p,b.p))*5;
 }
 let best=-Infinity,answer;
 for(const first of t.closed?candidates[0]:[null]){
  let previous=(first?[first]:candidates[0]).map(c=>({c,total:c.score}));
  for(let i=1;i<n;i++){
   previous=candidates[i].map(c=>{
    let total=-Infinity,parent;
    for(const v of previous){
     const cost=v.total+c.score-penalty(v.c,c,i);
     if(cost>total){total=cost;parent=v;}
    }
    return {c,total,parent};
   });
  }
  for(const v of previous){
   const total=v.total-(first?penalty(v.c,first,0):0);
   if(total>best){best=total;answer=v;}
  }
 }
 const result=[];for(let v=answer;v;v=v.parent)result.push(v.c.p);
 return result.reverse();
}
function traceDraw(rebuild=true){
 if(!trace)return;
 const t=trace,{w,h}=art.mask,ctx=pad.getContext('2d'),r=pad.getBoundingClientRect();
 if(!r.width||!r.height)return;
 if(rebuild){t.nodes=guideNodes(t);t.path=snap(t.nodes,t.closed);}
 const z=t.scale=Math.min((r.width-12)/w,(r.height-12)/h)*t.zoom;
 t.left=(r.width-w*z)/2+t.x;t.top=(r.height-h*z)/2+t.y;
 pad.width=r.width*2;pad.height=r.height*2;ctx.scale(2,2);
 ctx.translate(t.left,t.top);ctx.scale(z,z);ctx.drawImage(art.original,0,0,w,h);
 const accent=getComputedStyle($('trace-power')).accentColor;
 ctx.beginPath();for(const p of t.path)ctx.lineTo(...p);
 if(t.closed){
  ctx.closePath();ctx.save();ctx.rect(0,0,w,h);ctx.fillStyle='#0007';ctx.fill('evenodd');ctx.restore();
  ctx.beginPath();for(const p of t.path)ctx.lineTo(...p);ctx.closePath();
 }
 ctx.lineJoin='round';ctx.lineWidth=4/z;ctx.strokeStyle='#1119';ctx.stroke();
 ctx.lineWidth=2/z;ctx.strokeStyle=accent;ctx.stroke();
 t.nodes.forEach(([x,y],i)=>{ctx.beginPath();ctx.arc(x,y,(!i&&t.ready?7.5:i===t.hover?6.5:i?3.5:5)/z,0,Math.PI*2);ctx.fillStyle=!i&&t.ready?'#78f399':i&&i!==t.hover?'white':accent;ctx.fill();ctx.lineWidth=1/z;ctx.strokeStyle='#161616';ctx.stroke();});
 $('trace-help').textContent=t.closed?'Drag any point to refine the outline.':t.nodes.length?'Continue tracing. Return to the first point to close the outline.':'Draw around the character. The line will snap to nearby edges.';
 $('trace-apply').disabled=!t.closed;$('trace-clear').disabled=!t.nodes.length;$('trace-undo').disabled=!t.history.length;
}
function endTrace(){
 const finish=trace?StudioMotion.zoom($('trace-stage'),pad):null;
 trace=null;pad.style.cursor=pencilCursor;$('trace-view').hidden=true;$('art-editor').hidden=false;
 $('homebrew-form').classList.remove('tracing');
 qa('[data-workshop-tab]').forEach(b=>b.inert=false);
 finish?.($('art-stage'),canvas);
}
$('art-trace').onclick=()=>{
 const finish=StudioMotion.zoom($('art-stage'),canvas);
 const ink=art.ink;
 const raw=structuredClone(ink.guides||ink.nodes||[]);
 trace={raw,locked:[...(ink.locked||[])],nodes:structuredClone(ink.nodes||[]),closed:!!ink.nodes,zoom:1,x:0,y:0,history:[],hover:-1,path:ink.path};
 pad.style.cursor=trace.closed?'default':pencilCursor;
 $('trace-power').value=ink.power??60;$('art-editor').hidden=true;$('trace-view').hidden=false;
 $('homebrew-form').classList.add('tracing');qa('[data-workshop-tab]').forEach(b=>b.inert=true);
 traceDraw(!trace.path);
 finish($('trace-stage'),pad);
};
new ResizeObserver(()=>traceDraw(false)).observe(pad);
$('trace-cancel').onclick=endTrace;
$('trace-apply').onclick=()=>{
 if(!trace?.closed)return;
 Object.assign(art.ink,{path:trace.path,nodes:trace.nodes,guides:trace.raw,locked:trace.locked,power:Number($('trace-power').value)});
 paintInk(!art.transform.manual);renderArt();endTrace();
};
function remember(){
 trace.history.push({raw:structuredClone(trace.raw),locked:trace.locked.slice(),closed:trace.closed});
 if(trace.history.length>80)trace.history.shift();
}
$('trace-clear').onclick=()=>{remember();trace.raw=[];trace.locked=[];trace.closed=false;trace.hover=-1;trace.ready=false;pad.style.cursor=pencilCursor;traceDraw();};
$('trace-undo').onclick=()=>{if(trace.history.length){Object.assign(trace,trace.history.pop());trace.hover=-1;trace.ready=false;pad.style.cursor=trace.closed?"default":pencilCursor;traceDraw();}};
$('trace-power').oninput=()=>traceDraw();
$('homebrew-form').addEventListener('submit',e=>{if(trace){e.preventDefault();e.stopImmediatePropagation();}},true);
window.addEventListener('keydown',e=>{
 if(!trace)return;
 if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();endTrace();}
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();$('trace-undo').click();}
},true);
function pos(e){
 const t=trace,{w,h}=art.mask,r=pad.getBoundingClientRect();
 return [clamp((e.clientX-r.left-t.left)/t.scale,0,w-1),clamp((e.clientY-r.top-t.top)/t.scale,0,h-1)];
}
pad.onwheel=e=>{
 if(!trace)return;e.preventDefault();
 const t=trace,r=pad.getBoundingClientRect(),zoom=clamp(t.zoom*Math.exp(-e.deltaY*.0015),1,10),ratio=zoom/t.zoom;
 t.x=zoom===1?0:t.x*ratio+(1-ratio)*(e.clientX-r.left-r.width/2);
 t.y=zoom===1?0:t.y*ratio+(1-ratio)*(e.clientY-r.top-r.height/2);
 t.zoom=zoom;traceDraw(false);if(!t.pan&&t.moving==null)hoverGuide(e);
};
// Hotspots are in CSS pixels so the tool tip stays aligned at any canvas zoom.
function traceCursor(markup,x,y){
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">'+markup+'</svg>';
 return 'url("data:image/svg+xml,'+encodeURIComponent(svg)+'") '+x+' '+y+', default';
}
const pencilCursor=traceCursor('<path d="M2 21L4 15 16 3Q17 2 18 3L20 5Q21 6 20 7L8 19Z" fill="#fff5d9" stroke="#151515" stroke-width="1.4" stroke-linejoin="round"/><path d="M4 15L8 19M14 5L18 9M3 19L4 20" stroke="#151515" stroke-width="1.4"/>',2,21);
const tickCursor=traceCursor('<path d="M3 12L9 18 21 5" fill="none" stroke="#12251b" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/><path d="M3 12L9 18 21 5" fill="none" stroke="#78f399" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"/>',3,12);
// Share the exact same test for the cue and release. Use actual pointer
// coordinates, since pos() clamps empty workspace margins to the image.
function canClose(t,e){
 if(!e||t.closed||t.raw.length<3||t.moving!=null||t.pan)return false;
 const r=pad.getBoundingClientRect(),x=e.clientX-r.left-t.left,y=e.clientY-r.top-t.top;
 const near=([a,b])=>Math.hypot(x-a*t.scale,y-b*t.scale)<(t.drawing?22:10);
 return near(t.nodes[0])||near(t.raw[0]);
}
function hitGuide(t,p){
 let index=-1,min=10;
 t.nodes.forEach((v,i)=>{const d=dist(p,v)*t.scale;if(d<min){min=d;index=i;}});
 return index;
}
function hoverGuide(e){
 const t=trace;if(!t)return;
 const i=t.closed&&e?hitGuide(t,pos(e)):-1;
 const ready=canClose(t,e);
 pad.style.cursor=ready?tickCursor:!t.closed?pencilCursor:i>=0?'grab':'default';
 if(t.hover!==i||!!t.ready!==ready){t.ready=ready;t.hover=i;traceDraw(false);}
}
pad.onpointerenter=e=>{if(trace&&!trace.pan&&trace.moving==null)hoverGuide(e);};
pad.onpointerleave=()=>{if(trace&&trace.moving==null)hoverGuide(null);};
pad.onpointerdown=e=>{
 const t=trace;if(!t||e.button>1)return;
 pad.setPointerCapture(e.pointerId);e.preventDefault();
 if(e.shiftKey||e.button===1){hoverGuide(null);t.pan=[e.clientX-t.x,e.clientY-t.y];pad.style.cursor='grabbing';return;}
 const p=pos(e),i=hitGuide(t,p);
 if(t.closed&&i<0)return;
 if(canClose(t,e)){
  t.finishing=true;hoverGuide(e);return;
 }else if(i>=0){t.moving=i;t.hover=i;pad.style.cursor='grabbing';return;}
 else if(t.raw.length<500){remember();t.drawing=true;t.raw.push(p);}
 traceDraw();hoverGuide(e);
};
pad.onpointermove=e=>{
 const t=trace;if(!t)return;
 if(!pad.hasPointerCapture(e.pointerId)){hoverGuide(e);return;}
 if(t.pan){t.x=e.clientX-t.pan[0];t.y=e.clientY-t.pan[1];traceDraw(false);return;}
 const p=pos(e);
 if(t.moving!=null){
  if(!t.moved){remember();t.moved=true;}
  t.raw[t.moving]=p;t.locked[t.moving]=true;
 }else if(t.drawing&&!canClose(t,e)&&dist(p,t.raw.at(-1))*t.scale>=19&&t.raw.length<500){
  t.raw.push(p);if(t.raw.length%8===0)remember();
 }else{hoverGuide(e);return;}
 traceDraw();if(t.drawing)hoverGuide(e);
};
pad.onpointerup=e=>{
 const t=trace;if(!t)return;
 if((t.drawing||t.finishing)&&canClose(t,e)){
  if(t.finishing)remember();
  t.ready=false;
  if(t.drawing&&t.raw.length>3&&dist(t.raw.at(-1),t.raw[0])*t.scale<9)t.raw.pop();
  t.closed=true;traceDraw();
 }
 t.finishing=t.pan=t.drawing=t.moving=t.moved=null;hoverGuide(e);
};
pad.onpointercancel=()=>{if(trace){trace.finishing=trace.pan=trace.drawing=trace.moving=trace.moved=null;hoverGuide(null);}};
// Guided classification; every selectable keyword has its own explanation.
function makeQuestions(selected=tags(),category=team(),setupEnabled=$('custom-setup').checked,mechanics=working?.mechanics||{}){
 return VFD.fields(category,selected,mechanics,setupEnabled);
}
const keywordLabel=VF.label;
function missingQuestions(c,category=team(),setupEnabled=$('custom-setup').checked){
 if(!c)return [];
 if(!Array.isArray(c.tags)||!c.mechanics||c.mechanics.versionF!=='1'||c.tags.some(t=>!bank.includes(t)||t==='Misinformation'))return [{id:'versionF'}];
 return makeQuestions(c.tags,category,setupEnabled,c.mechanics).filter(f=>{
  const v=c.mechanics[f.id];
  return f.type==='text'?f.required&&!(v||'').trim():!f.options.some(([k])=>k===v);
 });
}
function lockSurvey(){
 const on=!!working;
 $('custom-view').classList.toggle('v61-survey-active',on);
 for(const id of ['custom-save-button','custom-cancel','back-homebrew','custom-reset'])$(id).disabled=on;
 qa('[data-workshop-tab]').forEach(b=>b.disabled=on&&b.dataset.workshopTab!=='keywords');
 $('v61-survey-footer').hidden=!on;
 const wrap=$('v61-save-wrap');
 if(on){
  wrap.dataset.tooltip='Complete or cancel the Keyword Survey before saving your character.';
  wrap.dataset.tooltipDelay='250';
  wrap.dataset.v61Tooltip='true';
 }else{
  delete wrap.dataset.tooltip;
  delete wrap.dataset.tooltipDelay;
  delete wrap.dataset.v61Tooltip;
 }
}
function inheritedClassification(c=classification){return c?.inheritedOfficial?v91InheritedOfficial({team:team(),ability:ability(),setup:$('custom-setup').checked},c):null;}
function validClassification(){return classification?.complete&&classification.team===team()&&classification.ability===ability()&&(classification.inheritedOfficial?!!inheritedClassification():!missingQuestions(classification).length);}
function canKeepKeywords(){return !!classification&&(classification.inheritedOfficial?!!inheritedClassification():classification.team===team()&&!missingQuestions(classification).length);}
function keepKeywords(){
 if(!canKeepKeywords()||working)return;
 classification={...classification,team:team(),ability:ability(),complete:true};
 if(activeTab==='keywords')renderKeywords();else completion();
}
function completion(){
 const valid=validClassification(),review=core()&&editor.mode==='homebrew'&&!!classification&&!valid&&!working;
 const done={general:!!$('custom-name').value.trim()&&!!team()&&!!$('custom-ability').value.trim()&&(!$('custom-setup').checked||!!$('v6-setup-text').value.trim()),artwork:validIcon(art?.source||editor.image)&&!editor.imageRemoved,night:validNights(),keywords:!!valid&&!working};
 qa('[data-workshop-tab]').forEach(b=>{
  const key=b.dataset.workshopTab,complete=!!done[key],needsReview=key==='keywords'&&review;
  const was=b.classList.contains('v62-complete'),path=b.querySelector('.v63-completion-tick path');
  b.classList.toggle('v62-complete',complete);
  if(path&&(!complete||!completionReady))path.getAnimations().forEach(a=>a.cancel());
  if(path&&complete&&!was&&completionReady&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const len=path.getTotalLength();
   path.getAnimations().forEach(a=>a.cancel());
   path.animate([{strokeDasharray:`${len} ${len}`,strokeDashoffset:len},{strokeDasharray:`${len} ${len}`,strokeDashoffset:0}],{duration:250,easing:'linear'});
  }
  b.classList.toggle('v64-review',needsReview);
  b.setAttribute('aria-label',(key==='night'?'Night Order':q('.v63-tab-label>span',b).textContent)+(complete?', completed':needsReview?', review required':''));
 });
 $('v62-review-warning').hidden=!review||activeTab!=='general';
 $('v64-keep-notice').disabled=!canKeepKeywords();
 $('v64-review-hint').hidden=canKeepKeywords();
 q('.v64-review-copy p',$('v62-review-warning')).textContent=inheritedClassification()?'This character retains its official ability and keywords. Keep the existing classification or amend its keywords.':'Review the existing keywords to make sure they still match this character’s ability and category.';
 $('v64-night-confirm-note').textContent=done.night?'Night configuration complete.':'Turn off nights that do not wake, or assign a position to each enabled night.';
}
function startQuiz(){
 working=classification?structuredClone(classification):{schema:1,team:team(),tags:[],mechanics:{}};
 if(!Array.isArray(working.tags))working.tags=[];
 if(!working.mechanics||typeof working.mechanics!=='object')working.mechanics={};
 working.team=team();working.complete=false;
 question=0;renderKeywords();
}
function activeTags(){return [...new Set(tags().filter(t=>bank.includes(t)&&t!=='Misinformation'))].sort();}
function visibleFields(){return makeQuestions(activeTags());}
function finishQuiz(){
 if(!working)return;
 const fields=visibleFields();
 for(const f of fields){
  const el=$('vf-a-'+f.id);
  if(el){if(!el.checkValidity()){el.reportValidity();return;}working.mechanics[f.id]=el.value;}
 }
 const selected=activeTags(), m=VFD.finalize(team(),selected,working.mechanics,$('custom-setup').checked);
 classification={schema:1,team:team(),ability:ability(),tags:selected,mechanics:m,complete:true};
 working=null;question=-1;renderKeywords();
}
function showRelated(){
 const old=$('vf-extra')?.open, fields=visibleFields();
 const main=fields.filter(f=>f.group!=='Other details'),more=fields.filter(f=>f.group==='Other details');
 const expanded=old||!main.length||more.some(f=>working.mechanics[f.id]&&working.mechanics[f.id]!==f.default);
 const body=$('vf-related');
 const noChannel=!any(['YSK','Once Per Game Info','Ongoing Info','Evil Info'])&&any(['Learns Character','Ability Malfunction Detection','Good Detection','Evil Detection','Townsfolk Detection','Outsider Detection','Minion Detection','Demon Detection','Learns Grimoire']);
 const guide=noChannel?'<div class="vf-guide">If this gives town a clue, when can they get it? '+['YSK','Ongoing Info','Once Per Game Info'].map(k=>'<button type="button" data-vf-channel="'+k+'">'+keywordLabel(k)+'</button>').join(' ')+'</div>':'';
 
 body.innerHTML=guide+VF.fieldsHtml(main,working.mechanics)+(more.length?'<details id="vf-extra" class="vf-group" '+(expanded?'open':'')+'><summary>Special timing or a note <span>Optional</span></summary>'+VF.fieldsHtml(more,working.mechanics)+'</details>':'');
}
function renderKeywords(){
 const el=$('v6-keywords-content');
 completion();clearTimeout(tipTimer);tipAnchor=null;$('global-tooltip').hidden=true;lockSurvey();
 const scroller=q('.character-modal-fields',$('custom-view'));scroller.scrollTop=0;
 el.classList.toggle('v63-intro-screen',!working&&!classification);
 if(!working){
  const c=classification,valid=validClassification();
  if(!c){
   el.innerHTML='<div class="v63-intro-group"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3h8l10 10-8 8L3 11Z"/><circle cx="7.5" cy="7.5" r="1"/></svg><strong>What does your character do?</strong><p>Pick the effects that fit, then check the details. '+(core()?'This helps the script checker understand your character.':'We’ll save the details for reference. Only core characters contribute to script ratings.')+'</p><button type="button" class="button primary" id="v6-assign">Choose keywords</button><small>Optional · two short steps</small></div>';
   return;
  }
  const legacy=!c.inheritedOfficial&&c.mechanics?.versionF!=='1';
  const title=valid?'✓ Keywords saved':legacy?'Your earlier choices are here. Check the new details.':'The ability or type has changed. Check the details.';
  const fields=makeQuestions(c.tags||[],team(),$('custom-setup').checked,c.mechanics||{});
  el.innerHTML='<div class="vf-head"><strong>'+title+'</strong><div class="v64-keyword-actions">'+(!valid&&canKeepKeywords()?'<button type="button" class="button outline" id="v64-keep-keywords">Keep these choices</button>':'')+'<button type="button" class="button primary" id="v6-assign">'+(valid?'Edit keywords':'Review keywords')+'</button></div></div><div class="v6-tags">'+(c.tags||[]).map(t=>'<span>'+esc(keywordLabel(t))+'</span>').join('')+'</div>'+VF.summary(fields,c.mechanics||{})+(!core()?'<p class="setting-note">Saved for reference. Only core characters contribute to script ratings.</p>':'');
  return;
 }
 const second=question===1;
 $('v6-quiz-back').disabled=!second;$('v6-quiz-next').disabled=false;
 $('v6-quiz-next').textContent=second?'Use these answers':'Check details';
 el.innerHTML='<div class="vf-step"><span>Step '+(question+1)+' of 2</span><span id="vf-picked-count" aria-live="polite">'+activeTags().length+' selected</span></div><div class="v6-progress"><i class="active"></i><i class="'+(second?'active':'')+'"></i></div><div class="vf-body">'+(second?'<h3>Does this look right?</h3><p>We’ve filled in common answers. Just change anything that works differently.</p><div id="vf-related"></div>':VF.chooser(working,ability()))+'</div>';
 if(second)showRelated();
 q('h3',el).setAttribute('tabindex','-1');q('h3',el).focus({preventScroll:true});
}
function saveMetadata(role){
 role.sssNightConfirmed=validNights();
 role.sssNightUnresolved=nightKeys.filter(n=>editor.v6Priority[n]===0||invalidPositions.has(n));
 for(const n of role.sssNightUnresolved)delete role[n];
 if(art?.readable&&(art.changed||art.poses.styled))role.sssArtwork={source:art.source,transform:{...art.transform},ink:structuredClone(art.ink),poses:structuredClone(art.poses)};else if(!art?.readable&&editor.baseRole?.sssArtwork&&!editor.imageRemoved)role.sssArtwork=structuredClone(editor.baseRole.sssArtwork);else delete role.sssArtwork;
 if(editor.mode==='homebrew'&&classification){
  role.sssHealth=structuredClone(classification);
  if(working||classification.ability!==role.ability||classification.team!==team()||(classification.inheritedOfficial&&!v91InheritedOfficial(role,classification)))role.sssHealth.complete=false;
 }else delete role.sssHealth;
}
$('custom-setup').addEventListener('change',updateSetup);$('v6-setup-text').addEventListener('input',()=>{$('v6-setup-text').value=$('v6-setup-text').value.replace(/[\[\]]/g,'').slice(0,Math.max(40,((editor.baseRole?.ability||'').match(/\[([^\[\]]*)\]\s*$/)?.[1]||'').length));updateSetup();});
$('custom-team').addEventListener('change',()=>{updateKeywordTab();if(classification?.team!==team()){working=null;question=-1;}completion();});
for(const n of nightKeys){
 const check=nightEl('custom-no-night',n),input=nightEl('custom-night-select',n),nl=nightEl('custom-night-position',n);
 check.addEventListener('change',e=>{
  nightConfirmed=false;
  invalidPositions.delete(n);
  if(e.target.checked){
   const cached=lastPriority[n];
   editor.v6Priority[n]=Number.isFinite(cached)&&cached>0?cached:0;
   if(!editor.v6Priority[n])invalidPositions.add(n);
  }else{
   lastPriority[n]=editor.v6Priority[n]>0?editor.v6Priority[n]:0;
   editor.v6Priority[n]=-1;
   if(nightPanel?.n===n)nightPanel=null;
  }
  refreshNight();
 });
 for(const type of ['wheel','pointerdown','touchstart','keydown'])nl.addEventListener(type,()=>stopNightLocate(n),{passive:true});
 nightEl('custom-reminder',n).addEventListener('input',e=>{editor.reminders[n]=e.target.value;});
 nl.addEventListener('pointerdown',dragStart);
 nl.addEventListener('pointermove',dragMove);
 nl.addEventListener('pointerup',dragEnd);
 nl.addEventListener('pointercancel',dragEnd);
 nl.addEventListener('keydown',e=>{
  const own=e.target.closest('[data-v6-own]');
  if(!own||!['ArrowUp','ArrowDown'].includes(e.key))return;
  e.preventDefault();
  if(e.key==='ArrowUp'&&own.previousElementSibling)nl.insertBefore(own,own.previousElementSibling);else if(e.key==='ArrowDown'&&own.nextElementSibling)nl.insertBefore(own.nextElementSibling,own);else return;
  editor.v6Priority[n]=choosePriority(own.previousElementSibling,own.nextElementSibling,n);
  nightConfirmed=false;
  invalidPositions.delete(n);
  refreshNight();
  q('[data-v6-own]',nl)?.focus({preventScroll:true});
 });
}
// Move across a visible priority, using the same gap selection as dragging.
function moveNightStep(up){
 if(!nightPanel)return;
 const n=nightPanel.n, own=nightEl('custom-night-position',n).querySelector('[data-v6-own]');
 if(!own)return;
 const next=row=>up?row.previousElementSibling:row.nextElementSibling;
 let edge=next(own);
 if(!edge)return;
 while(next(edge)&&next(edge).dataset.priority===edge.dataset.priority)edge=next(edge);
 const value=choosePriority(up?edge.previousElementSibling:edge,up?edge:edge.nextElementSibling,n);
 $('v65-draft-position').value=fmt(value);
 setNightPosition(value,true,n);
}
for(const id of ['order-up','order-down'])$(id).addEventListener('click',()=>moveNightStep(id==='order-up'));
$('v65-draft-position').addEventListener('keydown',e=>{
 if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();moveNightStep(e.key==='ArrowUp');}
});
$('v65-draft-position').addEventListener('input',e=>{if(nightPanel)setNightPosition(e.target.value,true,nightPanel.n);});
$('back-homebrew').addEventListener('click',e=>{if(nightPanel){e.preventDefault();e.stopImmediatePropagation();closeNightEditor(false);}},true);
document.addEventListener('keydown',e=>{if(!nightPanel)return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();closeNightEditor(false);}else if(e.key==='Enter'&&e.target.id==='v65-draft-position'){e.preventDefault();if(!$('v65-night-update').disabled)closeNightEditor(true);}},true);
$('homebrew-form').addEventListener('submit',e=>{if(nightPanel){e.preventDefault();e.stopImmediatePropagation();}},true);
$('homebrew-form').addEventListener('click',e=>{
 const t=e.target.closest('button');
 if(!t)return;
 if(t.dataset.workshopTab)tab(t.dataset.workshopTab);
 if(t.dataset.v6Scope){
  const n=t.closest('[data-v63-night]').dataset.v63Night;
  scope[n]=t.dataset.v6Scope;
  refreshNight();
 }
 if(t.dataset.v63Toggle){
  const n=t.closest('[data-v63-night]').dataset.v63Night;
  toggleNight(n,t.dataset.v63Toggle);
 }
 if(t.id==='v65-night-cancel')closeNightEditor(false);
 if(t.id==='v65-night-update')closeNightEditor(true);
 if(t.id==='v64-keep-notice'||t.id==='v64-keep-keywords')keepKeywords();
 if(t.id==='v64-amend-notice')tab('keywords');
 if(t.id==='v6-assign')startQuiz();
 if(t.id==='v6-quiz-back'&&working){question=0;renderKeywords();}
 if(t.id==='v6-quiz-cancel'){working=null;question=-1;renderKeywords();}
 if(t.id==='v6-quiz-next'&&working){
  if(question===1)finishQuiz();else{question=1;renderKeywords();}
 }
 if(t.dataset.vfChannel&&working){
  working.tags=[...new Set([...tags(),t.dataset.vfChannel])];
  $('vf-picked-count').textContent=activeTags().length+' selected';showRelated();
 }
 if(t.dataset.vfRemove&&working)setEffect(t.dataset.vfRemove,false);
});
function setEffect(k,checked){
 working.tags=checked?[...new Set([...tags(),k])]:tags().filter(t=>t!==k);
 $('vf-picked').innerHTML=VF.picked(activeTags());
 $('vf-picked-count').textContent=activeTags().length+' selected';
 for(const el of qa('input[data-v6-keyword]',$('vf-options')))el.checked=has(el.dataset.v6Keyword);
 for(const el of qa('[data-vf-group]',$('vf-options')))q('.vf-count',el).textContent=VF.groups[Number(el.dataset.vfGroup)][2].filter(([k])=>has(k)).length||'';
}
$('v6-keywords-content').addEventListener('input',e=>{
 const t=e.target;
 if(!working)return;
 if(t.id==='vf-find')$('vf-options').innerHTML=VF.options(tags(),ability(),t.value.trim());
 if(t.dataset.v6Mechanic&&t.tagName==='TEXTAREA')working.mechanics[t.dataset.v6Mechanic]=t.value;
});
$('v6-keywords-content').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='vf-find')e.preventDefault()});
$('v6-keywords-content').addEventListener('change',e=>{
 const t=e.target;
 if(!working)return;
 if(t.dataset.v6Keyword)setEffect(t.dataset.v6Keyword,t.checked);
 if(t.dataset.v6Mechanic){
  const k=t.dataset.v6Mechanic, before=visibleFields();
  working.mechanics[k]=t.value;
  if(before.some(f=>f.id===k&&f.refresh)||visibleFields().length!==before.length){
   const scroller=q('.character-modal-fields',$('custom-view')),y=scroller.scrollTop;
   showRelated();
   scroller.scrollTop=y;$(t.id)?.focus({preventScroll:true});
  }
 }
});
// Keep focus and input in the workshop during an active survey; Cancel assignment is always available.
for(const type of ['click','keydown'])document.addEventListener(type,e=>{if(working&&!$('custom-view').contains(e.target)){e.preventDefault();e.stopImmediatePropagation();$('v6-quiz-cancel').focus();}},true);
$('homebrew-form').addEventListener('input',()=>completion());$('homebrew-form').addEventListener('change',()=>completion());$('homebrew-form').addEventListener('click',()=>queueMicrotask(completion));
const obs=new MutationObserver(()=>completion());obs.observe($('custom-icon-preview'),{childList:true,subtree:true});
function savedCompletion(r){
 const modified=!!officialSource(r)||r.edition!=='homebrew';
 const applicable=!modified&&BASE_TEAMS.includes(r.team),c=r.sssHealth;
 const night=nightKeys.every(n=>!r.sssNightUnresolved?.includes(n)&&!(r.sssNightConfirmed===false&&!Array.isArray(r.sssNightUnresolved)&&nightValueFor(r,n)<=0));
 return [{key:'general',name:'General',done:v69GeneralReady(r)},{key:'artwork',name:'Artwork',done:validIcon(r.sssArtwork?.source||(Array.isArray(r.image)?r.image[0]:r.image)||roleIcon(r))},{key:'night',name:'Night Order',done:night},...(applicable?[{key:'keywords',name:'Keywords',done:!!(c?.schema===1&&c.complete&&c.team===r.team&&c.ability===r.ability&&(c.inheritedOfficial?!!v91InheritedOfficial(r,c):!missingQuestions(c,r.team,!!r.setup).length))}]:[])];
}
window.SSSWorkshop={savedCompletion,keywordLabel,surveyActive:()=>!!working,nightSettingsValid:validNights,open,tab,ability,refreshNight,renderNight,setNightPosition,saveImage,saveMetadata,bank,stages,makeQuestions};
})();
