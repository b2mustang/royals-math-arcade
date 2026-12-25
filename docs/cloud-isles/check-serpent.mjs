// Throws thousands of Serpent Bay pumpkins and proves each one is fair. Run: node docs/cloud-isles/check-serpent.mjs [runs] [cove]
// Give a cove (1 to 5) to check just that one, so the five can run side by side.
import assert from 'node:assert/strict';
import {COVES, THROWS, STEPS, REACH, SERPENTS, makeShot, judge, tip, fed, missed, answer, between, patience, spoken, fmt} from '../../dist/serpent-engine.mjs';

const runs = Number(process.argv[2]) || 300, only = Number(process.argv[3]) || 0;
function rng(a) {return () => {a += 0x6D2B79F5; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296;};}
const num = s => Number(s.replace(/,/g, ''));
const FRIENDLY = {'a tenth':.1, 'a fifth':.2, 'a quarter':.25, 'a third':1 / 3, half:.5, 'three quarters':.75, 'one and a half times':1.5, 'one and a quarter times':1.25};
// Work a written problem out again, separately from the engine.
function work(text) {
  let m;
  if ((m = /^([\d,.]+)% of ([\d,.]+)$/.exec(text))) return num(m[1]) * num(m[2]) / 100;
  for (const [name, f] of Object.entries(FRIENDLY)) if (text.toLowerCase().startsWith(name+' ')) return f * num(text.slice(name.length).replace(/^ of/, ''));
  const words = text.split(' ');
  let v = num(words[0]);
  for (let i = 1; i < words.length; i += 2) {const n = num(words[i + 1]); v = {'+':v + n, '−':v - n, '×':v * n, '÷':v / n}[words[i]];}
  assert.ok(Number.isFinite(v), 'unreadable: '+text);
  return v;
}
assert.equal(REACH.length, STEPS); assert.equal(SERPENTS.length, THROWS);
assert.equal(work('38 + 51 − 9'), 80); assert.equal(work('48% of 60'), 28.8); assert.equal(work('Three quarters of 400'), 300); assert.equal(fmt(12345.6), '12,345.6'); assert.equal(fmt(1000), '1,000');

let shots = 0, slowest = 0, longest = '', wild = 0;
for (const [c, cove] of COVES.entries()) if (!only || only === c + 1) for (let step = 0; step < STEPS; step++) {
  const seen = new Set(), places = [0, 0, 0];
  for (let run = 0; run < runs; run++) {
    const r = rng(run * 7919 + step * 101 + c * 13), before = [];
    for (let i = 0; i < THROWS; i++) {
      const t0 = performance.now(), s = makeShot(r, cove, i, step, before); slowest = Math.max(slowest, performance.now() - t0); before.push(s);
      const where = cove.name+' step '+(step + 1)+' '+s.text+' on '+s.span, truth = work(s.text), close = n => Math.abs(n - truth) < 1e-6 * Math.max(1, truth);
      assert.ok(close(s.value), 'the answer is right: '+where+' '+s.value);
      assert.ok(Math.abs(s.reach - REACH[step] * s.span) < 1e-9 && s.value > s.span * .14 && s.value < s.span * .93, where);
      assert.equal(judge(s, truth), 'big', 'the exact answer always works');
      // The easy version is worked out right, and it always feeds the serpent.
      assert.ok(Math.abs(work(s.easy) - s.guess) < .01, 'the easy version is right: '+where+' '+s.easy+' '+s.guess);
      assert.notEqual(judge(s, s.guess), 'miss', 'the easy version is close enough: '+where);
      // Numbers read straight off the pumpkin, and misplaced decimal points, never work.
      for (const n of [...s.numbers, truth * 10, truth / 10]) assert.equal(judge(s, n), 'miss', 'a slip works: '+n+' '+where);
      if (/^[\d,.]+ [+−] [\d,.]+$/.test(s.text)) assert.equal(judge(s, s.text.includes('+') ? Math.abs(s.numbers[0] - s.numbers[1]) : s.numbers[0] + s.numbers[1]), 'miss', where);
      // A guess with no thought is right less than one time in five.
      let hits = 0; for (let n = 0; n <= 200; n++) if (judge(s, n * s.span / 200) !== 'miss') hits++;
      assert.ok(hits / 201 < .18 && hits > 0, where+' '+hits);
      assert.ok(s.marks.length >= 2 && s.marks[0] === 0 && s.marks.at(-1) === s.span && s.marks.every(m => Number.isInteger(m)), where);
      const words = [tip(s), fed(s, s.guess), fed(s, truth), missed(s, s.span), missed(s, 0), answer(s), between(s, truth), spoken(s.text)];
      for (const w of words) assert.ok(!/undefined|NaN|\.\d{3}|e-|33\.3%/.test(w) && w.length < 150, where+': '+w);
      assert.ok(tip(s).includes(fmt(s.guess)) && tip(s).includes(' about '), tip(s));
      for (const n of [0, .013, .2, .5, .77, 1]) assert.ok(!/undefined|NaN/.test(between(s, n * s.span)));
      if (s.text.length > longest.length) longest = s.text;
      if (Math.abs(s.guess - truth) > s.reach * .7) wild++;
      places[Math.min(2, Math.floor(truth / s.span * 3))]++; seen.add(s.text); shots++;
    }
    assert.equal(new Set(before.map(b => b.text)).size, THROWS);
  }
  const all = places.reduce((a, b) => a + b); for (const p of places) assert.ok(p > all * .12, cove.name+' step '+(step + 1)+' places '+places);
  assert.ok(seen.size > 45, cove.name+' step '+(step + 1)+' variety '+seen.size);
}
for (const step of [0, 5]) {assert.equal(patience('calm', {}, step), 0); assert.ok(patience('brisk', {}, step) > patience('storm', {}, step) && patience('storm', {}, step) >= 13);}
console.log(shots+' shots checked. Slowest to make: '+slowest.toFixed(1)+' ms. Longest: '+longest);
