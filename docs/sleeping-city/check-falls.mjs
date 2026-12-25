// Makes thousands of Scarab Falls waves and proves each one is fair. Run: node docs/sleeping-city/check-falls.mjs [runs] [channel]
import assert from 'node:assert/strict';
import {CHANNELS, WAVES, STEPS, HOLE, makeWave, right, fits, filled, solved, wrong, tip, march, spoken, fmt} from '../../dist/falls-engine.mjs';

const runs = Number(process.argv[2]) || 300, only = Number(process.argv[3]) || 0;
function rng(a) {return () => {a += 0x6D2B79F5; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296;};}
const near = (a, b) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a));
// Works a written side out again, separately from the engine, by turning it into plain arithmetic.
const GLYPH = {'½':'(1/2)', '¼':'(1/4)', '⅓':'(1/3)', '⅕':'(1/5)', '¾':'(3/4)', '⅔':'(2/3)', '⅖':'(2/5)', '⅗':'(3/5)'};
function calc(side) {
  const s = side.replace(/,/g, '').replace(/[½¼⅓⅕¾⅔⅖⅗]/g, g => GLYPH[g]).replace(/% of/g, '/100*').replace(/ of/g, '*').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
  assert.ok(/^[\d.()+\-*/ ]+$/.test(s), 'unreadable: '+side+' -> '+s); return Function('return '+s)();
}
const balanced = text => {const sides = text.split(' = '); assert.equal(sides.length, 2, text); return near(calc(sides[0]), calc(sides[1]));};
assert.ok(balanced('¾ of 24 = 18') && balanced('25% of 40 = 10') && balanced('4 × (7 + 3) = 40') && !balanced('6 × 7 = 56'));

let waves = 0, longest = '', slowest = 0; const samples = [];
for (const [c, channel] of CHANNELS.entries()) if (!only || only === c + 1) for (let step = 0; step < STEPS; step++) {
  const seen = new Set(), spots = [0, 0, 0, 0, 0];
  for (let run = 0; run < runs; run++) {
    const r = rng(run * 7919 + step * 101 + c * 13), before = [];
    for (let i = 0; i < WAVES; i++) {
      const t0 = performance.now(), w = makeWave(r, channel, step, before); slowest = Math.max(slowest, performance.now() - t0); before.push(w);
      const where = channel.name+' step '+(step + 1)+': '+w.text+' ['+w.items.join(' ')+']';
      assert.equal(w.text.split(HOLE).length - 1, w.need, where); assert.equal(new Set(w.items).size, w.items.length, where); assert.equal(w.items.length, w.need === 1 ? 4 : 5, where);
      assert.ok(balanced(solved(w)), 'the answer balances: '+solved(w)); assert.ok(fits(w, w.answer), where);
      if (w.need === 1) {
        for (const [n, v] of w.items.entries()) {
          assert.equal(balanced(filled(w, [v])), right(w, n), 'exactly one scarab works: '+where); if (right(w, n)) {spots[n]++; continue;}
          const why = wrong(w, v); assert.ok(!/undefined|NaN|Infinity/.test(why) && why.length < 120, why);
          // "6 × 7 is 42, not 56": check the number it says.
          const m = /^(.+) is (about )?([−\d.,]+)(, not |, but)/.exec(why); assert.ok(m, why); assert.ok(Math.abs(calc(m[1]) - calc(m[3])) < .006, why);
        }
      } else {
        let pairs = 0; const product = w.answer[0] * w.answer[1];
        for (let a = 0; a < 5; a++) for (let b = a + 1; b < 5; b++) {
          const x = w.items[a], y = w.items[b], ok = x * y === product && (w.clueKind === 'sum' ? x + y === w.answer[0] + w.answer[1] : w.clueKind === 'less' ? Math.abs(x - y) === Math.abs(w.answer[0] - w.answer[1]) : true);
          assert.equal(fits(w, [x, y]), ok, where); if (ok) {pairs++; assert.ok(right(w, a) && right(w, b), where);}
        }
        assert.equal(pairs, 1, 'exactly one pair works: '+where); assert.ok(step < 3 || w.clue, where);
        for (const [n, v] of w.items.entries()) if (!right(w, n)) {const why = wrong(w, v); assert.ok(!/undefined|NaN/.test(why) && why.length < 130, why); const m = /would need (−?\d+), and no scarab/.exec(why); if (m) assert.ok(!w.items.includes(calc(m[1])), why);}
      }
      // Every sum in the tip is true.
      const hint = tip(w); assert.ok(!/undefined|NaN/.test(hint) && hint.length < 150, hint);
      for (const m of hint.matchAll(/([−\d.,]+ [×÷−+] \(?[−\d.,]+\)?) = ([−\d.,]*\d)/g)) assert.ok(near(calc(m[1]), calc(m[2])), 'tip: '+hint+' '+where);
      assert.ok(!/[×÷▢%½]/.test(spoken(w.text)), spoken(w.text));
      for (const v of w.items) assert.ok(fmt(v).length <= 7, where);
      if (w.text.length > longest.length) longest = w.text; seen.add(w.text); waves++;
      if (run === 0 && i === 0) samples.push(where+'  '+hint);
    }
    assert.equal(new Set(before.map(b => b.text)).size, WAVES);
  }
  assert.ok(seen.size > (channel.need > 1 ? 16 : 22), channel.name+' step '+(step + 1)+' variety '+seen.size);
  if (channel.need === 1) for (const n of spots.slice(0, 4)) assert.ok(n > runs * WAVES * .18, 'the right scarab moves around: '+spots);
}
for (const w of [{need:1}, {need:2}]) {assert.equal(march('calm', w, 3), 0); assert.ok(march('brisk', w, 0) > march('storm', w, 0) && march('storm', w, 0) >= 12);}
if (process.argv[4]) console.log(samples.join('\n'));
console.log(waves+' waves checked. Slowest to make: '+slowest.toFixed(1)+' ms. Longest: '+longest);
