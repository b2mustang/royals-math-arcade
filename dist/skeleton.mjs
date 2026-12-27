// Leo's skeleton, the same one he has in Blender (leo-skin.mjs holds its joints). climb-motion.mjs turns the joints,
// leo-soft.mjs moves his cape, tail and mane, and leo-paint.mjs bends his painted pieces over the bones.
// Lengths are 1/256 of his height, with the ground under him at y = 0. Arm angles are in degrees, seen with Leo facing right:
//   0 hangs straight down, 90 points ahead, 180 points up and -90 points out behind him.
import {BONES} from './leo-skin.mjs';
export const BONE = {upper:35, fore:38, thigh:47, shin:45};
export const HIP = -104, SOLE = 13;
const deg = Math.PI / 180, wrapped = a => a - 360 * Math.round(a / 360);
const between = (lo, n, hi) => Math.max(lo, Math.min(hi, n));
export function ramp(t, a, b) {const k = between(0, (t - a) / (b - a), 1); return k * k * (3 - 2 * k);}
const mix = (a, b, k) => a + (b - a) * k;

// How far each joint can go. An elbow folds forward only, except when the arm is lifted overhead: the shoulder has then
// rolled over, and the same fold brings the paw up and in.
export const LIMIT = {elbow:[4, 138], side:-112, wrist:126, free:[-78, 178], knee:[5, 138], ankle:[-54, 66]};
export function elbowRange(shoulder) {
  const a = wrapped(shoulder), out = a > 0 ? a - 360 : a, side = ramp(-out, 42, 72) * (1 - ramp(-out, 195, 250));
  return [LIMIT.elbow[0] + (LIMIT.side - LIMIT.elbow[0]) * side, LIMIT.elbow[1]];
}

// ---------- Bones ----------
// Each bone carries a map [a, b, c, d, e, f] from where things lie on Leo at rest to where they are now.
export const ID = Object.fromEntries(BONES.map((b, i) => [b[0], i]));
const joint = name => {const b = BONES[ID[name]]; return {x:b[1], y:b[2]};};
export const spot = (m, x, y) => ({x:m[0] * x + m[2] * y + m[4], y:m[1] * x + m[3] * y + m[5]});
function placed(x, y, angle, home) {const c = Math.cos(angle), s = Math.sin(angle); return [c, s, -s, c, x - c * home.x + s * home.y, y - s * home.x - c * home.y];}
// Turn a bone on its joint, after its parent has moved it. dx, dy shift the joint and sx, sy stretch the piece.
export function turn(M, name, angle = 0, dx = 0, dy = 0, sx = 1, sy = 1) {
  const i = ID[name], [, x, y, parent] = BONES[i], p = M[parent], c = Math.cos(angle), s = Math.sin(angle), a = c * sx, b = s * sx, u = -s * sy, v = c * sy, e = x + dx - a * x - u * y, f = y + dy - b * x - v * y;
  return M[i] = [p[0] * a + p[2] * b, p[1] * a + p[3] * b, p[0] * u + p[2] * v, p[1] * u + p[3] * v, p[0] * e + p[2] * f + p[4], p[1] * e + p[3] * f + p[5]];
}
// The shoulder plate rides on top of the arm. It lifts when the arm does and drapes over it when the arm hangs down.
function plate(up) {
  const d = Math.atan2(Math.sin(up - Math.PI), Math.cos(up - Math.PI)), a = Math.abs(d);
  return mix((d < 0 ? -1.08 : .7) * Math.sin(Math.min(a, Math.PI / 2)), -.3, ramp(a, 2.1, Math.PI));
}
// One leg, from a hip to the spot where the ankle belongs. If a pose asks for more leg than he has, the foot comes to the leg.
function leg(hip, foot) {
  const {thigh, shin} = BONE, dx = foot.x - hip.x, dy = foot.y - hip.y, far = Math.hypot(dx, dy) || 1, span = fold => Math.sqrt(thigh * thigh + shin * shin + 2 * thigh * shin * Math.cos(fold * deg));
  const d = between(span(LIMIT.knee[1]), far, span(LIMIT.knee[0])), a = Math.atan2(dy, dx), lift = Math.acos(between(-1, (thigh * thigh + d * d - shin * shin) / (2 * thigh * d), 1));
  const up = a - lift, kx = hip.x + Math.cos(up) * thigh, ky = hip.y + Math.sin(up) * thigh, x = hip.x + Math.cos(a) * d, y = hip.y + Math.sin(a) * d, low = Math.atan2(y - ky, x - kx);
  const straight = low - Math.PI / 2, tilt = straight + between(LIMIT.ankle[0], wrapped((foot.tilt - straight) / deg), LIMIT.ankle[1]) * deg;
  return {hx:hip.x, hy:hip.y, kx, ky, x, y, up, low, tilt};
}
// How high his ankle must be for the foot to rest on the ground. Heel up, he rolls over the ball of the foot; toes up, over the heel.
const resting = t => t > 0 ? 5.2 + 15.2 * Math.sin(t) + 7.8 * Math.cos(t) : 13 * Math.cos(t) - 7 * Math.sin(t);

// Where every bone is in this pose. `soft` holds what leo-soft.mjs worked out: the give of his body and the nod of his head.
const calm = {squash:0, nod:0, breath:0};
export function frame(p, {squash:q, nod, breath} = calm) {
  const M = [], ln = p.lean, tw = p.twist, up = p.shrug; M[ID.root] = [1, 0, 0, 1, 0, 0];
  // His back bends in three places, and his head gives part of it back to keep his eyes level.
  turn(M, 'hips', .22 * ln - p.hip, p.hipX, p.hipY - HIP); turn(M, 'body', 0, 0, 0, 1 - .6 * q + .4 * breath, 1 + q + breath);
  turn(M, 'spine', .36 * ln + .45 * p.bend); turn(M, 'chest', .42 * ln + .55 * p.bend + p.hip); turn(M, 'front', 0, 9 * tw);
  turn(M, 'head', p.tilt - .7 * p.bend, 4 * tw + p.headX, p.headY); turn(M, 'skull', nod, 0, 0, 1 - .5 * q, 1 + .7 * q); turn(M, 'face', 0, 3.2 * tw + 4 * p.turn, -between(-3, nod * 9 + q * 18, 3));
  for (const s of ['N', 'F']) {
    const near = s === 'N', a = (near ? p.sa : p.free) * deg, fold = (near ? p.near : p.far) * deg;
    turn(M, 'clav' + s, 0, near ? 18 * tw : -13 * tw, (near ? 2 : -2) * tw - up); turn(M, 'upper' + s, -a); turn(M, 'elbow' + s, -fold / 2); turn(M, 'fore' + s, -fold);
    turn(M, 'plate' + s, near ? plate(Math.PI / 2 - a) + 1.08 : -plate(Math.PI / 2 + a) - 1.08);
    if (near) {
      // His fist turns part of the way after the hilt.
      const w = Math.abs(p.wrist), side = p.wrist > 0 ? -1 : 1; turn(M, 'handN', between(-.5, w * deg - 1.727, .5) * ramp(w, 0, 55) * side, 0, 0, side); turn(M, 'sword', -p.wrist * deg);
    } else turn(M, 'handF');
    const l = p.legs[near ? 0 : 1], f = p.feet[near ? 0 : 1], down = 1 - ramp(-l.y - resting(l.tilt), 0, 22);
    M[ID['thigh' + s]] = placed(l.hx, l.hy, l.up - Math.PI / 2, joint('thigh' + s)); turn(M, 'knee' + s, .38 * wrapped((l.low - l.up) / deg) * deg); turn(M, 'shin' + s, l.low - l.up);
    // While he pushes off, his toes stay flat on the ground.
    M[ID['foot' + s]] = placed(l.x, l.y, l.tilt, joint('foot' + s)); turn(M, 'toe' + s, -between(-.25, f.tilt, 1.05) * (.25 + .75 * down));
  }
  return M;
}
// The tip of a sword of this length, or any point along it.
const grip = joint('sword');
export const along = (M, length) => spot(M[ID.sword], grip.x, grip.y + length);

// Works out where every joint is, on the ground under him. `arms` and `legs` are the near side, then the far side.
export function bones(p) {
  p.near = between(...((r, n) => [r[0], n, r[1]])(elbowRange(p.sa), p.se)); p.wrist = between(-LIMIT.wrist, wrapped(p.sw), LIMIT.wrist);
  p.free = between(LIMIT.free[0], wrapped(p.fa), LIMIT.free[1]); p.far = between(LIMIT.elbow[0], p.fe, LIMIT.elbow[1]);
  const c = Math.cos(.22 * p.lean - p.hip), s = Math.sin(.22 * p.lean - p.hip);
  p.legs = p.feet.map((f, i) => {const side = i ? 12 : -12; f.y = Math.min(f.y, -resting(f.tilt)); return leg({x:p.hipX + side * c - 3 * s, y:p.hipY + side * s + 3 * c}, f);});
  const M = frame(p), at = name => spot(M[ID[name]], joint(name).x, joint(name).y);
  p.arms = ['N', 'F'].map(s => {const a = at('upper' + s), e = at('fore' + s), h = at('hand' + s); return {sx:a.x, sy:a.y, ex:e.x, ey:e.y, x:h.x, y:h.y};});
  p.hand = {x:p.arms[0].x, y:p.arms[0].y}; p.offhand = {x:p.arms[1].x, y:p.arms[1].y};
  // The way the sword points: 0 is straight up, and it grows clockwise, so ahead of him is a quarter turn.
  const tip = along(M, 100); p.blade = Math.atan2(tip.x - p.hand.x, p.hand.y - tip.y);
  return p;
}
