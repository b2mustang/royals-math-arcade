// Makes thousands of Beanstalk leaps and proves exactly one choice works. Run: node docs/goose-chase/check-stalk.mjs [runs]
import assert from 'node:assert/strict';
import {VINES, LEAPS, STEPS, makeLeap, fits, choices, spoken, ask, wrong, tip, solved, lineFor, patience} from '../../dist/stalk-engine.mjs';

const runs = Number(process.argv[2]) || 1500;
function rng(a) {return () => {a += 0x6D2B79F5; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296;};}
const num = s => Number(s.replace(/,/g, '').replace('−', '-'));
// Works a choice out from its words alone.
function works(q, words) {
  if (q.kind === 'choose') {const n = num(ask(q).match(/Leo has <b>([\d,]+)/)[1]) + num(words), [lo, hi] = [...ask(q).matchAll(/<b>([\d,]+)<\/b>/g)].slice(1).map(m => num(m[1])); return lo < n && n < hi;}
  const first = num(ask(q).match(/<b>([\d,]+)/)[1]), by = /(takes away|adds) <b>([\d,]+)/.exec(ask(q)), n = by ? first + (by[1] === 'adds' ? 1 : -1) * num(by[2]) : first;
  if (q.kind === 'signs') {const m = /^▢ ([<>]) ([\d,]+)$/.exec(words); return m[1] === '<' ? n < num(m[2]) : n > num(m[2]);}
  if (q.kind === 'round') {const v = num(words), all = choices(q).map(num), d = Math.abs(v - n), best = Math.min(...all.map(x => Math.abs(x - n))); return d === best && !all.some(x => x > v && Math.abs(x - n) === best);}
  const [lo, hi] = words.split(' – ').map(num); return lo < n && n < hi;
}
let leaps = 0;
for (const vine of VINES) for (let step = 0; step < STEPS; step++) {
  const seen = new Set(), spots = [0, 0, 0];
  for (let run = 0; run < runs; run++) {
    const r = rng(run * 7919 + step * 101 + vine.kind.length * 13), before = [];
    for (let i = 0; i < LEAPS; i++) {
      const q = makeLeap(r, vine.kind, step, before), words = choices(q), where = vine.kind+' step '+(step + 1)+': '+ask(q)+' ['+words.join(' | ')+']'; before.push(q); leaps++; seen.add(q.n); spots[q.answer]++;
      assert.equal(words.length, 3, where); assert.equal(new Set(words).size, 3, where);
      words.forEach((w, n) => {
        assert.equal(works(q, w), n === q.answer, 'only one works: '+where); assert.equal(fits(q, n), n === q.answer, where); assert.ok(!/[<>–▢+−]/.test(spoken(q, n)), spoken(q, n));
        const L = lineFor(q, n); assert.ok(L.lo >= 0 && L.lo <= L.n && L.n <= L.hi && L.marks.every(m => L.lo <= m && m <= L.hi), where+JSON.stringify(L));
        if (n === q.answer) return; const why = wrong(q, n); assert.ok(!/undefined|NaN/.test(why) && why.length < 110, why);
        for (const m of why.matchAll(/([\d,]+) ([+−]) ([\d,]+) = ([\d,]+)/g)) assert.equal(m[2] === '+' ? num(m[1]) + num(m[3]) : num(m[1]) - num(m[3]), num(m[4]), why);
        for (const m of why.matchAll(/([\d,]+) is (more|less) than ([\d,]+)/g)) assert.ok(m[2] === 'more' ? num(m[1]) > num(m[3]) : num(m[1]) < num(m[3]), why);
        const away = /([\d,]+) is ([\d,]+) away from ([\d,]+)/.exec(why); if (away) assert.equal(Math.abs(num(away[1]) - num(away[3])), num(away[2]), why);
      });
      assert.ok(!/undefined|NaN/.test(tip(q)+solved(q)) && tip(q).length < 120, tip(q)); assert.ok(q.n > 0 && (q.from ?? 1) > 0, where);
    }
    assert.equal(new Set(before.map(b => b.n)).size, LEAPS);
  }
  assert.ok(seen.size > 12, vine.kind+' step '+(step + 1)+' variety '+seen.size); for (const n of spots) assert.ok(n > runs * LEAPS * .25, 'the right gap moves around: '+spots);
}
const q = {kind:'between'}; assert.equal(patience('calm', q, 0), 0); assert.ok(patience('brisk', q, 0) > patience('storm', q, 0));
console.log(leaps+' leaps checked.');
