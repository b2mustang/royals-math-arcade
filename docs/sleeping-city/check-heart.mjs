// Asks thousands of Great Heart questions and proves each has one right answer. Run: node docs/sleeping-city/check-heart.mjs [runs]
import assert from 'node:assert/strict';
import {HITS, KINDS, KEYS, LAST, planBeats, trouble, makeQuestion, correct, ask, board, wrong, tip, solved, patience} from '../../dist/heart-engine.mjs';

const runs = Number(process.argv[2]) || 400;
function rng(a) {return () => {a += 0x6D2B79F5; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296;};}
// The beats: every district once, and the hardest one again at the end.
const blank = planBeats(); assert.equal(blank.length, 5); assert.deepEqual(new Set(blank.slice(0, 4).map(b => b.kind)), new Set(KINDS)); assert.equal(blank[4].name, LAST);
for (let i = 0; i < 4; i++) {const log = KINDS.map((_, n) => ({misses:n === i ? 9 : 1, rounds:2})), plan = planBeats(log); assert.equal(plan[4].kind, KINDS[i], 'the last beat is the hardest'); assert.equal(plan[3].kind, KINDS[i]); assert.ok(trouble(log[i], i) > 0);}
assert.equal(new Set(Object.values(KEYS)).size, 4); for (const bad of [null, [], [{}], [{misses:'x'}]]) assert.equal(planBeats(bad || undefined).length, 5);

let asked = 0; const samples = [], places = {};
for (const kind of KINDS) for (let step = 0; step < 6; step++) for (let run = 0; run < runs; run++) {
  const r = rng(run * 7919 + step * 101 + KINDS.indexOf(kind) * 17), before = [];
  for (let i = 0; i < HITS; i++) {
    const s = makeQuestion(r, kind, i, step, before); before.push(s); const n = s.items.length, where = kind+' step '+(step + 1)+' '+board(s)+' '+s.items.map(a => a.label).join(' | ');
    assert.ok(n >= 4 && n <= 5 && new Set(s.items.map(a => a.label)).size === n, where); assert.equal(s.best.length, s.need, where); assert.ok(correct(s, s.best) && !correct(s, []), where);
    let ways = 0; if (s.need === 1) for (let a = 0; a < n; a++) {if (correct(s, [a])) {ways++; continue;} const w = wrong(s, [a]); assert.ok(!/undefined|NaN|floor|lift|lamb|\bDot\b/.test(w) && w.length < 190, w);}
    else for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) {if (correct(s, [a, b])) ways++; else {const w = wrong(s, [a, b]); assert.ok(!/undefined|NaN/.test(w), w);} assert.equal(correct(s, [a, b]), correct(s, [b, a]));}
    assert.equal(ways, 1, 'one right answer: '+where);
    for (const t of [ask(s), board(s), tip(s), solved(s), ...s.items.map(a => a.say)]) assert.ok(t && !/undefined|NaN|\bfloor|\blift\b|lamb|\bDot\b|\btoy\b|scarab/i.test(t) && t.length < 200, kind+': '+t+' / '+where);
    assert.ok(board(s).length < 62, board(s)); places[kind] ||= [0, 0, 0, 0, 0]; if (s.need === 1) places[kind][s.best[0]]++; asked++; if (!run && !i) samples.push(where+'\n   '+ask(s)+'\n   '+tip(s)+'\n   '+wrong(s, s.need > 1 ? [0, 1].some(a => !s.best.includes(a)) ? [0, 1] : [0, 2] : [s.items.findIndex((_, a) => !s.best.includes(a))])+'\n   '+solved(s));
  }
  assert.equal(new Set(before.map(s => board(s)+ask(s))).size, HITS, 'three different questions');
}
for (const [kind, p] of Object.entries(places)) assert.ok(p.slice(0, 4).every(n => n > runs * 6 * HITS * .1), kind+' answers move around: '+p);
assert.equal(patience('calm', {}, 5), 0); assert.ok(patience('brisk', {}, 0) > patience('storm', {}, 0));
if (process.argv[3]) console.log(samples.join('\n'));
console.log(asked+' questions checked.');
