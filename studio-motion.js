// Shared screen motion. Keep snapshots inert and outside application queries.
window.StudioMotion=(()=>{
 const live=new Map(),noop=()=>{};
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const enabled=()=>!reduced.matches&&!!Element.prototype.animate;
 const slideMs=150;
 const timing={duration:slideMs,easing:'cubic-bezier(0.4,0,0.2,1)',fill:'both'};
 const stop=key=>live.get(key)?.();
 function stopAll(){for(const stop of [...live.values()])stop();}
 reduced.addEventListener('change',stopAll);
 window.addEventListener('beforeprint',stopAll);
 window.addEventListener('resize',stopAll);
 function run(key,overlay,animations){
  const clear=()=>{
   if(live.get(key)!==clear)return;
   live.delete(key);overlay.remove();animations.forEach(a=>a.cancel());
  };
  live.set(key,clear);
  animations.forEach(a=>a.id='sss-motion');
  Promise.all(animations.map(a=>a.finished)).then(clear,clear);
 }
 function layer(rect){
  const el=document.createElement('div');
  el.inert=true;el.setAttribute('aria-hidden','true');el.className='sss-motion-layer';
  Object.assign(el.style,{position:'fixed',pointerEvents:'none',overflow:'hidden',left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px',zIndex:2147483000});
  return el;
 }
 // Freeze only the visible outgoing section. Retain native form values, canvas
 // pixels and scroll positions without exposing duplicate IDs to the app.
 const props=('display position inset box-sizing width height min-width min-height max-width max-height margin padding border border-radius background color font text-align text-decoration text-transform white-space letter-spacing line-height opacity overflow flex flex-direction flex-wrap justify-content align-items align-content align-self gap grid-template-columns grid-template-rows grid-column grid-row object-fit appearance accent-color box-shadow fill stroke stroke-width vertical-align transform').split(' ');
 function snapshot(panel,rect){
  const shell=layer(rect),root=shell.attachShadow({mode:'closed'}),scroll=[];
  function copy(src){
   if(src.nodeType===3)return src.cloneNode();
   if(src.nodeType!==1||src.hidden||src.matches('script,iframe,style,link'))return;
   const css=getComputedStyle(src);
   if(css.display==='none')return;
   const r=src.getBoundingClientRect();
   if(r.height&&r.bottom<rect.top||r.top>Math.min(innerHeight,rect.bottom))return;
   const dst=src.cloneNode(false);
   for(const k of props)dst.style.setProperty(k,css.getPropertyValue(k));
   if(src instanceof HTMLCanvasElement&&src.width&&src.height)dst.getContext('2d').drawImage(src,0,0);
   if(src instanceof HTMLSelectElement)dst.add(new Option(src.selectedOptions[0]?.text||''));
   else for(const child of src.childNodes){const c=copy(child);if(c)dst.append(c);}
   if(src.scrollTop||src.scrollLeft)scroll.push([dst,src.scrollTop,src.scrollLeft]);
   return dst;
  }
  const ghost=copy(panel);if(!ghost)return;
  Object.assign(ghost.style,{position:'absolute',inset:'0',margin:'0',transform:'none',width:'100%',height:'100%',boxSizing:'border-box'});
  root.append(ghost);
  return {shell,ghost,scroll};
 }
 function start(key,old,dir,vertical=false){
  stop(key);
  if(!enabled()||!old||!dir)return noop;
  const rect=old.getBoundingClientRect();if(!rect.width||!rect.height)return noop;
  const shot=snapshot(old,rect);if(!shot)return noop;
  return next=>{
   if(!next?.isConnected||!enabled()||!next.getBoundingClientRect().width)return;
   stop(key);
   const {shell,ghost,scroll}=shot;
   document.body.append(shell);
   for(const [el,y,x] of scroll){el.scrollTop=y;el.scrollLeft=x;}
   const move=n=>'translate'+(vertical?'Y':'X')+'('+n+'%)';
   if(vertical){
    const view=next.parentElement.getBoundingClientRect();
    shell.style.clipPath='inset('+Math.max(0,view.top-rect.top)+'px 0 '+Math.max(0,rect.bottom-view.bottom)+'px 0)';
   }
   const rest={transform:move(0),opacity:1};
   const crop=vertical?(dir>0?'0 0 40% 0':'40% 0 0 0'):(dir>0?'0 40% 0 0':'0 0 0 40%');
   const from={transform:move(dir*40),opacity:0,clipPath:'inset('+crop+')'};
   run(key,shell,[ghost.animate([rest,{transform:move(-dir*40),opacity:0}],timing),
    next.animate([from,{...rest,clipPath:'inset(0)'}],timing)]);
  };
 }
 function target(b){
  if(!b)return null;
  const d=b.dataset;
  if(d.workshopTab)return document.querySelector('[data-workshop-panel="'+d.workshopTab+'"]');
  if(d.designTab)return document.getElementById('design-'+d.designTab);
  if(d.creationsTab)return document.getElementById('homebrew-gallery');
  if(d.v6Scope||d.fabledTab)return b.parentElement.nextElementSibling;
  return document.getElementById(b.getAttribute('aria-controls'));
 }
 const selected=b=>b.matches('.active,[aria-selected=true]');
 function tabs(host,button){
  if(host?.matches(".v6-workshop-tabs,.right-tabs"))stopAll();
  if(!host||!button)return noop;
  const list=[...host.querySelectorAll(':scope > button,:scope > [role=tab]')],prev=list.find(selected);
  if(!prev||prev===button)return noop;
  const dir=Math.sign(list.indexOf(button)-list.indexOf(prev));
  const finishes=[start(host,target(prev),dir)];
  if(button.dataset.creationsTab) {
   const controls=host.nextElementSibling;
   const finish=start(controls,controls,dir);finishes.push(()=>finish(controls));
  }
  return ()=>{if(selected(button))finishes.forEach(f=>f(target(button)));};
 }
 // Also covers new horizontal tab lists linked through aria-controls.
 document.addEventListener('click',e=>{
  const button=e.target.closest('button,[role=tab]'),host=button?.parentElement;
  if(!host?.matches('[role=tablist],.design-tabs,.night-editor-tabs,.creations-tabs')||
    host.matches('.art-tabs,.v6-workshop-tabs')||button.disabled)return;
  const finish=tabs(host,button);
  requestAnimationFrame(finish);
 },true);
 function zoom(stage,canvas){
  stopAll();
  const key=document.getElementById('art26');
  stop(key);if(!enabled())return noop;
  const r=stage.getBoundingClientRect();if(!r.width||!canvas.width)return noop;
  const shell=layer(r),old=document.createElement('canvas');
  old.width=canvas.width;old.height=canvas.height;old.getContext('2d').drawImage(canvas,0,0);
  old.style.cssText='width:100%;height:100%;object-fit:contain';
  shell.style.background='#181818';shell.append(old);
  return (dest,content)=>{
   const to=dest.getBoundingClientRect();if(!to.width)return;
   const box=b=>({left:b.left+'px',top:b.top+'px',width:b.width+'px',height:b.height+'px'});
   document.body.append(shell);
   const full=content.cloneNode(false);
   full.removeAttribute('id');full.removeAttribute('class');full.removeAttribute('style');
   full.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:contain';
   full.getContext('2d').drawImage(content,0,0);shell.append(full);
   const timing={duration:300,easing:"cubic-bezier(.4,0,.2,1)",fill:"both"};
   run(key,shell,[shell.animate([box(r),box(to)],timing),
    old.animate([{opacity:1},{opacity:0}],timing),full.animate([{opacity:0},{opacity:1}],timing),
    dest.animate([{opacity:0},{opacity:0,offset:.83},{opacity:1}],timing)]);
  };
 }
 function scrollToY(el,y){
  stop(el);
  const from=el.scrollTop,to=Math.max(0,Math.min(y,el.scrollHeight-el.clientHeight));
  if(!enabled()){el.scrollTop=to;return;}
  const begin=performance.now();
  let id;
  function cancel(){cancelAnimationFrame(id);live.delete(el);el.removeEventListener('wheel',cancel);el.removeEventListener('pointerdown',cancel);}
  function frame(now){
   const t=Math.min(1,Math.max(0,(now-begin)/slideMs));
   el.scrollTop=from+(to-from)*(1-(1-t)**3);
   if(t<1)id=requestAnimationFrame(frame);else cancel();
  }
  live.set(el,cancel);el.addEventListener('wheel',cancel,{passive:true});el.addEventListener('pointerdown',cancel);
  id=requestAnimationFrame(frame);
 }
 return {start,tabs,zoom,stopAll,slideMs,scrollToY};
})();
