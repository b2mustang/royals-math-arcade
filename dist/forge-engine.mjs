// Equation Forge: the rules. The forge's balance scale is an equation. Each pan holds sealed crates
// (the unknown, x), loose iron ingots (worth 1 each) and lifting charms (worth −1 each: they pull a pan up).
// A pan never holds ingots and charms together, because an ingot and a charm cancel out, so a pan is just
// {x: crates, n: ingots (n > 0) or charms (n < 0)}. Every tool works on both pans at once.

export const TOOLS = ['take', 'hammer', 'hook', 'bellows'];
// The numbers each tool offers.
export const RANGE = {take:[1, 10], hammer:[2, 5], hook:[1, 3], bellows:[1, 10]};
const PANS = {L:'left', R:'right'};
const plural = (n, word) => n+' '+word+(n === 1 ? '' : 's');

export const weight = (pan, value) => pan.x * value + pan.n;
export const balanced = (s, value) => weight(s.L, value) === weight(s.R, value);
export function describe(pan) {
  const bits = [];
  if (pan.x) bits.push(plural(pan.x, 'crate'));
  if (pan.n > 0) bits.push(plural(pan.n, 'ingot'));
  if (pan.n < 0) bits.push(plural(-pan.n, 'charm'));
  return bits.length ? bits.join(' and ') : 'nothing';
}

// ---------- Moves ----------
// A move is {tool, k}. `only: 'L' | 'R'` does it to one pan only, which always tips the scale.
export function check(s, m) {
  const {tool, k} = m;
  if (m.only) return {ok:false, tip:true, pan:m.only,
    why:'The scale tips! Whatever you do to one side, you have to do to the other side too.',
    hint:'Tip: an equation is a balanced scale. Do the same thing to both sides to keep it level.'};
  for (const id of ['L', 'R']) {
    const p = s[id], name = PANS[id];
    if (tool === 'take' && p.n < k) {
      const why = p.n < 0 ? 'The '+name+' pan holds lifting charms, not ingots, so the tongs have nothing to lift there.'
        : p.n === 0 ? 'The '+name+' pan has no loose ingots, so the tongs can’t take '+k+' off both pans.'
        : 'The '+name+' pan only has '+plural(p.n, 'ingot')+', so the tongs can’t take '+k+' off both pans.';
      return {ok:false, pan:id, why, hint:p.n < 0 ? 'Tip: charms pull a pan up. The bellows blow in ingots, and each ingot cancels one charm.'
        : 'Tip: take the same number off both pans, and never more than the smaller pile.'};
    }
    if (tool === 'hook' && p.x < k) return {ok:false, pan:id,
      why:'The '+name+' pan has '+(p.x ? 'only '+plural(p.x, 'crate') : 'no crates')+', so the hook can’t lift '+plural(k, 'crate')+' off both pans.',
      hint:'Tip: the hook lifts the same number of crates off both pans, so both pans need that many crates.'};
    if (tool === 'hammer' && (p.x % k || p.n % k)) return {ok:false, pan:id,
      why:'The '+name+' pan’s '+describe(p)+' won’t split into '+k+' equal piles.',
      hint:'Tip: every crate, ingot and charm has to share out evenly. Clear away the loose ingots first, then split by the number of crates.'};
  }
  if (tool === 'bellows' && s.L.n >= 0 && s.R.n >= 0) return {ok:false,
    why:'Neither pan has lifting charms, so the bellows would only blow in more ingots to clear away.',
    hint:'Tip: the bellows are for charms. Each ingot they blow in cancels one charm.'};
  return {ok:true, next:apply(s, m)};
}
export function apply(s, m) {
  const {tool, k} = m, out = {};
  for (const id of ['L', 'R']) {
    const p = s[id];
    out[id] = tool === 'take' ? {x:p.x, n:p.n - k} : tool === 'bellows' ? {x:p.x, n:p.n + k}
      : tool === 'hook' ? {x:p.x - k, n:p.n} : {x:p.x / k, n:p.n / k};
  }
  return out;
}
// The value of x once one crate stands alone opposite loose ingots, otherwise null.
export function solved(s) {
  for (const [a, b] of [['L', 'R'], ['R', 'L']]) if (s[a].x === 1 && s[a].n === 0 && s[b].x === 0 && s[b].n > 0) return s[b].n;
  return null;
}

// Every move a tool could make that keeps the numbers small: used by the solver.
function moves(s, tools) {
  const out = [];
  if (tools.includes('hook')) for (let k = Math.min(s.L.x, s.R.x); k >= 1; k--) out.push({tool:'hook', k});
  if (tools.includes('bellows')) {const most = Math.max(-s.L.n, -s.R.n); for (let k = most; k >= 1; k--) out.push({tool:'bellows', k});}
  if (tools.includes('take')) for (let k = Math.min(s.L.n, s.R.n); k >= 1; k--) out.push({tool:'take', k});
  if (tools.includes('hammer')) for (let k = RANGE.hammer[0]; k <= RANGE.hammer[1]; k++) out.push({tool:'hammer', k});
  return out.filter(m => check(s, m).ok);
}
const key = s => [s.L.x, s.L.n, s.R.x, s.R.n].join(',');
// The fewest moves that leave a crate alone, using only these tools. Ties prefer the usual order:
// lift crates, cancel charms, take ingots, then split.
export function solve(s, tools = TOOLS, depth = 8) {
  let frontier = [{s, path:[]}];
  const seen = new Set([key(s)]);
  for (let d = 0; d <= depth; d++) {
    const next = [];
    for (const {s:here, path} of frontier) {
      if (solved(here) !== null) return path;
      for (const m of moves(here, tools)) {
        const t = apply(here, m), id = key(t);
        if (seen.has(id)) continue;
        seen.add(id);
        next.push({s:t, path:[...path, m]});
      }
    }
    frontier = next;
  }
  return null;
}

// ---------- Words and symbols ----------
const xs = k => k === 1 ? 'x' : k+'x';
export function sideText(p, html = false) {
  const x = html ? (k => (k === 1 ? '' : k)+'<i>x</i>') : xs;
  const bits = [];
  if (p.x) bits.push(x(p.x));
  if (p.n) bits.push(bits.length ? (p.n > 0 ? '+ ' : '− ')+Math.abs(p.n) : (p.n > 0 ? '' : '−')+Math.abs(p.n));
  return bits.join(' ') || '0';
}
export const eqText = (s, html = false) => sideText(s.L, html)+' = '+sideText(s.R, html);
// What a step does to both sides, written as algebra: − 3, ÷ 2, − x, + 4.
export function stepSymbol(m) {
  return {take:'− '+m.k, bellows:'+ '+m.k, hook:'− '+xs(m.k), hammer:'÷ '+m.k}[m.tool];
}
// The written step for the Master Smith chapter.
export function stepWords(m) {
  const side = m.only ? 'the '+PANS[m.only]+' side only' : 'both sides';
  if (m.tool === 'take') return 'Subtract '+m.k+' from '+side;
  if (m.tool === 'bellows') return 'Add '+m.k+' to '+side;
  if (m.tool === 'hook') return 'Subtract '+xs(m.k)+' from '+side;
  return 'Divide '+side+' by '+m.k;
}

// Three written steps for the Master Smith: the right one, the same step on one side only, and one that can't work.
export function options(s, tools, rand = Math.random) {
  const best = solve(s, tools)?.[0];
  if (!best) return [];
  const crateSide = s.L.x >= s.R.x ? 'L' : 'R';
  const one = {...best, only:best.tool === 'take' && s[crateSide].n <= 0 ? (crateSide === 'L' ? 'R' : 'L') : crateSide};
  const tries = [];
  if (best.tool !== 'bellows') tries.push({tool:'bellows', k:best.k});
  if (best.tool === 'bellows') tries.push({tool:'take', k:best.k});
  for (let k = RANGE.hammer[0]; k <= RANGE.hammer[1]; k++) if (k !== best.k) tries.push({tool:'hammer', k});
  tries.push({tool:'take', k:Math.max(s.L.n, s.R.n, best.k) + 1}, {tool:'hook', k:Math.max(s.L.x, s.R.x) + 1});
  const bad = tries.find(m => !check(s, m).ok && stepWords(m) !== stepWords(best));
  const list = [best, one, bad].map(m => ({move:m, text:stepWords(m), ok:m === best}));
  for (let i = list.length - 1; i > 0; i--) {const j = Math.floor(rand() * (i + 1)); [list[i], list[j]] = [list[j], list[i]];}
  return list;
}

// ---------- Chapters ----------
const int = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const pick = (r, list) => list[Math.floor(r() * list.length)];
// A level: the start (x crates and n ingots on each pan) and the hidden value of one crate.
function level(name, intro, L, R, value, swap = false) {
  const start = swap ? {L:R, R:L} : {L, R};
  return {name, intro, start, value};
}
const P = (x, n) => ({x, n});

export const CHAPTERS = [
  {name:'One Crate', skill:'Equations', grades:'2–4', tools:['take'], mode:'tools',
    blurb:'Each crate hides a number of iron ingots. Keep the scale level and work out what’s inside: take the same number of ingots off both pans until the crate stands alone.',
    make(r) {
      const out = [];
      let v = int(r, 2, 5), b = int(r, 1, 3);
      out.push(level('The First Crate', 'What’s in the crate? Take the same number of ingots off both pans until the crate stands alone.', P(1, b), P(0, v + b), v));
      v = int(r, 3, 7); b = int(r, 3, 6);
      out.push(level('Heavier Ore', 'More loose ingots this time. Take them off both pans at once.', P(1, b), P(0, v + b), v));
      v = int(r, 2, 8); b = int(r, 2, 6);
      out.push(level('The Other Pan', 'The crate is on the right pan now. The tongs still work on both pans.', P(1, b), P(0, v + b), v, true));
      v = int(r, 4, 9); b = int(r, 5, 9);
      out.push(level('A Big Order', 'A big pile! How many ingots can you take off both pans?', P(1, b), P(0, v + b), v));
      v = int(r, 3, 9); b = int(r, 4, 9);
      out.push(level('Apprentice Test', 'Show the forge master what you’ve learned: get the crate alone.', P(1, b), P(0, v + b), v, r() < .5));
      return out;
    }},
  {name:'Crates by the Dozen', skill:'Two-step equations', grades:'3–6', tools:['take', 'hammer'], mode:'tools',
    blurb:'Now there are several crates, and every crate holds the same amount. The hammer splits both pans into equal piles, so you can keep just one crate.',
    make(r) {
      const out = [];
      let v = int(r, 2, 6);
      out.push(level('Twin Crates', 'Two crates, the same inside. Split both pans into 2 equal piles to keep one crate.', P(2, 0), P(0, 2 * v), v));
      let a = pick(r, [3, 4]); v = int(r, 2, 5);
      out.push(level('Three of a Kind', 'How many equal piles do you need to leave one crate?', P(a, 0), P(0, a * v), v));
      v = int(r, 2, 7); let b = int(r, 1, 6);
      out.push(level('Crates and Ingots', 'Two steps: clear the loose ingots, then split.', P(2, b), P(0, 2 * v + b), v));
      v = int(r, 2, 6); b = int(r, 1, 5);
      out.push(level('Triple Load', 'Three crates and some loose ingots. Which tool first?', P(3, b), P(0, 3 * v + b), v));
      a = int(r, 2, 4); b = int(r, 2, 6); v = int(r, 2, Math.floor((24 - b) / a));
      out.push(level('Heavy Order', 'The crates moved to the right pan. Clear the ingots, then split.', P(a, b), P(0, a * v + b), v, true));
      return out;
    }},
  {name:'Crates on Both Sides', skill:'Variables on both sides', grades:'6–8', tools:['take', 'hammer', 'hook'], mode:'tools',
    blurb:'Crates on both pans! The hook lifts the same number of crates off each pan, so all the crates end up on one side.',
    make(r) {
      const out = [];
      let v = int(r, 3, 9);
      out.push(level('Crates Both Ways', 'One crate on each pan cancels out. Lift a crate off both pans.', P(2, 0), P(1, v), v));
      v = int(r, 2, 8); let b = int(r, 1, 6);
      out.push(level('Balanced Loads', 'Lift the crates, take the ingots, and see what’s left.', P(2, b), P(1, v + b), v));
      v = int(r, 2, 6); b = int(r, 1, 5);
      out.push(level('Three and One', 'Three tools this time. Plan your moves!', P(3, b), P(1, 2 * v + b), v));
      v = int(r, 2, 6); b = int(r, 1, 5);
      out.push(level('Swap Sides', 'More crates on the right pan. Lift crates off both, and the crates stay on the right.', P(1, 2 * v + b), P(3, b), v));
      const a = pick(r, [3, 4]), c = a === 4 ? pick(r, [1, 2]) : 1;
      b = int(r, 1, 5); v = int(r, 2, Math.floor((24 - b) / (a - c)));
      out.push(level('Master Load', 'The biggest load yet. Crates first, then ingots, then split.', P(a, b), P(c, (a - c) * v + b), v));
      return out;
    }},
  {name:'Lifting Charms', skill:'Negative numbers', grades:'6–8', tools:['take', 'hammer', 'hook', 'bellows'], mode:'tools',
    blurb:'Lifting charms pull a pan up: each one is worth minus one ingot. The bellows blow ingots onto both pans, and every ingot that lands on a charm cancels it out.',
    make(r) {
      const out = [];
      let m = int(r, 1, 4), v = int(r, m + 2, m + 8);
      out.push(level('Lifting Charms', 'The charms make the crate lighter. Blow in ingots to cancel them.', P(1, -m), P(0, v - m), v));
      v = int(r, 3, 8); m = int(r, 1, Math.min(5, 2 * v - 2));
      out.push(level('Charmed Pair', 'Cancel the charms, then split.', P(2, -m), P(0, 2 * v - m), v));
      v = int(r, 2, 6); m = int(r, 1, 5);
      out.push(level('Charms on the Right', 'The charmed crates are on the right pan.', P(3, -m), P(0, 3 * v - m), v, true));
      v = int(r, 3, 8); m = int(r, 1, Math.min(6, 2 * v - 1));
      out.push(level('Charms and Crates', 'Crates on both pans and charms too. Every tool counts!', P(3, -m), P(1, 2 * v - m), v));
      const a = pick(r, [3, 4]), c = a === 4 ? pick(r, [1, 2]) : 1;
      v = int(r, 3, Math.floor(24 / (a - c))); m = int(r, 1, Math.min(6, (a - c) * v - 1));
      out.push(level('The Charmed Forge', 'The forge master’s hardest order. Lift, cancel, split.', P(a, -m), P(c, (a - c) * v - m), v));
      return out;
    }},
  {name:'Master Smith', skill:'Solving step by step', grades:'6–8', tools:['take', 'hammer', 'hook', 'bellows'], mode:'steps',
    blurb:'Master smiths write each step as algebra. Choose the next step, and the scale acts it out. Only one choice keeps the scale level and gets the crate closer to standing alone.',
    make(r) {
      const out = [];
      let v = int(r, 2, 7), b = int(r, 1, 6);
      out.push(level('Written Orders', 'Read the equation, then choose the step that keeps the scale level.', P(2, b), P(0, 2 * v + b), v));
      v = int(r, 2, 7); let m = int(r, 1, 5);
      out.push(level('Charmed Writing', 'Charms are the minus signs. Which step cancels them?', P(3, -m), P(0, 3 * v - m), v));
      v = int(r, 2, 6); b = int(r, 1, 5);
      out.push(level('Both Sides', 'x on both sides. Choose each step.', P(3, b), P(1, 2 * v + b), v));
      v = int(r, 3, 8); m = int(r, 1, Math.min(6, 2 * v - 1));
      out.push(level('The Long Proof', 'Three steps or more. Keep it level all the way.', P(3, -m), P(1, 2 * v - m), v));
      const a = pick(r, [3, 4]), c = a === 4 ? pick(r, [1, 2]) : 1;
      v = int(r, 2, Math.floor(20 / (a - c))); b = int(r, 1, 4);
      out.push(level('Master’s Seal', 'The master’s final test.', P(a, b), P(c, (a - c) * v + b), v, r() < .5));
      return out;
    }}
];
