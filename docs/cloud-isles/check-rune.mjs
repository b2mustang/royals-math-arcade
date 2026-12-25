// Opens thousands of Rune Vault doors and proves each one is fair. Run: node docs/cloud-isles/check-rune.mjs [runs] [chamber]
// Give a chamber (1 to 5) to check just that one, so the five can run side by side.
import assert from 'node:assert/strict';
import {W, H, LEO, LAMB, OWL, HEROES, STEPS, PENALTY, ROOMS, CHAMBERS, readRoom, canEnter, beside, route, step as walk, solve, work, fill, opens, isSign, makeRoom, goalFor, answer, tip, wrong, write, say, reason, patience, bracketsMatter, reach, blocked} from '../../dist/rune-engine.mjs';

const runs = Number(process.argv[2]) || 300, only = Number(process.argv[3]) || 0;
function rng(a) {return () => {a += 0x6D2B79F5; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296;};}
// Work a sum out again with JavaScript's own order of operations, separately from the engine.
const truth = tokens => Function('return '+tokens.map(t => typeof t === 'number' ? '('+t+')' : ({'×':'*', '÷':'/', '−':'-'})[t] || t).join(' '))();
const close = (a, b) => Math.abs(a - b) < 1e-9;
assert.equal(truth([3, '+', 4, '×', 2]), 11); assert.equal(work([3, '+', 4, '×', 2]).value, 11); assert.equal(work([3, '+', 4, '×', 2]).steps[0].why, 'times');
assert.equal(write([5, '−', -2]), '5 − (−2)'); assert.equal(write(['(', -6, '+', 12, ')', '×', 8]), '(−6 + 12) × 8'); assert.equal(say(-3), '−3');
assert.deepEqual(work([18, '−', '(', 7, '−', 5, ')', '×', 4]).steps.map(s => s.value), [2, 8, 10]);

// ---------- The rooms ----------
// Every place the three heroes can get to, together, from the start.
function everywhere(room, inner) {
  const pack = s => ((s.at[0] * 63 + s.at[1]) * 63 + s.at[2]) * 2 + (s.lever ? 1 : 0), open = q => {const l = q & 1; q >>= 1; return {at:[Math.floor(q / 3969), Math.floor(q / 63) % 63, q % 63], lever:Boolean(l), inner};};
  const from = pack({at:room.start, lever:false}), seen = new Uint8Array(63 ** 3 * 2), order = [from], back = new Map(); seen[from] = 1;
  for (const q of order) {
    const s = open(q);
    for (let hero = 0; hero < 3; hero++) for (const t of beside(s.at[hero])) if (canEnter(room, s, hero, t)) {
      const to = pack(walk(room, s, hero, t)); let list = back.get(to); if (!list) back.set(to, list = []); list.push(q);
      if (!seen[to]) {seen[to] = 1; order.push(to);}
    }
  }
  // Now backwards: which of those can still get everyone back to where they started?
  const home = new Uint8Array(seen.length), queue = [from, from | 1].filter(q => seen[q]); for (const q of queue) home[q] = 1;
  for (const q of queue) for (const p of back.get(q) || []) if (!home[p]) {home[p] = 1; queue.push(p);}
  const tiles = new Set(); for (const q of order) {assert.ok(home[q], 'someone is stuck: '+JSON.stringify(open(q))); for (const t of open(q).at) tiles.add(t);}
  return {tiles, count:order.length};
}
let states = 0;
for (const [c, pair] of ROOMS.entries()) if (!only || only === c + 1) for (const layout of pair) {
  assert.ok(layout.map.length === H && layout.map.every(row => row.length === W && /^[#.oghHpqLbdABC1-6]+$/.test(row)));
  const room = readRoom(layout), places = Object.keys(room.stones), where = CHAMBERS[c].name+' '+pair.indexOf(layout), start = {at:room.start, lever:false, inner:false};
  for (const hero of [LEO, LAMB, OWL]) {
    const can = reach(room, start, hero);
    room.tiles.forEach((t, i) => {if (t === '#') return; assert.equal(can.has(i), Boolean(route(room, start, hero, i)), where+' reach '+i); if (!can.has(i)) {const w = blocked(room, start, hero, i); assert.ok(!/undefined|\w The /.test(w) && w.length < 90, w);}});
  }
  assert.equal(places.length, 6); assert.ok(room.start.every(t => t >= 0));
  const text = layout.map.join('');
  if (text.includes('h')) assert.ok(room.heavy >= 0, where); if (text.includes('q')) assert.ok(room.light >= 0, where); if (text.includes('b')) assert.ok(text.includes('L'), where);
  // Nobody can get stuck, and every stone can be fetched. In the last chamber two of them wait behind the inner door.
  const shut = everywhere(room, false), free = everywhere(room, true); states += shut.count + free.count;
  for (const p of places) {assert.ok(free.tiles.has(room.stones[p]), where+' stone '+p); assert.equal(shut.tiles.has(room.stones[p]), !layout.left || layout.left.includes(p), where+' stone '+p+' and the inner door');}
  if (!layout.left) assert.ok(!text.includes('d'));
  for (const [need, par] of Object.entries(layout.needs)) {
    const goals = need.split('').map(p => room.stones[p]), first = layout.left ? goals.slice(0, 3) : [], path = solve(room, start, goals, first);
    assert.equal(path.length, par, where+' '+need);
    // Walk the shortest way, one step at a time.
    let s = start; const got = new Set();
    for (const [hero, t] of path) {
      if (first.length && first.every(g => got.has(g))) s = {...s, inner:true};
      assert.ok(beside(s.at[hero]).includes(t) && canEnter(room, s, hero, t), where+' '+need+' step to '+t); s = walk(room, s, hero, t); if (goals.includes(t)) got.add(t);
    }
    assert.equal(got.size, goals.length); assert.ok(new Set(path.map(p => p[0])).size >= 2, where+' '+need+' needs a team');
    // No hero can fetch them all alone.
    for (const hero of [LEO, LAMB, OWL]) assert.ok(!goals.every(g => route(room, {...start, inner:true}, hero, g)), where+' '+need+' is too easy for '+HEROES[hero]);
    assert.ok(goalFor(par) >= par + 6 && goalFor(par) > par && par >= 15 && par <= 41, where+' '+par);
  }
}

// ---------- The doors ----------
function* orders(list, n) {if (!n) {yield []; return;} for (let i = 0; i < list.length; i++) for (const rest of orders([...list.slice(0, i), ...list.slice(i + 1)], n - 1)) yield [list[i], ...rest];}
let doors = 0, slowest = 0, lures = 0;
for (const [c, chamber] of CHAMBERS.entries()) if (!only || only === c + 1) for (let step = 0; step < STEPS; step++) {
  const seen = new Set(), used = new Set();
  for (let run = 0; run < runs; run++) {
    const r = rng(run * 7919 + step * 101 + c * 13), t0 = performance.now(), q = makeRoom(r, chamber, c, step); slowest = Math.max(slowest, performance.now() - t0);
    assert.equal(q.stones.length, 6); assert.equal(new Set(q.stones.map(s => String(s.v))).size, 6, 'no two stones match'); used.add(q.which+q.need);
    assert.equal(q.doors.length, c === 4 ? 2 : 1); assert.ok(q.goal === goalFor(q.par) && q.goal > q.par);
    for (const s of q.stones) assert.ok(isSign(s.v) ? chamber.signs.includes(s.v) : Number.isInteger(s.v) && s.v && Math.abs(s.v) <= 12 && (c === 3 || s.v > 0), String(s.v));
    for (const [n, door] of q.doors.entries()) {
      const have = q.stones.filter(s => n || !q.layout.left || q.layout.left.includes(s.place)), want = door.frame.filter(t => t === 'N' || t === 'S'), where = chamber.name+' step '+(step + 1)+' '+door.frame.join(' ')+' = '+door.target+' from '+have.map(s => s.v).join(' ');
      assert.ok(Number.isInteger(door.target) && Math.abs(door.target) <= 99 && (c === 3 || door.target > 0), where); assert.equal(want.length, 3, where); assert.equal(door.need.length, 3);
      assert.ok(!have.some(s => s.v === door.target && door.need.includes(s.place)), 'the target is on a stone it needs: '+where);
      // Try every stone in every place. Only the stones it needs ever open it.
      let ways = 0, lure = false;
      for (const pick of orders(have, 3)) if (pick.every((s, i) => isSign(s.v) === (want[i] === 'S'))) {
        const values = pick.map(s => s.v), tokens = fill(door, values), v = truth(tokens), done = work(tokens);
        assert.ok(Number.isNaN(v) || close(done.value, v) || done.value === v, where+': '+write(tokens)+' '+done.value+' '+v);
        assert.equal(opens(door, values), close(v, door.target), where);
        if (close(v, door.target)) {
          ways++; assert.deepEqual(pick.map(s => s.place).sort(), [...door.need].sort(), 'another way in: '+where+' with '+values);
          assert.ok(done.steps.length >= 1 && done.steps.every(s => Number.isInteger(s.value) && (c === 3 || s.value >= 0)), where);
          if (c === 2 || n === 1) assert.ok(bracketsMatter(tokens) && !close(truth(tokens.filter(t => t !== '(' && t !== ')')), door.target), 'the brackets matter: '+where);
        } else {
          let l = tokens.filter(t => t !== '(' && t !== ')'), a = l[0]; for (let i = 1; i < l.length; i += 2) a = truth([a, l[i], l[i + 1]]);
          if (close(a, door.target)) lure = true;
          const w = wrong(door, values); assert.ok(!/undefined|NaN|Infinity|e-/.test(w) && w.length < 130, w);
        }
        done.steps.forEach((s, i) => assert.ok(!/undefined/.test(reason(s, i, done.steps))));
      }
      assert.ok(ways >= 1, 'no way in: '+where); if (lure) lures++;
      const shown = answer(door, q.stones).map(p => q.stones.find(s => s.place === p).v); assert.ok(opens(door, shown), where);
      for (let i = 0; i < 4; i++) {const t = tip(door, q.stones, i); assert.ok(!/undefined|NaN/.test(t) && t.length < 150, t);}
      doors++; seen.add(door.frame.join('')+door.target+door.need.map(p => q.stones.find(s => s.place === p).v));
    }
  }
  assert.ok(seen.size > Math.min(60, runs * .3), chamber.name+' step '+(step + 1)+' variety '+seen.size); assert.ok(used.size === 8 || runs < 100, 'every room and every set of stones is used');
}
assert.equal(patience('calm'), 0); assert.ok(patience('brisk') > patience('storm')); assert.ok(PENALTY > 0);
console.log(doors+' doors checked, '+states+' places to stand. '+Math.round(lures / doors * 100)+'% tempt someone who works left to right. Slowest to make: '+slowest.toFixed(0)+' ms');
