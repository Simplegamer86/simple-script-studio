"use strict";
/* Simple Script Studio — VersionR1. Keep project and browser storage keys stable. */

const ROLE_SOURCE = 'https://release.botc.app/resources/data/roles.json';
const NIGHT_SOURCE = 'https://release.botc.app/resources/data/nightsheet.json';
const JINX_SOURCE = 'https://release.botc.app/resources/data/jinxes.json';
const CATEGORIES = ['townsfolk','outsider','minion','demon','traveller','fabled','loric'];
const LABELS = {townsfolk:'Townsfolk',outsider:'Outsiders',minion:'Minions',demon:'Demons',traveller:'Travellers',fabled:'Fabled',loric:'Loric'};
const EDITIONS = {tb:'Trouble Brewing',snv:'Sects & Violets',bmr:'Bad Moon Rising',carousel:'Experimental',homebrew:'My Creations','homebrew-only':'My Homebrew Characters','fabled-loric':'Fabled & Lorics'};

// Small accurate starter collection, used ONLY if the full official file cannot be loaded.
const STARTER_ROLES = [
  {id:'washerwoman',name:'Washerwoman',team:'townsfolk',edition:'tb',ability:'You start knowing that 1 of 2 players is a particular Townsfolk.',firstNightReminder:'Show the Townsfolk character token. Point to both players.'},
  {id:'investigator',name:'Investigator',team:'townsfolk',edition:'tb',ability:'You start knowing that 1 of 2 players is a particular Minion.',firstNightReminder:'Show the Minion token and point to both players.'},
  {id:'chef',name:'Chef',team:'townsfolk',edition:'tb',ability:'You start knowing how many pairs of evil players there are.',firstNightReminder:'Give a finger signal.'},
  {id:'empath',name:'Empath',team:'townsfolk',edition:'tb',ability:'Each night, you learn how many of your 2 alive neighbours are evil.'},
  {id:'fortuneteller',name:'Fortune Teller',team:'townsfolk',edition:'tb',ability:'Each night, choose 2 players: you learn if either is a Demon. There is a good player that registers as a Demon to you.'},
  {id:'virgin',name:'Virgin',team:'townsfolk',edition:'tb',ability:'The 1st time you are nominated, if the nominator is a Townsfolk, they are executed immediately.'},
  {id:'monk',name:'Monk',team:'townsfolk',edition:'tb',ability:'Each night*, choose a player (not yourself): they are safe from the Demon tonight.'},
  {id:'ravenkeeper',name:'Ravenkeeper',team:'townsfolk',edition:'tb',ability:'If you die at night, you are woken to choose a player: you learn their character.'},
  {id:'drunk',name:'Drunk',team:'outsider',edition:'tb',ability:'You do not know you are the Drunk. You think you are a Townsfolk character, but you are not.'},
  {id:'saint',name:'Saint',team:'outsider',edition:'tb',ability:'If you die by execution, your team loses.'},
  {id:'baron',name:'Baron',team:'minion',edition:'tb',ability:'There are extra Outsiders in play. [+2 Outsiders]'},
  {id:'poisoner',name:'Poisoner',team:'minion',edition:'tb',ability:'Each night, choose a player: they are poisoned tonight and tomorrow day.'},
  {id:'imp',name:'Imp',team:'demon',edition:'tb',ability:'Each night*, choose a player: they die. If you kill yourself this way, a Minion becomes the Imp.'}
];
const STARTER_NIGHTS = {
  firstNight:['dusk','minioninfo','demoninfo','poisoner','washerwoman','investigator','chef','empath','fortuneteller','dawn'],
  otherNight:['dusk','poisoner','monk','imp','ravenkeeper','empath','fortuneteller','dawn']
};
const SPECIAL_NIGHTS = {dusk:'Dusk',dawn:'Dawn',minioninfo:'Minion Info',demoninfo:'Demon Info'};

const $=id=>document.getElementById(id);
const safe=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const validIcon=value=>/^(https:\/\/|data:image\/(png|jpeg|webp|gif|svg\+xml);base64,)/i.test(String(value||''));
const isCustom=r=>!!r&&(r.edition==='homebrew'||r.__override||r.creationKind);
const officialSource=r=>r?.sourceOfficialId||r?.modifiedFrom||null;
const BASE_TEAMS=['townsfolk','outsider','minion','demon'];
// Stable palette keys preserve the illustrated selections from R1UI.19.
const THEMES=[
 {id:'coalpit',name:'Furnace',bg:'#171516',accent:'#ff8926'},
 {id:'obsidian',name:'Obsidian',bg:'#071417',accent:'#1ce3ce'},
 {id:'arora',name:'Aurora',bg:'#524094',accent:'#ff9896'},
 {id:'gaia',name:'Elderwood',bg:'#34534b',accent:'#895333'},
 {id:'archivist',name:'Archivist',bg:'#f4e6cf',accent:'#81162a'}
];
const FONTS=[['Dumbledor',"'Dumbledor 1','Dumbledor','Cinzel',Georgia,serif"],['LHF Unlovable',"'LHF Unlovable',Georgia,serif"],['Cinzel Decorative',"'Cinzel Decorative',Georgia,serif"],['Cinzel',"'Cinzel',Georgia,serif"],['IM Fell English',"'IM Fell English',Georgia,serif"],['Cormorant Garamond',"'Cormorant Garamond',Georgia,serif"],['Georgia','Georgia,serif'],['Libre Baskerville',"'Libre Baskerville',Georgia,serif"],['Arial','Arial,sans-serif'],['Verdana','Verdana,sans-serif'],['User Font',"'SSS User Font',Georgia,serif"]];
// V9.8 title-only registry. Keep the old FONTS entries for other selectors and saved projects.
const V98_TITLE_FONTS=Object.freeze(["Dumbledor", "LHF Unlovable", "Cinzel Decorative", "Antique Quest", "Angel Rhapsody", "They Perished", "The Immortal", "Chapters", "A Theme for Murder", "Fiddums Family", "Irish Sketches FS", "Colchester Black", "Demon Blade"]);
const V98_TITLE_FACTORS=Object.freeze({"Dumbledor": 1, "LHF Unlovable": 0.82, "Cinzel Decorative": 0.68, "Antique Quest": 0.68, "Angel Rhapsody": 0.67, "Victorian Decade": 0.68, "They Perished": 0.97, "The Immortal": 0.72, "Chapters": 0.732, "A Theme for Murder": 1.032, "Fiddums Family": 0.715, "Irish Sketches FS": 0.95, "Colchester Black": 0.86, "Demon Blade": 0.91});
const V98_LOCAL_TITLE_FAMILIES=Object.freeze({"Dumbledor": "Dumbledor 1", "LHF Unlovable": "LHF Unlovable", "Cinzel Decorative": "Cinzel Decorative", "Antique Quest": "SSS Antique Quest", "Angel Rhapsody": "SSS Angel Rhapsody", "Victorian Decade": "SSS Victorian Decade", "They Perished": "SSS They Perished", "The Immortal": "SSS The Immortal", "Chapters": "SSS Chapters", "A Theme for Murder": "SSS A Theme for Murder", "Fiddums Family": "SSS Fiddums Family", "Irish Sketches FS": "SSS Irish Sketches FS", "Colchester Black": "SSS Colchester Black", "Demon Blade": "SSS Demon Blade"});
// V10.4: optical caps on Back Page only. Measured from the actual bundled
// core glyphs; intentionally do not change the script/night title size factors.
const V104_BACK_TITLE_FACTORS=Object.freeze({"Dumbledor":1.06,"LHF Unlovable":0.78,"Cinzel Decorative":0.58,"Antique Quest":0.51,"Angel Rhapsody":0.82,"Victorian Decade":0.68,"They Perished":0.72,"The Immortal":0.7,"Chapters":0.8784,"A Theme for Murder":1.3416,"Fiddums Family":0.84,"Irish Sketches FS":0.99,"Colchester Black":0.9,"Demon Blade":0.82});
// V10.5 — independent Script Page sizing. The five visually undersized
// faces grow toward the reference body height, with deliberately restrained
// changes to ornamental/narrow faces. All other approved sizes stay unchanged.
const V105_SCRIPT_TITLE_FACTORS=Object.freeze({"Dumbledor":1,"LHF Unlovable":0.82,"Cinzel Decorative":0.68,"Antique Quest":0.68,"Angel Rhapsody":0.87,"Victorian Decade":0.816,"They Perished":0.873,"The Immortal":0.94,"Chapters":0.732,"A Theme for Murder":1.42,"Fiddums Family":0.89375,"Irish Sketches FS":0.95,"Colchester Black":1.08,"Demon Blade":1.12});
// V10.6: preferred author lift in physical millimetres relative to the
// preceding V10.5 settled position. Never apply it twice or cross solid ink.
const V106_AUTHOR_LIFT_MM=Object.freeze({"Dumbledor":2,"LHF Unlovable":1.5,"Angel Rhapsody":1.5,"Victorian Decade":1,"They Perished":1.5,"The Immortal":1.5,"Chapters":2.5,"A Theme for Murder":5,"Fiddums Family":3.5,"Irish Sketches FS":1.5,"Colchester Black":1.5,"Demon Blade":2});
const V105_SCRIPT_TOP_CLEARANCE=new Set(["Dumbledor","Cinzel Decorative","Antique Quest","Angel Rhapsody","Chapters","Fiddums Family"]);
const V105_SCRIPT_AUTHOR_CLEARANCE=new Set(["LHF Unlovable","Victorian Decade"]);
const V100_FLAIR_FONTS=Object.freeze(["Dumbledor", "Cinzel", "Cinzel Decorative", "The Immortal", "Colchester Black", "LHF Unlovable"]);
const V100_SIMPLE_FONTS=Object.freeze(['Arimo','Alegreya Sans','Alice','Courgette','Courier Prime']);
for(const name of V100_SIMPLE_FONTS){
 const fallback=name==='Arimo'?'Arial,sans-serif':'"SSS Arimo",Arial,sans-serif';
 FONTS.push([name,'"SSS '+name+'",'+fallback]);
}
// Old project and preset IDs remain usable even when they no longer appear in the menu.
const legacyBodyFonts=Object.freeze(["Arial", "High Tower Text", "Harrington", "Maiandra GD", "MeathFLF", "Monotype Corsiva", "Newsreader"]);
FONTS.push(...[["High Tower Text", "'High Tower Text',Georgia,serif"], ["Harrington", "'Harrington',Georgia,serif"], ["Maiandra GD", "'Maiandra GD',Arial,sans-serif"], ["MeathFLF", "'MeathFLF',Georgia,serif"], ["Monotype Corsiva", "'Monotype Corsiva',Georgia,serif"], ["Newsreader", "'SSS Newsreader',Georgia,serif"], ["Open Sans", "'SSS Open Sans',Arial,sans-serif"]]);
// V10.1: withdraw the troublesome shipped face without deleting unrelated browser fonts.
const V101_WITHDRAWN_TITLE='Face Your Fears',V101_SAFE_TITLE='Dumbledor';
const v101WithdrawnCustomFonts=new Set();
function v101WithdrawnFontId(id){return id===V101_WITHDRAWN_TITLE||/victoriandecade/i.test(String(id).replace(/[^a-z0-9]/gi,''))||v101WithdrawnCustomFonts.has(id);}
async function v101WithdrawnFontData(data){
 if(!data||data.byteLength!==803740)return false;
 // Cheap fingerprint gate; verify exact digest on browsers with Web Crypto.
 let h=2166136261;for(const b of new Uint8Array(data))h=Math.imul(h^b,16777619);
 if((h>>>0)!==3393973874)return false;
 try{if(globalThis.crypto?.subtle){const sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),n=>n.toString(16).padStart(2,'0')).join('');return sha==='dbc50368cdc674886a533e412c4134db5defecd1835b4546675420a8f0a3b256';}}catch{}
 return true;
}
function v101MigrateWithdrawnFonts(design){
 let changed=false;
 for(const key of ['titleFont','sectionFont','nameFont','abilityFont'])if(v101WithdrawnFontId(design[key])){
  design[key]=key==='abilityFont'?'Arimo':key==='titleFont'?'Cinzel Decorative':V101_SAFE_TITLE;changed=true;
  if(key==='titleFont')design.titleOpticalV1=true;
 }
 // Night Sheet fonts follow the Script design; prevent old independent references too.
 for(const [night,front] of [['nightTitleFont','titleFont'],['nightSectionFont','sectionFont'],['nightNameFont','nameFont'],['nightAbilityFont','abilityFont']])if(v101WithdrawnFontId(design[night])){design[night]=design[front]||V101_SAFE_TITLE;changed=true;}
 return changed;
}
// GitHub Pages indexes each font folder. Keep predefined families available offline too.
// Keep curated faces on their original CSS families and optical adjustment tables.
const studioFontLabels = new Map();
const studioFontSort = new Intl.Collator('en', {sensitivity:'base', numeric:true});
function studioFontLabel(id){
 return studioFontLabels.get(id) || (String(id).startsWith('library:') ? id.slice(8).split('/').pop().replace(/\.(ttf|otf|woff2?)$/i,'') : id);
}
async function loadStudioFonts(){
 if(!/^https?:$/.test(location.protocol) || !document.fonts) return;
 await Promise.all([
  loadFontFolder('title-fonts','font-title','titleFont'),
  loadFontFolder('header-fonts','font-section','sectionFont'),
  loadFontFolder('character-fonts','font-name','nameFont'),
  loadFontFolder('body-fonts','font-ability','abilityFont')
 ].map(task=>task.catch(error=>console.warn('Font folder unavailable',error))));
}
async function loadFontFolder(folder,selectId,designKey){
 const title=selectId==='font-title', body=selectId==='font-ability';
 const manifest = await fetch(folder+'.json',{cache:'no-cache'});
 if(!manifest.ok) return;
 const files = await manifest.json();
 if(!Array.isArray(files)) return;
 const existing = new Set(body?V100_SIMPLE_FONTS.map(n=>n.replaceAll(' ','-')+'.ttf'):[]);
 if(title) for(const sheet of document.styleSheets){
  if(!sheet.href || !new URL(sheet.href).pathname.endsWith('/title-fonts.css')) continue;
  for(const rule of sheet.cssRules){
   const src = rule.style?.getPropertyValue('src') || '';
   const match = src.match(/url\(["']?title-fonts\/([^"')]+)/);
   if(match) existing.add(match[1]);
  }
 }
 const names = [...new Set(files)].filter(n=>typeof n==='string' && /^[^/\\\x00-\x1f]+\.(ttf|otf|woff2?)$/i.test(n) && !existing.has(n)).sort();
 if(!names.length) return;
 const loaded = new Map();
 // Limit simultaneous downloads. One damaged file must not disable the other fonts.
 let next = 0;
 async function worker(){
  while(next < names.length){
   const i=next++, name=names[i];
   const controller=new AbortController(), timer=setTimeout(()=>controller.abort(),15000);
   try{
    const response=await fetch(folder+'/'+encodeURIComponent(name),{signal:controller.signal});
    if(!response.ok) continue;
    const bytes=await response.arrayBuffer();
    if(await v101WithdrawnFontData(bytes)) continue;
    const label=(await v90ReadFontName(bytes,name)).trim().slice(0,120);
    if(!label || v101WithdrawnFontId(label) || v101WithdrawnFontId(name)) continue;
    const family='SSS Shared '+folder+' '+i;
    const face=await new FontFace(family,bytes).load();
    loaded.set(name,{face,family,label});
   }catch(error){console.warn('Skipping unavailable studio font',name,error);}
   finally{clearTimeout(timer);}
  }
 }
 await Promise.all(Array.from({length:Math.min(4,names.length)},worker));
 if(!loaded.size) return;
 await document.fonts.load('500 32px '+FONTS[0][1]).catch(()=>[]);
 const select=$(selectId);
 const curated=title?V98_TITLE_FONTS:body?V100_SIMPLE_FONTS:V100_FLAIR_FONTS;
 const labels=new Set(curated.map(n=>n.toLowerCase()));
 const key=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
 const aliases=new Map(curated.map(n=>[key(n),n]));
 const vendorNames={
  dum1:'Dumbledor',dumbledor1:'Dumbledor',victoriandecadedemoversion:'Victorian Decade',
  antiquequestst:'Antique Quest',angelrhapsodyregular:'Angel Rhapsody',chaptersdemo:'Chapters',
  irishsketchesfsitalic:'Irish Sketches FS',fiddumsfamilyfont:'Fiddums Family',
  cinzelregular:'Cinzel',cinzeldecorativeregular:'Cinzel Decorative'
 };
 for(const [vendor,id] of Object.entries(vendorNames))if(curated.includes(id))aliases.set(vendor,id);
 if(body)for(const id of legacyBodyFonts)aliases.set(key(id),id);
 const bound=new Set();
 for(const name of names){
  const entry=loaded.get(name);
  if(!entry) continue;
  const {face,family,label}=entry;
  // Preserve the original IDs for tuned faces, including uploads with vendor filenames.
  const stem=name.replace(/\.[^.]+$/,'');
  const known=aliases.get(key(stem)) || aliases.get(key(label));
  if(known && !bound.has(known)){
   bound.add(known);
   document.fonts.add(face);
   const row=FONTS.find(([id])=>id===known);
   if(body && legacyBodyFonts.includes(known)){
    for(const opt of [...select.options])if(opt.value===known)opt.remove();
    select.add(new Option(known,known));
   }
   if(row)row[1]='"'+family+'",'+row[1];
   continue;
  }
  const id='library:'+(title?'':folder+'/')+name;
  const display=labels.has(label.toLowerCase()) ? label+' ('+name+')' : label;
  labels.add(label.toLowerCase());
  document.fonts.add(face);
  studioFontLabels.set(id,display);
  FONTS.push([id,'"'+family+'",Georgia,serif']);
  if(title){v98LoadedUserFonts.add(id);v98CalibrateCustomFont(id);}
  for(const opt of [...select.options]) if(opt.value===id) opt.remove();
  select.add(new Option(display,id));
 }
 if(title) v90SyncFontPicker();
 if(body) v100BodyOptics.clear();
 v67NameOptics.clear();
 if(bound.size || studioFontLabels.has(state.design[designKey])) v90FontRender();
}

const v98CustomTitleFactors=new Map();
const v98LoadedUserFonts=new Set();
for(const [name,family] of Object.entries(V98_LOCAL_TITLE_FAMILIES)){
 if(!FONTS.some(f=>f[0]===name))FONTS.push([name,'"'+family+'",Georgia,serif']);
}
function v98MedianCapHeight(font){
 try{
  const ctx=document.createElement('canvas').getContext('2d');if(!ctx)return 0;
  ctx.font='500 256px '+font;
  const heights=[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(c=>{const m=ctx.measureText(c);return (m.actualBoundingBoxAscent||0)+(m.actualBoundingBoxDescent||0);}).filter(n=>Number.isFinite(n)&&n>0).sort((a,b)=>a-b);
  return heights.length>=20?(heights[Math.floor((heights.length-1)/2)]+heights[Math.floor(heights.length/2)])/2:0;
 }catch{return 0;}
}
function v98CalibrateCustomFont(id){
 const entry=FONTS.find(f=>f[0]===id);if(!entry)return;
 const actual=v98MedianCapHeight(entry[1]),reference=v98MedianCapHeight(FONTS[0][1]);
 const factor=actual>0&&reference>0?Math.min(1.65,Math.max(.45,reference/actual)):1;
 v98CustomTitleFactors.set(id,factor);
}
function v98TitleFactor(design=state.design){
 // Old projects and presets keep their original sizing until a new font is chosen.
 if(design.titleOpticalV1!==true)return 1;
 const factor=Object.hasOwn(V98_TITLE_FACTORS,design.titleFont)?V98_TITLE_FACTORS[design.titleFont]:v98CustomTitleFactors.get(design.titleFont);
 return Number.isFinite(factor)&&factor>0?factor:1;
}
function v104BackTitleFactor(design=state.design){
 const factor=Object.hasOwn(V104_BACK_TITLE_FACTORS,design.titleFont)?V104_BACK_TITLE_FACTORS[design.titleFont]:v98TitleFactor(design);
 return Number.isFinite(factor)&&factor>0?factor:1;
}
function v98TitleScale(design=state.design){return (Number(design.titleSize)||100)/100*v98TitleFactor(design);}
function v105ScriptTitleFactor(design=state.design){
 // Preserve the V9.8 opt-in for legacy saved projects and custom font calibration.
 if(design.titleOpticalV1!==true)return v98TitleFactor(design);
 return Object.hasOwn(V105_SCRIPT_TITLE_FACTORS,design.titleFont)?V105_SCRIPT_TITLE_FACTORS[design.titleFont]:v98TitleFactor(design);
}
function v105ScriptTitleScale(design=state.design){return (Number(design.titleSize)||100)/100*v105ScriptTitleFactor(design);}
function v98TitleCycle(options,current,direction){
 const eligible=options.filter(o=>!o.disabled);
 if(!eligible.length)return null;
 const at=eligible.findIndex(o=>o.value===current),d=direction<0?-1:1;
 if(at===-1)return eligible[d<0?eligible.length-1:0].value;
 return eligible[(at+d+eligible.length)%eligible.length].value;
}
function v98SetTitleFont(id,keepScroll=false,quick=false){
 if(!id||v101WithdrawnFontId(id)||!FONTS.some(f=>f[0]===id))return false;
 if(state.design.titleFont===id&&state.design.titleOpticalV1===true)return false;
 state.design.titleFont=id;state.design.titleOpticalV1=true;
 if(quick){
  // Same project state as the dropdown, but only title-specific properties.
  // Avoid applyDesign/renderPreview/renderNightPageMode on the audition path.
  state.design.nightTitleFont=id;
  const root=document.documentElement.style,family=FONTS.find(f=>f[0]===id)[1];
  root.setProperty('--font-title',family);
  root.setProperty('--night-font-title',family);
  root.setProperty('--title-scale',String(v98TitleScale()));
  const select=$('font-title');
  for(const opt of [...select.options])if(opt.dataset.legacy&&opt.value!==id)opt.remove();
  select.value=id;v90SyncFontPicker();
  v99QueueTitleLayout();
  return true;
 }
 markDirty();applyDesign();renderPreview(keepScroll);renderNightPageMode();return true;
}
// Warm all the local fonts in advance, including the exact 500 title weight.
// Each load settles independently so a bad font cannot stop the app.
function v98WarmTitleFonts(){
 if(!document.fonts?.load)return;
 Promise.allSettled([...new Set([...V98_TITLE_FONTS,...V100_FLAIR_FONTS,...V100_SIMPLE_FONTS,'Newsreader'])].map(id=>{
  const family=FONTS.find(f=>f[0]===id)?.[1]||'Georgia';
  return document.fonts.load('500 32px '+family,'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!');
 })).then(()=>{
  for(const id of v98LoadedUserFonts)v98CalibrateCustomFont(id);
  if(state.view==='builder'&&!v54PrintBusy){
   document.documentElement.style.setProperty('--title-scale',String(v98TitleScale()));
   fitBackTitles();fitFrontTitleIllustration();fitVisibleNightSheets();scheduleLayoutChecks();
  }
 });
}
const SAO_ORDER=['you start knowing','at night','each dusk*','each night','each night*','each day','once per game, at night','once per game, at night*','once per game, during the day','once per game','on your 1st night','on your 1st day','you think','you are','you have','you do not know','you might','you','when you die','when you learn that you died','when','if you die','if you died','if you are “mad”','if you','if the demon dies','if the demon kills','if the demon','if both','if there are 5 or more players alive','if','all players','all','the 1st time','the','good','evil','players','minions'];
const DEFAULT_ENHANCED_EFFECTS=()=>({icons:true,iconOutline:true,title:false,separators:false,sidebar:true,tomd:false,body:false,weathered:true,sepiaLines:false,asterisk:true});
const DEFAULT_BACK_TITLE_EFFECTS=()=>({outline:true,extrusion:true,texture:true,gradient:true,shadow:true,depth:1,outlineScale:.6,textureStrength:100,gradientStrength:70,shadowStrength:8});
function hf145Vars(){const x=state.design.hf145||DEFAULT_HF145();return Object.entries(x).map(([k,v])=>`--hf145-${k}:${v}${k.endsWith('Opacity')?'%':'px'}`).join(';');}
const DEFAULT_HF145=()=>({outlineWidth:.18,iconBlur:1.6,iconX:1.5,iconY:1.5,iconOpacity:22,bodyBlur:.65,bodyX:.6,bodyY:.9,bodyOpacity:30,tomdBlur:.65,tomdX:.85,tomdY:1.2,tomdOpacity:42});
const R101_TITLE_STYLES=Object.freeze([{id:'ornate',label:'Arkane'},{id:'ivory',label:'Ivory'},{id:'obsidian',label:'Void'}]);
const R101_IVORY_TEXTURE='data:image/webp;base64,UklGRuIhAABXRUJQVlA4WAoAAAAwAAAAewIA1QAASUNDUMgBAAAAAAHIAAAAAAQwAABtbnRyUkdCIFhZWiAH4AABAAEAAAAAAABhY3NwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAA9tYAAQAAAADTLQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlkZXNjAAAA8AAAACRyWFlaAAABFAAAABRnWFlaAAABKAAAABRiWFlaAAABPAAAABR3dHB0AAABUAAAABRyVFJDAAABZAAAAChnVFJDAAABZAAAAChiVFJDAAABZAAAAChjcHJ0AAABjAAAADxtbHVjAAAAAAAAAAEAAAAMZW5VUwAAAAgAAAAcAHMAUgBHAEJYWVogAAAAAAAAb6IAADj1AAADkFhZWiAAAAAAAABimQAAt4UAABjaWFlaIAAAAAAAACSgAAAPhAAAts9YWVogAAAAAAAA9tYAAQAAAADTLXBhcmEAAAAAAAQAAAACZmYAAPKnAAANWQAAE9AAAApbAAAAAAAAAABtbHVjAAAAAAAAAAEAAAAMZW5VUwAAACAAAAAcAEcAbwBvAGcAbABlACAASQBuAGMALgAgADIAMAAxADZBTFBIHwAAAAEPcPj/iIigJmAaBvxb56IjEf2fACst/sN/+A//dRIAVlA4IMwfAACw8ACdASp8AtYAPm00lUgkIqIhJVW60IANiWlmYulWL5C9+tGubf+5xOx88LHXyEUJbSkMHA4SIRwH8I/qGuDYA2gKjz/eeN/7LvwCyVo+5E/frN/MjVz515EPon+r/+u6T/E//v+n7zP//pL/P/+/JR/0suS+ckn//3pA5p/+fUox081P93o/1pX//9kwPzSgNVWQ+5xgqoDfbIJXTAsW/zCwZSU8AB/3jezpajF3MqkpNPZiUdxn0bLh1EKuu6OLN65O9w484k0flz0AxXjsvX5cKzK43hC3vOqusRN7vGrC9wbPgXgoVjp385aLBKW82AxirtNwzZrCnT+5Z8uFuPSS1PyMPFPR8XgK7l4SxCus3NOgqbOXb41BW9EOhn/UdZu5y/CsZcbY3sJM4LR1fZTJo+KWPxTcaL/aOrMK/BvA48mjH6BKxRmJxXj765eL2gpcqKk9Nxwv9KB4F9ywszh6f0WX6D4Kf9tLxFO2b9/2WoqSRJq035S6yQYUIHvq+yxahZrdY/VkHpRVOmUx/j5jVxo8+BghgBVYTspctygMcHHCoMk9TeAlfQSYDEE9OTJnZK5qHgizj7dfAJgsXzb4CCVfTet3ByU7zWrPNkjFQjNKBSNil2VSIi0h6mPjTjxVMfm+etAZ7d5vA8/OcKTONVfnXyq4fJZRw1QYpAqDPJJaxoE6C+1SRhP8kQQqPl+9artjbzWSjz2zA6VXKgzrLXnymuKis8bc1NDN89QwmqIymi+fSxAQ09jLKhDoAbvqcDBDHAc1YnbbYIci7LCu4EK5piNgPkLz4ImVBfOW/E425bHIGxFfFfHNZWdY0BXunHcaEMUa5QTORg6/CGR1jmBWPAjwahcSLU0RsPqfJe6TAYb8Id1PQB7l6/LzdYF4vuygCU1lJ8iP/sgvr9kP9QlF/ANVKLr2aA8DoodFOR1UkF7yKTD/1JiVYWtg5eW77TgZXXxqmQ6Igkcf6LpUlvdz1zZtm71nrNf6pWljZDDCb5K0RpKhAfl/uCUseIqsQEdlvjcGRtVC4k7qW4zunyc0Bg6TBn7X7+hgXe7IK7eQUV0ZfOz5Oa0k6TMD0dOLopT4yPY/JOavQvbp6msrsP219bwOTKI1wm8DHnWi0nSx9+whBIYmfUmP5TUkCfPkczIhJZ3Ihi34h7L/a4/hyP/R+27jM6EnBSpryejSXYvamYIhwna65lZK0tpuD1DZsSzurnNuNwlqK3Xl5xDDpS3AUEnhOiSeG6LUTZQ0nnYPvXrsgGlZESj1AL4xWg3W7uvhyMoc5czhnNyEHNgnxlzhgksfOZA66fVsv/WeqLYT6D+5Mq4AlYkIGDrS/iIJQhs8UH/m7iLGXAShjI81PQ7ueOP8DSlJMP7IWBPqD0xeIh3RpkrVP0iRponUD8Tc3xddfEOeLtwdexq/LqIuHEwdnNokJbBOIt3W5hnViZPq5EUtoCB/DkSR2zmG9mUlQcDgHiROpOY3PKFWpGi/aiQOQlaQWlVwqRPXGBDxihOtNXHHLMTVeXoxWrK7BHEYuJ40oN0S2Gy62BGdCQ1hbtvFp2N5gLyj5PtN7P5PQx84WLxCn+AupNy6Pt17Lzyrkesf+3AyDfgH+ISGuYcRFjskQZRPZ5i1i7qN43qH9exQKkNsPzqGZ182SGk+cVXaF9z61YAFB/r9k5ZPyzknUO3V83lWNT4SM8UOryo5JPYha6U2KbpcqfCWke6vPmgxyXSXwFY5GYGGIyYj4Xy8EB6IWB7OySzU3ZOoOY668hCrvXovZavfTOhh/W0W8V0UruCmuiIgN/RRVLxU83YxnukKNuGbKLwTcFkOumDHwWFBlfT/NI783P649uv0iBT4bxo9afpb991m1MM5LqHZBORH9vLmWvgiRbJR/kJGRvDDb6QpKjkWQSCQq/9G8XEMRQjw2M4B55IDwlj/SvYcUjfWOQfYj7LO5CmHn4QCqvYb6DVdV+R6yANe8x92W7A+V2W1NvWF7UDr/7Xe+2vZcbkO810LXDRXrCMWTyc85hETjC6IwSePhYopr5747CHhV0srJ2ziwi7sI7+iveK6u3Yb957FOwghWolM5sjXXVHWJCwnTkFsAdZkYngSG2Not81BJKEuYuLZFJ8Mgl7ba473L2jhR5ETK8k8DLrEylM+ZXpEfFUmpqoMMHTBBKkYKDX5S3vUoY3NOGIz4zxduIFR9qU0GRScVXMsZS360cLk27WChLbERk5/r9RRVTFXJHMQclzT/GfhibhRzqZxT2eWCbesoz486Txpz6pQvhEJeqjHxAwLAQD/9LYDmRAlWHDsnP+cs2aRulJNKClfI7CriAaQSWkYEa76deIqQmc1sO0XrQsCGGC/sBA8qalRmrt6Z4n1D4bidF0i2bKAmLmoQLMQ4QpES2CytjgeHkoKBSMljHcmzPQJqM4XUur2OnTsGmDwEkNnyR4rTviAnpst9moyi7exXHGxg/c8o9eGJsvIx7aANTdDWOER5k2fXX6SAhWQ2/XauvWhtR40riSMzRHaBh36PF5PbAs2pJGnqc0ZN19Ku14VGRtcXQQBEtHYj8z3Jp4qAAD+JXjs++e6gNF9VAtwN+vXT3w7j7q1QZaMh7AaOQyd0p0N3AEXifgy5n9cFBMnOz9ChLbDng1w8bLLivUj6plRIlwpawFGdPRMu+EHMqXsl/vvOmLQaOmW5e+iGCcYrbxu8nsWc5Wpt6FmHwOBjDJHQK1jBpDad+M0DqGaGaqUkmpYVzE+rfWfj9DuAmRod9cXgKvoyFq4xb1IKcXXXM8mDZVbSxqvsgjNblhEblmz7h4L8KOKL34p/FrMsjkPIJu5FsFW/C82KWF8hYehVwZ9lj3u90KTlfH/4bjF6UWP8CvjmXAgp1IhCrR9DjPKuBMS9QKf+eKA7iLq9To5DtjJhmceUqd6bF2hMTTwVv4IFhw4gKOAQoOwsAqVUoj2O2PRDEssV8H7uyaCysiNvw0pORFn/egOYnqutdrO+vPjqKtzcix/aJ0zoUbJfLiFKjHmNHmqVg7hMy38G19D4tPwxjOu9tMphyP3VMeYWulTZloypxX4pO7jBoHl7tpkUPzvn8BxvNhpbJmue6imi28MttZvjE+u2rZzdZDFDDNQrWFIeEvbuqkLIX7odLC34qXWmkBZwwWsHZcr3jhS0r3SMcqW6MqYv/U83Nl78cDfT04EzTNTQldHzgKkolPo4KRcZTYKVtBFDrTvqyWtDlQpB7+coVzv7HeklvIqbPTbNtZiSu0a5IAv1mJ+WsCyFfcNvaj8+3AtEaJ74J27LQvSimQnfOfROTdl9sj14YuBrscxARid+BlNcPtCjSD0xzsOM9NLgJpH+fafpXWap+AvDKUewKYFm9ml2NhKMfwcQfMjjJr+xKeE/hq6KPTmvg6ONWjTXw6DHgF6RvrOy3cdJ7604YLpfzufL+CHHwkwetFKhme8gNFdEEUcJifb/u01q/oM6flAVS3LdZ4x2yi7YsawFHotuDVDzdBb35/Z/ixrB/gKaFwKxEdlbLEcV75a+2y8acEoDnOI6Ss99hERqXSOTAcTA8EtmcmzC078FAhGdIv9bDfd6RLLsATPtcmunkxazNNzHyrIPjC2XampjveN56RmoVMU6V5++LlnFYV7vE2eCe4rUUYxb4VGnnQwMFlD2y+ScDnc/vCmm+QEc06XDDjAsnTmgCHvdIYDdciUKjCCm7QforRBF+XqwA0Zjq0lSuMdyqq3ljzceC3D6pdTPYgUYtV64BT3bExDTo8q/55J6Yo9FxbFOctqrz4lP7TKLKrelXgu0m8loz4Vk7yUj5C1euRb6QaxMtykdvsTL7s4Y+ZSE3s/Bf5cFdtNWp33ztJMUHMUs61YGAqlbpGOvQkTWvNRn1DKVZ0EH0lzyomjj0jAunxT6r359kmecSHMr0bH3GhJc6vWvWRgbj/tgsrqFTD3gSwzERdAMrGiZnNo5MW5s/6BzNqP6pUCQPcwL11GM1xbpbpYc5SO04SKxBHvXR8fee6erU8OWoczQ8BgM/XemyOqStK8M0se30/qtqosseGpMLJDH/QchfIt/2L498nv5Vi8nQPnsboUFU/5iuf9uKQUJHlyHbXRNIdP1PBQk7iuWgEGa1AGjKrP8tTutkVyhuvPXpnei9Vmg9lCi/vBMZ4roa7QppR+c2bSv98lx+0rMqESnD3Rxi2sW0QmmiFaJq5rIL6MX8GXQ7R5FyvSkdBGbP+NOHq6o+wurwAPbDqOT0Q3Up4We0BcZeSDLIyDDW3PVTPPvTTGbnWg8yPsCgAIC/SNhfuH4Y/fRcA8RmSO38nuHMfvREfuvsDsE3Gxmo0ek+bUTNUJmczI3Wo0U79+lwRhFzjvbTIHxSCXndB9zWoBpy19WE0Rlam7pOgkm8EQb9yJEwnt1n0PncGfVotM2eoJlI179Y/BbJSkeN2dVD2PPts7tUpRDjVvokv1BLqmgDt74jgqUEILDC9LHpuGS/owVLZKY8KGtXCyreQZOq8LbRc8OZPxQV5jJUVB+2fG0t8H7lA8HFqhKruj04ZgG43pQ5uweLfuf+MuxJYDWuLELRS7KBbN/zjoNmKOunlkPjVCgG4yeSpSeEpFKxxK2PKbuerkfW5XkbS5AtKjYX/qeh+RPEx6WddEm4xZlH3YYPep0LOoTVlDJVFVfuLQQBp4r6jHZ0e9NzwcjU78Lp2LlWlgINEbYiANTFvKQ0T9I3GUeN9uypiMdFiQu+fTncoOM6kNfYRPXFw4U/m/y/ivWv0ONggQruroKLUZUYMsjE7333ZyxDO56VAVtQmh9r1Eu2KO5Mw2d1rIkuWZE47FGSj0xbe186eFC2otRsgRJYCoihvvQ/9Qoq7CXgpvItv0NQNmhu6gDWQLZz9f/omV4//cSZFTqK2RgALTqauYlPSISzF3feLOJSaAs6TYWZ2yktcQe8WdrwVcLpV65YgCvpooDu2DOAyU3shuuKLV9FNQ5Qj56RvMpJ6WFBNXECumvjMB6FfxbiZ1Onl45CTUMUcjNGbipXZ4rByZjRquNx5ZbQhkUZFKYQcE1ABJz7jbJ6xDIms8HCqR/8HHkoIrEKe8rcSijUggEzrQKu135lDKiGl1J+lJMER9JguxDPQmRNbP89e32TMMO8AQ6Z6tA5EunOl8Xo5fvWPCxFItTbLa+BOGnnSODGfQQGynmqaD7bslOsIuAYMnwAgpC6hCtQRxZi76i5D33Asc4+YXDGlRDmv3n78+n12+GHty+x3uylUmOnskgGlaruXaBqeIo/YXfgqk1oGBoYoQu62KvsQ85ahbXN1UTCJoa1G5Q+IZxwkE4Mih6qiIzljWWIebM5d66fabHeYRe1dMnH9tKwMTg9yB9HB9BWZmud+5kemTdTH/gOv5m4GrYuPb9zt7Ukwgf9vknv/n1n3zD61I45FdUZcPyZnoMFHEXO4g29o1EEROkDJB2H/AFoO+ZdbKXjhs4JN6oD+NubhWywawiFO68eAVyvgBHpOxxWw1JEk39NYcQreT0FRPkakn8qXCSSHG1dSEQ4t+ZMuFIvH8U/rVlU8EUsisarzc4grbkYh7iCSs+0RMHFZ9t52RqrDIb/WkEsHlAqJ6hYAx0dSYTuGMfofaZcT0MCPiIsolPd1jE+nHme0w5R1bXF+Pt46olcmiLAsBGj2ukinkCZkEoQqe+c1oLaNsKLQ9YhlO/x+62xfvGAUpXmU6Z4Oxk1nDS+/tKAA7oP8hevlrMTtphaVV1KYCQwIXR7s4CjheaXDvBWIX0HUETSdMH9pxFINqrA/WxTKi0dBo61lacAVf4eyzXke/2QM4fQRgLgzyW5JrxXmvAa/Lu3GOD7PINYTeDsomp4A51iq5QLqmz8Ddi2po6Oj8lyezwI/Av9VGEOyDTIMjX6PX87wSPuOVPp0H3zIXMTRGzB9EjiwNEeSb1Tt1C9lLWAWtNdlpxdL0txdD5X2UWpxbstfvC2ywsV7kZiiZdk3VhOl4iFml3ntNfqHhUVtUU6y+I41nHsbgXtTB55rOBkxzxbIiScRErZ6b8s+oRW0F0hhAXYEiI9WyDlSWPWJaRRaK3/B0wmWB3sgkIC3nTuR4bpRfVOZLfIMcWox52jiz2OzRWBk+rUJ+SxLgQzSCqpAQT5JbH48JaK+n9xQQ3Kt9cIWVQ6DWsfrrdHeSzVOx4b/0YSOr69+yEdxiEPiB3mqCd7h0XnlgZ+zUw120VxgZscoESY/Ekf5ovqE2rSq2tnGKwrTB91bOKgjlMNxlfTRKUqDTmByLvTQpEwsHPgnp0BvQqMBMg4E2EbJ7Y83KL3FZO56rfizBWU7IIXRsqRIH3JaG7MxQhr6hQT3xjO4tUixh6Latur3SSbfTQ6twCNg90Vij9BQX6hFEiBwKVABuhYu04uzSAj1xeeKWp8iyQjWjcXEZWEXnz+7XxlrNQGgRTlfY1R2PTgHJEkZSSQXmeGDMj2Oxj8pFJGa+pcB1/7WxiSr1Rr6tXb5wWernkK+52tHvcerKI9iLo/mcHZN1k2wYW5+TVbbPfM7ZelgonjpUxp+0iJBvHLt55lJ0CZ7DJ9cJFMjeA2e+kgrT/BR8k7/vyJ3iE3nZGKpRogNgAyXV2hTNBf+B5ed6qj7fVF9dmNi+EXEBO/c22YUL/ztTbTbz7Zepze6yXXtZuKEa7YeYLL2TTL54lZi6i8t0JipXtBGoRrQp06GXHw9OgWVRofznuQBi6vjS28hN2HNaKaNxocUB12G6zi2TIe0CTlDsbiLkvGTElaDvWvumPzoFdbEoW7VDjuBM6cbyOFHIWGk4YGqBA/f7DQzuvtjNlffJDp3VnQKhfvoSYxXfaK+LFl3U5qllBj3HmszbiYBJT89F5Oocby7ud6PuatSUfzVU73WWetmds/br7O+JozqQ/TK2qUiYItQGw61Jqif9wrFTMDOSE2ny+e/+y1skg6pGU3ffCdwRcguVTKplQ7B3lOyDCPctBjiFGi2oAuxZjJaJf/BKZVo8zivaTTbedPXm8lcut/Bv5sbl/5eZ9EocOVdbHutqH6DGajw+fpHVFWwYk/ccpsIZUdtAxIMdY/f6x028pnK6Gj2Cig5YXQggrzXoTTKjBu8bYkjmb70pxBRhu0WpdU//84FuTLbNLqbXSNsyGQveJOCibB0Ctek38rh3dOU9h7++jRYS0j5VEOqlWOMK/k1PU2awODnwGez0xXgmynmgssJ9LEIdS0xgV99ecVmuaBQiN1TWcTRHLPKEuIzw/fsxwlK7wVVwHilYv5MnS+b1ALj4UPeUkWVUagXYsix+KiK7pwWE6x5C+SeFp4Q4M6uPnPS84Esm4uNPrt1PFT7vwTVN4/ISMF3TMEEVW2kUPMyoOO7Cs7tbsHY7S2cQf9RkdsM8y9ydw1i0jspUqvs5qE3txIi0ae6RT/Q9oWWRPkoyfVwH9aCUjWSMTWJHlc4A0A/0T1zdKsCNBOBAxSJj1bAufFsob+n2+t/1PFISyizsHYMIxA4iTcUIC6WIAGkeT4w4yvyk9b+sEbDOjPJIFuOzeCEuWN+TXdQn9T+1IapermgrwMnCAT7E0C/HG4WvZnqO00FUwwK0ymni6U5tC4VvFA6Sb0ZPHL6feyLKhfrgLhCFiKcL7u9SFIul0JP/SOe67u2MWHLqrYaGigHOTa39cbP4mNwk61owwelQIWbYhS4HWUS//6qN8R57r0WvEZdyw8f6iabA5/AgHwAVRYxue0XY9NKZiXSvLLiZ8afkyo/n8Te88Y1YJjCDFnaM8nD4MyHaUbqcUBFHtAyyZiqVfQL1PmgJkrJx8l10qns/uqLXlWKtLFW4cgQM1eqOLj5KXqm1CLCGPCa/eiZoAeyDx9bh9TdO6d0eubBmOG+1UFdKgTVwEzHN+LqasuUZ3QLfNxEjckzFfR1UUzlNm2JSgRiFrnRFbBxkff50Xg3bbgZXywLD9kC/QYv3fOf7sgDcLeW+hUIfAfcfzq/mWIJlVfm001JZOWCGLcCAaK08FSFZKYvpFL5mFyyTqqC+6PuRDVphh0pLRWp1R+monuGAa6YkCZOQtY1JjWk7zlzGGay51dvOZ3UjFcH41iYrDVpPXcEa0AqRofTSEdWgHgNx7HkOKAmUNomoeKiqeQsjGVd9jTPkzCLufbGuQxAZQBWrhKdOqzAhspjClYmFVX6/j/xTYivw1fF3RjT2Gjv/pm/m9ShoLNS4jAKd4wpA2hYsAxYRynyxVRnvy1w8mLJJK6PEYx/iEt/apA9T7/gJuWSyp3XkQllVj3URPTmyZs9YVuIAiH6Kd63yPh17C7MvloqRSiEoQXEpFiIr8dvTR+UrXSevuS4EgKXCy8oWXCRa6QjDOC6yvS/89pMNsXlwRNfjMQggwN+CqSwleDgB0DQ9UJSeoQr/F/UhMlNTx4ZKukicRJTElK7oZDx5xFNUwkMVCGyLWDppc+5MvHvETcXWFcTb/07qi9SZJh7x72pozLOecXIy0UJhPaz360pZit9RumHj99l1q1fmTUpqJbWgKvAiV8+01pQHflt8NFCmyIZk2byw52LEp2OGDG6OhsQu4obysfBLE2RssYJDZUQbZZ2Nw62Qq6C9N5D7aAeawsArJXSwXKqRyCeaBncB2BRsclyN5oLYQY/Jpc4tXk+8KJQSECuwXwotyGA0hl7Fo+UjMXnDWI0QBoCcAADjQ7xniIjoP8yf/9sM1PXTBI1KIvYY2pZXV937kVO/UdZJoIXFrVGwSbac3FU9ekJtIVRHwXq+jHizu7tXVF0t2aQ6tkVW7Dx2FwSosmX91Qhv1Vf59jGFTyyeOOgX2lS4YGf5Dw0ecsCob8w7m3gHn/bTVIkMWYrPWlV1JmkrZ3HmxFjRKWfExj6Qax7N7U6HXAcj9NdBIG1aJ5TR9phkU515MVKYCK61FbCnSNVR4fmgNkzoUaWcfZPItZ8gGJ+yt29MaoCpzYK+5lb8jp/08YTTPkcvNUHAiBavw3tw4MBI2Mx0xX/ahTO2nayZFa3IZtlPpNDzZn3pKTKSmKEXgkF0wgoQVvCbqauQm3SONVumN+W3pyY5iA85cYM+wCCkVkxxmrPtqMN5j+MOgaBmus7QrWjlbN70YUKY4fuNSOVsSp4anOl+bHZvAUo3e3lIuYo5FYXFqg9fjOL8s6boUP9s51EQmg/98hbE4MJtXEGc074QfwW4GYBzuh1gcSQDb9QTiVeqsF5YXWGOR0na4Up2ZpP0kIPdAAG9j42FLTU7+d2E8lw2F3EZdDOT9WYqfSydGViSa5muI0C4H84uhAAku8KL1l8xZpx6LTMhZIW6bJf762UuDQJHl7r6n6ihJlM6WdhmDC1WNFc6x2vGt4gB9I8+H/HTxFg34xP1HRnnA843Kp0YSC5A+rmp6PKIJFMbKHiTFASiLDnSy4fUVkZ9OrPIjtTtoWlYqgS1nsveX7suGtsR7z3y+PqQgTyU9IjgAF2JzJEtovoD1WmuhL+TMgidKpq3Jkn5wRKsO2eW1CEwVF+kqoce/NdiBSrRIlVO0vc+MjWZ/Ng4aVL9k+pmkNjHgfNfTgk0h7Xw1GAUdwp+OJIsJ15qCQLggloH7++DIGtZnXVoRkylRyPbLuRbbXYBxcLzT6Hc0vxItHB2GxyL32wlzYnFjGf7q3Ege8GfVhpsl043tpeDbSgg9E3l7JwyQiIwLzJAaT0vVHFWtfrkXL1tqPutHIBM54x+Ccwl9UUM+pfSaJyGEJxuJo/FNeFX7BgTm/8818MBX8sZNyBmXinZ/hDx9no0jSJfUx4/OXxxw/aIHRhI1NUINMMlyEOD5xC2go6devZs0HvTGrJBCBJcsuZA6WW2tJR/8UhzMmjE8rRtpJlVoZTkdyki3FJWzyy2YdHPwB0xxvNm9DY2waI3R+BmC5gbvlCbPVuRrWno9LBmD0tZMdEq2jTVouI3ZknZf+IAffXhyAyULmoW8kSMIMOxoQ6pZ/9LAilxk8XdAeZ0zhFfc55g+tKv8xFB2VTNnnzAVvtvawH8ScQa9Qu8rZUBriG+aixtJbG91H++yS4IUsL3nFE1dhd431qDKb4obvj/G2raJXTF7OYNuZTedDR6HUoQjR+rKRlBdYCElAiMKJZ/4DGd6Qz5fntViYS8O/JFYd0I3CF2eSgSbp8OmTCYgb51E6iFaPckDUpSyi/dHaY77TsOTo6y3V6OBZbx14ZanKiKlVKpN0WgZT6dw0JQdcCu2xqIArllHVCRIAMhDzasFP45iOADwCIZR4QRe7IFKfIsPyRi/fFPi+014GQASTvexb/Karb0dAxyjmKnu+J5C2DzIZU5X8oRx+U2VM2rHbocDD4M8kWVyFsNgoDPBLi2r4G8wFCCj164BuKrOQ9+ipiET/5VFh0kbHaP6iS9aD7EuscxsFJHinlxysKI3gBoJ95Bq6ZHiswhryXe8ZYR6vVk77LCYpPG9EFBR3Vd00XZTMI4BxHiSHm7N6dUpfggmSegLU163cGO73Vl6wrm1yLC4W2GbRW7SIutC5I7GZ0X4FPxa0unM/kbML2RR0gxnAwRR1Qbik9KX6GRdJwjSHWH/t+OED1r0xfdvPG4oRLvctyq/f29/eHtz6o/T6oEoy95ZJVFEDN7B+MXjN1YIFqL/6hbMBx5o4DjZdRijJyOBdG6RttPGoN4k6YHc0B0jQnyJ5rijb4ZPyh+NxZfhyrkgQagqvdvybFqN4/yZAfnx/j/Ba7/mfOSk0H8Riu+Bp/+LAtMfct/ZUU12R26LsN2zvxNS7//kQT3UC/pEEfgHVtX/PDb4XQLX3yF9pyHwbezlRAbE+/7CEKTUeDSVelJJzN/okBo8eAAjeOdQAAA';
function r101TitleStyle(value=state.design.backTitleStyle){return R101_TITLE_STYLES.find(s=>s.id===value)||R101_TITLE_STYLES[0];}
function r101NextStyle(value,direction){const n=R101_TITLE_STYLES.length,i=R101_TITLE_STYLES.indexOf(r101TitleStyle(value));return R101_TITLE_STYLES[(i+direction+n)%n].id;}
const DEFAULT_DESIGN=()=>({backTitleStyle:'ornate',hf145:DEFAULT_HF145(),backTitleEffects:DEFAULT_BACK_TITLE_EFFECTS(),heading:'stacked',titleFont:'Cinzel Decorative',sectionFont:'Cinzel',nameFont:'Cinzel',abilityFont:'Arimo',scriptAutoFit:true,scriptSpacingScale:1,iconSize:150,titleSize:200,headerSize:100,abilitySize:100,nightIconSize:100,nightTitleSize:100,nightHeaderSize:100,nightReminderSize:100,nightOrientation:'portrait',nightLayout:'C',nightInstructions:true,nightHeading:'stacked',nightAutoFit:true,nightAutoFitA:true,nightAutoFitB:true,nightCharacterSpacing:4.5,nightFontOverrides:{},nightLayoutSizes:{},scriptBackground:'aged',nightBackground:'aged',backBackground:'victorian',backBackgroundColors:{},backThemeColor:'#1c1b1b',titleOutlineScale:.6,readerBoxOpacity:15,sidebarEnabled:true,sidebarMatchBack:true,sidebarColor:'#1c1b1b',sidebarWidth:0.55,tomdColor:'coloured',titleColor:'#1c1b1b',headerOutline:false,titleOutline:false,scriptHeadersColored:true,scriptSeparatorColor:'coloured',separatorsBehindSidebar:true,scriptCharactersColored:true,scriptNameColor:'coloured',scriptTextColor:'black',nightCharactersColored:true,nightTextColor:'black',nightSetupColor:'purple',nameSize:100,nightNameSize:100,scriptLineSpacing:100,nightLineSpacing:100,enhancedMode:true,enhancedEffects:DEFAULT_ENHANCED_EFFECTS(),separatorThickness:150,vignetteChoice:'off',nightTitleFont:'Cinzel Decorative',nightSectionFont:'Dumbledor',nightNameFont:'Dumbledor',nightAbilityFont:'Arial'});
const state={nightView:'page',libraryPinned:true,official:STARTER_ROLES.map(r=>({...r})),nights:STARTER_NIGHTS,jinxData:[],hiddenJinxes:[],fullData:false,custom:[],overrides:{},scriptRoles:{},decorPositions:{},scriptRules:[],savedRules:[],selected:[],title:'Untitled Script',author:'',design:DEFAULT_DESIGN(),theme:'coalpit',finish:'themes',immersive:{},view:'builder',edition:'all',team:'all',query:'',fabledFilters:{fabled:true,loric:true},creationsTab:'homebrew',homeView:'compact',homeViews:{homebrew:'compact',modified:'compact'},orderMode:'sao',dirty:true,projectId:null,nightOverrides:null,previewPage:1,previewZoom:100,previewFit:false,backZones:[null,null,'title',null,null],backEnabled:{title:true,night:false,fabled:false,rules:false,jinxes:false,players:false,travellers:false},backReaders:{night:false,fabled:true,rules:true,jinxes:true,players:true},backLastZones:{}};
const editor={night:'firstNight',positions:{firstNight:-1,otherNight:-1},reminders:{firstNight:'',otherNight:''},image:'',imageRemoved:false,editingId:null,mode:'homebrew',returnView:'homebrew',baseRole:null};
let r4ImportLayout=null;
let pendingRoleSave=null,pendingRoleConflict=null,tipTimer=null,tipAnchor=null;const lastPointerPosition={x:0,y:0};
let ruleEditorContext='new',pendingRuleSpace=null,pendingRuleReplace=null,pendingRuleError=false,pendingCreationDelete=null,pendingJinxDelete=null;
let fabledTab='fabled',ruleDraft={id:null,instanceId:null,title:'',text:'',border:'none',background:'basic',alignment:'left',x:0,y:0,w:190,scale:1};
let dragNight=false,projectDB=null,dragNightRow=null;
const pendingNight={firstNight:null,otherNight:null};const pendingMoved={firstNight:null,otherNight:null};
const SIDEBAR_COLORS=['#1c1b1b','#892b36','#2d486b','#355a45','#61416e','#bc995b'];

const BACK_STYLES=['curtains','victorian','grunge'];
const BACK_PALETTE=['#1c1b1b','#2d486b','#892b36','#355a45','#61416e','#bc995b'];
function r13RestoreDesign(saved){
 const d={...DEFAULT_DESIGN(),...saved};
 if(saved&&typeof saved.sidebarMatchBack!=='boolean'){if(!saved.backThemeColor&&BACK_PALETTE.includes(saved.backBackgroundColors?.[saved.backBackground]))d.backThemeColor=saved.backBackgroundColors[saved.backBackground];d.sidebarMatchBack=d.sidebarColor===d.backThemeColor;}
 d.sidebarEnabled=true;d.scriptAutoFit=true;return d;
}
const R13_HEADING_STYLES=[['horizontal','Above Characters'],['stacked','Within Side Bar (stacked)'],['rotated','Within Side Bar (rotated)']];
function r13Cycle(items,current,delta){const i=items.findIndex(x=>x[0]===current);return items[((i<0?0:i)+delta+items.length)%items.length][0];}
// Preserve the project and preset preference while short sections need horizontal labels.
function headingLocked(roles=selectedRoles()){
 let outsiders=0,minions=0;
 for(const role of roles){
  if(role.team==='outsider')outsiders++;
  if(role.team==='minion')minions++;
 }
 return outsiders<3||minions<3;
}
function effectiveHeading(roles=selectedRoles()){
 return headingLocked(roles)?'horizontal':state.design.heading;
}
function syncHeadingPosition(){
 const group=$('heading-position-control'),label=$('r13-heading-current');
 const locked=headingLocked(),heading=locked?'horizontal':state.design.heading;
 const text=(R13_HEADING_STYLES.find(x=>x[0]===heading)||R13_HEADING_STYLES[1])[1];
 if(label.textContent!==text)label.textContent=text;
 group.setAttribute('aria-disabled',String(locked));
 group.querySelectorAll('button').forEach(b=>b.disabled=locked);
 if(locked){
  group.dataset.tooltip='Vertical headings need at least 3 Outsiders and 3 Minions to stay readable.';
  group.setAttribute('aria-description',group.dataset.tooltip);
  group.tabIndex=0;
 }else{
  if(group.dataset.tooltip && $('global-tooltip').textContent===group.dataset.tooltip)$('global-tooltip').hidden=true;
  delete group.dataset.tooltip;
  group.removeAttribute('aria-description');
  group.removeAttribute('tabindex');
 }
}
function r13SyncColorLink(){
 const linked=state.design.sidebarMatchBack===true;
 for(const [id,labelOn,labelOff] of [['r13-side-color-label','Side Bar & Back Page colour','Side Bar colour'],['r13-back-color-label','Background & Side Bar','Background Colour']]){const el=$(id);if(el)el.textContent=linked?labelOn:labelOff;}
 for(const b of document.querySelectorAll('[data-r13-color-link]')){
  b.setAttribute('aria-pressed',String(linked));b.setAttribute('aria-label',linked?'Unlink Side Bar and Back Page colours':'Link Side Bar and Back Page colours');b.title=b.getAttribute('aria-label');
  b.querySelector('.r13-link-on').hidden=!linked;b.querySelector('.r13-link-off').hidden=linked;
 }
}
function r13SetColor(source,color){
 if(!SIDEBAR_COLORS.includes(color))return false;
 const d=state.design;
 if(source==='side'||d.sidebarMatchBack)d.sidebarColor=color;
 if(source==='back'||d.sidebarMatchBack)d.backThemeColor=color;
 return true;
}
function r13ToggleColorLink(){
 const d=state.design;d.sidebarMatchBack=!d.sidebarMatchBack;
 if(d.sidebarMatchBack)r13SetColor(BACK_STYLES.includes(d.backBackground)?'back':'side',BACK_STYLES.includes(d.backBackground)?d.backThemeColor:d.sidebarColor);
}
function r13ApplyColorChange(){markDirty();applyDesign();renderPreview();renderNightPageMode();}
function backAsset(k){return `back-${k==='forest'?'grunge':k}-${Math.max(0,BACK_PALETTE.indexOf(state.design.backThemeColor))}.webp`;}
 // V10.9: independently selected sidebar palette; artwork follows the Back Page family.
 // Inherit continues to use the original distressed assets. Old Forest saves migrate to Grunge.
function v107SidebarArtwork(d=state.design){
 const palette=Math.max(0,SIDEBAR_COLORS.indexOf(d.sidebarColor)),family=d.backBackground==='forest'?'grunge':BACK_STYLES.includes(d.backBackground)?d.backBackground:'paint',curtains=family==='curtains';
 return {palette,victorian:family==='victorian',family,art:family==='paint'?'distressed':family,edge:`sidebar-${family}-${palette}.png`,centre:`sidebar-centre-${family}-${palette}.png`,echo:curtains?'sidebar-curtains-sepia-echo.png':'sidebar-sepia-echo.png',centreEcho:curtains?'sidebar-centre-curtains-sepia-echo.png':'sidebar-centre-sepia-echo.png',nightInk:palette===5&&family==='paint'?'#181818':'#f7ead7'};
}
function syncBackArtwork(){
 const panel=$('style-back-controls');
 if(!panel)return;
 const k=state.design.backBackground;
 panel.querySelectorAll('[data-back-art-choice]').forEach(b=>{
  const v=b.dataset.backArtChoice;
  const active=v===k;
  b.classList.toggle('selected',active);
  b.setAttribute('aria-pressed',String(active));
  b.querySelector('img').src=v==='inherit'?({basic:'page-Basic_Parchment.png',aged:'page-Aged_Parchment.png',cursed:'page-Cursed_Parchment.png'})[state.design.scriptBackground]:backAsset(v);
 });
 $('back-art-colors').hidden=!BACK_STYLES.includes(k);r13SyncColorLink();
 panel.querySelectorAll('[data-back-art-color]').forEach(b=>{
  const active=b.dataset.backArtColor===state.design.backThemeColor;
  b.classList.toggle('selected',active);
  b.setAttribute('aria-pressed',String(active));
 });
}
function normalizedBackground(value){return ({default:'basic',soft:'basic',weathered:'cursed'})[value]||(['basic','aged','cursed'].includes(value)?value:'basic');}
function vignetteForBackground(background){return normalizedBackground(background)==='cursed'?'v2':'v1';}
const NIGHT_SIZE_KEYS=['nightIconSize','nightTitleSize','nightHeaderSize','nightNameSize','nightReminderSize','nightLineSpacing'];
function normalizeDesign(){
 // Restore the original body font for projects saved during the typography trial.
 if(['Lora','Literata'].includes(state.design.abilityFont) && !FONTS.some(([name])=>name===state.design.abilityFont))state.design.abilityFont='Arimo';
 if(v101MigrateWithdrawnFonts(state.design))announce('A previously selected font is no longer available. A supported font has been substituted; choose another if preferred.',6100,'warning');
 state.design.backTitleStyle=r101TitleStyle().id;
 if(!['A','B','C'].includes(state.design.nightLayout))state.design.nightLayout='C';
 if(!state.design.nightLayoutSizes||typeof state.design.nightLayoutSizes!=='object')state.design.nightLayoutSizes={};
 state.design.nightInstructions=state.design.nightInstructions!==false;
 state.design.nightAutoFit=true;
 state.design.nightAutoFitA=true;
 state.design.nightAutoFitB=true;
 if(!['stacked','rotated'].includes(state.design.nightHeading))state.design.nightHeading='stacked';
 state.design.nightCharacterSpacing=Math.max(0,Math.min(10,Number.isFinite(Number(state.design.nightCharacterSpacing))?Number(state.design.nightCharacterSpacing):4.5));
 if(!state.design.nightFontOverrides||typeof state.design.nightFontOverrides!=='object')state.design.nightFontOverrides={};
 // V5.2: every enhancement setting is a single fixed art-direction preset.
 // Existing project colours/fonts/placement remain untouched.
 if(state.design.scriptSeparatorColor==='cream')state.design.scriptSeparatorColor='sepia';
 state.design.titleOutlineScale=.6; // Approved permanent title contour.
 state.design.readerBoxOpacity=15;
 state.design.backTitleEffects=DEFAULT_BACK_TITLE_EFFECTS();
 state.design.backTitleEffects.outlineScale=state.design.titleOutlineScale;
 state.design.hf145=DEFAULT_HF145();
 state.design.enhancedEffects=DEFAULT_ENHANCED_EFFECTS();
 state.design.separatorThickness=100;
 state.design.sidebarWidth=0.55;
 if(!SIDEBAR_COLORS.includes(state.design.sidebarColor))state.design.sidebarColor=SIDEBAR_COLORS[0];
 state.design.sidebarEnabled=true;
 state.design.headerOutline=false;state.design.enhancedMode=true;
 const effectDefaults=DEFAULT_ENHANCED_EFFECTS();
 // Preserve customised slider settings, but upgrade the untouched V4.1
 // defaults so existing projects benefit from the now-visible V5 effects.
 const legacyHf145={outlineWidth:.3,iconBlur:.45,iconX:.35,iconY:.5,iconOpacity:25,bodyBlur:.5,bodyX:.4,bodyY:.5,bodyOpacity:20,tomdBlur:.35,tomdX:.3,tomdY:.45,tomdOpacity:27};
 const oldHf145=state.design.hf145||{};
 const untouchedLegacy=Object.keys(legacyHf145).every(k=>Number(oldHf145[k])===legacyHf145[k]);
 state.design.hf145=untouchedLegacy?DEFAULT_HF145():{...DEFAULT_HF145(),...oldHf145};
 state.design.enhancedEffects=Object.fromEntries(Object.entries(effectDefaults).map(([key,val])=>[key,typeof state.design.enhancedEffects?.[key]==='boolean'?state.design.enhancedEffects[key]:val]));
 state.design.separatorThickness=Math.min(300,Math.max(100,Math.round((Number(state.design.separatorThickness)||100)/10)*10));
 // HF14.4: vignettes are now assigned by parchment, not by the retired experimental selector.
 if(!['cream','black','coloured'].includes(state.design.tomdColor))state.design.tomdColor=state.design.scriptHeadersColored===false?'black':'coloured';
 if(!SIDEBAR_COLORS.includes(state.design.titleColor))state.design.titleColor=SIDEBAR_COLORS[0];
 state.design.titleOutline=false;
 if(!['black','cream','coloured','sepia'].includes(state.design.scriptSeparatorColor))state.design.scriptSeparatorColor=state.design.scriptHeadersColored===false?'black':'coloured';
 state.design.separatorsBehindSidebar=true;
 if(state.design.scriptNameColor==='cream')state.design.scriptNameColor='black';
 state.design.scriptTextColor='black';
 state.design.scriptBackground=normalizedBackground(state.design.scriptBackground);state.design.nightBackground=state.design.scriptBackground;
 const savedBackFamily=state.design.backBackground;
 if(savedBackFamily==='forest')state.design.backBackground='grunge';
 if(!['inherit',...BACK_STYLES].includes(state.design.backBackground))state.design.backBackground='inherit';
 if(!BACK_PALETTE.includes(state.design.backThemeColor)){const savedBackColour=state.design.backBackgroundColors?.[savedBackFamily];state.design.backThemeColor=BACK_PALETTE.includes(savedBackColour)?savedBackColour:BACK_PALETTE[0];}
 if(state.design.sidebarMatchBack===true){if(BACK_STYLES.includes(state.design.backBackground))state.design.sidebarColor=state.design.backThemeColor;else state.design.backThemeColor=state.design.sidebarColor;}else state.design.sidebarMatchBack=false;
 state.design.backBackgroundColors=Object.fromEntries(BACK_STYLES.map(k=>[k,state.design.backThemeColor]));
 if(!['black','coloured'].includes(state.design.scriptNameColor))state.design.scriptNameColor=state.design.scriptCharactersColored===false?'black':'coloured';
 state.design.scriptCharactersColored=state.design.scriptNameColor==='coloured';
 state.design.nightCharactersColored=true;state.design.nightTextColor='black';
 // Preserve supported legacy font selections on old projects, but do not offer them for new designs.
 for(const [night,front] of [['nightTitleFont','titleFont'],['nightSectionFont','sectionFont'],['nightNameFont','nameFont'],['nightAbilityFont','abilityFont']])state.design[night]=state.design[front];
 state.design.nightSectionFont='Cinzel Decorative';state.design.nightHeading='stacked';state.design.nightHeaderSize=100;
 state.design.iconSize=Math.max(75,Math.min(300,Number(state.design.iconSize)||150));
 state.design.scriptAutoFit=true;
 state.design.scriptSpacingScale=Math.max(.4,Math.min(2,Number(state.design.scriptSpacingScale)||1));
}
function chosenHeaderInk(team){
 const color=state.design.tomdColor;
 if(color==='cream')return '#f7ead7';
 if(color==='black')return '#181818';
 return (team==='townsfolk'||team==='outsider')?'#367fa9':'#a83e48';
}
function headerOutlineInk(){return '#101010';}
function headerLayers(name,stacked){
 const text=String(name||'');
 const mixed=text.charAt(0).toUpperCase()+text.slice(1).toLowerCase();
 const font=state.design.sectionFont;
 const profile=stacked&&font&&Object.hasOwn(V103_FLAIR_PROFILES,font)?V103_FLAIR_PROFILES[font]:null;
 const glyphs=stacked?[...mixed].map(ch=>{
  const metric=profile?.glyphs?.[ch];
  // Dumbledor, both Cinzels, and legacy/saved unknown fonts use the exact
  // prior markup. Only six calibrated Flair faces use individual rows.
  if(!metric)return `<span>${safe(ch)}</span>`;
  const [height,width,dx,dy]=metric;
  const size=ch!==ch.toUpperCase()?profile.lower:1;
  return `<span class="v103-stack-row" style="--v103-glyph-size:${size};--v103-glyph-row:${height};--v103-glyph-width:${width};--v103-shift-x:${dx};--v103-shift-y:${dy}"><i class="v103-stack-ink">${safe(ch)}</i></span>`;
 }).join(''):safe(mixed);
 return `<span class="header-text-wrap"><span class="header-outline-layer" aria-hidden="true">${glyphs}</span><span class="header-fill-layer">${glyphs}</span></span>`;
}
const byId=id=>state.scriptRoles[id]||state.official.find(x=>x.id===id)||state.custom.find(x=>x.id===id)||state.overrides[id];
const roles=()=>[...state.official,...state.custom,...Object.values(state.overrides).filter(r=>!state.custom.some(c=>c.id===r.id))];
const printName=r=>r?.name||'';
const selectedRoles=()=>state.selected.map(byId).filter(Boolean).sort((a,b)=>CATEGORIES.indexOf(a.team)-CATEGORIES.indexOf(b.team));
const counts=()=>Object.fromEntries(CATEGORIES.map(cat=>[cat,selectedRoles().filter(r=>r.team===cat).length]));
function saoGroup(r){
 const s=String(r.ability||'').toLowerCase().trim().replace(/[“”]/g,'"');
 for(let i=0;i<SAO_ORDER.length;i++){
  const p=SAO_ORDER[i].replace(/[“”]/g,'"');
  if(!s.startsWith(p)||!(s.length===p.length||/[\W]/.test(s[p.length])))continue;
  const specific=SAO_ORDER.some((q,j)=>j!==i&&q.length>p.length&&q.replace(/[“”]/g,'"').startsWith(p)&&s.startsWith(q.replace(/[“”]/g,'"')));
  if(!specific)return i;
 }
 return SAO_ORDER.length;
}
function compareSAO(a,b){if(a.team==='traveller'&&b.team==='traveller')return 0;return CATEGORIES.indexOf(a.team)-CATEGORIES.indexOf(b.team)||saoGroup(a)-saoGroup(b)||(a.ability||'').length-(b.ability||'').length||a.name.length-b.name.length||a.name.localeCompare(b.name);}
// Match recreated rows by role ID within each surface.
function sortWithMotion(){
 const rows=()=>document.querySelectorAll('#script-preview [data-drag-role],#selected-list .selected-role:not(.selected-rule)');
 const key=el=>el.dataset.dragRole?'sheet:'+el.dataset.dragRole:'list:'+el.querySelector('[data-remove]').dataset.remove;
 const before=new Map();
 if(v71Motion())for(const el of rows())before.set(key(el),el.getBoundingClientRect());
 saoSort();markDirty();render();
 if(before.size){
  const positions=new Map();
  for(const el of rows())positions.set(el,before.get(key(el)));
  r4Animate(positions.keys(),positions,200);
 }
 announce('Characters sorted into official SAO.');
}
function saoSort(){state.selected=state.selected.filter(id=>byId(id)).sort((a,b)=>compareSAO(byId(a),byId(b)));state.orderMode='sao';}
function addInCustomOrder(id){
 const r=byId(id),team=r.team;
 const same=state.selected.filter(x=>byId(x)?.team===team);
 let next=same.find(x=>compareSAO(r,byId(x))<0);
 if(next){state.selected.splice(state.selected.indexOf(next),0,id);return;}
 const after=same.at(-1);
 if(after){
  state.selected.splice(state.selected.indexOf(after)+1,0,id);
  return;
 }
 let i=state.selected.findIndex(x=>CATEGORIES.indexOf(byId(x)?.team)>CATEGORIES.indexOf(team));
 state.selected.splice(i<0?state.selected.length:i,0,id);
}
function markDirty(){nightOverflowDismissed=false;changeRevision++;state.dirty=true;v68AutoFailed=false;updateSaveStatus();persist();v68ScheduleAutoSave();}
function updateSaveStatus(successfulSave=false){
 const el=$('save-state');if(!el)return;const saved=!state.dirty&&!v68Writing,was=el.classList.contains('saved');
 let label=el.querySelector('.v67-save-label');if(!label){label=document.createElement('span');label.className='v67-save-label';el.replaceChildren(label);}
 const auto=v68AutoOn()&&!v68AutoFailed;el.classList.toggle('v69-auto-status',auto);if(auto)el.classList.remove('v67-save-sweep');const text=auto?(state.dirty||v68Writing?'Saving…':'Auto Saved'):v68Writing?'Saving…':saved?'Saved':'Unsaved';if(label.textContent!==text)label.textContent=text;
 if(saved!==was){label.getAnimations().forEach(a=>a.cancel());el.classList.remove('v67-save-sweep');
  if(!auto&&saved&&successfulSave&&!matchMedia('(prefers-reduced-motion: reduce)').matches){el.classList.add('v67-save-sweep');label.animate([{opacity:.55},{opacity:1}],{duration:175,easing:'ease-out'});}
  el.classList.toggle('saved',saved);
 }
}
function roleIcon(r){if(!r)return '';if(r.sssImportedArtworkMissing&&!r.image)return '';const img=Array.isArray(r.image)?r.image[0]:r.image;if(validIcon(img))return img;
 // A script-only Night Order edit or modified official character keeps its original official artwork.
 // Never resolve the avatar from the generated script-only ID or homebrew edition.
 if(isCustom(r)){const sourceId=officialSource(r);if(!sourceId)return '';const original=state.official.find(x=>x.id===sourceId);return original?roleIcon(original):'';}
 const edition=/^[a-z0-9]+$/.test(r.edition||'')?r.edition:'carousel';const id=/^[a-z0-9]+$/.test(r.id||'')?r.id:'';const align=['townsfolk','outsider'].includes(r.team)?'_g':['minion','demon'].includes(r.team)?'_e':'';return id?`https://release.botc.app/resources/characters/${edition}/${id}${align}.webp`:'';}
function icon(r){const src=roleIcon(r),initial=(r?.name||'?').slice(0,1);return src?`<img class="character-icon" src="${safe(src)}" alt="" onerror="this.style.display='none';this.nextElementSibling.style.display='grid'"><span class="icon-fallback" style="display:none">${safe(initial)}</span>`:`<span class="icon-fallback">${safe(initial)}</span>`;}
const noticeQueue=[];let activeNotice=null,noticeTimeout=null;
function positionNotificationArea(){
 const header=$('v41-header-status');if(header&&header.parentNode!==document.body)document.body.appendChild(header);
 const overflow=$('script-overflow-warning');if(overflow&&overflow.parentNode!==document.body)document.body.appendChild(overflow);
 const bar=$('preview-add-toolbar'),rect=$('builder-view')?.classList?.contains('v97-rule-measure')?null:bar?.getBoundingClientRect();
 // Collection pages hide the preview toolbar. Anchor the notice strip below
 // the actual header, including its responsive height, instead of the 63px fallback.
 const collectionHeader=['homebrew','projects'].includes(state.view)?document.querySelector('.main > .topbar')?.getBoundingClientRect():null;
 const top=collectionHeader?.height?Math.max(9,Math.ceil(collectionHeader.bottom)+10):(rect&&rect.width?Math.max(9,Math.min(window.innerHeight-65,rect.top+3)):63);
 const left=(rect&&rect.width?rect.left+rect.width/2:window.innerWidth/2);
 const toast=$('toast');if(toast){const viewport=$('preview-scroll');const available=viewport?.clientWidth||rect?.width||window.innerWidth;toast.style.setProperty('--v74-notice-width',Math.max(160,available-20)+'px');}

 for(const el of [$('v41-header-status'),$('toast'),$('script-overflow-warning')]){if(el){el.style.top=(el.id==='script-overflow-warning'&&!header?.hidden?top+37:top)+'px';el.style.left=left+'px';}}
 // Modal windows should not cover the notification strip; constrain the modal body to remaining height.
 const minTop=Math.min(Math.max(95,top+44),Math.max(95,window.innerHeight-160));
 document.documentElement.style.setProperty('--sss-modal-safe-top',minTop+'px');
}

function placeCentralNotice(){positionNotificationArea();}
function isErrorNotice(msg){return /could not|cannot|failed|error|too long|unavailable|unable to|not found|must be|not enough|does not fit/i.test(msg);}
function isSuccessNotice(msg){return /\b(saved|success(?:fully)?|loaded|copied|restored|imported|exported|opened|renamed|deleted|removed|sorted|cleared|updated|added|started a new|fitted|applied|adjusted|reinstated)\b/i.test(msg)&&!/could not|not saved|unsaved|error|cannot|failed|unavailable|already|^no |^using starter|^only one|please choose/i.test(msg);}
const V71_NOTICE=Object.freeze({short:1500,medium:3000,long:4500});
const v71Motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
function v71NoticeKind(msg,kind){return kind||(isErrorNotice(msg)?'error':isSuccessNotice(msg)?'success':/please|choose|consider|only one|already|cannot fit|not enough|no clear/i.test(msg)?'warning':'info');}
function v71NoticeDuration(msg,kind,interactive=false,label=''){
 if(interactive)return label==='Undo'?V71_NOTICE.short:V71_NOTICE.long;
 // Explicit attention messages override generic success wording.
 if(/needs? review|partially imported|need your attention|some entries|some homebrew|storage is full|already|unavailable|failed|could not|cannot|unable|please|must |only one|exceed|^no (clear|usable|new)|^using starter|^load the full|^give |^enter |^manually save|^that name|^original official|^the original|^the full official|^all five|^add some|^choose |paused:|^use a PNG|under 2 MB/i.test(msg)||['warning','error'].includes(kind))return V71_NOTICE.medium;
 return V71_NOTICE.short;
}
function v71Animate(el,enter){
 el.getAnimations().filter(a=>a.id==='v71-notice').forEach(a=>a.cancel());
 if(!v71Motion())return 0;
 const duration=enter?340:270;
 const base=getComputedStyle(el).transform;
 const tr=k=>(base==='none'?'':base+' ')+'scale('+k+')';
 const a=el.animate(enter?[{transform:tr(.78),opacity:0},{transform:tr(1),opacity:1}]:[{transform:tr(1),opacity:1},{transform:tr(.78),opacity:0}],{duration,easing:enter?'cubic-bezier(.2,.7,.2,1)':'ease-in-out',fill:'both'});
 a.id='v71-notice';
 return duration;
}
let v71Closing=false,v71CloseTimer=null;
function v71CancelNoticeMotion(){clearTimeout(noticeTimeout);clearTimeout(v71CloseTimer);cancelAnimationFrame(v70CountdownFrame);$('toast').getAnimations().filter(a=>a.id==='v71-notice').forEach(a=>a.cancel());v71Closing=false;}
function v71InterruptRoutine(){for(let i=noticeQueue.length-1;i>=0;i--)if(noticeQueue[i].label==='Undo'&&noticeQueue[i].routineRemoval)noticeQueue.splice(i,1);if(activeNotice?.routineRemoval){v71CancelNoticeMotion();$('toast').classList.remove('show');activeNotice=null;}}
function announce(msg,duration=4600,kind){
 if(r4ImportLayout){
  if(kind==='error'||kind==='warning'||isErrorNotice(msg))r4ImportLayout.issues.push(msg);
  return;
 }
 kind=v71NoticeKind(msg,kind);
 const n={msg,duration:v71NoticeDuration(msg,kind),kind};
 if(kind==='error'||/already exists|different project already|save failed|manually save the named|^Add some characters before printing/i.test(msg)){v71InterruptRoutine();noticeQueue.unshift(n);}else noticeQueue.push(n);
 showNextNotice();
}
function v54PresetNotice(msg){for(let i=noticeQueue.length-1;i>=0;i--)if(noticeQueue[i].channel==='preset')noticeQueue.splice(i,1);if(activeNotice?.channel==='preset'){v71CancelNoticeMotion();$('toast').classList.remove('show');activeNotice=null;}noticeQueue.push({msg,duration:v71NoticeDuration(msg,'success'),kind:'success',channel:'preset'});showNextNotice();}
function announceAction(msg,label,action,duration=3200,options={}){noticeQueue.push({msg,duration:v71NoticeDuration(msg,'warning',true,label),kind:'warning',label,action,...options});showNextNotice();}
function showNextNotice(){if(activeNotice||v71Closing||!noticeQueue.length||!$('toast'))return;
 const header=$('v41-header-status');if(header&&!header.hidden&&(state.view==='builder'||(state.view==='homebrew'&&(pendingRuleSpace||pendingRuleError))))return;
 activeNotice=noticeQueue.shift();if((activeNotice.optIn&&!v70Eligible(activeNotice.importSession).length)||(activeNotice.valid&&!activeNotice.valid())){activeNotice=null;showNextNotice();return;}const n=activeNotice,t=$('toast');$('toast-text').textContent=n.msg;if(n.nightReorder)$('toast-text').title=n.msg;else $('toast-text').removeAttribute('title');t.dataset.kind=n.kind;t.toggleAttribute('data-night-reorder',!!n.nightReorder);
 n.duration=v71NoticeDuration(n.msg,n.kind,!!n.action,n.label);$('v70-toast-no').hidden=!n.optIn;$('v70-toast-progress').hidden=!(n.optIn||n.nightReorder);$('toast-dismiss').hidden=!(n.persistent||n.action);$('toast-dismiss').disabled=false;$('v70-toast-no').disabled=false;$('toast-dismiss').textContent=n.label||'Dismiss';$('toast-dismiss').setAttribute('aria-label',n.label||'Dismiss notification');placeCentralNotice();t.classList.add('show');
 const enter=v71Animate(t,true);if(n.persistent)return;const start=()=>{if(activeNotice!==n)return;if(n.action)v70StartCountdown();else noticeTimeout=setTimeout(()=>v70CloseNotice(false),n.remaining??n.duration);};if(enter)noticeTimeout=setTimeout(start,enter);else start();
}
function deferToastForLayoutWarning(){if(!activeNotice)return;v71CancelNoticeMotion();$('toast').classList.remove('show');noticeQueue.unshift(activeNotice);activeNotice=null;}
// Local timed notices (Workshop and fit Undo) use the same motion and lifetime.
const v71LocalTimers=new WeakMap();
function v71StopLocal(el,hide=true){const job=v71LocalTimers.get(el);if(job){cancelAnimationFrame(job.frame);clearTimeout(job.timer);v71LocalTimers.delete(el);}el.getAnimations().filter(a=>a.id==='v71-notice').forEach(a=>a.cancel());if(hide)el.hidden=true;}
function v71LocalNotice(el,duration,interactive=false,onExpire=null){
 v71StopLocal(el,false);
 el.hidden=false;
 const job={remaining:duration,frame:null,timer:null};
 v71LocalTimers.set(el,job);
 const enter=v71Animate(el,true);
 const start=()=>{
  if(v71LocalTimers.get(el)!==job)return;
  let last=performance.now();
  function tick(now){
   if(v71LocalTimers.get(el)!==job||el.hidden)return;
   if(!interactive||(!el.matches(':hover')&&!el.contains(document.activeElement)))job.remaining-=now-last;
   last=now;
   if(job.remaining<=0){
    onExpire?.();
    const button=el.querySelector('button');
    if(button)button.disabled=true;
    const exit=v71Animate(el,false);
    job.timer=setTimeout(()=>{if(v71LocalTimers.get(el)===job)v71StopLocal(el);},exit);
   }else job.frame=requestAnimationFrame(tick);
  }
  job.frame=requestAnimationFrame(tick);
 };
 const button=el.querySelector('button');
 if(button)button.disabled=false;
 if(enter)job.timer=setTimeout(start,enter);else start();
}
function v71ShowFitUndo(){if(r4ImportLayout){beforeFitDesign=null;return;}const el=$('fit-undo-row');el.classList.remove('undo-only');v71LocalNotice(el,V71_NOTICE.short,true,()=>{beforeFitDesign=null;});}

let v6DraftQuotaNotified=false;
function persist(){
 try{
  r81SyncTravellers();
  if(typeof r9HomeSlots==='function'){
   const home=r9HomeSlots();
   if(state.scriptRules.length)r9RuleMap(home);else delete state.decorPositions.__r9RuleSlots;
  }
  localStorage.setItem('simple-script-studio-v4',JSON.stringify({custom:state.custom,overrides:state.overrides,scriptRoles:state.scriptRoles,decorPositions:state.decorPositions,scriptRules:state.scriptRules,savedRules:state.savedRules,hiddenJinxes:state.hiddenJinxes,jinxData:state.jinxData,selected:state.selected,title:state.title,author:state.author,design:state.design,theme:state.theme,finish:state.finish,immersive:state.immersive,orderMode:state.orderMode,activeRid:state.activeRid,projectId:state.projectId,nightOverrides:state.nightOverrides,backZones:state.backZones,backEnabled:state.backEnabled,backReaders:state.backReaders,backLastZones:state.backLastZones,libraryPinned:state.libraryPinned,dirty:state.dirty,official:state.fullData?state.official:null,nights:state.nights}));
  v6DraftQuotaNotified=false;
  return true;
 }catch(e){
  console.warn('Draft storage quota reached',e);
  if(!v6DraftQuotaNotified){
   v6DraftQuotaNotified=true;
   announce('Browser draft storage is full or unavailable. Export a Full Project File to protect your work.',6500,'warning');
  }
  return false;
 }
}
function restore(){let s=null;try{const v4draft=localStorage.getItem('simple-script-studio-v4');s=JSON.parse(v4draft||localStorage.getItem('simple-script-studio-v3')||'null');if(!s)return;
 if(Array.isArray(s.official)&&s.official.length>30){state.official=s.official;state.fullData=true;}if(s.nights?.firstNight&&s.nights?.otherNight)state.nights=s.nights;
 state.custom=Array.isArray(s.custom)?s.custom.filter(r=>r&&r.id&&r.name).map(r=>({...r,creationKind:r.creationKind||(r.modifiedFrom?'modified':'homebrew'),librarySaved:true,sourceOfficialId:r.sourceOfficialId||r.modifiedFrom})):[];state.overrides=s.overrides&&typeof s.overrides==='object'?s.overrides:{};state.scriptRoles=s.scriptRoles&&typeof s.scriptRoles==='object'?s.scriptRoles:{};state.decorPositions=s.decorPositions||{};state.scriptRules=Array.isArray(s.scriptRules)?s.scriptRules:[];state.savedRules=Array.isArray(s.savedRules)?s.savedRules:[];state.hiddenJinxes=Array.isArray(s.hiddenJinxes)?s.hiddenJinxes:[];state.jinxData=Array.isArray(s.jinxData)?s.jinxData:[];state.selected=Array.isArray(s.selected)?s.selected.filter(x=>typeof x==='string'):[];state.title=String(s.title||'Untitled Script');state.author=String(s.author||'');state.design=r13RestoreDesign(s.design);if(!s.design?.scriptNameColor)state.design.scriptNameColor=s.design?.scriptCharactersColored===false?'black':'coloured';if(!s.design?.tomdColor&&s.design?.scriptHeadersColored===false)state.design.tomdColor=s.design?.scriptTextColor==='white'?'cream':'black';if(s.design&&!('scriptSeparatorColor' in s.design))state.design.scriptSeparatorColor=s.design.scriptHeadersColored===false?'black':'coloured';state.theme=THEMES.some(x=>x.id===s.theme)?s.theme:'coalpit';state.finish=s.finish==='basic'?'basic':'themes';
 state.immersive=Object.fromEntries(THEMES.map(({id})=>[id,typeof s.immersive?.[id]==='boolean'?s.immersive[id]:state.finish==='themes']));
 state.orderMode=s.orderMode||'sao';state.dirty=s.dirty!==false;state.activeRid=s.activeRid||'0';state.projectId=v4draft?s.projectId||null:null;state.nightOverrides=s.nightOverrides||null;state.libraryPinned=s.libraryPinned!==false;restoreBackLayout(s);
 // V3 could store a modified official character under its original ID. Migrate that
 // into a separate creation, preserving the original official library entry.
 for(const [sourceId,legacy] of Object.entries(state.overrides)){
  if(!legacy?.id||!legacy.__override)continue;
  const newId=uniqueCharacterId('legacy');
  const converted={...legacy,id:newId,edition:'homebrew',sourceOfficialId:sourceId,creationKind:'modified',librarySaved:true};
  delete converted.__override;
  state.custom.push(converted);state.selected=state.selected.map(id=>id===sourceId?newId:id);
  if(state.nightOverrides)for(const which of ['firstNight','otherNight'])if(Array.isArray(state.nightOverrides[which]))state.nightOverrides[which]=state.nightOverrides[which].map(id=>id===sourceId?newId:id);
  delete state.overrides[sourceId];
 }
 }catch(e){console.warn('Could not restore draft',e);}}
function normalizeOfficial(input){if(!Array.isArray(input)||input.filter(r=>r?.id&&r?.name&&r?.ability&&CATEGORIES.includes(r.team)).length<25)throw Error('This is not a complete roles.json file');return input.filter(r=>r?.id&&r?.name&&r?.ability&&CATEGORIES.includes(r.team));}
function normalizeNight(input){if(!input||!Array.isArray(input.firstNight)||!Array.isArray(input.otherNight))throw Error('This is not a nightsheet.json file');return {firstNight:input.firstNight.map(String),otherNight:input.otherNight.map(String)};}
async function loadOfficial(manual=false){
 const c=new AbortController();
 const timeout=setTimeout(()=>c.abort(),8500);
 try{
  const [a,b,j]=await Promise.all([fetch(ROLE_SOURCE,{signal:c.signal}),fetch(NIGHT_SOURCE,{signal:c.signal}),fetch(JINX_SOURCE,{signal:c.signal}).catch(()=>null)]);
  if(!a.ok||!b.ok)throw Error('Official server unavailable');
  state.official=normalizeOfficial(await a.json());
  state.nights=normalizeNight(await b.json());
  state.fullData=true;
  if(j?.ok)state.jinxData=await j.json();
  persist();
  render();
  window.dispatchEvent(new Event('studio:library-loaded'));
  // The data dialog reports totals. Only report automatic loads that need attention.
  if(manual)announce('Official characters updated.');
 }catch(e){
  console.warn(e);
  render();
  if(!state.fullData)announce('Using starter characters. Import the official JSON files to load all roles.',4600,'warning');
 }finally{clearTimeout(timeout);}
}
function applyTheme(){
 const theme=state.theme;
 document.body.dataset.theme=['gaia','archivist'].includes(theme)?'light':'dark';
 document.body.dataset.finish=state.finish;
 document.body.dataset.studioTheme=theme;
 document.querySelectorAll('.theme-option').forEach(b=>{
  const active=b.dataset.theme===theme;
  b.classList.toggle('active',active);
  b.setAttribute('aria-pressed',String(active));
 });
}
function applyDesign(){
 normalizeDesign();
 const fontMap=[['--font-title','titleFont'],['--font-section','sectionFont'],['--font-name','nameFont'],['--font-ability','abilityFont'],['--night-font-title','nightTitleFont'],['--night-font-section','nightSectionFont'],['--night-font-name','nightNameFont'],['--night-font-ability','nightAbilityFont']];
 for(const [prop,key] of fontMap) document.documentElement.style.setProperty(prop,FONTS.find(x=>x[0]===state.design[key])?.[1]||'Georgia,serif');
 for(const [prop,key] of [['--icon-scale','iconSize'],['--title-scale','titleSize'],['--header-scale','headerSize'],['--name-scale','nameSize'],['--ability-scale','abilitySize'],['--night-icon-scale','nightIconSize'],['--night-title-scale','nightTitleSize'],['--night-header-scale','nightHeaderSize'],['--night-name-scale','nightNameSize'],['--night-reminder-scale','nightReminderSize'],['--script-line-scale','scriptLineSpacing'],['--night-line-scale','nightLineSpacing']])
  document.documentElement.style.setProperty(prop,String(key==='titleSize'?v98TitleScale():(Number(state.design[key])||100)/100));
 v100ApplyFontOptics();
 const cLayout=state.design.nightLayout==='C';
 $('night-icon-size').max='200';$('night-title-size').max=cLayout?'200':'150';
 $('v73-night-spacing-wrap').hidden=!cLayout;$('v73-night-heading-wrap').hidden=true;
 v73r3SyncNightControls();
 $('night-character-spacing').value=state.design.nightCharacterSpacing;$('night-character-spacing-value').textContent=state.design.nightCharacterSpacing+' mm';
 document.querySelectorAll('[name=v73-night-heading]').forEach(r=>r.checked=r.value===state.design.nightHeading);

 for(const [id,k] of [['font-title','titleFont'],['font-section','sectionFont'],['font-name','nameFont'],['font-ability','abilityFont']]){
  const select=$(id);
  const value=state.design[k];
  for(const opt of [...select.options])if(opt.dataset.legacy&&opt.value!==value)opt.remove();
  if(![...select.options].some(o=>o.value===value)){
   const opt=new Option(studioFontLabel(value)+" (saved)",value);
   opt.dataset.legacy="true";
   opt.disabled=true;
   select.add(opt);
  }
  select.value=value;
 }v90SyncFontPicker();
 for(const [id,k] of [['icon-size','iconSize'],['title-size','titleSize'],['header-size','headerSize'],['name-size','nameSize'],['ability-size','abilitySize'],['script-line-spacing','scriptLineSpacing'],['night-icon-size','nightIconSize'],['night-title-size','nightTitleSize'],['night-header-size','nightHeaderSize'],['night-name-size','nightNameSize'],['night-reminder-size','nightReminderSize'],['night-line-spacing','nightLineSpacing']]){
  const display=k==='iconSize'?Math.round(state.design[k]/1.5*100)/100:state.design[k];$(id).value=display;$(id==='ability-size'?'size-value':id+'-value').textContent=display+'%';
 }
 syncScriptAutoFitControls();
 $('night-orientation').value=state.design.nightOrientation; $('night-layout').value=state.design.nightLayout; $('night-instructions').checked=state.design.nightInstructions; $('night-instructions-wrap').hidden=state.design.nightLayout!=='C'; $('night-orientation').disabled=true; document.querySelectorAll('[data-v62-layout]').forEach(b=>{
  const on=b.dataset.v62Layout===state.design.nightLayout;
  b.classList.toggle('selected',on);
  b.setAttribute('aria-pressed',String(on));
 }); $('night-reminder-size').disabled=state.design.nightLayout!=='C'||!state.design.nightInstructions;
 for(const [id,key] of [['script-background','scriptBackground'],['night-background','nightBackground'],['script-text-color','scriptTextColor'],['night-setup-color','nightSetupColor']])$(id).value=state.design[key];v90SyncSetupSwatches();
 $('script-characters-coloured').checked=state.design.scriptNameColor==='coloured';
 r13SyncColorLink();syncHeadingPosition();
 document.querySelectorAll('[name=script-name-color]').forEach(el=>el.checked=el.value===state.design.scriptNameColor);
 syncReaderOpacity();
 // Enhanced Mode is permanently enabled in V5.7.
 document.querySelectorAll('[name=tomd-color]').forEach(el=>el.checked=el.value===state.design.tomdColor);
 document.querySelectorAll('[name=separator-color]').forEach(el=>el.checked=el.value===state.design.scriptSeparatorColor);
 document.querySelectorAll('[name=body-text-color]').forEach(el=>el.checked=el.value===state.design.scriptTextColor);
 document.querySelectorAll('[data-title-color]').forEach(el=>{const active=el.dataset.titleColor===state.design.titleColor;el.classList.toggle('selected',active);el.setAttribute('aria-pressed',String(active));});
 $('sidebar-color-grid').classList.toggle('disabled',!state.design.sidebarEnabled);
 document.querySelectorAll('[data-sidebar-color]').forEach(b=>{
  const active=b.dataset.sidebarColor===state.design.sidebarColor;
  b.classList.toggle('selected',active);b.setAttribute('aria-pressed',String(active));
  b.disabled=!state.design.sidebarEnabled;
 });
 document.querySelectorAll('[data-background-choice]').forEach(b=>{
  const active=b.dataset.backgroundChoice===state.design[b.dataset.backgroundKind+'Background'];
  b.classList.toggle('selected',active);b.setAttribute('aria-pressed',String(active));
 });
}

function render(){
 applyTheme();
 applyDesign();
 $('header-title').textContent=state.title;
 $('header-author').textContent=state.author||'—';/* Preview title/byline are rendered by sheetHtml() on every refresh. */
 $('data-dialog-status').textContent=state.fullData?`${state.official.length} official characters and night-order data loaded.`:'Download roles.json and nightsheet.json above, then import both files.';
 updateSaveStatus();
 renderLibrary();
 renderSelected();
 renderPreview();
 renderNight();
 renderHomebrew();
 refreshPageControls();
}
function libraryCharacterRow(r,heading=false){
 const head=!heading?'':`<div class="team-heading">${safe(LABELS[r.team]||r.team)}</div>`;const chosen=state.selected.includes(r.id);
 return `${head}<div class="character-item team-${safe(r.team)}">${icon(r)}<div class="character-info"><strong>${safe(r.name)}</strong><small title="${safe(r.ability)}">${safe(r.ability)}</small></div><button class="add-btn ${chosen?'added':''}" data-role="${safe(r.id)}" data-tooltip="${chosen?'Remove':'Add'} ${safe(r.name)}" aria-label="${chosen?'Remove':'Add'} ${safe(r.name)}">${chosen?'✓':'+'}</button></div>`;
}
function renderLibrary(){
 // Only the current filter retains its offset.
 const list=$('character-list'),filter=JSON.stringify([state.edition,state.team,state.query,state.fabledFilters]);
 if(list.dataset.filter!==filter){list.scrollTop=0;list.dataset.filter=filter;}
 let available=roles().filter(r=>state.edition==='all'?(r.edition!=='homebrew'&&!['fabled','loric'].includes(r.team)):state.edition==='homebrew'?isCustom(r):state.edition==='homebrew-only'?(isCustom(r)&&!(r.creationKind==='modified'||officialSource(r))):state.edition==='travellers'?r.team==='traveller'&&r.edition!=='homebrew':state.edition==='fabled-loric'?['fabled','loric'].includes(r.team)&&r.edition!=='homebrew':r.edition===state.edition&&!['fabled','loric'].includes(r.team));
 if(state.edition==='fabled-loric')available=available.filter(r=>state.fabledFilters[r.team]);
 else if(state.edition!=='travellers'&&state.team!=='all')available=available.filter(r=>r.team===state.team);
 if(state.query)available=available.filter(r=>r.name.toLowerCase().startsWith(state.query));
 available.sort((a,b)=>CATEGORIES.indexOf(a.team)-CATEGORIES.indexOf(b.team)||a.name.localeCompare(b.name));
 $('team-filters').hidden=['fabled-loric','travellers'].includes(state.edition);$('fabled-team-filters').hidden=state.edition!=='fabled-loric';
 $('library-count').textContent=`${available.length} available`;updateEditionMenu();let prior='';
 $('character-list').innerHTML=available.length?available.map(r=>{
 const row=libraryCharacterRow(r,prior!==r.team);prior=r.team;return row;
 }).join(''):'<p class="empty-state">No matching characters. Try another filter.</p>';
}
// R1UI.7: one Library-only add path for pointer and focused search Enter.
function r17SyncLibrarySearch(input){
 state.query=input.value.trim().toLowerCase();renderLibrary();
 $('character-list').scrollTop=0;
}
function r17PendingLibraryTravellers(){
 return r97TravellerJob&&r97TravellerCurrent(r97TravellerJob)?r97TravellerJob.pending.filter(id=>!state.selected.includes(id)):[];
}
function r17LibraryToggle(id,keepSearch=false){
 // Existing tick buttons still remove, but a removal never clears the query.
 if(state.selected.includes(id)){toggleRole(id);return false;}
 const pending=r17PendingLibraryTravellers();
 if(pending.includes(id))return false;
 // Reserve queued Traveller slots too, so rapid keyboard entry cannot
 // accept more than five while waiting for the existing slide animation.
 if(byId(id)?.team==='traveller'&&pending.length&&r81Travellers().length+pending.length>=R81_TRAVELLER_MAX){
  announce('A script can contain up to five Travellers.',4600,'warning');return false;
 }
 toggleRole(id);
 // A queued Traveller is an accepted add; clear now, never later when
 // the animation finishes (the user may already be typing another name).
 if(!state.selected.includes(id)&&!r17PendingLibraryTravellers().includes(id))return false;
 const input=$('role-search');
 if(!keepSearch&&(input.value||state.query)){input.value='';r17SyncLibrarySearch(input);}
 return true;
}
function r17LibrarySearchEnter(e){
 const input=$('role-search');
 if(e.key!=='Enter'||e.defaultPrevented||e.isComposing||e.keyCode===229||e.shiftKey||e.ctrlKey||e.altKey||e.metaKey)return;
 if(e.target!==input||document.activeElement!==input||state.view!=='builder'||!input.value.trim()||input.disabled||!input.getClientRects().length||getComputedStyle(input).visibility==='hidden')return;
 if(document.querySelector('.modal-backdrop:not([hidden]),#custom-view.character-modal-open,#v62-saving:not([hidden]),#v72-modal-dimmer:not([hidden])'))return;
 e.preventDefault();e.stopPropagation();
 if(e.repeat)return;
 const pending=r17PendingLibraryTravellers();
 const first=[...$('character-list').querySelectorAll('button[data-role]:not(:disabled)')].find(b=>!state.selected.includes(b.dataset.role)&&!pending.includes(b.dataset.role));
 if(first)r17LibraryToggle(first.dataset.role);
 // Search itself is never re-rendered; focus stays in the field.
}
function r17DeactivateLibrarySearch(e){
 const input=$('role-search');
 if(document.activeElement===input&&e.target!==input)input.blur();
}
function updateEditionMenu(){
 const selected=$('edition-filter');if(!selected)return;
 selected.value=state.edition;
 $('edition-current').textContent=selected.selectedOptions[0]?.textContent||'Choose edition';
 $('edition-picker').classList.toggle('has-characters',state.selected.length>0);
 const complete=state.fullData;
 for(const button of document.querySelectorAll('[data-edition-add-all]')){
  // The fallback starter collection is incomplete. Do not promise to add all 22/25/25 roles.
  button.hidden=false;button.disabled=!complete;
 }
 document.querySelectorAll('[data-edition-row]').forEach(el=>el.classList.toggle('selected',el.dataset.editionRow===state.edition));
}
function closeEditionMenu(){const menu=$('edition-menu');menu.hidden=true;$('edition-open').setAttribute('aria-expanded','false');}
async function addWholeEdition(edition){
 if(!state.fullData){announce('Load the full official character library to use Add All.');return;}
 const all=state.official.filter(r=>r.edition===edition&&BASE_TEAMS.includes(r.team));
 if(all.length<20){announce('The full official edition is not available. Please reload official data.');return;}
 if(all.length>SCRIPT_TOMD_MAX){announce('This edition exceeds the 29-character script limit. Add characters individually.',4600,'warning');return;}
 closeEditionMenu();
 return v68ReplaceProject('adding an edition',async()=>{
 if(state.selected.length||state.scriptRules.length)v90ClearScriptContents();
 state.edition=edition;state.team='all';state.query='';$('role-search').value='';
 document.querySelectorAll('#team-filters .chip').forEach(b=>b.classList.toggle('active',b.dataset.team==='all'));
 state.selected=all.map(r=>r.id);saoSort();state.nightOverrides=null;clearPendingNight();
 closeEditionMenu();markDirty();render();announce(`Added all ${all.length} ${EDITIONS[edition]} characters.`);
 return true;
 },null,{edition:EDITIONS[edition]});
}
function renderSelected(){
 window.SSSHealthUI?.refresh();
 const el=$('selected-list'),oldScroll=el.scrollTop,c=counts();
 $('selected-total').textContent=state.selected.length+state.scriptRules.length;
 $('selected-counts').innerHTML=BASE_TEAMS.map(t=>`<button class="count-link ${['minion','demon'].includes(t)?'evil':''}" data-scroll-team="${t}" ${c[t]?'':'disabled'}><span>${safe(LABELS[t])}</span><strong>${c[t]}</strong></button>`).join('');
 const chosen=selectedRoles();let last='';
 const roleRows=chosen.map(r=>{
  const header=r.team===last?'':`<div class="selected-team-name" data-selected-team="${safe(r.team)}">${safe(LABELS[r.team]||r.team)}</div>`;
  last=r.team;
  return `${header}<div class="selected-role">${icon(r)}<span>${safe(r.name)}</span><button data-remove="${safe(r.id)}" aria-label="Remove ${safe(r.name)}">×</button></div>`;
 }).join('');
 const rules=state.scriptRules.length?`<div class="selected-team-name" data-selected-team="rules">Script Rules</div>${state.scriptRules.map(r=>`<div class="selected-role selected-rule"><span class="selected-rule-icon">✧</span><span>${safe(r.title||'Script Rule')}</span><button type="button" data-remove-script-rule="${safe(r.id)}" aria-label="Remove ${safe(r.title||'Script Rule')}">×</button></div>`).join('')}`:'';
 el.innerHTML=roleRows+rules||'<p class="empty-small">Your selected characters will appear here.</p>';
 el.scrollTop=oldScroll;
 const order=selectedRoles(),expected=[...order].sort(compareSAO);$('sort-sao').classList.toggle('v57-sort-needed',order.some((role,i)=>role.id!==expected[i]?.id));
}

function documentStyleAttrs(kind){
 const d=state.design,bg=normalizedBackground(d.scriptBackground);
 const neutral=d[kind+'TextColor']==='white'?'white':'black';
 const names=d[kind+'CharactersColored']!==false?'true':'false';
 if(kind==='script'){
  const physicalSidebar=d.sidebarWidth+4/25.4;const width=(physicalSidebar/8.2677165354*100).toFixed(5),art=v107SidebarArtwork(d);
  return `data-background="${bg}" data-text-color="${neutral}" data-coloured-headers="${d.scriptSeparatorColor==='coloured'}" data-separator-color="${d.scriptSeparatorColor}" data-coloured-characters="${names}" data-name-color="${d.scriptNameColor}" data-sidebar="${d.sidebarEnabled===true}" data-sidebar-layout="true" data-separators-behind="${d.separatorsBehindSidebar===true}" data-sidebar-palette="${art.palette}" data-sidebar-art="${art.art}" data-header-outline="${d.headerOutline===true}" data-title-outline="${d.titleOutline===true}" style="--sss-sidebar-image:url('${art.edge}');--sss-sidebar-echo:url('${art.echo}');--title-scale:${v105ScriptTitleScale(d)};--fit-spacing-scale:${d.scriptSpacingScale||1};--sidebar-width:${width}%;--sidebar-header-width:${(793.7007874*physicalSidebar/8.2677165354).toFixed(3)}px;--sidebar-header-print-width:${(physicalSidebar*25.4).toFixed(3)}mm;--sidebar-colour:${d.sidebarColor};--title-ink:${d.titleColor};--sss-separator-scale:${d.enhancedMode ? d.separatorThickness/100 : 1}"`;
 }
 const setup=['gold','purple','black'].includes(d.nightSetupColor)?d.nightSetupColor:'gold';
 return `data-background="${bg}" data-text-color="${neutral}" data-coloured-characters="${names}" data-setup-color="${setup}"`;
}
function isSavedCharacterVersion(r){
 const base=state.custom.find(x=>x.id===r.id)||state.overrides[r.id];const saved=base&&[base,...(base.variants||[])].find(x=>(x.rid||'0')===(r.rid||'0'));if(!saved)return false;
 return v68SameCreation(saved,r)&&['creationKind','sssHealth','sssArtwork'].every(k=>JSON.stringify(saved[k]??null)===JSON.stringify(r[k]??null))&&(saved.sssNightConfirmed!==false)===(r.sssNightConfirmed!==false);
}
function indicatorFor(r){
 const kind=r?.creationKind||(r?.modifiedFrom?'modified':r?.edition==='homebrew'?'homebrew':'');if(!kind)return '';
 const saved=isSavedCharacterVersion(r);const glyph=kind==='modified'?(saved?'●':'○'):(saved?'★':'☆');const tooltip=`${kind==='homebrew'?'Homebrew Character':'Modified Character'} — ${saved?'Saved to My Creations':'This Script Only'}`;
 return `<span class="role-origin-symbol" data-tooltip="${safe(tooltip)}" data-tooltip-delay="400" aria-label="${safe(tooltip)}">${glyph}</span>`;
}
function getJinxes(){const picked=new Set(selectedRoles().map(r=>officialSource(r)||r.id));const found=new Map();
 for(const outer of state.jinxData||[])for(const j of outer.jinx||[]){if(!picked.has(outer.id)||!picked.has(j.id))continue;const key=[outer.id,j.id].sort().join('~');if(!found.has(key))found.set(key,{id:key,a:outer.id,b:j.id,reason:j.reason});}
 return [...found.values()];
}
function jinxRoleTag(r){
 const rid=officialSource(r)||r.id;const pairs=getJinxes().filter(j=>j.a===rid||j.b===rid);
 if(!pairs.length)return '';
 return `<span class="character-jinxes">${pairs.map(j=>{
  const removed=state.hiddenJinxes.includes(j.id);
  const partner=byId(j.a===rid?j.b:j.a)||state.official.find(x=>x.id===(j.a===rid?j.b:j.a));
  if(removed){return `<span class="jinx-inline-item"><button type="button" class="jinx-rebound" data-jinx-reinstate="${safe(j.id)}" data-tooltip="Reinstate ${safe(partner?.name||'')} Jinx" aria-label="Reinstate Jinx"><svg viewBox="0 0 36 36" aria-hidden="true" width="23" height="23"><path d="M13 9H25a6 6 0 0 1 0 12H12m0 0 5-5m-5 5 5 5M23 27H11a6 6 0 0 1 0-12h13m0 0-5-5m5 5-5 5" stroke="currentColor" fill="none" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button></span>`;}
  return `<span class="jinx-inline-item">${partner?`<button type="button" class="jinx-partner-icon jinx-pair-action" data-jinx-remove="${safe(j.id)}" data-tooltip="Remove ${safe(partner.name)} Jinx" aria-label="Remove Jinx">${icon(partner)}</button>`:''}</span>`;
 }).join('')}</span>`;
}
// Deterministic left-first count balance. Keep SAO and manual sequence intact;
// estimated text length must not move two extra characters to the other column.
function balancedSplit(list){return Math.ceil(list.length/2);}
function printSection(team,chosen,print=false){
 const list=chosen.filter(r=>r.team===team);if(!list.length)return '';
 const mid=team==='demon'&&list.length===1?1:balancedSplit(list),columns=[list.slice(0,mid),list.slice(mid)];
 const heading=effectiveHeading(chosen),title=LABELS[team]||team,ink=chosenHeaderInk(team),edge=headerOutlineInk();
 return `<section class="script-section ${heading} ${team==='demon'&&list.length===1?'single-demon':''}" data-preview-team="${safe(team)}" style="--section-rows:${Math.max(columns[0].length,columns[1].length)};--chosen-header-ink:${ink};--chosen-header-outline:${edge}"><div class="script-section-heading">${headerLayers(title,heading==='stacked')}</div><div class="script-section-inner"><div class="script-section-columns">${columns.map(col=>`<div class="script-section-col ${list.length%2&&list.length<=7?'fit-small-odd':''}">${col.map(r=>`<div class="paper-character ${['minion','demon'].includes(r.team)?'evil':''}" ${print?'':`draggable="false" tabindex="0" data-drag-role="${safe(r.id)}"`}>
 ${icon(r)}<div class="role-txt"><div class="role-name-line"><strong>${safe(printName(r))}${print?'':indicatorFor(r)}</strong>${jinxRoleTag(r)}</div><p>${safe(r.ability||'')}</p></div>${print?'':`<div class="paper-role-actions"><button type="button" data-edit-paper="${safe(r.id)}" data-tooltip="Edit ${safe(r.name)}" aria-label="Edit ${safe(r.name)}">✎</button><button type="button" data-delete-paper="${safe(r.id)}" data-tooltip="Remove ${safe(r.name)}" aria-label="Remove ${safe(r.name)}">×</button></div>`}</div>`).join('')}</div>`).join('')}</div></div></section>`;
}
function sheetHtml(print=false){
 const sheetAttrs=documentStyleAttrs('script').replace('style="','style="'+hf145Vars()+';');
 const r=selectedRoles(),title=safe(r13RenderedTitle().replace(/\s+/g,' '));
 const layeredTitle=`<span class="script-title-wrap"><span class="script-title-stroke" aria-hidden="true">${title}</span><span class="script-title-fill">${title}</span></span>`;
 return `<div class="${print?'print-sheet':'script-sheet'}" ${sheetAttrs} data-enhanced="${state.design.enhancedMode===true}" data-vignette="${vignetteForBackground(state.design.scriptBackground)}" ${Object.entries(state.design.enhancedEffects).map(([key,val])=>`data-effect-${key}="${val===true}"`).join(' ')}><div class="page-vignette" aria-hidden="true"></div><div class="paper-head"><h2>${layeredTitle}<button type="button" class="paper-meta-edit" data-tooltip="Edit script title and author" aria-label="Edit title and author" ${print?'hidden':''}><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false" fill="currentColor"><path d="M3 17v4h4L18 10l-4-4L3 17ZM15 5l2-2a1 1 0 0 1 1.4 0L21 5.6a1 1 0 0 1 0 1.4l-2 2Z"/></svg></button></h2><div class="paper-subtitle">${state.author?`by ${safe(state.author)}`:''}</div></div>${sheetOverlaysHtml(print)}<div class="paper-content">${BASE_TEAMS.map(t=>printSection(t,r,print)).join('')}</div><div class="asterisk-decoration" aria-label="Asterisk means not the first night"><img src="not-first-night-approved.png" alt="* Not the first night" class="asterisk-approved-art"></div><div class="paper-bottom"><span class="character-count">${r.filter(x=>BASE_TEAMS.includes(x.team)).length} characters · ${counts().townsfolk} / ${counts().outsider} / ${counts().minion} / ${counts().demon}</span><span>PERSONAL / UNOFFICIAL</span></div></div>`;
}
function nightDocumentHtml({withId=false}={}){
 const layout=state.design.nightLayout;
 if(layout==='C')return v73NightDocumentHtml(withId);
 if(layout==='B')return v76RotationalDocumentHtml(withId);
 return v75ClassicDocumentHtml(withId);
}
// Render only balanced emphasis markers. A trailing night* is a literal game notation.
function v73r3InstructionHtml(value){
 const text=String(value??''),pattern=/(^|[^*\p{L}\p{N}])\*([^\s*](?:[^*\r\n]*?[^\s*])?)\*(?![\p{L}\p{N}*])/gu;
 let out='',last=0;for(const m of text.matchAll(pattern)){out+=safe(text.slice(last,m.index))+safe(m[1])+'<b class="v73-instruction-bold">'+safe(m[2])+'</b>';last=m.index+m[0].length;}
 return (out+safe(text.slice(last))).replace(/:reminder:/gi,'<span class="v62-reminder-token" aria-label="Reminder token">●</span>');
}
// Shared Night Sheet components: C retains its detailed geometry, A uses compact panels.
function v75NightHeading(which){const label=which==='firstNight'?'First Night':'Other Nights';return label.split(' ').map(word=>`<span class="v62-night-word">${[...word.toUpperCase()].map(letter=>`<span>${letter}</span>`).join('')}</span>`).join('');}
function v75NightBar(which){return state.design.sidebarEnabled?`<div class="v62-night-bar v73-night-bar"><span>${v75NightHeading(which)}</span></div>`:'';}
function v75NightFooter(){const title=safe(r13RenderedTitle().replace(/\s+/g,' '));return `<div class="v73-night-head"><h1 class="print-night-title"><span class="script-title-wrap"><span class="script-title-stroke" aria-hidden="true">${title}</span><span class="script-title-fill">${title}</span></span></h1></div>`;}
function v75NightRows(which,show,compact=false){
 return nightEntries(which).map(e=>{
  const name=safe(e.role?printName(e.role):e.name),description=show&&e.description?v73r3InstructionHtml(e.description):'';
  return `<div class="print-night-step v73-night-row ${e.role?'team-'+e.role.team:'setup-night-step'} ${description?'':'v73-no-instruction'}" data-v74-night-id="${safe(e.id)}" data-v74-night-which="${which}" ${e.role?'data-v74-night-drag="true"':''}><div class="v73-night-icon">${e.role?icon(e.role):v73r3SetupIcon(e.id)}</div><strong class="v73-night-name">${name}</strong>${compact?'<span class="v75-night-divider" aria-hidden="true"></span>':show?`<div class="v73-night-instruction"><p>${description||'&nbsp;'}</p></div>`:''}</div>`;
 }).join('');
}
function v75NightAttrs(show,width){
 const d=state.design,art=v107SidebarArtwork(d);
 return `${documentStyleAttrs('night')} data-night-document="true" data-sidebar-art="${art.art}" data-night-enhanced="${d.enhancedMode===true}" data-night-sidebar="${d.sidebarEnabled===true}" data-night-heading="stacked" data-night-instructions="${show}" data-vignette="${vignetteForBackground(d.scriptBackground)}" style="--v73-bar-width:${width}mm;--v73-gap:${d.nightCharacterSpacing}mm;--night-bar-image:url('${art.edge}');--night-centre-bar-image:url('${art.centre}');--night-bar-echo:url('${art.echo}');--night-centre-echo:url('${art.centreEcho}');--night-bar-ink:${art.nightInk};--title-ink:${d.titleColor};--night-header-scale:1"`;
}
function v75NightSidebarWidth(){return (state.design.sidebarWidth+4/25.4)*25.4;}
function v73NightDocumentHtml(withId=false,show=state.design.nightInstructions!==false){
 const sidebarWidth=v75NightSidebarWidth();
 const page=which=>`<div class="night-document night-preview-sheet portrait v62-night-C v73-night-C" ${v75NightAttrs(show,sidebarWidth)}><div class="page-vignette" aria-hidden="true"></div>${v75NightBar(which)}<div class="night-fit-body"><div class="print-night-cols"><div class="print-night-col v62-night-column ${which}"><div class="v62-night-rows">${v75NightRows(which,show,!show)}</div></div></div>${v75NightFooter()}</div></div>`;
 return `<div class="v62-night-stack" ${withId?'id="script-preview"':''}>${page('firstNight')+page('otherNight')}</div>`;
}
const V75_CLASSIC={icon:1.65,name:1.5,min:.65,title:1.4};
function v75ClassicDocumentHtml(withId=false){
 const panel=which=>`<div class="v75-night-panel ${which}">${v75NightBar(which)}<div class="v75-night-parchment"><div class="v62-night-rows">${v75NightRows(which,false,true)}</div>${which==='firstNight'?v75NightFooter():''}</div></div>`;
 return `<div class="v62-night-stack" ${withId?'id="script-preview"':''}><div class="night-document night-preview-sheet portrait v62-night-A v75-night-A" ${v75NightAttrs(false,v75NightSidebarWidth())}><div class="page-vignette" aria-hidden="true"></div><div class="night-fit-body">${panel('firstNight')+panel('otherNight')}</div></div></div>`;
}
function v76RotationalDocumentHtml(withId=false){
 const left=`<div class="v76-night-panel firstNight"><div class="v76-night-panel-inner"><div class="v75-night-parchment"><div class="v62-night-rows">${v75NightRows('firstNight',false,true)}</div>${v75NightFooter()}</div></div></div>`;
 const right=`<div class="v76-night-panel otherNight"><div class="v76-night-panel-inner v76-rotated"><div class="v75-night-parchment"><div class="v62-night-rows">${v75NightRows('otherNight',false,true)}</div>${v75NightFooter()}</div></div></div>`;
 const spine=state.design.sidebarEnabled?`<div class="v76-night-spine"><div class="v76-night-spine-top"><span>${v75NightHeading('firstNight')}</span></div><div class="v76-night-spine-bottom"><span>${v75NightHeading('otherNight')}</span></div></div>`:'';
 return `<div class="v62-night-stack" ${withId?'id="script-preview"':''}><div class="night-document night-preview-sheet portrait v62-night-B v76-night-B" ${v75NightAttrs(false,v75NightSidebarWidth()*1.2)}><div class="page-vignette" aria-hidden="true"></div><div class="night-fit-body">${left}${spine}${right}</div></div></div>`;
}
function v73FitNightTitle(doc,paint=true){
 const wraps=[...doc.querySelectorAll('.v73-night-head .script-title-wrap')];if(!wraps.length)return;
 let anyOverflow=false;
 for(const el of wraps){if(!el.clientWidth)continue;
  const head=el.closest('h1');head.style.removeProperty('font-size');const css=getComputedStyle(head),size=parseFloat(css.fontSize)||29;
  const available=Math.max(24,head.parentElement.clientWidth-12);
  const compact=doc.classList.contains('v75-night-A')||doc.classList.contains('v76-night-B');
  const best=v55TitleLayout(r13RenderedTitle(),css.fontFamily,css.fontWeight||'500',Math.min(36,size),size,available,compact?72:Infinity,1.06);
  if(compact){const ctx=document.createElement('canvas').getContext('2d');ctx.font=`${css.fontWeight||'500'} ${best.size}px ${css.fontFamily}`;if(best.lines.some(line=>ctx.measureText(line).width+4>available+.8))anyOverflow=true;}
  if(doc.dataset.nightAutoTitle){doc.dataset.v73TitleWidthOverflow=String(best.size<29*1.25-.01);best.size=Math.max(29*1.25,best.size);}else delete doc.dataset.v73TitleWidthOverflow;
  head.style.fontSize=best.size+'px';const markup=best.lines.map(safe).join('<br>');for(const face of el.querySelectorAll('.script-title-fill,.script-title-stroke'))if(face.innerHTML!==markup)face.innerHTML=markup;
  const signature=JSON.stringify([state.title,best.lines,best.size,css.fontFamily,el.clientWidth,el.clientHeight,state.design.titleColor,state.design.enhancedMode,state.design.backTitleEffects,v73r3FontEpoch]);
  if(paint&&(el.dataset.v73Title!==signature||!el.querySelector('.back-title-illustration'))){
   // B uses one canonical title illustration in both reading directions. The
   // duplicate must have its own SVG IDs for masks, gradients and print cloning.
   const master=doc.classList.contains('v76-night-B')&&el!==wraps[0]&&wraps[0].dataset.v73Title===signature?wraps[0].querySelector('.back-title-illustration'):null;
   if(master){const duplicate=master.cloneNode(true);v54RenameIds(duplicate,'r12pair'+(++backTitleSvgCounter)+'-');el.querySelector('.back-title-illustration')?.remove();el.append(duplicate);el.classList.add('illustrated-ready');}
   else renderIllustratedBackTitle(el,best.lines,best.size);
   el.dataset.v73Title=signature;
  }
 }
 doc.dataset.v75TitleOverflow=String(anyOverflow);
}
function v73r4CenterSetupLetters(doc){
 const ctx=document.createElement('canvas').getContext('2d');
 for(const glyph of doc.querySelectorAll('.v73r4-setup-letter')){
  const css=getComputedStyle(glyph),font=css.fontFamily;ctx.font=`400 27px ${font}`;ctx.textAlign='left';ctx.textBaseline='alphabetic';
  const m=ctx.measureText(glyph.textContent);glyph.setAttribute('x',String(16+((m.actualBoundingBoxLeft||0)-(m.actualBoundingBoxRight||m.width))/2));glyph.setAttribute('y',String(16+((m.actualBoundingBoxAscent||20)-(m.actualBoundingBoxDescent||0))/2));
 }
}
function v73NightRowMetrics(doc){
 const rows=doc.querySelector('.v62-night-rows'),name=rows?.querySelector('.v73-night-name');if(!rows||!name||!rows.clientWidth)return;
 const cs=getComputedStyle(name),ctx=document.createElement('canvas').getContext('2d');ctx.font=`${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
 const longest=Math.max(0,...[...doc.closest('.v62-night-stack').querySelectorAll('.v73-night-name')].map(e=>ctx.measureText(e.textContent).width));
 doc.style.setProperty('--v73-name-width',Math.min(rows.clientWidth*.38,Math.max(rows.clientWidth*.20,longest+8))+'px');
 // Divider height never changes for icon clearance. Keep the requested gap as a minimum,
 // adding only the necessary clearance for two adjacent visible generated circles.
 const rowList=[...rows.querySelectorAll('.v73-night-row')],gap=parseFloat(getComputedStyle(rows).rowGap)||0;
 for(const r of rowList)r.style.marginTop='0px';
 // Keep the first visible icon inside the physical top safe area as well as its row.
 if(rowList.length){const first=rowList[0],page=doc.getBoundingClientRect(),zoom=page.width/Math.max(1,doc.offsetWidth),safeTop=page.top+6*96/25.4*zoom;
  const icon=first.querySelector('.v73-night-icon');const visible=[...icon.querySelectorAll('.character-icon,.icon-fallback')].filter(e=>getComputedStyle(e).display!=='none');
  const top=Math.min(first.getBoundingClientRect().top,...visible.map(e=>e.getBoundingClientRect().top));
  first.style.marginTop=Math.max(0,(safeTop-top)/zoom).toFixed(3)+'px';}

 if(doc.dataset.nightInstructions==='true')for(let i=1;i<rowList.length;i++){
  const prev=rowList[i-1],next=rowList[i],visibleFallback=r=>[...r.querySelectorAll('.icon-fallback')].find(e=>getComputedStyle(e).display!=='none');
  const x=visibleFallback(prev),y=visibleFallback(next);if(!x||!y)continue;
  const visibleHeight=e=>e.offsetHeight*Math.abs(new DOMMatrix(getComputedStyle(e).transform).d);
  const a=visibleHeight(x),b=visibleHeight(y),need=Math.max(0,(a+b)/2+2-(prev.offsetHeight+next.offsetHeight)/2-gap);
  if(need>0)next.style.marginTop=need.toFixed(3)+'px';
 }
}
// Night layouts A and B share the same bounded fit. Detailed C measures both sheets.
function fitNightDocument(doc){
 if(!doc||!doc.isConnected||!doc.clientHeight)return false;
 if(doc.classList.contains('v75-night-A')||doc.classList.contains('v76-night-B'))return v75FitClassic(doc);
 if(doc.classList.contains('v73-night-C')){v73r4CenterSetupLetters(doc);v73FitNightTitle(doc);v73NightRowMetrics(doc);return v73r3MeasureC(doc);}
 const body=doc.querySelector('.night-fit-body');if(!body)return false;
 body.style.width='100%';body.style.transform='none';
 const cs=getComputedStyle(doc),available=doc.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom);
 const overflow=body.scrollHeight>available+1||body.scrollWidth>body.clientWidth+1||[...body.querySelectorAll('.v62-night-rows')].some(x=>x.scrollHeight>x.clientHeight+1||x.scrollWidth>x.clientWidth+1)||[...body.querySelectorAll('.v62-night-bar')].some(x=>{const a=x.getBoundingClientRect(),b=x.firstElementChild.getBoundingClientRect();return b.height>a.height+2||b.width>a.width+2;});
 const exceeds=overflow;doc.dataset.fit='1.000';doc.dataset.overflow=String(exceeds);return exceeds;
}
// V7.3 R3: C measures printable content, not decorative/zero-height-slot scroll extents.
function v73r3MeasureC(doc){
 const page=doc.getBoundingClientRect(),body=doc.querySelector('.night-fit-body'),foot=body.querySelector('.v73-night-head'),title=foot.querySelector('.print-night-title'),bar=doc.querySelector('.v73-night-bar'),cols=body.querySelector('.print-night-cols');
 const R=e=>e.getBoundingClientRect(),f=R(foot),t=R(title),area=R(cols),zoom=page.width/Math.max(1,doc.offsetWidth),epsilon=.8*zoom,top=page.top+6*96/25.4*zoom;
 let fixed=doc.dataset.v73TitleWidthOverflow==='true'||t.top<page.top-epsilon||t.bottom>page.bottom+epsilon||t.left<page.left-epsilon||t.right>(bar?R(bar).left:page.right)+epsilon||f.top<top;
 if(bar){const a=R(bar),b=R(bar.firstElementChild);fixed||=b.bottom>page.bottom+epsilon||b.top<page.top-epsilon||b.left<a.left-epsilon||b.right>a.right+epsilon;}
 let rows=false;delete doc.dataset.v73OverflowReason;for(const row of cols.querySelectorAll('.v73-night-row')){
  const elements=[row,...row.querySelectorAll('.v73-night-name,.v73-night-instruction,.v75-night-divider,.v73-night-icon .character-icon,.v73-night-icon .icon-fallback')].filter(e=>getComputedStyle(e).display!=='none');
  for(const e of elements){const r=R(e);if(r.top<top-epsilon||r.bottom>f.top-epsilon||r.left<area.left-epsilon||r.right>area.right+epsilon){rows=true;doc.dataset.v73OverflowReason=JSON.stringify({name:row.querySelector('.v73-night-name').textContent,element:e.className,top:r.top-top,bottom:f.top-r.bottom,left:r.left-area.left,right:area.right-r.right});break;}}
  if(rows)break;
 }
 doc.dataset.fit='1.000';doc.dataset.overflow=String(fixed||rows);doc.dataset.v73FixedOverflow=String(fixed);return fixed||rows;
}
const V73R3_MAX={icon:2,name:1.5,reminder:1.5,line:1.1,gap:6};
function v73r3SyncNightControls(){
 // Keep legacy inputs inert for compatibility with the existing design-state synchronizer.
 $('night-size-settings').hidden=true;$('night-size-settings').inert=true;
 $('v73r3-night-auto-control').hidden=true;$('night-auto-fit').checked=true;$('night-auto-fit').disabled=true;
 document.querySelectorAll('[data-v73r3-manual]').forEach(el=>el.hidden=true);
 $('v75-night-header-wrap').hidden=true;$('v73-night-spacing-wrap').hidden=true;
 $('v73r3-setup-colour').hidden=false;$('v73r3-setup-note').hidden=true;$('reset-night-sizes').hidden=true;
}
// Shared bounded maximum-fit search; C retains its title-priority stage.
function v75LargestFit(test,low,high){for(let i=0;i<16;i++){const mid=(low+high)/2;if(test(mid))low=mid;else high=mid;}return low;}
const v75ClassicCache=new WeakMap();
function v75FitClassic(doc,paint=true){
 if(!doc.clientWidth)return false;
 const stack=doc.closest('.v62-night-stack'),d=state.design;
 const signature=JSON.stringify([v73r3FontEpoch,d.nightIconSize,d.nightNameSize,d.nightNameFont,d.nightTitleFont,d.titleColor,d.sidebarColor,d.sidebarEnabled,d.sidebarWidth,d.enhancedMode,d.backTitleEffects,state.title,doc.textContent,[...doc.querySelectorAll('img')].map(i=>[i.complete,i.naturalWidth,i.style.display])]);
 const cached=v75ClassicCache.get(doc);if(cached?.signature===signature)return cached.overflow;
 const oldZoom=stack.style.zoom,scroll=$('preview-scroll'),top=scroll?.scrollTop,left=scroll?.scrollLeft;stack.style.zoom='1';
 try{
  v73r4CenterSetupLetters(doc);doc.style.setProperty('--night-title-scale',String(V75_CLASSIC.title));v73FitNightTitle(doc,paint);
  const test=(icon,name)=>{
   doc.style.setProperty('--night-icon-scale',String(icon));doc.style.setProperty('--night-name-scale',String(name));
   const R=e=>e.getBoundingClientRect(),page=R(doc),eps=.8;let overflow=doc.dataset.v75TitleOverflow==='true';
   const spine=doc.querySelector('.v76-night-spine');if(spine)for(const section of spine.children){const a=R(section),b=R(section.firstElementChild);overflow||=b.left<a.left-eps||b.right>a.right+eps||b.top<a.top-eps||b.bottom>a.bottom+eps;}
   for(const panel of doc.querySelectorAll('.v75-night-panel,.v76-night-panel')){
    const rows=panel.querySelector('.v62-night-rows'),area=R(rows),foot=panel.querySelector('.v73-night-head'),bar=panel.querySelector('.v73-night-bar'),bound=area.bottom;
    if(bar){const a=R(bar),b=R(bar.firstElementChild);overflow||=b.left<a.left-eps||b.right>a.right+eps||b.top<a.top-eps||b.bottom>a.bottom+eps;}
    if(foot){const t=R(foot.querySelector('h1')),a=R(foot);overflow||=t.left<a.left-eps||t.right>a.right+eps||t.bottom>page.bottom+eps;}
    for(const row of rows.children){for(const e of [row,...row.querySelectorAll('.v73-night-name,.v75-night-divider,.character-icon,.icon-fallback')]){if(getComputedStyle(e).display==='none')continue;const r=R(e);if(r.top<area.top-eps||r.bottom>bound+eps||r.left<area.left-eps||r.right>area.right+eps){overflow=true;break;}}if(overflow)break;}
   }
   return !overflow;
  };
  const {min,icon,name}=V75_CLASSIC;
  const fits=scale=>test(Math.max(min,icon*scale),Math.max(min,name*scale));
  let scale=1;
  if(!fits(1)){
   const lower=min/Math.max(icon,name);
   scale=fits(lower)?v75LargestFit(fits,lower,1):lower;
  }
  const overflow=!fits(scale);
  doc.dataset.nightAutoScale=String(scale);
  doc.dataset.fit='1.000';doc.dataset.overflow=String(overflow);v75ClassicCache.set(doc,{signature,overflow});return overflow;
 }finally{stack.style.zoom=oldZoom;if(scroll){scroll.scrollTop=top;scroll.scrollLeft=left;}}
}
// Keep the user's stored manual values intact. Apply only document-local values.
function v73r3SetScale(doc,f){
 for(const [prop,val] of Object.entries({'--night-icon-scale':V73R3_MAX.icon*f,'--night-name-scale':V73R3_MAX.name*f,'--night-reminder-scale':V73R3_MAX.reminder*f,'--night-line-scale':1+(V73R3_MAX.line-1)*f,'--v73-gap':V73R3_MAX.gap*f+'mm'}))doc.style.setProperty(prop,String(val));
 doc.dataset.nightAutoScale=String(f);
}
// Solve at physical A4 zoom for both faces. Title gives up space before row scaling; sidebar remains manual.
const v73r3FitCache=new WeakMap();let v73r3FontEpoch=0,v73r3FitFrame=0;
function v73r3FitStack(stack,paint=true){
 const docs=[...stack.querySelectorAll('.v73-night-C')];if(!docs.length||!docs[0].clientWidth)return false;
 const signature=JSON.stringify([v73r3FontEpoch,state.title,state.design.nightIconSize,state.design.nightNameSize,state.design.nightReminderSize,state.design.nightLineSpacing,state.design.nightCharacterSpacing,state.design.nightTitleSize,state.design.nightHeaderSize,state.design.nightTitleFont,state.design.nightNameFont,state.design.nightAbilityFont,state.design.nightSectionFont,state.design.nightHeading,state.design.sidebarEnabled,state.design.sidebarWidth,state.design.sidebarColor,state.design.titleColor,state.design.enhancedMode,state.design.backTitleEffects,docs[0].dataset.nightInstructions==='false'?['firstNight','otherNight'].map(n=>nightEntries(n).map(e=>e.description)):null,docs.map(d=>[d.dataset.nightInstructions,d.querySelector('.v62-night-rows').textContent,[...d.querySelectorAll('img')].map(i=>[i.complete,i.naturalWidth,i.style.display])])]);
 const cached=v73r3FitCache.get(stack);if(cached?.signature===signature)return cached.overflow;
 const scroller=$('preview-scroll'),oldTop=scroller?.scrollTop,oldLeft=scroller?.scrollLeft,oldZoom=stack.style.zoom;
 const done=overflow=>{v73r3FitCache.set(stack,{signature,overflow});return overflow;};
 stack.style.zoom='1';
 try{
  for(const d of docs){const b=d.querySelector('.night-fit-body');b.style.width='100%';b.style.transform='none';v73r4CenterSetupLetters(d);}
  if(docs[0].dataset.nightInstructions==='false')return done(v74FitInstructionless(stack,docs,paint));
  const measure=()=>{let failed=false;for(const d of docs){v73NightRowMetrics(d);failed=v73r3MeasureC(d)||failed;}return failed;};
  const title=t=>{for(const d of docs){d.dataset.nightAutoTitle=String(t);d.style.setProperty('--night-title-scale',String(t));v73FitNightTitle(d,false);}};
  const test=f=>{for(const d of docs)v73r3SetScale(d,f);return !measure();};
  const finish=(t,f)=>{title(t);if(paint)for(const d of docs)v73FitNightTitle(d);return done(!test(f));};
  title(2);if(test(1))return finish(2,1);
  title(1.25);
  if(test(1)){
   // Preserve maximum character sizes; find largest title fitting both faces.
   let lo=125,hi=200;while(hi-lo>1){const mid=Math.floor((lo+hi)/2);title(mid/100);if(test(1))lo=mid;else hi=mid;}
   return finish(lo/100,1);
  }
  // At the smallest permitted title, reduce only the five row values.
  if(docs.some(d=>d.dataset.v73FixedOverflow==='true')||!test(0))return finish(1.25,1);
  const lo=v75LargestFit(test,0,1);
  return finish(1.25,lo>0?lo:1);
 }finally{stack.style.zoom=oldZoom;if(scroller){scroller.scrollTop=oldTop;scroller.scrollLeft=oldLeft;}}
}
// R14: use the real existing standard and detailed fitting paths as measurement
// references, without showing them or changing the project layout/instructions.
function v74FitInstructionless(stack,docs,paint){
 const host=document.createElement('div');host.setAttribute('aria-hidden','true');host.inert=true;
 host.style.cssText='position:absolute;left:0;top:0;visibility:hidden;pointer-events:none;width:max-content;';
 stack.parentElement.append(host);
 let target=1.25,cap=1;
 try{
  host.innerHTML=v75ClassicDocumentHtml()+v73NightDocumentHtml(false,true);
  // Carry the visible image/fallback state into the measurement copies, even
  // when an image is still loading or has failed in the live document.
  const live=new Map();for(const i of docs.flatMap(d=>[...d.querySelectorAll('.character-icon')]))live.set(i.getAttribute('src'),i.style.display);
  for(const i of host.querySelectorAll('.character-icon'))if(live.has(i.getAttribute('src'))){i.style.display=live.get(i.getAttribute('src'));if(i.style.display==='none'&&i.nextElementSibling)i.nextElementSibling.style.display='grid';}
  const standard=host.querySelector('.v75-night-A');v75FitClassic(standard,false);
  cap=Number(standard.dataset.nightAutoScale)||1;
  const detailed=host.querySelector('.v73-night-C').closest('.v62-night-stack');v73r3FitStack(detailed,false);
  target=Number(detailed.querySelector('.v73-night-C').dataset.nightAutoTitle)||1.25;
 }finally{host.remove();}
 for(const d of docs){d.dataset.nightAutoTitle=String(target);d.style.setProperty('--night-title-scale',String(target));v73FitNightTitle(d,paint);}
 const test=f=>{let overflow=false;for(const d of docs){
  d.style.setProperty('--night-icon-scale',String(Math.max(V75_CLASSIC.min,V75_CLASSIC.icon*f)));
  d.style.setProperty('--night-name-scale',String(Math.max(V75_CLASSIC.min,V75_CLASSIC.name*f)));
  d.style.setProperty('--night-line-scale','1');d.style.setProperty('--v73-gap','2mm');
  d.dataset.nightAutoScale=String(f);overflow=v73r3MeasureC(d)||overflow;
 }return !overflow;};
 let f=cap;const min=V75_CLASSIC.min/Math.max(V75_CLASSIC.icon,V75_CLASSIC.name);
 if(!test(f)){f=test(min)?v75LargestFit(test,min,cap):min;}
 return !test(f);
}
function nightOverflowsA4(){
 const stack=$('night-preview-document');
 if(!stack)return false;
 if(r4Drag?.kind==='night'&&r4Drag.started)return [...stack.querySelectorAll('.night-document')].some(d=>d.dataset.overflow==='true');
 return state.design.nightLayout==='C'?v73r3FitStack(stack):[...stack.querySelectorAll('.night-document')].map(fitNightDocument).some(Boolean);
}
function fitVisibleNightSheets(){if(v99TitleLayoutJob||v73r3FitFrame||r4Drag?.kind==='night'&&r4Drag.started)return;v73r3FitFrame=requestAnimationFrame(()=>{v73r3FitFrame=0;if(v99TitleLayoutJob||r4Drag?.kind==='night'&&r4Drag.started)return;
 for(const stack of document.querySelectorAll('.v62-night-stack'))if(!stack.closest('.v54-print-page')&&stack.getClientRects().length){if(stack.querySelector('.v73-night-C'))v73r3FitStack(stack);else for(const doc of stack.querySelectorAll('.night-document'))fitNightDocument(doc);}
 updateOverflowWarning();
 });}
function renderNightPageMode(){const host=$('night-page-holder');if(host){host.innerHTML=nightDocumentHtml();fitVisibleNightSheets();}}
// TEST 12 — deliberately simple fixed-zone Back Page prototype.
const BACK_ITEMS=['title','night','fabled','rules','jinxes','players','travellers'];
const R81_TRAVELLER_MAX=5;
function r81Travellers(){return state.selected.map(byId).filter(r=>r?.team==='traveller');}
function r13SlideEmpty(k){
 if(k==='fabled')return r8FLCount()===0;
 if(k==='rules')return !state.scriptRules.length;
 if(k==='jinxes')return !getJinxes().some(j=>!state.hiddenJinxes.includes(j.id));
 return false;
}
function r13SlideReason(k){return state.backZones.includes(k)?'In use':r13SlideEmpty(k)||(k==='travellers'&&!r81Travellers().length)?'No content':'';}
function r81PlaceTraveller(zones,reclaim=false){
 if(zones.includes('travellers'))return true;
 let free=zones.indexOf(null);
 if(free<0&&reclaim){free=zones.findIndex(r13SlideEmpty);if(free>=0)state.backEnabled[zones[free]]=false;}
 if(free<0)return false;zones[free]='travellers';return true;
}
function r81SyncTravellers(){
 if(!state.backZones||!state.backEnabled)return;
 const count=r81Travellers().length;
 if(!count){state.backZones=state.backZones.map(k=>k==='travellers'?null:k);state.backEnabled.travellers=false;return;}
 if(state.backEnabled.travellers)r81PlaceTraveller(state.backZones);
}
function r81RequestTravellerSlide(){state.backEnabled.travellers=true;if(!r81PlaceTraveller(state.backZones,true))announce('All five Back Page zones are full. Free a zone to display your Travellers.',5000,'warning');}
function r81ResetCommunityLayout(){state.backZones=[r8FLCount()?'fabled':null,null,'title',null,null];if(r81Travellers().length)r81PlaceTraveller(state.backZones);state.backEnabled={title:true,night:false,fabled:!!r8FLCount(),rules:false,jinxes:false,players:false,travellers:!!r81Travellers().length};state.backLastZones={};}
let r81TokenSerial=0;
const R81_BODY_FONT="'Roboto Condensed',Arial,sans-serif",R81_NAME_FONT="'Dumbledor 1','Dumbledor',Cinzel,Georgia,serif";
function r81LineWidth(y,lh){const dy=Math.max(Math.abs(y-300),Math.abs(y+lh-300));return Math.min(470,2*Math.sqrt(Math.max(0,257*257-dy*dy)));}
function r81FitAbility(value,measure,scale=1){
 const words=String(value||'').trim().split(/\s+/).filter(Boolean);
 for(let step=38;step>=19;step--){const size=step*scale,lh=size*1.12;let y=62,i=0,lines=[];
  while(i<words.length&&y+lh<=285){const width=r81LineWidth(y,lh);let row=words[i];if(measure(row,size)>width)break;i++;
   while(i<words.length&&measure(row+' '+words[i],size)<=width)row+=' '+words[i++];
   lines.push({row,y:y+size*.86,width});y+=lh;}
  if(i===words.length)return {size,lines,fit:true};
 }
 return {size:19,lines:[],fit:false};
}
function r81TokenHtml(r,print=false){const uid='r81-token-'+(++r81TokenSerial);const src=roleIcon(r);
 return `<div class="r81-token" data-r81-role="${safe(r.id)}" data-r81-ability="${safe(r.ability||'')}" data-r81-name="${safe(r.name.toUpperCase())}" aria-label="${safe(r.name+': '+r.ability)}"><img class="r81-token-bg" src="traveller-token-bg.webp" alt="" draggable="false"><div class="r81-token-icon">${src?`<img src="${safe(src)}" alt="" draggable="false" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><span class="r81-token-fallback" hidden>${safe(r.name.slice(0,1))}</span>`:`<span class="r81-token-fallback">${safe(r.name.slice(0,1))}</span>`}</div><svg class="r81-token-ink" viewBox="0 0 600 600" aria-hidden="true"><defs><path id="${uid}" d="M 51,300 A 249,249 0 0 0 549,300"/></defs><g class="r81-token-ability" text-anchor="middle" fill="#34271f" font-family="${R81_BODY_FONT}"></g><text class="r81-token-name" text-anchor="middle" fill="#34271f" font-family="${R81_NAME_FONT}" font-weight="700" font-size="60"><textPath href="#${uid}" startOffset="50%">${safe(r.name.toUpperCase())}</textPath></text></svg>${print?'':`<div class="paper-role-actions r86-token-actions"><button type="button" data-r86-remove="${safe(r.id)}" data-tooltip="Remove ${safe(r.name)}" aria-label="Remove ${safe(r.name)}">×</button></div>`}</div>`;
}
function r81TokenSlide(print=false){const list=r81Travellers().slice(0,R81_TRAVELLER_MAX);return `<div class="r81-traveller-row" data-count="${list.length}">${list.map(r=>r81TokenHtml(r,print)).join('')}</div>`;}
// V8.4: measure visible alpha bounds without changing the source asset.
const r84IconBoundsCache=new Map();
function r84AlphaBounds(data,w,h){let l=w,t=h,r=-1,b=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(data[(y*w+x)*4+3]<12)continue;l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);}return r<l?null:{x:l/w,y:t/h,w:(r-l+1)/w,h:(b-t+1)/h};}
function r84MeasureIcon(img){
 const src=img.currentSrc||img.src;
 if(r84IconBoundsCache.has(src))return r84IconBoundsCache.get(src);
 const task=(async()=>{
  try{
   let input=img;
   if(!img.complete)await img.decode();
   const scan=source=>{
    const w=source.naturalWidth,h=source.naturalHeight;
    if(!w||!h)return null;
    const c=document.createElement('canvas');
    c.width=w;
    c.height=h;
    const ctx=c.getContext('2d',{willReadFrequently:true});
    ctx.drawImage(source,0,0);
    return r84AlphaBounds(ctx.getImageData(0,0,w,h).data,w,h);
   };
   try{return scan(input);}catch(e){
    const response=await fetch(src,{mode:'cors',credentials:'omit',signal:AbortSignal.timeout(2500)});
    if(!response.ok)return null;
    const url=URL.createObjectURL(await response.blob());
    try{
     input=new Image();
     input.src=url;
     await input.decode();
     return scan(input);
    }finally{URL.revokeObjectURL(url);}
   }
  }catch(e){return null;}
 })();
 r84IconBoundsCache.set(src,task);
 return task;
}
function r84ApplyIcon(img,bounds){
 if(!img.naturalWidth||!img.naturalHeight)return;
 const box=img.parentElement;
 if(!box)return;
 const b=bounds||{x:0,y:0,w:1,h:1};
 const w=img.naturalWidth,h=img.naturalHeight;
 const bw=box.clientWidth,bh=box.clientHeight;
 if(!bw||!bh)return;
 const scale=Math.min(bw/(w*b.w),bh/(h*b.h));
 const iw=w*scale,ih=h*scale;
 Object.assign(img.style,{position:'absolute',width:iw/bw*100+'%',height:ih/bh*100+'%',left:((bw-iw*b.w)/2-iw*b.x)/bw*100+'%',top:((bh-ih*b.h)/2-ih*b.y)/bh*100+'%',objectFit:'fill'});
}
function r84FitIcon(img){if(!img||img.hidden)return Promise.resolve();return r84MeasureIcon(img).then(b=>{if(img.isConnected)r84ApplyIcon(img,b);});}
function r81FitTokens(root=document){
 const tokens=[...root.querySelectorAll('.r81-token')].filter(t=>!t.closest('.v54-print-page'));if(!tokens.length)return;
 const ctx=document.createElement('canvas').getContext('2d');if(!ctx)return;
 for(const t of tokens){const scale=t.closest('.r81-traveller-row')?.dataset.count==='5'?44/42:1;const fit=r81FitAbility(t.dataset.r81Ability,(str,size)=>{ctx.font=size+'px '+R81_BODY_FONT;return ctx.measureText(str).width;},scale);
  const g=t.querySelector('.r81-token-ability');g.replaceChildren();g.setAttribute('font-size',fit.size);for(const line of fit.lines){const el=document.createElementNS('http://www.w3.org/2000/svg','text');el.setAttribute('x','300');el.setAttribute('y',line.y);el.textContent=line.row;g.append(el);}
  if(!fit.fit){const el=document.createElementNS('http://www.w3.org/2000/svg','text');el.setAttribute('x','300');el.setAttribute('y','150');el.setAttribute('font-size','22');el.textContent='Ability too long';g.append(el);}
  const icon=t.querySelector('.r81-token-icon');const baseline=fit.lines.at(-1)?.y||0;const oldTop=Math.max(215,baseline+20);const top=Math.max(baseline+8,oldTop-24);icon.style.top=(top/6)+'%';icon.style.height=((475-top)/6)+'%';r84FitIcon(icon.querySelector('img'));
  const name=t.querySelector('.r81-token-name');let size=60*scale;for(;size>18;size--){
   ctx.font='700 '+size+'px '+R81_NAME_FONT;
   if(ctx.measureText(t.dataset.r81Name).width<=480)break;
  }name.setAttribute('font-size',size);ctx.font='700 '+size+'px '+R81_NAME_FONT;const nameFits=ctx.measureText(t.dataset.r81Name).width<=480;t.dataset.overfull=String(!fit.fit||!nameFits);
 }
}
function restoreBackLayout(obj){
 const raw=Array.isArray(obj?.backZones)?obj.backZones: ['title',null,null,null,null];
 const seen=new Set();state.backZones=Array.from({length:5},(_,i)=>{const k=raw[i];if(!BACK_ITEMS.includes(k)||seen.has(k))return null;seen.add(k);return k;});
 state.backEnabled={title:true,night:false,fabled:false,rules:false,jinxes:false,players:false,...(obj?.backEnabled||{})};state.backReaders={night:true,fabled:true,rules:true,jinxes:true,players:true,...(obj?.backReaders||{})};state.backLastZones=obj?.backLastZones||{};
 for(const k of BACK_ITEMS)if(k!=='travellers'&&state.backEnabled[k]&&!state.backZones.includes(k)){const free=state.backZones.indexOf(null);if(free>=0)state.backZones[free]=k;}
 state.backZones=state.backZones.map(k=>k&&!state.backEnabled[k]?null:k);
 if(r81Travellers().length&&obj?.backEnabled?.travellers===undefined)state.backEnabled.travellers=true;r81SyncTravellers();
}
function syncBackToggles(){for(const k of BACK_ITEMS){const el=$('back-toggle-'+k);if(el)el.checked=!!state.backEnabled[k];}for(const k of ['night','fabled','rules','jinxes','players']){const el=$('back-reader-'+k);if(el)el.checked=state.backReaders[k]!==false;}}
function backNightIcons(which){const roles=nightEntries(which).filter(e=>e.role).map(e=>e.role);
 return `<div class="back-night-icons">${roles.map(r=>`<span class="back-icon" title="${safe(r.name)}" aria-label="${safe(r.name)}">${icon(r)}</span>`).join('')||'<em>No waking characters</em>'}</div>`;
}
function backLabel(k){return ({night:'NIGHT ORDER',fabled:'FABLED / LORIC',rules:'CUSTOM SCRIPT RULE',jinxes:'JINXES',players:'PLAYER COUNT REFERENCE'})[k]||'';}
function backItemHtml(k,print=false){
 if(k==='travellers')return r81TokenSlide(print);
 if(k==='title')return `<div class="back-title" data-title-style="${r101TitleStyle().id}"><span class="back-title-extrusion" aria-hidden="true"></span><span class="back-title-face">${safe(r13RenderedTitle().replace(/\s+/g,' '))}</span></div>`;
 if(k==='night')return `<div class="back-night"><div class="back-night-first"><h4>First Night</h4>${backNightIcons('firstNight')}</div><div class="back-night-rule" aria-hidden="true"></div><div class="back-night-second"><h4 class="back-other-night">Other Nights</h4>${backNightIcons('otherNight')}</div></div>`;
 if(k==='jinxes'){
  const all=getJinxes().filter(j=>!state.hiddenJinxes.includes(j.id)),jinxes=all.slice(0,5);
  return `<div class="back-jinx-list" data-jinx-count="${jinxes.length}">${jinxes.map(j=>{const a=byId(j.a)||state.official.find(x=>x.id===j.a),b=byId(j.b)||state.official.find(x=>x.id===j.b);return `<div class="back-jinx-entry" data-jinx-id="${safe(j.id)}"><div class="back-jinx-icons">${a?icon(a):''}${b?icon(b):''}</div><div class="back-jinx-copy"><strong>${safe(a?.name||j.a)} / ${safe(b?.name||j.b)}${print?'':`<button type="button" class="back-jinx-remove" data-back-jinx-remove="${safe(j.id)}" data-tooltip="Remove this Jinx from the script" aria-label="Remove ${safe(a?.name||j.a)} / ${safe(b?.name||j.b)} Jinx"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5L19 19M19 5L5 19" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>`}</strong><p>${safe(j.reason||'')}</p></div></div>`}).join('')||'<p class="back-slide-empty">No active Jinxes for this script.</p>'}${all.length>5?`<small class="back-jinx-excess">${all.length-5} further Jinx${all.length===6?'':'es'} not shown; the slide supports five.</small>`:''}</div>`;
 }
 if(k==='rules'){
  return `<div class="back-rules-list" data-rule-count="${state.scriptRules.length}">${state.scriptRules.map(r=>`<div class="back-rule-entry"><strong>${safe(r.title||'Custom Script Rule')}</strong><div class="back-rule-separator" aria-hidden="true"></div><p>${safe(r.text||r.ability||r.description||'')}</p></div>`).join('')||'<p class="back-slide-empty">No custom Script Rule added.</p>'}</div>`;
 }
 if(k==='players'){
  const rows=[[3,3,5,5,5,7,7,7,9,9,9],[0,1,0,1,2,0,1,2,0,1,2],[1,1,1,1,1,2,2,2,3,3,3],[1,1,1,1,1,1,1,1,1,1,1]];
  return `<div class="back-count-wrap back-count-horizontal"><table class="back-player-count" aria-label="Standard Blood on the Clocktower player count composition"><thead><tr><th class="count-axis-empty"></th><th colspan="11" class="count-heading">Players</th></tr><tr><th></th>${['5','6','7','8','9','10','11','12','13','14','15+'].map(n=>`<th>${n}</th>`).join('')}</tr></thead><tbody>${['Townsfolk','Outsiders','Minions','Demons'].map((label,i)=>`<tr><th scope="row">${label}</th>${rows[i].map(n=>`<td>${n}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
 }
 if(k==='fabled'){
  const roles=selectedRoles().filter(r=>r.team==='fabled'||r.team==='loric');
  return `<div class="back-fabled" data-r9-count="${roles.length}">${['fabled','loric'].flatMap(team=>roles.filter(r=>r.team===team)).map(r=>`<div class="back-fabled-col back-team-${r.team}"><div class="back-fabled-role">${icon(r)}<div class="back-fabled-copy"><strong>${safe(r.name)}</strong><p>${safe(r.ability||'')}</p></div></div></div>`).join('')||'<p class="back-slide-empty">Add a Fabled or Loric to show its ability here.</p>'}</div>`;
 }
 return '';
}
function readerOpacity(){return state.design.readerBoxOpacity??15;}
const V54_READER_TINTS={'#1c1b1b':'229,226,223','#2d486b':'224,237,245','#892b36':'242,223,224','#355a45':'225,234,219','#61416e':'235,225,240','#bc995b':'242,231,204'};
function syncReaderOpacity(){const v=readerOpacity(),root=document.documentElement; root.style.setProperty('--r4-reader-opacity',String(v/100));root.style.setProperty('--v54-reader-tint',V54_READER_TINTS[state.design.backThemeColor]||V54_READER_TINTS['#1c1b1b']);
 // Use a light ink with a tight dark halo on translucent artwork, dark ink on sufficiently opaque panels.
 root.style.setProperty('--v54-reader-ink',v>=72?'#30251f':'#fff6e7');root.style.setProperty('--v54-reader-halo',v>=72?'0 0 1px #fff8':'0 0 1px #1d1311,0 1px 2px #1d1311,0 0 3px #1d1311');}
function v98TitleArrow(kind,d){
 const previous=d<0,label=(previous?'Previous':'Next')+' title '+kind;
 const path=kind==='font'?(previous?'M15 5 L8 12 L15 19':'M9 5 L16 12 L9 19'):(previous?'M5 15 L12 8 L19 15':'M5 9 L12 16 L19 9');
 const current=kind==='font'?v90FontLabel(state.design.titleFont):r101TitleStyle().label;
 return `<button type="button" class="v98-title-arrow" data-title-kind="${kind}" data-title-direction="${d}" aria-label="${safe(label+' (current: '+current+')')}" data-tooltip="${safe(label+' · '+current)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
}
function r101TitleArrows(){
 return ['font','style'].map(kind=>`<div class="v98-title-toolbar v99-title-${kind}" role="group" aria-label="Title ${kind}"><div class="v98-title-group">${v98TitleArrow(kind,-1)}<span class="v98-title-label" aria-hidden="true"><span class="v100-title-idle">${kind==='font'?'Browse Fonts':'Browse Styles'}</span><span class="v100-title-live">${safe(v100TitleLabel(kind))}</span></span>${v98TitleArrow(kind,1)}</div></div>`).join('');
}
function v100TitleLabel(kind){return kind==='font'?v90FontLabel(state.design.titleFont).replace(/^★ /,''):r101TitleStyle().label;}
function v98SyncTitleToolbar(root=document){
 for(const toolbar of root.querySelectorAll('.v98-title-toolbar')){const label=toolbar.querySelector('.v100-title-live');if(label)label.textContent=v100TitleLabel(toolbar.classList.contains('v99-title-font')?'font':'style');}
 for(const a of root.querySelectorAll('.v98-title-arrow')){
  const kind=a.dataset.titleKind,current=kind==='font'?v90FontLabel(state.design.titleFont):r101TitleStyle().label;
  const label=(Number(a.dataset.titleDirection)<0?'Previous':'Next')+' title '+kind;
  a.setAttribute('aria-label',label+' (current: '+current+')');a.dataset.tooltip=label+' · '+current;
 }
}
function r101FinishTitleAnimation(root=document){
 for(const zone of root.querySelectorAll('.r101-title-transition')){
  zone.querySelectorAll('.r101-title-outgoing').forEach(el=>{el.getAnimations().forEach(a=>a.cancel());el.remove();});
  zone.querySelectorAll('.back-title').forEach(el=>el.getAnimations().forEach(a=>a.cancel()));
  zone.classList.remove('r101-title-transition');
 }
}
function v98AnimateTitle(zone,content,old,next,bounds,cr,z,kind,direction){
 if(!z||!next||matchMedia('(prefers-reduced-motion: reduce)').matches||!old.animate||!next.animate)return;
 old.classList.add('r101-title-outgoing');old.setAttribute('aria-hidden','true');
 Object.assign(old.style,{position:'absolute',left:(bounds.left-cr.left)/z+'px',top:(bounds.top-cr.top)/z+'px',width:bounds.width/z+'px',height:bounds.height/z+'px',margin:'0',pointerEvents:'none'});
 content.append(old);zone.classList.add('r101-title-transition');
 const axis=kind==='font'?'X':'Y',distance=Math.max(1,kind==='font'?zone.clientWidth:zone.clientHeight),options={duration:140,easing:'cubic-bezier(.22,.75,.25,1)',fill:'none'};
 const transform=n=>'translate'+axis+'('+n+'px)';
 old.animate([{transform:transform(0),opacity:1},{transform:transform(-direction*distance),opacity:0}],options);
 const a=next.animate([{transform:transform(direction*distance),opacity:0},{transform:transform(0),opacity:1}],options);
 const cleanup=()=>{old.remove();if(!content.querySelector('.r101-title-outgoing'))zone.classList.remove('r101-title-transition');};
 a.finished.then(cleanup,cleanup);
}
// V9.9: only the title slide is measured and painted on the arrow's critical
// path. Coalesce the expensive front/night fitting until the latest transition
// has settled; a normal full render supersedes the pending work.
let v99TitleLayoutJob=null;
function v99CancelTitleLayout(){
 if(v99TitleLayoutJob)clearTimeout(v99TitleLayoutJob.timer);
 v99TitleLayoutJob=null;
}
function v99FlushTitleLayout(){
 const job=v99TitleLayoutJob;if(!job)return false;
 v99CancelTitleLayout();
 if(state.design!==job.design||state.projectId!==job.project||state.design.titleFont!==job.font)return false;
 const sheet=$('script-preview');
 if(sheet?.clientWidth)layoutV41Header(sheet);
 fitVisibleNightSheets();
 scheduleLayoutChecks();
 return true;
}
function v99QueueTitleLayout(){
 v99CancelTitleLayout();
 const job={design:state.design,project:state.projectId,font:state.design.titleFont,timer:0};
 v99TitleLayoutJob=job;
 job.timer=setTimeout(()=>{if(v99TitleLayoutJob===job)v99FlushTitleLayout();},160);
}
function v100AnimateLabel(zone,kind,previous,direction){
 const label=zone.querySelector('.v99-title-'+kind+' .v98-title-label'),live=label?.querySelector('.v100-title-live');
 if(!live||!live.animate||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 label.querySelectorAll('.v100-title-outgoing').forEach(el=>el.remove());
 live.getAnimations().forEach(a=>a.cancel());
 const old=live.cloneNode(false);old.classList.replace('v100-title-live','v100-title-outgoing');old.textContent=previous;label.append(old);
 const axis=kind==='font'?'X':'Y',d=direction*100,transform=n=>'translate'+axis+'('+n+'%)',options={duration:140,easing:'cubic-bezier(.22,.75,.25,1)',fill:'none'};
 old.animate([{transform:transform(0),opacity:1},{transform:transform(-d),opacity:0}],options);
 const a=live.animate([{transform:transform(d),opacity:0},{transform:transform(0),opacity:1}],options);
 a.finished.then(()=>old.remove(),()=>old.remove());
}
function r101CycleTitle(button){
 if(v54PrintBusy)return;
 const showTip=tipAnchor===button&&!$('global-tooltip').hidden;
 const zone=button.closest('.back-zone'),content=zone?.querySelector('[data-back-item="title"]');if(!content)return;
 r101FinishTitleAnimation(zone.parentElement);
 const old=content.querySelector('.back-title');if(!old)return;
 const direction=Number(button.dataset.titleDirection)===-1?-1:1,kind=button.dataset.titleKind==='font'?'font':'style';
 const previousLabel=v100TitleLabel(kind);
 // Keep the outgoing glyphs and the actual control nodes intact. No page
 // replacement, focus restoration or scroll correction is required.
 const bounds=old.getBoundingClientRect();
 if(kind==='font'){
  const font=v98TitleCycle([...$('font-title').options],state.design.titleFont,direction);
  if(!font||font===state.design.titleFont)return;
  old.style.setProperty('font-family',getComputedStyle(old).fontFamily,'important');
  if(!v98SetTitleFont(font,true,true))return;
 }else{
  state.design.backTitleStyle=r101NextStyle(state.design.backTitleStyle,direction);
 }
 // Clone only the outer title element. Rebuild its three-dimensional ink with
 // the selected font/style, rather than repainting every character and page.
 const next=old.cloneNode(false);
 next.innerHTML='<span class="back-title-extrusion" aria-hidden="true"></span><span class="back-title-face">'+safe(r13RenderedTitle())+'</span>';
 next.dataset.titleStyle=state.design.backTitleStyle;
 next.classList.remove('illustrated-ready');next.style.transform='';
 next.style.removeProperty('font-family');
 old.replaceWith(next);fitBackTitles(content);
 v98SyncTitleToolbar(zone);v100AnimateLabel(zone,kind,previousLabel,direction);
 if(showTip){
  clearTimeout(tipTimer);const popup=$('global-tooltip');popup.textContent=button.dataset.tooltip;
  popup.hidden=false;positionV61Tooltip(popup,lastPointerPosition.x,lastPointerPosition.y);
 }
 const cr=content.getBoundingClientRect(),z=content.offsetWidth?cr.width/content.offsetWidth:1;
 v98AnimateTitle(zone,content,old,next,bounds,cr,z,kind,direction);
 // Preserve existing revision, draft and autosave safeguards, synchronously.
 // This is intentionally not delayed until the layout job, which may be
 // cancelled by closing the tab or switching/opening a project.
 markDirty();
}
function backPageHtml(print=false){
 const bg=state.design.scriptBackground||'basic',art=BACK_STYLES.includes(state.design.backBackground)?state.design.backBackground:'';
 const fx=state.design.backTitleEffects||DEFAULT_BACK_TITLE_EFFECTS();
 // Slides inherit the *same* icon enhancement variables and toggle states as
 // the main Script Page. Previously the Back Page was missing these attributes.
 const iconEffects=state.design.enhancedEffects||DEFAULT_ENHANCED_EFFECTS();
 return `<div class="back-page-sheet" data-back-art="${art}" data-background="${safe(bg)}" data-enhanced="${state.design.enhancedMode===true}" ${Object.entries(iconEffects).map(([key,val])=>`data-effect-${key}="${val===true}"`).join(' ')} data-title-shadow="${state.design.enhancedMode===true&&fx.shadow===true}" ${["outline","extrusion","texture","gradient"].map(k=>`data-title-${k}="${state.design.enhancedMode===true&&fx[k]===true}"`).join(" ")} style="${art?`--back-art:url('${backAsset(art)}');`:``}${hf145Vars()};--back-title-depth:${fx.depth}mm;--back-title-ink:${state.design.titleColor}">${state.backZones.map((k,i)=>`<section class="back-zone" data-back-zone="${i}" ${!print&&k?'draggable="false" tabindex="0"':''}>${k?`<div class="back-zone-content" data-back-item="${k}" data-reader="${k!=='title'&&k!=='travellers'&&state.backReaders[k]!==false}">${k!=='title'&&k!=='travellers'?`<div class="back-slide-label">${backLabel(k)}</div>`:''}${backItemHtml(k,print)}</div>${!print&&k==='title'?r101TitleArrows():''}${print?'':`<button type="button" class="back-zone-remove" data-back-zone-remove="${i}" data-tooltip="Remove Slide from Back Page" aria-label="Remove Slide"><svg class="slide-remove-glyph" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 5L19 19M19 5L5 19" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>`}`:print?'':`<button type="button" class="back-zone-add" data-back-zone-add="${i}" data-tooltip="Add Slide here" aria-label="Add Slide">+</button>`}</section>`).join('')}</div>`;
}
function moveBackZone(from,to){
 if(!Number.isInteger(from)||!Number.isInteger(to)||from<0||from>4||to<0||to>4||from===to||!state.backZones[from])return;
 state.backZones=r4Move(state.backZones,from,to);
 markDirty();renderPreview();
}
const SLIDE_NAMES={title:'Script Title',night:'Night Order',fabled:'Fabled / Loric',rules:'Custom Script Rule',jinxes:'Jinxes',players:'Player Count Reference',travellers:'Travellers'};
let pendingSlideZone=null,pendingSlideType=null;
function updateSlidePicker(){
 if(pendingSlideType&&r13SlideReason(pendingSlideType))pendingSlideType=null;
 $('slide-picker-options').innerHTML=Object.entries(SLIDE_NAMES).map(([k,name])=>{const reason=r13SlideReason(k);return `<button type="button" class="slide-picker-choice ${pendingSlideType===k?'selected':''}" data-slide-picker-choice="${k}" ${reason?'disabled':''} aria-pressed="${pendingSlideType===k}">${name}${reason?' · '+reason:''}</button>`;}).join('');
 $('slide-picker-add').disabled=!pendingSlideType;
 const host=$('slide-picker-preview');
 host.style.setProperty('--back-art',BACK_STYLES.includes(state.design.backBackground)?`url('${backAsset(state.design.backBackground)}')`:'none');
 host.innerHTML=pendingSlideType?`<div class="slide-picker-stage"><div class="back-page-sheet slide-picker-scaled-sheet" data-back-art="${BACK_STYLES.includes(state.design.backBackground)?state.design.backBackground:''}" data-background="${safe(state.design.scriptBackground)}" data-enhanced="${state.design.enhancedMode===true}" ${Object.entries(state.design.enhancedEffects).map(([key,val])=>`data-effect-${key}="${val===true}"`).join(' ')} data-title-shadow="${state.design.enhancedMode===true}" data-title-outline="${state.design.enhancedMode===true}" data-title-extrusion="${state.design.enhancedMode===true}" data-title-gradient="${state.design.enhancedMode===true}" data-title-texture="${state.design.enhancedMode===true}" style="${hf145Vars()};--back-title-ink:${state.design.titleColor}"><section class="back-zone"><div class="back-zone-content" data-back-item="${pendingSlideType}" data-reader="${pendingSlideType!=='title'&&pendingSlideType!=='travellers'&&state.backReaders[pendingSlideType]!==false}">${['title','travellers'].includes(pendingSlideType)?'':`<div class="back-slide-label">${backLabel(pendingSlideType)}</div>`}${backItemHtml(pendingSlideType,true)}</div></section></div></div>`:'<div class="slide-picker-placeholder">Select a Slide below to preview it.</div>';
 if(pendingSlideType)requestAnimationFrame(()=>{
   const stage=host.querySelector('.slide-picker-stage'),sheet=stage?.querySelector('.slide-picker-scaled-sheet');
   if(!stage||!sheet)return;
   const width=sheet.offsetWidth,height=sheet.offsetHeight;
   const scale=Math.min((stage.clientWidth-12)/Math.max(1,width),(stage.clientHeight-10)/Math.max(1,height));
   stage.style.setProperty('--picker-scale',String(Math.max(.1,Math.min(1,scale))));
   fitBackTitles(host);fitBackSlides(host);
 });
}
function openSlidePicker(zone){
 if(!Number.isInteger(zone)||zone<0||zone>4||state.backZones[zone])return;
 pendingSlideZone=zone;pendingSlideType=null;updateSlidePicker();showModal('add-slide-modal');
}
function acceptSlidePicker(){
 if(pendingSlideZone===null||!pendingSlideType||state.backZones[pendingSlideZone]||r13SlideReason(pendingSlideType))return;
 state.backZones[pendingSlideZone]=pendingSlideType;state.backEnabled[pendingSlideType]=true;
 pendingSlideZone=null;pendingSlideType=null;closeModals();markDirty();renderPreview();announce('Slide added to Back Page.');
}
async function removeBackSlide(index){
 const k=state.backZones[index];if(!k)return;
 if(k==='travellers'){
  const identity=state.scriptRoles, revision=changeRevision;
  if(v56DecisionResolve)return;
  const pending=v56Decision('Remove Travellers Slide?','Would you also like to remove the Travellers from your script?','Remove Slide & Travellers',true);
  const secondary=$('v56-decision-save'),oldLabel=secondary.textContent;secondary.textContent='Remove Slide Only';$('v56-decision-confirm').classList.add('danger');
  const answer=await pending;secondary.textContent=oldLabel;
  if(answer==='cancel'||identity!==state.scriptRoles||revision!==changeRevision||state.backZones[index]!==k)return;
  if(answer==='confirm'){
   const ids=new Set(r81Travellers().map(r=>r.id));
   state.selected=state.selected.filter(id=>!ids.has(id));
   for(const id of ids){delete state.scriptRoles[id];delete state.decorPositions[id];}
   if(state.nightOverrides)for(const key of ['firstNight','otherNight'])if(Array.isArray(state.nightOverrides[key]))state.nightOverrides[key]=state.nightOverrides[key].filter(id=>!ids.has(id));
   clearPendingNight();
  }
  state.backLastZones[k]=index;state.backZones[index]=null;state.backEnabled[k]=false;markDirty();render();announce(answer==='confirm'?'Travellers removed from script.':'Travellers slide removed. Characters remain on script.');return;
 }
 state.backLastZones[k]=index;state.backZones[index]=null;state.backEnabled[k]=false;
 markDirty();renderPreview();announce(`${SLIDE_NAMES[k]} removed from Back Page. Its content is unchanged.`);
}
function promptJinxChange(id,reinstate){
 const j=getJinxes().find(x=>x.id===id);if(!j)return;
 const a=byId(j.a)||state.official.find(x=>x.id===j.a),b=byId(j.b)||state.official.find(x=>x.id===j.b);
 pendingJinxChange={id,reinstate};$('jinx-change-title').textContent=reinstate?'Reinstate Jinx?':'Remove Jinx?';
 $('jinx-change-message').textContent=`${reinstate?'Reinstate':'Remove'} the ${a?.name||j.a} / ${b?.name||j.b} Jinx ${reinstate?'on':'from'} this script? Both characters will remain.`;
 showModal('jinx-change-modal');
}
let pendingJinxChange=null;
// Round 4: one pointer-based sortable interaction for roles and fixed Back Page zones.
function r4Move(list,from,to){const next=list.slice();next.splice(to,0,next.splice(from,1)[0]);return next;}
let r4Drag=null,r4SuppressClick=false,r4SettleCleanup=null,v54KeepDragScroll=false;
function r4Animate(nodes,before,duration=175,easing='cubic-bezier(.2,.75,.25,1)',delay=0){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 for(const node of nodes){if(node.classList.contains('r4-gap'))continue;const a=before.get(node),b=node.getBoundingClientRect();if(!a)continue;
  const scale=b.width/(node.offsetWidth||b.width)||1,sign=node.closest('.v76-rotated')?-1:1,dx=sign*(a.left-b.left)/scale,dy=sign*(a.top-b.top)/scale;
  if(Math.abs(dx)+Math.abs(dy)>1)node.animate([{transform:`translate(${dx}px,${dy}px)`},{transform:'translate(0,0)'}],{duration,easing,...(delay?{delay,fill:'backwards'}:{})});
 }
}
function r4Rect(node){return node.getBoundingClientRect();}
// One pointer snapshot for Script, Back, Night, My Creations and Projects.
function beginDrag(e,{host,area,node,kind,team,nodes,original,key}){
 const slots=nodes.map(r4Rect),origin=r4Rect(area);
 return {
  host,area,node,kind,team,nodes,original,key,
  order:original.slice(),from:original.indexOf(key),
  byKey:new Map(nodes.map((item,i)=>[original[i],item])),
  slots,initialOrigin:origin,layoutOrigin:origin,
  layoutRects:new Map(nodes.map((item,i)=>[item,slots[i]])),
  pointer:e.pointerId,startX:e.clientX,startY:e.clientY,
  lastX:e.clientX,lastY:e.clientY,started:false
 };
}
function r4Ghost(d){
 r4SettleCleanup?.();
 const node=d.node,rect=r4Rect(node),clone=node.cloneNode(true);const originals=[node,...node.querySelectorAll('*')],copies=[clone,...clone.querySelectorAll('*')];
 originals.forEach((el,i)=>{const cs=getComputedStyle(el),dest=copies[i];if(!dest?.style||(el.namespaceURI==='http://www.w3.org/2000/svg'&&el.tagName.toLowerCase()!=='svg'))return;for(const key of cs)if(key!=='zoom')dest.style.setProperty(key,cs.getPropertyValue(key),'important');});
 // The Reader Box is painted on the zone pseudo-element, not an HTML child.
 if(d.kind==='back'&&node.querySelector('[data-reader="true"]')){
  const pseudo=getComputedStyle(node,'::before'),panel=document.createElement('div');
  panel.className='v54-ghost-reader';
  for(const prop of ['position','top','left','right','bottom','border-radius','background','border','box-shadow','z-index','pointer-events'])panel.style.setProperty(prop,pseudo.getPropertyValue(prop),'important');
  clone.append(panel);
 }
 clone.querySelectorAll('button').forEach(b=>b.style.setProperty('visibility','hidden','important'));
 const renamed=new Map();clone.removeAttribute('id');clone.querySelectorAll('[id]').forEach((el,i)=>{const old=el.id,next='r4-ghost-'+i;renamed.set(old,next);el.id=next;});
 clone.querySelectorAll('*').forEach(el=>{for(const attr of [...el.attributes]){let v=attr.value;for(const [old,next] of renamed){if(v==='#'+old)v='#'+next;v=v.split('url(#'+old+')').join('url(#'+next+')');}if(v!==attr.value)el.setAttribute(attr.name,v);}});
 const wrap=document.createElement('div');wrap.className='r4-drag-ghost';wrap.setAttribute('aria-hidden','true');wrap.style.width=rect.width+'px';wrap.style.height=rect.height+'px';
 const scale=rect.width/(node.offsetWidth||rect.width)||1;
 clone.style.setProperty('position','relative','important');clone.style.setProperty('margin','0','important');clone.style.setProperty('width',node.offsetWidth+'px','important');clone.style.setProperty('height',node.offsetHeight+'px','important');clone.style.setProperty('transform-origin','top left','important');clone.style.setProperty('transform',d.rotated?`translate(${rect.width}px,${rect.height}px) rotate(180deg) scale(${scale})`:`scale(${scale})`,'important');clone.style.setProperty('opacity','1','important');clone.style.setProperty('pointer-events','none','important');
 wrap.append(clone);document.body.append(wrap);d.ghost=wrap;d.offsetX=d.startX-rect.left;d.offsetY=d.startY-rect.top;
}
function r4PositionGhost(d,x,y){d.ghost.style.transform=`translate3d(${x-d.offsetX}px,${y-d.offsetY}px,0)`;}
function r4ApplyPreview(d,next){
 const before=new Map(d.nodes.map(n=>[n,r4Rect(n)]));d.nodes.forEach(n=>n.getAnimations().forEach(a=>a.cancel()));
 if(d.kind==='role'){
  const ordered=next.map(id=>d.byKey.get(id)),mid=balancedSplit(next);
  d.cols[0].append(...ordered.slice(0,mid));d.cols[1].append(...ordered.slice(mid));
 }else d.area.append(...next.map(i=>d.byKey.get(i)));
 d.order=next;d.layoutOrigin=r4Rect(d.area);d.layoutRects=new Map(d.nodes.map(n=>[n,r4Rect(n)]));if(['homebrew','modified','rules','projects'].includes(d.kind))r4Animate(d.nodes,before,320,'cubic-bezier(.22,.65,.25,1)');else r4Animate(d.nodes,before);
}
function r4ShiftRect(rect,origin,now){const dx=now.left-origin.left,dy=now.top-origin.top;return {left:rect.left+dx,right:rect.right+dx,top:rect.top+dy,bottom:rect.bottom+dy,width:rect.width,height:rect.height};}
function r4Contains(rect,x,y){return x>=rect.left&&x<=rect.right&&y>=rect.top&&y<=rect.bottom;}
function r4ValidPoint(d,x,y){return r4Contains(r4Rect(d.area),x,y)&&r4Contains(r4Rect($('preview-scroll')),x,y);}
function r4Candidate(d,x,y){
 if(!r4ValidPoint(d,x,y))return null;
 const area=r4Rect(d.area);
 if(d.kind==='night')return v74NightCandidate(d,x,y,area);
 if(d.kind==='back'){
  const slot=d.slots.findIndex(r=>r4Contains(r4ShiftRect(r,d.initialOrigin,area),x,y));return slot<0?null:r4Move(d.original,d.from,slot);
 }
 const gap=d.layoutRects.has(d.node)?r4ShiftRect(d.layoutRects.get(d.node),d.layoutOrigin,area):r4Rect(d.node);
 const rects=d.cols.map(r4Rect);const ci=x<(rects[0].right+rects[1].left)/2?0:1;
 const col=d.cols[ci],others=[...col.children].filter(n=>n!==d.node),remaining=d.order.filter(id=>id!==d.key);
 const pointerOffset=d.offsetY??(d.startY-d.slots[d.from].top),dragHeight=d.slots[d.from].height;
 const leadTop=y-pointerOffset,leadBottom=leadTop+dragHeight,center=(leadTop+leadBottom)/2;
 const sameCol=d.node.parentElement===col;
 // Compare the leading edge to neighbouring midpoints, not the cursor or trailing edge.
 // The direction is relative to the current gap; a small deadband avoids bouncing on the boundary.
 const localIndex=[...col.children].indexOf(d.node);
 if(sameCol){
  const deadband=Math.max(2,dragHeight*.035);
  const above=others.slice(0,localIndex),below=others.slice(localIndex);
  const midpoint=n=>{const r=d.layoutRects.has(n)?r4ShiftRect(d.layoutRects.get(n),d.layoutOrigin,area):r4Rect(n);return r.top+r.height/2;};
  if(d.motionY<=0&&above.length&&leadTop<midpoint(above.at(-1))-deadband){
   const n=above.find(n=>leadTop<midpoint(n)-deadband);const at=remaining.indexOf(n.dataset.dragRole);remaining.splice(at,0,d.key);return remaining;
  }
  if(d.motionY>=0&&below.length&&leadBottom>midpoint(below[0])+deadband){
   const passed=below.filter(n=>leadBottom>midpoint(n)+deadband);const at=remaining.indexOf(passed.at(-1).dataset.dragRole)+1;remaining.splice(at,0,d.key);return remaining;
  }
  return d.order;
 }
 let target=others.find(n=>{const r=d.layoutRects.has(n)?r4ShiftRect(d.layoutRects.get(n),d.layoutOrigin,area):r4Rect(n);return center<r.top+r.height/2;});
 let index=target?remaining.indexOf(target.dataset.dragRole):others.length?remaining.indexOf(others.at(-1).dataset.dragRole)+1:ci===0?0:remaining.length;
 if(index<0)return d.order;remaining.splice(index,0,d.key);return remaining;
}
function v74NightCandidate(d,x,y,area){
 const sign=d.rotated?-1:1,others=d.order.filter(id=>id!==d.key),index=d.order.indexOf(d.key),height=d.slots[d.from].height;
 const top=y-d.offsetY,bottom=top+height,leadStart=sign===1?top:-bottom,leadEnd=sign===1?bottom:-top;
 const deadband=Math.max(2,height*.035),motion=(d.motionY||0)*sign;
 const mid=id=>{const n=d.byKey.get(id),r=r4ShiftRect(d.layoutRects.get(n),d.layoutOrigin,area);return sign*(r.top+r.height/2);};
 let at=index;
 if(motion<0){while(at>0&&leadStart<mid(others[at-1])-deadband)at--;}
 if(motion>0){while(at<others.length&&leadEnd>mid(others[at])+deadband)at++;}
 const low=others.includes('dusk')?others.indexOf('dusk')+1:0,high=others.includes('dawn')?others.indexOf('dawn'):others.length;
 at=Math.max(low,Math.min(high,at));others.splice(at,0,d.key);return others;
}
function r4Settle(d,target){
 const ghost=d.ghost;if(!ghost)return;
 if(!target?.isConnected||matchMedia('(prefers-reduced-motion: reduce)').matches){ghost.remove();return;}
 const rect=d.area.isConnected&&target===d.node?(d.layoutRects.has(target)?r4ShiftRect(d.layoutRects.get(target),d.layoutOrigin,r4Rect(d.area)):r4Rect(target)):r4Rect(target);
 if(!rect.width||!rect.height){ghost.remove();return;}
 target.classList.add('r4-settling');ghost.classList.remove('r4-invalid');
 const animation=ghost.animate([{transform:ghost.style.transform,opacity:.94},{transform:`translate3d(${rect.left}px,${rect.top}px,0)`,opacity:.85}],{duration:145,easing:'cubic-bezier(.2,.75,.25,1)'});
 let cleaned=false,cleanupTimer;const cleanup=()=>{if(cleaned)return;cleaned=true;clearTimeout(cleanupTimer);target.classList.remove('r4-settling');ghost.remove();animation.cancel();if(r4SettleCleanup===cleanup)r4SettleCleanup=null;};
 r4SettleCleanup=cleanup;cleanupTimer=setTimeout(cleanup,240);animation.finished.then(cleanup,cleanup);
}
function r4End(commit){
 const d=r4Drag;if(!d)return;r4Drag=null;
 if(!d.started){if(d.kind==='role'&&scriptFitPaused)resumeScriptAutoFit();return;}
 if(d.kind==='role')resumeScriptAutoFit();
 d.node.classList.remove('r4-gap');d.area.classList.remove('r4-sorting');document.body.classList.remove('r4-dragging');
 try{d.host.releasePointerCapture(d.pointer);}catch(e){}
 d.nodes.forEach(n=>n.getAnimations().forEach(a=>a.cancel()));
 const changed=commit&&d.valid&&d.order.some((id,i)=>id!==d.original[i]);let destination=d.node;const viewport=$('preview-scroll'),scrollTop=viewport.scrollTop,scrollLeft=viewport.scrollLeft;
 if(changed&&d.kind==='role'){
  // Recheck membership before committing; never move a role to another team.
  if(d.order.every(id=>byId(id)?.team===d.team)&&d.order.length===d.original.length&&d.original.every(id=>state.selected.includes(id))){let i=0;state.selected=state.selected.map(id=>byId(id)?.team===d.team?d.order[i++]:id);state.orderMode='custom';markDirty();render();destination=$('script-preview')?.querySelector(`[data-drag-role="${CSS.escape(d.key)}"]`);}
  else r4ApplyPreview(d,d.original);
 }else if(changed&&d.kind==='night'){
  const id=v74CommitNightDrop(d.which,d.key,d.original,d.order);
  if(id){const list=$('night-preview-document');destination=list?.querySelector(`[data-v74-night-which="${d.which}"][data-v74-night-id="${CSS.escape(id)}"]`);}
  else if(d.area.isConnected)r4ApplyPreview(d,d.original);
 }else if(changed&&d.kind==='back'){
  v54KeepDragScroll=true;state.backZones=d.order.map(i=>d.values[i]);markDirty();renderPreview(true);destination=$('back-preview-document')?.querySelector(`[data-back-zone="${d.order.indexOf(d.key)}"]`);
 }else if(d.area.isConnected)r4ApplyPreview(d,d.original);
 if(d.kind==='back'&&changed){viewport.scrollTop=scrollTop;viewport.scrollLeft=scrollLeft;
  requestAnimationFrame(()=>{viewport.scrollTop=scrollTop;viewport.scrollLeft=scrollLeft;requestAnimationFrame(()=>{viewport.scrollTop=scrollTop;viewport.scrollLeft=scrollLeft;v54KeepDragScroll=false;});});}
 r4Settle(d,destination);
 requestAnimationFrame(()=>{updateSeparatorMasks();syncPreviewHeight();if(d.kind==='night')fitVisibleNightSheets();});
 r4SuppressClick=true;setTimeout(()=>r4SuppressClick=false,0);
}
function bindBackDrag(){
 const host=$('preview-stack');
 host.addEventListener('pointerdown',e=>{
  if(e.button!==0||!e.isPrimary||e.target.closest('button,input,select,a,[data-v41-fl-drag]'))return;
  const role=e.target.closest('.script-sheet [data-drag-role]'),zone=e.target.closest('.back-zone[draggable="false"]'),night=e.target.closest('#night-preview-document [data-v74-night-drag]');if(!role&&!zone&&!night)return;
  if(r4Drag)return;r4SettleCleanup?.();
  const node=role||zone||night,kind=role?'role':night?'night':'back',area=role?node.closest('.script-section'):night?node.closest('.v62-night-rows'):node.closest('.back-page-sheet');if(!area)return;
  const team=role?byId(role.dataset.dragRole)?.team:null;if(role&&!BASE_TEAMS.includes(team))return;
  const cols=role?[...area.querySelectorAll('.script-section-col')]:null,nodes=role?[...area.querySelectorAll('[data-drag-role]')]:night?[...area.children]:[...area.querySelectorAll(':scope > .back-zone')];
  const key=role?role.dataset.dragRole:night?night.dataset.v74NightId:Number(zone.dataset.backZone),original=nodes.map(n=>role?n.dataset.dragRole:night?n.dataset.v74NightId:Number(n.dataset.backZone));
  if(kind==='role'&&scriptFitPaused)pauseScriptAutoFit();
  r4Drag={
   ...beginDrag(e,{host,area,node,kind,team,nodes,original,key}),
   cols,which:night?.dataset.v74NightWhich,rotated:!!night?.closest('.v76-rotated'),
   values:state.backZones.slice(),valid:true
  };
 });
 host.addEventListener('dragstart',e=>{if(e.target.closest('[data-drag-role],.back-zone,[data-v74-night-drag]')){e.preventDefault();e.stopPropagation();}},true);
 document.addEventListener('pointermove',e=>{const d=r4Drag;if(!d||e.pointerId!==d.pointer)return;
  if(!d.node.isConnected){r4End(false);return;}
  if(!d.started){
   if(Math.hypot(e.clientX-d.startX,e.clientY-d.startY)<5)return;
   d.started=true;
   if(d.kind==='role')pauseScriptAutoFit();
   clearTimeout(pageNavigationTimer);
   suppressPreviewScrollSync=false;
   const vp=$('preview-scroll');
   vp.scrollTo({top:vp.scrollTop,left:vp.scrollLeft,behavior:'instant'});
   host.setPointerCapture(e.pointerId);
   r4Ghost(d);
   d.node.classList.add('r4-gap');
   d.area.classList.add('r4-sorting');
   document.body.classList.add('r4-dragging');
  }
  e.preventDefault();r4PositionGhost(d,e.clientX,e.clientY);
  if(Math.hypot(e.clientX-d.lastX,e.clientY-d.lastY)<4)return;d.motionY=e.clientY-d.lastY;d.lastX=e.clientX;d.lastY=e.clientY;
  const next=r4Candidate(d,e.clientX,e.clientY);d.valid=!!next;d.ghost.classList.toggle('r4-invalid',!next);
  if(!next){if(d.order.some((v,i)=>v!==d.original[i]))r4ApplyPreview(d,d.original);return;}
  if(next.some((v,i)=>v!==d.order[i]))r4ApplyPreview(d,next);
 },{passive:false});
 document.addEventListener('pointerup',e=>{
  if(r4Drag?.pointer!==e.pointerId)return;
  const d=r4Drag;
  if(d.started){
   if(Math.hypot(e.clientX-d.lastX,e.clientY-d.lastY)>=4){
    d.motionY=e.clientY-d.lastY;
    const next=r4Candidate(d,e.clientX,e.clientY);
    d.valid=!!next;
    if(next&&next.some((v,i)=>v!==d.order[i]))r4ApplyPreview(d,next);
   }else if(!r4ValidPoint(d,e.clientX,e.clientY))d.valid=false;
  }
  r4End(true);
 });
 $('preview-scroll').addEventListener('scroll',()=>{const d=r4Drag;if(!d?.started||!d.area.isConnected)return;const next=r4Candidate(d,d.lastX,d.lastY);d.valid=!!next;d.ghost.classList.toggle('r4-invalid',!next);const order=next||d.original;if(order.some((v,i)=>v!==d.order[i]))r4ApplyPreview(d,order);});
 document.addEventListener('pointercancel',e=>{if(r4Drag?.pointer===e.pointerId)r4End(false);});
 host.addEventListener('lostpointercapture',()=>r4End(false));window.addEventListener('blur',()=>r4End(false));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&r4Drag){e.preventDefault();e.stopImmediatePropagation();r4End(false);}},true);
 host.addEventListener('click',e=>{if(r4SuppressClick){e.preventDefault();e.stopImmediatePropagation();}},true);
 host.addEventListener('keydown',e=>{
  const row=e.target.closest('#night-preview-document [data-v74-night-drag]');
  if(row&&e.altKey&&['ArrowUp','ArrowDown'].includes(e.key)){
   e.preventDefault();
   const which=row.dataset.v74NightWhich,id=row.dataset.v74NightId,order=nightEntries(which).map(x=>x.id),from=order.indexOf(id),delta=(e.key==='ArrowUp'?-1:1)*(row.closest('.v76-rotated')?-1:1),to=from+delta;
   if(to>=0&&to<order.length&&!['dusk','dawn'].includes(order[to])){
    const next=v74CommitNightDrop(which,id,order,r4Move(order,from,to));
    if(next)$('night-preview-document').querySelector(`[data-v74-night-which="${which}"][data-v74-night-id="${CSS.escape(next)}"]`)?.focus({preventScroll:true});
   }
   return;
  }
  const zone=e.target.closest('.back-zone[draggable]');
  if(!zone||!e.altKey||!['ArrowUp','ArrowDown'].includes(e.key))return;
  e.preventDefault();
  const i=Number(zone.dataset.backZone),j=i+(e.key==='ArrowUp'?-1:1);
  moveBackZone(i,j);
  requestAnimationFrame(()=>host.querySelector(`.back-zone[data-back-zone="${Math.max(0,Math.min(4,j))}"]`)?.focus());
 });
}
let v57PreferredDesignTab='fonts';
function v57SelectDesignTab(name,remember=true){
 const btn=document.querySelector(`[data-design-tab="${name}"]`);if(!btn||btn.hidden)return;
 if(remember)v57PreferredDesignTab=name;
 document.querySelectorAll('[data-design-tab]').forEach(b=>{const active=b.dataset.designTab===name;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});
 document.querySelectorAll('.design-tab').forEach(el=>el.classList.toggle('active',el.id==='design-'+name));
}
function refreshPageControls(){
 const page=$('design-page'),pane=$('right-layout'),target=state.previewPage;
 const previous=Number(page.dataset.target)||target;
 page.dataset.target=target;
 let finish;
 if(previous!==target&&!pane.hidden&&state.view==='builder'){
  pane.scrollTop=0;
  finish=StudioMotion.start(page,page,Math.sign(target-previous),true);
 }
 const back=state.view==='builder'&&state.previewPage===2;
 const script=state.view==='builder'&&state.previewPage===1;
 if($('night-edit-button'))$('night-edit-button').hidden=true;
 for(const id of ['layout-script-controls','script-font-settings','style-script-controls'])$(id).hidden=!script;
 for(const id of ['layout-night-controls','style-night-controls'])$(id).hidden=script||back;
 $('night-size-settings').hidden=true;
 $('layout-back-controls').hidden=!back;$('style-back-controls').hidden=!back;
 syncBackArtwork();syncBackToggles();
 $('font-view-other').hidden=true;
 document.querySelector('[data-design-tab=fonts]').hidden=!script;
 document.querySelector('#right-layout .design-tabs').hidden=!script;
 const preferred=document.querySelector(`[data-design-tab="${v57PreferredDesignTab}"]`);
 v57SelectDesignTab(preferred&&!preferred.hidden?v57PreferredDesignTab:script?'fonts':'artwork',false);updateOverflowWarning();finish?.(page);
}
/* V3.3: The Script and Night Sheet remain in the document at the same time.
   Scroll position determines which page's settings Panel 03 displays. */
const previewZoomByPage={1:100,2:100,3:100};
let previewScrollFrame=0;let suppressPreviewScrollSync=false;let pageNavigationTimer=null;
// Physical destinations are independent of the existing three design/zoom contexts.
let v74NightFace=3;
let v74r6AutoPanel=false,v74r6NavSerial=0,v74r6Navigating=false;
function v74r6ContextPanel(previous,next){
 if(previous===next||state.view!=='builder')return;
 const active=document.querySelector('[data-panel-tab][aria-selected="true"]')?.dataset.panelTab;
 if(previous===1&&next!==1&&active==='script'){v74r6AutoPanel=true;setPanelTab('layout');}else if(next===1&&v74r6AutoPanel){v74r6AutoPanel=false;if(active==='layout')setPanelTab('script');}
}
function v74PhysicalDocs(){const night=$('night-preview-document');return [previewDoc(1),previewDoc(2),...Array.from(night?.querySelectorAll('.night-document')||[])];}
function v74PhysicalTarget(page){return Math.max(1,Math.min(v74PhysicalDocs().length,Number(page)||1));}
function v74ActiveTarget(){return state.previewPage===3?v74PhysicalTarget(v74NightFace):state.previewPage;}
function v74PhysicalDoc(target){return v74PhysicalDocs()[v74PhysicalTarget(target)-1];}
function v74SetActiveTarget(target){target=v74PhysicalTarget(target);if(target!==2&&v99TitleLayoutJob)v99FlushTitleLayout();const previous=state.previewPage;state.previewPage=Math.min(3,target);v74NightFace=target>=3?target:3;state.previewZoom=previewZoomByPage[state.previewPage];v74r6ContextPanel(previous,state.previewPage);}
function v74SyncPageTabs(){
 const rail=document.querySelector('.v74-page-rail');if(!rail)return;
 const split=v74PhysicalDocs().length===4,labels=split?['Script','Back Page','First Night','Other Nights']:['Script','Back Page','Night Order'];
 const key=labels.join('|');if(rail.dataset.labels!==key){
  const focused=rail.contains(document.activeElement)?Number(document.activeElement.dataset.previewTarget):0;
  rail.innerHTML=labels.map((label,i)=>`<button type="button" class="v74-page-tab" data-preview-target="${i+1}" aria-label="${label}" aria-pressed="false"><span class="v74-page-label" aria-hidden="true">${[...label.toUpperCase()].map(c=>c===' '?'<span class="v74-page-word-gap"></span>':`<span>${c}</span>`).join('')}</span></button>`).join('');rail.dataset.labels=key;
  if(focused)rail.querySelector(`[data-preview-target="${Math.min(focused,labels.length)}"]`)?.focus({preventScroll:true});
 }
 const active=v74ActiveTarget();for(const button of rail.querySelectorAll('[data-preview-target]')){const on=Number(button.dataset.previewTarget)===active;button.setAttribute('aria-pressed',String(on));if(on)button.setAttribute('aria-current','page');else button.removeAttribute('aria-current');}
}
function capturePreviewAnchor(){
 const viewport=$('preview-scroll'),target=v74ActiveTarget(),doc=v74PhysicalDoc(target);if(!viewport||!doc)return null;
 const vr=viewport.getBoundingClientRect(),dr=doc.getBoundingClientRect();
 return {page:target,fraction:Math.max(0,Math.min(1,(vr.top+vr.height*.5-dr.top)/Math.max(1,dr.height)))};
}
function restorePreviewAnchor(anchor){
 if(!anchor)return;const viewport=$('preview-scroll'),doc=v74PhysicalDoc(anchor.page);if(!viewport||!doc)return;
 const vr=viewport.getBoundingClientRect(),dr=doc.getBoundingClientRect();
 const delta=dr.top+dr.height*anchor.fraction-(vr.top+vr.height*.5);
 viewport.scrollTop+=delta;v74SetActiveTarget(anchor.page);updatePreviewControls();refreshPageControls();
}
function zoomWithAnchor(apply){++v74r6NavSerial;v74r6Navigating=false;const a=capturePreviewAnchor();suppressPreviewScrollSync=true;apply();requestAnimationFrame(()=>{restorePreviewAnchor(a);requestAnimationFrame(()=>{restorePreviewAnchor(a);suppressPreviewScrollSync=false;});});}
function previewDoc(page){return $(page===2?'back-preview-document':page===3?'night-preview-document':'script-preview');}
function updatePreviewControls(){
 $('preview-zoom-label').textContent=state.previewZoom+'%';
 $('preview-zoom-out').disabled=state.previewZoom<=25;
 $('preview-zoom-in').disabled=state.previewZoom>=200;
 $('preview-fit').classList.toggle('is-active',state.previewFit==='width');
 $('preview-page-view').classList.toggle('is-active',state.previewFit==='page');
 for(const id of ['preview-page-view','preview-fit'])$(id).setAttribute('aria-pressed',String((id==='preview-page-view'?'page':'width')===state.previewFit));
 v74SyncPageTabs();
 $('preview-hint').textContent=state.previewPage===1?"Drag characters within their sections. The other characters make room as you move.":state.previewPage===2?'Back Page · Hover to see the five zones. Drag occupied zones to reorder them.':'Night Sheet · Generated automatically from the currently selected characters.';
}
function unzoomedDimensions(doc){
 const zoom=parseFloat(doc.style.zoom)||100;
 const rect=(doc.querySelector('.night-document')||doc).getBoundingClientRect();
 return {width:rect.width*100/zoom,height:rect.height*100/zoom};
}
function setPageZoom(page,pct){
 const doc=previewDoc(page);
 if(!doc)return;
 const value=Math.max(20,Math.min(200,Math.floor(pct)));
 previewZoomByPage[page]=value;
 doc.style.zoom=value+'%';
 // Reserve enough space for the floating add buttons at every zoom level.
 if(page===1&&doc.parentElement)doc.parentElement.style.paddingTop=state.previewFit==='page'?'6px':'7px';
 if(page===state.previewPage)state.previewZoom=value;
 if(page===1)requestAnimationFrame(()=>{layoutV41Header(doc);syncV41Toolbar();});
}
function updateAutoPreviewZoom(){
 if(!state.previewFit||state.view!=='builder'||v74r6Navigating)return;
 const anchor=capturePreviewAnchor();suppressPreviewScrollSync=true;
 const viewport=$('preview-scroll');if(!viewport)return;
 const css=getComputedStyle(viewport);
 const availableWidth=Math.max(80,viewport.clientWidth-parseFloat(css.paddingLeft)-parseFloat(css.paddingRight)-16);
 // Fit a full physical sheet, with a small safety inset; cap the automatic modes only.
 const availableHeight=Math.max(80,viewport.clientHeight-Math.max(6,parseFloat(css.paddingTop)));
 for(const page of [1,2,3]){
  const doc=previewDoc(page);if(!doc)continue;
  const size=unzoomedDimensions(doc);
  if(!size.width||!size.height)continue;
  const byWidth=100*availableWidth/size.width;
  const byHeight=100*availableHeight/size.height;
  setPageZoom(page,Math.min(byWidth,state.previewFit==='page'?Math.min(byHeight,60):130));
 }
 updatePreviewControls();
 const nav=v74r6NavSerial;requestAnimationFrame(()=>{if(nav!==v74r6NavSerial||v74r6Navigating)return;restorePreviewAnchor(anchor);requestAnimationFrame(()=>{if(nav!==v74r6NavSerial||v74r6Navigating)return;restorePreviewAnchor(anchor);suppressPreviewScrollSync=false;});});
}
function fitPreviewToWidth(){state.previewFit='width';requestAnimationFrame(updateAutoPreviewZoom);}
function fitPreviewToPage(){state.previewFit='page';requestAnimationFrame(updateAutoPreviewZoom);}
function syncPreviewHeight(){
 if(state.view!=='builder')return;
 const area=document.querySelector('#builder-view .preview-area'),detail=$('details-panel');
 if(!area)return;
 const top=area.getBoundingClientRect().top+window.scrollY;
 const detailHeight=detail?.getBoundingClientRect().height||0;
 // A tall document viewport, with toolbar pinned, extends alongside Panel 03.
 const desired=Math.round(Math.max(590,window.innerHeight-top-18,detailHeight));
 if(Math.abs(area.getBoundingClientRect().height-desired)>2)area.style.height=desired+'px';
 if(state.previewFit&&!r4Drag&&!v54KeepDragScroll)requestAnimationFrame(()=>{updateAutoPreviewZoom();syncV41Toolbar();});
}
function findActivePreviewPage(){
 const viewport=$('preview-scroll'),docs=v74PhysicalDocs();
 if(!viewport||docs.some(d=>!d))return v74ActiveTarget();
 if(viewport.scrollHeight>viewport.clientHeight+2&&viewport.scrollTop>=viewport.scrollHeight-viewport.clientHeight-2)return docs.length;
 const frame=viewport.getBoundingClientRect();
 const focal=frame.top+frame.height*.50;
 let bestPage=v74ActiveTarget(),bestDistance=Infinity;
 for(let i=0;i<docs.length;i++){
  const rect=docs[i].getBoundingClientRect();
  // The page containing the centre wins; otherwise choose the nearer page edge.
  const dist=focal<rect.top?rect.top-focal:focal>rect.bottom?focal-rect.bottom:0;
  if(dist<bestDistance){bestDistance=dist;bestPage=i+1;}
 }
 return bestPage;
}
function syncPreviewPageFromScroll(){
 if(state.view!=='builder'||suppressPreviewScrollSync)return;
 const page=findActivePreviewPage();
 if(page!==v74ActiveTarget()){
  v74SetActiveTarget(page);
  updatePreviewControls();refreshPageControls();$('nav-back').classList.toggle('active',state.previewPage===2);$('nav-builder').classList.toggle('active',state.previewPage===1);$('nav-night').classList.toggle('active',state.previewPage===3);
 }
}
function onPreviewScroll(){
 if(previewScrollFrame)return;
 previewScrollFrame=requestAnimationFrame(()=>{
  previewScrollFrame=0;syncPreviewPageFromScroll();
 });
}
/* V3.4.2: detect the actual portrait A4 boundary, not the scroll viewport.
   The preview can be zoomed; bounding rectangles scale together. */
let overflowDismissed=false,nightOverflowDismissed=false;
let beforeFitDesign=null;
// Script Page Auto Fit pilot. All measurements are in the rendered A4 coordinate
// system, never viewport zoom or a guessed sum of text heights.
const V101_NAME_MAX=220;
// V10.2: horizontal calibration at .866 = 179% header, 136% name,
 // 129.9% icon (225/1.5), 108.25% body. Stacked uses an 11px rather
 // than 13px base, so compensate before the existing shared fit pass.
const SCRIPT_FIT_BASE=Object.freeze({iconSize:225,headerSize:206.7,nameSize:157.04,abilitySize:125,scriptLineSpacing:100});
const V102_STACKED_HEADER_BASE=SCRIPT_FIT_BASE.headerSize*13/11;
const V102_FIT_CEILINGS=Object.freeze({iconSize:300,headerSize:270,nameSize:V101_NAME_MAX,abilitySize:190});
function v102FitGapScale(scale){return scale*100/105;}
const SCRIPT_FIT_PROPS={iconSize:'--icon-scale',headerSize:'--header-scale',nameSize:'--name-scale',abilitySize:'--ability-scale',scriptLineSpacing:'--script-line-scale'};
const SCRIPT_FIT_IDS={iconSize:'icon-size',headerSize:'header-size',nameSize:'name-size',abilitySize:'ability-size',scriptLineSpacing:'script-line-spacing'};
// Ceiling measured on 22-character Trouble Brewing with the studio defaults.
const SCRIPT_FIT_MIN=.65,SCRIPT_FIT_MAX=1.052,SCRIPT_FIT_CLEARANCE=8*96/25.4;
let scriptFitSheet=null,scriptFitSignature='',scriptFitResult=null,scriptFitResumeTimer=null,scriptFitPaused=false,scriptFitBusy=false;
const SCRIPT_TOMD_MAX=29;
function scriptTomdCount(){return selectedRoles().filter(r=>BASE_TEAMS.includes(r.team)).length;}
function scriptFitEligible(){const n=scriptTomdCount();return n>=1&&n<=SCRIPT_TOMD_MAX;}
const R8_FL_MAX=4;
const r8IsFL=team=>team==='fabled'||team==='loric';
function r8FLCount(){return state.selected.filter(id=>r8IsFL(byId(id)?.team)).length;}
function canAddTomd(team,replaceId=null){
 if(team==='traveller'){
  if((replaceId&&state.selected.includes(replaceId)&&byId(replaceId)?.team==='traveller')||r81Travellers().length<R81_TRAVELLER_MAX)return true;
  announce('A script can contain up to five Travellers.',4600,'warning');
  return false;
 }
 if(r8IsFL(team)){
  if(replaceId&&state.selected.includes(replaceId)&&r8IsFL(byId(replaceId)?.team)||r8FLCount()<R8_FL_MAX)return true;
  announce('A script can contain up to four Fabled and Loric in total.',4600,'warning');
  return false;
 }
 if(!BASE_TEAMS.includes(team))return true;
 const replacing=replaceId&&state.selected.includes(replaceId)&&BASE_TEAMS.includes(byId(replaceId)?.team);
 if(replacing||scriptTomdCount()<SCRIPT_TOMD_MAX)return true;
 announce('A script can contain up to 29 Townsfolk, Outsiders, Minions and Demons.',4600,'warning');
 return false;
}
const V100_NAME_RELATIVE=Object.freeze({"Dumbledor": 1.0, "Cinzel Decorative": 0.638, "Victorian Decade": 0.651, "Irish Sketches FS": 0.869, "The Immortal": 0.712, "Cinzel": 0.766, "Demon Blade": 0.852, "Colchester Black": 0.822, "LHF Unlovable": 0.656});
// Independent optical roles: header factors combine actual TOMD raster
// comparisons with Scott's visual measurements. Name factors use the
// median mixed-case name ink and typical glyph height; night names retain
// their previous factors. Stacked cell pitches fit the full glyph ascent
// and descent plus clearance, not a single nominal em for every face.
const V102_STACKED_CELL=Object.freeze({"Dumbledor": 0.84, "Cinzel": 0.84, "Cinzel Decorative": 1.08, "Victorian Decade": 1.13, "Irish Sketches FS": 0.93, "The Immortal": 0.9, "Demon Blade": 0.8, "Colchester Black": 1.0, "LHF Unlovable": 1.18});
// V10.3: x-height first. Core a/e/o/m/n-like raster heights, not tall
// initial letters, anchor the name factors. The three approved faces stay
// exactly unchanged. Headers use separate observed optical correction;
// stacked keeps the prior initial-cap em and independently scales lowercase.
// Glyph rows are calibrated to actual bundled ink with clearance. A single
// shared fit still constrains all TOMD sections, including printed snapshots.
const V103_FLAIR_PROFILES=Object.freeze({"Dumbledor":{"header":1,"name":1.0,"stackBase":1,"lower":1,"weight":700},"Cinzel":{"header":0.76,"name":0.793,"stackBase":0.76,"lower":1,"weight":700},"Cinzel Decorative":{"header":0.75,"name":0.652,"stackBase":0.75,"lower":1,"weight":700},"Victorian Decade":{"header":0.94,"name":0.866,"stackBase":0.82,"lower":1.4,"weight":400,"glyphs":{"D":[1.0177,0.976,0.0003,0.1582],"M":[1.0958,0.8622,-0.0776,0.0566],"O":[0.9825,0.822,-0.0005,0.1172],"T":[1.1309,0.9677,-0.1364,0.1406],"d":[0.752,0.516,-0.0012,0.041],"e":[0.752,0.475,-0.0002,0.041],"f":[0.752,0.475,-0.0002,0.041],"i":[0.752,0.36,-0.0011,0.041],"k":[0.7677,0.58,-0.0005,0.0332],"l":[0.752,0.475,-0.0002,0.041],"m":[0.7559,0.662,-0.0005,0.0391],"n":[0.752,0.549,-0.0003,0.041],"o":[0.7677,0.52,-0.0012,0.0332],"r":[0.7677,0.58,-0.0005,0.0332],"s":[0.7755,0.487,-0.0001,0.0527],"t":[0.752,0.598,-0.0012,0.041],"u":[0.752,0.572,0.0014,0.041],"w":[0.752,0.767,-0.0007,0.041]}},"Irish Sketches FS":{"header":1.06,"name":1.105,"stackBase":1.06,"lower":1.517,"weight":700,"glyphs":{"D":[0.92,0.889,0.0017,-0.0449],"M":[0.963,1.054,0.0022,-0.1133],"O":[0.7677,0.912,-0.0024,-0.0117],"T":[0.877,0.813,-0.0344,-0.043],"d":[0.7716,0.644,0.0003,-0.0371],"e":[0.5763,0.67,-0.0199,-0.0996],"f":[0.7598,0.6,-0.0237,-0.0938],"i":[0.6466,0.335,0.0118,-0.0527],"k":[0.7872,0.65,-0.0045,-0.0254],"l":[0.7677,0.41,-0.0054,-0.0078],"m":[0.5919,0.786,0.001,-0.1035],"n":[0.5997,0.666,0.0015,-0.1113],"o":[0.5372,0.63,-0.0009,-0.0957],"r":[0.6427,0.655,-0.0372,-0.1172],"s":[0.5841,0.568,0.0033,-0.084],"t":[0.627,0.67,-0.0238,-0.0781],"u":[0.588,0.67,0.0016,-0.1133],"w":[0.5997,0.832,0.0005,-0.1074]}},"The Immortal":{"header":0.98,"name":0.858,"stackBase":0.95,"lower":1.15,"weight":400,"glyphs":{"D":[0.8028,0.51,-0.0003,-0.0039],"M":[0.9669,0.719,0.0007,-0.0859],"O":[0.8028,0.51,-0.0003,-0.0039],"T":[0.9669,0.607,0.0013,-0.0859],"d":[0.8028,0.51,-0.0003,-0.0039],"e":[0.8028,0.508,0.0006,-0.0039],"f":[0.8028,0.509,0.0011,-0.0039],"i":[0.8067,0.297,0.0006,-0.0059],"k":[0.8067,0.523,0.0003,-0.0059],"l":[0.8028,0.507,0.0002,-0.0039],"m":[0.8028,0.719,0.0007,-0.0039],"n":[0.8067,0.511,0.0002,-0.0059],"o":[0.8028,0.51,-0.0003,-0.0039],"r":[0.8067,0.523,0.0003,-0.0059],"s":[0.8028,0.507,0.0002,-0.0039],"t":[0.8067,0.607,0.0013,-0.0059],"u":[0.8028,0.509,0.0011,-0.0039],"w":[0.8028,0.719,0.0007,-0.0039]}},"Demon Blade":{"header":1.21,"name":1.071,"stackBase":1.1,"lower":1.206,"weight":700,"glyphs":{"D":[0.8497,0.621,0.0239,-0.0039],"M":[0.8497,0.732,0.0247,-0.0039],"O":[0.8536,0.639,0.0251,-0.002],"T":[0.8497,0.734,0.0258,-0.0039],"d":[0.6661,0.431,0.0246,0.0137],"e":[0.6661,0.415,0.0244,0.0137],"f":[0.6661,0.405,0.0233,0.0137],"i":[0.6661,0.289,0.024,0.0137],"k":[0.6661,0.451,0.0249,0.0137],"l":[0.6661,0.426,0.0241,0.0137],"m":[0.6661,0.496,0.0239,0.0137],"n":[0.67,0.433,0.0237,0.0117],"o":[0.67,0.489,0.0244,0.0117],"r":[0.6661,0.458,0.0245,0.0137],"s":[0.6622,0.414,0.024,0.0117],"t":[0.6661,0.436,0.0232,0.0137],"u":[0.6661,0.429,0.0237,0.0137],"w":[0.6661,0.599,0.0247,0.0137]}},"Colchester Black":{"header":1.19,"name":1.088,"stackBase":1.08,"lower":1.295,"weight":700,"glyphs":{"D":[0.9513,0.738,0.0258,-0.0352],"M":[0.8731,0.82,0.0121,-0.0039],"O":[0.8731,0.774,0.0145,-0.0039],"T":[0.8888,0.791,0.0035,-0.0156],"d":[0.8731,0.441,0.0199,-0.0156],"e":[0.6622,0.378,0.0079,-0.1133],"f":[1.0372,0.4091,-0.0416,-0.1016],"i":[0.8145,0.27,0.0106,-0.0371],"k":[0.8575,0.459,0.0093,-0.0078],"l":[0.8614,0.27,0.0125,-0.0137],"m":[0.6505,0.615,0.0053,-0.1191],"n":[0.6505,0.458,0.0069,-0.1191],"o":[0.6583,0.447,0.0131,-0.1152],"r":[0.6505,0.3622,0.0023,-0.1152],"s":[0.6583,0.429,0.0178,-0.1191],"t":[0.795,0.2958,0.002,-0.0469],"u":[0.6661,0.458,0.0108,-0.1152],"w":[0.6739,0.655,0.0194,-0.1074]}},"LHF Unlovable":{"header":1.12,"name":0.863,"stackBase":0.99,"lower":1.337,"weight":400,"glyphs":{"D":[1.1192,0.8817,0.0819,0.0137],"M":[1.1309,1.4286,0.0228,0.0039],"O":[0.9552,0.6928,-0.0007,0.1152],"T":[1.0372,0.8544,0.0661,0.0508],"d":[0.9669,0.788,-0.0261,0.1484],"e":[0.6973,0.4182,0.0065,0.0137],"f":[1.0255,0.5262,-0.0313,0.1777],"i":[0.877,0.3491,0.0052,0.1035],"k":[1.045,1.0028,0.0462,0.0898],"l":[0.9434,0.8114,-0.2398,0.1367],"m":[0.795,0.8036,-0.0631,-0.0312],"n":[0.7677,0.62,-0.075,-0.0137],"o":[0.7013,0.4482,0.0039,0.0156],"r":[0.7403,0.4872,-0.0154,0.0352],"s":[0.7989,0.5106,0.0056,0.0293],"t":[0.9395,0.538,-0.0453,0.1348],"u":[0.6895,0.4782,0.0033,0.0098],"w":[0.7911,0.7098,-0.0645,0.0605]}}});
const v100BodyOptics=new Map();
function v100BodyFactor(name){
 if(name==='Arial'||name==='Arimo')return 1;
 if(v100BodyOptics.has(name))return v100BodyOptics.get(name);
 const ctx=(v67OpticsCanvas??=document.createElement('canvas')).getContext('2d');
 const ink=family=>{
  ctx.font='400 100px '+family;
  const heights=[...'acemnorsuvwxz'].map(ch=>{const m=ctx.measureText(ch);return (m.actualBoundingBoxAscent||0)+(m.actualBoundingBoxDescent||0);}).filter(n=>n>0).sort((a,b)=>a-b);
  return heights[Math.floor(heights.length/2)]||0;
 };
 const ref=ink('"SSS Arimo",Arial,sans-serif'),actual=ink(FONTS.find(f=>f[0]===name)?.[1]||'Arial,sans-serif');
 const factor=ref&&actual?Math.round(Math.max(.7,Math.min(1.55,ref/actual))*1000)/1000:1;
 v100BodyOptics.set(name,factor);return factor;
}
function v100ApplyFontOptics(){
 const root=document.documentElement.style;
 const flair=Object.hasOwn(V103_FLAIR_PROFILES,state.design.sectionFont)?V103_FLAIR_PROFILES[state.design.sectionFont]:null;
 root.setProperty('--v100-header-optics',String(flair?.header??1));
 root.setProperty('--v103-stack-optics',String(flair?.stackBase??1));
 root.setProperty('--v103-header-weight',String(flair?.weight??700));
 root.setProperty('--v102-stack-cell',String(V102_STACKED_CELL[state.design.sectionFont]||1.05));
 root.setProperty('--v100-body-optics',String(v100BodyFactor(state.design.abilityFont)));
 root.setProperty('--v100-night-name-optics',String(V100_NAME_RELATIVE[state.design.nightNameFont]||1));
}
const v67NameOptics=new Map();let v67OpticsCanvas;
function scriptNameOpticalFactor(name){
 if(name==='Georgia')return 1;if(v67NameOptics.has(name))return v67NameOptics.get(name);
 if(name!=='Dumbledor'&&Object.hasOwn(V103_FLAIR_PROFILES,name))return scriptNameOpticalFactor('Dumbledor')*V103_FLAIR_PROFILES[name].name;
 const ctx=(v67OpticsCanvas??=document.createElement('canvas')).getContext('2d');
 const ink=family=>{ctx.font='400 100px '+family;const cap=ctx.measureText('H'),lower=ctx.measureText('x');return .65*cap.actualBoundingBoxAscent+.35*lower.actualBoundingBoxAscent;};
 const baseline=ink('Georgia,serif'),actual=ink(FONTS.find(x=>x[0]===name)?.[1]||'Georgia,serif');
 const factor=actual>0&&baseline>0?Math.round(Math.max(.8,Math.min(1.4,baseline/actual))*1000)/1000:1;
 v67NameOptics.set(name,factor);return factor;
}
function applyScriptNameOptics(sheet){if(!sheet)return;const factor=String(scriptNameOpticalFactor(state.design.nameFont));if(sheet.style.getPropertyValue('--v67-name-optics')!==factor)sheet.style.setProperty('--v67-name-optics',factor);}
// All vertical headings share the smallest fitting factor. Batch reads and
// writes: resetting each individual transform between layout reads previously
// forced repeated style/layout flushes for every binary-search candidate.
function fitVerticalScriptHeadings(sheet){
 
 const z=sheet.getBoundingClientRect().width/(sheet.offsetWidth||1);if(!z)return;
 const entries=[...sheet.querySelectorAll('.script-section:is(.rotated,.stacked)')].map(section=>({section,heading:section.querySelector('.script-section-heading'),wrap:section.querySelector('.header-text-wrap'),inner:section.querySelector('.script-section-inner'),singleRow:Math.max(0,...[...section.querySelectorAll('.script-section-col')].map(c=>c.children.length))<=1})).filter(e=>e.heading&&e.wrap&&e.inner);
 if(!entries.length)return;
 for(const e of entries){e.wrap.style.scale='';e.wrap.style.translate='';e.inner.style.removeProperty('min-height');e.inner.classList.remove('r9-equal-short');}
 const measured=entries.map(e=>({...e,wr:e.wrap.getBoundingClientRect(),ir:e.inner.getBoundingClientRect(),hr:e.heading.getBoundingClientRect()})).filter(e=>e.wr.height&&e.ir.height);
 if(!measured.length)return;
 const pad=5*z,footer=sheet.querySelector('.paper-bottom')?.getBoundingClientRect();
 const widthFactor=Math.min(1,...measured.map(e=>e.hr.width/Math.max(1,e.wr.width)));
 const demon=measured.find(e=>e.section.dataset.previewTeam==='demon');
 // Use a measured one-row optical reference even when the Demon section
 // acquires a second row; avoid the former discontinuous removal of the cap.
 const rows=demon?Math.max(1,...[...demon.section.querySelectorAll('.script-section-col')].map(c=>c.children.length)):1;
 const allowance=demon&&state.design.scriptAutoFit&&scriptFitEligible()?Math.max(0,Math.min(4*96/25.4*z,(footer?.top??demon.ir.bottom)-demon.ir.bottom-4*96/25.4*z)):0;
 const reference=demon?Math.max(.05,(demon.ir.height/rows+allowance-pad)/demon.wr.height*(rows>1?1.08:1)):1;
 let factor=Math.max(.05,Math.min(widthFactor,reference));
 // If the common heading reservation is the only thing exhausting the page at
 // the minimum readable character scale, lower the shared factor, never one label.
 // In short scripts, fit the shared lettering to the rows instead of
 // enlarging three sections to accommodate the longest stacked label.
 if(state.design.scriptAutoFit && scriptFitEligible()){
  const single=measured.filter(e=>e.singleRow && ['outsider','minion'].includes(e.section.dataset.previewTeam));
  for(const e of single)factor=Math.min(factor,Math.max(.05,(e.ir.height-pad)/e.wr.height));
 }
 const minHeight=(e,f)=>e.wr.height*f+pad;
 const reserve=f=>measured.reduce((sum,e)=>sum+Math.max(0,minHeight(e,f)-e.ir.height),0);
 if(sheet.dataset.r8HeadingTight==='true'){
  const b=scriptFitBounds(sheet),last=measured.at(-1);const spare=b?Math.max(0,b.bottom-last.ir.bottom):Infinity;
  if(reserve(factor)>spare){let lo=.05,hi=factor;for(let i=0;i<16;i++){const m=(lo+hi)/2;if(reserve(m)<=spare)lo=m;else hi=m;}factor=lo;}
 }
 for(const e of measured){e.wrap.style.scale=String(factor);e.inner.style.setProperty('min-height',Math.ceil(minHeight(e,factor)/z)+'px','important');}
 const translations=measured.map(({wrap,inner})=>{const fitted=wrap.getBoundingClientRect(),ir=inner.getBoundingClientRect();return {wrap,y:((ir.top+ir.bottom-fitted.top-fitted.bottom)/2)/z};});
 for(const {wrap,y} of translations)wrap.style.translate=`0 ${y}px`;
}
function r10VisibleSectionRows(section){
 return section?[...section.querySelectorAll('.paper-character > .character-icon,.paper-character > .icon-fallback,.paper-character > .role-txt,.script-section-heading .header-fill-layer')].map(n=>n.getBoundingClientRect()).filter(r=>r.width&&r.height):[];
}
function r10NaturalSeparatorY(section,scale){
 const a=r10VisibleSectionRows(section.previousElementSibling),b=r10VisibleSectionRows(section);
 const h=(parseFloat(getComputedStyle(section,'::after').height)||1)*scale;
 return a.length&&b.length?(Math.max(...a.map(r=>r.bottom))+Math.min(...b.map(r=>r.top))-h)/2:section.getBoundingClientRect().top;
}
function syncScriptAutoFitControls(){
 const toggle=$('script-auto-fit');if(!toggle)return;
 const on=state.design.scriptAutoFit===true,eligible=scriptFitEligible();toggle.checked=on;toggle.disabled=!eligible&&!on;
 const active=on&&eligible;
 $('script-auto-fit-manual').hidden=on;
 const status=$('script-auto-fit-status'),message=!eligible?(on?'Auto Fit paused — requires 1–29 Townsfolk, Outsiders, Minions and Demons in total.':'Requires 1–29 Townsfolk, Outsiders, Minions and Demons in total.'):active?(scriptFitPaused?'Auto Fit paused while repositioning.':scriptFitResult?.design===state.design&&scriptFitResult.failed?'Cannot fit at the current minimum readable size. Reduce content or title size.':'Automatically sizing the character layout.'): 'Keep your preferred proportions and fit the Script Page automatically.';
 if(status.textContent!==message)status.textContent=message;
 status.classList.toggle('fit-limit',active&&scriptFitResult?.design===state.design&&scriptFitResult.failed&&!scriptFitPaused);
}
function scriptFitBounds(sheet){
 const page=sheet.getBoundingClientRect(),zoom=page.width/(210*96/25.4);if(!(zoom>0))return null;
 const footer=sheet.querySelector('.paper-bottom'),first=sheet.querySelector('.script-section'),main=sheet.querySelector('.paper-content');if(!footer||!first||!main)return null;
 const firstRect=first.getBoundingClientRect();const separatorHeight=parseFloat(getComputedStyle(first,'::after').height)||1;
 const top=firstRect.top+separatorHeight*zoom,bottom=footer.getBoundingClientRect().top-SCRIPT_FIT_CLEARANCE*zoom;
 return {zoom,top,bottom};
}
function scriptFitFits(sheet,b,exact=true,geometry=null){
 if(!b||b.bottom<=b.top)return false;
 const last=[...sheet.querySelectorAll('.script-section')].at(-1);const rects=(geometry?.[exact?'all':'rows']||[...sheet.querySelectorAll(exact?'.paper-content .paper-character, .paper-content .script-section-heading .header-fill-layer':'.paper-content .paper-character, .paper-content .script-section.horizontal .header-fill-layer')]).map(e=>{
  const r=e.getBoundingClientRect(),extra=e.matches('.header-fill-layer')&&last?.matches('.rotated,.stacked')&&last.contains(e)&&Math.max(0,...[...last.querySelectorAll('.script-section-col')].map(c=>c.children.length))<=1?4*96/25.4*b.zoom:0;
  return {width:r.width,height:r.height,top:r.top,bottom:r.bottom,extra};
 }).filter(r=>r.width>0&&r.height>0);
 const reserved=(geometry?.reserved||[...sheet.querySelectorAll('.v41-header-overlays .v4-rule-paper,.v41-header-overlays .r8-fl-slot.r8-occupied')]).map(e=>e.getBoundingClientRect()).filter(r=>r.width>0&&r.height>0);
 const inner=sheet.querySelector('.script-section:last-child .script-section-inner')?.getBoundingClientRect();
 return (!inner||inner.bottom<=b.bottom+.1*b.zoom)&&rects.length>0&&rects.every(r=>r.bottom<=b.bottom+(r.extra||0)-.1*b.zoom&&r.top>=b.top-.5*b.zoom)&&reserved.every(r=>r.bottom<=b.top+.5*b.zoom);
}
function scriptFitCandidate(sheet,scale,exact=true){
 // Keep the chosen 100% line spacing while scaling the physical fonts.
 // The gap multiplier reproduces the user's 105 -> 100 manual adjustment.
 const stacked=sheet.querySelector('.script-section.stacked')!==null;
 const values=Object.fromEntries(Object.entries(SCRIPT_FIT_BASE).map(([key,base])=>{
  const size=key==='scriptLineSpacing'?base:Math.round((key==='headerSize'&&stacked?V102_STACKED_HEADER_BASE:base)*scale*100)/100;
  return [key,Math.min(V102_FIT_CEILINGS[key]??Infinity,size)];
 }));
 for(const [key,prop] of Object.entries(SCRIPT_FIT_PROPS))sheet.style.setProperty(prop,String(values[key]/100));
 sheet.style.setProperty('--fit-spacing-scale',String(v102FitGapScale(scale)));fitVerticalScriptHeadings(sheet);return values;
}
function refreshScriptAutoFit(sheet=$('script-preview'),force=false){
 if(scriptFitBusy||!sheet||sheet.id!=='script-preview'||!sheet.isConnected||!sheet.clientWidth||!sheet.clientHeight)return;
 if(!state.design.scriptAutoFit||!scriptFitEligible()||scriptFitPaused||r4Drag?.kind==='role') {if(!state.design.scriptAutoFit||!scriptFitEligible())delete sheet.dataset.r8HeadingTight;syncScriptAutoFitControls();return;}
 applyScriptNameOptics(sheet);const b=scriptFitBounds(sheet);if(!b)return;
 const signature=[Math.round((b.bottom-b.top)/b.zoom*100),state.design.titleSize,state.design.titleFont,state.design.nameFont,state.design.abilityFont,state.design.sectionFont,effectiveHeading(),state.design.sidebarEnabled,sheet.style.getPropertyValue('--v67-name-optics'),window.innerWidth,document.fonts?.status].join('|');
 if(!force&&sheet===scriptFitSheet&&signature===scriptFitSignature&&scriptFitResult?.design===state.design)return;
 scriptFitBusy=true;
 try{
  // Vertical headings are size-contained: only rows/horizontal headings and
  // reserved header content determine candidate height. Fit headings once at
  // the final size, then verify ALL visible content. Fall back to exact search
  // if the final heading geometry violates a boundary.
  const geometry={rows:[...sheet.querySelectorAll('.paper-content .paper-character,.paper-content .script-section.horizontal .header-fill-layer')],all:[...sheet.querySelectorAll('.paper-content .paper-character,.paper-content .script-section-heading .header-fill-layer')],reserved:[...sheet.querySelectorAll('.v41-header-overlays .v4-rule-paper,.v41-header-overlays .r8-fl-slot.r8-occupied')]};
  const solve=exact=>{
   let lo=SCRIPT_FIT_MIN,hi=SCRIPT_FIT_MAX;
   // Work in integer thousandths to keep an actually measured safe result.
   const min=Math.round(lo*1000),max=Math.round(hi*1000);
   const fits=n=>{scriptFitCandidate(sheet,n/1000,exact);return scriptFitFits(sheet,scriptFitBounds(sheet),exact,geometry);};
   let low=min,high=max;const previous=!exact&&scriptFitSheet===sheet&&scriptFitResult?.design===state.design&&!scriptFitResult.failed?Math.round(scriptFitResult.scale*1000):null;
   if(previous!==null&&previous>=min&&previous<=max){
    // A title drag changes available height by a small amount per frame.
    // Expand outward from the last verified scale, then search the measured
    // bracket. A large edit still reaches the full provisional bounds.
    let step=6;
    if(fits(previous)){low=previous;if(low===max)return {scale:max/1000,failed:false};while(true){high=Math.min(max,low+step);if(!fits(high))break;low=high;if(low===max)return {scale:max/1000,failed:false};step*=2;}}
    else{high=previous;if(high===min)return {scale:min/1000,failed:true};while(true){low=Math.max(min,high-step);if(fits(low))break;high=low;if(high===min)return {scale:min/1000,failed:true};step*=2;}}
   }else{if(fits(max))return {scale:max/1000,failed:false};if(!fits(min))return {scale:min/1000,failed:true};}
   while(high-low>1){const mid=Math.floor((low+high)/2);if(fits(mid))low=mid;else high=mid;}
   return {scale:low/1000,failed:false};
  };
  delete sheet.dataset.r8HeadingTight;let {scale,failed}=solve(true),values=scriptFitCandidate(sheet,scale);
  if(failed){sheet.dataset.r8HeadingTight='true';({scale,failed}=solve(true));values=scriptFitCandidate(sheet,scale);}
  if(!failed&&!scriptFitFits(sheet,scriptFitBounds(sheet),true,geometry)){({scale,failed}=solve(true));values=scriptFitCandidate(sheet,scale);failed=failed||!scriptFitFits(sheet,scriptFitBounds(sheet),true,geometry);}
  const gapScale=v102FitGapScale(scale);
  const changed=Object.entries(values).some(([k,v])=>state.design[k]!==v)||state.design.scriptSpacingScale!==gapScale;
  Object.assign(state.design,values,{scriptSpacingScale:gapScale});
  for(const [key,prop] of Object.entries(SCRIPT_FIT_PROPS)){
   document.documentElement.style.setProperty(prop,String(values[key]/100));sheet.style.removeProperty(prop);
   const id=SCRIPT_FIT_IDS[key],display=key==='iconSize'?Math.round(values[key]/1.5*100)/100:values[key];$(id).value=display;$(id==='ability-size'?'size-value':id+'-value').textContent=display+'%';
  }
  const newlyFailed=failed&&(!scriptFitResult?.failed||scriptFitSheet!==sheet);
  scriptFitResult={design:state.design,scale,failed};scriptFitSheet=sheet;
  // Store the final measured signature, not the pre-fit geometry.
  const finalBounds=scriptFitBounds(sheet);scriptFitSignature=finalBounds?signature.replace(/^[^|]+/,String(Math.round((finalBounds.bottom-finalBounds.top)/finalBounds.zoom*100))):signature;
  if(changed&&!v97RuleTrialActive)persist();if(newlyFailed)overflowDismissed=false;
  updateSeparatorMasks(sheet.parentElement,true);syncScriptAutoFitControls();return true;
 }finally{scriptFitBusy=false;}
}
function pauseScriptAutoFit(){clearTimeout(scriptFitResumeTimer);scriptFitPaused=true;syncScriptAutoFitControls();}
function resumeScriptAutoFit(){clearTimeout(scriptFitResumeTimer);scriptFitResumeTimer=setTimeout(()=>{scriptFitPaused=false;refreshScriptAutoFit($('script-preview'),true);updateOverflowWarning();},500);}
let scriptTitleFrame=0,scriptTitleDesign=null;
function flushScriptTitleSize(){if(scriptTitleFrame)cancelAnimationFrame(scriptTitleFrame);scriptTitleFrame=0;if(scriptTitleDesign!==state.design)return;document.documentElement.style.setProperty('--title-scale',String(v98TitleScale()));const sheet=$('script-preview');if(sheet){layoutV41Header(sheet);syncV41Toolbar();scheduleLayoutChecks();}else renderPreview();}
function queueScriptTitleSize(){scriptTitleDesign=state.design;if(!scriptTitleFrame)scriptTitleFrame=requestAnimationFrame(flushScriptTitleSize);}
function toggleScriptAutoFit(){
 const on=true;
 state.design.scriptAutoFit=on;scriptFitResult=null;scriptFitSheet=null;overflowDismissed=false;
 beforeFitDesign=null;$('fit-undo-row').hidden=true;markDirty();syncScriptAutoFitControls();
 if(on)layoutV41Header($('script-preview'));
 updateOverflowWarning();
}
function scriptOverflowsA4(){
 const sheet=$('script-preview');
 if(!sheet||!state.selected.length)return false;
 const rect=sheet.getBoundingClientRect();
 if(rect.height<=0||rect.width<=0)return false;
 const scale=rect.width/(210*96/25.4);
 const tolerance=Math.max(1,2*scale);
 const footer=sheet.querySelector('.paper-bottom'),foot=footer?.getBoundingClientRect(),limit=foot?.top??rect.bottom;
 // Transformed/centred vertical headings can contribute their *unscaled*
 // layout boxes to scrollHeight. Only the actual painted content can collide
 // with the footer or escape the A4 sheet. Auto Fit's minimum-size warning
 // remains independent and continues to use its own stricter solver.
 const content=[...sheet.querySelectorAll('.paper-content .paper-character, .paper-content .header-fill-layer')];
 if(content.some(el=>{const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&(r.bottom>limit+tolerance||r.top<rect.top-tolerance||r.left<rect.left-tolerance||r.right>rect.right+tolerance);}))return true;
 const header=[...sheet.querySelectorAll('.paper-head, .v41-header-overlays .v4-rule-paper, .v41-header-overlays .r8-fl-slot.r8-occupied')];
 if(header.some(el=>{const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&(r.bottom>limit+tolerance||r.top<rect.top-tolerance||r.left<rect.left-tolerance||r.right>rect.right+tolerance);}))return true;
 if(foot&&foot.bottom>rect.bottom+tolerance)return true;
 return rect.height>rect.width*(297/210)+Math.max(3,tolerance);
}
function updateOverflowWarning(){
 const warning=$('script-overflow-warning');if(!warning)return;
 const night=state.view==='builder'&&state.previewPage===3;const front=state.view==='builder'&&state.previewPage===1;
 const auto=front&&state.design.scriptAutoFit,limited=auto&&scriptFitEligible()&&scriptFitResult?.design===state.design&&scriptFitResult.failed;
 const nightWarning=state.design.nightLayout==='C'
  ? '⚠ Night Sheet cannot fit at the current title and heading sizes'
  : '⚠ Night Sheet cannot fit at the minimum icon and name sizes';
 const scriptWarning=limited?'⚠ Auto Fit reached its minimum readable size':'⚠ Script exceeds A4 page';
 warning.querySelector('span').textContent=night?nightWarning:scriptWarning;
 $('live-fit-to-page').hidden=!!auto||night;
 warning.hidden=night?(nightOverflowDismissed||!nightOverflowsA4()):(!front||overflowDismissed||(!limited&&!scriptOverflowsA4()));if(!warning.hidden)positionNotificationArea();
}
function alignTaglineToPreview(){
 const bar=document.querySelector('.topbar'),sheet=$('script-preview');
 if(!bar||!sheet||state.view!=='builder')return;
 const a=bar.getBoundingClientRect(),b=sheet.getBoundingClientRect();
 if(!a.width||!b.width)return;
 const centre=Math.max(a.width*.32,Math.min(a.width*.76,b.left+b.width/2-a.left));
 bar.style.setProperty('--preview-heading-center',centre.toFixed(1)+'px');
}
function scheduleLayoutChecks(){requestAnimationFrame(()=>{updateOverflowWarning();alignTaglineToPreview();});}
/* Fit to Page protects icon, title and header sizes.
   Adjust only line-spacing, body text and character names, in that order. */
function fitScriptToPage(){
 if(state.design.scriptAutoFit){refreshScriptAutoFit($('script-preview'),true);return !scriptOverflowsA4()&&!scriptFitResult?.failed;}
 if(!scriptOverflowsA4())return true;
 const saved={scriptLineSpacing:state.design.scriptLineSpacing,abilitySize:state.design.abilitySize,nameSize:state.design.nameSize};
 let success=false;
 for(const key of ['scriptLineSpacing','abilitySize','nameSize']){
  const inputId={scriptLineSpacing:'script-line-spacing',abilitySize:'ability-size',nameSize:'name-size'}[key];
  const input=$(inputId),minimum=Number(input?.min)||65,step=Math.max(5,Number(input?.step)||5);
  while(Number(state.design[key])>minimum && scriptOverflowsA4()){
   state.design[key]=Math.max(minimum,Number(state.design[key])-step);
   applyDesign();
  }
  if(!scriptOverflowsA4()){success=true;break;}
 }
 if(!success){Object.assign(state.design,saved);applyDesign();renderPreview();announce('Cannot fit on one A4 page using text and spacing adjustments alone. Please reduce icon/title/header sizes manually.');return false;}
 beforeFitDesign=saved;
 markDirty();renderPreview();
 v71ShowFitUndo();
 announce('Script fitted to one A4 page.',1000);
 return true;
}
function undoFitScript(){
 if(!beforeFitDesign)return;
 Object.assign(state.design,beforeFitDesign);beforeFitDesign=null;
 v71StopLocal($('fit-undo-row'));$('fit-undo-row').classList.remove('undo-only');markDirty();applyDesign();renderPreview();announce('Restored your previous layout settings.');
}
let v74PreviewSizeKey='';
function v74SyncPreviewRail(){
 const vp=$('preview-scroll'),frame=$('v74-preview-frame');if(!vp||!frame)return;
 const right=Math.max(0,vp.offsetWidth-vp.clientWidth-vp.clientLeft),bottom=Math.max(0,vp.offsetHeight-vp.clientHeight-vp.clientTop);
 frame.style.setProperty('--v74-scroll-right',right+'px');frame.style.setProperty('--v74-scroll-bottom',bottom+'px');
 const panel=$('details-panel');if(panel&&panel.getClientRects().length){const fr=frame.getBoundingClientRect(),pr=panel.getBoundingClientRect();const gap=pr.left-fr.right;frame.style.setProperty('--v74-rail-gap',(gap>=0&&gap<=40?gap:12)+'px');}
 const key=vp.clientWidth+'/'+vp.clientHeight;if(key===v74PreviewSizeKey)return;v74PreviewSizeKey=key;
 if(state.previewFit&&state.view==='builder'&&!r4Drag)requestAnimationFrame(()=>{if(!r4Drag)updateAutoPreviewZoom();});
}
function syncV41Toolbar(){
 v74SyncPreviewRail();
 const row=$('preview-add-toolbar'),sheet=$('script-preview');if(!row||!sheet)return;
 const sr=sheet.getBoundingClientRect(),rr=row.getBoundingClientRect();
 const toolbar=document.querySelector('#builder-view .preview-toolbar'),zoom=toolbar?.querySelector('.preview-zoom'),heading=toolbar?.querySelector('.preview-heading'),paper=v74PhysicalDoc(v74ActiveTarget())||sheet;
 if(toolbar&&zoom&&heading){const tr=toolbar.getBoundingClientRect(),pr=paper.getBoundingClientRect(),hr=heading.getBoundingClientRect(),half=zoom.offsetWidth/2,min=hr.right-tr.left+8+half,max=tr.width-half-4;const center=(pr.left+pr.right)/2-tr.left;toolbar.style.setProperty('--v74r3-zoom-x',Math.max(Math.min(min,max),Math.min(max,center))+'px');}

 const left=Math.max(0,Math.min(Math.max(0,rr.width-35),sr.left-rr.left));
 const right=Math.max(0,Math.min(Math.max(0,rr.width-35),rr.right-sr.right));
 row.querySelector('.v4-add-fabled').style.setProperty('left',left+'px','important');
 row.querySelector('.v4-add-rule').style.setProperty('right',right+'px','important');
 row.classList.toggle('night-active',state.previewPage!==1);
}
let v53HeaderObserver=null;
function watchHeaderGeometry(){
 if(v53HeaderObserver){v53HeaderObserver.disconnect();v53HeaderObserver=null;}
 const sheet=$('script-preview'),head=sheet?.querySelector('.paper-head');if(!sheet||!head||!('ResizeObserver' in window))return;
 let lastSize='';v53HeaderObserver=new ResizeObserver(()=>{
  const key=`${sheet.clientWidth}/${head.clientHeight}`;
  if(key===lastSize)return;lastSize=key;
  requestAnimationFrame(()=>{if(sheet.isConnected&&!v99TitleLayoutJob)layoutV41Header(sheet);});
 });
 v53HeaderObserver.observe(sheet);v53HeaderObserver.observe(head);
}
function r86CaptureTokens(){
 const sheet=$('back-preview-document');
 if(!sheet)return new Map();
 const origin=sheet.getBoundingClientRect(),scale=origin.width/sheet.offsetWidth||1;
 return new Map([...sheet.querySelectorAll('.r81-token:not(.r86-token-ghost)')].map(t=>{
  const b=t.getBoundingClientRect();
  return [t.dataset.r81Role,{x:(b.left-origin.left)/scale,y:(b.top-origin.top)/scale,w:b.width/scale,h:b.height/scale,clone:t.cloneNode(true)}];
 }));
}
function r86AnimateTokens(before){const sheet=$('back-preview-document');if(state.view!=='builder'||!sheet||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const nodes=[...sheet.querySelectorAll('.r81-token:not(.r86-token-ghost)')],ids=new Set(nodes.map(t=>t.dataset.r81Role)),added=nodes.filter(t=>!before.has(t.dataset.r81Role)),removed=[...before].filter(([id])=>!ids.has(id));if(!added.length&&!removed.length)return;
 const origin=sheet.getBoundingClientRect(),scale=origin.width/sheet.offsetWidth||1,delay=removed.length?200:0;
 for(const [,old] of removed){
  const ghost=old.clone;
  ghost.querySelector('.r86-token-actions')?.remove();
  ghost.removeAttribute('data-r81-role');
  ghost.classList.add('r86-token-ghost');
  Object.assign(ghost.style,{position:'absolute',left:old.x+'px',top:old.y+'px',width:old.w+'px',height:old.h+'px',margin:'0',pointerEvents:'none',zIndex:'8'});
  sheet.append(ghost);
  const anim=ghost.animate([{opacity:1},{opacity:0}],{duration:200,fill:'forwards'});
  anim.onfinish=()=>ghost.remove();
 }
 for(const t of nodes){const old=before.get(t.dataset.r81Role);if(!old)continue;const b=t.getBoundingClientRect(),x=old.x-(b.left-origin.left)/scale,y=old.y-(b.top-origin.top)/scale; t.animate([{transform:`translate(${x}px,${y}px)`},{transform:'translate(0,0)'}],{duration:300,delay,fill:'backwards',easing:'ease-in-out'});}
 for(const t of added){if(!before.size&&r86ManualAdd===t.dataset.r81Role)continue;t.animate([{opacity:0},{opacity:1}],{duration:200,delay:before.size?300:0,fill:'backwards',easing:'ease-out'});}
}
let r86ManualAdd=null;
function renderPreview(preserveAbsoluteScroll=false){
 const previewStarted=performance.now();
 syncHeadingPosition();
 v99CancelTitleLayout();
 if(r101RenameJob){r101RenameJob=null;}
 if(r4Drag)r4End(false);
 const viewport=$('preview-scroll'),host=$('preview-stack');
 if(!viewport||!host)return;
 const oldTokens=r86CaptureTokens();
 const oldTop=viewport.scrollTop,oldLeft=viewport.scrollLeft,oldFL=r9FLRects($('script-preview'));
 const oldTarget=v74ActiveTarget(),oldCount=v74PhysicalDocs().length,oldActive=v74PhysicalDoc(oldTarget)?.getBoundingClientRect().top;
 host.innerHTML=`<div class="preview-document" data-preview-page="1">${sheetHtml(false).replace('class="script-sheet"','class="script-sheet" id="script-preview"')}</div><div class="preview-document" data-preview-page="2">${backPageHtml().replace('class="back-page-sheet"','class="back-page-sheet" id="back-preview-document"')}</div><div class="preview-document" data-preview-page="3">${nightDocumentHtml().replace('class="v62-night-stack"','id="night-preview-document" class="v62-night-stack"')}</div>`;
 const changedPhysicalCount=oldCount!==v74PhysicalDocs().length;
 if(changedPhysicalCount&&state.previewPage===3){clearTimeout(pageNavigationTimer);suppressPreviewScrollSync=false;v74SetActiveTarget(3);}
 host.querySelectorAll('#night-preview-document [data-v74-night-drag]').forEach(n=>{n.tabIndex=0;n.setAttribute('aria-label',n.querySelector('.v73-night-name').textContent+' — drag to reorder or use Alt + Up/Down');});
 for(const page of [1,2,3])setPageZoom(page,previewZoomByPage[page]);
 r101Rendering=true;try{layoutV41Header($('script-preview'));}finally{r101Rendering=false;}
 watchHeaderGeometry();
 syncV41Toolbar();
 updatePreviewControls();refreshPageControls();fitVisibleNightSheets();
 if(state.previewFit&&!preserveAbsoluteScroll)requestAnimationFrame(updateAutoPreviewZoom);
 // Preserve the active page's visual position when editing a font, colour or role.
 viewport.scrollTop=oldTop;viewport.scrollLeft=oldLeft;r9Flip(oldFL,$('script-preview'));
 const current=v74PhysicalDoc(v74ActiveTarget())?.getBoundingClientRect().top;
 if(changedPhysicalCount&&state.previewPage===3&&Number.isFinite(current))viewport.scrollTop+=current-viewport.getBoundingClientRect().top-8;
 else if(!preserveAbsoluteScroll&&Number.isFinite(oldActive)&&Number.isFinite(current)&&oldTop>0)viewport.scrollTop+=current-oldActive;
 r86AnimateTokens(oldTokens);
 if(r97TravellerJob?.first&&r97TravellerCurrent(r97TravellerJob)){const token=[...host.querySelectorAll('.r81-token')].find(t=>t.dataset.r81Role===r97TravellerJob.first);if(token)token.style.opacity='0';}
 requestAnimationFrame(()=>{fitBackTitles();fitFrontTitleIllustration(host);fitBackSlides();syncPreviewHeight();syncPreviewPageFromScroll();syncV41Toolbar();scheduleLayoutChecks();
  requestAnimationFrame(()=>{const sheet=$('script-preview');if(sheet)layoutV41Header(sheet);fitBackSlides();});
 });
 window.emberRenderMs=performance.now()-previewStarted;
}
function setPreviewPage(page){
 const target=v74PhysicalTarget(page),context=Math.min(3,target),viewport=$('preview-scroll');if(!viewport||!v74PhysicalDoc(target))return;
 const serial=++v74r6NavSerial;clearTimeout(pageNavigationTimer);v74r6Navigating=true;suppressPreviewScrollSync=true;
 const from=viewport.scrollTop; if(!state.previewFit&&previewZoomByPage[context]!==state.previewZoom)setPageZoom(context,state.previewZoom);
 v74SetActiveTarget(target);updatePreviewControls();refreshPageControls();$('nav-back').classList.toggle('active',state.view==='builder'&&target===2);$('nav-builder').classList.toggle('active',state.view==='builder'&&target===1);$('nav-night').classList.toggle('active',state.view==='builder'&&target>=3);
 // Keep the target stable while layout settles; interpolate once, using the live destination.
 const destination=()=>{const doc=v74PhysicalDoc(target);return doc?Math.max(0,Math.min(viewport.scrollHeight-viewport.clientHeight,doc.getBoundingClientRect().top-viewport.getBoundingClientRect().top+viewport.scrollTop-(state.previewFit==='page'?6:8))):viewport.scrollTop;};
 const finish=()=>{if(serial!==v74r6NavSerial)return;v74r6Navigating=false;suppressPreviewScrollSync=false;v74SetActiveTarget(target);updatePreviewControls();refreshPageControls();syncV41Toolbar();};
 requestAnimationFrame(()=>requestAnimationFrame(()=>{if(serial!==v74r6NavSerial)return;const begin=performance.now(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;const duration=reduced?0:Math.min(270,Math.max(120,Math.abs(destination()-from)*.175));
  const frame=now=>{if(serial!==v74r6NavSerial)return;const t=duration?Math.min(1,Math.max(0,(now-begin)/duration)):1;const ease=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;viewport.scrollTo({top:from+(destination()-from)*ease,behavior:'instant'});if(t<1)requestAnimationFrame(frame);else finish();};requestAnimationFrame(frame);
 }));
}
function resetV6Preview(){
 ++v74r6NavSerial;
 v74r6Navigating=false;
 v74r6AutoPanel=false;
 clearTimeout(pageNavigationTimer);
 $('nav-builder').classList.toggle('active',state.view==='builder');
 $('nav-back').classList.remove('active');
 $('nav-night').classList.remove('active');
 suppressPreviewScrollSync=true;
 state.previewFit=false;
 state.previewPage=1;
 v74NightFace=3;
 for(const page of [1,2,3])setPageZoom(page,100);
 state.previewZoom=100;
 const viewport=$('preview-scroll');
 if(viewport)viewport.scrollTo({top:0,left:0,behavior:'instant'});
 updatePreviewControls();
 refreshPageControls();
 requestAnimationFrame(()=>{
  if(viewport)viewport.scrollTop=0;
  suppressPreviewScrollSync=false;
  syncV41Toolbar();
 });
}
function setPreviewZoom(zoom){
 const next=Math.max(25,Math.min(200,Math.round(zoom/10)*10));
 state.previewFit=false;
 zoomWithAnchor(()=>{for(const page of [1,2,3])setPageZoom(page,next);state.previewZoom=next;updatePreviewControls();});
 requestAnimationFrame(syncV41Toolbar);
}
function setPreviewFit(){fitPreviewToWidth();}
// V9.7: show the entire Traveller slide before placing each new token.
let r97TravellerJob=null;
function r97TravellerGeometry(){
 const viewport=$('preview-scroll'),zone=$('back-preview-document')?.querySelector('[data-back-item="travellers"]');
 if(!viewport||!zone)return null;
 const a=zone.getBoundingClientRect(),b=viewport.getBoundingClientRect();
 if(!a.width||!a.height||!b.width||!b.height)return null;
 // The client rectangle excludes the scrollbar.
 const left=b.left+(viewport.clientLeft||0),top=b.top+(viewport.clientTop||0);
 return {viewport,zone,a,b:{left,top,right:left+viewport.clientWidth,bottom:top+viewport.clientHeight,width:viewport.clientWidth,height:viewport.clientHeight}};
}
function r97TravellerFullyVisible(g){
 if(!g)return false;const {a,b}=g;
 return a.top>=b.top-1&&a.bottom<=b.bottom+1&&a.left>=b.left-1&&a.right<=b.right+1;
}
function r97TravellerCurrent(job){return r97TravellerJob===job&&state.scriptRoles===job.owner;}
function r97RevealFirst(job){
 const id=job.first;if(!id)return;const t=$('back-preview-document')?.querySelector('[data-back-item="travellers"]')?.querySelectorAll('.r81-token');
 const token=t&&[...t].find(t=>t.dataset.r81Role===id);
 if(token&&token.style.opacity==='0'){token.style.opacity='';if(state.view==='builder'&&!matchMedia('(prefers-reduced-motion: reduce)').matches)token.animate([{opacity:0},{opacity:1}],{duration:180,easing:'ease-out'});}
}
function r97FinishTravellerJob(job){
 if(!r97TravellerCurrent(job)){if(r97TravellerJob===job)r97TravellerJob=null;return;}
 if(job.first){r97RevealFirst(job);job.first=null;if(job.pending.length&&state.view==='builder'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){setTimeout(()=>r97FinishTravellerJob(job),200);return;}}
 const next=job.pending.shift();
 if(!next){r97TravellerJob=null;return;}
 if(!state.selected.includes(next))toggleRole(next,{skipTravellerScroll:true});
 // Let the existing 300ms neighbour shift and 200ms token fade finish.
 if(job.pending.length){setTimeout(()=>r97FinishTravellerJob(job),state.view==='builder'&&!matchMedia('(prefers-reduced-motion: reduce)').matches?520:0);}
 else if(r97TravellerJob===job)r97TravellerJob=null;
}
function r97ScrollTraveller(job){
 const initial=r97TravellerGeometry();
 if(state.view!=='builder'||!initial||r97TravellerFullyVisible(initial)){r97FinishTravellerJob(job);return;}
 const {viewport}=initial,from=viewport.scrollTop,fromLeft=viewport.scrollLeft,horizontal=initial.a.left<initial.b.left-1||initial.a.right>initial.b.right+1;
 const serial=++v74r6NavSerial;clearTimeout(pageNavigationTimer);v74r6Navigating=true;suppressPreviewScrollSync=true;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,start=performance.now();
 const finish=()=>{if(serial===v74r6NavSerial){v74r6Navigating=false;suppressPreviewScrollSync=false;syncPreviewPageFromScroll();}r97FinishTravellerJob(job);};
 const frame=now=>{
  if(!r97TravellerCurrent(job)||state.view!=='builder'||serial!==v74r6NavSerial){finish();return;}
  const g=r97TravellerGeometry();if(!g){finish();return;}
  const {a,b}=g;
  const clamp=(n,max)=>Math.max(0,Math.min(Math.max(0,max),n));
  // Centre the slide when clipped, or show as much as possible at very large zoom.
  const dest=clamp(viewport.scrollTop+a.top-b.top-(b.height-a.height)/2,viewport.scrollHeight-viewport.clientHeight);
  const destLeft=horizontal?clamp(viewport.scrollLeft+a.left-b.left-(b.width-a.width)/2,viewport.scrollWidth-viewport.clientWidth):fromLeft;
  const t=reduced?1:Math.min(1,Math.max(0,(now-start)/210)),ease=1-Math.pow(1-t,3);
  viewport.scrollTo({top:from+(dest-from)*ease,left:fromLeft+(destLeft-fromLeft)*ease,behavior:'instant'});
  if(t<1)requestAnimationFrame(frame);else setTimeout(finish,reduced?0:60);
 };
 requestAnimationFrame(frame);
}
function r97QueueTraveller(id){
 if(r97TravellerJob&&r97TravellerCurrent(r97TravellerJob)){
  const job=r97TravellerJob;if(!job.pending.includes(id))job.pending.push(id);return true;
 }
 const g=r97TravellerGeometry();
 if(!r81Travellers().length||!g||r97TravellerFullyVisible(g))return false;
 const job={owner:state.scriptRoles,pending:[id],first:null};r97TravellerJob=job;r97ScrollTraveller(job);return true;
}
function r82RevealTraveller(id){
 const g=r97TravellerGeometry();if(!g)return;
 const token=[...g.zone.querySelectorAll('.r81-token')].find(t=>t.dataset.r81Role===id);
 if(!token)return;
 if(r97TravellerFullyVisible(g)){if(!matchMedia('(prefers-reduced-motion: reduce)').matches)token.animate([{opacity:0},{opacity:1}],{duration:200});return;}
 token.style.opacity='0';
 const job={owner:state.scriptRoles,pending:[],first:id};r97TravellerJob=job;r97ScrollTraveller(job);
}
function toggleRole(id,{skipTravellerScroll=false}={}){
 const traveller=byId(id)?.team==='traveller',adding=!state.selected.includes(id);
 if(traveller&&!adding){removeRoleWithUndo(id);return;}
 if(state.selected.includes(id)){
  const fl=r8IsFL(byId(id)?.team);
  state.selected=state.selected.filter(x=>x!==id);
  delete state.scriptRoles[id];
  delete state.decorPositions[id];
  if(fl)r101TidyTwoFL();
 }else{
  if(!byId(id))return;
  const picked=byId(id);
  
  if(!canAddTomd(picked.team))return;
  if(traveller&&state.view==='builder'&&!skipTravellerScroll&&r97QueueTraveller(id))return;
  if(['fabled','loric'].includes(picked.team)){v41FlWarningDismissed=false;}
  if(picked.creationKind==='homebrew'&&!state.scriptRoles[id])state.scriptRoles[id]=rev24.flat(picked);
  state.selected.push(id);
  if(state.orderMode==='sao')saoSort();else{
   state.selected=state.selected.filter(x=>x!==id);
   addInCustomOrder(id);
  }
 }
 if(traveller&&adding)r81RequestTravellerSlide();
 r81SyncTravellers();
 clearPendingNight();
 markDirty();
 r86ManualAdd=traveller&&adding&&state.view==='builder'?id:null;
 try{render();}finally{r86ManualAdd=null;}
 if(traveller&&adding&&state.view==='builder'&&r81Travellers().length===1)r82RevealTraveller(id);
 return adding;
}
function reorderRole(dragId,targetId,after=false){
 if(!dragId||!targetId||dragId===targetId)return;
 const d=byId(dragId),t=byId(targetId);
 if(!d||!t||d.team!==t.team)return;
 const old=state.selected.indexOf(dragId);
 if(old<0)return;
 state.selected.splice(old,1);
 let index=state.selected.indexOf(targetId);
 if(index<0)return;
 if(after)index++;
 state.selected.splice(index,0,dragId);
 state.orderMode='custom';
 markDirty();
 render();
}
function moveRoleByKeyboard(id,delta){const list=selectedRoles(),i=list.findIndex(r=>r.id===id),target=list[i+delta];if(target&&target.team===byId(id)?.team){reorderRole(id,target.id,delta>0);const next=document.querySelector(`[data-drag-role="${CSS.escape(id)}"]`);next?.focus();}}
function nightValueFor(r,which){
 if(!r)return 0;
 if(r.sssImportedFrom&&!Object.hasOwn(r,which))return 0;
 if(Object.prototype.hasOwnProperty.call(r,which)){const n=Number(r[which]);return Number.isFinite(n)&&n>0?n:0;}
 const id=officialSource(r)||r.id,where=(state.nights[which]||[]).indexOf(id);
 return where<0?0:where+1;
}
function specialNightDescription(id){if(id==='minioninfo')return 'Wake Minions and show the other Minions (if applicable).';if(id==='demoninfo')return 'Wake the Demon and show Minions and bluffs (if applicable).';return '';}
function nightEntries(which){
 const base=state.nights[which]||[],chosen=selectedRoles(),out=[];
 for(const [i,id] of base.entries())if(SPECIAL_NIGHTS[id])out.push({id,name:SPECIAL_NIGHTS[id],description:specialNightDescription(id),sort:i+1});
 for(const r of chosen){const numeric=nightValueFor(r,which);if(numeric<=0)continue;out.push({id:r.id,role:r,name:r.name,description:r[which+'Reminder']||r.ability,sort:numeric});}
 out.sort((a,b)=>a.sort-b.sort||a.name.localeCompare(b.name));
 if(Array.isArray(state.nightOverrides?.[which])){const map=new Map(out.map(e=>[e.id,e]));const ordered=[];for(const id of state.nightOverrides[which])if(map.has(id)){ordered.push(map.get(id));map.delete(id);}
  // Newly selected characters still enter by their night position without undoing an existing manual order.
  for(const e of map.values()){const next=ordered.findIndex(x=>x.id!=='dusk'&&(x.id==='dawn'||x.sort>e.sort));ordered.splice(next<0?ordered.length:next,0,e);}
  out.splice(0,out.length,...ordered);
 }
 // Dusk and Dawn are immutable boundaries, including after adding characters to an overridden list.
 return [...out.filter(e=>e.id==='dusk'),...out.filter(e=>e.id!=='dusk'&&e.id!=='dawn'),...out.filter(e=>e.id==='dawn')];
}
function visibleNightEntries(which){const events=nightEntries(which),draft=pendingNight[which];if(!draft)return events;const map=new Map(events.map(e=>[e.id,e]));return [...draft.map(id=>map.get(id)).filter(Boolean),...events.filter(e=>!draft.includes(e.id))];}
function setupNightShadowSlot(content){return `<span class="sss-setup-shadow-slot">${content}</span>`;}
function v73r3SetupIcon(id){
 const glyph=id==='dusk'?'<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M8.447 5.419A13 13 0 1 0 26.581 23.553A13.5 13.5 0 0 1 8.447 5.419Z" transform="translate(1.21 -1.21)"/></svg>':id==='dawn'?'<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="6.5" fill="currentColor"/><path d="M16 2v5m0 18v5M2 16h5m18 0h5M6 6l4 4m12 12 4 4M26 6l-4 4M10 22l-4 4" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>':['minioninfo','demoninfo'].includes(id)?`<svg viewBox="0 0 32 32" aria-hidden="true"><text class="v73r4-setup-letter" x="5" y="26" font-size="27" font-weight="400" fill="currentColor">${id==='minioninfo'?'M':'D'}</text></svg>`:'✦';
 return setupNightShadowSlot(`<span class="icon-fallback setup-night-icon v73r3-setup-icon v62-special-${safe(id)}">${glyph}</span>`);
}
function specialNightIcon(id){const symbol={dusk:'☾',dawn:'☀',minioninfo:'M',demoninfo:'D'}[id]||'✦';return setupNightShadowSlot(`<span class="icon-fallback setup-night-icon v62-special-${safe(id)}">${symbol}</span>`);}
function nightMarkup(which,printing=false,committedOnly=false,showInstructions=true){return (committedOnly?nightEntries(which):visibleNightEntries(which)).map((e,i)=>{const avatar=e.role?icon(e.role):specialNightIcon(e.id);return printing?`<div class="print-night-step ${e.role?('team-'+e.role.team):'setup-night-step'}"><span class="num">${i+1}.</span>${avatar}<div><strong>${safe(e.role?printName(e.role):e.name)}</strong>${showInstructions&&e.description?`<p>${safe(e.description).replace(/:reminder:/gi,'<span class="v62-reminder-token" aria-label="Reminder token">●</span>')}</p>`:''}</div></div>`:`<div class="night-step ${e.role?'draggable-night':''}" data-night-target="${safe(e.id)}" data-night-which="${which}" ${e.role?`draggable="true" tabindex="0" data-night-role="${safe(e.id)}" title="Drag to reposition · Alt+↑/↓ also works"`:''}><span class="night-index">${String(i+1).padStart(2,'0')}</span>${avatar}<div class="night-step-body"><strong>${safe(e.name)}</strong>${e.description?`<p>${safe(e.description).replace(/:reminder:/gi,'<span class="v62-reminder-token" aria-label="Reminder token">●</span>')}</p>`:''}${pendingMoved[which]===e.id&&pendingNight[which]&&nightEntries(which).findIndex(x=>x.id===e.id)!==visibleNightEntries(which).findIndex(x=>x.id===e.id)?`<button type="button" class="night-commit" data-commit-night="${which}" data-commit-role="${safe(e.id)}">Save Order</button>`:''}</div></div>`;}).join('');}
function renderNight(){$('first-night-list').innerHTML=nightMarkup('firstNight');$('other-night-list').innerHTML=nightMarkup('otherNight');renderNightPageMode();}
function clearPendingNight(which=null){for(const n of (which?[which]:['firstNight','otherNight'])){pendingNight[n]=null;pendingMoved[n]=null;}}
function repositionNight(which,id,targetId,after=false){
 if(!['firstNight','otherNight'].includes(which)||id===targetId)return;
 if(targetId==='dusk')after=true;if(targetId==='dawn')after=false;
 const stable=nightEntries(which),rolesIn=stable.map(e=>e.id);
 if(!rolesIn.includes(id)||!rolesIn.includes(targetId))return;
 // One pending modification per night, so clicking Update always commits exactly one character.
 let ids=(pendingNight[which]&&pendingMoved[which]===id?[...pendingNight[which]]:[...rolesIn]);
 ids=ids.filter(x=>x!==id);const ix=ids.indexOf(targetId);ids.splice(ix+(after?1:0),0,id);
 if(ids.join('|')===rolesIn.join('|')){clearPendingNight(which);}else{pendingNight[which]=ids;pendingMoved[which]=id;}
 renderNight();
}
function moveNightByKeyboard(which,id,delta){
 const list=visibleNightEntries(which).map(e=>e.id),i=list.indexOf(id),target=list[i+delta];
 if(target){repositionNight(which,id,target,delta>0);document.querySelector(`[data-night-role="${CSS.escape(id)}"][data-night-which="${which}"]`)?.focus();}
}
function updateNightOrderNumber(which,role,ordered,roleId){const pos=ordered.indexOf(roleId),prev=ordered.slice(0,pos).reverse().map(byId).find(r=>r&&nightValueFor(r,which)>0),next=ordered.slice(pos+1).map(byId).find(r=>r&&nightValueFor(r,which)>0);const a=prev?nightValueFor(prev,which):0,b=next?nightValueFor(next,which):0;
 role[which]=prev&&next&&b>a?(a+b)/2:prev?a+.5:next?b/2:0.5;delete role[which+'After'];}
// V7.4: direct Night Sheet reorder; preserve script-local snapshots and exact library identity.
function v74CommitNightDrop(which,id,original,ordered){
 if(!['firstNight','otherNight'].includes(which)||SPECIAL_NIGHTS[id]||!state.selected.includes(id))return null;
 const entries=nightEntries(which),old=byId(id),actual=entries.map(e=>e.id);
 if(!old||actual.join('\u0000')!==original.join('\u0000')||ordered.length!==actual.length||new Set(ordered).size!==actual.length||!ordered.every(x=>actual.includes(x))||ordered.join('\u0000')===original.join('\u0000'))return null;
 if(ordered.filter(x=>x!==id).join('\u0000')!==original.filter(x=>x!==id).join('\u0000')||ordered[0]==='dawn'||ordered.at(-1)==='dusk'||(ordered.includes('dusk')&&ordered[0]!=='dusk')||(ordered.includes('dawn')&&ordered.at(-1)!=='dawn'))return null;
 const opposite=which==='firstNight'?'otherNight':'firstNight',oppositeOrder=nightEntries(opposite).map(e=>e.id);
 const library=state.custom.find(c=>c.id===id),official=!isCustom(old),savedId=official?uniqueCharacterId('script'):id;
 const role={...structuredClone(old),id:savedId,edition:'homebrew',creationKind:official||officialSource(old)?'modified':'homebrew',librarySaved:false};
 if(official)role.sourceOfficialId=old.id;
 if(!Object.hasOwn(role,opposite)&&!(role.sssNightUnresolved||[]).includes(opposite)&&role.sssNightConfirmed!==false)role[opposite]=nightValueFor(old,opposite);
 const pos=ordered.indexOf(id),sortOf=k=>entries.find(e=>e.id===k)?.sort;
 const prev=sortOf(ordered[pos-1]),next=sortOf(ordered[pos+1]);
 // Use setup marker values too, so e.g. Lunatic moved across Minion Info gets a real fractional position.
 role[which]=Number.isFinite(prev)&&Number.isFinite(next)&&next>prev?(prev+next)/2:Number.isFinite(prev)?prev+.5:Number.isFinite(next)?next/2:.5;
 delete role[which+'After'];
 state.selected=state.selected.map(x=>x===id?savedId:x);state.scriptRoles[savedId]=role;if(id!==savedId)delete state.scriptRoles[id];
 const remap=list=>list.map(x=>x===id?savedId:x);state.nightOverrides={[which]:remap(ordered),[opposite]:remap(oppositeOrder)};
 clearPendingNight();markDirty();render();nightOverflowsA4();
 v74NightOffer(savedId,role,library);return savedId;
}
function v74NightOffer(id,role,library){
 const owner=state.scriptRoles,librarySnapshot=library?JSON.stringify(library):null;
 const valid=()=>state.scriptRoles===owner&&state.selected.includes(id)&&state.scriptRoles[id]===role&&(librarySnapshot===null?!state.custom.some(c=>c.id===id):JSON.stringify(state.custom.find(c=>c.id===id))===librarySnapshot);
 // Coalesce repeated drops of the same character; different characters retain their own queued offer.
 for(let i=noticeQueue.length-1;i>=0;i--)if(noticeQueue[i].nightReorder&&noticeQueue[i].nightId===id)noticeQueue.splice(i,1);
 if(activeNotice?.nightReorder&&activeNotice.nightId===id)v70CloseNotice(false);
 announceAction('Night order saved to script'+(role.name?' — '+role.name:''),library?'Update My Creations':'Save to My Creations',()=>{
  if(!valid())return;
  const before=structuredClone(state.custom),previous=state.scriptRoles[id],saved={...structuredClone(role),librarySaved:true};
  const index=state.custom.findIndex(c=>c.id===id);if(index>=0)state.custom[index]=rev24.replaceSaved(state.custom[index],saved);else state.custom.push(structuredClone(saved));
  state.scriptRoles[id]=saved;
  if(!persist()){state.custom=before;state.scriptRoles[id]=previous;announce('Could not save character to My Creations.',4600,'error');return;}
  markDirty();render();announce(`${saved.name} ${library?'updated in':'saved to'} My Creations.`,1500,'success');
 },V71_NOTICE.long,{kind:'success',nightReorder:true,nightId:id,valid});
}
function commitNightMove(which,id){
 const ordered=pendingNight[which];if(!ordered||pendingMoved[which]!==id)return;
 const original=byId(id);if(!original)return;const originalSnapshot=structuredClone(original);
 const savedId=state.scriptRoles[id]?id:uniqueCharacterId('script');
 const r={...originalSnapshot,id:savedId,edition:'homebrew',creationKind:officialSource(originalSnapshot)||originalSnapshot.edition!=='homebrew'?'modified':'homebrew',sourceOfficialId:officialSource(originalSnapshot)||(originalSnapshot.edition!=='homebrew'?originalSnapshot.id:undefined),librarySaved:false};
 state.selected=state.selected.map(x=>x===id?savedId:x);state.scriptRoles[savedId]=r;
 if(savedId!==id)delete state.scriptRoles[id];
 const savedOrder=ordered.map(x=>x===id?savedId:x);updateNightOrderNumber(which,r,savedOrder,savedId);
 state.nightOverrides=null;clearPendingNight();markDirty();render();announce(`${r.name}: ${which==='firstNight'?'First Night':'Other Nights'} position updated for this script.`);
}

let pendingNightScope=null;
function openNightSaveScope(which,id){
 if(!pendingNight[which]||pendingMoved[which]!==id)return;
 const role=byId(id);if(!role)return;
 pendingNightScope={which,id};
 $('night-scope-message').textContent=`${role.name}: choose how to save the ${which==='firstNight'?'First Night':'Other Nights'} position.`;
 const libraryRole=state.custom.find(x=>x.id===id)||state.overrides[id];
 $('night-save-library-label').textContent=libraryRole?'Update Character in My Creations':'Save Modified Character to My Creations';
 $('night-save-library-explain').textContent=libraryRole?'Update the saved character for future scripts without changing other saved projects.':'Create a modified copy; never overwrite official character data.';
 showModal('night-order-scope-modal');
}
function commitNightScope(scope){
 if(!pendingNightScope)return;
 const {which,id}=pendingNightScope,pending=[...(pendingNight[which]||[])],role=byId(id);
 if(!role||!pending.length)return;
 if(scope==='script'){commitNightMove(which,id);}
 else{
  // Library updates must not mutate any other saved project or the official source.
  const libraryIndex=state.custom.findIndex(x=>x.id===id);
  const official=state.official.some(x=>x.id===id)&&libraryIndex<0;
  const copyId=official?uniqueCharacterId('modified'):id;
  const changed={...structuredClone(role),id:copyId,edition:'homebrew',
   creationKind:official||officialSource(role)?'modified':'homebrew',
   sourceOfficialId:official?id:(officialSource(role)||undefined),librarySaved:true};
  updateNightOrderNumber(which,changed,pending.map(x=>x===id?copyId:x),copyId);
  if(libraryIndex>=0)state.custom[libraryIndex]=rev24.replaceSaved(state.custom[libraryIndex],changed);
  else state.custom.push(structuredClone(changed));
  state.selected=state.selected.map(x=>x===id?copyId:x);
  if(id!==copyId)delete state.scriptRoles[id];
  state.scriptRoles[copyId]=rev24.flat(changed);
  // Leave an explicit per-project night ordering to preserve the entire edited sequence.
  const opposite=which==='firstNight'?'otherNight':'firstNight';
  const originalOpposite=nightEntries(opposite).map(e=>e.id);
  state.nightOverrides={firstNight:which==='firstNight'?pending.map(x=>x===id?copyId:x):originalOpposite,
   otherNight:which==='otherNight'?pending.map(x=>x===id?copyId:x):originalOpposite};
  // If the opposite night is where this character also appears, update its id.
  state.nightOverrides[opposite]=originalOpposite.map(x=>x===id?copyId:x);
  clearPendingNight();markDirty();render();
  announce(`${changed.name}: ${which==='firstNight'?'First Night':'Other Nights'} position saved to My Creations.`,4300,'success');
 }
 pendingNightScope=null;closeModals();
}

function restoreNightOrder(){clearPendingNight();renderNight();announce('Night Order restored to the last saved positions.');}
function homebrewRoles(){return [...state.custom,...Object.values(state.overrides).filter(r=>!state.custom.some(c=>c.id===r.id))].sort((a,b)=>CATEGORIES.indexOf(a.team)-CATEGORIES.indexOf(b.team)||a.name.localeCompare(b.name));}

function switchView(name){
 if(name!=='builder'&&v99TitleLayoutJob)v99FlushTitleLayout();
 if(v93PendingDrop&&state.view!==name)v93ClearSpecialDrop(v93PendingDrop);
 if(name!=='homebrew'&&v71SelectionMode){v71ExitSelection();renderHomebrew();}
 if(name!=='builder'&&v70ImportSession?.finished)v70InvalidateImportOffer();
 if(window.SSSWorkshop?.surveyActive())return;
 if($('custom-view')?.classList.contains('character-modal-open'))closeCharacterModal();
 state.view=name;const details=$('details-panel');
 if(name==='night'&&details.parentElement!==$('night-view'))$('night-view').appendChild(details);
 if(name!=='night'&&details.parentElement!==$('builder-view'))$('builder-view').appendChild(details);
 for(const id of ['builder','night','homebrew','custom','projects'])$(id+'-view').classList.toggle('active-view',id===name);
 for(const id of ['builder','night','homebrew'])$('nav-'+id).classList.toggle('active',name===id&&(id!=='builder'||state.previewPage===1)||(name==='custom'&&id==='homebrew'));
 $('nav-back').classList.toggle('active',name==='builder'&&state.previewPage===2);$('nav-night').classList.toggle('active',name==='builder'&&state.previewPage===3||name==='night');
 if(name==='night'){state.nightView='list';renderNight();setNightView('list');}if(name==='projects')renderProjects();refreshPageControls();positionNotificationArea();if(name==='builder')requestAnimationFrame(()=>{fitBackTitles();fitBackSlides();fitFrontTitleIllustration();fitVisibleNightSheets();updateSeparatorMasks();});
}
function setNightView(mode){
 // Printable Page View belongs to the same 3-page preview as Script and Back Page.
 if(mode==='page'){switchView('builder');setPreviewPage(3);return;}
 state.nightView='list';$('night-list-mode').hidden=false;$('night-page-mode').hidden=true;
 document.querySelectorAll('[data-night-view]').forEach(b=>b.classList.toggle('active',b.dataset.nightView==='list'));
}
function setLibraryPinned(pinned){
 state.libraryPinned=!!pinned;
 $('library-rail').classList.toggle('unpinned',!state.libraryPinned);
 $('builder-view').classList.toggle('library-unpinned',!state.libraryPinned);
 $('library-pin').textContent=state.libraryPinned?'🔒':'🔓';
 $('library-pin').setAttribute('aria-pressed',String(state.libraryPinned));
 $('library-pin').title=state.libraryPinned?'Unlock Library — collapse when pointer leaves':'Lock Library open';
 persist();
 scheduleLayoutChecks();
 requestAnimationFrame(syncV41Toolbar);
}

function setPanelTab(name){
 for(const button of document.querySelectorAll('[data-panel-tab]')){
  const active=button.dataset.panelTab===name;button.classList.toggle('active',active);button.setAttribute('aria-selected',String(active));
 }
 for(const section of document.querySelectorAll('.right-pane')){
  const active=section.id==='right-'+name;section.hidden=!active;section.classList.toggle('active',active);
 }
 if(name==='settings')renderDesignPresets();if(name==='layout')refreshPageControls();
 requestAnimationFrame(syncPreviewHeight);
}

function renderThemeChoices(){
 $('theme-options').innerHTML=THEMES.map(p=>{
  const chosen=p.id===state.theme;
  return `<div class="theme-row"><button class="theme-option ${chosen?'active':''}" type="button" data-theme="${p.id}" aria-pressed="${chosen}"><span class="theme-swatch" style="background:${p.bg};border-color:${p.accent}"></span>${p.name}</button>
   <label>Immersive<input type="checkbox" class="v71-switch" role="switch" aria-label="${p.name} immersive" data-immersive="${p.id}" ${state.immersive[p.id]!==false?'checked':''}></label></div>`;
 }).join('');
}
function chooseStudioTheme(id){
 state.theme=id;
 state.finish=state.immersive[id]===false?'basic':'themes';
 applyTheme();
 persist();
}

/* A design preset deliberately contains no roles, rules, Jinx decisions, author or Night Order.
   It is stored independently of Project Files and cannot silently overwrite itself. */
const DESIGN_PRESETS_KEY='simple-script-studio-design-presets-v53';
let designPresets=[],selectedPresetId=null;
function loadDesignPresets(){try{const data=JSON.parse(localStorage.getItem(DESIGN_PRESETS_KEY)||'[]');designPresets=Array.isArray(data)?data.filter(x=>x&&x.id&&x.name&&x.design):[];}catch(e){designPresets=[];}}
function persistDesignPresets(){try{localStorage.setItem(DESIGN_PRESETS_KEY,JSON.stringify(designPresets));return true;}catch(e){announce('Could not save presets in this browser: '+e.message,4600,'error');return false;}}
function captureDesignPreset(name,id){return {id:id||'preset-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,6),name,modified:new Date().toISOString(),design:structuredClone(state.design),backZones:[...state.backZones],backEnabled:{...state.backEnabled},backReaders:{...state.backReaders},backLastZones:{...state.backLastZones}};}
function renderDesignPresets(){const host=$('design-presets-list');if(!host)return;
 host.innerHTML=designPresets.length?designPresets.map(pr=>`<button type="button" class="design-preset-option" data-preset-select="${safe(pr.id)}" aria-selected="${pr.id===selectedPresetId}"><span class="design-preset-chip" style="--preset-sidebar:${safe(pr.design?.sidebarColor||'#241e20')};--preset-bg:${({basic:'#f6e8cd',aged:'#c9b091',cursed:'#a28d7b'})[pr.design?.scriptBackground]||'#f6e8cd'}"></span><span><span class="design-preset-label">${safe(pr.name)}</span><br><span class="design-preset-sub">${safe(studioFontLabel(pr.design?.titleFont||'Default font'))}</span></span></button>`).join(''):'<p class="setting-note">No presets yet. Save the current design to create your first.</p>';
 $('preset-delete').disabled=!designPresets.some(x=>x.id===selectedPresetId);
 if($('r15-preset-overwrite'))$('r15-preset-overwrite').disabled=!designPresets.length;
}
function applyDesignPreset(){const pr=designPresets.find(x=>x.id===selectedPresetId);if(!pr)return;
 state.design=r13RestoreDesign(structuredClone(pr.design));
 restoreBackLayout(pr);markDirty();render();renderDesignPresets();v54PresetNotice(`Applied “${pr.name}”. Characters, Jinxes and Night Order are unchanged.`);
}
function r15PresetMode(){return $('r15-preset-overwrite').checked&&!$('r15-preset-overwrite').disabled?'overwrite':'new';}
function r15SyncPresetSave(){
 const existing=r15PresetMode()==='overwrite',name=$('preset-name-input').value.trim(),target=$('r13-preset-target').value;
 const duplicate=!!name&&designPresets.some(x=>x.name.toLocaleLowerCase()===name.toLocaleLowerCase());
 const validTarget=designPresets.some(x=>x.id===target);
 $('r15-preset-new-field').hidden=existing;$('r15-preset-existing-field').hidden=!existing;
 $('preset-name-input').disabled=existing;$('r13-preset-target').disabled=!existing;
 $('r15-preset-note').textContent=existing?'This replaces the selected preset with your current design.':duplicate?'That preset name is already in use. Choose another name or overwrite.':'Save the current appearance and Back Page layout as a new preset.';
 $('r15-preset-note').classList.toggle('r15-preset-warning',!existing&&duplicate);
 const confirm=$('r15-preset-confirm');confirm.textContent=existing?'Overwrite Preset':'Save Preset';confirm.disabled=existing?!validTarget:!name||duplicate;
}
function beginPresetSave(){
 $('r15-preset-new').checked=true;$('r15-preset-overwrite').checked=false;$('r15-preset-overwrite').disabled=!designPresets.length;
 $('preset-name-input').value='';
 const target=$('r13-preset-target');
 target.innerHTML='<option value="">Choose a preset…</option>'+designPresets.map(pr=>`<option value="${safe(pr.id)}">${safe(pr.name)}</option>`).join('');
 target.value=designPresets.some(x=>x.id===selectedPresetId)?selectedPresetId:'';
 r15SyncPresetSave();showModal('preset-save-scope-modal');$('r15-preset-new').focus();
}
function r15ConfirmPresetSave(){
 r15SyncPresetSave();if($('r15-preset-confirm').disabled)return;
 if(r15PresetMode()==='new'){finishPresetSave();return;}
 const id=$('r13-preset-target').value;if(!designPresets.some(x=>x.id===id))return;
 if(updateDesignPreset(id)){selectedPresetId=id;renderDesignPresets();closeModals();}
}
function finishPresetSave(){const name=$('preset-name-input').value.trim();if(!name){announce('Give your preset a name first.',4000,'warning');return;}
 if(designPresets.some(x=>x.name.toLocaleLowerCase()===name.toLocaleLowerCase())){announce('That preset name is already in use. Choose another or select Overwrite.',4300,'warning');return;}
 const preset=captureDesignPreset(name);designPresets.push(preset);if(!persistDesignPresets())designPresets.pop();else{selectedPresetId=preset.id;closeModals();renderDesignPresets();announce(`Saved “${name}” to Design Presets.`,4300,'success');}}
function updateDesignPreset(id=selectedPresetId){const i=designPresets.findIndex(x=>x.id===id);if(i<0)return false;
 const name=designPresets[i].name;
 const previous=designPresets[i];designPresets[i]=captureDesignPreset(name,previous.id);if(!persistDesignPresets()){designPresets[i]=previous;return false;}
 else{renderDesignPresets();announce(`Updated “${name}”.`,4000,'success');return true;}}
let pendingPresetAction=null;
function askPresetAction(action){const pr=designPresets.find(x=>x.id===selectedPresetId);if(!pr)return;
 pendingPresetAction={action,id:pr.id};
 $('preset-confirm-title').textContent=action==='delete'?'Delete Design Preset?':'Update Design Preset?';
 $('preset-confirm-message').textContent=action==='delete'?`Delete “${pr.name}”? Your current script will not change.`:`Replace the saved “${pr.name}” design with your current fonts, colours and Back Page layout?`;
 $('preset-confirm-yes').textContent=action==='delete'?'Yes, Delete':'Yes, Update';showModal('preset-confirm-modal');
}
function finishPresetAction(){const pending=pendingPresetAction;pendingPresetAction=null;closeModals();if(!pending)return;selectedPresetId=pending.id;
 if(pending.action==='delete')deleteDesignPreset();else updateDesignPreset();
}
function deleteDesignPreset(){const i=designPresets.findIndex(x=>x.id===selectedPresetId);if(i<0)return;
 const removed=designPresets.splice(i,1)[0];if(!persistDesignPresets())designPresets.splice(i,0,removed);else{selectedPresetId=null;renderDesignPresets();announce('Preset deleted. Current project unchanged.');}}

function nightPositionChoices(which,excludeId=null){return nightEntries(which).filter(e=>e.role&&e.id!==excludeId).map(e=>e.role);}
function guessPosition(which,role){
 const value=nightValueFor(role,which);
 if(!value)return -1;
 const choices=nightPositionChoices(which,role.id);
 const next=choices.findIndex(other=>nightValueFor(other,which)>value);
 return next<0?choices.length:next;
}
let characterModalScroll=null,characterModalHome=null,characterModalNext=null,v68WorkshopExitTimer=null;
function v68FinishWorkshopExit(){
 clearTimeout(v68WorkshopExitTimer);
 v68WorkshopExitTimer=null;
 const modal=$("custom-view");
 modal.classList.remove("v68-workshop-closing");
 if(characterModalHome){
  characterModalHome.insertBefore(modal,characterModalNext&&characterModalNext.parentNode===characterModalHome?characterModalNext:null);
  characterModalHome=null;
  characterModalNext=null;
 }
 modal.inert=false;
}
function openCharacterModal(){
 if(v68WorkshopExitTimer)v68FinishWorkshopExit();
 characterModalScroll={window:window.scrollY,preview:$('preview-scroll')?.scrollTop,home:document.scrollingElement?.scrollTop};
 const modal=$('custom-view');$('v69-workshop-notice').hidden=true;
 if(modal.parentElement!==document.body){characterModalHome=modal.parentNode;characterModalNext=modal.nextSibling;document.body.appendChild(modal);}
 modal.classList.add('character-modal-open');modal.setAttribute('aria-hidden','false');
 positionNotificationArea();
 const fields=modal.querySelector('.character-modal-fields');if(fields)fields.scrollTop=0;
 if(window.SSSWorkshop)SSSWorkshop.open();window.rev24?.workshop();focusInitial(editor.baseRole?'custom-ability':'custom-name',editor.baseRole?'end':'start');
}
function closeCharacterModal(){
 if(window.SSSWorkshop?.surveyActive())return;
 const modal=$('custom-view');if(!modal.classList.contains('character-modal-open'))return;modal.inert=true;modal.classList.remove('character-modal-suspended','character-modal-open');modal.setAttribute('aria-hidden','true');
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)v68FinishWorkshopExit();else{modal.classList.add('v68-workshop-closing');v68WorkshopExitTimer=setTimeout(v68FinishWorkshopExit,135);}
 if(characterModalScroll){if($('preview-scroll')&&Number.isFinite(characterModalScroll.preview))$('preview-scroll').scrollTop=characterModalScroll.preview;
  if(Number.isFinite(characterModalScroll.home))document.scrollingElement.scrollTop=characterModalScroll.home;
  window.scrollTo({top:characterModalScroll.window,behavior:'instant'});}
 characterModalScroll=null;
}
function newCustomForm(){
 v69Recovering=false;editor.mode='homebrew';editor.baseRole=null;editor.returnView='homebrew';editor.editingId=null;editor.image='';editor.imageRemoved=false;editor.night='firstNight';editor.positions={firstNight:-1,otherNight:-1};editor.initialPositions={firstNight:-1,otherNight:-1};editor.reminders={firstNight:'',otherNight:''};
 $('homebrew-form').reset();$('custom-reminders').value='';$('custom-setup').checked=false;$('custom-original-id').value='';$('custom-editor-heading').textContent='Create character';$('custom-save-button').textContent='Save to My Creations';$('custom-image-file').value='';$('custom-image-url').value='';$('custom-reset').hidden=true;refreshCustomEditor();openCharacterModal();
}
function openCharacterEditor(id,from='builder',variant=null){
 const r=variant||(from==='homebrew'?state.custom.find(c=>c.id===id):null)||byId(id);if(!r)return;editor.mode=officialSource(r)||r.edition!=='homebrew'?'modified':'homebrew';
 editor.baseRole=structuredClone(r);editor.returnView=from;editor.editingId=r.id;editor.image=Array.isArray(r.image)?r.image[0]||roleIcon(r):r.image||roleIcon(r)||'';editor.imageRemoved=false;editor.night='firstNight';
 editor.positions={firstNight:guessPosition('firstNight',r),otherNight:guessPosition('otherNight',r)};editor.initialPositions={...editor.positions};
 editor.reminders={firstNight:r.firstNightReminder||'',otherNight:r.otherNightReminder||''};
 $('custom-original-id').value=r.id;$('custom-name').value=r.name;$('custom-team').value=r.team;$('custom-ability').value=r.ability||'';$('custom-reminders').value=(r.reminders||[]).join(', ');$('custom-setup').checked=!!r.setup;
 $('custom-image-url').value=/^https:\/\//.test(editor.image)?editor.image:'';$('custom-image-file').value='';
 $('custom-editor-heading').textContent='Edit '+r.name;$('custom-save-button').textContent=editor.mode==='modified'?'Save':'Save and Close';
 $('custom-reset').hidden=editor.mode!=='modified'||!officialSource(r)||from!=='builder';
 refreshCustomEditor();openCharacterModal();
}
function editCustom(id){openCharacterEditor(id,'homebrew');}
function editorAvatar(){const value=$('custom-image-url').value.trim()||editor.image;return value&&validIcon(value)?`<img src="${safe(value)}" alt="" onerror="this.style.display='none'">`:'✦';}
function refreshCustomEditor(){if(window.SSSWorkshop)SSSWorkshop.refreshNight();}
function renderCustomNightPositions(){if(window.SSSWorkshop)SSSWorkshop.renderNight();}

function placeNightMarker(position){if(window.SSSWorkshop)SSSWorkshop.setNightPosition(position);}

async function imageAsData(file){if(!/^image\/(png|jpeg|webp|gif|svg\+xml)$/.test(file.type))throw Error('Use a PNG, JPG, WebP, GIF or SVG icon.');if(file.size>2*1024*1024)throw Error('The icon needs to be under 2 MB.');return new Promise((resolve,reject)=>{const rd=new FileReader();rd.onload=()=>resolve(rd.result);rd.onerror=reject;rd.readAsDataURL(file);});}
function uniqueCharacterId(prefix='role'){return prefix+Math.random().toString(36).slice(2,12);}
let v62SaveBusy=false;
async function v62Saving(){const el=$('v62-saving');el.hidden=false;try{await new Promise(r=>setTimeout(r,500));}finally{el.hidden=true;}}
async function saveCustom(e){
 e.preventDefault();if(v62SaveBusy||window.SSSWorkshop?.surveyActive())return;const name=$('custom-name').value.trim(),ability=window.SSSWorkshop?SSSWorkshop.ability():$('custom-ability').value.trim();
 if(!CATEGORIES.includes($('custom-team').value)){window.SSSWorkshop?.tab('general');v69WorkshopNotice('Please select a character type in the General tab.');return;}
 if(!name||!$('custom-ability').value.trim()){window.SSSWorkshop?.tab('general');v69WorkshopNotice('Please enter a character name and ability in the General tab.');return;}
 if(!rev24.linked()&&state.selected.includes(editor.editingId)&&!canAddTomd($('custom-team').value,editor.editingId))return;
 if(window.SSSWorkshop&&!SSSWorkshop.nightSettingsValid()&&!['import','recovery'].includes(editor.returnView)&&!(editor.editingId&&editor.baseRole?.sssNightConfirmed===false)){SSSWorkshop.tab('night');v69WorkshopNotice('Enter a valid position for each enabled night.');return;}
 let image=editor.image;try{if(window.SSSWorkshop)image=await SSSWorkshop.saveImage();}catch(e){v69WorkshopNotice(e.message,'error');return;}
 if(image&&!validIcon(image)){v69WorkshopNotice('Please enter a valid HTTPS icon URL.');return;}
 const original=editor.baseRole||{};
 const role={...structuredClone(original),name,team:$('custom-team').value,ability,image,
  firstNight:Math.max(0,editor.v6Priority?.firstNight||0),otherNight:Math.max(0,editor.v6Priority?.otherNight||0),
  firstNightReminder:editor.reminders.firstNight.trim(),otherNightReminder:editor.reminders.otherNight.trim(),reminders:$('custom-reminders').value.split(/[,\r\n]+/).map(x=>x.trim()).filter(Boolean),setup:$('custom-setup').checked,
  creationKind:editor.mode,edition:'homebrew'};
 if(window.SSSWorkshop)SSSWorkshop.saveMetadata(role);if(image)delete role.sssImportedArtworkMissing;
 delete role.firstNightAfter;delete role.otherNightAfter;delete role.__override;
 if(editor.mode==='modified')role.sourceOfficialId=officialSource(original)||original.id;
 pendingRoleSave={role,originalId:editor.editingId,returnView:editor.returnView,kind:editor.mode};
 if(editor.returnView==='import'||editor.returnView==='recovery'){completeCharacterSave('script');}else if(editor.returnView==='builder'&&editor.mode==='homebrew'&&editor.editingId&&!isSavedCharacterVersion(editor.baseRole)&&!rev24.linked()){
  const old=editor.baseRole,oldId=editor.editingId;
  if(old?.sssImportedFrom&&v69Needs(old)&&!v69Needs(role)&&v70ImportSession?.identity===state.scriptRoles&&v70ImportSession.conflictReviewed.has(oldId)){
   pendingRoleSave.protectedCompletion=true;
   completeCharacterSave('script');
   v72CommitPendingUpdates(v70ImportSession);
  }else if(old?.sssImportedFrom&&v69Needs(old)&&!v69Needs(role)&&state.custom.some(c=>c.creationKind==='homebrew'&&!officialSource(c)&&canonicalProjectName(c.name)===canonicalProjectName(role.name))){
   pendingRoleSave.protectedCompletion=true;
   completeCharacterSave('script');
   const saved=state.scriptRoles[oldId];
   if(saved&&!v69Needs(saved)){
    const identity=state.scriptRoles,session={standalone:true,ids:new Set([oldId]),identity,conflictReviewed:new Set(),skipOffer:new Set()};
    await new Promise(resolve=>setTimeout(resolve,matchMedia('(prefers-reduced-motion: reduce)').matches?0:150));
    if(v71ConflictSessionCurrent(session))try{await v71ResolveImportConflicts(session);}catch(err){
     announce('Could not resolve imported character: '+err.message,3000,'error');
    }
   }
  }else v70ShowCharacterSaveChoice();
 }else if(editor.mode==='modified'){v70ShowCharacterSaveChoice();}else if(editor.editingId){
  v62SaveBusy=true;
  const id=editor.editingId;
  try{await v62Saving();completeCharacterSave('library',id);}finally{v62SaveBusy=false;}
 }else offerSaveToLibrary();
}
function v70ShowCharacterSaveChoice(){
 const home=editor.mode==='homebrew';
 $('character-save-choice').querySelector('p').textContent=home?'Where would you like to save this homebrew character?':'Where would you like to save your modified character?';
 $('save-character-creations').querySelector('small').textContent=home?'Apply to this script and add to your Homebrew Characters.':'Apply to this script and add to your Modified Characters.';
 showModal('character-save-choice');
 suspendCharacterEditor(true);
}
function suspendCharacterEditor(suspend){
 const modal=$('custom-view');
 if(!modal.classList.contains('character-modal-open'))return;
 modal.classList.toggle('character-modal-suspended',suspend);
 modal.inert=suspend;
}
function offerSaveToLibrary(){
 suspendCharacterEditor(true);
 $('character-save-choice').hidden=true;
 if(!pendingRoleSave)return;
 const name=pendingRoleSave.role.name.toLowerCase();
 const match=state.custom.find(r=>r.name.trim().toLowerCase()===name) ||
  (pendingRoleSave.originalId?state.custom.find(r=>r.id===pendingRoleSave.originalId):null);
 if(match){pendingRoleConflict=match;$('character-conflict-message').textContent=`A character named “${match.name}” already exists in My Creations. Would you like to overwrite it, rename this version, or cancel?`;
 $('character-rename-label').hidden=true;$('character-rename-confirm').hidden=true;showModal('character-conflict-modal');return;}
 completeCharacterSave('library');
}
function completeCharacterSave(scope,overwriteId=null){
 const p=pendingRoleSave;if(!p)return;
 const revisionSave=scope==='library'&&p.kind==='homebrew'&&p.originalId===overwriteId&&rev24.linked();
 const inScript=!revisionSave&&p.originalId&&state.selected.includes(p.originalId);
 const previously=p.originalId?byId(p.originalId):null;
 const replaceOld=p.originalId;
 const recovering=v69Recovering&&editor.returnView==='recovery';const guided=editor.returnView==='import'||recovering;const id=scope==='library'?(overwriteId||((previously?.librarySaved&&!state.custom.some(r=>r.id===p.originalId))?p.originalId:uniqueCharacterId(p.kind==='modified'?'mod':'homebrew'))):(inScript&&replaceOld&&p.kind==='homebrew'?replaceOld:uniqueCharacterId('script'));
 const result={...p.role,id,librarySaved:scope==='library'};const before=structuredClone(state);const protectedSave=editor.returnView==='import'||recovering||p.protectedCompletion===true;
 if((inScript||recovering||(editor.returnView==='builder'&&scope==='script'))&&!canAddTomd(result.team,replaceOld)){closeModals();suspendCharacterEditor(false);pendingRoleSave=null;pendingRoleConflict=null;return;}
 if(scope==='library'){
  if(revisionSave){rev24.commit(result);return;}
  const savedResult=rev24.replaceSaved(state.custom.find(r=>r.id===id),result,true);state.custom=state.custom.filter(r=>r.id!==id);state.custom.push(savedResult);
 }
 if(inScript){
  state.selected=state.selected.map(x=>x===replaceOld?id:x);
  state.scriptRoles[id]={...result};if(result.team==='traveller'&&previously?.team!=='traveller')r81RequestTravellerSlide();
  if(replaceOld!==id)delete state.scriptRoles[replaceOld];
  if(state.nightOverrides)for(const night of ['firstNight','otherNight'])if(Array.isArray(state.nightOverrides[night])){
   const oldOrder=state.nightOverrides[night];
   if(nightValueFor(previously,night)===nightValueFor(result,night)){
    state.nightOverrides[night]=oldOrder.map(x=>x===replaceOld?id:x);
    continue;
   }
   const kept=oldOrder.filter(x=>x!==replaceOld&&x!==id);
   if(nightValueFor(result,night)>0){
    const ix=kept.findIndex(x=>{
     const rr=byId(x);
     return rr&&nightValueFor(rr,night)>nightValueFor(result,night);
    });
    kept.splice(ix<0?kept.length:ix,0,id);
   }
   state.nightOverrides[night]=kept;
  }
 }else if(p.kind==='homebrew'&&scope==='library'&&replaceOld===id&&state.scriptRoles[id]){state.scriptRoles[id]={...result};
 }else if((editor.returnView==='builder'&&scope==='script')||recovering){
  state.selected.push(id);state.scriptRoles[id]={...result};if(result.team==='traveller')r81RequestTravellerSlide();
 }
 if(protectedSave){
  state.dirty=true;
  if(!persist()){
   Object.assign(state,before);
   if(v70ImportSession)v70ImportSession.identity=state.scriptRoles;
   pendingRoleSave=null;
   pendingRoleConflict=null;
   closeModals();
   suspendCharacterEditor(false);
   v69WorkshopNotice('Could not save character. Your imported details are still open.','error');
   return;
  }
 }pendingRoleSave=null;pendingRoleConflict=null;v69Recovering=false;closeModals();closeCharacterModal();if(recovering){
  switchView('builder');
  if(v70ImportSession){
   v70ImportSession.ids.add(id);
   v70ImportSession.missing=Math.max(0,v70ImportSession.missing-1);
  }
 }clearPendingNight();markDirty();render();
 if(guided&&v70ImportSession)v72CommitPendingUpdates(v70ImportSession);if(!guided)announce(scope==='script'?`${result.name} saved to this script only.`:p.kind==='homebrew'&&p.originalId?`${result.name} successfully updated.`:`${result.name} saved to My Creations.`,4600,'success');if(v68CompletionQueue.length){
  if(v71Motion())setTimeout(v68OpenNextImported,160);else queueMicrotask(v68OpenNextImported);
 }else{v69ImportTotal=0;if(guided)v70FinishImportWhenReady();}
}
function v69WorkshopNotice(message,kind='warning'){const el=$('v69-workshop-notice');el.dataset.kind=kind;el.textContent=message;v71LocalNotice(el,v71NoticeDuration(message,kind));}
function cancelCharacterEdit(){
 const guided=['import','recovery'].includes(editor.returnView);
 if(v62SaveBusy)return;
 if(window.SSSWorkshop?.surveyActive())return;
 if(!$('character-save-choice').hidden||!$('character-conflict-modal').hidden)return;
 pendingRoleSave=null;
 if(guided&&v70ImportSession?.pendingUpdates)v70ImportSession.pendingUpdates.clear();
 v68CompletionQueue=[];
 v69ImportTotal=0;
 v69Recovering=false;
 closeCharacterModal();
 if(guided){switchView('builder');v70FinishImportWhenReady();}
}
function deleteCustom(id){const r=state.custom.find(x=>x.id===id)||state.overrides[id];if(!r)return;
 pendingCreationDelete=id;
 $('delete-creation-title').textContent='Delete Character?';
 $('delete-creation-message').textContent=`Delete “${r.name}” and all its revisions from My Creations? This cannot be undone.`;
 showModal('delete-creation-modal');return true;
}
async function confirmDeleteCreation(){
 const id=pendingCreationDelete;pendingCreationDelete=null;$('delete-creation-modal').hidden=true;
 if(!id)return;
 const decision=v93CreationDecision?.id===id?v93CreationDecision:null;
 let success=false;
 if(decision){decision.confirmed=true;if(v71Motion())await new Promise(resolve=>setTimeout(resolve,170));}
 try{
 const before={custom:structuredClone(state.custom),overrides:structuredClone(state.overrides),scriptRoles:structuredClone(state.scriptRoles),savedRules:structuredClone(state.savedRules)};
 if(String(id).startsWith('rule:')){
  if(!state.savedRules.some(x=>x.id===String(id).slice(5)))return;
  state.savedRules=state.savedRules.filter(x=>x.id!==String(id).slice(5));
 }else{
  const r=state.custom.find(x=>x.id===id)||state.overrides[id];if(!r)return;
  if(state.selected.includes(id)&&!state.scriptRoles[id])state.scriptRoles[id]=structuredClone(r);
  state.custom=state.custom.filter(x=>x.id!==id);delete state.overrides[id];
 }
 if(!persist()){Object.assign(state,before);announce('Deletion could not be stored. Your collection is unchanged.',4600,'error');return;}
 success=true;v93RememberDropLayout(decision?.kind,String(id).startsWith('rule:')?String(id).slice(5):id);render();announce('Removed from My Creations.',3600,'success');
 }catch(e){announce('Deletion could not be completed: '+e.message,4600,'error');}finally{if(decision)v93ResolveCreationDecision(decision,success);}
}
function resetEditedCharacter(){const old=byId(editor.editingId),baseId=officialSource(old);const official=state.official.find(r=>r.id===baseId);if(!baseId||!official){announce('The original official character could not be found. Reload official data and try again.');return;}
 if(state.selected.includes(editor.editingId)){
  if(!canAddTomd(official.team,editor.editingId)){$('character-reset-modal').hidden=true;return;}
  state.selected=state.selected.map(x=>x===editor.editingId?baseId:x);state.selected=[...new Set(state.selected)];delete state.scriptRoles[editor.editingId];if(official.team==='traveller'&&old?.team!=='traveller')r81RequestTravellerSlide();
  if(state.nightOverrides)for(const which of ['firstNight','otherNight'])if(Array.isArray(state.nightOverrides[which]))state.nightOverrides[which]=state.nightOverrides[which].map(x=>x===editor.editingId?baseId:x);
 }
 $('character-reset-modal').hidden=true;closeCharacterModal();markDirty();render();announce(`${official.name} restored to its official version on this script.`);
}

// Continue supporting user-imported LHF font data from earlier projects.
const LHF_FONT_STORAGE='sss-local-title-font-lhf-unlovable-v1';
async function loadLocalLhfData(data){
 try{
  if(!data||!data.startsWith('data:'))return;
  const encoded=data.split(',')[1];if(!encoded)return;
  const bytes=Uint8Array.from(atob(encoded),ch=>ch.charCodeAt(0));
  const face=new FontFace('LHF Unlovable',bytes.buffer,{style:'normal',weight:'normal'});
  await face.load();document.fonts.add(face);
  document.querySelectorAll('[data-lhf-font-status]').forEach(el=>el.textContent='LHF Unlovable loaded for this browser.');
  renderPreview();
 }catch(error){console.warn('Could not load LHF Unlovable',error);announce('Could not load this font. Please choose its original TTF file.',4600,'warning');}
}
const USER_FONT_STORAGE='sss-user-title-font-v57';
let v57UserFontName='User Font';
function initLocalLhfFont(){
 try{const previous=localStorage.getItem(LHF_FONT_STORAGE);if(previous)loadLocalLhfData(previous);}catch(e){console.warn(e);}
 v90InitFonts();
}
function initFontMenus(){
 const display=V100_FLAIR_FONTS,body=V100_SIMPLE_FONTS;
 for(const id of ['font-title','font-section','font-name','font-ability']){
  const allowed=id==='font-ability'?body:id==='font-title'?V98_TITLE_FONTS:display;
  const ordered=id==='font-title'?[...allowed].sort(studioFontSort.compare):allowed;
  $(id).innerHTML=ordered.map(label=>`<option value="${safe(label)}">${safe(label==='User Font'?v57UserFontName:label)}</option>`).join('');
 }
}
function closeModals(){v93CancelCreationDecision();if(v69MetaPending&&!v69RenameBusy){v69MetaPending=null;v68ScheduleAutoSave();}if(v68ImportChoice)v68FinishImportChoice('cancel');if(v68ImportAbort)v68ImportAbort.abort();if(v56DecisionResolve)v56FinishDecision('cancel');document.querySelectorAll('.modal-backdrop').forEach(x=>x.hidden=true);}
function showModal(id){positionNotificationArea();const modal=$(id);modal.inert=false;modal.hidden=false;}
function focusInitial(id,mode='start'){const el=$(id);if(!el)return;el.focus({preventScroll:true});if(mode==='all')el.select();else if(mode==='end')el.setSelectionRange(el.value.length,el.value.length);}
function openMeta(){$('meta-name').value=state.title;$('meta-author').value=state.author;showModal('meta-modal');focusInitial('meta-name','all');}
let v69MetaPending=null,v69RenameBusy=false;
async function applyMeta(){
 const n=$('meta-name').value.trim().replace(/\s+/g,' ');
 if(!n){announce('Give the script a name.');return;}
 const author=$('meta-author').value.trim();
 if(n!==state.title&&v68AutoOn()){
  v68CancelAutoTimer();
  $('v69-rename-error').hidden=true;
  v69MetaPending={title:n,author,id:state.projectId};
  $('meta-modal').hidden=true;
  showModal('v69-rename-modal');
  return;
 }
 v69ApplyMeta(n,author);
 closeModals();
}
function v69ApplyMeta(n,author){if(n!==state.title||author!==state.author){if(n!==state.title&&state.scriptRules.length){v41RuleTitleChangeKind='length';v41RuleTitleIssueDismissed=false;}const changedTitle=n!==state.title;state.title=n;state.author=author;markDirty();if(changedTitle&&!$('meta-modal').hidden)r101RenderAfterRename();else render();}}
async function v69RenameProject(copy){
 if(v69RenameBusy||!v69MetaPending)return;
 const pending=v69MetaPending;
 v69RenameBusy=true;
 v68CancelAutoTimer();
 for(const id of ['v69-rename-same','v69-rename-copy','v69-rename-cancel'])$(id).disabled=true;
 try{
  if(v68ActiveSave)await v68ActiveSave;
  if(state.projectId!==pending.id||!v68AutoOn())throw Error('The active project changed.');
  const all=await dbGetAll();
  if(all.some(p=>(copy||p.id!==pending.id)&&canonicalProjectName(p.title)===canonicalProjectName(pending.title)))throw Error('A project with this name already exists.');
  if(!all.some(p=>p.id===pending.id))throw Error('The saved project no longer exists.');
  const id=copy?makeId():pending.id,revision=changeRevision;
  const snapshot={...structuredClone(projectPayload()),id,title:pending.title,author:pending.author};
  if(!copy){
   const prior=all.find(p=>p.id===id);
   Object.assign(snapshot,{rid:prior.rid||'0',rname:prior.rname||'Original',variants:(prior.variants||[]).map(v=>({...v,title:snapshot.title}))});
  }
  await dbSave(snapshot);
  state.activeRid=snapshot.rid||'0';
  if(state.projectId!==pending.id)throw Error('The active project changed during saving.');
  state.projectId=id;
  v68AutoProject=id;
  try{v74r3SetAutoPreference(id,true);}catch(e){
   announce("Auto Save preference could not be stored.",4600,"warning");
  }
  v68SavedTitle=canonicalProjectName(pending.title);
  v68LastAuto=true;
  v68AutoFailed=false;
  state.title=pending.title;
  state.author=pending.author;
  state.dirty=changeRevision!==revision;
  v69MetaPending=null;
  $('v69-rename-modal').hidden=true;
  persist();
  r101RenderAfterRename();
  announce(copy?'Saved as a new project. Original preserved.':'Project renamed.',4600,'success');
 }catch(e){
  $('v69-rename-error').textContent=e.message;
  $('v69-rename-error').hidden=false;
 }finally{
  v69RenameBusy=false;
  for(const id of ['v69-rename-same','v69-rename-copy','v69-rename-cancel'])$(id).disabled=false;
  v68ScheduleAutoSave();
 }
}

function downloadFile(name,data,type='application/json'){const url=URL.createObjectURL(new Blob([data],{type}));const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);}
function fileBase(){return (state.title||'Untitled Script').replace(/[^a-z0-9-_ ]/gi,'').trim().replace(/\s+/g,'-')||'script';}
function projectPayload(){return {format:'simple-script-studio-project',version:5,modified:new Date().toISOString(),id:state.projectId,title:state.title,author:state.author,selected:[...state.selected],custom:state.custom.map(rev24.flat),overrides:state.overrides,scriptRoles:Object.fromEntries(Object.entries(state.scriptRoles).map(([k,v])=>[k,rev24.flat(v)])),decorPositions:state.decorPositions,scriptRules:state.scriptRules,savedRules:state.savedRules,hiddenJinxes:state.hiddenJinxes,official:state.fullData?state.official:null,nights:state.nights,design:state.design,orderMode:state.orderMode,nightOverrides:state.nightOverrides,backZones:state.backZones,backEnabled:state.backEnabled,backReaders:state.backReaders,backLastZones:state.backLastZones};}
async function readJsonFile(file){return JSON.parse(await file.text());}
function restoreProjectObj(p,mergeCollection=true){nightOverflowDismissed=false;if(!['simple-script-studio-project','clocktower-script-studio-project'].includes(p?.format))throw Error('That is not a Simple Script Studio project. Use the JSON File import option instead.');window.SSSHealthUI?.reset();if(Array.isArray(p.official)&&p.official.length>25){state.official=normalizeOfficial(p.official);state.fullData=true;}if(p.nights)state.nights=normalizeNight(p.nights);state.custom=mergeCollection&&Array.isArray(p.custom)?[...state.custom,...p.custom.filter(r=>!state.custom.some(x=>x.id===r.id))]:state.custom;state.overrides=mergeCollection?(p.overrides||{}):state.overrides;state.scriptRoles=structuredClone(p.scriptRoles||{});for(const id of p.selected||[]){
 if(!state.scriptRoles[id]){
  const old=(p.custom||[]).find(r=>r.id===id)||p.overrides?.[id];
  if(old)state.scriptRoles[id]=structuredClone(old);
 }
}state.decorPositions=p.decorPositions||{};state.scriptRules=p.scriptRules||[];if(mergeCollection)state.savedRules=[...state.savedRules,...(p.savedRules||[]).filter(x=>!state.savedRules.some(y=>y.id===x.id))];state.hiddenJinxes=p.hiddenJinxes||[];state.selected=Array.isArray(p.selected)?p.selected.filter(x=>typeof x==='string'):[];state.title=String(p.title||'Untitled Script');state.author=String(p.author||'');state.design=r13RestoreDesign(p.design);
 const sd=p.design||{};if(!sd.sidebarColor&&p.sidebarColor){state.design.sidebarColor=p.sidebarColor;if(typeof sd.sidebarMatchBack!=='boolean')state.design.sidebarMatchBack=state.design.sidebarColor===state.design.backThemeColor;}
 if(!p.design?.scriptNameColor)state.design.scriptNameColor=p.design?.scriptCharactersColored===false?'black':'coloured';if(!p.design?.tomdColor&&p.design?.scriptHeadersColored===false)state.design.tomdColor=p.design?.scriptTextColor==='white'?'cream':'black';if(p.design&&!('scriptSeparatorColor' in p.design))state.design.scriptSeparatorColor=p.design.scriptHeadersColored===false?'black':'coloured';state.orderMode=p.orderMode||'sao';state.nightOverrides=p.nightOverrides||null;restoreBackLayout(p);state.activeRid=p.rid||'0';state.projectId=p.id||null;state.dirty=false;state.previewPage=1;clearPendingNight();clearRuleNotifications();pendingRuleSpace=null;v41FlWarningDismissed=false;
 v54LoadingLayout=true;switchView('builder');resetV6Preview();persist();render();v54FinishLoadLayout();}
let v54LoadingLayout=false,v54LoadGeneration=0;
function v54FinishLoadLayout(){const generation=++v54LoadGeneration;v54LoadingLayout=true;$('v41-header-status').hidden=true;
 (async()=>{if(document.fonts?.ready)await Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,1500))]);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));if(generation!==v54LoadGeneration)return;
 fitFrontTitleIllustration();layoutV41Header($('script-preview'));v54LoadingLayout=false;layoutV41Header($('script-preview'));updateSeparatorMasks();scheduleLayoutChecks();})().catch(e=>{v54LoadingLayout=false;console.warn(e);});}
let v56DecisionResolve=null;
function v56FinishDecision(value){if(!v56DecisionResolve)return;const resolve=v56DecisionResolve;v56DecisionResolve=null;$('v56-decision-modal').hidden=true;if(v71Motion())setTimeout(()=>resolve(value),160);else resolve(value);}
function v56Decision(title,message,primary='Confirm',save=false){
 if(v56DecisionResolve)return Promise.resolve('cancel');
 $('v56-decision-confirm').classList.toggle('danger',/delete|discard|overwrite|replace|update my creations/i.test(primary));$('v56-decision-title').textContent=title;$('v56-decision-message').textContent=message;$('v56-decision-confirm').textContent=primary;$('v56-decision-save').hidden=!save;
 showModal('v56-decision-modal');$('v56-decision-cancel').focus();return new Promise(resolve=>{v56DecisionResolve=resolve;});
}
let v69Pristine=null,v69NameTimer=null;
function v69ProjectSignature(){return JSON.stringify([state.title,state.author,state.selected,state.design,state.scriptRoles,state.overrides,state.scriptRules,state.decorPositions,state.hiddenJinxes,state.orderMode,state.nightOverrides,state.backZones,state.backEnabled,state.backReaders,state.backLastZones]);}
function v69DefaultSignature(){return JSON.stringify(['Untitled Script','',[],DEFAULT_DESIGN(),{},{},[],{},[],'sao',null,['title',null,null,null,null],{title:true,night:false,fabled:false,rules:false,jinxes:false,players:false,travellers:false},{night:true,fabled:true,rules:true,jinxes:true,players:true},{}]);}
function v69IsPristine(){return !state.projectId&&!state.selected.length&&state.title==='Untitled Script'&&!state.author&&v69ProjectSignature()===(v69Pristine||v69DefaultSignature());}
function v69ScheduleName(){
 clearTimeout(v69NameTimer);
 const signature=v69ProjectSignature(),revision=changeRevision;
 v69NameTimer=setTimeout(()=>{
  if(state.projectId||state.view!=='builder'||revision!==changeRevision||signature!==v69ProjectSignature()||v68Replacing||document.querySelector('.modal-backdrop:not([hidden])'))return;
  $('v69-new-name').value='';
  showModal('v69-new-name-modal');
  focusInitial('v69-new-name');
 },500);
}
async function newProject(){
 return v68ReplaceProject('starting a new project',initialiseBlankProject);
}
// Both New Project and the developer reset use the same editor defaults.
function initialiseBlankProject({askForName=true}={}){
  v68ResetAutoSave();
  window.SSSHealthUI?.reset();
  clearRuleNotifications();
  pendingRuleSpace=null;
  nightOverflowDismissed=false;
  state.selected=[];
  state.overrides={};
  state.scriptRoles={};
  state.decorPositions={};
  state.scriptRules=[];
  state.hiddenJinxes=[];
  state.title='Untitled Script';
  state.author='';
  state.projectId=null;
  state.activeRid='0';
  state.design=DEFAULT_DESIGN();
  state.orderMode='sao';
  state.nightOverrides=null;
  clearPendingNight();
  restoreBackLayout({backZones:[null,null,'title',null,null],backReaders:{night:false}});
  state.dirty=true;
  state.previewPage=1;
  persist();
  render();
  switchView('builder');
  resetV6Preview();
  v69Pristine=v69ProjectSignature();
  if(askForName){
   v69ScheduleName();
   announce('Started a new project. Your Homebrew library is still available.');
  }
  return true;
}
function makeId(){return 'project-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7);}
function openDB(){
 return new Promise((resolve,reject)=>{
  if(!('indexedDB'in window)){reject(Error('IndexedDB is not supported'));return;}
  const req=indexedDB.open('SimpleScriptStudioV4',1);
  req.onupgradeneeded=()=>{
   const db=req.result;
   if(!db.objectStoreNames.contains('projects'))db.createObjectStore('projects',{keyPath:'id'});
   if(!db.objectStoreNames.contains('prefs'))db.createObjectStore('prefs');
  };
  req.onsuccess=()=>resolve(req.result);
  req.onerror=()=>reject(req.error);
 });
}
async function dbStore(store,mode,operation){
 const db=await initDB();if(!db)throw Error('Project library storage is unavailable');
 return new Promise((resolve,reject)=>{let t;try{t=db.transaction(store,mode);}catch(e){if(e.name==='InvalidStateError'&&projectDB===db){projectDB=null;}reject(e);return;}
 let result;const req=operation(t.objectStore(store));req.onsuccess=()=>{result=req.result;};t.oncomplete=()=>resolve(result);t.onabort=()=>reject(t.error||Error('Project transaction cancelled'));t.onerror=()=>reject(t.error||req.error||Error('Project transaction failed'));});
}
const dbGetAll=()=>dbStore('projects','readonly',s=>s.getAll());
const dbSave=p=>dbStore('projects','readwrite',s=>s.put(p));
const dbDelete=id=>dbStore('projects','readwrite',s=>s.delete(id));
const dbPref=(key,v)=>dbStore('prefs','readwrite',s=>s.put(v,key));
const dbGetPref=key=>dbStore('prefs','readonly',s=>s.get(key));
let projectDBOpening=null;
function initDB(){
 if(projectDB)return Promise.resolve(projectDB);
 if(!projectDBOpening)projectDBOpening=openDB().then(db=>{projectDB=db;db.onversionchange=()=>{db.close();if(projectDB===db)projectDB=null;};db.onclose=()=>{if(projectDB===db)projectDB=null;};return db;}).catch(e=>{console.warn('Project library unavailable',e);return null;}).finally(()=>{projectDBOpening=null;});
 return projectDBOpening;
}
let saveInProgress=false,changeRevision=0;
let v68AutoProject=null,v68AutoTimer=null,v68ActiveSave=null,v68Replacing=false,v68Writing=false,v68LastAuto=false,v68AutoFailed=false;
let v68SavedTitle=null,v68ToggleGeneration=0;
function canonicalProjectName(name){return String(name||'').trim().toLocaleLowerCase('en-GB');}
function v68Named(){return !!state.projectId&&!!state.title.trim()&&canonicalProjectName(state.title)!=='untitled script';}
function v68AutoOn(){return !!v68AutoProject&&v68AutoProject===state.projectId;}
const v74r3AutoKey=id=>'sss-v74-auto-project:'+id;
function v74r3AutoPreference(id){try{return !!id&&localStorage.getItem(v74r3AutoKey(id))==='on';}catch{return false;}}
function v74r3SetAutoPreference(id,on){if(!id)return; if(on)localStorage.setItem(v74r3AutoKey(id),'on');else localStorage.removeItem(v74r3AutoKey(id));}
async function v74r3RestoreDraftAuto(){
 const id=state.projectId,g=v68ToggleGeneration;
 if(!v74r3AutoPreference(id))return;
 try{
  const saved=(await dbGetAll()).find(p=>p.id===id);
  if(saved&&state.projectId===id&&g===v68ToggleGeneration&&!v68Replacing&&canonicalProjectName(saved.title)===canonicalProjectName(state.title)){
   v68AutoProject=id;
   v68SavedTitle=canonicalProjectName(saved.title);
   v68SyncSaveMenu();
   updateSaveStatus();
  }
 }catch(e){console.warn('Auto Save preference could not be restored',e);}
}
function v68CancelAutoTimer(){clearTimeout(v68AutoTimer);v68AutoTimer=null;}
function v68CloseSaveMenu(){const menu=$('v68-save-menu');if(menu){menu.hidden=true;$('v68-save-options').setAttribute('aria-expanded','false');}}
function v68SyncSaveMenu(){
 $('revMenu').disabled=!state.projectId;
 $('revMenu').title=state.projectId?'Manage revisions':'Save your project to create revisions';
 const box=$('v68-auto-save');
 if(!box)return;
 const on=v68AutoOn(),named=v68Named();
 box.checked=on;
 box.disabled=(!named&&!on)||v68Replacing;
 const label=box.closest('label');
 label.classList.toggle('v70-disabled',box.disabled);
 if(box.disabled){
  label.dataset.tooltip='Save this project first to enable Auto Save.';
  label.tabIndex=0;
 }else{delete label.dataset.tooltip;label.removeAttribute('tabindex');}
 const main=$('quick-save');
 main.classList.toggle('v68-auto-active',on);
 main.setAttribute('aria-label',on?'Save project now (Auto Save enabled)':'Save project');
 main.title=on?'Auto Save enabled — save now (Ctrl+S)':'Save project (Ctrl+S)';
 const note=$('v68-auto-note');
 note.textContent=!named?'Name and save a project first.':on&&v68SavedTitle&&canonicalProjectName(state.title)!==v68SavedTitle?'Title changed. Save manually.':'';
 note.hidden=!note.textContent;
}
function v68ResetAutoSave(){v70InvalidateImportOffer();v68ToggleGeneration++;v68CancelAutoTimer();v68AutoProject=null;v68SavedTitle=null;v68LastAuto=false;v68AutoFailed=false;v68SyncSaveMenu();}
function v68ScheduleAutoSave(){
 v68CancelAutoTimer();
 v68SyncSaveMenu();
 if(!v68AutoOn()||!v68Named()||!state.dirty||v69MetaPending||v69RenameBusy||v68Replacing||saveInProgress||v68AutoFailed||canonicalProjectName(state.title)!==v68SavedTitle)return;
 const id=state.projectId;
 v68AutoTimer=setTimeout(()=>{
  v68AutoTimer=null;
  if(state.projectId===id&&v68AutoOn()&&state.dirty&&!v68Replacing)saveProject({automatic:true});
 },300);
}
async function v68ToggleAutoSave(on){
 const generation=++v68ToggleGeneration;
 if(!on){
  try{v74r3SetAutoPreference(state.projectId,false);}catch(e){
   v68SyncSaveMenu();
   announce('Could not store Auto Save preference.',4600,'warning');
   return;
  }
  v68AutoProject=null;
  v68CancelAutoTimer();
  v68SyncSaveMenu();
  updateSaveStatus();
  announce('Auto Save disabled.');
  return;
 }
 const id=state.projectId;
 if(!v68Named()||v68Replacing){v68SyncSaveMenu();return;}
 try{
  const p=(await dbGetAll()).find(p=>p.id===id);
  if(generation!==v68ToggleGeneration)return;
  if(!p||state.projectId!==id||v68Replacing||canonicalProjectName(p.title)!==canonicalProjectName(state.title))throw Error('Manually save the named project first.');
  v74r3SetAutoPreference(id,true);
  v68AutoProject=id;
  v68SavedTitle=canonicalProjectName(p.title);
  v68AutoFailed=false;
  v68ScheduleAutoSave();
  updateSaveStatus();
  announce('Auto Save enabled for this project.',3600,'success');
 }catch(e){v68SyncSaveMenu();announce(e.message,4600,'warning');}
}
function saveProject(options={}){
 const automatic=options.automatic===true;
 if(v68ActiveSave)return v68ActiveSave;
 if(v69RenameBusy||v69MetaPending||v68Replacing&&!options.guard)return Promise.resolve(false);
 v68CancelAutoTimer();
 const task=v68DoSave(automatic);v68ActiveSave=task;
 task.finally(()=>{if(v68ActiveSave===task)v68ActiveSave=null;v68ScheduleAutoSave();});return task;
}
async function v68DoSave(automatic){
 v99FlushTitleLayout();
 let title=state.title.trim();const startingId=state.projectId;
 if(!title){announce('Give this project a name before saving.');return false;}
 if(automatic&&(!v68AutoOn()||!v68Named()||canonicalProjectName(title)!==v68SavedTitle))return false;
 if(scriptTitleFrame)flushScriptTitleSize();
 saveInProgress=true;$('quick-save').disabled=true;$('save-project').disabled=true;
 const revision=changeRevision;
 try{
  const snapshot=structuredClone(projectPayload());
  const existing=await dbGetAll(),current=startingId?existing.find(p=>p.id===startingId):null;
  if(state.projectId!==startingId)throw Error('The active project changed.');
  const saveAs=!!current&&canonicalProjectName(current.title)!==canonicalProjectName(title);
  if(automatic&&(!v68AutoOn()||v68Replacing))return false;if(automatic&&(!current||saveAs)){v68AutoFailed=true;announce('Auto Save paused: manually save the current named project.',4600,'warning');return false;}
  let id=(!current||saveAs)?makeId():current.id;
  let overwritten=false;let duplicate=existing.find(p=>p.id!==id&&canonicalProjectName(p.title)===canonicalProjectName(title));
  if(duplicate&&automatic){v68AutoFailed=true;announce(`A project called “${duplicate.title}” already exists. Choose a different name to keep both projects safe.`,4600,'warning');return false;}
  if(duplicate){v71InterruptRoutine();const decision=await v71DuplicateProject(title,id,existing);if(!decision)return false;title=decision.title;id=decision.id;overwritten=!!decision.overwrite;} 
  const previous=existing.find(x=>x.id===id);
  if(previous&&id===startingId&&(previous.rid||'0')!==(state.activeRid||'0'))throw Error('The active revision changed. Save a copy or reopen the project.');
  const p={...snapshot,id,title,rid:previous?.rid||'0',rname:previous?.rname||'Original',variants:(previous?.variants||[]).map(v=>({...v,title}))};v68Writing=true;updateSaveStatus();await dbSave(p);
  if(state.projectId!==startingId)throw Error('The active project changed during saving.');
  state.activeRid=p.rid;state.projectId=id;if(title!==state.title.trim()){state.title=title;render();}if(saveAs||id!==startingId)v68AutoProject=v74r3AutoPreference(id)?id:null;
  v68SavedTitle=canonicalProjectName(title);v68LastAuto=automatic;v68AutoFailed=false;
  if(changeRevision===revision&&canonicalProjectName(state.title)===canonicalProjectName(p.title))state.dirty=false;
  v68Writing=false;persist();updateSaveStatus(!state.dirty);
  if(!automatic)announce(overwritten?`Saved over “${title}” in My Projects.`:saveAs&&current&&id!==current.id?`Saved “${title}” as a new project. Your original “${current.title}” is preserved.`:`Saved “${title}” in My Projects in this browser.`,4600,'success');
  if(state.view==='projects')await renderProjects();return true;
 }catch(e){v68AutoFailed=true;state.dirty=true;v68Writing=false;persist();updateSaveStatus();announce((automatic?'Auto Save failed: ':'Save failed: ')+e.message+' — your unsaved work is still open.',6500,'error');return false;}
 finally{v68Writing=false;saveInProgress=false;$('quick-save').disabled=false;$('save-project').disabled=false;updateSaveStatus();v68SyncSaveMenu();}
}
// Serialize destructive replacements and suspend new automatic writes while a
// decision is pending. An in-flight write is allowed to settle before asking.
async function v68ReplaceProject(action,commit,authorization=null,replacement=null){
 if(v68Replacing||v69RenameBusy||v69MetaPending)return false;clearTimeout(v69NameTimer);v68Replacing=true;v68CancelAutoTimer();v68CloseSaveMenu();v68SyncSaveMenu();
 try{
  if(v68ActiveSave)await v68ActiveSave;
  const guarded=replacement&&v68AutoOn();
  if(guarded){
   const target=replacement.edition||replacement.community||'the community script';
   const message=`Auto Save is on. Replacing your current script with “${target}” can’t be undone. Any unsaved changes will be lost. Turn off Auto Save and continue?`;
   if(await v56Decision('Replace Script?',message,'Turn Off Auto Save & Continue')!=='confirm')return false;
  }else if(replacement?.edition){
   if((state.selected.length||state.scriptRules.length)&&await v56Decision('Replace Script?',`Replace all ${state.selected.length} characters and ${state.scriptRules.length} Script Rules with ${replacement.edition}? Your saved projects and My Creations will not be deleted.`,'Replace Script')!=='confirm')return false;
  }else if(state.dirty&&!v69IsPristine()&&!(authorization&&authorization.revision===changeRevision&&authorization.id===state.projectId)){
   const answer=await v56Decision('Unsaved Changes',`Save your current project before ${action}?`,'Discard Changes',true);
   if(answer==='cancel')return false;
   if(answer==='save'&&(!(await saveProject({guard:true}))||state.dirty))return false;
   if(!['save','confirm'].includes(answer))return false;
  }
  const before=structuredClone(state),auto=[v68AutoProject,v68SavedTitle,v68LastAuto,v68AutoFailed];
  if(guarded){
   await v68ToggleAutoSave(false);
   if(v68AutoOn())return false;
  }
  try{return await commit();}catch(e){
   if(guarded){
    try{v74r3SetAutoPreference(before.projectId,true);}
    catch{auto[0]=null;announce('Could not restore Auto Save. Please check your save settings.',4600,'warning');}
   }
   Object.assign(state,before);
   [v68AutoProject,v68SavedTitle,v68LastAuto,v68AutoFailed]=auto;
   persist();
   render();
   throw e;
  }
 }
 finally{v68Replacing=false;v68ScheduleAutoSave();}
}
function v68ValidateProject(p){
 if(!p||!['simple-script-studio-project','clocktower-script-studio-project'].includes(p.format))throw Error('Choose a Full Project File (.sss-project.json), not a character list.');
 if(!Array.isArray(p.selected)||p.selected.some(x=>typeof x!=='string'))throw Error('Project character list is missing or invalid.');
 for(const k of ['custom','scriptRules','savedRules','hiddenJinxes'])if(p[k]!=null&&!Array.isArray(p[k]))throw Error(`Invalid project field: ${k}.`);
 for(const k of ['design','overrides','scriptRoles','decorPositions','nightOverrides'])if(p[k]!=null&&(typeof p[k]!=='object'||Array.isArray(p[k])))throw Error(`Invalid project field: ${k}.`);
 if(p.custom?.some(r=>!r||typeof r.id!=='string'||typeof r.name!=='string'||!CATEGORIES.includes(r.team)||typeof r.ability!=='string'))throw Error('Invalid custom character in project.');
 if(p.scriptRoles&&Object.values(p.scriptRoles).some(r=>!r||typeof r.id!=='string'||typeof r.name!=='string'||!CATEGORIES.includes(r.team)))throw Error('Invalid script character in project.');
 if(Array.isArray(p.official)&&p.official.length>25)normalizeOfficial(p.official);if(p.nights)normalizeNight(p.nights);return p;
}

async function renderProjects(){
 const root=$('project-gallery');
 if(!root)return;
 let projects=[];
 try{projects=await dbGetAll();}catch(e){
  root.innerHTML=`<p class="empty-state">Browser project library unavailable. You can still import or export project files.</p>`;
  return;
 }
 projects.sort((a,b)=>String(b.modified||'').localeCompare(String(a.modified||'')));
 projects=v90Ordered(projects,'projects',true);
 root.innerHTML=projects.length?projects.map(p=>{
  const when=p.modified?new Date(p.modified).toLocaleDateString('en-GB'):'Unknown date';
  return `<div class="project-card" ${v90CardAttrs(p.id,"projects","projects")}>${rev24.button('project',p.id)}<div class="eyebrow">${safe(p.rname||'Original')}</div><button class="modal-x revDel" aria-label="Delete project" data-delete-saved="${safe(p.id)}">×</button><h3>${safe(p.title||'Untitled Script')}</h3><p>Created by ${safe(p.author||'—')} · ${p.selected?.length||0} characters</p><small>Last saved ${safe(when)}</small><div class="card-actions"><button data-rename-saved="${safe(p.id)}">✎ Rename</button><button class="button primary" data-open-saved="${safe(p.id)}">Open</button></div></div>`;
 }).join('') :'<div class="empty-state">No saved projects yet. Build a script and click Save Project to add it here.</div>';
 v93RefreshPendingGap('projects');
}
async function openSaved(id){
 const p=(await dbGetAll()).find(x=>x.id===id);
 if(!p)return false;
 v68ValidateProject(p);
 return v68ReplaceProject('opening this saved project',async()=>{
  const latest=(await dbGetAll()).find(x=>x.id===id);
  if(!latest)throw Error('The saved project no longer exists.');
  v68ValidateProject(latest);
  v68ResetAutoSave();
  restoreProjectObj(latest,false);
  v68SavedTitle=canonicalProjectName(latest.title);
  v68AutoProject=v74r3AutoPreference(id)?id:null;
  v68SyncSaveMenu();
  updateSaveStatus();
  announce(`Opened “${latest.title}”.`,4600,'success');
  return true;
 });
}
async function v97AskProjectName(initial){
 if(v56DecisionResolve)return null;
 const answer=v56Decision('Rename Project','Enter a new name for this saved project.','Rename Project');
 const input=document.createElement('input');input.className='control';input.value=initial||'';input.setAttribute('aria-label','Project name');$('v56-decision-message').after(input);
 const ok=$('v56-decision-confirm'),sync=()=>ok.disabled=!input.value.trim();
 input.addEventListener('input',sync);input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!ok.disabled){e.preventDefault();ok.click();}});sync();input.focus();input.select();
 try{return await answer==='confirm'?input.value.trim():null;}finally{input.remove();ok.disabled=false;}
}
async function renameSaved(id){
 if(v68Replacing)return;
 v68Replacing=true;
 v68CancelAutoTimer();
 try{
  if(v68ActiveSave)await v68ActiveSave;
  const all=await dbGetAll(),initial=all.find(x=>x.id===id);
  if(!initial)return;
  const name=await v97AskProjectName(initial.title);
  if(!name?.trim())return;
  const latest=await dbGetAll(),p=latest.find(x=>x.id===id);
  if(!p){
   announce('That project is no longer available.',4600,'warning');
   return;
  }
  if(latest.some(other=>other.id!==id&&canonicalProjectName(other.title)===canonicalProjectName(name))){
   announce('A different project already has that name. Please choose another.');
   return;
  }
  p.title=name.trim();for(const v of p.variants||[])v.title=p.title;
  p.modified=new Date().toISOString();
  await dbSave(p);
  if(state.projectId===id){state.title=p.title;markDirty();render();}
  await renderProjects();
  announce(`Renamed project to “${p.title}”.`,4600,'success');
  if(state.projectId===id)v68SavedTitle=canonicalProjectName(p.title);
 }finally{v68Replacing=false;v68ScheduleAutoSave();}
}
async function deleteSaved(id){
 if(v68Replacing)return false;
 v68Replacing=true;
 v68CancelAutoTimer();
 try{
  if(v68ActiveSave)await v68ActiveSave;
  if(await v56Decision('Delete Project?','Delete this project and all its revisions? This cannot be undone.','Delete Project')!=='confirm')return;
  await dbDelete(id);
  try{v74r3SetAutoPreference(id,false);}catch(e){console.warn(e);}
  if(state.projectId===id){
   v68ResetAutoSave();
   state.projectId=null;
   state.dirty=true;
   updateSaveStatus();
   persist();
  }
  v93RememberDropLayout('projects',id);
  await renderProjects();
  announce('Project deleted.',4600,'success');
  return true;
 }finally{v68Replacing=false;v68ScheduleAutoSave();}
}
async function openProjectFile(file){
 const p=v68ValidateProject(await readJsonFile(file));
 const all=new Map([...(state.official||[]),...(p.official||[]),...(p.custom||[]),...Object.values(p.overrides||{}),...Object.values(p.scriptRoles||{})].map(r=>[r.id,r]));
 for(const travellers of [true,false]){
  const group=p.selected.map(id=>all.get(id)).filter(r=>travellers?r?.team==='traveller':r8IsFL(r?.team));
  if(group.length<=(travellers?R81_TRAVELLER_MAX:R8_FL_MAX))continue;
  const keep=await chooseImportLimit(group,travellers);
  if(!keep)return false;
  const dropped=new Set(group.filter(r=>!keep.has(r.id)).map(r=>r.id));
  p.selected=p.selected.filter(id=>!dropped.has(id));
  for(const id of dropped){
   if(p.scriptRoles)delete p.scriptRoles[id];
   if(p.decorPositions)delete p.decorPositions[id];
  }
  if(p.nightOverrides)for(const k of ['firstNight','otherNight'])if(Array.isArray(p.nightOverrides[k]))p.nightOverrides[k]=p.nightOverrides[k].filter(id=>!dropped.has(id));
 }
 return v68ReplaceProject('importing this project file',async()=>{
  v68ResetAutoSave();
  restoreProjectObj({...p,id:null});if(r81Travellers().length&&state.backEnabled.travellers&&!state.backZones.includes('travellers')){if(r81PlaceTraveller(state.backZones,true))render();}
  state.projectId=null;
  markDirty();
  if(!persist())throw Error('Browser storage is full or unavailable. Export your current project and free space first.');
  announce('Project file successfully imported.',4600,'success');
  return true;
 });
}
function exportProjectFile(){v99FlushTitleLayout();downloadFile(fileBase()+'.sss-project.json',JSON.stringify(projectPayload(),null,2));announce('Editable project file exported.');}
function cleanRoleForExport(r){const result={id:r.id,name:r.name,team:r.team,ability:r.ability||'',edition:r.edition||'homebrew'};for(const k of ['image','firstNight','otherNight','firstNightReminder','otherNightReminder','reminders','remindersGlobal','setup','special','jinxes'])if(r[k]!==undefined&&r[k]!==null&&!((k==='firstNight'||k==='otherNight')&&(r.sssNightUnresolved?.includes(k)||(r.sssNightConfirmed===false&&!Array.isArray(r.sssNightUnresolved)&&!r[k]))))result[k]=r[k];return result;}
function exportBotc(){
 const meta={id:'_meta',name:state.title||'Untitled Script',...(state.author?{author:state.author}:{}),firstNight:nightEntries('firstNight').map(x=>x.id),otherNight:nightEntries('otherNight').map(x=>x.id)};
 const custom=selectedRoles().filter(isCustom);
 if(custom.length)meta.sssCharacterOrigins=Object.fromEntries(custom.map(r=>[r.id,r.creationKind==='modified'&&officialSource(r)?officialSource(r):null]));
 const out=[meta,...selectedRoles().map(r=>isCustom(r)?cleanRoleForExport(r):r.id)];
 downloadFile(fileBase()+'.json',JSON.stringify(out,null,2));
 announce('BOTC-compatible JSON exported.');
}
// V6.8 BOTC import: stage validated records, obtain consent, then commit once.
let v68ImportBusy=false,v68ImportChoice=null,v68ImportReviewIds=[],v68CompletionQueue=[],v68ImportAbort=null;
const v68String=x=>typeof x==='string'&&x.trim();
const v68RoleId=x=>typeof x==='string'&&x.trim()===x&&x.length>0&&x.length<=200&&!['__proto__','constructor','prototype','_meta','dusk','dawn','minioninfo','demoninfo'].includes(x);
// R3: separate official identity from local version ID. Never infer from name alone.
function v74r3ImportOrigin(raw,meta,official){
 const origins=meta?.sssCharacterOrigins;
 if(origins&&typeof origins==='object'&&!Array.isArray(origins)&&Object.hasOwn(origins,raw.id)){
  const base=typeof origins[raw.id]==='string'&&official.find(r=>r.id===origins[raw.id]);return base?{base,legacy:false}:null;
 }
 const direct=official.find(r=>r.id===raw.id);if(direct)return {base:direct,legacy:false};
 const local=state.custom.find(r=>r.id===raw.id&&r.creationKind==='modified'&&officialSource(r));
 if(local){const base=official.find(r=>r.id===officialSource(local));if(base)return {base,legacy:false};}
 // Older SSS exports use script/mod IDs and official artwork. Require both the
 // original name/team and additional provenance evidence, and let the user opt out.
 if(!/^(script|mod)[a-z0-9]+$/i.test(raw.id||''))return null;
 const matches=official.filter(r=>canonicalProjectName(r.name)===canonicalProjectName(raw.name)&&r.team===raw.team&&(raw.ability===r.ability||raw.image===roleIcon(r)));
 return matches.length===1?{base:matches[0],legacy:true}:null;
}
function v74r3OfficialVersion(base,nights){const out={...structuredClone(base),image:roleIcon(base)||''};for(const k of ['firstNight','otherNight']){out[k]=Object.hasOwn(base,k)?Math.max(0,Number(base[k])||0):Math.max(0,(nights[k]||[]).indexOf(base.id)+1);out[k+'Reminder']=base[k+'Reminder']||'';}return out;}
function v74r3CompareVersion(record,plan){
 const raw=record.raw,base=record.officialCandidate.base,original=v74r3OfficialVersion(base,plan.nights||state.nights),role={...structuredClone(original)};
 for(const k of ['name','ability','firstNightReminder','otherNightReminder'])if(typeof raw[k]==='string'&&(k!=='name'&&k!=='ability'||raw[k].trim()))role[k]=raw[k];
 if(CATEGORIES.includes(raw.team))role.team=raw.team;if(typeof raw.setup==='boolean')role.setup=raw.setup;
 for(const k of ['reminders','remindersGlobal','special','jinxes'])if(Array.isArray(raw[k]))role[k]=structuredClone(raw[k]);
 if(raw.image!==undefined){const image=Array.isArray(raw.image)?raw.image.find(validIcon):raw.image;if(validIcon(image))role.image=image;else if(raw.image===''||raw.image===null)role.image='';}
 for(const k of ['firstNight','otherNight'])if(typeof raw[k]==='number'&&Number.isFinite(raw[k])&&raw[k]>=0)role[k]=raw[k];
 // Check the supplied physical list too: order can differ with unchanged numeric fields.
 const originId=id=>plan.records.find(x=>x.id===id)?.officialCandidate?.base.id||id;
 const moves={};for(const k of ['firstNight','otherNight']){
  const list=plan.meta[k],normal=(plan.nights||state.nights)[k]||[],index=Array.isArray(list)?list.indexOf(record.id):-1;
  const shared=Array.isArray(list)?list.map(originId).filter(id=>normal.includes(id)):[],expected=normal.filter(id=>shared.includes(id));
  const at=shared.indexOf(base.id),before=shared.slice(0,at).filter(id=>expected.indexOf(id)>expected.indexOf(base.id)),after=shared.slice(at+1).filter(id=>expected.indexOf(id)<expected.indexOf(base.id));
  const explicit=typeof raw[k]==='number'&&Number.isFinite(raw[k])&&raw[k]>=0;
  if(Array.isArray(list)&&list.includes('dusk')&&list.includes('dawn')&&!explicit){
   if(index<0)role[k]=0;else if(!original[k]||before.length||after.length){
    const pos=id=>{
     const rec=plan.records.find(x=>x.id===id);
     const v=rec?.raw?.[k];
     return typeof v==='number'&&v>0?v:normal.indexOf(originId(id))+1;
    };
    const prev=pos(list[index-1]),next=pos(list[index+1]);
    role[k]=prev>0&&next>prev?(prev+next)/2:Math.max(.5,prev+.5);
   }
  }
  moves[k]=role[k]!==original[k]||index>=0&&(before.length>0||after.length>0);
 }
 const fields=['name','team','ability','image','setup','firstNightReminder','otherNightReminder','reminders','remindersGlobal','special','jinxes'];const val=(r,k)=>JSON.stringify(r[k]??(['reminders','remindersGlobal','special','jinxes'].includes(k)?[]:k==='setup'?false:''));
 const diffs=fields.filter(k=>val(original,k)!==val(role,k));for(const k of ['firstNight','otherNight'])if(moves[k])diffs.push(k);
 return {record,base,original,role,diffs,moves,legacy:record.officialCandidate.legacy};
}
// V7.4 R4 — shared, staged character-version review. Nothing is written by this UI.
const v74r4Labels={name:'Name',team:'Character Type',ability:'Ability Text',image:'Artwork',setup:'Setup',firstNight:'First Night',otherNight:'Other Nights',firstNightReminder:'First Night Instructions',otherNightReminder:'Other Nights Instructions',reminders:'Reminder Tokens',remindersGlobal:'Global Reminders',special:'Special',jinxes:'Jinxes'};
function v74r4FieldValue(r,k){
 if(k==='image'){const src=Array.isArray(r.image)?r.image[0]:r.image;return validIcon(src)?`<img class="v74r4-field-art" src="${safe(src)}" alt="Character artwork">`:'No artwork';}
 if(k==='team')return safe(LABELS[r.team]||r.team);
 if(k==='firstNight'||k==='otherNight'){
  if(r.sssNightUnresolved?.includes(k)||(!Object.hasOwn(r,k)&&r.sssNightConfirmed===false))return 'Position needs review';
  const n=Number(r[k])||0;return n>0?`<span>Position</span><strong class="v74r4-position">${safe(String(Number(n.toPrecision(12))))}</strong>`:'Does not wake';
 }
 const v=r[k];return safe(Array.isArray(v)?v.map(x=>typeof x==='object'?JSON.stringify(x):x).join(', ')||'—':typeof v==='boolean'?(v?'Yes':'No'):v||'—');
}
function v74r4HomebrewFields(role,target){
 const a=v71ConflictFields(role),b=v71ConflictFields(target),keys=['team','ability','image','firstNight','otherNight','firstNightReminder','otherNightReminder','reminders','setup','remindersGlobal'];
 const fields=keys.filter((k,i)=>a[i][1]!==b[i][1]);for(const k of ['special','jinxes'])if(JSON.stringify(role[k]||[])!==JSON.stringify(target[k]||[]))fields.push(k);if(role.name!==target.name)fields.unshift('name');return fields;
}
function v74r4ReviewVersions(items,kind,{afterImport=false}={}){return new Promise(resolve=>{
 if(!items.length){resolve([]);return;}
 const official=kind==='official',right=official?'Official':'My Creations',total=items.length,choices=items.map(()=>null),indices=items.map(()=>0),updates=items.map(()=>false);let step=0,ended=false;
 const root=document.createElement('div');root.className='modal-backdrop';root.id=official?'v74r3-official-conflict':'v71-conflict';
 root.innerHTML=`<div class="modal panel v74r4-review" role="dialog" aria-modal="true" aria-labelledby="v74r4-review-title"><h2 id="v74r4-review-title">${official?'Modified Official Character'+(total===1?'':'s')+' Detected':'Compare Homebrew versions'}</h2><div class="v74r4-progress-head"><span data-review-step></span><span data-review-count></span></div><div class="v6-progress v74r4-progress" aria-hidden="true"></div><div class="v74r6-review-viewport"><div class="v74r4-review-content"></div></div><div class="v74r4-nav"><strong class="v74r6-instruction">Select the version to use</strong><button type="button" class="button outline" data-review-back>Back</button><button type="button" class="button primary" data-review-next>Next ›</button></div>${total>1?`<div class="v74r4-bulk"><button type="button" class="button outline" data-review-all="json">Use all JSON versions</button><button type="button" class="button outline" data-review-all="local">Use all ${official?'OFFICIAL':right} versions</button></div>`:''}<div class="v74r4-footer"><button type="button" class="button outline" data-review-cancel>${afterImport?'Cancel Review':'Cancel Import'}</button><span data-review-complete role="status"></span><button type="button" class="button primary" data-review-save hidden>Save and Close</button></div></div>`;
 const q=sel=>root.querySelector(sel),host=q('.v74r4-review-content'),viewport=q('.v74r6-review-viewport'),modal=q('.v74r4-review');let movement=null;
 function clearMovement(){if(!movement)return;const t=movement;movement=null;t.animations.forEach(a=>a.cancel());t.previous.remove();host.classList.remove('v74r6-moving');}
 function moveTo(next,focus=true){
  if(next===step){draw(focus);return;}
  clearMovement();
  const dir=Math.sign(next-step),previous=host.cloneNode(true),oldScroll=host.scrollTop;
  step=next;
  draw(focus);
  host.scrollTop=0;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||!host.animate)return;
  previous.classList.add('v74r6-outgoing');
  previous.inert=true;
  previous.setAttribute('aria-hidden','true');
  previous.querySelectorAll('*').forEach(n=>{
   for(const a of [...n.attributes])if(a.name==='id'||a.name==='name'||a.name.startsWith('data-'))n.removeAttribute(a.name);
  });
  host.parentElement.insertBefore(previous,host);
  previous.scrollTop=oldScroll;
  host.classList.add('v74r6-moving');
  const timing={duration:StudioMotion.slideMs,easing:'cubic-bezier(0.4,0,0.2,1)',fill:'both'};
  const animations=[previous.animate([{transform:'translateX(0)',opacity:1},{transform:`translateX(${-dir*40}%)`,opacity:0}],timing),host.animate([{transform:`translateX(${dir*40}%)`,opacity:0},{transform:'translateX(0)',opacity:1}],timing)];
  const t={previous,animations};
  movement=t;
  Promise.all(animations.map(a=>a.finished)).then(()=>{if(movement===t)clearMovement();}).catch(()=>{});
 }
 function refresh(){
  const count=choices.filter(Boolean).length; q('[data-review-step]').textContent=`CHARACTER ${step+1} OF ${total}`;q('[data-review-count]').textContent=`${count} of ${total} reviewed`;
  q('.v74r4-progress').innerHTML=items.map((_,i)=>`<i class="${i===step||choices[i]?'active':''}"></i>`).join('');
  for(const card of host.querySelectorAll('[data-review-choice]')){const selected=choices[step]===card.dataset.reviewChoice;card.setAttribute('aria-pressed',String(selected));card.classList.toggle('v71-selected',selected);}
  q('[data-review-back]').style.visibility=total>1&&step>0?'visible':'hidden';q('[data-review-next]').style.visibility=step<total-1&&choices[step]?'visible':'hidden';q('[data-review-next]').disabled=!choices[step]||step===total-1;
  q('[data-review-save]').hidden=count!==total;q('[data-review-complete]').textContent=count===total?'All versions selected.':'';
  const update=q('[data-review-update-wrap]');if(update)update.hidden=choices[step]!=='json';const cb=q('[data-review-update]');if(cb)cb.checked=updates[step];
 }
 function draw(focus=false){
  const item=items[step],role=item.role,target=official?item.original:item.candidates[indices[step]],fields=official?item.diffs:v74r4HomebrewFields(role,target);
  const summary=fields.length?fields.every(k=>['firstNight','otherNight','firstNightReminder','otherNightReminder'].includes(k))?'Night Order modified':fields.length+' difference'+(fields.length===1?'':'s')+' detected':'Matching definition';
  const candidateSelector=!official&&item.candidates.length>1?`<label class="v74r4-candidate">My Creations version <select data-review-candidate>${item.candidates.map((r,i)=>`<option value="${i}" ${indices[step]===i?'selected':''}>${safe(r.name)} · version ${i+1} · ${safe(String(r.ability||'').slice(0,65))}</option>`).join('')}</select></label>`:'';
  const card=(r,key,title)=>`<button type="button" class="v74r4-version-card" data-review-choice="${key}" aria-pressed="false"><span class="v74r4-card-head"><strong>${title}</strong><span class="v74r4-selection-tick" aria-hidden="true">✓</span></span>${fields.map(k=>`<span class="v74r4-diff"><span class="v74r4-field-label">${v74r4Labels[k]}</span><span class="v74r4-value ${k==='firstNight'||k==='otherNight'?'v74r4-night-value':''}">${v74r4FieldValue(r,k)}${official&&key==='json'&&item.moves[k]&&item.original[k]===item.role[k]?' <small>Relative order changed</small>':''}</span></span>`).join('')||'<span class="v74r4-diff">No differing fields</span>'}</button>`;
  host.innerHTML=`<div class="v74r4-character-head"><div class="v74r4-character-identity">${icon(role)}<div><h3>${safe(role.name)}</h3><span>${safe(summary)}</span></div></div></div>${candidateSelector}<div class="v74r4-cards">${card(role,'json','JSON version')}${card(target,'local',right+' version')}</div>${official&&item.legacy?'<div class="v74r4-legacy"><small>Older export: if this is a separate homebrew, keep it separate.</small><button type="button" class="button outline" data-review-choice="homebrew" aria-pressed="false">Keep as Separate Homebrew</button></div>':''}${!official?'<div class="v74r4-update-slot"><label data-review-update-wrap hidden><input type="checkbox" data-review-update> Also update My Creations <small>(replaces the saved version; existing projects stay unchanged)</small></label></div>':''}`;
  host.querySelectorAll('[data-review-choice]').forEach(card=>card.onclick=()=>{const key=card.dataset.reviewChoice;if(choices[step]!==key)updates[step]=false;choices[step]=key;refresh();});
  const sel=q('[data-review-candidate]');if(sel)sel.onchange=()=>{indices[step]=Number(sel.value);choices[step]=null;updates[step]=false;draw();q('[data-review-candidate]')?.focus();};
  const cb=q('[data-review-update]');if(cb)cb.onchange=()=>{updates[step]=cb.checked;};refresh();if(focus)q('[data-review-choice="json"]')?.focus({preventScroll:true});
 }
 function fitReview(){
  if(ended||!root.isConnected||root.hidden)return;
  clearMovement();
  const oldStep=step,oldIndices=indices.slice(),oldScroll=host.scrollTop,focused=document.activeElement,focusInside=host.contains(focused),focusChoice=focused?.dataset?.reviewChoice,focusCandidate=focused?.hasAttribute?.('data-review-candidate'),focusUpdate=focused?.hasAttribute?.('data-review-update');
  modal.classList.add('v74r7-measuring');
  viewport.style.height='';
  let max=0;
  for(let i=0;i<total;i++){
   step=i;
   const count=official?1:items[i].candidates.length;
   for(let j=0;j<count;j++){
    indices[i]=j;
    draw();
    max=Math.max(max,host.scrollHeight,host.offsetHeight);
   }
  }
  step=oldStep;
  indices.splice(0,total,...oldIndices);
  draw();
  const chrome=modal.offsetHeight-host.offsetHeight;
  modal.classList.remove('v74r7-measuring');
  const cap=Math.max(70,Math.floor(parseFloat(getComputedStyle(modal).maxHeight)-chrome-3));
  viewport.style.height=Math.ceil(Math.min(max+3,cap))+'px';
  host.scrollTop=oldScroll;
  if(focusInside){
   const el=focusChoice?q(`[data-review-choice="${focusChoice}"]`):focusCandidate?q('[data-review-candidate]'):focusUpdate?q('[data-review-update]'):null;
   el?.focus({preventScroll:true});
  }
 }
 let resizeFrame=0;const refit=()=>{cancelAnimationFrame(resizeFrame);resizeFrame=requestAnimationFrame(fitReview);};
 function end(result){if(ended)return;ended=true;clearMovement();cancelAnimationFrame(resizeFrame);window.removeEventListener('resize',refit);observer.disconnect();document.removeEventListener('keydown',key,true);root.hidden=true;root.remove();resolve(result);}
 const key=e=>{
  if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();end(null);}else if(e.key==='Tab'){
   const list=[...root.querySelectorAll('button:not([disabled]),select,input')].filter(el=>!el.closest('[hidden]')&&el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden');
   const i=list.indexOf(document.activeElement);
   if(e.shiftKey&&i<=0||!e.shiftKey&&i===list.length-1){e.preventDefault();list[e.shiftKey?list.length-1:0]?.focus();}
  }
 };
 const observer=new MutationObserver(()=>{if(root.hidden)end(null);});observer.observe(root,{attributes:true,attributeFilter:['hidden']});document.body.append(root);document.addEventListener('keydown',key,true);
 q('[data-review-back]').onclick=()=>{if(step>0)moveTo(step-1);};q('[data-review-next]').onclick=()=>{if(choices[step]&&step<total-1)moveTo(step+1);};
 root.querySelectorAll('[data-review-all]').forEach(btn=>btn.onclick=()=>{choices.fill(btn.dataset.reviewAll);updates.fill(false);moveTo(total-1,false);q('[data-review-save]').focus({preventScroll:true});});
 q('[data-review-cancel]').onclick=()=>end(null);q('[data-review-save]').onclick=()=>{
  if(choices.every(Boolean))end(items.map((item,i)=>official?(choices[i]==='local'?'official':choices[i]):{choice:choices[i]==='local'?'saved':updates[i]?'update':'json',target:structuredClone(item.candidates[indices[i]])}));
 };fitReview();draw(true);window.addEventListener('resize',refit);document.fonts?.ready.then(()=>{if(!ended)refit();});
 });}
function v74r3ChooseOfficialVersions(items){return v74r4ReviewVersions(items,'official');}
async function v74r3ResolveOfficialImports(plan){
 const all=plan.records.filter(r=>r.officialCandidate).map(r=>v74r3CompareVersion(r,plan)),changed=all.filter(x=>x.diffs.length||x.legacy),decisions=changed.length?await v74r3ChooseOfficialVersions(changed):[];if(decisions===null)return false;
 const occupied=new Set([...plan.official,...state.custom].map(r=>r.id));for(const r of plan.records)if(!r.officialCandidate)occupied.add(r.id);
 for(const x of all){const r=x.record,choice=changed.includes(x)?decisions[changed.indexOf(x)]:'official';
  if(choice==='homebrew'){r.external=true;r.role={id:r.id,name:r.raw.name,team:r.raw.team,ability:r.raw.ability};continue;}
  if(choice==='official'){r.role=x.base;r.restoreOfficial=x.moves;continue;}
  const role={...x.role,id:r.id,edition:'homebrew',creationKind:'modified',sourceOfficialId:x.base.id,librarySaved:false,sssNightConfirmed:true,sssNightUnresolved:[]};delete role.sssHealth;
  const exact=state.custom.find(c=>c.creationKind==='modified'&&officialSource(c)===x.base.id&&v68SameCreation({...c,image:roleIcon(c),firstNight:nightValueFor(c,'firstNight'),otherNight:nightValueFor(c,'otherNight')},role)&&c.sssNightConfirmed!==false);
  if(exact&&!plan.records.some(y=>y!==r&&y.id===exact.id)){r.role=structuredClone(exact);continue;}
  if(occupied.has(role.id)){do{role.id=uniqueCharacterId('script');}while(occupied.has(role.id));}occupied.add(role.id);r.role=role;
 }
 return true;
}
function v68ImportRecords(data,official=state.official){
 if(!Array.isArray(data))throw Error('BOTC script JSON must be a list of character IDs or definitions. Choose the JSON File import option.');
 const records=[],issues=[],unresolved=[],rules=[],seen=new Set(),known=new Map([...state.custom,...official].map(r=>[r.id,r]));let meta=data.find(item=>item&&typeof item==='object'&&!Array.isArray(item)&&item.id==='_meta')||{};
 for(const [i,item] of data.entries()){
  const id=typeof item==='string'?item:item?.id;
  if(id==='_meta'){if(item&&typeof item==='object'&&!Array.isArray(item)){meta=item;}else issues.push('Metadata: expected an object.');continue;}
  if(!v68RoleId(id)){issues.push(`Record ${i+1}: missing or invalid character ID.`);continue;}
  if(seen.has(id)){issues.push(`${id}: duplicate record ignored (first definition retained).`);continue;}seen.add(id);
  if(item?.team==='special_rule'){
   const local=v=>typeof v==='string'?v.trim():v&&typeof v==='object'?(typeof v.en==='string'&&v.en.trim()?v.en:Object.values(v).find(x=>typeof x==='string'&&x.trim())||'').replace(/[\s\u2800]+$/u,'').trim():'';
   const title=local(item.title),text=local(item.content).replace(/[\s\u2800]+$/u,'');
   if(title&&text)rules.push({id:id.startsWith('rule_')?id:'rule_'+id,title,text,border:'none',background:'basic',alignment:'left',x:0,y:0,w:0,scale:1});else issues.push(`${id}: Custom Rule missing title or content.`);
   continue;
  }
  const base=known.get(id);
  const definition=item&&typeof item==='object'&&['name','team','ability'].some(k=>Object.hasOwn(item,k));
  if(definition){
   const name=v68String(item.name),origin=v74r3ImportOrigin(item,meta,official);
   if(origin){records.push({id,raw:item,role:origin.base,officialCandidate:origin,external:false});continue;}
   if(!name||!v68String(item.ability)||!CATEGORIES.includes(item.team)){unresolved.push({id,raw:item});continue;}
   records.push({id,raw:item,external:true,role:{id,name,team:item.team,ability:item.ability.trim()}});
  }else if(base){records.push({id,role:base,external:false});}
  else {records.push({id,unknown:true});unresolved.push({id,raw:item});}
 }
 return {records,issues,unresolved,rules,meta,official};
}
async function v68RefreshImportLibrary(data,plan){
 if(!plan.unresolved.length&&(state.fullData||!plan.records.some(r=>r.external)))return plan;
 const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),4000);
 try{
  const [r,n]=await Promise.all([fetch(ROLE_SOURCE,{signal:ctl.signal,credentials:'omit'}),fetch(NIGHT_SOURCE,{signal:ctl.signal,credentials:'omit'})]);
  if(!r.ok||!n.ok)return plan;
  const official=normalizeOfficial(await r.json()),nights=normalizeNight(await n.json());
  return {...v68ImportRecords(data,official),nights};
 }catch(e){return plan;}finally{clearTimeout(timer);}
}
let v70ImportSession=null,v70OfferTimer=null,v70FinishTimer=null,v70CountdownFrame=null;
function v70CloseNotice(yes){
 const n=activeNotice;
 if(!n)return;
 clearTimeout(noticeTimeout);
 cancelAnimationFrame(v70CountdownFrame);
 const t=$('toast');
 activeNotice=null;
 v71Closing=true;
 $('toast-dismiss').disabled=true;
 $('v70-toast-no').disabled=true;
 const finish=()=>{
  t.classList.remove('show');
  t.getAnimations().filter(a=>a.id==='v71-notice').forEach(a=>a.cancel());
  $('v70-toast-no').hidden=true;
  $('v70-toast-progress').hidden=true;
  v71Closing=false;
  n.onClose?.();
  showNextNotice();
 };
 const exit=v71Animate(t,false);
 if(exit)v71CloseTimer=setTimeout(finish,exit);else{t.classList.remove('show');v71Closing=false;}
 if(yes&&n.action&&(!n.valid||n.valid()))n.action();
 if(!exit){n.onClose?.();}
 if(!exit){
  if(!activeNotice){
   $('v70-toast-no').hidden=true;
   $('v70-toast-progress').hidden=true;
  }
  showNextNotice();
 }
}
function v70StartCountdown(){
 const n=activeNotice,bar=$('v70-toast-progress'),toast=$('toast');
 let remaining=n.remaining??n.duration,previous=performance.now();
 bar.style.width=Math.min(100,remaining/n.duration*100)+'%';
 function tick(now){
  if(activeNotice!==n)return;
  if(!toast.matches(':hover')&&!toast.contains(document.activeElement)&&getComputedStyle(toast).visibility!=='hidden')remaining-=now-previous;
  previous=now;
  n.remaining=remaining;
  bar.style.width=Math.max(0,remaining/n.duration*100)+'%';
  if(remaining<=0)v70CloseNotice(false);else v70CountdownFrame=requestAnimationFrame(tick);
 }
 v70CountdownFrame=requestAnimationFrame(tick);
}

function v70InvalidateImportOffer(){clearTimeout(v70OfferTimer);clearTimeout(v70FinishTimer);v70ImportSession=null;for(let i=noticeQueue.length-1;i>=0;i--)if(noticeQueue[i].importSession)noticeQueue.splice(i,1);if(activeNotice?.importSession)v70CloseNotice(false);}
function v70Eligible(session){return session===v70ImportSession&&session.identity===state.scriptRoles&&state.view==='builder'?[...session.ids].map(id=>state.selected.includes(id)&&!session.skipOffer?.has(id)?state.scriptRoles[id]:null).filter(r=>r&&isCustom(r)&&!isSavedCharacterVersion(r)):[];}
function v72SavedMessage(names){const joined=names.length<2?names[0]:names.slice(0,-1).join(', ')+' and '+names.at(-1);return joined.length<=85?`${joined} ${names.length===1?'has':'have'} been saved to My Creations.`:`${names.length} homebrew character${names.length===1?' has':'s have'} been saved to My Creations.`;}
function v70SaveImported(session){const list=v70Eligible(session);if(!list.length)return;const before=structuredClone(state.custom),snap=structuredClone(state.scriptRoles),beforeSelected=[...state.selected],beforeNights=structuredClone(state.nightOverrides);const names=[];for(const r of list){const exact=state.custom.find(c=>v68SameCreation(c,r)&&JSON.stringify(c.sssHealth??null)===JSON.stringify(r.sssHealth??null)&&JSON.stringify(c.sssNightUnresolved??[])===JSON.stringify(r.sssNightUnresolved??[])&&JSON.stringify(c.sssArtwork??null)===JSON.stringify(r.sssArtwork??null)&&(c.sssNightConfirmed!==false)===(r.sssNightConfirmed!==false));if(exact&&exact.id===r.id)continue; // an identical record under another ID can be reused without overwriting
 if(exact&&!state.selected.includes(exact.id)){
  const old=r.id,id=exact.id;
  state.selected=state.selected.map(x=>x===old?id:x);
  state.scriptRoles[id]={...structuredClone(exact)};
  delete state.scriptRoles[old];
  if(state.nightOverrides)for(const k of ['firstNight','otherNight'])if(Array.isArray(state.nightOverrides[k]))state.nightOverrides[k]=state.nightOverrides[k].map(x=>x===old?id:x);
  continue;
 }
 let id=r.id;if(state.custom.some(c=>c.id===id)){id=uniqueCharacterId('imported');state.selected=state.selected.map(x=>x===r.id?id:x);delete state.scriptRoles[r.id];if(state.nightOverrides)for(const k of ['firstNight','otherNight'])if(Array.isArray(state.nightOverrides[k]))state.nightOverrides[k]=state.nightOverrides[k].map(x=>x===r.id?id:x);}
 const saved={...structuredClone(r),id,librarySaved:true};state.custom.push(saved);state.scriptRoles[id]={...saved};names.push(saved.name);}
 if(!persist()){state.custom=before;state.scriptRoles=snap;state.selected=beforeSelected;state.nightOverrides=beforeNights;render();announce('Could not save imported homebrews to My Creations.',4600,'error');return;}markDirty();render();announce(names.length?v72SavedMessage(names):'Imported homebrews already saved in My Creations.',1500,'success');}
function v70FinishImportWhenReady(){
 const session=v70ImportSession;
 if(!session||session.finished)return;
 clearTimeout(v70FinishTimer);
 v70FinishTimer=setTimeout(async()=>{
  if(session!==v70ImportSession)return;
  if(state.view!=='builder'||session.identity!==state.scriptRoles)return;
  if(v68ImportBusy||v68Replacing||v68CompletionQueue.length||$('custom-view').classList.contains('character-modal-open')||document.querySelector('.modal-backdrop:not([hidden])')||$('custom-view').classList.contains('v68-workshop-closing')){v70FinishImportWhenReady();return;}
  if(session.resolving)return;
  session.resolving=true;
  try{
   await v71ResolveImportConflicts(session);
   v72CommitPendingUpdates(session);
  }catch(e){
   announce('Could not resolve imported character: '+e.message,3000,'error');
  }finally{session.resolving=false;}
  if(session!==v70ImportSession)return;
  session.finished=true;
  const incomplete=[...session.ids].some(id=>state.selected.includes(id)&&v69Needs(byId(id)));
  const partial=session.missing||session.otherIssues;
  const msg=partial?`JSON partially imported — ${state.selected.length} characters. Some entries need review.`:incomplete?`JSON imported — ${state.selected.length} characters. Some homebrew details need review.`:session.excluded?`JSON imported — ${state.selected.length} characters. ${session.excluded} homebrew excluded by choice.`:'JSON file successfully imported.';
  noticeQueue.push({msg,duration:partial||incomplete?V71_NOTICE.medium:V71_NOTICE.short,kind:partial||incomplete?'warning':'success',importSession:session,onClose:()=>{
   if(!v70Eligible(session).length)return;
   v70OfferTimer=setTimeout(()=>v70ShowImportOffer(session),1000);
  }});
  showNextNotice();
 },150);
}
function v70ShowImportOffer(session){
 if(!v70Eligible(session).length)return;
 if(v68ImportBusy||v68Replacing||document.querySelector('.modal-backdrop:not([hidden])')||$('custom-view').classList.contains('character-modal-open')||$('custom-view').classList.contains('v68-workshop-closing')){
  v70OfferTimer=setTimeout(()=>v70ShowImportOffer(session),150);
  return;
 }
 noticeQueue.push({msg:'Add imported homebrews to My Creations?',kind:'info',optIn:true,label:'Yes',duration:V71_NOTICE.long,importSession:session,action:()=>{v70SaveImported(session);}});
 showNextNotice();
}
let v72CompareBeforeReview=false;
let v69CompleteNow=false,v69ImportTotal=0,v69ImportCurrent=0,v69RecoveryRecords=[],v69Recovering=false;
function v69GeneralReady(role){return !!(role?.name?.trim()&&role?.ability?.trim()&&CATEGORIES.includes(role.team)&&(!role.setup||/\[[^\[\]]+\]\s*$/.test(role.ability)));}
function v69Needs(role){return !v69GeneralReady(role)||!role?.image||role.sssNightConfirmed===false;}
function v68ChooseHomebrew(records,transfer,officialCount){
 v69CompleteNow=false;v72CompareBeforeReview=false;if(!records.length)return Promise.resolve(new Set());
 const root=$('v68-import-select-list');root.replaceChildren();
 const ready=(label,ok,fail)=>`<div class="v69-readiness"><span>${label}</span><span class="${ok?'v69-ready':'v69-attention'}">${ok?'✓ Ready':fail}</span></div>`;
 records.forEach((r,i)=>{const role=transfer.mapped.get(r.id),row=document.createElement('div');row.className='v69-import-row';const needs=[!v69GeneralReady(role)?'General needs review':'',!role.image?'Artwork missing':'',role.sssNightConfirmed===false?'Night Order needs review':''].filter(Boolean);
 row.innerHTML=`<div class="v69-import-row-head"><input type="checkbox" checked value="${i}" aria-label="Include ${safe(role.name)}"><details ${i===0?'open':''}><summary><span><strong>${safe(role.name)}</strong><small>${safe(LABELS[role.team]||role.team)}</small></span><span class="${needs.length?'v69-attention':'v69-ready'}">${safe(needs.join(' · ')||'Ready to import')}</span></summary><div class="v69-import-readiness">${ready('General',v69GeneralReady(role),'Needs review')}${ready('Artwork',!!role.image,'Missing')}${ready('Night Order',role.sssNightConfirmed!==false,'Needs review')}${BASE_TEAMS.includes(role.team)?`<div class="v69-readiness"><span>Keywords</span><span class="setting-note">${role.sssHealth?.complete?'Completed':'Survey recommended'}</span></div>`:''}${r.preflightIssues?.length?`<small class="setting-note">${r.preflightIssues.map(safe).join(' · ')}</small>`:''}</div></details></div>`;root.append(row);});
 $('v69-import-official').textContent=`${officialCount} official character${officialCount===1?'':'s'} recognised.`;
 $('v68-import-select-count').textContent=`${records.length} homebrew character${records.length===1?'':'s'} found.`;
 const sync=()=>{const boxes=[...root.querySelectorAll('input')],selected=boxes.filter(b=>b.checked),roles=selected.map(b=>transfer.mapped.get(records[Number(b.value)].id)),pending=roles.filter(v69Needs).length;v72CompareBeforeReview=roles.some(role=>!isSavedCharacterVersion(role)&&state.custom.some(c=>c.creationKind==='homebrew'&&!officialSource(c)&&canonicalProjectName(c.name)===canonicalProjectName(role.name)));const askNow=pending&&!v72CompareBeforeReview;
 $('v69-import-count').textContent=`${selected.length} of ${records.length} selected`;$('v69-import-all').textContent=selected.length===boxes.length?'Deselect All':'Select All';$('v68-import-selected').hidden=!selected.length;$('v69-import-now').hidden=!askNow;$('v68-import-selected').textContent=askNow?'Import & Complete Later':'Import Selected';$('v68-import-selected').classList.toggle('primary',!askNow);$('v68-import-selected').classList.toggle('outline',!!askNow);$('v69-import-question').textContent=v72CompareBeforeReview?'Compare saved and imported versions next.':pending?`${pending} selected character${pending===1?' needs':'s need'} your attention. Would you like to complete them now or later?`:selected.length?'All selected characters are ready to import.':'Only recognised non-homebrew characters will be imported.';};
 root.onchange=sync;$('v69-import-all').onclick=()=>{const boxes=[...root.querySelectorAll('input')],on=!boxes.every(b=>b.checked);boxes.forEach(b=>b.checked=on);sync();};sync();showModal('v68-import-select');$('v68-import-selected').focus();return new Promise(resolve=>{v68ImportChoice=resolve;});
}
function v68FinishImportChoice(mode){if(!v68ImportChoice)return;const resolve=v68ImportChoice;v68ImportChoice=null;v69CompleteNow=mode==='now';const choices=new Set([...$('v68-import-select-list').querySelectorAll('input:checked')].map(e=>Number(e.value)));$('v68-import-select').hidden=true;resolve(mode==='cancel'?null:mode==='exclude'?new Set():choices);}
function v68Progress(name,step,done,total){$('v68-import-progress-name').textContent=name;$('v68-import-progress-step').textContent=step;$('v68-import-progress-bar').max=Math.max(1,total);$('v68-import-progress-bar').value=done;return new Promise(resolve=>requestAnimationFrame(()=>resolve()));}
async function v68ImportArt(raw,signal){
 const src=Array.isArray(raw)?raw.find(v=>validIcon(v)):raw;if(!src||!validIcon(src))throw Error('no supported artwork supplied');
 let data=src;if(/^https:\/\//i.test(src)){
  const ctl=new AbortController(),abort=()=>ctl.abort(),timer=setTimeout(abort,5000);signal?.addEventListener('abort',abort,{once:true});if(signal?.aborted)abort();
  try{
   const response=await fetch(src,{signal:ctl.signal,credentials:'omit',referrerPolicy:'no-referrer'});
   if(!response.ok)throw Error('artwork download failed');
   if(Number(response.headers.get('content-length'))>2*1024*1024)throw Error('artwork exceeds 2 MB');
   const blob=await response.blob();
   data=await imageAsData(blob);
  }finally{clearTimeout(timer);signal?.removeEventListener('abort',abort);}
 }
 if(data.length>2800000)throw Error('artwork exceeds 2 MB');
 const img=new Image();img.src=data;await img.decode();if(!img.naturalWidth||!img.naturalHeight)throw Error('invalid image');return data;
}
function v68SameCreation(a,b){
 const value=(r,k)=>k==='image'?(Array.isArray(r.image)?r.image[0]||'':r.image||''):k==='setup'?!!r.setup:k==='reminders'||k==='remindersGlobal'||k==='special'||k==='jinxes'||k==='sssNightUnresolved'?(r[k]??[]):k==='firstNight'||k==='otherNight'?(Object.hasOwn(r,k)?r[k]:null):(r[k]??'');
 return ['name','team','ability','image','setup','firstNight','otherNight','firstNightReminder','otherNightReminder','reminders','remindersGlobal','special','jinxes','sourceOfficialId','sssNightUnresolved'].every(k=>JSON.stringify(value(a,k))===JSON.stringify(value(b,k)));
}
// V7.2: structured night data is authoritative; never infer from ability text.
function v70ReadNights(raw,role,meta={},id=raw.id,issues=[]){
 const unresolved=[];for(const night of ['firstNight','otherNight']){const n=raw[night],k=night+'Reminder',instr=typeof raw[k]==='string'?raw[k]:'',list=meta[night],hasList=Array.isArray(list)&&list.length>0&&list.every(x=>typeof x==='string')&&new Set(list).size===list.length,listed=hasList&&list.includes(id),completeList=hasList&&list.includes('dusk')&&list.includes('dawn');role[k]=instr;if(raw[k]!=null&&typeof raw[k]!=='string')issues.push(`${role.name}: invalid ${k} omitted.`);
 let value;if(typeof n==='number'&&Number.isFinite(n)&&n>=0)value=n;else if(n===undefined||n===null||n===''){if(listed)value=list.indexOf(id)+1;}
 const bad=value===undefined||(value===0&&listed)||(value>0&&completeList&&!listed)||(list!=null&&!hasList);
 if(bad){unresolved.push(night);delete role[night];}else role[night]=value;
 }role.sssNightUnresolved=unresolved;role.sssNightConfirmed=!unresolved.length;return role;
}
async function v68TransferHomebrew(records,choices,plan){
 const picked=records.filter((r,i)=>choices.has(i)),issues=[],details=[],creations=[],review=[],mapped=new Map(),occupied=new Set([...plan.official,...state.custom].map(r=>r.id));
 if(picked.length){v68ImportAbort=new AbortController();if(picked.some(r=>[r.raw.image].flat().some(x=>typeof x==='string'&&/^https:\/\//i.test(x)))){showModal('v68-import-progress');$('v68-import-progress-cancel').focus();}}
 let done=0,total=picked.length*4;
 try{for(const r of records){
  if(!picked.includes(r)){issues.push(`${r.role.name} (${r.id}): excluded by you.`);continue;}
  if(v68ImportAbort?.signal.aborted)return null;
  const raw=r.raw,role={...r.role,edition:'homebrew',creationKind:'homebrew',librarySaved:false,sssImportedFrom:r.id};const issueStart=issues.length;
  const needs=[];await v68Progress(role.name,'Transferring character name and ability…',done++,total);
  await v68Progress(role.name,'Importing character type…',done++,total);
  if(typeof raw.setup==='boolean')role.setup=raw.setup;else if(raw.setup!=null)issues.push(`${role.name}: invalid setup field omitted.`);else role.setup=/\[[^\[\]]+\]\s*$/.test(role.ability);if(!v69GeneralReady(role)){needs.push('General');issues.push(`${role.name}: setup information needs review.`);}
  for(const k of ['reminders','remindersGlobal','special','jinxes'])if(raw[k]!=null){if(Array.isArray(raw[k])&&(k!=='reminders'||raw[k].every(x=>typeof x==='string')))role[k]=structuredClone(raw[k]);else issues.push(`${role.name}: invalid ${k} omitted.`);}
  await v68Progress(role.name,'Importing Night Order information…',done++,total);
  v70ReadNights(raw,role,plan.meta,r.id,issues);
  if(!role.sssNightConfirmed){needs.push('Night Order');issues.push(`${role.name}: Night Order needs review (missing, invalid or conflicting position information).`);}
  await v68Progress(role.name,'Retrieving character artwork…',done++,total);
  try{role.image=await v68ImportArt(raw.image,v68ImportAbort?.signal);}catch(e){role.image='';role.sssImportedArtworkMissing=true;needs.push('Artwork');issues.push(`${role.name}: artwork not retained (${e.message||'unavailable'}). Add artwork in the Workshop.`);}
  if(v68ImportAbort?.signal.aborted)return null;
  // Never copy external SSS keyword fields. Reuse the user's own creation
  // only when its supplied content matches; conflicts become distinct IDs.
  const exact=state.custom.find(c=>c.creationKind==='homebrew'&&!officialSource(c)&&v68SameCreation(c,role)&&(c.sssNightConfirmed!==false)===(role.sssNightConfirmed!==false));
  r.preflightIssues=issues.slice(issueStart);if(exact&&exact.creationKind==='homebrew'&&!officialSource(exact)){mapped.set(r.id,{...structuredClone(exact)});details.push(`${role.name}: reused matching My Creations character.`);if(v69Needs(exact))review.push(exact.id);continue;}
  let id=r.id;if(occupied.has(id)||state.custom.some(c=>c.name.trim().toLowerCase()===role.name.toLowerCase())){do{id=uniqueCharacterId('imported');}while(occupied.has(id));details.push(`${role.name}: kept as a separate creation; existing character not overwritten.`);}
  occupied.add(id);role.id=id;delete role.sssHealth;creations.push(role);mapped.set(r.id,role);if(v69Needs(role))review.push(id);
  if(BASE_TEAMS.includes(role.team)&&role.creationKind==='homebrew'){needs.push('Keyword Survey');details.push(`${role.name}: Keyword Survey not completed. Complete it manually for accurate Script Health Check results.`);}
  details.push(`${role.name}: name, ability and type transferred; ${needs.length?'review '+needs.join(', '):'all applicable supplied fields transferred'}.`);
 }
 if(picked.length){$('v68-import-progress-bar').value=total;if(v68ImportAbort?.signal.aborted)return null;}
 return {issues,details,creations,review,mapped};
 }finally{v68ImportAbort=null;$('v68-import-progress').hidden=true;}
}
function v68ShowImportReport(issues,details,review,count){
 v68ImportReviewIds=review;const root=$('v68-import-report-list');root.replaceChildren();for(const line of [...issues,...details]){const li=document.createElement('li');li.textContent=line;root.append(li);}
 $('v68-import-report-summary').textContent=`${count} characters successfully imported.`;
 $('v69-report-count').textContent=v69RecoveryRecords.length?`${v69RecoveryRecords.length} character${v69RecoveryRecords.length===1?'':'s'} could not be imported.`:'Some imported content needs attention.';
 const select=$('v69-recover-select');select.replaceChildren();v69RecoveryRecords.forEach((r,i)=>select.add(new Option(r.id,String(i))));select.hidden=v69RecoveryRecords.length<2;
 const sync=()=>{
  const raw=v69RecoveryRecords[Number(select.value||0)]?.raw;
  const fields=raw&&typeof raw==='object'&&(v68String(raw.name)||v68String(raw.ability)||CATEGORIES.includes(raw.team)||validIcon(raw.image));
  $('v69-recover-message').textContent=fields?"We've recovered some of this character's details. Would you like to review and complete them for this script?":"Know the missing character's details? You can create it now for this script.";
 };select.onchange=sync;sync();$('v69-recover-message').hidden=!v69RecoveryRecords.length;$('v69-create-character').hidden=!v69RecoveryRecords.length;
 $('v68-import-complete-now').hidden=!review.length;$('v68-import-complete-later').textContent='Close';$('v68-import-complete-later').classList.toggle('primary',!review.length&&!v69RecoveryRecords.length);$('v68-import-complete-later').classList.toggle('outline',!!review.length||!!v69RecoveryRecords.length);$('v69-create-character').classList.toggle('primary',!review.length);$('v69-create-character').classList.toggle('outline',!!review.length);$('v68-import-survey-note').hidden=!review.length;
 showModal('v68-import-report');$('v68-import-complete-later').focus();
}
async function v69RecoverCharacter(){
 const r=v69RecoveryRecords[Number($('v69-recover-select').value||0)];
 if(!r)return;
 const raw=typeof r.raw==='object'&&r.raw?r.raw:{},button=$('v69-create-character'),revision=changeRevision;
 button.disabled=true;
 let image='';
 try{if(raw.image)image=await v68ImportArt(raw.image);}catch(e){}finally{button.disabled=false;}
 if($('v68-import-report').hidden||revision!==changeRevision)return;
 $('v68-import-report').hidden=true;
 newCustomForm();
 v69Recovering=true;
 $('custom-save-button').textContent='Save';
 editor.returnView='recovery';
 $('custom-name').value=v68String(raw.name)||'';
 $('custom-team').value=CATEGORIES.includes(raw.team)?raw.team:'';
 $('custom-ability').value=v68String(raw.ability)||'';
 const role={name:$('custom-name').value,team:$('custom-team').value,ability:$('custom-ability').value,setup:/\[[^\[\]]+\]\s*$/.test($('custom-ability').value),sssNightConfirmed:false};
 v70ReadNights(raw,role);
 if(!v68String(raw.ability)){
  role.sssNightUnresolved=['firstNight','otherNight'];
  role.sssNightConfirmed=false;
  delete role.firstNight;
  delete role.otherNight;
 }
 for(const n of ['firstNight','otherNight'])editor.reminders[n]=role[n+'Reminder']||'';
 role.reminders=Array.isArray(raw.reminders)?raw.reminders.filter(x=>typeof x==='string'):[];
 editor.baseRole=role;
 editor.image=image;
 $('custom-setup').checked=role.setup;
 $('custom-reminders').value=role.reminders.join(', ');
 SSSWorkshop.open();
 focusInitial('custom-name','start');
}
function v69StartCompletion(ids){v68CompletionQueue=[...ids];v69ImportTotal=ids.length;v69ImportCurrent=0;v68OpenNextImported();}
function v68OpenNextImported(){
 const id=v68CompletionQueue.shift();
 if(!id){v69ImportTotal=0;v70FinishImportWhenReady();return;}
 const role=byId(id);
 if(!role){v68OpenNextImported();return;}
 v69ImportCurrent++;
 openCharacterEditor(id,'import');
 $('custom-reset').hidden=true;
 $('custom-save-button').textContent=v68CompletionQueue.length?'Save & Continue':'Save';
 $('custom-editor-heading').textContent=`Edit ${role.name}${v69ImportTotal>1?` — ${v69ImportCurrent} of ${v69ImportTotal}`:''}`;
 if(!v69GeneralReady(role))SSSWorkshop.tab('general');else if(!role.image)SSSWorkshop.tab('artwork');else if(role.sssNightConfirmed===false)SSSWorkshop.tab('night');
}
function chooseImportLimit(roles,travellers){
 const limit=travellers?R81_TRAVELLER_MAX:R8_FL_MAX;
 const label=travellers?'Travellers':'Fabled / Loric';
 if(roles.length<=limit)return Promise.resolve(new Set(roles.map(r=>r.id)));
 return new Promise(resolve=>{
  const root=document.createElement('div');root.className='modal-backdrop';root.id='r8-fl-limit-modal';root.innerHTML=`<section class="modal panel" role="dialog" aria-modal="true" aria-labelledby="r8-fl-limit-title"><h2 id="r8-fl-limit-title">Too many ${label}</h2><p>This script contains ${roles.length} ${label}. Select the ${travellers?"five":"four"} you want to keep. Unselected entries will not be imported. Cancel to keep your current project unchanged.</p><div class="r8-fl-limit-choices">${roles.map((r,i)=>`<label><input type="checkbox" data-r8-choice="${i}"> ${safe(r.name)} <small>${safe(LABELS[r.team])}</small></label>`).join('')}</div><p class="muted" data-r8-count>0 of ${limit} selected</p><div class="form-actions"><button type="button" class="button outline" data-r8-cancel>Cancel</button><button type="button" class="button primary" data-r8-confirm disabled>Import</button></div></section>`;
  const boxes=[...root.querySelectorAll('input')],confirm=root.querySelector('[data-r8-confirm]');let ended=false;
  const chosen=()=>boxes.filter(b=>b.checked);function sync(){const n=chosen().length;root.querySelector('[data-r8-count]').textContent=`${n} of ${limit} selected`;confirm.disabled=n!==limit;for(const b of boxes)b.disabled=!b.checked&&n>=limit;}
  function end(value){if(ended)return;ended=true;observer.disconnect();document.removeEventListener('keydown',key,true);root.hidden=true;root.remove();resolve(value);}
  function key(e){if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();end(null);}}
  const observer=new MutationObserver(()=>{if(root.hidden)end(null);});observer.observe(root,{attributes:true,attributeFilter:['hidden']});root.addEventListener('change',sync);root.querySelector('[data-r8-cancel]').onclick=()=>end(null);confirm.onclick=()=>{
   if(chosen().length===limit)end(new Set(chosen().map(b=>roles[Number(b.dataset.r8Choice)].id)));
  };document.addEventListener('keydown',key,true);document.body.append(root);boxes[0]?.focus();
 });
}
async function importBotc(file,mode='current',parsed=null,authorization=null){
 if(v68ImportBusy||v68Replacing)return false;v68ImportBusy=true;
 try{
  let data;try{data=parsed??await readJsonFile(file);}catch(e){throw Error('Invalid JSON. Check the file syntax or export a fresh JSON script.');}
  let plan=v68ImportRecords(data);plan=await v68RefreshImportLibrary(data,plan);if(!(await v74r3ResolveOfficialImports(plan)))return false;
  const external=plan.records.filter(r=>r.external),transfer=await v68TransferHomebrew(external,new Set(external.map((_,i)=>i)),plan);if(!transfer)return false;const choices=await v68ChooseHomebrew(external,transfer,new Set(plan.records.filter(r=>!r.external&&!r.unknown&&!isCustom(r.role)).map(r=>r.role.id)).size);if(choices===null)return false;
  let included=plan.records.filter(r=>!r.unknown&&(!r.external||choices.has(external.indexOf(r))));
  const intentionalOmissions=new Set();
  for(const travellers of [true,false]){
   const group=included.filter(r=>travellers?r.role.team==='traveller':r8IsFL(r.role.team));
   if(group.length<=(travellers?R81_TRAVELLER_MAX:R8_FL_MAX))continue;
   const keep=await chooseImportLimit(group.map(r=>({...r.role,id:r.id})),travellers);
   if(!keep)return false;
   for(const r of group)if(!keep.has(r.id)){
    intentionalOmissions.add(r.id);
    if(r.external)choices.delete(external.indexOf(r));
   }
   included=included.filter(r=>!intentionalOmissions.has(r.id));
  }
  if(new Set(included.filter(r=>BASE_TEAMS.includes(r.role.team)).map(r=>r.external?transfer.mapped.get(r.id).id:r.role.id)).size>SCRIPT_TOMD_MAX)throw Error('Maximum 29 TOMD characters.');
  for(const r of plan.unresolved)plan.issues.push(`${r.id}: Unrecognised character. Insufficient character information provided.`);
  if(!included.length&&!plan.rules.length)throw Error('No usable characters found. '+([...plan.issues,...external.filter((r,i)=>!choices.has(i)).map(r=>r.role.name+': excluded by you.')].join(' ')||'Select at least one character to import.'));
  const pickedIds=new Set(external.filter((r,i)=>choices.has(i)).map(r=>transfer.mapped.get(r.id).id));transfer.creations=transfer.creations.filter(r=>pickedIds.has(r.id));transfer.review=transfer.review.filter(id=>pickedIds.has(id));transfer.issues=external.filter((r,i)=>choices.has(i)).flatMap(r=>r.preflightIssues||[]);transfer.details=[];
  const records=included.map(r=>({source:r.id,role:r.external?transfer.mapped.get(r.id):r.role})).filter(r=>r.role);
  const reviewedVersions=await v74r4HomebrewDecisions(records.map(r=>r.role));if(reviewedVersions===null)return false;
  const meta=plan.meta,issues=[...plan.issues],details=transfer.details;const excluded=external.filter((r,i)=>!choices.has(i)&&!intentionalOmissions.has(r.id)).length;
  if(meta.name!=null&&!v68String(meta.name))issues.push('Invalid script name; used Untitled Script.');if(meta.author!=null&&typeof meta.author!=='string')issues.push('Invalid author field omitted.');
  const idMap=new Map(records.map(r=>[r.source,r.role.id])),night={};for(const k of ['firstNight','otherNight']){
   if(Array.isArray(meta[k])){
    night[k]=[...new Set(meta[k].map(id=>idMap.get(id)||(Object.hasOwn(SPECIAL_NIGHTS,id)?id:null)).filter(Boolean))];
    const restored=new Set(included.filter(r=>r.restoreOfficial?.[k]).map(r=>r.role.id));
    night[k]=night[k].filter(id=>!restored.has(id));
    const lost=meta[k].filter(id=>!idMap.has(id)&&!intentionalOmissions.has(id)&&!Object.hasOwn(SPECIAL_NIGHTS,id)&&!external.some((r,i)=>r.id===id&&!choices.has(i)));
    if(lost.length)issues.push(`${k}: omitted unavailable entries ${lost.join(', ')}.`);
   }else if(meta[k]!=null)issues.push(`${k}: invalid night order list omitted.`);
  }
  return await v68ReplaceProject('importing this JSON script',async()=>{
   const previous=structuredClone(state);const auto={project:v68AutoProject,title:v68SavedTitle,last:v68LastAuto};
   try{
    v68ResetAutoSave();if(plan.nights){state.official=plan.official;state.nights=plan.nights;state.fullData=true;}
    if(mode==='new'){state.design=DEFAULT_DESIGN();restoreBackLayout({backZones:[null,null,'title',null,null],backReaders:{night:false}});}
    clearRuleNotifications();pendingRuleSpace=null;v41FlWarningDismissed=false;
    state.scriptRoles=Object.fromEntries(records.filter(r=>isCustom(r.role)).map(r=>[r.role.id,{...r.role}]));state.overrides={};state.selected=[...new Set(records.map(r=>r.role.id))];if(mode==='community')r81ResetCommunityLayout();
    window.SSSHealthUI?.reset();state.scriptRules=plan.rules;state.hiddenJinxes=[];state.decorPositions={};clearPendingNight();if(mode!=='community'&&r81Travellers().length){state.backEnabled.travellers=true;r81PlaceTraveller(state.backZones,true);}r81SyncTravellers();
    state.title=v68String(meta.name_en)||v68String(meta.name)||'Untitled Script';state.author=typeof meta.author==='string'?meta.author:'';state.projectId=null;state.previewPage=1;state.orderMode='custom';state.nightOverrides=Object.keys(night).length?night:null;state.dirty=true;
    if(!persist())throw Error('Browser storage is full or unavailable. Export current work and free space before importing.');
    const transaction={issues:[],warning:null};r4ImportLayout=transaction;v54LoadGeneration++;v54LoadingLayout=false;
    try{switchView('builder');markDirty();render();if(document.fonts?.ready)await Promise.race([document.fonts.ready,new Promise(resolve=>setTimeout(resolve,1200))]);await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
     if(state.scriptRules.length){
      const fits=extra=>{
       state.decorPositions.__v41RuleHeaderExtra=extra;
       transaction.warning=null;
       renderPreview();
       layoutV41Header($('script-preview'));
       const zone=$('script-preview')?.querySelector('.v41-rule-zone');
       return !!zone&&zone.dataset.v41RuleOverflow==='false'&&!zone.querySelector('.v41-text-overflow');
      };
      if(!fits(0)){
       if(fits(140)){
        let lo=0,hi=140;
        while(hi-lo>0.5){const mid=(hi+lo)/2;if(fits(mid))hi=mid;else lo=mid;}
        fits(hi);
       }else fits(0);
      }
      transaction.issues=transaction.issues.filter(m=>!/(script rule|title).*(fit|too long|overlap|obscur|shorten)/i.test(m));
      transaction.warning=null;
     }
     for(let i=0;i<6;i++){transaction.warning=null;layoutV41Header($('script-preview'));const w=transaction.warning;if(!w)break;if(w.buttons!=='yesno'){transaction.issues.push(w.text);break;}v41HeaderWarningKind=w.kind;v41RespondToHeaderWarning('yes');await new Promise(resolve=>requestAnimationFrame(resolve));}
     if(scriptOverflowsA4())fitScriptToPage();transaction.warning=null;layoutV41Header($('script-preview'));if(transaction.warning)transaction.issues.push(transaction.warning.text);
    }finally{r4ImportLayout=null;}
    if(transaction.warning){v41FlWarningDismissed=true;v41RuleTitleIssueDismissed=true;$('v41-header-status').hidden=true;}
    const fl=$('script-preview')?.querySelector('.v41-fl-zone');if(fl&&['v41SideCollision','v41VerticalCollision','v41TitleCollision'].some(k=>fl.dataset[k]==='true'))transaction.issues.push('Fabled/Loric layout still needs attention.');if(scriptOverflowsA4())transaction.issues.push('Script still exceeds one A4 page.');
    if(!persist())throw Error('Browser storage could not save the imported layout.');issues.push(...transaction.issues);v69RecoveryRecords=plan.unresolved;v70ImportSession={ids:new Set(records.filter(r=>isCustom(r.role)).map(r=>r.role.id)),missing:plan.unresolved.length,otherIssues:Math.max(0,issues.length-plan.unresolved.length),excluded,identity:state.scriptRoles,conflictReviewed:new Set(),reviewedVersions,skipOffer:new Set(records.filter(r=>r.role.creationKind==='modified').map(r=>r.role.id))};await v71ResolveImportConflicts(v70ImportSession);const review=[...v70ImportSession.ids].filter(id=>state.selected.includes(id)&&v69Needs(byId(id)));const mustComplete=v70ImportSession.pendingUpdates?.size>0;if(v72CompareBeforeReview&&review.length&&!mustComplete){
     const later=$('v56-decision-cancel');
     const wait=v56Decision('Complete Character Details?',`${review.length} character${review.length===1?' needs':'s need'} review.`,'Complete Now');
     later.textContent='Complete Later';
     v69CompleteNow=await wait==='confirm';
     later.textContent='Cancel';
    }const guided=(v69CompleteNow||mustComplete)?review:[];if(issues.length)v68ShowImportReport([...new Set(issues)],details,guided,state.selected.length);else if(guided.length)v69StartCompletion(guided);
    v70FinishImportWhenReady();return true;
   }catch(e){Object.assign(state,previous);v68AutoProject=auto.project;v68SavedTitle=auto.title;v68LastAuto=auto.last;persist();render();throw e;}
  },authorization,mode==='community'?{community:v68String(meta.name_en)||v68String(meta.name)}:null);
 }finally{v68ImportBusy=false;}
}

let v70PickerAuthorization=null,v70PickerBusy=false;
function v70HideTooltip(){clearTimeout(tipTimer);tipAnchor=null;$('global-tooltip').hidden=true;}
async function v70ChooseJson(){if(v70PickerBusy||v68ImportBusy||v68Replacing||v69RenameBusy||v69MetaPending)return;v70PickerBusy=true;v70PickerAuthorization=null;v70HideTooltip();try{
 if(v68ActiveSave)await v68ActiveSave;
 if(state.dirty&&!v69IsPristine()){v68CancelAutoTimer();const answer=await v56Decision('Unsaved Changes','Save your current project before importing this JSON script?','Discard Changes',true);if(answer==='cancel')return;if(answer==='save'&&(!(await saveProject())||state.dirty))return;if(!['save','confirm'].includes(answer))return;}
 v70PickerAuthorization={revision:changeRevision,id:state.projectId};v70HideTooltip();
 // The picker needs a user gesture. A slow asynchronous save may consume it.
 if(navigator.userActivation&&!navigator.userActivation.isActive){const a=await v56Decision('Select JSON File','Choose the JSON script to import. Your current script is retained until the import succeeds.','Choose File');if(a!=='confirm'){v70PickerAuthorization=null;return;}}
 $('script-file').click();
 }finally{v70PickerBusy=false;v68ScheduleAutoSave();}}

// V5.4 experimental WYSIWYG print: snapshots are DOM, not screenshots. Computed CSS is
// frozen in physical CSS pixels; the only removed zoom is the editor workspace zoom.
let v54PrintChoice='full',v54PrintSerial=0,v54PrintBusy=false;
const V54_PRINT_CONTROLS='.r86-token-ghost,.v98-title-toolbar,.r101-title-arrow,.r101-title-outgoing,.paper-meta-edit,.paper-role-actions,.v41-item-remove,.v41-rule-entry-actions,.back-zone-add,.back-zone-remove,.back-jinx-remove,.jinx-rebound,[data-v41-zoom],.v41-zone-zoom,.role-origin-symbol';
// V5.5: print-only paint normalization. Chromium/Windows printer drivers have
// trouble with live nested SVG morphology, group masks and filtered vector text.
// Bake only decorated glyphs/icons to high-resolution transparent pixels; retain
// the actual DOM and selectable body text. No mutation of the project or live pages.
function v55SimplifyPaint(style){
 for(const key of ['filter','backdrop-filter','-webkit-backdrop-filter','mask','-webkit-mask','mask-image','-webkit-mask-image'])style.setProperty(key,'none','important');
 style.setProperty('mix-blend-mode','normal','important');
}
function v55LoadPrintImage(src,cors=false){return new Promise(resolve=>{const i=new Image();let done=false;const end=v=>{if(done)return;done=true;clearTimeout(timer);resolve(v);};const timer=setTimeout(()=>end(null),2200);if(cors)i.crossOrigin='anonymous';i.onload=()=>end(i);i.onerror=()=>end(null);i.src=src;});}
const v55IconCache=new Map();
async function v55IconRaster(img,w,h){
 const src=img.currentSrc||img.src;if(!src||!img.naturalWidth||w<2||h<2)return null;
 const cs=getComputedStyle(img),outline=cs.filter.includes('sss-ivory-silhouette'),shadowColor=cs.getPropertyValue('--sss-artwork-shadow-color').trim()||'rgba(73,51,38,.30)',shadowBlur=parseFloat(cs.getPropertyValue('--sss-artwork-shadow-blur'))||1.6,shadowX=parseFloat(cs.getPropertyValue('--sss-artwork-shadow-x'))||1.5,shadowY=parseFloat(cs.getPropertyValue('--sss-artwork-shadow-y'))||1.5;
 const key=src+'|'+w.toFixed(2)+'|'+h.toFixed(2)+'|'+outline+'|'+shadowColor+'|'+shadowBlur+'|'+shadowX+'|'+shadowY;if(v55IconCache.has(key))return v55IconCache.get(key);
 const pending=(async()=>{
  // Try the loaded image first (data URLs / same-origin); reload with CORS if needed.
  const pad=6,scale=3,c=document.createElement('canvas');c.width=Math.ceil((w+2*pad)*scale);c.height=Math.ceil((h+2*pad)*scale);
  const ctx=c.getContext('2d'),sil=document.createElement('canvas');sil.width=c.width;sil.height=c.height;const sc=sil.getContext('2d');
  function mask(source){sc.clearRect(0,0,sil.width,sil.height);const ratio=Math.min(w/source.naturalWidth,h/source.naturalHeight),dw=source.naturalWidth*ratio,dh=source.naturalHeight*ratio;sc.drawImage(source,(pad+(w-dw)/2)*scale,(pad+(h-dh)/2)*scale,dw*scale,dh*scale);}
  let source=img;try{mask(source);sc.getImageData(0,0,1,1);}catch(e){source=await v55LoadPrintImage(src,true);if(!source)return null;sil.width=c.width;try{mask(source);sc.getImageData(0,0,1,1);}catch(e){return null;}}
  const ivory=document.createElement('canvas');ivory.width=c.width;ivory.height=c.height;const ic=ivory.getContext('2d');
  // Threshold matches the live SVG's alpha transfer; radial offsets approximate its dilation.
  const pixels=sc.getImageData(0,0,sil.width,sil.height);for(let i=0;i<pixels.data.length;i+=4){pixels.data[i]=255;pixels.data[i+1]=247;pixels.data[i+2]=230;pixels.data[i+3]=Math.max(0,Math.min(255,pixels.data[i+3]*3-191.25));}ic.putImageData(pixels,0,0);
  ctx.shadowColor=shadowColor;ctx.shadowBlur=shadowBlur*scale;ctx.shadowOffsetX=shadowX*scale;ctx.shadowOffsetY=shadowY*scale;ctx.drawImage(outline?ivory:sil,0,0);ctx.shadowColor='transparent';
  if(outline)for(let a=0;a<Math.PI*2;a+=Math.PI/8)ctx.drawImage(ivory,Math.cos(a)*.65*scale,Math.sin(a)*.65*scale);
  ctx.drawImage(sil,0,0);try{return {src:c.toDataURL('image/png'),pad};}catch(e){return null;}
 })();v55IconCache.set(key,pending);pending.then(result=>{if(!result&&v55IconCache.get(key)===pending)v55IconCache.delete(key);});if(v55IconCache.size>350)v55IconCache.delete(v55IconCache.keys().next().value);return pending;
}
async function v55BakeTitle(svg){
 const view=svg.viewBox.baseVal,w=view.width,h=view.height;if(!w||!h)return null;
 const glyph=svg.querySelector('defs>g'),lines=[...glyph?.querySelectorAll('text')||[]];if(!lines.length)return null;
 const scale=3,canvas=document.createElement('canvas');
 const font=glyph.getAttribute('font-family'),size=Number(glyph.getAttribute('font-size')),weight=glyph.getAttribute('font-weight')||'500';
 const style=svg.dataset.r101Style||'ornate',measure=canvas.getContext('2d');measure.font=`${weight} ${size}px ${font}`;
 const cover=v104IvoryCoverage(measure,lines.map(t=>({text:t.textContent,x:Number(t.getAttribute('x')),y:Number(t.getAttribute('y'))})),size,w,h);
 // Keep existing pad for ordinary titles; extreme ink can exceed both the
 // line box and its old fixed padding, including on the Script Page.
 const overflow=Math.max(0,-cover.x,-cover.y,cover.x+cover.w-w,cover.y+cover.h-h);
 const pad=style==='ivory'?Math.ceil(36+overflow):Math.max(36,Math.ceil(overflow+12));
 canvas.width=Math.ceil((w+2*pad)*scale);canvas.height=Math.ceil((h+2*pad)*scale);const c=canvas.getContext('2d');
 const cfg=state.design.backTitleEffects||DEFAULT_BACK_TITLE_EFFECTS(),{base,top,transition,light,side}=r102TitlePaint(state.design.titleColor,cfg);
 const uses=[...svg.querySelectorAll('mask g use[transform]')],last=uses.at(-1),depth=svg.dataset.v100Depth!==undefined?Number(svg.dataset.v100Depth)||0:last?Number(last.getAttribute('transform').match(/translate\(([-\d.]+)/)?.[1])||0:0;
 const sheet=svg.closest('.back-page-sheet,.script-sheet,.print-sheet'),dark=sheet?.matches('.back-page-sheet:is([data-back-art="curtains"],[data-back-art="victorian"],[data-back-art="grunge"])');
 const stroke=r13TitleStroke(size,!!dark,style,cfg);
 function prepare(ctx){ctx.setTransform(scale,0,0,scale,pad*scale,pad*scale);ctx.font=`${weight} ${size}px ${font}`;ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.lineJoin='round';}
 const mask=document.createElement('canvas');mask.width=canvas.width;mask.height=canvas.height;const mc=mask.getContext('2d');prepare(mc);prepare(c);
 const draw=(ctx,d=0)=>lines.forEach(t=>ctx.fillText(t.textContent,Number(t.getAttribute('x'))+d,Number(t.getAttribute('y'))+d));
 mc.fillStyle='#fff';for(let i=0;i<=Math.max(1,Math.ceil(depth/.22));i++)draw(mc,depth*i/Math.max(1,Math.ceil(depth/.22)));
 const fx=r102TitleShadow(style,!!sheet?.matches('.back-page-sheet'),!!dark);
 function shadowComposite(colour,blur,offset=0,spread=1){
  const painted=document.createElement('canvas');painted.width=canvas.width;painted.height=canvas.height;painted.getContext('2d').drawImage(canvas,0,0);
  const silhouette=document.createElement('canvas');silhouette.width=canvas.width;silhouette.height=canvas.height;const sc=silhouette.getContext('2d');
  sc.translate(canvas.width/2,canvas.height/2);sc.scale(spread,spread);sc.drawImage(painted,-canvas.width/2,-canvas.height/2);sc.setTransform(1,0,0,1,0,0);sc.globalCompositeOperation='source-in';sc.fillStyle=colour;sc.fillRect(0,0,canvas.width,canvas.height);
  c.save();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,canvas.width,canvas.height);c.filter='blur('+(blur*scale)+'px)';c.drawImage(silhouette,offset*scale,offset*scale);c.filter='none';c.drawImage(painted,0,0);c.restore();
 }
 if(style!=='ornate'){
  if(style==='ivory'){
   // Stroke the glyph itself behind its textured face. Keep the texture mask off the outline.
   if(stroke>0){c.strokeStyle=fx.outline;c.lineWidth=stroke;for(const t of lines)c.strokeText(t.textContent,Number(t.getAttribute('x')),Number(t.getAttribute('y')));}
   const tex=await v55LoadPrintImage(R101_IVORY_TEXTURE),layer=document.createElement('canvas');layer.width=canvas.width;layer.height=canvas.height;
   const lc=layer.getContext('2d');
   lc.fillStyle='#e5dac0';lc.fillRect(0,0,canvas.width,canvas.height);
   if(tex)lc.drawImage(tex,(pad+cover.x)*scale,(pad+cover.y)*scale,cover.w*scale,cover.h*scale);
   lc.globalCompositeOperation='destination-in';lc.drawImage(mask,0,0);
   c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(layer,0,0);c.restore();
  }else{c.fillStyle='#000000';draw(c);}
  shadowComposite(r102ShadowRGBA(fx),fx.blur,fx.offset,fx.spread);
  return {src:canvas.toDataURL('image/png'),pad,w,h};
 }

 if(cfg.extrusion){c.fillStyle=side;for(let i=Math.ceil(depth/.22);i>=0;i--)draw(c,depth*i/Math.max(1,Math.ceil(depth/.22)));}
 for(const t of lines){const x=Number(t.getAttribute('x')),y=Number(t.getAttribute('y'));if(cfg.gradient){const [y0,y1]=r19ArkaneGradientBounds(c.measureText(t.textContent),size,y),g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,top);g.addColorStop(R19_ARKANE_TRANSITION,transition);g.addColorStop(1,light);c.fillStyle=g;}else c.fillStyle=base;
  if(cfg.outline){c.strokeStyle='#f5ecd9';c.lineWidth=stroke;c.strokeText(t.textContent,x,y);}c.fillText(t.textContent,x,y);}
 if(cfg.texture&&window.SSS_PRINT_TEXTURES){
  const textures=await Promise.all(Object.values(window.SSS_PRINT_TEXTURES).map(x=>v55LoadPrintImage(x)));
  for(const tex of textures){
   if(!tex)continue;
   const layer=document.createElement('canvas');
   layer.width=canvas.width;
   layer.height=canvas.height;
   const lc=layer.getContext('2d');
   lc.drawImage(tex,pad*scale,pad*scale,w*scale,h*scale);
   lc.globalCompositeOperation='destination-in';
   lc.drawImage(mask,0,0);
   c.save();
   c.setTransform(1,0,0,1,0,0);
   c.globalAlpha=Math.max(0,Math.min(1,(cfg.textureStrength||0)/100));
   c.drawImage(layer,0,0);
   c.restore();
  }
 }
 if(cfg.shadow){const ratio=Math.max(.30,Math.min(1.40,size/100));if(fx.contact)shadowComposite(r102ShadowRGBA(fx.contact),fx.contact.blur*ratio);shadowComposite(r102ShadowRGBA(fx),fx.blur*ratio,fx.offset*ratio,fx.spread);}
 return {src:canvas.toDataURL('image/png'),pad,w,h};
}
async function v55BakeDecorations(source,clone){
 const originals=[...source.querySelectorAll('img.character-icon')],copies=[...clone.querySelectorAll('img.character-icon')];
 await Promise.all(originals.map(async(a,i)=>{const b=copies[i];if(!b||getComputedStyle(a).filter==='none'||getComputedStyle(a).display==='none')return;const cs=getComputedStyle(a),w=parseFloat(cs.width)||a.offsetWidth,h=parseFloat(cs.height)||a.offsetHeight,art=await v55IconRaster(a,w,h);if(!art)return;
  // A sized, transparent wrapper retains the exact flex/grid geometry of the original icon.
  const box=document.createElement('span');box.className='v55-baked-icon';box.style.cssText=b.style.cssText;box.style.setProperty('position','relative','important');box.style.setProperty('display','inline-block','important');box.style.setProperty('overflow','visible','important');box.style.setProperty('width',w+'px','important');box.style.setProperty('height',h+'px','important');box.style.setProperty('background','none','important');
  const img=document.createElement('img');img.alt='';img.src=art.src;img.style.cssText=`position:absolute!important;left:-${art.pad}px!important;top:-${art.pad}px!important;width:${w+2*art.pad}px!important;height:${h+2*art.pad}px!important;max-width:none!important;max-height:none!important;filter:none!important;pointer-events:none!important;`;box.append(img);b.replaceWith(box);
 }));
 const from=[...source.querySelectorAll('svg.back-title-illustration')],to=[...clone.querySelectorAll('svg.back-title-illustration')];
 await Promise.all(from.map(async(a,i)=>{
  const b=to[i];
  if(!b)return;
  try{
   const art=await v55BakeTitle(a);
   if(!art)throw Error('Title paint unavailable');
   const img=document.createElement('img');
   img.alt=state.title;
   img.src=art.src;
   img.className='v55-baked-title';
   img.style.cssText=`position:absolute!important;left:-${art.pad}px!important;top:-${art.pad}px!important;width:${art.w+2*art.pad}px!important;height:${art.h+2*art.pad}px!important;max-width:none!important;max-height:none!important;z-index:2!important;pointer-events:none!important;filter:none!important;`;
   b.replaceWith(img);
  }catch(e){
   const parent=b.parentElement;
   b.remove();
   for(const face of parent.querySelectorAll('.script-title-fill,.back-title-face')){
    face.style.setProperty('visibility','visible','important');
    face.style.setProperty('opacity','1','important');
    const fallback=a.dataset.r101Style==='ivory'?'#e5dac0':a.dataset.r101Style==='obsidian'?'#000000':state.design.titleColor;
    face.style.setProperty('color',fallback,'important');
    face.style.setProperty('-webkit-text-fill-color',fallback,'important');
   }
  }
 }));
}
function v55ApplyPrintScale(){
 const fit=$('v55-print-area').value==='fit',margin=Math.max(3,Math.min(15,Number($('v55-print-margin').value)||5));$('v55-print-margin').value=margin;$('v55-margin-wrap').hidden=!fit;
 for(const page of document.querySelectorAll('#v54-print-modal .v54-print-page')){
  const sheet=page.querySelector('.v56-print-center > :first-child');if(!sheet)continue;
  const w=page.classList.contains('v54-landscape')?297:210,h=page.classList.contains('v54-landscape')?210:297,scale=fit?Math.min((w-2*margin)/w,(h-2*margin)/h):1;
  // Layout zoom, not a transformed compositor layer. Font glyphs stay text.
  sheet.style.setProperty('zoom',String(scale),'important');sheet.style.setProperty('transform','none','important');sheet.style.setProperty('left','0','important');sheet.style.setProperty('top','0','important');
 }
}

// Preserve the exact live jagged mask as an ordinary transparent print image.
// No live SVG filters/masks are reintroduced into the printer driver.
const v56SeparatorCache=new Map();
function v56SeparatorPaint(source,cs,target){
 if(!source.closest('.script-sheet')||!source.closest('[data-enhanced="true"]'))return;
 const mask=cs.maskImage||cs.webkitMaskImage;
 if(!mask||mask==='none'||cs.visibility==='hidden'||cs.display==='none')return;
 const w=parseFloat(cs.width),h=parseFloat(cs.height);if(!(w>0&&h>0))return;
 const url=mask.match(/url\(["']?(.*?)["']?\)$/)?.[1];if(!url?.startsWith('data:image/svg+xml,'))return;
 let svg;try{svg=new DOMParser().parseFromString(decodeURIComponent(url.slice(url.indexOf(',')+1)),'image/svg+xml');}catch{return;}
 const path=svg.querySelector('path');if(!path)return;
 const view=svg.documentElement.getAttribute('viewBox').split(/\s+/).map(Number);if(view.length!==4||!view[2]||!view[3])return;
 const color=(getComputedStyle(source).getPropertyValue(source.matches('.sss-underlay-line')?'--underlay-line-color':'--section-ink').trim()||'#94765a');
 const ink=source.closest('[data-effect-sepiaLines="true"]')?'#94765a':color;
 const key=[url,w,h,ink].join('|');let art=v56SeparatorCache.get(key);
 if(!art){const c=document.createElement('canvas');c.width=Math.ceil(w*4);c.height=Math.max(4,Math.ceil(h*4));const x=c.getContext('2d');
  x.save();x.scale(c.width/view[2],c.height/view[3]);x.translate(-view[0],-view[1]);x.fillStyle='#fff';x.fill(new Path2D(path.getAttribute('d')));x.restore();
  x.globalCompositeOperation='source-in';const g=x.createLinearGradient(0,0,c.width,0);g.addColorStop(0,ink);g.addColorStop(.1,ink);g.addColorStop(1,'transparent');x.fillStyle=g;x.globalAlpha=.75;x.fillRect(0,0,c.width,c.height);
  art=c.toDataURL('image/png');v56SeparatorCache.set(key,art);if(v56SeparatorCache.size>80)v56SeparatorCache.delete(v56SeparatorCache.keys().next().value);
 }
 target.setProperty('background-image',`url("${art}")`,'important');target.setProperty('background-color','transparent','important');target.setProperty('background-size','100% 100%','important');target.setProperty('background-repeat','no-repeat','important');target.setProperty('background-position','center','important');
}

function v54FreezeCss(source,dest){const cs=getComputedStyle(source);for(const key of cs){if(key!=='zoom'&&key!=='animation'&&key!=='transition')dest.style.setProperty(key,cs.getPropertyValue(key),'important');}}
function v54RenameIds(root,prefix){const map=new Map();for(const el of [root,...root.querySelectorAll('[id]')]){if(!el.id)continue;const old=el.id;el.id=prefix+old;map.set(old,el.id);}
 for(const el of [root,...root.querySelectorAll('*')])for(const a of [...el.attributes]){if(a.name==='id')continue;let v=a.value;for(const [old,nu] of map){if(v==='#'+old)v='#'+nu;v=v.split('url(#'+old+')').join('url(#'+nu+')');v=v.split('url("#'+old+'")').join('url("#'+nu+'")');}if(v!==a.value)el.setAttribute(a.name,v);}}
async function v54SnapshotPage(source,friendly){
 if(r4Drag?.kind==='night')r4End(false);r4SettleCleanup?.();
 // C is fitted in physical A4 coordinates. Freeze those same coordinates, not
 // fractional preview-zoom wrapping. All other pages use the existing path.
 const stack=source.matches('.v73-night-C,.v75-night-A,.v76-night-B')?source.closest('.v62-night-stack'):null;
 if(!stack)return v54SnapshotPageFrozen(source,friendly);
 if(source.matches('.v75-night-A,.v76-night-B'))fitNightDocument(source);else v73r3FitStack(stack);const zoom=stack.style.zoom,scroller=$('preview-scroll'),top=scroller?.scrollTop,left=scroller?.scrollLeft;
 stack.style.zoom='1';try{return await v54SnapshotPageFrozen(source,friendly);}finally{stack.style.zoom=zoom;if(scroller){scroller.scrollTop=top;scroller.scrollLeft=left;}}
}
async function v54SnapshotPageFrozen(source,friendly){
 const clone=source.cloneNode(true),prefix='v54print'+(++v54PrintSerial)+'-',rules=[];const sources=[source,...source.querySelectorAll('*')],copies=[clone,...clone.querySelectorAll('*')];
 for(let i=0;i<sources.length;i++){
  const a=sources[i],b=copies[i];if(!b?.style)continue;
  if(a.namespaceURI==='http://www.w3.org/2000/svg'&&a.tagName.toLowerCase()!=='svg')continue;
  v54FreezeCss(a,b);
  // Preserve the night footer's automatic centring even when the live
  // illustration hasn't finished measuring as the print snapshot begins.
  if(a.matches('.v73-night-head .print-night-title')){
   b.style.setProperty('margin-left','auto','important');
   b.style.setProperty('margin-right','auto','important');
   b.style.setProperty('width','max-content','important');
  }
  if(a.matches('[data-v74-night-drag]')){
   b.style.setProperty('outline','none','important');
   b.style.setProperty('cursor','auto','important');
   b.removeAttribute('tabindex');
   b.removeAttribute('aria-label');
  }v55SimplifyPaint(b.style);if(a.matches('.v73-night-C .page-vignette,.v75-night-A .page-vignette,.v76-night-B .page-vignette,.icon-fallback,.sss-setup-shadow-slot'))b.style.setProperty('filter',getComputedStyle(a).filter,'important');if(a.matches(".sss-underlay-line"))v56SeparatorPaint(a,getComputedStyle(a),b.style);
  if(a.matches('.role-name-line>strong,.paper-bottom>span')){
   const range=document.createRange();range.selectNodeContents(a);const rects=[...range.getClientRects()].filter(r=>r.width>0&&r.height>0),tops=new Set(rects.map(r=>Math.round(r.top)));
   if(tops.size<=1){b.style.setProperty('white-space','nowrap','important');b.style.setProperty('width','max-content','important');b.style.setProperty('max-width','none','important');b.style.setProperty('flex-shrink','0','important');}
  }b.style.setProperty('animation','none','important');b.style.setProperty('transition','none','important');
  if(a.namespaceURI==='http://www.w3.org/2000/svg')continue;
  const token=prefix+i;b.dataset.v54Frozen=token;
  for(const pseudo of ['::before','::after']){
   const cs=getComputedStyle(a,pseudo),has=cs.content!=='none'&&cs.content!=='normal'&&cs.display!=='none';
   if(!has)continue;
   const tmp=document.createElement('div');for(const key of cs)if(key!=='zoom')tmp.style.setProperty(key,cs.getPropertyValue(key),'important');
   v55SimplifyPaint(tmp.style);if(a.matches(".script-section")&&pseudo==='::after')v56SeparatorPaint(a,cs,tmp.style);
   if(friendly&&a.matches('.back-zone:has(>.back-zone-content[data-reader="true"])')&&pseudo==='::before'){tmp.style.setProperty('background','#ededed','important');tmp.style.setProperty('border','1px solid #dedede','important');tmp.style.setProperty('box-shadow','none','important');}
   rules.push(`[data-v54-frozen="${token}"]${"[data-v54-frozen]".repeat(9)}${pseudo}{${tmp.style.cssText}}`);
  }
  if(a.matches('.back-zone,.paper-character')){b.style.setProperty('outline','none','important');b.style.setProperty('background-color','transparent','important');}
  if(friendly&&a.closest('.back-page-sheet')&&a.matches('.back-zone-content:not([data-back-item="title"]) :is(.back-slide-label,h4,p,strong,th,td,.back-slide-empty,.back-jinx-excess,.back-night-icons em)')){
   const flName=a.matches('.back-fabled-copy strong');const color=flName?(a.closest('.back-team-fabled')?'#765019':'#35583c'):'#392d26';b.style.setProperty('color',color,'important');b.style.setProperty('-webkit-text-fill-color',color,'important');b.style.setProperty('text-shadow',flName?'0 0 1px #33251e65':'none','important');
  }
  if(friendly&&a.matches('.v4-rule-paper')){b.style.setProperty('background-image','none','important');b.style.setProperty('background-color','#f7f7f7','important');}
 }
 await v55BakeDecorations(source,clone);
 clone.querySelectorAll(V54_PRINT_CONTROLS).forEach(el=>el.remove());clone.querySelectorAll('[tabindex],[draggable]').forEach(el=>{el.removeAttribute('tabindex');el.removeAttribute('draggable');});
 clone.querySelectorAll('.r4-gap,.r4-settling,.r4-sorting').forEach(el=>el.classList.remove('r4-gap','r4-settling','r4-sorting'));
 v54RenameIds(clone,prefix);clone.style.removeProperty('zoom');clone.style.setProperty('zoom','1','important');
 for(const [key,value] of Object.entries({margin:'0',transform:'none',position:'relative','box-shadow':'none','border-radius':'0',width:source.matches('.landscape')?'297mm':'210mm',height:source.matches('.landscape')?'210mm':'297mm','min-width':'0','min-height':'0','max-width':'none','max-height':'none'}))clone.style.setProperty(key,value,'important');
 if(friendly){if(clone.matches('.back-page-sheet'))clone.dataset.backArt='inherit';clone.style.setProperty('background-image','none','important');clone.style.setProperty('background-color','#fff','important');clone.querySelectorAll('.page-vignette').forEach(el=>el.style.setProperty('display','none','important'));}
 const section=document.createElement('section');section.className='v54-print-page '+(source.matches('.landscape')?'v54-landscape':'v54-portrait');const center=document.createElement('div');center.className='v56-print-center';center.append(clone);section.append(center);
 const style=document.createElement('style');style.textContent=rules.join('\n');section.append(style);return section;
}
function v54ChoosePrint(mode){v54PrintChoice=mode==='friendly'?'friendly':'full';document.querySelectorAll('[data-v54-print-option]').forEach(b=>{const active=b.dataset.v54PrintOption===v54PrintChoice;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});}
function v54ClosePrintPreview(){$('v54-print-modal').hidden=true;$('v54-print-full-pages').replaceChildren();$('v54-print-friendly-pages').replaceChildren();}
async function v54OpenPrintPreview(){
 r101FinishTitleAnimation();
 v99FlushTitleLayout();
 if(scriptTitleFrame)flushScriptTitleSize();if(v54PrintBusy)return;if(!state.selected.length){announce('Add some characters before printing.',3000,'warning');return;}
 if(state.view!=='builder'){switchView('builder');}
 v54PrintBusy=true;$('v56-print-progress').value=0;$('v56-print-progress-text').textContent='Preparing your pages…';showModal('v56-print-loading');try{
  document.documentElement.classList.add('sss-print-capture');
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  if(document.fonts?.ready)await Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,2000))]);
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  fitBackTitles();fitFrontTitleIllustration();fitBackSlides();fitVisibleNightSheets();layoutV41Header($('script-preview'));updateSeparatorMasks();
  $('script-preview')?.querySelectorAll('.v41-fl-entry').forEach(e=>e.getAnimations().forEach(a=>a.cancel()));
  if(r81Travellers().length>R81_TRAVELLER_MAX||(r81Travellers().length&&state.backEnabled.travellers&&!state.backZones.includes('travellers'))||$('back-preview-document')?.querySelector('.r81-token[data-overfull="true"]')){setPreviewPage(2);announce('Travellers cannot be printed completely: free a Back Page zone, reduce the count to five, or shorten overlong token text.',5500,'warning');return;}
  if($('back-preview-document')?.querySelector('.back-fabled[data-overfull="true"]')){setPreviewPage(2);announce('Fabled / Loric slide cannot fit at a readable size. Shorten the ability text or remove a character before printing.',5000,'warning');return;}
  const pages=[previewDoc(1),previewDoc(2),...document.querySelectorAll('#night-preview-document .night-document')];$('v56-print-progress').max=pages.length*2;if(pages.some(p=>!p?.clientWidth))throw Error('Live pages are not visible');if(nightOverflowsA4()){
   nightOverflowDismissed=false;
   setPreviewPage(3);
   updateOverflowWarning();
   announce('Night Sheet cannot fit automatically. Shorten the script title, hide Storyteller Instructions on the double-sided layout, or choose another layout before printing.',4600,'warning');
   return;
  }
  await Promise.race([Promise.all(pages.flatMap(p=>[...p.querySelectorAll('img')]).map(img=>img.complete?Promise.resolve():new Promise(r=>{img.addEventListener('load',r,{once:true});img.addEventListener('error',r,{once:true});}))),new Promise(r=>setTimeout(r,1500))]);
  // Image failures can reveal a fallback after the first geometry check.
  if(nightOverflowsA4()){nightOverflowDismissed=false;setPreviewPage(3);updateOverflowWarning();announce('Night Sheet exceeds the available A4 area after artwork loaded. Try a shorter title, fewer characters, hiding instructions or another layout.',4600,'warning');return;}
  await Promise.all([...document.querySelectorAll('#back-preview-document .r81-token-icon img')].map(r84FitIcon));
  // Both sets use the exact same live pages; only the white-paper treatment differs.
  let prepared=0;for(const [key,friendly] of [['full',false],['friendly',true]]){
   const host=$('v54-print-'+key+'-pages');
   host.replaceChildren();
   for(const [i,src] of pages.entries()){
    $('v56-print-progress-text').textContent=`Preparing ${friendly?'Printer Friendly':'Full Colour'} · page ${i+1} of ${pages.length}`;
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    const thumb=document.createElement('div');
    thumb.className='v54-print-thumb'+(src.matches('.landscape')?' landscape':'');
    thumb.append(await v54SnapshotPage(src,friendly));
    host.append(thumb);
    $('v56-print-progress').value=++prepared;
   }
  }
  $('v54-print-warning').hidden=!scriptOverflowsA4()&&!(state.design.scriptAutoFit&&scriptFitEligible()&&scriptFitResult?.failed);v54ChoosePrint('full');v55ApplyPrintScale();showModal('v54-print-modal');
 }catch(e){console.warn(e);announce('Could not capture the live print preview: '+e.message,5000,'error');}finally{document.documentElement.classList.remove('sss-print-capture');v54PrintBusy=false;$('v56-print-loading').hidden=true;}
}
async function v54PrintSelected(){
 const host=$('v54-print-'+v54PrintChoice+'-pages'),root=$('print-root');if(!host?.children.length)return;
 root.replaceChildren(...[...host.querySelectorAll('.v54-print-page')]);root.dataset.v54Live='true';v54ClosePrintPreview();
 try{
  await Promise.race([Promise.all([...root.querySelectorAll('img')].map(img=>img.complete?Promise.resolve():new Promise(r=>{
   img.addEventListener('load',r,{once:true});
   img.addEventListener('error',r,{once:true});
  }))),new Promise(r=>setTimeout(r,2500))]);
  if(document.fonts?.ready)await Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,1500))]);
  window.print();
 }catch(e){announce('Print failed: '+e.message,5000,'error');}
}
window.addEventListener('afterprint',()=>{const root=$('print-root');if(root.dataset.v54Live==='true'){root.replaceChildren();delete root.dataset.v54Live;}});
async function importOfficialFiles(files){
 let gotRoles=false,gotNight=false;
 for(const file of files){
  const data=await readJsonFile(file);
  if(Array.isArray(data)&&data.length>25&&data.some(x=>x?.team&&x?.ability)){
   state.official=normalizeOfficial(data);
   state.fullData=true;
   gotRoles=true;
  }else if(data?.firstNight&&data?.otherNight){state.nights=normalizeNight(data);gotNight=true;}else if(Array.isArray(data)&&data.some(x=>Array.isArray(x?.jinx))){state.jinxData=data;}else throw Error(`${file.name} isn't roles.json, nightsheet.json or jinxes.json.`);
 }
 persist();
 render();
 closeModals();
 announce((gotRoles?'Official characters loaded. ':'')+(gotNight?'Official night order loaded.':''));
}
function handleAction(e){const t=e.target;
 const c=t.closest('[data-commit-night]');if(c){openNightSaveScope(c.dataset.commitNight,c.dataset.commitRole);return;}
 const nv=t.closest('[data-night-view]');if(nv){setNightView(nv.dataset.nightView);return;}
 const eye=t.closest('[data-eye-page]');if(eye){setPreviewPage(Number(eye.dataset.eyePage));if(state.view==='night')setNightView('page');return;}
 const add=t.closest('#character-list button[data-role]');if(add){r17LibraryToggle(add.dataset.role);return;}
 const remove=t.closest('[data-remove]');if(remove){toggleRole(remove.dataset.remove);return;}
 const jump=t.closest('[data-scroll-team]');if(jump){const list=$('selected-list'),dest=list.querySelector(`[data-selected-team="${jump.dataset.scrollTeam}"]`);if(dest){const delta=dest.getBoundingClientRect().top-list.getBoundingClientRect().top;StudioMotion.scrollToY(list,list.scrollTop+delta-7);}return;}
 const hb=t.closest('[data-home-view]');if(hb){state.homeView=hb.dataset.homeView;state.homeViews[state.creationsTab]=state.homeView;renderHomebrew();return;}
 const edit=t.closest('[data-edit]');if(edit){editCustom(edit.dataset.edit);return;}
 const del=t.closest('[data-delete-custom]');if(del){deleteCustom(del.dataset.deleteCustom);return;}
 const theme=t.closest('.theme-option[data-theme]');if(theme){chooseStudioTheme(theme.dataset.theme);return;}
 const designTab=t.closest('[data-design-tab]');if(designTab){v57SelectDesignTab(designTab.dataset.designTab);return;}

 const nightSlot=t.closest('[data-night-slot]');if(nightSlot){placeNightMarker(Number(nightSlot.dataset.nightSlot));return;}
 const move=t.closest('[data-night-move]');if(move){placeNightMarker(editor.positions[editor.night]+Number(move.dataset.nightMove));return;}
 const close=t.closest('[data-close-modal]');if(close){$(close.dataset.closeModal).hidden=true;return;}
 const openSaved=t.closest('[data-open-saved]');if(openSaved){openSavedProjectAsync(openSaved.dataset.openSaved);return;}
 const renameSavedButton=t.closest('[data-rename-saved]');if(renameSavedButton){renameSaved(renameSavedButton.dataset.renameSaved).catch(err=>announce(err.message,3000,'error'));return;}
 const deleteSavedButton=t.closest('[data-delete-saved]');if(deleteSavedButton){deleteSaved(deleteSavedButton.dataset.deleteSaved).catch(err=>announce(err.message,3000,'error'));return;}
}
function openSavedProjectAsync(id){openSaved(id).catch(err=>announce('Unable to open project: '+err.message));}
function bind(){document.addEventListener('click',handleAction);
 $('v69-new-done').onclick=()=>{
  const name=$('v69-new-name').value.trim();
  $('v69-new-name-modal').hidden=true;
  if(name)v69ApplyMeta(name,state.author);
 };$('v69-new-name').addEventListener('keydown',e=>{
  if(e.key==='Enter'){e.preventDefault();$('v69-new-done').click();}
 });$('v69-rename-same').onclick=()=>v69RenameProject(false);$('v69-rename-copy').onclick=()=>v69RenameProject(true);$('v69-rename-cancel').onclick=()=>{
  if(v69RenameBusy)return;
  v69MetaPending=null;
  $('v69-rename-modal').hidden=true;
  v68ScheduleAutoSave();
 };
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('v69-rename-modal').hidden)$('v69-rename-cancel').click();if(!$('v69-new-name-modal').hidden)$('v69-new-name-modal').hidden=true;}});

 v72InstallModalMotion();
 let v71SaveLeave,v72KeyboardInput=false;document.addEventListener('keydown',()=>{v72KeyboardInput=true;},true);document.addEventListener('pointerdown',()=>{v72KeyboardInput=false;},true);const split=$('v68-save-options').closest('.v68-save-split');split.addEventListener('pointerenter',()=>clearTimeout(v71SaveLeave));split.addEventListener('pointerleave',()=>{
  clearTimeout(v71SaveLeave);
  v71SaveLeave=setTimeout(()=>{
   if(!split.matches(':hover')&&!(v72KeyboardInput&&$('v68-save-menu').contains(document.activeElement)))v68CloseSaveMenu();
  },200);
 });$('v68-save-options').addEventListener('click',()=>{
  const menu=$('v68-save-menu');
  menu.hidden=!menu.hidden;
  $('v68-save-options').setAttribute('aria-expanded',String(!menu.hidden));
  if(!menu.hidden)v68SyncSaveMenu();
 });
 $('v68-auto-save').addEventListener('change',e=>v68ToggleAutoSave(e.target.checked));const disabledLabel=$('v68-auto-save').closest('label');disabledLabel.addEventListener('focus',()=>{
  if(!$('v68-auto-save').disabled)return;
  v70HideTooltip();
  const rect=disabledLabel.getBoundingClientRect(),popup=$('global-tooltip');
  popup.textContent=disabledLabel.dataset.tooltip||'Save this project first to enable Auto Save.';
  popup.hidden=false;
  positionV61Tooltip(popup,rect.left,rect.bottom);
 });disabledLabel.addEventListener('blur',v70HideTooltip);
 for(const [id,mode] of [['v68-import-selected','selected'],['v68-import-exclude','exclude'],['v68-import-cancel','cancel'],['v69-import-now','now']])$(id).addEventListener('click',()=>v68FinishImportChoice(mode));
 $('v68-import-progress-cancel').addEventListener('click',()=>{v68ImportAbort?.abort();$('v68-import-progress-step').textContent='Cancelling…';});
 $('v68-import-complete-later').addEventListener('click',()=>{$('v68-import-report').hidden=true;v68CompletionQueue=[];v68ImportReviewIds=[];v70FinishImportWhenReady();});
 $('v68-import-complete-now').addEventListener('click',()=>{$('v68-import-report').hidden=true;v69StartCompletion(v68ImportReviewIds);v68ImportReviewIds=[];});$('v69-create-character').addEventListener('click',v69RecoverCharacter);
 document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(v68ImportChoice){e.preventDefault();v68FinishImportChoice('cancel');}else if(v68ImportAbort){e.preventDefault();v68ImportAbort.abort();}else if(!$('v68-import-report').hidden){$('v68-import-complete-later').click();}});

 document.addEventListener('pointerdown',e=>{if(!e.target.closest('.v68-save-split'))v68CloseSaveMenu();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('v68-save-menu').hidden){v68CloseSaveMenu();$('v68-save-options').focus();}});
 for(const [id,value] of [['v56-decision-cancel','cancel'],['v56-decision-close','cancel'],['v56-decision-confirm','confirm'],['v56-decision-save','save']])$(id).addEventListener('click',()=>v56FinishDecision(value));
 $('v56-decision-modal').addEventListener('click',e=>{if(e.target.id==='v56-decision-modal')v56FinishDecision('cancel');});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&v56DecisionResolve){e.preventDefault();v56FinishDecision('cancel');}else if(e.key==='Escape'&&!$('v54-print-modal').hidden){v54ClosePrintPreview();}});
 for(const view of ['builder','homebrew'])$('nav-'+view).addEventListener('click',()=>{if(state.view!==view)switchView(view);if(view==='builder')setPreviewPage(1);});
 $('nav-night').addEventListener('click',()=>{if(state.view!=='builder')switchView('builder');setPreviewPage(3);});
 $('nav-back').addEventListener('click',()=>{if(state.view!=='builder')switchView('builder');setPreviewPage(2);});
 // Direct-manipulation + / X controls replace the old Slide checkboxes.
for(const k of ['night','fabled','rules','jinxes','players'])$('back-reader-'+k).addEventListener('change',e=>{state.backReaders[k]=e.target.checked;markDirty();renderPreview();});
 bindBackDrag();
 $('edition-filter').addEventListener('change',e=>{state.edition=e.target.value;renderLibrary();});
 $('edition-open').addEventListener('click',()=>{const menu=$('edition-menu');menu.hidden=!menu.hidden;$('edition-open').setAttribute('aria-expanded',String(!menu.hidden));});
 $('edition-picker').addEventListener('click',e=>{
  const all=e.target.closest('[data-edition-add-all]');if(all){addWholeEdition(all.dataset.editionAddAll);return;}
  const chosen=e.target.closest('[data-edition-select]');if(!chosen)return;
  state.edition=chosen.dataset.editionSelect;closeEditionMenu();renderLibrary();
 });
 document.addEventListener('click',e=>{if(!e.target.closest('#edition-picker'))closeEditionMenu();});
 $('edition-picker').addEventListener('keydown',e=>{if(e.key==='Escape'){closeEditionMenu();$('edition-open').focus();}if(e.key==='ArrowDown'&&e.target.id==='edition-open'){e.preventDefault();$('edition-menu').hidden=false;$('edition-open').setAttribute('aria-expanded','true');$('edition-menu .edition-choose').focus();}});
 $('role-search').addEventListener('input',e=>r17SyncLibrarySearch(e.target));
 $('role-search').addEventListener('keydown',r17LibrarySearchEnter);
 document.addEventListener('pointerdown',r17DeactivateLibrarySearch,true);
 $('team-filters').addEventListener('click',e=>{const c=e.target.closest('[data-team]');if(!c)return;state.team=c.dataset.team;document.querySelectorAll('.chip').forEach(x=>x.classList.toggle('active',x===c));renderLibrary();});
 $('sort-sao').addEventListener('click',sortWithMotion);
 $('clear-script').addEventListener('click',()=>{
  if(!state.selected.length&&!state.scriptRules.length){announce('Your script is already empty.');return;}
  $('clear-script-message').textContent=`Remove all ${state.selected.length} characters and ${state.scriptRules.length} Script Rules from this script? Your saved projects and My Creations will not be deleted.`;
  showModal('clear-script-modal');
 });
 $('confirm-clear-script').addEventListener('click',()=>{
  v90ClearScriptContents();
  closeModals();markDirty();render();announce('Script cleared. Your library and saved projects are unchanged.');
 });
 $('night-reset-order').addEventListener('click',restoreNightOrder);
 $('library-pin').addEventListener('click',()=>setLibraryPinned(!state.libraryPinned));
 document.addEventListener('click',e=>{
  const modal=$('v57-theme-modal');
  if(!modal.hidden && !modal.querySelector('.modal').contains(e.target)){
   e.preventDefault();e.stopPropagation();modal.hidden=true;
  }
 },true);
 $('theme-options').addEventListener('change',e=>{
  const id=e.target.dataset.immersive;
  if(!id)return;
  state.immersive[id]=e.target.checked;
  chooseStudioTheme(id);
 });
 $('v57-app-settings').addEventListener('click',()=>{renderThemeChoices();showModal('v57-theme-modal');});
 $('new-project').addEventListener('click',newProject);$('new-project-library').addEventListener('click',newProject);
 $('save-project').addEventListener('click',()=>saveProject());$('quick-save').addEventListener('click',()=>saveProject());$('my-projects').addEventListener('click',()=>switchView('projects'));
 $('import-script').addEventListener('click',v70ChooseJson);$('import-project').addEventListener('click',()=>$('project-file').click());$('import-official').addEventListener('click',()=>showModal('data-dialog'));
 $('script-file').addEventListener('change',async e=>{const file=e.target.files[0],authorization=v70PickerAuthorization;v70PickerAuthorization=null;e.target.value='';if(!file)return;try{await importBotc(file,'current',null,authorization);}catch(err){announce('Import failed: '+err.message,6500,'error');}});
 $('script-file').addEventListener('cancel',()=>{v70PickerAuthorization=null;v70HideTooltip();});
 document.addEventListener('click',e=>{if(e.target.matches('input[type=file]'))v70HideTooltip();},true);window.addEventListener('blur',v70HideTooltip);
 $('project-file').addEventListener('change',async e=>{const file=e.target.files[0];if(!file)return;try{await openProjectFile(file);}catch(err){announce('Project import failed: '+err.message,6500,'error');}e.target.value='';});
 $('export-script').addEventListener('click',exportBotc);$('export-project').addEventListener('click',exportProjectFile);
 $('print-script').addEventListener('click',v54OpenPrintPreview);
 $('v55-print-area').addEventListener('change',v55ApplyPrintScale);$('v55-print-margin').addEventListener('change',v55ApplyPrintScale);$('v54-print-cancel').addEventListener('click',v54ClosePrintPreview);$('v56-print-close').addEventListener('click',v54ClosePrintPreview);$('v54-print-confirm').addEventListener('click',v54PrintSelected);
 for(const b of document.querySelectorAll('[data-v54-print-option]'))b.addEventListener('click',()=>v54ChoosePrint(b.dataset.v54PrintOption));
 $('live-fit-to-page').addEventListener('click',()=>{if(state.previewPage!==3)fitScriptToPage();});
 $('undo-fit-to-page').addEventListener('click',undoFitScript);
 $('preview-zoom-out').addEventListener('click',()=>setPreviewZoom(state.previewZoom-10));
 $('preview-zoom-in').addEventListener('click',()=>setPreviewZoom(state.previewZoom+10));
 $('preview-fit').addEventListener('click',setPreviewFit);
 $('preview-page-view').addEventListener('click',fitPreviewToPage);
 $('dismiss-overflow').addEventListener('click',()=>{if(state.previewPage===3)nightOverflowDismissed=true;else overflowDismissed=true;updateOverflowWarning();});
 document.querySelector('.v74-page-rail').addEventListener('click',e=>{const button=e.target.closest('[data-preview-target]');if(button)setPreviewPage(Number(button.dataset.previewTarget));});
 $('preview-scroll').addEventListener('scroll',onPreviewScroll,{passive:true});
 $('preview-scroll').addEventListener('wheel',e=>{if(e.ctrlKey){e.preventDefault();setPreviewZoom(state.previewZoom+(e.deltaY<0?10:-10));}},{passive:false});
 $('library-rail').addEventListener('mouseleave',()=>{if(!state.libraryPinned)$('library-pin').blur();});
 $('edit-meta').addEventListener('click',openMeta);document.addEventListener('click',e=>{if(e.target.closest('.paper-meta-edit'))openMeta();});$('meta-apply').addEventListener('click',applyMeta);$('meta-name').addEventListener('input',e=>{const parts=e.target.value.split(/\r?\n/);if(parts.length>2)e.target.value=parts.slice(0,2).join('\n');});
 $('official-files').addEventListener('change',async e=>{try{await importOfficialFiles([...e.target.files]);}catch(err){announce('Official data import failed: '+err.message);}e.target.value='';});
 $('reload-official').addEventListener('click',()=>{closeModals();loadOfficial(true);});
 $('create-custom').addEventListener('click',()=>state.creationsTab==='rules'?newScriptRule():newCustomForm());$('back-homebrew').addEventListener('click',cancelCharacterEdit);
 $('custom-cancel').addEventListener('click',cancelCharacterEdit);
 $('homebrew-form').addEventListener('submit',e=>saveCustom(e).catch(err=>announce('Could not save character: '+err.message)));
 $('custom-name').addEventListener('input',()=>{renderCustomNightPositions();});

 for(const [id,k] of [['font-title','titleFont'],['font-section','sectionFont'],['font-name','nameFont'],['font-ability','abilityFont']])$(id).addEventListener('change',e=>{if(k==='titleFont'){v98SetTitleFont(e.target.value);return;}state.design[k]=e.target.value;markDirty();applyDesign();renderPreview();renderNightPageMode();});
 document.querySelectorAll('[data-r13-color-link]').forEach(b=>b.addEventListener('click',()=>{r13ToggleColorLink();r13ApplyColorChange();}));
 const headingControl=$('heading-position-control');
 headingControl.addEventListener('focus',()=>{
  if(!headingControl.dataset.tooltip)return;
  const tip=$('global-tooltip'),rect=headingControl.getBoundingClientRect();
  tip.textContent=headingControl.dataset.tooltip;
  tip.classList.remove('v61-survey-tip');tip.hidden=false;
  positionV61Tooltip(tip,rect.left,rect.bottom);
 });
 headingControl.addEventListener('blur',()=>{
  const tip=$('global-tooltip');
  if(tip.textContent===headingControl.dataset.tooltip)tip.hidden=true;
 });
 document.querySelectorAll('[data-r13-heading-cycle]').forEach(b=>b.addEventListener('click',()=>{if(headingLocked())return;state.design.heading=r13Cycle(R13_HEADING_STYLES,state.design.heading,Number(b.dataset.r13HeadingCycle));markDirty();applyDesign();renderPreview();}));
 document.querySelectorAll('[data-background-choice]').forEach(b=>b.addEventListener('click',()=>{
  const kind=b.dataset.backgroundKind;if(kind!=='script')return;state.design.scriptBackground=b.dataset.backgroundChoice;
  markDirty();applyDesign();renderPreview();renderNightPageMode();
 }));
 document.querySelectorAll('[data-back-art-choice]').forEach(b=>b.addEventListener('click',()=>{state.design.backBackground=b.dataset.backArtChoice;markDirty();applyDesign();renderPreview();renderNightPageMode();}));
 document.querySelectorAll('[data-back-art-color]').forEach(b=>b.addEventListener('click',()=>{if(!BACK_STYLES.includes(state.design.backBackground))return;r13SetColor('back',b.dataset.backArtColor);r13ApplyColorChange();}));
 document.querySelectorAll('[data-sidebar-color]').forEach(b=>b.addEventListener('click',()=>{
  r13SetColor('side',b.dataset.sidebarColor);r13ApplyColorChange();
 }));
 // Rebuilt V5.3: bind the six title swatches (previous hotfix only painted their checked state).
 document.querySelectorAll('[data-title-color]').forEach(b=>b.addEventListener('click',()=>{
  const selected=b.dataset.titleColor;if(!SIDEBAR_COLORS.includes(selected))return;
  state.design.titleColor=selected;markDirty();applyDesign();renderPreview();
 }));
 // Preserve independent separator layering, regardless of Enhanced Mode and colour.
 document.querySelectorAll('[name=tomd-color]').forEach(el=>el.addEventListener('change',e=>{state.design.tomdColor=e.target.value;markDirty();renderPreview();}));
 document.querySelectorAll('[name=separator-color]').forEach(el=>el.addEventListener('change',e=>{state.design.scriptSeparatorColor=e.target.value;state.design.scriptHeadersColored=e.target.value==='coloured';markDirty();renderPreview();}));
 // Both font-colour swatch groups must have their own live binding (hidden legacy controls are separate).
 document.querySelectorAll('[name=script-name-color]').forEach(el=>el.addEventListener('change',e=>{
  state.design.scriptNameColor=e.target.value;state.design.scriptCharactersColored=e.target.value==='coloured';
  markDirty();applyDesign();renderPreview();
 }));
 document.querySelectorAll('[name=body-text-color]').forEach(el=>el.addEventListener('change',e=>{
  state.design.scriptTextColor=e.target.value;markDirty();applyDesign();renderPreview();
 }));
 for(const [id,k] of [['icon-size','iconSize'],['title-size','titleSize'],['header-size','headerSize'],['ability-size','abilitySize'],['name-size','nameSize'],['script-line-spacing','scriptLineSpacing'],['night-name-size','nightNameSize'],['night-line-spacing','nightLineSpacing'],['night-icon-size','nightIconSize'],['night-title-size','nightTitleSize'],['night-header-size','nightHeaderSize'],['night-reminder-size','nightReminderSize']])
  $(id).addEventListener('input',e=>{
   if(k==='titleSize'&&state.scriptRules.length){v41RuleTitleChangeKind='size';v41RuleTitleIssueDismissed=false;}
   if(k==='scriptLineSpacing')state.design.scriptSpacingScale=Math.max(.4,Math.min(2,state.design.scriptSpacingScale*Number(e.target.value)/(Number(state.design[k])||100)));
   state.design[k]=Number(e.target.value)*(k==='iconSize'?1.5:1);
   if(k.startsWith('night'))nightOverflowDismissed=false;
   markDirty();
   if(k==='titleSize'){queueScriptTitleSize();return;}
   applyDesign();
   renderPreview();
   renderNightPageMode();
  });
 $('title-size').addEventListener('change',()=>{if(scriptTitleFrame)flushScriptTitleSize();});
 for(const [id,key] of [['script-background','scriptBackground'],['night-background','nightBackground'],['script-text-color','scriptTextColor'],['night-setup-color','nightSetupColor']])
  $(id).addEventListener('change',e=>{state.design[key]=e.target.value;markDirty();renderPreview();renderNightPageMode();});
 document.querySelectorAll('[data-v62-layout]').forEach(b=>b.addEventListener('click',()=>{if($('night-layout').value===b.dataset.v62Layout)return;$('night-layout').value=b.dataset.v62Layout;$('night-layout').dispatchEvent(new Event('change'));}));
 $('night-layout').addEventListener('change',e=>{
  const d=state.design;
  d.nightLayoutSizes[d.nightLayout]=Object.fromEntries(NIGHT_SIZE_KEYS.map(k=>[k,d[k]]));
  d.nightLayout=e.target.value;
  Object.assign(d,Object.fromEntries(NIGHT_SIZE_KEYS.map(k=>[k,100])),d.nightLayoutSizes[d.nightLayout]||{});
  d.nightOrientation='portrait';
  nightOverflowDismissed=false;
  beforeFitDesign=null;
  markDirty();
  applyDesign();
  renderPreview();
  renderNightPageMode();
 });
 $('night-character-spacing').addEventListener('input',e=>{state.design.nightCharacterSpacing=Number(e.target.value);nightOverflowDismissed=false;markDirty();applyDesign();renderPreview();renderNightPageMode();});
 document.querySelectorAll('[name=v73-night-heading]').forEach(el=>el.addEventListener('change',()=>{if(!el.checked)return;state.design.nightHeading=el.value;nightOverflowDismissed=false;markDirty();applyDesign();renderPreview();renderNightPageMode();}));

 $('night-instructions').addEventListener('change',e=>{state.design.nightInstructions=e.target.checked;nightOverflowDismissed=false;markDirty();applyDesign();renderPreview();renderNightPageMode();});
 $('night-orientation').addEventListener('change',e=>{state.design.nightOrientation=e.target.value;nightOverflowDismissed=false;markDirty();renderPreview();renderNightPageMode();});
 document.addEventListener('pointerup',e=>{if(e.target.matches('input[type=range]'))requestAnimationFrame(()=>{layoutV41Header($('script-preview'));fitVisibleNightSheets();});});

 $('reset-sizes').addEventListener('click',()=>{state.design.scriptSpacingScale=1;for(const key of ['titleSize','headerSize','nameSize','abilitySize'])state.design[key]=key==="titleSize"?200:100;state.design.iconSize=150;markDirty();applyDesign();renderPreview();});
 document.querySelectorAll('[data-panel-tab]').forEach(btn=>btn.addEventListener('click',()=>{v74r6AutoPanel=false;setPanelTab(btn.dataset.panelTab);}));
 $('preview-scroll').addEventListener('wheel',()=>{if(v74r6Navigating){++v74r6NavSerial;v74r6Navigating=false;suppressPreviewScrollSync=false;}},{passive:true});
 document.querySelectorAll('.modal-backdrop').forEach(mod=>{
   mod.addEventListener('click',e=>{if(e.target===mod)e.stopPropagation();});
   mod.querySelectorAll('[data-close-modal]').forEach(button=>button.addEventListener('click',e=>{
     e.stopPropagation();mod.hidden=true;
   }));
 });
 document.addEventListener('keydown',e=>{
  const save=(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s';
  if(window.SSSWorkshop?.surveyActive()&&(e.key==='Escape'||save)){
   e.preventDefault();
   return;
  }
  if(e.key==='Escape'&&!document.querySelector('.modal-backdrop:not([hidden])'))closeEditionMenu();
  if(save){
   e.preventDefault();
   saveProject();
   return;
  }
  if(!e.altKey||!['ArrowUp','ArrowDown'].includes(e.key))return;
  const direction=e.key==='ArrowUp'?-1:1;
  const night=e.target.closest('[data-night-role]');
  if(night){
   e.preventDefault();
   moveNightByKeyboard(night.dataset.nightWhich,night.dataset.nightRole,direction);
   return;
  }
  const card=e.target.closest('[data-drag-role]');
  if(card){
   e.preventDefault();
   moveRoleByKeyboard(card.dataset.dragRole,direction);
  }
 });
 // Browser-native drag & drop for script entries, including across the two columns.
 document.addEventListener('dragstart',e=>{
  const nr=e.target.closest('[data-night-role]');
  if(nr){
   dragNightRow={which:nr.dataset.nightWhich,id:nr.dataset.nightRole};
   e.dataTransfer.effectAllowed='move';
   e.dataTransfer.setData('text/plain',dragNightRow.id);
   requestAnimationFrame(()=>nr.classList.add('night-dragging'));
   return;
  }
  const marker=e.target.closest('[data-night-marker]');
  if(marker){
   dragNight=true;
   e.dataTransfer.effectAllowed='move';
   e.dataTransfer.setData('text/plain','custom-night-marker');
  }
 });
 document.addEventListener('dragover',e=>{
  const nr=e.target.closest('[data-night-target]');
  if(nr&&dragNightRow&&nr.dataset.nightWhich===dragNightRow.which){
   e.preventDefault();
   e.dataTransfer.dropEffect='move';
   document.querySelectorAll('.night-step').forEach(x=>x.classList.remove('night-drop-before','night-drop-after'));
   const rect=nr.getBoundingClientRect();
   nr.classList.add(e.clientY<rect.top+rect.height/2?'night-drop-before':'night-drop-after');
  }
  const zone=e.target.closest('[data-night-slot]');
  if(zone&&dragNight){
   e.preventDefault();
   e.dataTransfer.dropEffect='move';
   document.querySelectorAll('.night-drop-zone').forEach(x=>x.classList.remove('hover'));
   zone.classList.add('hover');
  }
 });
 document.addEventListener('drop',e=>{
  const nr=e.target.closest('[data-night-target]');
  if(nr&&dragNightRow&&nr.dataset.nightWhich===dragNightRow.which){
   e.preventDefault();
   const rect=nr.getBoundingClientRect();
   repositionNight(dragNightRow.which,dragNightRow.id,nr.dataset.nightTarget,e.clientY>=rect.top+rect.height/2);
   dragNightRow=null;
   return;
  }
  const zone=e.target.closest('[data-night-slot]');
  if(zone&&dragNight){
   e.preventDefault();
   placeNightMarker(Number(zone.dataset.nightSlot));
   dragNight=false;
  }
 });
 document.addEventListener('dragend',()=>{
  dragNight=false;
  dragNightRow=null;
  document.querySelectorAll('.night-step').forEach(x=>x.classList.remove('night-dragging','night-drop-before','night-drop-after'));
  document.querySelectorAll('.paper-character').forEach(x=>x.classList.remove('dragging','drop-before','drop-after'));
  document.querySelectorAll('.night-drop-zone').forEach(x=>x.classList.remove('hover'));
 });
}

/* Simple Script Studio V4.0 additions — print surface elements, rule library, and editor controls. */
function supplementKind(id){return state.scriptRules.some(x=>x.id===id)?'rule':'fabled';}
let v41FlWarningDismissed=false,v41FlAutoChecking=false,v41HeaderWarningKind='',v41FlDrag=null;

function ruleCardInner(rule,{showTitle=true}={}){const align=rule.alignment==='center'?'center':'left';const background=rule.border==='burnt'?'burnt':(['basic','aged','cursed','burnt'].includes(rule.background)?rule.background:'basic');const border=background==='burnt'?'none':(['none','double','filigree'].includes(rule.border)?rule.border:'none');
 return `<div class="v4-rule-paper rule-bg-${background} rule-border-${border}" data-rule-align="${align}">${showTitle?`<div class="v4-rule-title">${safe(rule.title||'Script Rule')}</div><div class="v4-rule-separator"></div>`:''}<p class="v4-rule-body">${safe(rule.text||'Rule text will appear here.')}</p></div>`;
}
// Preserve the R8 physical addresses (0/1 left, 2/3 right); new inner
// addresses are 4/5 left and 6/7 right. Persist the logical address, not the
// temporary Custom Rule grid cell.
const r9Left=i=>i===0||i===1||i===4||i===5||i>=8;
const titleWordFonts=new Set(['They Perished','Antique Quest','A Theme for Murder']);
function titleNumberWords(digits){
 const small='Zero One Two Three Four Five Six Seven Eight Nine Ten Eleven Twelve Thirteen Fourteen Fifteen Sixteen Seventeen Eighteen Nineteen'.split(' ');
 const tens='Twenty Thirty Forty Fifty Sixty Seventy Eighty Ninety'.split(' ');
 const units=['','Thousand','Million','Billion','Trillion','Quadrillion','Quintillion'];
 if(digits.length>units.length*3||digits.startsWith('0'))return [...digits].map(d=>small[d]).join(' ');
 function group(n){
  if(n<20)return small[n];
  if(n<100)return tens[Math.floor(n/10)-2]+(n%10?' '+small[n%10]:'');
  return small[Math.floor(n/100)]+' Hundred'+(n%100?' and '+group(n%100):'');
 }
 let result='';
 for(let end=digits.length,i=0;end>0;end-=3,i++){
  const n=Number(digits.slice(Math.max(0,end-3),end));
  if(n)result=group(n)+(i?' '+units[i]:'')+(result?' '+result:'');
 }
 return result;
}
function r13RenderedTitle(title=state.title){
 const font=state.design.titleFont;
 let value=String(title||'Untitled Script');
 if(font==='A Theme for Murder')value=value.replace(/!/g,'');
 return titleWordFonts.has(font)?value.replace(/\d+/g,titleNumberWords):value;
}
function r9TitleMeasure(size){
 const sheet=$('script-preview'),h=sheet?.querySelector('.paper-head h2'),css=h?getComputedStyle(h):null,ctx=document.createElement('canvas').getContext('2d');
 ctx.font=(css?.fontWeight||'500')+' '+size+'px '+(FONTS.find(x=>x[0]===state.design.titleFont)?.[1]||css?.fontFamily||'Georgia');const m=ctx.measureText(r13RenderedTitle());return Math.max(m.width,(m.actualBoundingBoxLeft||0)+(m.actualBoundingBoxRight||0))+12;
}
function r9DefaultSlot(role,slots){
 const width=$('script-preview')?.offsetWidth||794,f=width/650,side=state.design.sidebarEnabled?width*.055:6*width/210;
 const hasRoom=r9TitleMeasure(29*v105ScriptTitleScale())<width-2*(Math.max(side,12*f)+2*75*f)-16;
 const order=role.team==='loric'?[2,hasRoom?6:3,hasRoom?3:6,7,0,hasRoom?4:1,hasRoom?1:4,5]:[0,hasRoom?4:1,hasRoom?1:4,5,2,hasRoom?6:3,hasRoom?3:6,7];
 return order.find(i=>!slots[i])??slots.findIndex(x=>!x);
}
function r8SetSlot(id,n){const old=state.decorPositions[id];state.decorPositions[id]={...(old&&typeof old==='object'?old:{}),flSlot:n};}
function r9HomeSlots(){
 const roles=state.selected.map(byId).filter(r=>r&&r8IsFL(r.team)),slots=Array(Math.max(8,roles.length+4)).fill(null),unassigned=[];
 for(const role of roles){const i=state.decorPositions[role.id]?.flSlot;if(Number.isInteger(i)&&i>=0&&i<slots.length&&!slots[i])slots[i]=role;else unassigned.push(role);}
 if(unassigned.length===4&&roles.length===4&&!state.scriptRules.length){
  const width=$('script-preview')?.offsetWidth||794,f=width/650,side=state.design.sidebarEnabled?width*.055:6*width/210;
  const canBalance=r9TitleMeasure(29*v105ScriptTitleScale())<width-2*(Math.max(side,12*f)+2*75*f)-16;
  if(canBalance){const ordered=[...unassigned].sort((a,b)=>Number(a.team==='loric')-Number(b.team==='loric'));ordered.forEach((role,i)=>{const slot=[0,4,6,2][i];slots[slot]=role;r8SetSlot(role.id,slot);});unassigned.length=0;}
 }
 for(const role of unassigned){const i=r9DefaultSlot(role,slots);slots[i]=role;r8SetSlot(role.id,i);}
 return slots.slice(0,Math.max(8,slots.findLastIndex(Boolean)+1));
}
function r9RuleMap(home){
 const length=Math.max(4,home.filter(Boolean).length),previous=state.decorPositions.__r9RuleSlots;
 const m=Array(length).fill(null);
 if(Array.isArray(previous)){for(let i=0;i<length;i++){const n=previous[i];if(Number.isInteger(n)&&n>=0&&n<home.length&&!m.includes(n))m[i]=n;}}
 // Retain left-side positions whenever possible, then fill free cells.
 for(const i of [0,1,4,5]){const at=[0,1,4,5].indexOf(i);if(home[i]&&!m.includes(i)&&m[at]===null)m[at]=i;}
 for(const [i,role] of home.entries())if(role&&!m.includes(i)){let at=m.findIndex(x=>x===null);if(at<0)at=m.findIndex(x=>!home[x]);if(at>=0)m[at]=i;}
 state.decorPositions.__r9RuleSlots=m;return m;
}
function r8FabledSlots(){
 const home=r9HomeSlots();if(!state.scriptRules.length){delete state.decorPositions.__r9RuleSlots;return home;}
 return r9RuleMap(home).map(i=>i===null?null:home[i]||null);
}
function r8MoveFL(id,target){
 r101ManualFL();
 const slots=r8FabledSlots(),from=slots.findIndex(r=>r?.id===id);if(from<0||!Number.isInteger(target)||target<0||target>=slots.length||from===target)return false;
 const home=r9HomeSlots(),map=state.scriptRules.length?r9RuleMap(home):null;
 const src=map?map[from]:from;let dst=map?map[target]:target;
 if(dst===null){const reserved=home.map((r,i)=>r||map.includes(i));dst=r9DefaultSlot(slots[from],reserved);if(dst<0)return false;map[target]=dst;}
 if(slots[target])r8SetSlot(slots[target].id,src);r8SetSlot(id,dst);markDirty();renderPreview();return true;
}
// Reserve both same-side lower destinations before considering fallback
// addresses. This is an automatic collision response, never a forced grouping.
function r10PlanFLMoves(occupied, candidates){
 const used=new Set(occupied),moves=[];
 for(const from of candidates){
  if(!used.has(from))continue;
  const dest=r9Left(from)?1:3;
  if(!used.has(dest)){moves.push([from,dest]);used.delete(from);used.add(dest);}
 }
 for(const from of candidates){
  if(!used.has(from))continue;
  const order=r9Left(from)?[3,0,2]:[1,2,0],to=order.find(n=>!used.has(n));
  if(to!==undefined){moves.push([from,to]);used.delete(from);used.add(to);}
 }
 return moves;
}
let r10FLPending=null,r10FLReady=false,r101FLSeen=null,r101FLIntent=false,r101Rendering=false,r101RenameJob=null;
function r101ObserveFL(){
 const next={design:state.design,project:state.projectId,title:state.title,size:state.design.titleSize,font:state.design.titleFont,count:r8FLCount()};
 const prev=r101FLSeen;r101FLSeen=next;
 if(!prev||prev.design!==next.design||prev.project!==next.project){r101FLIntent=false;r10CancelFLRelocation();return;}
 if(prev.title!==next.title||prev.size!==next.size||prev.font!==next.font||next.count>prev.count)r101FLIntent=true;
 if(next.count<prev.count){r101FLIntent=false;r10CancelFLRelocation();}
}
function r101ManualFL(){r101FLIntent=false;r10CancelFLRelocation();}
function r101RenderAfterRename(){
 const design=state.design,project=state.projectId,title=state.title;
 const job={design,project,title};r101RenameJob=job;
 const current=()=>{const valid=r101RenameJob===job&&state.design===design&&state.projectId===project&&state.title===title;if(!valid&&r101RenameJob===job)r101RenameJob=null;return valid;};
 const wait=()=>{if(!current())return;
 if(['meta-modal','v69-rename-modal','v72-modal-dimmer'].some(id=>$(id)&&!$(id).hidden)){setTimeout(wait,35);return;}
 setTimeout(()=>{if(!current())return;r101RenameJob=null;r10FLReady=true;try{render();}finally{r10FLReady=false;}},150);};
 setTimeout(wait,35);
}

function r10CancelFLRelocation(){if(r10FLPending)clearTimeout(r10FLPending.timer);r10FLPending=null;}
function r10QueueFLRelocation(){
 const title=state.title,design=state.design,project=state.projectId,roles=state.scriptRoles;
 const existing=r10FLPending;if(existing&&existing.title===title&&existing.design===design&&existing.project===project&&existing.roles===roles)return;
 r10CancelFLRelocation();
 const job={title,design,project,roles,timer:0};r10FLPending=job;
 const current=()=>r10FLPending===job&&state.title===title&&state.design===design&&state.projectId===project&&state.scriptRoles===roles&&state.view==='builder';
 const modalOpen=()=>['meta-modal','v69-rename-modal','v69-new-name-modal','v72-modal-dimmer'].some(id=>{const n=$(id);return n&&!n.hidden;});
 const stale=()=>{if(r10FLPending===job)r10CancelFLRelocation();};
 const waitForClose=()=>{
  if(!current()){stale();return;}
  // Shared modal dimmer stays visible until the closing animation finishes.
  if(modalOpen()){job.timer=setTimeout(waitForClose,35);return;}
  job.timer=setTimeout(()=>{
   if(!current()){stale();return;}
   if(modalOpen()){waitForClose();return;}
   r10FLPending=null;r10FLReady=true;
   try{layoutV41Header($('script-preview'));scheduleLayoutChecks();}finally{r10FLReady=false;}
  },150);
 };
 // Wait for the modal lifecycle's mutation observer before testing its dimmer;
 // a rename render can occur in the same synchronous stack as hide().
 job.timer=setTimeout(waitForClose,35);
}
function r9Flip(before,sheet){
 if(v54PrintBusy||!sheet||matchMedia('(prefers-reduced-motion: reduce)').matches||v41FlAutoChecking||sheet.id!=='script-preview')return;
 for(const el of sheet.querySelectorAll('.v41-fl-entry')){
  const p=before.get(el.dataset.extraId),q=el.getBoundingClientRect();
  if(!p||!q.width)continue;
  const z=sheet.getBoundingClientRect().width/sheet.offsetWidth;
  const x=(p.left-q.left)/z,y=(p.top-q.top)/z;
  if(Math.abs(x)+Math.abs(y)>2){
   el.getAnimations().forEach(a=>a.cancel());
   el.animate([{transform:'translate('+x+'px,'+y+'px)'},{transform:'translate(0,0)'}],{duration:260,easing:'cubic-bezier(.2,.8,.2,1)'});
  }
 }
}
function r9FLRects(sheet){return new Map([...sheet?.querySelectorAll('.v41-fl-entry')||[]].map(el=>[el.dataset.extraId,el.getBoundingClientRect()]));}
function sheetOverlaysHtml(print){
 const slots=r8FabledSlots(),special=slots.filter(Boolean);
 if(!special.length&&!state.scriptRules.length)return '';
 return `<div class="v4-overlay-layer v41-header-overlays">
 ${special.length?`<div class="v41-zone v41-fl-zone r8-fl-zone" data-v41-zone="fl"><div class="v41-fl-stack r8-fl-stack">${slots.map((r,i)=>`<div class="r8-fl-slot ${r?'r8-occupied':''}" data-r8-slot="${i}">${r?`<div class="v41-fl-entry team-${safe(r.team)}" data-extra-id="${safe(r.id)}" ${print?'':`data-r8-fl-drag tabindex="0" aria-label="${safe(r.name)} — drag to another Fabled/Loric slot"`}><div class="v41-fl-icon">${icon(r)}</div><strong>${safe(r.name)}</strong>${print?'':`<button class="v41-item-remove" data-element-remove="${safe(r.id)}" data-tooltip="Remove ${safe(r.name)}" aria-label="Remove ${safe(r.name)}">×</button>`}</div>`:''}</div>`).join('')}</div></div>`:''}
 ${state.scriptRules.length?`<div class="v41-zone v41-rule-zone" data-v41-zone="rule"><div class="v41-rule-stack">${state.scriptRules.map(rule=>`<div class="v41-rule-entry" data-extra-id="${safe(rule.id)}">${ruleCardInner(rule)}${print?'':`<div class="v41-rule-entry-actions"><button type="button" data-element-edit="${safe(rule.id)}" data-tooltip="Edit Script Rule" aria-label="Edit Script Rule">✎</button><button type="button" data-element-remove="${safe(rule.id)}" data-tooltip="Remove Script Rule" aria-label="Remove Script Rule">×</button></div>`}</div>`).join('')}</div></div>`:''}
 </div>`;
}
function r8LayoutFL(fl,width,factor,sidebarWidth,withRule){
 const slots=[...fl.querySelectorAll('.r8-fl-slot')],w=72*factor,gap=3*factor,left=sidebarWidth?sidebarWidth+3*factor:6*width/210,right=width-12*factor-w;
 fl.style.cssText=`left:0;top:${3*factor}px;width:${width}px;height:auto;--v41-page-ratio:${factor};--v41-fl-scale:1;`;
 const row=i=>withRule?Math.floor(i/4)*2+i%2:i<8?i%2:2+Math.floor((i-8)/2);
 const col=i=>withRule?(i%4>=2?left+w+gap:left):i<8?[left,left,right,right,left+w+gap,left+w+gap,right-w-gap,right-w-gap][i]:left+((i-8)%2)*(w+gap);
 for(const [i,slot] of slots.entries()){slot.style.left=col(i)+'px';slot.style.width=w+'px';slot.style.top='0px';slot.style.height='auto';slot.style.minHeight=46*factor+'px';}
 const heights=[];for(const [i,slot] of slots.entries()){const r=row(i);heights[r]=Math.max(heights[r]||46*factor,slot.offsetHeight);}
 for(const [i,slot] of slots.entries()){const r=row(i);slot.style.top=heights.slice(0,r).reduce((a,b)=>a+(b||46*factor)+gap,0)+'px';slot.style.height=heights[r]+'px';}
 fl.dataset.v41SideCollision='false';fl.dataset.v41VerticalCollision='false';fl.dataset.v41TitleCollision='false';
}
// Header zones are annotations. They NEVER affect flow or move normal script entries.
// Use the real rendered header, author and Townsfolk line, not the title slider value
// or a guessed fixed height. Browser zoom affects getBoundingClientRect(), so convert
// screen pixels back to local CSS pixels using the sheet's own zoom ratio.
// V4.1 alternate layout: LIVE boundary boxes, measured against the actual
// rendered title/author, sidebar and main character area on each refresh.
// These annotations never participate in document flow.
// Measurements run after every script/layout/title update, on viewport resize,
// and again when fonts finish loading. No perpetual observer loop is needed.
/* Test 8: geometry is measured in the rendered sheet's CSS pixel coordinates.
   Cosmetic filters, shadows and borders are not used for collision calculations. */
let v41RuleTitleChangeKind=null, v41RuleTitleIssueDismissed=false;
function layoutV41Header(sheet){
 if(sheet?.id==='script-preview'){if(r101RenameJob&&r101RenameJob.design===state.design&&r101RenameJob.project===state.projectId&&r101RenameJob.title===state.title)return;r101ObserveFL();}
 layoutV41HeaderCore(sheet);
 if(sheet?.id==='script-preview'){applyScriptNameOptics(sheet);if(!refreshScriptAutoFit(sheet)&&!r4Drag?.started){fitVerticalScriptHeadings(sheet);updateSeparatorMasks(sheet.parentElement,true);}}
}
function layoutV41HeaderCore(sheet){
 if(r4Drag?.started)return;
 if(!sheet)return;
 // A pending Add/Resize choice owns the notification strip. Deferred layout
 // checks must not silently hide it just because the provisional Rule was removed.
 if((pendingRuleSpace||pendingRuleError) && !sheet.classList.contains('print-sheet') && ['rule-insert-space','rule-attempt-overflow'].includes(v41HeaderWarningKind)){
  const active=$('v41-header-status');if(active){active.hidden=false;positionNotificationArea();}
  return;
 }
 if(!sheet.clientWidth||!sheet.clientHeight)return;
 // The local override prevents the Script optical factor leaking into Night
 // or Back Page title rendering. Reset temporary author clearance every pass.
 sheet.style.setProperty('--title-scale',String(v105ScriptTitleScale()));
 sheet.querySelector('.paper-subtitle')?.style.removeProperty('margin-top');
 const overlays=sheet.querySelector('.v41-header-overlays');
 if(!overlays){
  if(sheet.id==='script-preview')r10CancelFLRelocation();
  delete sheet.v56TitleSafe;
  delete sheet.dataset.r9TitleFloor;
  sheet.querySelector('.paper-head')?.style.removeProperty('padding-top');
  sheet.querySelector('.paper-head h2')?.style.removeProperty('left');
  sheet.querySelector('.paper-subtitle')?.style.removeProperty('left');
  sheet.querySelector('.paper-head')?.style.removeProperty('padding-bottom');
  v54FitFrontTitle(sheet);
  v57EnsureTitleClearance(sheet);
  v57PositionTitlePencil(sheet);
  if(!sheet.classList.contains('print-sheet')){
   const n=$('v41-header-status');
   if(n)n.hidden=true;
   showNextNotice();
  }
  return;
 }
 const head=sheet.querySelector('.paper-head'),main=sheet.querySelector('.paper-content');
 if(!head||!main)return;
 head.style.removeProperty('padding-top');head.querySelector('h2')?.style.removeProperty('left');head.querySelector('.paper-subtitle')?.style.removeProperty('left');
 const sr=sheet.getBoundingClientRect(),width=sheet.offsetWidth||650,ratio=sr.width/width;
 if(!Number.isFinite(ratio)||ratio<=0||!sheet.clientWidth||!sheet.clientHeight)return;
 const factor=width/650;
 const extra=state.scriptRules.length?Math.max(0,Math.min(140,Number(state.decorPositions.__v41RuleHeaderExtra)||0)):0;
 if(extra){head.style.setProperty('padding-bottom',(sheet.classList.contains('print-sheet')?width/210*1.5:5)+extra*factor+'px','important');}
 else head.style.removeProperty('padding-bottom');
 const rect=el=>{const r=el.getBoundingClientRect();return {left:(r.left-sr.left)/ratio,right:(r.right-sr.left)/ratio,top:(r.top-sr.top)/ratio,bottom:(r.bottom-sr.top)/ratio,width:r.width/ratio,height:r.height/ratio};};
 const top=8*factor;
 // A stable annotation space, independent of the title slider. Keep manual rule
 // expansion and existing overflow handling, but don't shrink a rule to fit a title.
 const flCount=overlays.querySelectorAll('.v41-fl-entry').length;
 const bottom=Math.max(76*factor,flCount>1?91*factor:0)+extra*factor;
 const sidebarWidth=sheet.dataset.sidebar==='true'?width*(parseFloat(getComputedStyle(sheet).getPropertyValue('--sidebar-width'))||0)/100:0;
 let warning=null;
 const fl=overlays.querySelector('[data-v41-zone="fl"]');
 if(fl){r8LayoutFL(fl,width,factor,sidebarWidth,!!state.scriptRules.length);if(flCount>R8_FL_MAX&&!v41FlWarningDismissed)warning={kind:'fl-overlimit',text:'This older project has more than four Fabled/Loric. Remove extras to return to the supported limit.',buttons:'dismiss'};}
 const rz=overlays.querySelector('[data-v41-zone="rule"]');
 if(rz){
  rz.style.setProperty('--v41-page-ratio',factor);
  const stack=rz.querySelector('.v41-rule-stack'),entries=[...stack.querySelectorAll('.v41-rule-entry')];
  const right=width-12*factor;
  const leftBoundary=Math.max(sidebarWidth+4*factor,right-160*factor);
  const maxW=Math.max(0,right-leftBoundary),maxH=Math.max(0,bottom-top);
  // A title only has to clear actual ink; the box is allowed to grow across
  // the entire remaining region, not an artificially reserved 25px lane.
  function measure(w,font,titleDelta=2,commit=false){
   rz.style.left=(right-w)+'px';rz.style.top=top+'px';rz.style.width=w+'px';rz.style.height=maxH+'px';
   stack.style.width='100%';let total=0;
   for(const e of entries){
    e.style.height='auto';
    const card=e.querySelector('.v4-rule-paper'),title=card?.querySelector('.v4-rule-title'),body=card?.querySelector('.v4-rule-body');if(!card)continue;
    card.style.setProperty('height','auto','important');card.style.setProperty('min-height','0','important');card.style.setProperty('max-height','none','important');
    card.style.fontSize=font+'px';title.style.fontSize=(font+titleDelta)+'px';body.style.fontSize=font+'px';
    const natural=Math.max(card.scrollHeight,card.offsetHeight);
    const h=Math.max(32*factor,Math.ceil(natural+1.5*factor));
    e.style.height=h+'px';
    if(commit)card.style.setProperty('height','100%','important');
    total+=h+4*factor;
   }
   return total;
  }
  function attempt(font,delta){
   const startW=Math.min(maxW,108*factor),startH=Math.min(maxH,45*factor);
   if(maxW<48*factor||maxH<24*factor)return null;
   // Measure at maximum width first. If it cannot fit the compact height there,
   // smaller widths cannot help; expand vertically only after using full width.
   const fullNeed=measure(maxW,font,delta);
   if(fullNeed>startH+.6*factor){
    return fullNeed<=maxH+.6*factor?{width:maxW,height:Math.max(35*factor,fullNeed),font,delta}:null;
   }
   // It fits compactly, so binary-search the smallest possible width.
   let lo=startW,hi=maxW;
   for(let i=0;i<9&&hi-lo>.7*factor;i++){
    const mid=(lo+hi)/2;
    if(measure(mid,font,delta)<=startH+.6*factor)hi=mid;else lo=mid;
   }
   const need=measure(hi,font,delta);
   return {width:hi,height:Math.max(35*factor,need),font,delta};
  }
  function solve(){
   if(maxW<48*factor||maxH<24*factor||measure(maxW,6.5*factor,0)>maxH+.6*factor)return null;
   const ideal=8.5*factor;
   // Rule title begins two font increments larger. If space is tight, try
   // reducing that difference to one increment and then zero before body text.
   for(let size=ideal/factor;size>=6.5-.001;size-=.25){
    const fs=Math.max(6.5*factor,size*factor);
    for(const delta of [2*factor,1*factor,0]){
     const res=attempt(fs,delta);if(res)return res;
    }
   }
   return null;
  }
  const solution=solve();
  if(solution){
   measure(solution.width,solution.font,solution.delta,true);
   rz.style.width=solution.width+'px';rz.style.height=solution.height+'px';
   rz.dataset.v41BodyFont=String(solution.font/factor);rz.dataset.v41TitleDelta=String(solution.delta/factor);
  }else{measure(Math.max(60*factor,maxW),6.5*factor,0,true);rz.style.height=Math.max(0,maxH)+'px';}
  const overflow=!solution;if(!overflow&&!sheet.classList.contains('print-sheet')&&!$('script-rule-modal')?.hidden){clearRuleOverflowNotice();}if(!overflow&&v41RuleTitleChangeKind){v41RuleTitleChangeKind=null;v41RuleTitleIssueDismissed=false;}
  rz.dataset.v41RuleOverflow=String(overflow);for(const e of entries)e.classList.toggle('v41-text-overflow',overflow);
  rz.classList.toggle('v41-crowded',overflow);
  if(overflow&&!warning){
   if(v41RuleTitleChangeKind&&!v41RuleTitleIssueDismissed){
    warning={kind:'rule-title',text:v41RuleTitleChangeKind==='size'?'Script Rule obscured by Title size. Reduce Title font size to correct?':'Script Rule obscured by Title length. Adjust the header layout automatically?',buttons:'yesno'};
   }else if(!v41RuleTitleIssueDismissed)warning={kind:'rule-overflow',text:'Script Rule text is too long to fit within the available space. Please shorten the text.',buttons:'dismiss'};
  }
 }
 // Reserve a symmetric title lane around the page centre. A short title
 // can accommodate four icons on its first row. A long title gets first
 // claim on the inner slots; collision moves are permanent, not auto-returned.
 const gap=2*width/210,headRect=rect(head),centre=width/2;
 const measureSides=()=>{
  const occupied=fl?[...fl.querySelectorAll('.r8-fl-slot.r8-occupied')]:[];
  const left=occupied.filter(n=>!!rz||r9Left(Number(n.dataset.r8Slot))).map(rect);
  const right=[...occupied.filter(n=>!rz&&!r9Left(Number(n.dataset.r8Slot))).map(rect),...(rz?[...rz.querySelectorAll('.v4-rule-paper')].map(rect):[])];
  const l=Math.max(headRect.left+gap,sidebarWidth+gap,...left.map(r=>r.right+gap)),r=Math.min(headRect.right-gap,...right.map(r=>r.left-gap));
  return {left,right,lane:Math.max(24,2*Math.min(centre-l,r-centre)-16)};
 };
 let parts=measureSides(),beforeMove=null,moved=false;
 if(fl&&!rz&&sheet.id==='script-preview'&&!v41FlAutoChecking&&!v41FlDrag){
  const h2=head.querySelector('h2');h2.style.removeProperty('font-size');const nominal=parseFloat(getComputedStyle(h2).fontSize)||29,floor=nominal*Math.min(1,100/(Number(state.design.titleSize)||100));
  const required=r9TitleMeasure(floor),occupied=()=>[...fl.querySelectorAll('.r8-fl-slot.r8-occupied')].map(e=>Number(e.dataset.r8Slot));
  const possible=r10PlanFLMoves(occupied(),[4,6,5,7]).length>0;
  if(required>parts.lane&&possible&&(r101FLIntent||r10FLReady)){
   // While a rename closes, retain logical positions; the delayed callback
   // reruns the live collision calculation, so stale moves cannot execute.
   if(!r10FLReady&&!v54PrintBusy&&!v54LoadingLayout&&!r4ImportLayout&&['meta-modal','v69-rename-modal','v72-modal-dimmer'].some(id=>$(id)&&!$(id).hidden))r10QueueFLRelocation();
   else{
    r10CancelFLRelocation();r101FLIntent=false;beforeMove=r9FLRects(sheet);
    // Move occupied inner upper slots as a single batch, even if just one
    // needed to move to make the title fit. Only then remeasure the lane.
    for(const pair of [[4,6],[5,7]]){
     for(const [fromIndex,toIndex] of r10PlanFLMoves(occupied(),pair)){
      const from=fl.querySelector('[data-r8-slot="'+fromIndex+'"].r8-occupied'),dst=fl.querySelector('[data-r8-slot="'+toIndex+'"]:not(.r8-occupied)');
      if(!from||!dst)continue;
      const entry=from.querySelector('.v41-fl-entry');dst.append(entry);from.classList.remove('r8-occupied');dst.classList.add('r8-occupied');r8SetSlot(entry.dataset.extraId,toIndex);moved=true;
     }
     r8LayoutFL(fl,width,factor,sidebarWidth,false);parts=measureSides();if(required<=parts.lane)break;
    }
   }
  }else{r101FLIntent=false;r10CancelFLRelocation();}
 }else if(sheet.id==='script-preview'&&!v41FlAutoChecking&&!v41FlDrag)r10CancelFLRelocation();
 sheet.v56TitleSafe=parts.lane;sheet.dataset.r9TitleFloor=fl?'true':'false';
 const shift=centre-(headRect.left+headRect.right)/2;
 head.querySelector('h2').style.left=shift+'px';const subtitle=head.querySelector('.paper-subtitle');if(subtitle){subtitle.style.position='relative';subtitle.style.left=shift+'px';}
 v54FitFrontTitle(sheet);
 v57EnsureTitleClearance(sheet);
 const annotationBottom=Math.max(0,...parts.left.map(r=>r.bottom),...parts.right.map(r=>r.bottom));
 const currentBottom=rect(main).top;
 if(annotationBottom+gap>currentBottom){const padding=parseFloat(getComputedStyle(head).paddingBottom)||0;head.style.setProperty('padding-bottom',(padding+annotationBottom+gap-currentBottom)+'px','important');}
 if(fl){const title=head.querySelector('h2'),hr=rect(head),tr=rect(title);const centreY=(Math.max(hr.top,3*factor)+hr.bottom)/2,delta=Math.max(0,centreY-(tr.top+tr.bottom)/2),pad=parseFloat(getComputedStyle(head).paddingBottom)||0,up=parseFloat(getComputedStyle(head).paddingTop)||0;
  const d=Math.min(delta,Math.max(0,pad-5));if(d>.1){head.style.setProperty('padding-top',(up+d)+'px','important');head.style.setProperty('padding-bottom',(pad-d)+'px','important');}
  v57EnsureTitleClearance(sheet);
 }
 if(moved){markDirty();if(!r101Rendering)requestAnimationFrame(()=>{if(sheet.isConnected)r9Flip(beforeMove,sheet);});}
 v57PositionTitlePencil(sheet);
 if(sheet.classList.contains('print-sheet'))return;
 const status=$('v41-header-status');if(!status)return;positionNotificationArea();
 if(!v41FlAutoChecking){
  if(r4ImportLayout){r4ImportLayout.warning=warning;status.hidden=true;return;}
  if(v54LoadingLayout){status.hidden=true;return;}
  if(warning){deferToastForLayoutWarning();status.hidden=false;status.dataset.kind=warning.kind==='rule-overflow'?'error':'warning';v41HeaderWarningKind=warning.kind;
   $('v41-header-status-text').textContent=warning.text;
   $('v41-header-status-actions').hidden=false;
   $('v41-warning-no').hidden=warning.buttons==='dismiss';$('v41-warning-yes').hidden=warning.buttons==='dismiss';
   $('v41-warning-dismiss').hidden=warning.buttons!=='dismiss';
  }else{status.hidden=true;showNextNotice();}
 }
}

function v41RespondToHeaderWarning(answer){
 const kind=v41HeaderWarningKind;
 const status=$('v41-header-status');
 if(kind==='fl-overlimit'){v41FlWarningDismissed=true;status.hidden=true;v41HeaderWarningKind='';showNextNotice();return;}
 if(kind==='rule-attempt-overflow'){pendingRuleError=false;status.hidden=true;v41HeaderWarningKind='';showNextNotice();return;}
 if(kind==='rule-insert-space'){completeRuleSpaceDecision(answer==='yes');showNextNotice();return;}
 if(kind==='rule-overflow'){
  v41RuleTitleIssueDismissed=true;status.hidden=true;showNextNotice();
  if(answer!=='no'&&state.view==='builder'&&state.scriptRules[0]){
   const r=state.scriptRules[0];ruleDraft={...structuredClone(r),instanceId:r.id};openRuleEditor();
  }
  return;
 }
 if(kind==='rule-title'){
  if(answer==='no'){v41RuleTitleIssueDismissed=true;status.hidden=true;showNextNotice();return;}
  const original=Number(state.design.titleSize)||100,oldExtra=Number(state.decorPositions.__v41RuleHeaderExtra)||0;
  const renamed=v41RuleTitleChangeKind==='length';let solved=false;
  v41FlAutoChecking=true;
  try{
   // Prefer the smallest total correction; extra header room is available
   // exclusively for a longer title with an existing Script Rule.
   const possibilities=[];
   for(let delta=0;original-delta>=65;delta+=5){
    for(let extend=0;extend<=(renamed?140-oldExtra:0);extend+=5){
     possibilities.push({size:original-delta,extra:oldExtra+extend,cost:extend+(renamed?delta*35:delta)});
    }
   }
   possibilities.sort((a,b)=>a.cost-b.cost);
   for(const test of possibilities){
    state.design.titleSize=test.size;state.decorPositions.__v41RuleHeaderExtra=test.extra;
    applyDesign();renderPreview();
    const zone=$('script-preview')?.querySelector('.v41-rule-zone');
    if(zone&&zone.dataset.v41RuleOverflow==='false'){solved=true;break;}
   }
   if(!solved){state.design.titleSize=original;state.decorPositions.__v41RuleHeaderExtra=oldExtra;}
   applyDesign();renderPreview();
  }finally{v41FlAutoChecking=false;}
  v41RuleTitleChangeKind=null;v41RuleTitleIssueDismissed=!solved;
  if(solved){markDirty();render();status.hidden=true;announce('Script Rule and title layout adjusted.',2200,'success');}
  else{status.hidden=true;announce('The title and Script Rule cannot both fit. Please shorten the title or Rule text.',6500,'warning');}
  return;
 }
}

function v41BeginFlDrag(e){
 if(e.button!==0||e.target.closest('button'))return;const entry=e.target.closest('[data-r8-fl-drag]'),sheet=entry?.closest('.script-sheet');if(!entry||!sheet)return;
 r101ManualFL();v41FlDrag={pointerId:e.pointerId,startX:e.clientX,startY:e.clientY,entry,sheet,id:entry.dataset.extraId,moved:false,target:null};entry.setPointerCapture(e.pointerId);e.preventDefault();
}
function v41MoveFlDrag(e){
 const d=v41FlDrag;if(!d||e.pointerId!==d.pointerId)return;if(!d.moved&&Math.hypot(e.clientX-d.startX,e.clientY-d.startY)<5)return;d.moved=true;
 const zone=d.entry.closest('.r8-fl-zone');zone.classList.add('r8-fl-dragging');const z=d.sheet.getBoundingClientRect().width/d.sheet.offsetWidth;
 d.entry.style.translate=`${(e.clientX-d.startX)/z}px ${(e.clientY-d.startY)/z}px`;d.entry.classList.add('r8-fl-moving');
 d.target=null;for(const slot of zone.querySelectorAll('.r8-fl-slot')){const r=slot.getBoundingClientRect(),hit=e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;slot.classList.toggle('r8-fl-target',hit);if(hit)d.target=Number(slot.dataset.r8Slot);}
}
function v41EndFlDrag(e){
 const d=v41FlDrag;if(!d||e.pointerId!==d.pointerId)return;v41FlDrag=null;try{d.entry.releasePointerCapture(e.pointerId);}catch{}
 const zone=d.entry.closest('.r8-fl-zone');zone?.classList.remove('r8-fl-dragging');zone?.querySelectorAll('.r8-fl-target').forEach(el=>el.classList.remove('r8-fl-target'));d.entry.style.translate='';d.entry.classList.remove('r8-fl-moving');
 if(e.type!=='pointercancel'&&d.moved&&d.target!==null)r8MoveFL(d.id,d.target);
}
function openFabledModal(){fabledTab='fabled';document.querySelectorAll('[data-fabled-tab]').forEach(b=>b.classList.toggle('active',b.dataset.fabledTab===fabledTab));populateFabledOptions();showModal('add-fabled-modal');}
function populateFabledOptions(){const available=state.official.filter(r=>r.team===fabledTab).sort((a,b)=>a.name.localeCompare(b.name));$('fabled-select').innerHTML=`<option value="">Select a ${fabledTab==='fabled'?'Fabled':'Loric'}…</option>`+available.map(r=>`<option value="${safe(r.id)}">${safe(r.name)}</option>`).join('');$('fabled-live-preview').textContent='Select a '+(fabledTab==='fabled'?'Fabled':'Loric')+' character below.';}
function refreshFabledPreview(){const r=state.official.find(x=>x.id===$('fabled-select').value);$('fabled-live-preview').innerHTML=r?`<div class="fabled-preview-card team-${safe(r.team)}">${icon(r)}<div><strong>${safe(r.name)}</strong><p>${safe(r.ability)}</p></div></div>`:`Select a ${fabledTab==='fabled'?'Fabled':'Loric'} character below.`;}
function addSelectedFabled(){const id=$('fabled-select').value;if(!id){announce('Choose a Fabled or Loric character first.');return;}
 const r=byId(id);if(!r)return;
 if(state.selected.includes(id)){announce('That character is already on this script.');return;}
 if(!canAddTomd(r.team))return;
 // Preserve click order across Fabled and Loric categories, including save/load.
 v41FlWarningDismissed=false;state.selected.push(id);markDirty();render();$('add-fabled-modal').hidden=true;
}
function newScriptRule(){
 ruleEditorContext='new';ruleDraft={id:null,instanceId:null,title:'',text:'',border:'none',background:'basic',alignment:'left',x:0,y:0,w:0,scale:1};openRuleEditor();
}
function openRuleEditor(rule,context=null){
 const entering=$('script-rule-modal').hidden;
 if(rule)ruleDraft=structuredClone(rule);
 if(context)ruleEditorContext=context;
 else if(ruleDraft.instanceId)ruleEditorContext='script';
 else if(ruleEditorContext!=='library')ruleEditorContext='new';
 const editingSaved=ruleEditorContext==='library';
 if(ruleDraft.instanceId)clearRuleNotifications();
 const savedSelect=$('rule-saved-select');
 savedSelect.innerHTML='<option value="">Create New Rule</option>'+state.savedRules.map(r=>`<option value="${safe(r.id)}">${safe(r.title)}</option>`).join('');
 savedSelect.value=ruleDraft.libraryId||'';
 $('rule-dialog-title').textContent=editingSaved||ruleDraft.instanceId?'Edit Script Rule':'Add Script Rule';
 $('rule-confirm-add').textContent=editingSaved?'Save':ruleDraft.instanceId?'Done':'Add';
 $('rule-library-save').hidden=editingSaved;
 // The library editor edits one saved object, rather than selecting a different saved object.
 savedSelect.closest('label').hidden=editingSaved;
 $('rule-title').value=ruleDraft.title||'';$('rule-text').value=ruleDraft.text||'';
 $('rule-alignment').value=ruleDraft.alignment||'left';
 if(ruleDraft.border==='burnt'){ruleDraft.border='none';ruleDraft.background='burnt';}
 $('rule-border').value=ruleDraft.border||'none';$('rule-background').value=ruleDraft.background||'basic';
 updateRuleLive();showModal('script-rule-modal');if(entering)focusInitial(editingSaved||ruleDraft.instanceId?'rule-text':'rule-title',editingSaved||ruleDraft.instanceId?'end':'start');
}
function fitRuleModalPreview(){
 const card=$('rule-live-preview')?.querySelector('.v4-rule-paper');if(!card)return;
 // Preview keeps its portrait dimensions as the text changes.
 const min=6.5,max=8.5;
 const fits=n=>{card.style.fontSize=n+'px';return card.scrollHeight<=card.clientHeight+1;};
 let lo=min,hi=max,okay=fits(min);
 if(okay){if(fits(max))lo=max;else for(let i=0;i<10;i++){let mid=(lo+hi)/2;if(fits(mid))lo=mid;else hi=mid;}}
 card.style.fontSize=lo+'px';
 $('rule-live-preview').dataset.overflow=okay?'false':'true';
}
function updateRuleLive(){if(ruleDraft.title!==$('rule-title').value||ruleDraft.text!==$('rule-text').value||((ruleDraft.alignment||'left')!==$('rule-alignment').value)){
 delete ruleDraft.frozenBox;
 ruleDraft.fontBump=0;
 ruleDraft.enlargeDismissed=false;
}ruleDraft.title=$('rule-title').value;ruleDraft.text=$('rule-text').value;ruleDraft.alignment=$('rule-alignment').value;ruleDraft.background=$('rule-background').value;const burnt=ruleDraft.background==='burnt';$('rule-border').disabled=burnt;$('rule-border').title=burnt?'Burnt Edge uses its own parchment silhouette.':'Choose a decorative border';if(burnt)$('rule-border').value='none';ruleDraft.border=$('rule-border').value;
 $('rule-live-preview').innerHTML=ruleCardInner(ruleDraft);fitRuleModalPreview();$('rule-library-save').textContent='Save to My Creations';}
function saveEditedLibraryRule(){
 updateRuleLive();
 if(!ruleDraft.title.trim()||!ruleDraft.text.trim()){announce('Enter a title and Rule text first.','4600','error');return;}
 const originalId=ruleDraft.libraryId||ruleDraft.id;
 const idx=state.savedRules.findIndex(r=>r.id===originalId);
 if(idx<0){announce('That saved Rule is no longer in My Creations.',4600,'error');return;}
 state.savedRules[idx]={...structuredClone(ruleDraft),id:originalId,instanceId:null,libraryId:originalId};
 $('script-rule-modal').hidden=true;markDirty();renderHomebrew();announce('Script Rule updated successfully.',1900,'success');
}
async function saveRuleToLibrary(){updateRuleLive();if(!ruleDraft.title.trim()||!ruleDraft.text.trim()){announce('Give your Script Rule a title and rule text first.');return;}
 const duplicate=state.savedRules.find(x=>x.title.toLowerCase()===ruleDraft.title.toLowerCase()&&x.id!==ruleDraft.libraryId);if(duplicate&&await v56Decision('Overwrite Script Rule?',`A Script Rule named “${duplicate.title}” already exists in My Creations. Overwrite it?`,'Overwrite')!=='confirm')return;
 const libraryId=duplicate?.id||ruleDraft.libraryId||uniqueCharacterId('rule');ruleDraft.libraryId=libraryId;
 const saved={...structuredClone(ruleDraft),id:libraryId,instanceId:null};state.savedRules=state.savedRules.filter(x=>x.id!==libraryId);state.savedRules.push(saved);
 if(ruleDraft.instanceId){const target=state.scriptRules.find(x=>x.id===ruleDraft.instanceId);if(target)target.libraryId=libraryId;}
 $('rule-library-save').textContent='Save to My Creations';$('script-rule-modal').hidden=true;markDirty();renderHomebrew();announce('Saved to My Creations ✓',1800);
}
function isRuleWarningNotice(notice){return /Script Rule.*(too long|fit|obscur|room|shorten|overlap|replac)/i.test(notice?.msg||'');}
function clearRuleNotifications(){
 for(let i=noticeQueue.length-1;i>=0;i--)if(isRuleWarningNotice(noticeQueue[i]))noticeQueue.splice(i,1);
 if(activeNotice&&isRuleWarningNotice(activeNotice)){
  v71CancelNoticeMotion();$('toast').classList.remove('show');activeNotice=null;
 }
 if(['rule-overflow','rule-title','rule-insert-space','rule-attempt-overflow'].includes(v41HeaderWarningKind)){
  $('v41-header-status').hidden=true;v41HeaderWarningKind='';
 }
 pendingRuleError=false;v41RuleTitleIssueDismissed=false;v41RuleTitleChangeKind=null;
 showNextNotice();
}
function showRuleOverflowNotice(){
 // Use the universal notification strip, above every modal, and leave the draft open.
 clearRuleNotifications();
 pendingRuleError=true;deferToastForLayoutWarning();
 const status=$('v41-header-status');positionNotificationArea();
 status.hidden=false;status.dataset.kind='error';v41HeaderWarningKind='rule-attempt-overflow';
 $('v41-header-status-text').textContent='Script Rule text is too long to fit within the available space. Please shorten the text.';
 $('v41-header-status-actions').hidden=false;
 $('v41-warning-no').hidden=true;$('v41-warning-yes').hidden=true;$('v41-warning-dismiss').hidden=false;
}
function clearRuleOverflowNotice(){
 pendingRuleError=false;
 if(v41HeaderWarningKind==='rule-attempt-overflow'){$('v41-header-status').hidden=true;v41HeaderWarningKind='';}
 for(let i=noticeQueue.length-1;i>=0;i--)if(noticeQueue[i].msg?.startsWith('Script Rule text is too long'))noticeQueue.splice(i,1);
 if(activeNotice?.msg?.startsWith('Script Rule text is too long')){
  v71CancelNoticeMotion();$('toast').classList.remove('show');activeNotice=null;showNextNotice();
 }
}
// Measure the real sheet without changing the visible collection or browser scroll.
function v97WithMeasuredBuilder(fn){
 const builder=$('builder-view');
 if(state.view==='builder'||!builder||builder.classList.contains('v97-rule-measure'))return fn();
 const main=builder.parentElement,header=main.querySelector('.topbar'),bounds=main.getBoundingClientRect(),wasInert=builder.inert;
 builder.style.setProperty('--v97-measure-width',Math.max(1,bounds.width)+'px');
 builder.style.setProperty('--v97-measure-height',Math.max(1,bounds.height-(header?.getBoundingClientRect().height||0))+'px');
 builder.inert=true;builder.classList.add('v97-rule-measure','active-view');
 try{return fn();}finally{builder.classList.remove('v97-rule-measure','active-view');builder.inert=wasInert;builder.style.removeProperty('--v97-measure-width');builder.style.removeProperty('--v97-measure-height');}
}
function v97CollectionRule(op){return op.origin==='library'&&op.returnView==='homebrew';}
let v97RuleTrialActive=false;
function ruleTrialFits(rule,replace=false,stayInCollection=false){
 const wasDecor=structuredClone(state.decorPositions),wasRules=structuredClone(state.scriptRules),wasExtra=Number(state.decorPositions.__v41RuleHeaderExtra)||0;
 const existing=state.scriptRules[0];
 const item={...structuredClone(rule),id:rule.instanceId||uniqueCharacterId('sr'),instanceId:null,x:0,y:0};
 const wasAuto=v41FlAutoChecking,wasTrial=v97RuleTrialActive;
 let fitAt=null,originalSheet=null,trialSheet=null;
 // The same calculation is used for Add, Edit and library replacement.
 try{
  if(!stayInCollection){if(state.view!=='builder')switchView('builder');if(state.previewPage!==1)setPreviewPage(1);}
  v41FlAutoChecking=true;v97RuleTrialActive=true;
  state.scriptRules=replace&&existing?[item]:[...wasRules,item];
  // Fitting improves monotonically as the first separator moves down.
  // Check at 0 then at the maximum, and binary-search the minimum safe shift.
  const fitsAt=extra=>{
   state.decorPositions.__v41RuleHeaderExtra=extra;
   if(!trialSheet){
    originalSheet=$('script-preview');
    if(!originalSheet)return false;
    const holder=document.createElement('div');holder.innerHTML=sheetHtml(false).replace('class="script-sheet"','class="script-sheet" id="script-preview"');
    trialSheet=holder.firstElementChild;trialSheet.style.zoom=originalSheet.style.zoom;originalSheet.replaceWith(trialSheet);
   }
   layoutV41HeaderCore(trialSheet);
   const zone=trialSheet.querySelector('.v41-rule-zone');
   return zone?.dataset.v41RuleOverflow==='false'&&!zone.querySelector('.v41-text-overflow');
  };
  if(fitsAt(0))fitAt=0;
  else if(fitsAt(140)){
   let lo=0,hi=140;
   while(hi-lo>4){
    const mid=Math.floor((lo+hi)/8)*4;
    if(mid<=lo||mid>=hi)break;
    if(fitsAt(mid))hi=mid;else lo=mid;
   }
   fitAt=hi;
  }
 }finally{
  state.scriptRules=wasRules;state.decorPositions=wasDecor;
  if(originalSheet&&trialSheet?.isConnected)trialSheet.replaceWith(originalSheet);
  v41FlAutoChecking=wasAuto;v97RuleTrialActive=wasTrial;
 }
 return fitAt===null?null:{rule:item,extra:fitAt,oldExtra:wasExtra,replace};
}
function applyRuleOperation(op){
 if(!op)return;
 clearRuleNotifications();pendingRuleSpace=null;pendingRuleReplace=null;
 state.scriptRules=op.replace?[structuredClone(op.rule)]:[...state.scriptRules,structuredClone(op.rule)];
 state.decorPositions.__v41RuleHeaderExtra=op.extra;
 $('script-rule-modal').hidden=true;$('rule-replace-modal').hidden=true;
 markDirty();if(v97CollectionRule(op)&&state.view==='homebrew')v97WithMeasuredBuilder(()=>render());else render();
 announce(v97CollectionRule(op)?`${op.rule.title||'Script Rule'} added to script.`:op.editing?'Script Rule updated successfully.':'Script Rule added to the script.',1800,'success');
}
function returnToRuleEditor(op){
 if(!op)return;
 if(op.origin==='modal'){
  ruleDraft=structuredClone(op.draft);ruleEditorContext=op.context||'new';openRuleEditor();
 }else if(op.returnView==='homebrew'&&state.view!=='homebrew')switchView('homebrew');
}
function requestRuleSpace(op){
 const trial=v97CollectionRule(op)?v97WithMeasuredBuilder(()=>ruleTrialFits(op.rule,op.replace,true)):ruleTrialFits(op.rule,op.replace);
 if(!trial){
  if(op.origin==='modal')returnToRuleEditor(op);
  else if(op.returnView==='homebrew'&&state.view!=='homebrew')switchView('homebrew');
  if(v97CollectionRule(op)){clearRuleNotifications();announce('Script Rule text is too long to fit within the available space. Please shorten the text.',5000,'error');}
  else showRuleOverflowNotice();return false;
 }
 const resolved={...trial,...op,rule:trial.rule};
 // All rule placements accept the measured header adjustment automatically.
 applyRuleOperation(resolved);return true;
}
function requestRulePlacement(rule,origin='modal',options={}){
 clearRuleOverflowNotice();
 const op={rule:structuredClone(rule),origin,returnView:options.returnView||state.view,
  draft:origin==='modal'?structuredClone(ruleDraft):null,context:ruleEditorContext,
  editing:!!options.editing,replace:!!options.editing};
 if(!op.editing&&state.scriptRules.length){
  pendingRuleReplace=op;
  $('script-rule-modal').hidden=true;
  showModal('rule-replace-modal');return;
 }
 requestRuleSpace(op);
}
function completeRuleReplacement(yes){
 const op=pendingRuleReplace;pendingRuleReplace=null;$('rule-replace-modal').hidden=true;
 if(!yes){returnToRuleEditor(op);return;}
 if(op){op.replace=true;requestRuleSpace(op);}
}
function completeRuleSpaceDecision(yes){
 const op=pendingRuleSpace;pendingRuleSpace=null;
 $('v41-header-status').hidden=true;v41HeaderWarningKind='';
 if(!op)return;
 if(yes)applyRuleOperation(op);
 else returnToRuleEditor(op);
}
function v97AddCreationToScript(id){
 if(state.selected.includes(id)){announce('Already on script.');return false;}
 const chosen=state.custom.find(r=>r.id===id)||state.overrides[id];if(!chosen)return false;
 const previous=state.scriptRoles[id];state.scriptRoles[id]=rev24.flat(chosen);
 v97WithMeasuredBuilder(()=>toggleRole(id));
 if(!state.selected.includes(id)){if(previous===undefined)delete state.scriptRoles[id];else state.scriptRoles[id]=previous;return false;}
 announce(`${chosen.name} added to script.`,1800,'success');return true;
}
function insertValidatedRule(rule){
 if(pendingRuleSpace||pendingRuleReplace)return false;
 requestRulePlacement(rule,'library',{returnView:state.view});
 return true;
}
function addRuleToScript(){
 updateRuleLive();
 if(!ruleDraft.title.trim()||!ruleDraft.text.trim()){announce('Enter a rule title and text first.',4600,'error');return;}
 if(ruleEditorContext==='library'){saveEditedLibraryRule();return;}
 const editing=!!ruleDraft.instanceId;
 requestRulePlacement(ruleDraft,'modal',{editing});
}
let v71SelectionMode=false,v71Selected=new Set();
function v71Collection(){return v90Ordered(homebrewRoles().filter(r=>(r.creationKind==='modified'||!!officialSource(r))===(state.creationsTab==='modified')),state.creationsTab);}
function v71ToggleSelection(id){if(!v71SelectionMode)return;if(v71Selected.has(id))v71Selected.delete(id);else v71Selected.add(id);v71SyncSelection();}
function v71SyncSelection(){
 const c=v71Collection();
 const valid=new Set(c.map(r=>r.id));
 v71Selected=new Set([...v71Selected].filter(id=>valid.has(id)));
 for(const el of $('homebrew-gallery').querySelectorAll('[data-v71-card]')){
  const on=v71Selected.has(el.dataset.v71Card);
  el.classList.toggle('v71-selected',on);
  const cb=el.querySelector('[data-v71-select]');
  if(cb)cb.checked=on;
 }
 const count=$('v71-selection-count');
 if(count)count.textContent=`${v71Selected.size} of ${c.length} selected`;
 const del=$('v71-delete-selected');
 if(del){
  del.disabled=!v71Selected.size;
  del.textContent=`Delete Selected (${v71Selected.size})`;
 }
}
function v71ExitSelection(){v71SelectionMode=false;v71Selected.clear();}
function v71Actions(r,rule=false){const id=safe(r.id),name=safe(rule?r.title:r.name);if(v71SelectionMode&&!rule)return `<label class="v71-select-box"><input type="checkbox" data-v71-select="${id}" aria-label="Select ${name}" ${v71Selected.has(r.id)?'checked':''}></label><div class="card-actions v71-card-actions v90-selection-spacer" aria-hidden="true"></div>`;return `${!rule&&r.creationKind==='homebrew'?rev24.button('character',r.id):''}<button type="button" class="modal-x v71-delete v71-hover-action" ${rule?'data-rule-delete-library':'data-delete-custom'}="${id}" aria-label="Delete ${name}" data-tooltip="Delete ${rule?'Script Rule':'character'}" data-tooltip-delay="400">×</button><div class="card-actions v71-card-actions v71-hover-action"><button type="button" ${rule?'data-rule-edit-library':'data-edit'}="${id}">✎ Edit</button><button type="button" ${rule?'data-rule-add-library':'data-add-creation'}="${id}">+ Add to Script</button></div>`;}
function v71NightStatus(r,n){if(r.sssNightUnresolved?.includes(n)||(r.sssNightConfirmed===false&&!Array.isArray(r.sssNightUnresolved)&&nightValueFor(r,n)<=0))return 'Position needs review';const pos=nightValueFor(r,n);return pos>0?'Wakes · '+String(Number(pos.toPrecision(12))):'Does not wake';}
function v71Completion(r){const tabs=window.SSSWorkshop?.savedCompletion(r)||[];return `<div class="v71-completion"><span class="v71-field">Workshop Completion</span><div class="v71-completion-row">${tabs.map(t=>`<button type="button" class="v71-tab-tick ${t.done?'complete':''}" data-v71-tab="${t.key}" data-v71-edit="${safe(r.id)}" data-tooltip="${safe(t.name)} — ${t.done?'Complete':'Incomplete'}" data-tooltip-delay="400" aria-label="${safe(t.name)} — ${t.done?'Complete':'Incomplete'}" ${v71SelectionMode?'disabled':''}>${t.done?'✓':'○'}</button>`).join('')}<span>${tabs.filter(t=>t.done).length}/${tabs.length}</span></div></div>`;}
function galleryCharacterCard(r){return `<div class="homebrew-card sss-gallery-card v71-card ${v71SelectionMode?'v71-selecting':''}" data-v71-card="${safe(r.id)}" ${v90CardAttrs(r.id,state.creationsTab,r.team,!v71SelectionMode)}><div class="sss-gallery-identity" data-team="${safe(r.team)}">${icon(r)}<strong>${safe(r.name)}</strong></div>${indicatorFor(r)}${v71Actions(r)}</div>`;}
function v71ListCard(r){const tags=(r.sssHealth?.tags||[]).filter(t=>typeof t==='string');return `<div class="homebrew-card v71-list-card v71-card ${v71SelectionMode?'v71-selecting':''}" data-v71-card="${safe(r.id)}" ${v90CardAttrs(r.id,state.creationsTab,r.team,!v71SelectionMode)}><div class="v71-list-content"><div class="v71-list-head">${icon(r)}<div><strong>${safe(r.name)} ${indicatorFor(r)}</strong><span class="v71-team">${safe(LABELS[r.team]||r.team)}</span></div></div><div class="v71-ability" tabindex="0" aria-label="Character ability">${safe(r.ability||'')}</div><div class="v71-mechanics"><div class="v72-night-fields"><div><span class="v71-field">First Night:</span><span>${safe(v71NightStatus(r,'firstNight'))}</span></div><div><span class="v71-field">Other Nights:</span><span>${safe(v71NightStatus(r,'otherNight'))}</span></div></div>${v71Completion(r)}</div><div class="v71-keywords" tabindex="0" aria-label="Keywords"><span class="v71-field">Keywords</span> ${tags.length?tags.map(t=>`<span class="v71-keyword">${safe(window.SSSWorkshop?.keywordLabel(t)||t)}</span>`).join(' '):'<span class="v71-muted">None assigned</span>'}</div></div>${v71Actions(r)}</div>`;}
function switchCreationsTab(tab){const next=['homebrew','modified','rules'].includes(tab)?tab:'homebrew';if(next!==state.creationsTab){if(v93PendingDrop)v93ClearSpecialDrop(v93PendingDrop);v71ExitSelection();}state.creationsTab=next;state.homeView=state.homeViews[state.creationsTab]||'compact';renderHomebrew();}
function renderHomebrew(){const tab=state.creationsTab,c=v71Collection();document.querySelectorAll('[data-creations-tab]').forEach(b=>b.classList.toggle('active',b.dataset.creationsTab===tab));$('homebrew-view-controls').hidden=tab==='rules';$('create-custom').textContent=tab==='rules'?'+ Create Script Rule':'+ Create New Character';$('create-custom').hidden=tab==='modified';$('homebrew-total').textContent=tab==='rules'?`${state.savedRules.length} saved rules`:`${c.length} saved characters`;const actions=$('v71-collection-actions');actions.innerHTML=tab==='rules'?'':v71SelectionMode?'<span id="v71-selection-count"></span><button class="button outline" id="v71-select-all">Select All</button><button class="button outline" id="v71-deselect-all">Deselect All</button><button class="button danger" id="v71-delete-selected">Delete Selected (0)</button><button class="button outline" id="v71-select-done">Done</button>':'<button class="button outline" id="v71-select-start" '+(!c.length?'disabled':'')+'>Select Characters</button>';
 document.querySelectorAll('[data-home-view]').forEach(b=>b.classList.toggle('active',b.dataset.homeView===state.homeView));
 if(tab==='rules'){
  const compact=true;
  $('homebrew-gallery').innerHTML=state.savedRules.length?`<div class="${compact?'homebrew-grid compact sss-gallery-grid v72-rule-grid':'homebrew-grid'}">${v90Ordered(state.savedRules,"rules").map(r=>`<div ${v90CardAttrs(r.id,"rules","rules")} class="homebrew-card v71-card ${compact?'sss-gallery-card v71-rule-gallery':'v71-list-card v71-rule-list'}">${compact?`<div class="v73-rule-heading" data-tooltip="${safe(r.title)}" data-tooltip-delay="500">${safe(r.title||'Script Rule')}</div><div class="rule-library-thumb">${ruleCardInner(r,{showTitle:false})}</div>`:`<div class="v71-list-content"><div class="v71-list-head"><strong>${safe(r.title)}</strong><span class="v71-team">SCRIPT RULE</span></div><div class="v71-ability" tabindex="0">${safe(r.text)}</div></div>`}${v71Actions(r,true)}</div>`).join('')}</div>` :'<p class="empty-state">No Script Rules saved yet.</p>';
  v93RefreshPendingGap(tab);
  return;
 }
 $('homebrew-gallery').innerHTML=c.length?CATEGORIES.map(team=>{
  const items=c.filter(r=>r.team===team);
  if(!items.length)return '';
  return `<section class="home-section"><div class="home-section-title">${safe(LABELS[team]||team)} <small>${items.length}</small></div><div class="homebrew-grid ${state.homeView==='compact'?'compact':''}">${items.map(r=>state.homeView==='compact'?galleryCharacterCard(r):v71ListCard(r)).join('')}</div></section>`;
 }).join(''):'<p class="empty-state">Nothing saved in this section yet.</p>';if(v71SelectionMode)v71SyncSelection();v93RefreshPendingGap(tab);}
async function v71BulkDelete(){
 const ids=new Set(v71Selected),tab=state.creationsTab;
 if(!ids.size||!v71SelectionMode||tab==='rules')return;
 const n=ids.size;
 if(await v56Decision(`Delete ${n} selected ${n===1?'character':'characters'}?`,'These characters will be permanently removed from My Creations. Your current script and saved projects will not be affected.','Delete Characters')!=='confirm')return;
 if(state.creationsTab!==tab||!v71SelectionMode)return;
 const before={custom:structuredClone(state.custom),overrides:structuredClone(state.overrides),scriptRoles:structuredClone(state.scriptRoles)};
 for(const id of ids){
  const r=byId(id);
  if(r&&state.selected.includes(id)&&!state.scriptRoles[id])state.scriptRoles[id]=structuredClone(r);
  delete state.overrides[id];
 }
 state.custom=state.custom.filter(r=>!ids.has(r.id));
 if(!persist()){
  Object.assign(state,before);
  announce('Could not delete characters. Your collection is unchanged.',3000,'error');
  renderHomebrew();
  return;
 }
 v71ExitSelection();
 render();
 announce(`${n} character${n===1?'':'s'} deleted from My Creations.`);
}
function v71CollectionClick(e){
 const t=e.target;
 if(!t.closest('#homebrew-view'))return;
 const action=t.closest('button');
 if(action?.id==='v71-select-start'){
  v71SelectionMode=true;
  v71Selected.clear();
  renderHomebrew();
  return;
 }
 if(action?.id==='v71-select-done'){v71ExitSelection();renderHomebrew();return;}
 if(action?.id==='v71-select-all'){
  v71Selected=new Set(v71Collection().map(r=>r.id));
  v71SyncSelection();
  return;
 }
 if(action?.id==='v71-deselect-all'){v71Selected.clear();v71SyncSelection();return;}
 if(action?.id==='v71-delete-selected'){v71BulkDelete();return;}
 const card=t.closest('[data-v71-card]');
 if(card&&v71SelectionMode){
  if(t.closest('.v71-select-box'))return;
  e.preventDefault();
  e.stopImmediatePropagation();
  v71ToggleSelection(card.dataset.v71Card);
  return;
 }
 const tick=t.closest('[data-v71-tab]');
 if(tick){
  e.stopImmediatePropagation();
  openCharacterEditor(tick.dataset.v71Edit,'homebrew');
  SSSWorkshop.tab(tick.dataset.v71Tab);
  return;
 }
}

function r101TidyTwoFL(){
 if(state.scriptRules.length||r8FLCount()!==2)return null;
 const slots=r9HomeSlots(),occupied=slots.map((r,i)=>r?i:-1).filter(i=>i>=0),upper=occupied.find(i=>i%2===0),lower=occupied.find(i=>i%2===1);
 if(upper===undefined||lower===undefined||r9Left(upper)===r9Left(lower))return null;
 const target=r9Left(lower)?0:2;if(slots[target])return null;
 const role=slots[lower];r8SetSlot(role.id,target);return {id:role.id,from:lower,to:target};
}
function removeRoleWithUndo(id){
 const role=byId(id);
 if(!role||!state.selected.includes(id))return;
 const original=state.selected.slice(),index=original.indexOf(id),identity=state.scriptRoles;
 const snapshot=structuredClone(identity[id]||(isCustom(role)?role:null));
 const decor=structuredClone(state.decorPositions[id]),night=structuredClone(state.nightOverrides);
 const travellerZone=state.backZones.indexOf('travellers'),travellerEnabled=state.backEnabled.travellers;
 const nights=['firstNight','otherNight'];

 state.selected=original.filter(x=>x!==id);
 delete identity[id];
 delete state.decorPositions[id];
 const tidy=r8IsFL(role.team)?r101TidyTwoFL():null;
 for(const key of nights){
  const order=state.nightOverrides?.[key];
  if(Array.isArray(order))state.nightOverrides[key]=order.filter(x=>x!==id);
 }
 clearPendingNight();
 markDirty();
 render();
 $('delete-undo').hidden=true;

 // A project change or manual re-add invalidates this Undo.
 const valid=()=>state.scriptRoles===identity&&!state.selected.includes(id);
 function restoreNightOrder(){
  if(!night)return;
  state.nightOverrides=state.nightOverrides||{};
  for(const key of nights){
   const saved=night[key];
   if(!Array.isArray(saved)||!saved.includes(id))continue;
   const order=state.nightOverrides[key]||nightEntries(key).map(e=>e.id).filter(x=>x!==id);
   const next=saved.slice(saved.indexOf(id)+1).find(x=>order.includes(x));
   if(!order.includes(id))order.splice(next?order.indexOf(next):order.length,0,id);
   state.nightOverrides[key]=order;
  }
 }
 function undo(){
  if(!valid()||!canAddTomd(role.team))return;
  if(snapshot)identity[id]=structuredClone(snapshot);
  // Reinsert relative to surviving neighbours, preserving edits made since removal.
  const selected=state.selected;
  const next=original.slice(index+1).find(x=>selected.includes(x));
  const prev=original.slice(0,index).reverse().find(x=>selected.includes(x));
  const at=next?selected.indexOf(next):prev?selected.indexOf(prev)+1:Math.min(index,selected.length);
  selected.splice(at,0,id);
  if(role.team==='traveller'&&travellerEnabled){
   const zones=state.backZones;
   if(!zones.includes('travellers')&&travellerZone>=0&&zones[travellerZone]===null)zones[travellerZone]='travellers';
   r81RequestTravellerSlide();
  }
  if(decor!==undefined)state.decorPositions[id]=decor;
  if(tidy&&state.decorPositions[tidy.id]?.flSlot===tidy.to)r8SetSlot(tidy.id,tidy.from);
  restoreNightOrder();
  markDirty();
  render();
 }
 announceAction(`${role.name} removed.`,'Undo',undo,V71_NOTICE.short,{routineRemoval:true,valid});
}
function undoRoleRemoval(){if(activeNotice?.routineRemoval)v70CloseNotice(true);}

function bindV4(){
 document.addEventListener('keydown',e=>{if(e.key!=='Enter'||e.shiftKey||e.ctrlKey||e.altKey||e.metaKey||e.isComposing||e.keyCode===229||e.repeat)return;
 const map={'meta-name':'meta-apply','meta-author':'meta-apply','rule-title':'rule-confirm-add','rule-text':'rule-confirm-add'},id=map[e.target.id];if(!id||e.target.closest('.modal-backdrop')?.hidden)return;const primary=$(id);if(!primary||primary.disabled||primary.hidden)return;e.preventDefault();primary.click();});

 document.addEventListener('click',v71CollectionClick,true);document.addEventListener('change',e=>{if(v71SelectionMode&&e.target.matches('[data-v71-select]')){const id=e.target.dataset.v71Select;if(e.target.checked)v71Selected.add(id);else v71Selected.delete(id);v71SyncSelection();}},true);
 document.addEventListener('keydown',e=>{
  const entry=e.target.closest?.('[data-r8-fl-drag]');
  if(!entry||!e.altKey||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
  e.preventDefault();
  const i=Number(entry.closest('.r8-fl-slot').dataset.r8Slot),row=[0,4,6,2],cols=state.scriptRules.length?[0,2]:row,base=i-i%2,col=cols.indexOf(base),nextCol=col+(e.key==='ArrowLeft'?-1:1),target=e.key==='ArrowUp'||e.key==='ArrowDown'?base+(e.key==='ArrowDown'?1:0):(cols[nextCol]??base)+i%2;
  if(r8MoveFL(entry.dataset.extraId,target))document.querySelector(`[data-r8-fl-drag][data-extra-id="${CSS.escape(entry.dataset.extraId)}"]`)?.focus();
 });document.addEventListener('pointerdown',v41BeginFlDrag);document.addEventListener('pointermove',v41MoveFlDrag);document.addEventListener('pointerup',v41EndFlDrag);document.addEventListener('pointercancel',v41EndFlDrag);
 $('v41-warning-no').addEventListener('click',()=>v41RespondToHeaderWarning('no'));
 $('v41-warning-yes').addEventListener('click',()=>v41RespondToHeaderWarning('yes'));
 $('v41-warning-dismiss').addEventListener('click',()=>v41RespondToHeaderWarning('dismiss'));
 $('toast-dismiss').addEventListener('click',()=>v70CloseNotice(true));$('v70-toast-no').addEventListener('click',()=>v70CloseNotice(false));
 $('rule-saved-select').addEventListener('change',e=>{const id=e.target.value;const src=state.savedRules.find(r=>r.id===id);if(!src){newScriptRule();return;}const keepInstance=ruleDraft.instanceId||null;openRuleEditor({...structuredClone(src),id:null,libraryId:src.id,instanceId:keepInstance});});
 $('undo-character-delete').addEventListener('click',undoRoleRemoval);
 $('filter-fabled').addEventListener('change',e=>{state.fabledFilters.fabled=e.target.checked;renderLibrary();});$('filter-loric').addEventListener('change',e=>{state.fabledFilters.loric=e.target.checked;renderLibrary();});

 $('custom-reset').addEventListener('click',()=>{
  const r=byId(editor.editingId),original=state.official.find(x=>x.id===officialSource(r));
  if(!original){
   announce('Original official character could not be found.');
   return;
  }
  $('character-reset-message').textContent=`This will restore ${r.name} to its original official character, ${original.name}, including name, ability, reminders and night-order settings. Changes on this script will be lost.`;
  showModal('character-reset-modal');
 });
 $('reset-no').addEventListener('click',()=>{$('character-reset-modal').hidden=true;});$('reset-yes').addEventListener('click',resetEditedCharacter);
 $('save-character-script').addEventListener('click',()=>completeCharacterSave('script'));$('save-character-creations').addEventListener('click',offerSaveToLibrary);$('cancel-character-choice').addEventListener('click',()=>{$('character-save-choice').hidden=true;suspendCharacterEditor(false);});
 $('character-overwrite').addEventListener('click',()=>{if(!pendingRoleConflict)return;completeCharacterSave('library',pendingRoleConflict.id);});
 $('character-rename').addEventListener('click',()=>{$('character-rename-label').hidden=false;$('character-rename-confirm').hidden=false;$('character-rename-input').value=pendingRoleSave?.role.name+' Plus';$('character-rename-input').focus();});
 $('character-rename-confirm').addEventListener('click',()=>{
  const name=$('character-rename-input').value.trim();
  if(!name){announce('Enter a name first.');return;}
  if(state.custom.some(r=>r.name.trim().toLowerCase()===name.toLowerCase())){
   announce('That name is already used. Please choose another.');
   return;
  }
  pendingRoleSave.role.name=name;
  completeCharacterSave('library');
 });
 $('character-conflict-cancel').addEventListener('click',()=>{$('character-conflict-modal').hidden=true;pendingRoleConflict=null;suspendCharacterEditor(false);});
 document.querySelectorAll('[data-fabled-tab]').forEach(b=>b.addEventListener('click',()=>{fabledTab=b.dataset.fabledTab;document.querySelectorAll('[data-fabled-tab]').forEach(x=>x.classList.toggle('active',x===b));populateFabledOptions();}));
 $('fabled-select').addEventListener('change',refreshFabledPreview);$('fabled-confirm-add').addEventListener('click',addSelectedFabled);
 for(const id of ['rule-title','rule-text','rule-border','rule-background','rule-alignment'])$(id).addEventListener('input',updateRuleLive);
 $('rule-confirm-add').addEventListener('click',addRuleToScript);
 $('delete-creation-confirm').addEventListener('click',confirmDeleteCreation);
 $('delete-creation-cancel').addEventListener('click',()=>{pendingCreationDelete=null;$('delete-creation-modal').hidden=true;v93CancelCreationDecision();});
 $('slide-picker-cancel').addEventListener('click',()=>{pendingSlideZone=null;pendingSlideType=null;$('add-slide-modal').hidden=true;});
 $('slide-picker-add').addEventListener('click',acceptSlidePicker);

 $('night-save-script').addEventListener('click',()=>commitNightScope('script'));
 $('night-save-library').addEventListener('click',()=>commitNightScope('library'));
 $('night-scope-cancel').addEventListener('click',()=>{pendingNightScope=null;closeModals();});
 $('preset-save').addEventListener('click',beginPresetSave);
 $('r15-preset-new').addEventListener('change',r15SyncPresetSave);
 $('r15-preset-overwrite').addEventListener('change',r15SyncPresetSave);
 $('preset-name-input').addEventListener('input',r15SyncPresetSave);
 $('preset-name-input').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();r15ConfirmPresetSave();}});
 $('r13-preset-target').addEventListener('change',r15SyncPresetSave);
 $('r15-preset-confirm').addEventListener('click',r15ConfirmPresetSave);
 $('preset-delete').addEventListener('click',()=>askPresetAction('delete'));
 $('preset-confirm-no').addEventListener('click',()=>{pendingPresetAction=null;closeModals();});
 $('preset-confirm-yes').addEventListener('click',finishPresetAction);
 $('design-presets-list').addEventListener('click',e=>{const b=e.target.closest('[data-preset-select]');if(!b)return;selectedPresetId=b.dataset.presetSelect;applyDesignPreset();});

 $('night-edit-button').addEventListener('click',()=>{switchView('night');setNightView('list');});
 $('jinx-change-no').addEventListener('click',()=>{pendingJinxChange=null;$('jinx-change-modal').hidden=true;});
 $('jinx-change-yes').addEventListener('click',()=>{
  if(!pendingJinxChange)return;
  const {id,reinstate}=pendingJinxChange;
  if(reinstate)state.hiddenJinxes=state.hiddenJinxes.filter(k=>k!==id);else if(!state.hiddenJinxes.includes(id))state.hiddenJinxes.push(id);
  pendingJinxChange=null;
  $('jinx-change-modal').hidden=true;
  markDirty();
  renderPreview();
  announce(reinstate?'Jinx reinstated.':'Jinx removed from this script.');
 });
 $('delete-jinx-cancel').addEventListener('click',()=>{pendingJinxDelete=null;$('delete-jinx-modal').hidden=true;});
 $('delete-jinx-confirm').addEventListener('click',()=>{if(pendingJinxDelete&&!state.hiddenJinxes.includes(pendingJinxDelete)){state.hiddenJinxes.push(pendingJinxDelete);markDirty();}pendingJinxDelete=null;$('delete-jinx-modal').hidden=true;renderPreview();announce('Jinx removed from this script.');});
 $('rule-replace-no').addEventListener('click',()=>completeRuleReplacement(false));
 $('rule-replace-yes').addEventListener('click',()=>completeRuleReplacement(true));$('rule-library-save').addEventListener('click',saveRuleToLibrary);
 document.addEventListener('click',e=>{
  const titleArrow=e.target.closest('[data-title-direction]');if(titleArrow){r101CycleTitle(titleArrow);return;}
  const zAdd=e.target.closest('[data-back-zone-add]');if(zAdd){openSlidePicker(Number(zAdd.dataset.backZoneAdd));return;}
  const tokenRemove=e.target.closest('[data-r86-remove]');if(tokenRemove){removeRoleWithUndo(tokenRemove.dataset.r86Remove);return;}
  const zRemove=e.target.closest('[data-back-zone-remove]');if(zRemove){removeBackSlide(Number(zRemove.dataset.backZoneRemove));return;}
  const choice=e.target.closest('[data-slide-picker-choice]');if(choice&&!choice.disabled){pendingSlideType=choice.dataset.slidePickerChoice;updateSlidePicker();return;}
  const jRemove=e.target.closest('[data-jinx-remove]');if(jRemove){promptJinxChange(jRemove.dataset.jinxRemove,false);return;}
  const jRestore=e.target.closest('[data-jinx-reinstate]');if(jRestore){promptJinxChange(jRestore.dataset.jinxReinstate,true);return;}
  const ruleRemove=e.target.closest('[data-remove-script-rule]');if(ruleRemove){state.scriptRules=state.scriptRules.filter(r=>r.id!==ruleRemove.dataset.removeScriptRule);if(!state.scriptRules.length){state.decorPositions.__v41RuleHeaderExtra=0;}clearRuleNotifications();pendingRuleSpace=null;markDirty();render();return;}
  const a=e.target.closest('[data-open-fabled]');if(a){openFabledModal();return;}
  const b=e.target.closest('[data-open-rule]');if(b){newScriptRule();return;}
  const edit=e.target.closest('[data-edit-paper]');if(edit){openCharacterEditor(edit.dataset.editPaper,'builder');return;}
  const del=e.target.closest('[data-delete-paper]');if(del){removeRoleWithUndo(del.dataset.deletePaper);return;}
  const backJinxRemove=e.target.closest('[data-back-jinx-remove]');if(backJinxRemove){
   const key=backJinxRemove.dataset.backJinxRemove,j=getJinxes().find(x=>x.id===key);
   if(j){
    const a=byId(j.a)||state.official.find(x=>x.id===j.a),b=byId(j.b)||state.official.find(x=>x.id===j.b);
    pendingJinxDelete=key;
    $('delete-jinx-message').textContent=`Remove the Jinx between ${a?.name||j.a} and ${b?.name||j.b} from this script? Its character tokens will remain.`;
    showModal('delete-jinx-modal');
   }
   return;
  }
  const restore=e.target.closest('[data-jinx-restore]');if(restore){state.hiddenJinxes=state.hiddenJinxes.filter(x=>x!==restore.dataset.jinxRestore);markDirty();renderPreview();return;}
  const hide=e.target.closest('[data-jinx-hide]');if(hide){if(!state.hiddenJinxes.includes(hide.dataset.jinxHide))state.hiddenJinxes.push(hide.dataset.jinxHide);markDirty();renderPreview();return;}
  const remove=e.target.closest('[data-element-remove]');if(remove){
   const id=remove.dataset.elementRemove;
   if(supplementKind(id)==='rule'){
    state.scriptRules=state.scriptRules.filter(r=>r.id!==id);
    if(!state.scriptRules.length){state.decorPositions.__v41RuleHeaderExtra=0;}
    clearRuleNotifications();
    pendingRuleSpace=null;
   }else{
    const fl=r8IsFL(byId(id)?.team);
    state.selected=state.selected.filter(x=>x!==id);
    delete state.decorPositions[id];
    if(fl)r101TidyTwoFL();
   }
   markDirty();
   render();
   return;
  }
  const editEl=e.target.closest('[data-element-edit]');if(editEl){const rule=state.scriptRules.find(r=>r.id===editEl.dataset.elementEdit);if(rule){ruleDraft={...structuredClone(rule),instanceId:rule.id};ruleEditorContext='script';openRuleEditor();}return;}
  const tab=e.target.closest('[data-creations-tab]');if(tab){switchCreationsTab(tab.dataset.creationsTab);return;}
  const add=e.target.closest('[data-add-creation]');if(add){v97AddCreationToScript(add.dataset.addCreation);return;}
  const ruleAdd=e.target.closest('[data-rule-add-library]');if(ruleAdd){const src=state.savedRules.find(x=>x.id===ruleAdd.dataset.ruleAddLibrary);if(src){insertValidatedRule({...structuredClone(src),libraryId:src.id});}return;}
  const ruleEdit=e.target.closest('[data-rule-edit-library]');if(ruleEdit){const src=state.savedRules.find(x=>x.id===ruleEdit.dataset.ruleEditLibrary);if(src){ruleDraft={...structuredClone(src),id:null,libraryId:src.id,instanceId:null};ruleEditorContext='library';openRuleEditor();}return;}
  const ruleDelete=e.target.closest('[data-rule-delete-library]');if(ruleDelete){
   const rule=state.savedRules.find(x=>x.id===ruleDelete.dataset.ruleDeleteLibrary);
   if(rule){
    pendingCreationDelete='rule:'+rule.id;
    $('delete-creation-title').textContent='Delete Script Rule?';
    $('delete-creation-message').textContent=`Delete “${rule.title}” from My Creations? Any copy already on your script will remain.`;
    showModal('delete-creation-modal');
   }
   return;
  }
 });
 document.addEventListener('pointermove',e=>{lastPointerPosition.x=e.clientX;lastPointerPosition.y=e.clientY;const popup=$('global-tooltip');if(!popup.hidden){positionV61Tooltip(popup,e.clientX,e.clientY);}});
 // Consistent cursor-adjacent tooltips, generally 800ms, 400ms for origin and jinx restore icons.
 document.addEventListener('pointerover',e=>{
  lastPointerPosition.x=e.clientX;
  lastPointerPosition.y=e.clientY;
  const anchor=e.target.closest('[data-tooltip],button[title]');
  if(anchor&&anchor.title&&!anchor.dataset.tooltip){
   anchor.dataset.tooltip=anchor.title;
   anchor.removeAttribute('title');
  }
  if(anchor===tipAnchor)return;
  clearTimeout(tipTimer);
  $('global-tooltip').hidden=true;
  tipAnchor=anchor;
  if(!anchor)return;
  const delay=Number(anchor.dataset.tooltipDelay)||500;
  tipTimer=setTimeout(()=>{
   if(!tipAnchor||!tipAnchor.isConnected)return;
   const popup=$('global-tooltip');
   const key=tipAnchor.dataset.jinxRestore;
   const j=getJinxes().find(x=>x.id===key);
   if(j){
    const a=state.official.find(x=>x.id===j.a),b=state.official.find(x=>x.id===j.b);
    popup.innerHTML=`<span style="color:#a5a5a5">Jinx: </span><span style="color:${['townsfolk','outsider'].includes(a?.team)?'#68a6d0':'#c46b74'}">${safe(a?.name||j.a)}</span><span style="color:#a5a5a5"> ↔ </span><span style="color:${['townsfolk','outsider'].includes(b?.team)?'#68a6d0':'#c46b74'}">${safe(b?.name||j.b)}</span>`;
   }else popup.textContent=tipAnchor.dataset.tooltip;
   popup.classList.toggle('v61-survey-tip',tipAnchor.dataset.v61Tooltip==='true');
   popup.hidden=false;
   const x=lastPointerPosition.x||tipAnchor.getBoundingClientRect().left,y=lastPointerPosition.y||tipAnchor.getBoundingClientRect().bottom;
   positionV61Tooltip(popup,x,y);
  },delay);
 });
 document.addEventListener('pointerout',e=>{if(tipAnchor&&!tipAnchor.contains(e.relatedTarget)){clearTimeout(tipTimer);tipAnchor=null;$('global-tooltip').hidden=true;}});
}

// TEST 13: independent automatic Back Page title sizing, no front-page size coupling.
// Shared line-selection policy: determine wrapping at the minimum, not at the slider position.
function positionV61Tooltip(popup,x,y){const survey=popup.classList.contains('v61-survey-tip'),gap=survey?62:14,w=popup.offsetWidth,h=popup.offsetHeight;popup.style.left=Math.max(8,x+gap+w<=window.innerWidth-8?x+gap:x-gap-w)+'px';popup.style.top=Math.max(8,Math.min(window.innerHeight-h-8,survey?y-h/2:y+gap+h<=window.innerHeight-8?y+gap:y-gap-h))+'px';}
function v100InkLayout(ctx,lines,step){
 const rows=lines.map((line,i)=>{const m=ctx.measureText(line),base=step*(i+.5-lines.length/2);return {m,base,top:base-(m.actualBoundingBoxAscent||0),bottom:base+(m.actualBoundingBoxDescent||0)};});
 const shift=-(Math.min(...rows.map(r=>r.top))+Math.max(...rows.map(r=>r.bottom)))/2;
 return rows.map(r=>({...r,base:r.base+shift,top:r.top+shift,bottom:r.bottom+shift}));
}
function v55TitleLayout(title,font,weight,minSize,maxSize,maxW,maxH=Infinity,lineHeight=1.14,inkHalfHeight=Infinity,centerInkWidth=false){
 const text=String(title||'Untitled Script').trim().replace(/\s+/g,' '),words=text.split(' '),ctx=document.createElement('canvas').getContext('2d');
 const width=(line,size)=>{ctx.font=`${weight} ${size}px ${font}`;const m=ctx.measureText(line);return Math.max(m.width,(m.actualBoundingBoxLeft||0)+(m.actualBoundingBoxRight||0));};
 const fits=(lines,size)=>{
  if(Math.max(...lines.map(l=>width(l,size)))+4>maxW||lines.length*size*lineHeight>maxH)return false;
  if(!Number.isFinite(inkHalfHeight)&&!centerInkWidth)return true;
  // Match the actual SVG renderer baselines, including extreme swashes.
  ctx.textAlign='center';
  const result=v100InkLayout(ctx,lines,size*lineHeight).every(({m,top,bottom})=>{
   const left=m.actualBoundingBoxLeft||0,right=m.actualBoundingBoxRight||0;
   return top>=-inkHalfHeight&&bottom<=inkHalfHeight&&Math.max(left,right)*2+4<=maxW;
  });
  ctx.textAlign='start';return result;
 };
 let lines=[text];
 if(words.length>1&&!fits(lines,minSize)){
  const choices=words.slice(1).map((_,i)=>[words.slice(0,i+1).join(' '),words.slice(i+1).join(' ')]);
  choices.sort((a,b)=>Math.max(...a.map(x=>width(x,minSize)))-Math.max(...b.map(x=>width(x,minSize))));lines=choices[0];
 }
 // Very long unbroken words or unusually narrow zones may need a size below the preferred minimum.
 let lo=1,hi=Math.max(1,maxSize);if(fits(lines,hi))lo=hi;else for(let i=0;i<22;i++){const mid=(lo+hi)/2;if(fits(lines,mid))lo=mid;else hi=mid;}
 return {lines,size:lo};
}
// Reserve existing button rows throughout the slide by default. For the three
// narrow, long-flourish faces, actual ink outside the centred controls may use
// more of the slide. Sample once per font/text/dimensions (never per zoom or
// style), then cheaply test scaled row extents; keep the original fitted size
// if a safe expansion is impossible. Canvas data is temporary and bounded.
const V104_SWASH_GROWTH=Object.freeze({'Chapters':1.22,'A Theme for Murder':1.30,'Fiddums Family':1.18});
const v104BackFitCache=new Map();
function v104SwashFit(base,font,weight,maxSize,maxW,maxH,zoneW,zoneH,controlHalf){
 if(base.lines.length!==1||maxSize<base.size+1)return base;
 const line=base.lines[0],canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)return base;
 const setFont=(size)=>{ctx.font=`${weight} ${size}px ${font}`;ctx.textAlign='center';ctx.textBaseline='alphabetic';};
 setFont(maxSize);const m=ctx.measureText(line),inkH=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;
 const inkW=2*Math.max(m.actualBoundingBoxLeft,m.actualBoundingBoxRight,m.width/2);
 if(!Number.isFinite(inkH)||inkH<=0||!Number.isFinite(inkW)||inkW<=0)return base;
 const edge=7,ref=Math.min(maxSize,maxSize*(zoneH-2*edge)/inkH,maxSize*(maxW-4)/inkW,maxH/1.14);
 if(ref<base.size+1)return base;
 // Sampling dimensions are logical CSS pixels, not scaled page-zoom pixels.
 // Centre the same measured ink as the SVG. Account for outline and depth in
 // the collision guard; a blurred cast shadow is allowed behind editor chrome.
 canvas.width=Math.ceil(zoneW);canvas.height=Math.ceil(zoneH);
 if(canvas.width<1||canvas.height<1||canvas.width*canvas.height>700000)return base;
 setFont(ref);const mm=ctx.measureText(line),cx=canvas.width/2,cy=canvas.height/2;
 ctx.fillStyle='#fff';ctx.fillText(line,cx,cy+(mm.actualBoundingBoxAscent-mm.actualBoundingBoxDescent)/2);
 let data;try{data=ctx.getImageData(0,0,canvas.width,canvas.height).data;}catch{return base;}
 const rows=[];
 for(let y=0;y<canvas.height;y++){
  let nearest=Infinity,left=Infinity,right=-Infinity;
  for(let x=0;x<canvas.width;x++)if(data[(y*canvas.width+x)*4+3]>8){
   const dx=x+.5-cx;nearest=Math.min(nearest,Math.abs(dx));left=Math.min(left,dx);right=Math.max(right,dx);
  }
  if(Number.isFinite(nearest))rows.push({y:y+.5-cy,nearest,left,right});
 }
 if(!rows.length)return base;
 const half=zoneH/2,limit=half-47,outer=half-edge;
 // A small shift permits asymmetric flourishes to clear the two buttons.
 // Never move the ink centre by more than 12 logical pixels.
 for(let size=ref;size>=base.size+1;size-=.5){
  const k=size/ref;let lo=-12,hi=12;
  for(const row of rows){
   const y=row.y*k;
   lo=Math.max(lo,-outer-y);hi=Math.min(hi,outer-y);
   if(row.nearest*k<=controlHalf+7){lo=Math.max(lo,-limit-y);hi=Math.min(hi,limit-y);}
   // Close/remove button occupies the upper-right corner.
   if(row.right*k>=zoneW/2-48)lo=Math.max(lo,-limit-y);
   if(lo>hi)break;
  }
  if(lo<=hi)return {...base,size,inkShift:Math.min(hi,Math.max(lo,0))};
 }
 return base;
}
// V10.5: Scott approved temporary overlap with the editor-only controls
// for this face. Fit its complete natural ink to the real slide instead,
// preserving exactly the same size across hover, style switches and print.
function v105MurderBackFit(previous,font,weight,maxW,maxH,zoneH){
 const ctx=document.createElement('canvas').getContext('2d');if(!ctx)return previous;
 const fits=size=>{
  ctx.font=`${weight} ${size}px ${font}`;ctx.textAlign='center';
  if(previous.lines.length*size*1.14>maxH)return false;
  return v100InkLayout(ctx,previous.lines,size*1.14).every(({m,top,bottom})=>Math.max(m.width,2*Math.max(m.actualBoundingBoxLeft,m.actualBoundingBoxRight))+4<=maxW&&top>=-zoneH/2+7&&bottom<=zoneH/2-7);
 };
 let lo=previous.size,hi=previous.size*1.25;
 if(fits(hi))lo=hi;
 else for(let i=0;i<18;i++){const mid=(lo+hi)/2;if(fits(mid))lo=mid;else hi=mid;}
 return lo>previous.size+.05?{...previous,size:lo,inkShift:0}:previous;
}
function v104BackTitleLayout(title,font,weight,id,factor,maxW,maxH,zoneW,zoneH,epoch,controlHalf){
 const key=JSON.stringify([title,font,weight,id,factor,maxW,maxH,zoneW,zoneH,epoch,controlHalf]);
 const cached=v104BackFitCache.get(key);if(cached)return cached;
 const old=V98_TITLE_FACTORS[id]||factor;
 const base=v55TitleLayout(title,font,weight,58*Math.min(factor,old),145*factor,maxW,maxH,1.14,Math.max(1,zoneH/2-47));
 let best=base;
 if(id==='Dumbledor')best={...base,size:base.size*.85};
 if(id==='Angel Rhapsody')best={...base,size:base.size*.90};
 if(Object.hasOwn(V104_SWASH_GROWTH,id))try{best=v104SwashFit(base,font,weight,Math.min(145*factor,base.size*V104_SWASH_GROWTH[id]),maxW,maxH,zoneW,zoneH,controlHalf);}catch{}
 if(id==='A Theme for Murder')try{best=v105MurderBackFit(best,font,weight,maxW,maxH,zoneH);}catch{}
 v104BackFitCache.set(key,best);if(v104BackFitCache.size>72)v104BackFitCache.delete(v104BackFitCache.keys().next().value);
 return best;
}
function fitBackTitles(root=document){
 root.querySelectorAll('.back-title:not(.r101-title-outgoing)').forEach(el=>{
  if(el.closest('.v54-print-page'))return;
  const zone=el.closest('.back-zone');if(!zone||!zone.clientWidth||!zone.clientHeight)return;
  const pxPerMm=(el.closest('.back-page-sheet')?.offsetWidth||794)/210, maxW=Math.max(1,zone.clientWidth-pxPerMm-4),maxH=Math.max(1,zone.clientHeight-pxPerMm-4);
  const css=getComputedStyle(el),factor=v104BackTitleFactor();
  const controlHalf=Math.max(0,Math.min(126,(zone.clientWidth-84)/2));
  const best=v104BackTitleLayout(r13RenderedTitle(),css.fontFamily,css.fontWeight||'500',state.design.titleFont,factor,maxW,maxH,zone.clientWidth,zone.clientHeight,v100BackTitleEpoch,controlHalf);
  el.dataset.v104InkShift=String(best.inkShift||0);
  el.style.fontSize=best.size+'px';const face=el.querySelector('.back-title-face');if(face){face.innerHTML=best.lines.map(safe).join('<br>');face.style.transform=best.inkShift?`translateY(${best.inkShift}px)`:'';}
  const extrusion=el.querySelector('.back-title-extrusion');if(extrusion)extrusion.innerHTML=best.lines.map(safe).join('<br>');
  const signature=JSON.stringify([best,css.fontFamily,css.fontWeight,el.clientWidth,el.clientHeight,state.design.backTitleStyle,state.design.backBackground,state.design.titleColor,state.design.backTitleEffects,state.design.enhancedMode,v100BackTitleEpoch]);
  if(el.dataset.v100TitleSignature!==signature||!el.querySelector(".back-title-illustration")){renderIllustratedBackTitle(el,best.lines,best.size);el.dataset.v100TitleSignature=signature;}
 });
}

/* Jinx layouts preserve each entry's icons, entire explanation and hover
   removal control. For 4 and 5 entries, fit the same typography across *all*
   cards, not five independent fonts. This also works in the print preview. */
function fitBackJinxes(root=document){
 for(const list of root.querySelectorAll('.back-jinx-list')){
  if(list.closest('.v54-print-page'))continue;
  if(!list.clientWidth||!list.clientHeight)continue;
  const entries=[...list.querySelectorAll('.back-jinx-entry')];
  const count=entries.length;
  if(!count)continue;
  const multicol=count>=4;
  const baseName=count===5?12:multicol?12.5:13.5;
  const baseBody=count===5?10.7:multicol?11:11.4;
  // More room for the explanation in the two-column designs.
  const baseIcon=count===5?6.3:multicol?7.5:10.3;
  const apply=(factor)=>{
   list.style.setProperty('--jinx-name-size',(baseName*factor).toFixed(2)+'px');
   list.style.setProperty('--jinx-body-size',(baseBody*factor).toFixed(2)+'px');
   list.style.setProperty('--jinx-icon-mm',(baseIcon*factor).toFixed(2)+'mm');
  };
  const fits=()=>entries.every(entry=>{
   const copy=entry.querySelector('.back-jinx-copy');
   if(!copy)return true;
   const e=entry.getBoundingClientRect(),c=copy.getBoundingClientRect();
   const scale=list.getBoundingClientRect().width/Math.max(1,list.clientWidth);
   // Allow a tiny tolerance for fractional letter metrics and print scaling.
   return c.height<=e.height-2*scale+.8 && c.width<=e.width+.8;
  });
  let low=.67,high=1;
  apply(1);
  if(!fits()){
   for(let i=0;i<11;i++){
    const mid=(low+high)/2;apply(mid);
    if(fits())low=mid;else high=mid;
   }
   apply(low);
  }
  list.dataset.overfull=String(!fits());
 }
}

/* True V5: text fitting never changes the fixed zone or its Reader Box.
   Compare unzoomed DOM sizes so the result is stable at every preview zoom. */
function fitBackNightIcons(root=document){
 for(const list of root.querySelectorAll('.back-night-icons')){
  if(list.closest('.v54-print-page'))continue;
  if(!list.clientWidth)continue;
  const icons=[...list.querySelectorAll('.back-icon')];if(!icons.length)continue;
  // Each square remains at the approved original size unless the complete night
  // would exceed its available width; a small overlap halves the visible spacing.
  const available=Math.max(60,list.clientWidth-2);
  const n=icons.length,overlap=.20,full=45;
  const size=Math.max(14,Math.min(full,available/(n*(1-overlap)+overlap)));
  list.style.setProperty('--night-icon-px',size.toFixed(2)+'px');
  list.dataset.fitted=String(size<full-1);
 }
}
function r10FitBackFabled(root){
 for(const list of root.querySelectorAll('.back-fabled[data-r9-count]')){
  if(list.closest('.v54-print-page')||!list.clientWidth||Number(list.dataset.r9Count)<3)continue;
  const zone=list.closest('.back-zone'),host=list.closest('.back-zone-content'),cols=[...list.querySelectorAll(':scope > .back-fabled-col')],count=cols.length;
  if(!zone?.clientHeight||!host||!count)continue;
  const label=host.querySelector('.back-slide-label'),z=zone.getBoundingClientRect().width/zone.offsetWidth;
  if(!z)continue;
  delete list.dataset.overfull;
  function apply(grid,iconSize,nameSize,abilitySize){
   list.dataset.r9Grid=String(grid);list.style.setProperty('--r9-fl-cols',String(grid?2:count));
   list.style.setProperty('--r9-back-icon',iconSize+'px');list.style.setProperty('--r9-back-name',nameSize+'px');list.style.setProperty('--r9-back-ability',abilitySize+'px');
  }
  // Measure actual cards and text within the padded content area. The list
  // itself deliberately fills the zone, so comparing its full scrollHeight to
  // a smaller available height (R9) falsely rejected even short abilities.
  const fit=()=>{
   const a=list.getBoundingClientRect(),h=host.getBoundingClientRect(),b=zone.getBoundingClientRect(),cs=getComputedStyle(list);
   const pad=k=>(parseFloat(cs[k])||0)*z;
   const top=Math.max(a.top+pad('paddingTop'),(label?.getBoundingClientRect().bottom??h.top)+3*z);
   const bottom=Math.min(a.bottom-pad('paddingBottom'),h.bottom-2*z,b.bottom-3*z);
   const left=Math.max(a.left+pad('paddingLeft'),h.left),right=Math.min(a.right-pad('paddingRight'),h.right);
   if(bottom<=top||right<=left||list.scrollHeight>list.clientHeight+2||list.scrollWidth>list.clientWidth+2)return false;
   return cols.every(col=>{
    const role=col.querySelector('.back-fabled-role'),r=role?.getBoundingClientRect();
    if(!r||r.top<top-.7*z||r.bottom>bottom+.7*z||r.left<left-.7*z||r.right>right+.7*z)return false;
    return [...role.querySelectorAll('.back-fabled-copy,strong,p')].every(el=>{
     const q=el.getBoundingClientRect();return q.left>=left-.7*z&&q.right<=right+.7*z&&q.top>=top-.7*z&&q.bottom<=bottom+.7*z&&el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1;
    });
   });
  };
  // Keep 12px ability text wherever possible; try modest icon reduction before
  // reducing text. The approved 1/2-card layout is completely outside this.
  const solve=grid=>{
   const baseIcon=grid?36:count===3?60:56,baseName=grid?13:16,baseAbility=grid?11:12;
   for(let i=baseIcon;i>=baseIcon-14;i-=2){apply(grid,i,baseName,baseAbility);if(fit())return true;}
   for(let step=1;step<=8;step++){const k=1-step*.025;apply(grid,(baseIcon-10)*k,baseName*k,baseAbility*k);if(fit())return true;}
   return false;
  };
  let ok=solve(false);
  if(!ok&&count===4)ok=solve(true);
  if(!ok){apply(false,count===3?40:36,13,10.5);ok=fit();}
  list.dataset.overfull=String(!ok);list.setAttribute('aria-label',ok?'Fabled / Loric characters':'Fabled / Loric slide cannot fit at a readable size.');
 }
}
function fitBackSlides(root=document){
 r81FitTokens(root);
 fitBackNightIcons(root);
 fitBackJinxes(root);
 r10FitBackFabled(root);
 for(const list of root.querySelectorAll('.back-rules-list')){
  if(list.closest('.v54-print-page'))continue;
  if(!list.clientWidth||!list.clientHeight)continue;
  const entries=[...list.querySelectorAll('.back-rule-entry')];
  if(!entries.length)continue;
  // Minimum sizes correspond to the original prototype's 18px / 15px.
  const apply=(t,b)=>{list.style.setProperty('--back-rule-heading-size',t+'px');list.style.setProperty('--back-rule-body-size',b+'px');};
  const available=()=>{
   const style=getComputedStyle(list);
   return list.clientHeight-(parseFloat(style.paddingTop)||0)-(parseFloat(style.paddingBottom)||0);
  };
  const fits=()=>{
   const bounds=entries.map(e=>e.getBoundingClientRect());
   const top=Math.min(...bounds.map(r=>r.top)),bottom=Math.max(...bounds.map(r=>r.bottom));
   const scale=list.getBoundingClientRect().height/Math.max(1,list.clientHeight);
   return (bottom-top)/Math.max(.001,scale) <=available()+.5 && list.scrollWidth<=list.clientWidth+2;
  };
  let high=1,low=0;
  for(let i=0;i<14;i++){
   const mid=(low+high)/2;apply((18+9*mid).toFixed(2),(15+6*mid).toFixed(2));
   if(fits())low=mid;else high=mid;
  }
  apply((18+9*low).toFixed(2),(15+6*low).toFixed(2));
  list.dataset.overfull=String(!fits());
 }
}

/* HF14.2: actual letter-shaped extrusion and shared, non-tiled picture-based texture.
   The title face and connected side walls use the same texture coordinates. Front Script title is untouched. */
let backTitleSvgCounter=0,v100BackTitleEpoch=0;
const SVG_NS='http://www.w3.org/2000/svg';
function v54FitFrontTitle(sheet){
 const head=sheet?.querySelector('.paper-head'),h2=head?.querySelector('h2'),el=h2?.querySelector('.script-title-wrap');if(!el||!head.clientWidth)return;
 h2.style.removeProperty('font-size');h2.style.removeProperty('line-height');const css=getComputedStyle(h2),nominal=parseFloat(css.fontSize)||30;
 // Keep the single/two-line choice independent of the user's requested slider size.
 // A 36 CSS px readable floor for automatic fitting (9.5 mm nominal em); a
 // deliberate smaller slider value remains allowed. Back Page has its own floor.
 const minimum=sheet.dataset.r9TitleFloor==='true'?nominal*Math.min(1,100/(Number(state.design.titleSize)||100)):36*v105ScriptTitleFactor();
 const pageWidth=sheet.offsetWidth||794,side=sheet.dataset.sidebar==='true'?pageWidth*(parseFloat(getComputedStyle(sheet).getPropertyValue('--sidebar-width'))||0)/100:0;
 const baseline=Math.max(24,Math.min(head.clientWidth-48,pageWidth-2*(side+2*pageWidth/210)-8));
 // Scale They Perished from the preceding actual fit, even when the title
 // was width-limited, without changing the user's preferred slider value.
 const reduction=state.design.titleOpticalV1===true&&state.design.titleFont==='They Perished'?.90:1;
 const best=v55TitleLayout(r13RenderedTitle(),css.fontFamily,css.fontWeight||'500',minimum/reduction,nominal/reduction,Math.min(baseline,sheet.v56TitleSafe??Infinity),Infinity,1.06,Infinity,true);
 best.size*=reduction;
 const markup=best.lines.map(safe).join('<br>');for(const face of el.querySelectorAll('.script-title-fill,.script-title-stroke'))if(face.innerHTML!==markup)face.innerHTML=markup;
 el.dataset.v55TitleLines=JSON.stringify(best.lines);h2.style.setProperty('font-size',best.size+'px','important');
 // For two lines, allow tall swashes/descenders to clear the next line.
 // No line-height change for single-line titles or already safe spacing.
 if(best.lines.length>1){
  const ctx=document.createElement('canvas').getContext('2d');
  if(ctx){ctx.font=`${css.fontWeight||'500'} ${best.size}px ${css.fontFamily}`;
   const step=v105FrontLineStep(ctx,best.lines,best.size,1.06*best.size);
   if(step>1.06*best.size+.1)h2.style.setProperty('line-height',step+'px','important');
  }
 }
 const signature=JSON.stringify([best.lines,best.size,css.fontFamily,css.fontWeight,el.clientWidth,el.clientHeight,state.design.titleColor,state.design.backTitleEffects,state.design.enhancedMode]);
 if(state.design.enhancedMode&&(el.dataset.v57Illustration!==signature||!el.querySelector('.back-title-illustration'))){renderIllustratedBackTitle(el,best.lines,best.size);el.dataset.v57Illustration=signature;}
 else if(!state.design.enhancedMode){el.querySelector('.back-title-illustration')?.remove();el.classList.remove('illustrated-ready');delete el.dataset.v57Illustration;}
 if(sheet.id==='script-preview'){v57ReflectSize('title-size',state.design.titleSize,best.size/nominal);if(sheet.dataset.r9TitleFloor==='true'&&!$('title-size').matches(':active')){const slider=$('title-size');slider.min=slider.dataset.preferredMin||'65';slider.value=String(state.design.titleSize);}}
 return best;
}
// Editor-only control: anchor beside the visible title and avoid header overlays.
function v57PositionTitlePencil(sheet){
 if(!sheet?.classList.contains('script-sheet'))return;
 const head=sheet.querySelector('.paper-head'),h2=head?.querySelector('h2'),title=h2?.querySelector('.script-title-wrap'),button=h2?.querySelector('.paper-meta-edit');
 if(!title||!button||!sheet.clientWidth||!button.offsetWidth)return;
 const sr=sheet.getBoundingClientRect(),scale=sr.width/sheet.offsetWidth;if(!scale)return;
 const local=e=>{const r=e.getBoundingClientRect();return {l:(r.left-sr.left)/scale,r:(r.right-sr.left)/scale,t:(r.top-sr.top)/scale,b:(r.bottom-sr.top)/scale};};
 const t=local(title),h=local(h2),w=button.offsetWidth,ht=button.offsetHeight,gap=7;
 const obstacles=[...sheet.querySelectorAll('.v41-fl-entry strong,.v41-fl-icon,.v4-rule-paper,.paper-subtitle')].filter(e=>e.textContent.trim()||e.clientHeight&&e.matches('.v41-fl-icon,.v4-rule-paper')).map(local);
 const y=(t.t+t.b-ht)/2,side=sheet.dataset.sidebar==='true'?sheet.offsetWidth*(parseFloat(getComputedStyle(sheet).getPropertyValue('--sidebar-width'))||0)/100:0;
 const candidates=[[t.r+gap,y],[t.l-gap-w,y],[t.r-w,t.t-ht-3],[t.r-w,t.b+3]];
 const valid=([x,y])=>x>=side+3&&x+w<=sheet.offsetWidth-3&&y>=2&&y+ht<=local(head).b+2&&!obstacles.some(o=>x<o.r+2&&x+w>o.l-2&&y<o.b+2&&y+ht>o.t-2);
 // A deliberately oversized title can exhaust the side gaps. Keep the edit
 // control reachable beside the title rather than altering printed typography.
 const chosen=candidates.find(valid)||[Math.max(side+3,Math.min(sheet.offsetWidth-w-3,t.r+gap)),y];
 button.style.left=(chosen[0]-h.l)+'px';button.style.top=(chosen[1]-h.t)+'px';button.style.transform='none';button.style.right='auto';
}
function fitFrontTitleIllustration(root=document){
 for(const el of root.querySelectorAll('.script-sheet .script-title-wrap,.print-sheet .script-title-wrap')){
  if(el.closest('.v54-print-page'))continue;
  const sheet=el.closest('.script-sheet,.print-sheet');if(!sheet?.clientWidth)continue;
  // A loaded font may change glyph geometry even at identical nominal size.
  delete el.dataset.v57Illustration;layoutV41Header(sheet);
 }
}
// Actual ascenders, descenders and ornamental strokes must fit, not the
// nominal CSS line box. Reuse SVG's explicit baseline (or a zero-size inline
// baseline probe for plain CSS titles). No expensive rasterisation required.
function v105FrontLineStep(ctx,lines,size,nominal){
 const bounds=lines.map(line=>r102TitleGradientBounds(ctx.measureText(line),size,0));
 let step=nominal;
 for(let i=1;i<bounds.length;i++)step=Math.max(step,bounds[i-1][1]-bounds[i][0]+Math.max(3,size*.055));
 return step;
}
function v105FrontInkBounds(ctx,rows,size,effects={top:0,bottom:0}){
 let top=Infinity,bottom=-Infinity;
 for(const row of rows){
  const [a,b]=r102TitleGradientBounds(ctx.measureText(row.text),size,row.y);
  top=Math.min(top,a);bottom=Math.max(bottom,b);
 }
 return Number.isFinite(top)&&Number.isFinite(bottom)?{top:top-effects.top,bottom:bottom+effects.bottom}:null;
}
// The author only occupies a narrow lane in the centre. A long swash off to
// one side must not force a large gap below the whole title. Probe the actual
// CSS baseline and author text range rather than its entire block.
function v106AuthorInk(author,scale){
 const rect=author.getBoundingClientRect(),css=getComputedStyle(author),text=author.textContent.trim();
 const fallback={left:rect.left,right:rect.right,top:rect.top};
 let marker;
 try{
  const range=document.createRange();range.selectNodeContents(author);const rr=range.getBoundingClientRect();
  const ctx=document.createElement('canvas').getContext('2d'),size=parseFloat(css.fontSize);
  if(!ctx||!size||!rr.width)return fallback;
  ctx.font=`${css.fontStyle||'normal'} ${css.fontWeight||'700'} ${size}px ${css.fontFamily}`;
  const sample=css.textTransform==='uppercase'?text.toUpperCase():css.textTransform==='lowercase'?text.toLowerCase():text;
  const m=ctx.measureText(sample),ascent=Number(m.actualBoundingBoxAscent);
  if(!Number.isFinite(ascent))return fallback;
  marker=document.createElement('span');marker.setAttribute('aria-hidden','true');
  marker.style.cssText='display:inline-block;width:0;height:0;padding:0;margin:0;border:0;vertical-align:baseline;line-height:0;font-size:0;pointer-events:none';
  author.prepend(marker);
  const baseline=marker.getBoundingClientRect().top;
  // Get the *first* baseline even for a very long author that wraps.
  const top=baseline-ascent*scale;
  return {left:rr.left-scale*1.5,right:rr.right+scale*1.5,top:Number.isFinite(top)?top:rect.top};
 }catch{return fallback;}finally{marker?.remove();}
}
// A tiny, clipped glyph alpha probe checks solid title strokes under the
// actual byline. The cache is bounded, keyed by logical dimensions and font
// epoch, so page zoom, repeat fit passes and style auditions do not repaint it.
const v106AuthorBandCache=new Map();
function v106TitleBandBottom(ctx,rows,size,band,solidPad,depth,epoch){
 if(!band||!Number.isFinite(band.left)||!Number.isFinite(band.right)||band.right<=band.left)return null;
 const bounds=v105FrontInkBounds(ctx,rows,size,{top:0,bottom:0});if(!bounds)return null;
 const left=Math.floor(band.left-solidPad-depth),right=Math.ceil(band.right+solidPad+depth),top=Math.floor(bounds.top)-2,bottom=Math.ceil(bounds.bottom)+2;
 const w=right-left,h=bottom-top;if(w<=0||h<=0||w*h>250000)return null;
 const key=JSON.stringify([ctx.font,rows.map(r=>[r.text,+r.x.toFixed(2),+r.y.toFixed(2)]),left,right,top,bottom,solidPad,depth,epoch]);
 if(v106AuthorBandCache.has(key))return v106AuthorBandCache.get(key);
 let result=null;
 try{
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  const paint=canvas.getContext('2d',{willReadFrequently:true});if(!paint)return null;
  paint.font=ctx.font;paint.textAlign='center';paint.textBaseline='alphabetic';paint.fillStyle='#fff';
  for(const row of rows)paint.fillText(row.text,row.x-left,row.y-top);
  const a=paint.getImageData(0,0,w,h).data;
  // Include AA and stroke/depth conservatively; a faint shadow is not solid ink.
  result=-Infinity;
  scan:for(let y=h-1;y>=0;y--)for(let x=0;x<w;x++)if(a[(y*w+x)*4+3]>16){result=top+y+1+solidPad+depth;break scan;}
 }catch{return null;}
 v106AuthorBandCache.set(key,result);if(v106AuthorBandCache.size>96)v106AuthorBandCache.delete(v106AuthorBandCache.keys().next().value);
 return result;
}
function v105FrontInk(sheet,title,scale,authorInk=null){
 const svg=title.querySelector('.back-title-illustration'),glyph=svg?.querySelector('defs>g');
 const ctx=document.createElement('canvas').getContext('2d');if(!ctx)return null;
 const tr=title.getBoundingClientRect(),css=getComputedStyle(title);
 let size=parseFloat(css.fontSize)||30,rows=[],origin=tr.top,originX=tr.left,effects={top:1.25,bottom:1.25},inkScale=scale,inkScaleX=scale,solidPad=1.25,solidDepth=0;
 if(glyph){
  size=Number(glyph.getAttribute('font-size'))||size;
  ctx.font=`${glyph.getAttribute('font-weight')||css.fontWeight||'500'} ${size}px ${glyph.getAttribute('font-family')||css.fontFamily}`;
  rows=Array.from(glyph.querySelectorAll('text'),t=>({text:t.textContent,x:Number(t.getAttribute('x')),y:Number(t.getAttribute('y'))}));
  const sr=svg.getBoundingClientRect();origin=sr.top;originX=sr.left;
  const boxH=svg.viewBox.baseVal.height,boxW=svg.viewBox.baseVal.width;
  if(boxH>0&&sr.height>0)inkScale=sr.height/boxH;
  if(boxW>0&&sr.width>0)inkScaleX=sr.width/boxW;
  const cfg=state.design.backTitleEffects||DEFAULT_BACK_TITLE_EFFECTS(),ratio=Math.max(.30,Math.min(1.40,size/100));
  // Meaningful painted extent: outline, solid depth and nearby cast shadow.
  const stroke=cfg.outline?1.3*Number(cfg.outlineScale??.6)*ratio*.35:0;
  const depth=Number(svg.dataset.v100Depth)||0,fx=r102TitleShadow('ornate',false,false);
  const shadow=cfg.shadow?1.5*fx.blur*ratio:0,offset=cfg.shadow?fx.offset*ratio:0;
  solidPad=1.25+stroke;solidDepth=depth;effects={top:solidPad+Math.max(0,shadow-offset),bottom:solidPad+depth+shadow+offset};
 }else{
  const fill=title.querySelector('.script-title-fill');if(!fill)return null;
  ctx.font=`${css.fontWeight||'500'} ${size}px ${css.fontFamily}`;
  let lines;try{lines=JSON.parse(title.dataset.v55TitleLines||'[]');}catch{lines=[];}
  if(!lines.length)lines=[fill.textContent];
  // An inline-block of zero dimensions sits exactly on the actual CSS baseline.
  // Temporarily insert at each line end, then remove before print cloning.
  const markers=[];
  try{
   for(const before of [...fill.querySelectorAll('br'),null]){
    const marker=document.createElement('span');
    marker.setAttribute('aria-hidden','true');marker.style.cssText='display:inline-block;width:0;height:0;padding:0;margin:0;border:0;vertical-align:baseline;line-height:0;font-size:0;pointer-events:none';
    if(before)before.before(marker);else fill.append(marker);markers.push(marker);
   }
   const fr=fill.getBoundingClientRect(),x=((fr.left+fr.right)/2-originX)/scale;
   rows=lines.map((text,i)=>({text,x,y:((markers[i]||markers[0]).getBoundingClientRect().top-origin)/scale}));
  }finally{markers.forEach(m=>m.remove());}
  if(sheet.dataset.titleOutline==='true'){effects.top+=1;effects.bottom+=1;solidPad+=1;}
 }
 const b=v105FrontInkBounds(ctx,rows,size,effects);if(!b)return null;
 const result={top:origin+b.top*inkScale,bottom:origin+b.bottom*inkScale};
 if(authorInk){
  const band={left:(authorInk.left-originX)/inkScaleX,right:(authorInk.right-originX)/inkScaleX};
  const measured=v106TitleBandBottom(ctx,rows,size,band,solidPad,solidDepth,v100BackTitleEpoch);
  // Fail-safe: fall back to the full conservative extent if probing fails.
  result.bandBottom=measured===null?result.bottom:origin+measured*inkScale;
 }
 return result;
}
function v105FrontClearanceDeltas(font,pageWidth,inkTop,inkBottom,authorTop){
 const mm=pageWidth/210;
 const minTop=mm*(V105_SCRIPT_TOP_CLEARANCE.has(font)?3.6:2.2);
 const minGap=mm*(V105_SCRIPT_AUTHOR_CLEARANCE.has(font)?1.1:.8);
 return {top:Math.max(0,minTop-inkTop),author:Number.isFinite(authorTop)?Math.max(0,minGap-(authorTop-inkBottom)):0};
}
function v106AuthorTarget(oldBoxTop,inkOffset,bandBottom,pageWidth,scale,liftMM){
 const wanted=oldBoxTop-liftMM*pageWidth/210*scale;
 // Allow soft shadow to approach the byline, but maintain a 0.35 mm solid
 // letter-to-letter gap. For a rare collision the requested lift is reduced.
 const safe=bandBottom+pageWidth/210*.35*scale-inkOffset;
 return Math.max(wanted,safe);
}
// Additional, user-approved adjustments from the settled V10.6 position.
// Murder is the sole exception: allow its byline to enter the title's ink area.
// Fiddums retains collision protection at alternate title lengths.
function v107AuthorTarget(font,oldBoxTop,inkOffset,bandBottom,pageWidth,scale,liftMM){
 const baseline=v106AuthorTarget(oldBoxTop,inkOffset,bandBottom,pageWidth,scale,liftMM);
 if(font==='A Theme for Murder')return baseline-4*pageWidth/210*scale;
 if(font==='Fiddums Family')return v106AuthorTarget(oldBoxTop,inkOffset,bandBottom,pageWidth,scale,liftMM+1);
 return baseline;
}
function v57EnsureTitleClearance(sheet){
 const head=sheet.querySelector('.paper-head'),main=sheet.querySelector('.paper-content'),title=head?.querySelector('.script-title-wrap'),author=head?.querySelector('.paper-subtitle');if(!title||!main)return;
 const sr=sheet.getBoundingClientRect(),width=sheet.offsetWidth,scale=sr.width/width;
 if(!scale||!Number.isFinite(scale))return;
 const hasAuthor=!!author?.textContent.trim(),lift=hasAuthor?V106_AUTHOR_LIFT_MM[state.design.titleFont]||0:0;
 // Start from the original stylesheet margin on every pass (including the
 // optional second pass after Fabled/Loric centering). Never accumulate lifts.
 if(lift)author.style.removeProperty('margin-top');
 const tr=title.getBoundingClientRect(),authorRect=hasAuthor?author.getBoundingClientRect():null;
 const ai=lift?v106AuthorInk(author,scale):null;
 const ink=v105FrontInk(sheet,title,scale,ai)||{top:tr.top,bottom:tr.bottom,bandBottom:tr.bottom};
 const delta=v105FrontClearanceDeltas(state.design.titleFont,width,(ink.top-sr.top)/scale,(ink.bottom-sr.top)/scale,hasAuthor?(authorRect.top-sr.top)/scale:Infinity);
 let authorDelta=delta.author;
 if(lift){
  const target=v107AuthorTarget(state.design.titleFont,authorRect.top+delta.author*scale,ai.top-authorRect.top,ink.bandBottom??ink.bottom,width,scale,lift);
  authorDelta=(target-authorRect.top)/scale;
 }
 // Padding and margin affect normal flow, so Auto Fit and the printed page
 // see real reserved space. The second call after overlay centering is safe.
 if(delta.top>.1)head.style.setProperty('padding-top',((parseFloat(getComputedStyle(head).paddingTop)||0)+delta.top)+'px','important');
 if(Math.abs(authorDelta)>.1&&hasAuthor){
  const wanted=authorRect.top+(delta.top>.1?delta.top*scale:0)+authorDelta*scale;
  author.style.setProperty('margin-top',((parseFloat(getComputedStyle(author).marginTop)||0)+authorDelta)+'px','important');
  // A collapsed margin can move the actual box differently from the computed
  // margin delta. Reconcile against its measured position in normal flow.
  if(lift)for(let i=0;i<2;i++){
   const correction=(wanted-author.getBoundingClientRect().top)/scale;
   if(Math.abs(correction)<=.1)break;
   author.style.setProperty('margin-top',((parseFloat(getComputedStyle(author).marginTop)||0)+correction)+'px','important');
  }
 }
 const bottom=Math.max(title.getBoundingClientRect().bottom,ink.bottom+(delta.top>.1?delta.top*scale:0));
 const safeBottom=Math.max(bottom+Math.max(8,width/210*2)*scale,hasAuthor?author.getBoundingClientRect().bottom+2*scale:-Infinity);
 const deficit=(safeBottom-main.getBoundingClientRect().top)/scale;
 if(deficit>.1)head.style.setProperty('padding-bottom',((parseFloat(getComputedStyle(head).paddingBottom)||0)+deficit)+'px','important');
}
function v57ReflectSize(id,preferred,factor){
 const slider=$(id),output=$(id+'-value');if(!slider||!output)return;
 const requested=Math.round(Number(preferred)||100),actual=Math.max(1,Math.round(requested*Math.min(1,Math.max(0,factor))));

 if(!slider.dataset.preferredMin)slider.dataset.preferredMin=slider.min;
 // Keep the preferred values in state.design, not in the live range controls.
 slider.min=String(Math.min(Number(slider.dataset.preferredMin),actual));slider.step='1';
 if(!slider.matches(':active'))slider.value=String(actual);
 output.textContent=actual+'%';output.title=actual<requested?`Automatically fitted; preferred size ${requested}%`:'';
 slider.title=output.title;
}
function backTitleRgb(hex){const h=String(hex||'#61416e').replace('#','');const v=/^[0-9a-f]{6}$/i.test(h)?h:'61416e';return [0,2,4].map(i=>parseInt(v.slice(i,i+2),16));}
function backTitleColour(rgb){return '#'+rgb.map(v=>Math.min(255,Math.max(0,Math.round(v))).toString(16).padStart(2,'0')).join('');}
function blendTitleColour(rgb,target,factor){return backTitleColour(rgb.map((v,i)=>v*(1-factor)+target[i]*factor));}
/* R10.1 title review: selectable continuous two-colour gradient pairs.
   The selected colour and saved effect settings remain unchanged. Shared by SVG and print. */
function r102TitleTone(rgb,l){
 const x=rgb.map(v=>v/255),mid=(Math.max(...x)+Math.min(...x))/2;
 const target=Math.max(0,Math.min(1,l));
 const originalChroma=1-Math.abs(2*mid-1),targetChroma=1-Math.abs(2*target-1);
 if(originalChroma<1e-8)return backTitleColour([target*255,target*255,target*255]);
 return backTitleColour(x.map(v=>(target+(v-mid)*targetChroma/originalChroma)*255));
}
const R102_TITLE_GRADIENTS=Object.freeze({
 '#1c1b1b':['#080808','#686868'], // Ink to Steel
 '#892b36':['#400012','#CF4C03'], // Blood to Fire
 '#2d486b':['#091A3C','#46C5C0'], // Midnight to Teal
 '#355a45':['#0A2115','#B9CF35'], // Forest to Chartreuse
 '#61416e':['#2B152D','#CF3E8D'], // Violet to Magenta
 '#bc995b':['#411D0E','#E3BF36']  // Burnt Bronze to Golden Yellow
});
function r102TitlePaint(hex,cfg){
 const key=backTitleColour(backTitleRgb(hex)),ink=key==='#1c1b1b'?[27,27,27]:backTitleRgb(key),base=backTitleColour(ink),l=(Math.max(...ink)+Math.min(...ink))/510;
 // The existing 70% default now means the approved full colour pair. A zero
 // setting is still flat base colour. Preserve legacy selection keys and depth.
 const strength=Math.max(0,Math.min(1,(Number(cfg.gradientStrength)||0)/70)),pair=R102_TITLE_GRADIENTS[key];
 const top=pair?blendTitleColour(ink,backTitleRgb(pair[0]),strength):r102TitleTone(ink,l*(1-.42*strength));
 const light=pair?blendTitleColour(ink,backTitleRgb(pair[1]),strength):r102TitleTone(ink,l+(1-l)*.18*strength);
 // Introduce the complementary colour slightly higher, without changing the colour pair.
 const transition=blendTitleColour(backTitleRgb(top),backTitleRgb(light),.30);
 // Gold has a darker antique-bronze extrusion so it reads separately from the ivory outline.
 return {base,top,transition,light,side:key==='#bc995b'?'#86602f':r102TitleTone(ink,l+(1-l)*.13)};
}
// Measure each actual line's ink, not the generic Hg reference used for
// placing baselines. Keep the full gradient range within the visible glyphs.
function r102TitleGradientBounds(metric,size,baseline){
 const asc=Number(metric.actualBoundingBoxAscent),desc=Number(metric.actualBoundingBoxDescent);
 if(Number.isFinite(asc)&&Number.isFinite(desc)&&asc+desc>1)return [baseline-asc,baseline+desc];
 return [baseline-size*.76,baseline+size*.18];
}
// R1UI.9: colour bounds are intentionally separate from exact glyph geometry.
const R19_ARKANE_TRANSITION=.62;
function r19ArkaneGradientBounds(metric,size,baseline){
 const [top,bottom]=r102TitleGradientBounds(metric,size,baseline);
 const height=bottom-top,desc=Math.max(0,bottom-baseline);
 // Shift the final colour into the body of each line; long descenders should
 // not be the only place the lower colour is visible. Keep a subtle 5% minimum.
 return [top,Math.max(top+1,bottom-Math.max(height*.05,desc*.50))];
}
// V10.4: The nominal line box can be shorter than an ornamental glyph.
// Keep its original UV mapping when it already covers ink; otherwise extend
// the single texture image to cover the ink, and leave a small AA safety edge.
function v104IvoryCoverage(ctx,lines,size,w,h){
 const priorAlign=ctx.textAlign,priorBaseline=ctx.textBaseline;
 ctx.textAlign='center';ctx.textBaseline='alphabetic';
 let l=0,t=0,r=w,b=h;
 for(const line of lines){
  const m=ctx.measureText(line.text),half=(Number(m.width)||size)/2;
  const [top,bottom]=r102TitleGradientBounds(m,size,line.y);
  const left=line.x-(Number.isFinite(m.actualBoundingBoxLeft)?m.actualBoundingBoxLeft:half);
  const right=line.x+(Number.isFinite(m.actualBoundingBoxRight)?m.actualBoundingBoxRight:half);
  l=Math.min(l,left-3);r=Math.max(r,right+3);t=Math.min(t,top-3);b=Math.max(b,bottom+3);
 }
 ctx.textAlign=priorAlign;ctx.textBaseline=priorBaseline;
 l=Math.floor(l);t=Math.floor(t);r=Math.ceil(r);b=Math.ceil(b);
 return {x:l,y:t,w:r-l,h:b-t};
}
function r102TitleShadow(style,isBack,darkBack){
 const parchment=isBack&&!darkBack,umber='#3D2C21';
 if(style==='ivory')return {colour:parchment?umber:'#000000',opacity:parchment?.72:1,blur:9.33,offset:0,spread:1.01,outline:parchment?umber:'#000000'};
 if(style==='obsidian')return {colour:darkBack?'#D7D3C7':'#FFFFFF',opacity:darkBack?.45:.74,blur:3.33,offset:0,spread:1};
 // Arkane uses a tight contact shadow under its outline on decorative art. Parchment needs a
 // closer, stronger cast shadow so the lettering visibly lifts off the page.
 if(darkBack)return {colour:'#000000',opacity:.9,blur:7.33,offset:2.83,spread:1,contact:{colour:"#000000",opacity:.44,blur:2.1}};
 if(parchment)return {colour:umber,opacity:.72,blur:4.33,offset:3.5,spread:1};
 // Compact script/night headings need a much subtler shadow than the hero title.
 return {colour:umber,opacity:.45,blur:3,offset:1.7,spread:1};
}
function r102ShadowRGBA(fx){return 'rgba('+backTitleRgb(fx.colour).join(',')+','+fx.opacity+')';}
function r13TitleStroke(size,dark,style,cfg){const ratio=dark&&style==='ornate'?size/100:Math.max(.30,Math.min(1.40,size/100));return (dark?2.1:1.3)*Number(cfg.outlineScale??.6)*ratio*.7*(dark&&style==='ornate'?.625:1)*(style==='ornate'?2:1);}
function renderIllustratedBackTitle(el,lines,size){
 const style=el.matches('.back-title')?r101TitleStyle(el.dataset.titleStyle).id:'ornate',cfg=state.design.backTitleEffects||DEFAULT_BACK_TITLE_EFFECTS(),active=style!=='ornate'||state.design.enhancedMode&&['outline','extrusion','texture','gradient','shadow'].some(k=>cfg[k]);
 el.querySelector('.back-title-illustration')?.remove();el.classList.remove('illustrated-ready');
 if(!active)return;
 const sheet=el.closest('.back-page-sheet,.script-sheet,.print-sheet,.v73-night-C,.v75-night-A,.v76-night-B');if(!sheet)return;
 const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;
 const id='ssst'+(++backTitleSvgCounter),{base,top,transition,light,side}=r102TitlePaint(state.design.titleColor,cfg);
 const font=window.getComputedStyle(el).fontFamily;
 const lineHeight=el.matches('.script-title-wrap')?(parseFloat(getComputedStyle(el).lineHeight)||size*1.06):size*1.14, fontWeight=window.getComputedStyle(el).fontWeight||'500',ctx=document.createElement('canvas').getContext('2d');ctx.font=`${fontWeight} ${size}px ${font}`;
 const metric=ctx.measureText('Hg'),asc=metric.actualBoundingBoxAscent||size*.76,desc=metric.actualBoundingBoxDescent||size*.18;
 const baselines=el.matches(".back-title")?v100InkLayout(ctx,lines,lineHeight).map(r=>h/2+r.base+(Number(el.dataset.v104InkShift)||0)):lines.map((l,i)=>lineHeight*(i+.5)+(asc-desc)/2);
 const sheetWidth=sheet.offsetWidth||794;
 const nominalFont=100; // Back Page's large embossed lettering is the visual reference.
 const ratio=Math.max(.30,Math.min(1.40,size/nominalFont));
 const depth=cfg.extrusion?Number(cfg.depth||1)*sheetWidth/210*ratio*.5:0;
 const darkBack=sheet.matches('.back-page-sheet:is([data-back-art="curtains"],[data-back-art="victorian"],[data-back-art="grunge"])');
 const strokePx=r13TitleStroke(size,darkBack,style,cfg);
 const fx=r102TitleShadow(style,sheet.matches('.back-page-sheet'),darkBack);
 const steps=depth?Math.ceil(depth/.22):0;
 const defsGlyphs=lines.map((line,i)=>`<text x="${(w/2).toFixed(3)}" y="${baselines[i].toFixed(3)}" text-anchor="middle">${safe(line)}</text>`).join('');
 if(style!=='ornate'){
  const ivory=style==='ivory',blur=fx.blur,opacity=fx.opacity;
  const outline=ivory&&strokePx>0?`<use href="#${id}glyph" fill="none" stroke="${fx.outline}" stroke-width="${strokePx.toFixed(2)}" stroke-linejoin="round"/>`:'';
  const cover=v104IvoryCoverage(ctx,lines.map((text,i)=>({text,x:w/2,y:baselines[i]})),size,w,h);
  const bounds=`x="${cover.x}" y="${cover.y}" width="${cover.w}" height="${cover.h}"`;
  // A single group mask keeps even transparent/missing texture pixels ivory
  // and avoids double compositing the antialiased edges.
  const face=ivory?`<g mask="url(#${id}face)"><rect ${bounds} fill="#e5dac0"/><image href="${R101_IVORY_TEXTURE}" ${bounds} preserveAspectRatio="none"/></g>`:`<use href="#${id}glyph" fill="#000000"/>`;
  el.insertAdjacentHTML('beforeend',`<svg class="back-title-illustration" data-r101-style="${style}" xmlns="${SVG_NS}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><defs><g id="${id}glyph" font-family="${safe(font)}" font-size="${size}" font-weight="${fontWeight}">${defsGlyphs}</g><mask id="${id}face" maskUnits="userSpaceOnUse" ${bounds}><use href="#${id}glyph" fill="white"/></mask><filter id="${id}shadow" filterUnits="userSpaceOnUse" x="${cover.x-50}" y="${cover.y-50}" width="${cover.w+100}" height="${cover.h+100}" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="${blur}"/></filter></defs><g filter="url(#${id}shadow)" opacity="${opacity}"><use href="#${id}glyph" fill="${fx.colour}" transform="translate(${ivory?-w*.005:0} ${ivory?-h*.005:0}) scale(${fx.spread})"/></g>${outline}${face}</svg>`);
  el.classList.add('illustrated-ready');return;
 }
 const shifts=steps?Array.from({length:steps},(_,i)=>{const d=((i+1)*depth/steps).toFixed(3);return `<use href="#${id}glyph" transform="translate(${d} ${d})"/>`;}).join(''):'';
 const textured=cfg.texture&&Number(cfg.textureStrength)>0;
 const shadow=cfg.shadow;
 // The depth mask is a SOLID GEOMETRIC UNION of dozens of subpixel-spaced silhouettes, not CSS text-shadow.
 // The same single UV texture is clipped across both the face and the side walls, without tiling.
 const strength=Math.min(1,Math.max(0,Number(cfg.textureStrength)/100));
 const image=`<image href="title-grunge-dark.webp" x="0" y="0" width="${w.toFixed(2)}" height="${h.toFixed(2)}" preserveAspectRatio="none" opacity="${strength.toFixed(3)}" mask="url(#${id}union)"/><image href="title-grunge-light.webp" x="0" y="0" width="${w.toFixed(2)}" height="${h.toFixed(2)}" preserveAspectRatio="none" opacity="${strength.toFixed(3)}" mask="url(#${id}union)"/>`;
 // Each LINE is independently lit from its top down to its baseline, to prevent the entire second line from becoming pink.
 const frontLines=lines.map((line,i)=>{const [y0,y1]=r19ArkaneGradientBounds(ctx.measureText(line),size,baselines[i]);
  const gid=`${id}grad${i}`,grad=cfg.gradient?`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${y0.toFixed(2)}" y2="${y1.toFixed(2)}"><stop offset="0" stop-color="${top}"/><stop offset="${R19_ARKANE_TRANSITION}" stop-color="${transition}"/><stop offset="1" stop-color="${light}"/></linearGradient>`:'';
  return {grad,text:`<text x="${(w/2).toFixed(3)}" y="${baselines[i].toFixed(3)}" text-anchor="middle" fill="${cfg.gradient?`url(#${gid})`:base}" ${cfg.outline&&strokePx>0?`stroke="#f5ecd9" stroke-width="${strokePx.toFixed(2)}" stroke-linejoin="round" paint-order="stroke fill"`:''}>${safe(line)}</text>`};});

 const svg=`<svg class="back-title-illustration" data-v100-depth="${depth}" xmlns="${SVG_NS}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true" focusable="false"><defs><g id="${id}glyph" font-family="${safe(font)}" font-size="${size}" font-weight="${fontWeight}">${defsGlyphs}</g>
 <mask id="${id}face" maskUnits="userSpaceOnUse" x="-8" y="-8" width="${w+depth+20}" height="${h+depth+20}"><use href="#${id}glyph" fill="white"/></mask>
 <mask id="${id}union" maskUnits="userSpaceOnUse" x="-8" y="-8" width="${w+depth+20}" height="${h+depth+20}"><g fill="white">${shifts}<use href="#${id}glyph"/></g></mask>
 <filter id="${id}soft" filterUnits="userSpaceOnUse" x="-50" y="-50" width="${w+depth+100}" height="${h+depth+100}" color-interpolation-filters="sRGB">${fx.contact?`<feDropShadow dx="0" dy="0" stdDeviation="${fx.contact.blur*ratio}" flood-color="${fx.contact.colour}" flood-opacity="${fx.contact.opacity}"/>`:""}<feDropShadow dx="${fx.offset*ratio}" dy="${fx.offset*ratio}" stdDeviation="${fx.blur*ratio}" flood-color="${fx.colour}" flood-opacity="${fx.opacity}"/></filter>
 ${frontLines.map(l=>l.grad).join('')}
 </defs><g font-family="${safe(font)}" font-size="${size}" font-weight="${fontWeight}" style="isolation:isolate" ${shadow?`filter="url(#${id}soft)"`: ''}>${cfg.extrusion?`<rect x="0" y="0" width="${w+depth+8}" height="${h+depth+8}" fill="${side}" mask="url(#${id}union)"/>`:''}
 ${frontLines.map(l=>l.text).join('')}${textured?image:''}</g></svg>`;
 el.insertAdjacentHTML('beforeend',svg);
 el.classList.add('illustrated-ready');
}
/* One deterministic weathered separator mask per seed. */
/* HF14.1: stable, non-tiled weathering. The SVG mask spans the entire line. */
const v67SeparatorCache=new Map();
function separatorMask(seed){
 if(v67SeparatorCache.has(seed))return v67SeparatorCache.get(seed);
 let n=seed>>>0;const rand=()=>{n=(1664525*n+1013904223)>>>0;return n/4294967296};
 const w=1400,h=32,top=[],bottom=[];
 for(let x=0;x<=w;x+=7){const taper=Math.max(.1,1-x/w),j=(rand()-.5)*3.2;top.push(`${x},${(16-12*taper+j).toFixed(2)}`);bottom.push(`${x},${(16+12*taper+j).toFixed(2)}`)}
 let shapes=`<path fill="white" d="M${top.join(' L')} L${bottom.reverse().join(' L')} Z"/>`;
 for(let i=0;i<145;i++){const x=rand()*w,limit=12*(1-x/w),y=16+(rand()-.5)*limit*1.8,r=.16+rand()*.82;shapes+=`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(r*2).toFixed(2)}" ry="${r.toFixed(2)}" fill="black"/>`}
 const mask=`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${shapes}</svg>`)}")`;v67SeparatorCache.set(seed,mask);return mask;
}
function updateSeparatorMasks(root=document,headingsAlreadyFit=false){
 root.querySelectorAll('.script-sheet,.print-sheet').forEach(sheet=>{
  if(sheet.closest('.v54-print-page'))return;
  const sheetRect=sheet.getBoundingClientRect(),scale=sheetRect.width/(sheet.offsetWidth||sheetRect.width||1);
  if(!scale||!sheetRect.height)return;
  const behind=sheet.dataset.sidebar==='true'&&sheet.dataset.separatorsBehind==='true';
  let underlay=sheet.querySelector(':scope > .sss-separator-underlay');
  if(behind&&!underlay){underlay=document.createElement('div');underlay.className='sss-separator-underlay';underlay.setAttribute('aria-hidden','true');sheet.prepend(underlay);}
  const lines=[];
  if(!headingsAlreadyFit&&!r4Drag?.started&&!sheet.closest('.v54-print-page')&&!sheet.closest('#print-root')){fitVerticalScriptHeadings(sheet);}
  sheet.querySelectorAll('.script-section').forEach((section,i)=>{
   const rect=section.getBoundingClientRect(),mask=separatorMask(0x7f41+i*7193);
   
   const lineTop=r10NaturalSeparatorY(section,scale);
   section.style.setProperty('--fit-separator-top',`${((lineTop-rect.top)/scale).toFixed(3)}px`);
   section.style.setProperty('--hf-separator-left',`${((sheetRect.left-rect.left)/scale).toFixed(2)}px`);
   section.style.setProperty('--hf-separator-right',`${((rect.right-sheetRect.right)/scale).toFixed(2)}px`);
   section.style.setProperty('--hf-separator-mask',mask);
   if(behind){const top=(lineTop-sheetRect.top)/scale,ink=getComputedStyle(section).getPropertyValue('--section-ink')||'#927964';
    lines.push(`<i class="sss-underlay-line" style="top:${top.toFixed(2)}px;--underlay-line-color:${safe(ink.trim())};--underlay-mask:${mask.replaceAll('"','&quot;')}"></i>`);}
  });
  if(underlay){const markup=behind?lines.join(''):'';if(underlay.v67Markup!==markup){underlay.innerHTML=markup;underlay.v67Markup=markup;}}
 });
}
const hfSeparatorObserver=new MutationObserver(()=>requestAnimationFrame(()=>updateSeparatorMasks()));
hfSeparatorObserver.observe(document.getElementById('preview-stack'),{childList:true});
requestAnimationFrame(()=>updateSeparatorMasks());
window.addEventListener('resize',()=>requestAnimationFrame(()=>updateSeparatorMasks()));

// V9.0 review: independent collection preferences and font records. Existing
// project/draft keys, IDs and printable layout pipeline remain intact.
function v90ClearScriptContents(){
 clearRuleNotifications();pendingRuleSpace=null;state.selected=[];state.scriptRules=[];state.scriptRoles={};state.decorPositions={};state.hiddenJinxes=[];state.nightOverrides=null;state.orderMode='sao';v41FlWarningDismissed=false;clearPendingNight();
}
function v90SyncSetupSwatches(){
 document.querySelectorAll('[data-v90-setup]').forEach(b=>{
  const on=b.dataset.v90Setup===state.design.nightSetupColor;
  b.classList.toggle('selected',on);b.setAttribute('aria-pressed',String(on));
 });
}
function v90BindSetupSwatches(){
 document.querySelectorAll('[data-v90-setup]').forEach(b=>b.addEventListener('click',()=>{
  const select=$('night-setup-color');select.value=b.dataset.v90Setup;select.dispatchEvent(new Event('change'));v90SyncSetupSwatches();
 }));
}

// Keep retired records (including the legacy single-font key) in IndexedDB:
// deleting a picker entry never strands existing local projects or presets.
const V90_FONT_KEY='v90-user-font-collection';
let v90Fonts=[],v90FontsReady=false,v90FontBusy=false,v90FontMenuSig='';
const V100_DUPLICATE_DIGESTS=Object.freeze({"dfc5285d6bb47887b95dd7819aaa98d230b69a106e980ab2fbf30a98fbe790a1": "Dumbledor", "5b862be329103ad287a10f0a53e27a40e8cc519999253f1a0223e2dc330b10b8": "Cinzel Decorative", "d429e7b398e230af366f7e11e31ee2d96970ed39476d1d78c11b1310ab650eab": "Victorian Decade", "cb963596d4df3b6046dc35188cc443e490d59cf554c803fc8c243d2bd56de4fd": "Irish Sketches FS", "5719f067d825e81f373a143974237bb4eb81836a36053e222a85795b4c49655d": "The Immortal", "c89ec682b64cb112d849807aacfe01aa1a7e1a9b503e0bf2202be930d5a5cbac": "Colchester Black", "abd82d8e7e32f03e97aea406441f607e0d874fe512c457f1972f334ef4c36ddf": "Demon Blade", "c9be01c80d335d3369b6fddae182d09cbc8e61b215acb4e35c4547be1502f76e": "Angel Rhapsody"});
const v100DuplicateFonts=new Set();
function v90FontFamily(id){return id==='User Font'?'SSS User Font':'SSS Font '+id;}
function v90FontLabel(id){if(String(id).startsWith("library:"))return studioFontLabel(id);const record=v90Fonts.find(f=>f.id===id);return record?'★ '+record.name+(record.retired?' (saved font)':''):id;}
function v90CloseFontMenu(){const el=$('v90-font-menu');if(!el)return;el.hidden=true;$('v90-font-open').setAttribute('aria-expanded','false');}
function v90RefreshFontOptions(){
 const select=$('font-title');if(!select)return;
 for(const o of [...select.options])if(o.dataset.v90Font||o.dataset.legacy&&v90Fonts.some(f=>f.id===o.value))o.remove();
 for(const f of v90Fonts){
  if(v101WithdrawnFontId(f.id))continue;
  if((f.retired||v100DuplicateFonts.has(f.id))&&state.design.titleFont!==f.id)continue;
  const o=new Option(v90FontLabel(f.id),f.id);o.dataset.v90Font='true';o.disabled=!!f.retired||v100DuplicateFonts.has(f.id)||!v98LoadedUserFonts.has(f.id);select.add(o);
 }
 const options=[...select.options];
 const sorted=options.slice().sort((a,b)=>studioFontSort.compare(a.text.replace(/^★ /,''),b.text.replace(/^★ /,'')));
 if(sorted.some((o,i)=>o!==options[i])) select.replaceChildren(...sorted);
 select.value=state.design.titleFont;
}
function v90SyncFontPicker(){
 const menu=$('v90-font-menu');if(!menu)return;
 v90RefreshFontOptions();
 const selected=state.design.titleFont;
 v98SyncTitleToolbar(document);
 $('v90-font-current').textContent=v90FontLabel(selected);
 const options=[...$('font-title').options].map(o=>({id:o.value,label:o.textContent,disabled:o.disabled,custom:v90FontsReady&&v90Fonts.some(f=>f.id===o.value&&!f.retired)}));
 const sig=JSON.stringify([selected,options]);
 if(sig===v90FontMenuSig)return;v90FontMenuSig=sig;
 menu.innerHTML=options.map(o=>`<div class="v90-font-row${o.id===selected?' current':''}"><button type="button" class="v90-font-option" data-v90-font-select="${safe(o.id)}" aria-pressed="${o.id===selected}" ${o.disabled?'disabled':''}>${safe(o.label)}</button>${o.custom?`<button type="button" class="v90-font-delete" data-v90-font-delete="${safe(o.id)}" aria-label="Delete font ${safe(o.label)}" title="Delete font"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M5 6l1 15h12l1-15M10 10v7M14 10v7"/></svg></button>`:''}</div>`).join('');
 const count=v90Fonts.filter(f=>!f.retired&&!v101WithdrawnFontId(f.id)).length;
 document.querySelectorAll('[data-lhf-font-status]').forEach(el=>el.textContent=count?`${count} custom font${count===1?'':'s'} saved in this browser.`:'');
}
async function v90RegisterFace(record,face=null){
 if(v101WithdrawnFontId(record.name)||v101WithdrawnFontId(await v90ReadFontName(record.data,record.name))||await v101WithdrawnFontData(record.data)){v101WithdrawnCustomFonts.add(record.id);return false;}
 if(!face){face=new FontFace(v90FontFamily(record.id),record.data,{style:'normal',weight:'normal'});await face.load();}
 document.fonts.add(face);
 try{if(globalThis.crypto?.subtle){const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',record.data)),n=>n.toString(16).padStart(2,'0')).join('');if(V100_DUPLICATE_DIGESTS[hash])v100DuplicateFonts.add(record.id);}}catch{}
 const ix=FONTS.findIndex(f=>f[0]===record.id),entry=[record.id,`'${v90FontFamily(record.id)}',Georgia,serif`];
 if(ix>=0)FONTS[ix]=entry;else FONTS.push(entry);
 v98LoadedUserFonts.add(record.id);v98CalibrateCustomFont(record.id);
}
async function v90FontRecords(){
 const records=await dbGetPref(V90_FONT_KEY);
 if(Array.isArray(records))return records;
 // First run migration; leave the old localStorage record in place for rollback.
 let legacy=null;try{legacy=JSON.parse(localStorage.getItem(USER_FONT_STORAGE)||'null');}catch(e){console.warn(e);}
 const out=[];
 if(legacy?.data&&legacy?.name){
  const data=Uint8Array.from(atob(legacy.data.split(',')[1]),c=>c.charCodeAt(0)).buffer;
  out.push({id:'User Font',name:String(legacy.name),data,retired:false});
 }
 await dbPref(V90_FONT_KEY,out);return out;
}
function v90FontRender(){
 v90FontMenuSig='';v90SyncFontPicker();applyDesign();renderPreview();renderNightPageMode();
}
// Extract the actual full font name from the SFNT name table. WOFF can use
// browser decompression; WOFF2 or unusual metadata falls back to the filename.
async function v90ReadFontName(buffer,filename){
 const fallback=filename.replace(/\.(ttf|otf|woff2?)$/i,'')||filename;
 try{
  const dv=new DataView(buffer),sig=dv.getUint32(0);let table;
  if(sig===0x774f4646){
   const n=dv.getUint16(12);
   for(let i=0;i<n;i++){const at=44+i*20;if(dv.getUint32(at)!==0x6e616d65)continue;
    const off=dv.getUint32(at+4),len=dv.getUint32(at+8),orig=dv.getUint32(at+12);const raw=buffer.slice(off,off+len);
    table=len===orig?raw:await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer();break;
   }
  }else if(sig!==0x774f4632){
   const n=dv.getUint16(4);
   for(let i=0;i<n;i++){const at=12+i*16;if(dv.getUint32(at)!==0x6e616d65)continue;const off=dv.getUint32(at+8),len=dv.getUint32(at+12);table=buffer.slice(off,off+len);break;}
  }
  if(!table)return fallback;
  const d=new DataView(table),n=d.getUint16(2),base=d.getUint16(4),names=[];
  for(let i=0;i<n;i++){
   const at=6+i*12,platform=d.getUint16(at),lang=d.getUint16(at+4),id=d.getUint16(at+6);
   if(![1,4,16].includes(id))continue;
   const bytes=new Uint8Array(table,base+d.getUint16(at+10),d.getUint16(at+8));
   const value=new TextDecoder(platform===0||platform===3?'utf-16be':'macintosh').decode(bytes).replace(/\0/g,'').trim();
   if(value)names.push({value,rank:(id===4?100:id===16?50:0)+(lang===0x409?10:0)+(platform===3?2:0)});
  }
  return names.sort((a,b)=>b.rank-a.rank)[0]?.value||fallback;
 }catch{return fallback;}
}
async function v90AskFontName(initial){
 if(v56DecisionResolve)return null;
 const answer=v56Decision('Name Your Font','Choose the name that will appear in your title font list.','Save Font');
 const input=document.createElement('input');input.className='control';input.maxLength=120;input.value=initial.slice(0,120);input.setAttribute('aria-label','Font name');$('v56-decision-message').after(input);
 const ok=$('v56-decision-confirm');const sync=()=>ok.disabled=!input.value.trim();input.addEventListener('input',sync);input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!ok.disabled){e.preventDefault();ok.click();}});sync();input.focus();input.select();
 try{return await answer==='confirm'?input.value.trim():null;}finally{input.remove();ok.disabled=false;}
}
async function v90UploadFont(file){
 if(!v90FontsReady||v90FontBusy)return;v90FontBusy=true;
 try{
  if(!/\.(ttf|otf|woff2?)$/i.test(file.name))throw Error('Choose a TTF, OTF or WOFF font file.');
  const data=await file.arrayBuffer();if(await v101WithdrawnFontData(data))throw Error('Face Your Fears has been removed because it causes slow rendering. Choose another font.');
  const id='user-'+makeId().slice(8),face=new FontFace(v90FontFamily(id),data,{style:'normal',weight:'normal'});
  await face.load();const detected=await v90ReadFontName(data,file.name);if(v101WithdrawnFontId(detected)||v101WithdrawnFontId(file.name))throw Error('Victorian Decade is no longer available.');const name=await v90AskFontName(detected);if(!name)return;if(v101WithdrawnFontId(name))throw Error('This font name is no longer available.');
  const record={id,name,data,retired:false};
  await dbPref(V90_FONT_KEY,[...v90Fonts,record]);v90Fonts.push(record);await v90RegisterFace(record,face);
  v90FontMenuSig='';v98SetTitleFont(id);announce(`Font “${name}” added to your font collection.`,4300,'success');
 }catch(e){announce('Could not save font: '+e.message,5000,'warning');}finally{v90FontBusy=false;}
}
async function v90DeleteFont(id){
 if(v90FontBusy||!v90FontsReady)return;const record=v90Fonts.find(f=>f.id===id&&!f.retired);if(!record)return;v90FontBusy=true;v90CloseFontMenu();
 try{
  if(await v56Decision('Remove Font?',`Remove “${record.name}” from your title font choices? Projects already using it will keep their appearance.`,'Delete Font')!=='confirm')return;
  const next=v90Fonts.map(f=>f.id===id?{...f,retired:true}:f);await dbPref(V90_FONT_KEY,next);v90Fonts=next;
  v90FontRender();announce(`Font “${record.name}” removed from the list.`,4300,'success');
 }catch(e){announce('Font could not be removed. Your collection is unchanged.',4600,'error');}finally{v90FontBusy=false;}
}
async function v90InitFonts(){
 const picker=$('v90-font-picker'),file=$('lhf-font-file'),upload=$('lhf-font-button');
 upload.disabled=true;
 $('v90-font-open').addEventListener('click',()=>{const menu=$('v90-font-menu');menu.hidden=!menu.hidden;$('v90-font-open').setAttribute('aria-expanded',String(!menu.hidden));});
 $('v90-font-open').addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();$('v90-font-menu').hidden=false;$('v90-font-open').setAttribute('aria-expanded','true');$('v90-font-menu').querySelector('button:not([disabled])')?.focus();}});
 picker.addEventListener('click',e=>{
  const del=e.target.closest('[data-v90-font-delete]');
  if(del){v90DeleteFont(del.dataset.v90FontDelete);return;}
  const option=e.target.closest('[data-v90-font-select]');
  if(option&&!option.disabled){
   v90CloseFontMenu();
   const select=$('font-title');
   select.value=option.dataset.v90FontSelect;
   select.dispatchEvent(new Event('change'));
   $('v90-font-open').focus();
  }
 });
 document.addEventListener('click',e=>{if(!picker.contains(e.target))v90CloseFontMenu();});
 picker.addEventListener('keydown',e=>{if(e.key==='Escape'){v90CloseFontMenu();$('v90-font-open').focus();}});
 file.addEventListener('change',e=>{const picked=e.target.files?.[0];e.target.value='';if(picked)v90UploadFont(picked);});upload.addEventListener('click',()=>file.click());
 try{
  v90Fonts=await v90FontRecords();
  await Promise.all(v90Fonts.map(f=>v90RegisterFace(f).catch(e=>console.warn('Saved font could not load',f.name,e))));
  v90FontsReady=true;upload.disabled=false;v90FontRender();
 }catch(e){
  console.warn('Custom font storage unavailable',e);
  // Preserve access to the old font even if IndexedDB is unavailable.
  try{const old=JSON.parse(localStorage.getItem(USER_FONT_STORAGE)||'null');if(old?.data){v90Fonts=[{id:'User Font',name:old.name,data:Uint8Array.from(atob(old.data.split(',')[1]),c=>c.charCodeAt(0)).buffer,retired:false}];await v90RegisterFace(v90Fonts[0]);v90FontRender();}}catch(err){console.warn(err);}
  announce('Custom font storage is unavailable. Existing projects remain accessible.',4600,'warning');
 }
}

// Order preferences are independent of project snapshots and of character type.
const V90_ORDER_KEY='sss-v90-collection-order';
function v90ReadOrders(){try{const p=JSON.parse(localStorage.getItem(V90_ORDER_KEY)||'{}');return p&&typeof p==='object'?p:{};}catch{return {};}}
function v90Ordered(items,kind,unrankedFirst=false){
 const saved=v90ReadOrders()[kind];if(!Array.isArray(saved))return [...items];
 const map=new Map(items.map(x=>[x.id,x])),used=new Set(),ordered=[];
 for(const id of saved){if(map.has(id)&&!used.has(id)){ordered.push(map.get(id));used.add(id);}}
 const remaining=items.filter(x=>!used.has(x.id));return unrankedFirst?[...remaining,...ordered]:[...ordered,...remaining];
}
function v90CardAttrs(id,kind,team,enabled=true){
 return `data-v90-id="${safe(id)}" data-v90-kind="${safe(kind)}" data-v90-team="${safe(team)}" draggable="false" data-v91-sortable="${enabled}" ${enabled?'tabindex="0" aria-description="Drag to reorder, or use Alt and arrow keys"':''}`;
}
function v90StoreOrder(kind,ids){
 try{const all=v90ReadOrders();all[kind]=ids;localStorage.setItem(V90_ORDER_KEY,JSON.stringify(all));return true;}
 catch{announce('Could not save the new order. Your collection is unchanged.',4600,'error');return false;}
}
function v90Cards(kind){return [...document.querySelectorAll(`#homebrew-gallery [data-v90-kind="${kind}"][data-v90-id], #project-gallery [data-v90-kind="${kind}"][data-v90-id]`)];}
function v90Reorder(kind,id,target,after){
 const cards=v90Cards(kind),src=cards.find(c=>c.dataset.v90Id===id),dst=cards.find(c=>c.dataset.v90Id===target);
 if(!src||!dst||src===dst||src.dataset.v90Team!==dst.dataset.v90Team)return false;
 const ids=cards.map(c=>c.dataset.v90Id).filter(x=>x!==id);ids.splice(ids.indexOf(target)+(after?1:0),0,id);
 if(!v90StoreOrder(kind,ids))return false;
 // Animate the actual cards from their previous positions; project content and
 // modified timestamps are never rewritten by presentation-only reordering.
 const first=new Map(cards.map(c=>[c.dataset.v90Id,c.getBoundingClientRect()]));
 const redraw=kind==='projects'?renderProjects():renderHomebrew();
 Promise.resolve(redraw).then(()=>{if(!v71Motion())return;for(const c of v90Cards(kind)){const old=first.get(c.dataset.v90Id);if(!old)continue;const r=c.getBoundingClientRect(),x=old.left-r.left,y=old.top-r.top;if(Math.abs(x)+Math.abs(y)>2)c.animate([{transform:`translate(${x}px,${y}px)`},{transform:'none'}],{duration:230,easing:'cubic-bezier(.2,.7,.2,1)'});}});
 return true;
}
// Reuse authoritative official classification only for an exact mechanical
// match. V9.0 conversions lack provenance; recover only a unique exact match
// with the same tag set and no survey answers. Renaming is cosmetic.
function v91InheritedOfficial(role,c=role?.sssHealth,legacy=false){
 if(!role||!c||c.schema!==1||c.team!==role.team||c.ability!==role.ability||!Array.isArray(c.tags)||!BASE_TEAMS.includes(role.team))return null;
 if(!c.inheritedOfficial&&(!legacy||c.complete||Object.keys(c.mechanics||{}).length||role.edition!=='homebrew'||role.creationKind!=='homebrew'))return null;
 const key=n=>String(n||'').toLowerCase().replace(/[^a-z0-9]/g,'');
 const tags=t=>JSON.stringify([...new Set(t)].sort());
 const matches=state.official.filter(o=>(!c.inheritedOfficial||o.id===c.inheritedOfficial)&&o.team===role.team&&o.ability===role.ability&&!!o.setup===!!role.setup).filter(o=>{
  const meta=window.SSS_HEALTH_KEYWORDS?.find(m=>m.team===o.team&&key(m.name)===key(o.name));return meta&&[meta.tags,meta.original].some(set=>set&&tags(set)===tags(c.tags));
 });
 return matches.length===1?matches[0]:null;
}
async function v90ConvertModified(id){
 const r=state.custom.find(c=>c.id===id)||state.overrides[id];
 if(!r||!(r.creationKind==='modified'||officialSource(r)))return;
 if(await v56Decision('Convert to Homebrew?',`Convert “${r.name}” into a Homebrew character? It will move from Modified Characters into Homebrew Characters. Existing scripts will stay unchanged.`,'Convert to Homebrew')!=='confirm')return;
 if(!(state.custom.find(c=>c.id===id)||state.overrides[id]))return;
 const before={custom:structuredClone(state.custom),overrides:structuredClone(state.overrides),scriptRoles:structuredClone(state.scriptRoles)};
 const role=structuredClone(r),base=state.official.find(x=>x.id===officialSource(r));
 const key=n=>String(n||'').toLowerCase().replace(/[^a-z0-9]/g,'');
 const metadata=window.SSS_HEALTH_KEYWORDS?.find(x=>key(x.name)===key(base?.name||officialSource(r))&&x.team===(base?.team||r.team));
 // Separate identity keeps the old Modified version intact in already-used
 // scripts. Resolve artwork and night positions before removing provenance.
 role.id=uniqueCharacterId('homebrew');role.edition='homebrew';role.creationKind='homebrew';role.librarySaved=true;
 if(!validIcon(Array.isArray(role.image)?role.image[0]:role.image))role.image=roleIcon(r);
 for(const n of ['firstNight','otherNight'])if(!role.sssNightUnresolved?.includes(n))role[n]=nightValueFor(r,n);
 delete role.sourceOfficialId;delete role.modifiedFrom;delete role.__override;delete role.sssImportedFrom;
 if(BASE_TEAMS.includes(role.team)){
  const tags=role.sssHealth?.tags||metadata?.tags||[];
  const mechanics=role.sssHealth?.mechanics||{};
  // The official metadata and homebrew survey are different schemas. Retain
  // the actual tags and verified existing survey answers, never guess missing
  // answers for modified abilities.
  role.sssHealth={schema:1,team:role.team,ability:role.ability,tags:[...new Set(tags)],mechanics:structuredClone(mechanics),complete:!!role.sssHealth?.complete&&role.sssHealth.ability===role.ability&&role.sssHealth.team===role.team};
  if(base){const inherited={...role.sssHealth,inheritedOfficial:base.id};if(v91InheritedOfficial(role,inherited)){role.sssHealth.inheritedOfficial=base.id;role.sssHealth.complete=false;}}
 }
 if(state.selected.includes(id)&&!state.scriptRoles[id])state.scriptRoles[id]=structuredClone(r);
 state.custom=state.custom.filter(c=>c.id!==id);delete state.overrides[id];state.custom.push(role);
 if(!persist()){Object.assign(state,before);announce('Conversion could not be saved. Your Modified character is unchanged.',4600,'error');return;}
 v93RememberDropLayout('modified',id);render();announce(`${role.name} converted to Homebrew.`,4300,'success');return true;
}
async function v90DeleteFromDrag(kind,id){
 if(kind==='projects')return await deleteSaved(id);
 if(v93CreationDecision)return false;
 if(kind==='rules'){
  const rule=state.savedRules.find(r=>r.id===id);if(!rule)return false;
  pendingCreationDelete='rule:'+id;$('delete-creation-title').textContent='Delete Script Rule?';$('delete-creation-message').textContent=`Delete “${rule.title}” from My Creations? Any copy already on your script will remain.`;showModal('delete-creation-modal');
 }else if(!deleteCustom(id))return false;
 $('delete-creation-cancel').focus({preventScroll:true});
 return new Promise(resolve=>{v93CreationDecision={id:pendingCreationDelete,kind,resolve,confirmed:false};});
}
// V9.3 — special drops have a separate confirmation/feedback lifecycle.
// The original pointer candidate/commit algorithm below is unchanged.
let v93PendingDrop=null,v93CreationDecision=null;
function v93ResolveCreationDecision(decision,success){
 if(v93CreationDecision!==decision)return;
 v93CreationDecision=null;decision.resolve(success);
}
function v93CancelCreationDecision(){
 const decision=v93CreationDecision;
 if(decision&&!decision.confirmed){pendingCreationDelete=null;v93ResolveCreationDecision(decision,false);}
}
function v93SameView(d){
 return d.host.isConnected&&(d.kind==='projects'?state.view==='projects':state.view==='homebrew'&&state.creationsTab===d.kind);
}
function v93RefreshPendingGap(kind){
 const d=v93PendingDrop;if(!d||d.kind!==kind||d.phase!=='waiting'||!v93SameView(d))return;
 const node=v90Cards(kind).find(c=>c.dataset.v90Id===d.key);if(!node)return;
 if(d.node!==node){d.node.classList.remove('r4-gap');d.area.classList.remove('r4-sorting');d.node=node;d.area=node.parentElement;}
 d.node.classList.add('r4-gap');d.area.classList.add('r4-sorting');
}
function v93RememberDropLayout(kind,id){
 const d=v93PendingDrop;if(!d||d.kind!==kind||d.key!==id||!v93SameView(d))return;
 d.phase='committing';d.beforeCards=new Map(v90Cards(kind).filter(c=>c.dataset.v90Id!==id).map(c=>[c.dataset.v90Id,r4Rect(c)]));
}
function v93ClearSpecialDrop(d,{keepGhost=false}={}){
 if(!d)return;
 clearTimeout(d.feedbackTimer);d.flight?.cancel();d.tickMotion?.cancel();
 d.node?.classList.remove('r4-gap');d.area?.classList.remove('r4-sorting');
 d.special?.classList.remove('v90-drop-active','v93-pending-target','v93-convert-success','v93-bin-success','v93-bin-exit');
 d.convert?.classList.remove('v90-convert-target','v90-drop-active');
 if(d.tabIcon)d.tabIcon.textContent=d.oldTabIcon;
 if(d.bin){d.bin.classList.remove('v90-drop-active','v93-pending-target','v93-bin-success','v93-bin-exit');d.bin.hidden=true;}
 if(!keepGhost)d.ghost?.remove();
 if(v93PendingDrop===d)v93PendingDrop=null;
}
function v93ReturnSpecialDrop(d){
 const source=v93SameView(d)?v90Cards(d.kind).find(c=>c.dataset.v90Id===d.key):null;
 v93ClearSpecialDrop(d,{keepGhost:!!source});
 if(source){d.ghost.classList.remove('v93-pending-drop','v93-special-hover');r4Settle(d,source);}
}
function v93WaitForDialogExit(d){
 if(!v71Motion()||$('v72-modal-dimmer')?.hidden!==false)return Promise.resolve(true);
 return new Promise(resolve=>{
  const started=performance.now();
  const check=()=>{if(v93PendingDrop!==d)return resolve(false);if($('v72-modal-dimmer')?.hidden!==false)return resolve(true);if(performance.now()-started>480)return resolve(false);requestAnimationFrame(check);};
  check();
 });
}
function v93AnimateRemaining(d){
 if(!d.beforeCards||!v93SameView(d))return;
 const cards=v90Cards(d.kind),before=new Map(cards.map(c=>[c,d.beforeCards.get(c.dataset.v90Id)]));
 r4Animate(cards,before,320,'cubic-bezier(.22,.65,.25,1)',360);
}
function v97ConversionTick(icon){
 const svg=$('custom-view')?.querySelector('.v63-completion-tick')?.cloneNode(true);
 if(!svg){icon.textContent='✓';return null;}
 svg.classList.remove('v63-completion-tick');svg.classList.add('v97-conversion-tick');icon.replaceChildren(svg);
 const path=svg.querySelector('path');if(!path||!v71Motion())return null;
 const len=path.getTotalLength();path.getAnimations().forEach(a=>a.cancel());
 return path.animate([{strokeDasharray:`${len} ${len}`,strokeDashoffset:len},{strokeDasharray:`${len} ${len}`,strokeDashoffset:0}],{duration:250,easing:'linear'});
}
function v93FinishSpecialDrop(d,success){
 if(v93PendingDrop!==d)return;
 if(!success){v93ReturnSpecialDrop(d);return;}
 d.phase='success';d.node.classList.remove('r4-gap');d.area.classList.remove('r4-sorting');
 v93AnimateRemaining(d);
 const target=d.special,ghost=d.ghost,rect=target?.isConnected?r4Rect(target):null;
 if(!v71Motion()||!v93SameView(d)||!rect?.width||!rect?.height){v93ClearSpecialDrop(d);return;}
 const g=r4Rect(ghost),cx=rect.left+rect.width/2,cy=rect.top+rect.height/2;
 const scaleAt=(x,y,k)=>`translate3d(${x-g.width*k/2}px,${y-g.height*k/2}px,0) scale(${k})`;
 const start=ghost.style.transform,opacity=parseFloat(getComputedStyle(ghost).opacity)||.25;
 ghost.style.transformOrigin='top left';
 ghost.classList.remove('v93-pending-drop','v93-special-hover');ghost.classList.add('v93-drop-flight');
 if(d.target.type==='bin')target.classList.add('v93-bin-success');
 // Grow in opacity as the card becomes smaller; fade into the centre of the destination.
 d.flight=ghost.animate([{transform:start,opacity},{transform:scaleAt(cx,cy,.36),opacity:.82,offset:.60},{transform:scaleAt(cx,cy,.025),opacity:0}],{duration:800,easing:'cubic-bezier(.35,.10,.3,1)',fill:'forwards'});
 let completed=false;
 const finish=()=>{
  if(completed||v93PendingDrop!==d)return;completed=true;clearTimeout(d.feedbackTimer);
  ghost.remove();
  if(d.target.type==='convert'){
   target.classList.add('v93-convert-success');d.tabIcon=target.querySelector('.v72-tab-icon');
   if(d.tabIcon){d.oldTabIcon=d.tabIcon.textContent;d.tickMotion=v97ConversionTick(d.tabIcon);}
   d.feedbackTimer=setTimeout(()=>v93ClearSpecialDrop(d),640);
  }else{
   target.classList.add('v93-bin-exit');d.feedbackTimer=setTimeout(()=>v93ClearSpecialDrop(d),180);
  }
 };
 d.feedbackTimer=setTimeout(finish,860);d.flight.finished.then(finish,()=>{if(v93PendingDrop===d)v93ClearSpecialDrop(d);});
}
async function v93BeginSpecialDrop(d,target){
 d.target=target;d.special=target.node;d.phase='waiting';v93PendingDrop=d;
 d.ghost.classList.add('v93-pending-drop','v93-special-hover');
 target.node.classList.add('v93-pending-target');
 if(target.type==='convert'&&d.bin)d.bin.hidden=true;
 if(target.type==='bin')d.convert?.classList.remove('v90-convert-target');
 try{
  const success=target.type==='bin'?await v90DeleteFromDrag(d.kind,d.key):await v90ConvertModified(d.key);
  if(await v93WaitForDialogExit(d))v93FinishSpecialDrop(d,success===true);else if(v93PendingDrop===d)v93ClearSpecialDrop(d);
 }catch(e){announce('The requested action could not be completed: '+e.message,4600,'error');if(await v93WaitForDialogExit(d))v93FinishSpecialDrop(d,false);else if(v93PendingDrop===d)v93ClearSpecialDrop(d);}
}
// V9.2 — live collection gap driven by the held card's edges, not original pointer slots.
let v90Drag=null,v91SuppressClick=false;
function v92HeldRect(d,x,y){
 const size=d.slots[d.from],left=x-d.offsetX,top=y-d.offsetY;
 return {left,top,right:left+size.width,bottom:top+size.height,width:size.width,height:size.height};
}
function v92Rows(d,area){
 // Read logical layout after the last DOM move, never animated bounding boxes.
 const rows=[];
 for(const id of d.order){
  const rect=r4ShiftRect(d.layoutRects.get(d.byKey.get(id)),d.layoutOrigin,area);
  let row=rows.at(-1);
  if(!row||Math.abs(rect.top-row.top)>Math.max(3,Math.min(rect.height,row.height)*.25)){
   row={top:rect.top,bottom:rect.bottom,height:rect.height,slots:[]};rows.push(row);
  }
  row.bottom=Math.max(row.bottom,rect.bottom);row.height=row.bottom-row.top;
  row.slots.push({id,rect});
 }
 return rows;
}
function v92CollectionCandidate(d,held,area,motionX,motionY){
 const rows=v92Rows(d,area),ri=rows.findIndex(row=>row.slots.some(slot=>slot.id===d.key));
 if(ri<0)return d.order;
 const row=rows[ri],ci=row.slots.findIndex(slot=>slot.id===d.key);
 const midX=slot=>slot.rect.left+slot.rect.width/2,midY=r=>(r.top+r.bottom)/2;
 const deadX=Math.max(3,held.width*.025),deadY=Math.max(3,held.height*.035);
 let newRow=ri,newCol=ci;
 // Like r4Candidate on the Script Page: leading edge crosses neighbouring
 // midpoints in the direction actually travelled. No stationary recalculation.
 if(motionY<0){while(newRow>0&&held.top<midY(rows[newRow-1])-deadY)newRow--;}
 else if(motionY>0){while(newRow<rows.length-1&&held.bottom>midY(rows[newRow+1])+deadY)newRow++;}
 if(newRow!==ri){
  // Crossing a row chooses the physical column under the carried card's centre.
  const cx=(held.left+held.right)/2;let best=Infinity;
  rows[newRow].slots.forEach((slot,i)=>{const dist=Math.abs(midX(slot)-cx);if(dist<best){best=dist;newCol=i;}});
 }else if(motionX<0){
  while(newCol>0&&held.left<midX(row.slots[newCol-1])-deadX)newCol--;
 }else if(motionX>0){
  while(newCol<row.slots.length-1&&held.right>midX(row.slots[newCol+1])+deadX)newCol++;
 }
 const target=rows[newRow].slots[newCol].id,from=d.order.indexOf(d.key),to=d.order.indexOf(target);
 return from===to?d.order:r4Move(d.order,from,to);
}
function v92TargetRect(node){
 if(!node||node.hidden||!node.isConnected||!node.getClientRects().length)return null;
 const r=r4Rect(node);if(!r.width||!r.height)return null;
 // The visual scale is centred; offset dimensions describe the stable hit area.
 const w=node.offsetWidth||r.width,h=node.offsetHeight||r.height,cx=(r.left+r.right)/2,cy=(r.top+r.bottom)/2;
 return {left:cx-w/2,right:cx+w/2,top:cy-h/2,bottom:cy+h/2,width:w,height:h};
}
function v90DragTarget(d,x,y,held,area){
 const cx=(held.left+held.right)/2,cy=(held.top+held.bottom)/2;
 const visible=(px,py)=>px>=0&&py>=0&&px<=window.innerWidth&&py<=window.innerHeight;
 const hit=node=>{const r=v92TargetRect(node);return !!r&&((visible(x,y)&&r4Contains(r,x,y))||(visible(cx,cy)&&r4Contains(r,cx,cy)));};
 // Special targets are independent of the floating clone and the sortable grid.
 if(d.bin?.dataset.v90Bin===(d.kind==='projects'?'projects':'creations')&&hit(d.bin))return {type:'bin',node:d.bin};
 if(d.kind==='modified'&&d.convert?.dataset.creationsTab==='homebrew'&&hit(d.convert))return {type:'convert',node:d.convert};
 const host=r4Rect(d.host);
 if(!visible(x,y)||!r4Contains(host,x,y)||!r4Contains(area,x,y))return null;
 return {type:'reorder'};
}
function v92PreviewCollection(d,x,y){
 const area=r4Rect(d.area),held=v92HeldRect(d,x,y),target=v90DragTarget(d,x,y,held,area);
 // Scroll counts as motion relative to the grid. Accumulate tiny pointer
 // movements so holding still/releasing cannot shuffle the gap a second time.
 const localX=x-area.left,localY=y-area.top;
 let mx=localX-d.motionAnchorX,my=localY-d.motionAnchorY;
 if(Math.abs(mx)>=3)d.motionAnchorX=localX;else mx=0;
 if(Math.abs(my)>=3)d.motionAnchorY=localY;else my=0;
 const reentered=target?.type==='reorder'&&d.target?.type!=='reorder';
 if(reentered&&!mx&&!my){
  const gap=r4ShiftRect(d.layoutRects.get(d.node),d.layoutOrigin,area);
  mx=(held.left-gap.left);my=(held.top-gap.top);
 }
 d.target=target;
 const special=target?.node||null;
 if(d.special!==special){d.special?.classList.remove('v90-drop-active');d.special=special;d.special?.classList.add('v90-drop-active');}
 d.ghost.classList.toggle('r4-invalid',!target);
 d.ghost.classList.toggle('v93-special-hover',target?.type==='bin'||target?.type==='convert');
 // Keep the gap stable while outside the group or over a special target.
 // Only an invalid/cancelled/special release restores original order.
 if(target?.type!=='reorder'||(!mx&&!my))return;
 const next=v92CollectionCandidate(d,held,area,mx,my);
 if(next.some((v,i)=>v!==d.order[i])){
  r4ApplyPreview(d,next);
  // Rebase motion on the post-layout origin (scroll anchoring must not produce
  // an additional reorder on stationary pointerup).
  d.motionAnchorX=x-d.layoutOrigin.left;d.motionAnchorY=y-d.layoutOrigin.top;
 }
}
function v91ScrollCollection(d){
 if(v90Drag!==d||!d.started)return;
 const r=r4Rect(d.host),x=d.lastX,y=d.lastY,edge=55;
 if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom){
  const speed=y<r.top+edge?-Math.ceil(18*(r.top+edge-y)/edge):y>r.bottom-edge?Math.ceil(18*(y-r.bottom+edge)/edge):0;
  if(speed){const prev=d.host.scrollTop;d.host.scrollTop+=speed;if(prev!==d.host.scrollTop)v92PreviewCollection(d,x,y);}
 }
 d.scrollFrame=requestAnimationFrame(()=>v91ScrollCollection(d));
}
function v90DragEnd(commit=false){
 const d=v90Drag;if(!d)return;v90Drag=null;
 if(!d.started)return;
 cancelAnimationFrame(d.scrollFrame);
 const target=commit&&d.area.isConnected?d.target:null;
 let keep=target?.type==='reorder';
 if(keep&&d.order.some((v,i)=>v!==d.original[i]))keep=v90StoreOrder(d.kind,v90Cards(d.kind).map(c=>c.dataset.v90Id));
 if(!keep&&d.area.isConnected&&d.order.some((v,i)=>v!==d.original[i]))r4ApplyPreview(d,d.original);
 // Leave in-flight neighbour FLIP animations to complete on release.
 document.body.classList.remove('r4-dragging');
 try{d.host.releasePointerCapture(d.pointer);}catch{}
 v91SuppressClick=true;setTimeout(()=>v91SuppressClick=false,0);
 if(target?.type==='bin'||target?.type==='convert'){
  // Freeze the existing ghost and source gap BELOW the existing confirmation.
  // Scroll/pointer capture already ended; no further geometry or reordering.
  void v93BeginSpecialDrop(d,target);return;
 }
 d.node.classList.remove('r4-gap');d.area.classList.remove('r4-sorting');
 d.special?.classList.remove('v90-drop-active');d.convert?.classList.remove('v90-convert-target');if(d.bin)d.bin.hidden=true;
 d.ghost.classList.remove('v93-special-hover');r4Settle(d,d.node);
}
function v90BindCollectionDrag(){
 const selector='[data-v90-id][data-v91-sortable="true"]';
 document.addEventListener('pointerdown',e=>{
  if(v90Drag||r4Drag||e.button!==0||!e.isPrimary||e.target.closest('button,input,label,textarea,select,a,[contenteditable=true]'))return;
  if(v93PendingDrop){if(v93PendingDrop.phase!=='success')return;v93ClearSpecialDrop(v93PendingDrop);}
  const node=e.target.closest(selector),host=node?.closest('#homebrew-view,#projects-view');if(!host)return;
  r4SettleCleanup?.();
  const area=node.parentElement,kind=node.dataset.v90Kind,team=node.dataset.v90Team;
  const nodes=[...area.children].filter(n=>n.matches(selector)&&n.dataset.v90Kind===kind&&n.dataset.v90Team===team);
  nodes.forEach(n=>n.getAnimations().forEach(a=>a.cancel()));
  const original=nodes.map(n=>n.dataset.v90Id),key=node.dataset.v90Id;
  v90Drag=beginDrag(e,{host,area,node,kind,team,nodes,original,key});
 });
 document.addEventListener('dragstart',e=>{if(e.target.closest('[data-v90-id]'))e.preventDefault();},true);
 document.addEventListener('pointermove',e=>{
  const d=v90Drag;if(!d||e.pointerId!==d.pointer)return;
  if(!d.node.isConnected||!d.area.isConnected){v90DragEnd(false);return;}
  if(!d.started){
   if(Math.hypot(e.clientX-d.startX,e.clientY-d.startY)<5)return;
   d.started=true;try{d.host.setPointerCapture(e.pointerId);}catch{}
   r4Ghost(d);
   // r4Ghost copies computed styles inline. Explicitly neutralise pointer events
   // on every cloned descendant; class CSS alone cannot override inline !important.
   d.ghost.inert=true;for(const el of [d.ghost,...d.ghost.querySelectorAll('*')])el.style?.setProperty('pointer-events','none','important');
   d.ghost.classList.add('v92-collection-ghost');d.node.classList.add('r4-gap');d.area.classList.add('r4-sorting');document.body.classList.add('r4-dragging');
   const initial=r4Rect(d.area);d.motionAnchorX=d.startX-initial.left;d.motionAnchorY=d.startY-initial.top;
   d.bin=document.querySelector(`[data-v90-bin="${d.kind==='projects'?'projects':'creations'}"]`);
   if(d.bin){
    d.bin.hidden=false;
    // Match the vertical breathing room of the actual heading, including when its text wraps.
    const gap=(d.bin.parentElement.clientHeight-d.bin.offsetHeight)/2;
    d.bin.style.setProperty('--bin-inset',Math.max(0,gap)+'px');
   }
   d.convert=d.kind==='modified'?document.querySelector('[data-creations-tab="homebrew"]'):null;d.convert?.classList.add('v90-convert-target');
   d.scrollFrame=requestAnimationFrame(()=>v91ScrollCollection(d));
  }
  e.preventDefault();d.lastX=e.clientX;d.lastY=e.clientY;r4PositionGhost(d,e.clientX,e.clientY);v92PreviewCollection(d,e.clientX,e.clientY);
 },{passive:false});
 document.addEventListener('pointerup',e=>{const d=v90Drag;if(d?.pointer!==e.pointerId)return;
  if(d.started&&d.area.isConnected){
   r4PositionGhost(d,e.clientX,e.clientY);
   const final=v90DragTarget(d,e.clientX,e.clientY,v92HeldRect(d,e.clientX,e.clientY),r4Rect(d.area)),shown=d.target;
   // Release commits the already displayed gap; never compute a fresh insertion.
   // For a destructive/special action require the visibly armed target as well.
   d.target=final&&shown&&final.type===shown.type&&final.node===shown.node?final:null;
  }
  v90DragEnd(true);
 });
 document.addEventListener('scroll',()=>{const d=v90Drag;if(d?.started&&d.area.isConnected)v92PreviewCollection(d,d.lastX,d.lastY);},true);
 document.addEventListener('pointercancel',e=>{if(v90Drag?.pointer===e.pointerId)v90DragEnd(false);});
 document.addEventListener('lostpointercapture',e=>{if(v90Drag?.pointer===e.pointerId&&e.target===v90Drag.host)v90DragEnd(false);});
 window.addEventListener('blur',()=>v90DragEnd(false));window.addEventListener('resize',()=>{v90DragEnd(false);if(v93PendingDrop?.phase==='success')v93ClearSpecialDrop(v93PendingDrop);});
 document.addEventListener('click',e=>{if(v91SuppressClick&&e.target.closest('#homebrew-view,#projects-view')){e.preventDefault();e.stopImmediatePropagation();}},true);
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&v90Drag){e.preventDefault();e.stopImmediatePropagation();v90DragEnd(false);return;}
  if(e.key==='Escape'&&v93CreationDecision&&!v93CreationDecision.confirmed){e.preventDefault();e.stopImmediatePropagation();$('delete-creation-modal').hidden=true;v93CancelCreationDecision();return;}
  if(v93PendingDrop||!e.altKey||!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return;
  const c=e.target.closest(selector);if(!c||e.target!==c)return;
  const kind=c.dataset.v90Kind,team=c.dataset.v90Team,cards=v90Cards(kind).filter(x=>x.dataset.v90Team===team),i=cards.indexOf(c),after=['ArrowDown','ArrowRight'].includes(e.key),target=cards[i+(after?1:-1)];
  if(target){e.preventDefault();const id=c.dataset.v90Id;v90Reorder(kind,id,target.dataset.v90Id,after);requestAnimationFrame(()=>v90Cards(kind).find(x=>x.dataset.v90Id===id)?.focus());}
 },true);
}

// V5.7SC: initialise only after all title/artwork declarations. Storage is independent.
initDB().then(()=>{if(state.view==='projects')renderProjects();});
restore();loadDesignPresets();initFontMenus();loadStudioFonts().catch(e=>console.warn('Shared font list unavailable',e));bind();bindV4();initLocalLhfFont();v98WarmTitleFonts();v90BindCollectionDrag();v90BindSetupSwatches();$('preview-scroll')?.addEventListener('scroll',()=>requestAnimationFrame(syncV41Toolbar),{passive:true});setLibraryPinned(state.libraryPinned);try{render();v68SyncSaveMenu();}catch(e){
 console.error("Initial preview failed; project storage remains available",e);
}if('ResizeObserver' in window){
 const toolbarObserver=new ResizeObserver(()=>requestAnimationFrame(syncV41Toolbar));
 for(const el of [$('preview-add-toolbar'),$('preview-scroll'),$('library-rail')])if(el)toolbarObserver.observe(el);
}window.addEventListener('scroll',positionNotificationArea,{passive:true});v74r3RestoreDraftAuto();
 // Restoring a browser tab can alter font metrics/zoom without dispatching resize.
 const settleHeader=()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
  if(state.view==='builder')layoutV41Header($('script-preview'));
 }));
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)settleHeader();});
 window.addEventListener('focus',settleHeader);
 document.fonts?.addEventListener('loadingdone',()=>{v67NameOptics.clear();v100BodyOptics.clear();v100BackTitleEpoch++;v100ApplyFontOptics();scriptFitSheet=null;settleHeader();r81FitTokens();requestAnimationFrame(()=>{if(state.view==='builder'&&!v54PrintBusy){fitBackTitles();fitFrontTitleIllustration();}});});
 window.addEventListener('resize',()=>{
  positionNotificationArea();
  fitVisibleNightSheets();
  requestAnimationFrame(()=>{
   syncPreviewHeight();
   layoutV41Header($('script-preview'));
   syncV41Toolbar();
   scheduleLayoutChecks();
  });
 });document.fonts?.addEventListener?.('loadingdone',()=>{v73r3FontEpoch++;fitVisibleNightSheets();});document.addEventListener('load',e=>{
  if(e.target.matches?.('.v73-night-C img,.v75-night-A img'))fitVisibleNightSheets();
 },true);document.addEventListener('error',e=>{
  if(e.target.matches?.('.v73-night-C img,.v75-night-A img'))fitVisibleNightSheets();
 },true);document.fonts?.ready?.then(()=>{
  v73r3FontEpoch++;
  fitVisibleNightSheets();
  fitBackTitles();
  fitFrontTitleIllustration();
  fitBackSlides();
  layoutV41Header($('script-preview'));
  scheduleLayoutChecks();
 });
const studioLibraryReady=loadOfficial().catch(e=>console.error("Official data render failed",e));

// V7.1 explicit conflict decisions. All writes follow a positive user action.
async function v71DuplicateProject(initial,id,existing){
 let name=initial;
 for(;;){
  const duplicate=existing.find(p=>p.id!==id&&canonicalProjectName(p.title)===canonicalProjectName(name));
  if(!duplicate)return {title:name,id};
  const modal=$('v56-decision-modal'),save=$('v56-decision-save');
  const promise=v56Decision('Project Already Exists',`A project named “${name}” already exists. What would you like to do?`,'Overwrite Project',true);
  save.textContent='Rename Project';
  $('v56-decision-confirm').classList.add('danger');
  const answer=await promise;
  save.textContent='Save & Continue';
  if(answer==='cancel')return null;
  if(answer==='confirm')return {title:duplicate.title,id:duplicate.id,overwrite:true};
  if(answer!=='save')return null;
  const p=v56Decision('Rename Project','Choose a new name for this project.','Save',false);
  const input=document.createElement('input');
  input.className='control';
  input.value=name;
  input.setAttribute('aria-label','Project name');
  const msg=$('v56-decision-message');
  msg.after(input);
  $('v56-decision-cancel').textContent='Back';
  $('v56-decision-confirm').classList.remove('danger');
  input.focus();
  input.select();
  const result=await p;
  const typed=input.value.trim();
  input.remove();
  $('v56-decision-cancel').textContent='Cancel';
  if(result!=='confirm')continue;
  if(!typed){
   announce('Give this project a name before saving.',3000,'warning');
   continue;
  }
  name=typed;
 }
}
function v71ConflictFields(r){return [['Character Type',LABELS[r.team]||r.team],['Ability',r.ability||''],['Artwork',Array.isArray(r.image)?r.image[0]||'':r.image||''],['First Night',v71NightStatus(r,'firstNight')],['Other Nights',v71NightStatus(r,'otherNight')],['First Night Instructions',r.firstNightReminder||'—'],['Other Nights Instructions',r.otherNightReminder||'—'],['Reminder Tokens',(r.reminders||[]).join(', ')||'—'],['Setup',r.setup?'Yes':'No'],['Global Reminders',(r.remindersGlobal||[]).join(', ')||'—'],['Special / Jinxes',JSON.stringify([r.special||[],r.jinxes||[]])]];}
function v74r4HomebrewConflictItems(roles){
 return roles.flatMap(role=>{
  if(!role||!isCustom(role)||officialSource(role)||isSavedCharacterVersion(role))return [];
  const candidates=state.custom.filter(c=>c.creationKind==='homebrew'&&!officialSource(c)&&canonicalProjectName(c.name)===canonicalProjectName(role.name));
  if(!candidates.length)return [];
  const exact=candidates.find(c=>v68SameCreation(c,role)&&(c.sssNightConfirmed!==false)===(role.sssNightConfirmed!==false));
  return [{role,candidates,exact}];
 });
}
async function v74r4HomebrewDecisions(roles,afterImport=false){const items=v74r4HomebrewConflictItems(roles),review=items.filter(x=>!x.exact),result=review.length?await v74r4ReviewVersions(review,'homebrew',{afterImport}):[];if(result===null&&!afterImport)return null;return new Map(items.map(x=>[x.role.id,x.exact?{choice:'saved',target:structuredClone(x.exact)}:result===null?{choice:'json',target:structuredClone(x.candidates[0])}:result[review.indexOf(x)]]));}
function v72CommitPendingUpdates(session){
 if(!session||!v71ConflictSessionCurrent(session)||!session.pendingUpdates?.size)return;
 for(const [id,target] of session.pendingUpdates){
  const role=state.scriptRoles[id];
  if(!role||!state.selected.includes(id)||v69Needs(role))continue;
  session.pendingUpdates.delete(id);
  const current=state.custom.find(c=>c.id===target.id);
  if(!current||JSON.stringify(current)!==JSON.stringify(target)||state.selected.includes(target.id)&&target.id!==id){
   announce('Saved version changed. Kept the completed character on this script only.',3000,'warning');
   continue;
  }
  const before={custom:structuredClone(state.custom),selected:[...state.selected],scriptRoles:structuredClone(state.scriptRoles),nightOverrides:structuredClone(state.nightOverrides)};
  const next={...structuredClone(role),id:target.id,librarySaved:true};
  state.custom=state.custom.map(c=>c.id===target.id?rev24.replaceSaved(c,next,true):c);
  state.selected=state.selected.map(x=>x===id?target.id:x);
  delete state.scriptRoles[id];
  state.scriptRoles[target.id]=next;
  if(state.nightOverrides)for(const k of ['firstNight','otherNight'])if(Array.isArray(state.nightOverrides[k]))state.nightOverrides[k]=state.nightOverrides[k].map(x=>x===id?target.id:x);
  if(!persist()){
   Object.assign(state,before);
   session.identity=state.scriptRoles;
   announce('Could not update My Creations. The imported character is unchanged.',3000,'error');
   continue;
  }
  session.ids.delete(id);
  session.ids.add(target.id);
  session.conflictReviewed.add(target.id);
  markDirty();
  render();
  announce(`${next.name} has been saved to My Creations.`,1500,'success');
 }
}
function v71ConflictSessionCurrent(session){return (session.standalone||session===v70ImportSession)&&session.identity===state.scriptRoles&&state.view==='builder';}
async function v71ResolveImportConflicts(session){
 if(!v71ConflictSessionCurrent(session))return;
 const ids=[...session.ids].filter(id=>!session.conflictReviewed.has(id)&&state.selected.includes(id));
 const decisions=session.reviewedVersions||await v74r4HomebrewDecisions(ids.map(id=>state.scriptRoles[id]),true);
 if(!v71ConflictSessionCurrent(session))return;session.reviewedVersions=null;
 for(const id of ids){if(!v71ConflictSessionCurrent(session))return;const role=state.scriptRoles[id],decision=decisions.get(id);if(!role||!decision||!state.selected.includes(id)||!isCustom(role)||officialSource(role))continue;session.conflictReviewed.add(id);const {choice,target}=decision;
 if(choice!=='json'&&!state.custom.some(c=>c.id===target.id&&JSON.stringify(c)===JSON.stringify(target))){session.skipOffer.add(id);announce('Saved version changed. Kept the JSON version.',3000,'warning');continue;}
 if(choice==='json'){session.skipOffer.add(id);continue;}if(choice==='saved'&&(!canAddTomd(target.team,id))){
  session.skipOffer.add(id);
  announce('The saved version cannot fit the current script composition. Kept the JSON version.',3000,'warning');
  continue;
 }if(state.selected.includes(target.id)&&target.id!==id){
  session.skipOffer.add(id);
  announce('That version is already on this script. Kept the imported character separate.',3000,'warning');
  continue;
 }if(choice==='update'&&v69Needs(role)){
  session.pendingUpdates??=new Map();
  session.pendingUpdates.set(id,structuredClone(target));
  session.skipOffer.add(id);
  continue;
 }if(!v71ConflictSessionCurrent(session))return;const before={custom:structuredClone(state.custom),selected:[...state.selected],scriptRoles:structuredClone(state.scriptRoles),nightOverrides:structuredClone(state.nightOverrides)};const newRole=choice==='saved'?structuredClone(target):{...structuredClone(role),id:target.id,librarySaved:true};if(choice==='update')state.custom=state.custom.map(c=>c.id===target.id?structuredClone(newRole):c);state.selected=state.selected.map(x=>x===id?target.id:x);delete state.scriptRoles[id];state.scriptRoles[target.id]=newRole;if(state.nightOverrides)for(const k of ['firstNight','otherNight'])if(Array.isArray(state.nightOverrides[k])){
  const order=state.nightOverrides[k];
  if(nightValueFor(role,k)===nightValueFor(newRole,k))state.nightOverrides[k]=order.map(x=>x===id?target.id:x);else{
   const kept=order.filter(x=>x!==id&&x!==target.id),pos=nightValueFor(newRole,k);
   if(pos>0){
    const at=kept.findIndex(x=>nightValueFor(byId(x),k)>pos);
    kept.splice(at<0?kept.length:at,0,target.id);
   }
   state.nightOverrides[k]=kept;
  }
 }if(!persist()){
  Object.assign(state,before);
  session.identity=state.scriptRoles;
  session.skipOffer.add(id);
  announce('Could not update My Creations. The imported character is unchanged.',3000,'error');
  continue;
 }session.ids.delete(id);session.ids.add(target.id);session.conflictReviewed.add(target.id);markDirty();render();}}

// V7.2 shared modal lifecycle. Native hidden state remains the authority for application logic.
function studioPanelMotion(panel,opening,delay=0){
 // Hidden state takes over after closing. A forwards fill can keep a reopened
 // panel transparent if the browser omits finished animations from getAnimations().
 const frames=[{transform:'scale(.78)',opacity:0},{transform:'scale(1)',opacity:1}];
 const a=panel.animate(opening?frames:frames.reverse(),{duration:opening?170:135,delay,easing:opening?'cubic-bezier(.2,.7,.2,1)':'ease-in-out',fill:opening?'both':'backwards'});
 a.id='v72-modal';
 return a;
}
function v72InstallModalMotion(){
 const selector='.modal-backdrop,#custom-view';
 const active=new Set(),panels=new Map(),lastFocus=new Map();let backdropTimer=null,until=0,previousFocus=null,lastOutsideFocus=document.activeElement;
 const isOpen=root=>root.isConnected&&(root.id==='custom-view'?root.classList.contains('character-modal-open'):!root.hidden);
 const panelFor=root=>root.querySelector(':scope > .modal,:scope > .character-modal-panel');
 const backdrop=document.createElement('div');backdrop.id='v72-modal-dimmer';backdrop.setAttribute('aria-hidden','true');backdrop.hidden=true;document.body.append(backdrop);
 function topModal(){return [...active].filter(isOpen).sort((a,b)=>(Number(getComputedStyle(a).zIndex)||0)-(Number(getComputedStyle(b).zIndex)||0)).at(-1);}
 function focusables(root){return [...root.querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),a[href],summary,[tabindex]:not([tabindex="-1"])')].filter(x=>!x.closest('[hidden],[inert]')&&x.getClientRects().length&&getComputedStyle(x).visibility!=='hidden');}
 function sync(){const now=performance.now(),motion=v71Motion(),roots=[...document.querySelectorAll(selector)];
  for(const root of [...active])if(!isOpen(root)){
   active.delete(root);
   window.StudioMotion?.stopAll();
   const panel=panels.get(root);
   panel?.getAnimations().filter(a=>a.id==='v72-modal').forEach(a=>a.cancel());
   if(motion&&panel&&root.isConnected){
    const a=studioPanelMotion(panel,false);
    a.id='v72-modal';
    until=Math.max(until,now+160);
   }
   root.inert=true;
  }
  for(const root of roots){if(!isOpen(root)){if(root.id!=='custom-view')root.inert=true;continue;}if(active.has(root))continue;const panel=panelFor(root);if(!panel)continue;if(!active.size&&backdrop.hidden){previousFocus=lastOutsideFocus;}
   active.add(root);panels.set(root,panel);lastFocus.set(root,document.activeElement);if(root.id!=='custom-view')root.inert=false;panel.getAnimations().filter(a=>a.id==='v72-modal').forEach(a=>a.cancel());
   if(motion){const a=studioPanelMotion(panel,true,Math.max(0,until-now));a.id='v72-modal';a.finished.then(()=>{if(isOpen(root)&&a.playState==='finished')a.cancel();}).catch(()=>{});}
  }
  clearTimeout(backdropTimer);if(active.size){
   backdrop.hidden=false;
   const top=topModal();
   if(top&&!top.contains(document.activeElement)&&!top.inert){
    const focus=top.querySelector('#community-query:enabled') || focusables(top)[0];
    focus?.focus({preventScroll:true});
   }
  }else{
   const finish=()=>{
    if(active.size)return;
    backdrop.hidden=true;
    if(previousFocus?.isConnected&&!previousFocus.closest('[hidden],[inert]'))previousFocus.focus({preventScroll:true});
    previousFocus=null;
   };
   if(motion&&!backdrop.hidden)backdropTimer=setTimeout(finish,Math.max(50,until-performance.now()+15));else finish();
  }
  for(const root of panels.keys())if(!root.isConnected){panels.delete(root);lastFocus.delete(root);}
 }
 const observer=new MutationObserver(records=>{if(records.some(r=>r.type==='attributes'?r.target.matches?.(selector):[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&(n.matches?.(selector)||n.querySelector?.(selector)))))sync();});
 observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','class']});
 document.addEventListener('focusin',e=>{if(!e.target.closest(selector))lastOutsideFocus=e.target;},true);
 document.addEventListener('keydown',e=>{
  if(e.key!=='Tab'||e.defaultPrevented)return;
  const root=topModal();
  if(!root)return;
  const list=focusables(root);
  if(!list.length){e.preventDefault();return;}
  const index=list.indexOf(document.activeElement);
  if(e.shiftKey?index<=0:index<0||index===list.length-1){
   e.preventDefault();
   list[e.shiftKey?list.length-1:0].focus({preventScroll:true});
  }
 },false);
 sync();
}
