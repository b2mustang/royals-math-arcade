// Serpent Bay's drawings: the sea, a beach with Leo's pumpkin catapult, the number line floating on the water, and the
// sea serpents, whose necks, jaws and moods are all drawn in code.
import {TAU, INK, clamp, lerp, ell, paint, poly, line, vertical, rr, drawDot, tally, makeArt} from './isles-art.mjs';
import {drawHero} from './climb-hero.mjs';
import {fmt} from './serpent-engine.mjs';

export const HIDES = [['#38c7a4', '#d6fff0', '#ff8a5c'], ['#5aa9ff', '#e2f2ff', '#ffd044'], ['#ff7f8f', '#ffe6e0', '#8f5be0'], ['#b7d94a', '#fbffdc', '#2f9e8f'], ['#8f6fe0', '#f0e6ff', '#4fe3d0']];
const SEAS = {noon:['#8fe3f2', '#2fa4d8', '#146a9e'], dawn:['#ffd9c0', '#5fb6d6', '#276f9f'], dusk:['#ffb79a', '#6a86c8', '#33407f'], violet:['#f3b4d6', '#7a78cf', '#3a3386'], storm:['#8fa6cf', '#40659c', '#1a2c58']};
const FONT = '"Barlow Condensed",Impact,sans-serif';

export const makeBayArt = (sky, k, dpr) => ({...makeArt(sky, k, dpr), sea:SEAS[sky]});
const wave = (v, x, a, s = 1) => v.quiet ? 0 : Math.sin(x * .03 / v.k * s + v.t * 2.1) * a + Math.sin(x * .053 / v.k * s - v.t * 1.4) * a * .5;

export function drawSea(c, art, v, L) {
  const {W, k, t} = v;
  c.fillStyle = vertical(c, L.horizon, L.beach + 20 * k, art.sea); c.fillRect(0, L.horizon, W, L.beach - L.horizon + 30 * k);
  // Two far isles on the horizon, and rows of glints that grow toward the beach.
  for (const [i, f, s] of [[0, .16, .46], [1, .86, .38]]) {const w = 260 * s * k; c.save(); c.beginPath(); c.rect(0, 0, W, L.horizon + 2); c.clip(); c.drawImage(art.isles[i].img, W * f - w / 2, L.horizon - 128 * s * k + 6 * k, w, 270 * s * k); c.restore();}
  c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(0, L.horizon - 1, W, 1.6);
  c.lineCap = 'round';
  for (let row = 0; row < 7; row++) {
    const u = (row + .5) / 7, y = lerp(L.horizon + 5 * k, L.beach, u ** 1.4), w = lerp(12, 44, u) * k, step = lerp(64, 170, u) * k, move = v.quiet ? 0 : t * lerp(4, 16, u) * (row % 2 ? 1 : -1);
    c.lineWidth = lerp(1.2, 3, u) * k; c.strokeStyle = 'rgba(255,255,255,'+lerp(.3, .2, u)+')'; c.beginPath();
    for (let x = ((move + row * 57 * k) % step + step) % step - step; x < W + w; x += step) {c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y - lerp(2, 6, u) * k, x + w, y);}
    c.stroke();
  }
}
export function drawBeach(c, v, L) {
  const {W, H, k, t} = v, foam = v.quiet ? 0 : Math.sin(t * 1.1) * 4 * k;
  const edge = d => {c.beginPath(); c.moveTo(0, H); for (let i = 0; i <= 16; i++) {const x = W * i / 16; c.lineTo(x, L.beach + d + Math.sin(i * .9 + 1) * 6 * k + Math.sin(i * 2.3) * 3 * k);} c.lineTo(W, H); c.closePath();};
  edge(-6 * k + foam); c.fillStyle = 'rgba(255,255,255,.75)'; c.fill();
  edge(1 * k + foam * .5); c.fillStyle = '#d9b27a'; c.fill();
  edge(9 * k); c.fillStyle = vertical(c, L.beach, H, ['#ffe9b8', '#f3cd8a', '#d9a662']); c.fill();
  for (let i = 0; i < 26; i++) {const x = (i * 97.3) % W, y = L.beach + 18 * k + (i * 53.7) % Math.max(10, H - L.beach - 20 * k); ell(c, x, y, 1.7 * k, 1.1 * k); c.fillStyle = i % 3 ? 'rgba(150,100,50,.35)' : 'rgba(255,255,255,.7)'; c.fill();}
}

// ---------- The number line ----------
// L.at(n) is where a number is on the screen.
export function drawLine(c, v, L, shot) {
  const {k, t} = v, y = L.y;
  c.save(); c.lineCap = 'round';
  const rope = (w, color) => {c.beginPath(); for (let i = 0; i <= 40; i++) {const x = lerp(L.x0, L.x1, i / 40); c.lineTo(x, y + wave(v, x, 1.6 * k));} c.lineWidth = w; c.strokeStyle = color; c.stroke();};
  rope(5.4 * k, INK); rope(3 * k, '#ffe3a8');
  for (let i = 0; i <= shot.ticks; i++) {const x = lerp(L.x0, L.x1, i / shot.ticks), by = y + wave(v, x, 1.6 * k); ell(c, x, by, 5.4 * k, 5.4 * k); paint(c, i % 2 ? '#fff' : '#ff5a5a', 2 * k);}
  const size = v.wide ? 21 * k : 17; c.font = 'italic 900 '+size+'px '+FONT; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const m of shot.marks) {
    const x = L.at(m), by = y + wave(v, x, 1.6 * k), text = fmt(m), w = c.measureText(text).width + 13 * k, h = size * 1.24;
    line(c, x, by - 4 * k, x, by + 16 * k, 4.6 * k, INK); line(c, x, by - 4 * k, x, by + 16 * k, 2.2 * k, '#c98a4c');
    rr(c, x - w / 2, by + 14 * k, w, h, 5 * k); paint(c, vertical(c, by + 14 * k, by + 14 * k + h, ['#fff6da', '#f5d28c']), 2.4 * k); c.fillStyle = '#2a1c33'; c.fillText(text, x - 1, by + 14 * k + h * .54);
  }
  c.restore();
}
// How near a pumpkin had to be, shown once it has landed.
export function drawReach(c, v, L, shot, alpha, good) {
  const {k} = v, a = L.at(shot.value - shot.reach), b = L.at(shot.value + shot.reach);
  c.save(); c.globalAlpha = alpha; c.lineCap = 'round'; line(c, Math.max(L.x0 - 8 * k, a), L.y, Math.min(L.x1 + 8 * k, b), L.y, 13 * k, good ? '#ffe27aa0' : '#ffffff80'); line(c, Math.max(L.x0 - 8 * k, a), L.y, Math.min(L.x1 + 8 * k, b), L.y, 5 * k, good ? '#ffd044' : '#fff'); c.restore();
}
export function drawAim(c, v, L, x, from, on, glow) {
  const {k, t} = v, y = L.y;
  c.save(); c.globalAlpha = on ? 1 : .55; c.setLineDash([2 * k, 11 * k]); c.lineDashOffset = v.quiet ? 0 : -t * 26 * k; c.lineCap = 'round'; c.lineWidth = 4 * k; c.strokeStyle = '#fff';
  const top = Math.min(from.y, y) - L.arc; c.beginPath(); for (let i = 0; i <= 22; i++) {const u = i / 22; c.lineTo(lerp(from.x, x, u), (1 - u) ** 2 * from.y + 2 * u * (1 - u) * top + u * u * y);} c.stroke(); c.setLineDash([]);
  const q = (17 + (glow ? Math.sin(t * 6) * 1.5 : 0)) * k;
  for (const [f, color] of [[1.2, '#ffffffc0'], [1, '#ff4d5a'], [.66, '#fff'], [.33, '#ff4d5a']]) {ell(c, x, y, q * f * 1.25, q * f * .56); c.fillStyle = color; c.fill();}
  ell(c, x, y, q * 1.5, q * .68); c.lineWidth = 2.4 * k; c.strokeStyle = INK; c.stroke();
  const bob = v.quiet ? 0 : Math.sin(t * 4) * 3 * k; poly(c, [[x - 9 * k, y - 33 * k + bob], [x + 9 * k, y - 33 * k + bob], [x, y - 18 * k + bob]]); paint(c, '#ffd044', 2.4 * k); c.restore();
}
// The distance between the splash and the answer.
export function drawGap(c, v, L, from, to, text, alpha) {
  const {k} = v, y = L.y - 17 * k, low = L.y + (v.wide ? 66 : 60) * k, way = to > from ? 1 : -1;
  if (Math.abs(to - from) < 14 * k) return;
  c.save(); c.globalAlpha = alpha; c.lineCap = 'round'; line(c, from, y, to - way * 9 * k, y, 7 * k, INK); line(c, from, y, to - way * 9 * k, y, 3.6 * k, '#ffd044');
  poly(c, [[to, y], [to - way * 13 * k, y - 8 * k], [to - way * 13 * k, y + 8 * k]]); paint(c, '#ffd044', 2.2 * k); line(c, from, y - 8 * k, from, y + 8 * k, 4 * k, '#ffd044');
  const size = v.wide ? 24 * k : 18; c.font = 'italic 900 '+size+'px '+FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; const w = c.measureText(text).width + 16 * k, mid = clamp((from + to) / 2, w / 2 + 6, v.W - w / 2 - 6);
  rr(c, mid - w / 2, low - size * .62, w, size * 1.24, 6 * k); paint(c, '#1b1d3ae8', 2 * k, '#ffd044'); c.fillStyle = '#fff'; c.fillText(text, mid, low + size * .04); c.restore();
}

// ---------- The catapult ----------
export function drawPumpkin(c, x, y, q, spin = 0) {
  c.save(); c.translate(x, y); c.rotate(spin); c.lineJoin = 'round';
  c.beginPath(); c.moveTo(-q * .1, -q * .7); c.quadraticCurveTo(-q * .16, -q * 1.15, q * .22, -q * 1.22); c.lineTo(q * .3, -q * 1.02); c.quadraticCurveTo(q * .1, -q * 1, q * .12, -q * .7); c.closePath(); paint(c, '#5fae52', Math.max(1.3, q * .1));
  for (const [dx, w, color] of [[-.5, .56, '#e8741c'], [.5, .56, '#c9560f'], [-.24, .52, '#ff9a34'], [.24, .52, '#f07d1f'], [0, .42, '#ffb04d']]) {ell(c, dx * q, 0, w * q, q * .82); paint(c, color, Math.max(1.3, q * .1));}
  ell(c, -q * .42, -q * .34, q * .13, q * .24, .3); c.fillStyle = 'rgba(255,255,255,.65)'; c.fill(); c.restore();
}
const ARM = 62;
// Where the cup is. `a` goes from 0, pulled back, to 1, just thrown.
export const cup = (x, y, s, a) => {const angle = lerp(-2.72, -1.0, a); return {x:x + Math.cos(angle) * ARM * s, y:y - 34 * s + Math.sin(angle) * ARM * s};};
export function drawCatapult(c, x, y, s, a, loaded) {
  const p = cup(x, y, s, a), top = {x, y:y - 34 * s};
  c.save(); c.lineCap = c.lineJoin = 'round';
  ell(c, x, y + 11 * s, 58 * s, 8 * s); c.fillStyle = 'rgba(90,50,20,.28)'; c.fill();
  const beam = (x1, y1, x2, y2, w, color = '#b9783f') => {line(c, x1, y1, x2, y2, w + 4.6 * s, INK); line(c, x1, y1, x2, y2, w, color);};
  beam(x - 44 * s, y, x + 46 * s, y, 9 * s, '#8a552c'); beam(x - 20 * s, y - 2 * s, top.x, top.y, 7 * s); beam(x + 24 * s, y - 2 * s, top.x, top.y, 7 * s);
  beam(top.x + (top.x - p.x) * .26, top.y + (top.y - p.y) * .26, p.x, p.y, 6.5 * s, '#d99a52');
  c.beginPath(); c.moveTo(p.x - 15 * s, p.y - 4 * s); c.quadraticCurveTo(p.x, p.y + 17 * s, p.x + 15 * s, p.y - 4 * s); c.closePath(); paint(c, '#69718f', 2.6 * s);
  if (loaded) drawPumpkin(c, p.x, p.y - 11 * s, 15 * s);
  ell(c, top.x, top.y, 6.5 * s, 6.5 * s); paint(c, '#ffd044', 2.4 * s);
  for (const dx of [-34, 36]) {ell(c, x + dx * s, y + 5 * s, 12 * s, 12 * s); paint(c, '#8a552c', 3 * s); ell(c, x + dx * s, y + 5 * s, 4 * s, 4 * s); paint(c, '#ffd98a', 1.8 * s);}
  c.restore();
}
export function drawCrew(c, x, y, s, o) {
  // Leo waits with his sword up, clear of the catapult, and stands back from it where there is room.
  const leo = Math.max(x - 120 * s, Math.min(60 * s, x - 106 * s)), waits = o.move === 'idle';
  const hop = o.cheer > 0 && !o.quiet ? Math.abs(Math.sin(o.cheer * Math.PI * 2)) * 14 * s : 0;
  for (const at of [leo, x + 86 * s]) {ell(c, at, y + 9 * s, 24 * s, 5 * s); c.fillStyle = 'rgba(90,50,20,.25)'; c.fill();}
  drawDot(c, o.sad ? 'scared' : o.cheer > 0 ? 'cheer' : 'stand', x + 79 * s, y + 10 * s - hop, 66 * s, {t:o.t, quiet:o.quiet, lift:hop});
  tally(c, x + 27 * s, y - 32 * s, 40 * s, o.t, o.alarm, {quiet:o.quiet, happy:o.cheer > 0, face:-1});
  if (!drawHero(c, leo, y + 13 * s, 112 * s, {face:1, rank:3, time:o.t, quiet:o.quiet, still:waits, move:waits ? 'ready' : o.move, k:o.moveK, flash:0})) {ell(c, leo, y - 52 * s, 20 * s, 20 * s); paint(c, '#e9a24a', 2.4); rr(c, leo - 14 * s, y - 34 * s, 30 * s, 40 * s, 8 * s); paint(c, '#b52a45', 2.4);}
}
export function drawBoard(c, x, y, w, k, text, wide) {
  const h = (wide ? 58 : 46) * k; let size = (wide ? 44 : 36) * k;
  c.save(); for (const dx of [-.34, .34]) {line(c, x + w * dx, y, x + w * dx, y + h * .95, 9 * k, INK); line(c, x + w * dx, y, x + w * dx, y + h * .95, 5 * k, '#8a552c');}
  rr(c, x - w / 2, y - h / 2, w, h, 9 * k); paint(c, vertical(c, y - h / 2, y + h / 2, ['#c98a4c', '#94602f']), 3.2 * k); rr(c, x - w / 2 + 6 * k, y - h / 2 + 5 * k, w - 12 * k, h - 10 * k, 6 * k); paint(c, null, 1.8 * k, 'rgba(255,226,170,.5)');
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; do {c.font = 'italic 900 '+size+'px '+FONT; size -= 1;} while (c.measureText(text).width > w - 24 * k && size > 12);
  c.lineWidth = 5 * k; c.strokeStyle = '#3b2114'; c.strokeText(text, x, y + 2 * k); c.fillStyle = '#fff4d0'; c.fillText(text, x, y + 2 * k); c.restore();
}

// ---------- Sea serpents ----------
// (x, y) is where the neck meets the water, and q is about half the head's length.
// o = {rise (0 to 1), jaw (0 to 1), hide (colours), mood ('happy' | 'sad'), full, face (1 or -1), t, quiet}
export const TALL = 3.1;
export function drawSerpent(c, x, y, q, o) {
  if (o.rise <= 0) return;
  const [skin, belly, fin] = o.hide, sway = o.quiet ? 0 : Math.sin(o.t * 2.1) * .06, w = Math.max(1.8, q * .085), down = (1 - o.rise) * q * (TALL + 1);
  c.save(); c.beginPath(); c.rect(x - q * 6, y - q * 7, q * 12, q * 7 + q * .1); c.clip();
  c.translate(x, y + down); c.scale(o.face || 1, 1); c.lineCap = c.lineJoin = 'round';
  // Humps and a tail trail behind.
  for (const [dx, r] of [[-1.75, .62], [-3.05, .42]]) {const bob = o.quiet ? 0 : Math.sin(o.t * 2.6 + dx) * q * .08; c.beginPath(); c.arc(dx * q, q * .12 + bob, r * q, Math.PI, 0); c.closePath(); paint(c, vertical(c, -r * q, 0, [skin, skin]), w); poly(c, [[(dx - .16) * q, -r * q * .82 + bob], [dx * q, -r * q * 1.36 + bob], [(dx + .2) * q, -r * q * .78 + bob]]); paint(c, fin, w * .8);}
  c.beginPath(); c.moveTo(-4.1 * q, .1 * q); c.quadraticCurveTo(-4.2 * q, -.6 * q, -4.75 * q, -.72 * q); c.quadraticCurveTo(-4.3 * q, -.95 * q, -3.86 * q, -.62 * q); c.quadraticCurveTo(-3.7 * q, -.2 * q, -3.8 * q, .1 * q); c.closePath(); paint(c, fin, w);
  // The neck, with a crest down the back.
  const hx = (.05 + sway) * q, hy = -2.3 * q, neck = () => {c.beginPath(); c.moveTo(-.1 * q, .5 * q); c.bezierCurveTo(-1.25 * q, -.7 * q, -1.05 * q, -1.7 * q, hx - .1 * q, hy + .25 * q);};
  for (const u of [.2, .42, .64, .84]) {const m = 1 - u, px = m ** 3 * -.1 + 3 * m * m * u * -1.25 + 3 * m * u * u * -1.05 + u ** 3 * -.05, py = m ** 3 * .5 + 3 * m * m * u * -.7 + 3 * m * u * u * -1.7 + u ** 3 * -2.05; poly(c, [[(px - .28) * q, (py + .26) * q], [(px - .86) * q, (py - .12) * q], [(px - .3) * q, (py - .24) * q]]); paint(c, fin, w * .8);}
  neck(); c.lineWidth = q * .98; c.strokeStyle = INK; c.stroke(); neck(); c.lineWidth = q * .98 - w * 2; c.strokeStyle = skin; c.stroke();
  c.save(); c.translate(q * .2, q * .04); neck(); c.lineWidth = q * .3; c.strokeStyle = belly; c.stroke(); c.restore();
  // The head. The jaws open around the back of the mouth, and the whole head tips up to catch.
  c.translate(hx, hy); c.rotate(-.42 * o.jaw + (o.mood === 'sad' ? .16 : 0) + sway);
  poly(c, [[-.45 * q, -.1 * q], [-1.2 * q, -.55 * q], [-1.02 * q, -.08 * q], [-1.22 * q, .28 * q], [-.42 * q, .26 * q]]); paint(c, fin, w);
  c.save(); c.translate(-.1 * q, .16 * q); c.rotate(.52 * o.jaw); c.beginPath(); c.moveTo(-.35 * q, -.12 * q); c.quadraticCurveTo(-.2 * q, .42 * q, .5 * q, .36 * q); c.quadraticCurveTo(1.18 * q, .3 * q, 1.12 * q, .02 * q); c.closePath(); paint(c, belly, w); c.restore();
  if (o.jaw > .05) {c.beginPath(); c.moveTo(-.2 * q, .12 * q); c.lineTo(q * Math.cos(-.4 * o.jaw), q * (Math.sin(-.4 * o.jaw) + .1)); c.quadraticCurveTo(.62 * q, .1 * q, q * Math.cos(.5 * o.jaw), q * (Math.sin(.5 * o.jaw) + .14)); c.closePath(); c.fillStyle = '#8d1f3f'; c.fill(); ell(c, .42 * q, .24 * q * o.jaw + .1 * q, .3 * q, .11 * q, .3 * o.jaw); c.fillStyle = '#ff8fa3'; c.fill();}
  c.save(); c.translate(-.1 * q, .12 * q); c.rotate(-.42 * o.jaw); c.beginPath(); c.moveTo(-.5 * q, .16 * q); c.bezierCurveTo(-.78 * q, -.5 * q, -.25 * q, -.98 * q, .3 * q, -.72 * q); c.bezierCurveTo(.62 * q, -.54 * q, 1.16 * q, -.6 * q, 1.24 * q, -.18 * q); c.quadraticCurveTo(1.26 * q, .1 * q, 1 * q, .08 * q); c.quadraticCurveTo(.3 * q, .02 * q, -.2 * q, .18 * q); c.closePath(); paint(c, skin, w);
  if (o.jaw > .2) for (const dx of [.5, .82]) {poly(c, [[dx * q, .05 * q], [(dx + .16) * q, .06 * q], [(dx + .08) * q, .24 * q]]); paint(c, '#fff', w * .5);}
  ell(c, 1.04 * q, -.3 * q, .05 * q, .08 * q); c.fillStyle = INK; c.fill();
  const blink = !o.quiet && o.t % 3.3 < .12, happy = o.mood === 'happy' && o.jaw < .3;
  if (happy) {c.beginPath(); c.arc(.14 * q, -.42 * q, .2 * q, Math.PI * 1.1, Math.PI * 1.9); c.lineWidth = w * 1.3; c.strokeStyle = INK; c.stroke();}
  else {ell(c, .14 * q, -.48 * q, .24 * q, blink ? .03 * q : .27 * q); paint(c, '#fff', w * .8); if (!blink) {ell(c, .22 * q, -.46 * q, .11 * q, .15 * q); c.fillStyle = INK; c.fill(); ell(c, .19 * q, -.52 * q, .04 * q, .05 * q); c.fillStyle = '#fff'; c.fill();}}
  if (o.mood === 'sad') line(c, -.12 * q, -.76 * q, .32 * q, -.9 * q, w * 1.3, INK);
  ell(c, .02 * q, -.1 * q, .17 * q, .1 * q); c.fillStyle = 'rgba(255,120,140,.45)'; c.fill();
  if (o.full > 0) {ell(c, .3 * q, .06 * q, .36 * q * o.full, .3 * q * o.full); paint(c, skin, w * .8);}
  if (o.mood === 'sad') {c.beginPath(); c.arc(.78 * q, .2 * q, .2 * q, Math.PI * 1.15, Math.PI * 1.85); c.lineWidth = w; c.strokeStyle = INK; c.stroke();}
  c.restore(); c.restore();
  // Ripples where the neck goes in.
  c.save(); c.globalAlpha = Math.min(1, o.rise * 2); for (const f of [1, 1.5]) {ell(c, x - (o.face || 1) * q * .1, y, q * .9 * f, q * .2 * f); c.lineWidth = w * .9; c.strokeStyle = 'rgba(255,255,255,'+(f === 1 ? .85 : .4)+')'; c.stroke();} c.restore();
}
// Where the mouth is once the serpent is all the way up.
export const mouth = (x, y, q, face) => ({x:x + face * q * .55, y:y - q * 2.55});
