// The Sum Mill, a place in the Great Goose Chase: the math, with no drawing. Numbers are chalked around a row of round
// stones. Turn them until the row is a true equation and grind it. Its numbers are used up, and four rows fill the sacks.
export const SACKS = 4, STEPS = 6;
export const GRINDS = [
  {name:'Adding Up', kind:'plus', intro:'Turn the stones until the row is true, like 7 + 5 = 12. Then pull the lever! Each number works only once.'},
  {name:'Taking Away', kind:'minus', intro:'Taking away now. The first number is the one you start with.'},
  {name:'Plus or Minus?', kind:'sign', intro:'The sign turns too! Does the last number get bigger or smaller?'},
  {name:'Both Sides', kind:'both', intro:'The = sign means both sides are the same amount. It can go anywhere!'},
  {name:'Groups', kind:'groups', intro:'3 × 4 means three groups of four. How many is that?'}
];
export const SIGNS = {'+':(a, b) => a + b, '−':(a, b) => a - b, '×':(a, b) => a * b, '÷':(a, b) => a / b};
const int = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1)), pick = (r, list) => list[Math.floor(r() * list.length)];
export function shuffle(r, list) {const out = [...list]; for (let i = out.length - 1; i > 0; i--) {const j = Math.floor(r() * (i + 1)); [out[i], out[j]] = [out[j], out[i]];} return out;}

// How a row is laid out: # is a number stone, ~ a sign stone, and anything else is painted on the frame.
export function layout(kind, step) {
  if (kind === 'plus') return ['#', '+', '#', '=', '#'];
  if (kind === 'minus') return ['#', '−', '#', '=', '#'];
  if (kind === 'sign') return ['#', '~', '#', '=', '#'];
  if (kind === 'both') return step < 2 ? ['#', '=', '#', '+', '#'] : step === 2 ? ['#', '=', '#', '−', '#'] : ['#', '+', '#', '=', '#', '+', '#'];
  return step < 3 ? ['#', '×', '#', '=', '#'] : step === 3 ? ['#', '÷', '#', '=', '#'] : ['#', '~', '#', '=', '#'];
}
export const signsOf = (kind) => kind === 'groups' ? ['×', '÷'] : ['+', '−'];
const adds = [r => [int(r, 1, 7), int(r, 1, 5)], r => [int(r, 3, 9), int(r, 3, 9)], r => [int(r, 6, 19), int(r, 3, 12)], r => [int(r, 12, 45), int(r, 11, 40)], r => [int(r, 25, 69), int(r, 14, 58)], r => [int(r, 105, 460), int(r, 25, 380)]];
const mults = [r => [pick(r, [2, 3]), int(r, 2, 7)], r => [int(r, 2, 5), pick(r, [2, 3, 5, 10])], r => [int(r, 3, 6), int(r, 3, 9)], r => [int(r, 2, 9), int(r, 2, 9)], r => [int(r, 3, 9), int(r, 3, 9)], r => [int(r, 4, 12), int(r, 6, 12)]];
// The numbers and signs of one true row, in the order they stand.
function trueRow(r, kind, step, turn) {
  const [a, b] = adds[step](r);
  if (kind === 'plus') return [a, '+', b, '=', a + b];
  if (kind === 'minus') return [a + b, '−', b, '=', a];
  if (kind === 'sign') return turn % 2 ? [a + b, '−', b, '=', a] : [a, '+', b, '=', a + b];
  if (kind === 'both') {
    if (step < 2) {const [x, y] = adds[step](r); return [x + y, '=', x, '+', y];}
    if (step === 2) return [a, '=', a + b, '−', b];
    const [x, y] = adds[step - 2](r), sum = x + y, c = int(r, 1, sum - 1); return c === x || c === y ? null : [x, '+', y, '=', c, '+', sum - c];
  }
  const [m, n] = mults[step](r), share = step === 3 || (step > 3 && turn % 2); return share ? [m * n, '÷', m, '=', n] : [m, '×', n, '=', m * n];
}
const side = parts => parts.length === 1 ? parts[0] : SIGNS[parts[1]](parts[0], parts[2]);
export function sides(row) {const at = row.indexOf('='); return [side(row.slice(0, at)), side(row.slice(at + 1))];}
export const truth = row => {const [a, b] = sides(row); return a === b && Number.isInteger(a) && a >= 0;};
export const text = row => row.join(' ');

// A set of stones, with three rows or more so there is always something to choose: {kind, step, plan (its layout), rows (the ones it was made from), stones: [{sign, faces, used}]}
export function makeStones(r, kind, step, need = SACKS) {
  const plan = layout(kind, step), many = Math.max(need, 3), numbers = plan.map((p, i) => p === '#' ? i : -1).filter(i => i >= 0);
  for (let tries = 0; ; tries++) {
    const rows = []; for (let n = 0; n < 60 && rows.length < many; n++) {const row = trueRow(r, kind, step, rows.length); if (row && numbers.every(i => rows.every(o => o[i] !== row[i]))) rows.push(row);}
    // With small numbers a stone may have to repeat one.
    if (rows.length < many) {if (tries < 60) continue; while (rows.length < many) {const row = trueRow(r, kind, step, rows.length); if (row && !rows.some(o => text(o) === text(row))) rows.push(row);}}
    const stones = plan.map((p, i) => p === '#' ? {at:i, faces:shuffle(r, rows.map(o => o[i])), used:rows.map(() => false)} : p === '~' ? {at:i, sign:true, faces:signsOf(kind), used:[false, false]} : null).filter(Boolean);
    const mill = {kind, step, plan, rows, stones, turn:stones.map(() => 0)};
    // It never starts on a row that is already true.
    for (let n = 0; n < 40 && truth(rowOf(mill, mill.turn)); n++) mill.turn = stones.map(s => int(r, 0, s.faces.length - 1));
    if (!truth(rowOf(mill, mill.turn)) && canFinish(mill, need)) return mill;
  }
}
// The row that is facing front when each stone is turned to `turn[i]`.
export function rowOf(mill, turn) {let n = 0; return mill.plan.map(p => p === '#' || p === '~' ? mill.stones[n].faces[turn[n++]] : p);}
// Every true row that can still be made.
export function trueTurns(mill, used = mill.stones.map(s => s.used)) {
  const out = [], walk = (i, turn) => {if (i === mill.stones.length) {if (truth(rowOf(mill, turn))) out.push(turn); return;} mill.stones[i].faces.forEach((_, f) => {if (!used[i][f]) walk(i + 1, [...turn, f]);});};
  walk(0, []); return out;
}
export const spend = (mill, turn, used = mill.stones.map(s => s.used)) => used.map((u, i) => mill.stones[i].sign ? u : u.map((x, f) => x || f === turn[i]));
export function canFinish(mill, need, used = mill.stones.map(s => s.used)) {
  if (!need) return true; const turns = trueTurns(mill, used), seen = new Set();
  // One row must use the first face that is left, when none are spare, so only those need trying.
  const first = used[0].indexOf(false), left = used[0].filter(u => !u).length, tryThese = left === need ? turns.filter(t => t[0] === first) : turns;
  return tryThese.some(t => {const next = spend(mill, t, used), key = JSON.stringify(next); if (seen.has(key)) return false; seen.add(key); return canFinish(mill, need - 1, next);});
}
// A row to aim for: one that leaves the others possible, if there is one.
export function aim(mill, need) {const turns = trueTurns(mill); return turns.find(t => canFinish(mill, need - 1, spend(mill, t))) || turns[0];}

const NOT = {'+':'plus', '−':'minus', '×':'times', '÷':'divided by'};
export const spoken = row => row.map(p => NOT[p] || (p === '=' ? 'equals' : p)).join(' ');
export function wrong(row) {
  const at = row.indexOf('='), parts = [row.slice(0, at), row.slice(at + 1)], long = parts.findIndex(p => p.length > 1), [a, s, b] = parts[long], v = side(parts[long]), other = parts[1 - long];
  if (s === '−' && v < 0) return a+' is smaller than '+b+', so you can’t take '+b+' away from it.';
  if (s === '÷' && !Number.isInteger(v)) return a+' doesn’t share out evenly into '+b+'s.';
  if (other.length > 1) return text(parts[0])+' is '+side(parts[0])+', but '+text(parts[1])+' is '+side(parts[1])+'.';
  return a+' '+s+' '+b+' is '+v+', not '+other[0]+'.';
}
// Points at the start of a row without giving the whole thing away.
export function tip(mill, need) {
  const turn = aim(mill, need); if (!turn) return ''; const row = rowOf(mill, turn), at = row.indexOf('='), one = at === 1 ? row[0] : row.at(-1), two = at === 1 ? row.slice(2) : row.slice(0, at);
  if (mill.plan.length === 7) return 'Try '+text(row.slice(0, 3))+' on one side. That’s '+side(row.slice(0, 3))+'. What else makes '+side(row.slice(0, 3))+'?';
  const [a, s, b] = two;
  if (s === '+') return 'Try making '+one+'. Start with '+a+'. How many more?';
  if (s === '−') return 'Start with '+a+' and take away '+b+'. What’s left?';
  if (s === '×') return 'Try '+a+' groups of '+b+'. Count by '+b+'s, '+a+' times.';
  return 'Share '+a+' into groups of '+b+'. How many groups?';
}
export const solved = row => text(row)+(row.indexOf('=') === 1 || row.length === 7 ? '. Both sides are '+sides(row)[0]+'.' : '.');
// The hops that show where a sum lands: [{from, by, times}] for each side with a sign, and `to` where it ends.
export function hops(row) {
  const at = row.indexOf('='); return [row.slice(0, at), row.slice(at + 1)].filter(p => p.length > 1).map(([a, s, b]) => {
    const to = SIGNS[s](a, b); return s === '+' ? {from:a, by:b, times:1, to} : s === '−' ? {from:a, by:-b, times:1, to} : s === '×' ? {from:0, by:b, times:a, to} : {from:0, by:b, times:Math.floor(to), to:Math.floor(to) * b, goal:a};
  });
}
export const SPEEDS = {calm:0, brisk:48, storm:28};
export const patience = (speed, mill) => {const base = SPEEDS[speed] || 0; return base && base * (mill.stones.length > 3 ? 1.35 : 1) * (mill.step >= 3 ? 1.35 : 1);};
