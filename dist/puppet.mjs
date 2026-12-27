// Moves everyone who has a skeleton, other than Leo himself: their bones, their walk, and the loose things that follow late.
// The skeletons come from Blender (the *-skin.mjs files) and net-paint.mjs draws the pieces over them. Lengths are the
// character's own units, with the ground at y = 0 and y growing downward. Angles are in radians, clockwise.
export const TAU = Math.PI * 2;
export const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n)), mix = (a, b, k) => a + (b - a) * k;
export const ramp = (n, a, b) => {const k = clamp((n - a) / (b - a)); return k * k * (3 - 2 * k);};
export const spot = (m, x, y) => ({x:m[0] * x + m[2] * y + m[4], y:m[1] * x + m[3] * y + m[5]});
const wrapped = a => Math.atan2(Math.sin(a), Math.cos(a));

// Each bone carries a map [a, b, c, d, e, f] from where things lie at rest to where they are now.
export function skeleton(BONES) {
  const ID = Object.fromEntries(BONES.map((b, i) => [b[0], i])), home = name => {const b = BONES[ID[name]]; return [b[1], b[2]];};
  // Turn a bone on its joint, after its parent has moved it. dx, dy shift the joint and sx, sy stretch the piece.
  function turn(M, name, angle = 0, dx = 0, dy = 0, sx = 1, sy = 1) {
    const i = ID[name], [, x, y, parent] = BONES[i], p = M[parent], c = Math.cos(angle), s = Math.sin(angle), a = c * sx, b = s * sx, u = -s * sy, v = c * sy, e = x + dx - a * x - u * y, f = y + dy - b * x - v * y;
    return M[i] = [p[0] * a + p[2] * b, p[1] * a + p[3] * b, p[0] * u + p[2] * v, p[1] * u + p[3] * v, p[0] * e + p[2] * f + p[4], p[1] * e + p[3] * f + p[5]];
  }
  // Put a bone somewhere, whatever its parent does.
  function put(M, name, x, y, angle = 0) {const [u, v] = home(name), c = Math.cos(angle), s = Math.sin(angle); return M[ID[name]] = [c, s, -s, c, x - c * u + s * v, y - s * u - c * v];}
  return {BONES, ID, home, turn, put, at:(M, name) => spot(M[ID[name]], ...home(name))};
}

// ---------- What each of them was doing a moment ago ----------
const seen = new WeakMap();
// One memory for each character on each canvas. `who` tells two of a kind apart.
export function memory(c, who) {const key = c.canvas || c; let all = seen.get(key); if (!all) seen.set(key, all = {}); return all[who] ??= {soft:{}};}
// One pose melts into the next. Gives back the numbers for this moment, and notes in `it` how much time has passed.
export function settle(it, goal, t, quiet, speed = 13) {
  const gone = it.t === undefined ? -1 : t - it.t; it.fresh = quiet || !(gone >= 0 && gone <= .4); it.dt = it.fresh ? 0 : gone; it.t = t;
  if (it.fresh) {it.soft = {}; return it.now = {...goal};}
  const k = 1 - Math.exp(-gone * speed); for (const n in goal) it.now[n] = mix(it.now[n], goal[n], k); return it.now;
}

// ---------- Loose things ----------
// A spring, [place, speed], moves toward its goal for h sixtieths of a second.
function pull(s, goal, k, drag, h, reach = 1) {s[1] = (s[1] + (goal - s[0]) * k * h) * drag ** h; s[0] += s[1] * h * reach;}
// list: {bone, on (what holds it), end (its loose end), k (spring), drag, wind, most (farthest turn), hang (1 points at the ground,
// 0 keeps to its holder), push (an extra turn)}. rise: how far the whole body is off the ground, which these things feel too.
export function follow(S, M, it, list, {t = 0, wind = 0, rise = 0, quiet = false} = {}) {
  const steps = Math.min(20, Math.ceil(it.dt * 60 - .001)), h = steps ? it.dt * 60 / steps : 0;
  for (const {bone, on, end, k = .2, drag = .7, wind:catches = 0, most = 1, hang = 0, push = 0} of list) {
    // A turned-over holder (someone looking back) turns everything that hangs from it over too.
    const [x, y] = S.home(bone), m = M[S.ID[on]], A = spot(m, x, y), u = end[0] - x, v = end[1] - y, L = Math.hypot(u, v), side = m[0] * m[3] < m[1] * m[2] ? -1 : 1, held = Math.atan2(m[1] * u + m[3] * v, m[0] * u + m[2] * v);
    const a = held + wrapped(Math.atan2(v, side * u) - held) * hang + side * push, ax = A.x + L * Math.cos(a), ay = A.y - rise + L * Math.sin(a);
    const q = it.soft[bone] ??= [[ax, 0], [ay, 0]], blow = quiet ? 0 : -wind * catches * (1 + .35 * Math.sin(t * 17 + L));
    for (let i = 0; i < steps; i++) {q[0][1] += blow * h; pull(q[0], ax, k * .5, drag ** .5, h, .7); pull(q[1], ay, k * .5, drag ** .5, h, .7);}
    let dx = q[0][0] - A.x, dy = q[1][0] - A.y + rise; const d = Math.hypot(dx, dy) || 1; dx *= L / d; dy *= L / d; q[0][0] = A.x + dx; q[1][0] = A.y - rise + dy;
    S.turn(M, bone, clamp(side * wrapped(Math.atan2(dy, dx) - held), -most, most));
  }
}
// A tail or a neck: every joint swings after the one before it. goal(i) is how far joint i should turn from its rest.
export function chain(S, M, it, names, goal, {k = .19, drag = .78, ease = .012} = {}) {
  const steps = Math.min(20, Math.ceil(it.dt * 60 - .001)), h = steps ? it.dt * 60 / steps : 0;
  names.forEach((name, i) => {const g = goal(i), q = it.soft[name] ??= [g, 0]; for (let j = 0; j < steps; j++) pull(q, g, k - ease * i, drag, h, .6); S.turn(M, name, q[0]);});
}
// The give of a body: it squashes as it lands and stretches as it springs. rise is its height off the ground.
export function give(it, rise, much = 1) {
  const s = it.soft, steps = Math.min(20, Math.ceil(it.dt * 60 - .001)), h = steps ? it.dt * 60 / steps : 0, q = s.give ??= [0, 0]; if (s.rise === undefined || !it.dt) {s.rise ??= rise; s.fall ??= 0; return clamp(q[0], -.09, .09);}
  const fall = (rise - s.rise) / (it.dt * 30), jolt = clamp(fall - s.fall, -12, 12); s.rise = rise; s.fall = fall; q[1] -= .0032 * jolt * much; for (let i = 0; i < steps; i++) pull(q, 0, .2, .74, h);
  return clamp(q[0], -.09, .09);
}

// ---------- Walking on two legs ----------
// S needs the bones that `biped` in docs/art-brief/blender/crew.py makes. shape: stride (half a step), lift (how high a foot comes
// up), toe and heel (from the ankle to the ends of the sole), bounce, under (how far apart the feet run), cloth (how much a hem
// follows the thigh under it).
export function walker(S, {stride, lift, toe, heel, bounce = 12, under = 8, cloth = .42}) {
  const between = (a, b) => {const [x, y] = S.home(a), [u, v] = S.home(b); return [Math.hypot(u - x, v - y), Math.atan2(v - y, u - x)];};
  const legs = ['N', 'F'].map((s, i) => {const [thigh, thighAt] = between('thigh' + s, 'shin' + s), [shin, shinAt] = between('shin' + s, 'foot' + s); return {s, i, thigh, thighAt, shin, shinAt, hip:S.home('thigh' + s), ankle:S.home('foot' + s)};});
  const mid = S.home('hips')[0], sole = legs[0].ankle[1] + toe[1];
  // How high the ankle must be for a tilted foot to rest on the ground. Heel up, it rolls over the toes.
  const resting = a => Math.max(toe[0] * Math.sin(a) + toe[1] * Math.cos(a), heel[0] * Math.sin(a) + heel[1] * Math.cos(a));
  // p: run (0 to 1), phase, air (0 to 1, off the ground), tuck (legs drawn up), sink (knees bent), lean, bend (of the back), hop,
  // breath, squash, shake, near, nearFold, far, farFold, nearHand, farHand, shrug, nod, crane (a long neck's middle), tip (late nod), back (1 looks behind), glance ([x, y] of the face).
  return p => {
    const M = [], {run = 0, phase = 0, air = 0, tuck = 0, sink = 0, lean = 0, bend = 0, hop = 0} = p, up = run * Math.abs(Math.sin(phase + .6)) * bounce + hop, tilted = run * (.1 + .025 * Math.sin(phase * 2)) + lean * .45;
    M[S.ID.root] = [1, 0, 0, 1, p.shake || 0, 0];
    const feet = legs.map(({s, i, ankle}) => {
      const q = Math.sin(phase + i * Math.PI), c = Math.cos(phase + i * Math.PI), swing = Math.max(0, c), side = i ? 1 : -1, free = Math.max(air, tuck);
      // On the ground a foot moves back at an even speed. It pushes off with its toes and lands flat.
      const step = mix(q, Math.asin(q * .985) / 1.4, .65) * stride, tilt = run * (swing * (.5 - .5 * q) + .42 * ramp(-q, .5, 1)) * (1 - free) + air * .4 + tuck * .25;
      return {s, i, tilt, x:mix(ankle[0], mid + side * under * .5 + step, run) + air * (i ? 9 : -7) + tuck * (i ? 26 : 16), y:-resting(tilt) - run * lift * swing * (1 - .3 * q) * (1 - free) - air * (i ? 15 : 7) - tuck * (i ? 32 : 24), down:1 - swing * run};
    });
    // His hips come down as far as the leg on the ground needs, and no farther.
    const hipAt = (l, dx, dy) => {const [x, y] = S.home('hips'), c = Math.cos(tilted), s = Math.sin(tilted), a = l.hip[0] - (l.i ? 1 : -1) * run * (Math.abs(l.hip[0] - x) - under * .5) - x, b = l.hip[1] - y; return [x + dx + a * c - b * s, y + dy + a * s + b * c];};
    let drop = sink; for (const [i, l] of legs.entries()) {const f = feet[i], [hx, hy] = hipAt(l, 0, 0), reach = (l.thigh + l.shin) * .998, need = f.y - hy - Math.sqrt(Math.max(0, reach * reach - (f.x - hx) ** 2)); if (f.down > .95) drop = Math.max(drop, need);}
    if (air || tuck) drop = mix(drop, 0, Math.max(air, tuck));
    const dy = drop - up;
    S.turn(M, 'hips', tilted, 0, dy); const b = p.breath || 0, q = p.squash || 0; S.turn(M, 'body', lean * .15 + bend * .2, 0, 0, 1 - b * .6 - q * .6, 1 + b + q); S.turn(M, 'spine', lean * .2 + bend * .4); S.turn(M, 'chest', lean * .2 + bend * .4);
    S.turn(M, 'head', (p.nod || 0) - run * .06 - lean * .25, 0, p.neck || 0); if (S.ID.neck) S.turn(M, 'neck', p.crane || 0); const round = 1 - 2 * (p.back || 0); S.turn(M, 'skull', p.tip || 0, 0, 0, (Math.abs(round) < .2 ? .2 * (round < 0 ? -1 : 1) : round) * (1 - q * .3), 1 + q * .5); S.turn(M, 'face', 0, ...(p.glance || [0, 0]));
    for (const [i, l] of legs.entries()) {
      const s = l.s, f = feet[i], sign = i ? -1 : 1, [hx, hy] = hipAt(l, 0, dy), dx = f.x - hx, ddy = f.y - hy, far = Math.hypot(dx, ddy) || 1, d = clamp(far, Math.abs(l.thigh - l.shin) + 6, (l.thigh + l.shin) * .999), a = Math.atan2(ddy, dx);
      const over = a - Math.acos(clamp((l.thigh ** 2 + d * d - l.shin ** 2) / (2 * l.thigh * d), -1, 1)), kx = hx + Math.cos(over) * l.thigh, ky = hy + Math.sin(over) * l.thigh, x = hx + Math.cos(a) * d, y = hy + Math.sin(a) * d, low = Math.atan2(y - ky, x - kx), one = over - l.thighAt, two = low - l.shinAt;
      // A foot the leg cannot reach comes to the leg. In a stride its ankle gives with the shin.
      S.put(M, 'thigh' + s, hx, hy, one); S.turn(M, 'knee' + s, wrapped(two - one) * .5); S.turn(M, 'shin' + s, wrapped(two - one)); S.put(M, 'foot' + s, x, y, f.tilt);
      S.turn(M, 'hem' + s, clamp(one * cloth - tilted * .4, -.5, .4));
      const arm = i ? -p.far : p.near, fold = i ? -p.farFold : p.nearFold, hand = i ? -(p.farHand || 0) : p.nearHand || 0;
      S.turn(M, 'clav' + s, 0, 0, -(p.shrug || 0) - Math.max(0, Math.abs(arm) - 1) * 3); S.turn(M, 'upper' + s, arm); S.turn(M, 'elbow' + s, fold * .5); S.turn(M, 'fore' + s, fold); S.turn(M, 'hand' + s, hand);
      f.kx = kx; f.ky = ky; f.ax = x; f.ay = y; f.fold = wrapped(low - over);
    }
    M.feet = feet; M.sole = sole; return M;
  };
}
