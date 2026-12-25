// Windrider Pass, the first of the Cloud Isles: the math, with no drawing. The airship's height is a number, the
// cloud tops are 0, and every ring hangs at a target height. Riding a gust adds its number to the height. Cutting
// cargo takes its number away: a −4 storm stone pulls the ship down 4, so without it the ship rises 4.
// Heights are whole numbers of tenths, so 2.5 is 25 and sums never pick up rounding errors.

export const GATES = 5;
// How hard the numbers are. `max` is the highest and lowest height, `reach` the biggest single move, `unit` the
// smallest part of a number, and `gap` how far apart two landing spots must be to tell a miss from a hit.
export const STEPS = [
  {max:60, reach:70, least:20, unit:10, gap:10, gusts:3},
  {max:100, reach:120, least:20, unit:10, gap:10, gusts:3},
  {max:150, reach:190, least:30, unit:10, gap:10, gusts:4},
  {max:200, reach:270, least:40, unit:10, gap:10, gusts:4},
  {max:100, reach:140, least:15, unit:5, gap:5, gusts:4},
  {max:100, reach:150, least:12, unit:1, gap:3, gusts:4}
];
// The five flights. `path` says where each ring hangs (above or below the clouds) or, for cargo, which way to go.
export const FLIGHTS = [
  {name:'First Light', kind:'gust', need:1, start:30, path:['above', 'below', 'below', 'above', 'below'], sky:'dawn',
    intro:'The ring is ahead. Which gust carries the ship to its height? Each gust adds its number to yours.'},
  {name:'Under the Clouds', kind:'gust', need:1, start:-30, path:['below', 'below', 'above', 'below', 'below'], sky:'dusk',
    intro:'Below the cloud tops, heights are negative. The lower you go, the smaller the number.'},
  {name:'Twin Gusts', kind:'gust', need:2, start:20, path:['below', 'above', 'below', 'above', 'below'], sky:'noon',
    intro:'One gust won’t reach the ring now. Ride two, one after the other.'},
  {name:'Storm Stones', kind:'cargo', need:1, start:-40, path:['up', 'up', 'down', 'up', 'up'], sky:'violet',
    intro:'Storm stones pull the ship down and balloons hold it up. Cut one loose to change your height.'},
  {name:'The Eye of the Storm', kind:'mix', need:2, start:10, path:['below', 'above', 'below', 'above', 'below'], sky:'storm', fog:true,
    intro:'Gusts and cargo together, and fog on the height scale. Use two of them to reach the ring.'}
];
export const SPEEDS = {calm:0, brisk:26, storm:14};
// Seconds before the storm front reaches the ship; 0 means it never comes.
export function patience(speed, gate, step) {
  const base = SPEEDS[speed] || 0;
  return base && base + (gate.need - 1) * base * .45 + (step >= 3 ? base * .2 : 0);
}

const pick = (r, list) => list[Math.floor(r() * list.length)];
function shuffle(r, list) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {const j = Math.floor(r() * (i + 1)); [out[i], out[j]] = [out[j], out[i]];}
  return out;
}
const sign = n => n < 0 ? -1 : 1;
// Every order of `need` different items out of n (order doesn't change where the ship ends up).
function sets(n, need) {
  if (need === 1) return Array.from({length:n}, (_, i) => [i]);
  const out = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) out.push([i, j]);
  return out;
}
export const land = (gate, picks) => picks.reduce((h, i) => h + gate.items[i].move, gate.start);
export const solutions = gate => sets(gate.items.length, gate.need).filter(p => land(gate, p) === gate.target);

// A gust adds its number. Cargo takes its number away, so it moves the ship the opposite way.
const gust = move => ({kind:'gust', value:move, move});
const cargo = move => ({kind:move > 0 ? 'stone' : 'balloon', value:-move, move});

function randomHeight(r, S, where) {
  const n = Math.floor(S.max / S.unit), k = 1 + Math.floor(r() * n);
  return (where === 'below' ? -k : where === 'above' ? k : (r() < .5 ? -k : k)) * S.unit;
}
const fractional = (S, v) => S.unit === 10 || v % 10 !== 0;

// Wrong choices come from real mistakes first: the sign flipped, zero forgotten, or the target read as the move.
// Near misses fill the rest. Each one keeps the ship on the scale and lands somewhere different.
function decoys(r, S, start, move, count, ok) {
  const target = start + move, near = [];
  for (let k = 1; k <= 6; k++) near.push(move + k * S.gap, move - k * S.gap);
  const slips = shuffle(r, [sign(move) * Math.abs(Math.abs(target) - Math.abs(start)), sign(move) * (Math.abs(target) + Math.abs(start)), target, -target]);
  const list = [-move, ...slips, ...shuffle(r, near.slice(0, 6)), ...near.slice(6)], out = [];
  for (const d of list) {
    if (out.length === count) break;
    const h = start + d;
    if (!d || Math.abs(h) > S.max || Math.abs(d) > S.reach || d % S.unit) continue;
    if ([move, ...out].some(m => Math.abs(m - d) < S.gap)) continue;
    if (ok && !ok(d, out)) continue;
    out.push(d);
  }
  return out.length === count ? out : null;
}
function single(r, S, kind, start, where) {
  let target;
  if (kind === 'cargo') {
    const up = where === 'up', room = up ? S.max - start : S.max + start;
    const most = Math.floor(Math.min(room, S.reach) / S.unit), least = Math.ceil(S.least / S.unit);
    if (most < least) return null;
    target = start + (up ? 1 : -1) * (least + Math.floor(r() * (most - least + 1))) * S.unit;
  } else target = randomHeight(r, S, where);
  const move = target - start;
  if (Math.abs(move) < S.least || Math.abs(move) > S.reach || !fractional(S, move)) return null;
  const wrong = decoys(r, S, start, move, S.gusts - 1);
  if (!wrong) return null;
  // Cargo always offers both a stone and a balloon.
  const moves = [move, ...wrong];
  if (kind === 'cargo' && new Set(moves.map(sign)).size < 2) return null;
  return {start, target, need:1, items:shuffle(r, moves).map(kind === 'cargo' ? cargo : gust)};
}
function double(r, S, kind, start, where) {
  const target = randomHeight(r, S, where), least = Math.ceil(S.least / 2 / S.unit), most = Math.floor(Math.min(S.reach, S.max * 1.2) / S.unit);
  if (Math.abs(target - start) < S.least / 2) return null;
  const items = [], total = 4;
  for (let tries = 0; items.length < total && tries < 60; tries++) {
    let m = (least + Math.floor(r() * (most - least + 1))) * S.unit * (r() < .5 ? -1 : 1);
    if (items.length === 1) m = target - start - items[0].move;
    if (!m || Math.abs(m) > S.reach || Math.abs(m) < S.unit || Math.abs(start + m) > S.max || !fractional(S, m)) {if (items.length === 1) return null; continue;}
    if (items.some(it => Math.abs(it.move - m) < S.gap) || start + m === target) {if (items.length === 1) return null; continue;}
    items.push(kind === 'mix' && items.length % 2 === 0 ? cargo(m) : gust(m));
  }
  if (items.length < total) return null;
  const gate = {start, target, need:2, items:shuffle(r, items)};
  const ends = sets(total, 2).map(p => land(gate, p));
  if (ends.some(h => Math.abs(h) > S.max)) return null;
  // One way through, and every other pair misses by enough to see.
  if (ends.filter(h => h === target).length !== 1 || ends.some(h => h !== target && Math.abs(h - target) < S.gap)) return null;
  if (items.some(it => Math.abs(start + it.move - target) < S.gap)) return null;
  // Not all the same direction, so the signs matter.
  if (new Set(items.map(it => sign(it.move))).size < 2) return null;
  return gate;
}
// The next ring. The ship carries on from the height it reached, moved to the nearest one that fits this step.
export function makeGate(r, flight, index, from, step) {
  const S = STEPS[step], where = flight.path[index % flight.path.length];
  const snap = v => Math.max(-S.max, Math.min(S.max, Math.round(v / S.unit) * S.unit)) || 0;
  let start = snap(from ?? flight.start);
  const other = {up:'down', down:'up', above:'below', below:'above'};
  for (let tries = 0; tries < 3000; tries++) {
    // Rarely, the ship is somewhere with no good ring in that direction: go the other way, then drift.
    const way = tries > 1200 ? other[where] : where;
    if (tries > 2000 && tries % 50 === 0) start = snap(randomHeight(r, S, 'any') / 2);
    const gate = flight.need === 1 ? single(r, S, flight.kind, start, way) : double(r, S, flight.kind, start, way);
    if (gate) return {...gate, max:S.max, unit:S.unit, kind:flight.kind, fog:Boolean(flight.fog)};
  }
  throw new Error('No ring fits');
}

// ---------- Words and numbers ----------
export function num(v) {
  const a = Math.abs(v);
  return (v < 0 ? '−' : '')+(a % 10 ? (a / 10).toFixed(1) : a / 10);
}
export const signed = v => v > 0 ? '+'+num(v) : num(v);
export const spoken = v => (v < 0 ? 'negative ' : '')+num(Math.abs(v));
const wrap = v => v < 0 ? '('+num(v)+')' : num(v);
export const term = it => (it.kind === 'gust' ? ' + ' : ' − ')+wrap(it.value);
// "3 + (−8)" for the picks so far.
export const sum = (gate, picks) => num(gate.start)+picks.map(i => term(gate.items[i])).join('');
export function label(it) {
  if (it.kind === 'gust') return 'Gust '+(it.value < 0 ? '' : 'plus ')+spoken(it.value);
  return it.kind === 'stone' ? 'Cut the '+spoken(it.value)+' storm stone' : 'Cut the plus '+spoken(it.value)+' balloon';
}
const howFar = n => num(Math.abs(n));
// After a bounce: where the ship went, and which way the ring is from there.
export function missed(gate, picks) {
  const h = land(gate, picks), off = gate.target - h;
  return sum(gate, picks)+' = '+num(h)+'. The ring is at '+num(gate.target)+', '+howFar(off)+' '+(off > 0 ? 'higher' : 'lower')+'.';
}
export function tip(gate) {
  const {start:a, target:g} = gate, way = g > a ? 'up' : 'down', all = howFar(g - a);
  const route = a && g && sign(a) !== sign(g)
    ? 'From '+num(a)+' to 0 is '+howFar(a)+' '+way+', then 0 to '+num(g)+' is '+howFar(g)+' more: '+all+' '+way+' in all.'
    : 'From '+num(a)+' to '+num(g)+' is '+all+' '+way+'.';
  if (gate.kind === 'cargo') return route+(way === 'up' ? ' Losing a stone lifts the ship.' : ' Losing a balloon lowers the ship.');
  if (gate.kind === 'mix') return route+' Losing a stone lifts the ship, and losing a balloon lowers it.';
  return route+(gate.need === 2 ? ' Which two gusts add up to that?' : '');
}

// ---------- Keeping the math at the right level ----------
// Three rings in a row with no bounce step the numbers up. Two bounces without a clean ring between step them down.
export function coach(saved) {
  const step = Number.isInteger(saved?.step) && saved.step >= 0 && saved.step < STEPS.length ? saved.step : 0;
  return {step, clean:0, slips:0, flown:Boolean(saved?.flown)};
}
export function passed(c, clean) {
  if (!clean) return 0;
  c.clean++; c.slips = 0;
  if (c.clean < 3 || c.step === STEPS.length - 1) return 0;
  c.clean = 0; c.step++;
  return 1;
}
export function bounced(c) {
  c.clean = 0; c.slips++;
  if (c.slips < 2 || !c.step) return 0;
  c.slips = 0; c.step--;
  return -1;
}
// A perfect first flight skips one more step, so older players aren't held back.
export function landed(c, perfect) {
  const first = !c.flown;
  c.flown = true;
  if (!first || !perfect || c.step === STEPS.length - 1) return 0;
  c.step++; c.clean = 0;
  return 1;
}
