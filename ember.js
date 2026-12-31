/* Ember | BETA v2.5. The tour remembers the invitation and Home acknowledgement.
   The editor retains full ownership of projects, settings and theme changes. */
(() => {
  'use strict';
  const rail = document.querySelector('.app-shell > .sidebar');
  if (!rail || document.getElementById('ember-tour')) return;
  // Each Spark is one tutorial box anchored to a part of the interface.
  const introduction={
    title:'SIMPLE SCRIPT STUDIO',key:'welcome',
    body:'<p>This is <strong>Ember</strong>. Would you like her to show you around real quick?</p>'+
      '<p class="ember-keys">Press <kbd aria-label="Left arrow">←</kbd> or <kbd aria-label="Right arrow">→</kbd> to move between steps.</p>'
  };
  const stops = [
    {
      title:'SIDEBAR',
      body:'<p>Navigate the main areas of Studio from here.</p>'
    },
    {
      title:'WORKSPACE', label:0, first:'nav-builder', last:'nav-homebrew',
      body:'<p>Switch between script pages and browse your homebrew content in <strong>My Creations</strong>.</p>'
    },
    {
      title:'PROJECT', label:1, first:'new-project', last:'my-projects',
      body:'<p>Start a new script or manage your saved projects.</p>'
    },
    {
      title:'LIBRARY',key:'library',
      body:'<p>Add characters to your script from here.</p>'
    },
    {
      title:'LIVE PREVIEW',key:'live',
      body:'<p>See how your script looks and edit it directly on the page.</p>'
    },
    {
      title:'SCRIPT TITLE',key:'title',
      body:'<p>Hover over the title, then use the pencil to rename your script or add an author.</p>'
    },
    {
      title:'ADDITIONAL CONTENT',key:'extras',
      body:'<p>Add Fabled or Loric on the left and custom script rules on the right.</p>'
    },
    {
      title:'PAGE NAVIGATION',key:'pages',
      body:'<p>Use these tabs or the <strong>Workspace</strong> menu to jump between pages.</p>'
    },
    {
      title:'SCRIPT',key:'script',panel:'script',
      body:'<p>View and sort your selected characters and keep track of how many of each type you currently have in your script.</p>'
    },
    {
      title:'DESIGN & PRESETS',key:'design',panel:'layout',
      body:"<p>Design settings change depending on the page you're viewing. Save your favourite designs and layouts as <strong>Presets</strong> to reuse across scripts.</p>"
    },
    {
      title:'IMPORT / EXPORT',key:'files',panel:'files',
      body:'<p>Import and share scripts, print your script or save it as a <strong>PDF</strong>.</p>'
    },
    {
      title:'SAVING & REVISIONS',key:'saving',
      body:'<p>Check your save status here. Click the disc to save or use the dropdown to enable <strong>Auto Save</strong>. Open <strong>Revisions</strong> to create and switch between versions of your script.</p>'
    },
    {
      title:'APP SETTINGS',key:'settings',
      body:'<p>Change Studio’s theme without affecting your script’s design. You can also back up and restore all your data here.</p>'
    },
    {
      title:'EMBER’S HOME',key:'home',
      body:'<p>When Ember pulses, click her to read a <strong>Spark</strong> — a quick tip about what you’re working on.</p><p>Replay the tutorial, revisit discovered Sparks or turn tips on and off from here.</p>'
    }
  ];
  const arrow = '<svg width="17" height="14" viewBox="0 0 18 14" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M1 7h15M10 1l6 6-6 6"/></svg>';
  const check = '<svg width="17" height="14" viewBox="0 0 18 14" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M1 7l5 5L17 1"/></svg>';
  const replay = document.createElement('button');
  replay.type = 'button'; replay.id = 'ember-replay'; replay.hidden = true;
  replay.innerHTML = '<svg width="15" height="15" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M2 2v5h5M2.5 7A7 7 0 1 1 3 13"/></svg>Replay Tutorial';
  const dlg = document.createElement('dialog');
  dlg.id = 'ember-tour';
  dlg.setAttribute('aria-label','Ember guided tour');
  dlg.innerHTML = `
    <canvas aria-hidden="true"></canvas><i class="ember-pin" aria-hidden="true" hidden></i>
    <div class="ember-drift" aria-hidden="true" hidden><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
    <section class="ember-note" aria-labelledby="ember-heading">
      <div class="ember-kicker">
        <span>Ember</span><span class="ember-rule" aria-hidden="true"></span>
        <span class="ember-counter"></span>
        <button type="button" class="ember-x" aria-label="Close tour" title="Close tour (Esc)">
          <svg width="14" height="14" viewBox="0 0 16 16" stroke="currentColor" stroke-width="1.6" fill="none" aria-hidden="true"><path d="M2 2l12 12M14 2L2 14"/></svg>
        </button>
      </div>
      <div aria-live="polite" aria-atomic="true">
        <h2 id="ember-heading" class="ember-heading"></h2>
        <div class="ember-text" id="ember-description"></div>
      </div>
      <div class="ember-actions">
        <button type="button" class="ember-prev"></button>
        <button type="button" class="ember-next" aria-describedby="ember-heading ember-description"></button>
      </div>
    </section>`;
  document.body.append(replay,dlg);
  const $ = s => dlg.querySelector(s);
  const note = $('.ember-note'), pin = $('.ember-pin'), back = $('.ember-prev'), next = $('.ember-next');
  const drift=$('.ember-drift');
  const canvas = $('canvas'), g = canvas.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-width:760px)');
  const clip = (v,a=0,b=1) => Math.max(a,Math.min(b,v));
  const ease = v => (v=clip(v),v*v*(3-2*v));
  const mix = (a,b,t) => a+(b-a)*t;
  const at = (x,y) => ({x,y});
  const tau = Math.PI*2;
  let W,H, index=0, moving=false, frame=0, layoutFrame=0, prevFocus, beforeScroll, previousY, closing=false;
  let ro, from, anchor, destination, geometry;
  const ready = () => !document.querySelector('dialog[open],.modal-backdrop:not([hidden]),#custom-view.character-modal-open,#v72-modal-dimmer:not([hidden]),body.r4-dragging,.sss-print-capture');

  function syncSize(){
    W = dlg.clientWidth || innerWidth; H = dlg.clientHeight || innerHeight;
    const d = Math.min(devicePixelRatio || 1,2,Math.sqrt(5200000/(W*H)));
    const w = Math.round(W*d), h = Math.round(H*d);
    if (canvas.width!==w || canvas.height!==h) {canvas.width=w; canvas.height=h;}
    g.setTransform(w/W,0,0,h/H,0,0);
    dlg.classList.toggle('ember-compact', W<930 || H<560);
  }

  // Take a union of the live controls. The logo and footer are only part of the first stop.
  function sidebarBounds(i){
    const step = stops[i], box = rail.getBoundingClientRect();
    let t = box.top, b = box.bottom, l = box.left, r = box.right;
    if (step.first) {
      const label = rail.querySelectorAll('.sidebar-label')[step.label];
      const first = document.getElementById(step.first);
      const start = label && label.offsetHeight ? label : first;
      const last = document.getElementById(step.last);
      const items = [start];
      for (let child=first; child; child=child.nextElementSibling) {
        items.push(child);
        if(child===last) break;
      }
      const rects = items.map(el=>el.getBoundingClientRect());
      t = Math.min(...rects.map(a=>a.top))-(narrow.matches?4:11);
      b = Math.max(...rects.map(a=>a.bottom))+(narrow.matches?2:9);
      l += 5; r -= 5;
      const shift = b>Math.min(H,box.bottom) ? b-Math.min(H,box.bottom) : Math.min(0,t-Math.max(0,box.top));
      if (Math.abs(shift)>1){
        const old=rail.scrollTop;
        rail.scrollTop += shift;
        t -= rail.scrollTop-old; b -= rail.scrollTop-old;
      }
    }
    t = Math.round(Math.max(2,box.top,t)); b = Math.round(Math.min(H-2,box.bottom,b));
    l = Math.round(Math.max(2,l)); r = Math.round(Math.min(W-2,r));
    return {x:l,y:t,w:Math.max(2,r-l),h:Math.max(2,b-t)};
  }
  const root = document.documentElement;
  // Keep all the authored keyframes in their original time coordinates.
  const speed = Number(getComputedStyle(root).getPropertyValue('--ember-speed')) || 4;
  const builder = document.getElementById('builder-view');
  const library = document.getElementById('library-rail');
  const closedBar = library.querySelector('.collapsed-library');
  const drawer = document.getElementById('library-panel');
  const preview = builder.querySelector('.preview-area');
  const viewport = document.getElementById('preview-scroll');
  const extras = document.getElementById('preview-add-toolbar');
  const tabs = preview.querySelector('.v74-page-rail');
  let saved,toolRects,flightBusy=false;
  const WELCOME=-1,LIBRARY=3,LIVE=4,TITLE=5,EXTRAS=6,PAGES=7,SCRIPT=8,DESIGN=9,FILES=10,SAVING=11,SETTINGS=12,HOME=13;
  const cog = document.getElementById('v57-app-settings');
  const details=builder.querySelector('#details-panel');
  const controls=Array.from(details.querySelectorAll('.right-tab[data-panel-tab]'));
  const panes=Array.from(details.querySelectorAll('.right-pane'));
  let panelBefore;
  // Borrow the live controls without dispatching clicks, applying presets or
  // resetting the editor's preferred design page. Keep the user's scroll too.
  function showPane(name){
    for(const button of controls){
      const active=button.dataset.panelTab===name;
      button.classList.toggle('active',active);
      button.setAttribute('aria-selected',String(active));
    }
    for(const pane of panes){
      const active=pane.id==='right-'+name;
      pane.hidden=!active;
      pane.classList.toggle('active',active);
    }
  }
  function restorePanel(){
    if(!panelBefore)return;
    builder.classList.remove('ember-panel');
    showPane(panelBefore.tab);
    for(const [el,top] of panelBefore.scroll)el.scrollTop=top;
    panelBefore=null;
  }
  function stagePanel(i){
    const name=stops[i].panel;
    if(!name){restorePanel();return;}
    if(!panelBefore)panelBefore={
      tab:controls.find(b=>b.getAttribute('aria-selected')==='true')?.dataset.panelTab||'script',
      scroll:[details,...panes].map(el=>[el,el.scrollTop])
    };
    builder.classList.add('ember-panel');
    showPane(name);
    details.scrollTop=0;
    details.querySelector('#right-'+name).scrollTop=0;
  }
  const rect=el=>el.getBoundingClientRect();
  // The printable sheet can be taller than the frame or zoomed horizontally.
  // Land in the visible part of the paper, excluding the page tabs.
  function paperCentre(){
    const frame=rect(viewport);
    const sheet=rect(viewport.querySelector('#script-preview')||viewport);
    const left=Math.max(0,sheet.left,frame.left);
    const right=Math.min(W,sheet.right,frame.right,tabs?.clientWidth?rect(tabs).left:W);
    const top=Math.max(0,sheet.top,frame.top);
    const bottom=Math.min(H,sheet.bottom,frame.bottom);
    if(left>=right||top>=bottom)return at((frame.left+frame.right)/2,(frame.top+frame.bottom)/2);
    return at((left+right)/2,(top+bottom)/2);
  }
  function bounds(list,pad=0,parent=null){
    const items=list.filter(Boolean).map(rect).filter(r=>r.width>0&&r.height>0);
    const limit=parent?rect(parent):{top:0,left:0,right:W,bottom:H};
    if(!items.length)return {x:12,y:12,w:W-24,h:H-24};
    const x=Math.round(clip(Math.min(...items.map(b=>b.left))-pad,Math.max(2,limit.left),Math.min(W-6,limit.right-4)));
    const y=Math.round(clip(Math.min(...items.map(b=>b.top))-pad,Math.max(2,limit.top),Math.min(H-6,limit.bottom-4)));
    const r=Math.round(Math.min(W-2,limit.right,Math.max(...items.map(b=>b.right))+pad));
    const b=Math.round(Math.min(H-2,limit.bottom,Math.max(...items.map(b=>b.bottom))+pad));
    return {x,y,w:Math.max(4,r-x),h:Math.max(4,b-y)};
  }
  function target(i){
    toolRects=null;
    if(i<LIBRARY)return sidebarBounds(i);
    if(i===LIBRARY)return bounds([drawer]);
    if(i===LIVE)return bounds([preview],2);
    if(i===TITLE){
      const header=viewport.querySelector('#script-preview .paper-head');
      return bounds([header,header?.querySelector('.paper-meta-edit')],3,viewport);
    }
    if(i===EXTRAS){
      const tools=Array.from(extras.querySelectorAll('.v4-add-rail'));
      const group=bounds(tools,5,preview);
      toolRects=tools.map(button=>bounds([button],4,preview));
      return group;
    }
    if(i===PAGES)return bounds([tabs],3);
    if(i>=SCRIPT && i<=FILES){
      const box=bounds([details]);
      // Both central tabs share a single Spark. The controls underneath
      // remain readable while the light traces the relevant tab or pair.
      const buttons=controls.filter(b=>b.dataset.panelTab===stops[i].panel ||
          (i===DESIGN && b.dataset.panelTab==='settings'));
      box.panelTabs=bounds(buttons,1,details);
      return box;
    }
    if(i===SETTINGS)return bounds([cog],5);
    return bounds([companion.home],3,rail);
  }
  function restoreWorkspace(){
    root.classList.remove('ember-guiding','ember-editor');
    library.classList.remove('ember-open','ember-closed');
    builder.classList.remove('ember-focus');
    builder.style.removeProperty('--ember-room');
    extras.style.removeProperty('--ember-tool');
    builder.classList.toggle('library-unpinned',saved.unpinned);
    library.classList.toggle('unpinned',saved.small);
  }
  function setScene(i){
    index=i;
    const step=i===WELCOME?introduction:stops[i];
    root.dataset.spark=step.key||'nav';
    root.classList.toggle('ember-editor',i>=LIBRARY&&i<=FILES);
    stagePanel(i===WELCOME?0:i);
    if(i===HOME){
      // The temporary tour grid moves the sidebar on compact screens. Put
      // it back before aiming so Ember lands where she will actually stay.
      restoreWorkspace();
    }else if(i!==WELCOME){
      root.classList.add('ember-guiding');
      builder.classList.add('ember-focus','library-unpinned');
      library.classList.add('unpinned');
      if(i!==LIBRARY){
        library.classList.remove('ember-open');library.classList.add('ember-closed');
      }
      if(i>=LIVE&&i<=FILES){
        viewport.scrollTop=0;viewport.scrollLeft=0;
      }
      if(i===0)rail.scrollTop=0;
    }
    if(i!==SAVING)releaseSave();
    if(i!==SETTINGS)releaseSettings();
    contents();position();
  }
  function position(){
    syncSize();
    if(index===SAVING){positionSave();return;}
    if(index===SETTINGS&&picker){positionSettings();return;}
    if(index===WELCOME||index===HOME||index===SETTINGS){
      bookendPosition();return;
    }
    // A narrow window needs a dedicated band below the highlighted controls.
    const stacked=narrow.matches&&index>=LIBRARY;
    if(stacked){
      note.style.width=Math.min(404,W-24)+'px';note.style.maxHeight='none';
      const reserved=Math.min(note.offsetHeight+32,H*.53);
      builder.style.setProperty('--ember-room',Math.round(H-reserved)+'px');
    }
    if(index===EXTRAS){
      const space=rect(extras).width-(parseFloat(getComputedStyle(extras).paddingRight)||0);
      extras.style.setProperty('--ember-tool',clip(Math.floor((space-14)/2),95,148)+'px');
    }
    geometry=target(index);geometry.tools=toolRects;
    const {x,y,w,h}=geometry;
    let side;
    if(narrow.matches)side='below';
    else if(index<=LIBRARY)side='right';
    else if(index===TITLE||index===EXTRAS)side='below';
    else if(index===PAGES || geometry.panelTabs)side='left';
    else if(index===LIVE)side=x>=237?'left':(W-x-w>232?'right':'left');
    else if(H-y-h>=265)side='below';
    else if(y>266)side='above';
    else side=x>W-x-w?'left':'right';
    if(side==='right'&&W-x-w<230)side=x>230?'left':'below';
    const lateral=side==='left'||side==='right';
    const room=side==='right'?W-x-w:x;
    const gap=lateral?clip((room-240)*.18,17,Math.min(58,W*.033)):narrow.matches?16:31;
    const width=lateral?Math.min(404,Math.max(198,room-gap-10)):Math.min(404,W-24);
    dlg.classList.toggle('ember-slim',width<320);
    note.style.width=Math.round(width)+'px';
    const available=lateral?H-22:side==='above'?y-gap-8:H-y-h-gap-8;
    note.style.maxHeight=Math.max(95,Math.floor(available))+'px';
    const height=note.offsetHeight;
    const band=geometry.panelTabs;
    const cx=x+w/2,cy=band?band.y+band.h:y+h/2;
    let left,top;
    if(lateral){
      const right=side==='right';
      left=clip(right?x+w+gap:x-width-gap,9,W-width-9);
      top=clip(cy-height/2,10,H-height-10);
      anchor=at(right?x+w:x,cy);
      destination=at(right?left:left+width,clip(cy,top+18,top+height-18));
    }else{
      const below=side==='below';
      left=clip((narrow.matches?W/2:cx)-width/2,10,W-width-10);
      top=clip(below?y+h+gap:y-height-gap,6,H-height-8);
      anchor=at(cx,below?y+h:y);
      destination=at(clip(cx,left+20,left+width-20),below?top:top+height);
    }

    note.style.left=Math.round(left)+'px';note.style.top=Math.round(top)+'px';
    if(index===LIVE){
      geometry.linkEdge=anchor;
      anchor=paperCentre();
    }else if(band){
      geometry.linkEdge=anchor;
      anchor=at(band.x+band.w/2,band.y+band.h);
    }
    pin.style.left=(anchor.x-3)+'px';pin.style.top=(anchor.y-3)+'px';
  }
  function contents(){
    const welcome=index===WELCOME,home=index===HOME;
    const step=welcome?introduction:stops[index];
    const counter=$('.ember-counter');
    counter.hidden=welcome||home;
    counter.textContent=welcome||home?'':String(index+1).padStart(2,'0')+' / '+(SETTINGS+1);
    const heading=$('.ember-heading');
    heading.textContent=step.title;
    $('.ember-text').innerHTML=step.body;
    back.innerHTML=welcome?'Not now':index===0?'Skip tour':arrow.replace('M1 7h15M10 1l6 6-6 6','M17 7H2M8 1L2 7l6 6')+'Back';
    back.classList.toggle('ember-end',index===0);
    next.innerHTML=welcome?'Show me around':home?'Got it'+check:
      index===SETTINGS&&homeAcknowledged?'Finish'+check:'Next'+arrow;
    note.scrollTop=0;
  }
  // The invitation and goodbye are deliberately outside the numbered tour.
  // Measure the real button each time, including after the narrow layout returns.
  function revealNest(){
    const r=rect(companion.home),clipBox=rect(rail);
    const below=r.bottom-Math.min(H-5,clipBox.bottom-5);
    const above=r.top-Math.max(5,clipBox.top+5);
    if(below>0||above<0)rail.scrollTop+=below>0?below:above;
    const spot=rect(companion.home);
    if((index===HOME||index===WELCOME||closing)&&(spot.bottom>H-6||spot.top<4)){
      window.scrollBy(0,spot.bottom>H-6?spot.bottom-H+10:spot.top-10);
    }
  }
  function bookendPosition(){
    const welcome=index===WELCOME,home=index===HOME;
    revealNest();
    const width=Math.min(welcome?486:home?360:375,W-24);
    dlg.classList.toggle('ember-slim',width<320);
    note.style.width=width+'px';
    note.style.maxHeight=Math.max(105,H-(welcome?78:32))+'px';
    let height=note.offsetHeight,left,top;
    const gap=22;
    if(welcome){
      left=(W-width)/2;top=clip((H-height)*.5+28,60,H-height-10);
      anchor=at(W/2,top-37);
      geometry={x:anchor.x,y:anchor.y,w:0,h:0};
      destination=at(W/2,top);
      drift.style.left=anchor.x+'px';drift.style.top=anchor.y+'px';
    }else{
      geometry=target(index);
      const {x,y,w,h}=geometry;
      const above=home?y-height-gap>8:y+h+height+gap>H-8&&y-height-gap>8;
      const room=above?y-gap-8:H-(y+h+gap)-8;
      if(room<height&&room>=135){
        note.style.maxHeight=room+'px';height=note.offsetHeight;
      }
      left=home?12:W-width-12;
      top=clip(above?y-height-gap:y+h+gap,8,H-height-8);
      anchor=home?companion.nest():at(x+w/2,above?y:y+h);
      if(home)geometry.linkEdge=at(anchor.x,above?y:y+h);
      destination=at(clip(anchor.x,left+13,left+width-13),above?top+height:top);
    }
    note.style.left=Math.round(left)+'px';note.style.top=Math.round(top)+'px';
    pin.style.left=(anchor.x-3)+'px';pin.style.top=(anchor.y-3)+'px';
  }
  function welcomeLight(p,dim,time,power=1){
    paint(geometry,p,0,dim);
    glow(p,Math.min(W*.37,163),'#ffab4387','#f9550029',power);
    glow(p,61,'#ffda78ad','#f55f0047',power);
    coal(p,time,1.23*power);
  }
  function awaken(){
    conceal();
    const fromHome=companion.nest(),wake=1000,settle=2850,end=3370;
    animate(end,time=>{
      const warm=ease(time/wake);
      if(time<wake){
        paint(geometry,fromHome,0,.14*warm);
        glow(fromHome,25+51*warm,'#ffac35ad','#ff57003f',warm);
        coal(at(fromHome.x+1.7*warm*Math.sin(time*.022),fromHome.y-warm*3),
          time*.25,.65+.87*warm);
        return;
      }
      const f=clip((time-wake)/(settle-wake));
      if(time<settle){
        const start=fromHome,end=anchor;
        const arc=t=>{
          const a=1-(1-t)**2;
          const leap=Math.sin(a*Math.PI),sway=Math.sin(a*2*Math.PI);
          const high=Math.min(105,Math.min(start.y,end.y)*.48);
          return at(mix(start.x,end.x,a)+sway*Math.min(W*.066,77),
            mix(start.y,end.y,a)-high*leap+leap*sway*19);
        };
        paint(geometry,end,0,.14+.86*ease(f));
        glow(arc(f),73,'#ffb1448a','#f34c0024');
        fly(start,end,f,time*.25,true,false,arc);
      }else{
        const t=(time-settle)/(end-settle);
        welcomeLight(anchor,1,time*.25,1+.23*Math.sin(t*Math.PI));
        for(let j=0;j<19;j++){
          const a=j*2.39,r=(13+7*(j%5))*ease(t);
          mote(anchor.x+r*Math.cos(a),anchor.y+r*Math.sin(a)*.62-14*t,a,2+j%4,1-t);
        }
      }
    },reveal);
  }
  function returnToNest(){
    if(reduce.matches||moving){destroy();return;}
    closing=true;conceal();
    if(index===SETTINGS){
      releaseSettings();
      restoreWorkspace();
      revealNest();
    }
    const start=anchor,home=companion.nest();
    animate(1650,time=>{
      const f=clip(time/1360);
      paint(geometry,start,0,1-ease(f));
      if(f<1){
        const path=t=>{
          const v=ease(t);
          return at(mix(start.x,home.x,v),mix(start.y,home.y,v)-Math.sin(v*Math.PI)*55);
        };
        fly(start,home,f,time*.25,false,true,path);
      }else{
        const flash=1-ease((time-1360)/290);
        glow(home,82,'#ffc769','#fa620055',flash);
        coal(home,time*.25,.78+.54*flash);
      }
    },()=>{
      destroy();
      companion.home.classList.remove('ember-returned');
      void companion.home.offsetWidth;
      companion.home.classList.add('ember-returned');
    });
  }
  // All light and masking live on a single screen-only canvas. It sleeps between stops.
  function glow(p,r,bright,soft,alpha=1){
    g.save();
    g.globalAlpha*=clip(alpha);
    const grad=g.createRadialGradient(p.x,p.y,0,p.x,p.y,r);
    grad.addColorStop(0,bright);grad.addColorStop(.31,soft);grad.addColorStop(1,'rgba(223,54,0,0)');
    g.fillStyle=grad;g.fillRect(p.x-r,p.y-r,r*2,r*2);
    g.restore();
  }
  function mote(x,y,angle,length,alpha){
    g.save();g.globalAlpha*=clip(alpha);g.translate(x,y);g.rotate(angle);
    g.fillStyle=length>2.2?'#ffd482':'#ff8230';
    g.fillRect(-.45*length,-.47,length,1.08);g.restore();
  }
  function coal(p,time,power=1){
    const pulse=1+.047*Math.sin(time*.027)+.079*Math.cos(time*.018);
    g.save();g.translate(p.x,p.y);g.scale(power*pulse,power*pulse);
    glow(at(0,0),58,'#ff8c25bc','#f94f0037');
    glow(at(0,0),22,'#fff3a7','#ff7803c2');
    g.rotate(.15*Math.sin(time*.02));
    g.fillStyle='#ff9028';g.beginPath();
    g.moveTo(-5,3);g.lineTo(-2,-3);g.lineTo(5,-7);g.lineTo(4,1);g.lineTo(0,5);g.closePath();g.fill();
    g.fillStyle='#fffce4';g.beginPath();
    g.moveTo(-3.5,2.3);g.lineTo(-1,-2);g.lineTo(3,-4.5);g.lineTo(2.5,1);g.lineTo(-1,3.4);g.closePath();g.fill();
    g.restore();
  }
  function paint(rect,p,amount,dim,link=0,flash=0){
    const a=clip(amount), x=mix(p.x,rect.x,a),y=mix(p.y,rect.y,a),w=rect.w*a,h=rect.h*a;
    g.clearRect(0,0,W,H);
    g.fillStyle='rgba(5,4,4,'+(.794*clip(dim))+')';g.beginPath();g.rect(0,0,W,H);
    // Settings sits above the canvas. Keep the workspace dim behind it
    // even while the panel springs a little beyond its final outline.
    // The dropdown is wider than the three controls. Follow the step in
    // their silhouette so the project title and script behind it stay dim.
    const notch=rect.saveStep?rect.saveStep.width*a:0;
    const cut=rect.saveStep?Math.min(h,rect.saveStep.height*a):0;
    if(a>0&&rect.saveStep){
      const inset=3*a;
      const height=h-cut-inset;
      g.rect(x+notch,y,w-notch,cut);
      if(height>0){
        const l=x+inset,r=x+w-inset,b=y+h-inset,u=y+cut;
        const radius=Math.min(rect.saveStep.radius*a,height/2,(r-l)/2);
        g.moveTo(l,u);g.lineTo(r,u);
        g.arcTo(r,b,l,b,radius);g.arcTo(l,b,l,u,radius);
        g.closePath();
      }
    }else if(a>0&&!rect.aboveCanvas)g.rect(x,y,w,h);
    g.fill('evenodd');
    if (a<.005)return;
    g.save();g.globalAlpha=clip(a*3);
    const line=g.createLinearGradient(x,y,x+w*.65,y+h);
    line.addColorStop(0,'#ffaa5c');line.addColorStop(.28,'#dd671b');line.addColorStop(.62,'#ffaf53');line.addColorStop(1,'#c95e1c');
    g.shadowColor='rgba(255,92,8,.9)';g.shadowBlur=15;g.strokeStyle=line;g.lineWidth=1.7;
    g.beginPath();
    if(notch>0){
      g.moveTo(x+notch+.5,y+.5);g.lineTo(x+w-.5,y+.5);
      g.lineTo(x+w-.5,y+h-.5);g.lineTo(x+.5,y+h-.5);
      g.lineTo(x+.5,y+cut+.5);g.lineTo(x+notch+.5,y+cut+.5);g.closePath();
    }else g.rect(x+.5,y+.5,w-1,h-1);
    g.stroke();
    g.shadowBlur=4;g.lineWidth=.8;g.strokeStyle='#ffb165';g.stroke();
    g.shadowBlur=0;
    if (a>.49){
      const arm=Math.min(14,w*.18,h*.18);
      g.strokeStyle='#ffdea2';g.lineWidth=1.4;
      for(const dx of [1,-1])for(const dy of [1,-1]){
        const ix=dx===1?x+1+(dy===1?notch:0):x+w-1, iy=dy===1?y+1:y+h-1;
        g.beginPath();g.moveTo(ix+dx*arm,iy);g.lineTo(ix,iy);g.lineTo(ix,iy+dy*arm);g.stroke();
      }
    }
    if(flash)glow(p,Math.min(300,h*.68+65),'#ffb34465','#ff8a1826',flash);
    if(link>0){
      g.globalAlpha=clip(link);g.lineWidth=1;g.strokeStyle='#f39b4d';
      g.beginPath();g.moveTo(p.x,p.y);g.lineTo(mix(p.x,destination.x,link),mix(p.y,destination.y,link));g.stroke();
    }
    g.restore();
  }
  function curve(a,b,f,launch,goingHome){
    const t=ease(f),s=Math.sin(Math.PI*t);
    const lift=launch ? -Math.min(H*.26,207) : goingHome ? -15 : -12;
    const bend=launch ? 13 : Math.min(74,W*.077);
    return at(mix(a.x,b.x,t)+s*bend, mix(a.y,b.y,t)+s*(lift+Math.sin(t*tau)*16));
  }
  function fly(a,b,t,time,launch=false,goingHome=false,path=null){
    const point=path||(u=>curve(a,b,u,launch,goingHome));
    const f=clip(t), p=point(f);
    // A thin hot thread cools into loose cinders. Vary their spacing and lift as they fade.
    const age=launch ? .19 : .36;
    const len=launch ? 48 : 22;
    let prev=p;
    g.save();g.lineCap='round';
    for(let j=1;j<=len;j++){
      const k=j/len,u=f-age*k;
      if(u<0)break;
      const q=point(u);
      const alpha=(1-k)*(1-k);
      q.y+=Math.sin(k*7+time*.008)*k*4;
      g.beginPath();g.moveTo(prev.x,prev.y);g.lineTo(q.x,q.y);
      g.lineWidth=2+6*alpha;g.strokeStyle='rgba(253,81,0,'+(.13*alpha)+')';g.stroke();
      g.lineWidth=.3+2.2*alpha;g.strokeStyle='rgba(255,146,34,'+(.68*alpha)+')';g.stroke();
      if(j%3===1)glow(q,17,'#ffb64686','#ff460044',alpha);
      prev=q;
    }
    g.restore();
    for(let n=0;n<58;n++){
      const k=(n*.618034+time/(launch?330:230))%1;
      const u=f-k*age*1.48;
      if(u<0) continue;
      const q=point(u);
      const shift=(Math.sin(n*2.07)+.6*Math.cos(n*3.55))*Math.sqrt(k);
      const side=(9+13*Math.cos(n*6.1))*shift;
      const slope=Math.atan2(b.y-a.y,b.x-a.x);
      mote(q.x+Math.sin(n*39)*16*k-Math.sin(slope)*side,
           q.y-18*k*k+Math.cos(slope)*side, slope+shift*.41,
           (1.6+1.4*Math.sin(n*7.1))*(1.4-k*.66)+.7,(1-k)*.87);
    }
    coal(p,time,1.07);
    for(let i=0;i<9;i++){
      const k=(i*.3819+time*.0019)%1;
      mote(p.x+Math.sin(i*7)*k*27,p.y-32*k,1.3+.5*Math.cos(i),2.6-k,.95*(1-k));
    }
  }
  function arriving(rect,p,amt,t,time){
    const burst=reduce.matches?0:Math.sin(Math.PI*clip(t));
    lightbox(rect,p,amt,1,ease((t-.55)/.35),burst);
    if (burst>0)for(let i=0;i<26;i++){
      const a=i*2.4, r=(7+(i%6)*7.5)*t;
      mote(p.x+Math.cos(a)*r,p.y+Math.sin(a)*r-20*t*t,a,1.4+(i%4)*.57,burst*.88);
    }
    coal(p,time,.74+.53*burst);
  }
  function animate(ms,draw,done){
    cancelAnimationFrame(frame);
    if(reduce.matches){done();return;}
    // Keep the normal tour tempo. A late layout pass must never consume the
    // entire journey between a pair of rendered frames.
    let last,elapsed=0;
    const maxStep=index<=1?25:55;
    function tick(now){
      if(!dlg.open)return;
      if(last!==undefined)elapsed=Math.min(ms,elapsed+clip(now-last,0,maxStep)*speed);
      last=now;
      draw(elapsed);
      if(elapsed<ms && !reduce.matches)frame=requestAnimationFrame(tick);
      else done();
    }
    frame=requestAnimationFrame(tick);
  }
  function reveal(){
    moving=false;
    resting();
    note.classList.add('ember-visible');
    next.focus({preventScroll:true});
  }
  function conceal(){
    developer?.unmark();
    moving=true;pin.hidden=true;drift.hidden=true;
    note.classList.remove('ember-visible');
    dlg.focus({preventScroll:true});
  }
  // A sharp, localised collision. The shock travels along the edge and the
  // cinders inherit the force of the impact. The rest of Studio stays still.
  function strike(p,progress,scale){
    const f=clip(progress);
    if(f>=1)return;
    const a=(1-f)**2, radius=scale*(7+84*(1-(1-f)**3));
    g.save();g.translate(p.x,p.y);
    glow(at(0,0),scale*112,'#fff4c3','#f95706b3',a);
    g.save();g.scale(.57,1);
    g.strokeStyle='rgba(255,202,111,'+a+')';g.lineWidth=1+2*a;
    g.beginPath();g.arc(0,0,radius,-1.88,1.88);g.stroke();
    g.restore();
    for(let j=0;j<16;j++){
      const t=clip(f*(1+.11*(j%7))),ang=Math.sin(37.1*j)*1.78;
      const r=scale*(21+((j*37)%96))*(1-(1-t)**2);
      const dx=Math.cos(ang)*r,dy=Math.sin(ang)*r+43*t*t;
      mote(dx,dy,ang+.5*t,1.2+(1-t)**2*(2+j%9),1-t);
    }
    g.restore();
  }

  // Hot fragments leave the open edge at impact. Keep their origin fixed as
  // the drawer slides away, and aim back into the window near the right edge.
  const fragments=[
    // horizontal throw, vertical throw, lifetime, trail length
    [26,-198,2020,35], [44,-80,1510,17], [158,-138,1740,41],
    [90,-68,1580,20], [185,10,1640,33], [46,48,1540,15],
    [-39,-87,1370,20], [-27,120,1690,26]
  ];
  function impactSparks(hit,age,size,compact){
    for(const [dx,dy,life,tail] of fragments){
      const f=age/life;
      if(f>=1)continue;
      const vx=compact?-dx:dx, gravity=84*(life/1800)**2;
      const travel=f*(2-f);
      const x=hit.x+size*vx*travel,y=hit.y+size*(dy*travel+gravity*f*f);
      // Align the tapered tail with the tangent, including the fall under gravity.
      const angle=Math.atan2(dy*(1-f)+gravity*f,vx*(1-f));
      const len=size*(3+tail*(1-f)**1.25);
      g.save();g.translate(x,y);g.rotate(angle);
      g.globalAlpha*=1-ease((f-.4)/.6);
      glow(at(0,0),6+tail*.19,'#fff388','#ff610087');
      const heat=g.createLinearGradient(-len,0,1,0);
      heat.addColorStop(0,'#ed350000');heat.addColorStop(.62,'#ff8217');
      heat.addColorStop(1,f<.55?'#fffad9':'#ffb02d');
      g.fillStyle=heat;g.beginPath();g.moveTo(-len,0);
      g.lineTo(0,-1.5);g.lineTo(2,0);g.lineTo(0,1.5);g.fill();
      g.restore();
    }
  }

  // A few star-shaped cinders circle her while she tries to fly straight.
  function dizzySparks(p,progress,size){
    const f=clip(progress),alpha=ease(f/.17)*(1-ease((f-.71)/.29));
    if(!alpha)return;
    const spin=f*tau*1.25;
    g.save();g.translate(p.x,p.y);g.scale(size,size);
    g.rotate(.15*Math.sin(spin));g.translate(0,-28);
    g.globalAlpha=alpha;
    g.beginPath();g.ellipse(0,0,24,6,0,0,tau);
    g.lineWidth=.85;g.strokeStyle='#ffb24c8c';g.stroke();
    for(let i=0;i<3;i++){
      const t=spin+i*tau/3,k=1+.24*Math.sin(t);
      g.save();g.translate(24*Math.cos(t),6*Math.sin(t));g.rotate(.3*Math.sin(t*2));
      g.scale(k,k);glow(at(0,0),12,'#ffa316bc','#ff770256');
      g.beginPath();
      for(let j=0;j<8;j++){
        const angle=j*Math.PI/4,r=j%2?1.7:5;
        g.lineTo(Math.cos(angle)*r,Math.sin(angle)*r*1.2);
      }
      g.closePath();g.fillStyle='#fff3bd';g.fill();g.restore();
    }
    g.restore();
  }

  // Forward journey only. In the 4x preview these cues take 1.43s in total.
  function ramLibrary(){
    const full=geometry,link=anchor,slim=bounds([closedBar]);
    const edge=full.x+full.w,closedX=slim.x+slim.w;
    const compact=W-edge<110;
    const hit=at(edge,full.y+full.h*(compact ? .95 : .48));
    // A narrow screen has almost no runway beside the drawer. Come in from
    // the lower right, through the space just vacated by the Library Spark.
    const entry=at(W+26,compact?Math.min(H-18,hit.y+182):hit.y-Math.min(99,H*.15));
    const stop=at(closedX+2,hit.y);
    const size=clip((W-closedX)/520,.68,1);
    const contact=920,shut=1370,rebound=1930,steady=3650,land=4600,bloom=5260,end=5720;
    let closed=false,rest;
    conceal();flightBusy=true;
    function close(){
      if(closed)return;
      closed=true;
      openDrawer(false);
      drawer.style.removeProperty('clip-path');
      setScene(LIVE);
      rest=at(closedX+clip((anchor.x-closedX)*.25,52,134),
              clip(hit.y+(compact?-82:20),75,H-65));
    }
    function sweep(t){
      const f=.66*t+.34*t*t;
      return at(mix(entry.x,hit.x,f)-(compact?42:0)*Math.sin(Math.PI*t),
                mix(entry.y,hit.y,f)+(compact?15:24)*Math.sin(Math.PI*t));
    }
    function bob(t){
      const a=(1-t)**1.22;
      return at(rest.x+size*30*a*Math.cos(t*tau*1.72),
                rest.y+size*21*a*Math.sin(t*tau*1.72));
    }
    function spin(t){
      const p=bob(t);
      glow(p,41,'#ffbf3e8a','#fc380033',1-t);
      coal(p,t*712,.97+.18*Math.sin(t*tau*2));
      dizzySparks(p,.2+t*.8,size);
    }
    animate(end,time=>{
      if(time<contact){
        // She crosses the dimmed editor with a hotter, straighter trail.
        // Keep every pixel of the Library open until she touches its edge.
        lightbox(full,link,1,1,1-ease(time/155));
        const f=clip((time-108)/(contact-108));
        const head=sweep(f);
        glow(head,75,'#ff5200ee','#ff29005e',.7+f*.3);
        fly(entry,hit,f,time*.25,true,false,sweep);
        coal(head,time*.25,1.1+f*.44);
        return;
      }
      if(time<shut){
        const t=(time-contact)/(shut-contact);
        const drive=t*(1.18-.18*t),w=mix(full.w,slim.w,drive);
        const p=at(full.x+w,hit.y);
        drawer.style.clipPath='inset(0 '+(full.w-w)+'px 0 0)';
        lightbox({...full,w},p,1,1,0,1-.6*t);
        strike(hit,(time-contact)/800,size);
        impactSparks(hit,time-contact,size,compact);
        // Continue the trail beyond the contact point as she shoves the panel in.
        g.save();g.translate(p.x,p.y);g.scale(1.26,.85);
        glow(at(0,0),66,'#ffcc49','#fa360572');
        const flame=clip((hit.x-p.x+24)/100)*97;
        const streak=g.createLinearGradient(0,0,flame,0);
        streak.addColorStop(0,'#fff5ad');streak.addColorStop(.27,'#ff8c24');
        streak.addColorStop(1,'rgba(255,83,3,0)');
        g.fillStyle=streak;g.beginPath();g.moveTo(0,-3);g.lineTo(flame,0);g.lineTo(0,3);g.fill();
        coal(at(0,0),time*.25,1.3);g.restore();
        return;
      }
      close();
      if(time<steady){
        const f=clip((time-shut)/(rebound-shut));
        const recoil=1-.20*Math.cos(f*Math.PI*3)*(1-f)**2;
        closedBar.style.transform='scaleX('+recoil+')';
        const fade=1-ease(f);
        lightbox({...slim,w:slim.w*recoil},stop,fade,1,0,fade);
        strike(hit,(time-contact)/800,size);
        impactSparks(hit,time-contact,size,compact);
        strike(stop,(time-shut)/920,size);
        if(time<rebound){
          const endPoint=bob(0),p=at(mix(stop.x,endPoint.x,1-(1-f)**2),
            mix(stop.y,endPoint.y,ease(f))-size*62*Math.sin(f*Math.PI));
          g.save();g.translate(p.x,p.y);g.rotate(2*Math.PI*ease(f));
          g.scale(.58+.42*ease(f*3),1+.45*(1-ease(f*3)));
          coal(at(0,0),time*.25,1+.48*fade);g.restore();
          dizzySparks(p,f*.2,size);
        }else spin((time-rebound)/(steady-rebound));
        return;
      }
      closedBar.style.removeProperty('transform');
      if(time<land){
        lightbox(geometry,anchor,0,1);
        const t=(time-steady)/(land-steady);
        const arc=u=>at(mix(rest.x,anchor.x,ease(u)),mix(rest.y,anchor.y,ease(u))-60*size*Math.sin(Math.PI*u)**2);
        fly(rest,anchor,t,time*.25,true,false,arc);return;
      }
      // Rest on the dark page before the light spreads out from Ember.
      if(time<bloom){
        const t=(time-land)/(bloom-land);
        lightbox(geometry,anchor,0,1);
        glow(anchor,64,'#ffb03ab9','#ff750035',t);
        coal(anchor,time*.25,1.08+.12*Math.sin(Math.PI*t));
        return;
      }
      const f=(time-bloom)/(end-bloom);
      arriving(geometry,anchor,1-(1-f)**3,f,time*.25);
    },()=>{close();clearMotion();reveal();});
  }
  // Two separate windows keep the notice between the plus buttons dimmed.
  function lightbox(rect,p,amount,dim,link=0,flash=0){
    if(rect.linkEdge){
      // Keep the pointer line outside the parchment when Ember is on the page.
      paint(rect,p,amount,dim,0,flash);
      const start=rect.linkEdge;
      if(link>0){
        g.save();g.globalAlpha=clip(link);g.strokeStyle='#f39b4d';g.lineWidth=1;
        g.beginPath();g.moveTo(start.x,start.y);
        g.lineTo(mix(start.x,destination.x,link),mix(start.y,destination.y,link));g.stroke();
        g.restore();
      }
      if(rect.panelTabs){
        const band=rect.panelTabs;
        const amountLit=ease((amount-.55)/.45);
        g.save();g.globalAlpha=amountLit;
        g.shadowColor='#ff7615';g.shadowBlur=8;g.strokeStyle='#ffab49';g.lineWidth=1.5;
        const half=amountLit*band.w/2;
        g.beginPath();g.moveTo(p.x-half,p.y-5);g.lineTo(p.x-half,p.y);
        g.lineTo(p.x+half,p.y);g.lineTo(p.x+half,p.y-5);g.stroke();
        g.restore();
      }else glow(p,26,'#ad3500dd','#cb370065',amount);
      return;
    }
    if(!rect.tools || rect.tools.length!==2){
      paint(rect,p,amount,dim,link,flash);return;
    }
    const [a,b]=rect.tools;
    const dx=canvas.width/W;
    const mid=Math.round(dx*(a.x+a.w+b.x)/2)/dx;
    const alpha=clip(link);
    for(const box of [a,b]){
      g.save();g.beginPath();
      if(box===a)g.rect(-2,-2,mid+2,H+4);else g.rect(mid,-2,W-mid+2,H+4);
      g.clip();
      paint(box,at(box.x+box.w/2,box.y+box.h),amount,dim,0,flash);
      g.restore();
    }
    if(alpha>0){
      g.save();g.globalAlpha=alpha;g.strokeStyle='#ffae56';g.lineWidth=1;
      for(const box of [a,b]){
        const side=box===a?box.x+box.w:box.x;
        g.beginPath();g.moveTo(side,box.y+box.h*.5);
        g.lineTo(p.x,box.y+box.h*.5);g.lineTo(p.x,p.y);g.stroke();
      }
      g.beginPath();g.moveTo(p.x,p.y);g.lineTo(destination.x,destination.y);g.stroke();g.restore();
    }
  }
  function resting(){
    position();
    if(index===WELCOME){
      welcomeLight(anchor,1,0);
      drift.hidden=reduce.matches;
    }else if(index===LIBRARY)lightbox(geometry,anchor,1,1,1);
    else arriving(geometry,anchor,1,1,0);
    pin.hidden=reduce.matches||index===LIBRARY;
    developer?.mark(dlg,geometry,anchor);
  }

  // Ember catches the edge, tries once, builds tension and finally pulls it free.
  // Geometry comes from the actual collapsed rail and the unscaled Library panel.
  function openDrawer(opened){
    library.classList.toggle('ember-open',opened);
    library.classList.toggle('ember-closed',!opened);
  }
  function clearMotion(){
    closedBar.style.removeProperty('transform');
    drawer.style.removeProperty('clip-path');
    drawer.style.removeProperty('opacity');
    flightBusy=false;
  }
  function tension(box,t){
    const tap=Math.sin(Math.PI*clip(t/360));
    const strain=ease((t-325)/580), pull=.46*tap+strain;
    const jitter=strain*(.5*Math.sin(t*.129)+.55*Math.sin(t*.183));
    const width=box.w+pull*(9+4*strain)+jitter*1.8;
    const edge=at(box.x+width,box.y+box.h*.48);
    const p=at(edge.x+pull*(40+10*strain)+jitter*3,edge.y-pull*8+Math.sin(t*.22)*strain*4);
    closedBar.style.transform='scaleX('+(width/box.w)+')';
    lightbox({...box,w:width},edge,1,1,0,pull*.7);
    // A string of hot light makes the resistance and direction legible.
    g.save();g.shadowBlur=9;g.shadowColor='#ff6500';g.lineCap='round';
    for(const sign of [-1,1]){
      const span=sign*pull*18;
      g.beginPath();g.moveTo(edge.x-1,edge.y+span);
      g.quadraticCurveTo(mix(edge.x,p.x,.3),edge.y+span*.23+jitter*2,p.x,p.y);
      g.strokeStyle='rgba(255,142,27,'+(.5*pull)+')';g.lineWidth=2.3;g.stroke();
    }
    g.beginPath();g.moveTo(edge.x,edge.y);g.lineTo(p.x,p.y);
    g.lineWidth=1.45;g.strokeStyle='#fff7b8';g.stroke();g.restore();
    glow(edge,22,'#ffc259','#ff6b0745',pull);
    for(let j=0;j<18;j++){
      const u=(j*.618+t*.002)%1;
      mote(p.x-(18+j%6*5)*u,p.y+Math.sin(j*17)*u*40,Math.cos(j*17)*.7,3.8-2*u,pull*(1-u));
    }
    coal(p,t,1.02+pull*.46);
    return p;
  }
  function pullLibrary(){
    const old=geometry,start=anchor;
    conceal();flightBusy=true;
    let slim,grip,full,takeoff,cut=false,opened=false;
    const approach=650, catchEnd=930, release=1940, snapEnd=2190, exitEnd=2610, finish=2840;
    function setup(){
      if(cut)return;
      cut=true;openDrawer(false);setScene(LIBRARY);
      slim=bounds([closedBar]);full=bounds([drawer]);
      grip=at(slim.x+slim.w,slim.y+slim.h*.48);
    }
    function unfold(){
      if(opened)return;
      opened=true;
      openDrawer(true);closedBar.style.removeProperty('transform');
    }
    animate(finish,time=>{
      if(time<200){
        const f=time/200;
        lightbox(old,start,1-ease(f),1,1-ease(2*f));coal(start,time,.74+.33*f);return;
      }
      setup();
      if(time<approach){
        lightbox(slim,grip,0,1);
        fly(start,grip,(time-200)/(approach-200),time);return;
      }
      if(time<catchEnd){
        const f=(time-approach)/(catchEnd-approach);
        lightbox(slim,grip,1-(1-f)**3,1,0,Math.sin(Math.PI*f));
        coal(grip,time,1+.22*Math.sin(Math.PI*f));return;
      }
      if(time<release){
        takeoff=tension(slim,time-catchEnd);return;
      }
      unfold();
      const corner=at(full.x+full.w,full.y+full.h*.48);
      const t=clip((time-release)/(snapEnd-release)), extent=mix(slim.w+13,full.w,t*t);
      const startHot=takeoff||grip;
      const p=at(mix(startHot.x,corner.x,t*t),mix(startHot.y,corner.y,t));
      if(time<snapEnd){
        drawer.style.clipPath='inset(0 '+Math.max(0,full.w-extent)+'px 0 0)';
        lightbox({...full,w:extent},p,1,1,0,.92);
        g.save();g.beginPath();g.moveTo(full.x+extent,corner.y);g.lineTo(p.x,p.y);
        g.lineWidth=1.7;g.strokeStyle='#ffe083';g.stroke();g.restore();
        coal(p,time,1.48);return;
      }
      drawer.style.removeProperty('clip-path');
      const f=clip((time-snapEnd)/(exitEnd-snapEnd));
      const rise=Math.min(130,H*.18);
      const beyond=at(W+Math.max(95,W*.19),corner.y-rise*.63);
      lightbox(full,corner,1,1,0,1-ease(f));
      for(let j=0;j<46;j++){
        const u=clip(f*(1.15+(j%8)*.13)),theta=j*2.4;
        mote(corner.x+Math.cos(theta)*(1-(1-u)**2)*(21+j%7*13)+u*29,
          corner.y+Math.sin(theta)*u*(30+j%9*11)+u*u*25,theta,1+j%5,1-u);
      }
      if(f<1){
        const path=v=>at(mix(corner.x,beyond.x,v*(1.08-.08*v)),
          mix(corner.y,beyond.y,v)-rise*.52*Math.sin(Math.PI*v));
        fly(corner,beyond,f,time,true,false,path);
      }else lightbox(full,anchor,1,1,ease((time-exitEnd)/(finish-exitEnd)));
    },()=>{setup();unfold();clearMotion();reveal();});
  }
  // The three header controls share a spotlight. Let Studio populate the
  // real menu so disabled options and project-specific notes stay accurate.
  const saveState=document.getElementById('save-state');
  const saveDisc=document.getElementById('quick-save');
  const saveArrow=document.getElementById('v68-save-options');
  const saveMenu=document.getElementById('v68-save-menu');
  const saveStrip=()=>bounds([saveState,saveDisc,saveArrow],4);
  let menuInTour=false;

  // On short, stacked layouts Ember’s home adds height above the toolbar.
  // If that leaves too little space below the disc, open upwards instead.
  const menuPlacement=new MutationObserver(()=>{
    delete saveMenu.dataset.emberAbove;
    if(saveMenu.hidden||dlg.open||!narrow.matches)return;
    const strip=rect(saveArrow),h=saveMenu.offsetHeight+10;
    if(strip.bottom+h>innerHeight&&strip.top>=h)saveMenu.dataset.emberAbove='';
  });
  menuPlacement.observe(saveMenu,{attributes:true,attributeFilter:['hidden']});

  function releaseSave(){
    if(!menuInTour)return;
    menuInTour=false;
    v68CloseSaveMenu();
    saveMenu.style.removeProperty('clip-path');
    saveMenu.style.removeProperty('--ember-menu-shift');
  }
  function positionSave(){
    const row=saveStrip();
    if(!menuInTour){
      geometry=row;
      const r=rect(saveArrow);
      anchor=at(r.left+r.width/2,row.y+row.h);
      destination=anchor;
      return;
    }
    const width=Math.min(396,W-24);
    note.style.width=width+'px';
    dlg.classList.toggle('ember-slim',width<320);
    note.style.maxHeight=Math.max(100,H-24)+'px';
    const edge=rect(saveArrow).right;
    const shift=clip(edge,saveMenu.offsetWidth+8,W-8)-edge;
    saveMenu.style.setProperty('--ember-menu-shift',-shift+'px');
    const box=bounds([saveState,saveDisc,saveArrow,saveMenu],4);
    box.saveStep={width:Math.max(0,row.x-box.x),height:row.h,
      radius:parseFloat(getComputedStyle(saveMenu).borderBottomRightRadius)||0};
    const gap=24;
    const side=box.x>=width+gap+12;
    const above=!side && box.y>H-box.y-box.h;
    const free=above?box.y:H-box.y-box.h;
    if(!side)note.style.maxHeight=Math.max(96,free-gap-10)+'px';
    const h=note.offsetHeight;
    const x=side?box.x-width-gap:clip(box.x+(box.w-width)/2,12,W-width-12);
    const y=side?clip(box.y+box.h/2-h/2,12,H-h-12):above?box.y-h-gap:box.y+box.h+gap;
    note.style.left=Math.round(x)+'px';note.style.top=Math.round(y)+'px';
    const centre=clip(box.x+box.w*.5,x+15,x+width-15);
    anchor=side?at(box.x,box.y+box.h*.55):at(centre,above?box.y:box.y+box.h);
    destination=side?at(x+width,clip(anchor.y,y+16,y+h-16)):at(centre,above?y+h:y);
    pin.style.left=(anchor.x-3)+'px';pin.style.top=(anchor.y-3)+'px';
    geometry=box;
  }
  function showSaving(){
    const old=geometry,start=anchor;
    let row,tap;
    function aim(){
      if(row)return;
      setScene(SAVING);
      row=geometry;tap=anchor;
    }
    function openMenu(){
      if(menuInTour)return;
      if(saveMenu.hidden)saveArrow.click();
      if(saveMenu.hidden){
        v68SyncSaveMenu();saveMenu.hidden=false;saveArrow.setAttribute('aria-expanded','true');
      }
      menuInTour=true;
      positionSave();
    }
    // Light the strip, pause on the arrow, then unfurl the dropdown
    // before drawing the thread to the Spark. No click reaches Save.
    const launch=185,arrive=launch+695,expand=arrive+895,finish=expand+695;
    conceal();flightBusy=true;
    animate(finish+210,time=>{
      if(time<launch){
        const f=1-ease(time/launch);
        lightbox(old,start,f,1,f);coal(start,time,.76);return;
      }
      aim();
      if(time<arrive){
        const t=(time-launch)/(arrive-launch);
        lightbox(row,tap,0,1);
        fly(start,tap,t,time*.25,false,false,u=>at(
          mix(start.x,tap.x,ease(u))-Math.sin(u*Math.PI)*Math.min(W*.1,62),
          mix(start.y,tap.y,ease(u))+Math.sin(u*Math.PI)*18));
      }else if(time<expand){
        const f=clip((time-arrive)/460),touch=ease((time-expand+255)/255);
        lightbox(row,tap,1-(1-f)**3,1,0,Math.sin(f*Math.PI));
        const p=at(tap.x,tap.y-touch*14);
        glow(p,26,'#ffca78b0','#fa690328',touch);
        coal(p,time,.78+.28*touch);
      }else{
        openMenu();
        const t=clip((time-expand)/(finish-expand)),f=1-(1-t)**3;
        saveMenu.style.clipPath='inset(0 0 '+(100*(1-f))+'% 0)';
        const b={x:mix(row.x,geometry.x,f),y:mix(row.y,geometry.y,f),
          w:mix(row.w,geometry.w,f),h:mix(row.h,geometry.h,f),
          saveStep:{...geometry.saveStep,width:geometry.saveStep.width*f}};
        const p=at(mix(tap.x,anchor.x,ease(t)),mix(tap.y-14,anchor.y,f));
        lightbox(b,p,1,1,ease((t-.84)/.38));coal(p,time,1-.24*t);
      }
    },()=>{
      aim();openMenu();saveMenu.style.removeProperty('clip-path');
      clearMotion();reveal();
    });
  }

  // Borrow the complete App Settings window, including its own controls,
  // listeners and styles. Only Ember animates it while it is in the tour.
  let picker=null;
  function openSettings(){
    if(picker)return;
    const modal=document.getElementById('v57-theme-modal');
    const panel=modal.querySelector('.v57-theme-panel');
    const slot=document.createComment('Studio App Settings');
    const holder=document.createElement('div');
    holder.className='ember-picker';
    // Restore the typography inherited from Studio outside the tour.
    const font=getComputedStyle(modal);
    holder.style.fontFamily=font.fontFamily;
    holder.style.fontSize=font.fontSize;
    holder.style.lineHeight=font.lineHeight;
    modal.before(slot);dlg.insertBefore(modal,pin);
    // Wrapping the panel lets the tour supply the spring animation without
    // also triggering Studio's direct-child modal transition and dimmer.
    panel.before(holder);holder.append(panel);
    const aria=panel.getAttribute('aria-modal');
    panel.removeAttribute('aria-modal');
    cog.click();
    if(modal.hidden){renderThemeChoices();showModal(modal.id);}
    // The wrapper bypasses Studio's direct-child animation cleanup. A
    // previous Settings close can still be holding this panel at opacity 0.
    for(const animation of panel.getAnimations?.()||[]){
      if(animation.id==='v72-modal')animation.cancel();
    }
    picker={holder,panel,modal,slot,aria};
    panel.scrollTop=0;
    if(ro)ro.observe(panel);
    window.addEventListener('click',settingsClick,true);
  }
  function settingsClick(e){
    // Studio normally dismisses Settings on any outside click. Route the
    // Spark's controls before its outside-click listener gets a chance.
    if(!picker)return;
    if(!moving&&picker.panel.contains(e.target)&&!e.target.closest('.modal-x')){
      if(e.target.closest('#export-studio,#import-studio')){
        // A deliberate transfer belongs to Studio. Restore its normal modal
        // and leave the tour before the original button handles the click.
        releaseSettings(true);destroy();
      }
      return;
    }
    e.preventDefault();e.stopImmediatePropagation();
    if(moving)return;
    const b=e.target.closest('button');
    if(b===next||b?.matches('.modal-x'))advance();
    else if(b===back)goBack();
    else if(b===$('.ember-x'))exit();
  }
  function releaseSettings(keepOpen=false){
    cog.classList.remove('ember-struck');
    if(!picker)return;
    window.removeEventListener('click',settingsClick,true);
    const {panel,modal,slot,holder,aria}=picker;
    if(ro)ro.unobserve(panel);
    if(!keepOpen)modal.hidden=true;
    if(aria!==null)panel.setAttribute('aria-modal',aria);
    holder.replaceWith(panel);
    slot.replaceWith(modal);picker=null;
  }
  function positionSettings(){
    const {holder}=picker;
    const side=W>=790||(W>=674&&H<820);
    const gap=side?34:23;
    const width=Math.min(side?W-24-gap-304:W-24,440);
    const card=Math.min(side?W-24-gap-width:W-24,side?374:440);
    dlg.classList.toggle('ember-slim',card<320);
    note.style.width=card+'px';
    note.style.maxHeight=Math.max(90,side?H-28:H*.40)+'px';
    const nh=note.offsetHeight;
    holder.style.width=width+'px';
    const free=Math.max(110,H-28-(side?0:nh+gap));
    holder.classList.toggle('ember-condensed',free<630||width<400);
    holder.classList.toggle('ember-tight',free<510);
    holder.style.setProperty('--picker-height',free+'px');
    const ph=holder.offsetHeight;
    const x=Math.round((W-width-(side?card+gap:0))/2),y=Math.round((H-ph-(side?0:nh+gap))/2);
    const nx=Math.round(side?x+width+gap:(W-card)/2),ny=Math.round(side?(H-nh)/2:y+ph+gap);
    holder.style.left=x+'px';holder.style.top=y+'px';
    note.style.left=nx+'px';note.style.top=ny+'px';
    geometry={x:x-4,y:y-4,w:width+8,h:ph+8,aboveCanvas:true};
    anchor=side?at(x+width+4,H/2):at(W/2,y+ph+4);
    destination=side?at(nx,H/2):at(W/2,ny);
    pin.style.left=(anchor.x-3)+'px';pin.style.top=(anchor.y-3)+'px';
  }
  // Ember winds up in a widening spiral, checks her momentum, then hits
  // the centre of the cog. The impact, not the Spark, opens App Theme.
  function punchSettings(){
    const old=geometry,origin=anchor;
    const leave=180,wind=leave+700,brace=wind+2190,punch=brace+230,impact=punch+380;
    const settle=impact+1160;
    let box,hit,centre,radius,side,struck=false;
    function approach(){
      if(box)return;
      setScene(SETTINGS);
      box=geometry;hit=at(box.x+box.w/2,box.y+box.h/2);
      side=hit.x>W/2?-1:1;
      radius=Math.min(58,W*.136,H*.126);
      centre=at(hit.x+side*radius*1.38,hit.y+radius*1.32);
    }
    function spin(t){
      const angle=-Math.PI/4+tau*1.5*(t*.6+t*t*.4),r=radius*(.72+.34*t);
      return at(centre.x-side*r*Math.cos(angle),centre.y+r*Math.sin(angle));
    }
    function land(){
      if(struck)return;
      struck=true;
      if(!reduce.matches)cog.classList.add('ember-struck');
      openSettings();position();
    }
    conceal();flightBusy=true;
    animate(settle+360,elapsed=>{
      if(elapsed<leave){
        const f=ease(elapsed/leave);
        lightbox(old,origin,1-f,1,1-f);coal(origin,elapsed,.8);return;
      }
      approach();
      if(elapsed<impact){
        lightbox(box,hit,ease((elapsed-leave)/650),1);
        const start=spin(0),end=spin(1);
        if(elapsed<wind){
          const t=(elapsed-leave)/(wind-leave);
          fly(origin,start,t,elapsed,false,false,u=>at(
            mix(origin.x,start.x,ease(u))+side*36*Math.sin(Math.PI*u),
            mix(origin.y,start.y,ease(u))));
        }else if(elapsed<brace){
          const t=(elapsed-wind)/(brace-wind);
          fly(start,end,t,elapsed,false,false,spin);
          glow(spin(t),32,'#ffd868aa','#ff571733',t);
        }else if(elapsed<punch){
          coal(end,elapsed,1.22);glow(end,40,'#ffdc9caa','#ff531333');
        }else{
          const f=(elapsed-punch)/(impact-punch);
          fly(end,hit,f,elapsed,false,false,u=>at(mix(end.x,hit.x,u*u),mix(end.y,hit.y,u*u)));
        }
        return;
      }
      land();
      const age=elapsed-impact, t=clip(age/(settle-impact));
      // Spring the window out of the cog, then give it a beat to settle.
      const a=clip((t-.08)/.92),bounce=W<510?.77:1.58;
      const spring=1+(a-1)**2*((1+bounce)*(a-1)+bounce);
      if(picker){
        const h=picker.holder;
        const dx=(hit.x-geometry.x-geometry.w/2)*(1-spring);
        const dy=(hit.y-geometry.y-geometry.h/2)*(1-spring);
        h.style.transform='translate('+dx+'px,'+dy+'px) scale('+(0.06+.94*spring)+')';
        h.style.opacity=String(ease(a*3));
      }
      if(t<.32)lightbox(box,hit,1-ease(t/.32),1);
      else lightbox(geometry,anchor,ease((t-.32)/.54),1,ease((t-.82)/.36));
      g.save();g.translate(hit.x,hit.y);g.scale(-side,1);g.rotate(-.68);
      impactSparks(at(0,0),age*1.36,.83,true);
      g.rotate(Math.PI);strike(at(0,0),age/760,.85);g.restore();
      const travel=clip((t-.05)/.93);
      if(travel<1){
        fly(hit,anchor,travel,elapsed,true,false,u=>at(
          mix(hit.x,anchor.x,ease(u))-side*Math.sin(Math.PI*u)*Math.min(90,W*.15),
          mix(hit.y,anchor.y,ease(u))+Math.sin(Math.PI*u)*Math.min(98,H*.12)));
      }else coal(anchor,elapsed,.78);
    },()=>{
      approach();land();
      if(picker){picker.holder.style.removeProperty('transform');picker.holder.style.removeProperty('opacity');}
      cog.classList.remove('ember-struck');clearMotion();reveal();
    });
  }
  function change(i){
    if(moving||i<0||i>HOME)return;
    if(i===SAVING){showSaving();return;}
    if(i===SETTINGS){punchSettings();return;}
    if(i===LIBRARY){pullLibrary();return;}
    if(index===LIBRARY && i===LIVE){ramLibrary();return;}
    const old=geometry,previous=index;
    const returning=previous===LIBRARY;
    const origin=anchor;
    from=returning?at(W+32,H*.32):anchor;
    const hold=returning?265:205;
    const distance=i===HOME?1380:returning?920:
      (i===LIVE||previous===LIVE||i===PAGES||i===SCRIPT||previous===WELCOME)?635:470;
    const bloom=i===HOME?630:355;
    let prepared=false;
    function prepare(){
      if(prepared)return;
      prepared=true;
      if(returning){openDrawer(false);clearMotion();}
      setScene(i);
    }
    conceal();
    animate(hold+distance+bloom,elapsed=>{
      if(elapsed<hold){
        const t=elapsed/hold;
        if(previous===WELCOME){
          welcomeLight(origin,1,elapsed,1-t*.29);
        }else if(returning){
          const width=mix(old.w,rect(closedBar).width,ease(t));
          drawer.style.clipPath='inset(0 '+(old.w-width)+'px 0 0)';
          lightbox({...old,w:width},at(old.x+width,old.y+old.h/2),1,1,0);
        }else{
          lightbox(old,origin,1-ease(t),1,1-ease(t*2));coal(origin,elapsed,.74+.33*t);
        }
      }else{
        prepare();
        const t=(elapsed-hold)/distance;
        if(t<1){
          lightbox(geometry,anchor,0,1);
          if(returning){
            const path=u=>{
              const f=1-(1-u)**1.65;
              return at(mix(from.x,anchor.x,f)-Math.sin(Math.PI*u)*24,
                mix(from.y,anchor.y,f)+Math.min(H*.19,133)*Math.sin(Math.PI*u*1.33)*(1-u**3));
            };
            fly(from,anchor,t,elapsed,true,false,path);
          }else if(i===HOME||previous===WELCOME){
            const turn=previous===WELCOME?1:-1;
            const arc=u=>{
              const f=ease(u),s=Math.sin(f*Math.PI);
              const bend=i===HOME?Math.min(H*.14,103):previous===WELCOME?60:28;
              return at(mix(from.x,anchor.x,f)+turn*s*15,mix(from.y,anchor.y,f)-s*bend);
            };
            fly(from,anchor,t,elapsed*.25,i===HOME,i===HOME,arc);
          }else if(geometry.panelTabs){
            const lift=Math.min(48,.48*anchor.y);
            const hop=u=>at(mix(from.x,anchor.x,ease(u)),mix(from.y,anchor.y,ease(u))-lift*Math.sin(Math.PI*u));
            fly(from,anchor,t,elapsed,false,false,hop);
          }else fly(from,anchor,t,elapsed);
        }else{
          if(index===EXTRAS){geometry=target(index);geometry.tools=toolRects;}
          const phase=(elapsed-hold-distance)/bloom;
          arriving(geometry,anchor,1-Math.pow(1-clip(phase),3),phase,elapsed);
        }
      }
    },()=>{prepare();reveal();});
  }
  // Companion UI is deliberately outside the modal tour. A new hint never
  // opens a dialog, changes a panel, moves focus or scrolls the user's script.
  let developer=null;
  function companionUI(){
    const tips = {
      "search": {
        "name": "SMART SEARCH",
        "label": "Find characters by ability",
        "body": "<p>Looking for a specific ability? Complete the sentence to discover which characters have it.</p>"
      },
      "addall": {
        "name": "ADD ALL",
        "label": "Add a full base script",
        "body": "<p>Click an edition to filter the Library. To load a complete base script, hover over its name and click <strong>Add All</strong>.</p>"
      },
      "lock": {
        "name": "LOCK LIBRARY",
        "label": "Keep the Library open",
        "body": "<p>Click the padlock in the top-right corner to keep the Library open.</p>"
      },
      "pair": {
        "name": "INTERACTIVE PREVIEW",
        "label": "Reorder characters in Preview",
        "body": "<p>Drag characters to reorder them within their section. Hover to edit or remove them.</p>"
      },
      "sort": {
        "name": "SORT SAO",
        "label": "Restore SAO",
        "body": "<p>Click <strong>Sort SAO</strong> to restore the official Script Ability Order.</p>"
      },
      "jinx": {
        "name": "JINXES",
        "label": "Manage Jinxes",
        "body": "<p>Jinxes appear automatically when certain characters share a script. Click the smaller character icon to remove the Jinx.</p>"
      },
      "health": {
        "name": "SCRIPT HEALTH CHECK",
        "label": "Check your script’s health",
        "body": "<p>Identify potential issues and explore your script’s estimated game pace, lethality and more.</p>"
      },
      "symbols": {
        "name": "CHARACTER SYMBOLS",
        "label": "What stars and circles mean",
        "body": "<p>Stars indicate Homebrew Characters and circles indicate Modified Characters. Filled symbols mean they're saved in <strong>My Creations</strong>.</p>"
      },
      "colours": {
        "name": "LINKED COLOURS",
        "label": "Unlink Side Bar and Back Page colours",
        "body": "<p>Click the chain icon to customise your Side Bar and Back Page colours independently.</p>"
      },
      "presets": {
        "name": "DESIGN PRESETS",
        "label": "Save a design Preset",
        "body": "<p>Happy with your design? Save it as a <strong>Preset</strong> to reuse across your other scripts.</p>"
      },
      "header": {
        "name": "HEADER POSITION",
        "label": "Move character type headings",
        "body": "<p>Choose whether your character type headings appear above your characters or within the Side Bar.</p>"
      },
      "slides": {
        "name": "BACK PAGE SLIDES",
        "label": "Arrange Back Page Slides",
        "body": "<p>Click an empty zone to explore seven different Slide types. Mix and match up to five, then drag to rearrange.</p>"
      },
      "travellers": {
        "name": "TRAVELLERS",
        "label": "Travellers on the Back Page",
        "body": "<p>Travellers automatically appear on their own Back Page Slide. You can add up to five per script.</p>"
      },
      "night": {
        "name": "NIGHT ORDER",
        "label": "Change the Night Order",
        "body": "<p>Studio automatically generates your Night Order. Drag characters directly on the Night Sheet to change their waking order.</p>"
      },
      "storage": {
        "name": "LOCAL STORAGE",
        "label": "Where projects are saved",
        "body": "<p>Your projects are saved in this browser. Back up your data through <strong>App Settings</strong> to keep a separate copy.</p>"
      },
      "export": {
        "name": "EXPORT OPTIONS",
        "label": "Choose an export format",
        "body": "<p><strong>JSON</strong> saves your characters and Night Order. A <strong>Project File</strong> is exclusive to Simple Script Studio and keeps your design and layout too.</p>"
      },
      "revisions": {
        "name": "CHARACTER REVISIONS",
        "label": "Save a character revision",
        "body": "<p>Create and switch between different versions of your character. Experiment with new abilities or artwork without losing your original.</p>"
      },
      "unknown": {
        "name": "UNRECOGNISED ABILITIES",
        "label": "Fix unrecognised abilities",
        "body": "<p>Unrecognised abilities can affect your results. Complete your character’s <strong>Keywords</strong> in the <strong>Character Workshop</strong> for a more accurate analysis.</p>"
      }
    };
    // Only the guide's preferences live here. Project data belongs to Studio.
    const storeKey='sss.ember.sparks.v1';
    const valid=k=>Object.prototype.hasOwnProperty.call(tips,k);
    function readState(){
      try {
        const data=JSON.parse(localStorage.getItem(storeKey)||'{}');
        const entries=Object.entries(data.sparks||{}).filter(([id,s])=>valid(id)&&['new','read','retired'].includes(s));
        return {sparks:Object.fromEntries(entries),flags:data.flags&&typeof data.flags==='object'?data.flags:{},enabled:data.enabled!==false};
      } catch(_){return {sparks:{},flags:{},enabled:true};}
    }
    let data=readState(),previewing=false,aimRect=null;
    const persistGuide=()=>{try{localStorage.setItem(storeKey,JSON.stringify(data));}catch(_){/* Session-only when browser storage is unavailable. */}};
    const flag=k=>data.flags[k];
    const setFlag=(k,v)=>{data.flags[k]=v;persistGuide();};
    const health=document.getElementById('sc-run');
    let current='',reading=false,manual=false,expiry=0,idle=0,scheduled=0,flight=0,onRoute=false;
    let pairEdge='',pairFloor=0,galleryActive=false,focusBefore=null;
    let pending=[],earliest=0,groupEnd=0,promptEnd=0,allowAgain=0,peekTimer=0;
    const blocked=()=>galleryActive||dlg.open||!!developer?.isOpen()||!!document.querySelector('.sss-print-capture');
    const arrowIcon='<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M5 2l5 5-5 5"/></svg>';
    const sparkIcon='<svg width="17" height="17" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.1" aria-hidden="true"><path d="m7.5 2 1.6 5.1L14 9l-4.9 1.8L7.5 16l-1.8-5.2L1 9l4.7-1.9Z"/><path d="M14 1v5m-2.5-2.5h5"/></svg>';
    const home=document.createElement('button');
    home.id='ember-home';home.type='button';
    home.setAttribute('aria-label','Ember – tutorial and Sparks');
    home.setAttribute('aria-expanded','false');home.setAttribute('aria-controls','ember-menu');
    home.innerHTML='<span class="em-socket" aria-hidden="true"><i class="em-coal"></i></span><span>Ember</span>'+arrowIcon;
    rail.insertBefore(home,rail.querySelector('.unofficial'));
    const hub=document.createElement('div');
    hub.id='ember-companion';
    hub.innerHTML=`
      <canvas class="em-trail" aria-hidden="true" hidden></canvas>
      <section id="ember-menu" class="em-box" hidden aria-label="Ember">
        <div class="em-label"><span>Ember</span><i></i><button class="em-close" aria-label="Close Ember menu">×</button></div>
        <div class="em-main">
          <p class="em-description">Sparks are quick tips from Ember. Click her when she pulses to read one.</p>
          <div class="em-replays"></div>
          <button id="ember-discovered" aria-controls="ember-list">${sparkIcon}<span>Discovered Sparks</span><span class="em-count">0</span>${arrowIcon}</button>
          <button id="ember-switch" role="switch" aria-checked="true"><span>Show new Sparks</span><span class="em-state">On</span><i aria-hidden="true"></i></button>
        </div>
        <div id="ember-list" hidden>
          <button class="em-back">${arrowIcon}Discovered Sparks</button>
          <p class="em-description">Select a tip to read it. Use <strong>×</strong> to remove it permanently.</p>
          <div class="em-items"></div>
        </div>
      </section>
      <div id="ember-beacon" hidden>
        <button class="em-tip" type="button" aria-controls="ember-spark" aria-expanded="false"><i class="em-coal" aria-hidden="true"></i></button>
        <button class="em-dismiss" type="button" aria-label="Dismiss for now" title="Dismiss for now">×</button>
      </div>
      <section id="ember-spark" class="em-box" aria-labelledby="em-title" hidden>
        <div class="em-label"><span>Ember</span><i></i><button class="em-close" aria-label="Close Spark">×</button></div>
        <h2 id="em-title" tabindex="-1"></h2>
        <div class="em-copy"></div>
        <button id="ember-got-it">Got it ${check}</button>
      </section>
      <span class="em-a11y" role="status" aria-live="polite"></span>`;
    document.body.append(hub);
    const ui=s=>hub.querySelector(s), menu=ui('#ember-menu'),list=ui('#ember-list'),main=ui('.em-main'),
      history=ui('#ember-discovered'),toggle=ui('#ember-switch'),spark=ui('#ember-spark'),
      beacon=ui('#ember-beacon'),tip=ui('.em-tip'),trail=ui('canvas'),ctx=trail.getContext('2d');
    const replays=ui('.em-replays');replays.append(replay);replay.hidden=false;
    const focusOn=element=>element.focus({preventScroll:true});
    const visible=r=>r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight&&r.left<innerWidth&&r.right>0;
    function nest(){
      const r=rect(home.firstElementChild);
      return visible(r)?at(r.left+r.width/2,r.top+r.height/2):at(27,innerHeight-28);
    }
    // A pulse can reveal an item on the current sheet. Switching pages or
    // panels waits for the user to open the Spark, including the first visit.
    const byID=id=>document.getElementById(id);
    const searchRoot=byID('vf-key-filter'),checkRoot=byID('sc-modal'),revs=byID('revision24');
    const modalFor=key=>key==='search'?searchRoot:key==='unknown'?checkRoot:key==='revisions'?revs:null;
    const modalControls={search:'#f6-sentence',unknown:'#sc-coverage .sc-coverage',revisions:'#revision24 h2'};
    const previewKeys=new Set(['pair','symbols','jinx','night','slides','travellers']);
    const goToPage={slides:2,travellers:2,pair:1,symbols:1,jinx:1,header:1};
    const paneNames={health:'script',sort:'script',unknown:'script',header:'layout',colours:'layout',export:'files',presets:'settings'};
    let originModal=null, lastPoint=null, settling=false, candidate=null, stillSince=0, settleBy=0;
    let homeNudge=false,libraryDemo=false,openedEditions=false,navigatingFeature=false;
    let focusTarget=null, fallback=null, replayAfterReturn='';
    const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
    const navigationBusy=()=>typeof v74r6Navigating!=='undefined'&&v74r6Navigating;
    function activeModal(key){
      if(key==='revisions')return revs?.open&&!revs.classList.contains('revLeaving')&&!!revs.querySelector('.revList');
      const el=modalFor(key);
      return !!el&&!el.hidden&&!revs?.open;
    }
    function possible(key){
      if(document.hidden||blocked()||document.body.classList.contains('r4-dragging'))return false;
      if(key===current&&manual&&!originModal)return ready();
      return modalFor(key)?activeModal(key):ready();
    }
    function mount(key){
      const parent=key&&activeModal(key)?modalFor(key):document.body;
      if(hub.parentElement!==parent)parent.append(hub);
    }
    const panelControls={sort:'#sort-sao',health:'#sc-run',unknown:'#sc-run',presets:'#preset-save',
      export:'#export-script',header:'#heading-position-control',colours:'[data-r13-color-link]'};
    function selectControl(key){
      const pane=byID('right-'+paneNames[key]);
      if(pane.hidden)setPanelTab(paneNames[key]);
      if(key==='colours'||key==='header')v57SelectDesignTab('artwork',false);
      focusTarget=Array.from(pane.querySelectorAll(panelControls[key])).find(el=>el.getClientRects().length);
      revealControl(focusTarget);
    }
    // Only scroll controls when the user has asked to see a Spark.
    function revealControl(el){
      if(!el||!el.getClientRects().length)return;
      const r=rect(el),pane=el.closest('.right-pane,.modal,dialog'),b=pane&&rect(pane);
      if(r.top<15||r.bottom>innerHeight-15||r.left<0||r.right>innerWidth||
         (b&&(r.top<b.top+12||r.bottom>b.bottom-12))){
        el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
      }
    }
    function goToFeature(key){
      if(key==='storage'){revealControl(cog);return;}
      if(key==='revisions'){
        if(activeModal(key))return;
        if(state.view!=='homebrew')switchView('homebrew');
        let button=builderRevision();
        if(!button&&state.custom.length){
          const type=state.custom.some(c=>c.creationKind!=='modified')?'homebrew':'modified';
          if(state.creationsTab!==type)switchCreationsTab(type);
          button=builderRevision();
        }
        if(button){
          focusTarget=button;button.classList.add('em-rev-target');
          revealControl(button);
        }
        return;
      }
      if(state.view!=='builder')switchView('builder');
      const desired=key==='night'?(state.previewPage===3?v74ActiveTarget():v74PhysicalTarget(flag('nightPage')===4?4:3)):
        key==='colours'?(state.previewPage===2?2:1):goToPage[key];
      if(desired&&desired!==v74ActiveTarget())setPreviewPage(desired);
      if(paneNames[key])selectControl(key);
      if(key==='search'){
        if(!activeModal(key))byID('vf-filter-button').click();
      }else if(key==='addall'||key==='lock'){
        libraryDemo=true;library.classList.add('em-show-library');
        revealControl(byID(key==='lock'?'library-pin':'edition-open'));
        if(key==='addall'&&byID('edition-menu').hidden){
          openedEditions=true;byID('edition-open').click();
        }
      }
    }
    function builderRevision(){
      return Array.from(document.querySelectorAll('#homebrew-gallery [data-revs="character"]'))
        .find(el=>el.getClientRects().length);
    }
    function releaseFeature(){
      if(libraryDemo){
        const away=!state.libraryPinned&&!library.matches(':hover');
        // Restoring focus to an off-screen edition button would hold a
        // collapsed Library open again via :focus-within.
        if(away&&library.contains(focusBefore))focusBefore=home;
        if((openedEditions||(away&&!library.matches(':focus-within')))&&!byID('edition-menu').hidden)closeEditionMenu();
      }
      library.classList.remove('em-show-library');
      preview.classList.remove('em-lock-visit');
      if(focusTarget)focusTarget.classList.remove('em-rev-target');
      libraryDemo=openedEditions=false;focusTarget=null;
    }
    // Keep the original drawer behaviour. Its opacity runs from zero to one
    // with the opening transition, including when it reverses mid-flight.
    const lockButton=byID('library-pin');
    function lockPoint(){
      const r=rect(lockButton),d=rect(drawer),strip=rect(closedBar);
      const opening=state.libraryPinned?1:d.width?+getComputedStyle(drawer).opacity:0;
      const y=r.height?r.top+r.height/2:strip.top+strip.height/2;
      let x=clip(mix(strip.right,d.right,opening)+21,24,innerWidth-24);
      aimRect=opening>.98?r:strip;
      if(!reduce.matches){
        // Hover and focus change before the first animated frame. Follow the
        // live destination until it is reached, even if rendering starts late.
        const expanded=state.libraryPinned||library.matches(':hover,:focus-within,.em-show-library');
        if(d.width&&opening!==(expanded?1:0))schedule();
        // If the browser skipped several paints, bridge the remaining gap
        // over successive frames. This also handles a mid-transition reversal.
        if(lastPoint&&!beacon.hidden&&Math.abs(x-lastPoint.x)>90){
          x=lastPoint.x+Math.sign(x-lastPoint.x)*90;
          schedule();
        }
      }
      return at(x,clip(y,36,innerHeight-26));
    }
    // Only extend a drawer the user has actually opened. A pointer passing
    // near the folded invitation must still be free to click it there.
    function trackLock(e){
      if(current!=='lock'||manual||state.libraryPinned)return;
      const leaving=e.type==='pointerleave';
      if(!leaving&&!library.classList.contains('em-show-library'))return;
      const d=rect(drawer),r=rect(lockButton);
      const near=(!leaving||!!e.relatedTarget)&&d.width>0&&
        Math.hypot(e.clientX-(d.right+21),e.clientY-(r.top+r.height/2))<=96;
      if(library.classList.contains('em-show-library')!==near){
        library.classList.toggle('em-show-library',near);
        drawerMotion();
      }
    }
    function drawerMotion(){
      if(current!=='lock')return;
      scheduleExpiry();schedule();
    }
    // Keep references to IDs, never the old DOM nodes. Studio rebuilds the
    // paper when a character changes. These hints are local to this session.
    const markers={symbols:'#script-preview .role-origin-symbol',jinx:'#script-preview .jinx-partner-icon'};
    const markerIDs={};
    const identity=node=>node?.closest('[data-drag-role]')?.dataset.dragRole;
    function marker(key){
      const nodes=Array.from(viewport.querySelectorAll(markers[key]));
      return nodes.find(node=>identity(node)===markerIDs[key])||nodes[0];
    }
    function pairGroups(){
      const groups=Array.from(viewport.querySelectorAll('#script-preview [data-preview-team]'))
        .filter(n=>n.querySelectorAll('[data-drag-role]').length>=2);
      return groups.sort((a,b)=>Number(b.dataset.previewTeam===flag('pairTeam'))-Number(a.dataset.previewTeam===flag('pairTeam')));
    }
    const sheetTabs={1:'nav-builder',2:'nav-back',3:'nav-night'};
    function sheetPage(key){return key==='night'?3:goToPage[key];}
    // Pick one real zone for both the invitation and the open card. Add and
    // remove buttons only exist visually on hover, so their geometry is not
    // a reliable indication of what is visible on the Back Page.
    function backSlide(view,allowReveal=false){
      const left=Math.max(0,view.left),right=Math.min(innerWidth,view.right,tabs?.clientWidth?rect(tabs).left:view.right);
      const top=Math.max(0,view.top),bottom=Math.min(innerHeight,view.bottom);
      const zones=Array.from(viewport.querySelectorAll('#back-preview-document [data-back-zone]'),node=>{
        const r=rect(node),x=Math.max(left,r.left),y=Math.max(top,r.top);
        const width=Math.min(right,r.right)-x,height=Math.min(bottom,r.bottom)-y;
        return {node,x,y,width,height,filled:!!node.querySelector('[data-back-item]'),
          distance:Math.abs((r.top+r.bottom-top-bottom)/2)};
      });
      const shown=zones.filter(z=>z.width>=38&&z.height>=38)
        .sort((a,b)=>Math.round(b.height)-Math.round(a.height)||a.distance-b.distance);
      const slide=shown.find(z=>z.filled);
      if(slide)return slide;
      // Reveal a hidden slide once. Subsequent scrolling and the click on
      // Ember must not pull the page away from the user's chosen position.
      if(allowReveal){
        const nearest=zones.filter(z=>z.filled).sort((a,b)=>a.distance-b.distance)[0];
        if(nearest)return nearest;
      }
      return shown[0];
    }
    function paperItem(key,view){
      if(markers[key])return marker(key);
      if(key==='pair')return pairGroups()[0]?.querySelector('[data-drag-role]');
      if(key==='travellers')return viewport.querySelector('#back-preview-document [data-back-item="travellers"]');
      if(key==='slides'){
        const slide=backSlide(view,!lastPoint);
        return slide&&(slide.width<38||slide.height<38)?slide.node:null;
      }
      const root=v74PhysicalDoc(v74ActiveTarget());
      const all=Array.from(root?.querySelectorAll('[data-v74-night-drag]')||[]);
      // Any movable Night Order entry is a valid example.
      return all.find(node=>{
        const r=rect(node);
        return r.width&&r.top>=view.top&&r.bottom<=view.bottom&&r.right>view.left&&r.left<view.right;
      })||all[0];
    }
    let pan=null;
    // Only move Studio's live preview. A wheel, touch or pointer gesture
    // takes precedence, and a visit never fights the reader after landing.
    function revealPaper(key,now){
      if(!previewKeys.has(key)||state.previewPage!==sheetPage(key)||!viewport.clientHeight)return false;
      const b=rect(viewport);
      if(!pan){
        const node=paperItem(key,b);
        if(!node||!node.getClientRects().length)return false;
        const r=rect(node),row=rect(node.closest('[data-drag-role]')||node);
        const top=Math.max(0,b.top),bottom=Math.min(innerHeight,b.bottom);
        const left=Math.max(0,b.left),right=Math.min(innerWidth,b.right,tabs?.clientWidth?rect(tabs).left:b.right);
        const y=row.height<bottom-top-48?row:r;
        const dy=y.top<top+20||y.bottom>bottom-20?(y.top+y.bottom-top-bottom)/2:0;
        const dx=r.left<left+22||r.right>right-45?(r.left+r.right-left-right)/2:0;
        const x0=viewport.scrollLeft,y0=viewport.scrollTop;
        const x1=clip(x0+dx,0,viewport.scrollWidth-viewport.clientWidth);
        const y1=clip(y0+dy,0,viewport.scrollHeight-viewport.clientHeight);
        if(Math.abs(x1-x0)<1&&Math.abs(y1-y0)<1)return false;
        pan={start:now,x0,y0,x1,y1};
      }
      const t=reduce.matches?1:clip((now-pan.start)/310);
      viewport.scrollTo({left:mix(pan.x0,pan.x1,ease(t)),top:mix(pan.y0,pan.y1,ease(t)),behavior:'instant'});
      if(t===1)pan=null;
      return true;
    }
    function interruptPan(){
      if(pan&&current)dismiss();
    }
    for(const type of ['wheel','touchstart','pointerdown'])viewport.addEventListener(type,interruptPan,{passive:true,capture:true});
    function locate(key){
      aimRect=null;
      const w=innerWidth,h=innerHeight;
      const place=(x,y)=>at(clip(x,24,w-24),clip(y,36,h-26));
      const first=(sel,root=document)=>{
        for(const node of (typeof sel==='string'?root.querySelectorAll(sel):sel?[sel]:[])){
          const r=rect(node);
          if(!visible(r)||r.width<1||r.height<1||getComputedStyle(node).visibility==='hidden')continue;
          const scroller=node.closest('#preview-scroll,.right-pane,#details-panel,.sc-modal');
          if(scroller){
            const b=rect(scroller);
            if(r.bottom<=b.top+5||r.top>=b.bottom-5||r.left>=b.right||r.right<=b.left)continue;
          }
          aimRect=r;return r;
        }
        return null;
      };
      const edge=(s,side=-1)=>{
        const r=first(s);
        return r&&place(side<0?r.left-21:r.right+21,(r.top+r.bottom)/2);
      };
      const paper=(s,fallback,root=document)=>{
        if(!root)return null;
        const r=first(s,root)||(fallback&&first(fallback)),b=rect(viewport);
        if(!r||!visible(b))return null;
        // Outline only the visible part of zoomed or clipped paper.
        aimRect={x:Math.max(r.left,b.left),y:Math.max(r.top,b.top),
          width:Math.min(r.right,b.right)-Math.max(r.left,b.left),
          height:Math.min(r.bottom,b.bottom)-Math.max(r.top,b.top)};
        const lo=Math.max(32,b.top+31,r.top),hi=Math.min(h-28,b.bottom-31,r.bottom);
        const y=lo<=hi?(lo+hi)/2:clip((r.top+r.bottom)*.5,Math.max(32,b.top+31),Math.min(h-28,b.bottom-31));
        const x=r.left>b.left+40?r.left-21:Math.min(b.right-20,r.right+21);
        return place(x,y);
      };
      if(activeModal(key)){
        const panel=key==='revisions'?revs:modalFor(key).querySelector('.modal');
        const r=rect(panel);
        const anchor=first(modalControls[key]);
        aimRect=anchor||r;
        return r.left>46?place(r.left-21,anchor?(anchor.top+anchor.bottom)/2:r.top+48):
          place(Math.min(r.right-76,r.left+r.width*.67),r.top+22);
      }
      if(key==='revisions')return edge('#homebrew-gallery [data-revs="character"]')||edge('#nav-homebrew',1);
      if(key==='storage'){const r=rect(cog);aimRect=r;return visible(r)?place(r.left+r.width/2,r.bottom+22):null;}
      if(!builder.getClientRects().length)return null;
      if(previewKeys.has(key)&&state.previewPage!==sheetPage(key))
        return manual?null:edge('#'+sheetTabs[sheetPage(key)],1);
      switch(key){
        case 'lock':return lockPoint();
        case 'addall': {
          const b=first('#edition-open'),d=rect(drawer);
          if(!b||getComputedStyle(drawer).visibility==='hidden'||+getComputedStyle(drawer).opacity<.1||d.right<100)return null;
          return d.right+42<w?place(d.right+21,b.top+b.height/2):place(d.right-17,b.top-17);
        }
        case 'sort':return edge('#sort-sao')||edge('[data-panel-tab="script"]');
        case 'jinx':case 'symbols':{
          const item=marker(key);
          return item?edge(item,1):manual?edge('#nav-builder',1):null;
        }
        case 'colours':return edge('[data-r13-color-link]')||edge('[data-panel-tab="layout"]');
        case 'presets': {
          if(manual&&first('#preset-save'))return edge('#preset-save');
          const b=first('[data-panel-tab="settings"]');return b&&place(b.left+b.width/2,b.bottom+18);
        }
        case 'header':return edge('#heading-position-control')||edge('[data-panel-tab="layout"]');
        case 'slides':{
          const slide=backSlide(rect(viewport));
          if(!slide)return null;
          const {x,y,width,height}=slide;
          aimRect={x,y,width,height};
          return place(x+Math.min(24,width/2),y+height/2);
        }
        case 'travellers':return paper('#back-preview-document [data-back-item="travellers"]','#back-preview-document')||edge('#nav-back',1);
        case 'night':{
          if(state.previewPage!==3)return null;
          const sheet=v74PhysicalDoc(v74ActiveTarget());
          return paper('[data-v74-night-drag]',null,sheet)||paper('#night-preview-document');
        }
        case 'export':return edge('#export-script')||edge('[data-panel-tab="files"]');
      }
      if(key==='health'||key==='unknown'){
        const r=rect(health), panel=rect(document.getElementById('details-panel'));
        if(visible(r)&&r.top>=panel.top-1&&r.bottom<=panel.bottom+1){
          // Use the margin to the left of the action. Leave the button available.
          aimRect=r;return place(r.left-19,r.top+r.height/2);
        }
        const tab=builder.querySelector('[data-panel-tab="script"]');
        if(tab&&visible(rect(tab))){aimRect=rect(tab);return place(aimRect.left-18,aimRect.bottom-12);}
        return null;
      }
      if(key!=='pair')return null;
      const box=rect(viewport);
      for(const section of pairGroups()){
        const r=rect(section),top=Math.max(box.top,r.top,0),bottom=Math.min(box.bottom,r.bottom,h);
        if(bottom-top<25||!visible(r))continue;
        const targets=section.querySelectorAll('[data-drag-role]');
        // Sit on the paper's dark margin, away from hover and drag actions.
        const first=rect(targets[0]),second=rect(targets[1]);
        aimRect=r;pairFloor=Math.min(bottom,Math.max(first.bottom,second.bottom));
        const y=clip(first.bottom,top+13,bottom-13);
        const x=Math.max(box.left,r.left)+Math.min(17,box.width*.026);
        const d=rect(drawer);
        if(library.classList.contains('unpinned')&&d.right>x&&d.top<y&&d.bottom>y&&
            getComputedStyle(drawer).visibility==='visible'&&Number(getComputedStyle(drawer).opacity)>.15){
          if(box.right-d.right<110)return null;
          pairEdge='right';
        }
        // Keep the beacon still when the user leaves a hovering drawer to
        // click it. Otherwise it jumps across the page as the drawer closes.
        if(pairEdge==='right')return place(Math.min(box.right-22,r.right-22),y);
        return place(x,y);
      }
      return manual?paper('#script-preview'):null;
    }
    function halt(){
      cancelAnimationFrame(flight);flight=0;onRoute=false;
      trail.hidden=true;trail.width=trail.height=1;
    }
    // One continuous path for the trip out, replays and all returns, including
    // the ones that start inside a dialog. Re-sample moving targets instead of
    // drawing to one coordinate and then placing the button at another.
    function travel(a,readTarget,homeward,shrug,done){
      halt();
      let b=readTarget();
      if(reduce.matches||!ctx||!a||!b||distance(a,b)<1){done(b);return;}
      onRoute=true;
      home.classList.remove('em-alert');
      home.classList.add('em-away');
      const w=innerWidth,h=innerHeight,dist=distance(a,b);
      const d=Math.min(devicePixelRatio||1,1.6,Math.sqrt(3900000/(w*h)));
      trail.width=Math.round(w*d);trail.height=Math.round(h*d);
      trail.hidden=false;
      ctx.setTransform(d,0,0,d,0,0);
      const wait=shrug?205:0,duration=2*clip(182+dist*.13,212,395);
      const lift=Math.min(105,dist*.21,Math.min(a.y,b.y)*.73);
      function path(t){
        const f=homeward?t*t*(2-t):1-(1-t)**2;
        return at(mix(a.x,b.x,f),mix(a.y,b.y,f)-lift*Math.sin(Math.PI*f));
      }
      let previous=performance.now(),time=0;
      function draw(now){
        time+=clip(now-previous,0,60);
        const u=clip((time-wait)/duration);
        const target=readTarget();
        if(!target){halt();done(null);return;}
        // Keep the last part of the arc smooth on scroll, zoom and resize.
        const k=1-Math.exp(-Math.max(0,now-previous)/50);
        previous=now;
        b=distance(b,target)<1?target:at(mix(b.x,target.x,k),mix(b.y,target.y,k));
        const landed=u===1&&distance(b,target)<1;
        if(landed)b=target;
        ctx.clearRect(0,0,w,h);
        const p=lastPoint=path(u);
        if(time>=wait){
          let prev=p;
          for(let i=1;i<30;i++){
            const k=i/30,lag=u-k*.24;
            if(lag<0)break;
            const q=path(lag),alpha=(1-k)**2;
            ctx.lineCap='round';
            ctx.beginPath();ctx.moveTo(prev.x,prev.y);ctx.lineTo(q.x,q.y);
            ctx.lineWidth=1+4*alpha;ctx.strokeStyle='rgba(255,91,7,'+.34*alpha+')';ctx.stroke();
            ctx.lineWidth=.5+alpha;ctx.strokeStyle='rgba(255,198,83,'+.9*alpha+')';ctx.stroke();
            if(i%3===0){
              ctx.fillStyle='rgba(255,164,54,'+(1-k)+')';
              ctx.fillRect(q.x+8*k*Math.sin(i*4),q.y+k*(14*Math.cos(i*3)-5),2,1.6);
            }
            prev=q;
          }
        }
        const power=shrug?1-.65*ease(time/75)+.65*ease(u*3):1;
        ctx.save();ctx.translate(p.x,p.y);ctx.scale(power,power);
        const light=ctx.createRadialGradient(0,0,0,0,0,34);
        light.addColorStop(0,'#fffaaf');light.addColorStop(.18,'#ff8311e8');
        light.addColorStop(.43,'#ff4f0055');light.addColorStop(1,'#fc410000');
        ctx.fillStyle=light;ctx.fillRect(-34,-34,68,68);
        ctx.fillStyle='#fffbe2';ctx.rotate(.47);ctx.fillRect(-2,-4,4,8);ctx.restore();
        if(landed){halt();done(p);}else flight=requestAnimationFrame(draw);
      }
      // Draw the first frame in the same paint as the socket handoff.
      draw(previous);
    }
    function fit(box,x,y){
      box.style.left=Math.round(clip(x,9,innerWidth-box.offsetWidth-9))+'px';
      box.style.top=Math.round(clip(y,9,innerHeight-box.offsetHeight-9))+'px';
    }
    function positionMenu(){
      const r=rect(home);
      const side=r.right+menu.offsetWidth+24<=innerWidth;
      fit(menu,side?r.right+16:r.left,side?r.bottom-menu.offsetHeight:r.bottom+7);
    }
    function positionTip(p){
      developer?.mark(hub,aimRect,p);
      beacon.style.left=Math.round(p.x-18)+'px';
      beacon.style.top=Math.round(p.y-18)+'px';
      beacon.classList.toggle('em-flip',p.x>innerWidth-43||current==='health'&&p.x>innerWidth*.5);
      if(!reading)return;
      const w=spark.offsetWidth,h=spark.offsetHeight;
      if(current==='pair'&&!beacon.hidden&&pairFloor-p.y<54&&pairFloor+18+h<innerHeight-8){
        fit(spark,p.x>w+24?p.x-w+22:p.x-22,Math.max(pairFloor+16,p.y+29));
        return;
      }
      if(current==='slides'){
        // Leave the centre of the slide visible. On a narrow layout keep
        // the card close to Ember even when the slide itself is very tall.
        if(p.x>=w+41){fit(spark,p.x-w-32,p.y-h/2);return;}
        if(p.y>=h+41){fit(spark,p.x-w+24,p.y-h-32);return;}
        if(p.y+h+41<=innerHeight){fit(spark,p.x-w+24,p.y+32);return;}
      }
      if(markers[current]){
        // Keep the glyph and its name visible, even in the right-hand column.
        if(p.x+w+41<=innerWidth)fit(spark,p.x+32,p.y-h/2);
        else fit(spark,p.x-w/2,p.y+h+48<innerHeight?p.y+37:p.y-h-37);
        return;
      }
      const left=p.x-w-32, right=p.x+32;
      if(right+w<innerWidth-8||left>8){
        const onLeft=left>8&&(p.x>innerWidth/2||right+w>innerWidth-8);
        fit(spark,onLeft?left:right,p.y-h/2);
      }else fit(spark,(innerWidth-w)/2,p.y+h+45<=innerHeight?p.y+31:p.y-h-31);
    }
    function closeMenu(restore=false){
      menu.hidden=true;
      home.setAttribute('aria-expanded','false');
      if(restore)focusOn(home);
      schedule();
    }
    const count=ui('.em-count'),items=ui('.em-items');
    const historyKeys=()=>Object.keys(data.sparks).reverse().filter(k=>valid(k)&&data.sparks[k]!=='retired');
    const isUnread=id=>data.sparks[id]==='new';
    const ackRetires=new Set(['storage','travellers','export']);
    function badges(){
      const total=historyKeys().filter(isUnread).length;
      count.textContent=String(total);
      history.setAttribute('aria-label','Discovered Sparks, '+total+' unread');
      home.classList.toggle('em-unread',total>0);
      home.setAttribute('aria-label','Ember – tutorial and Sparks'+(total?', '+total+' unread':''));
      toggle.setAttribute('aria-checked',String(data.enabled));
      ui('.em-state').textContent=data.enabled?'On':'Off';
    }
    function pulse(){
      if(!data.enabled||blocked()||!menu.hidden)return;
      if(current||onRoute){homeNudge=true;return;}
      home.classList.remove('em-alert');
      void home.offsetWidth;
      home.classList.add('em-alert');
      clearTimeout(peekTimer);peekTimer=setTimeout(()=>home.classList.remove('em-alert'),1920);
    }
    function drawList(){
      const keys=historyKeys();
      items.textContent='';
      if(!keys.length){
        const empty=document.createElement('p');
        empty.className='em-empty';empty.textContent='New tips will appear here as you use Studio.';
        items.append(empty);
      }
      keys.forEach(key=>{
        const entry=tips[key],row=document.createElement('div');
        row.className='em-row'+(isUnread(key)?' em-new':'');
        const read=document.createElement('button'),remove=document.createElement('button');
        read.type=remove.type='button';read.dataset.sparkKey=key;
        read.innerHTML='<i aria-hidden="true"></i><span></span>';
        read.querySelector('span').textContent=entry.label;
        read.setAttribute('aria-label',(isUnread(key)?'Unread tip, ':'Tip, ')+entry.label);
        read.onclick=()=>{
          closeMenu();homeNudge=false;pending=[];
          if(onRoute){replayAfterReturn=key;return;}
          appear(key,true);
        };
        remove.className='em-forget';remove.textContent='×';
        remove.title='Permanently dismiss “'+entry.label+'”';
        remove.setAttribute('aria-label',remove.title);
        remove.onclick=()=>retire(key);
        row.append(read,remove);items.append(row);
      });
    }
    function refreshList(){
      badges();
      if(menu.hidden||list.hidden)return;
      const y=items.scrollTop,active=document.activeElement,action=active.closest('.em-row');
      const i=Array.from(items.children).indexOf(action);
      drawList();items.scrollTop=y;
      if(i>=0){
        const row=items.children[Math.min(i,items.children.length-1)];
        focusOn(row?.querySelector(active.matches('.em-forget')?'.em-forget':'[data-spark-key]')||ui('.em-back'));
      }
      positionMenu();
    }
    function retire(key){
      if(!valid(key)||data.sparks[key]==='retired')return;
      data.sparks[key]='retired';persistGuide();
      pending=pending.filter(id=>id!==key);
      if(current===key)dismiss();
      if(replayAfterReturn===key)replayAfterReturn='';
      refreshList();schedule();
    }
    function restoreFocus(){
      const el=focusBefore;
      focusBefore=null;
      if(el?.isConnected&&!hub.contains(el)&&el.getClientRects().length)focusOn(el);
      else focusOn(home);
    }
    function rest(){
      lastPoint=null;home.classList.remove('em-away');mount(null);
      if(replayAfterReturn){
        const key=replayAfterReturn;replayAfterReturn='';
        if(data.sparks[key]!=='retired'&&menu.hidden&&!blocked())appear(key,true);
      }
      if(homeNudge&&!current&&!pending.length&&menu.hidden&&historyKeys().some(isUnread))pulse();
      homeNudge=false;schedule();
    }
    function clear(){
      clearTimeout(expiry);
      current='';manual=false;reading=false;settling=false;originModal=null;pan=null;
      beacon.hidden=spark.hidden=true;
      tip.setAttribute('aria-expanded','false');
      ui('.em-a11y').textContent='';
      releaseFeature();
      previewing=false;developer?.unmark();
    }
    // Instant cleanup is reserved for print and full-window scene changes.
    function stop(){
      homeNudge=false;home.classList.remove('em-alert');
      replayAfterReturn='';clear();halt();rest();
    }
    function dismiss(shrug=false,restore=false){
      if(!current)return;
      const from=lastPoint;
      clear();if(restore)restoreFocus();
      if(!from){halt();rest();return;}
      // Keep the trail visible above a live dialog, even when its contents
      // are replaced halfway through the animation.
      if(!hub.isConnected||!activeModalForHub())mount(null);
      travel(from,()=>{
        if(hub.parentElement!==document.body&&!activeModalForHub())mount(null);
        return nest();
      },true,shrug,rest);
    }
    function activeModalForHub(){
      const parent=hub.parentElement;
      if(!hub.isConnected||!parent)return false;
      return parent===document.body|| (parent===revs?activeModal('revisions'):!parent.hidden);
    }
    function scheduleExpiry(){
      clearTimeout(expiry);
      if(!current||reading||beacon.hidden)return;
      expiry=setTimeout(()=>{
        if(beacon.matches(':hover')||beacon.contains(document.activeElement)||document.hidden)scheduleExpiry();
        else dismiss();
      },15000);
    }
    function showSpark(){
      if(!current||!lastPoint||beacon.hidden)return;
      clearTimeout(expiry);
      const item=tips[current];
      if(!manual&&!hub.contains(document.activeElement))focusBefore=document.activeElement;
      reading=true;
      if(!previewing){data.sparks[current]='read';persistGuide();badges();}
      tip.setAttribute('aria-expanded','true');
      ui('#em-title').textContent=item.name;
      ui('.em-copy').innerHTML=item.body;
      spark.hidden=false;
      positionTip(lastPoint);
      focusOn(ui('#ember-got-it'));
    }
    function destinationOf(key){
      if(fallback)return fallback;
      const p=locate(key);
      if(p||!manual||!settling)return p;
      // The current script might no longer contain the referenced role.
      // Use the closest real control in this view. Never create example data.
      const nearby={pair:'nav-builder',symbols:'nav-builder',jinx:'nav-builder',
        slides:'nav-back',travellers:'nav-back',night:'nav-night',revisions:'nav-homebrew',
        storage:'v57-app-settings',search:'vf-filter-button',lock:'library-pin',addall:'edition-open'};
      const el=byID(nearby[key])||document.querySelector('[data-panel-tab="'+paneNames[key]+'"]');
      if(!el||!visible(rect(el)))return null;
      const r=rect(el);aimRect=r;
      return at(clip(r.right+21,24,innerWidth-24),clip(r.top+r.height/2,35,innerHeight-26));
    }
    function appear(key,fromMenu=false,fromBeacon=false){
      if(key==='lock'&&!fromMenu)preview.classList.add('em-lock-visit');
      // The edition picker belongs to the user. Hold its drawer through the
      // flight and the handoff to Ember, even as focus leaves the Library.
      if(key==='addall'&&!fromMenu){
        if(byID('edition-menu').hidden)return;
        libraryDemo=true;library.classList.add('em-show-library');
      }
      if(onRoute)halt();
      pan=null;fallback=null;pairEdge='';current=key;manual=fromMenu;
      if(!fromBeacon)focusBefore=manual?home:document.activeElement;
      if(fromBeacon&&activeModal(key)){
        // Stay inside the open dialog, even if the user scrolled while
        // deciding whether to read the tip. Never start another check.
        focusTarget=document.querySelector(modalControls[key]);
        revealControl(focusTarget);
      }else if(manual){
        navigatingFeature=true;
        try{goToFeature(key);}finally{navigatingFeature=false;}
      }
      originModal=activeModal(key)?modalFor(key):null;
      if(originModal&&manual&&!fromBeacon)focusBefore=document.activeElement;
      tip.setAttribute('aria-label','Open Spark – '+tips[key].label);
      settling=true;candidate=null;stillSince=0;settleBy=performance.now()+2100;
      schedule();
    }
    function approach(key){
      settling=false;beacon.hidden=true;mount(key);
      developer?.mark(hub,aimRect,fallback||candidate);
      const takeoff=lastPoint||nest();
      const target=()=>{
        if(current!==key||!possible(key))return null;
        return destinationOf(key);
      };
      function land(point){
        if(current!==key)return;
        if(!point){dismiss();return;}
        lastPoint=point;
        home.classList.remove('em-alert');home.classList.add('em-away');
        positionTip(point);beacon.hidden=false;
        if(manual)showSpark();
        else{
          ui('.em-a11y').textContent='New Spark available. '+tips[key].label+'.';
          scheduleExpiry();
        }
      }
      travel(takeoff,target,false,false,land);
    }
    function settle(key){
      const now=performance.now();
      // Wait for Studio's animated page navigation and zoom to finish. Check
      // consecutive frames too, since dialogs and panels have independent motion.
      const waiting=navigationBusy()&&(previewKeys.has(key)||manual);
      if(waiting&&now<settleBy){candidate=null;schedule();return;}
      if(now<settleBy&&revealPaper(key,now)){candidate=null;schedule();return;}
      if(manual&&!candidate){
        if(paneNames[key]&&!originModal)selectControl(key);
        else if(focusTarget)revealControl(focusTarget);
      }
      let p=locate(key);
      // When clicked at the strip, ride the drawer out before opening the card.
      if(key==='lock'&&p&&!beacon.hidden){lastPoint=p;positionTip(p);}
      if(libraryDemo&&+getComputedStyle(drawer).opacity<.98)p=null;
      if(p&&(!candidate||distance(p,candidate)>.7)){
        candidate=p;stillSince=now;
      }
      if(!p)candidate=null;
      if(now<settleBy&&(!p||(!reduce.matches&&now-stillSince<75))){schedule();return;}
      if(!p){
        if(!manual){homeNudge=true;dismiss();return;}
        // The current script may have changed since discovery.
        p=destinationOf(key);
        // Last resort for a hidden mobile workspace: keep the chosen tip
        // usable with a visible Ember immediately above the menu.
        const n=nest();
        p=p||at(n.x,clip(n.y+(n.y>innerHeight/2?-58:58),35,innerHeight-25));
        fallback=p;
      }
      approach(key);
    }
    function updateVisit(){
      if(!current)return;
      if(current==='addall'&&byID('edition-menu').hidden){dismiss();return;}
      const leftPage=!manual&&((current==='slides'&&state.previewPage!==2)||(current==='night'&&state.previewPage!==3));
      if(leftPage||!possible(current)||(!settling&&(!hub.isConnected||!activeModalForHub()))){
        dismiss();return;
      }
      if(settling){settle(current);return;}
      if(onRoute)return;
      const p=destinationOf(current);
      if(!p){dismiss();return;}
      // Keep the target attached during small scroll updates. A page switch
      // ends a visit, instead of teleporting the light to a different feature.
      if(navigationBusy()&&previewKeys.has(current)){dismiss();return;}
      if(current!=='lock'&&lastPoint&&distance(p,lastPoint)>65){
        const wasReading=reading;
        beacon.hidden=true;if(wasReading)spark.hidden=true;
        clearTimeout(expiry);
        travel(lastPoint,()=>destinationOf(current),false,false,point=>{
          if(!point){dismiss();return;}
          lastPoint=point;beacon.hidden=false;
          if(wasReading)spark.hidden=false;else scheduleExpiry();
          positionTip(point);
        });
        return;
      }
      lastPoint=p;positionTip(p);
    }
    // Group discoveries from one edit into one visit. All the other tips
    // remain available in the list without forming a chain of interruptions.
    const priority={search:12,revisions:12,unknown:12,storage:10,health:9,travellers:8,addall:7,lock:6,pair:5};
    function offer(key){
      if(!valid(key)||blocked()||data.sparks[key])return;
      if(markers[key])markerIDs[key]=identity(viewport.querySelector(markers[key]));
      if(key==='night')data.flags.nightPage=v74ActiveTarget();
      data.sparks[key]='new';persistGuide();refreshList();
      if(!data.enabled||!menu.hidden)return;
      const now=Date.now();
      if(!pending.length)groupEnd=now+180;
      pending.push(key);
      earliest=modalFor(key)?now:Math.min(groupEnd,now+125);
      promptEnd=now+7500;
      schedule();
    }
    function update(){
      scheduled=0;
      if(!menu.hidden){positionMenu();return;}
      if(blocked()||document.hidden)return;
      updateVisit();
      if(!data.enabled||!pending.length)return;
      const now=Date.now();
      if(now<earliest){clearTimeout(idle);idle=setTimeout(schedule,earliest-now+1);return;}
      pending=pending.filter(isUnread).sort((a,b)=>(priority[b]||0)-(priority[a]||0));
      if(!pending.length)return;
      const key=pending.find(possible);
      if(!key){
        if(now>=promptEnd){pending=[];pulse();return;}
        clearTimeout(idle);idle=setTimeout(schedule,300);return;
      }
      if(onRoute&&!current)return; // rest() resumes the queue
      const direct=!!modalFor(key)||key==='slides'||key==='night'||key==='lock';
      if(direct&&current&&!manual&&!reading){
        dismiss();return; // the new hint launches once Ember has come home
      }
      pending=[];
      if(current||(!direct&&now<allowAgain)){pulse();return;}
      allowAgain=now+4000;
      appear(key);
    }
    function schedule(){if(!scheduled)scheduled=requestAnimationFrame(update);}
    function menuView(showList){
      main.hidden=showList;list.hidden=!showList;
      if(showList){drawList();items.scrollTop=0;}
      else for(const button of replays.querySelectorAll('[data-tour]'))button.hidden=!flag('visited-'+button.dataset.tour);
      positionMenu();focusOn(showList?ui('.em-back'):replay);
    }
    home.onclick=()=>{
      cancelStartup();
      if(!menu.hidden){closeMenu(true);return;}
      pending=[];homeNudge=false;replayAfterReturn='';home.classList.remove('em-alert');
      if(current)dismiss();
      menu.hidden=false;home.setAttribute('aria-expanded','true');
      menuView(false);
    };
    ui('#ember-menu .em-close').onclick=()=>closeMenu(true);
    history.onclick=()=>menuView(true);
    ui('.em-back').onclick=()=>{menuView(false);focusOn(history);};
    toggle.onclick=()=>{
      data.enabled=!data.enabled;persistGuide();badges();
      if(!data.enabled){pending=[];homeNudge=false;if(current)dismiss();home.classList.remove('em-alert');}
    };
    tip.onclick=()=>{
      if(reading){dismiss(false,true);return;}
      if(!current||settling||onRoute||beacon.hidden)return;
      // Keep the light at its invitation point until the requested view is
      // ready. Reuse replay navigation and fly from there to the real control.
      if(current==='lock'||paneNames[current]||previewKeys.has(current)||originModal){
        clearTimeout(expiry);
        appear(current,true,true);
      }else showSpark();
    };
    ui('.em-dismiss').onclick=e=>dismiss(true,!e.detail);
    ui('#ember-got-it').onclick=()=>{
      const key=current,preview=previewing;dismiss(false,true);if(!preview&&ackRetires.has(key))retire(key);
    };
    ui('#ember-spark .em-close').onclick=()=>dismiss(false,true);
    // Prevent Studio's outside-click listeners from closing the edition
    // picker or the native controls when interacting with Ember.
    hub.addEventListener('click',e=>e.stopPropagation());
    hub.addEventListener('pointerdown',e=>e.stopPropagation());
    function outsideAction(e){
      if(navigatingFeature||home.contains(e.target)||hub.contains(e.target))return;
      // A new gesture ends the previous invitation, including a flight or
      // a pending reveal. Keep its unread entry. Any discovery caused by
      // this gesture can take off as soon as the return flight is complete.
      if(e.type==='pointerdown'||e.type==='click'){
        pending=[];replayAfterReturn='';
      }
      allowAgain=0;homeNudge=false;home.classList.remove('em-alert');
      if(!menu.hidden)closeMenu();
      if(!current)return;
      // Let Studio handle the actual edition selection or menu toggle.
      if(current==='addall'&&byID('edition-picker').contains(e.target))openedEditions=false;
      dismiss();
    }
    window.addEventListener('pointerdown',outsideAction,true);
    // Keyboard and assistive activations have no preceding pointer press.
    window.addEventListener('click',e=>{if(!e.detail)outsideAction(e);},true);
    for(const type of ['input','change'])window.addEventListener(type,outsideAction,true);
    window.addEventListener('keydown',e=>{
      if(e.key!=='Escape'||blocked())return;
      if(!menu.hidden)closeMenu(true);
      else if(current&&(reading||hub.contains(document.activeElement)))dismiss(true,true);
      else if(current){dismiss(true);return;}
      else return;
      e.preventDefault();e.stopImmediatePropagation();
    },true);
    hub.addEventListener('focusout',()=>{
      setTimeout(()=>{if(!menu.hidden&&!hub.contains(document.activeElement)&&document.activeElement!==home)closeMenu();},0);
    });
    function gallery(kind,force=false){
      if(blocked()||!window.EmberGalleries||!ready())return;
      const target=byID(kind==='projects'?'projects-view':'homebrew-view');
      if(!target.classList.contains('active-view'))return;
      const seen='visited-'+kind;
      if(!force&&flag(seen))return;
      if(!force&&!data.enabled){setFlag(seen,true);return;}
      closeMenu();stop();pending=[];galleryActive=true;
      const done=()=>{developer?.unmark();galleryActive=false;schedule();};
      try{
        if(window.EmberGalleries.start(kind,done,(layer,target,p)=>developer?.mark(layer,target,p))===false){done();return;}
        setFlag(seen,true);
      }catch(err){done();console.error('Could not open Ember tour',err);}
    }
    for(const [kind,id,name] of [['creations','nav-homebrew','My Creations'],['projects','my-projects','My Projects']]){
      const nav=byID(id),button=document.createElement('button');
      button.type='button';button.dataset.tour=kind;button.hidden=true;
      button.innerHTML=replay.querySelector('svg').outerHTML+'Replay '+name;
      replays.append(button);
      let replaying=false;
      nav.addEventListener('click',()=>{
        cancelStartup();
        const force=replaying;
        requestAnimationFrame(()=>gallery(kind,force));
      });
      button.onclick=()=>{
        stop();closeMenu(true);
        replaying=true;nav.click();replaying=false;
      };
    }
    badges();
    window.addEventListener('storage',e=>{
      if(e.key===homeKey)homeAcknowledged=e.newValue==='seen';
      if(e.key!==storeKey||!e.newValue)return;
      data=readState();
      if(!Object.keys(data.sparks).length&&!Object.keys(data.flags).length)resetTriggers?.();
      developer?.refresh();
      if(current&&(!data.enabled||data.sparks[current]==='retired'))dismiss();
      refreshList();schedule();
    });
    const surfaces=new MutationObserver(schedule);
    for(const el of document.querySelectorAll('dialog,.modal-backdrop,#builder-view,#library-rail,#details-panel,.right-pane,#custom-view,#edition-menu,#v72-modal-dimmer,body')){
      surfaces.observe(el,{attributes:true,attributeFilter:['open','hidden','class']});
    }
    if(revs)surfaces.observe(revs,{attributes:true,attributeFilter:['open','class'],childList:true});
    if(window.ResizeObserver){
      const observer=new ResizeObserver(schedule);
      for(const node of [home,viewport,health,menu,spark])observer.observe(node);
    }
    document.addEventListener('scroll',schedule,true);
    document.addEventListener('visibilitychange',schedule);
    // A hover/focus change can precede transitionrun by a frame. Start
    // tracking at the gesture itself, including every reversal.
    for(const type of ['pointerenter','pointerleave','focusin','focusout'])
      library.addEventListener(type,drawerMotion);
    drawer.addEventListener('transitionrun',e=>{
      if(e.target===drawer&&e.propertyName==='opacity')drawerMotion();
    });
    drawer.addEventListener('transitionend',schedule);
    library.addEventListener('pointerleave',trackLock);
    window.addEventListener('pointermove',trackLock,{capture:true,passive:true});
    document.documentElement.addEventListener('pointerleave',trackLock);
    library.addEventListener('pointerleave',schedule);
    window.addEventListener('resize',schedule);
    window.addEventListener('beforeprint',()=>{stop();closeMenu();});
    const resetTriggers=window.installEmberEvents?.({offer,retire,blocked:()=>blocked()||previewing,flag,setFlag,
      canOfferStorage:()=>!current&&!onRoute&&!pending.length&&menu.hidden&&ready()&&Date.now()>=allowAgain&&!document.hidden});
    return {
      home,nest,schedule,ready,
      start(){pending=[];stop();closeMenu(true);},
      entries:()=>Object.entries(tips).map(([key,t])=>({key,name:t.name,label:t.label,status:data.sparks[key]||'unseen'})),
      context:()=>({view:state.view,page:state.previewPage,tips:data.enabled,homeSeen:homeAcknowledged,
        creations:!!flag('visited-creations'),projects:!!flag('visited-projects')}),
      preview(key){
        if(!valid(key)||!ready())return;
        this.start();previewing=true;appear(key,true);
      },
      async reset(){
        // Reset Ember has its own discard confirmation. Scope that decision
        // to this exact draft without changing the normal New Project prompt.
        const draft={revision:changeRevision,id:state.projectId};
        try{
          const fresh=await v68ReplaceProject('resetting Ember',
            ()=>initialiseBlankProject({askForName:false}),draft);
          if(!fresh){announce('Studio is busy. Try Reset Ember again in a moment.',4000,'warning');return;}
        }catch(error){
          console.error('Ember reset failed',error);
          announce('Could not start a new project. Ember was not reset.',4500,'warning');
          return;
        }
        this.start();clearTimeout(idle);clearTimeout(peekTimer);allowAgain=0;
        data={sparks:{},flags:{},enabled:true};
        for(const key of Object.keys(markerIDs))delete markerIDs[key];
        homeAcknowledged=false;
        try{localStorage.removeItem(firstVisitKey);localStorage.removeItem(homeKey);}catch(_){}
        persistGuide();resetTriggers?.();refreshList();
        replay.onclick();
      }
    };
  }
  function layout(){
    if(!dlg.open||closing)return;
    cancelAnimationFrame(layoutFrame);
    layoutFrame=requestAnimationFrame(()=>{
      if(!dlg.open||closing||flightBusy)return;
      if(moving)position();else resting();
    });
  }
  function destroy(){
    developer?.unmark();
    cancelAnimationFrame(frame);cancelAnimationFrame(layoutFrame);
    if(ro)ro.disconnect();
    window.removeEventListener('resize',layout);
    window.removeEventListener('keydown',keys,true);
    window.removeEventListener('beforeprint',destroy);
    viewport.removeEventListener('scroll',layout);
    clearMotion();releaseSave();releaseSettings();
    restorePanel();
    restoreWorkspace();
    drift.hidden=pin.hidden=true;
    root.classList.remove('ember-still');delete root.dataset.spark;
    if(dlg.open)dlg.close();
    rail.scrollTop=beforeScroll;
    viewport.scrollTop=saved.top;viewport.scrollLeft=saved.left;
    if(window.scrollY!==previousY)window.scrollTo(0,previousY);
    replay.hidden=false;
    if(prevFocus && prevFocus!==document.body && prevFocus.isConnected)prevFocus.focus({preventScroll:true});
    else companion.home.focus({preventScroll:true});
    companion.schedule();
    frame=0;moving=false;closing=false;
    canvas.width=canvas.height=1;
  }
  function exit(){
    if(!dlg.open||closing)return;
    if(index===WELCOME){remember();returnToNest();return;}
    if(index!==HOME||moving||reduce.matches){destroy();return;}
    closing=true;conceal();
    animate(560,time=>{
      const f=1-ease(time/560);
      lightbox(geometry,anchor,f,f,f);
      coal(anchor,time*.25,.86);
    },destroy);
  }
  function advance(){
    if(moving||closing)return;
    if(index===WELCOME)remember();
    if(index===HOME){
      homeAcknowledged=true;
      try{localStorage.setItem(homeKey,'seen');}catch(e){/* Keep it for this session. */}
      exit();
    }else if(index===SETTINGS&&homeAcknowledged)returnToNest();
    else change(index+1);
  }
  function goBack(){
    if(moving||closing)return;
    if(index<=0)exit();else change(index-1);
  }
  function keys(e){
    if(!dlg.open)return;
    const save=(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s';
    if(e.key==='Escape'||save){
      e.preventDefault();e.stopImmediatePropagation();
      if(!save){if(index===WELCOME)remember();if(moving||closing)destroy();else exit();}
      return;
    }
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.stopImmediatePropagation();e.preventDefault();
      if(!moving&&!e.repeat){if(e.key==='ArrowRight')advance();else if(index>0)goBack();}
    }
    if(e.key==='Tab'){
      e.stopImmediatePropagation();
      const controls=Array.from(dlg.querySelectorAll('button:not(:disabled),input:not(:disabled)'))
        .filter(n=>n.getClientRects().length),j=controls.indexOf(document.activeElement);
      if(moving||j<0||(!e.shiftKey&&j===controls.length-1)||(e.shiftKey&&j===0)){
        e.preventDefault();
        if(!moving)controls[e.shiftKey?controls.length-1:0].focus({preventScroll:true});
      }
    }
    if(e.key==='Enter'||e.key===' '){
      if(e.repeat||moving)e.preventDefault();
      e.stopPropagation();
    }
  }
  function open(){
    if(!ready()||!g||!dlg.showModal||!builder.getClientRects().length)return false;
    prevFocus=document.activeElement;previousY=window.scrollY;beforeScroll=rail.scrollTop;
    saved={unpinned:builder.classList.contains('library-unpinned'),small:library.classList.contains('unpinned'),top:viewport.scrollTop,left:viewport.scrollLeft};
    replay.hidden=true;
    root.classList.toggle('ember-still',reduce.matches);
    rail.scrollTop=0;
    if(narrow.matches)window.scrollTo(0,0);
    dlg.showModal();setScene(WELCOME);
    window.addEventListener('resize',layout);
    window.addEventListener('keydown',keys,true);
    window.addEventListener('beforeprint',destroy);
    viewport.addEventListener('scroll',layout,{passive:true});
    if(window.ResizeObserver){
      ro=new ResizeObserver(layout);
      [rail,note,preview,tabs,closedBar,drawer,viewport,details,saveState,saveDisc,saveArrow,saveMenu,...controls,...rail.children,
        ...extras.querySelectorAll('button'),viewport.querySelector('#script-preview .paper-head'),cog]
        .filter(Boolean).forEach(n=>ro.observe(n));
    }
    if(document.fonts)document.fonts.ready.then(layout);
    awaken();
    return true;
  }
  // The menu belongs to the highlighted page, outside the tour's dialog.
  // Avoid Studio's outside-press handler closing it before the Spark flies off.
  dlg.addEventListener('pointerdown',e=>{if(menuInTour)e.stopPropagation();});
  next.onclick=advance;
  back.onclick=goBack;
  $('.ember-x').onclick=exit;
  dlg.addEventListener('cancel',e=>{e.preventDefault();exit();});
  const companion=companionUI();
  const firstVisitKey='sss.ember.welcome.v1';
  const homeKey='sss.ember.home.v1';
  let homeAcknowledged=false;
  developer=window.installEmberTools?.(companion);
  try{homeAcknowledged=localStorage.getItem(homeKey)==='seen';}catch(e){}
  function remember(){
    try{localStorage.setItem(firstVisitKey,'seen');}catch(e){/* Storage can be unavailable for local HTML. */}
  }
  replay.onclick=()=>{
    cancelStartup();companion.start();
    if(!builder.getClientRects().length)document.getElementById('nav-builder').click();
    requestAnimationFrame(()=>open());
  };
  // Boot from the actual editor and its already-running data request. The
  // starter Library works offline; optional network assets never block the UI.
  let bootCancelled=false;
  function cancelStartup(){
    bootCancelled=true;
    document.getElementById('ember-loading')?.remove();
    window.removeEventListener('pointerdown',cancelStartup,true);
    window.removeEventListener('keydown',cancelStartup,true);
    document.removeEventListener('visibilitychange',inviteWhenVisible);
  }
  function inviteWhenVisible(){
    if(document.hidden||bootCancelled)return;
    document.removeEventListener('visibilitychange',inviteWhenVisible);
    const idle=ready()&&document.activeElement===document.body&&document.getElementById('ember-menu').hidden;
    cancelStartup();
    if(idle)open();
  }
  async function begin(){
    replay.hidden=false;
    const overlay=document.getElementById('ember-loading');
    if(overlay)overlay.style.animation='none';
    let welcome=true;
    try{welcome=localStorage.getItem(firstVisitKey)!=='seen';}catch(e){}
    // Only speed up the loading screen. A returning user can still replay
    // the full tour at its original pace.
    const loadSpeed=welcome?1:2;
    overlay?.style.setProperty('--load-speed',String(loadSpeed));
    const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
    const frameReady=()=>new Promise(resolve=>requestAnimationFrame(resolve));
    const start=performance.now();
    const progress=value=>{
      if(bootCancelled||!overlay)return;
      overlay.style.setProperty('--loaded',value+'%');
      overlay.setAttribute('aria-valuenow',String(value));
    };
    // Any real interaction immediately yields the editor to the user.
    window.addEventListener('pointerdown',cancelStartup,true);
    window.addEventListener('keydown',cancelStartup,true);
    const artwork=new Image();artwork.src='studio-forge.webp';
    const logo=rail.querySelector('.brand img');
    let percent=25,finished=false;
    progress(percent);
    async function step(promise,weight){
      try{await promise;}catch(_){/* A fallback font or starter role list is usable. */}
      if(!finished)progress(percent+=weight);
    }
    const fonts=document.fonts;
    const work=[
      step(logo?.decode?.(),12),step(artwork.decode?.(),11),
      step(fonts?Promise.all([fonts.load('600 21px Cinzel'),fonts.load('500 14px "DM Sans"')]).then(()=>fonts.ready):null,17),
      step(typeof studioLibraryReady==='undefined'?null:studioLibraryReady,25)
    ];
    await Promise.race([Promise.all(work),delay(2400/loadSpeed)]);
    finished=true;
    if(bootCancelled)return;
    progress(90);
    // Two successive paints with matching sidebar, preview and text bounds.
    let stable=0,previous='';
    for(let n=0;n<12&&stable<2&&!bootCancelled;n++){
      await frameReady();
      const key=[innerWidth,innerHeight,rail.offsetWidth,rail.offsetHeight,viewport.clientWidth,
        viewport.clientHeight,companion.home.offsetTop,document.getElementById('nav-builder').offsetTop].join('/');
      stable=key===previous?stable+1:0;previous=key;
    }
    if(bootCancelled)return;
    await delay(Math.max(0,470/loadSpeed-(performance.now()-start)));
    progress(100);
    if(bootCancelled)return;
    if(!reduce.matches)await delay(215/loadSpeed);
    overlay?.classList.add('el-done');
    if(!reduce.matches)await delay(200/loadSpeed);
    overlay?.remove();
    developer?.loaded(welcome,performance.now());
    if(bootCancelled||!welcome){cancelStartup();return;}
    await frameReady();
    if(document.hidden)document.addEventListener('visibilitychange',inviteWhenVisible);
    else inviteWhenVisible();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',begin,{once:true});else begin();
})();
