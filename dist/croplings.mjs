// The croplings that wander the kingdom's fields: half bug, half fruit or vegetable. docs/art-brief/cut/croplings.py paints
// their bodies, heads and wings. The legs are drawn here, from the hip to the knee to a foot that stays where it's put.
// They're crops, so they have bead eyes and no expressions (docs/lore/LORE.md).
import {painting, loadPainting} from './painted-art.mjs';

const TAU = Math.PI * 2, CELL = 256, GROUND = 236, DOWN = .62, LINE = '#2e1a20', FAR = 7, path = name => 'croplings/'+name+'.webp';
const clamp = v => Math.min(1, Math.max(0, v)), wrap = v => v - Math.floor(v), ease = v => v * v * (3 - 2 * v);
// Everything is in the units of the paintings. rate: rounds of steps a second. reach and high: how far and how high a foot steps.
// A leg is [hip x, hip y, how far ahead of the hip it stands]. wide: its thigh, shin and toe. tone: shade, color, light.
const GREEN = ['#1c4a32', '#3a7a44', '#74b45c'], PLUM = ['#331a4e', '#5f3587', '#9a6aca'], PINK = ['#a82c3c', '#e8505a', '#ff9a90'];
const three = (hips, thigh, shin) => hips.map(h => [...h, thigh, shin]);
export const CROPLINGS = {
  gourdhorn:{rate:.8, reach:15, high:11, wide:[16, 13, 11], tone:GREEN, legs:three([[60, 186, -12], [104, 194, 0], [150, 188, 12]], 31, 38)},
  rollymelon:{rate:1.1, reach:7, high:6, wide:[9.5, 8, 7], tone:PINK, legs:Array.from({length:7}, (_, i) => [46 + i * 22, 212, 0, 13, 15])},
  leekhopper:{rate:.62, leap:150, tone:['#1f7247', '#35945a', '#8fd890'], pale:['#8fae74', '#d3e4b8', '#ffffff']},
  cottonmoth:{rate:2.6, drift:22, float:34},
  'eggplant-ant':{rate:1.15, reach:16, high:13, wide:[11.5, 9.5, 8.5], tone:PLUM, legs:three([[128, 168, -34], [140, 171, 2], [150, 168, 34]], 42, 52)}
};
export const loadCroplings = (names = Object.keys(CROPLINGS)) => Promise.all(names.map(n => loadPainting(path(n))));

// A foot's place in its step: it slides back at an even pace while it's down, then lifts and swings forward.
function step(u, reach, high) {
  const v = wrap(u); if (v < DOWN) return [reach * (1 - 2 * v / DOWN), 0];
  const w = (v - DOWN) / (1 - DOWN); return [reach * (2 * ease(w) - 1), -high * Math.sin(Math.PI * w)];
}
// Where the knee goes between a hip and a foot. way: 1 or -1, the side it bends to.
function knee([hx, hy], [fx, fy], thigh, shin, way) {
  const dx = fx - hx, dy = fy - hy, far = Math.hypot(dx, dy) || 1, d = Math.min(far, (thigh + shin) * .995), along = (thigh * thigh - shin * shin + d * d) / (2 * d), out = Math.sqrt(Math.max(0, thigh * thigh - along * along)) * way;
  return [hx + (dx * along - dy * out) / far, hy + (dy * along + dx * out) / far];
}
// How far it has wandered after t seconds, in painting units. A hopper only moves in the air.
const air = v => clamp((v - .36) / .46);
function roamed({rate, reach, leap, drift}, t) {const u = t * rate; return leap ? leap * (Math.floor(u) + air(wrap(u))) : drift ? drift * t : u * reach * 2 / DOWN;}
export const wandered = (name, size, t) => roamed(CROPLINGS[name], t) * size / CELL;
// Wandering to and fro inside a pen, over a stretch `span` long: how far along it is and which way it faces. It walks at its own
// pace, so its feet never slide. A hopper covers the stretch in whole hops and turns on the ground. With no room it stays put.
export function patrol(name, size, span, t) {
  const {rate, leap, drift} = CROPLINGS[name], turn = (right, secs) => {const f = (right ? 1 : -1) * (2 * ease(clamp(secs / .2)) - 1); return Math.abs(f) < .4 ? (f < 0 ? -.4 : .4) : f;};
  if (span < size * .3) {const w = t / 6, side = Math.floor(w) % 2 === 0; return {x:span / 2, face:turn(side, wrap(w) * 6), t, still:!leap && !drift};}
  if (leap) {
    const n = Math.max(1, Math.round(span / (leap * size / CELL))), u = t * rate, v = wrap(u), i = Math.floor(u) % (2 * n), at = i + air(v), first = i % n === 0;
    return {x:(at <= n ? at : 2 * n - at) / n * span, face:turn(i < n, first ? v / rate : 1), t};
  }
  const d = wrap(wandered(name, size, t) / (2 * span)) * 2 * span, right = d < span;
  return {x:right ? d : 2 * span - d, face:turn(right, (right ? d : d - span) / wandered(name, size, 1)), t};
}
// Its skeleton after t seconds: how the body sits, and every leg from hip to toe, the far side's first.
export function skeleton(name, t, quiet = false) {
  const K = CROPLINGS[name], u = quiet ? .2 : t * K.rate, legs = [];
  if (K.leap) {
    // One hop: it gathers itself, pushes off, sails and lands on its feet.
    const v = quiet ? 0 : wrap(u), a = air(v), up = a > 0 && a < 1, low = Math.sin(Math.PI * clamp(v / .32)) * 8 + Math.sin(Math.PI * clamp((v - .82) / .18)) * 7, push = v < .36 ? ease(clamp((v - .28) / .08)) : 0;
    const rise = 4 * a * (1 - a) * 62 - low + push * 8, tip = v < .36 ? low * .012 - push * .16 : up ? -.3 + .46 * a : .12 * (1 - clamp((v - .82) / .18)), c = Math.cos(tip), s = Math.sin(tip), at = (x, y) => [124 + x * c - y * s, 176 - rise + x * s + y * c], tuck = up ? Math.min(1, Math.sin(Math.PI * a) * 1.7) : 0, mix = (p, q) => [p[0] + (q[0] - p[0]) * tuck, p[1] + (q[1] - p[1]) * tuck];
    for (const far of [1, 0]) {
      const y = GROUND - far * FAR, x = far * 9, hop = up ? rise : 0;
      const hip = at(-26 + x, 2), foot = mix([84 + x, y - hop], at(-70 + x, 46)), pads = [15, 0].map(n => {const h = at(38 + n - far * 6, 16), f = mix([172 + n - far * 6, y - hop], at(36 + n - far * 6, 44)); return {far, pale:true, wide:[8, 6.5, 5.5], pts:[h, knee(h, f, 23, 31, -1), f, [f[0] + 6, f[1]]]};}), spring = {far, wide:[18, 10, 7], pts:[hip, knee(hip, foot, 62, 66, 1), foot, [foot[0] + 16, foot[1]]]};
      legs.push(...(far ? [spring, ...pads] : [...pads, spring]));
    }
    return {legs, x:0, y:-rise, tip, nod:0};
  }
  if (K.float) {const beat = .5 - .5 * Math.cos(u * TAU); return {legs, x:0, y:-K.float - (quiet ? 0 : Math.sin(t * 1.3) * 11 + (beat - .5) * -9), tip:quiet ? 0 : Math.sin(t * .9) * .06, beat, nod:0};}
  const sway = quiet ? 0 : Math.sin(u * 2 * TAU) * 1.4, many = K.legs.length > 3;
  for (const far of [1, 0]) K.legs.forEach(([hx, hy, ahead, thigh, shin], i) => {
    // Six legs step in threes, the way beetles and ants do. A row of little ones ripples from the back.
    const [dx, dy] = quiet ? [0, 0] : step(many ? u - i / 7 + far * .5 : u + (i + far) % 2 * .5, K.reach, K.high), hip = [hx, hy + sway], foot = [hx + ahead + dx + far * FAR, GROUND - far * FAR + dy];
    legs.push({far, wide:K.wide, pts:[hip, knee(hip, foot, thigh, shin, ahead < 0 ? 1 : -1), foot, [foot[0] + K.wide[2] * .9, foot[1]]]});
  });
  return {legs, x:0, y:sway, tip:0, nod:quiet ? 0 : Math.sin(u * 2 * TAU - .8) * 1.5};
}

function limb(c, {pts, wide, far}, tone) {
  const pass = (more, k, up, color) => {c.strokeStyle = color; for (let i = 0; i < 3; i++) {c.lineWidth = wide[i] * k + more; c.beginPath(); c.moveTo(pts[i][0] - wide[i] * up * .4, pts[i][1] - wide[i] * up); c.lineTo(pts[i + 1][0] - wide[i] * up * .4, pts[i + 1][1] - wide[i] * up); c.stroke();}};
  pass(5.6, 1, 0, LINE); pass(0, 1, 0, tone[0]); if (far) return; pass(0, .7, .12, tone[1]); pass(0, .2, .24, tone[2]);
}
// Stands it at (x, y), facing right unless face is -1. size is the width of its cell. `quiet` keeps it still.
export function cropling(c, name, x, y, size, {t = 0, face = 1, quiet = false, shadow = true} = {}) {
  const img = painting(path(name)); if (!img) return false;
  const K = CROPLINGS[name], S = skeleton(name, t, quiet), s = size / CELL, near = S.legs.filter(l => !l.far), far = S.legs.filter(l => l.far), high = Math.max(0, -S.y);
  const part = (n, dy = 0) => c.drawImage(img, n * CELL, 0, CELL, CELL, 0, dy, CELL, CELL), legs = list => {for (const l of list) limb(c, l, l.pale ? K.pale : K.tone);}, posed = draw => {c.save(); c.translate(124, 176 + S.y); c.rotate(S.tip); c.translate(-124, -176); draw(); c.restore();};
  c.save(); c.translate(x, y); c.scale(s * face, s); c.translate(-CELL / 2, -GROUND); c.lineCap = c.lineJoin = 'round';
  if (shadow) {c.beginPath(); c.ellipse(CELL / 2, GROUND, (K.float ? 46 : 100) * (1 - high / 260), 11 * (1 - high / 260), 0, 0, TAU); c.fillStyle = 'rgba(20,50,40,.25)'; c.fill();}
  if (K.float) {
    const wing = (n, dx, dy) => {c.save(); c.translate(126 + dx, 142 + dy); c.rotate(.35 - 1.55 * S.beat); c.scale(1, .62 + .38 * Math.abs(Math.cos(Math.PI * S.beat))); c.translate(-126, -142); part(n); c.restore();};
    posed(() => {wing(4, 12, -4); wing(3, 12, -4); part(0); wing(2, 0, 0); wing(1, 0, 0);});
  } else if (K.leap) {legs(far); posed(() => part(0)); legs(near);}
  else if (near.length > 3) {legs(far); legs(near); part(1, S.y + S.nod); part(0, S.y);}
  else {legs(far); part(0, S.y); part(1, S.y + S.nod); legs(near);}
  c.restore(); return true;
}
