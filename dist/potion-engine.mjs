// The Potion Locks, the second of the Cloud Isles: the math, with no drawing. The airship floats in a canal lock, and
// every flask raises the water by the fraction, decimal or percent on its label. Fill the lock exactly to the gold line
// and the gate opens. Amounts are whole numbers of 1/3000 of a lock, so thirds, eighths, twelfths, thousandths and
// percents are all exact.
export {coach, passed, bounced, landed} from './wind-engine.mjs';

export const ONE = 3000, LOCKS = 5, STEPS = 6;
// The five canals. `ways` lists the locks that ask for a second way to fill them.
export const CANALS = [
  {name:'Matching Flasks', kind:'same', sky:'noon', ways:[],
    intro:'Fill the lock exactly to the gold line. Each empty box below is one flask to pour.'},
  {name:'Mixed Measures', kind:'unlike', sky:'dawn', ways:[],
    intro:'The bottom numbers are different now, so the pieces are different sizes. Watch how high each one fills.'},
  {name:'Decimal Dew', kind:'decimal', sky:'dusk', ways:[],
    intro:'These flasks are marked in decimals. 0.5 is half a lock, and 0.25 is a quarter.'},
  {name:'Percent Falls', kind:'percent', sky:'violet', ways:[],
    intro:'These flasks are marked in percents. 100% is one whole lock.'},
  {name:'The Grand Lock', kind:'mix', sky:'storm', ways:[2, 4],
    intro:'Fractions, decimals and percents together! Some locks here want two different ways to fill them.'}
];
export const SPEEDS = {calm:0, brisk:36, storm:20};
// Seconds before the storm front reaches the ship; 0 means it never comes.
export function patience(speed, lock, step) {
  const base = SPEEDS[speed] || 0;
  return base && base * (1 + (lock.need - 1) * .4 + (step >= 3 ? .2 : 0) + (lock.ways - 1) * .6);
}

const gcd = (a, b) => b ? gcd(b, a % b) : a, lcm = (a, b) => a / gcd(a, b) * b;
const pick = (r, list) => list[Math.floor(r() * list.length)];
function shuffle(r, list) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {const j = Math.floor(r() * (i + 1)); [out[i], out[j]] = [out[j], out[i]];}
  return out;
}
const range = (n, f) => Array.from({length:n}, (_, i) => f(i + 1));
// The bottom number of an amount in its lowest terms.
export const lowest = v => ONE / gcd(v % ONE || ONE, ONE);

// ---------- Amounts and how they are written ----------
// An amount is {v, form:'frac'|'dec'|'pct', d}. `d` keeps a fraction's bottom number when it isn't in lowest terms.
export const frac = (v, d) => ({v, form:'frac', d:d || lowest(v)}), dec = v => ({v, form:'dec'}), pct = v => ({v, form:'pct'});
export function parts(it) {
  if (it.form === 'dec') return {text:String(it.v / ONE)};
  if (it.form === 'pct') return {text:it.v * 100 / ONE+'%'};
  const whole = Math.floor(it.v / ONE), rest = it.v % ONE;
  return rest ? {whole, n:rest * it.d / ONE, d:it.d} : {text:String(whole)};
}
export function plain(it) {const p = parts(it); return p.text ?? (p.whole ? p.whole+' ' : '')+p.n+'/'+p.d;}
export function html(it) {
  const p = parts(it);
  return p.text ? '<span class="pf-n">'+p.text+'</span>' : '<span class="pf-n">'+(p.whole || '')+'<span class="pf"><i>'+p.n+'</i><i>'+p.d+'</i></span></span>';
}
const NAMES = {2:'half', 3:'third', 4:'quarter', 5:'fifth', 6:'sixth', 8:'eighth', 10:'tenth', 12:'twelfth', 20:'twentieth', 24:'twenty-fourth', 40:'fortieth', 100:'hundredth', 1000:'thousandth'};
const named = (d, n) => n === 1 ? NAMES[d] || '1/'+d : d === 2 ? 'halves' : (NAMES[d] || '1/'+d)+'s';
export function spoken(it) {
  const p = parts(it);
  return p.text ? p.text.replace('%', ' percent') : (p.whole ? p.whole+' and ' : '')+p.n+' '+named(p.d, p.n);
}

// ---------- Making a lock ----------
const NEED = {
  plain:[[1, 1, 2, 1, 2], [1, 2, 2, 2, 2], [2, 2, 2, 2, 2], [2, 2, 2, 2, 2], [2, 3, 3, 3, 3], [3, 3, 3, 3, 3]],
  mix:[[1, 2, 2, 2, 2], [2, 2, 2, 2, 2], [2, 2, 2, 2, 2], [2, 3, 2, 3, 2], [3, 3, 3, 3, 3], [3, 3, 3, 3, 3]]
};
const TOP = [1, 1, 1, 1.5, 1.5, 2];
const SAME = [[4, 5, 6, 8], [5, 6, 8, 10], [8, 10, 12], [8, 10, 12], [8, 10, 12], [8, 10, 12]];
const FAMILIES = [[[2, 4], [3, 6], [4, 8], [2, 8], [5, 10]], [[2, 4, 8], [3, 6], [5, 10]], [[2, 4, 8], [2, 3, 6], [2, 5, 10]], [[3, 4, 12], [2, 3, 6], [4, 6, 12], [2, 5, 10]], [[3, 4, 12], [4, 6, 12], [2, 4, 8], [2, 5, 10]], [[3, 4, 12], [4, 6, 12], [2, 3, 12], [2, 3, 8]]];
const GRAIN = {decimal:[300, 150, 30, 30, 30, 75], percent:[300, 150, 30, 150, 30, 150]};
const times = (grain, top = ONE - 1) => range(Math.floor(top / grain), n => n * grain);

// Every flask this lock could use, and how its line is written.
function supplies(r, kind, step) {
  const top = TOP[step] * ONE;
  if (kind === 'same') {
    const d = pick(r, SAME[step]), one = ONE / d;
    return {pool:range(d - 1, n => frac(n * one, d)), lines:times(one, top), line:v => frac(v, step < 2 ? d : 0), ticks:d};
  }
  if (kind === 'unlike') {
    const family = pick(r, FAMILIES[step]), all = family.reduce(lcm), pool = family.flatMap(d => range(d - 1, n => n).filter(n => gcd(n, d) === 1).map(n => frac(n * ONE / d)));
    return {pool, lines:times(ONE / all, top).filter(v => lowest(v) <= 12), line:v => frac(v), ticks:step < 2 ? all : family[0]};
  }
  if (kind === 'decimal') return {pool:times(GRAIN.decimal[step]).map(dec), lines:times(GRAIN.decimal[step], top), line:dec, ticks:10};
  if (kind === 'percent') {
    const list = new Set(times(GRAIN.percent[step]));
    if (step === 0) {list.add(ONE / 4); list.add(ONE * .75);}
    if (step === 5) times(ONE / 8).forEach(v => list.add(v));
    // Later, the line itself is a fraction or a decimal.
    const line = v => step < 3 || step === 4 ? pct(v) : lowest(v) <= 20 && r() < .65 ? frac(v) : dec(v);
    return {pool:[...list].map(pct), lines:[...new Set([...list, ...times(GRAIN.percent[step], top)])], line, ticks:10};
  }
  const grains = [[ONE / 4, ONE / 5], [ONE / 4, ONE / 10], [ONE / 4, ONE / 10, ONE / 20], [ONE / 8, ONE / 10, ONE / 20], [ONE / 8, ONE / 10, ONE / 20], [ONE / 8, ONE / 10, ONE / 20]][step];
  const values = [...new Set(grains.flatMap(g => times(g)))], any = v => pick(r, lowest(v) <= 10 ? [frac, frac, dec, pct] : [dec, pct])(v);
  return {pool:values.flatMap(v => [...(lowest(v) <= 10 ? [frac(v)] : []), dec(v), pct(v)]), lines:[...new Set(grains.flatMap(g => times(g, top)))], line:any, ticks:0};
}
// Splits an amount into `n` flasks from the pool, or gives up.
function split(r, pool, amount, n) {
  const out = [];
  for (let left = n, rest = amount; left; left--) {
    const fits = pool.filter(it => (left === 1 ? it.v === rest : it.v < rest) && !out.some(o => o.v === it.v));
    if (!fits.length) return null;
    const it = pick(r, fits);
    out.push(it); rest -= it.v;
  }
  return out;
}
// Wrong amounts from real mistakes: the line's own number, one piece too many or too few, tops and bottoms taken
// apart separately, the decimal point one place out, and 1/4 read as 0.4 or 4%.
function mistakes(kind, start, target, right) {
  const out = [target.v, target.v + start.v];
  for (const it of right) {
    if (it.form === 'frac') {
      const p = parts(it), one = ONE / it.d;
      out.push(it.v + one, it.v - one);
      if (kind === 'unlike') for (const d of [p.d * 2, p.d / 2, p.d + 1]) if (d > p.n && Number.isInteger(ONE / d)) out.push(p.n * ONE / d);
      if (kind === 'mix') out.push(p.d * ONE / 10, p.d * ONE / 100, (p.n * 10 + p.d) * ONE / 100);
    } else out.push(it.v * 10, it.v / 10, it.v + ONE / 10, it.v - ONE / 10);
  }
  if (kind === 'unlike' && start.v) {const a = parts(target), b = parts(start); if (a.d && a.d > b.d) out.push((a.n - b.n) * ONE / (a.d - b.d), (a.n - b.n) * ONE / a.d);}
  if (kind === 'decimal' && start.v) {const digits = v => Number(String(v / ONE).split('.')[1] || 0); out.push((digits(target.v) - digits(start.v)) * ONE / 100);}
  return out.filter(v => v > 0 && v < ONE);
}
export const level = (lock, picks) => picks.reduce((v, i) => v + lock.items[i].v, lock.start.v);
const subsets = n => range((1 << n) - 1, m => range(n, i => i - 1).filter(i => m >> i & 1));
export const solutions = lock => subsets(lock.items.length).filter(p => level(lock, p) === lock.target.v);

function attempt(r, canal, index, step) {
  const kind = canal.kind, need = NEED[kind === 'mix' ? 'mix' : 'plain'][step][index % LOCKS], ways = canal.ways.includes(index % LOCKS) ? 2 : 1;
  const {pool, lines, line, ticks} = supplies(r, kind, step);
  const target = line(pick(r, lines.filter(v => v >= ONE * (step ? .45 : .4) && (step < 5 || v > ONE))));
  // One missing flask always starts from some water. Later the lock is sometimes empty.
  const start = need === 1 || r() < (step < 2 ? .25 : .6) ? pick(r, pool) : {v:0, form:'dec'};
  const room = target.v - start.v;
  if (room < target.v * .2) return null;
  const right = split(r, pool, room, need);
  if (!right) return null;
  const items = right.slice(), total = need === 1 ? 3 : need === 2 && step < 3 && ways === 1 ? 4 : 5;
  if (ways === 2) {
    // The second way changes two of the flasks.
    const keep = right.slice(2), other = split(r, pool, right[0].v + right[1].v, 2);
    if (!other) return null;
    for (const it of other) if (!items.some(o => o.v === it.v && o.form === it.form)) items.push(it);
    if (items.length < need + 1 || keep.some(it => other.some(o => o.v === it.v))) return null;
  }
  const slips = shuffle(r, mistakes(kind, start, target, right)), twice = ways === 2;
  const add = it => {if (it && !items.some(o => o.v === it.v && (!twice || o.form === it.form))) items.push(it);};
  for (const v of slips) {if (items.length >= Math.min(total, need + ways + 1)) break; const same = pool.filter(it => it.v === v); if (same.length) add(pick(r, same));}
  for (let n = 0; items.length < total && n < 30; n++) add(pick(r, pool));
  if (items.length !== total) return null;
  const lock = {start, target, need, ways, items:shuffle(r, items), kind, ticks, gap:target.v * .04};
  // Exactly the promised number of ways, each with the promised number of flasks, and every miss big enough to see.
  let found = 0;
  for (const p of subsets(total)) {
    const off = Math.abs(level(lock, p) - target.v);
    if (!off) {if (p.length !== need) return null; found++;} else if (off < lock.gap) return null;
  }
  if (found !== ways) return null;
  const used = [...right, ...(start.v ? [start] : [])];
  if (kind === 'unlike' && new Set([...used, target].map(it => parts(it).d).filter(Boolean)).size < 2) return null;
  if (kind === 'mix' && (new Set(used.map(it => it.form)).size < 2 || new Set(items.map(it => it.form)).size < 3)) return null;
  if (kind === 'decimal' && step && new Set([...used, target].map(it => plain(it).length)).size < 2) return null;
  return lock;
}
export function makeLock(r, canal, index, step) {
  for (let tries = 0; tries < 20000; tries++) {const lock = attempt(r, canal, index, step); if (lock) return lock;}
  throw new Error('No lock fits');
}

// ---------- Words ----------
// An amount in the words of this canal: fractions, decimals, or percents.
export function tell(lock, v) {return plain(lock.kind === 'decimal' ? dec(v) : lock.kind === 'percent' || lock.kind === 'mix' ? pct(v) : frac(v));}
const terms = (lock, picks) => [...(lock.start.v ? [lock.start] : []), ...picks.map(i => lock.items[i])];
export const sum = (lock, picks) => terms(lock, picks).map(plain).join(' + ');
export const label = it => 'Pour the '+spoken(it)+' flask';
export function spilled(lock, picks) {
  const v = level(lock, picks);
  return sum(lock, picks)+' = '+tell(lock, v)+'. That’s '+tell(lock, v - lock.target.v)+' over the line!';
}
export function short(lock, picks) {
  const v = level(lock, picks);
  return (picks.length + (lock.start.v ? 1 : 0) > 1 ? sum(lock, picks)+' = '+tell(lock, v) : 'The lock holds '+tell(lock, v))+'. The line is '+tell(lock, lock.target.v - v)+' higher.';
}
const list = words => words.length < 2 ? words.join('') : words.slice(0, -1).join(', ')+' and '+words.at(-1);
// Everything in the lock, in one size of piece.
export function tip(lock) {
  const all = [lock.target, ...(lock.start.v ? [lock.start] : []), ...lock.items], {kind} = lock;
  let lead, say;
  if (kind === 'percent' || kind === 'mix') {lead = 'As percents'; say = v => v * 100 / ONE+'%';}
  else {
    const d = kind === 'decimal' ? (all.every(it => it.v % (ONE / 10) === 0) ? 10 : all.every(it => it.v % (ONE / 100) === 0) ? 100 : 1000) : all.map(it => lowest(it.v)).reduce(lcm);
    lead = 'In '+named(d, 2); say = v => String(v * d / ONE);
  }
  return lead+', '+(lock.start.v ? 'the lock starts with '+say(lock.start.v)+', ' : '')+'the flasks are '+list(lock.items.map(it => say(it.v)))+', and the line is at '+say(lock.target.v)+'.';
}
