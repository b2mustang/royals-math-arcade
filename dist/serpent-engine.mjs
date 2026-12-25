// Serpent Bay, the third of the Cloud Isles: the math, with no drawing. Every pumpkin carries a problem like 4.9 × 6,
// and a hungry serpent hides at the answer on a number line with only a few numbers marked. A good estimate is close
// enough to feed it, and an exact answer always is.
export {coach, passed, bounced, landed} from './wind-engine.mjs';

export const THROWS = 5, STEPS = 6, FED = 4;
export const COVES = [
  {name:'Rounding Reef', kind:'sum', sky:'noon', intro:'Round the numbers first, then add or subtract. Where is the answer? Throw the pumpkin there!'},
  {name:'Times Tide', kind:'times', sky:'dawn', intro:'Round to a number that’s easy to multiply. The serpent hides at the real answer, so close is good enough.'},
  {name:'Sharing Sands', kind:'share', sky:'dusk', intro:'Look for a nearby number that divides evenly. 62 ÷ 3 is close to 60 ÷ 3.'},
  {name:'Decimal Deep', kind:'decimal', sky:'violet', intro:'Decimals hide easy numbers. 4.9 is almost 5, and 0.48 is almost half.'},
  {name:'Percent Point', kind:'percent', sky:'storm', intro:'Swap the percent for a friendly one. 48% is almost half!'}
];
export const SERPENTS = ['Ripple', 'Bubbles', 'Coral', 'Noodle', 'Old Barnacle'];
export const SPEEDS = {calm:0, brisk:24, storm:13};
export function patience(speed, shot, step) {const base = SPEEDS[speed] || 0; return base && base * (1 + (step >= 3 ? .25 : 0));}
// How big the serpent is: how far from the answer a pumpkin can land and still be caught, as a part of the shore.
export const REACH = [.085, .078, .07, .062, .056, .05];
// How many equal pieces the numbered marks make.
const MARKS = [5, 4, 4, 2, 2, 1];
const SPANS = [10, 20, 40, 50, 80, 100, 200, 400, 500, 800, 1000, 2000, 4000, 5000, 8000, 10000, 20000];

const int = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1)), pick = (r, list) => list[Math.floor(r() * list.length)];
const off = (r, most, unit = 1) => (r() < .5 ? -1 : 1) * int(r, 1, most) * unit;
const tidy = n => Math.round(n * 1e6) / 1e6;
export const fmt = n => {
  const [whole, part] = String(Math.abs(tidy(n))).split('.');
  return (n < 0 ? '−' : '')+whole.replace(/\B(?=(\d{3})+$)/g, ',')+(part ? '.'+part : '');
};
// To one figure for small numbers, or the nearest ten, hundred or thousand for bigger ones.
const lead = n => {const size = 10 ** Math.floor(Math.log10(n)); return tidy(Math.round(n / size) * size);};

// A problem: what it says, its real answer, and an easy version of it. `swaps` are the numbers that were made easy.
const plus = (terms, easy, signs) => ({
  text:terms.map((n, i) => (i ? (signs[i] < 0 ? ' − ' : ' + ') : '')+fmt(n)).join(''), value:tidy(terms.reduce((s, n, i) => s + n * (signs[i] || 1), 0)),
  easy:easy.map((n, i) => (i ? (signs[i] < 0 ? ' − ' : ' + ') : '')+fmt(n)).join(''), guess:tidy(easy.reduce((s, n, i) => s + n * (signs[i] || 1), 0)), swaps:terms.map((n, i) => [n, easy[i]]), numbers:terms});
const times = (a, b, x, y) => ({text:fmt(a)+' × '+fmt(b), value:tidy(a * b), easy:fmt(x)+' × '+fmt(y), guess:tidy(x * y), swaps:[[a, x], [b, y]], numbers:[a, b]});
const share = (a, b, x, y) => ({text:fmt(a)+' ÷ '+fmt(b), value:a / b, easy:fmt(x)+' ÷ '+fmt(y), guess:tidy(x / y), swaps:[[a, x], [b, y]], numbers:[a, b]});
const PARTS = {10:'a tenth', 20:'a fifth', 25:'a quarter', 33.3:'a third', 50:'half', 75:'three quarters', 150:'one and a half times', 125:'one and a quarter times'};
const percent = (p, w, q, easy, part = q / 100) => ({text:fmt(p)+'% of '+fmt(w), value:tidy(p * w / 100), easy:(PARTS[q] ? PARTS[q]+(q > 100 ? ' ' : ' of ') : fmt(q)+'% of ')+fmt(easy), guess:tidy(easy * part), swaps:[[p, q, '%'], [w, easy]], numbers:[p, w], named:PARTS[q]});

const MAKE = {
  sum:[
    r => {const x = int(r, 2, 6) * 10, y = int(r, 2, 6) * 10; return plus([x + off(r, 2), y + off(r, 2)], [x, y], [1, 1]);},
    r => {const minus = r() < .5, a = int(r, 32, 98), b = int(r, 13, 69), s = [1, minus ? -1 : 1]; return plus([a, b], [Math.round(a / 10) * 10, Math.round(b / 10) * 10], s);},
    r => {const x = int(r, 2, 9) * 100, y = int(r, 1, 6) * 100; return plus([x + off(r, 14), y + off(r, 14)], [x, y], [1, r() < .5 ? -1 : 1]);},
    r => {const e = [int(r, 2, 6) * 10, int(r, 2, 6) * 10, int(r, 1, 5) * 10]; return plus(e.map(n => n + off(r, 3)), e, [1, 1, r() < .4 ? -1 : 1]);},
    r => {const a = int(r, 310, 980), b = int(r, 120, 690); return plus([a, b], [lead(a), lead(b)], [1, r() < .5 ? -1 : 1]);},
    r => {const a = int(r, 3100, 9800), b = int(r, 1100, 6900); return plus([a, b], [lead(a), lead(b)], [1, r() < .6 ? -1 : 1]);}
  ],
  times:[
    r => {const x = int(r, 2, 6) * 10, d = int(r, 3, 8); return times(x + off(r, 1), d, x, d);},
    r => {const d = int(r, 3, 9); if (r() < .5) {const n = int(r, 3, 9); return times(n + off(r, 1, .1), d, n, d);} const a = int(r, 23, 89); return times(a, d, Math.round(a / 10) * 10, d);},
    r => {const x = int(r, 2, 6) * 10, y = int(r, 2, 6) * 10; return times(x + off(r, 1), y + off(r, 1), x, y);},
    r => {const x = int(r, 2, 8) * 100, d = int(r, 3, 9); return times(x + off(r, 9), d, x, d);},
    r => {const a = int(r, 18, 93), b = int(r, 18, 73); return times(a, b, lead(a), lead(b));},
    r => {const x = int(r, 1, 5) * 100, b = int(r, 18, 63); return times(x + off(r, 9), b, x, lead(b));}
  ],
  share:[
    r => {const d = int(r, 2, 5), q = int(r, 2, 8) * 5, x = d * q; return share(x + off(r, 2), d, x, d);},
    r => {const d = int(r, 3, 9), q = int(r, 2, 9) * 10, x = d * q; return share(x + off(r, 5), d, x, d);},
    r => {const d = int(r, 6, 9), q = int(r, 3, 9) * 10, x = d * q; return share(x + off(r, 11), d, x, d);},
    r => {const y = int(r, 2, 5) * 10, q = int(r, 2, 9) * 10, x = y * q; return share(x + off(r, 15), y + off(r, 1), x, y);},
    r => {const y = int(r, 3, 8) * 10, q = int(r, 3, 9) * 10, x = y * q; return share(x + off(r, 60), y + off(r, 2), x, y);},
    r => {const y = int(r, 2, 6) * 100, q = int(r, 2, 9) * 10, x = y * q; return share(x + off(r, 300), y + off(r, 9), x, y);}
  ],
  decimal:[
    r => {const n = int(r, 3, 9), d = int(r, 3, 8), a = tidy(n + off(r, 1, .1)); if (r() < .45) {const m = int(r, 11, 28); return plus([a, tidy(m + off(r, 2, .1))], [n, m], [1, 1]);} return times(a, d, n, d);},
    r => {const n = int(r, 3, 9), m = int(r, 3, 9); return times(tidy(n + off(r, 2, .1)), tidy(m + off(r, 2, .1)), n, m);},
    r => {const f = pick(r, [.5, .5, .25, .2, .1]), w = int(r, 2, 9) * (f === .25 ? 20 : 10); return times(tidy(f + off(r, 1, f === .1 ? .01 : .02)), w, f, w);},
    r => {const y = int(r, 2, 6), q = int(r, 3, 12), x = y * q; return share(tidy(x + off(r, 4, .1)), tidy(y + off(r, 1, .1)), x, y);},
    r => {const f = pick(r, [.5, .5, .25]), w = int(r, 4, 24) * (f === .25 ? 4 : 2); return times(tidy(w + off(r, 6, .1)), tidy(f + off(r, 1, .01)), w, f);},
    r => {const f = pick(r, [.5, .25, .2]), w = int(r, 6, 24) * (f === .25 ? 1 : 2); return share(tidy(w + off(r, 4, .1)), tidy(f + off(r, 1, .01)), w, f);}
  ],
  percent:[
    r => {const q = pick(r, [50, 50, 25, 10]), w = int(r, 2, 9) * 20; return percent(q + off(r, 2), w, q, w);},
    r => {const q = pick(r, [50, 25, 75, 20]), w = int(r, 3, 10) * 20; return percent(q + off(r, 2), w + off(r, 2), q, w);},
    r => {if (r() < .5) {const w = int(r, 4, 30) * 3; return percent(pick(r, [32, 33, 34]), w + off(r, 1), 33.3, w, 1 / 3);} const w = int(r, 2, 9) * 100; return percent(pick(r, [9, 11, 21, 19]), w + off(r, 9), 0, w);},
    r => {const q = pick(r, [30, 40, 60, 70, 80, 90]), w = int(r, 1, 6) * 100; return percent(q + off(r, 2), w + off(r, 8), q, w);},
    r => {const q = pick(r, [5, 5, 20, 75]), w = int(r, 2, 9) * (q === 5 ? 100 : 40); return percent(tidy(q + off(r, 2, .1)), w + off(r, 5), q, w);},
    r => {const q = pick(r, [150, 125, 75, 5]), w = int(r, 2, 9) * (q === 5 ? 200 : 40); return percent(q + (q === 5 ? off(r, 2, .1) : off(r, 2)), w + off(r, 3), q, w);}
  ]
};
export function makeShot(r, cove, index, step, before = []) {
  // Serpents hide near the start, in the middle and at the far end equally often.
  const third = int(r, 0, 2);
  for (let tries = 0; tries < 5000; tries++) {
    let q = MAKE[cove.kind][step](r);
    if (q.swaps[0][1] === 0) {const p = q.numbers[0], w = q.swaps[1][1]; q = percent(p, q.numbers[1], Math.round(p / 10) * 10, w);}
    if (q.value <= 0 || q.guess <= 0 || q.swaps.every(([a, b]) => a === b)) continue;
    const pieces = MARKS[step], spans = SPANS.filter(s => q.value / s > .14 && q.value / s < .93 && q.guess < s && (pieces === 1 || /^(1|2|5|25)0*$/.test(String(s / pieces))) && (tries > 300 || Math.floor(q.value / s * 3) === third));
    if (!spans.length) continue;
    const span = pick(r, spans), reach = REACH[step] * span, away = n => Math.abs(n - q.value);
    // The easy version always feeds the serpent, with room to spare.
    if (away(q.guess) > reach * .72) continue;
    // Reading a number straight off the pumpkin never does. Neither does adding when it says to subtract, a decimal
    // point one place out, or taking a percent as the answer.
    const slips = [...q.numbers, ...q.swaps.map(s => s[1]), q.value * 10, q.value / 10];
    if (q.text.includes(' − ') || (q.numbers.length === 2 && q.text.includes(' + '))) slips.push(q.numbers[0] + q.numbers[1], Math.abs(q.numbers[0] - q.numbers[1]));
    if (slips.some(n => tidy(n) !== q.value && away(n) < reach * 1.15) || q.numbers.some(n => away(n) < reach * 1.15)) continue;
    // Shots in one cove go to different places.
    if (before.some(b => b.text === q.text || (before.at(-1) === b && Math.abs(b.value / b.span - q.value / span) < .12))) continue;
    const marks = Array.from({length:pieces + 1}, (_, i) => i * span / pieces);
    return {...q, span, reach, marks, ticks:pieces === 5 ? 10 : pieces === 4 ? 8 : pieces === 2 ? 4 : 2, name:SERPENTS[index]};
  }
  throw new Error('No shot fits');
}
// Where a pumpkin that lands `at` gets to: 'big' is right on the serpent's nose.
export function judge(shot, at) {const d = Math.abs(at - shot.value); return d > shot.reach ? 'miss' : d <= shot.reach * .4 ? 'big' : 'fed';}

// ---------- Words ----------
// Rounds to a size that can be seen on this shore.
export function near(shot, n) {const unit = 10 ** Math.floor(Math.log10(shot.span / 60)); return fmt(Math.round(n / unit) * unit);}
export const answer = shot => {const n = tidy(shot.value), short = Math.round(n * 100) / 100; return short === n ? fmt(n) : 'about '+fmt(Math.round(n * 10) / 10);};
export const spoken = text => text.replace(/÷/g, 'divided by').replace(/×/g, 'times').replace(/−/g, 'minus').replace(/\+/g, 'plus').replace(/%/g, ' percent');
const swapped = ([a, b, unit = '']) => fmt(a)+unit+' is about '+(unit && PARTS[b] ? PARTS[b].replace(/ times$/, '') : fmt(b)+unit+(unit && b === 5 ? ' (half of 10%)' : ''));
export function tip(shot) {
  const swaps = shot.swaps.filter(([a, b]) => a !== b).map(swapped), list = swaps.length > 2 ? swaps.slice(0, -1).join(', ')+' and '+swaps.at(-1) : swaps.join(' and ');
  return list[0].toUpperCase()+list.slice(1)+'. '+shot.easy[0].toUpperCase()+shot.easy.slice(1)+' '+(/ of | times /.test(shot.easy) ? 'is' : '=')+' '+fmt(shot.guess)+'.';
}
export function fed(shot, at) {
  const d = Math.abs(at - shot.value), far = near(shot, d);
  return shot.text+' is '+answer(shot)+'. '+(judge(shot, at) === 'big' ? 'Right on the nose!' : 'You were only about '+(far === '0' ? fmt(1) : far)+' away.');
}
export function missed(shot, at) {
  return shot.text+' is '+answer(shot)+'. The pumpkin landed near '+near(shot, at)+', about '+near(shot, Math.abs(at - shot.value))+' too '+(at > shot.value ? 'high' : 'low')+'.';
}
// Which marked numbers a spot is between, for screen readers.
export function between(shot, at) {
  const i = shot.marks.findIndex(m => m >= at - shot.span * .004), on = shot.marks.find(m => Math.abs(m - at) <= shot.span * .004);
  if (on !== undefined) return 'at '+fmt(on);
  const a = shot.marks[i - 1], b = shot.marks[i], u = (at - a) / (b - a);
  return (u < .2 ? 'just past '+fmt(a)+', toward '+fmt(b) : u > .8 ? 'just before '+fmt(b) : u > .45 && u < .55 ? 'halfway between '+fmt(a)+' and '+fmt(b) : u < .5 ? 'between '+fmt(a)+' and '+fmt(b)+', closer to '+fmt(a) : 'between '+fmt(a)+' and '+fmt(b)+', closer to '+fmt(b));
}
