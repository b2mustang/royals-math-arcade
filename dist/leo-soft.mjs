// The things on Leo that follow by themselves: his cape, tail, mane, plates and tabard, the give of his body as he lands,
// and the nod of his head. Each is a small weight on a spring, a moment behind the bone it hangs from. The numbers
// come from the Blender file, where one step is a sixtieth of a second.
import {BONES} from './leo-skin.mjs';
import {HIP, ID, frame, ramp, spot, turn} from './skeleton.mjs';
const between = (lo, n, hi) => Math.max(lo, Math.min(hi, n)), mix = (a, b, k) => a + (b - a) * k;
const home = name => [BONES[ID[name]][1], BONES[ID[name]][2]];
// Bone, what it hangs from, where its loose end is, spring, drag, pull of the wind, farthest turn.
const LOOSE = [['maneBack', 'head', [-60, HIP - 74], .20, .62, .30, .34], ['maneTop', 'head', [-2, HIP - 136], .24, .62, .12, .34], ['maneFront', 'head', [40, HIP - 58], .22, .62, .18, .26], ['maneLow', 'head', [-32, HIP - 42], .20, .62, .26, .34],
  ['tabard', 'hips', [5, HIP + 50], .13, .74, .8, 1.5], ['tasN', 'hips', [-10, HIP + 31], .26, .6, .25, 1.2], ['tasF', 'hips', [13, HIP + 31], .26, .6, .25, 1.2]];
const TAIL = 9, ROWS = 7, FOLD = 18.5, half = d => {const x = [0, 18, 55, 88, 112], y = [18.5, 20, 27, 34, 37.5]; let i = 1; while (i < 4 && d > x[i]) i++; return mix(y[i - 1], y[i], between(0, (d - x[i - 1]) / (x[i] - x[i - 1]), 1));};
// One spring: [place, speed] moves toward `goal` for h sixtieths of a second.
function pull(s, goal, k, drag, h, reach = 1) {s[1] = (s[1] + (goal - s[0]) * k * h) * drag ** h; s[0] += s[1] * h * reach;}

export const loose = () => ({});
// Moves everything on to this moment and gives back all of his bones. `s` is kept by the caller from frame to frame.
export function follow(s, p) {
  const quiet = p.quiet, now = quiet || p.time === undefined ? 0 : p.time, gone = now - s.time, fresh = quiet || !(gone >= 0 && gone < .3), dt = fresh ? 0 : gone, steps = Math.min(20, Math.ceil(dt * 60 - .001)), h = steps ? dt * 60 / steps : 0;
  const run = p.run || 0, air = Math.max(0, p.capeLift), w = run, gust = Math.max(run, Math.min(1, air) * .5), chest = p.lean + p.bend, lively = quiet ? 0 : 1;
  if (fresh) Object.assign(s, {squash:[0, 0], nod:[0, 0], ends:{}, tail:[], cape:[], hipY:p.hipY, chest, fall:0, spin:0, push:[-(run * 10.5 + (1 - run) * 6 * air), 0], mid:null, beat:[0, 0, 0, 0]});
  s.time = now;
  // Flutter speeds up with the wind, so each beat is counted on from the last one.
  s.beat[0] += dt * (3 + 11 * gust); s.beat[1] += dt * (2 + 8 * gust); s.beat[2] += dt * (3 + 10 * gust); s.beat[3] += dt * (2.1 + 7 * w);
  if (dt) {
    // Speeds are counted per thirtieth of a second. He squashes as he lands, stretches as he springs, and his head nods late.
    const fall = (p.hipY - s.hipY) / (dt * 30), spin = (chest - s.chest) / (dt * 30), jolt = between(-14, fall - s.fall, 14), swing = between(-.2, spin - s.spin, .2);
    s.fall = fall; s.spin = spin; s.squash[1] += .0042 * jolt; s.nod[1] -= .44 * swing + .0032 * jolt;
    for (let i = 0; i < steps; i++) {pull(s.squash, 0, .2, .74, h); pull(s.nod, 0, .16, .76, h);}
  }
  s.hipY = p.hipY; s.chest = chest;
  const nod = between(-.16, s.nod[0], .16), M = frame(p, {squash:between(-.075, s.squash[0], .075), nod, breath:.007 * (p.breath || 0) * (1 - run)});
  const hips = .22 * p.lean - p.hip, skull = chest + p.tilt - .7 * p.bend + nod;
  for (const [name, parent, end, k, drag, wind, most] of LOOSE) {
    const [x, y] = home(name), A = spot(M[ID[parent]], x, y), L = Math.hypot(end[0] - x, end[1] - y); let aim = spot(M[ID[parent]], ...end);
    if (parent === 'hips') {
      // Cloth and plates hang straight down, and the thigh in front pushes them forward.
      const foot = p.legs[name === 'tasF' ? 1 : 0], a = between(-.5, (foot.x - A.x) * .01, .75) * (name === 'tabard' ? .35 : 1) + p.sit * (name === 'tabard' ? 1 : .5); aim = {x:A.x + L * Math.sin(a), y:A.y + L * Math.cos(a)};
    }
    const q = s.ends[name] ??= [[aim.x, 0], [aim.y, 0]], blow = -gust * wind * (1 + .35 * Math.sin(now * 17 + L)) * lively;
    for (let i = 0; i < steps; i++) {q[0][1] += blow * .5 * h; pull(q[0], aim.x, k * .5, drag ** .5, h, .7); pull(q[1], aim.y, k * .5, drag ** .5, h, .7);}
    let dx = q[0][0] - A.x, dy = q[1][0] - A.y; const d = Math.hypot(dx, dy) || 1; dx *= L / d; dy *= L / d;
    // When he sits, the cloth that would reach through the floor lies over his lap instead.
    if (parent === 'hips') {const room = L * between(0, (-A.y - 6) / (L * 1.22), 1); if (dy > room) {dy = room; dx = Math.sqrt(L * L - dy * dy);}}
    q[0][0] = A.x + dx; q[1][0] = A.y + dy;
    const r = Math.atan2(dy, dx) - Math.atan2(end[1] - y, end[0] - x) - (parent === 'head' ? skull : hips); turn(M, name, between(-most, Math.atan2(Math.sin(r), Math.cos(r)), most));
  }
  // Tail: every joint swings after the one before it. He holds it higher when he is glad and streams it out when he runs.
  const lift = p.tailLift / 40 * (1 - w); let a = Math.PI + .5 - .42 * w - lift * .35 - hips * .6 - p.sit * .45, base = Math.PI - hips;
  for (let i = 0; i < TAIL; i++) {
    const goal = a + lively * Math.sin(s.beat[3] - i * .55) * (.05 + .05 * w), q = s.tail[i] ??= [goal, 0];
    for (let j = 0; j < steps; j++) pull(q, goal, .19 - .011 * i, .78, h, .6);
    turn(M, 'tail' + i, base - q[0]); base = q[0]; a = q[0] - mix(.2 + .1 * i / 8, .05, w) - lift * .06;
  }
  // Cape: every fold turns toward the ground and the air rushing past, a little after the fold above it. In here y grows upward.
  const pins = [0, 1, 2].map(c => spot(M[ID.chest], ...home('cape0' + c))), mid = pins[1], move = s.mid && dt ? [between(-9, (mid.x - s.mid.x) / (dt * 30), 9), between(-9, (s.mid.y - mid.y) / (dt * 30), 9)] : [0, 0], ease = 1 - .72 ** (dt * 30);
  s.mid = {...mid}; s.push[0] += (-(run * 10.5 + (1 - run) * 6 * air) - move[0] * .9 - s.push[0]) * ease; s.push[1] += (-move[1] * .9 - s.push[1]) * ease;
  const put = (r, c, x, y) => {const [u, v] = home('cape' + r + c); turn(M, 'cape' + r + c, 0, x - u, -y - v);}; pins.forEach((q, c) => put(0, c, q.x, -q.y));
  let x = mid.x, y = -mid.y, above = 0;
  for (let r = 0; r < ROWS - 1; r++) {
    const drag = .105 + .012 * r; let g = between(-1.62, Math.atan2(s.push[0] * drag, 1 - Math.min(.72, s.push[1] * drag * .8)), .1) - .07 - .05 * (r / 5) * (1 - w) - chest * .25;
    g += lively * Math.sin(s.beat[0] - r * 1.05) * (.03 + .17 * gust) * (r + 1) / ROWS;
    const q = s.cape[r] ??= [g, 0]; for (let i = 0; i < steps; i++) pull(q, g, .17 - .014 * r, .76, h, .62);
    g = between(-1.95, q[0], .16); if (r) g = between(above - .55, g, above + .55); above = g;
    x += Math.sin(g) * FOLD; y = Math.max(6, y - Math.cos(g) * FOLD);
    const wide = half((r + 1) * FOLD) * (1 - .16 * w + .05 * lively * Math.sin(s.beat[1] - r * .9)), late = 2.2 * lively * Math.sin(s.beat[2] - r) * r / 6, nx = Math.cos(g), ny = Math.sin(g);
    for (const c of [0, 1, 2]) {const k = c - 1; put(r + 1, c, x + k * (nx * wide - ny * late), Math.max(4 + c * .6 + r, y + k * (ny * wide + nx * late)));}
  }
  return M;
}
