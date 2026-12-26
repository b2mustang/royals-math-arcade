// The Gear Tower's drawings: the inside of the tower with Dot's lift, and a train of gears whose teeth really mesh.
import {TAU, INK, clamp, lerp, surface, seeded, ell, paint, line, vertical, rr, poly, SKIES, KEYS, drawNight, house, gear, glow, townsfolk, drawDot, text} from './city-art.mjs';
import {TOP, BIGGEST, fraction} from './gears-engine.mjs';

export const BRASS = ['#ffe39a', '#e5a63a', '#94591d'], STEEL = ['#e3e6f7', '#9aa3cc', '#4b5285'];
// Where the tower stands and where the gears go.
export function plan(st) {
  const {W, H, k, wide} = st, floor = H - 20 * k, top = (wide ? 62 : 58) * k, step = (floor - top) / (TOP + 1), w = wide ? 124 * k : 88 * k, x = wide ? W * .115 : 6;
  return {W, H, k, wide, floor, step, x, w, lift:x + w * .64, y:n => floor - n * step, box:{x:x + w + (wide ? 34 : 14) * k, y:(wide ? 58 : 56) * k, w:W - (x + w) - (wide ? 34 + 112 : 14 + 8) * k, h:floor - (wide ? 66 : 128) * k}, leo:{x:wide ? W - 62 * k : W - 42 * k, y:floor}};
}
// The biggest scale at which the whole train fits, whichever gears are picked. Joints bend up or down to save room.
export function fitTrain(ride, box, k) {
  const big = slot => ride.slots.includes(slot) ? Math.max(...ride.items) : slot === 'second' ? ride.axle?.[1] : ride[slot], crank = big('crank'), lift = big('lift'), joints = ride.middle ? [lift + ride.middle, ride.middle + crank] : ride.axle ? [big('second') + lift, ride.axle[0] + crank] : [lift + crank], mids = ride.middle ? [ride.middle] : ride.axle ? [Math.max(ride.axle[0], big('second'))] : [];
  let best = null;
  for (let a = 0; a <= 1.25; a += .125) for (const flip of [1, -1]) {
    const angles = joints.map((_, i) => (i % 2 ? -a : a) * flip), at = [{x:0, y:0, r:lift}]; joints.forEach((d, i) => {const p = at.at(-1); at.push({x:p.x + Math.cos(angles[i]) * d, y:p.y + Math.sin(angles[i]) * d, r:i === joints.length - 1 ? crank : mids[i]});});
    const pad = 4, x0 = Math.min(...at.map(p => p.x - p.r)) - pad, x1 = Math.max(...at.map(p => p.x + p.r)) + pad, y0 = Math.min(...at.map(p => p.y - p.r)) - pad, y1 = Math.max(...at.map(p => p.y + p.r)) + pad, u = Math.min(box.w / (x1 - x0), box.h / (y1 - y0), (box.w > 420 * k ? 3.5 : 2.6) * k);
    if (!best || u > best.u + 1e-6) best = {u, angles, x:box.x - x0 * u + (box.w - (x1 - x0) * u) * .5, y:box.y - y0 * u + (box.h - (y1 - y0) * u) * .55};
  }
  return best;
}
// The gears where they stand now: [{id, teeth, x, y, r, a (its turn), slot}], with `turned` radians on the crank.
export function train(ride, fit, g, turned) {
  const guess = 18, T = {lift:g.lift || guess, middle:ride.middle, first:ride.axle?.[0], second:ride.axle && (g.axle[1] || guess), crank:g.crank || guess}, {u, angles} = fit, out = [], lift = {id:'lift', teeth:T.lift, x:fit.x, y:fit.y}, join = (p, sum, a) => ({x:p.x + Math.cos(a) * sum * u, y:p.y + Math.sin(a) * sum * u});
  let list; if (ride.middle) {const m = {id:'middle', teeth:T.middle, ...join(lift, T.lift + T.middle, angles[0])}; list = [lift, m, {id:'crank', teeth:T.crank, ...join(m, T.middle + T.crank, angles[1])}];}
  else if (ride.axle) {const p = join(lift, T.second + T.lift, angles[0]); list = [lift, {id:'second', teeth:T.second, ...p}, {id:'first', teeth:T.first, ...p}, {id:'crank', teeth:T.crank, ...join(p, T.first + T.crank, angles[1])}];}
  else list = [lift, {id:'crank', teeth:T.crank, ...join(lift, T.lift + T.crank, angles[0])}];
  // Turn each gear from its neighbor, so teeth always meet gaps.
  const by = Object.fromEntries(list.map(q => [q.id, q])), mesh = (from, to) => {const way = Math.atan2(to.y - from.y, to.x - from.x); to.a = way + Math.PI - (from.teeth * (from.a - way) - Math.PI) / to.teeth;}; by.crank.a = turned;
  if (ride.middle) {mesh(by.crank, by.middle); mesh(by.middle, by.lift);} else if (ride.axle) {mesh(by.crank, by.first); by.second.a = by.first.a; mesh(by.second, by.lift);} else mesh(by.crank, by.lift);
  for (const q of list) {q.r = q.teeth * u; q.slot = ride.slots.includes(q.id) || (q.id === 'crank' && ride.slots.includes('crank')); q.empty = q.slot && !(q.id === 'second' ? g.axle[1] : g[q.id]); out.push(q);}
  return out;
}
const SKIN = {crank:BRASS, lift:KEYS.ruby, middle:STEEL, first:KEYS.teal, second:KEYS.teal};
export function drawTrain(c, list, k, {t = 0, quiet = false, counts = null, need = true, handle = null} = {}) {
  const order = [...list].sort((a, b) => (a.id === 'first' || a.id === 'crank' ? 0 : 1) - (b.id === 'first' || b.id === 'crank' ? 0 : 1)), pair = list.find(q => q.id === 'first'), other = list.find(q => q.id === 'second'); if (pair && other && other.r > pair.r) order.sort((a, b) => (a.id === 'second' || a.id === 'lift' ? 0 : 1) - (b.id === 'second' || b.id === 'lift' ? 0 : 1));
  for (const q of order) {
    if (q.empty) {const beat = quiet ? 1 : 1 + Math.sin(t * 4) * .04; ell(c, q.x, q.y, q.r * beat, q.r * beat); c.fillStyle = '#ffffff1c'; c.fill(); c.lineWidth = 3 * k; c.setLineDash([9 * k, 7 * k]); c.strokeStyle = '#ffe9a8'; c.stroke(); c.setLineDash([]); text(c, '?', q.x, q.y, Math.min(46 * k, q.r * 1.4), '#ffe9a8'); continue;}
    gear(c, q.x, q.y, q.r, q.teeth, q.a, SKIN[q.id], {hole:'#221d44', deep:clamp(q.r / q.teeth * 4.4, 3, 11 * k), edge:Math.max(1.4, 2 * k)});
  }
  if (handle) drawHandle(c, handle, k, handle.a);
  // Numbers go on last, so nothing covers them. Two gears on one axle show theirs side by side.
  if (need) for (const q of [...list].sort((a, b) => (b.id === 'first') - (a.id === 'first'))) {if (q.empty) continue; const shared = q.id === 'first' || q.id === 'second', size = clamp(q.r * .62, 17 * k, 30 * k), dx = !shared || !pair || !other || other.empty ? 0 : (q.id === 'first' ? .62 : -.62) * size, plate = size * .72; if (!dx || q.id === 'first') {rr(c, q.x - plate - Math.abs(dx), q.y - size * .56, (plate + Math.abs(dx)) * 2, size * 1.12, size * .4); paint(c, '#1b1733dd', 1.4 * k, '#ffffff66');} text(c, String(q.teeth), q.x + dx, q.y + size * .05, size, shared && q.id === 'second' ? '#9ff5e8' : '#fff', null);}
  if (counts) for (const q of list) {const n = counts[q.id]; if (n === undefined || q.empty) continue; const y = q.y + (q.r + 15 * k) * (q.id === 'lift' ? -1 : 1); text(c, n, q.x, y, 19 * k, '#ffe27a', INK, .26);}
}
// The tower: floors, windows, the goal's landing, and the lift. `at` is the floor the lift is on now.
export function bakeTower(P, art, dpr, lit) {
  const canvas = surface(P.W * dpr, P.H * dpr), c = canvas.getContext('2d'), {W, H, k, x, w, floor, step} = P, stone = art.sky.stone; c.scale(dpr, dpr); drawNight(c, art, {W, H, k, t:0, quiet:true, ground:H * .72});
  const r = seeded(19); for (let i = 0; i < (P.wide ? 8 : 5); i++) house(c, x + w + (W - x - w) * (i + .5) / (P.wide ? 8 : 5), floor + 6 * k, (62 + r() * 26) * k, (70 + r() * 90) * k, {stone:[stone[1], stone[2], stone[2]], roof:i, top:['dome', 'flat', 'spire'][i % 3], lit:lit * .8, seed:i + 9, edge:1.6});
  // A dark back wall, so the gears stand out.
  const b = {x:x + w + 5 * k, w:W - x - w - 12 * k, y:P.box.y - 14 * k}; c.globalAlpha = .82; rr(c, b.x, b.y, b.w, floor - b.y, 12 * k); c.fillStyle = vertical(c, b.y, floor, ['#262550', '#1a1a3e', '#15142f']); c.fill(); c.globalAlpha = 1; c.lineWidth = 3 * k; c.strokeStyle = stone[1]; c.stroke(); for (let i = 1; i < 5; i++) line(c, b.x + b.w * i / 5, b.y + 5, b.x + b.w * i / 5, floor - 4, 1.4, '#ffffff10');
  c.fillStyle = vertical(c, floor, H, [stone[0], stone[2]]); c.fillRect(0, floor, W, H - floor); c.fillStyle = '#ffffff40'; c.fillRect(0, floor, W, 2);
  // The tower itself.
  const top = P.y(TOP) - step * 1.02; poly(c, [[x - 9 * k, top], [x + w / 2, top - 46 * k], [x + w + 9 * k, top]]); paint(c, vertical(c, top - 46 * k, top, KEYS.ruby.slice(1)), 2.4); rr(c, x, top, w, floor - top + 3, 3); paint(c, vertical(c, top, floor, stone), 2.4); rr(c, x + w * .34, top + 5 * k, w * .6, floor - top - 5 * k, 3); paint(c, '#221f47', 2);
  for (let n = 0; n <= TOP; n++) {const y = P.y(n); c.fillStyle = '#f0c987'; c.fillRect(x + w * .34, y - 1.5, w * .1, 3); c.fillRect(x + w * .85, y - 1.5, w * .09, 3); if (n) text(c, String(n), x + w * .17, y - step * .32, Math.min(step * .8, 19 * k), '#fff', stone[2], .3);} return canvas;
}
export function drawLift(c, P, at, goal, {t, quiet, mood = 'stand', reached = 0, lamp = 0, hub}) {
  const {k, x, w, step, lift} = P, y = P.y(at), h = step * 1.02, gy = P.y(goal), gx = x + w * .34, tall = Math.min(step * .98, 40 * k); if (goal !== null) {glow(c, gx + w * .3, gy - h * .5, 38 * k, '#7ff5e6', .55 + (quiet ? 0 : Math.sin(t * 4) * .2)); c.globalAlpha = .55; c.fillStyle = '#37d5c2'; c.fillRect(gx, gy - h, w * .6, h); c.globalAlpha = 1; line(c, gx, gy, gx + w * .6, gy, 3 * k, '#9ffbee');
    const fx = x - 2 * k, label = fraction(goal), fw = (label.length > 2 ? 38 : 30) * k; poly(c, [[fx + w * .36, gy - step * .32], [fx + w * .3, gy - step * .32 - 12 * k], [fx + w * .3 - fw, gy - step * .32 - 12 * k], [fx + w * .3 - fw, gy - step * .32 + 12 * k], [fx + w * .3, gy - step * .32 + 12 * k]]); paint(c, '#ffd044', 2 * k); text(c, label, fx + w * .3 - fw / 2, gy - step * .32 + 1, 21 * k, INK, null);}
  // The rope runs over the roof wheel and down to the lift's own gear.
  const top = P.y(TOP) - step * .72; for (const [size, color] of [[4 * k, INK], [2 * k, '#f3dca4']]) {c.beginPath(); c.moveTo(lift, y - h); c.lineTo(lift, top); if (hub) {c.lineTo(x + w - 2 * k, top - 4 * k); c.lineTo(hub.x, hub.y);} c.lineWidth = size; c.strokeStyle = color; c.stroke();} gear(c, lift, top, 8 * k, 10, -at, BRASS, {plain:true, edge:1.4}); if (hub) gear(c, x + w - 2 * k, top - 4 * k, 7 * k, 10, at, BRASS, {plain:true, edge:1.4});
  const cw = w * .4; rr(c, lift - cw / 2, y - h, cw, h, 3 * k); c.fillStyle = '#ffe9b52e'; c.fill(); drawDot(c, mood, lift, y - 2 * k, tall); rr(c, lift - cw / 2, y - h, cw, h, 3 * k); c.lineWidth = 2.6 * k; c.strokeStyle = '#ffc23a'; c.stroke(); c.fillStyle = '#c5852f'; c.fillRect(lift - cw / 2, y - 3 * k, cw, 4 * k);
  if (reached > 0) for (let i = 0; i < 6; i++) {const a = i / 6 * TAU + t; line(c, lift + Math.cos(a) * cw * .7, y - h / 2 + Math.sin(a) * cw * .7, lift + Math.cos(a) * cw * (.7 + reached * .35), y - h / 2 + Math.sin(a) * cw * (.7 + reached * .35), 2.6 * k, '#ffe27a');}
}
// The handle Leo turns, on the crank's hub.
function drawHandle(c, q, k, a) {const r = clamp(q.r * .62, 16 * k, 44 * k), x = q.x + Math.cos(a) * r, y = q.y + Math.sin(a) * r; line(c, q.x, q.y, x, y, 9 * k, INK); line(c, q.x, q.y, x, y, 5 * k, '#d8dcf2'); ell(c, x, y, 7 * k, 7 * k); paint(c, '#e2574c', 2 * k);}

