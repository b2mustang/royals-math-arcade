// The Balloon Fair, a place in the Great Goose Chase: the math, with no drawing. A ticket asks for a number of apples.
// They come in baskets of 1, 10, 100 and 1,000, and ten of one kind tie up into one of the next.
export const TICKETS = 4, STEPS = 6;
export const STALLS = [
  {name:'First Tickets', kind:'digits', intro:'Pop balloons until the cart holds what the ticket asks for. Big baskets hold 10 apples. Then ring the bell!'},
  {name:'Say It Another Way', kind:'words', intro:'These tickets don’t show the number the usual way. Work out what they mean, then load the cart.'},
  {name:'The Big Crates', kind:'hundreds', intro:'Now there are crates of 100! Ten baskets of 10 make one crate.'},
  {name:'A Little More', kind:'more', intro:'Read these tickets twice. How many is ten more, or ten less?'},
  {name:'Sold Out', kind:'short', intro:'Uh-oh, some baskets are sold out! Ten little ones tie up into one big one, so you can still do it.'}
];
export const NAMES = {1000:['thousand', 'thousands'], 100:['hundred', 'hundreds'], 10:['ten', 'tens'], 1:['one', 'ones']};
const int = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1)), pick = (r, list) => list[Math.floor(r() * list.length)];
export const fmt = n => String(n).replace(/\B(?=(\d{3})+$)/g, ',');

const SMALL = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
export function inWords(n) {
  if (n < 20) return SMALL[n];
  if (n < 100) return TENS[Math.floor(n / 10)]+(n % 10 ? '-'+SMALL[n % 10] : '');
  const big = n < 1000 ? 100 : 1000, rest = n % big;
  return inWords(Math.floor(n / big))+' '+NAMES[big][0]+(rest ? ' '+inWords(rest) : '');
}
// How many of each kind of basket, as {1000, 100, 10, 1}.
export const split = n => ({1000:Math.floor(n / 1000), 100:Math.floor(n / 100) % 10, 10:Math.floor(n / 10) % 10, 1:n % 10});
export const total = load => (load[1000] || 0) * 1000 + (load[100] || 0) * 100 + (load[10] || 0) * 10 + (load[1] || 0);
export const count = (n, kind) => n+' '+NAMES[kind][n === 1 ? 0 : 1];
const list = parts => parts.length < 2 ? parts[0] || 'nothing' : parts.slice(0, -1).join(', ')+' and '+parts.at(-1);
export const say = load => list([1000, 100, 10, 1].filter(k => load[k]).map(k => count(load[k], k)));
// Ten of a kind tie up into one of the next. Returns the kind that is ready to tie, or 0.
export const ready = (load, kinds) => [1, 10, 100].find(k => load[k] >= 10 && kinds.includes(k * 10)) || 0;
export const tie = (load, k) => ({...load, [k]:load[k] - 10, [k * 10]:(load[k * 10] || 0) + 1});

// A number whose baskets are quick enough to load: no more than `most` of them in all.
function number(r, lo, hi, most = 13, zeros = false) {
  for (;;) {const n = int(r, lo, hi), d = split(n), sum = d[1000] + d[100] + d[10] + d[1]; if (sum <= most && sum > 1 && (!zeros || (n > 99 && (d[10] === 0 || d[1] === 0)))) return n;}
}
const RANGE = {
  digits:[r => number(r, 11, 35, 8), r => number(r, 21, 69, 11), r => number(r, 31, 99), r => number(r, 101, 399, 12), r => number(r, 111, 999), r => number(r, 1010, 3999)],
  hundreds:[r => number(r, 101, 299, 8), r => number(r, 110, 499, 11), r => number(r, 101, 799, 13, r() < .5), r => number(r, 200, 999, 13, r() < .4), r => number(r, 1001, 2999, 12), r => number(r, 1001, 6999, 14, r() < .5)],
  words:[r => number(r, 11, 49, 9), r => number(r, 20, 99, 12), r => number(r, 101, 299, 11), r => number(r, 101, 899), r => number(r, 101, 999), r => number(r, 1001, 4999)]
};
// [how the ticket says it, step it starts at]
const WAYS = [
  [n => 'Load <b>'+inWords(n)+'</b>', 0],
  [n => {const d = split(n); return '<b>'+[1000, 100, 10, 1].filter(k => d[k]).map(k => fmt(d[k] * k)).join(' + ')+'</b>';}, 0],
  [n => '<b>'+say(split(n))+'</b>', 0],
  [n => {const d = split(n); return '<b>'+list([1, 10, 100, 1000].filter(k => d[k]).map(k => count(d[k], k)))+'</b>';}, 1],
  // 2 tens and 15 ones
  [(n, r) => {const d = split(n), k = d[10] > 1 && d[1] < 7 ? 10 : 0; return k ? '<b>'+list([d[1000] ? count(d[1000], 1000) : '', d[100] ? count(d[100], 100) : '', count(d[10] - 1, 10), count(d[1] + 10, 1)].filter(Boolean))+'</b>' : null;}, 3]
];
// Tens or ones to add on or take away, for each step.
const MORE = [[1, 10], [10, 10, 1, 20], [10, 20, 30, 5], [100, 10, 100, 20], [100, 10, 50, 90], [100, 1000, 200, 90]];
const FROM = [[12, 48], [15, 79], [21, 99], [101, 480], [120, 890], [1010, 3900]];

// {kind, goal, ask, kinds (baskets on offer), sold (a kind that has run out), start (already in the cart)}
export function makeTicket(r, kind, step, before = []) {
  for (let tries = 0; tries < 4000; tries++) {
    let goal, ask, sold = 0, start = {1000:0, 100:0, 10:0, 1:0};
    if (kind === 'digits' || kind === 'hundreds') {goal = RANGE[kind][step](r); ask = 'Load <b>'+fmt(goal)+'</b>';}
    else if (kind === 'words') {goal = RANGE.words[step](r); const used = before.map(b => b.way), ways = WAYS.map((w, i) => i).filter(i => WAYS[i][1] <= step && (!used.includes(i) || used.length >= 3 + (step > 0) + (step > 2))), way = pick(r, ways); ask = WAYS[way][0](goal, r); if (!ask) continue; if (before.some(b => b.goal === goal)) continue; return finish({kind, goal, ask, way, sold, start});}
    else if (kind === 'more') {
      const by = pick(r, MORE[step]), up = r() < .55, from = int(r, ...FROM[step]); goal = from + (up ? by : -by); const d = split(goal);
      if (goal < 11 || d[1000] + d[100] + d[10] + d[1] > 14 || ((before.length % 2 === 0) !== up || before.some(b => Math.abs(b.by) === by)) && tries < 200) continue; ask = '<b>'+fmt(by)+' '+(up ? 'more' : 'less')+'</b> than <b>'+fmt(from)+'</b>'; if (before.some(b => b.goal === goal || b.ask === ask)) continue; return finish({kind, goal, ask, from, by:up ? by : -by, sold, start});
    } else {
      // The big baskets are sold out, and the ones already in the cart aren't enough.
      const k = step < 3 ? 1 : step === 3 ? 10 : pick(r, [1, 10]), big = k * 10, high = [3, 5, 9, 4, 8, 9][step]; const b = int(r, 2, high), have = int(r, 4, 9), add = int(r, 11 - have, Math.min(9, 19 - have)), left = have + add - 10;
      goal = b * big + left * k; sold = big; start[big] = b - 1; start[k] = have;
      if (k === 1 && step > 3) {const h = int(r, 1, 6); goal += h * 100; start[100] = h;}
      if (k === 10 && step > 3) {const o = int(r, 1, 5); goal += o;}
      ask = 'Load <b>'+fmt(goal)+'</b>';
    }
    if (before.some(q => q.goal === goal)) continue;
    return finish({kind, goal, ask, sold, start});
  }
}
function finish(q) {
  const top = Math.max(q.goal, q.from || 0); q.kinds = [1000, 100, 10, 1].filter(k => k <= 10 || top >= k || total(q.start) >= k);
  if (q.kind === 'hundreds' && !q.kinds.includes(100)) q.kinds.unshift(100); return q;
}
export const right = (q, load) => total(load) === q.goal;
// The quickest way to load the cart from `load`: the next basket to pop, or a minus sign for one to take back.
export function next(q, load) {
  const have = total(load); if (have === q.goal) return 0;
  if (have > q.goal) {const over = have - q.goal; return -([1000, 100, 10, 1].find(k => k <= over && load[k]) || [1, 10, 100, 1000].find(k => load[k]));}
  return q.kinds.find(k => k !== q.sold && k <= q.goal - have);
}

export function wrong(q, load) {
  const n = total(load), d = split(n), g = split(q.goal); if (!n) return 'The cart is empty! Pop some balloons first.';
  const same = [1000, 100, 10, 1].map(k => d[k]).sort().join() === [1000, 100, 10, 1].map(k => g[k]).sort().join(), swap = same ? ' Look at which digit is the tens.' : '';
  if (q.from !== undefined && n === q.from) return 'That’s '+fmt(n)+', the number you start from. The ticket wants '+fmt(Math.abs(q.by))+' '+(q.by > 0 ? 'more' : 'less')+'.';
  if (q.from !== undefined && n === q.from - q.by) return 'That’s '+fmt(Math.abs(q.by))+' '+(q.by > 0 ? 'less' : 'more')+' than '+fmt(q.from)+'. The ticket says '+(q.by > 0 ? 'more' : 'less')+'.';
  return 'You packed '+say(load)+'. That’s '+fmt(n)+', which is too '+(n > q.goal ? 'many' : 'few')+'.'+swap;
}
export function tip(q) {
  const parts = say(split(q.goal));
  if (q.from !== undefined) {const k = [1000, 100, 10, 1].find(p => Math.abs(q.by) % p === 0); return fmt(q.from)+(q.by > 0 ? ' + ' : ' − ')+fmt(Math.abs(q.by))+' = '+fmt(q.goal)+'. That’s '+parts+'.'+(k > 1 && Math.abs(q.by) < k * 10 ? ' Count '+(q.by > 0 ? 'up' : 'down')+' by '+fmt(k)+'s.' : '');}
  if (q.sold) {const k = q.sold / 10, need = (q.goal - total(q.start)); return 'You have '+fmt(total(q.start))+' and need '+fmt(q.goal)+'. That’s '+fmt(need)+' more. When you have ten '+NAMES[k][1]+', they tie up into one '+NAMES[q.sold][0]+'.';}
  return fmt(q.goal)+' is '+parts+'.';
}
export const solved = q => say(split(q.goal)).replace(/^./, c => c.toUpperCase())+' '+(/^1 \w+$/.test(say(split(q.goal))) ? 'makes ' : 'make ')+fmt(q.goal)+'.';
// Seconds until the rain comes. Bigger loads get longer.
export const SPEEDS = {calm:0, brisk:42, storm:25};
export const patience = (speed, q) => {const base = SPEEDS[speed] || 0, d = split(q.goal); return base && base * (.75 + (d[1000] + d[100] + d[10] + d[1]) / 24);};
