// The Scarab Falls, a district of the Sleeping City: the math, with no drawing. A machine has a gap in its equation and
// wind-up scarabs march toward it, each with a number on its shell. Only the right one may get in.
export {coach, passed, bounced, landed} from './wind-engine.mjs';

export const WAVES = 5, STEPS = 6;
export const CHANNELS = [
  {name:'First Splash', kind:'times', need:1, intro:'One scarab carries the missing number. Spray the wrong ones back up the falls and let the right one in!'},
  {name:'The Sharing Stair', kind:'share', need:1, intro:'Dividing now. Turn it around if you’re stuck: 42 ÷ 6 = 7 because 7 × 6 = 42.'},
  {name:'Both Sides', kind:'both', need:1, intro:'The equals sign is a balance. Both sides have to come to the same number.'},
  {name:'Parts and Pieces', kind:'part', need:1, intro:'Parts of a number. If half of it is 9, the whole number is 18.'},
  {name:'Twin Scarabs', kind:'twin', need:2, intro:'Two gaps! Leave the two scarabs that work together, and spray the rest.'}
];
// Seconds for a scarab to march all the way down. In Calm they stop on the last step and wait.
export const SPEEDS = {calm:0, brisk:21, storm:12};
export const march = (speed, wave, step) => {const base = SPEEDS[speed] || 0; return base && base * (wave.need > 1 ? 1.45 : 1) * (step >= 3 ? 1.25 : 1);};

const int = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1)), pick = (r, list) => list[Math.floor(r() * list.length)];
export function shuffle(r, list) {const out = [...list]; for (let i = out.length - 1; i > 0; i--) {const j = Math.floor(r() * (i + 1)); [out[i], out[j]] = [out[j], out[i]];} return out;}
export const tidy = n => Math.round(n * 1e6) / 1e6;
export const fmt = n => {const [whole, part] = String(Math.abs(tidy(n))).split('.'); return (n < 0 ? '−' : '')+whole.replace(/\B(?=(\d{3})+$)/g, ',')+(part ? '.'+part : '');};
export const HOLE = '▢';

// An equation is a list of words with HOLE where the scarabs go. `ways` explains it once the gap is known.
const eq = (words, answer, slips, how) => ({words:words.map(w => typeof w === 'number' ? fmt(w) : w), answer:[].concat(answer).map(tidy), slips:slips.map(tidy), how});
const times = (r, a, b) => r() < .5 ? eq([a, '×', HOLE, '=', a * b], b, [a * b - a, a * b, b + 1, b - 1, a, b + 2, b + 10], fmt(a * b)+' ÷ '+fmt(a)+' = '+fmt(b)) :
  eq([HOLE, '×', a, '=', a * b], b, [a * b - a, a * b, b + 1, b - 1, a, b - 2, b + 10], fmt(a * b)+' ÷ '+fmt(a)+' = '+fmt(b));
const share = (r, d, q) => r() < .5 ? eq([d * q, '÷', HOLE, '=', q], d, [d * q - q, d * q, d + 1, d - 1, q, d + 2], fmt(d * q)+' ÷ '+fmt(q)+' = '+fmt(d)) :
  eq([HOLE, '÷', d, '=', q], d * q, [q + d, q, Math.abs(q - d), d * q + d, d * q - d, d * q + q, d * (q + 2)], fmt(q)+' × '+fmt(d)+' = '+fmt(d * q));
const PART = {
  half:['½ of', .5, 'Half of it is', 2], quarter:['¼ of', .25, 'A quarter of it is', 4], third:['⅓ of', 1 / 3, 'A third of it is', 3], fifth:['⅕ of', .2, 'A fifth of it is', 5],
  threeq:['¾ of', .75, '', 4, 3], twothird:['⅔ of', 2 / 3, '', 3, 2], twofifth:['⅖ of', .4, '', 5, 2], threefifth:['⅗ of', .6, '', 5, 3]
};
// "¾ of ▢ = 18": one part is 18 ÷ 3 = 6, so four parts are 24.
function portion(r, name, n) {
  const [words, , , under, over = 1] = PART[name], whole = under * n, part = over * n;
  return eq([words, HOLE, '=', part], whole, [part / under, part + under, part * under + under, part * over, whole - n, whole + n, part * 2 === whole ? part * 3 : part * 2],
    over === 1 ? fmt(part)+' × '+under+' = '+fmt(whole) : 'One part is '+fmt(part)+' ÷ '+over+' = '+fmt(n)+', and '+under+' parts make '+fmt(whole));
}
const percentOf = (p, whole) => eq([fmt(p)+'% of', HOLE, '=', p * whole / 100], whole, [p * whole / 100 * p / 100, p * whole / 100 + p, whole / 2, whole * 2, whole + 10, whole - 10, p, p * whole / 10],
  p === 100 ? '' : p > 100 ? fmt(p)+'% is '+fmt(p / 100)+' times as much, and '+fmt(p * whole / 100)+' ÷ '+fmt(p / 100)+' = '+fmt(whole) : 100 % p === 0 ? fmt(p)+'% is 1 part out of '+(100 / p)+', and '+fmt(p * whole / 100)+' × '+(100 / p)+' = '+fmt(whole) : '10% is '+fmt(whole / 10)+', so 100% is '+fmt(whole));
const whichPercent = (p, whole) => {const part = p * whole / 100; return eq([HOLE+'% of', whole, '=', part], p, [part, whole - part, 100 - p, p + 10, p - 5, p * 2, p / 2], 'As a part of 100, '+fmt(part)+' out of '+fmt(whole)+' is '+fmt(p)+'%');};

const MAKE = {
  times:[
    r => times(r, int(r, 3, 9), int(r, 3, 9)),
    r => times(r, int(r, 4, 12), int(r, 4, 12)),
    r => times(r, int(r, 3, 9), int(r, 12, 19)),
    r => times(r, int(r, 2, 9) * 10, int(r, 2, 9) * pick(r, [1, 10])),
    r => times(r, pick(r, [11, 12, 15, 20, 25, 30]), int(r, 11, 32)),
    r => {const a = int(r, 3, 9), b = int(r, 2, 9) / 10; return r() < .5 ? times(r, a, b) : times(r, b, a * 10);}
  ],
  share:[
    r => share(r, int(r, 2, 9), int(r, 3, 9)),
    r => share(r, int(r, 4, 12), int(r, 4, 12)),
    r => share(r, int(r, 3, 9), int(r, 12, 19)),
    r => share(r, int(r, 2, 9) * 10, int(r, 3, 12)),
    r => share(r, int(r, 11, 25), int(r, 11, 25)),
    r => {const d = int(r, 2, 9) / 10, q = int(r, 3, 12); return share(r, d, q);}
  ],
  both:[
    r => both(r, 2, 9, 12), r => r() < .5 ? both(r, 3, 12, 24) : plusSide(r, 3, 9),
    r => r() < .5 ? shareSide(r, 3, 9) : plusSide(r, 6, 12), r => r() < .5 ? both(r, 6, 20, 40) : minusSide(r, 6, 12),
    r => r() < .5 ? bracket(r, 3, 9) : minusSide(r, 9, 15), r => r() < .5 ? bracket(r, 6, 15) : both(r, 12, 36, 60)
  ],
  part:[
    r => portion(r, pick(r, ['half', 'half', 'quarter', 'third']), int(r, 3, 12)),
    r => r() < .5 ? portion(r, pick(r, ['third', 'fifth', 'quarter']), int(r, 4, 15)) : percentOf(pick(r, [50, 25, 10]), int(r, 2, 12) * 20),
    r => portion(r, pick(r, ['threeq', 'twothird', 'twofifth', 'threefifth']), int(r, 3, 12)),
    r => r() < .4 ? portion(r, pick(r, ['threeq', 'twothird', 'threefifth']), int(r, 8, 20)) : percentOf(pick(r, [20, 25, 5, 75, 30]), int(r, 2, 15) * 20),
    r => whichPercent(pick(r, [10, 20, 25, 30, 40, 60, 75, 80]), int(r, 2, 12) * 20),
    r => r() < .5 ? percentOf(pick(r, [150, 125, 120, 200]), int(r, 2, 12) * 20) : whichPercent(pick(r, [5, 15, 35, 45, 12.5, 150]), int(r, 2, 10) * 40)
  ],
  twin:[
    r => twin(r, int(r, 2, 8), int(r, 3, 9)), r => twin(r, int(r, 3, 9), int(r, 5, 12)), r => twin(r, int(r, 3, 12), int(r, 6, 12)),
    r => twin(r, int(r, 2, 9), int(r, 3, 12), 'sum'), r => twin(r, int(r, 3, 9), int(r, 6, 15), 'less'), r => twin(r, int(r, 2, 9), -int(r, 2, 9), 'sum')
  ]
};
// 6 × 4 = ▢ × 3
function both(r, lo, hi, most) {
  for (let n = 0; n < 400; n++) {
    const a = int(r, lo, hi), b = int(r, 2, Math.min(hi, 12)), t = a * b, d = int(r, 2, Math.min(hi, 12)), x = t / d;
    if (!Number.isInteger(x) || x < 2 || x > most || d === a || d === b || a === b) continue;
    const right = r() < .5 ? [HOLE, '×', d] : [d, '×', HOLE];
    return eq([a, '×', b, '=', ...right], x, [a, b, t, t - d, x + 1, x - 1, a + b - d, x * 2], 'The left side is '+fmt(t)+', and '+fmt(t)+' ÷ '+fmt(d)+' = '+fmt(x));
  }
  return both(r, 2, 9, 12);
}
// 6 × 4 = ▢ + 9
function plusSide(r, lo, hi) {const a = int(r, lo, hi), b = int(r, lo, hi), t = a * b, d = int(r, 2, t - 3), x = t - d; return eq([a, '×', b, '=', HOLE, '+', d], x, [t, t + d, x + 10, x - 1, x + 1, d, Math.abs(a + b - d)], 'The left side is '+fmt(t)+', and '+fmt(t)+' − '+fmt(d)+' = '+fmt(x));}
// 6 × 4 = 30 − ▢
function minusSide(r, lo, hi) {const a = int(r, lo, hi), b = int(r, 3, 9), t = a * b, x = int(r, 3, 30), d = t + x; return eq([a, '×', b, '=', d, '−', HOLE], x, [d, t, t + d, x + 10, x + 1, x - 1, Math.abs(d - a - b)], 'The left side is '+fmt(t)+', and '+fmt(d)+' − '+fmt(t)+' = '+fmt(x));}
// 48 ÷ 6 = ▢ × 2
function shareSide(r, lo, hi) {const d = pick(r, [2, 2, 3, 4]), x = int(r, 2, hi), q = d * x, b = int(r, lo, hi); return eq([q * b, '÷', b, '=', HOLE, '×', d], x, [q, b, q * b / d === x ? x + 3 : q * b / d, x + 1, x - 1, q - d, x + 2], 'The left side is '+fmt(q)+', and '+fmt(q)+' ÷ '+fmt(d)+' = '+fmt(x));}
// 4 × (▢ + 3) = 40
function bracket(r, lo, hi) {const a = int(r, 2, 9), s = int(r, lo + 2, hi + 4), c = int(r, 2, s - 2), x = s - c; return eq([a, '× (', HOLE, '+', c, ') =', a * s], x, [s, a * s / a - c + 1, x - 1, a * s - c, Math.abs(Math.round((a * s - c) / a)), s + c, x + 2], fmt(a * s)+' ÷ '+fmt(a)+' = '+fmt(s)+' inside the brackets, and '+fmt(s)+' − '+fmt(c)+' = '+fmt(x));}
// ▢ × ▢ = 48, and later a second clue about the same two numbers.
function twin(r, a, b, clue = '') {
  const q = eq([HOLE, '×', HOLE, '=', a * b], [a, b], [], '');
  if (clue === 'sum') q.clue = ['and they add up to', fmt(a + b)]; else if (clue === 'less') {q.clue = ['and one is', fmt(Math.abs(a - b)), 'more than the other'];}
  q.clueKind = clue; q.how = fmt(a)+' × '+(b < 0 ? '('+fmt(b)+')' : fmt(b))+' = '+fmt(a * b); return q;
}
// True if these two numbers fill both gaps and fit the clue.
export function fits(wave, values) {
  if (wave.need === 1) return values.length === 1 && values[0] === wave.answer[0];
  const [a, b] = wave.answer, [x, y] = values;
  return values.length === 2 && tidy(x * y) === tidy(a * b) && (wave.clueKind === 'sum' ? tidy(x + y) === tidy(a + b) : wave.clueKind === 'less' ? Math.abs(x - y) === Math.abs(a - b) : true);
}

export function makeWave(r, channel, step, before = []) {
  for (let tries = 0; tries < 3000; tries++) {
    const q = MAKE[channel.kind][step](r), need = channel.need, wave = {...q, need, kind:channel.kind, text:q.words.join(' ')};
    if (before.some(b => b.text === wave.text || (need === 1 && b.answer[0] === wave.answer[0] && tries < 200))) continue;
    if (need === 1) {
      const x = wave.answer[0], small = Math.max(Math.abs(x) * .06, x % 1 ? .1 : 1), neat = n => Number.isInteger(tidy(n * (x % 1 ? 100 : wave.words.some(w => w.includes('.')) ? 10 : 1)));
      const pool = [...shuffle(r, wave.slips), ...shuffle(r, [x + 2 * small, x - 2 * small, x + 3 * small, x + 5 * small, x * 2, x + 10, x + 4 * small].map(n => x % 1 ? tidy(n) : Math.round(n)))], wrong = [];
      for (const n of pool) {
        if (wrong.length === 3) break;
        if (!(n > 0) || n > Math.max(20, x * 14) || !neat(n) || String(tidy(n)).length > 6 || tidy(n) === x || wrong.includes(tidy(n))) continue;
        wrong.push(tidy(n));
      }
      if (wrong.length < 3) continue;
      return {...wave, items:shuffle(r, [x, ...wrong])};
    }
    // Twins: every other pair of scarabs has to be wrong, and each extra number is a factor or looks like one.
    const [a, b] = wave.answer, product = a * b; if (a === b || Math.abs(a) < 2 || Math.abs(b) < 2) continue;
    const near = []; for (let f = 2; f <= Math.max(12, Math.abs(a), Math.abs(b)); f++) {if (product % f === 0) near.push(f, f); near.push(f);}
    if (b < 0) near.push(-a, -b, -a, -b, -a, ...[2, 3, 4, 5, 6, 8, 9].map(n => -n));
    const items = [a, b];
    for (const n of shuffle(r, near)) {
      if (items.length === 5) break;
      if (items.includes(n) || items.some(m => fits(wave, [m, n]))) continue;
      items.push(n);
    }
    // Without a clue, one of the extras has to divide the product, or looking at one scarab at a time is enough.
    // A lone negative scarab would give itself away.
    if (b < 0 && items.filter(n => n < 0).length < 2) continue;
    if (items.length < 5 || !items.slice(2).some(n => product % n === 0)) continue;
    return {...wave, items:shuffle(r, items)};
  }
  throw new Error('No wave fits');
}
export const right = (wave, i) => wave.answer.includes(wave.items[i]);

// ---------- Words ----------
// What the equation says with these numbers in its gaps.
export function filled(wave, values) {let n = 0; return wave.words.map(w => w.replace(HOLE, () => {const v = values[n++]; return v === undefined ? HOLE : v < 0 ? '('+fmt(v)+')' : fmt(v);})).join(' ').replace(/\( /g, '(').replace(/ \)/g, ')');}
const num = s => Number(s.replace(/,/g, '').replace('−', '-').replace(/[()]/g, ''));
const PARTS = {'½':1 / 2, '¼':1 / 4, '⅓':1 / 3, '⅕':1 / 5, '¾':3 / 4, '⅔':2 / 3, '⅖':2 / 5, '⅗':3 / 5};
// Works out one side of a filled equation. Only the shapes above ever reach it.
export function work(side) {
  let m;
  if ((m = /^([½¼⅓⅕¾⅔⅖⅗]) of (.+)$/.exec(side))) return tidy(PARTS[m[1]] * num(m[2]));
  if ((m = /^(.+)% of (.+)$/.exec(side))) return tidy(num(m[1]) * num(m[2]) / 100);
  if ((m = /^(\S+) × \((\S+) \+ (\S+)\)$/.exec(side))) return tidy(num(m[1]) * (num(m[2]) + num(m[3])));
  const w = side.split(' '); let v = num(w[0]);
  for (let i = 1; i < w.length; i += 2) {const n = num(w[i + 1]); v = {'+':v + n, '−':v - n, '×':v * n, '÷':v / n}[w[i]];}
  return tidy(v);
}
const short = n => {const t = Math.round(n * 100) / 100; return (t === tidy(n) ? '' : 'about ')+fmt(t);};
// Why a number doesn't belong in the gap.
export function wrong(wave, value) {
  if (wave.need > 1) {
    const product = wave.answer[0] * wave.answer[1], other = product / value;
    return !Number.isInteger(other) ? fmt(value)+' doesn’t divide evenly into '+fmt(product)+'.' : wave.clueKind === 'sum' ? fmt(value)+' needs '+fmt(other)+' to make '+fmt(product)+', but '+fmt(value)+' and '+fmt(other)+' add up to '+fmt(value + other)+'.' :
      wave.clueKind === 'less' ? fmt(value)+' needs '+fmt(other)+' to make '+fmt(product)+', but those are '+fmt(Math.abs(value - other))+' apart.' : other === value ? fmt(value)+' would need another '+fmt(value)+', and there’s only one here.' : fmt(value)+' would need '+fmt(other)+', and no scarab here has that.';
  }
  const [left, side] = filled(wave, [value]).split(' = '), l = work(left), s = work(side), gapLeft = wave.words.indexOf('=') > wave.words.findIndex(w => w.includes(HOLE)) || wave.words.some(w => w.includes(') ='));
  return gapLeft ? left+' is '+short(l)+', not '+fmt(s)+'.' : side.split(' ').length === 1 ? left+' is '+short(l)+', not '+fmt(s)+'.' : side+' is '+short(s)+', but the other side is '+fmt(l)+'.';
}
export const solved = wave => filled(wave, wave.answer);
export function tip(wave) {
  if (wave.need > 1) return 'Pick a scarab and ask what it needs to make '+fmt(wave.answer[0] * wave.answer[1])+'. Is that number here too?'+(wave.clueKind ? ' Then check the second clue.' : '');
  return wave.how+'.';
}
export const spoken = text => text.replace(/▢/g, 'blank').replace(/÷/g, 'divided by').replace(/×/g, 'times').replace(/−/g, 'minus ').replace(/%/g, ' percent').replace(/½/g, 'one half').replace(/¼/g, 'one quarter').replace(/⅓/g, 'one third').replace(/⅕/g, 'one fifth').replace(/¾/g, 'three quarters').replace(/⅔/g, 'two thirds').replace(/⅖/g, 'two fifths').replace(/⅗/g, 'three fifths');
