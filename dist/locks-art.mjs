// The Potion Locks' drawings: a staircase of canal locks cut open so the water shows, glowing potion in layers (one for
// each flask, stacked like a bar model), wooden gates, flasks and the shelf they stand on.
import {TAU, INK, clamp, lerp, surface, seeded, ell, paint, poly, line, vertical, rr, balls, makeArt} from './isles-art.mjs';
import {parts} from './potion-engine.mjs';

export const POTIONS = [['#ffd0e6', '#ff5fa8', '#b3246d'], ['#fff0b8', '#ffb02e', '#c26a10'], ['#d6ffd9', '#46d987', '#128a58'], ['#ecd9ff', '#a873ff', '#6330c4'], ['#ffd9c9', '#ff7a54', '#bb3522']];
export const WATER = ['#d5f4ff', '#4fb6f2', '#1c66b4'];

// Blocks of stone, drawn once and repeated.
function masonry(w, h, k, seed, [light, mid, shade, gap], dpr) {
  const canvas = surface(w * dpr, h * dpr), g = canvas.getContext('2d'), r = seeded(seed), rows = 4, row = h / rows;
  g.scale(dpr, dpr); g.fillStyle = gap; g.fillRect(0, 0, w, h);
  for (let y = 0; y < rows; y++) {
    const n = 3, shift = y % 2 ? w / n / 2 : 0;
    for (let i = -1; i < n + 1; i++) {
      const x = i * w / n + shift, tone = r(), bw = w / n - 2.4 * k, bh = row - 2.4 * k;
      for (const dx of [0]) {rr(g, x + 1.2 * k + dx, y * row + 1.2 * k, bw, bh, 4 * k); g.fillStyle = vertical(g, y * row, y * row + row, [tone > .5 ? light : mid, shade]); g.fill();}
      g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(x + 5 * k, y * row + 3 * k, bw - 9 * k, 2 * k);
      if (tone > .7) {g.fillStyle = 'rgba(70,140,80,.35)'; ell(g, x + bw * tone * .8, y * row + bh, 10 * k, 4 * k); g.fill();}
    }
  }
  return canvas;
}
function bush(k, seed, dpr) {
  const canvas = surface(120 * k * dpr, 70 * k * dpr), g = canvas.getContext('2d'), r = seeded(seed), list = [];
  g.scale(dpr * k, dpr * k);
  for (let i = 0; i < 8; i++) list.push([18 + i * 12 + r() * 6, 50 - r() * 18, 13 + r() * 7]);
  balls(g, list.sort((a, b) => a[1] - b[1]), ['#c4f3a0', '#5db26c', '#2b6b52'], 2);
  return canvas;
}
export function makeLockArt(sky, k, dpr) {
  const art = makeArt(sky, k, dpr), D = Math.min(2, dpr);
  return {...art, D,
    stone:masonry(150 * k, 112 * k, k, 5, ['#e9dcc6', '#d8c6ad', '#a58f86', '#6d5b63'], D),
    dark:masonry(150 * k, 112 * k, k, 9, ['#5b5f8a', '#50537d', '#3b3d63', '#262845'], D),
    bushes:[1, 2, 3].map(i => bush(k, i * 41, D))};
}
// Fills a box with stone that stays put as the camera moves.
export function tile(c, art, name, x, y, w, h, ox, oy) {
  if (w <= 0 || h <= 0) return;
  const p = c.createPattern(art[name], 'repeat');
  p.setTransform(new DOMMatrix().translate(ox, oy).scale(1 / art.D));
  c.fillStyle = p; c.fillRect(x, y, w, h);
}

// An amount as it is written on paper: a fraction stands on its bottom number.
export function drawAmount(c, x, y, size, it, color = '#fff', edge = '') {
  const p = parts(it), big = 'italic 900 '+size+'px "Barlow Condensed",Impact,sans-serif', small = 'italic 900 '+size * .74+'px "Barlow Condensed",Impact,sans-serif';
  c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  const write = (text, u, v) => {if (edge) {c.lineWidth = size * .2; c.strokeStyle = edge; c.strokeText(text, u, v);} c.fillStyle = color; c.fillText(text, u, v);};
  c.font = big;
  if (p.text) write(p.text, x, y + size * .06);
  else {
    const wide = p.whole ? c.measureText(p.whole).width : 0; c.font = small;
    const bar = Math.max(c.measureText(p.n).width, c.measureText(p.d).width) + size * .12, left = x - (wide + (wide ? size * .1 : 0) + bar) / 2, mid = left + wide + (wide ? size * .1 : 0) + bar / 2;
    if (wide) {c.font = big; write(p.whole, left + wide / 2, y + size * .06); c.font = small;}
    write(p.n, mid, y - size * .36); write(p.d, mid, y + size * .46);
    if (edge) line(c, mid - bar / 2, y, mid + bar / 2, y, size * .24, edge);
    line(c, mid - bar / 2, y, mid + bar / 2, y, size * .09, color);
  }
  c.restore();
}

function gate(c, x, w, top, bottom, open, k) {
  const h = bottom - top, y = top + h * open;
  if (open >= .98) return;
  c.save(); c.beginPath(); c.rect(x - w, top - 20 * k, w * 3, h + 20 * k); c.clip();
  rr(c, x, y, w, h + 4 * k, 3 * k); paint(c, vertical(c, y, y + h, ['#c98a4c', '#8a552c', '#5e361d']), 2.6 * k);
  c.fillStyle = 'rgba(40,18,10,.35)'; c.fillRect(x + w * .47, y, 1.8 * k, h);
  for (const f of [.08, .42, .76]) {rr(c, x - 2.5 * k, y + h * f, w + 5 * k, 8 * k, 2 * k); paint(c, '#69718f', 1.8 * k); for (const u of [.25, .75]) {ell(c, x + w * u, y + h * f + 4 * k, 1.5 * k, 1.5 * k); c.fillStyle = '#d5dcf0'; c.fill();}}
  c.restore();
}
function lantern(c, x, y, k, t, color) {
  line(c, x, y, x, y - 26 * k, 4 * k, INK); line(c, x, y, x, y - 26 * k, 2 * k, '#8d95b3');
  const g = c.createRadialGradient(x, y - 32 * k, 1, x, y - 32 * k, 24 * k + Math.sin(t * 3 + x) * 2 * k); g.addColorStop(0, color+'cc'); g.addColorStop(1, color+'00'); c.fillStyle = g; c.fillRect(x - 28 * k, y - 60 * k, 56 * k, 56 * k);
  ell(c, x, y - 32 * k, 6 * k, 7.5 * k); paint(c, color, 2 * k); ell(c, x - 1.6 * k, y - 34.5 * k, 1.7 * k, 2.3 * k); c.fillStyle = '#fff'; c.fill();
}

// Where everything in a lock is on the screen. `ox` and `oy` slide a whole lock as the camera moves on.
export function plan(st, lock, ox = 0, oy = 0) {
  const {W, k, zero, wide} = st, per = st.room * clamp(.62 + .38 * lock.target.v / 3000, .62, 1) / lock.target.v, x0 = (wide ? W * .13 : 54) + ox, x1 = (wide ? W * .85 : W - 40) + ox;
  const z = zero + oy, line = z - lock.target.v * per;
  return {ox, oy, x0, x1, per, zero:z, depth:st.depth, floor:z + st.depth, line, start:z - lock.start.v * per, top:line - 15 * k, left:ox, right:ox + W, gate:16 * k};
}
const wave = (v, x, a) => v.quiet ? 0 : Math.sin(x * .035 / v.k + v.t * 2.6) * a + Math.sin(x * .06 / v.k - v.t * 1.7) * a * .5;
// The stone behind the ship, with the marks for measuring and the gold line.
export function drawLockBack(c, art, v, P, lock) {
  const {H, k} = v;
  // Bushes along the far bank, then low walls behind the canals and a tall one behind the lock.
  for (const [i, x] of [[0, P.x1 + 8 * k], [1, P.x1 + 86 * k], [2, P.x0 - 118 * k]]) c.drawImage(art.bushes[i], x, (i === 2 ? P.start : P.line) - 74 * k, 120 * k, 70 * k);
  tile(c, art, 'dark', P.left, P.start - 18 * k, P.x0 - P.left, H, P.ox, P.oy); tile(c, art, 'dark', P.x1, P.line - 18 * k, P.right - P.x1, H, P.ox, P.oy);
  c.fillStyle = '#e9dcc6'; c.fillRect(P.left, P.start - 22 * k, P.x0 - P.left, 6 * k); c.fillRect(P.x1, P.line - 22 * k, P.right - P.x1, 6 * k);
  tile(c, art, 'dark', P.x0, P.top, P.x1 - P.x0, P.floor - P.top, P.ox, P.oy);
  c.fillStyle = vertical(c, P.top, P.floor, ['rgba(12,14,44,.05)', 'rgba(12,14,44,.5)']); c.fillRect(P.x0, P.top, P.x1 - P.x0, P.floor - P.top);
  c.fillStyle = '#e9dcc6'; c.fillRect(P.x0, P.top - 5 * k, P.x1 - P.x0, 6 * k);
}
export function drawMarks(c, v, P, lock) {
  const {k} = v, x = P.x0 + P.gate + 2 * k, one = P.zero - 3000 * P.per, size = Math.max(11, 14 * k);
  c.save(); c.font = '800 '+size+'px Inter,system-ui,sans-serif'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.lineJoin = 'round';
  const word = (text, y) => {c.lineWidth = 4; c.strokeStyle = '#1b1d3acc'; c.strokeText(text, x + 20 * k, y); c.fillStyle = '#fff'; c.fillText(text, x + 20 * k, y);};
  if (lock.ticks) for (let i = 1; i * 3000 / lock.ticks <= lock.target.v + 1; i++) {const y = P.zero - i * 3000 / lock.ticks * P.per; line(c, x, y, x + 9 * k, y, 2 * k, '#ffffffb0');}
  line(c, x, P.zero, x + 16 * k, P.zero, 2.6 * k, '#fff'); word(lock.kind === 'percent' ? '0%' : '0', P.zero);
  if (one > P.line - 1 && Math.abs(one - P.line) > size) {line(c, x, one, x + 16 * k, one, 2.6 * k, '#fff'); word(lock.kind === 'percent' ? '100%' : '1', one);}
  c.restore();
}
export function drawGoldLine(c, v, P, lit) {
  const {k, t} = v;
  c.save(); c.shadowColor = '#ffd044'; c.shadowBlur = (8 + lit * 26 + Math.sin(t * 3) * 3) * k;
  line(c, P.x0 + P.gate, P.line, P.x1, P.line, (3.6 + lit * 2) * k, '#ffd044'); c.shadowBlur = 0;
  line(c, P.x0 + P.gate, P.line - 1 * k, P.x1, P.line - 1 * k, 1.2 * k, '#fff6cf'); c.restore();
}
// The potion: water below zero, then one layer for each flask. Returns the water's surface.
export function drawWater(c, v, P, layers, a = 1.6) {
  const {k, t} = v, x = P.x0 + P.gate * .5, w = P.x1 - x + P.gate * .5;
  let y = P.zero;
  const slab = (top, bottom, [light, mid, deep], alpha) => {
    c.globalAlpha = alpha; c.fillStyle = vertical(c, top, bottom, [light, mid, mid]); c.beginPath(); c.moveTo(x, bottom);
    c.lineTo(x, top); for (let i = 0; i <= 24; i++) {const u = x + w * i / 24; c.lineTo(u, top + wave(v, u, a * k));} c.lineTo(x + w, bottom); c.closePath(); c.fill(); c.globalAlpha = 1;
  };
  slab(P.zero, P.floor, WATER, .8);
  for (const l of layers) {
    const h = l.v * l.h * P.per; if (h < .3) continue;
    slab(y - h, y + 1.5 * k, l.color, .74); y -= h;
  }
  // Bubbles drift up through the layers.
  for (let i = 0; i < Math.round(w / 46 / k); i++) {
    const u = (t * (.16 + (i % 4) * .05) + i * .377) % 1, by = lerp(P.floor, y, u), bx = x + ((i * .618) % 1) * w + Math.sin(t * 2 + i) * 4 * k;
    c.globalAlpha = .5 * Math.sin(Math.PI * u); ell(c, bx, by, (1.6 + i % 3) * k, (1.6 + i % 3) * k); c.lineWidth = 1.2 * k; c.strokeStyle = '#fff'; c.stroke(); c.globalAlpha = 1;
  }
  c.beginPath(); for (let i = 0; i <= 24; i++) {const u = x + w * i / 24; c.lineTo(u, y + wave(v, u, a * k));} c.lineWidth = 3 * k; c.strokeStyle = '#ffffffc0'; c.stroke();
  return y;
}
// Each layer says how much it is, so the sum can be read off the wall.
export function drawLayerNames(c, v, P, layers) {
  const {k} = v; let y = P.zero;
  for (const l of layers) {
    const h = l.v * l.h * P.per; if (h > 15 * k && l.h > .85) drawAmount(c, P.x0 + P.gate + 62 * k, y - h / 2, clamp(h * (l.it.form === 'frac' ? .5 : .85), 12 * k, 22 * k), l.it, '#fff', '#20173acc');
    y -= h;
  }
}
// The canals on each side, the gates and the stone in front.
export function drawLockFront(c, art, v, P, gates) {
  const {H, k} = v;
  for (const [a, b, y] of [[P.left, P.x0 + P.gate * .5, P.start], [P.x1 + P.gate * .5, P.right, P.line]]) {
    if (b <= a) continue;
    c.globalAlpha = .82; c.fillStyle = vertical(c, y, y + P.depth, WATER); c.beginPath(); c.moveTo(a, y + P.depth); for (let i = 0; i <= 10; i++) {const u = a + (b - a) * i / 10; c.lineTo(u, y + wave(v, u, 1.6 * k));} c.lineTo(b, y + P.depth); c.closePath(); c.fill(); c.globalAlpha = 1;
    c.beginPath(); for (let i = 0; i <= 10; i++) {const u = a + (b - a) * i / 10; c.lineTo(u, y + wave(v, u, 1.6 * k));} c.lineWidth = 2.6 * k; c.strokeStyle = '#ffffffb0'; c.stroke();
    tile(c, art, 'stone', a, y + P.depth, b - a, H, P.ox, P.oy); c.fillStyle = '#fff4dc'; c.fillRect(a, y + P.depth, b - a, 4 * k);
  }
  tile(c, art, 'stone', P.x0, P.floor, P.x1 - P.x0 + P.gate, H, P.ox, P.oy); c.fillStyle = '#fff4dc'; c.fillRect(P.x0, P.floor, P.x1 - P.x0, 4 * k);
  gate(c, P.x0, P.gate, P.top, P.floor, gates.left, k); gate(c, P.x1, P.gate, P.top, Math.max(P.floor, P.line + P.depth), gates.right, k);
}
export function drawLockSign(c, v, P, it, lit) {
  const {k, t} = v, x = Math.min(P.x1 + 4 * k, P.right - 34 * k), y = P.top - 40 * k, frac = !parts(it).text, h = (frac ? 58 : 42) * k;
  c.save(); c.font = 'italic 900 '+30 * k+'px "Barlow Condensed",Impact,sans-serif';
  const w = Math.max(56 * k, c.measureText(parts(it).text || (parts(it).whole || '')+'00').width + 26 * k), sx = Math.min(x, P.right - w / 2 - 5 * k);
  line(c, x, P.top + 4 * k, x, y, 6 * k, INK); line(c, x, P.top + 4 * k, x, y, 3 * k, '#b98149');
  if (lit > 0) {c.shadowColor = '#ffe27a'; c.shadowBlur = 30 * k * lit;}
  rr(c, sx - w / 2, y - h / 2 - 6 * k, w, h, 9 * k); paint(c, vertical(c, y - h / 2, y + h / 2, ['#fff2c4', '#f5c653']), 3 * k); c.shadowBlur = 0;
  drawAmount(c, sx, y - 6 * k, 30 * k, it, '#2a1c33'); c.restore();
  lantern(c, P.x0 + P.gate / 2, P.top, k, t, '#7ff0c0');
}
// Water going over the left gate when there is too much.
export function drawSpill(c, v, P, amount) {
  if (amount <= 0) return;
  const {k, t} = v, x = P.x0 - 12 * k, w = 26 * k * amount;
  c.save(); c.globalAlpha = .85 * amount; c.fillStyle = vertical(c, P.top, P.start, ['#ffffff', '#9fe0ff', '#ffffffaa']);
  c.beginPath(); c.moveTo(P.x0 + P.gate, P.top - 7 * k); c.quadraticCurveTo(x - w * .2, P.top - 9 * k, x - w * .5, P.top + 16 * k); c.lineTo(x - w * .6, P.start); c.lineTo(x + w * .45, P.start); c.quadraticCurveTo(x + w * .4, P.top + 14 * k, P.x0 + P.gate, P.top + 3 * k); c.closePath(); c.fill();
  for (let i = 0; i < 5; i++) {const u = (t * 2.2 + i * .21) % 1; line(c, x - w * .4 + i * w * .2, lerp(P.top + 12 * k, P.start, u), x - w * .4 + i * w * .2, lerp(P.top + 12 * k, P.start, Math.min(1, u + .2)), 2 * k, '#ffffffcc');}
  c.restore();
}
export function drawStream(c, x, y0, y1, w, [light, mid], t) {
  c.save(); c.lineCap = 'round';
  const path = () => {c.beginPath(); c.moveTo(x, y0); for (let i = 1; i <= 8; i++) c.lineTo(x + Math.sin(t * 16 + i * 1.3) * w * .12 * i / 8, lerp(y0, y1, i / 8));};
  path(); c.lineWidth = w; c.strokeStyle = mid; c.stroke(); path(); c.lineWidth = w * .42; c.strokeStyle = light; c.stroke();
  for (const q of [1, .6]) {ell(c, x, y1, w * 1.5 * q + Math.sin(t * 20) * 2, w * .5 * q); c.fillStyle = q === 1 ? mid : '#ffffffb0'; c.fill();}
  c.restore();
}

// ---------- Flasks ----------
// Drawn around the middle of the round part. o = {color, fill (0 to 1), tilt, hot, dim, t}
export function drawFlask(c, x, y, q, o) {
  const [light, mid, deep] = o.color, lip = -q * 1.72;
  c.save(); c.translate(x, y); c.rotate(o.tilt || 0); c.globalAlpha = o.dim ? .6 : 1; c.lineJoin = c.lineCap = 'round';
  if (o.fill > .05 && !o.dim) {const g = c.createRadialGradient(0, 0, q * .6, 0, 0, q * 1.55); g.addColorStop(0, mid+(o.hot ? '9a' : '50')); g.addColorStop(1, mid+'00'); c.fillStyle = g; c.fillRect(-q * 1.6, -q * 1.6, q * 3.2, q * 3.2);}
  const glass = () => {c.beginPath(); c.moveTo(-q * .27, lip); c.lineTo(-q * .27, -q * .93); c.arc(0, 0, q, -Math.PI * .61, -Math.PI * .39, true); c.lineTo(q * .27, lip); c.closePath();};
  glass(); c.fillStyle = 'rgba(28,34,78,.72)'; c.fill();
  if (o.fill > 0) {
    c.save(); glass(); c.clip(); c.rotate(-(o.tilt || 0));
    const top = lerp(q, -q * .62, o.fill); c.fillStyle = vertical(c, top, q, [light, mid, deep]); c.beginPath(); c.moveTo(-q * 2, q * 2);
    for (let i = 0; i <= 8; i++) c.lineTo(-q * 2 + q * .5 * i, top + Math.sin((o.t || 0) * 2.4 + i * 1.4 + x) * q * .04); c.lineTo(q * 2, q * 2); c.closePath(); c.fill();
    for (let i = 0; i < 4; i++) {const u = ((o.t || 0) * .3 + i * .27) % 1; c.globalAlpha = .6 * (1 - u); ell(c, Math.sin(i * 2.4) * q * .55, lerp(q * .8, top, u), q * .07, q * .07); c.fillStyle = '#fff'; c.fill();}
    c.restore();
  }
  glass(); c.lineWidth = Math.max(2, q * .1); c.strokeStyle = INK; c.stroke(); c.lineWidth = Math.max(1, q * .045); c.strokeStyle = '#e6f3ffcc'; c.stroke();
  c.beginPath(); c.arc(0, 0, q * .8, Math.PI * 1.05, Math.PI * 1.32); c.lineWidth = q * .1; c.strokeStyle = 'rgba(255,255,255,.7)'; c.stroke();
  rr(c, -q * .38, lip - q * .1, q * .76, q * .2, q * .08); paint(c, '#dfeaff', Math.max(1.4, q * .07));
  if (o.fill > .97 && !o.tilt) {rr(c, -q * .22, lip - q * .38, q * .44, q * .32, q * .08); paint(c, '#c58a55', Math.max(1.4, q * .07));}
  c.restore();
}
export function drawShelf(c, v, y) {
  const {W, H, k} = v;
  c.fillStyle = vertical(c, y, H, ['#4b2f4a', '#2b1b36']); c.fillRect(0, y, W, H - y);
  c.fillStyle = 'rgba(0,0,0,.25)'; for (let x = 0; x < W; x += 90 * k) c.fillRect(x, y, 2, H - y);
  rr(c, -10, y - 3 * k, W + 20, 9 * k, 3 * k); paint(c, vertical(c, y - 3 * k, y + 6 * k, ['#ffe08a', '#c98a2e']), 2 * k);
  rr(c, -10, H - 13 * k, W + 20, 15 * k, 3 * k); paint(c, vertical(c, H - 13 * k, H, ['#b9783f', '#6d4022']), 2 * k);
}
