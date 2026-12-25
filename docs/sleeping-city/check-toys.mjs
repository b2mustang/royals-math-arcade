// Fills thousands of Toymaker's Row shelves and finds every pattern again. Run: node docs/sleeping-city/check-toys.mjs [runs] [shelf]
import assert from 'node:assert/strict';
import {SHELVES, TOYS, STEPS, HEADS, COLORS, makeShelf, wrongParts, wrong, tip, solved, ask, change, patience, fmt, colorName} from '../../dist/toys-engine.mjs';

const runs = Number(process.argv[2]) || 300, only = Number(process.argv[3]) || 0;
function rng(a) {return () => {a += 0x6D2B79F5; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296;};}
const near = (a, b) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a)), num = s => Number(s.replace(/,/g, '').replace('−', '-'));
// Finds the number rule from the shelf alone: the same step, the same multiple, or a multiple and a bit more.
function rules(shown) {
  const seq = shown.filter((t, i) => (shown[i + 1]?.place === t.place + 1) || shown[i - 1]?.place === t.place - 1), pairs = []; for (let i = 0; i < shown.length - 1; i++) if (shown[i + 1].place === shown[i].place + 1) pairs.push([shown[i].n, shown[i + 1].n]);
  assert.ok(pairs.length >= 2 && seq.length, 'enough neighbors to see the pattern'); const found = [], [[a, b], [c, d]] = pairs;
  if (pairs.every(([x, y]) => near(y - x, b - a))) found.push(n => n + (b - a), n => n - (b - a));
  else if (pairs.every(([x, y]) => near(y * a, b * x))) found.push(n => n * b / a, n => n * a / b);
  else {const m = (d - b) / (c - a), k = b - m * a; assert.ok(pairs.every(([x, y]) => near(y, m * x + k)), 'a rule fits: '+JSON.stringify(shown)); found.push(n => m * n + k, n => (n - k) / m);}
  return found;
}
function extend(q) {
  const [up, down] = rules(q.shown); let t = q.shown.reduce((best, s) => Math.abs(s.place - q.place) < Math.abs(best.place - q.place) ? s : best), n = t.n, p = t.place;
  while (p < q.place) {n = up(n); p++;} while (p > q.place) {n = down(n); p--;} return n;
}
// Every repeat length that explains the shelf has to give the same answer.
function repeats(q, part) {
  const out = new Set(); for (let n = 1; n <= 5; n++) {const spots = {}; let ok = true; for (const t of q.shown) {const k = (t.place - 1) % n; if (spots[k] !== undefined && spots[k] !== t[part]) ok = false; spots[k] = t[part];} if (ok && spots[(q.place - 1) % n] !== undefined && q.shown.length > n) out.add(spots[(q.place - 1) % n]);}
  return [...out];
}
let shelves = 0, slowest = 0, longest = 0; const samples = [];
for (const [s, shelf] of SHELVES.entries()) if (!only || only === s + 1) for (let step = 0; step < STEPS; step++) {
  const seen = new Set(), spots = [0, 0, 0, 0];
  for (let run = 0; run < runs; run++) {
    const r = rng(run * 7919 + step * 101 + s * 13), before = [];
    for (let i = 0; i < TOYS; i++) {
      const t0 = performance.now(), q = makeShelf(r, shelf, step, before); slowest = Math.max(slowest, performance.now() - t0); before.push(q);
      const where = shelf.name+' step '+(step + 1)+' '+q.shown.map(t => t.place+':'+[t.head, t.color, t.n].join('/')).join(' ')+' ?'+q.place;
      assert.ok(!q.shown.some(t => t.place === q.place), where); assert.ok(q.shown.length >= 4 && q.shown.length <= 6, where);
      assert.deepEqual(repeats(q, 'color'), [q.answer.color], 'one color fits: '+where);
      if (q.kind === 'cycle') {assert.deepEqual(repeats(q, 'head'), [q.answer.head], 'one head fits: '+where); assert.ok(q.options.head.length >= 3 && q.options.color.length >= 2, where);}
      else {
        assert.ok(near(extend(q), q.answer.n), 'the number follows the pattern: '+where+' '+extend(q)+' '+q.answer.n); const list = q.options.n;
        assert.ok(list.length === 4 && new Set(list).size === 4 && list.filter(n => near(n, q.answer.n)).length === 1, where+' '+list); spots[list.indexOf(q.answer.n)]++;
        for (const n of list) assert.ok(fmt(n).length <= 6, where+' '+n);
      }
      for (const p of q.parts) assert.ok(q.options[p].includes(q.answer[p]) && q.options[p].length <= 4, where);
      assert.deepEqual(wrongParts(q, q.answer), []);
      for (const p of q.parts) for (const v of q.options[p]) if (v !== q.answer[p]) {const given = {...q.answer, [p]:v}; assert.deepEqual(wrongParts(q, given), [p]); const words = wrong(q, given); assert.ok(words.length > 10 && words.length < 140 && !/undefined|NaN/.test(words), words);}
      const hint = tip(q), done = solved(q); assert.ok(!/undefined|NaN/.test(hint+done+ask(q)+(q.rule ? change(q.rule) : '')) && hint.length < 170, hint); longest = Math.max(longest, hint.length);
      for (const m of (hint+' '+done).matchAll(/([−\d.,]+) ([×÷+−]) ([−\d.,]+) = ([−\d.,]*\d)/g)) {const [a, b, c] = [num(m[1]), num(m[3]), num(m[4])], rest = / (−?[\d.,]+) ([+−]) [\d.,]+ × [\d.,]+ = /.exec(m.input); if (rest && m.input.includes('Toy') && m[2] === '×' && done.includes(m[0])) {const f = num(rest[1]), v = a * b; assert.ok(near(rest[2] === '+' ? f + v : f - v, c), done); continue;} assert.ok(near({'×':a * b, '÷':a / b, '+':a + b, '−':a - b}[m[2]], c), hint+' | '+done);}
      const left = /(\d+) ÷ (\d+) leaves (\d+), so toy \d+ matches toy (\d+)/.exec(hint); if (left) {assert.equal(left[1] % left[2], +left[3]); const twin = q.shown.find(t => t.place === +left[4]); assert.equal(twin?.color, q.answer.color, hint+' '+where);}
      seen.add(q.sign); shelves++; if (run < 1 && i < 1) samples.push(where+'  '+JSON.stringify(q.options)+'\n   '+hint+'  '+done+'\n   '+wrong(q, {...q.answer, [q.parts[1]]:q.options[q.parts[1]].find(v => v !== q.answer[q.parts[1]])}));
    }
  }
  assert.ok(seen.size > 25, shelf.name+' step '+(step + 1)+' variety '+seen.size); if (shelf.kind !== 'cycle') assert.ok(spots.filter(n => n > runs * TOYS * .06).length >= 3, shelf.name+' step '+(step + 1)+' answer places '+spots);
}
assert.ok(HEADS.length === 4 && COLORS.every(c => colorName(c))); assert.equal(patience('calm', SHELVES[0], 5), 0); assert.ok(patience('brisk', SHELVES[0], 0) > patience('storm', SHELVES[0], 0));
if (process.argv[4]) console.log(samples.join('\n'));
console.log(shelves+' shelves checked. Slowest to make: '+slowest.toFixed(1)+' ms. Longest tip: '+longest);
