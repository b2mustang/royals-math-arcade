// Tally's Treasury: chests are variables. A program is a list of lines like "gold = gold + 2" and repeat blocks
// {repeat:4, body:[...]}. This file runs programs, traces them, finds the fewest lines for build puzzles and makes the
// chapters. No page code, so a Node script can check every puzzle.
export const CHESTS = {
  gold:{name:'Gold', color:'#ffd044'},
  gems:{name:'Gems', color:'#b08cff'},
  keys:{name:'Keys', color:'#71dbff'},
  spare:{name:'Spare', color:'#c98a4a'}
};
const NAME = id => CHESTS[id].name;
const term = t => /^\d+$/.test(t) ? {num:Number(t)} : {chest:t};
// "gold = gems + 3" -> {set:'gold', a:{chest:'gems'}, op:'+', b:{num:3}}
export function parse(line) {
  const m = line.trim().toLowerCase().match(/^(\w+)\s*=\s*(\w+)(?:\s*([+-])\s*(\w+))?$/);
  if (!m || !CHESTS[m[1]]) throw new Error('Bad line: '+line);
  return {set:m[1], a:term(m[2]), op:m[3] || null, b:m[4] ? term(m[4]) : null};
}
const termText = t => t.num !== undefined ? String(t.num) : NAME(t.chest);
export const lineText = line => {const p = typeof line === 'string' ? parse(line) : line; return NAME(p.set)+' = '+termText(p.a)+(p.op ? ' '+(p.op === '-' ? '−' : '+')+' '+termText(p.b) : '');};
export const itemText = item => typeof item === 'string' ? lineText(item) : 'Repeat '+item.repeat+': '+item.body.map(lineText).join(', ');
const value = (t, state) => t.num !== undefined ? t.num : state[t.chest];
// Runs a program from a start state. Every line run adds a step: where it is, which pass of a repeat, the chest it set and
// the state after it. A chest read before it holds anything, or going below 0, stops the run with a problem.
export function run(program, start = {}) {
  const state = {...start}, steps = [];
  let problem = null;
  const exec = (line, path, pass) => {
    if (problem) return;
    const p = parse(line), a = value(p.a, state), b = p.b ? value(p.b, state) : 0;
    if (a === undefined || b === undefined) {problem = {path, kind:'empty', chest:a === undefined ? p.a.chest : p.b.chest}; return;}
    const v = p.op === '-' ? a - b : a + b;
    if (v < 0) {problem = {path, kind:'negative', chest:p.set, value:v}; return;}
    state[p.set] = v;
    steps.push({path, pass, line, chest:p.set, value:v, state:{...state}});
  };
  program.forEach((item, i) => {
    if (typeof item === 'string') exec(item, [i], 0);
    else for (let n = 1; n <= item.repeat; n++) item.body.forEach((line, j) => exec(line, [i, j], n));
  });
  return {state, steps, problem};
}
export const sameState = (a, b, chests) => chests.every(c => a[c] === b[c]);
// Fewest cards that turn start into target, by breadth-first search. Returns the card indexes, or null. `checks` are the
// chests that must match the target (a spare chest may end up holding anything).
export function fewest(start, target, cards, chests, checks = chests, most = 7) {
  const key = s => chests.map(c => s[c] ?? '_').join(',');
  let frontier = [{state:{...start}, path:[]}];
  const seen = new Set([key(start)]);
  if (sameState(start, target, checks)) return [];
  for (let depth = 1; depth <= most; depth++) {
    const next = [];
    for (const {state, path} of frontier) cards.forEach((card, i) => {
      const r = run([card], state);
      if (r.problem || chests.some(c => r.state[c] > 999)) return;
      const k = key(r.state);
      if (seen.has(k)) return;
      seen.add(k);
      const p = [...path, i];
      if (sameState(r.state, target, checks)) next.found ??= p;
      next.push({state:r.state, path:p});
    });
    if (next.found) return next.found;
    frontier = next;
  }
  return null;
}

// ---------- Chapters ----------
const trace = (name, program, intro, extra = {}) => ({kind:'trace', ask:'steps', name, program, intro, ...extra});
// A build puzzle from a start, some cards and a target made by running a hidden answer. Rerolls until the fewest lines
// is in range, so every puzzle has a real shortest answer.
function build(rnd, name, intro, make, {lo = 2, hi = 5, tries = 80} = {}) {
  for (let t = 0; t < tries; t++) {
    const {start, cards, answer, chests, checks = chests} = make(rnd);
    const r = run(answer.map(i => cards[i]), start);
    if (r.problem || sameState(r.state, start, checks)) continue;
    const target = Object.fromEntries(checks.map(c => [c, r.state[c]]));
    const best = fewest(start, target, cards, chests, checks);
    if (!best || best.length < lo || best.length > hi) continue;
    return {kind:'build', name, intro, start, target, cards, chests, checks, par:best.length, solution:best};
  }
  throw new Error('No build puzzle for '+name);
}
export const CHAPTERS = [
  {name:'Counting Chests', skill:'Variables', grades:'3', blurb:'Tally keeps the treasure in labelled chests. Each order changes what is in one chest. Work out the number in the chest after every line.',
    make(rnd) {
      const a = rnd.int(2, 6), b = rnd.int(2, 5), c = rnd.int(1, 6);
      const s = rnd.int(10, 15), d1 = rnd.int(2, 5), d2 = rnd.int(3, 7), d3 = rnd.int(2, 6);
      const o1 = rnd.int(3, 8), o2 = rnd.int(1, 4), o3 = rnd.pick([2, 3, 4, 5, 6, 7, 8, 9].filter(n => n !== o1 + o2)), o4 = rnd.int(2, 5);
      const g = rnd.int(3, 7), e = rnd.int(2, 5), f = rnd.int(2, 6);
      const k1 = rnd.int(4, 9), k2 = rnd.int(2, 5), k3 = rnd.int(1, 4), k4 = rnd.int(1, 3);
      return [
        trace('The First Chest', ['gold = '+a, 'gold = gold + '+b, 'gold = gold + '+c], 'Each line changes the Gold chest. Tap a box, type how much Gold is in the chest after that line, then press Check.'),
        trace('Spend and Save', ['gold = '+s, 'gold = gold - '+d1, 'gold = gold + '+d2, 'gold = gold - '+d3], 'Some lines take gold out. Gold = Gold − 3 means: take what is in Gold now, and 3 less goes back in.'),
        trace('A New Order', ['gold = '+o1, 'gold = gold + '+o2, 'gold = '+o3, 'gold = gold + '+o4], 'Watch out! A line like Gold = '+o3+' throws away what was in the chest and puts in just '+o3+'.',
          {tip:'Tip: Gold = '+o3+' doesn’t add anything. The chest holds exactly '+o3+' after it.'}),
        trace('Two Chests', ['gold = '+g, 'gems = '+e, 'gold = gold + gems', 'gems = gems + '+f], 'Now there are two chests. Gold = Gold + Gems adds what is in Gems to Gold, and Gems keeps its own.'),
        trace('Keep It in Your Head', ['gold = '+k1, 'gems = gold + '+k2, 'gold = gold + '+k3, 'gems = gems - '+k4, 'gold = gold + gems'], 'No boxes for each line this time. Follow the orders in your head, then say what ends up in each chest.', {ask:'final'})
      ];
    }},
  {name:'Copy and Swap', skill:'Assignment', grades:'3–4', blurb:'Gems = Gold puts a copy of Gold’s number into Gems. The two chests don’t stay linked. Then help Tally swap two chests.',
    make(rnd) {
      const a = rnd.int(3, 8), b = rnd.int(2, 5);
      const c1 = rnd.int(2, 5), c2 = rnd.int(2, 6);
      const [s1, s2] = rnd.shuffle([3, 4, 5, 6, 7, 8, 9]).slice(0, 2);
      return [
        trace('A Copy, Not a Link', ['gold = '+a, 'gems = gold', 'gold = gold + '+b], 'Gems = Gold copies Gold’s number into Gems. What happens to Gems when Gold changes later?',
          {tip:'Tip: Gems got a copy of Gold’s number. When Gold changes later, Gems keeps its copy.'}),
        trace('The Copy Chain', ['keys = '+c1, 'gems = keys + '+c2, 'gold = gems', 'keys = gold - keys'], 'Three chests copy from each other. Take each line one at a time.'),
        trace('Tally’s Broken Swap', ['gold = '+s1, 'gems = '+s2, 'gold = gems', 'gems = gold'], 'Tally tried to swap Gold and Gems with these orders. What is in each chest at the end?', {ask:'final',
          tip:'Tip: after Gold = Gems, Gold’s old number is gone. So what does Gems = Gold copy?', praise:'Right! Both chests end up the same, because Gold’s old number was thrown away. A swap needs a spare chest.'}),
        build(rnd, 'The Spare Chest', 'Swap Gold and Gems, so each holds the other’s number. The Spare chest can hold one number while you move the other.', r => {
          const [x, y] = r.shuffle([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 2), cards = r.shuffle(['spare = gold', 'gold = gems', 'gems = spare', 'gems = gold', 'spare = gems', 'gold = spare']);
          return {start:{gold:x, gems:y, spare:0}, chests:['gold', 'gems', 'spare'], checks:['gold', 'gems'], cards, answer:['spare = gold', 'gold = gems', 'gems = spare'].map(c => cards.indexOf(c))};
        }, {lo:3, hi:3}),
        build(rnd, 'Round the Table', 'Move every number one chest along: Gold gets Keys’ number, Keys gets Gems’ and Gems gets Gold’s. Use the Spare chest.', r => {
          const [x, y, z] = r.shuffle([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3);
          const cards = r.shuffle(['spare = gold', 'gold = keys', 'keys = gems', 'gems = spare', 'gold = gems', 'gems = keys', 'keys = spare']);
          return {start:{gold:x, gems:y, keys:z, spare:0}, chests:['gold', 'gems', 'keys', 'spare'], checks:['gold', 'gems', 'keys'], cards,
            answer:['spare = gold', 'gold = keys', 'keys = gems', 'gems = spare'].map(c => cards.indexOf(c))};
        }, {lo:4, hi:4})
      ];
    }},
  {name:'Write the Orders', skill:'Programs', grades:'4–5', blurb:'Now you write the orders! Pick line cards to make each chest match Tally’s list, in as few lines as you can.',
    make(rnd) {
      const pickAnswer = (r, cards, n) => Array.from({length:n}, () => r.int(0, cards.length - 1));
      return [
        build(rnd, 'Fill the Chest', 'Tally wants Gold to match the list. Tap line cards to add them to your orders, then press Run.', r => {
          const cards = ['gold = gold + 5', 'gold = gold + 3', 'gold = gold + 2', 'gold = gold - 1'];
          return {start:{gold:0}, chests:['gold'], cards, answer:pickAnswer(r, cards, r.int(2, 3))};
        }, {lo:2, hi:3}),
        build(rnd, 'Exactly Right', 'Some cards take gold away, and one doubles it. Find the shortest way.', r => {
          const cards = r.shuffle(['gold = gold + 4', 'gold = gold - 3', 'gold = gold + gold', 'gold = 1']);
          return {start:{gold:r.int(3, 6)}, chests:['gold'], cards, answer:pickAnswer(r, cards, r.int(3, 4))};
        }, {lo:3, hi:4}),
        build(rnd, 'Gems from Gold', 'Two chests this time. Make both of them match Tally’s list.', r => {
          const cards = r.shuffle(['gems = gold', 'gems = gems + gold', 'gems = gems + 1', 'gold = gold + 1', 'gold = gold - 1']);
          return {start:{gold:r.int(2, 4), gems:0}, chests:['gold', 'gems'], cards, answer:pickAnswer(r, cards, r.int(3, 4))};
        }, {lo:3, hi:4}),
        build(rnd, 'Double Up', 'Doubling grows a chest fast. Reach the target in as few lines as you can.', r => {
          const cards = r.shuffle(['gold = gold + gold', 'gold = gold + 1', 'gold = gold + 3']);
          return {start:{gold:1}, chests:['gold'], cards, answer:pickAnswer(r, cards, r.int(4, 5))};
        }, {lo:4, hi:5}),
        build(rnd, 'Share the Treasure', 'Share the gold out: Gems and Keys each need the same number, and Gold keeps the rest.', r => {
          const n = r.int(2, 4), cards = r.shuffle(['gems = '+n, 'keys = gems', 'gold = gold - gems', 'gold = gold - keys', 'gold = gems', 'keys = keys + 1']);
          return {start:{gold:r.int(10, 14), gems:0, keys:0}, chests:['gold', 'gems', 'keys'], cards, answer:['gems = '+n, 'keys = gems', 'gold = gold - gems', 'gold = gold - keys'].map(c => cards.indexOf(c))};
        }, {lo:4, hi:4})
      ];
    }},
  {name:'Counting Loops', skill:'Loops', grades:'4–5', blurb:'Repeat runs its lines again and again. Each time round is a pass. Track the chests pass by pass.',
    make(rnd) {
      const a = rnd.int(1, 4), n1 = rnd.int(3, 5), b = rnd.int(2, 5);
      const d0 = rnd.pick([1, 3]), n2 = d0 === 1 ? rnd.int(4, 5) : 4;
      const n3 = rnd.int(3, 5), step = rnd.int(2, 4), top = n3 * step + rnd.int(1, 6);
      const n5 = rnd.int(4, 5);
      return [
        trace('Again and Again', ['gold = '+a, {repeat:n1, body:['gold = gold + '+b]}], 'Repeat '+n1+' runs the line inside it '+n1+' times. Fill in the Gold after each pass.'),
        trace('Double Trouble', ['gold = '+d0, {repeat:n2, body:['gold = gold + gold']}], 'Gold = Gold + Gold doubles the chest. Watch it grow, pass by pass.'),
        trace('Counting Down', ['gold = '+top, 'gems = 0', {repeat:n3, body:['gold = gold - '+step, 'gems = gems + 1']}], 'Two lines inside the Repeat. What is in each chest when it ends?', {ask:'final',
          tip:'Tip: each pass takes '+step+' from Gold and adds 1 to Gems. How many passes are there?'}),
        build(rnd, 'Loop Builder', 'Repeat cards run their line more than once. Reach the target in as few cards as you can.', r => {
          const p = r.int(3, 4), q = r.int(3, 5), u = r.int(2, 4), cards = r.shuffle(['repeat '+p+' gold + '+q, 'repeat 2 gold + gold', 'gold = gold + '+u, 'gold = gold + 1']).map(c => c.startsWith('repeat') ? loopCard(c) : c);
          return {start:{gold:0}, chests:['gold'], cards, answer:pickLoop(r, cards)};
        }, {lo:2, hi:3}),
        trace('Growing Steps', ['gold = 0', 'gems = 1', {repeat:n5, body:['gold = gold + gems', 'gems = gems + 1']}], 'Gems grows by 1 each pass, and Gold adds Gems each time. Fill in both chests after every pass.')
      ];
    }}
];
// "repeat 3 gold + 4" -> {repeat:3, body:['gold = gold + 4']}; "repeat 2 gold + gold" doubles twice.
function loopCard(text) {const [, n, x] = text.match(/^repeat (\d+) gold \+ (\w+)$/); return {repeat:Number(n), body:['gold = gold + '+x]};}
function pickLoop(r, cards) {const loops = cards.map((c, i) => typeof c === 'string' ? -1 : i).filter(i => i >= 0), lines = cards.map((c, i) => typeof c === 'string' ? i : -1).filter(i => i >= 0); return r.shuffle([r.pick(loops), r.pick(loops), r.pick(lines)]).slice(0, r.int(2, 3));}
