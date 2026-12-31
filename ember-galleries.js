/* First-visit tours. Only the inert sample stage is animated. No project,
   character, preference or revision is ever passed to a Studio action. */
(() => {
  'use strict';
  const tracks = {
    projects: [
      ['MY PROJECTS','Hover over a saved project to reveal its controls. Drag the cards to rearrange them.'],
      ['DROP TO DELETE','Drag a project here to delete it and all its revisions. You’ll be asked to confirm.'],
      ['PROJECT REVISIONS','Choose <strong>Create new revision</strong> to try changes without overwriting your original script. Switch between versions at any time.']
    ],
    creations: [
      ['MY CREATIONS','View, edit and organise your custom characters and Script Rules here.'],
      ['★ HOMEBREW CHARACTERS',"Create, edit and organise your own unofficial characters or those you've imported. Homebrew Characters are identified by a star."],
      ['GALLERY & LIST VIEW','<strong>Gallery View</strong> shows just character names and icons. <strong>List View</strong> reveals abilities, Night Order, keywords and Workshop progress.'],
      ['● MODIFIED CHARACTERS','Official characters you\'ve customised are identified by a circle. Drag them onto <strong>Homebrew Characters</strong> to convert them.'],
      ['SCRIPT RULES','Create, edit and reuse your own custom rules across multiple scripts.']
    ]
  };
  const keywordCopy = 'Keywords help <strong>Script Health Check</strong> understand how your character works and its impact on your script.';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const arrow = '<svg width="17" height="14" viewBox="0 0 18 14" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M1 7h15M10 1l6 6-6 6"/></svg>';
  const check = '<svg width="17" height="14" viewBox="0 0 18 14" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M1 7l5 5L17 1"/></svg>';
  const labels = ['Homebrew Characters','Modified Characters','Script Rules'];
  const projectNames = ['The Watchtower','Safe Passage','A Quiet Night'];
  // Only these names and sprites refer to the supplied examples. Night positions,
  // keywords and ability lines illustrate List View, never a saved character.
  const examples = [
    ['Blight','Each night except the first, choose a player to die. Their living neighbours are poisoned until dusk.', ['Night Kill','Poisoning']],
    ['Prophet','Each night except the first, choose a player to die. Learn their character.', ['Night Kill','Learns Character']],
    ['Surgeon','Each night except the first, choose a player to die. Once per game, choose two instead.', ['Night Kill','Multi Kill']],
    ['Temptress','Each night except the first, choose a player to die. Their nominator is drunk tomorrow.', ['Night Kill','Drunkenness']]
  ];
  const modifications = ['empath','monk','chef'];
  function project(i){
    return '<div class="project-card eg-card"><span class="eg-rev">☰</span><div class="eyebrow">Original</div><span class="eg-del">×</span>'+
      '<h3>'+projectNames[i]+'</h3><p>Created by Ember · '+(23+i)+' characters</p><small>Example project</small>'+
      '<div class="card-actions"><button>✎ Rename</button><button class="button primary">Open</button></div></div>';
  }
  // Render cards with Studio's own templates in a detached fragment. Remove
  // every action and identifier before showing the inert demonstration.
  function character(i,modified=false,list=false){
    const [name,ability,tags]=examples[i], source=modifications[i];
    const role=modified ?
      {...STARTER_ROLES.find(r=>r.id===source),creationKind:'modified',modifiedFrom:source} :
      {name,team:'demon',ability,firstNight:0,otherNight:16+i,sssHealth:{tags},creationKind:'homebrew'};
    role.id='ember-sample-'+i;
    role.edition='homebrew';
    const fragment=document.createElement('template');
    fragment.innerHTML=list?v71ListCard(role):galleryCharacterCard(role);
    const card=fragment.content.firstElementChild;
    card.classList.add('eg-card');
    card.querySelectorAll('.v71-delete,.v71-card-actions,.v71-select-box,.revBtn').forEach(el=>el.remove());
    card.classList.remove('v71-selecting');
    const symbol=card.querySelector('.role-origin-symbol');
    symbol.textContent=modified?'●':'★';
    for(const el of [card,...card.querySelectorAll('*')]){
      for(const attr of el.getAttributeNames()){
        if(attr.startsWith('data-')||attr.startsWith('aria-')||['tabindex','draggable','id'].includes(attr))el.removeAttribute(attr);
      }
    }
    if(!modified){
      const image=document.createElement('span');
      image.className='eg-portrait';
      const token=document.createElement('span');
      token.className='eg-icon-'+name.toLowerCase();
      image.append(token);
      card.querySelector('.icon-fallback').replaceWith(image);
    }
    if(list){
      // Images come from the demo stylesheet and sample tags don't require
      // running the Workshop survey. Mirror a fully completed example.
      const ticks=card.querySelectorAll('.v71-tab-tick');
      for(const tick of ticks){tick.classList.add('complete');tick.textContent='✓'}
      const score=card.querySelector('.v71-completion-row span');
      if(score)score.textContent=ticks.length+'/'+ticks.length;
    }
    return card.outerHTML;
  }
  // Copy only the title and the bin artwork. The stage has no IDs or data
  // attributes used by Studio's delegated event handlers.
  function makeScene(projects,step) {
    const source = document.getElementById(projects?'projects-view':'homebrew-view');
    const modified = !projects && step===3, rules = !projects && step===4;
    const bin = source.querySelector('.v90-drop-bin svg').cloneNode(true);
    const section = source.querySelector('.section-heading > div:first-child').cloneNode(true);
    for(const el of [section,...section.querySelectorAll('*')])el.removeAttribute('id');
    const button = projects?'+ New Project':rules?'+ Create Script Rule':'+ Create New Character';
    const header = '<div class="section-heading">'+section.outerHTML+(modified?'':'<button class="eg-new button primary">'+button+'</button>')+
      '<div class="v90-drop-bin">'+bin.outerHTML+'Drop to delete</div></div>';
    if(projects) return header+'<div class="project-gallery eg-row">'+(step?[1,0,2]:[0,1,2]).map(project).join('')+'</div>';
    const active = rules?2:modified?1:0;
    const tabs = '<div class="creations-tabs">'+labels.map((label,i)=>
      '<button class="'+(i===active?'active':'')+'">'+(i<2?'<span class="v72-tab-icon">'+(i?'●':'★')+'</span>':'')+label+'</button>').join('')+'</div>';
    if(rules) return header+tabs+'<div class="eg-rule-count">1 saved rule</div><div class="homebrew-card eg-rule eg-card"><h3>Midnight Bell</h3><p>On the third day, nominations begin with the first player to speak.</p></div>';
    const count=modified?modifications.length:examples.length;
    const positions=modified?[1,0,2]:step?[0,1,2,3]:[1,0,2,3];
    return header+tabs+'<div class="homebrew-controls"><label class="segmented"><button class="active">Gallery View</button><button>List View</button></label>'+
      '<span>'+count+' sample characters</span><button class="button outline">Select Characters</button></div>'+
      '<div class="home-section-title">'+(modified?'Townsfolk':'Demons')+' <small>'+count+'</small></div><div class="homebrew-grid compact eg-row eg-compact">'+
      positions.map(i=>character(i,modified)).join('')+'</div>';
  }
  const revisions = '<div class="eg-revisions"><span class="eg-del">×</span><h2>Revisions</h2><p>The Watchtower</p>'+
    ['Original','Playtest'].map((title,i)=>'<div class="revRow"><input type="checkbox" class="v71-switch" '+(i?'':'checked')+'>'+title+'</div>').join('')+
    '<button class="button primary">+ Create new revision</button></div>';
  const shell = '<div class="eg-stage" aria-hidden="true" inert></div><div class="eg-light" aria-hidden="true" hidden></div>'+
    '<canvas aria-hidden="true"></canvas><i class="eg-ember" aria-hidden="true"></i>'+
    '<section class="ember-note"><div class="ember-kicker">Ember<span class="ember-rule"></span><span class="ember-counter"></span>'+
    '<button type="button" class="ember-x" aria-label="Close tour" title="Close tour (Esc)">×</button></div>'+
    '<div aria-live="polite" aria-atomic="true"><h2 id="eg-title" class="ember-heading"></h2><div id="eg-copy" class="ember-text"></div></div>'+
    '<div class="ember-actions"><button class="ember-prev" type="button"></button><button type="button" class="ember-next"></button></div></section>';
  const clamp = (v,min,max)=>Math.max(min,Math.min(v,max));
  const lerp = (a,b,u)=>a+(b-a)*u;
  const point = (x,y)=>({x,y});
  const box = el=>el.getBoundingClientRect();
  function anchor(el,fx=.5,fy=.5){
    const b=box(el);
    return point(b.left+fx*b.width,b.top+fy*b.height);
  }
  function curved(a,b,t,lift=40){
    const f=t*t*(3-2*t);
    return point(lerp(a.x,b.x,f),lerp(a.y,b.y,f)-Math.min(lift,Math.max(0,Math.min(a.y,b.y)-12))*Math.sin(f*Math.PI));
  }

  let active = null;
  function start(kind,onFinish,onTarget){
    if(active || !Object.hasOwn(tracks,kind))return false;
    const pages=tracks[kind], projects=kind==='projects';
    const dlg=document.createElement('dialog');
    const prevFocus=document.activeElement;
    dlg.id='ember-gallery-tour';dlg.dataset.gallery=kind;
    dlg.setAttribute('aria-labelledby','eg-title');dlg.setAttribute('aria-describedby','eg-copy');
    dlg.innerHTML=shell;
    const $=s=>dlg.querySelector(s), stage=$('.eg-stage'),note=$('.ember-note'),light=$('.eg-light'),ember=$('.eg-ember'),
      canvas=$('canvas'),ctx=canvas.getContext('2d'),next=$('.ember-next'),back=$('.ember-prev');
    const entrance=document.querySelector('#ember-home .em-socket');
    const homeButton=document.getElementById('ember-home');
    let last=entrance && box(entrance).width?anchor(entrance):point(30,innerHeight-24);
    let step=0, frame=0, resized=0, stop=false, finishing=false, trail=[],animations=[];
    function clear(){
      cancelAnimationFrame(frame);cancelAnimationFrame(resized);
      animations.forEach(a=>a.cancel());animations=[];trail=[];
      if(ctx)ctx.clearRect(0,0,innerWidth,innerHeight);
    }
    function close(){
      if(stop)return;
      stop=true;clear();active=null;
      window.removeEventListener('resize',resize);
      window.removeEventListener('keydown',keys,true);
      if(document.fonts)document.fonts.removeEventListener('loadingdone',fontChange);
      if(dlg.open)dlg.close();
      dlg.remove();homeButton?.classList.remove('eg-flying');
      if(prevFocus?.isConnected)prevFocus.focus({preventScroll:true});
      if(typeof onFinish==='function')onFinish();
    }
    function keys(e){
      if(e.altKey||e.metaKey||e.ctrlKey){
        if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();e.stopImmediatePropagation()}
        return;
      }
      if(!['Escape','ArrowRight','ArrowLeft','Enter',' '].includes(e.key))return;
      e.stopImmediatePropagation();e.preventDefault();
      if(e.repeat)return;
      if(e.key==='Escape')go(pages.length);
      else if(e.key==='ArrowLeft'){if(step)go(step-1)}
      else if(e.key==='ArrowRight')go(step+1);
      else (dlg.contains(document.activeElement)&&document.activeElement.tagName==='BUTTON'?document.activeElement:next).click();
    }
    function fontChange(){
      if(!stop&&!finishing&&!frame&&performance.now()-opened>2100)resize();
    }
    function resize(){
      if(finishing||stop)return;
      cancelAnimationFrame(resized);
      resized=requestAnimationFrame(()=>{if(!stop)drawStep(true)});
    }
    function motion(el,keyframes,duration=210){
      if(!reduced.matches && el.animate)animations.push(el.animate(keyframes,{duration:duration*2,easing:'cubic-bezier(.23,.75,.17,1)'}));
    }
    function focusOn(target,depth,position){
      const b=box(target),gap=target===stage?2:3;
      Object.assign(light.style,{left:(b.left-gap)+'px',top:(b.top-gap)+'px',width:(b.width+2*gap)+'px',height:(b.height+2*gap)+'px'});
      light.style.setProperty('--eg-dim',depth);
      light.hidden=false;
      onTarget?.(dlg,target,position);
    }
    // A short trail follows the moving point and sleeps between animations.
    function place(p,paint=true){
      last=p;
      ember.style.transform='translate('+p.x+'px,'+p.y+'px)';
      if(!ctx)return;
      ctx.clearRect(0,0,innerWidth,innerHeight);
      if(!paint)return;
      trail.unshift(p);if(trail.length>13)trail.pop();
      ctx.lineCap='round';
      for(let i=1;i<trail.length;i++){
        const q=trail[i-1],r=trail[i],k=1-i/13;
        ctx.globalAlpha=k*k;ctx.lineWidth=1+4*k;ctx.strokeStyle='#ff760a';
        ctx.beginPath();ctx.moveTo(q.x,q.y);ctx.lineTo(r.x,r.y);ctx.stroke();
        ctx.lineWidth=k*1.4;ctx.strokeStyle='#ffe1a3';ctx.stroke();
        ctx.fillStyle='#ffbf55';ctx.fillRect(q.x+9*Math.sin(i*8),q.y-9*Math.cos(i*5),2,1.5);
      }
      ctx.globalAlpha=1;
    }
    function timeline(duration,tick,done,instant=false){
      if(reduced.matches||instant){frame=0;tick(duration);done();return}
      let lastTick=performance.now(),elapsed=0;
      function update(now){
        if(stop)return;
        elapsed=Math.min(duration,elapsed+clamp(now-lastTick,0,84));
        lastTick=now;
        tick(elapsed);
        if(elapsed>=duration){frame=0;done()}
        else frame=requestAnimationFrame(update);
      }
      update(lastTick);
    }
    function go(to){
      if(stop||finishing)return;
      if(to<0||to>=pages.length){
        clear();finishing=true;
        const from=last,home=entrance&&box(entrance).width?anchor(entrance):point(18,innerHeight-18);
        if(entrance)onTarget?.(dlg,entrance,home);
        note.classList.remove('ember-visible');
        // The glow stays visible all the way back to its socket. Fade only
        // the stage and backdrop while Ember makes the return flight.
        timeline(520,t=>{
          const f=clamp(t/400,0,1);
          stage.style.opacity=light.style.opacity=1-f;
          dlg.style.backgroundColor='rgba(4,4,4,'+(.66*(1-f))+')';
          place(curved(from,home,t/520,56));
        },close);
      } else {step=to;drawStep(false)}
    }
    function layout(){
      const w=dlg.clientWidth,h=dlg.clientHeight;
      const split=w>=735&&h<635,compact=w<840||h<805;
      dlg.classList.toggle('eg-tight',compact);
      const real=document.getElementById(projects?'projects-view':'homebrew-view');
      const bounds=box(real);
      const L=split?14:clamp(bounds.left,0,w*.21)+12;
      const R=split?w-clamp(w*.39,304,388)-28:w-12;
      const area=R-L;
      stage.style.width=clamp(area,projects?575:531,projects?1550:1600)+'px';
      stage.style.transform='none';
      stage.classList.toggle('eg-small',area<910||compact||(!projects&&h<900));
      const nw=split?w-R-28:Math.min(w-24,step===2&&!projects?463:416);
      note.style.width=nw+'px';note.style.maxHeight=(split?h-24:Math.min(h-20,h*.52))+'px';
      const nh=note.offsetHeight, top=split?14:clamp(bounds.top+10,14,Math.max(14,(h-nh-290)*.47));
      const room=split?h-28:h-top-nh-39;
      const scale=Math.min(1,area/stage.offsetWidth,Math.max(1,room)/stage.offsetHeight);
      const sh=stage.offsetHeight*scale,sx=L+(area-stage.offsetWidth*scale)/2;
      const sy=split?(h-sh)/2:top+Math.min(25,Math.max(0,room-sh)*.18);
      stage.style.transform='translate('+sx+'px,'+sy+'px) scale('+scale+')';
      note.style.left=(split?R+14:clamp(L+(area-nw)/2,12,w-nw-12))+'px';
      note.style.top=(split?(h-nh)/2:Math.min(h-nh-12,sy+sh+clamp((room-sh)/3+23,23,56)))+'px';
      if(ctx){
        const d=Math.min(1.7,devicePixelRatio||1,Math.sqrt(3400000/Math.max(1,w*h)));
        canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0);
      }
      return scale;
    }
    function drawStep(instant){
      if(stop)return;
      clear();dlg.dataset.step=step+1;
      const from=last, first=step===0, lastPage=step===pages.length-1;
      const watchBin=projects&&step===1, revision=projects&&step===2;
      const keyword=!projects&&step===2, convert=!projects&&step===3;
      stage.innerHTML=makeScene(projects,step)+(revision?revisions:'');
      // The sample layer contains no action IDs, is inert and never receives focus.
      stage.querySelectorAll('button,input').forEach(el=>el.tabIndex=-1);
      const [title,text]=pages[step];
      $('.ember-heading').textContent=title;
      $('.ember-text').innerHTML='<p>'+(first&&projects&&matchMedia('(hover:none)').matches?'Drag the cards to rearrange them.':text)+'</p>'+
        (keyword?'<p class="eg-extra">'+keywordCopy+'</p>':'');
      $('.ember-counter').textContent=(step+1)+' / '+pages.length;
      next.innerHTML=lastPage?'Got it '+check:'Next '+arrow;
      back.innerHTML=first?'Skip tour':arrow+' Back';
      back.classList.toggle('ember-end',first);
      note.classList.add('ember-visible');note.scrollTop=0;
      if(!instant)motion(note,[{opacity:.18,transform:'translateY(5px)'},{opacity:1,transform:'none'}],155);
      if(!instant)next.focus({preventScroll:true});
      const scale=layout(),row=$('.eg-row'),bin=$('.v90-drop-bin'),tabs=stage.querySelectorAll('.creations-tabs button');
      const sample=row?.children[first?0:1],other=row?.children[1],third=row?.children[2],revs=$('.eg-revisions'),switcher=$('.segmented');
      const target=first?stage:watchBin?bin:revision?sample.querySelector('.eg-rev'):keyword?switcher:tabs[convert?1:step===4?2:0];
      const tip=anchor(target,.5,first?1:.96),end=point(tip.x,tip.y+1);
      let pulse=end,prepared=false,switched=false,explained=false,aimedList=false;
      function lightUp(){
        focusOn(target,first ? .66 : (watchBin||revision||convert) ? .36 : .55,first?hand:watchBin?destination:end);
      }
      function reveal(){
        if(prepared)return;
        prepared=true;lightUp();
        if(watchBin)bin.classList.add('eg-ready');
        if(first||revision)sample.classList.add('eg-hover');
      }
      function settle(){
        if(first){
          row.insertBefore(sample,third);
          sample.style.transform=third.style.transform='';
          lift(false);
          pulse=anchor(sample,.5,projects ? .1 : 0);
        }
        if(watchBin||convert){
          sample.classList.remove('eg-lift');sample.style.transform='';
          if(convert){
            const sibling=sample.nextElementSibling;
            const x=box(sibling).left-box(sample).left;
            sample.remove();
            $('.homebrew-controls > span').textContent='2 sample characters';
            $('.home-section-title small').textContent='2';
            if(!instant)motion(sibling,[{transform:'translateX('+(x/scale)+'px)'},{transform:'none'}],230);
            pulse=anchor(tabs[0],.5,.98);
          }
        }
        if(revision)pulse=anchor(revs.querySelector('input'),1.25,.5);
        place(pulse,false);
      }
      const hand=sample?anchor(sample,.5,projects ? .1 : 0):end;
      const destination=first?anchor(other,.5,projects ? .1 : 0):watchBin?anchor(bin,.5,.95):convert?anchor(tabs[0],.5,.98):end;
      const intro=first||watchBin||convert?hand:end;
      light.hidden=true;
      const trip=(p,angle=0,size=1,origin=hand)=>{
        sample.style.transform='translate('+((p.x-origin.x)/scale)+'px,'+((p.y-origin.y)/scale)+'px) rotate('+angle+'deg) scale('+size+')';
        place(p);
      };
      const far=first?anchor(third,.5,projects ? .1 : 0):null;
      let dropped=false;
      function lift(up,goal){
        if(up===sample.classList.contains('eg-lift'))return;
        sample.classList.toggle('eg-lift',up);
        bin.classList.toggle('eg-ready',up);
        if(!projects) $('.eg-new').style.visibility=up?'hidden':'';
        if(up)onTarget?.(dlg,stage,goal);
      }
      function slide(card,dx,progress){
        const f=progress*progress*(3-2*progress);
        card.style.transform='translateX('+(dx*f/scale)+'px)';
      }
      function showList(){
        if(switched)return;
        switched=true;
        switcher.firstElementChild.classList.remove('active');switcher.lastElementChild.classList.add('active');
        row.className='homebrew-grid eg-row eg-list';row.innerHTML=examples.map((_,i)=>character(i,false,true)).join('');
        if(!instant)motion(row,[{opacity:.1,transform:'translateY(6px)'},{opacity:1,transform:'none'}],190);
      }
      function explain(){
        if(explained)return;
        explained=true;
        const extra=$('.eg-extra');
        extra.classList.add('eg-reveal');
        if(!instant)motion(extra,[{opacity:0},{opacity:1}],160);
        pulse=anchor($('.v71-keywords'),.5,1);
        focusOn($('.v71-keywords'),.36,pulse);
      }
      const total=revision?2000:watchBin?1370:keyword?1280:convert?1140:first?1955:315;
      // Give readers time to see the heading before the action begins.
      // The opening Studio tour has its own independent timings.
      const lead=first||watchBin||convert?1200:keyword?1100:revision?650:0;
      timeline(2*total+lead,elapsed=>{
        const t=elapsed<510?elapsed/2:Math.max(255,(elapsed-lead)/2);
        const frac=(a,b)=>clamp((t-a)/(b-a),0,1);
        if(t<255){place(curved(from,intro,frac(0,255),62));return}
        reveal();
        if(elapsed<510+lead){place(intro,false);trail=[];return}
        if(first){
          // Move across two slots. Commit the drop to the sample row so the
          // same card really is picked up a second time after a 650 ms pause.
          if(t<1090){
            if(t>=390)lift(true,far);
            const u=frac(390,1090),s=Math.sin(u*Math.PI);
            trip(curved(hand,far,u,45),-4*s,1+.025*s);
            slide(other,hand.x-destination.x,frac(480,770));
            slide(third,destination.x-far.x,frac(720,1010));
            return;
          }
          if(!dropped){
            dropped=true;
            row.insertBefore(sample,third.nextSibling);
            sample.style.transform=other.style.transform=third.style.transform='';
            lift(false);trail=[];
          }
          if(t<1415){
            const bob=Math.sin(Math.PI*frac(1090,1415));
            place(point(far.x,far.y-15*bob),false);
            return;
          }
          if(!instant&&!reduced.matches)lift(true,destination);
          const v=frac(1415,1955),s=Math.sin(v*Math.PI);
          trip(curved(far,destination,v,38),4*s,1+.025*s,far);
          slide(third,far.x-destination.x,frac(1465,1885));
          if(reduced.matches||instant)onTarget?.(dlg,stage,destination);
        }else if(watchBin||convert){
          if(t>=340)sample.classList.add('eg-lift');
          const u=frac(340,770);
          const aim=curved(hand,destination,u,26);
          if(convert){
            const v=frac(750,960);
            if(v>0){
              tabs[0].classList.add('eg-converting');
              if(!switched){switched=true;focusOn(tabs[0],.45,destination)}
            }
            trip(aim,-6*u,1-.995*v*v);
          }else{
            const fright=frac(733,995);
            bin.classList.toggle('eg-open',t>690&&t<1140);
            if(t<995){
              const shake=Math.sin(8*Math.PI*fright)*6;
              trip(point(aim.x+shake,aim.y+Math.cos(6*Math.PI*fright)*3),7*u+shake,1-.1*u);
            }else{
              if(!switched){switched=true;onTarget?.(dlg,bin,hand)}
              const v=frac(995,1360),bump=1+2.15*(v-1)**3+1.15*(v-1)**2;
              trip(point(lerp(destination.x,hand.x,bump),lerp(destination.y,hand.y,bump)+Math.sin(v*Math.PI)*10),7*(1-bump)-10*Math.sin(v*Math.PI));
              pulse=hand;
            }
          }
        }else if(keyword){
          const list=anchor(switcher.lastElementChild,.5,1);
          if(t>=355&&!aimedList){aimedList=true;onTarget?.(dlg,switcher,list)}
          if(t<710){place(curved(end,list,frac(355,676),15));return}
          showList();
          const key=anchor($('.v71-keywords'),.5,1);
          place(curved(list,key,frac(815,1240),24));
          if(t>=1190)explain();
        }else if(revision){
          if(t<686){place(end);return}
          if(!switched){
            switched=true;revs.classList.add('eg-ready');
            focusOn(revs,.6,anchor(revs.querySelectorAll('input')[1],1.25,.5));
          }
          const toggles=revs.querySelectorAll('input'),play=t>=1080&&t<1780;
          if(toggles[1].checked!==play){toggles[0].checked=!play;toggles[1].checked=play;
          sample.querySelector('.eyebrow').textContent=play?'Playtest':'Original';}
          const playAt=anchor(toggles[1],1.25,.5),origAt=anchor(toggles[0],1.25,.5);
          if(t>=1450&&!explained){explained=true;onTarget?.(dlg,revs,origAt)}
          if(t<1450)place(curved(end,playAt,frac(686,1080)));
          else place(curved(playAt,origAt,frac(1500,1790),9));
        }else place(end);
      },settle,instant);
    }
    const opened=performance.now();
    active=dlg;homeButton?.classList.add('eg-flying');
    document.body.append(dlg);
    dlg.oncancel=e=>{e.preventDefault();go(pages.length)};
    dlg.onclose=close;
    $('.ember-x').onclick=()=>go(pages.length);
    next.onclick=()=>go(step+1);back.onclick=()=>go(step-1);
    window.addEventListener('resize',resize);
    window.addEventListener('keydown',keys,true);
    if(document.fonts)document.fonts.addEventListener('loadingdone',fontChange);
    try{dlg.showModal();go(0)}
    catch(e){close();throw e}
    return true;
  }
  window.EmberGalleries={start};
})();
