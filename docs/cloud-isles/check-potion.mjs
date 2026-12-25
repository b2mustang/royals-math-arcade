// Fills thousands of Potion Locks and proves each one is fair. Run: node docs/cloud-isles/check-potion.mjs [runs] [canal]
// Give a canal (1 to 5) to check just that one, so the five can run side by side.
import assert from 'node:assert/strict';
import {CANALS, LOCKS, STEPS, SPEEDS, ONE, makeLock, level, solutions, plain, html, spoken, label, sum, tell, spilled, short, tip, patience, frac, dec, pct, coach, passed} from '../../dist/potion-engine.mjs';
import {STEPS as WIND_STEPS} from '../../dist/wind-engine.mjs';

const runs = Number(process.argv[2]) || 300, only = Number(process.argv[3]) || 0;
function rng(a) {return () => {a += 0x6D2B79F5; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296;};}
// Read a written amount back as an exact fraction of whole numbers, separately from the engine's own units.
function read(text) {
  let m;
  if ((m = /^(\d+)(?:\.(\d+))?%$/.exec(text))) return [BigInt(m[1]+(m[2] || '')), 100n * 10n ** BigInt((m[2] || '').length)];
  if ((m = /^(\d+)(?:\.(\d+))?$/.exec(text))) return [BigInt(m[1]+(m[2] || '')), 10n ** BigInt((m[2] || '').length)];
  if ((m = /^(?:(\d+) )?(\d+)\/(\d+)$/.exec(text))) return [BigInt(m[1] || 0) * BigInt(m[3]) + BigInt(m[2]), BigInt(m[3])];
  throw new Error('Unreadable amount: '+text);
}
const add = ([a, b], [c, d]) => [a * d + c * b, b * d], same = ([a, b], [c, d]) => a * d === c * b, less = ([a, b], [c, d]) => a * d < c * b;
const total = text => text.split(' + ').map(read).reduce(add, [0n, 1n]);
assert.ok(same(total('1/2 + 0.25 + 12.5%'), read('7/8')) && same(read('1 1/4'), read('125%')) && !same(read('0.3'), read('3%')) && less(read('1/3'), read('0.34')));
assert.equal(STEPS, WIND_STEPS.length, 'the coach counts the same steps as Windrider Pass');
assert.deepEqual([frac(ONE * 1.25), frac(1500, 8), dec(75), pct(375), frac(ONE)].map(plain), ['1 1/4', '4/8', '0.025', '12.5%', '1']);
assert.deepEqual([frac(ONE * 1.25), frac(1500, 8), dec(1500), pct(750), frac(1500), frac(1000)].map(spoken), ['1 and 1 quarter', '4 eighths', '0.5', '25 percent', '1 half', '1 third']);

let locks = 0, twice = 0, slowest = 0;
const forms = {};
for (const [c, canal] of CANALS.entries()) if (!only || only === c + 1) for (let step = 0; step < STEPS; step++) {
  const spots = [], seen = new Set();
  let ones = 0;
  for (let run = 0; run < runs; run++) {
    const r = rng(run * 7919 + step * 101 + c * 13);
    for (let i = 0; i < LOCKS; i++) {
      const t0 = performance.now(), l = makeLock(r, canal, i, step); slowest = Math.max(slowest, performance.now() - t0);
      const where = canal.name+' step '+(step + 1)+' '+JSON.stringify([plain(l.start), plain(l.target), l.items.map(plain), l.need, l.ways]), goal = read(plain(l.target)), n = l.items.length;
      assert.ok(n >= 3 && n <= 5, where);
      assert.equal(l.ways, canal.ways.includes(i) ? 2 : 1, where);
      // Try every handful of flasks and add up what the labels say.
      let ways = 0, spills = 0, shorts = 0;
      for (let m = 1; m < 1 << n; m++) {
        const picks = l.items.map((_, j) => j).filter(j => m >> j & 1), text = sum(l, picks), got = total(text), v = level(l, picks), told = read(tell(l, v));
        assert.ok(same(got, told), 'the written sum is right: '+text+' '+where);
        if (same(got, goal)) {ways++; assert.equal(picks.length, l.need, 'the blanks are honest: '+where); assert.equal(v, l.target.v, where);}
        else {
          assert.ok(Math.abs(v - l.target.v) >= l.target.v * .04, 'a miss you can see: '+text+' '+where);
          const over = less(goal, got), line = over ? spilled(l, picks) : short(l, picks); over ? spills++ : shorts++;
          assert.ok(line.includes(tell(l, v)) && !/undefined|NaN|\.\d{4}/.test(line), line);
          const gap = read((over ? /That’s (.+) over/ : /The line is (.+) higher/).exec(line)[1]);
          assert.ok(same(over ? add(goal, gap) : add(got, gap), over ? got : goal), 'the gap is right: '+line+' '+where);
        }
      }
      assert.equal(ways, l.ways, 'the right number of ways: '+where);
      assert.equal(solutions(l).length, ways, where);
      assert.ok(spills && (l.need === 1 || shorts), 'it can go wrong: '+where);
      assert.ok(less(read(plain(l.start)), goal) && !less(read('2'), goal), where);
      // Labels are positive, less than a whole lock and never repeated.
      const words = l.items.map(plain);
      assert.equal(new Set(words).size, n, where);
      for (const it of l.items) {
        assert.ok(it.v > 0 && it.v < ONE && Number.isInteger(it.v), where);
        assert.ok(plain(it).length <= 5 && !/undefined|NaN/.test(html(it)+spoken(it)+label(it)), plain(it));
        forms[it.form] = (forms[it.form] || 0) + 1;
        const f = {same:'frac', unlike:'frac', decimal:'dec', percent:'pct'}[l.kind]; if (f) assert.equal(it.form, f, where);
      }
      const bottoms = l.items.map(it => plain(it).split('/')[1]);
      if (l.kind === 'same') assert.equal(new Set(bottoms).size, 1, where);
      if (l.kind === 'unlike') assert.ok(new Set([...bottoms, plain(l.start).split('/')[1], plain(l.target).split('/')[1]].filter(Boolean)).size > 1, where);
      if (l.kind === 'mix') assert.equal(new Set(l.items.map(it => it.form)).size, 3, where);
      assert.ok(l.need === 1 ? l.start.v > 0 : true, where);
      // The tip gives every amount in one size of piece.
      const help = tip(l); assert.ok(help.length < 175 && !/undefined|NaN|\/\d|\.\d{3}/.test(help), help);
      if (l.need === 1) {const at = l.items.findIndex(it => l.start.v + it.v === l.target.v); spots[at] = (spots[at] || 0) + 1; ones++;}
      seen.add(plain(l.start)+'>'+plain(l.target)+':'+words.slice().sort());
      if (ways === 2) twice++;
      locks++;
    }
  }
  if (ones >= 150) for (const s of spots) assert.ok(s > ones / 3 * .7, canal.name+' answer spots '+spots);
  // Plenty of different locks, though small bottom numbers only make so many. One visit uses five.
  assert.ok(seen.size > (step > 1 ? 150 : 60), canal.name+' step '+(step + 1)+' variety '+seen.size);
}
for (const step of [0, 5]) for (const need of [1, 3]) for (const ways of [1, 2]) {
  assert.equal(patience('calm', {need, ways}, step), 0);
  assert.ok(patience('storm', {need, ways}, step) >= SPEEDS.storm && patience('brisk', {need, ways}, step) > patience('storm', {need, ways}, step));
}
{const s = coach({step:2, flown:true}); passed(s, true); passed(s, true); assert.equal(passed(s, true), 1); assert.equal(s.step, 3);}
console.log(locks+' locks checked, '+twice+' with two ways. Slowest to make: '+slowest.toFixed(1)+' ms.', forms);
