/* Simple Script Studio · Ember. Watch Studio's committed state and controls,
   never edit project data. The companion owns the queue and all preferences. */
'use strict';
window.installEmberEvents = function installEmberEvents({offer,retire,blocked,flag,setFlag,canOfferStorage=()=>true}){
  const el=id=>document.getElementById(id), q=selector=>document.querySelector(selector);
  const watch=(target,options,fn)=>{
    if(target)new MutationObserver(fn).observe(target,options);
  };
  const attr=(id,key,fn)=>watch(el(id),{attributes:true,attributeFilter:[key]},fn);
  const children=(id,fn)=>watch(el(id),{childList:true},fn);
  let generation=0;
  const later=fn=>{
    const run=generation;
    setTimeout(()=>{if(run===generation&&!blocked())fn()},0);
  };
  const getArray=name=>Array.isArray(flag(name))?flag(name):[];
  const seen=new Set(),learnt=new Set();
  function suggest(id){
    if(blocked()||learnt.has(id)||seen.has(id))return;
    seen.add(id);
    offer(id);
  }
  function learn(id){
    if(learnt.has(id)||blocked())return;
    learnt.add(id);
    retire(id);
  }

  // Capture before Studio. A few Studio controls stop propagation or replace
  // their own markup as soon as the event reaches the control.
  function listen(type,callback){
    window.addEventListener(type,e=>{
      if(blocked()||!(e.target instanceof Element)||
         e.target.closest('#ember-tour,#ember-home,#ember-companion'))return;
      callback(e.target,e);
    },true);
  }

  // Library. An unlocked drawer can remain open through focus alone.
  attr('vf-key-filter','hidden',()=>{if(!el('vf-key-filter').hidden)suggest('search')});
  attr('edition-menu','hidden',()=>{if(!el('edition-menu').hidden)suggest('addall')});
  el('vf-key-filter').addEventListener('change',e=>{
    if(e.target.closest('.f6-group')?.querySelectorAll('.f6-choice input:checked').length>=2)learn('search');
  });
  const rail=el('library-rail');
  let drawerOpen=false;
  function opened(){
    if(blocked()||state.libraryPinned||state.view!=='builder'||drawerOpen)return;
    drawerOpen=true;
    if(flag('drawerSeen'))suggest('lock');
    else setFlag('drawerSeen',true);
  }
  function left(){
    later(()=>{
      if(!rail.matches(':hover,:focus-within'))drawerOpen=false;
    });
  }
  rail.addEventListener('mouseenter',opened);
  rail.addEventListener('focusin',opened);
  rail.addEventListener('mouseleave',left);
  rail.addEventListener('focusout',left);
  el('library-pin').addEventListener('click',()=>{
    if(blocked())return;
    const mask=(Number(flag('pinActions'))||0)|(state.libraryPinned?1:2);
    drawerOpen=!state.libraryPinned;
    if(flag('pinActions')!==mask)setFlag('pinActions',mask);
    if(mask===3)learn('lock');
  });

  // Use the existing rendered order indicator. The total shown in the
  // sidebar also includes Script Rules, which must not count towards six.
  const sortable=()=>el('sort-sao').classList.contains('v57-sort-needed')&&selectedRoles().length>=6;
  function inspect(){
    const counts=new Map(),roles=selectedRoles();
    for(const r of roles)counts.set(r.team,(counts.get(r.team)||0)+1);
    return {counts,eligible:!el('sc-run').disabled,sortedHint:sortable(),
      header:!headingLocked(roles),jinx:!!q('#script-preview .jinx-partner-icon'),
      symbols:!!q('#script-preview .role-origin-symbol'),
      travellers:counts.has('traveller')&&state.backZones.includes('travellers')};
  }
  let old=inspect();
  function update(){
    const now=inspect(),prev=old;old=now;
    if(blocked())return;
    if(now.eligible&&!prev.eligible)suggest('health');
    if(now.sortedHint&&!prev.sortedHint)suggest('sort');
    if(now.jinx&&!prev.jinx)suggest('jinx');
    if(now.symbols&&!prev.symbols)suggest('symbols');
    if(now.travellers&&!prev.travellers)suggest('travellers');
    if(now.header&&!prev.header)suggest('header');
    const team=state.dirty&&BASE_TEAMS.find(t=>now.counts.get(t)>=2&&!(prev.counts.get(t)>=2));
    if(team&&!seen.has('pair')){setFlag('pairTeam',team);suggest('pair');}
  }
  children('preview-stack',update);
  children('selected-list',update);
  attr('sc-run','disabled',update);
  attr('global-tooltip','hidden',()=>{
    if(!el('global-tooltip').hidden&&tipAnchor?.closest('#script-preview .role-origin-symbol'))learn('symbols');
  });

  // Design. Count one setting per logical control even when Studio propagates
  // the change to linked colours, multiple pages or auto-fit controls.
  const designKeys={
    'font-title':'titleFont','font-name':'nameFont','font-ability':'abilityFont','font-section':'sectionFont',
    'tomd-color':'tomdColor','separator-color':'scriptSeparatorColor','script-name-color':'scriptNameColor',
    'body-text-color':'scriptTextColor','v73-night-heading':'nightHeading'
  };
  function designAction(target){
    const button=target.closest('button');
    const d=button?.dataset;
    if(d){
      if(d.titleKind)return d.titleKind==='font'?'titleFont':'backTitleStyle';
      if(d.v90FontSelect)return 'titleFont';
      if(d.sidebarColor)return 'sidebarColor';
      if(d.backArtColor)return 'backThemeColor';
      if(d.r13ColorLink!=null)return 'sidebarMatchBack';
      if(d.r13HeadingCycle)return 'heading';
      if(d.backgroundChoice)return 'scriptBackground';
      if(d.backArtChoice)return 'backBackground';
      if(d.titleColor)return 'titleColor';
      if(d.v62Layout)return 'nightLayout';
      if(d.v90Setup)return 'nightSetupColor';
    }
    if(!target.matches('input,select')||!target.closest('#right-layout'))return '';
    const id=target.name||target.id;
    return designKeys[id]||id.replace(/-([a-z])/g,(_,x)=>x.toUpperCase());
  }
  function watchDesign(target){
    const key=designAction(target);
    const reader=target.id?.startsWith('back-reader-')?target.id.slice(12):null;
    if(!key||!(reader?Object.hasOwn(state.backReaders,reader):Object.hasOwn(state.design,key)))return;
    const value=()=>reader?state.backReaders[reader]:state.design[key];
    const before=value(),linked=state.design.sidebarMatchBack,design=state.design;
    later(()=>{
      if(design!==state.design||before===value())return;
      if(key==='sidebarMatchBack'&&!design.sidebarMatchBack)learn('colours');
      if(linked&&(key==='sidebarColor'||key==='backThemeColor'))suggest('colours');
      if(key==='heading')learn('header');
      if(designPresets.length)return;
      const changed=getArray('designKeys');
      const field=linked&&key==='backThemeColor'?'sidebarColor':key;
      if(changed.length>=3||changed.includes(field))return;
      setFlag('designKeys',[...changed,field]);
      if(changed.length===2)suggest('presets');
    });
  }
  listen('change',watchDesign);
  listen('input',watchDesign);
  children('design-presets-list',()=>{if(designPresets.length)learn('presets')});

  // A deliberate page change can use a tab, the Workspace menu, or scrolling.
  // Automatic scrolling (e.g. after adding a Traveller) isn't a Back Page visit.
  const viewport=el('preview-scroll');
  let scrollIntent=0,settle;
  function visit(){
    if(blocked()||state.view!=='builder')return;
    if(state.previewPage===2)suggest('slides');
    if(state.previewPage===3){
      const sheet=v74PhysicalDoc(v74ActiveTarget());
      if(sheet&&['firstNight','otherNight'].some(which=>
        sheet.querySelectorAll('[data-v74-night-drag][data-v74-night-which="'+which+'"]').length>=2))suggest('night');
    }
  }
  function intent(){if(!blocked())scrollIntent=performance.now()+1200}
  viewport.addEventListener('wheel',e=>{if(!e.ctrlKey)intent()},{passive:true});
  viewport.addEventListener('touchmove',intent,{passive:true});
  viewport.addEventListener('pointerdown',e=>{if(e.target===viewport)intent()});
  viewport.addEventListener('scroll',()=>{
    clearTimeout(settle);
    if(!blocked()&&scrollIntent>performance.now()&&!v74r6Navigating)
      settle=setTimeout(()=>{if(!v74r6Navigating)visit()},180);
  },{passive:true});
  function reordered(kind){
    if(!kind)return;
    const key=kind==='role'?'selected':kind==='back'?'backZones':'nightOverrides';
    const before=JSON.stringify(state[key]);
    later(()=>{
      if(before!==JSON.stringify(state[key]))learn(kind==='role'?'pair':kind==='back'?'slides':'night');
    });
  }
  listen('pointerup',(_,e)=>{
    if(r4Drag?.started&&r4Drag.pointer===e.pointerId){
      if(r4Drag.kind==='back'&&r4Drag.values[r4Drag.key]==='travellers')learn('travellers');
      reordered(r4Drag.kind);
    }
  });
  listen('keydown',(t,e)=>{
    if(viewport.contains(t)&&['PageUp','PageDown','End','Home','ArrowUp','ArrowDown',' '].includes(e.key))intent();
    if(e.altKey&&['ArrowUp','ArrowDown'].includes(e.key)){
      if(t.closest('#script-preview [data-drag-role]'))reordered('role');
      if(t.closest('#night-preview-document [data-v74-night-drag]'))reordered('night');
      if(t.closest('#back-preview-document [data-back-zone]')){
        if(t.closest('.back-zone').querySelector('[data-back-item="travellers"]'))learn('travellers');
        reordered('back');
      }
    }
  });

  // Retire only once the checker actually renders a report. A cancelled
  // progress screen is not a completed check. Inspect the same classifications
  // as the Workshop instead of treating missing official roles as Homebrew.
  children('sc-categories',()=>{
    if(blocked()||!el('sc-categories').childElementCount||el('sc-modal').hidden)return;
    learn('health');
    const gaps=selectedRoles().filter(r=>r.edition==='homebrew'&&!officialSource(r)&&r.creationKind!=='modified'&&
      BASE_TEAMS.includes(r.team)&&window.SSSWorkshop?.savedCompletion(r).some(tab=>tab.key==='keywords'&&!tab.done));
    if(!gaps.length)return;
    const tracked=new Set(getArray('flaggedCharacters'));
    for(const r of gaps)tracked.add(r.id);
    setFlag('flaggedCharacters',[...tracked]);
    suggest('unknown');
  });

  // Character and project revisions share one native dialog. The invoking
  // control identifies the record. Only a committed selection or creation
  // changes its active revision, unlike rename, delete or cancellation.
  let revisionId=null,revisionBefore=null;
  const rev=el('revision24');
  function revisionState(id){
    const role=state.custom.find(r=>r.id===id);
    return [role?.rid||'0',role?.variants?.length||0,
      editor.editingId===id?editor.baseRole?.rid||'0':null];
  }
  watch(rev,{attributes:true,attributeFilter:['open'],childList:true},()=>{
    if(revisionId&&rev.open&&rev.querySelector('.revNew')){
      revisionBefore=revisionState(revisionId);
      suggest('revisions');
    }
  });
  children('homebrew-gallery',()=>{
    if(!revisionId||!revisionBefore||blocked())return;
    const next=revisionState(revisionId);
    if(next[0]!==revisionBefore[0]||next[1]>revisionBefore[1]||
       (next[2]!=null&&revisionBefore[2]!=null&&next[2]!==revisionBefore[2]))learn('revisions');
  });
  rev?.addEventListener('close',()=>{
    if(!rev.open&&revisionBefore){
      const id=revisionId;
      later(()=>{if(revisionId===id&&!rev.open){revisionBefore=null;revisionId=null}});
    }
  });

  // Observe the save promise once per write. Wait until Studio's own
  // confirmation is no longer displayed or queued before offering a tip.
  let watchedSave=null,saved=false,retrySaveTip;
  function afterSave(){
    if(!saved)return;
    clearTimeout(retrySaveTip);
    if(learnt.has('storage')||seen.has('storage')){saved=false;return}
    if(document.hidden||el('toast').classList.contains('show'))return;
    // Keep this visit pending until Ember is free to fly to Settings.
    // Offering it during a different tip or its cooldown would consume the
    // one-time trigger without ever showing Ember at the cog.
    if(noticeQueue.length||blocked()||!canOfferStorage()){
      retrySaveTip=setTimeout(afterSave,350);
      return;
    }
    saved=false;
    suggest('storage');
  }
  attr('quick-save','disabled',()=>{
    const task=v68ActiveSave;
    if(!task||task===watchedSave||seen.has('storage')||learnt.has('storage'))return;
    watchedSave=task;
    task.then(ok=>{if(ok&&task===watchedSave){saved=true;afterSave()}},()=>{});
  });
  attr('toast','class',afterSave);
  attr('ember-tour','open',afterSave);
  document.addEventListener('visibilitychange',afterSave);

  listen('click',(t,e)=>{
    const b=t.closest('button');
    const zone=t.closest('#back-preview-document .back-zone');
    if(zone?.matches('[data-back-item="travellers"]')||zone?.querySelector('[data-back-item="travellers"]'))learn('travellers');
    if(t.closest('a[download]')){
      const a=t.closest('a[download]');
      if(!a.href.startsWith('blob:'))return;
      const file=a.download;
      later(()=>{
        if(e.defaultPrevented)return;
        if(file.endsWith('.sss-backup')){
          clearTimeout(retrySaveTip);saved=false;learn('storage');
        }
        if(file.endsWith('.json')){
          const mask=(Number(flag('exportTypes'))||0)|(file.endsWith('.sss-project.json')?2:1);
          if(flag('exportTypes')!==mask)setFlag('exportTypes',mask);
          if(mask===3)learn('export');
        }
      });
      return;
    }
    if(!b||b.disabled)return;
    watchDesign(b);
    if(b.matches('[data-edition-add-all]'))learn('addall');
    if(b.id==='sort-sao'&&sortable())learn('sort');
    if(b.matches('#jinx-change-yes,#delete-jinx-confirm,[data-jinx-restore],[data-jinx-hide]')){
      const before=state.hiddenJinxes.length;
      later(()=>{if(state.hiddenJinxes.length!==before)learn('jinx')});
    }
    if(b.matches('#nav-back,#nav-night,[data-preview-target],[data-eye-page]')){
      scrollIntent=0;clearTimeout(settle);later(visit);
    }
    if(b.id==='slide-picker-add'){
      const zone=pendingSlideZone,slide=pendingSlideType;
      later(()=>{if(slide&&state.backZones[zone]===slide){
        learn('slides');
        if(slide==='travellers')learn('travellers');
      }});
    }
    if(b.matches('[data-panel-tab="files"]')&&selectedRoles().length)
      later(()=>{if(!el('right-files').hidden)suggest('export')});
    if(b.matches('[data-revs],#revWorkshop,#revMenu')){
      revisionBefore=null;
      revisionId=b.id==='revWorkshop'?editor.editingId:b.dataset.revs==='character'?b.dataset.item:null;
    }
    if(b.matches('#v6-quiz-next,#v64-keep-keywords,#v64-keep-notice')&&
      getArray('flaggedCharacters').includes(editor.editingId)){
      later(()=>{
        if(q('[data-workshop-tab="keywords"].v62-complete')&&!window.SSSWorkshop?.surveyActive()){
          learn('unknown');
          setFlag('flaggedCharacters',[]);
        }
      });
    }
  });
  // Clear session-only trigger history as well as the stored preferences.
  return ()=>{
    generation++;seen.clear();learnt.clear();old=inspect();
    drawerOpen=false;scrollIntent=0;clearTimeout(settle);
    revisionId=revisionBefore=null;
    clearTimeout(retrySaveTip);watchedSave=null;saved=false;
  };
};
