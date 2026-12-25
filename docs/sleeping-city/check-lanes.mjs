// Lays out thousands of Lantern Lanes, checks every lamp and walks every one. Run: node docs/sleeping-city/check-lanes.mjs [runs] [lane]
import assert from 'node:assert/strict';
import {LANES, LAMPS, WRONG, STEPS, COLS, ROWS, START, SPEEDS, makeLane, way, open, next, spot, caught, xy, wrong, praise, spoken} from '../../dist/lanes-engine.mjs';

const runs = Number(process.argv[2]) || 150, only = Number(process.argv[3]) || 0;
function rng(a) {return () => {a += 0x6D2B79F5; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296;};}
const calc = text => {const s = text.replace(/% of/g, '/100*').replace(/¼ of/g, '1/4*').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-'); assert.ok(/^[\d.+\-*/ ]+$/.test(s), text); return Function('return '+s)();};
const isPrime = n => {if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true;};
// Reads the sign and decides again, separately from the engine.
function fits(sign, n) {
  let m; const num = s => Number(s);
  if ((m = /^between (\d+) and (\d+)$/.exec(sign))) return n > num(m[1]) && n < num(m[2]);
  if ((m = /^multiples of (\d+)$/.exec(sign))) return n % num(m[1]) === 0;
  if ((m = /^multiples of (\d+) (greater|less) than (\d+)$/.exec(sign))) return n % num(m[1]) === 0 && (m[2] === 'less' ? n < num(m[3]) : n > num(m[3]));
  if ((m = /^multiples of both (\d+) and (\d+)$/.exec(sign))) return n % num(m[1]) === 0 && n % num(m[2]) === 0;
  if ((m = /^odd multiples of (\d+)$/.exec(sign))) return n % num(m[1]) === 0 && n % 2 === 1;
  if ((m = /^factors of (\d+)$/.exec(sign))) return num(m[1]) % n === 0;
  if ((m = /^even factors of (\d+)$/.exec(sign))) return num(m[1]) % n === 0 && n % 2 === 0;
  if ((m = /^factors of (\d+) greater than (\d+)$/.exec(sign))) return num(m[1]) % n === 0 && n > num(m[2]);
  if ((m = /^factors of (\d+) that are multiples of (\d+)$/.exec(sign))) return num(m[1]) % n === 0 && n % num(m[2]) === 0;
  if ((m = /^factors of both (\d+) and (\d+)$/.exec(sign))) return num(m[1]) % n === 0 && num(m[2]) % n === 0;
  if (sign === 'prime numbers') return isPrime(n);
  if ((m = /^primes greater than (\d+)$/.exec(sign))) return isPrime(n) && n > num(m[1]);
  if (sign === 'square numbers') return Number.isInteger(Math.sqrt(n));
  if (sign === 'even square numbers') return Number.isInteger(Math.sqrt(n)) && n % 2 === 0;
  throw new Error('unknown sign: '+sign);
}
let lanes = 0, slowest = 0, longest = '', wide = '', far = 0; const samples = [];
for (const [l, quarter] of LANES.entries()) if (!only || only === l + 1) for (let step = 0; step < STEPS; step++) {
  const signs = new Set(), seen = new Set();
  for (let run = 0; run < runs; run++) {
    const t0 = performance.now(), q = makeLane(rng(run * 7919 + step * 101 + l * 13), l, step); slowest = Math.max(slowest, performance.now() - t0);
    const where = quarter.name+' step '+(step + 1)+' "'+q.rule.sign+'" '+q.lamps.map(a => a.text).join(' | ');
    assert.equal(q.lamps.length, LAMPS + WRONG, where); assert.equal(q.lamps.filter(a => a.fits).length, LAMPS, where);
    assert.equal(new Set(q.lamps.map(a => a.place)).size, LAMPS + WRONG, where); assert.equal(new Set(q.lamps.map(a => a.text)).size, LAMPS + WRONG, where);
    for (const a of q.lamps) {
      assert.ok(Math.abs(calc(a.text) - a.n) < 1e-9, where+' '+a.text); assert.equal(fits(q.rule.sign, calc(a.text)), a.fits, 'the lamp and the sign agree: '+a.text+' '+where);
      assert.ok(open(q, a.place) && a.place !== START, where); const words = a.fits ? praise(q, a) : wrong(q, a); assert.ok(!/undefined|NaN|Infinity/.test(words) && words.length < 110, words);
      for (const m of words.matchAll(/([\d.]+%? (?:[×÷+−]|of) [\d.]+) = ([\d.]*\d)/g)) assert.ok(Math.abs(calc(m[1]) - Number(m[2])) < 1e-9, words); for (const m of words.matchAll(/^([\d.]+) = (\d+ × \d+)/g)) assert.equal(calc(m[2]), Number(m[1]), words);
      const left = /(\d+) ÷ (\d+) is (\d+) with (\d+) left over/.exec(words); if (left) assert.equal(left[2] * left[3] + +left[4], +left[1], words);
      if (a.text.length > longest.length) longest = a.text; assert.ok(!/[×÷−%¼]/.test(spoken(a.text))); seen.add(a.text);
    }
    // Every lamp can be reached without meeting a sentry, whenever Leo sets off, one lamp after another.
    for (const beat of q.beats) {assert.ok(beat.length >= 3 && beat.every(i => open(q, i) && i !== START), where); for (let t = 0; t < 12; t++) {const [a, b] = [xy(spot(beat, t)), xy(spot(beat, t + 1))]; assert.equal(Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]), 1, 'sentries take one step at a time');}}
    let here = START, t = run % 7;
    for (const a of q.lamps.filter(a => a.fits)) {
      const path = way(q, here, a.place, t); assert.ok(path && path.at(-1) === a.place, 'reachable: '+where);
      for (const to of path) {const [x, y] = xy(here), [u, v] = xy(to); assert.ok(open(q, to) && Math.abs(x - u) + Math.abs(y - v) <= 1 && !caught(q, here, to, t), where); assert.ok(!q.beats.some(b => spot(b, t + 1) === to), 'never on a sentry'); here = to; t++;}
      far = Math.max(far, path.length); assert.ok(way(q, START, a.place), where);
    }
    // A sign with two rules has lamps that fit only one of them, so reading half of it isn't enough.
    if (q.kind === 'twin') for (const half of [q.rule.a, q.rule.b]) assert.ok(q.lamps.some(a => !a.fits && half.test(a.n)), 'half a rule is not enough: '+where);
    signs.add(q.rule.sign); lanes++; if (q.rule.sign.length > wide.length) wide = q.rule.sign;
    assert.ok(!/undefined|NaN/.test(q.rule.hint) && q.rule.hint.length < 170, q.rule.hint); if (run < 1) samples.push(where+'\n   '+q.rule.hint+'\n   '+wrong(q, q.lamps.find(a => !a.fits))+'  '+praise(q, q.lamps.find(a => a.fits)));
  }
  assert.ok(seen.size > 15, quarter.name+' step '+(step + 1)+' variety '+seen.size); if (quarter.kind !== 'prime') assert.ok(signs.size > 2, quarter.name+' step '+(step + 1)+' signs '+[...signs]);
}
assert.ok(SPEEDS.calm === 0 && SPEEDS.brisk > SPEEDS.storm); assert.equal(COLS * ROWS, 30); assert.equal(next({houses:[]}, START, 3), -1);
if (process.argv[4]) console.log(samples.join('\n'));
console.log(lanes+' lanes checked. Slowest to make: '+slowest.toFixed(1)+' ms. Longest lamp: '+longest+'. Longest sign: '+wide+'. Longest walk: '+far);
