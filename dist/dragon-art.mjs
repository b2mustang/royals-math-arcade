// The Storm Dragon's drawings: the young dragon, the walls of its storm, the things to break them with, and the Beacon
// of Kingdom Heights. The map and the story scenes use the Beacon and the dragon too.
import {TAU, INK, clamp, lerp, surface, seeded, ell, paint, poly, line, vertical, rr, wrap, FLAMES, drawFlame} from './isles-art.mjs';
import {drawAmount, POTIONS} from './locks-art.mjs';

const FONT = '"Barlow Condensed",Impact,sans-serif';

// ---------- The dragon ----------
// Drawn standing at (x, y), about 210 tall and 220 wide, looking to the right. Two sets of colours: the young one, and
// the parent it goes home to.
const COATS = {
  young:{light:'#b9c4ff', mid:'#7f86ee', deep:'#4a45ac', belly:['#fff3d2', '#f2cfa2'], wing:['#ffc4dd', '#e0669f'], mane:['#ffffff', '#c9dcff']},
  old:{light:'#a8f0e0', mid:'#36b6a6', deep:'#176a72', belly:['#fff3d2', '#e9c892'], wing:['#ffe3a0', '#e79a3c'], mane:['#ffffff', '#cdeee6']}
};
// A tapered tube along a curve: the ink first, then the colour.
function tube(c, at, size, fill, edge = 3) {
  for (const pass of [0, 1]) for (let i = 0; i <= 26; i++) {const [x, y] = at(i / 26), q = size(i / 26) + (pass ? 0 : edge); ell(c, x, y, q, q); c.fillStyle = pass ? fill : INK; c.fill();}
}
const curve = (a, b, d, e) => u => [0, 1].map(n => (1 - u) ** 3 * a[n] + 3 * (1 - u) ** 2 * u * b[n] + 3 * (1 - u) * u * u * d[n] + u ** 3 * e[n]);
function puffs(c, list, [light, shade]) {
  for (const [x, y, q] of list) {ell(c, x, y, q + 2.6, q + 2.6); c.fillStyle = INK; c.fill();}
  for (const [x, y, q] of list) {ell(c, x, y, q, q); c.fillStyle = shade; c.fill();}
  for (const [x, y, q] of list) {ell(c, x - q * .12, y - q * .18, q * .82, q * .8); c.fillStyle = light; c.fill();}
}
function wing(c, x, y, angle, size, [light, deep]) {
  c.save(); c.translate(x, y); c.rotate(angle); c.scale(size, size);
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-34, -50, -58, -92); c.quadraticCurveTo(-74, -66, -98, -58); c.quadraticCurveTo(-82, -42, -88, -20); c.quadraticCurveTo(-62, -20, -52, 2); c.quadraticCurveTo(-26, -8, 0, 14); c.closePath();
  paint(c, vertical(c, -92, 12, [light, deep]), 3);
  c.lineCap = 'round'; for (const [u, v] of [[-58, -90], [-95, -57], [-85, -20]]) {c.beginPath(); c.moveTo(-3, 2); c.quadraticCurveTo(u * .5 - 4, v * .62 - 4, u, v); c.lineWidth = 3.4; c.strokeStyle = deep; c.stroke();}
  c.restore();
}
function body(c, o) {
  const t = o.quiet ? 0 : o.t, coat = COATS[o.coat || 'young'], {mood} = o, afraid = mood === 'scared', low = mood === 'sad', glad = mood === 'happy', fly = o.fly;
  const curious = mood === 'curious', listen = curious && !o.quiet ? Math.max(0, Math.sin(t * 2.1)) ** 3 : 0;
  const breath = Math.sin(t * (afraid ? 7 : 2.2)) * (afraid ? 1 : 1.6), skin = vertical(c, -178, 0, [coat.light, coat.mid, coat.deep]);
  const flap = fly ? Math.sin(t * 7) * .55 : glad ? Math.sin(t * 5) * .25 : low || afraid ? .42 : Math.sin(t * 1.6) * .06;
  c.lineJoin = c.lineCap = 'round';
  // The tail curls round behind, with a tuft of cloud on the end.
  const sway = Math.sin(t * 1.8) * 7, tail = fly ? curve([-24, -34], [-80, -10], [-104, -4 + sway], [-150, -30 + sway * 2]) : curve([-20, -24], [-92, 6], [-128, -18], [-112 + sway * .4, -74 + sway]);
  tube(c, tail, u => lerp(21, 6, u), coat.mid);
  const [tx, ty] = tail(1); puffs(c, [[tx - 9, ty, 11], [tx + 9, ty - 2, 11], [tx, ty - 13, 12]], coat.mane);
  wing(c, 14, -92, .5 + flap * .8 + (o.quiet ? 0 : .05 * Math.sin(t * 2.2 - .55)), .82, [coat.wing[1], coat.wing[1]]); wing(c, -20, -88, -.02 + flap, 1, coat.wing);
  // Feet, body and the banded belly.
  for (const [fx, fy, dx] of fly ? [[-24, -8, -8], [18, -4, -6]] : [[-24, -11, 0], [26, -11, 0]]) {ell(c, fx + dx, fy, 23, 14, fly ? .5 : 0); paint(c, coat.mid, 3); for (const n of [-8, 0, 8]) {ell(c, fx + dx + 10 + n * .9, fy + 5, 3.6, 4.4); paint(c, '#fff3cf', 1.6);}}
  ell(c, 0, -60, 45 + breath * .5, 54 + breath * .4); paint(c, skin, 3);
  c.save(); ell(c, 9, -54, 30, 45); c.clip(); c.fillStyle = vertical(c, -96, -10, coat.belly); c.fillRect(-30, -104, 80, 100); c.strokeStyle = '#c99a6680'; c.lineWidth = 2.4;
  for (let i = 0; i < 5; i++) {c.beginPath(); c.moveTo(-24, -86 + i * 17); c.quadraticCurveTo(9, -76 + i * 17, 42, -86 + i * 17); c.stroke();} c.restore();
  // The head, big and round, with ear fins, stubby horns and a mane of cloud.
  const hx = 14 + (o.look || 0) * 6, hy = -136 + breath + (low ? 8 : 0) - 4 * listen, nod = low ? .12 : Math.sin(t * 1.3) * .025 - .09 * listen;
  c.save(); c.translate(hx, hy); c.rotate(nod);
  puffs(c, [[-38, 26, 13], [-48, 6, 15], [-46, -16, 14]], coat.mane);
  const droop = low || afraid ? .75 : glad ? -.1 : .15;
  c.save(); c.translate(-36, 0); c.rotate(-droop); poly(c, [[6, -10], [-34, -22], [-26, -6], [-36, 4], [-22, 10], [4, 12]]); paint(c, vertical(c, -22, 12, coat.wing), 2.8); c.restore();
  for (const [x, a] of [[-14, -.3], [20, .16]]) {c.save(); c.translate(x, -36); c.rotate(a); c.beginPath(); c.moveTo(-8, 5); c.quadraticCurveTo(-7, -16, 3, -27); c.quadraticCurveTo(10, -14, 8, 5); c.closePath(); paint(c, vertical(c, -27, 5, ['#fffbe2', '#e6b85e']), 2.8); c.restore();}
  ell(c, 0, 0, 47, 40); paint(c, vertical(c, -40, 40, [coat.light, coat.mid]), 3);
  ell(c, 31, 14, 28, 20); paint(c, vertical(c, -6, 34, [coat.light, coat.mid]), 2.6); ell(c, 14, 12, 24, 17); c.fillStyle = coat.mid; c.globalAlpha = .5; c.fill(); c.globalAlpha = 1;
  ell(c, 41, 5, 2.6, 3.4, .3); c.fillStyle = INK; c.fill(); ell(c, 52, 7, 2.2, 3, .3); c.fill();
  ell(c, -13, 14, 9, 5.5); c.fillStyle = '#ff9fc49c'; c.fill();
  puffs(c, [[-10, -40, 9], [4, -45, 11], [16, -39, 8]], coat.mane);
  c.strokeStyle = INK; c.lineWidth = 2.8; c.beginPath();
  if (glad) {c.moveTo(18, 18); c.quadraticCurveTo(34, 38, 52, 17); c.closePath(); paint(c, '#a5304f', 2.6); ell(c, 35, 26, 8, 4); c.fillStyle = '#ff8fa6'; c.fill();}
  else if (afraid) {c.moveTo(24, 24); c.quadraticCurveTo(29, 19, 34, 24); c.quadraticCurveTo(39, 29, 45, 23); c.stroke();}
  else if (low) {c.arc(36, 32, 10, Math.PI * 1.2, Math.PI * 1.8); c.stroke();}
  else {ell(c, 38, 24, 4.4, 5); paint(c, '#7a2745', 2.2);}
  // Eyes.
  const blink = !glad && !o.quiet && o.t % 3.9 < .13;
  for (const [x, y, q] of [[-3, -8, 12.5], [25, -10, 11.5]]) {
    if (glad || blink) {c.beginPath(); if (blink) {c.moveTo(x - q * .8, y); c.lineTo(x + q * .8, y);} else c.arc(x, y + 4, q * .8, Math.PI * 1.1, Math.PI * 1.9); c.lineWidth = 3.6; c.strokeStyle = INK; c.stroke(); continue;}
    ell(c, x, y, q, q * 1.18); paint(c, '#fffdf2', 2.6);
    const p = afraid ? .34 : .66, px = x + (o.look ?? .5) * 3, py = y + (low ? 4 : 1); ell(c, px, py, q * p, q * p * 1.2); c.fillStyle = '#ffb52e'; c.fill(); ell(c, px, py, q * p * .66, q * p); c.fillStyle = INK; c.fill(); ell(c, px - q * .16, py - q * .3, q * .2, q * .24); c.fillStyle = '#fff'; c.fill();
    if (low || afraid) {c.beginPath(); const inner = x < 10 ? 1 : -1; c.moveTo(x - inner * q, y - q * (afraid ? 1.25 : .95)); c.lineTo(x + inner * q * .8, y - q * (afraid ? 1.8 : 1.5)); c.lineWidth = 3.4; c.stroke();}
  }
  if (low || afraid) for (let i = 0; i < 2; i++) {const u = o.quiet ? .4 : (t * .55 + i * .5) % 1; c.globalAlpha = Math.sin(Math.PI * u); c.beginPath(); const dx = i ? 33 : -9, dy = 6 + u * 28; c.moveTo(dx, dy - 6); c.quadraticCurveTo(dx + 5.5, dy + 2, dx, dy + 5); c.quadraticCurveTo(dx - 5.5, dy + 2, dx, dy - 6); paint(c, '#bfeaff', 1.6, '#3a8fd0'); c.globalAlpha = 1;}
  c.restore();
  // Little arms: held to the chest when it is worried, out wide when it is glad.
  for (const side of [0, 1]) {
    const sx = side ? 32 : -26, hand = glad || fly ? [sx + (side ? 26 : -22), -92 + Math.sin(t * 6 + side) * 5] : afraid ? [side ? 28 : 6, -92] : [side ? 26 : 2, -62];
    tube(c, curve([sx, -80], [sx + (side ? 10 : -10), -72], [hand[0] + (side ? 8 : -8), hand[1] + 8], hand), u => lerp(9, 7, u), coat.mid, 2.6);
  }
}
let studio = null;
// o = {t, quiet, mood ('scared', 'sad', 'curious' or 'happy'), coat, face, look, fly, tilt, shade: 0 (daylight) to 1 (only a shape in the fog), fog}
export function drawDragon(c, x, y, s, o) {
  const shiver = o.mood === 'scared' && !o.quiet ? Math.sin(o.t * 43) * 1.4 : 0, shade = clamp(o.shade || 0);
  c.save(); c.translate(x + shiver * s, y); c.rotate(o.tilt || 0); c.scale((o.face || 1) * s, s);
  if (shade < .02) body(c, o);
  else {
    // Fog washes over the whole picture, so it is painted on its own sheet first.
    const D = 2, w = 330, h = 270; studio ||= surface(w * D, h * D); const g = studio.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, studio.width, studio.height); g.setTransform(D, 0, 0, D, 180 * D, 235 * D);
    body(g, o); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = shade; g.fillStyle = o.fog || '#2a3260'; g.fillRect(-180, -235, w, h);
    c.drawImage(studio, -180, -235, w, h);
    // Only the eyes shine through thick fog.
    if (shade > .5 && (o.quiet || o.t % 3.9 >= .13) && o.mood !== 'happy') {
      c.globalAlpha = clamp((shade - .5) * 2.4); c.shadowColor = '#ffd24a'; c.shadowBlur = 16 * s; const hx = 14 + (o.look || 0) * 6, hy = -136 + (o.mood === 'sad' ? 8 : 0);
      for (const [dx, dy] of [[-3, -8], [25, -10]]) {ell(c, hx + dx, hy + dy, 9.5, 11.5); c.fillStyle = '#ffe27a'; c.fill();} c.shadowBlur = 0; for (const [dx, dy] of [[-3, -8], [25, -10]]) {ell(c, hx + dx + 1.5, hy + dy, 3, 7); c.fillStyle = INK; c.fill();}
    }
  }
  c.restore();
}

// ---------- The storm's walls ----------
// A tall wall of cloud, or a long one that rolls across the whole sky for the waves. `open` (0 to 1) thins it, and
// `burst` (0 to 1) blows it apart.
export function makeWall(long, seed = 5) {
  const r = seeded(seed), list = [];
  if (long) for (let i = 0; i < 26; i++) list.push({u:(i % 13 + .5) / 13 + (r() - .5) * .05, v:(i < 13 ? -.32 : .22) + (r() - .5) * .24, q:.9 + r() * .4, gone:r(), roll:r() * TAU, n:i % 3});
  else for (let i = 0; i < 27; i++) list.push({u:(i % 3 - 1) * .62 + (r() - .5) * .3, v:(Math.floor(i / 3) + .5) / 9 + (r() - .5) * .04, q:.88 + r() * .4, gone:r(), roll:r() * TAU, n:(i + Math.floor(i / 3)) % 3});
  return {long, list};
}
export function drawCloudWall(c, art, v, wall, o) {
  const {W, H, k, t} = v, thin = wall.long || v.wide ? 1 : .74, base = 185 * k * thin;
  c.save();
  for (const p of wall.list) {
    const fade = clamp((p.gone - o.open * .62) * 6 + .12) * (1 - o.burst) * (o.alpha ?? 1); if (fade < .02) continue;
    const roll = v.quiet ? 0 : Math.sin(t * 1.1 + p.roll) * 7 * k, x0 = wall.long ? p.u * W : o.x + p.u * 105 * k * thin, y0 = wall.long ? o.y + p.v * 150 * k : p.v * H, cx = wall.long ? W / 2 : o.x, cy = o.y;
    const far = 1 + o.burst * 2.6, x = cx + (x0 - cx) * far + (wall.long ? 0 : o.burst * (p.u < 0 ? -90 : 90) * k) + roll, y = cy + (y0 - cy) * far + roll * .5, size = base * p.q * (1 + o.burst * .5);
    c.globalAlpha = fade; c.drawImage(art.front[p.n], x - size / 2, y - size / 2, size, size);
  }
  c.restore();
}
// Rain blowing across the sky in front of the Wall of Rain.
export function drawRain(c, v, alpha) {
  const {W, H, k, t} = v; if (alpha <= .02) return;
  c.save(); c.globalAlpha = alpha * .5; c.strokeStyle = '#cfe2ff'; c.lineWidth = 1.7 * k; c.lineCap = 'round'; c.beginPath();
  for (let i = 0; i < W / 11; i++) {const fall = v.quiet ? 0 : t * (460 + i % 5 * 70) * k, y = wrap(i * 83.9 + fall, H + 60) - 30, x = wrap(i * 61.7 - fall * .24, W + 40) - 20; c.moveTo(x, y); c.lineTo(x - 5 * k, y + 20 * k);}
  c.stroke(); c.restore();
}
// Light shining through where a wall has been hit.
export function drawCracks(c, hits, k, t, name, alpha = 1) {
  const hue = FLAMES[name]; c.save(); c.lineCap = c.lineJoin = 'round';
  for (const h of hits) {
    const r = seeded(h.seed), q = 62 * k * h.u, g = c.createRadialGradient(h.x, h.y, 2, h.x, h.y, q * 1.3); g.addColorStop(0, hue[2]+'e0'); g.addColorStop(.35, hue[1]+'70'); g.addColorStop(1, hue[3]+'00'); c.globalAlpha = alpha * (.8 + Math.sin(t * 3 + h.seed) * .15); c.fillStyle = g; c.fillRect(h.x - q * 1.3, h.y - q * 1.3, q * 2.6, q * 2.6);
    c.globalAlpha = alpha;
    for (let i = 0; i < 7; i++) {const a = i / 7 * TAU + r() * .6, long = q * (.6 + r() * .6), mid = a + (r() - .5) * .7; c.beginPath(); c.moveTo(h.x, h.y); c.lineTo(h.x + Math.cos(mid) * long * .5, h.y + Math.sin(mid) * long * .5); c.lineTo(h.x + Math.cos(a) * long, h.y + Math.sin(a) * long); c.lineWidth = 5 * k; c.strokeStyle = hue[1]; c.stroke(); c.lineWidth = 2.2 * k; c.strokeStyle = '#fff'; c.stroke();}
  }
  c.restore();
}
// The lantern's beam: it reaches out, holds, and fades.
export function drawBeam(c, x, y, u, v, k, name, grow, fade) {
  const hue = FLAMES[name], ex = lerp(x, u, grow), ey = lerp(y, v, grow);
  c.save(); c.lineCap = 'round'; c.globalAlpha = fade; c.shadowColor = hue[3]; c.shadowBlur = 24 * k; line(c, x, y, ex, ey, 20 * k, hue[3]+'70'); line(c, x, y, ex, ey, 10 * k, hue[1]); c.shadowBlur = 0; line(c, x, y, ex, ey, 4.4 * k, '#fffef2');
  const g = c.createRadialGradient(ex, ey, 1, ex, ey, 40 * k); g.addColorStop(0, '#ffffff'); g.addColorStop(.3, hue[2]+'c0'); g.addColorStop(1, hue[3]+'00'); c.fillStyle = g; c.fillRect(ex - 40 * k, ey - 40 * k, 80 * k, 80 * k); c.restore();
}

// ---------- What each wall asks for ----------
// The Wall of Wind: a turning gap at the height on its sign.
export function drawHole(c, x, y, q, t, k, lit) {
  c.save(); c.translate(x, y); c.scale(.72, 1);
  const g = c.createRadialGradient(0, 0, q * .2, 0, 0, q * 1.5); g.addColorStop(0, lit ? '#fffbe0' : '#ffe9a8'); g.addColorStop(.52, lit ? '#ffd766' : '#b98be0'); g.addColorStop(.72, '#2a2c5ee0'); g.addColorStop(1, '#2a2c5e00'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, q * 1.5, 0, TAU); c.fill();
  c.lineCap = 'round'; for (let i = 0; i < 4; i++) {const a = t * 1.6 + i * TAU / 4; c.beginPath(); for (let n = 0; n <= 12; n++) {const u = n / 12; c.lineTo(Math.cos(a + u * 1.7) * q * (.95 + u * .35), Math.sin(a + u * 1.7) * q * (.95 + u * .35));} c.lineWidth = 5 * k; c.strokeStyle = i % 2 ? '#dfe6ff' : '#8f9cd0'; c.stroke();}
  c.restore();
}
// A sign with a number on it, for the ship's height and the gap's.
export function drawTag(c, x, y, k, text, gold) {
  const size = 27 * k; c.save(); c.font = 'italic 900 '+size+'px '+FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; const w = Math.max(46 * k, c.measureText(text).width + 24 * k), h = 35 * k;
  rr(c, x - w / 2, y - h / 2, w, h, 8 * k); paint(c, vertical(c, y - h / 2, y + h / 2, gold ? ['#fff2c4', '#f5c653'] : ['#ffffff', '#cddcf8']), 2.8 * k); c.fillStyle = '#2a1c33'; c.fillText(text, x - 1, y + 1.5 * k); c.restore();
}
// The Wall of Rain: a tall crystal, filled by the flasks. P = {x, top, bottom, w, per}
export function drawCrystal(c, v, P, lock, layers, lit) {
  const {k, t} = v, {x, top, bottom, w} = P, cut = 20 * k, shape = () => poly(c, [[x - w / 2, top + cut], [x - w * .2, top], [x + w * .2, top], [x + w / 2, top + cut], [x + w / 2, bottom - cut], [x + w * .2, bottom + cut * .6], [x - w * .2, bottom + cut * .6], [x - w / 2, bottom - cut]]);
  const glow = c.createRadialGradient(x, (top + bottom) / 2, 10, x, (top + bottom) / 2, w * 1.7); glow.addColorStop(0, lit ? '#d6fff0c0' : '#9fe0ff55'); glow.addColorStop(1, '#9fe0ff00'); c.fillStyle = glow; c.fillRect(x - w * 2, top - 40 * k, w * 4, bottom - top + 80 * k);
  c.save(); shape(); c.fillStyle = '#101a3ce8'; c.fill(); c.clip();
  let y = P.zero; c.fillStyle = '#2b4a86'; c.fillRect(x - w, y, w * 2, 60 * k);
  for (const l of layers) {const h = l.v * l.h * P.per; if (h < .3) continue; const [light, mid] = l.color; c.fillStyle = vertical(c, y - h, y, [light, mid, mid]); c.globalAlpha = .88; c.beginPath(); c.moveTo(x - w, y + 1); for (let i = 0; i <= 10; i++) {const u = x - w / 2 + w * i / 10; c.lineTo(u, y - h + (v.quiet ? 0 : Math.sin(u * .08 / k + t * 3) * 1.6 * k));} c.lineTo(x + w, y + 1); c.closePath(); c.fill(); c.globalAlpha = 1; y -= h;}
  c.strokeStyle = '#ffffff90'; c.lineWidth = 1.6 * k; if (lock.ticks) for (let i = 0; i * 3000 / lock.ticks <= P.cap; i++) {const ty = P.zero - i * 3000 / lock.ticks * P.per; c.beginPath(); c.moveTo(x - w / 2, ty); c.lineTo(x - w / 2 + 12 * k, ty); c.stroke();}
  c.fillStyle = '#ffffff2b'; poly(c, [[x - w * .34, top], [x - w * .12, top], [x - w * .26, bottom + cut], [x - w * .46, bottom]]); c.fill(); c.restore();
  let up = P.zero; for (const l of layers) {const h = l.v * l.h * P.per; if (l.h > .7 && h > 17 * k) drawAmount(c, x + 5 * k, up - h / 2, clamp(h * .6, 14, 25) * Math.max(.86, k), l.it, '#fff', '#1b1733cc'); up -= h;}
  shape(); c.lineWidth = 5.5 * k; c.strokeStyle = INK; c.stroke(); c.lineWidth = 2.6 * k; c.strokeStyle = lit ? '#fff6cf' : '#bfe6ff'; c.stroke();
  const gy = P.zero - lock.target.v * P.per; c.save(); c.shadowColor = '#ffd044'; c.shadowBlur = (10 + lit * 20) * k; line(c, x - w / 2 - 5 * k, gy, x + w / 2 + 14 * k, gy, 4.4 * k, '#ffd044'); c.restore();
  const tx = x + w / 2 + 43 * k; rr(c, tx - 31 * k, gy - 25 * k, 62 * k, 50 * k, 9 * k); paint(c, vertical(c, gy - 25 * k, gy + 25 * k, ['#fff2c4', '#f5c653']), 2.8 * k); drawAmount(c, tx, gy, 27 * k, lock.target, '#2a1c33');
}
export const flaskColor = i => POTIONS[i % POTIONS.length];
// The Wall of Runes: a round stone seal with the number it wants.
export function drawSeal(c, x, y, q, t, text, lit) {
  c.save(); c.translate(x, y);
  const g = c.createRadialGradient(0, 0, q * .4, 0, 0, q * 1.8); g.addColorStop(0, lit ? '#f8e6ffd0' : '#a765ff66'); g.addColorStop(1, '#a765ff00'); c.fillStyle = g; c.fillRect(-q * 2, -q * 2, q * 4, q * 4);
  ell(c, 0, 0, q, q); paint(c, vertical(c, -q, q, ['#c3c9e6', '#7d83ab', '#4e5380']), q * .06); ell(c, 0, 0, q * .7, q * .7); paint(c, vertical(c, -q * .7, q * .7, ['#3a2a78', '#1d1442']), q * .05);
  c.rotate(t * .25); c.strokeStyle = lit ? '#fff6cf' : '#c79bff'; c.lineWidth = q * .05; c.lineCap = 'round'; c.shadowColor = '#c07bff'; c.shadowBlur = q * (lit ? .5 : .2);
  for (let i = 0; i < 8; i++) {c.save(); c.rotate(i * TAU / 8); c.translate(0, -q * .85); c.beginPath(); if (i % 4 === 0) {c.moveTo(-q * .07, 0); c.lineTo(q * .07, 0); c.moveTo(0, -q * .07); c.lineTo(0, q * .07);} else if (i % 4 === 1) {c.moveTo(-q * .06, -q * .06); c.lineTo(q * .06, q * .06); c.moveTo(q * .06, -q * .06); c.lineTo(-q * .06, q * .06);} else if (i % 4 === 2) {c.moveTo(-q * .07, 0); c.lineTo(q * .07, 0);} else c.arc(0, 0, q * .055, 0, TAU); c.stroke(); c.restore();}
  c.rotate(-t * .25); c.shadowBlur = q * .2; c.font = 'italic 900 '+q * (text.length > 3 ? .5 : .68)+'px '+FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffe9a8'; c.fillText(text, -q * .02, q * .05); c.restore();
}

// ---------- The Beacon of Kingdom Heights ----------
// Its foot is at (x, y). `lit` is 0 to 1, and `flames` names the flame in each of the four holders, or nothing.
export const holder = (x, y, q, i) => ({x:x + (i - 1.5) * 21 * q, y:y - 70 * q});
export function drawBeacon(c, x, y, q, t, {lit = 0, flames = []} = {}) {
  c.save(); c.translate(x, y); c.scale(q, q);
  // Hills, a castle wall and the tall lighthouse.
  c.beginPath(); c.moveTo(-190, 40); c.quadraticCurveTo(-90, -34, 0, -28); c.quadraticCurveTo(90, -34, 190, 40); c.closePath(); paint(c, vertical(c, -34, 40, ['#8fd68a', '#3b7f5b']), 3);
  for (const [bx, w, h] of [[-78, 30, 38], [48, 30, 38], [-50, 100, 24]]) {rr(c, bx, -20 - h, w, h + 14, 2); paint(c, vertical(c, -58, 0, ['#e8edf8', '#9fabc8']), 2.6); for (let i = 0; i * 10 < w - 4; i++) {c.fillStyle = '#e8edf8'; c.fillRect(bx + 1 + i * 10, -25 - h, 6, 6);}}
  poly(c, [[-17, -20], [-12, -106], [12, -106], [17, -20]]); paint(c, vertical(c, -106, -20, ['#fff7ea', '#cdb9a6']), 3);
  c.fillStyle = '#c8483f'; for (const by of [-92, -60, -32]) c.fillRect(-15, by, 30, 8);
  rr(c, -52, -84, 104, 24, 7); paint(c, '#2a2147', 2.6, '#ffd98a');
  if (lit > 0) {c.globalAlpha = lit; const g = c.createRadialGradient(0, -122, 4, 0, -122, 150 + Math.sin(t * 2) * 8); g.addColorStop(0, '#fff6cfe0'); g.addColorStop(.3, '#ffd98a66'); g.addColorStop(1, '#ffd98a00'); c.fillStyle = g; c.fillRect(-170, -290, 340, 300); c.globalAlpha = 1;}
  rr(c, -14, -132, 28, 26, 4); paint(c, lit > .5 ? '#fff3b0' : '#39406b', 2.6); poly(c, [[-19, -132], [0, -154], [19, -132]]); paint(c, '#3a63c4', 2.6);
  c.restore();
  if (lit > 0) {c.globalAlpha = lit; drawFlame(c, x, y - 118 * q, 9 * q, t); c.globalAlpha = 1;}
  for (let i = 0; i < 4; i++) {const p = holder(x, y, q, i); ell(c, p.x, p.y, 7.5 * q, 7.5 * q); paint(c, '#171130', 1.6 * q, '#8d86b8'); if (flames[i]) drawFlame(c, p.x, p.y - 1 * q, 6.5 * q, t + i, flames[i]);}
}
// The Beacon's light, sweeping over the clouds.
export function drawBeams(c, x, y, long, t, lit) {
  if (lit <= 0) return;
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i++) {const a = -.5 + Math.sin(t * .35 + i * 1.7) * .5 - i * .72, g = c.createRadialGradient(x, y, 4, x, y, long); g.addColorStop(0, 'rgba(255,240,190,'+.5 * lit+')'); g.addColorStop(1, 'rgba(255,220,150,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a - .1) * long, y + Math.sin(a - .1) * long); c.lineTo(x + Math.cos(a + .1) * long, y + Math.sin(a + .1) * long); c.closePath(); c.fill();}
  c.restore();
}
export {wrap};
