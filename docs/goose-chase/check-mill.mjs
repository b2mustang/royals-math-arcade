// Makes thousands of sets of stones for the Sum Mill and proves none can be impossible. Run: node docs/goose-chase/check-mill.mjs [runs]
import assert from 'node:assert/strict';
import {GRINDS, SACKS, STEPS, makeStones, rowOf, truth, trueTurns, spend, canFinish, aim, wrong, tip, solved, hops, spoken, text, patience} from '../../dist/mill-engine.mjs';

const runs = Number(process.argv[2]) || 260;
function rng(a) {return () => {a += 0x6D2B79F5; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296;};}
const calc = s => Function('return '+s.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-'))();
const balanced = row => {const [a, b] = text(row).split(' = '); return calc(a) === calc(b) && Number.isInteger(calc(a)) && calc(a) >= 0;};
assert.ok(balanced([12, '=', 5, '+', 7]) && !balanced([3, '×', 4, '=', 7]));

let sets = 0, rows = 0, recarves = 0;
for (const grind of GRINDS) for (let step = 0; step < STEPS; step++) {
  const seen = new Set();
  for (let run = 0; run < runs; run++) {
    const r = rng(run * 7919 + step * 101 + grind.kind.length * 13), mill = makeStones(r, grind.kind, step), where = grind.kind+' step '+(step + 1); sets++;
    assert.equal(mill.rows.length, SACKS); for (const row of mill.rows) {assert.ok(balanced(row), where+' '+text(row)); seen.add(text(row));}
    assert.ok(!balanced(rowOf(mill, mill.turn)), 'starts on a true row: '+where);
    for (const s of mill.stones) assert.ok(s.sign ? s.faces.length === 2 : s.faces.length === SACKS && s.faces.every(f => Number.isInteger(f) && f >= 0 && f < 1000), where);
    if (step > 0 && grind.kind !== 'groups') for (const s of mill.stones) if (!s.sign && step > 1) assert.equal(new Set(s.faces).size, SACKS, 'no number twice on a stone: '+where);
    assert.ok(canFinish(mill, SACKS), where);
    // Every row the engine calls true is true, and it misses none.
    const all = []; const walk = (i, turn) => {if (i === mill.stones.length) {all.push(turn); return;} mill.stones[i].faces.forEach((_, f) => walk(i + 1, [...turn, f]));}; walk(0, []);
    const good = new Set(trueTurns(mill).map(String)); for (const turn of all) {
      const row = rowOf(mill, turn); assert.equal(balanced(row), good.has(String(turn)), text(row)); assert.equal(truth(row), balanced(row)); if (balanced(row) || r() > .3) continue;
      const why = wrong(row); assert.ok(!/undefined|NaN|Infinity/.test(why) && why.length < 110, why);
      for (const m of why.matchAll(/(\d+ [+−×÷] \d+) is (\d+)/g)) assert.equal(calc(m[1]), Number(m[2]), why); assert.ok(!/[+−×÷=]/.test(spoken(row)), spoken(row));
    }
    // A child who takes any true row they like: either the rest still works, or the miller chalks up new numbers.
    let m = mill, left = SACKS; while (left) {
      const turns = trueTurns(m); if (!turns.length) {m = makeStones(r, grind.kind, step, left); recarves++; continue;}
      const hint = tip(m, left); assert.ok(hint && !/undefined|NaN/.test(hint) && hint.length < 120, hint); assert.ok(aim(m, left));
      const t = turns[Math.floor(r() * turns.length)], row = rowOf(m, t); assert.ok(balanced(row)); assert.ok(!/undefined/.test(solved(row))); for (const h of hops(row)) assert.equal(h.from + h.by * h.times, h.to, text(row));
      spend(m, t).forEach((u, i) => {m.stones[i].used = u;}); left--; rows++;
    }
    // “Show me” always finishes without new numbers.
    const again = makeStones(rng(run + 5), grind.kind, step); for (let n = SACKS; n; n--) {const t = aim(again, n); assert.ok(t && truth(rowOf(again, t))); spend(again, t).forEach((u, i) => {again.stones[i].used = u;});}
  }
  assert.ok(seen.size > 9, grind.kind+' step '+(step + 1)+' variety '+seen.size);
}
const mill = makeStones(rng(1), 'plus', 1); assert.equal(patience('calm', mill), 0); assert.ok(patience('brisk', mill) > patience('storm', mill));
console.log(sets+' sets of stones and '+rows+' rows checked. New numbers were chalked up '+recarves+' times.');
