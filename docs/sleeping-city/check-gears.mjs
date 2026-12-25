// Builds thousands of Gear Tower rides and turns every one by hand. Run: node docs/sleeping-city/check-gears.mjs [runs] [landing]
import assert from 'node:assert/strict';
import {LANDINGS, RIDES, STEPS, TOP, BIGGEST, makeRide, ways, works, stops, build, ask, story, wrong, tip, label, fraction, patience} from '../../dist/gears-engine.mjs';

const runs = Number(process.argv[2]) || 300, only = Number(process.argv[3]) || 0;
function rng(a) {return () => {a += 0x6D2B79F5; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296;};}
// Turns the train by counting teeth in whole numbers: each gear in a mesh moves the same teeth as its neighbor. Returns [top, bottom] of a fraction.
function crankIt(g) {
  let top = g.crank * g.turns, bottom = 1; // teeth passed on
  if (g.middle) {top *= g.middle; bottom *= g.middle;}
  if (g.axle) {bottom *= g.axle[0]; top *= g.axle[1];}
  return [top, bottom * g.lift];
}
const same = (g, n) => {const [t, b] = crankIt(g); return Math.abs(t / b - n) < 1e-9;};
const read = s => {const G = {'½':.5, '⅓':1 / 3, '⅔':2 / 3, '¼':.25, '¾':.75}; const m = /^(\d*)([½⅓⅔¼¾]?)$/.exec(s); return m ? Number(m[1] || 0) + (G[m[2]] || 0) : NaN;};
assert.equal(fraction(4.5), '4½'); assert.equal(fraction(8 / 3), '2⅔'); assert.equal(fraction(.5), '½'); assert.equal(fraction(7), '7');

let rides = 0, slowest = 0, longest = 0; const samples = [];
for (const [l, landing] of LANDINGS.entries()) if (!only || only === l + 1) for (let step = 0; step < STEPS; step++) {
  const seen = new Set(), up = [0, 0]; let part = 0;
  for (let run = 0; run < runs; run++) {
    const r = rng(run * 7919 + step * 101 + l * 13), before = [];
    for (let i = 0; i < RIDES; i++) {
      const t0 = performance.now(), q = makeRide(r, landing, step, before); slowest = Math.max(slowest, performance.now() - t0); before.push(q);
      const where = landing.name+' step '+(step + 1)+' '+JSON.stringify(q), list = ways(q);
      assert.ok(list.length === 1 || (q.kind === 'pair' && list.length === 2), 'one way, or two for a pair: '+where); assert.equal(new Set(q.items).size, q.items.length, where); assert.equal(q.items.length, q.kind === 'pair' ? 5 : 4, where);
      for (const w of list) assert.ok(same(build(q, w.map(n => q.items[n])), q.goal), where); const best = list[0].map(n => q.items[n]);
      if (q.kind === 'pair') for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) if (a !== b) assert.equal(same(build(q, [q.items[a], q.items[b]]), q.goal), list.some(w => w[0] === a && w[1] === b), where); assert.ok(works(q, best) && !works(q, []), where);
      assert.ok(q.goal >= 1 && q.goal <= TOP && (step === 5 ? Number.isInteger(q.goal * 2) : Number.isInteger(q.goal)), where); if (!Number.isInteger(q.goal)) part++;
      for (const g of [q.crank, q.lift, q.middle, ...(q.axle || [])]) assert.ok(g === null || (g >= 8 && g <= BIGGEST), where);
      // Every other choice is really wrong, and the words about it are true.
      for (const [n, v] of q.items.entries()) if (q.slots.length === 1 && n !== list[0][0]) {
        assert.ok(!same(build(q, [v]), q.goal), where); const text = wrong(q, [v]), at = stops(q, [v]); assert.ok(same(build(q, [v]), at), where);
        assert.ok(text.includes(at > q.goal ? 'past' : 'short of') && !/undefined|NaN/.test(text) && text.length < 190, text);
      }
      const told = story(q, best), m = / = (\d+) teeth, and (\d+) ÷ (\d+) = (\S+)\.$/.exec(told); if (m) {assert.equal(m[1], m[2]); assert.ok(Math.abs(Number(m[2]) / Number(m[3]) - read(m[4])) < 1e-9, told);} else assert.ok(q.axle, told);
      const axle = /turn the (\d+)-tooth gear (\S+) times?\. .*so (\d+) teeth turn the lift gear (\S+) times?\.$/.exec(told); if (q.axle && axle) {const g = build(q, best); assert.ok(Math.abs(g.crank * g.turns / Number(axle[1]) - read(axle[2])) < 1e-9 && Math.abs(Number(axle[3]) / g.lift - read(axle[4])) < 1e-9, told);}
      const hint = tip(q); assert.ok(!/undefined|NaN|about/.test(hint+ask(q)) && hint.length < 190, hint); for (const e of hint.matchAll(/(\d+[½]?) × (\d+) = (\d+)/g)) assert.equal(read(e[1]) * Number(e[2]), Number(e[3]), hint);
      longest = Math.max(longest, hint.length); assert.ok(label(q, 1).length < 9);
      up[q.goal > q.turns ? 0 : 1]++; seen.add([q.crank, q.lift, q.turns, q.axle, q.middle].join()); rides++;
      if (run < 1 && i < 1) samples.push(where+'\n   '+ask(q)+'\n   '+hint+'\n   '+told);
    }
  }
  assert.ok(seen.size > 18, landing.name+' step '+(step + 1)+' variety '+seen.size); assert.ok(Math.min(...up) > runs * RIDES * .12, landing.name+' step '+(step + 1)+' faster and slower '+up);
  if (step === 5) assert.ok(part > runs * .3, 'half floors come up: '+landing.name+' '+part);
}
assert.equal(patience('calm', {kind:'lift'}, 5), 0); assert.ok(patience('brisk', {kind:'lift'}, 0) > patience('storm', {kind:'lift'}, 0));
if (process.argv[4]) console.log(samples.join('\n'));
console.log(rides+' rides checked. Slowest to make: '+slowest.toFixed(1)+' ms. Longest tip: '+longest);
