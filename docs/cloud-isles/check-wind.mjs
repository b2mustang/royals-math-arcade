// Plays thousands of Windrider Pass rings and proves each one is fair. Run: node docs/cloud-isles/check-wind.mjs [runs] [flight]
// Give a flight (1 to 5) to check just that one, so the five can run side by side.
import assert from 'node:assert/strict';
import {FLIGHTS, STEPS, GATES, SPEEDS, makeGate, land, solutions, sum, num, missed, tip, coach, passed, bounced, landed, patience} from '../../dist/wind-engine.mjs';

const runs = Number(process.argv[2]) || 400, only = Number(process.argv[3]) || 0;
function rng(a) {return () => {a += 0x6D2B79F5; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296;};}
// Read the written sum back as arithmetic, separately from the engine's own adding.
function read(text) {
  const [first, ...rest] = text.split(/ (?=[+−] )/);
  const value = t => Math.round(Number(t.replace(/[()]/g, '').replace('−', '-')) * 10);
  return rest.reduce((h, t) => t[0] === '+' ? h + value(t.slice(2)) : h - value(t.slice(2)), value(first));
}
assert.deepEqual(['3 + (−8)', '−4 − (−2.5)', '−0.3 + 1 − 6'].map(read), [-50, -15, -53]);
let gates = 0, crossings = 0, drifts = 0;
const kinds = {}, first = {}, seen = {};
for (const [f, flight] of FLIGHTS.entries()) if (!only || only === f + 1) for (let step = 0; step < STEPS.length; step++) {
  const S = STEPS[step], places = [];
  for (let run = 0; run < runs; run++) {
    const r = rng(run * 7919 + step * 101 + f * 13);
    let height = null;
    for (let i = 0; i < GATES; i++) {
      const g = makeGate(r, flight, i, height, step), where = flight.name+' step '+(step + 1)+' '+JSON.stringify(g);
      const wins = solutions(g);
      assert.equal(wins.length, 1, 'one way through: '+where);
      assert.equal(read(sum(g, wins[0])), g.target, 'the written sum is right: '+where);
      assert.notEqual(g.start, g.target, where);
      if (height !== null && g.start !== height) drifts++;
      // Every choice keeps the ship on the scale, and a miss is far enough off to see.
      const one = g.items.map((_, n) => [n]), all = g.need === 1 ? one : one.flatMap(([a]) => one.filter(([b]) => b !== a).map(([b]) => [a, b]));
      for (const p of [...one, ...all]) {
        const h = land(g, p);
        assert.ok(Math.abs(h) <= S.max, 'on the scale: '+where);
        assert.equal(read(sum(g, p)), h, where);
        if (h !== g.target) {assert.ok(Math.abs(h - g.target) >= S.gap, 'a visible miss: '+where); assert.ok(missed(g, p).includes(num(h)));}
        else assert.equal(p.length, g.need, 'no shortcut: '+where);
      }
      const values = g.items.map(it => it.kind+it.value);
      assert.equal(new Set(values).size, values.length, 'no repeats: '+where);
      for (const it of g.items) {
        assert.ok(it.value && it.value % S.unit === 0, where);
        assert.equal(it.move, it.kind === 'gust' ? it.value : -it.value, where);
        assert.ok(it.kind === 'gust' || (it.kind === 'stone') === (it.value < 0), 'stones pull down, balloons lift: '+where);
        kinds[it.kind] = (kinds[it.kind] || 0) + 1;
      }
      if (flight.kind === 'cargo') assert.equal(new Set(g.items.map(it => it.kind)).size, 2, where);
      if (flight.kind === 'mix') assert.ok(wins[0].some(n => g.items[n].kind !== 'gust'), 'cargo matters: '+where);
      assert.ok(tip(g).length < 170 && !/undefined|NaN/.test(tip(g)), where);
      if (g.start * g.target < 0) crossings++;
      const spot = wins[0][0]; places[spot] = (places[spot] || 0) + 1;
      (seen[f+':'+step] ??= new Set()).add(g.start+'>'+g.target);
      height = g.target; gates++;
    }
  }
  // The answer isn't always in the same place.
  if (flight.need === 1) for (const n of places) assert.ok(n > runs * GATES / places.length * .7, flight.name+' answer spots '+places);
  assert.ok(seen[f+':'+step].size > (step ? 40 : 14), flight.name+' variety '+seen[f+':'+step].size);
}
// Changing step in the middle of a flight still gives a fair ring.
for (let run = 0; run < runs * 4; run++) {
  const r = rng(run + 5), flight = FLIGHTS[run % 5]; let h = null;
  for (let i = 0; i < 8; i++) {const step = Math.floor(r() * STEPS.length), g = makeGate(r, flight, i, h, step); assert.equal(solutions(g).length, 1); assert.ok(Math.abs(g.start) <= STEPS[step].max); h = g.target;}
}
// The coach: up after three clean, down after two bounces, and one extra step for a perfect first flight.
{
  const c = coach();
  assert.deepEqual([passed(c, true), passed(c, true), passed(c, true), c.step], [0, 0, 1, 1]);
  assert.deepEqual([passed(c, true), passed(c, true), landed(c, true), c.step], [0, 0, 1, 2]);
  assert.equal(landed(c, true), 0);
  assert.deepEqual([bounced(c), passed(c, false), bounced(c), c.step], [0, 0, -1, 1]);
  assert.deepEqual([bounced(c), passed(c, true), bounced(c), c.step], [0, 0, 0, 1], 'a clean ring wipes the slate');
  const low = coach(), high = coach({step:5, flown:true});
  for (let i = 0; i < 9; i++) {bounced(low); passed(high, true);}
  assert.equal(low.step, 0); assert.equal(high.step, 5);
  for (const bad of [null, {}, {step:-1}, {step:6}, {step:'2'}, {step:1.5}]) assert.equal(coach(bad).step, 0);
}
for (const step of STEPS.keys()) for (const need of [1, 2]) {
  assert.equal(patience('calm', {need}, step), 0);
  assert.ok(patience('storm', {need}, step) >= 14 && patience('brisk', {need}, step) > patience('storm', {need}, step));
}
assert.deepEqual([num(-25), num(30), num(0), num(-1)], ['−2.5', '3', '0', '−0.1']);
console.log(gates+' rings checked: '+crossings+' cross zero, '+drifts+' moved the ship to fit.', kinds, Object.keys(SPEEDS).join('/'));
