/* V6.6 active underline: actual selected tab bounds, never content or actions. */
(()=>{
 const selector='.right-tabs,.design-tabs,.v6-workshop-tabs,.night-editor-tabs,.creations-tabs,[role=tablist]';
 const tracks=new Map();let queued=false;
 const schedule=()=>{if(!queued){queued=true;requestAnimationFrame(update);}};
 const resize=new ResizeObserver(schedule);
 function update(){queued=false;for(const [host,indicator] of tracks){
  if(!host.isConnected){resize.unobserve(host);tracks.delete(host);continue;}
 }
 for(const host of document.querySelectorAll(selector)){
  const active=host.querySelector(':scope > button.active,:scope > [aria-selected=true]');const rect=host.getBoundingClientRect();if(!active||!rect.width||!rect.height){
   const old=tracks.get(host);
   if(old){old.hidden=true;host.classList.remove('v66-underline-ready');}
   continue;
  }
  // Only animate actual underline-style tab sets, not pill or segmented sets.
  const style=getComputedStyle(active);if(!host.matches('[role=tablist]')&&!tracks.has(host)&&parseFloat(style.borderBottomWidth)<1)continue;
  let line=tracks.get(host);if(!line||line.parentElement!==host){
   line=document.createElement('span');
   line.className='v66-tab-indicator v66-static';
   line.setAttribute('aria-hidden','true');
   host.classList.add('v66-tab-track');
   host.append(line);
   tracks.set(host,line);
   resize.observe(host);
  }
  const a=active.getBoundingClientRect(),local=active.offsetParent===host,x=local?active.offsetLeft:a.left-rect.left-host.clientLeft+host.scrollLeft,y=local?active.offsetTop+active.offsetHeight-2:a.bottom-rect.top-host.clientTop+host.scrollTop-2;const initial=line.hidden||!host.classList.contains('v66-underline-ready');if(initial)line.classList.add('v66-static');line.hidden=false;
  for(const [key,value] of [['--v66-x',x],['--v66-y',y],['--v66-w',local?active.offsetWidth:a.width]]){const v=value.toFixed(2)+'px';if(line.style.getPropertyValue(key)!==v)line.style.setProperty(key,v);}
  host.classList.add('v66-underline-ready');if(line.classList.contains('v66-static')){line.getBoundingClientRect();line.classList.remove('v66-static');}
 }}
 // Ignore style updates from the indicator itself, and unrelated preview mutations.
 const observer=new MutationObserver(records=>{if(records.some(r=>r.type==='childList'?(r.target.matches?.(selector)||[...r.addedNodes].some(n=>n.nodeType===1&&(n.matches(selector)||n.querySelector(selector)))):(r.target.closest?.('[role=tablist]')&&r.attributeName==='aria-selected'||r.target.matches?.(selector+' , [data-panel-tab],[data-design-tab],[data-workshop-tab],[data-v6-scope],[data-creations-tab],[data-fabled-tab]')||r.target.querySelector?.(selector))))schedule();});
 observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden','aria-selected']});window.addEventListener('resize',schedule);document.fonts?.ready.then(schedule);schedule();
})();
