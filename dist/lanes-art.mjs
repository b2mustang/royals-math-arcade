// Lantern Lanes' drawings: a quarter of narrow streets seen from above, lamps that light, sentries walking in their
// sleep, and the dark that draws back as the lanes light up.
import {INK, clamp, surface, seeded, ell, paint, line, vertical, rr, poly, ROOFS, glow, townsfolk, nightcap, text} from './city-art.mjs';
import {COLS, ROWS, xy} from './lanes-engine.mjs';

export function plan(st) {
  const {W, H, k, wide} = st, top = wide ? 50 * k : 46, T = Math.floor(Math.min((H - top - (wide ? 16 : 8)) / ROWS, wide ? W * .102 : (W - 8) / COLS)), x = wide ? W * .5 - T * COLS / 2 : (W - T * COLS) / 2, y = top + (H - top - (wide ? 14 : 6) - T * ROWS) / 2;
  return {W, H, k, wide, T, x, y, mid:(cx, cy) => ({x:x + (cx + .5) * T, y:y + (cy + .5) * T}), cell(px, py) {const a = Math.floor((px - x) / T), b = Math.floor((py - y) / T); return a >= 0 && b >= 0 && a < COLS && b < ROWS ? b * COLS + a : -1;}};
}
const STONE = ['#c9b18e', '#a68d70', '#7b6757'];
// Paving, walls and the sentries' beats, drawn once.
export function bakeLanes(P, lane, dpr) {
  const canvas = surface(P.W * dpr, P.H * dpr), c = canvas.getContext('2d'), {W, H, T, k} = P, r = seeded(13 + lane.houses[0]); c.scale(dpr, dpr);
  c.fillStyle = '#6a5a63'; c.fillRect(0, 0, W, H);
  // Rooftops of the rest of the city around the lanes.
  if (P.wide) for (const side of [0, 1]) for (let row = 0; row < 5; row++) for (let col = 0; col < 3; col++) {const q = T * .92, x = side ? P.x + T * COLS + (col + .62) * q : P.x - (col + .62) * q, y = H * (row + .5) / 5 + (col % 2) * 14 * k; if (x < -q || x > W + q) continue; roof(c, x, y, q * .86, Math.floor(r() * 4), r() * 9, true);}
  rr(c, P.x - 9 * k, P.y - 9 * k, T * COLS + 18 * k, T * ROWS + 18 * k, 10 * k); paint(c, '#5b4c56', 2.4);
  for (let i = 0; i < COLS * ROWS; i++) {
    const [cx, cy] = xy(i), x = P.x + cx * T, y = P.y + cy * T; c.fillStyle = (cx + cy) % 2 ? '#bda687' : '#c8b291'; c.fillRect(x, y, T + .5, T + .5); c.strokeStyle = '#8b755f66'; c.lineWidth = 1;
    for (let n = 0; n < 3; n++) {c.beginPath(); c.moveTo(x, y + T * (n + 1) / 3); c.lineTo(x + T, y + T * (n + 1) / 3); c.stroke(); for (let m = 0; m < 3; m++) {const u = x + T * (m + (n % 2 ? .5 : 0)) / 2.5; if (u < x + T) {c.beginPath(); c.moveTo(u, y + T * n / 3); c.lineTo(u, y + T * (n + 1) / 3); c.stroke();}}} if (r() < .4) {c.fillStyle = '#f3dfb630'; ell(c, x + r() * T, y + r() * T, T * .3, T * .16); c.fill();}
  }
  // A worn track shows where each sentry walks.
  c.lineCap = c.lineJoin = 'round'; for (const b of lane.beats) for (const [w, color, dash] of [[T * .34, '#7667a03c', []], [T * .05, '#5b4c91aa', [T * .02, T * .15]]]) {c.setLineDash(dash); c.lineWidth = w; c.strokeStyle = color; c.beginPath(); for (const i of b) {const m = P.mid(...xy(i)); c.lineTo(m.x, m.y + T * .12);} c.stroke();} c.setLineDash([]);
  gate(c, P, lane.start); return canvas;
}
function gate(c, P, start) {const m = P.mid(...xy(start)), T = P.T; rr(c, m.x - T * .4, m.y - T * .3, T * .8, T * .72, T * .1); paint(c, '#2f8f86', 2); rr(c, m.x - T * .32, m.y - T * .22, T * .64, T * .56, T * .07); c.lineWidth = 2; c.strokeStyle = '#8ff0dd'; c.stroke();}
function roof(c, x, y, w, color, seed, far) {
  const [light, dark] = ROOFS[color % 4], e = far ? 1.6 : 2.2, wall = w * .34; rr(c, x - w / 2, y - w * .1, w, w * .5 + 2, 3); paint(c, vertical(c, y, y + w * .5, [STONE[0], STONE[2]]), e);
  const style = Math.floor(seed) % 3; rr(c, x - w * .54, y - w * .58, w * 1.08, w * .72, w * .08); paint(c, vertical(c, y - w * .58, y + w * .14, style === 2 ? [STONE[0], STONE[1]] : [light, dark]), e);
  if (style === 0) {ell(c, x, y - w * .24, w * .32, w * .3); paint(c, vertical(c, y - w * .55, y, [light, dark]), e); ell(c, x - w * .1, y - w * .34, w * .09, w * .06); c.fillStyle = '#ffffff70'; c.fill(); ell(c, x, y - w * .53, w * .045, w * .06); paint(c, '#ffd97a', e * .7);} else if (style === 1) {line(c, x - w * .5, y - w * .22, x + w * .5, y - w * .22, 2, dark); for (let i = -2; i < 3; i++) line(c, x + i * w * .2, y - w * .54, x + i * w * .2, y + w * .1, 1.4, dark+'aa');} else {rr(c, x - w * .38, y - w * .45, w * .76, w * .44, w * .05); paint(c, STONE[1], e * .7); ell(c, x + w * .15, y - w * .25, w * .1, w * .08); paint(c, ROOFS[(color + 1) % 4][0], e * .7);}
  return wall;
}
export function drawHouse(c, P, i, lit) {
  const [cx, cy] = xy(i), m = P.mid(cx, cy), T = P.T, w = T * .86, y = m.y + T * .1; roof(c, m.x, y, w, i, i * 1.7, false);
  for (const side of [-1, 1]) {rr(c, m.x + side * w * .26 - w * .09, y + w * .18, w * .18, w * .17, 2); paint(c, '#232a55', 1.4); if (lit > 0) {c.globalAlpha = lit; c.fillStyle = '#ffd56a'; c.fill(); c.globalAlpha = 1;}} rr(c, m.x - w * .09, y + w * .16, w * .18, w * .25, 2); paint(c, '#7a4a2b', 1.4);
}
// A lamp at the back of its square. o = {lit (0 to 1), out (it fizzled), hot}
export function drawLamp(c, P, i, {lit = 0, out = false, hot = false, t = 0, quiet = false}) {
  const m = P.mid(...xy(i)), T = P.T, x = m.x, y = m.y - T * .12, q = T * .17, flick = quiet ? 1 : 1 + Math.sin(t * 9 + i) * .05; if (hot) {ell(c, x, m.y + T * .1, T * .46, T * .3); c.fillStyle = '#fff3b05c'; c.fill();}
  if (lit) glow(c, x, y - q * .4, T * 1.15 * flick, '#ffbe45', lit); ell(c, x, y + q * 1.5, q * .8, q * .3); paint(c, '#4a3b52', 1.6); line(c, x, y + q * 1.5, x, y + q * .4, 5, INK); line(c, x, y + q * 1.5, x, y + q * .4, 2.4, '#8a7a94');
  poly(c, [[x - q * .62, y + q * .5], [x - q * .85, y - q * .85], [x + q * .85, y - q * .85], [x + q * .62, y + q * .5]]); paint(c, lit ? '#fff0ae' : out ? '#4d4a5e' : '#5d6a9c', 2); poly(c, [[x - q * 1.02, y - q * .85], [x, y - q * 1.7], [x + q * 1.02, y - q * .85]]); paint(c, out ? '#5d586c' : '#d99a35', 2); ell(c, x, y - q * 1.75, q * .2, q * .2); paint(c, '#ffd97a', 1.4);
  if (lit) {c.save(); c.translate(x, y + q * .3); c.scale(1, flick); c.beginPath(); c.moveTo(0, -q * .95 * lit); c.quadraticCurveTo(q * .5, -q * .2, 0, 0); c.quadraticCurveTo(-q * .5, -q * .2, 0, -q * .95 * lit); c.fillStyle = '#ff8a1f'; c.fill(); c.restore();}
  if (out) {const u = quiet ? .5 : t * .4 % 1; c.globalAlpha = (1 - u) * .7; ell(c, x + Math.sin(u * 7) * 3, y - q * (2 + u * 2), q * (.3 + u * .4), q * (.3 + u * .3)); c.fillStyle = '#c9c4d8'; c.fill(); c.globalAlpha = 1;}
}
// A sentry walking in its sleep, arms out. (x, y) is its foot.
export function drawSentry(c, x, y, s, t, {face = 1, awake = 0, quiet = false, walk = true} = {}) {
  const w = Math.max(1.4, s * .035), sway = quiet || awake ? 0 : Math.sin(t * 5) * .06; ell(c, x, y, s * .24, s * .07); c.fillStyle = 'rgba(16,14,40,.35)'; c.fill(); if (awake) {townsfolk(c, x, y, s, t, {awake:1, color:3, quiet, face}); return;}
  c.save(); c.translate(x, y); c.rotate(sway); c.scale(face, 1); for (const side of [-1, 1]) {const lift = quiet || !walk ? 0 : Math.max(0, Math.sin(t * 10 + (side > 0 ? Math.PI : 0))) * s * .06; rr(c, side * s * .11 - s * .06, -s * .13 - lift, s * .13, s * .13, s * .04); paint(c, '#4b3a86', w);}
  rr(c, -s * .2, -s * .5, s * .4, s * .4, s * .12); paint(c, vertical(c, -s * .5, -s * .1, ['#8d7bee', '#4b3a94']), w); line(c, 0, -s * .48, 0, -s * .12, w, '#ffd97a'); for (const v of [-.4, -.36]) {line(c, s * .08, v * s, s * .43, (v - .03) * s, s * .1, INK); line(c, s * .08, v * s, s * .43, (v - .03) * s, s * .065, '#8d7bee');} ell(c, s * .45, -s * .41, s * .06, s * .06); paint(c, '#eeb452', w * .8);
  ell(c, s * .02, -s * .64, s * .21, s * .19); paint(c, vertical(c, -s * .83, -s * .45, ['#ffe9ae', '#eeb452', '#b87527']), w); for (const u of [-.03, .13]) {c.beginPath(); c.arc(u * s, -s * .65, s * .04, .15, Math.PI - .15); c.lineWidth = w; c.strokeStyle = INK; c.stroke();} ell(c, s * .06, -s * .54, s * .035, s * .03); c.fillStyle = INK; c.fill(); c.save(); c.scale(-1, 1); nightcap(c, 0, -s * .75, s * .42, ['#6f8cf0', '#33469c'], sway, w); c.restore(); c.restore();
  for (let i = 0; i < 2; i++) {const u = quiet ? .5 - i * .25 : (t * .34 + i * .5) % 1; c.globalAlpha = Math.sin(u * Math.PI); text(c, 'z', x + face * s * (.2 + u * .2), y - s * (.95 + u * .45), s * (.17 + u * .12), '#dfe8ff', '#1b1733aa'); c.globalAlpha = 1;}
}
// An arrow for the way a sentry steps next.
export function drawNext(c, x, y, dx, dy, q) {if (!dx && !dy) return; c.save(); c.translate(x + dx * q * 1.65, y + dy * q * 1.65); c.rotate(Math.atan2(dy, dx)); poly(c, [[-q * .3, -q * .34], [q * .34, 0], [-q * .3, q * .34]]); paint(c, '#cbbcff', 1.8); c.restore();}
// The dark, with a hole for every light: [{x, y, q}].
export function makeDark() {
  const canvas = document.createElement('canvas'), g = canvas.getContext('2d');
  return (c, {W, H}, lights, a) => {
    if (a <= .01) return; const w = Math.ceil(W / 3), h = Math.ceil(H / 3); if (canvas.width !== w || canvas.height !== h) {canvas.width = w; canvas.height = h;} g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(17,20,66,'+a+')'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-out';
    for (const {x, y, q} of lights) {const n = g.createRadialGradient(x / 3, y / 3, 0, x / 3, y / 3, q / 3); n.addColorStop(0, 'rgba(0,0,0,1)'); n.addColorStop(.5, 'rgba(0,0,0,.75)'); n.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = n; g.fillRect((x - q) / 3, (y - q) / 3, q * 2 / 3, q * 2 / 3);} c.drawImage(canvas, 0, 0, W, H);
  };
}
// The wooden sign with the rule on it, for wide screens.
export function drawSign(c, x, y, w, k, words, t, quiet) {
  const lines = []; for (const part of words.split(' ')) {const now = lines.at(-1); if (now && (now+' '+part).length <= 11) lines[lines.length - 1] = now+' '+part; else lines.push(part);}
  const size = clamp(w / Math.max(6.2, ...lines.map(l => l.length)) * 2.05, 16 * k, 32 * k), h = (lines.length * size * 1.02) + 46 * k, sway = quiet ? 0 : Math.sin(t * 1.1) * .012; c.save(); c.translate(x, y); c.rotate(sway); for (const side of [-1, 1]) line(c, side * w * .33, -h / 2 - 22 * k, side * w * .33, -h / 2 + 6 * k, 3 * k, '#3a2a35');
  rr(c, -w / 2, -h / 2, w, h, 9 * k); paint(c, vertical(c, -h / 2, h / 2, ['#c98b4c', '#8f5a30', '#6b3f24']), 2.6 * k); rr(c, -w / 2 + 6 * k, -h / 2 + 6 * k, w - 12 * k, h - 12 * k, 6 * k); c.lineWidth = 1.6 * k; c.strokeStyle = '#ffd97a88'; c.stroke(); text(c, 'LIGHT THE', 0, -h / 2 + 21 * k, 16 * k, '#ffe6b0', '#4a2c1c'); lines.forEach((l, i) => text(c, l, 0, -h / 2 + 32 * k + (i + .5) * size * 1.02, size, '#fff', '#4a2c1c')); c.restore();
}
