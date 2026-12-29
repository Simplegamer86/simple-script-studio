/* VersionF. Describe limits where they matter. These notes do not change a rating.
 * Input uses the canonical role names used by the script checker.
 * C1 information, C2 disruption, C3 protection, C4 confirmation, C5 setup,
 * C6 evil growth, C7 Demon signals, C8 deaths and pace. */
(function (root) {
  'use strict';
  const all = '12345678';
  const travellers = new Set([
    'Apprentice', 'Bone Collector', 'Beggar', 'Bishop', 'Barista', 'Gnome',
    'Butcher', 'Cacklejack', 'Bureaucrat', 'Deviant', 'Gangster', 'Gunslinger',
    'Scapegoat', 'Harlot', 'Matron', 'Thief', 'Judge', 'Voudon'
  ]);
  // Each key is a set of affected checks, never a severity or a penalty.
  const extra = {
    Knaves: ['2', 'Knaves can change which Storyteller lies.'],
    Ferryman: ['6', 'Ferryman restores dead players’ votes on the final day.'],
    'Storm Catcher': ['3', 'Storm Catcher protects one good character from everything except execution.'],
    Tor: ['1', 'Tor hides your character and alignment until you die.'],
    'Deus ex Fiasco': ['2', 'Deus ex Fiasco lets the Storyteller make a mistake and correct it.'],
    Buddhist: ['1', 'Buddhist can delay when players share information.'],
    Angel: ['8', 'Angel penalties depend on the Storyteller.'],
    Duchess: ['2', 'One of the three players visiting the Duchess gets false information.'],
    Revolutionary: ['2', 'One of the two Revolutionary neighbours registers falsely once.'],
    Fiddler: ['8', 'Fiddler can end the game in a contest.'],
    Fibbin: ['2', 'Fibbin can make one result unreliable.'],
    "Hell's Librarian": ['8', 'The Storyteller decides the penalty for speaking out of turn.'],
    'Big Wig': ['8', 'Breaking Big Wig’s madness can cause a daytime death.'],
    Doomsayer: ['8', 'Doomsayer can cause a daytime death.'],
    Gardener: ['5', 'With Gardener, the Storyteller assigns characters.'],
    Toymaker: ['7', 'Toymaker makes the Demon skip a night.'],
    'God of Ug': ['6', 'The Ug hat can double a vote for either team.'],
    Hindu: ['6', 'With Hindu, the first four players to die return as Travellers on the same team.'],
    Pope: [all, 'Pope allows duplicate good characters. Each listed character counts once here.'],
    Zenomancer: ['1', 'Zenomancer can give extra information for meeting goals.'],
    Ventriloquist: ['3', 'Ventriloquist may let a nominee survive execution.']
  };
  function coverage(s, db, result) {
    const roles = new Set(s.roles || []);
    const has = n => roles.has(n);
    const entries = new Map((db || []).map(x => [x.name,x]));
    const cases = result.results || [];
    const notes = [];
    const push = (codes, reason) => notes.push({checks:Array.from(codes, Number), reason});
    if (has('Legion')) {
      push('5', cases.length===1?'Legion replaces the usual Minion and Outsider setup.':'The usual Minion and Outsider counts only apply without Legion.');
      push('6', 'Legion starts with an evil majority.');
    }
    if (has('Atheist')) push(all, 'With the Atheist in play, there are no evil characters and the Storyteller can break the game rules. These ratings assume a game without the Atheist.');
    if (has('Summoner')) push('5', 'With the Summoner, the Demon usually enters on night three' + (has('Pukka') ? ' or on night two for Pukka.' : '.'));
    if (s.rules || has('Bootlegger')) push(all, has('Bootlegger') ?
      'Bootlegger allows homebrew. Check any extra rules separately.' :
      'Custom rules aren’t included in these ratings.');
    const guests = [];
    const unknown = [];
    for (const n of roles) {
      if (n === 'Bootlegger' || n === 'Spirit of Ivory' || n === 'Sentinel' || n === 'Djinn') continue;
      const name = n === 'God of Ug (Ug Mode)' ? 'God of Ug' : n;
      if (Object.prototype.hasOwnProperty.call(extra, name)) {
        if (name === n || !has(name)) push(...extra[name]);
      } else if (travellers.has(n) || /^travell?ers?$/i.test(entries.get(n)?.team || '')) {
        guests.push(n);
      } else if (!entries.has(n) || /^(fabled|loric)$/i.test(entries.get(n)?.team || '')) {
        unknown.push(n);
      }
    }
    if (guests.length) push(all, 'Optional Travellers (' + guests.join(', ') + ').');
    if (unknown.length) push(all, 'Check these effects separately (' + unknown.join(', ') + ').');
    return notes;
  }
  root.SSS_F_COVERAGE = coverage;
})(typeof window !== 'undefined' ? window : globalThis);
