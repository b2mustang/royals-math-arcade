// Toymaker's Row, a district of the Sleeping City: the math, with no drawing. A shelf of numbered wind-up toys follows a
// pattern. Heads and colors repeat, and the number on each toy's front grows by a rule. One toy is missing.
export {coach, passed, bounced, landed} from './wind-engine.mjs';

export const TOYS = 5, STEPS = 6;
export const SHELVES = [
  {name:'Round and Round', kind:'cycle', intro:'Heads and colors repeat in a pattern. Build the missing toy so it fits.'},
  {name:'Growing Up', kind:'grow', intro:'The number on each toy changes by the same amount every time. Find the change, then build the missing toy.'},
  {name:'Multiplying Mice', kind:'scale', intro:'These numbers don’t grow by adding. What is each one multiplied by?'},
  {name:'Jump Ahead', kind:'rule', intro:'The missing toy is a long way down the shelf. Find the rule that turns a toy’s place into its number.'},
  {name:'Look Behind You', kind:'back', intro:'An early toy rolled away. Work the pattern backwards to build it again.'}
];
export const HEADS = ['lion', 'owl', 'lamb', 'mouse'], COLORS = ['ruby', 'amber', 'jade', 'sapphire'];
export const SPEEDS = {calm:0, brisk:46, storm:26};
export function patience(speed, shelf, step) {const base = SPEEDS[speed] || 0; return base && base * (shelf.kind === 'rule' ? 1.35 : 1) * (step >= 3 ? 1.2 : 1);}

const int = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1)), pick = (r, list) => list[Math.floor(r() * list.length)];
export function shuffle(r, list) {const out = [...list]; for (let i = out.length - 1; i > 0; i--) {const j = Math.floor(r() * (i + 1)); [out[i], out[j]] = [out[j], out[i]];} return out;}
const tidy = n => Math.round(n * 1e6) / 1e6;
export const fmt = n => {const [whole, part] = String(Math.abs(tidy(n))).split('.'); return (n < 0 ? '−' : '')+whole.replace(/\B(?=(\d{3})+$)/g, ',')+(part ? '.'+part : '');};
const around = (list, place) => list[(place - 1) % list.length];

// A number rule: value(place), and the words for one step of it.
const adding = (first, by) => ({first, by, op:'+', value:p => tidy(first + by * (p - 1))});
const timing = (first, by, down) => ({first, by, op:down ? '÷' : '×', value:p => tidy(down ? first / by ** (p - 1) : first * by ** (p - 1))});
const twoStep = (first, by, plus) => ({first, by, plus, op:'both', value(p) {let n = first; for (let i = 1; i < p; i++) n = n * by + plus; return n;}});
const RULES = {
  grow:[r => adding(int(r, 1, 12), int(r, 2, 6)), r => adding(int(r, 3, 30), int(r, 4, 12)), r => r() < .5 ? adding(int(r, 60, 99), -int(r, 3, 9)) : adding(int(r, 10, 60), int(r, 11, 25)),
    r => {const by = pick(r, [.5, 1.5, 2.5, .25]); return adding(int(r, 1, 9) * (by === .25 ? 1 : .5), by);}, r => adding(int(r, 9, 25), -int(r, 5, 9)), r => r() < .5 ? adding(int(r, 2, 9), pick(r, [.3, .7, 1.2, 1.4])) : adding(int(r, 5, 20), -pick(r, [2.5, 3.5, 4.5]))],
  scale:[r => timing(int(r, 1, 6), 2), r => timing(int(r, 1, 5), 3), r => r() < .5 ? timing(int(r, 2, 9), 2) : timing(int(r, 1, 7), pick(r, [4, 5])), r => {const by = pick(r, [2, 3]); return timing(int(r, 1, 6) * by ** 5, by, true);},
    r => timing(int(r, 2, 9), pick(r, [4, 5, 6, 10])), r => r() < .5 ? timing(int(r, 1, 9) * 8, 2, true) : timing(int(r, 1, 5), pick(r, [-2, -3]))],
  back:[r => adding(int(r, 2, 20), int(r, 3, 9)), r => timing(int(r, 2, 9), pick(r, [2, 3])), r => r() < .5 ? adding(int(r, 70, 120), -int(r, 6, 12)) : timing(int(r, 2, 7), pick(r, [4, 5])),
    r => twoStep(int(r, 1, 6), 2, int(r, 1, 5)), r => twoStep(int(r, 1, 5), pick(r, [2, 3]), pick(r, [-1, 1, 2, 3])), r => r() < .5 ? twoStep(int(r, 2, 7), 3, -int(r, 2, 5)) : adding(-int(r, 5, 20), int(r, 3, 9))]
};
RULES.rule = [r => adding(int(r, 2, 9), int(r, 2, 6)), r => adding(int(r, 3, 12), int(r, 3, 9)), r => adding(int(r, 5, 20), int(r, 4, 12)), r => adding(int(r, 100, 160), -int(r, 3, 6)), r => adding(int(r, 1, 6), pick(r, [.5, 1.5, 2.5])), r => adding(int(r, 9, 30), -int(r, 2, 7))];
// Which toys are on the shelf, and which place is missing.
const ROOM = {
  cycle:[[6, [7]], [6, [8]], [6, [10, 11]], [6, [20, 21, 22]], [6, [35, 38, 41]], [6, [50, 75, 100]]],
  grow:[[4, [5]], [4, [6]], [4, [5, 6]], [4, [5, 6]], [4, [6, 7]], [4, [5, 6]]],
  scale:[[4, [5]], [4, [5]], [4, [5]], [4, [5]], [4, [5]], [4, [5]]],
  rule:[[4, [10]], [4, [10, 11]], [4, [12, 20]], [4, [15, 20]], [4, [20, 21]], [4, [20, 30]]],
  back:[[5, [1]], [5, [2, 3]], [5, [1, 2]], [5, [1]], [5, [2, 3]], [5, [1, 2]]]
};
export function makeShelf(r, shelf, step, before = []) {
  const kind = shelf.kind;
  for (let tries = 0; tries < 3000; tries++) {
    const [room, asks] = ROOM[kind][step], place = pick(r, asks), long = kind === 'cycle';
    // Repeating parts: the first shelf uses two that repeat at different lengths, and later shelves keep one.
    const heads = shuffle(r, HEADS).slice(0, long ? (step ? pick(r, [2, 3]) : 2) : 1).map(h => kind === 'scale' ? 'mouse' : h), colors = shuffle(r, COLORS).slice(0, long ? (heads.length === 2 ? 3 : pick(r, [2, 4])) : step < 2 ? 2 : pick(r, [2, 3]));
    if (long && step >= 3 && r() < .4) colors.splice(1, 0, colors[0]);
    const rule = long ? null : RULES[kind][step](r), all = Array.from({length:room}, (_, i) => i + 1), shown = all.filter(p => p !== place);
    const toy = p => ({place:p, head:around(heads, p), color:around(colors, p), n:rule && rule.value(p)}), q = {kind, heads, colors, rule, place, shown:shown.map(toy), answer:toy(place)};
    if (rule) {
      const values = [...all, place].map(rule.value);
      if (values.some(v => String(Math.abs(tidy(v))).replace('.', '').length > 4 || (step < 4 && v < 0) || (kind === 'scale' && rule.op === '÷' && v < 1 && step < 5))) continue;
      if (kind === 'back' && place > 1 && place === room) continue;
      if (new Set(values.slice(0, room)).size < room) continue;
    }
    const sign = JSON.stringify([heads, colors, rule?.first, rule?.by, place]); if (before.some(b => b.sign === sign || (rule && b.answer.n === q.answer.n))) continue;
    if (!told(q)) continue;
    q.sign = sign; q.parts = long ? ['head', 'color'] : ['color', 'n'];
    q.options = {head:HEADS.filter(h => heads.includes(h)), color:COLORS.filter(c => colors.includes(c))};
    if (long && q.options.head.length < 3) q.options.head = HEADS.filter(h => heads.includes(h) || h === HEADS.find(x => !heads.includes(x)));
    if (rule) {q.options.n = numbers(r, q); if (!q.options.n) continue;}
    return q;
  }
  throw new Error('No shelf fits');
}
// True if the shelf alone settles each repeating part: at least one repeat length explains every toy and covers the
// missing place, and every length that does gives the same answer.
function told(q) {
  return ['head', 'color'].every(part => {
    const says = new Set();
    for (let n = 1; n <= 5; n++) {
      const spots = {}; let twice = false;
      if (q.shown.every(t => {const k = (t.place - 1) % n, old = spots[k]; spots[k] = t[part]; if (old !== undefined) twice = true; return old === undefined || old === t[part];}) && twice && spots[(q.place - 1) % n] !== undefined) says.add(spots[(q.place - 1) % n]);
    }
    return says.size === 1 && says.has(q.answer[part]);
  });
}
// Four numbers to choose from. The wrong ones come from real slips.
function numbers(r, q) {
  const {rule, place, answer} = q, {first, by, plus = 0} = rule, x = answer.n, prev = place > 1 ? rule.value(place - 1) : null, next = rule.value(place + 1), slips = [];
  if (rule.op === '+') slips.push(tidy(first + by * place), tidy(by * place), tidy(x - by), tidy(x + 2 * by), q.kind === 'rule' ? tidy(q.shown.at(-1).n + by) : tidy(x + (by > 0 ? 1 : -1)), q.kind === 'back' ? tidy(q.shown[0].n + by) : tidy(x - 1), tidy(first * place));
  else if (rule.op === 'both') slips.push(next - plus, tidy(next / by), next - by, tidy((next + plus) / by), x + 1, x - 1, x + by);
  else if (prev !== null && q.kind !== 'back') slips.push(tidy(prev + (prev - rule.value(place - 2))), tidy(prev + by), rule.op === '÷' ? tidy(prev - by) : tidy(x * by), tidy(x + by), tidy(x - by), tidy(prev * 10));
  else slips.push(tidy(next - by), tidy(next - (rule.value(place + 2) - next)), tidy(x + by), tidy(next / (by + 1)), x + 1, x + 2, tidy(x * by * by));
  slips.push(tidy(x + 2 * Math.sign(by || 1) * (x % 1 ? .5 : 1)), tidy(x + 10), tidy(x - 2), tidy(x + 3), tidy(x + 4));
  const unit = [x, by, first].some(n => n % 1) ? 100 : 1, low = [x, first, by].some(v => v < 0);
  const fair = [...new Set([...shuffle(r, slips.slice(0, 5)), ...slips.slice(5)])].filter(n => n !== x && Number.isInteger(tidy(n * unit)) && String(Math.abs(n)).replace('.', '').length <= 4 && (n >= 0 || low) && (n !== 0 || x < 7));
  // The right number is as likely to be the smallest of the four as the biggest.
  const under = fair.filter(n => n < x), over = fair.filter(n => n > x), want = int(r, 0, 3), take = under.slice(0, want); take.push(...over.slice(0, 3 - take.length)); take.push(...under.slice(want, want + 3 - take.length));
  return take.length < 3 ? null : [x, ...take].sort((a, b) => a - b);
}
export const wrongParts = (q, given) => q.parts.filter(p => given[p] !== q.answer[p]);

// ---------- Words ----------
const NAMES = {ruby:'red', amber:'yellow', jade:'green', sapphire:'blue'};
export const colorName = c => NAMES[c];
const each = rule => rule.op === '+' ? (rule.by < 0 ? 'goes down by '+fmt(-rule.by) : 'goes up by '+fmt(rule.by)) : rule.op === '×' ? 'is multiplied by '+fmt(rule.by) : rule.op === '÷' ? 'is divided by '+fmt(rule.by) : 'is multiplied by '+rule.by+', then '+(rule.plus < 0 ? fmt(-rule.plus)+' is taken away' : fmt(rule.plus)+' is added');
// The change drawn between two neighbors on the shelf.
export const change = rule => rule.op === '+' ? (rule.by < 0 ? '− '+fmt(-rule.by) : '+ '+fmt(rule.by)) : rule.op === '×' ? '× '+fmt(rule.by) : rule.op === '÷' ? '÷ '+fmt(rule.by) : '× '+rule.by+(rule.plus < 0 ? ' − '+fmt(-rule.plus) : ' + '+fmt(rule.plus));
const round = (list, name) => list.map(name).join(', ');
const ordinal = n => n+(n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
export const ask = q => 'Build toy <b>number '+q.place+'</b>. '+(q.kind === 'cycle' ? 'What head and color does it need?' : 'What color is it, and what number does it wear?');
export function wrong(q, given) {
  const bad = wrongParts(q, given), out = [];
  for (const p of bad.filter(p => p !== 'n')) out.push((p === 'head' ? 'The heads go '+round(q.heads, h => h) : 'The colors go '+round(q.colors, colorName))+', and then start over.');
  if (bad.includes('n')) out.push('The number '+each(q.rule)+' each time.');
  return out.join(' ');
}
export function tip(q) {
  const {rule, place, answer} = q;
  if (q.kind === 'cycle') {const n = q.colors.length, left = place % n; return 'The colors repeat every '+n+' toys. '+place+' ÷ '+n+' leaves '+left+', so toy '+place+' matches '+(left ? 'toy '+left : 'toy '+n)+'.';}
  if (q.kind === 'rule') return 'Toy '+place+' is '+(place - 1)+' steps after toy 1. '+(place - 1)+' × '+fmt(Math.abs(rule.by))+' = '+fmt((place - 1) * Math.abs(rule.by))+', so '+(rule.by < 0 ? 'take that away from ' : 'add that to ')+fmt(rule.first)+'.';
  if (q.kind === 'back') {
    const next = rule.value(place + 1);
    return 'Undo it from toy '+(place + 1)+'. '+(rule.op === '+' ? fmt(next)+(rule.by < 0 ? ' + ' : ' − ')+fmt(Math.abs(rule.by))+' = '+fmt(answer.n) : rule.op === 'both' ? fmt(next)+(rule.plus < 0 ? ' + ' : ' − ')+fmt(Math.abs(rule.plus))+' = '+fmt(next - rule.plus)+', and '+fmt(next - rule.plus)+' ÷ '+rule.by+' = '+fmt(answer.n) : fmt(next)+' ÷ '+fmt(rule.by)+' = '+fmt(answer.n))+'.';
  }
  const last = q.shown.at(-1); return 'Toy '+last.place+' is '+fmt(last.n)+', and the number '+each(rule)+' each time. '+(place - last.place === 1 ? 'Do that once more.' : 'Do that '+(place - last.place)+' more times.');
}
export function solved(q) {const a = q.answer; return 'Toy '+q.place+' is '+(q.kind === 'cycle' ? 'a '+colorName(a.color)+' '+a.head : colorName(a.color)+' with '+fmt(a.n))+'.'+(q.rule && q.kind === 'rule' ? ' '+fmt(q.rule.first)+(q.rule.by < 0 ? ' − ' : ' + ')+(q.place - 1)+' × '+fmt(Math.abs(q.rule.by))+' = '+fmt(a.n)+'.' : '');}
export {ordinal};
