// Portable backup for the whole Studio profile on this origin.
(()=>{
 const draft='simple-script-studio-v4';
 const keys=[draft,'simple-script-studio-v3',DESIGN_PRESETS_KEY,LHF_FONT_STORAGE,USER_FONT_STORAGE,V90_ORDER_KEY];
 const owned=k=>keys.includes(k)||k.startsWith(v74r3AutoKey(''));
 const local=()=>Object.fromEntries(Object.keys(localStorage).filter(owned).map(k=>[k,localStorage.getItem(k)]));
 const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
 const check=ok=>{if(!ok)throw Error('Invalid or incomplete Studio backup. Check the file and try again.');};
 const format='simple-script-studio-backup';
 async function digest(data){
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(data));
  return btoa(String.fromCharCode(...new Uint8Array(bytes)));
 }
 function encode(data){
  check(data instanceof ArrayBuffer);
  const bytes=new Uint8Array(data);
  let binary='';
  for(let i=0;i<bytes.length;i+=16384)binary+=String.fromCharCode(...bytes.subarray(i,i+16384));
  return btoa(binary);
 }
 function validate(data){
  check(object(data)&&object(data.storage)&&Array.isArray(data.projects)&&Array.isArray(data.fonts));
  for(const [k,v] of Object.entries(data.storage)){
   check(owned(k)&&typeof v==='string');
   if(k.startsWith(v74r3AutoKey('')))check(v==='on');
  }
  const d=JSON.parse(data.storage[draft]);
  check(object(d)&&object(d.design)&&Array.isArray(d.custom)&&Array.isArray(d.savedRules)&&Array.isArray(d.selected)&&Array.isArray(d.scriptRules));
  check(d.custom.every(c=>c?.id&&c.name));
  const presets=JSON.parse(data.storage[DESIGN_PRESETS_KEY]??'[]');
  check(Array.isArray(presets));
  if(data.storage[V90_ORDER_KEY])check(object(JSON.parse(data.storage[V90_ORDER_KEY])));
  for(const list of [data.projects,data.fonts]){
   check(list.every(x=>object(x)&&typeof x.id==='string'&&x.id));
   check(new Set(list.map(x=>x.id)).size===list.length);
  }
  check(data.projects.every(p=>Array.isArray(p.selected)&&typeof p.title==='string'));
  check(data.fonts.every(f=>typeof f.name==='string'&&typeof f.data==='string'&&f.data.length));
  return data.projects.length+' projects, '+d.custom.length+' saved characters, '+d.savedRules.length+' saved rules, '+presets.length+' design presets and '+data.fonts.length+' uploaded fonts, plus your draft and settings.';
 }
 async function capture(){
  v99FlushTitleLayout();
  if(!persist())throw Error('Studio could not save your draft. Export it separately before continuing.');
  const storage=local();
  const [projects,fonts]=await Promise.all([dbGetAll(),dbGetPref(V90_FONT_KEY)]);
  const data={storage,projects,fonts:(fonts??[]).map(f=>({...f,data:encode(f.data)}))};
  validate(data);
  const payload=JSON.stringify(data);
  return JSON.stringify({format,version:1,created:new Date().toISOString(),checksum:await digest(payload),data});
 }
 function download(text,prefix='Studio'){
  downloadFile(prefix+'-'+new Date().toISOString().slice(0,19).replace(/:/g,'-')+'.sss-backup',text,'application/octet-stream');
 }
 const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 // Assign stable alternate IDs. A repeated import finds the same copy.
 function append(current,incoming,label,prefix,remap=x=>x){
  const map=new Map(), added=[], all=[...current];
  const ids=new Map(all.map(x=>[x.id,x]));
  const names=new Set(all.map(x=>canonicalProjectName(x[label])));
  for(const original of incoming){
   const item=remap(structuredClone(original));
   const name=item[label];
   check(typeof name==='string'&&typeof item.id==='string'&&!!item.id);
   let index=0;
   while(true){
    if(label==='title'&&original.libraryId===original.id)item.libraryId=item.id;
    for(const v of item.variants||[]){v.id=item.id;if(item.format)v.title=item.title}
    const found=ids.get(item.id);
    if(found&&equal(found,item))break;
    if(!found&&!names.has(canonicalProjectName(item[label]))){
     added.push(item);all.push(item);ids.set(item.id,item);names.add(canonicalProjectName(item[label]));
     break;
    }
    index++;
    item.id=prefix+original.id+'-copy'+index;
    item[label]=name+' (imported'+(index>1?' '+index:'')+')';
   }
   map.set(original.id,item.id);
  }
  return {map,added,all};
 }
 const ref=(map,id)=>map.get(id)??id;
 // The editor marks a brand new untitled sheet dirty on startup.
 function blank(d){
  const base=DEFAULT_DESIGN();
  base.backBackgroundColors=Object.fromEntries(BACK_STYLES.map(k=>[k,base.backThemeColor]));
  Object.assign(base,{separatorThickness:100,nightTitleFont:base.titleFont,nightSectionFont:'Cinzel Decorative',nightNameFont:base.nameFont});
  return !d.projectId&&d.title==='Untitled Script'&&!d.author&&!d.selected.length&&!d.scriptRules.length&&
   !d.nightOverrides&&!Object.keys(d.overrides).length&&!Object.keys(d.scriptRoles).length&&
   !Object.keys(d.decorPositions).length&&!d.hiddenJinxes.length&&d.orderMode==='sao'&&
   equal(d.backZones,[null,null,'title',null,null])&&Object.values(d.backEnabled).filter(Boolean).length===1&&
   d.backEnabled.title&&equal(d.backReaders,{night:false,fabled:true,rules:true,jinxes:true,players:true})&&
   Object.keys(d.design).every(k=>equal(d.design[k],base[k]));
 }
 function plan(src,dest,repeated){
  const storage={...dest.storage}, from=src.storage;
  const incoming=JSON.parse(from[draft]), active=JSON.parse(storage[draft]);
  const presetsOf=s=>JSON.parse(s[DESIGN_PRESETS_KEY]||'[]');
  const fresh=!repeated&&!dest.projects.length&&!active.custom.length&&!active.savedRules.length&&!dest.fonts.length&&
   !presetsOf(storage).length&&blank(active);
  const fonts=append(dest.fonts,src.fonts,'name','user-');
  const roles=append(active.custom,incoming.custom,'name','imported-');
  const rules=append(active.savedRules,incoming.savedRules,'title','imported-');
  const design=p=>{
   for(const key of Object.keys(p.design||{}))if(/font$/i.test(key))p.design[key]=ref(fonts.map,p.design[key]);
   return p;
  };
  const presets=append(presetsOf(storage),presetsOf(from),'name','imported-',design);
  function project(p){
   for(const variant of p.variants||[])project(variant);
   design(p);
   const role=id=>ref(roles.map,id);
   p.selected=p.selected.map(role);
   for(const key of ['custom','scriptRules','savedRules']){
    const map=key==='custom'?roles.map:rules.map;
    for(const entry of p[key]||[]){
     if(key!=='scriptRules')entry.id=ref(map,entry.id);
     if(entry.libraryId)entry.libraryId=ref(rules.map,entry.libraryId);
    }
   }
   for(const key of ['scriptRoles','overrides']){
    if(p[key])p[key]=Object.fromEntries(Object.entries(p[key]).map(([id,r])=>[role(id),{...r,id:role(r.id)}]));
   }
   for(const k of ['firstNight','otherNight'])if(Array.isArray(p.nightOverrides?.[k]))p.nightOverrides[k]=p.nightOverrides[k].map(role);
   for(const k of Object.keys(p.decorPositions||{}))if(role(k)!==k){
    p.decorPositions[role(k)]=p.decorPositions[k];delete p.decorPositions[k];
   }
   return p;
  }
  const records=[...src.projects];
  // On a populated site, keep the imported work in progress as a separate project.
  if(!fresh&&!repeated&&!equal(incoming,active)&&!blank(incoming)&&(incoming.dirty||!incoming.projectId||!records.some(p=>p.id===incoming.projectId))&&
    (incoming.selected.length||incoming.scriptRules.length||incoming.dirty||incoming.title!=='Untitled Script'||incoming.author)){
   const copy={...incoming,format:'simple-script-studio-project',version:5,id:'project-draft-'+(incoming.projectId||'unsaved'),title:(incoming.title||'Untitled Script')+' (draft)'};
   delete copy.projectId;delete copy.dirty;
   records.push(copy);
  }
  const projects=append(dest.projects,records,'title','project-',project);
  for(const [id,target] of projects.map){
   const key=v74r3AutoKey(target);
   if(!Object.hasOwn(storage,key)&&from[v74r3AutoKey(id)]==='on'&&projects.added.some(p=>p.id===target))storage[key]='on';
  }
  let merged=active;
  if(fresh){
   merged=project(incoming);
   merged.projectId=ref(projects.map,incoming.projectId);
   if(active.theme!=='coalpit'||active.finish!=='themes'||active.libraryPinned===false||Object.values(active.immersive||{}).some(v=>!v)){
    for(const key of ['theme','finish','immersive','libraryPinned'])merged[key]=active[key];
   }
  }
  merged.custom=roles.all;merged.savedRules=rules.all;
  storage[draft]=JSON.stringify(merged);
  if(presets.added.length)storage[DESIGN_PRESETS_KEY]=JSON.stringify(presets.all);
  for(const k of [LHF_FONT_STORAGE,USER_FONT_STORAGE])if(from[k]&&!storage[k])storage[k]=from[k];
  const orders=JSON.parse(storage[V90_ORDER_KEY]||'{}');
  for(const [key,list] of Object.entries(JSON.parse(from[V90_ORDER_KEY]||'{}'))){
   if(!Array.isArray(list)||['__proto__','constructor','prototype'].includes(key))continue;
   const group=key==='projects'?projects:key==='rules'?rules:roles;
   const added=new Set(group.added.map(x=>x.id));
   const ids=list.map(id=>ref(group.map,id)).filter(id=>added.has(id));
   if(ids.length)orders[key]=[...new Set([...(orders[key]||[]),...ids])];
  }
  if(Object.keys(orders).length)storage[V90_ORDER_KEY]=JSON.stringify(orders);
  for(const item of [...roles.added,...projects.added])for(const v of item.variants||[]){
   v.id=item.id;if(item.title)v.title=item.title;
  }
  const counts=[projects,roles,rules,presets,fonts].map(g=>g.added.length);
  const summary='Adding '+['project','character','rule','preset','font'].map((label,i)=>counts[i]+' '+label+(counts[i]===1?'':'s')).join(', ');
  return {storage,projects:projects.added,fonts:fonts.all,fresh,summary,empty:!fresh&&!counts.some(Boolean)};
 }
 function decode(f){return {...f,data:Uint8Array.from(atob(f.data),c=>c.charCodeAt(0)).buffer};}
 async function commit(next,previous){
  const db=await initDB();
  if(!db)throw Error('Project storage is unavailable.');
  const changes=Object.keys(next.storage).filter(k=>next.storage[k]!==previous.storage[k]);
  const fonts=next.fonts.map(decode);
  await new Promise((resolve,reject)=>{
   const tx=db.transaction(['projects','prefs'],'readwrite');
   const touched=[];
   tx.oncomplete=resolve;
   tx.onabort=()=>{
    for(const k of touched.reverse()){
     const old=previous.storage[k];
     if(old===undefined)localStorage.removeItem(k);else localStorage.setItem(k,old);
    }
    reject(Error('Import cancelled. Check browser storage and close other Studio tabs. Existing data has been kept.'));
   };
   const prefs=tx.objectStore('prefs');
   const read=prefs.get(V90_FONT_KEY);
   read.onsuccess=()=>{
    try{
     if(!equal((read.result||[]).map(f=>({...f,data:encode(f.data)})),previous.fonts))throw Error();
     for(const p of next.projects)tx.objectStore('projects').add(p);
     prefs.put(next.checksum,'studio-last-import');
     const last=prefs.put(fonts,V90_FONT_KEY);
     last.onsuccess=()=>{
      try{
       for(const key of changes){
        if(localStorage.getItem(key)!==(previous.storage[key]??null))throw Error();
        localStorage.setItem(key,next.storage[key]);touched.push(key);
       }
      }catch{tx.abort();}
     };
    }catch{tx.abort();}
   };
  });
 }
 async function restoreFile(file){
  const envelope=JSON.parse(await file.text(),(key,value)=>{
   check(!['__proto__','prototype','constructor'].includes(key));return value;
  });
  if(envelope?.format!==format||envelope.version!==1)throw Error('Choose a supported Studio backup, not a script or project file.');
  const data=envelope.data;
  check(await digest(JSON.stringify(data))===envelope.checksum);
  validate(data);
  const incoming=JSON.parse(data.storage[draft]);
  v68ValidateProject({...incoming,format:'simple-script-studio-project'});
  check(Array.isArray(incoming.hiddenJinxes)&&object(incoming.scriptRoles)&&object(incoming.overrides));
  check(data.fonts.every(f=>f.id==='User Font'||/^user-[a-zA-Z0-9-]+$/.test(f.id)));
  for(const p of data.projects){
   for(const v of [p,...(p.variants||[])])v68ValidateProject(v);
  }
  const previous=JSON.parse(await capture()).data;
  const next=plan(data,previous,await dbGetPref('studio-last-import')===envelope.checksum);
  next.checksum=envelope.checksum;
  if(next.empty){announce('No new items to import.',4000);return false;}
  const choice=await v56Decision('Import Studio Backup?',next.summary+'. '+(next.fresh?'Your backup will open in this empty Studio.':'Your current work stays open. Conflicting items are added as separate copies.')+' Only import your own trusted backup. Close other Studio tabs first. Studio will reload.','Import Backup');
  if(choice!=='confirm')return false;
  await commit(next,previous);
  location.reload();
  return true;
 }
 const save=$('export-studio'),load=$('import-studio');
 const picker=document.createElement('input');
 picker.type='file';picker.accept='.sss-backup';picker.hidden=true;$('backup24').append(picker);
 async function run(file){
  if(v68Replacing||v90FontBusy||!v90FontsReady||v69RenameBusy||v69MetaPending){
   announce('Wait for Studio to finish loading or saving, then try again.',4500,'error');return;
  }
  let reloading=false;
  v68Replacing=true;v68CancelAutoTimer();
  save.disabled=load.disabled=true;
  try{
   if(v68ActiveSave)await v68ActiveSave;
   $('v57-theme-modal').hidden=true;
   if(file)reloading=await restoreFile(file);
   else{download(await capture());announce('Studio backup ready. Keep this file private.',4500,'success');}
  }catch(error){
   announce(error instanceof SyntaxError?'Invalid backup file. Choose a Studio backup.':error.message,6500,'error');
  }finally{
   if(!reloading){save.disabled=load.disabled=false;v68Replacing=false;v68ScheduleAutoSave();}
  }
 }
 save.addEventListener('click',()=>run());
 load.addEventListener('click',()=>picker.click());
 picker.addEventListener('change',()=>{const file=picker.files[0];picker.value='';if(file)run(file);});
})();
