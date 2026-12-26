// Makes thousands of Balloon Fair tickets and proves each one can be loaded. Run: node docs/goose-chase/check-fair.mjs [runs]
import assert from 'node:assert/strict';
import {STALLS, TICKETS, STEPS, makeTicket, total, split, tie, ready, right, next, wrong, tip, solved, patience, inWords, say} from '../../dist/fair-engine.mjs';

const runs = Number(process.argv[2]) || 1500;
function rng(a) {return () => {a += 0x6D2B79F5; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296;};}
// Reads a ticket again, separately from the engine.
const WORDS = Object.fromEntries('zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ').map((w, i) => [w, i]).concat('twenty thirty forty fifty sixty seventy eighty ninety'.split(' ').map((w, i) => [w, (i + 2) * 10])));
const UNIT = {thousand:1000, hundred:100, ten:10, one:1};
function read(ask) {
  const s = ask.replace(/<\/?b>|^Load |,(?=\d{3})/g, ''); let m;
  if ((m = /^(\d+) (more|less) than (\d+)$/.exec(s))) return m[2] === 'more' ? +m[3] + +m[1] : m[3] - m[1];
  if (/^[\d +]+$/.test(s)) return s.split('+').reduce((a, b) => a + Number(b), 0);
  if (/\d+ (thousand|hundred|ten|one)s?/.test(s)) return [...s.matchAll(/(\d+) (thousand|hundred|ten|one)s?/g)].reduce((a, [, n, u]) => a + n * UNIT[u], 0);
  let sum = 0, part = 0; for (const w of s.split(/[ -]/)) {if (w === 'hundred') part *= 100; else if (w === 'thousand') {sum += part * 1000; part = 0;} else {assert.ok(w in WORDS, s); part += WORDS[w];}} return sum + part;
}
assert.equal(read('Load <b>three thousand forty-two</b>'), 3042); assert.equal(read('<b>2 tens and 15 ones</b>'), 35);
for (let n = 1; n < 10000; n++) {assert.equal(read(inWords(n)), n); assert.equal(total(split(n)), n);}

let tickets = 0, most = 0;
for (const stall of STALLS) for (let step = 0; step < STEPS; step++) {
  const seen = new Set();
  for (let run = 0; run < runs; run++) {
    const r = rng(run * 7919 + step * 101 + stall.kind.length), before = [];
    for (let i = 0; i < TICKETS; i++) {
      const q = makeTicket(r, stall.kind, step, before), where = stall.kind+' step '+(step + 1)+': '+q.ask; before.push(q); tickets++; seen.add(q.goal);
      assert.equal(read(q.ask), q.goal, where); assert.ok(q.goal > 9 && q.goal < 10000, where); assert.ok(!right(q, q.start), where);
      // Load it the way “Show me” does, tying up tens on the way.
      let load = {...q.start}, taps = 0; for (let k; (k = next(q, load)); taps++) {assert.ok(taps < 30, where); assert.ok(q.kinds.includes(Math.abs(k)) && k !== q.sold, where+' '+k); load[Math.abs(k)] += Math.sign(k); assert.ok(load[Math.abs(k)] >= 0); for (let t; (t = ready(load, q.kinds));) load = tie(load, t);}
      assert.ok(right(q, load), where); most = Math.max(most, taps); assert.deepEqual(load, split(q.goal), 'ends up tidy: '+where);
      // Overfilled carts can always be put right, too.
      const over = {...load, 10:load[10] + 3}; let left = 0; for (let k, cart = over; (k = next(q, cart)); left++) {assert.ok(left < 40, where); cart[Math.abs(k)] += Math.sign(k);}
      for (const bad of [{...load, 1:load[1] + 1}, {...load, 10:load[10] + 1}, q.start, split(q.from || q.goal + 9)]) if (!right(q, bad)) {
        const why = wrong(q, bad); assert.ok(!/undefined|NaN/.test(why) && why.length < 130, why); const m = /You packed (.+)\. That’s ([\d,]+), which is too (many|few)/.exec(why);
        if (m) {assert.equal(read(m[1]), total(bad), why); assert.equal(Number(m[2].replace(/,/g, '')), total(bad)); assert.equal(m[3] === 'many', total(bad) > q.goal, why);}
      }
      const hint = tip(q); assert.ok(!/undefined|NaN/.test(hint) && hint.length < 170, hint); const add = /([\d,]+) ([+−]) ([\d,]+) = ([\d,]+)/.exec(hint); if (add) {const [a, b, c] = [1, 3, 4].map(k => Number(add[k].replace(/,/g, ''))); assert.equal(add[2] === '+' ? a + b : a - b, c, hint);}
      assert.ok(solved(q).includes(q.goal.toLocaleString('en-US')), solved(q)); assert.equal(read(say(split(q.goal))), q.goal);
    }
    assert.equal(new Set(before.map(b => b.goal)).size, TICKETS);
  }
  assert.ok(seen.size > 12, stall.kind+' step '+(step + 1)+' variety '+seen.size);
}
const q = {goal:57}; assert.equal(patience('calm', q), 0); assert.ok(patience('brisk', q) > patience('storm', q) && patience('storm', q) > 15);
console.log(tickets+' tickets checked. Most taps to load one: '+most);
