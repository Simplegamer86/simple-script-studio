(()=>{'use strict';
const SC2_PAIRS=[["Alsaahir", "Vizier", false, "Skip the public Vizier announcement."], ["Alchemist", "Boffin", false, "The Alchemist does not learn the power given to the Demon."], ["Alchemist", "Marionette", false, "Real Marionette present. The Alchemist gets no Marionette power."], ["Alchemist", "Mastermind", false, "No real Mastermind and no copied Mastermind power."], ["Alchemist", "Organ Grinder", false, "Real Organ Grinder present. If both would be sober, both become drunk."], ["Alchemist", "Spy", false, "Real Minion present. The Alchemist gets a public post-execution guess instead of copying the power. Success forces the Demon to pick that Minion tonight."], ["Alchemist", "Summoner", false, "No bluffs. The Alchemist picks the Demon type only."], ["Alchemist", "Widow", false, "Real Minion present. The Alchemist gets a public post-execution guess instead of copying the power. Success forces the Demon to pick that Minion tonight."], ["Alchemist", "Wraith", false, "Real Minion present. The Alchemist gets a public post-execution guess instead of copying the power. Success forces the Demon to pick that Minion tonight."], ["Atheist", "Riot", false, "Use a vote for a Storyteller nomination during Riot."], ["Butler", "Cannibal", false, "Tell the Cannibal about this inherited restriction."], ["Cannibal", "Juggler", false, "Execution after first-day guesses passes the Juggler result to the living Cannibal."], ["Cannibal", "Princess", false, "The Cannibal can block tonight’s Demon kill by nominating the Princess for a fatal execution."], ["Cannibal", "Zealot", false, "Tell the Cannibal about this inherited restriction."], ["Balloonist", "Marionette", false, "An apparent Balloonist may still add an Outsider."], ["Bounty Hunter", "Kazali", false, "Converting the Bounty Hunter at setup cancels their evil Townsfolk."], ["Bounty Hunter", "Philosopher", false, "Copying Bounty Hunter can turn a Townsfolk evil."], ["Banshee", "Leviathan", false, "After night one, the Demon can select a fresh living good target. Hitting the Banshee causes death and activation."], ["Banshee", "Riot", false, "After night one, the Demon can select a fresh living good target. Hitting the Banshee causes death and activation."], ["Banshee", "Vortox", false, "Announce the Banshee death truthfully on a Vortox kill."], ["Chambermaid", "Mathematician", false, "Count a later Mathematician wake in advance."], ["Clockmaker", "Summoner", false, "The Clockmaker treats the Summoner as a Demon."], ["Courtier", "Summoner", false, "The Storyteller takes over if the living Summoner loses their power."], ["Courtier", "Vizier", false, "Notify the Vizier of power loss. Daytime immunity remains."], ["Boffin", "Cult Leader", false, "This route to the ability cannot turn the evil recipient good."], ["Cult Leader", "Pit-Hag", false, "This route to the ability cannot turn the evil recipient good."], ["Farmer", "Leviathan", false, "A special Demon selection can activate this power without death. Check target restrictions."], ["Farmer", "Riot", false, "A special Demon selection can activate this power without death. Check target restrictions."], ["Engineer", "Legion", false, "Engineer learns of Legion and is disabled. Creating Legion converts all evil players."], ["Engineer", "Summoner", false, "Removing a living Summoner transfers summoning to the Storyteller."], ["Exorcist", "Leviathan", false, "A successful Demon nomination and execution of the covered player gives good the win."], ["Exorcist", "Riot", false, "A successful Demon nomination and execution of the covered player gives good the win."], ["Exorcist", "Yaggababble", false, "The Exorcist can stop Yaggababble kills for the night."], ["Grandmother", "Leviathan", false, "Executing the Grandchild to death gives evil the win."], ["Grandmother", "Riot", false, "Executing the Grandchild to death gives evil the win."], ["Huntsman", "Marionette", false, "Include Damsel even for a Marionette who believes they are Huntsman."], ["Investigator", "Vizier", false, "Skip the public Vizier announcement."], ["Innkeeper", "Leviathan", false, "A successful Demon nomination and execution of the covered player gives good the win."], ["Innkeeper", "Riot", false, "A successful Demon nomination and execution of the covered player gives good the win."], ["King", "Leviathan", false, "One death suffices for the King to learn a living character."], ["King", "Riot", false, "One death suffices for the King to learn a living character."], ["Leviathan", "Mayor", false, "Both alive on day five with no execution lets good win."], ["Mayor", "Riot", false, "Mayor may stop Riot. Good needs exactly one living Riot at that point."], ["Drunk", "Mathematician", false, "The Mathematician can detect faulty information or failure of the apparent ability."], ["Lunatic", "Mathematician", false, "Different attack targets can register to the Mathematician."], ["Marionette", "Mathematician", false, "The Mathematician can detect faulty information or failure of the apparent ability."], ["Legion", "Magician", false, "Split Legion for setup information and conceal the Magician."], ["Lil' Monsta", "Magician", false, "A living Magician puts the Storyteller in charge of assigning the babysitter."], ["Magician", "Marionette", false, "A living Magician hides which neighbour is the Marionette."], ["Magician", "Spy", false, "Hide both the Demon and Magician tokens during Grimoire viewing."], ["Magician", "Vizier", false, "Magician loses their usual power and is safe from the Vizier."], ["Magician", "Widow", false, "Hide both the Demon and Magician tokens during Grimoire viewing."], ["Magician", "Wraith", false, "A living Magician can publicly identify a living Wraith after execution to force the Demon’s target."], ["Legion", "Minstrel", false, "Legion retains its ability. The Townsfolk may learn about Legion."], ["Leviathan", "Monk", false, "A successful Demon nomination and execution of the covered player gives good the win."], ["Monk", "Riot", false, "A successful Demon nomination and execution of the covered player gives good the win."], ["Legion", "Preacher", false, "Legion retains its ability. The Townsfolk may learn about Legion."], ["Preacher", "Summoner", false, "The Storyteller takes over if the living Summoner loses their power."], ["Preacher", "Vizier", false, "Notify the Vizier of power loss. Daytime immunity remains."], ["Lil' Monsta", "Poppy Grower", false, "When both live, ask Minions separately until one accepts the token."], ["Poppy Grower", "Spy", false, "An active Poppy Grower blocks Grimoire access."], ["Poppy Grower", "Summoner", false, "A living Poppy Grower on night three removes the Summoner’s player choice."], ["Poppy Grower", "Widow", false, "An active Poppy Grower blocks Grimoire access."], ["Leviathan", "Ravenkeeper", false, "A special Demon selection can activate this power without death. Check target restrictions."], ["Ravenkeeper", "Riot", false, "A special Demon selection can activate this power without death. Check target restrictions."], ["Al-Hadikhia", "Princess", false, "A successful first-day Princess nomination can prevent deaths from tonight’s Demon choice."], ["Leviathan", "Sage", false, "A special Demon selection can activate this power without death. Check target restrictions."], ["Recluse", "Sage", false, "Sage information may point to the Recluse as Demon."], ["Riot", "Sage", false, "A special Demon selection can activate this power without death. Check target restrictions."], ["Lleech", "Slayer", false, "Shooting the host can kill them."], ["Leviathan", "Soldier", false, "A successful Demon nomination and execution of the covered player gives good the win."], ["Riot", "Soldier", false, "A successful Demon nomination and execution of the covered player gives good the win."], ["Boffin", "Village Idiot", false, "A spare token allows the Demon to gain Village Idiot."], ["Pit-Hag", "Village Idiot", false, "A spare token permits an extra Village Idiot and the drunk one can change."], ["Butler", "Organ Grinder", false, "Under closed voting, count the Butler only if their master votes."], ["Damsel", "Pit-Hag", false, "The Storyteller picks who becomes Damsel."], ["Damsel", "Spy", false, "The Damsel is poisoned even after this Minion leaves play. This can trigger Acrobat."], ["Damsel", "Widow", false, "The Damsel is poisoned even after this Minion leaves play. This can trigger Acrobat."], ["Baron", "Heretic", true, "These alternatives cannot be in play together."], ["Boffin", "Heretic", false, "Boffin cannot grant this power to the Demon."], ["Godfather", "Heretic", true, "These alternatives cannot be in play together."], ["Heretic", "Lleech", true, "These alternatives cannot be in play together."], ["Heretic", "Pit-Hag", true, "These alternatives cannot be in play together."], ["Heretic", "Spy", true, "These alternatives cannot be in play together."], ["Heretic", "Widow", true, "These alternatives cannot be in play together."], ["Hatter", "Legion", false, "Legion disables Hatter. Creating Legion converts all evil players."], ["Hatter", "Leviathan", false, "Day five is the last opportunity to introduce Leviathan."], ["Hatter", "Lil' Monsta", false, "A Demon switching to Lil’ Monsta also picks a Minion identity."], ["Hatter", "Summoner", false, "A second living Demon makes the night’s deaths discretionary."], ["Boffin", "Drunk", false, "Boffin cannot grant this power to the Demon."], ["Boffin", "Goon", false, "This route to the ability cannot turn the evil recipient good."], ["Goon", "Pit-Hag", false, "This route to the ability cannot turn the evil recipient good."], ["Boffin", "Ogre", false, "Boffin cannot grant this power to the Demon."], ["Ogre", "Pit-Hag", false, "This route to the ability cannot turn the evil recipient good."], ["Ogre", "Recluse", false, "Tell the Ogre when registering the Recluse as evil turns the Ogre evil."], ["Ogre", "Spy", false, "The Ogre must treat the Spy as evil."], ["Baron", "Plague Doctor", false, "Replace a Storyteller Baron power with up to two Outsider conversions."], ["Boomdandy", "Plague Doctor", false, "A player becomes this Minion instead of giving the power to the Storyteller."], ["Evil Twin", "Plague Doctor", false, "A player becomes this Minion instead of giving the power to the Storyteller."], ["Fearmonger", "Plague Doctor", false, "A Minion receives the extra power and learns about it."], ["Goblin", "Plague Doctor", false, "A Minion receives the extra power and learns about it."], ["Marionette", "Plague Doctor", false, "A good neighbour of the Demon becomes a Marionette."], ["Plague Doctor", "Scarlet Woman", false, "A Minion receives the extra power and learns about it."], ["Plague Doctor", "Spy", false, "A Minion receives the extra power and learns about it."], ["Plague Doctor", "Wraith", false, "A Minion receives the extra power and learns about it."], ["Boffin", "Politician", false, "Boffin cannot grant this power to the Demon."], ["Legion", "Politician", false, "This Outsider may count as evil for the paired ability."], ["Pit-Hag", "Politician", false, "This route to the ability cannot turn the evil recipient good."], ["Politician", "Vizier", false, "This Outsider may count as evil for the paired ability."], ["Legion", "Zealot", false, "This Outsider may count as evil for the paired ability."], ["Vizier", "Zealot", false, "This Outsider may count as evil for the paired ability."], ["Cerenovus", "Goblin", false, "Goblin is a permitted madness claim."], ["Fearmonger", "Vizier", false, "Vizier sees the Fearmonger choice and cannot force that execution."], ["Kazali", "Marionette", false, "Place the Marionette after the Demon, in an adjacent seat."], ["Lil' Monsta", "Marionette", false, "Place the Marionette after the Demon, in an adjacent seat."], ["Marionette", "Summoner", false, "Place the Marionette after the Demon, in an adjacent seat."], ["Leviathan", "Pit-Hag", false, "Day five is the last opportunity to introduce Leviathan."], ["Pit-Hag", "Summoner", false, "A second living Demon makes the night’s deaths discretionary."], ["Al-Hadikhia", "Mastermind", false, "With a living Mastermind, executing Al-Hadikhia leads to a special three-good-player decision. Evil needs all three to choose life."], ["Lleech", "Mastermind", false, "Executing the host with Mastermind alive leaves a powerless living Lleech."], ["Mastermind", "Vigormortis", false, "A functioning Mastermind keeps their power after Vigormortis dies."], ["Lil' Monsta", "Psychopath", false, "Babysitting removes this character’s execution escape."], ["Al-Hadikhia", "Scarlet Woman", false, "Undo the Scarlet Woman promotion if it would leave two Demons."], ["Fang Gu", "Scarlet Woman", false, "Undo the Scarlet Woman promotion if it would leave two Demons."], ["Lil' Monsta", "Scarlet Woman", false, "At five or more alive the Scarlet Woman can take over babysitting."], ["Kazali", "Summoner", false, "A second living Demon makes the night’s deaths discretionary."], ["Legion", "Summoner", false, "Summoning Legion converts the whole evil team."], ["Lord of Typhon", "Summoner", false, "Summon beside a Minion and turn the opposite neighbour into an evil Minion."], ["Pukka", "Summoner", false, "Pukka may arrive a night early."], ["Summoner", "Zombuul", false, "A dead summon has used the Zombuul’s first apparent death."], ["Lil' Monsta", "Vizier", false, "Babysitting removes this character’s execution escape."]]
// SC2 research build. Invoke score({roles: [canonical names]}, characters).
function score(s,db){
 const pool=new Set(s.roles),R=db.filter(r=>pool.has(r.name)),has=n=>pool.has(n),tag=(r,t)=>r.tags.includes(t),team=t=>R.filter(r=>r.team===t),D=team('demon'),M=team('minion'),O=team('outsider'),T=team('townsfolk'),good=r=>['townsfolk','outsider'].includes(r.team),sum=a=>a.reduce((x,y)=>x+y,0),max=a=>Math.max(0,...a),round=x=>Math.round(100*x)/100,labels=a=>a.map(r=>r.name).join(', ')||'None',band=(x,a,b)=>!x?'None':x<=a?'Low':x<=b?'Medium':'High',peak=x=>x>5?'Very high':band(x,1.5,4),pace=x=>Math.abs(x)<=5+1e-10?'Balanced':(Math.abs(x)>10+1e-10?'Warning':'Caution')+(x>0?' · slow':' · fast')
 const out=[],put=(name,value,why,details)=>out.push({name,value,why,details}),limited=s.rules||has('Bootlegger')||has('Atheist')||s.roles.some(n=>!db.some(r=>r.name===n)&&!['Sentinel','Spirit of Ivory','Djinn'].includes(n))
 const common=R.filter(r=>r.team!=='demon'),worlds=D.map(d=>({d,rs:[...common.filter(r=>d.name!=='Legion'||r.team!=='minion'),d]}))
 const includesAll=(rs,...names)=>names.every(n=>rs.some(r=>r.name===n))
 const spyDamsel=rs=>includesAll(rs,'Spy','Damsel')
 const enabled=(r,rs=R)=>r.name!=='Acrobat'||spyDamsel(rs)||rs.some(a=>a.custom?a.acrobatTrigger:a.impairment&&!['identity','forced'].includes(a.impairment[0])&&a.name!=='Minstrel'&&a.name!=='Xaan')
 const acroPossible=worlds.some(({rs})=>enabled({name:'Acrobat'},rs))
 const info=R.filter(r=>(r.name!=='Choirboy'||has('King'))&&(r.name!=='Acrobat'||acroPossible)&&r.info&&Object.keys(r.info).length),i=sum(info.map(r=>r.name==='Choirboy'&&!has('King')?0:max(Object.values(r.info))))
 put('Town information',band(i,5,10),info.length+' sources, counting each character once overall.',['YSK','Ongoing Info','Once Per Game Info'].map((t,j)=>['Starting','Ongoing','Single-use or triggered'][j]+' — '+labels(info.filter(r=>r.info[t]))))
 const infoIssues=[]
 if(i<4)infoIssues.push("Limited information. Check whether town can build a case.")
 if(!info.some(r=>r.info.YSK)&&info.filter(r=>r.info['Ongoing Info']&&(r.custom?r.mechanics?.firstNightInfo==='yes':r.timing==='Nightly')).length<2)infoIssues.push('Few first-night leads.')
 if(info.filter(r=>r.info['Ongoing Info']).length<3)infoIssues.push('Few recurring information sources.')
 out[0].details.push(...infoIssues)

 // Separate direct reach, conditional exposure and forced false information.
 const direct=new Set(['Drunk','Puzzlemaster','Poisoner','Widow','Lleech','No Dashii','Pukka','Innkeeper'])
 const reads=new Set('Artist|Balloonist|Bounty Hunter|Chef|Choirboy|Clockmaker|Dreamer|Empath|Flowergirl|Fortune Teller|Grandmother|Investigator|Juggler|Knight|Librarian|Noble|Oracle|Ravenkeeper|Sage|Seamstress|Shugenja|Steward|Town Crier|Undertaker|Village Idiot|Washerwoman'.split('|'))
 const reports=info.filter(r=>r.team==='townsfolk'&&!['Slayer','Virgin','Gambler','Snake Charmer','Gossip','Acrobat','Exorcist','Nightwatchman'].includes(r.name))
 const scenarios=worlds.map(({d,rs})=>{
 const hasIn=n=>rs.some(r=>r.name===n),forced=(d.name==='Vortox'||rs.some(r=>r.forcedFalse))&&reports.length>0
 const sources=[],conditional=[],notes=[]
 let reach=0,risk=0,evil=0
 for(const r of rs){
 const before=reach+risk,n=r.name,v=r.impairment
 if(v&&v[2]&&v[0]!=='forced'){
 if(n==='Lunatic')continue
 if(n==='Vigormortis'&&(!M.length||!T.length))continue
 if(n==='Marionette'&&!reports.length)continue
 if(n==='Xaan'&&(!O.length||!T.length))continue
 if(n==='Philosopher'&&!rs.some(a=>good(a)&&a!==r))continue
 if(n==='Snake Charmer'&&!reports.length)continue
 if(direct.has(n)||r.direct){reach+=v[1];sources.push(n)}
 else {conditional.push(n);risk+=v[2]+(n==='Xaan'&&reports.length>=2?.5:0)}
 }
 const match=a=>(reads.has(a.name)||a.reads)&&!(n==='Spy'&&['Sage','Fortune Teller'].includes(a.name))&&!(n==='Recluse'&&['Washerwoman','Steward'].includes(a.name))
 if(r.registration&&(n==='Fortune Teller'||reports.some(match))){
 conditional.push(n);risk+=r.registration
 }
 if(!good(r))evil+=reach+risk-before
 }
 if(hasIn('Summoner')&&hasIn('Clockmaker')){conditional.push('Summoner as Demon to Clockmaker');risk+=.25;evil+=.25}
 if(hasIn('Atheist'))notes.push('Atheist can permit arbitrary information outside these normal scenarios.')
 if(hasIn('Marionette'))notes.push('A Marionette sharing apparent information may mislead town before learning their alignment.')
 if(hasIn('Xaan'))notes.push('The Xaan can poison every Townsfolk for one night and the following day.')
 if(hasIn('Vigormortis'))notes.push('Poison depends on killing Minions. Each can affect a neighbouring Townsfolk.')
 if(hasIn('Puzzlemaster'))notes.push('A wrong guess gives a false lead.')
 if(hasIn('Lunatic'))notes.push('The Lunatic’s mistaken Demon identity is separate from town reports.')
 if(hasIn('Organ Grinder'))notes.push('Self-drunkenness can trigger Acrobat without corrupting a town report.')
 if(hasIn('Poppy Grower')&&(hasIn('Spy')||hasIn('Widow')))notes.push('Active Poppy Grower blocks Grimoire access. Do not assume a fully informed evil team.')
 if(hasIn('Damsel')&&(hasIn('Spy')||hasIn('Widow')))notes.push('Poisoned Damsel can trigger Acrobat. This does not create an extra town report.')
 if(hasIn('Mathematician')&&['Drunk','Lunatic','Marionette'].some(hasIn))notes.push('Mathematician may detect the special failure.')
 if(forced)notes.push(d.name==='Vortox'?'Vortox forces false Townsfolk information even during poisoning or drunkenness. Other character types are outside this rule.':'A custom effect requires false Townsfolk information.')
 const value=round(reach+risk)
 return {demon:d.name,evil,reach,risk:round(risk),forced,value,rating:forced?'High':band(value,3,6),sources,conditional,notes}
 })
 const mis=max(scenarios.map(x=>x.value)),forcedAny=scenarios.some(x=>x.forced)
 const boundsC2=[.8,1.2].map(f=>forcedAny?'High':band(round(mis*f),3,6))
 const range=boundsC2[0]===boundsC2[1]?boundsC2[0]:boundsC2.join(' to ')
 const distinct=[...new Set(scenarios.map(x=>x.rating))]
 const effective=R.filter(r=>worlds.some(w=>w.rs.includes(r)))
 put('Information disruption',scenarios.some(x=>x.forced)?'High':band(mis,3,6),'Highest potential across Demon choices. '+(distinct.length>1?'The rating depends on which Demon is in play. ':'')+(boundsC2[0]!==boundsC2[1]?'Close call. Plausible ratings run from '+range+'.':''),[
 ...scenarios.map(x=>x.demon+' — '+x.rating+(x.forced?' · forced false Townsfolk information':'')),
 'Direct sources — '+([...new Set(scenarios.flatMap(x=>x.sources))].join(', ')||'None'),
 'Conditional or registration — '+([...new Set(scenarios.flatMap(x=>x.conditional))].join(', ')||'None'),
 ...['Drunkenness','Poisoning','Must-be-False Information','Misregistration','Mistaken Identity'].map(t=>t+' — '+labels(effective.filter(r=>tag(r,t)&&!(r.name==='Acrobat'&&['Drunkenness','Poisoning'].includes(t))&&!r.detectTags?.includes(t)))),
 ...new Set(scenarios.flatMap(x=>x.notes)),...(has('Drunk')?['The Drunk counts once even though they appear in two groups.']:[])])
 const relevant=R.filter(r=>r.team!=='minion'||!D.length||D.some(d=>d.name!=='Legion'))
 const p=relevant.filter(r=>r.defence||r.name==='Princess').map(r=>r.name==='Princess'?{...r,defence:[1,.25]}:r),shield=sum(p.map(r=>r.defence[1])),cover=relevant.filter(r=>r.cover),res=relevant.filter(r=>tag(r,'Resurrection')),block=relevant.filter(r=>tag(r,'Ability Block')),surv=relevant.filter(r=>tag(r,'Execution Survival')),protect=relevant.filter(r=>tag(r,'Protection'))
 put('Protection and survival',band(shield,2,3),sum(p.map(r=>r.defence[0]))+' potential direct protection slots before overlap.',['Execution survival ('+band(surv.length,1,3)+') — '+labels(surv),'Direct night protection — '+labels(p),'Other protection or redirection — '+labels(protect.filter(r=>!r.defence&&r.name!=='Princess')),'Resurrection — '+labels(res),'Ability blocks — '+labels(block)])
 if(has('Princess'))out[2].details.push('If the Princess gets their nominee executed on their first day, the Demon cannot kill that night.')
 const evilCover=has('Ventriloquist')||relevant.some(r=>r.custom&&r.cover&&['evil','both'].includes(r.mechanics?.survival))||['Lleech',"Devil's Advocate",'Boffin','Barber','Bounty Hunter','Mezepheles','Pit-Hag'].some(n=>relevant.some(r=>r.name===n))||((has('Tea Lady')||has('Pacifist'))&&has('Spy'))
 const indirect=evilCover?[]:cover.filter(r=>r.custom?r.mechanics?.survival==='good':good(r))
 const conf=R.filter(r=>good(r)&&r.confirmation),uncovered=has('Lleech')&&!cover.some(r=>r.custom?['good','both'].includes(r.mechanics?.survival):good(r)),confidence=indirect.length*.5+sum(conf.map(r=>r.confirmation==='private'?.5:1))
 put('Self-confirmation',confidence>=3?'Caution':confidence?'Present':'None',conf.length+' good roles with a confirmation route.',['Public — '+labels(conf.filter(r=>r.confirmation==='public')),'Private — '+labels(conf.filter(r=>r.confirmation==='private')),'Possible execution cover — '+labels(cover),'Potential good-only survival — '+labels(indirect)])
 // Exact independent setup choices. Range describes effects printed on script, not a bag prediction.
 const setup=worlds.filter(w=>w.d.name!=='Legion').map(({d,rs})=>{
 const slots=Math.max(0,(s.teensy?1:3)+(d.minions||0)+sum(rs.filter(x=>x!==d).map(x=>Math.max(0,x.minions||0)))),mod=rs.filter(r=>r.outsiders),flex=mod.some(r=>r.outsiders==='variable'),mods=mod.filter(r=>Array.isArray(r.outsiders))
 let states=[[0,0]]
 for(const r of mods)states=states.flatMap(([n,c])=>[...(r===d?[]:[[n,c]]),...r.outsiders.map(v=>[n+v,c+Number(r.team==='minion')])]).filter(x=>x[1]<=slots).filter((x,i,a)=>a.findIndex(y=>y[0]===x[0]&&y[1]===x[1])===i)
 if(!states.length)states=[[0,0]];let vals=states.map(x=>x[0]);if(has('Sentinel'))vals=vals.flatMap(x=>[x-1,x,x+1])
 // Largest unavoidable count across choices of roles, allowing each optional modifier its lowest value.
 const low=r=>Math.min(...r.outsiders)
 const mandatory=(Array.isArray(d.outsiders)?low(d):0)+sum(mods.filter(r=>r!==d&&r.team!=='minion').map(r=>Math.max(0,low(r))))+sum(mods.filter(r=>r.team==='minion').map(r=>Math.max(0,low(r))).sort((a,b)=>b-a).slice(0,slots))
 return {mandatory,name:d.name,lo:Math.min(...vals),hi:Math.max(...vals),slots,flex,mods:mod.map(r=>r.name)}
 })
 const need=max(setup.map(x=>x.slots)),fixedSetup=setup.filter(x=>!['Kazali','Lord of Typhon'].includes(x.name)),extra=fixedSetup.length?Math.max(...fixedSetup.map(x=>x.hi)):0,avail=O.length
 const baseTotal=fixedSetup.length?Math.max(0,(s.teensy?1:2)+extra):0
 const addDamsel=!!(fixedSetup.length&&has('Huntsman')&&has('Damsel')&&baseTotal<avail)
 const potential=baseTotal+Number(addDamsel)
 const required=fixedSetup.length?Math.max(0,(s.teensy?1:2)+Math.max(...fixedSetup.map(x=>x.mandatory))):0
 const risky=setup.length&&(need>M.length||potential>avail),tight=setup.length&&((need===M.length&&need>(s.teensy?1:3))||(potential===avail&&potential>0&&!has('Drunk')&&!has('Lunatic')))
 put('Outsider manipulation',!setup.length?'Special setup':risky?'Check capacity':tight?'Limited variety':setup.some(x=>x.flex)?'Variable':'Within range',avail+' Outsiders and '+M.length+' Minions listed. Counts include possible setup changes.',setup.map(x=>x.name+' — '+(x.flex?'variable total':x.lo+' to '+(x.hi>0?'+':'')+x.hi+' Outsider change')+', up to '+x.slots+' Minions. '+x.mods.join(', ')).concat(has('Sentinel')?['Sentinel permits one extra or one fewer.']:[]))
 if(addDamsel)out[4].details.push('With Damsel added, fixed setups can reach '+potential+' Outsiders.')
 if(has('Xaan'))out[4].details.push('Xaan overrides fixed Outsider modifiers when in play. Check fixed alternatives without Xaan separately.')
 if(has('Huntsman')&&has('Damsel'))out[4].details.push('Add Damsel only if absent. No second Damsel is required.')
 if(need>M.length)out[4].details.push('Potential Minion shortage. Check availability for '+need+' slots.')
 if(potential>avail)out[4].details.push('Some setup choices can need '+potential+' Outsiders. Check the available list.')
 if(!R.some(r=>r.outsiders)&&!has('Sentinel')&&setup.length)out[4].details.push('Outsider count is predictable from setup alone.')
 const combinations=worlds.filter(w=>w.d.name!=='Legion').map(({rs,d})=>{
 const sources=rs.filter(r=>r.growth&&r.growth!=='majority')
 return [...sources.filter(r=>r.team!=='minion'),...sources.filter(r=>r.team==='minion').slice(0,setup.find(x=>x.name===d.name)?.slots??0)]
 }).sort((a,b)=>b.length-a.length)
 const combo=(combinations[0]||[]).map(r=>r.name)
 const growth=max(worlds.map(({rs,d})=>d.name==='Legion'?0:sum(rs.map(r=>({reversible:.5,unaware:.5,setup:1,jump:1,recruit:1}[r.growth]||0)))))
 put('Evil team growth',has('Spirit of Ivory')&&growth?'Capped':growth>=2?'Caution':growth?'Possible':'None','Alternative Demon setups are assessed separately.', ['Setup — '+labels(relevant.filter(r=>r.growth==='setup')),'In play — '+labels(relevant.filter(r=>['recruit','jump','unaware','reversible'].includes(r.growth))),...(has('Fang Gu')?['When the Fang Gu jumps, the original Demon keeps a ghost vote.']:[])])
 out[5].details.push('Reversible — '+labels(relevant.filter(r=>r.growth==='reversible')))
 const active=r=>D.some(d=>d.name!=='Legion')||r.team!=='minion'
 const night=R.filter(r=>active(r)&&r.night&&(r.name!=='Acrobat'||acroPossible)),day=R.filter(r=>active(r)&&r.day),secret=D.filter(r=>!r.announced),flags=[]
 if(has('Legion')&&D.length>1)flags.push('Public Minion activity may rule out Legion.')
 if(uncovered)flags.push('Lleech survival has no plausible good explanation.')
 if(secret.length>1){
 for(let d of secret.filter(r=>r.demon[0]>1)){
 let enough=secret.some(a=>a!==d&&(a.demon[0]==null||a.name==='Ojo'||a.demon[0]+sum(night.map(x=>x.night[0]??Infinity))>=d.demon[0]))
 if(!enough)flags.push(d.name+' may be identifiable from the number of deaths.')
 }
 if(!has('Toymaker')&&secret.filter(x=>x.skip).length===1&&!p.length&&!block.some(r=>r.name==='Exorcist'||r.name==='Princess')&&!common.some(r=>['Poisoner','Widow','Courtier','Sailor','Goon','Minstrel','Sweetheart','Puzzlemaster'].includes(r.name)))flags.push('Repeated deathless nights can narrow the Demon choices.')
 if(has('Shabaloth')&&res.length===1&&!has('Pit-Hag'))flags.push('A returning player may reveal Shabaloth.')
 const dis=r=>(r.impairment?.[2]||0)+(r.registration||0)
 if(secret.filter(dis).length===1&&!common.some(dis))flags.push('Unreliable information may identify the Demon.')
 }
 put('Demon ambiguity',flags.length?'Advisory':D.length<=1?'Not applicable':'No clear tell',flags.join(' ')||'Compare observable patterns across available Demons.',D.map(d=>d.name+' — '+d.reason))
 if(relevant.some(r=>r.name==='Vizier'))out[3].details.push(has('Alsaahir')||has('Investigator')?'Some Vizier pair rules suppress the announcement.':'The Vizier is publicly announced. Other Minion disclosures depend on triggers.')
 if(!evilCover&&indirect.length)out[3].details.push('An unexplained execution survival can favour a good claim.')
 if(has('Legion')&&D.length>1)out[6].details.push('Legion can imitate plausible night patterns within living Legion capacity.')
 if(has('Riot'))out[6].details.push('Riot can remain hidden before day three.')
 if(has('Po'))out[6].details.push('A quiet night followed by three deaths can suggest a charged Po.')
 if(has('Zombuul'))out[6].details.push('Compare quiet nights following daytime deaths.')
 let results=worlds.map(({d,rs})=>{
 let effects=night.filter(x=>rs.includes(x)&&enabled(x,rs)&&!(x.name==='Grandmother'&&d.demon[0]===0)),cap=d.demon[0],v=d.demon[1],b=d.demon[2]
 // Deathless endgames are not conventional multi-night games.
 if(d.name==='Al-Hadikhia')v=2
 const imitation=d.name==='Ojo'&&D.some(a=>a.demon[0]>1)
 if(imitation)cap=max(D.map(a=>a.demon[0]))
 const z=d.name==='Zombuul'&&effects.some(r=>r.name==='Godfather')
 
 const alternate=effects.filter(r=>r.name!=='Grandmother')
 const attack=z?effects.filter(r=>r.name!=='Godfather'):effects
 const additional=(roles,j)=>{
  const m=roles.filter(r=>r.team==='minion').map(r=>r.night[j]).sort((a,b)=>b-a)
  const slots=setup.find(x=>x.name===d.name)?.slots??0
  return sum(m.slice(0,slots))+sum(roles.filter(r=>r.team!=='minion').map(r=>r.night[j]))
 }
 const total=(base,j)=>base==null||effects.some(r=>r.night[j]==null)?null:Math.max(base+additional(attack,j),z?additional(alternate,j):0)
 const detail=z?'Separate daytime-death and deathless-day routes.':''
 const banshee=has('Banshee')&&['Riot','Leviathan'].includes(d.name)
 const helpers=attack.filter(r=>r.team==='minion').sort((a,b)=>b.night[0]-a.night[0]).slice(0,setup.find(x=>x.name===d.name)?.slots??0)
 const bonus=helpers.some(r=>r.night[0]==null)?null:sum(helpers.map(r=>r.night[0]))
 return {cap,bonus,imitation,goodSources:effects.filter(good).map(r=>[r.name,r.night[0]]),helpers:helpers.map(r=>r.name),name:d.name,ceiling:banshee&&total(cap,0)!=null?total(cap,0)+1:total(cap,0),peak:total(v,1),pressure:total(b,2),detail:detail+(banshee?' Special Banshee selection can add a death to the ceiling.':'')}
 })
 let variable=results.some(r=>r.peak==null),fixed=results.filter(r=>r.peak!=null),v=round(max(fixed.map(r=>r.peak))),regular=results.filter(r=>r.pressure!=null),balance=regular.length?100*(shield-max(regular.map(r=>r.pressure)))/R.length:null
 let grade=!fixed.length?'Variable':peak(v),bal=balance==null?'Special':pace(balance)
 let warn=[]
 if(has('Banshee')&&(has('Riot')||has('Leviathan')))warn.push('A Banshee can die to a special Demon selection. This is included in the maximum only.')
 if(has('Acrobat')&&worlds.some(w=>spyDamsel(w.rs)))warn.push('Spy poisoning the Damsel can trigger Acrobat.')
 if(has('Godfather')&&has('Zombuul'))warn.push('If an Outsider dies during the day, the Godfather can kill that night and the Zombuul can’t.')
 if(has('Acrobat')&&(has('Minstrel')||has('Xaan')))warn.push('Mass impairment can disable the Acrobat too. It is insufficient on its own.')
 if(results.some(r=>r.imitation))warn.push('If the Ojo picks a character who isn’t in play, the Storyteller can match another Demon’s kills.')
 if(has('Huntsman')&&has('Damsel')&&addDamsel)out[4].details.push('A second Damsel is never required.')
 if(has('Acrobat')&&has('Drunk'))warn.push('The Drunk can trigger the Acrobat.')
 if(has('Gossip')&&has('Assassin'))warn.push('An Assassin alone cannot explain repeated additional kills.')
 
 if(has('Acrobat')&&!acroPossible)warn.push(R.some(r=>r.variable)||limited?'Acrobat has no explicit trigger. Check variable powers.':'Acrobat cannot trigger. Add a source of drunkenness or poisoning.')
 if(res.some(good)&&!res.some(r=>!good(r)))warn.push('Good resurrection may confirm a character. Check for other plausible sources.')
 
 
 
 
 if(has('Grandmother')&&D.every(d=>d.demon[0]===0))warn.push('Grandmother has no ordinary Demon night attack to trigger her linked death.')
 if(has('Choirboy')&&!has('King'))warn.push('Choirboy needs the King.')
 if(has('Huntsman')&&!has('Damsel'))warn.push('Huntsman needs the Damsel.')
 if(has('Legion')&&D.length===1)warn.push('Standard Legion setup excludes ordinary Minion actions.')
 if(!D.length)warn.push('No standard Demon scenario.')
 
 const goodNight=night.filter(x=>good(x)&&(x.name!=='Grandmother'||D.some(d=>d.demon[0]!==0))),badNight=night.filter(r=>!good(r))
 const possibleExtra=secret.some(r=>r.demon[0]>1||r.demon[0]===null)
 const coverNote=!goodNight.length?'No extra good deaths to explain.':!(badNight.length||possibleExtra)?'Good night deaths may reveal a role.':goodNight.some(r=>(r.custom?r.mechanics?.nightPattern==='recurring'||r.mechanics?.extraTiming&&r.mechanics?.extraFrequency==='recurring':r.sc2?.extraFrequency==='recurring'))&&!possibleExtra?'Repeated good deaths may exceed evil cover.':''
 
 if(R.some(r=>r.name==='Harpy'||r.name==='Tinker'||r.name==='Yaggababble'))warn.push('A character who can die by day or night only counts once.')
 if(regular.length&&Math.abs(balance)>5+1e-10)warn.push(balance<0?'Consider direct nighttime protection.':'Check whether repeated protection could stall the game.')
 const bounds=results.map(r=>r.name+' — '+(r.ceiling==null?'variable':'up to '+r.ceiling+' night '+(r.ceiling===1?'death':'deaths')+' before protection')+(r.pressure==null?' (no standard balance score)':''))
 put('Script lethality',grade+(variable&&fixed.length?' + variable':''),'Night peak. Deaths vs protection — '+bal+'.', ['Additional night sources — '+labels(night),'Day sources — '+labels(day.filter(r=>r.day!=='endgame')),'Separate endgame — '+labels(day.filter(r=>r.day==='endgame')),'Recurring extra night potential — '+labels(night.filter(r=>(r.custom?r.mechanics?.nightPattern==='recurring'||r.mechanics?.extraTiming&&r.mechanics?.extraFrequency==='recurring':r.sc2?.extraFrequency==='recurring'))),'Variable or inherited effects — '+labels(R.filter(r=>r.variable)),coverNote,...bounds,...warn])
 const interactions=(typeof SC2_PAIRS==='undefined'?[]:SC2_PAIRS).filter(([a,b])=>has(a)&&has(b))
 const caveats=[]
 if(variable)caveats.push('Variable kill capacity')
 if(D.some(d=>d.demon[2]==null))caveats.push('No ordinary pace model for at least one Demon')
 if(has('Atheist'))caveats.push('Atheist setup')
 if(has('Summoner'))caveats.push('Delayed Demon')
 if(s.rules||has('Bootlegger'))caveats.push('Custom rules or unverified local import')
 if(!D.length)caveats.push('Missing Demon')
 if(limited&&!caveats.length)caveats.push('Additional roles or unresolved modifiers')
 return {combo,required,out,setup,potential,acroPossible,boundsC2,scenarios,interactions,caveats,limited:limited||variable||!regular.length||D.some(r=>r.demon[2]==null)||has('Summoner'),results,warn,metrics:{town:round(i),disruption:round(mis),protection:shield,confirmation:confidence,extra,need,growth,ambiguity:flags.length,night:fixed.length?round(v):null,balance:balance==null?null:round(balance),grade,bal}}
}
window.SSS_F_SCORE=score;window.SSS_F_RULES=SC2_PAIRS;
})();
