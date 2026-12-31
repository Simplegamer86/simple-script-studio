/* Simple Script Studio • BETA v2.5. Device-local testing controls only.
   The version gesture is for convenience. It grants no account or site access. */
'use strict';
window.installEmberTools=function installEmberTools(api){
  const version=document.querySelector('.app-shell > .sidebar .brand-sub');
  if(!version)return null;
  const panel=document.createElement('dialog');
  panel.id='ember-dev';
  panel.setAttribute('aria-labelledby','ed-title');
  panel.innerHTML=`
    <header>
      <div><div class="ed-build">Simple Script Studio <i></i> BETA v2.5</div>
        <h2 id="ed-title">Developer Menu</h2></div>
      <button class="ed-close" type="button" aria-label="Close Developer Menu">×</button>
    </header>
    <div class="ed-tabs">
      <button aria-pressed="true" aria-controls="ed-sparks" type="button">Sparks <span id="ed-total"></span></button>
      <button aria-pressed="false" aria-controls="ed-tools" type="button">Dev Tools</button>
    </div>
    <section id="ed-sparks">
      <p>Click any Spark to try it without changing its status.</p>
      <div class="ed-entries"></div>
    </section>
    <section id="ed-tools" hidden>
      <div class="ed-tool">
        <div><h3 id="ed-caption-aim">Highlight Spark Targets</h3>
        <p>Outline the target and mark where Ember lands.</p></div>
        <button id="ed-aim" type="button" role="switch" aria-checked="false" aria-labelledby="ed-caption-aim"></button>
      </div>
      <div class="ed-tool">
        <div><h3 id="ed-caption-monitor">Performance Monitor</h3>
        <p>Show frame rate, frame time and the last preview render as you work.</p></div>
        <button id="ed-monitor" type="button" role="switch" aria-checked="false" aria-labelledby="ed-caption-monitor"></button>
      </div>
      <div class="ed-metrics">
        <div>Startup<strong id="ed-load">—</strong></div>
        <div>Preview render<strong id="ed-render">—</strong></div>
        <div>Frame rate<strong id="ed-fps">Off</strong></div>
      </div>
      <div class="ed-copy">
        <button type="button" id="ed-copy">Copy Diagnostics</button>
        <p>Copies technical details only. Your scripts and saved work stay private.</p>
      </div>
      <div role="status" id="ed-result"></div>
      <textarea id="ed-manual" readonly hidden aria-label="Diagnostics"></textarea>
    </section>
    <footer>
      <div id="ed-default"><span>Ember on this browser</span><button type="button" id="ed-reset">Reset Ember</button></div>
      <div id="ed-confirm" hidden>
        <p>Start a blank project, clear Spark history and restart the welcome with tips on? <strong>Unsaved changes will be lost.</strong> Saved projects and My Creations stay safe.</p>
        <div><button type="button" id="ed-cancel">Cancel</button><button type="button" id="ed-restart">Reset Ember</button></div>
      </div>
    </footer>`;
  document.body.append(panel);
  const get=s=>panel.querySelector(s);
  const tabs=Array.from(panel.querySelectorAll('.ed-tabs button'));
  const labels={unseen:'Undiscovered',new:'Unread',read:'Read',retired:'Retired'};
  const rows=get('.ed-entries');
  function fill(){
    const entries=api.entries();
    get('#ed-total').textContent=entries.length;
    for(const {key,name,label,status} of entries){
      let row=rows.querySelector('[data-dev-key="'+key+'"]');
      if(!row){
        row=document.createElement('button');row.type='button';row.dataset.devKey=key;
        row.innerHTML='<span></span><small></small>';
        row.firstElementChild.textContent=name.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase()).replace(/\bSao\b/,'SAO');
        row.title=label;
        row.onclick=()=>{close();api.preview(key);};
        rows.append(row);
      }
      row.dataset.status=status;row.lastElementChild.textContent=labels[status];
    }
  }
  function confirmReset(ask){
    get('#ed-default').hidden=ask;get('#ed-confirm').hidden=!ask;
    if(ask)get('#ed-cancel').focus();
  }
  get('#ed-reset').onclick=()=>confirmReset(true);
  get('#ed-cancel').onclick=()=>{confirmReset(false);get('#ed-reset').focus();};
  get('#ed-restart').onclick=()=>{close();api.reset();};
  function choose(tab){
    confirmReset(false);
    for(const t of tabs){
      const current=t===tab;
      t.setAttribute('aria-pressed',String(current));
      get('#'+t.getAttribute('aria-controls')).hidden=!current;
    }
    refreshMetrics();
  }
  for(const tab of tabs)tab.onclick=()=>choose(tab);
  function open(){
    if(!api.ready()||!panel.showModal||document.getElementById('ember-loading'))return;
    api.start();fill();choose(tabs[0]);
    get('#ed-result').textContent='';get('#ed-manual').hidden=true;
    panel.showModal();tabs[0].focus({preventScroll:true});refreshMetrics();
  }
  function close(){if(panel.open)panel.close();}
  get('.ed-close').onclick=close;
  panel.addEventListener('click',e=>e.stopPropagation());
  panel.addEventListener('pointerdown',e=>e.stopPropagation());
  panel.addEventListener('keydown',e=>{
    e.stopPropagation();
    if(e.key==='Escape'){
      e.preventDefault();
      if(!get('#ed-confirm').hidden)get('#ed-cancel').click();else close();
    }
  });
  window.addEventListener('beforeprint',close);

  // Use elapsed time instead of event.detail, which varies with OS settings.
  const clicks=[];
  document.addEventListener('pointerdown',e=>{
    if(e.target!==version||e.button!==0)clicks.length=0;
  },true);
  for(const type of ['mousedown','selectstart','dblclick'])version.addEventListener(type,e=>e.preventDefault());
  version.addEventListener('click',e=>{
    if(e.button!==0||panel.open)return;
    const now=performance.now();
    while(clicks.length&&now-clicks[0]>3000)clicks.shift();
    clicks.push(now);
    if(clicks.length===5){clicks.length=0;open();}
  });

  // Attach guides to the current top-layer dialog or the contextual companion.
  const box=document.createElement('div'),cross=document.createElement('div');
  box.id='ed-box';cross.id='ed-cross';
  for(const node of [box,cross])node.setAttribute('aria-hidden','true');
  let last='',guideOn=false,monitorOn=false;
  const unmark=()=>{box.remove();cross.remove();};
  function mark(layer,element,point){
    if(!point||!Number.isFinite(point.x)||!Number.isFinite(point.y))return;
    const x=Math.round(point.x),y=Math.round(point.y);
    const title=layer.querySelector('#ember-heading,#eg-title,#em-title');
    const section=layer.dataset.gallery||document.documentElement.dataset.spark||'contextual';
    last=(title?.textContent.trim()||section)+' '+x+', '+y+' px';
    if(!guideOn)return;
    const r=element?.getBoundingClientRect?element.getBoundingClientRect():element;
    if(r&&(r.width??r.w)>0&&(r.height??r.h)>0){
      const l=Math.max(0,r.x),t=Math.max(0,r.y);
      box.style.left=l+'px';box.style.top=t+'px';
      box.style.width=Math.max(0,Math.min(innerWidth,r.x+(r.width??r.w))-l)+'px';
      box.style.height=Math.max(0,Math.min(innerHeight,r.y+(r.height??r.h))-t)+'px';
      if(box.parentNode!==layer)layer.append(box);
    }else box.remove();
    cross.style.left=x+'px';cross.style.top=y+'px';
    if(cross.parentNode!==layer)layer.append(cross);
  }

  // Sample animation frames only while requested. Ignore background-tab gaps.
  const hud=document.createElement('div');hud.id='ed-hud';hud.setAttribute('aria-hidden','true');
  let startup='—',mode='',fps='',frame='',tick=0,base=0,count=0;
  const render=()=>Number.isFinite(window.emberRenderMs)?window.emberRenderMs.toFixed(1)+' ms':'—';
  function refreshMetrics(){
    if(panel.open){
      get('#ed-load').textContent=startup;get('#ed-render').textContent=render();
      get('#ed-fps').textContent=monitorOn?(fps||'…'):'Off';
    }
    if(monitorOn){
      const layer=document.querySelector('#ember-tour[open],#ember-gallery-tour[open],dialog[open]:not(#ember-dev)')||document.body;
      if(hud.parentNode!==layer)layer.append(hud);
      hud.textContent=(fps||'Measuring…')+(frame?'  ·  '+frame+'/frame':'')+'  ·  Preview '+render();
    }
  }
  function sample(now){
    if(!monitorOn)return;
    if(!base||document.hidden){base=now;count=0;}
    else count++;
    if(now-base>=500){
      fps=Math.round(1000*count/(now-base))+' fps';frame=((now-base)/count).toFixed(1)+' ms';
      base=now;count=0;refreshMetrics();
    }
    tick=requestAnimationFrame(sample);
  }
  document.addEventListener('visibilitychange',()=>{base=0;});
  function bindSwitch(id,apply){
    const btn=get('#ed-'+id),key='sss.dev.'+id;
    function set(on){
      btn.setAttribute('aria-checked',String(on));apply(on);
    }
    let enabled=false;
    try{enabled=sessionStorage.getItem(key)==='1';}catch(_){}
    set(enabled);
    btn.onclick=()=>{
      const on=btn.getAttribute('aria-checked')!=='true';
      set(on);
      try{if(on)sessionStorage.setItem(key,'1');else sessionStorage.removeItem(key);}catch(_){}
    };
  }
  bindSwitch('aim',on=>{guideOn=on;if(!on)unmark();});
  bindSwitch('monitor',on=>{
    monitorOn=on;cancelAnimationFrame(tick);base=count=0;fps=frame='';
    if(on)tick=requestAnimationFrame(sample);else hud.remove();
    refreshMetrics();
  });

  // Explicit allowlist. Never copy a URL, file path, script or raw storage.
  function report(){
    const ctx=api.context();
    const browser=(navigator.userAgent.match(/(?:Edg|Firefox|Chrome|Version)\/\d+/g)||[]).pop()||'Unknown';
    return [
      'Simple Script Studio | BETA v2.5 | Ember',
      (location.protocol==='file:'?'Local file':'Web')+' | '+browser+' | '+innerWidth+' × '+innerHeight+' | DPR '+devicePixelRatio,
      'Theme '+document.body.dataset.studioTheme+' | Reduced motion '+matchMedia('(prefers-reduced-motion: reduce)').matches,
      'Workspace '+ctx.view+' | Preview page '+ctx.page,
      'Startup '+startup+' '+mode+' | Preview render '+render(),
      'Frame sampling '+(monitorOn?(fps?fps+' / '+frame:'measuring'):'off'),
      'Tips '+ctx.tips+' | Home seen '+ctx.homeSeen+' | My Creations seen '+ctx.creations+' | My Projects seen '+ctx.projects,
      'Targets '+guideOn+' | Last landing '+(last||'none'),
      ...api.entries().map(t=>t.name+' – '+labels[t.status])
    ].join('\n');
  }
  get('#ed-copy').onclick=async()=>{
    const value=report(),manual=get('#ed-manual'),result=get('#ed-result');
    let copied=false;
    try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(value);copied=true;}}catch(_){}
    if(!panel.open)return;
    if(!copied){
      manual.value=value;manual.hidden=false;manual.focus();manual.select();
      try{copied=document.execCommand('copy');}catch(_){}
    }
    if(copied){manual.value='';manual.hidden=true;get('#ed-copy').focus();}
    result.textContent=copied?'Diagnostics copied.':'Select and copy the details below.';
  };
  return {isOpen:()=>panel.open,mark,unmark,refresh(){if(panel.open)fill();},
    loaded(welcome,ms){mode=welcome?'first visit':'return visit';startup=Math.round(ms)+' ms';refreshMetrics();}};
};
