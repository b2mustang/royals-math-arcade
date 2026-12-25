// The Scarab Falls' drawings: a stepped fountain seen from the front, wind-up scarabs, Leo's water cannon and the
// machine that drinks the numbers.
import {TAU, INK, clamp, lerp, surface, seeded, ell, paint, line, vertical, rr, SKIES, ROOFS, makeCityArt, drawNight, house, gear, glow, townsfolk} from './city-art.mjs';

// Where everything stands. `n` channels run down to a trough above the floor.
export function plan(st, n) {
  const {W, H, k, wide} = st, base = H * (wide ? .74 : .7), top = H * (wide ? .17 : .16), side = wide ? W * .13 : 8, span = (W - side * 2) / n, w = Math.min(span * .78, 118 * k);
  return {W, H, k, base, top, side, span, w, n, lip:base - 40 * k, x:i => side + span * (i + .5), floor:H - 14 * k};
}
// Everything that stays still, drawn once: sky, houses, the wall with its channels, the steps and the floor.
export function bakeFalls(art, P, dpr, lit) {
  const canvas = surface(P.W * dpr, P.H * dpr), c = canvas.getContext('2d'), {W, H, k} = P, stone = art.sky.stone, r = seeded(31); c.scale(dpr, dpr);
  drawNight(c, art, {W, H, k, t:0, quiet:true, ground:P.top + 34 * k});
  for (let i = 0; i < 7; i++) house(c, W * (i + .5) / 7 + (r() - .5) * 20 * k, P.top + 12 * k, (52 + r() * 22) * k, (30 + r() * 34) * k, {stone:[stone[1], stone[2], stone[2]], roof:i, top:['dome', 'spire', 'flat'][i % 3], lit:lit ? .9 : 0, seed:i + 4, edge:1.6});
  c.fillStyle = vertical(c, P.top, P.base, [stone[0], stone[1], stone[2]]); c.fillRect(0, P.top, W, P.base - P.top); const row = 25 * k; c.strokeStyle = stone[2]; c.lineWidth = 1.4;
  for (let y = P.top, i = 0; y < P.base; y += row, i++) {c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); for (let x = (i % 2) * 24 * k - 10; x < W; x += 48 * k) {c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + row); c.stroke(); if (r() < .16) {c.fillStyle = r() < .5 ? '#ffffff14' : '#0000001c'; c.fillRect(x, y, 48 * k, row);}}}
  rr(c, -10, P.top - 9 * k, W + 20, 18 * k, 4); paint(c, stone[0], 2);
  for (let i = 0; i < P.n; i++) {
    const x = P.x(i), w = P.w; rr(c, x - w / 2 - 7 * k, P.top + 8 * k, w + 14 * k, P.base - P.top, 8 * k); paint(c, stone[0], 2.2); rr(c, x - w / 2, P.top + 14 * k, w, P.base - P.top, 6 * k); paint(c, vertical(c, P.top, P.base, ['#1d5f8f', '#164a78', '#123a66']), 1.6);
    spout(c, x, P.top + 10 * k, w * .3, stone);
  }
  c.fillStyle = vertical(c, P.base, H, [stone[0], stone[1], stone[2]]); c.fillRect(0, P.base + 12 * k, W, H); c.strokeStyle = stone[2]; for (let i = -6; i < 14; i++) {c.beginPath(); c.moveTo(W / 2 + (i - 4) * 70 * k, P.base + 12 * k); c.lineTo(W / 2 + (i - 4) * 130 * k, H); c.stroke();} for (const u of [.35, .68]) {const y = lerp(P.base + 12 * k, H, u); c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke();}
  return canvas;
}
// A carved lion's head that the water pours from.
function spout(c, x, y, q, stone) {
  for (let i = 0; i < 11; i++) {const a = Math.PI + i / 10 * Math.PI; ell(c, x + Math.cos(a) * q * .85, y + Math.sin(a) * q * .85, q * .3, q * .3); paint(c, stone[1], 1.4);}
  ell(c, x, y, q * .8, q * .72); paint(c, stone[0], 1.8); for (const side of [-1, 1]) {ell(c, x + side * q * .3, y - q * .16, q * .09, q * .09); c.fillStyle = INK; c.fill();} c.beginPath(); c.moveTo(x - q * .14, y + q * .04); c.lineTo(x + q * .14, y + q * .04); c.lineTo(x, y + q * .2); c.closePath(); c.fillStyle = INK; c.fill(); ell(c, x, y + q * .5, q * .3, q * .24); paint(c, '#123a66', 1.6);
}
// Running water with a bright edge where it tumbles over each step.
export function drawChannels(c, P, t, quiet, flow = 1) {
  const {k} = P;
  for (let i = 0; i < P.n; i++) {
    const x = P.x(i), w = P.w - 4, y0 = P.top + 18 * k, y1 = P.base + 2; c.save(); c.beginPath(); c.rect(x - w / 2, y0, w, y1 - y0); c.clip(); c.globalAlpha = flow; c.fillStyle = vertical(c, y0, y1, ['#7fe0f2', '#3fa9d8', '#2477b4']); c.fillRect(x - w / 2, y0, w, y1 - y0);
    const slide = quiet ? 0 : t * 130 * k; c.lineCap = 'round'; for (let n = 0; n < 9; n++) {const u = x - w / 2 + w * ((n * .137 + .06) % 1), v = y0 + ((n * 83 * k + slide * (1 + n % 3 * .25)) % (y1 - y0 + 60 * k)) - 40 * k; line(c, u, v, u, v + (18 + n % 4 * 9) * k, (2 + n % 2) * k, '#ffffff66');}
    for (let y = y0 + 34 * k; y < y1 - 8; y += 46 * k) {c.fillStyle = '#0f3f6e55'; c.fillRect(x - w / 2, y + 5 * k, w, 6 * k); c.beginPath(); c.moveTo(x - w / 2, y); for (let u = 0; u <= 8; u++) c.lineTo(x - w / 2 + w * u / 8, y + (quiet ? (u % 2) * 3 : Math.sin(t * 7 + u * 1.9 + i + y) * 2.4 + 2) * k); c.lineTo(x + w / 2, y + 7 * k); c.lineTo(x - w / 2, y + 7 * k); c.closePath(); c.fillStyle = '#e6fbffc0'; c.fill();}
    c.restore();
  }
}
// The trough with a mouth under each channel. `open` lists how bright each mouth is (0 to 1), and `spin` turns the gears.
export function drawTrough(c, P, open, spin, power) {
  const {W, k, base} = P, h = 30 * k; rr(c, -8, base - 6 * k, W + 16, h, 6 * k); paint(c, vertical(c, base - 6 * k, base + h, ['#f3c768', '#c5852f', '#7d4a1c']), 2.4); c.fillStyle = '#fff3c455'; c.fillRect(0, base - 3 * k, W, 4 * k);
  for (let i = 0; i < P.n; i++) {const x = P.x(i), w = P.w * .36; if (open[i] > 0) glow(c, x, base + 6 * k, w * 2.6, '#7ff5e6', open[i]); c.beginPath(); c.arc(x, base + 16 * k, w, Math.PI, 0); c.closePath(); paint(c, '#1b1733', 2.2, '#5e3614'); if (open[i] > 0) {c.globalAlpha = open[i]; c.fillStyle = '#7ff5e6'; c.fill(); c.globalAlpha = 1;}}
  for (let i = 0; i <= P.n; i++) {const x = i === 0 ? P.side * .5 : i === P.n ? W - P.side * .5 : (P.x(i - 1) + P.x(i)) / 2; if ((i === 0 || i === P.n) && P.side < 30) continue; gear(c, x, base + 9 * k, 15 * k, 12, (i % 2 ? -1 : 1) * spin + i * .26, power > .5 ? ['#dafff8', '#4fd4c6', '#1b6f70'] : undefined, {plain:true});}
}
// A scarab from above, walking down. o = {t, color, walk (is it moving?), spin, dim, wet, key}
export function drawScarab(c, x, y, q, o) {
  const {t = 0, color = 0, walk = false, spin = 0, dim = 0, quiet = false} = o, [light, dark] = ROOFS[color % 4], w = Math.max(1.6, q * .055), step = walk && !quiet ? Math.sin(t * 16) : .3; c.save(); c.translate(x, y); c.rotate(spin); if (dim) c.globalAlpha *= 1 - dim;
  c.lineCap = 'round'; for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {const a = (i - 1) * .75 + step * (i % 2 ? .16 : -.16) * side, kx = side * q * 1.12, ky = (i - 1) * q * .52 + a * q * .1; for (const [size, hue] of [[w * 3.2, INK], [w * 1.5, '#e5a63a']]) {c.beginPath(); c.moveTo(side * q * .6, (i - 1) * q * .4); c.lineTo(kx, ky); c.lineTo(kx + side * q * .1, ky + q * (.3 + a * .1)); c.lineWidth = size; c.strokeStyle = hue; c.stroke();}}
  // Head and pincers.
  for (const side of [-1, 1]) {c.beginPath(); c.arc(side * q * .2, q * 1.12, q * .22, side > 0 ? -1.2 : Math.PI + 1.2, side > 0 ? 1.4 : Math.PI - 1.4, side < 0); c.lineWidth = w * 2.6; c.strokeStyle = INK; c.stroke(); c.lineWidth = w * 1.2; c.strokeStyle = '#ffd97a'; c.stroke();}
  ell(c, 0, q * .84, q * .42, q * .28); paint(c, '#e5a63a', w); for (const side of [-1, 1]) {ell(c, side * q * .2, q * .92, q * .09, q * .09); paint(c, '#fff', w * .6); ell(c, side * q * .2, q * .95, q * .045, q * .045); c.fillStyle = INK; c.fill();}
  // The shell, split down the middle.
  ell(c, 0, -q * .02, q * .86, q * .9); const g = c.createRadialGradient(-q * .3, -q * .4, q * .1, 0, 0, q); g.addColorStop(0, '#ffffff'); g.addColorStop(.25, light); g.addColorStop(1, dark); paint(c, g, w * 1.2); ell(c, 0, -q * .02, q * .74, q * .78); c.lineWidth = w; c.strokeStyle = '#ffd97a'; c.stroke(); line(c, 0, -q * .84, 0, -q * .56, w, INK); line(c, 0, q * .52, 0, q * .82, w, INK);
  // Its winding key.
  const turn = quiet ? .8 : Math.cos(t * (walk ? 6 : 1.4)); for (const side of [-1, 1]) {ell(c, side * q * .2 * turn, -q * 1.02, q * .17 * Math.max(.25, Math.abs(turn)), q * .15); paint(c, '#ffd97a', w * .9);} rr(c, -q * .07, -q * 1.02, q * .14, q * .2, 2); paint(c, '#c5852f', w * .7); c.restore();
}
// Leo's water cannon: a brass pump on wheels. (x, y) is its foot, and `a` the way it points. Returns the nozzle.
export function drawCannon(c, x, y, s, a, pump) {
  const w = 2.4 * s, nx = x + Math.cos(a) * 46 * s, ny = y - 32 * s + Math.sin(a) * 46 * s; line(c, x, y - 32 * s, nx, ny, 21 * s, INK); line(c, x, y - 32 * s, nx, ny, 15 * s, '#e5a63a'); line(c, x + Math.cos(a) * 36 * s, y - 32 * s + Math.sin(a) * 36 * s, nx, ny, 23 * s, INK); line(c, x + Math.cos(a) * 38 * s, y - 32 * s + Math.sin(a) * 38 * s, nx - Math.cos(a) * 2 * s, ny - Math.sin(a) * 2 * s, 17 * s, '#ffe39a');
  rr(c, x - 30 * s, y - 42 * s, 48 * s, 32 * s, 9 * s); paint(c, vertical(c, y - 42 * s, y - 10 * s, ['#7fe8dc', '#2b9c97', '#14605f']), w); const up = pump * 11 * s; line(c, x - 18 * s, y - 42 * s, x - 18 * s, y - 56 * s - up, 4.5 * s, INK); rr(c, x - 32 * s, y - 61 * s - up, 28 * s, 8 * s, 4 * s); paint(c, '#ffd97a', w * .8);
  gear(c, x - 18 * s, y - 9 * s, 10 * s, 10, pump * 2, undefined, {plain:true}); gear(c, x + 12 * s, y - 9 * s, 10 * s, 10, pump * 2, undefined, {plain:true}); return {x:nx, y:ny};
}
// A jet of water from the nozzle to a scarab. `u` runs 0 to 1: it reaches out, holds, and lets go.
export function drawJet(c, from, to, k, u, t) {
  const head = clamp(u * 3), tail = clamp((u - .6) * 2.5), mx = (from.x + to.x) / 2, my = Math.min(from.y, to.y) - 34 * k, at = v => ({x:(1 - v) ** 2 * from.x + 2 * v * (1 - v) * mx + v * v * to.x, y:(1 - v) ** 2 * from.y + 2 * v * (1 - v) * my + v * v * to.y}); c.lineCap = c.lineJoin = 'round';
  for (const [size, color] of [[17, '#1d6fae'], [12, '#58c8ef'], [5, '#f2feff']]) {c.beginPath(); for (let i = 0; i <= 14; i++) {const v = lerp(tail, head, i / 14), p = at(v); c.lineTo(p.x + Math.sin(v * 20 - t * 30) * 1.6 * k, p.y);} c.lineWidth = size * k * (1 - u * .35); c.strokeStyle = color; c.stroke();}
  if (head === 1 && u < .85) for (let i = 0; i < 7; i++) {const a = i / 7 * TAU + t * 5, q = (18 + (t * 60 + i * 9) % 16) * k; ell(c, to.x + Math.cos(a) * q, to.y + Math.sin(a) * q * .8, 4 * k, 4 * k); c.fillStyle = '#dff8ff'; c.fill();}
}
export {makeCityArt, townsfolk, SKIES};
