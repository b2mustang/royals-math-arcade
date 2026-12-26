// The Rune Vault's drawings: a stone temple floating in the sky, seen from above, with walls, cloud pits, low gaps,
// plates, gates, a lever and its bridge, number stones, and the great rune door.
import {TAU, INK, clamp, lerp, surface, seeded, ell, paint, poly, line, vertical, rr, star, tally, lamb, makeArt, drawFlame} from './isles-art.mjs';
import {drawHero} from './climb-hero.mjs';

const FONT = '"Barlow Condensed","Arial Narrow",sans-serif';
// Floor light and dark, wall top, wall face light and dark, joints, and the glow of the runes.
const STONES = {
  dawn:{floor:['#f4dfc0', '#e6caa6'], top:'#c79f7c', face:['#a77a60', '#6d4a48'], joint:'#c9a585', rune:'#ffb84d', moss:['#6f9d4e', '#93c264']},
  dusk:{floor:['#eccfd0', '#dcb5bd'], top:'#a97b98', face:['#87597f', '#4e3158'], joint:'#c497a6', rune:'#ff8fb0', moss:['#5f8a5f', '#86b57a']},
  noon:{floor:['#e9f2f7', '#d2e2ec'], top:'#93b2c8', face:['#6b8dab', '#3c5779'], joint:'#aec7d8', rune:'#48b4ff', moss:['#58a05e', '#86cf7c']},
  violet:{floor:['#dcd4f4', '#c3b8e8'], top:'#8f7fc4', face:['#6b5aa6', '#3a2d6b'], joint:'#a598d6', rune:'#c07bff', moss:['#5d93a8', '#8cc7d2']},
  storm:{floor:['#c4cce2', '#aab4d2'], top:'#6f7ba6', face:['#525d8a', '#2a3158'], joint:'#8c97bd', rune:'#7fd0ff', moss:['#4f7f78', '#79aca0']}
};
export const makeVaultArt = (sky, k, dpr) => ({...makeArt(sky, k, dpr), stone:STONES[sky]});

const solid = t => t === '#' || t === 'g';
const RISE = .26;
// Everything in a room that never moves, drawn once. G = {T, W, H, at(tile) -> top left corner, near(tile) -> tiles above, right, below, left on the screen}
export function bakeRoom(art, room, G, dpr) {
  const {T} = G, S = art.stone, canvas = surface(G.W * dpr, G.H * dpr), g = canvas.getContext('2d'), r = seeded(room.tiles.join('').length + room.start[0] * 7 + room.tiles.indexOf('g') * 31), rise = T * RISE, w = Math.max(1, T * .035);
  g.scale(dpr, dpr); g.lineJoin = g.lineCap = 'round';
  const list = room.tiles.map((t, i) => ({t, i, ...G.at(i), v:r()})).sort((a, b) => a.y - b.y || a.x - b.x), x0 = Math.min(...list.map(q => q.x)), y0 = Math.min(...list.map(q => q.y)), x1 = Math.max(...list.map(q => q.x)) + T, y1 = Math.max(...list.map(q => q.y)) + T;
  // The slab it all stands on, with a thick stone edge.
  g.fillStyle = '#0a102640'; rr(g, x0 - T * .1, y0 + T * .2, x1 - x0 + T * .2, y1 - y0 + T * .12, T * .16); g.fill();
  rr(g, x0 - T * .12, y0 - T * .12, x1 - x0 + T * .24, y1 - y0 + T * .36, T * .16); paint(g, vertical(g, y1 - T * .1, y1 + T * .24, [S.face[0], S.face[1]]), w * 1.4);
  g.fillStyle = S.joint; rr(g, x0 - T * .04, y0 - T * .04, x1 - x0 + T * .08, y1 - y0 + T * .08, T * .1); g.fill();
  for (const {t, x, y, v, i} of list) {
    if (solid(t)) continue;
    if (t === 'o' || t === 'b') {
      // A pit: the sky far below, with the slab's cut edge along the top.
      g.fillStyle = vertical(g, y, y + T, ['#141a3a', art.sky.under[0], art.sky.mist]); g.fillRect(x, y, T + .5, T + .5);
      g.globalAlpha = .5; for (let n = 0; n < 3; n++) {ell(g, x + T * (.2 + .3 * n), y + T * (.86 - (n % 2) * .12), T * .24, T * .13); g.fillStyle = art.sky.cloud[1]; g.fill();} g.globalAlpha = 1;
      const up = G.near(i)[0]; if (up < 0 || !'ob'.includes(room.tiles[up])) {g.fillStyle = vertical(g, y, y + T * .24, [S.face[0], S.face[1]]); g.fillRect(x, y, T + .5, T * .22);}
      continue;
    }
    rr(g, x + T * .025, y + T * .025, T * .95, T * .95, T * .09); g.fillStyle = S.floor[v < .5 ? 0 : 1]; g.fill();
    g.fillStyle = '#ffffff40'; g.fillRect(x + T * .09, y + T * .05, T * .82, T * .045);
    if (v > .82) {g.strokeStyle = S.joint; g.lineWidth = w; g.beginPath(); g.moveTo(x + T * .2, y + T * .3); g.lineTo(x + T * .42, y + T * .48); g.lineTo(x + T * .38, y + T * .72); g.stroke();}
    else if (v < .14) {ell(g, x + T * .2, y + T * .84, T * .13, T * .06); g.fillStyle = S.moss[1]; g.fill(); ell(g, x + T * .32, y + T * .87, T * .09, T * .045); g.fillStyle = S.moss[0]; g.fill();}
  }
  // Pits meet the floor with a dark rim.
  for (const {t, x, y, i} of list) if (t === 'o' || t === 'b') {
    const [up, right, down, left] = G.near(i), rim = n => n >= 0 && !'ob'.includes(room.tiles[n]) || n < 0; g.strokeStyle = INK; g.lineWidth = w * 1.3; g.beginPath();
    if (rim(up)) {g.moveTo(x, y); g.lineTo(x + T, y);} if (rim(right)) {g.moveTo(x + T, y); g.lineTo(x + T, y + T);} if (rim(down)) {g.moveTo(x, y + T); g.lineTo(x + T, y + T);} if (rim(left)) {g.moveTo(x, y); g.lineTo(x, y + T);} g.stroke();
  }
  // Walls, from the back to the front.
  for (const {t, x, y, v, i} of list) {
    if (!solid(t)) continue;
    const [up, right, down, left] = G.near(i), wall = n => n >= 0 && solid(room.tiles[n]), top = y - rise;
    g.fillStyle = S.top; g.fillRect(x - .3, top, T + .6, T + .6);
    g.fillStyle = '#ffffff2e'; rr(g, x + T * .09, top + T * .09, T * .82, T * .8, T * .1); g.fill();
    if (v > .55) {g.fillStyle = S.moss[v > .8 ? 0 : 1]; ell(g, x + T * (v * 1.3 - .5), top + T * .13, T * .19, T * .08); g.fill(); ell(g, x + T * (v * 1.3 - .35), top + T * .17, T * .11, T * .06); g.fill();}
    if (!wall(down)) {
      g.fillStyle = vertical(g, y + T - rise, y + T, S.face); g.fillRect(x - .3, y + T - rise, T + .6, rise);
      g.strokeStyle = S.face[1]; g.lineWidth = w * .7; g.beginPath(); g.moveTo(x, y + T - rise * .5); g.lineTo(x + T, y + T - rise * .5); g.moveTo(x + T * (v < .5 ? .35 : .6), y + T - rise); g.lineTo(x + T * (v < .5 ? .35 : .6), y + T - rise * .5); g.moveTo(x + T * (v < .5 ? .7 : .25), y + T - rise * .5); g.lineTo(x + T * (v < .5 ? .7 : .25), y + T); g.stroke();
      g.fillStyle = '#0a102633'; g.fillRect(x, y + T, T, T * .07);
    }
    g.strokeStyle = INK; g.lineWidth = w * 1.3; g.beginPath();
    if (!wall(up)) {g.moveTo(x, top); g.lineTo(x + T, top);} if (!wall(right)) {g.moveTo(x + T, top); g.lineTo(x + T, y + T);} if (!wall(left)) {g.moveTo(x, top); g.lineTo(x, y + T);} if (!wall(down)) {g.moveTo(x, y + T); g.lineTo(x + T, y + T); g.moveTo(x, y + T - rise); g.lineTo(x + T, y + T - rise);}
    g.stroke();
    if (t === 'g') {
      // A low arch, just tall enough for a lamb.
      g.beginPath(); g.moveTo(x + T * .16, y + T); g.lineTo(x + T * .16, y + T * .45); g.quadraticCurveTo(x + T * .16, y + T * .02, x + T * .5, y + T * .02); g.quadraticCurveTo(x + T * .84, y + T * .02, x + T * .84, y + T * .45); g.lineTo(x + T * .84, y + T); g.closePath(); paint(g, vertical(g, y, y + T, ['#141029', '#372b57']), w * 2.4, S.face[1]);
      g.lineWidth = w * 1.1; g.strokeStyle = S.floor[0]; g.stroke();
      // A small woolly face shows who fits.
      const fx = x + T * .5, fy = top + T * .05, q = T * .09; for (const [a, b] of [[-1, 0], [0, -.7], [1, 0], [-.6, .6], [.6, .6]]) {ell(g, fx + a * q, fy + b * q, q * .8, q * .8); paint(g, '#fff', w * .5);} ell(g, fx, fy + q * .2, q * .75, q * .85); paint(g, '#f2cfb8', w * .5);
    }
  }
  return canvas;
}

// ---------- Things that move ----------
export function drawPlate(c, x, y, T, heavy, down, t) {
  const q = down ? 0 : T * .05, cx = x + T / 2, cy = y + T / 2;
  if (down) {const g = c.createRadialGradient(cx, cy, T * .2, cx, cy, T * .85); g.addColorStop(0, heavy ? '#ffb84d90' : '#57e0d890'); g.addColorStop(1, '#ffffff00'); c.fillStyle = g; c.fillRect(x - T * .4, y - T * .4, T * 1.8, T * 1.8);}
  if (heavy) {
    rr(c, x + T * .1, y + T * .12, T * .8, T * .8, T * .1); paint(c, '#7a4320', T * .035); rr(c, x + T * .1, y + T * .12 - q, T * .8, T * .76, T * .1); paint(c, vertical(c, y, y + T, down ? ['#ffd88a', '#e58a2c'] : ['#e9a453', '#b1662b']), T * .035);
    // Three heavy rings and a crown.
    poly(c, [[cx - T * .2, cy + T * .13 - q], [cx - T * .23, cy - T * .13 - q], [cx - T * .1, cy - T * .02 - q], [cx, cy - T * .2 - q], [cx + T * .1, cy - T * .02 - q], [cx + T * .23, cy - T * .13 - q], [cx + T * .2, cy + T * .13 - q]]); paint(c, down ? '#fff3b0' : '#ffd98a', T * .03);
  } else {
    ell(c, cx, cy + T * .03, T * .38, T * .36); paint(c, '#146b72', T * .035); ell(c, cx, cy - q, T * .38, T * .35); paint(c, vertical(c, y, y + T, down ? ['#c6fff6', '#3fcfc8'] : ['#7adfdc', '#2a9aa0']), T * .035);
    ell(c, cx, cy - q, T * .22, T * .2); c.lineWidth = T * .035; c.strokeStyle = down ? '#fff' : '#d6fffa'; c.stroke(); ell(c, cx, cy - q, T * .07, T * .065); c.fillStyle = down ? '#fff' : '#d6fffa'; c.fill();
  }
}
// A gate's bars sink into the floor as it opens. Its color matches the plate that opens it.
export function drawBars(c, x, y, T, heavy, open) {
  const color = heavy ? ['#ffd08a', '#c8742c'] : ['#a8f5ef', '#2a9aa0'], tall = lerp(T * .98, T * .1, open), base = y + T * .84;
  rr(c, x + T * .04, base - T * .07, T * .92, T * .16, T * .05); paint(c, '#2a2447', T * .03);
  for (let i = 0; i < 4; i++) {
    const bx = x + T * (.17 + i * .22); rr(c, bx - T * .05, base - tall, T * .1, tall, T * .04); paint(c, vertical(c, base - tall, base, color), T * .03);
    if (open < .85) {poly(c, [[bx - T * .08, base - tall + T * .02], [bx, base - tall - T * .13], [bx + T * .08, base - tall + T * .02]]); paint(c, color[0], T * .03);}
  }
  if (open < .5) {rr(c, x + T * .06, base - tall * .55, T * .88, T * .1, T * .03); paint(c, color[1], T * .03);}
}
export function drawLever(c, x, y, T, on, t) {
  const cx = x + T * .5, cy = y + T * .7, a = lerp(-.75, .75, on);
  if (!on) {const g = c.createRadialGradient(cx, cy - T * .3, 2, cx, cy - T * .3, T * .6); g.addColorStop(0, 'rgba(90,190,255,'+(.4 + Math.sin(t * 3) * .15)+')'); g.addColorStop(1, '#5abeff00'); c.fillStyle = g; c.fillRect(cx - T * .7, cy - T, T * 1.4, T * 1.4);}
  c.lineCap = 'round'; line(c, cx, cy, cx + Math.sin(a) * T * .52, cy - Math.cos(a) * T * .52, T * .15, INK); line(c, cx, cy, cx + Math.sin(a) * T * .52, cy - Math.cos(a) * T * .52, T * .085, '#d9b98a');
  ell(c, cx + Math.sin(a) * T * .54, cy - Math.cos(a) * T * .54, T * .12, T * .12); paint(c, on ? '#7fe39a' : '#4fb4ff', T * .035);
  rr(c, cx - T * .28, cy - T * .06, T * .56, T * .22, T * .08); paint(c, vertical(c, cy - T * .06, cy + T * .16, ['#8d86ad', '#4c4470']), T * .035);
}
export function drawPlanks(c, x, y, T, on, across) {
  if (on <= 0) return;
  c.save(); c.translate(x + T / 2, y + T / 2); if (!across) c.rotate(Math.PI / 2); c.globalAlpha = Math.min(1, on * 2);
  const fall = (1 - on) * T * .5;
  for (let i = 0; i < 4; i++) {rr(c, -T * .5 + i * T * .25 + T * .015, -T * .4 - fall * (i % 2 ? 1 : .6), T * .22, T * .8, T * .03); paint(c, i % 2 ? '#c98a4f' : '#b97a42', T * .03);}
  for (const q of [-.32, .32]) line(c, -T * .5, T * q - fall * .8, T * .5, T * q - fall * .8, T * .05, '#ffe0a0'); c.restore();
}
// A number stone or a sign stone. Cold numbers are blue, and signs are on violet diamonds.
export function drawTablet(c, x, y, q, v, t = 0, glow = 0) {
  const sign = typeof v === 'string', cold = v < 0;
  if (glow) {const g = c.createRadialGradient(x, y, q * .5, x, y, q * 1.9); g.addColorStop(0, sign ? 'rgba(192,123,255,'+glow+')' : cold ? 'rgba(90,190,255,'+glow+')' : 'rgba(255,214,110,'+glow+')'); g.addColorStop(1, '#ffffff00'); c.fillStyle = g; c.fillRect(x - q * 2, y - q * 2, q * 4, q * 4);}
  c.lineJoin = 'round';
  if (sign) {poly(c, [[x, y - q * 1.16], [x + q * 1.16, y], [x, y + q * 1.16], [x - q * 1.16, y]]); paint(c, vertical(c, y - q, y + q, ['#c79bff', '#7a43d6']), q * .13);}
  else {
    poly(c, [[x - q * .62, y - q], [x + q * .62, y - q], [x + q, y - q * .45], [x + q, y + q * .5], [x + q * .6, y + q], [x - q * .6, y + q], [x - q, y + q * .5], [x - q, y - q * .45]]); paint(c, vertical(c, y - q, y + q, cold ? ['#e2f7ff', '#6fc4f2'] : ['#fffbe6', '#f0cf86']), q * .13);
    c.fillStyle = '#ffffff90'; c.fillRect(x - q * .55, y - q * .82, q * 1.1, q * .14);
  }
  c.font = 'italic 900 '+q * (sign ? 2.1 : String(v).length > 2 ? 1.05 : 1.3)+'px '+FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = sign ? '#fff' : INK; c.fillText(sign ? v : (v < 0 ? '−' : '')+Math.abs(v), x - q * .04, y + q * (sign ? .02 : .07));
}
// The door in the middle of the Twin Doors, with its number on it.
export function drawInner(c, x, y, T, open, text, t, rune) {
  if (open >= 1) return;
  const up = open * T * 1.05; c.save(); c.beginPath(); c.rect(x - T * .1, y - T * .5, T * 1.2, T * 1.5); c.clip();
  rr(c, x + T * .03, y - T * .28 + up, T * .94, T * 1.26, T * .1); paint(c, vertical(c, y - T * .3, y + T, ['#8d79c9', '#46357c']), T * .05);
  const g = c.createRadialGradient(x + T / 2, y + T * .35 + up, 2, x + T / 2, y + T * .35 + up, T * .6); g.addColorStop(0, rune+'b0'); g.addColorStop(1, rune+'00'); c.fillStyle = g; c.fillRect(x, y - T * .3, T, T * 1.3);
  c.font = 'italic 900 '+T * (text.length > 2 ? .5 : .62)+'px '+FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = T * .1; c.strokeStyle = INK; c.strokeText(text, x + T / 2, y + T * .38 + up); c.fillStyle = '#ffe27a'; c.fillText(text, x + T / 2, y + T * .38 + up); c.restore();
}

// ---------- The great door ----------
export const doorway = D => {const h = D.h * (D.wide ? .86 : .9), w = D.wide ? Math.min(D.w * .42, h * .74) : 104; return {x:D.cx - w / 2, y:D.y + D.h - h, w, h};};
const arch = (c, a, grow = 0) => {const x = a.x - grow, w = a.w + grow * 2, y = a.y - grow, h = a.h + grow; c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + w * .42); c.quadraticCurveTo(x, y, x + w / 2, y); c.quadraticCurveTo(x + w, y, x + w, y + w * .42); c.lineTo(x + w, y + h); c.closePath();};
// D = {x, y, w, h, cx, wide}; o = {open, text, live, rattle, flame (0 to 1), t, quiet}
export function drawDoor(c, art, D, k, o) {
  const S = art.stone, a = doorway(D), w = 3 * k, t = o.quiet ? 0 : o.t;
  c.save(); c.lineJoin = 'round';
  if (D.wide) {
    // A stepped gable, two columns and a wall around the door.
    poly(c, [[D.cx - a.w * .92, a.y + a.h * .16], [D.cx, D.y - D.h * .04], [D.cx + a.w * .92, a.y + a.h * .16]]); paint(c, vertical(c, D.y, a.y + a.h * .2, [S.floor[0], S.top]), w);
    rr(c, D.cx - a.w * .84, a.y + a.h * .13, a.w * 1.68, a.h * .87, 4 * k); paint(c, vertical(c, a.y, a.y + a.h, [S.top, S.face[0]]), w);
    c.strokeStyle = S.face[1]+'70'; c.lineWidth = 1.6 * k; c.beginPath();
    for (let i = 1; i < 7; i++) {const y = a.y + a.h * (.13 + i * .125); c.moveTo(D.cx - a.w * .84, y); c.lineTo(D.cx + a.w * .84, y); for (let n = 0; n < 6; n++) {const x = D.cx - a.w * .84 + a.w * 1.68 * (n + (i % 2 ? .5 : 1)) / 6; if (x < D.cx + a.w * .8) {c.moveTo(x, y); c.lineTo(x, y - a.h * .125);}}} c.stroke();
    for (const side of [-1, 1]) {
      const x = D.cx + side * a.w * .98; rr(c, x - 11 * k, a.y + a.h * .2, 22 * k, a.h * .8, 4 * k); paint(c, vertical(c, a.y, a.y + a.h, [S.floor[0], S.joint]), w); for (const y of [a.y + a.h * .16, a.y + a.h * .95]) {rr(c, x - 17 * k, y, 34 * k, 13 * k, 3 * k); paint(c, S.floor[0], w * .9);}
      drawFlame(c, x, a.y + a.h * .1, 9 * k, t + side, 'violet');
    }
  } else {c.fillStyle = vertical(c, D.y, D.y + D.h, [S.top, S.face[0]]); c.fillRect(0, 0, D.w, D.h); c.strokeStyle = S.face[1]+'70'; c.lineWidth = 1.4; c.beginPath(); for (let i = 1; i < 4; i++) {const y = D.h * i / 4; c.moveTo(0, y); c.lineTo(D.w, y); for (let n = 0; n < 9; n++) {const x = D.w * (n + (i % 2 ? .5 : 0)) / 9; c.moveTo(x, y); c.lineTo(x, y - D.h / 4);}} c.stroke(); line(c, 0, D.h, D.w, D.h, w, INK);}
  arch(c, a, (D.wide ? 9 : 5) * k); paint(c, S.floor[0], w);
  arch(c, a); paint(c, vertical(c, a.y, a.y + a.h, o.flame ? ['#5a2ba0', '#c07bff', '#f8e6ff'] : ['#ffb84d', '#ffe9a8', '#fffbe6']), w);
  c.save(); arch(c, a); c.clip();
  if (o.open > 0) {c.globalAlpha = o.open; for (let i = 0; i < 8; i++) {const q = i / 8 * TAU + t * .25; poly(c, [[D.cx, a.y + a.h * .62], [D.cx + Math.cos(q) * a.h, a.y + a.h * .62 + Math.sin(q) * a.h], [D.cx + Math.cos(q + .3) * a.h, a.y + a.h * .62 + Math.sin(q + .3) * a.h]]); c.fillStyle = '#ffffff50'; c.fill();} c.globalAlpha = 1;}
  if (o.flame > 0) drawFlame(c, D.cx, a.y + a.h * .56, a.w * .2 * o.flame, o.t, 'violet');
  // Two stone leaves slide apart.
  const slide = o.open * a.w * .52, jolt = o.rattle > 0 && !o.quiet ? Math.sin(o.t * 70) * 3 * o.rattle * k : 0;
  for (const side of [-1, 1]) {
    const x = side < 0 ? a.x - slide + jolt : D.cx + slide + jolt; c.fillStyle = vertical(c, a.y, a.y + a.h, ['#8d79c9', '#5b479a', '#3a2b6b']); c.fillRect(x, a.y, a.w / 2, a.h);
    c.strokeStyle = '#2a1f55'; c.lineWidth = w * .8; c.strokeRect(x, a.y, a.w / 2, a.h + 4);
    if (D.wide) {c.globalAlpha = .75; c.strokeStyle = S.rune; c.lineWidth = 2.2 * k; for (const [n, y] of [[0, .84], [1, .93], [2, .24]]) {const rx = x + a.w * .25, ry = a.y + a.h * y, q = 6 * k; c.beginPath(); c.moveTo(rx - q, ry + q); c.lineTo(rx, ry - q); c.lineTo(rx + q, ry + q); if (n % 2) {c.moveTo(rx, ry - q); c.lineTo(rx, ry + q);} c.stroke();} c.globalAlpha = 1;}
  }
  c.restore();
  if (o.open < .5) {
    // The number the door wants, in a ring of light.
    const q = D.wide ? a.w * .33 : a.h * .42, y = a.y + a.h * (D.wide ? .55 : .56), pulse = .5 + Math.sin(t * 2.4) * .14; c.globalAlpha = (1 - o.open * 2) * (o.live ? 1 : .6);
    const g = c.createRadialGradient(D.cx + jolt, y, q * .3, D.cx + jolt, y, q * 1.7); g.addColorStop(0, o.rattle > 0 ? '#ff7a6ab0' : S.rune+(o.live ? 'b0' : '50')); g.addColorStop(1, S.rune+'00'); c.save(); arch(c, a); c.clip(); c.fillStyle = g; c.fillRect(D.cx - q * 2, y - q * 2, q * 4, q * 4); c.restore();
    ell(c, D.cx + jolt, y, q, q); paint(c, '#1b1430', w); ell(c, D.cx + jolt, y, q * .9, q * .9); c.lineWidth = w * .9; c.strokeStyle = o.rattle > 0 ? '#ff8d7a' : S.rune; c.globalAlpha *= .6 + pulse * .5; c.stroke(); c.globalAlpha = (1 - o.open * 2) * (o.live ? 1 : .6);
    c.font = 'italic 900 '+q * (o.text.length > 2 ? .95 : 1.2)+'px '+FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffe27a'; c.fillText(o.text, D.cx + jolt - q * .03, y + q * .06); c.globalAlpha = 1;
  }
  c.restore();
}

// ---------- The three heroes ----------
export function drawHeroes(c, list, T, o) {
  for (const {hero, x, y, face, run, on} of list.sort((a, b) => a.y - b.y)) {
    const hop = o.cheer > 0 && !o.quiet ? Math.abs(Math.sin(o.cheer * Math.PI * 2 + hero)) * T * .16 : 0;
    if (on) {const p = o.quiet ? 0 : Math.sin(o.t * 4) * .03; ell(c, x, y, T * (.42 + p), T * (.2 + p * .5)); paint(c, '#ffe27a70', T * .045, '#fff'); }
    else {ell(c, x, y, T * .3, T * .1); c.fillStyle = 'rgba(20,16,50,.28)'; c.fill();}
    if (hero === 0) {
      const pose = {face, rank:3, time:o.t, quiet:o.quiet, still:true, airborne:true, ...(o.move && o.move !== 'idle' ? {move:o.move, k:o.moveK || 0} : o.cheer > 0 ? {move:'cheer', k:o.t * .8 % 1} : {move:o.sad ? 'sad' : 'idle', k:0}), run:run ? 1 : 0, phase:run ? o.t * 15 : 0, flash:0};
      if (!drawHero(c, x, y + T * .04, T * 1.32, pose)) {ell(c, x, y - T * .8, T * .24, T * .24); paint(c, '#e9a24a', 2); rr(c, x - T * .2, y - T * .58, T * .4, T * .5, T * .1); paint(c, '#b52a45', 2);}
    } else if (hero === 1) {
      lamb(c, o.sad ? 'scared' : o.cheer > 0 ? 'cheer' : 'stand', x, y + T * .06 - hop, T * .78, {t:o.t, quiet:o.quiet, face, run:run ? 1 : 0, phase:o.t * 15, lift:hop});
    } else tally(c, x, y - T * .16 - hop - (run && !o.quiet ? T * .08 : 0), T * .74, o.t, false, {quiet:o.quiet, fly:run, happy:o.cheer > 0, face});
    if (on) {const top = y - T * (hero === 0 ? 1.42 : hero === 1 ? .92 : 1.02) + (o.quiet ? 0 : Math.sin(o.t * 5) * T * .04); poly(c, [[x - T * .13, top - T * .15], [x + T * .13, top - T * .15], [x, top + T * .02]]); paint(c, '#ffd044', T * .035);}
  }
}
export function drawPath(c, points, T, t, quiet) {points.forEach(([x, y], i) => {ell(c, x, y, T * (i === points.length - 1 ? .13 : .07), T * (i === points.length - 1 ? .13 : .07)); paint(c, '#fff', T * .025, '#1b1733a0');}); if (!quiet && points.length) {const [x, y] = points.at(-1); ell(c, x, y, T * (.2 + (t * .8 % 1) * .16), T * (.2 + (t * .8 % 1) * .16)); c.lineWidth = T * .03; c.strokeStyle = 'rgba(255,255,255,'+(1 - t * .8 % 1)+')'; c.stroke();}}
export {star, clamp, lerp};
