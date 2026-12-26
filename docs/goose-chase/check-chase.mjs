// Checks the finale's plan and thousands of its questions. Run: node docs/goose-chase/check-chase.mjs [runs]
import assert from 'node:assert/strict';
import {KINDS, KEYS, LAST, LEAPS, planDashes, makeQuestion, ask, board, wrong, tip, solved, spoken, shows, patience} from '../../dist/chase-engine.mjs';
import {truth} from '../../dist/mill-engine.mjs';
import {fits} from '../../dist/stalk-engine.mjs';

const runs = Number(process.argv[2]) || 900;
function rng(a) {return () => {a += 0x6D2B79F5; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296;};}
// One dash from each place, and the last from the one with the most misses for each round played.
for (const [log, last] of [[[], 'river'], [[{misses:9, rounds:5}, {misses:1, rounds:5}, {misses:0, rounds:5}, {misses:2, rounds:5}], 'fair'], [[{misses:3, rounds:30}, {misses:2, rounds:5}], 'mill'], [[null, {misses:-4}, {misses:'x'}, {}], 'river']]) {
  const plan = planDashes(log); assert.equal(plan.length, 5); assert.deepEqual([...plan.slice(0, 4).map(d => d.kind)].sort(), [...KINDS].sort()); assert.equal(plan[4].kind, last); assert.equal(plan[4].name, LAST); assert.ok(plan.every(d => d.intro && KEYS[d.kind]));
}
let made = 0;
for (const kind of KINDS) for (let step = 0; step < 6; step++) {
  const spots = [0, 0, 0, 0];
  for (let run = 0; run < runs; run++) {
    const r = rng(run * 7919 + step * 101 + kind.length * 13), before = [];
    for (let i = 0; i < LEAPS; i++) {
      const s = makeQuestion(r, kind, 0, step, before), where = kind+' step '+(step + 1)+': '+ask(s)+' ['+s.items.map(o => o.label).join(' | ')+']'; before.push(s); made++; spots[s.best]++;
      assert.ok(s.items.length === (kind === 'fair' || kind === 'mill' ? 4 : 3), where); assert.equal(new Set(s.items.map(o => o.label)).size, s.items.length, where); assert.ok(s.best >= 0, where);
      s.items.forEach((o, n) => {
        const good = kind === 'fair' ? o.v === s.q.goal : kind === 'mill' ? truth(s.row.map((p, k) => k === s.at ? o.v : p)) : kind === 'stalk' ? fits(s.q, n) : o.v === (s.q.d ?? s.q.t); assert.equal(good, n === s.best, 'only one works: '+where);
        assert.ok(o.label.length < 16, where); if (n !== s.best) {const why = wrong(s, n); assert.ok(!/undefined|NaN|Infinity/.test(why) && why.length < 130, why);}
      });
      // A picture question also has a description, and counting it up gives the right answer.
      if (s.kind === 'fair' && s.picture) {const parts = [...shows(s).matchAll(/(\d+) (thousand|hundred|ten|one)s?/g)]; assert.equal(parts.reduce((a, [, n, u]) => a + n * {thousand:1000, hundred:100, ten:10, one:1}[u], 0), s.items[s.best].v, shows(s));}
      if (s.kind === 'river' && !['later', 'long'].includes(s.q.kind)) assert.match(shows(s), /short hand .*\d.* long hand .*\d/);
      for (const words of [ask(s), board(s), tip(s), solved(s), spoken(s), shows(s)]) assert.ok(!/undefined|NaN/.test(words) && words.length < 170, words); assert.ok(!/<|▢/.test(spoken(s)), spoken(s));
    }
    assert.equal(new Set(before.map(s => ask(s)+board(s)+s.items.map(o => o.label))).size, LEAPS);
  }
  for (const n of spots.slice(0, 3)) assert.ok(n > runs * LEAPS * .15, 'the right one moves around: '+spots);
}
assert.equal(patience('calm', {}, 0), 0); assert.ok(patience('brisk', {}, 0) > patience('storm', {}, 0));
console.log(made+' questions checked.');
