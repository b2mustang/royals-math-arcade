// Checks how the croplings move: feet that are down stay put on the ground, legs never change length or jump, and each one's
// pictures are there. Run: node docs/art-brief/check-croplings.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CROPLINGS, skeleton, wandered} from '../../dist/croplings.mjs';

const CELL = 256, CELLS = {gourdhorn:2, rollymelon:2, leekhopper:1, cottonmoth:5, 'eggplant-ant':2}, far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
assert.deepEqual(Object.keys(CROPLINGS).sort(), Object.keys(CELLS).sort());
for (const [name, cells] of Object.entries(CELLS)) {
  const b = readFileSync(new URL('../../dist/assets/croplings/'+name+'.webp', import.meta.url)), at = b.indexOf('VP8X') + 12; assert.ok(at > 12, name);
  assert.deepEqual([b.readUIntLE(at, 3) + 1, b.readUIntLE(at + 3, 3) + 1], [CELL * cells, CELL], name+' has the wrong size');
  const K = CROPLINGS[name], still = skeleton(name, 5, true); assert.deepEqual(still, skeleton(name, 9, true), name+' should keep still');
  if (K.float) {assert.equal(still.legs.length, 0); for (let i = 0; i < 400; i++) {const s = skeleton(name, i / 60); assert.ok(s.beat >= 0 && s.beat <= 1 && s.y < -15, name+' should hover');} continue;}
  assert.ok(still.legs.length >= 6 && still.legs.length % 2 === 0, name+' needs six legs or more'); assert.ok(still.legs.every(l => Math.abs(l.pts[2][1] - (l.far ? 229 : 236)) < .01), name+' should stand on the ground');
  let before = null, planted = 0, steps = 0, slide = 0, jump = 0, down = 99;
  for (let i = 0; i < 1200; i++) {
    const t = i / 120, s = skeleton(name, t), go = wandered(name, CELL, t); let on = 0;
    s.legs.forEach((l, n) => {
      const ground = l.far ? 229 : 236, [hip, knee, foot] = l.pts; assert.ok(l.pts.flat().every(Number.isFinite)); assert.ok(foot[1] <= ground + .01, name+' has a foot in the ground'); if (foot[1] > ground - .01) on++;
      if (!before) return; const old = before.s.legs[n].pts, was = old[2][1] > ground - .01, is = foot[1] > ground - .01;
      if (was && is) {planted++; slide = Math.max(slide, Math.abs(foot[0] + go - old[2][0] - before.go));} if (was && !is) steps++;
      // A bent leg keeps the length of its bones; a straight one may reach a little.
      for (const [a, b] of [[0, 1], [1, 2]]) jump = Math.max(jump, far(l.pts[a], old[a]), Math.abs(far(l.pts[a], l.pts[b]) - far(old[a], old[b])) * 3);
    });
    if (!K.leap) down = Math.min(down, on); before = {s, go};
  }
  assert.ok(planted > 1000 && steps > 10, name+' should walk'); assert.ok(slide < .02, name+' slides '+slide); assert.ok(jump < 14, name+' jumps '+jump); if (!K.leap) assert.ok(down >= still.legs.length / 2, name+' needs half its feet down');
  console.log(name.padEnd(13), still.legs.length+' legs,', steps+' steps, feet slide', slide.toFixed(3)+', biggest move in a frame', jump.toFixed(1));
}
console.log('Croplings: all good.');
