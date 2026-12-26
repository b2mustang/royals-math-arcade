// Makes thousands of Tick-Tock River bridges and proves one arch is right. Run: node docs/goose-chase/check-river.mjs [runs]
import assert from 'node:assert/strict';
import {BENDS, BRIDGES, STEPS, DAY, makeBridge, makeRows, digital, inWords, label, spoken, ask, sign, wrong, tip, solved, swapped, patience} from '../../dist/river-engine.mjs';

const runs = Number(process.argv[2]) || 1500;
function rng(a) {return () => {a += 0x6D2B79F5; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296;};}
// Reads a time or a length again, separately from the engine.
const wrap = t => ((t % DAY) + DAY) % DAY;
function time(s) {
  let m; s = s.replace(/<\/?b>/g, ''); if ((m = /^(\d+):(\d\d)$/.exec(s))) return wrap(m[1] * 60 + +m[2]);
  if ((m = /^(\d+) o’clock$/.exec(s))) return wrap(m[1] * 60); if ((m = /^half past (\d+)$/.exec(s))) return wrap(m[1] * 60 + 30); if ((m = /^quarter past (\d+)$/.exec(s))) return wrap(m[1] * 60 + 15); if ((m = /^quarter to (\d+)$/.exec(s))) return wrap(m[1] * 60 - 15); assert.fail('unreadable time '+s);
}
const length = s => {const h = /(\d+) (?:h\b|hours?)/.exec(s), m = /(\d+) min/.exec(s); assert.ok(h || m, s); return (h ? h[1] * 60 : 0) + (m ? +m[1] : 0);};
for (let t = 0; t < DAY; t++) {assert.equal(time(digital(t)), t); assert.equal(time(inWords(t)), t);}
assert.equal(digital(swapped(time('3:30'))), '6:15'); assert.equal(digital(swapped(time('9:00'))), '12:45');

let bridges = 0;
for (const bend of BENDS) for (let step = 0; step < STEPS; step++) {
  const seen = new Set(), spots = [0, 0, 0];
  for (let run = 0; run < runs; run++) {
    const r = rng(run * 7919 + step * 101 + bend.kind.length * 13), before = [];
    for (let i = 0; i < BRIDGES; i++) {
      const q = makeBridge(r, bend.kind, step, before), where = bend.kind+' step '+(step + 1)+': '+ask(q)+' '+q.items; before.push(q); bridges++; seen.add(q.t ?? q.from * 1000 + q.d); spots[q.answer]++;
      const told = [...ask(q).matchAll(/<b>(.*?)<\/b>/g)].map(m => m[1]), read = q.kind === 'long' ? length : time;
      const want = q.kind === 'long' ? wrap(time(told[1]) - time(told[0])) : q.kind === 'later' ? wrap(time(told[0]) + (/later/.test(told[1]) ? 1 : -1) * length(told[1])) : q.show === 'digits' ? q.t : time(told[0]);
      assert.equal(q.items.length, 3, where); assert.equal(new Set(q.items).size, 3, where); q.items.forEach((v, n) => {
        assert.equal(read(label(q, n)), v, where); assert.equal(v === want, n === q.answer, 'only one arch is right: '+where); if (q.show === 'long') assert.equal(length(spoken(q, n)), v);
        // Clocks that look alike would be unfair.
        if (q.kind !== 'long' && n !== q.answer) assert.ok(Math.min(wrap(v - q.t), wrap(q.t - v)) >= 5, where);
        if (n === q.answer) return; const why = wrong(q, n); assert.ok(!/undefined|NaN/.test(why) && why.length < 110, why); const m = /^(.+) after (\S+) is (\S+)\.$/.exec(why); if (m) assert.equal(wrap(time(m[2]) + length(m[1])), time(m[3]), why); if (q.show === 'digits') assert.ok(!why.replace(/That arch says \S+/, '').includes(digital(q.t)), 'gives it away: '+why);
      });
      if (q.show === 'clock') q.items.forEach((_, n) => assert.ok(!/\d:\d/.test(spoken(q, n)), spoken(q, n)));
      const hint = tip(q); assert.ok(!/undefined|NaN/.test(hint+solved(q)+sign(q)) && hint.length < 150, hint); for (const m of hint.matchAll(/(\d+:\d\d) to (\d+:\d\d) is ([^.]+)\. Then (.+) more/g)) {assert.equal(wrap(time(m[1]) + length(m[3])), time(m[2]), hint); assert.equal(length(m[3]) + length(m[4]), q.d, hint);}
      const go = /to (\d+:\d\d) first\. That’s (.+), with (.+) to go/.exec(hint); if (go) assert.equal(length(go[2]) + length(go[3]), Math.abs(q.by), hint);
      if (step < 3 || bend.kind !== 'five') assert.ok(q.kind === 'long' || q.items.every(v => v % 5 === 0), where);
    }
  }
  assert.ok(seen.size > 9, bend.kind+' step '+(step + 1)+' variety '+seen.size); for (const n of spots) assert.ok(n > runs * BRIDGES * .25, 'the right arch moves around: '+spots);
}
// There is always a way through the logs and rocks.
for (let run = 0; run < 4000; run++) for (const row of makeRows(rng(run), 3)) assert.ok(row.length === 3 && row.some(v => v === '' || v === 'feather'));
const q = {kind:'hour'}; assert.equal(patience('calm', q, 0), 0); assert.ok(patience('brisk', q, 0) > patience('storm', q, 0));
console.log(bridges+' bridges checked.');
