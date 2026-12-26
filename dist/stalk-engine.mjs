// The Beanstalk, a place in the Great Goose Chase: the math, with no drawing. Leo climbs with a number on his back, and
// at every turn there are three gaps in the leaves. His number fits only one of them.
export const LEAPS = 5, STEPS = 6;
export const VINES = [
  {name:'In Between', kind:'between', intro:'Leo’s number is on his back. Leap through the gap it fits: more than the small number and less than the big one.'},
  {name:'More or Less', kind:'signs', intro:'The open side of the sign faces the bigger number. 3 < 8 is true, and 9 > 5 is true.'},
  {name:'Dewdrops', kind:'drop', intro:'Splash! A dewdrop changes Leo’s number. Work out the new one, then find its gap.'},
  {name:'Pick a Drop', kind:'choose', intro:'Only one gap this time, and Leo’s number doesn’t fit. Which dewdrop will fix that?'},
  {name:'Round Leaves', kind:'round', intro:'Leap to the round number that is closest to Leo’s. If it’s right in the middle, go up!'}
];
const int = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1)), pick = (r, list) => list[Math.floor(r() * list.length)];
export function shuffle(r, list) {const out = [...list]; for (let i = out.length - 1; i > 0; i--) {const j = Math.floor(r() * (i + 1)); [out[i], out[j]] = [out[j], out[i]];} return out;}
export const fmt = n => String(n).replace(/\B(?=(\d{3})+$)/g, ',');
export const signed = n => (n < 0 ? '−' : '+')+fmt(Math.abs(n));
const flip = n => Number(String(n).split('').reverse().join(''));

// Leo's number and how wide the gaps are, for each step.
const SIZE = [{lo:3, hi:18, w:[2, 4]}, {lo:12, hi:95, w:[5, 10]}, {lo:21, hi:98, w:[3, 8]}, {lo:110, hi:980, w:[20, 60]}, {lo:120, hi:990, w:[6, 20]}, {lo:1100, hi:9800, w:[60, 400]}];
const inside = (n, g) => g.lo < n && n < g.hi;
// A gap around n, and two that n just misses, or that catch a mix-up.
function gapsFor(r, n, step, traps = []) {
  const {w} = SIZE[step], round = step === 1 ? 5 : step === 3 ? 10 : 1, floor = v => Math.max(0, Math.floor(v / round) * round);
  for (let tries = 0; tries < 300; tries++) {
    const make = mid => {const lo = floor(mid - int(r, 1, w[0])), hi = Math.max(lo + 2, floor(mid + int(r, 1, w[1]) + round - 1)); return {lo, hi};};
    const best = make(n), near = shuffle(r, [n - int(r, w[0], w[1]) - w[0], n + int(r, w[0], w[1]) + w[0], n + 2 * w[1], n - 2 * w[1], n + 3 * w[1], ...(tries < 200 ? traps : [])]).filter(v => v > 1);
    const list = [best]; for (const t of [...(tries < 150 ? shuffle(r, traps) : []), ...near]) {if (list.length === 3) break; if (t < 1) continue; const g = make(t); if (inside(n, g) || g.lo === n || g.hi === n || list.some(o => g.lo < o.hi && o.lo < g.hi)) continue; list.push(g);}
    if (list.length === 3 && inside(n, best)) return shuffle(r, list);
  }
  return null;
}
const DROPS = [[1, 2, 3, 4, 5], [10, 10, 20, 5], [7, 8, 9, 11, 12, 25, 30], [100, 50, 20, 90], [45, 75, 99, 125, 150], [1000, 500, 250, 990]];

// {kind, n (the number that has to fit), from and by (before the drop), gates or drops, answer}
export function makeLeap(r, kind, step, before = []) {
  for (let tries = 0; tries < 4000; tries++) {
    const S = SIZE[step], n = int(r, S.lo, S.hi), turned = String(n).length === 2 && n % 10 ? flip(n) : 0; let q = null;
    if (before.some(b => b.n === n || b.from === n)) continue;
    if (kind === 'between') {const gates = gapsFor(r, n, step, turned && turned !== n ? [turned] : []); if (gates) q = {n, gates};}
    else if (kind === 'signs') {
      const [a, b] = S.w, d = () => int(r, 1, b), good = r() < .5 ? {sign:'<', v:n + d()} : {sign:'>', v:n - d()}, traps = shuffle(r, [{sign:'<', v:n - d()}, {sign:'>', v:n + d()}, {sign:'<', v:n - a - d()}, {sign:'>', v:n + a + d()}, ...(turned && turned !== n ? [{sign:turned > n ? '>' : '<', v:turned}] : [])]);
      const gates = [good, traps[0], traps.slice(1).find(t => t.v !== traps[0].v && t.v !== good.v) || traps[1]]; if (gates.every(g => g.v > 0) && new Set(gates.map(g => g.v)).size === 3 && new Set(gates.map(g => g.sign)).size === 2) q = {n, gates:shuffle(r, gates)};
    } else if (kind === 'drop') {
      const by = pick(r, DROPS[step]) * (r() < .5 ? 1 : -1), from = n - by; if (from < 1 || from > S.hi * 1.1 || n < 2) continue; const other = from - by, gates = gapsFor(r, n, step, [from, ...(other > 1 ? [other] : [])]); if (gates) q = {n, from, by, gates};
    } else if (kind === 'choose') {
      const pool = [...new Set(DROPS[step].concat(DROPS[Math.max(0, step - 1)]))], signedPool = shuffle(r, pool.flatMap(v => [v, -v])), by = signedPool[0], from = n - by, lo = n - int(r, 1, Math.max(1, S.w[0])), hi = n + int(r, 1, Math.max(2, S.w[0])), gate = step === 1 ? {lo:Math.floor((n - 1) / 5) * 5, hi:Math.floor(n / 5) * 5 + 5} : {lo, hi};
      if (from < 1 || gate.lo < 0 || !inside(n, gate) || inside(from, gate) || from === gate.lo || from === gate.hi) continue;
      const others = [-by, ...signedPool.slice(1)].filter((v, i, a) => a.indexOf(v) === i && v !== by && from + v > 0 && !inside(from + v, gate) && from + v !== gate.lo && from + v !== gate.hi).slice(0, 2); if (others.length === 2) q = {n, from, by, gate, drops:shuffle(r, [by, ...others])};
    } else {
      const to = [10, 10, 10, pick(r, [100, 10]), pick(r, [100, 10]), pick(r, [1000, 100])][step], m = step === 0 ? int(r, 11, 49) : n, low = Math.floor(m / to) * to, part = m - low; if (!part || (step < 2 && part * 2 === to) || m < to / 2) continue;
      const up = part * 2 >= to, best = up ? low + to : low, other = up ? low : low + to, third = r() < .5 ? low - to : low + 2 * to; if (before.some(b => b.n === m)) continue; q = {n:m, to, gates:shuffle(r, [best, other, third < 0 ? low + 2 * to : third]).map(v => ({v}))};
    }
    if (!q) continue; q.kind = kind; q.answer = kind === 'choose' ? q.drops.indexOf(q.by) : q.gates.findIndex((_, i) => fits(q, i)); return q;
  }
}
// Does choice i work?
export function fits(q, i) {
  if (q.kind === 'choose') return inside(q.from + q.drops[i], q.gate);
  const g = q.gates[i]; if (q.kind === 'signs') return g.sign === '<' ? q.n < g.v : q.n > g.v;
  if (q.kind === 'round') return g.v === Math.floor((q.n + q.to / 2) / q.to) * q.to; return inside(q.n, g);
}
export const choices = q => q.kind === 'choose' ? q.drops.map(signed) : q.gates.map(g => q.kind === 'signs' ? '▢ '+g.sign+' '+fmt(g.v) : q.kind === 'round' ? fmt(g.v) : fmt(g.lo)+' – '+fmt(g.hi));
const speakSign = s => s === '<' ? 'is less than' : 'is more than';
export const spoken = (q, i) => q.kind === 'choose' ? (q.drops[i] < 0 ? 'Take away ' : 'Add ')+Math.abs(q.drops[i]) : q.kind === 'signs' ? 'Leo’s number '+speakSign(q.gates[i].sign)+' '+q.gates[i].v : q.kind === 'round' ? 'The leaf at '+q.gates[i].v : 'Between '+q.gates[i].lo+' and '+q.gates[i].hi;
export const NEAREST = {10:'ten', 100:'hundred', 1000:'thousand'};
export function ask(q) {
  if (q.kind === 'between') return 'Leo’s number is <b>'+fmt(q.n)+'</b>. Which gap does it fit?';
  if (q.kind === 'signs') return 'Leo’s number is <b>'+fmt(q.n)+'</b>. Which sign is true?';
  if (q.kind === 'drop') return 'Leo had <b>'+fmt(q.from)+'</b>, and a dewdrop '+(q.by < 0 ? 'takes away' : 'adds')+' <b>'+fmt(Math.abs(q.by))+'</b>. Which gap fits now?';
  if (q.kind === 'choose') return 'Leo has <b>'+fmt(q.from)+'</b>. Which drop gets him between <b>'+fmt(q.gate.lo)+'</b> and <b>'+fmt(q.gate.hi)+'</b>?';
  return 'Round <b>'+fmt(q.n)+'</b> to the nearest <b>'+NEAREST[q.to]+'</b>.';
}
const where = (n, g) => n <= g.lo ? fmt(n)+' is '+(n === g.lo ? 'the same as' : 'less than')+' '+fmt(g.lo) : fmt(n)+' is '+(n === g.hi ? 'the same as' : 'more than')+' '+fmt(g.hi);
const sum = (a, by) => fmt(a)+(by < 0 ? ' − ' : ' + ')+fmt(Math.abs(by))+' = '+fmt(a + by);
export function wrong(q, i) {
  if (q.kind === 'choose') return sum(q.from, q.drops[i])+', and '+where(q.from + q.drops[i], q.gate)+'.';
  const g = q.gates[i]; if (q.kind === 'signs') return fmt(q.n)+' '+g.sign+' '+fmt(g.v)+' isn’t true. '+fmt(q.n)+' is '+(q.n > g.v ? 'more' : 'less')+' than '+fmt(g.v)+'.';
  if (q.kind === 'round') {const best = q.gates[q.answer].v, far = Math.abs(q.n - g.v), near = Math.abs(q.n - best); return far === near ? fmt(q.n)+' is right in the middle, so it goes up.' : fmt(q.n)+' is '+fmt(far)+' away from '+fmt(g.v)+'. There’s a closer one.';}
  return (q.kind === 'drop' ? sum(q.from, q.by)+', and ' : '')+where(q.n, g)+'.';
}
export function tip(q) {
  if (q.kind === 'signs') return 'The sign points at the smaller number. Is '+fmt(q.n)+' the smaller one or the bigger one?';
  if (q.kind === 'drop') return sum(q.from, q.by).replace(/ = .*/, '')+' is '+fmt(q.n)+'. Find it on the number line.';
  if (q.kind === 'choose') return q.from <= q.gate.lo ? fmt(q.from)+' is too small. How far is it to '+fmt(q.gate.lo)+'?' : fmt(q.from)+' is too big. How far is it down to '+fmt(q.gate.hi)+'?';
  if (q.kind === 'round') {const low = Math.floor(q.n / q.to) * q.to; return fmt(q.n)+' is between '+fmt(low)+' and '+fmt(low + q.to)+'. Halfway is '+fmt(low + q.to / 2)+'.';}
  return 'Say it out loud: is '+fmt(q.n)+' more than the first number and less than the second?';
}
export function solved(q) {
  const i = q.answer, g = q.gates?.[i]; if (q.kind === 'choose') return sum(q.from, q.by)+', and that’s between '+fmt(q.gate.lo)+' and '+fmt(q.gate.hi)+'.';
  if (q.kind === 'signs') return fmt(q.n)+' is '+(g.sign === '<' ? 'less' : 'more')+' than '+fmt(g.v)+'.'; if (q.kind === 'round') return fmt(q.n)+' rounds to '+fmt(g.v)+'.';
  return (q.kind === 'drop' ? sum(q.from, q.by)+'. ' : '')+fmt(q.n)+' is between '+fmt(g.lo)+' and '+fmt(g.hi)+'.';
}
// The stretch of number line that shows choice i and Leo's number together: {lo, hi, marks, from, to}
export function lineFor(q, i) {
  const g = q.kind === 'choose' ? q.gate : q.gates[i], ends = g.v === undefined ? [g.lo, g.hi] : [g.v], n = q.kind === 'choose' ? q.from + q.drops[i] : q.n, all = [...ends, n, ...(q.from === undefined ? [] : [q.from])], lo = Math.min(...all), hi = Math.max(...all), pad = Math.max(1, (hi - lo) * .12);
  return {lo:Math.max(0, lo - pad), hi:hi + pad, marks:ends, open:g.v === undefined, from:q.from, n};
}
export const SPEEDS = {calm:0, brisk:26, storm:15};
export const patience = (speed, q, step) => {const base = SPEEDS[speed] || 0; return base && base * (q.kind === 'drop' || q.kind === 'choose' ? 1.4 : 1) * (step >= 3 ? 1.25 : 1);};
