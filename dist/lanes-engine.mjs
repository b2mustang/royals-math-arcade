// Lantern Lanes, a district of the Sleeping City: the streets, the sentries and the math, with no drawing. A sign gives
// a rule and five of the lamps in the lanes fit it. Leo walks from square to square to light them, and sentries walk in
// their sleep up and down their beats.
export {coach, passed, bounced, landed} from './wind-engine.mjs';

export const COLS = 6, ROWS = 5, LAMPS = 5, WRONG = 4, STEPS = 6;
export const LANES = [
  {name:'Merchants’ Lane', kind:'between', intro:'The sign gives a range. Light the five lamps that land inside it. An estimate is often enough!'},
  {name:'Weavers’ Row', kind:'multiple', intro:'Light the multiples: the numbers you land on when you count by the number on the sign.'},
  {name:'Potters’ Yard', kind:'factor', intro:'Light the factors: the numbers that divide it evenly, with nothing left over.'},
  {name:'The Old Quarter', kind:'prime', intro:'Light the primes. A prime has exactly two factors: 1 and itself.'},
  {name:'Moonlight Square', kind:'twin', intro:'Two rules on one sign! A lamp has to fit both of them.'}
];
// Seconds for a sentry to take one step. In Calm they only step when Leo does.
export const SPEEDS = {calm:0, brisk:1.05, storm:.62};

const int = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1)), pick = (r, list) => list[Math.floor(r() * list.length)];
export function shuffle(r, list) {const out = [...list]; for (let i = out.length - 1; i > 0; i--) {const j = Math.floor(r() * (i + 1)); [out[i], out[j]] = [out[j], out[i]];} return out;}
const span = (a, b) => Array.from({length:Math.max(0, b - a + 1)}, (_, i) => a + i);
export const factors = n => span(1, n).filter(d => n % d === 0);
export const prime = n => n > 1 && factors(n).length === 2;
const square = n => Number.isInteger(Math.sqrt(n));
const uniq = list => [...new Set(list)];

// ---------- The rules ----------
// Each rule is {sign, test(n), pool: the numbers a lamp can have, why(n): why a lamp doesn't fit}.
const evenly = (n, d) => {const q = Math.floor(n / d); return q === 0 ? fmt(n)+' is smaller than '+d : d+' × '+q+' = '+fmt(d * q)+' and '+d+' × '+(q + 1)+' = '+fmt(d * (q + 1));};
export const fmt = n => String(n);
const smallest = n => factors(n)[1];
const RULE = {
  multiple:d => ({sign:'multiples of '+d, test:n => n % d === 0, why:n => fmt(n)+' isn’t a multiple of '+d+'. '+evenly(n, d)+'.', hint:'Count by '+d+'s, or divide by '+d+' and see if anything is left over.'}),
  factor:m => ({sign:'factors of '+m, test:n => m % n === 0, why:n => n > m ? fmt(n)+' is bigger than '+m+', so it can’t be a factor.' : fmt(n)+' isn’t a factor of '+m+'. '+m+' ÷ '+n+' is '+Math.floor(m / n)+' with '+m % n+' left over.', hint:'Factors come in pairs that multiply to '+m+', like '+pairOf(m)+'.'}),
  prime:big => ({sign:'prime numbers', test:prime, why:n => n === 1 ? '1 isn’t prime. It has only one factor, itself.' : fmt(n)+' isn’t prime. '+smallest(n)+' × '+n / smallest(n)+' = '+n+'.', hint:'Try dividing by 2, 3, 5'+(big ? ', 7, 11 and 13' : ' and 7')+'. If a smaller number goes in evenly, it isn’t prime.'}),
  square:() => ({sign:'square numbers', test:square, why:n => {const q = Math.floor(Math.sqrt(n)); return fmt(n)+' isn’t a square number. '+q+' × '+q+' = '+q * q+' and '+(q + 1)+' × '+(q + 1)+' = '+(q + 1) ** 2+'.';}, hint:'A square number is a number times itself, like 7 × 7 = 49.'}),
  over:m => ({sign:'greater than '+m, test:n => n > m, why:n => fmt(n)+' isn’t greater than '+m+'.', hint:''}),
  under:m => ({sign:'less than '+m, test:n => n < m, why:n => fmt(n)+' isn’t less than '+m+'.', hint:''}),
  even:() => ({sign:'even', test:n => n % 2 === 0, why:n => fmt(n)+' is odd.', hint:''}),
  odd:() => ({sign:'odd', test:n => n % 2 === 1, why:n => fmt(n)+' is even.', hint:''})
};
const pairOf = m => {const f = factors(m), i = Math.floor(f.length / 2) - 1; return f[i]+' × '+m / f[i];};
const both = (a, b, sign, pool) => ({sign, test:n => a.test(n) && b.test(n), why:n => !a.test(n) ? a.why(n) : b.why(n), hint:(a.hint+' '+b.hint).trim()+' Then check the other rule.', pool, half:n => a.test(n) !== b.test(n), a, b});

// Lamps with a sum on them, for the first lane: {n, text}.
const SUMS = [
  r => {const a = int(r, 2, 9), b = int(r, 2, 9); return {n:a * b, text:a+' × '+b};},
  r => {if (r() < .5) {const a = int(r, 3, 9), b = int(r, 3, 12); return {n:a * b, text:a+' × '+b};} const a = int(r, 12, 78), b = int(r, 9, 39); return {n:a + b, text:a+' + '+b};},
  r => {if (r() < .5) {const a = int(r, 3, 9), b = int(r, 11, 32); return {n:a * b, text:a+' × '+b};} const a = int(r, 60, 260), b = int(r, 15, 95); return {n:a - b, text:a+' − '+b};},
  r => {const d = int(r, 3, 9), q = int(r, 11, 78); return r() < .6 ? {n:q, text:d * q+' ÷ '+d} : {n:q + d, text:q+' + '+d};},
  r => {const p = pick(r, [10, 20, 25, 50, 75]), w = int(r, 2, 20) * 20; return r() < .7 ? {n:p * w / 100, text:p+'% of '+w} : {n:w / 4, text:'¼ of '+w};},
  r => {const a = int(r, 2, 9), b = int(r, 12, 98); if (r() < .5) return {n:Math.round(a * b) / 10, text:'0.'+a+' × '+b}; return {n:Math.round(a * b * 10) / 100 * 10 / 10, text:(b / 10)+' × '+a, alt:true};}
];
const RANGES = [[[10, 20], [20, 30], [30, 45], [15, 28]], [[20, 40], [40, 60], [50, 80], [60, 90]], [[50, 100], [100, 150], [120, 200], [80, 130]], [[10, 20], [20, 40], [30, 50], [50, 80]], [[10, 25], [25, 50], [40, 80], [50, 100]], [[5, 15], [10, 25], [20, 40], [25, 50]]];

function rule(r, kind, step) {
  if (kind === 'multiple') {
    const d = pick(r, [[2, 3, 4, 5], [6, 7, 8, 9], [11, 12, 15, 25], [3, 4, 6, 9], [6, 8, 12, 15], [7, 13, 14, 18]][step]), top = d * [10, 12, 12, 40, 30, 20][step], low = [1, 1, 1, 100, 100, 40][step], q = RULE.multiple(d), all = span(Math.max(low, d), top);
    // Near misses share a digit pattern or one of the factors: 27 looks like a multiple of 7, and 9 like one of 6.
    const parts = factors(d).filter(f => f > 1 && f < d);
    return {...q, kind, pool:all, close:n => parts.some(f => n % f === 0) || n % 10 === d % 10 || (n + 1) % d === 0 || (n - 1) % d === 0};
  }
  if (kind === 'factor') {
    if (step === 5) {const [a, b] = pick(r, [[48, 72], [60, 90], [36, 60], [72, 120], [48, 60], [84, 126], [60, 100], [54, 90]]), A = RULE.factor(a), B = RULE.factor(b); return {kind, sign:'factors of both '+a+' and '+b, test:n => A.test(n) && B.test(n), why:n => !A.test(n) ? A.why(n) : B.why(n), hint:'List the factors of '+a+' first, then see which ones divide '+b+' too.', pool:uniq([...factors(a), ...factors(b), ...span(2, 16)]), close:n => A.test(n) !== B.test(n)};}
    const m = pick(r, [[12, 18, 20, 24], [30, 36, 40, 48], [42, 54, 56, 60, 72], [84, 90, 96, 80], [100, 108, 120, 144, 150, 132]][step]);
    return {...RULE.factor(m), kind, pool:span(1, Math.min(m, 60)).concat(factors(m)), close:n => n <= m / 2 + 1 && (m % (n - 1) === 0 || m % (n + 1) === 0 || factors(m).some(f => f > 1 && n % f === 0))};
  }
  if (kind === 'prime') {
    if (step === 4 && r() < .5) return {...RULE.square(), kind, pool:span(4, 200), close:n => [n - 1, n + 1, n - 2, n + 2, n / 2, n - 10].some(square) || n % 10 === 5 || n % 10 === 9};
    const [lo, hi] = [[1, 20], [1, 40], [20, 70], [40, 100], [60, 120], [100, 200]][step];
    return {...RULE.prime(hi > 120), kind, pool:span(lo, hi), close:n => n % 2 === 1 && (n < 30 || n % 5 !== 0)};
  }
  const m = RULE;
  const list = [
    [() => {const d = pick(r, [3, 4, 5]), t = d * 5; return both(m.multiple(d), m.over(t), 'multiples of '+d+' greater than '+t, span(d, d * 11));}, () => {const n = pick(r, [24, 36, 40, 48]); return both(m.factor(n), m.even(), 'even factors of '+n, uniq([...factors(n), ...span(1, 20)]));}],
    [() => {const d = pick(r, [6, 7, 8, 9]), t = d * 6; return both(m.multiple(d), m.under(t), 'multiples of '+d+' less than '+t, span(d, d * 11));}, () => both(m.prime(), m.over(20), 'primes greater than 20', span(2, 50)), () => {const d = pick(r, [3, 7, 9]); return both(m.multiple(d), m.odd(), 'odd multiples of '+d, span(d, d * 14));}],
    [() => {const [a, b] = pick(r, [[3, 4], [2, 9], [4, 5], [3, 5]]); return both(m.multiple(a), m.multiple(b), 'multiples of both '+a+' and '+b, span(a, a * b * 9));}, () => {const n = pick(r, [60, 72, 90, 96]); return both(m.factor(n), m.over(5), 'factors of '+n+' greater than 5', uniq([...factors(n), ...span(2, 40)]));}],
    [() => {const [a, b] = pick(r, [[4, 6], [6, 9], [6, 8], [4, 10]]); return both(m.multiple(a), m.multiple(b), 'multiples of both '+a+' and '+b, span(a, a * b * 5));}, () => {const n = pick(r, [96, 108, 120, 144]), d = pick(r, [3, 4]); return both(m.factor(n), m.multiple(d), 'factors of '+n+' that are multiples of '+d, uniq([...factors(n), ...span(1, 12).map(k => k * d)]));}],
    [() => both(m.square(), m.even(), 'even square numbers', span(4, 260)), () => {const n = pick(r, [120, 180, 144, 168]); return both(m.factor(n), m.over(9), 'factors of '+n+' greater than 9', uniq([...factors(n), ...span(6, 50)]));}, () => both(m.prime(), m.over(60), 'primes greater than 60', span(41, 120))],
    [() => {const [a, b] = pick(r, [[8, 12], [9, 12], [10, 15], [12, 18]]); return both(m.multiple(a), m.multiple(b), 'multiples of both '+a+' and '+b, span(a, a * b * 3));}, () => {const n = pick(r, [180, 240, 252, 360]), d = pick(r, [4, 6]); return both(m.factor(n), m.multiple(d), 'factors of '+n+' that are multiples of '+d, uniq([...factors(n), ...span(1, 20).map(k => k * d)]));}]
  ][step];
  const q = pick(r, list)(); return {...q, kind, close:q.half};
}
// The nine lamps for a rule: five that fit, and four that nearly do.
export function makeRule(r, kind, step) {
  for (let tries = 0; tries < 2000; tries++) {
    if (kind === 'between') {
      const [lo, hi] = pick(r, RANGES[step]), yes = [], no = [];
      for (let n = 0; n < 500 && (yes.length < LAMPS || no.length < WRONG); n++) {
        const s = SUMS[step](r), used = [...yes, ...no]; if (s.alt) s.n = Math.round(eval1(s.text) * 100) / 100;
        if (used.some(u => u.text === s.text || u.n === s.n) || s.n === lo || s.n === hi || s.n <= 0) continue;
        if (s.n > lo && s.n < hi) {if (yes.length < LAMPS) yes.push(s);} else if (no.length < WRONG && s.n > lo - (hi - lo) * 1.3 && s.n < hi + (hi - lo) * 1.6) no.push(s);
      }
      if (yes.length < LAMPS || no.length < WRONG || !no.some(s => s.n > hi) || !no.some(s => s.n < lo)) continue;
      return {kind, sign:'between '+lo+' and '+hi, lo, hi, test:n => n > lo && n < hi, hint:'Round first. Is it bigger than '+lo+'? Is it smaller than '+hi+'?', why:n => fmt(n)+' isn’t between '+lo+' and '+hi+'.', lamps:shuffle(r, [...yes, ...no])};
    }
    const q = rule(r, kind, step), yes = shuffle(r, q.pool.filter(q.test)), near = shuffle(r, q.pool.filter(n => !q.test(n) && q.close(n))), far = shuffle(r, q.pool.filter(n => !q.test(n) && !q.close(n)));
    // With two rules, two of the wrong lamps fit only the first and two fit only the second.
    const split = q.a ? [near.filter(q.a.test), near.filter(q.b.test)] : null, no = uniq([...(split ? [0, 1].flatMap(i => split.map(l => l[i])).filter(n => n !== undefined) : []), ...near, ...far]).slice(0, WRONG);
    if (uniq(yes).length < LAMPS || no.length < WRONG) continue;
    return {...q, lamps:shuffle(r, [...uniq(yes).slice(0, LAMPS), ...no]).map(n => ({n, text:fmt(n)}))};
  }
  throw new Error('No rule fits');
}
// Works out the short sums on the lamps.
export function eval1(text) {
  let m; if ((m = /^([\d.]+)% of (\d+)$/.exec(text))) return m[1] * m[2] / 100;
  if ((m = /^¼ of (\d+)$/.exec(text))) return m[1] / 4;
  const [a, s, b] = text.split(' '); return s === undefined ? Number(a) : {'+':+a + +b, '−':a - b, '×':a * b, '÷':a / b}[s];
}

// ---------- The streets ----------
export const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
export const at = (x, y) => y * COLS + x, xy = i => [i % COLS, Math.floor(i / COLS)];
const inside = (x, y) => x >= 0 && y >= 0 && x < COLS && y < ROWS;
export const START = at(0, ROWS - 1);
export const open = (lane, i) => !lane.houses.includes(i);
export const next = (lane, i, d) => {const [x, y] = xy(i), [dx, dy] = DIRS[d]; return inside(x + dx, y + dy) && open(lane, at(x + dx, y + dy)) ? at(x + dx, y + dy) : -1;};
// Where a sentry is after `t` steps: up its beat and back again.
export const spot = (beat, t) => {const n = beat.length - 1, m = t % (2 * n); return beat[m <= n ? m : 2 * n - m];};
export const caught = (lane, from, to, t) => lane.beats.some(b => spot(b, t + 1) === to || (spot(b, t + 1) === from && spot(b, t) === to));
function joined(houses) {
  const lane = {houses}, seen = new Set([START]), todo = [START];
  while (todo.length) {const i = todo.pop(); for (let d = 0; d < 4; d++) {const n = next(lane, i, d); if (n >= 0 && !seen.has(n)) {seen.add(n); todo.push(n);}}}
  return seen.size === COLS * ROWS - houses.length;
}
const cycle = lane => lane.beats.reduce((n, b) => {const m = 2 * (b.length - 1), gcd = (a, c) => c ? gcd(c, a % c) : a; return n * m / gcd(n, m);}, 1);
// True if Leo can get from the gate to each of these squares and back without meeting a sentry, whatever the moment.
// Waiting at the gate is always safe, so one search each way covers every moment he could set off.
function safe(lane, places) {
  const loop = cycle(lane), busy = (i, t) => lane.beats.some(b => spot(b, t % loop) === i), key = (i, t) => i * loop + t % loop;
  const flood = back => {
    const seen = new Set(), todo = []; for (let t = 0; t < loop; t++) {seen.add(key(lane.start, t)); todo.push([lane.start, t]);}
    while (todo.length) {
      const [i, t] = todo.pop(), u = back ? (t + loop - 1) % loop : (t + 1) % loop;
      for (const d of [0, 1, 2, 3, -1]) {const j = d < 0 ? i : next(lane, i, d); if (j < 0 || seen.has(key(j, u)) || busy(j, u) || (back ? caught(lane, j, i, u) : caught(lane, i, j, t))) continue; seen.add(key(j, u)); todo.push([j, u]);}
    }
    return seen;
  };
  const out = flood(false), home = flood(true), moments = span(0, loop - 1);
  return places.every(p => moments.some(t => out.has(key(p, t))) && moments.every(t => busy(p, t) || home.has(key(p, t))));
}
export function makeLane(r, index, step) {
  const quarter = LANES[index], q = makeRule(r, quarter.kind, step), sentries = index < 2 ? 1 : 2;
  for (let tries = 0; tries < 4000; tries++) {
    const cells = shuffle(r, span(0, COLS * ROWS - 1).filter(i => i !== START && i !== at(1, ROWS - 1) && i !== at(0, ROWS - 2))), houses = cells.slice(0, 5);
    // No two houses side by side in a 2 × 2 block, and every street joins up.
    if (!joined(houses)) continue;
    const lane = {houses, beats:[], start:START}, streets = span(0, COLS * ROWS - 1).filter(i => open(lane, i) && i !== START);
    const lines = [];
    for (const i of streets) for (const d of [1, 2]) {const beat = [i]; while (beat.length < 5) {const n = next(lane, beat.at(-1), d); if (n < 0 || n === START) break; beat.push(n);} if (beat.length >= 3) lines.push(beat);}
    const chosen = [];
    for (const b of shuffle(r, lines)) {if (chosen.length === sentries) break; const [x, y] = xy(b[0]); if (Math.abs(x) + Math.abs(y - ROWS + 1) < 3 || chosen.some(c => c.some(i => b.includes(i)))) continue; if (xy(b.at(-1))[0] === 0 && xy(b.at(-1))[1] >= ROWS - 2) continue; chosen.push(b);}
    if (chosen.length < sentries) continue;
    lane.beats = chosen;
    // Lamps are spread out: no more than two stand on sentries' beats.
    const places = shuffle(r, streets.filter(i => i !== at(1, ROWS - 1) && i !== at(0, ROWS - 2)));
    const lamps = [...places.filter(i => !chosen.some(b => b.includes(i))), ...places.filter(i => chosen.some(b => b.includes(i)))].slice(0, LAMPS + WRONG);
    if (lamps.length < LAMPS + WRONG || lamps.filter(i => chosen.some(b => b.includes(i))).length > 3 || !safe(lane, lamps)) continue;
    return {...lane, rule:q, lamps:q.lamps.map((l, i) => ({...l, place:lamps[i], fits:q.test(l.n)})), index, kind:quarter.kind};
  }
  throw new Error('No lane fits');
}
// The shortest way to a square. With a step number `t`, it also keeps clear of the sentries as they walk, and may wait.
export function way(lane, from, to, t = null) {
  if (from === to) return [];
  const loop = t === null ? 1 : cycle(lane);
  const key = (i, n) => i * loop + n % loop, seen = new Map([[key(from, 0), null]]); let edge = [[from, 0]];
  for (let n = 0; edge.length && n < 90; n++) {
    const more = [];
    for (const [i] of edge) for (const d of t === null ? [0, 1, 2, 3] : [0, 1, 2, 3, -1]) {
      const j = d < 0 ? i : next(lane, i, d); if (j < 0 || seen.has(key(j, n + 1)) || (t !== null && caught(lane, i, j, t + n))) continue;
      seen.set(key(j, n + 1), [i, n]);
      if (j === to) {const path = []; let a = [j, n + 1]; while (a[1] > 0) {path.push(a[0]); a = seen.get(key(a[0], a[1]));} return path.reverse();}
      more.push([j, n + 1]);
    }
    edge = more;
  }
  return null;
}

// ---------- Words ----------
export function wrong(lane, lamp) {return lamp.text === fmt(lamp.n) ? lane.rule.why(lamp.n) : lamp.text+' = '+fmt(lamp.n)+', and that’s '+(lamp.n > lane.rule.hi ? 'more than '+lane.rule.hi : 'less than '+lane.rule.lo)+'.';}
export function praise(lane, lamp) {
  const {kind, n, text} = {kind:lane.kind, ...lamp};
  if (kind === 'between') return text+' = '+fmt(n)+'. That fits!';
  if (kind === 'multiple') {const d = Number(/\d+/.exec(lane.rule.sign)[0]); return fmt(n)+' = '+d+' × '+n / d+'.';}
  if (kind === 'factor') return lane.rule.sign.match(/\d+/g).map(m => n+' × '+m / n+' = '+m).join(', and ')+'.';
  if (kind === 'prime') return lane.rule.sign.startsWith('square') ? Math.sqrt(n)+' × '+Math.sqrt(n)+' = '+n+'.' : n+' is prime. Only 1 and '+n+' divide it evenly.';
  return fmt(n)+' fits both rules!';
}
export const spoken = text => text.replace(/÷/g, 'divided by').replace(/×/g, 'times').replace(/−/g, 'minus').replace(/%/g, ' percent').replace(/¼/g, 'one quarter');
