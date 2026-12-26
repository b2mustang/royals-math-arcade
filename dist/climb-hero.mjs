// Leo the Lion, the jointed hero of every game. Coordinates are 1/256 of his height, feet at y=0.
// His pieces are cut from the arcade's own painting of him (docs/art-brief/LEO.md says how), so the lion who
// moves is the lion on the covers. climb-motion.mjs holds his moves; this file joins and draws the pieces.
import {loadPainting, painting} from './painted-art.mjs';
import {animate, release, impact, sample, stanceTransitions} from './climb-motion.mjs';

export const outfits = ['Linen tunic', 'Leather vest', 'Steel armor', 'Royal armor'];
const suits = ['linen', 'leather', 'steel', 'royal'];
const files = Object.fromEntries(['head', ...suits].map(name => [name, 'leo/' + name + '.webp']));
files.tunic = 'climb/leo/linen.png';
files.shield = 'climb/items/shield.png';
files.crystal = 'climb/items/crystal.png';
files.torch = 'climb/items/torch.png';
const part = name => painting(files[name]);
export const loadHero = () => Promise.all(Object.values(files).map(loadPainting));
export const loadKnight = () => Promise.all(['head', 'royal'].map(name => loadPainting(files[name])));

// Gear records actual upgrades, never current power. Curses and changing towers affect
// the math independently. A shield is a consumable and never changes armor rank.
export function upgraded(rank, op) {
  return op === 'add' || op === 'times' ? Math.min(rank + 1, outfits.length - 1) : rank;
}

const pi = Math.PI, down = pi / 2;
const clamp = n => Math.max(0, Math.min(1, n));
function ramp(t, a, b) {const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k);}
const mix = (a, b, k) => a + (b - a) * k;
export const contact = .46;
export const shieldContact = .4;

// Distance drives the gait, including on the final steps after defeating a monster.
export function runCycle(distance, length, unit) {
  if (!length) return {phase:0, run:0};
  const steps = Math.max(1, Math.round(length / (unit * .48)));
  const travelled = distance / length * steps;
  return {phase:travelled * pi, run:ramp(Math.min(travelled, steps - travelled), 0, .38)};
}

// ---------- The skeleton ----------
const HIP = -97, SOLE = 13, THIGH = 47, SHIN = 45, ARM = 31, FORE = 38;
const NEAR = {x:-27, y:-50}, FAR = {x:29, y:-47}, NECK = {x:6, y:-56};
// Action time is normalized by the game. Keep distinct silhouettes with reduced motion.
export function rig(options = {}) {
  let {move = 'idle', k = 0, time = 0, phase = 0, run = 0, quiet = false, rank = 0, target = 0, stun = false} = options;
  if (quiet) {
    time = phase = run = 0; k = .5;
    if (move === 'attack') k = contact;
    if (move === 'guard' || move === 'hurt') k = shieldContact;
    if (move === 'fall' || move === 'rise') k = 1;
  }
  const s = sample({move, k, run, phase, target, stun}), bell = (a, b, c, d) => ramp(k, a, b) * (1 - ramp(k, c, d));
  const pose = {rank, time, move, k, quiet, run, phase, hipX:s.hx, hipY:HIP + s.hy, lean:s.ln, tilt:s.hd, headX:0, headY:0, twist:s.tw, elbow:s.el,
    hand:{x:s.ax, y:s.ay}, offhand:{x:s.ox, y:s.oy}, blade:s.bl, capeLift:s.cp, tailLift:s.tl,
    feet:[{x:s.nx, y:s.ny - SOLE, tilt:s.nt, side:-1}, {x:s.fx, y:s.fy - SOLE, tilt:s.ft, side:1}],
    cut:move === 'attack' ? bell(.24, contact, .66, .9) : 0,
    guard:move === 'guard' ? bell(0, .2, .72, 1) : move === 'equip' ? .6 * bell(0, .26, .62, 1) : 0,
    block:move === 'guard' ? Math.sin(pi * clamp((k - .34) / .34)) : 0,
    hurt:move === 'hurt' ? stun ? ramp(k, .1, .22) : bell(.1, .21, .52, .68) : move === 'fall' ? 1 - ramp(k, .5, .74) : 0,
    sit:move === 'fall' ? ramp(k, .5, .8) : move === 'rise' ? 1 - ramp(k, .1, .5) : 0,
    // The tip swings toward us as the blade comes home, so it looks shorter and clears the floor.
    flat:move === 'attack' ? 1 - .34 * bell(.62, .77, .8, .95) : 1};
  animate(pose, options);
  return pose;
}
// A point on Leo's leaning back, seen from the ground under him.
const place = (p, x, y) => {const s = Math.sin(p.lean), c = Math.cos(p.lean); return {x:p.hipX + x * c - y * s, y:p.hipY + x * s + y * c};};
// The middle of his head, in the same units, for a portrait that follows him.
export function headSpot(p) {
  const n = place(p, NECK.x + 4 * p.twist + p.headX, NECK.y + p.headY), a = p.lean + p.tilt, s = Math.sin(a), c = Math.cos(a);
  return {x:n.x - 14 * c + 32 * s, y:n.y - 14 * s - 32 * c};
}
// Two links between fixed ends. `way` picks the side the joint bends to.
function joint(ax, ay, bx, by, one, two, way) {
  const dx = bx - ax, dy = by - ay, d = Math.min(one + two - .5, Math.max(Math.abs(one - two) + 1, Math.hypot(dx, dy))), q = (one * one - two * two + d * d) / (2 * d), h = Math.sqrt(Math.max(0, one * one - q * q)) * way, a = Math.atan2(dy, dx);
  return {x:ax + Math.cos(a) * q - Math.sin(a) * h, y:ay + Math.sin(a) * q + Math.cos(a) * h};
}

// ---------- The painted pieces ----------
// Where each piece lies on its sheet: x, y, width, height, then its corner in the original painting and its scale.
const SHEET = {
  head:[218, 2, 352, 270, 256, 0, .525], lids:[91, 283, 108, 43, 598, 170, .525], muzzle:[2, 283, 85, 64, 614, 230, .525],
  shield:[2, 2, 212, 277, 816, 344, .495], torso:[2, 2, 250, 211, 432, 411, .6], tabard:[256, 2, 161, 207, 472, 730, .6],
  tasset:[154, 217, 169, 140, 317, 743, .6], pauldron:[131, 364, 141, 83, 336, 355, .6], forearm:[327, 217, 146, 125, 110, 382, .6],
  fist:[477, 217, 114, 108, 4, 329, .555], cuisse:[2, 217, 148, 143, 743, 710, .6], greave:[421, 2, 143, 183, 772, 815, .63],
  foot:[276, 364, 150, 81, 789, 976, .45], tuft:[2, 364, 125, 98, 159, 720, .6]
};
// The joint each piece turns on, in the painting's own pixels, the direction the piece points in there,
// and how long and wide a painted pixel is on Leo.
const HOLD = {
  head:[694, 432, 0, .176], lids:[694, 432, 0, .176], muzzle:[694, 432, 0, .176], torso:[640, 742, .1, .206], tabard:[672, 748, 1.893, .17], tasset:[500, 764, 2.02, .165],
  pauldron:[500, 424, pi, .2], forearm:[322, 482, -2.985, .185, .152], fist:[112, 424, -1.258, .152], cuisse:[868, 846, 1.385, .16], greave:[868, 868, 1.47, .166, .205], foot:[858, 1058, .128, .137],
  tuft:[348, 846, -down, .2], shield:[1034, 625, 0, .165]
};
const ink = '#1b1226', gold = '#ffc64f';
// Cloth and fur drawn between the plates: [shade, body, light], then the band by the elbow.
const CLOTH = [
  {arm:['#a8581c', '#e6962f', '#ffc862'], leg:['#5b4630', '#9a7d54', '#cbb083'], band:null, seat:'#7a6242'},
  {arm:['#101d55', '#2239a4', '#4766d8'], leg:['#101d55', '#1f3492', '#3f5dc9'], band:'#c99a5c', seat:'#18256b'},
  {arm:['#3b2418', '#7b4b2c', '#b17a4a'], leg:['#3b2418', '#704328', '#a06c42'], band:'#b9c7dc', seat:'#4b2d1d'},
  {arm:['#0e1a55', '#1c36b4', '#3f63e6'], leg:['#0e1a55', '#1a319f', '#3857d6'], band:gold, seat:'#13226e'}
];
// Copies of a sheet in one flat color or in shade, made once and kept: the far limbs, and the flash of a blow.
const copies = new WeakMap();
function copy(img, color, strength) {
  if (typeof document === 'undefined') return img;
  let made = copies.get(img); if (!made) copies.set(img, made = {});
  const key = color + strength; if (made[key]) return made[key];
  const v = document.createElement('canvas'); v.width = img.naturalWidth; v.height = img.naturalHeight; const g = v.getContext('2d');
  g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = strength; g.fillStyle = color; g.fillRect(0, 0, v.width, v.height);
  return made[key] = v;
}
function piece(c, img, name, x, y, turn = 0, size = 1) {
  const [sx, sy, w, h, ox, oy, q] = SHEET[name], [px, py, rest, u, v = u] = HOLD[name];
  c.save(); c.translate(x, y); c.rotate(turn - rest); c.scale(u * size, v * size); c.drawImage(img, sx, sy, w, h, ox - px, oy - py, w / q, h / q); c.restore();
}

// ---------- Simple shapes ----------
function finish(c, color, width = 0, edge = ink) {
  if (color) {c.fillStyle = color; c.fill();}
  if (width) {c.lineWidth = width; c.strokeStyle = edge; c.stroke();}
}
function oval(c, x, y, w, h, color, line = 0, angle = 0) {c.beginPath(); c.ellipse(x, y, w, h, angle, 0, pi * 2); finish(c, color, line);}
function stroke(c, x, y, u, v, w, color) {c.beginPath(); c.moveTo(x, y); c.lineTo(u, v); finish(c, null, w, color);}
function star(c, x, y, size, angle, color = '#ffdc54') {
  c.save(); c.translate(x, y); c.rotate(angle); c.beginPath();
  for (let i = 0; i < 10; i++) {const a = i * pi / 5, r = size * (i % 2 ? .48 : 1); c.lineTo(Math.sin(a) * r, -Math.cos(a) * r);}
  c.closePath(); finish(c, color, Math.max(1.4, size * .16)); c.restore();
}
// A rounded limb that narrows from a to b, with a shaded underside and a soft light along the top.
function limb(c, ax, ay, bx, by, wa, wb, [shade, body, light]) {
  const a = Math.atan2(by - ay, bx - ax), d = Math.hypot(bx - ax, by - ay);
  c.save(); c.translate(ax, ay); c.rotate(a);
  const shape = (ra, rb, dy = 0, from = 0, to = d) => {c.beginPath(); c.arc(from, dy, ra, down, down * 3); c.lineTo(to, dy - rb); c.arc(to, dy, rb, -down, down); c.closePath();};
  shape(wa / 2 + 2.4, wb / 2 + 2.4); finish(c, ink); shape(wa / 2, wb / 2); finish(c, shade);
  // The light always falls from above, whichever way the limb points.
  const up = Math.cos(a) >= 0 ? -1 : 1, side = Math.abs(Math.cos(a)); shape(wa * .4, wb * .4, up * wa * .1 * (.4 + side * .6)); finish(c, body);
  c.beginPath(); c.moveTo(d * .08, up * wa * .2); c.quadraticCurveTo(d * .45, up * wa * .36, d * .82, up * wb * .22); finish(c, null, wa * .16, light);
  c.restore();
}
// Bare fur with linen wound round it: his shins and wrists before he owns any armor.
function wrapped(c, ax, ay, bx, by, wa, wb, dark, from, to, turns) {
  const a = Math.atan2(by - ay, bx - ax), d = Math.hypot(bx - ax, by - ay), fur = CLOTH[0].arm;
  limb(c, ax, ay, bx, by, wa, wb, dark ? ['#6d3712', '#a8651f', '#c98a3a'] : fur);
  c.save(); c.translate(ax, ay); c.rotate(a); c.lineCap = 'butt';
  for (let i = 0; i < turns; i++) {
    const x = d * mix(from, to, i / (turns - 1)), r = mix(wa, wb, x / d) / 2 + 1.4, w = d * (to - from) / (turns - 1) * .8;
    const band = (width, color, y) => {c.beginPath(); c.moveTo(x - 2, -y); c.quadraticCurveTo(x + 3, 0, x + 1.5, y); finish(c, null, width, color);};
    band(w + 3, ink, r + 1); band(w, dark ? '#9a876e' : '#dcc9a8', r); band(w * .34, dark ? '#ad9a80' : '#f1e4ca', r * .55);
  }
  c.restore();
}
// A smooth line through points.
function curve(c, pts, start = true) {
  if (start) c.moveTo(pts[0].x, pts[0].y); else c.lineTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length - 1; i++) c.quadraticCurveTo(pts[i].x, pts[i].y, (pts[i].x + pts[i + 1].x) / 2, (pts[i].y + pts[i + 1].y) / 2);
  const e = pts[pts.length - 1]; c.lineTo(e.x, e.y);
}

// ---------- Leo, from back to front ----------
// The cape hangs from both shoulders. Each fold follows the one above it a moment later.
function cape(c, p) {
  const wind = .1 + p.capeLift, t = p.time, n = 6, top = place(p, -5, -55), mid = [{...top}], half = [], turn = [], speed = 3 + 5 * Math.min(1, wind);
  for (let i = 0; i < n; i++) {
    const a = Math.min(1.72, .13 + p.lean * .25 + wind * (.62 + .1 * i) + (p.quiet ? 0 : Math.sin(t * speed + (p.phase || 0) * .5 - i * .95) * (.035 + .1 * wind) * (i + 1) / n)), q = mid[i];
    mid.push({x:q.x - Math.sin(a) * 18.5, y:Math.min(-5, q.y + Math.cos(a) * 18.5)}); turn.push(a);
  }
  turn.push(turn[n - 1]); for (let i = 0; i <= n; i++) half.push(mix(20, 36 - 8 * Math.min(1, wind), i / n));
  const rib = side => mid.map((q, i) => ({x:q.x + side * half[i] * Math.cos(turn[i]), y:Math.min(-2, q.y + side * half[i] * Math.sin(turn[i]))}));
  const out = rib(-1), near = rib(1), low = out[n], end = near[n], hem = [], flap = p.quiet ? 0 : t * speed;
  for (let i = 0; i <= 8; i++) {const u = i / 8, w = Math.sin(u * pi * 3 + flap * .6) * 2.6 * Math.sin(u * pi) + Math.sin(u * pi) * 5; hem.push({x:mix(low.x, end.x, u) - Math.sin(turn[n]) * w, y:Math.min(-2, mix(low.y, end.y, u) + Math.cos(turn[n]) * w)});}
  const outline = () => {c.beginPath(); curve(c, out); curve(c, hem, false); curve(c, near.slice().reverse(), false); c.closePath();};
  outline(); finish(c, null, 5.4); finish(c, '#14267f');
  c.save(); outline(); c.clip();
  // Broad folds, lit from the left.
  for (const [a, b, color] of [[-1, -.5, '#2a4bd2'], [-.24, .06, '#1f3cba'], [.36, .58, '#1c36a8']]) {
    const line = v => mid.map((q, i) => ({x:q.x + v * half[i] * Math.cos(turn[i]), y:q.y + v * half[i] * Math.sin(turn[i])})), l = line(a), r = line(b); r[0] = l[0];
    c.beginPath(); curve(c, l); curve(c, r.reverse(), false); c.closePath(); finish(c, color);
  }
  c.beginPath(); curve(c, out); curve(c, hem, false); finish(c, null, 15); finish(c, null, 11.5, '#d98a24'); finish(c, null, 7, gold);
  c.restore();
}
// The tail curls up behind him, and streams out flat when he runs.
function tail(c, p, tuft) {
  const root = place(p, -12, 6), lift = p.tailLift / 60, run = p.run, pts = [root]; let a = pi - .5 + run * .42 + lift * .5;
  for (let i = 0; i < 9; i++) {
    const q = pts[i]; pts.push({x:q.x + Math.cos(a) * 9.2, y:Math.min(-5, q.y + Math.sin(a) * 9.2)});
    a += mix(.2 + .1 * i / 8, .045, run) + lift * .1 + (p.quiet ? 0 : Math.sin(p.time * (2.1 + run * 6) - i * .55) * (.045 + .05 * run));
  }
  const e = pts[9]; for (const [w, color] of [[13.4, ink], [8.8, '#c9741f'], [3.6, '#f6ab45']]) {c.beginPath(); curve(c, pts); finish(c, null, w, color);}
  piece(c, tuft, 'tuft', e.x, e.y, a, .98);
}
function leg(c, p, f, sheet, dark) {
  const hip = {x:p.hipX + f.side * 12 + 3 * p.twist * f.side * -1, y:p.hipY + 3 + f.side * p.lean * 3}, reach = THIGH + SHIN - 1, d = Math.hypot(f.x - hip.x, f.y - hip.y);
  // If a pose asks for more leg than he has, the foot comes to the leg.
  const ankle = d > reach ? {x:hip.x + (f.x - hip.x) * reach / d, y:hip.y + (f.y - hip.y) * reach / d} : f, knee = joint(hip.x, hip.y, ankle.x, ankle.y, THIGH, SHIN, -1);
  const up = Math.atan2(knee.y - hip.y, knee.x - hip.x), low = Math.atan2(ankle.y - knee.y, ankle.x - knee.x), cloth = CLOTH[p.rank].leg;
  piece(c, sheet, 'foot', ankle.x, ankle.y, f.tilt);
  limb(c, hip.x, hip.y, knee.x, knee.y, 27, 21, dark ? [ink, cloth[0], cloth[1]] : cloth);
  if (p.rank) piece(c, sheet, 'greave', knee.x, knee.y, low); else wrapped(c, knee.x, knee.y, ankle.x - Math.cos(low) * 3, ankle.y - Math.sin(low) * 3, 20, 15, dark, .34, .86, 4);
  if (p.rank) piece(c, sheet, 'cuisse', knee.x, knee.y, up + Math.atan2(Math.sin(low - up), Math.cos(low - up)) * .38);
}
// The far arm is the near one in a mirror, so one drawing serves both.
function armPose(p, near) {
  const m = near ? 1 : -1, from = near ? NEAR : FAR, to = near ? p.hand : p.offhand, sx = (from.x + p.twist * (near ? 20 : -14)) * m, sy = from.y + (near ? 2 : -2) * p.twist;
  let x = to.x * m, y = to.y; const d = Math.hypot(x - sx, y - sy), most = ARM + FORE - 1; if (d > most) {x = sx + (x - sx) * most / d; y = sy + (y - sy) * most / d;}
  const e = joint(sx, sy, x, y, ARM, FORE, near ? p.elbow : -1); return {m, sx, sy, x, y, ex:e.x, ey:e.y, up:Math.atan2(e.y - sy, e.x - sx), low:Math.atan2(y - e.y, x - e.x)};
}
function sleeve(c, p, q, dark) {
  const cloth = CLOTH[p.rank]; c.save(); c.scale(q.m, 1); limb(c, q.sx, q.sy, q.ex, q.ey, 21, 17, dark ? [ink, cloth.arm[0], cloth.arm[1]] : cloth.arm);
  if (cloth.band) {const x = mix(q.sx, q.ex, .66), y = mix(q.sy, q.ey, .66), u = -Math.sin(q.up) * 9.6, v = Math.cos(q.up) * 9.6; stroke(c, x - u, y - v, x + u, y + v, 8, ink); stroke(c, x - u * .9, y - v * .9, x + u * .9, y + v * .9, 4.2, dark ? '#a9742e' : cloth.band);}
  c.restore();
}
function forearm(c, p, q, sheet, dark) {
  c.save(); c.scale(q.m, 1);
  if (p.rank) piece(c, sheet, 'forearm', q.ex, q.ey, q.low); else wrapped(c, q.ex, q.ey, q.x - Math.cos(q.low) * 5, q.y - Math.sin(q.low) * 5, 18, 15, dark, .4, .86, 3);
  c.restore();
}
function shoulder(c, p, q, sheet) {
  if (!p.rank) return; let a = q.up - pi; a = Math.atan2(Math.sin(a), Math.cos(a)); c.save(); c.scale(q.m, 1); piece(c, sheet, 'pauldron', q.sx - 1, q.sy - 2, pi + Math.max(-1.25, Math.min(.75, a * .62))); c.restore();
}
// An empty paw follows the wrist. A paw with a sword follows the sword.
function paw(c, p, q, sheet, near) {c.save(); c.translate(q.x * q.m, q.y); c.scale(q.m, 1); piece(c, sheet, 'fist', 0, 0, near ? p.blade - down : q.low + pi - 1.258 - .157); c.restore();}

const LOCKS = [256, 292, 328, 366, 404, 444, 486];
function head(c, p, img) {
  const x = NECK.x + 4 * p.twist + p.headX, y = NECK.y + p.headY; c.save(); c.translate(x, y); c.rotate(p.tilt); c.scale(.176, .176); c.translate(-694, -432);
  const [sx, sy, w, h, ox, oy, q] = SHEET.head, t = p.time, run = p.run;
  // The mane behind his ears swings a little late, like hair does.
  const sway = p.quiet ? 0 : Math.sin(t * 2.6 - 1.2) * 5 * (1 - run) + run * (Math.sin((p.phase || 0) * 2 - 1.6) * 13 - 15) - p.capeLift * 7 * (1 - run), bend = v => sway * ((486 - v) / 230) ** 1.7;
  for (let i = 0; i < LOCKS.length; i++) {
    const a = LOCKS[i], b = LOCKS[i + 1] ?? ox + w / q, last = i === LOCKS.length - 1, fa = bend(a), slope = last ? 0 : (bend(b) - fa) / (b - a), lap = last ? 0 : 2.5;
    c.save(); c.transform(1, slope, 0, 1, 0, last ? 0 : fa - slope * a); c.drawImage(img, sx + (a - ox) * q, sy, (b - a + lap) * q, h, a, oy, b - a + lap, h / q); c.restore();
  }
  face(c, p, img); c.restore();
}
// His expression, in the painting's own pixels: patches cover the painted eyes or grin and new ones are drawn over them.
function face(c, p, img) {
  const patch = (name, x, y, w, h) => {const [sx, sy, sw, sh, ox, oy, q] = SHEET[name]; x ??= ox; y ??= oy; w ??= sw / q; h ??= sh / q; c.drawImage(img, sx + (x - ox) * q, sy + (y - oy) * q, w * q, h * q, x, y, w, h);};
  const mark = (pts, w = 9) => {c.beginPath(); c.moveTo(pts[0], pts[1]); if (pts.length === 4) c.lineTo(pts[2], pts[3]); else c.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); finish(c, null, w);};
  c.lineCap = c.lineJoin = 'round';
  if (p.eyes === 'wince') {patch('lids'); for (const l of [[614, 182, 672, 206], [672, 206, 618, 222], [796, 222, 758, 232], [758, 232, 790, 246]]) mark(l, 9);}
  else if (p.eyes === 'happy') {patch('lids'); mark([612, 214, 650, 166, 688, 220], 10); mark([752, 238, 776, 204, 796, 242], 9);}
  else {
    const shut = Math.max(p.blink, p.squint);
    if (shut > .06) {
      // The lid comes down over the painted eye, with the lashes on its edge.
      c.save(); c.beginPath(); c.moveTo(596, 150); c.lineTo(596, 180 + 12 * shut); c.quadraticCurveTo(648, 168 + 56 * shut, 694, 200 + 20 * shut); c.lineTo(738, 214 + 14 * shut); c.quadraticCurveTo(772, 206 + 40 * shut, 806, 222 + 18 * shut); c.lineTo(806, 150); c.closePath(); c.clip(); patch('lids'); c.restore();
      mark([612, 183 + 10 * shut, 650, 170 + 54 * shut, 688, 202 + 18 * shut], 8); mark([750, 217 + 12 * shut, 772, 208 + 38 * shut, 794, 222 + 16 * shut], 7);
    }
  }
  if (p.face === 'grin') return;
  patch('muzzle'); c.save(); c.translate(690, 296); c.rotate(.3);
  if (p.face === 'gasp') {oval(c, 6, 4, 25, 31, '#5b1830', 9); oval(c, 6, 18, 15, 11, '#ef6b7e');}
  else if (p.face === 'ouch') {c.beginPath(); c.moveTo(-40, 16); c.quadraticCurveTo(-32, -16, 4, -14); c.quadraticCurveTo(44, -18, 48, 10); c.quadraticCurveTo(28, 26, 6, 18); c.quadraticCurveTo(-16, 32, -40, 16); c.closePath(); finish(c, '#fffaf2', 9); mark([-34, 5, 6, 0, 42, 2], 5); for (const x of [-16, 6, 26]) mark([x, -10, x + 1, 16], 4);}
  else {c.beginPath(); c.moveTo(-34, 20); c.quadraticCurveTo(6, -16, 46, 12); finish(c, null, 10);}
  c.restore();
}
// Weapons share one cut, from a wooden practice sword to the royal blade with its blue gem. The grip is at 0, 0.
const BLADES = [{long:70, wide:6.5, tip:9, light:'#e0ad6c', dark:'#b67b3f', guard:['#8a5527', '#c98a4b'], grip:'#5d3a1f', span:13}, {long:62, wide:7.5, tip:19, light:'#f2f6fc', dark:'#a9b4c8', guard:['#80532d', '#cf9a5a'], grip:'#4a2c1c', span:14},
  {long:88, wide:7.6, tip:18, light:'#f4f8ff', dark:'#a5b1c7', guard:['#57647e', '#b6c3d8'], grip:'#4a2c1c', span:18}, {long:96, wide:9, tip:21, light:'#fdfaff', dark:'#b9aec6', guard:['#c97a1d', gold], grip:'#5a2f1f', span:20}];
function sword(c, p, x, y) {
  const b = BLADES[p.rank], {long:l, wide:w, tip, span:s} = b; c.save(); c.translate(x, y); c.rotate(p.blade); c.scale(1, p.flat ?? 1);
  stroke(c, 0, 13, 0, -16, 10.5, ink); stroke(c, 0, 13, 0, -16, 6, b.grip); oval(c, 0, 19, 6.2, 6, b.guard[1], 2.6); oval(c, -1.6, 17.4, 2, 1.8, '#fff3c9');
  const edge = () => {c.beginPath(); c.moveTo(-w, -20); c.lineTo(-w, -l + tip); c.quadraticCurveTo(-w * .8, -l + tip * .45, 0, -l - 2); c.quadraticCurveTo(w * .8, -l + tip * .45, w, -l + tip); c.lineTo(w, -20); c.closePath();};
  edge(); finish(c, null, 5.2); finish(c, b.light);
  if (p.rank) {
    c.beginPath(); c.moveTo(0, -20); c.lineTo(0, -l - 2); c.quadraticCurveTo(w * .8, -l + tip * .45, w, -l + tip); c.lineTo(w, -20); c.closePath(); finish(c, b.dark);
    c.beginPath(); c.moveTo(-w, -l * .52); c.lineTo(0, -l * .62); c.lineTo(0, -l * .72); c.lineTo(-w, -l * .62); c.closePath(); finish(c, '#ffffff'); c.beginPath(); c.moveTo(0, -l * .3); c.lineTo(w, -l * .2); c.lineTo(w, -l * .3); c.lineTo(0, -l * .4); c.closePath(); finish(c, '#ffffff55'); stroke(c, 0, -22, 0, -l + 4, 1.1, '#6d6480');
  } else {stroke(c, -1.5, -24, -1.5, -l + 8, 1.3, '#94602e'); stroke(c, 2.6, -30, 2.6, -l + 16, 1, '#94602e');}
  // The guard sweeps up at both ends.
  c.beginPath(); c.moveTo(-s, -24); c.lineTo(-s - 1.5, -16); c.quadraticCurveTo(-s * .5, -12, -5, -11); c.lineTo(5, -11); c.quadraticCurveTo(s * .5, -12, s + 1.5, -16); c.lineTo(s, -24); c.quadraticCurveTo(s * .5, -19, 0, -21); c.quadraticCurveTo(-s * .5, -19, -s, -24); c.closePath(); finish(c, b.guard[0], 4); c.save(); c.clip(); stroke(c, -s - 3, -21, s + 3, -21, 7, b.guard[1]); c.restore();
  if (p.rank === 3) {c.beginPath(); c.moveTo(0, -22.5); c.lineTo(5, -16); c.lineTo(0, -9.5); c.lineTo(-5, -16); c.closePath(); finish(c, '#1f4fd6', 1.8); stroke(c, -1.6, -17.5, .4, -19.8, 1.6, '#bfe0ff');}
  c.restore();
}
// The path the blade has just swept, brightest where the sword is now.
function trail(c, p, options) {
  if (p.quiet || p.move !== 'attack' || p.k < .33 || p.k > .66) return;
  const l = BLADES[p.rank].long, n = 20, span = .13, path = [], strength = Math.sin(pi * clamp((p.k - .33) / .33));
  for (let i = 0; i <= n; i++) {
    const s = sample({...options, k:Math.max(.3, p.k - span * i / n)}), q = {hipX:s.hx, hipY:HIP + s.hy, lean:s.ln}, a = s.ln + s.bl, h = place(q, s.ax, s.ay);
    path.push([{x:h.x + Math.sin(a) * l, y:h.y - Math.cos(a) * l}, {x:h.x + Math.sin(a) * l * .5, y:h.y - Math.cos(a) * l * .5}]);
  }
  const [glow, core] = p.rank ? ['#8fdcff', '#fffbe0'] : ['#ffcf6a', '#fff6d8']; c.save();
  const alpha = c.globalAlpha; for (let i = 0; i < n; i++) {
    const [a, b] = path[i], [d, e] = path[i + 1], fade = (1 - i / n) * strength, m = u => ({x:mix(b.x, a.x, u), y:mix(b.y, a.y, u)}), o = u => ({x:mix(e.x, d.x, u), y:mix(e.y, d.y, u)});
    for (const [from, color, q] of [[mix(.05, .75, i / n), glow, .55], [mix(.62, .95, i / n), core, .95]]) {const r = m(from), t = o(from + (1 - from) / n); c.globalAlpha = alpha * fade * q; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(d.x, d.y); c.lineTo(t.x, t.y); c.lineTo(r.x, r.y); c.closePath(); finish(c, color);}
  }
  c.restore();
}
function shield(c, p, x, y, options) {
  const royal = p.rank === 3, img = part(royal ? 'head' : 'shield'); if (!img) return;
  const broken = p.move === 'guard' && !p.quiet ? ramp(p.k, .59, .98) : 0;
  c.save(); c.translate(x, y); c.rotate(.1 - p.guard * .12 + p.block * .16 - p.lean * .5); const s = .98 + p.guard * .3; c.scale(s * (.84 + p.guard * .16), s);
  // The letters on it always read the right way round.
  if (options.face === -1) c.scale(-1, 1);
  const [sx, sy, w, h, , , q] = royal ? SHEET.shield : [0, 0, img.naturalWidth, img.naturalHeight, 0, 0, img.naturalWidth / 460], u = .165 / q, W = w * u, H = h * u;
  const show = () => c.drawImage(img, sx, sy, w, h, -W / 2, -H / 2, W, H);
  if (!broken) show();
  else {
    c.globalAlpha *= 1 - broken;
    for (const side of [-1, 1]) {
      c.save(); c.translate(side * broken * 26, 46 * broken * broken); c.rotate(side * broken * .55);
      c.drawImage(img, side < 0 ? sx : sx + w / 2, sy, w / 2, h, side < 0 ? -W / 2 : 0, -H / 2, W / 2, H); c.restore();
    }
  }
  if (p.block && !p.quiet) {
    c.globalAlpha *= p.block; oval(c, 0, 0, 50 + 18 * p.block, 56 + 18 * p.block, null, 6, 0); finish(c, null, 3.4, '#aef4ff');
    for (let i = 0; i < 5; i++) star(c, 34 + Math.cos(i * 1.3) * 34 * p.block, Math.sin(i * 1.3) * 40 * p.block, (i % 2 ? 7 : 11) * p.block, i, i % 2 ? '#fff' : '#ffdc54');
  }
  c.restore();
}

// ---------- Things he throws ----------
// Keep a thrown object at exactly the same scale and angle as the one in Leo's paw.
function heldOffset(tool) {return tool === 'torch' ? -25 : -21;}
export function drawTool(c, tool, x, y, height, rotation = 0, time = 0) {
  const img = part(tool);
  if (!img) return;
  const s = height / 256, fire = tool === 'torch';
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(rotation);
  const cy = fire ? -22 : 0, glow = c.createRadialGradient(0, cy, 1, 0, cy, 46 + 3 * Math.sin(time * 11));
  glow.addColorStop(0, fire ? '#ffd75fbf' : '#79fbffaf'); glow.addColorStop(1, fire ? '#ff951100' : '#13caff00');
  c.fillStyle = glow; c.fillRect(-50, cy - 50, 100, 100);
  const size = fire ? 84 : 62; c.drawImage(img, -size / 2, -size / 2, size, size); c.restore();
}
export function releasePoint(options, x, y, height) {
  const p = rig({...options, k:release, quiet:false}), s = height / 256, q = place(p, p.offhand.x, p.offhand.y + heldOffset(options.tool)), face = options.face || 1;
  return {x:x + face * s * q.x, y:y + s * q.y, angle:p.lean * face};
}
// Anchor the trajectory to the wrist at release, even while the arm follows through.
export function drawFlight(c, hero, x, y, height, duration, targetX, targetY, arc) {
  if (hero.quiet || hero.move !== 'cast' || hero.k < release || hero.k >= impact[hero.tool]) return;
  const elapsed = hero.k - release, u = elapsed / (impact[hero.tool] - release);
  const start = releasePoint({...hero, time:(hero.time ?? 0) - elapsed * duration}, x, y, height);
  drawTool(c, hero.tool, mix(start.x, targetX, u), mix(start.y, targetY, u) - 4 * u * (1 - u) * arc,
    height, start.angle + (hero.face || 1) * u * pi * 2, hero.time);
}

// ---------- The whole lion ----------
function body(c, p, options, sheet, far, faceSheet, tinted) {
  const near = armPose(p, true), off = armPose(p, false), hold = (x, y, draw) => {c.save(); c.translate(x, y); c.rotate(-p.lean); draw(); c.restore();};
  if (!tinted) {tail(c, p, sheet); if (p.rank === 3) cape(c, p);}
  leg(c, p, p.feet[1], far, true);
  c.save(); c.translate(p.hipX, p.hipY); c.rotate(p.lean);
  sleeve(c, p, off, true); shoulder(c, p, off, far); c.restore();
  leg(c, p, p.feet[0], sheet, false);
  c.save(); c.translate(p.hipX, p.hipY); c.rotate(p.lean);
  if (options.shield && p.hold && !tinted) {c.save(); c.globalAlpha *= p.hold; shield(c, {...p, guard:0, block:0}, -44, -40, options); c.restore();}
  if (p.rank) {
    // The skirt of plates swings with the thighs, and the cloth in front hangs straight down.
    const swing = side => Math.max(-.55, Math.min(.55, (p.hipX + side * 14 - p.feet[side < 0 ? 0 : 1].x) * .012));
    oval(c, 2, 2, 25, 10, CLOTH[p.rank].seat, 4);
    hold(13, 1, () => {c.scale(-1, 1); piece(c, far, 'tasset', 0, 0, down + .32 - swing(1) - (p.sit ? .3 : 0), .86);});
    hold(-10, 1, () => piece(c, sheet, 'tasset', 0, 0, down + .36 + swing(-1) + (p.sit ? -.6 : 0), .9));
    if (p.rank === 3) hold(5, 0, () => piece(c, sheet, 'tabard', 0, 0, down + .08 + Math.min(.6, p.capeLift * .34) + p.lean * .35 + (p.quiet ? 0 : Math.sin(p.time * 2.2 + (p.phase || 0) - .8) * .04) - p.sit * 1.25, .98 - p.sit * .2));
  }
  c.save(); c.scale(1 - .06 * Math.abs(p.twist), 1); c.transform(1, 0, -.12 * p.twist, 1, 0, 0); if (!p.quiet) c.scale(1, 1 + .008 * p.breath);
  if (p.rank) piece(c, sheet, 'torso', 0, 0); else if (part('tunic')) c.drawImage(part('tunic'), -53, -78, 112, 116);
  c.restore();
  // Something slung over his shoulder, drawn by the game in Leo's own units from the middle of his hips.
  if (options.carry && !tinted) {c.save(); options.carry(c, p); c.restore();}
  const guarding = options.shield && !p.hold, over = !guarding || p.move === 'attack';
  if (off.x * off.m < 26) {forearm(c, p, off, far, true); paw(c, p, off, far, false);}
  if (guarding && p.move === 'attack' && !tinted) shield(c, p, off.x * off.m + 2, off.y - 4, options);
  if (faceSheet) head(c, p, faceSheet);
  if (off.x * off.m >= 26) {
    if (p.tool && !tinted) drawTool(c, p.tool, p.offhand.x, p.offhand.y + heldOffset(p.tool), 256, 0, p.time);
    forearm(c, p, off, sheet); paw(c, p, off, sheet, false);
  }
  if (guarding && !over && !tinted) shield(c, p, off.x * off.m + 3, off.y - 6, options);
  sleeve(c, p, near, false); forearm(c, p, near, sheet); sword(c, p, near.x, near.y); paw(c, p, near, sheet, true); shoulder(c, p, near, sheet);
  c.restore();
}
// Games that don't keep Leo's last pose themselves get the same smooth changes from here.
const seen = new WeakMap();
function smooth(c, height, options) {
  const p = rig(options); if (options.quiet || options.time === undefined) return p;
  let list = seen.get(c); if (!list) seen.set(c, list = new Map());
  const key = options.who ?? Math.round(height); let blend = list.get(key); if (!blend) {if (list.size > 12) list.clear(); list.set(key, blend = stanceTransitions(true));}
  return blend(p);
}
export function drawHero(c, x, y, height, options = {}, p = smooth(c, height, options)) {
  const sheet = part(suits[p.rank]), faces = part('head'); if (!faces || !sheet) return false;
  const scale = height / 256;
  c.save(); c.translate(x, y); c.scale((options.face || 1) * scale, scale); c.lineCap = c.lineJoin = 'round'; c.imageSmoothingQuality = 'high';
  if (!options.airborne) {const high = clamp(-Math.max(p.feet[0].y, p.feet[1].y) / 60 - .2); oval(c, p.hipX * .5 + 2, 0, 62 * (1 - high * .35), 11 * (1 - high * .35), '#120e2759');}
  // The sweep of the blade passes behind him, so it never hides his face.
  if (!options.still) trail(c, p, options);
  body(c, p, options, sheet, copy(sheet, '#140f2c', .24), faces, false);
  if (!p.quiet && options.flash > 0) {
    const tint = options.tint || '#ff5954'; c.save(); c.globalAlpha *= Math.min(.85, options.flash * .9); body(c, p, options, copy(sheet, tint, .8), copy(sheet, tint, .8), copy(faces, tint, .8), true); c.restore();
  }
  if (!p.quiet && options.glint > 0) {
    const t = 1 - options.glint;
    for (let i = 0; i < 7; i++) {const a = i * 2 * pi / 7 + t * 2; star(c, Math.cos(a) * (70 + 24 * t), -96 - t * 70 + Math.sin(a) * 58, Math.sin(pi * t) * (i % 2 ? 9 : 14), a, i % 2 ? '#fff6cf' : '#ffdc54');}
  }
  if (!p.quiet && p.sit > .3 && p.move === 'fall') {
    const h = place(p, NECK.x - 4, NECK.y - 66);
    for (let i = 0; i < 4; i++) {const a = p.time * 4.4 + i * pi / 2; star(c, h.x + Math.cos(a) * 42, h.y + Math.sin(a) * 11, (8 + 3 * Math.sin(a)) * p.sit, a);}
  }
  c.restore();
  return true;
}
