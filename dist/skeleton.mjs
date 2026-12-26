// Leo's skeleton. His bones never change length, his joints only bend the way joints bend, and every paw, plate and
// sword hangs from the bone above it. climb-motion.mjs turns the joints; climb-hero.mjs dresses the bones.
// Lengths are 1/256 of his height. Arm angles are in degrees, seen with Leo facing right:
//   0 hangs straight down, 90 points ahead, 180 points up and -90 points out behind him.
export const BONE = {upper:35, fore:38, thigh:47, shin:45};
export const HIP = -97, SOLE = 13, NECK = {x:6, y:-56};
const NEAR = {x:-27, y:-49}, FAR = {x:32, y:-46};
const deg = Math.PI / 180, wrapped = a => a - 360 * Math.round(a / 360);
const between = (lo, n, hi) => Math.max(lo, Math.min(hi, n));
function ramp(t, a, b) {const k = between(0, (t - a) / (b - a), 1); return k * k * (3 - 2 * k);}

// How far each joint can go. An elbow folds forward only, except when the arm is lifted out to the side: the shoulder
// has then rolled over, and the same fold brings the paw up and in.
export const LIMIT = {elbow:[4, 138], side:-112, wrist:126, free:[-78, 178], knee:[5, 138], ankle:[-54, 66]};
export function elbowRange(shoulder) {
  const a = wrapped(shoulder), out = a > 0 ? a - 360 : a, side = ramp(-out, 42, 72) * (1 - ramp(-out, 195, 250));
  return [LIMIT.elbow[0] + (LIMIT.side - LIMIT.elbow[0]) * side, LIMIT.elbow[1]];
}
const tip = (x, y, a, length) => ({x:x + Math.sin(a * deg) * length, y:y + Math.cos(a * deg) * length});
// Screen angle of a direction, for turning a painted piece.
const turned = a => Math.PI / 2 - a * deg;
function arm(root, twist, shoulder, fold) {
  const x = root.x, y = root.y + twist, elbow = tip(x, y, shoulder, BONE.upper), hand = tip(elbow.x, elbow.y, shoulder + fold, BONE.fore);
  return {sx:x, sy:y, ex:elbow.x, ey:elbow.y, x:hand.x, y:hand.y, up:turned(shoulder), low:turned(shoulder + fold)};
}
// One leg, from a hip to the spot where the foot belongs. If a pose asks for more leg than he has, the foot comes to the leg.
function leg(hip, foot) {
  const {thigh, shin} = BONE, dx = foot.x - hip.x, dy = foot.y - hip.y, far = Math.hypot(dx, dy) || 1, span = fold => Math.sqrt(thigh * thigh + shin * shin + 2 * thigh * shin * Math.cos(fold * deg));
  const d = between(span(LIMIT.knee[1]), far, span(LIMIT.knee[0])), a = Math.atan2(dy, dx), lift = Math.acos(between(-1, (thigh * thigh + d * d - shin * shin) / (2 * thigh * d), 1));
  const up = a - lift, kx = hip.x + Math.cos(up) * thigh, ky = hip.y + Math.sin(up) * thigh, x = hip.x + Math.cos(a) * d, y = hip.y + Math.sin(a) * d, low = Math.atan2(y - ky, x - kx);
  const straight = low - Math.PI / 2, tilt = straight + between(LIMIT.ankle[0], wrapped((foot.tilt - straight) / deg), LIMIT.ankle[1]) * deg;
  return {hx:hip.x, hy:hip.y, kx, ky, x, y, up, low, tilt};
}
// Works out where every joint is. `arms` and `legs` are the near side, then the far side. Arms are measured from the
// middle of his hips along his leaning back; legs are measured from the ground under him.
export function bones(p) {
  const elbow = between(...((r, n) => [r[0], n, r[1]])(elbowRange(p.sa), p.se)), wrist = between(-LIMIT.wrist, wrapped(p.sw), LIMIT.wrist);
  const free = between(LIMIT.free[0], wrapped(p.fa), LIMIT.free[1]), fold = between(LIMIT.elbow[0], p.fe, LIMIT.elbow[1]);
  p.arms = [arm({x:NEAR.x + 18 * p.twist, y:NEAR.y}, 2 * p.twist, p.sa, elbow), arm({x:FAR.x - 13 * p.twist, y:FAR.y}, -2 * p.twist, free, fold)];
  p.hand = {x:p.arms[0].x, y:p.arms[0].y}; p.offhand = {x:p.arms[1].x, y:p.arms[1].y};
  // The way the sword points: 0 is up, and it grows clockwise.
  p.blade = wrapped(180 - (p.sa + elbow + wrist)) * deg; p.wrist = wrist;
  p.legs = p.feet.map((f, i) => {const side = i ? 1 : -1; return leg({x:p.hipX + side * 12 - 3 * p.twist * side, y:p.hipY + 3 + side * p.lean * 3}, f);});
  return p;
}
// The two arm angles that put a paw on a spot, for writing poses that must touch something.
export function reach(x, y, near = false, twist = 0) {
  const root = near ? {x:NEAR.x + 18 * twist, y:NEAR.y + 2 * twist} : {x:FAR.x - 13 * twist, y:FAR.y - 2 * twist}, {upper, fore} = BONE, dx = x - root.x, dy = y - root.y;
  const d = between(Math.abs(upper - fore) + 1, Math.hypot(dx, dy), upper + fore - .2), fold = 180 - Math.acos((upper * upper + fore * fore - d * d) / (2 * upper * fore)) / deg, lift = Math.acos((upper * upper + d * d - fore * fore) / (2 * upper * d)) / deg;
  return [Math.atan2(dx, dy) / deg - lift, fold].map(Math.round);
}
