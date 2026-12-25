// Breaks thousands of storm walls and proves each one is fair. Run: node docs/cloud-isles/check-dragon.mjs [runs]
import assert from 'node:assert/strict';
import {HITS, KINDS, WALLS, HEART, KEYS, planWalls, trouble, makeStrike, strikes, solve, tip, missed, short, patience, solved} from '../../dist/dragon-engine.mjs';
import {ONE, plain} from '../../dist/potion-engine.mjs';
import {isSign} from '../../dist/rune-engine.mjs';

const runs = Number(process.argv[2]) || 300, STEPS = 6;
function rng(a) {return () => {a += 0x6D2B79F5; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296;};}

// ---------- Leaning toward what's hard ----------
assert.deepEqual(planWalls([]).map(w => w.kind), ['wind', 'potion', 'bay', 'vault', 'vault']);
for (let run = 0; run < 2000; run++) {
  const r = rng(run), log = KINDS.map(() => ({misses:Math.floor(r() * 30), rounds:Math.floor(r() * 24)})), plan = planWalls(log), worst = Math.max(...log.map((q, i) => trouble(q, i)));
  assert.equal(plan.length, 5); assert.equal(new Set(plan.slice(0, 4).map(w => w.kind)).size, 4, 'every isle has a wall');
  assert.equal(trouble(log[KINDS.indexOf(plan[4].kind)], KINDS.indexOf(plan[4].kind)), worst, 'the last wall is the hardest isle'); assert.equal(plan[4].name, HEART);
  assert.deepEqual(planWalls(log), plan, 'the plan stays the same while you play'); for (const w of plan) assert.ok(w.intro.length < 150 && w.name);
}
for (const bad of [null, undefined, [], [null], [{misses:'x'}], [{}, {}, {}, {misses:-1, rounds:0}]]) assert.equal(planWalls(bad || undefined).length, 5);
assert.equal(new Set(Object.values(KEYS)).size, 4);

// ---------- The strikes ----------
function* orders(list, n) {if (!n) {yield []; return;} for (let i = 0; i < list.length; i++) for (const rest of orders([...list.slice(0, i), ...list.slice(i + 1)], n - 1)) yield [list[i], ...rest];}
const subsets = n => Array.from({length:(1 << n) - 1}, (_, m) => Array.from({length:n}, (_, i) => i).filter(i => m + 1 >> i & 1));
let count = 0, slowest = 0;
for (const kind of KINDS) for (let step = 0; step < STEPS; step++) {
  const seen = new Set();
  for (let run = 0; run < runs; run++) {
    const r = rng(run * 7919 + step * 101 + KINDS.indexOf(kind) * 13), before = [];
    for (let i = 0; i < HITS + 3; i++) {
      const t0 = performance.now(), s = makeStrike(r, kind, i, step, before); slowest = Math.max(slowest, performance.now() - t0); before.push(s); count++;
      const right = solve(s), where = kind+' step '+(step + 1);
      assert.ok(strikes(s, right), 'the answer works: '+where); let ways = 0, wrongs = [];
      if (kind === 'wind') {
        const {gate} = s; assert.ok(gate.items.every(it => it.kind === 'gust') && gate.items.length <= 4);
        for (const p of subsets(gate.items.length)) if (p.length === gate.need) strikes(s, p) ? ways++ : wrongs.push(p);
        assert.ok(gate.start + right.reduce((n, k) => n + gate.items[k].value, 0) === gate.target); if (gate.need === 1) assert.equal(ways, 1, where); seen.add(gate.start+'>'+gate.target);
      } else if (kind === 'potion') {
        const {lock} = s; assert.equal(lock.ways, 1); for (const p of subsets(lock.items.length)) {const v = p.reduce((n, k) => n + lock.items[k].v, lock.start.v); assert.equal(strikes(s, p), v === lock.target.v); if (v === lock.target.v) ways++; else if (v > lock.target.v) wrongs.push(p); else assert.ok(!/lock|undefined|NaN/i.test(short(s, p)), short(s, p));}
        assert.equal(ways, 1, where); assert.ok(lock.target.v <= ONE * 2 && lock.items.length <= 5); seen.add(plain(lock.start)+plain(lock.target)+lock.items.map(plain));
      } else if (kind === 'bay') {
        assert.ok(strikes(s, s.shot.value)); wrongs = [0, .25, .5, .75, 1].map(u => u * s.shot.span).filter(n => !strikes(s, n)); assert.ok(wrongs.length >= 3, where); ways = 1; seen.add(s.shot.text);
      } else {
        assert.equal(s.door.need.length, 3); const want = s.door.frame.filter(t => t === 'N' || t === 'S');
        for (const p of orders(s.stones, 3)) if (p.every((z, n) => isSign(z.v) === (want[n] === 'S'))) {const list = p.map(z => z.place); if (strikes(s, list)) {ways++; assert.deepEqual([...list].sort(), [...s.door.need].sort());} else wrongs.push(list);}
        assert.ok(ways >= 1); assert.ok(!/undefined|NaN/.test(solved(s, right))); seen.add(s.door.frame.join('')+s.door.target);
      }
      assert.ok(wrongs.length, where+' has something to get wrong');
      const text = [tip(s, i), ...wrongs.slice(0, 6).map(w => missed(s, w))]; for (const t of text) assert.ok(t && !/undefined|NaN|Infinity|pumpkin|ring|door|lock/i.test(t) && t.length < 230, where+': '+t);
      assert.equal(patience('calm', s, step), 0); assert.ok(patience('brisk', s, step) > patience('storm', s, step) && patience('storm', s, step) >= 13, where);
    }
  }
  assert.ok(seen.size > Math.min(40, runs * .3), kind+' step '+(step + 1)+' variety '+seen.size);
}
for (const w of Object.values(WALLS)) assert.ok(['gold', 'green', 'blue', 'violet'].includes(w.flame));
console.log(count+' strikes checked. Slowest to make: '+slowest.toFixed(1)+' ms');
