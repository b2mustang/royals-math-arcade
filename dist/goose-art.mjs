// The Great Goose Chase's shared drawings: the farmland in autumn, the clues, apples, clocks, buildings and rain. Drawn in
// code; the folk and the trees use the arcade's paintings once they load. Fennel, Marigold and the goslings are in goose-folk.mjs.
import {TAU, INK, clamp, lerp, surface, seeded, ell, paint, poly, line, vertical, rr, star, tally, drawDot, wrap} from './isles-art.mjs';
import {text, glow, drawParty, drawLeo} from './city-art.mjs';
import {tree, createSprites, crown, feather} from './letter-art.mjs';
import {loadPainting, painting} from './painted-art.mjs';
import {fennel, marigold, gosling, loadNeighbors} from './goose-folk.mjs';
export {TAU, INK, clamp, lerp, surface, seeded, ell, paint, poly, line, vertical, rr, star, tally, drawDot, wrap, text, glow, drawParty, drawLeo, crown, feather, painting, loadPainting, fennel, marigold, gosling};

const TREE = 'architect/day/tree.png';
export const loadFolk = (...names) => Promise.all([loadNeighbors(), ...[TREE, ...names.map(n => 'architect/villagers/'+n+'.png')].map(loadPainting)]);
export const folk = name => painting('architect/villagers/'+name+'.png');

// ---------- The land ----------
const LEAVES = {red:['#ffb38a', '#d9583a', '#7a2338'], gold:['#fff0a0', '#eaa935', '#9a5a22'], orange:['#ffd08a', '#ea7d2f', '#8f3a2a'], green:['#dcef9a', '#86b551', '#3b6a45']};
export const SKIES = {
  dawn:{air:['#7fa3e0', '#f6b9a6', '#ffe6b8'], sun:[.76, .72, '#fff3cf', '#ffc98a'], far:['#c79bb6', '#a4809f'], near:['#c9a35e', '#8f7a48'], grass:['#b9b254', '#7c8b3e', '#4a5f35'], path:['#f0cf98', '#b98a58'], cloud:'#fff0ea', shade:'#e8b6bd'},
  morning:{air:['#4f9fe0', '#a9d8f0', '#fdf1cf'], sun:[.78, .3, '#fffbe0', '#ffe49a'], far:['#a9bfa0', '#83a384'], near:['#d3b45a', '#9f9444'], grass:['#c6c755', '#8aa03f', '#51703a'], path:['#f3d79f', '#bf9560'], cloud:'#ffffff', shade:'#cfdff2'},
  noon:{air:['#2f8fdc', '#8fd0f2', '#eef8e2'], sun:[.72, .2, '#fffde8', '#fff0a8'], far:['#a2c194', '#7da47a'], near:['#d9ba57', '#a59a42'], grass:['#cdd058', '#8fa840', '#54763b'], path:['#f6dca6', '#c49a63'], cloud:'#ffffff', shade:'#c9dff4'},
  gold:{air:['#5a94cf', '#f0c98a', '#ffe9b0'], sun:[.7, .52, '#fff8d8', '#ffd27a'], far:['#c9a37c', '#a3806a'], near:['#dca94a', '#a8803a'], grass:['#cfb348', '#94903a', '#5c6434'], path:['#f5d293', '#bd8c55'], cloud:'#fff4dc', shade:'#efc79f'},
  sunset:{air:['#4c4a9a', '#e0708a', '#ffc27a'], sun:[.68, .74, '#fff0c0', '#ff9f62'], far:['#8f5f93', '#6f4a82'], near:['#a86a4a', '#7a4d48'], grass:['#a8803a', '#6f6538', '#3f4838'], path:['#dfa877', '#96664f'], cloud:'#ffcdb0', shade:'#b8688f'},
  dusk:{air:['#1c2458', '#4a4a8c', '#b87a92'], sun:[.74, .26, '#fdf6e0', '#c9ccff'], far:['#4f4c84', '#3b3a70'], near:['#5c4c6c', '#43385c'], grass:['#5f5f58', '#40484c', '#272f42'], path:['#8f7a80', '#5a4c62'], cloud:'#8f86b8', shade:'#4c4a86', stars:1}
};
export const HOURS = ['dawn', 'morning', 'noon', 'gold', 'sunset'];
export function makeFarm(name, k, dpr) {return {name, sky:SKIES[name], k, dpr, sprite:createSprites(dpr)};}
function hill(c, W, y, scroll, rise, span, colors, k) {
  c.beginPath(); c.moveTo(-9, y + 90 * k); for (let x = -9; x <= W + 14; x += 9) {const u = (x + scroll) / span; c.lineTo(x, y - rise * (.55 + .3 * Math.sin(u * TAU) + .2 * Math.sin(u * TAU * 2.3 + 1)));} c.lineTo(W + 14, y + 90 * k); c.closePath(); c.fillStyle = vertical(c, y - rise, y + 40 * k, colors); c.fill();
}
export function autumnTree(c, art, x, y, s, kind, hue = 'orange', sway = 0) {
  const ready = painting(TREE) ? 'leafy' : 'plain', wood = art.sprite('tree-'+ready+kind+hue, 208, 224, g => {g.scale(2, 2); tree(g, {leaf:LEAVES[hue], tint:hue === 'green' ? .5 : .78}, kind);});
  ell(c, x, y, 34 * s, 5 * s); c.fillStyle = 'rgba(40,30,30,.24)'; c.fill(); c.save(); c.translate(x, y); c.rotate(sway); c.drawImage(wood.canvas, -52 * s, -110 * s, 104 * s, 112 * s); c.restore();
}
const HUES = ['orange', 'gold', 'red', 'gold', 'orange', 'green', 'red'];
// The sky by itself: `y` is where the land starts, and `sink` slides the clouds down as we climb.
export function drawAir(c, art, v, y) {
  const {W, k, t, quiet} = v, sky = art.sky, scroll = v.scroll || 0, sink = v.sink || 0, time = quiet ? 0 : t;
  c.fillStyle = vertical(c, 0, y, sky.air); c.fillRect(-20, -20, W + 40, y + 60);
  if (sky.stars) {const r = seeded(41); for (let i = 0; i < 40; i++) {const x = r() * W, u = r() * y * .7, q = (1 + r() * 1.6) * k; c.globalAlpha = quiet ? .8 : .55 + Math.sin(t * (1 + r() * 2) + i) * .4; if (i % 8 === 0) star(c, x, u, q * 3, 0, '#fff'); else {ell(c, x, u, q, q); c.fillStyle = '#fff'; c.fill();}} c.globalAlpha = 1;}
  const [sx, sy, disc, halo] = sky.sun, x = W * sx, u = y * sy, q = 27 * k, g = c.createRadialGradient(x, u, q * .6, x, u, q * 6); g.addColorStop(0, halo+'c0'); g.addColorStop(1, halo+'00'); c.fillStyle = g; c.fillRect(x - q * 6, u - q * 6, q * 12, q * 12); ell(c, x, u, q, q); c.fillStyle = disc; c.fill();
  // Clouds, three sizes, always drifting.
  for (let i = 0; i < 4; i++) {const s = (1 - i * .14) * k, span = W + 320 * k, cx = wrap(i * span * .31 + 60 * k + time * (5 + i * 2) - scroll * .06, span) - 160 * k, puff = art.sprite('cloud'+i, 240, 96, g2 => {const r = seeded(i * 17 + 5), balls = Array.from({length:9}, (_, n) => [40 + n * 20, 62 - Math.sin((n + .5) / 9 * Math.PI) * 22 - r() * 8, 17 + Math.sin((n + .5) / 9 * Math.PI) * 13]); g2.fillStyle = sky.shade; for (const [a, b, d] of balls) {ell(g2, a, b + 5, d, d * .8); g2.fill();} g2.fillStyle = sky.cloud; for (const [a, b, d] of balls) {ell(g2, a, b, d, d * .8); g2.fill();}}); c.globalAlpha = .9; c.drawImage(puff.canvas, cx - 120 * s, (sink ? wrap(y * (.1 + i * .22) + sink, y + 130 * k) - 90 * k : y * (.1 + i * .115) + 24 * k), 240 * s, 96 * s); c.globalAlpha = 1;}
}
// Sky, castle, hills and trees, with the meadow starting at `ground`. v = {W, H, k, t, quiet, ground, scroll, trees, castle}
export function drawFarm(c, art, v) {
  const {W, H, k, t, quiet} = v, sky = art.sky, y = v.ground ?? H * .7, scroll = v.scroll || 0;
  if (v.air !== false) drawAir(c, art, v, y);
  if (v.castle !== false) farCastle(c, W * (v.castleAt ?? .2) - scroll * .03, y - 52 * k, .85 * k, sky);
  hill(c, W, y - 4 * k, scroll * .16, 74 * k, 700 * k, sky.far, k);
  hill(c, W, y + 2 * k, scroll * .32, 34 * k, 460 * k, sky.near, k);
  // Small far-off trees on the nearer hill.
  for (let i = 0; i < 9; i++) {const span = W + 90 * k, tx = wrap(i * span / 9 + (i * 53 % 40) * k - scroll * .3, span) - 45 * k, ty = y - (17 + (i * 29) % 9) * k, s = (8 + i % 3 * 2.5) * k, hue = LEAVES[HUES[i % 7]]; c.fillStyle = '#6a4232'; c.fillRect(tx - 1.4 * k, ty - 2, 2.8 * k, 16 * k); ell(c, tx, ty - s * .7, s, s * 1.1); c.fillStyle = vertical(c, ty - s * 1.8, ty + s * .4, [hue[0], hue[1], hue[2]]); c.fill();}
  c.fillStyle = vertical(c, y - 2 * k, H, sky.grass); c.fillRect(-20, y - 2 * k, W + 40, H - y + 30);
  const n = v.trees ?? 5, span = W + 220 * k; for (let i = 0; i < n; i++) {const s = (.78 + (i * 37 % 10) / 22) * k; autumnTree(c, art, wrap(i * span / Math.max(n, 1) + i * 47 * k + 30 * k - scroll * .5, span) - 110 * k, y + 2 * k, s, i % 3, HUES[(i * 3 + 1) % 7], quiet ? 0 : Math.sin(t * .9 + i * 1.7) * .014);}
  // Tufts and little flowers in the meadow.
  if (v.tufts !== false) for (let i = 0; i < 26; i++) {const dy = ((i * .618) % 1) ** 1.3, fx = wrap(i * 83.7 * k - scroll * (.6 + dy * .4), W + 40 * k) - 20 * k, fy = lerp(y + 10 * k, H - 4 * k, dy); if (i % 3) {c.strokeStyle = sky.grass[0]; c.lineWidth = 2 * k; c.lineCap = 'round'; for (const a of [-3, 0, 3]) {c.beginPath(); c.moveTo(fx + a * .5 * k, fy); c.lineTo(fx + a * 1.6 * k, fy - (6 - Math.abs(a)) * k); c.stroke();}} else {c.fillStyle = ['#fff4da', '#ffb84a', '#f07a5a'][i % 9 / 3 | 0]; for (let p = 0; p < 5; p++) {const a = p / 5 * TAU; ell(c, fx + Math.cos(a) * 2.6 * k, fy + Math.sin(a) * 2.2 * k, 2 * k, 1.8 * k); c.fill();}}}
}
export function farCastle(c, x, y, k, sky) {
  const [light, dark] = sky.far; c.save(); c.globalAlpha = .85; c.fillStyle = dark;
  for (const [dx, w, h] of [[-34, 15, 50], [-16, 13, 66], [0, 22, 58], [18, 14, 74], [35, 13, 46]]) {c.fillRect(x + (dx - w / 2) * k, y - h * k, w * k, (h + 40) * k); poly(c, [[x + (dx - w / 2 - 2) * k, y - h * k], [x + dx * k, y - (h + 19) * k], [x + (dx + w / 2 + 2) * k, y - h * k]]); c.fill();}
  c.fillStyle = light; for (const [dx, h] of [[-16, 50], [0, 40], [18, 56]]) c.fillRect(x + (dx - 1.6) * k, y - h * k, 3.2 * k, 7 * k); line(c, x + 18 * k, y - 92 * k, x + 18 * k, y - 104 * k, 1.4 * k, dark); poly(c, [[x + 18 * k, y - 104 * k], [x + 28 * k, y - 101 * k], [x + 18 * k, y - 98 * k]]); c.fillStyle = '#ffd044'; c.fill(); c.restore();
}
export function drawPath(c, art, {W, k, scroll = 0}, a, b) {
  c.beginPath(); c.moveTo(-6, a); for (let x = -6; x <= W + 12; x += 12) c.lineTo(x, a + Math.sin((x + scroll) / (37 * k)) * 2.2 * k); for (let x = W + 12; x >= -6; x -= 12) c.lineTo(x, b + Math.sin((x + scroll) / (29 * k) + 2) * 2.6 * k); c.closePath(); paint(c, vertical(c, a, b, art.sky.path), 1.8 * k, art.sky.grass[2]);
  c.fillStyle = 'rgba(90,55,25,.26)'; const span = W + 60 * k; for (let i = 0; i < 14; i++) {const x = wrap(i * 97.3 * k - scroll, span) - 30 * k; ell(c, x, lerp(a + 6 * k, b - 6 * k, (i * .618) % 1), (4 + i % 4 * 2) * k, 2 * k); c.fill();}
}
// Leaves on the wind.
export function driftLeaves(c, {W, H, k, t, quiet}, n = 9, scroll = 0) {
  if (quiet) return; for (let i = 0; i < n; i++) {const speed = 26 + i * 37 % 30, x = W + 30 * k - wrap(t * speed * k + i * 211 * k + scroll, W + 60 * k), y = wrap(i * 97 * k + t * (13 + i % 4 * 5) * k + Math.sin(t * 1.4 + i) * 16 * k, H * .95), hue = LEAVES[HUES[i % 7]]; c.save(); c.translate(x, y); c.rotate(t * (1 + i % 3 * .4) + i); c.scale(1, .35 + .65 * Math.abs(Math.sin(t * 2 + i))); leafShape(c, 6.5 * k); paint(c, hue[1], 1.1 * k, hue[2]); c.restore();}
}
function leafShape(c, q) {c.beginPath(); c.moveTo(-q, 0); c.quadraticCurveTo(-q * .2, -q * .9, q, 0); c.quadraticCurveTo(-q * .2, q * .9, -q, 0); c.closePath();}

// ---------- Rain ----------
// Rain clouds that come down over the scene, for Trot and Downpour. `u` is 0 to 1.
export function drawRain(c, {W, H, k, t, quiet}, u) {
  if (u <= .02) return; const low = lerp(-80, 26, clamp(u * 1.15)) * k, a = clamp(u * 3); c.save(); c.globalAlpha = a * .24 * u; c.fillStyle = '#1b2550'; c.fillRect(0, 0, W, H);
  c.globalAlpha = a; const n = Math.ceil(W / (58 * k)) + 2; for (const [color, dy, q] of [['#3d4672', 0, 1.06], ['#5d6896', -9, 1], ['#7d89b6', -20, .86]]) {c.fillStyle = color; for (let i = 0; i < n; i++) {const x = (i - .5) * 58 * k + (quiet ? 0 : Math.sin(t * .5 + i) * 9 * k); ell(c, x, low + dy * k + Math.sin(i * 2.4) * 9 * k, 43 * k * q, 31 * k * q); c.fill();}} c.fillRect(0, -60 * k, W, low + 42 * k);
  if (u > .45) {c.strokeStyle = '#cfe4ff'; c.lineWidth = 1.7 * k; c.lineCap = 'round'; const drops = Math.round((u - .45) * 90); for (let i = 0; i < drops; i++) {const x = (i * 61.8 % 100) / 100 * W, y = low + wrap(i * 77 * k + (quiet ? 0 : t * 520 * k), H - low); c.globalAlpha = .5; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 3 * k, y + 12 * k); c.stroke();}} c.restore();
}

// ---------- Clues on the ground ----------
export function pawprint(c, x, y, q, a = 0, color = '#7a4a2f') {c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = color; ell(c, 0, q * .22, q * .42, q * .34); c.fill(); for (const [dx, dy] of [[-.42, -.18], [-.15, -.44], [.15, -.44], [.42, -.18]]) {ell(c, dx * q, dy * q, q * .14, q * .19, dx * .5); c.fill();} c.restore();}

// ---------- Eggs ----------
// An egg, s tall. `crack` from 0 to 1 draws the split, and `wob` rocks it.
export function egg(c, x, y, s, crack = 0, wob = 0) {
  c.save(); c.translate(x, y); c.rotate(wob); const w = Math.max(1, s * .04); c.beginPath(); c.moveTo(0, -s); c.bezierCurveTo(s * .3, -s, s * .42, -s * .5, s * .38, -s * .28); c.bezierCurveTo(s * .34, 0, -s * .34, 0, -s * .38, -s * .28); c.bezierCurveTo(-s * .42, -s * .5, -s * .3, -s, 0, -s); c.closePath(); const g = c.createRadialGradient(-s * .12, -s * .66, s * .05, 0, -s * .4, s * .6); g.addColorStop(0, '#fffdf0'); g.addColorStop(.6, '#ffedb4'); g.addColorStop(1, '#e0b25a'); paint(c, g, w);
  for (const [a, b] of [[-.12, -.3], [.14, -.46], [.04, -.18], [-.18, -.56]]) {ell(c, a * s, b * s, s * .03, s * .03); c.fillStyle = '#d9a03f'; c.fill();}
  if (crack > 0) {c.beginPath(); c.moveTo(-s * .36, -s * .44); const n = Math.ceil(crack * 7); for (let i = 1; i <= n; i++) c.lineTo(-s * .36 + i * s * .103, -s * (i % 2 ? .56 : .42)); c.lineWidth = w * 1.1; c.strokeStyle = '#6a3f22'; c.stroke();} c.restore();
}
// A straw nest with its middle at (x, y), w wide.
export function nest(c, x, y, w, front = false) {
  const r = seeded(9), h = w * .26; if (!front) {ell(c, x, y - h * .5, w * .46, h * .4); paint(c, '#8a5a24', w * .012);} else {c.beginPath(); c.moveTo(x - w * .5, y - h * .55); c.quadraticCurveTo(x, y - h * .05, x + w * .5, y - h * .55); c.quadraticCurveTo(x + w * .42, y + h * .52, x, y + h * .52); c.quadraticCurveTo(x - w * .42, y + h * .52, x - w * .5, y - h * .55); c.closePath(); paint(c, vertical(c, y - h * .5, y + h * .5, ['#f3cf6a', '#c08a34']), w * .014);
    for (let i = 0; i < 46; i++) {const u = r() * 2 - 1, v = r(), px = x + u * w * .44, py = y - h * .3 + v * h * .72 * (1 - u * u * .7) + h * .2 * (1 - u * u); line(c, px - w * .05, py + (r() - .5) * h * .22, px + w * .05, py + (r() - .5) * h * .22, w * .01, ['#ffe79a', '#e0ab4a', '#9a6a26'][i % 3]);}}
}

// ---------- The clues ----------
export const CLUES = {
  blanket:{name:'A red blanket', where:'the fair', color:'#ee4f63'}, corn:{name:'A sack of corn', where:'the mill', color:'#ffc23a'},
  straw:{name:'A bundle of straw', where:'the beanstalk', color:'#e8b04a'}, lantern:{name:'A warm lantern', where:'the river', color:'#ff9a4a'}
};
// One clue, about q across, with its middle at (x, y). `empty` draws the space it will fill.
export function clue(c, kind, x, y, q, a = 0, empty = false) {
  c.save(); c.translate(x, y); c.rotate(a); c.lineJoin = c.lineCap = 'round'; const w = Math.max(1.1, q * .05), s = q * .5;
  if (empty) {c.globalAlpha *= .8; rr(c, -s, -s, q, q, q * .18); c.fillStyle = '#3a2540aa'; c.fill(); c.setLineDash([q * .13, q * .1]); c.lineWidth = w; c.strokeStyle = '#ffe2a8'; c.stroke(); c.setLineDash([]); text(c, '?', 0, 1, q * .6, '#ffe2a8', null); c.restore(); return;}
  const art = painting('goose/' + kind + '.png');
  if (art) {
    if (kind === 'lantern') glow(c, 0, 0, q, '#ffb84a', .85);
    if (kind === 'blanket') {
      rr(c, -s, -s * .7, q, q * .7, s * .26); paint(c, '#f9bb76', w);
      c.clip(); c.drawImage(art, -s, -s * .71, q, q * .72);
      line(c, -s, -s * .27, s, -s * .27, w, '#f9bb76');
    } else {
      const width = kind === 'lantern' ? q * .69 : q;
      c.drawImage(art, -width / 2, -s, width, q);
    }
    c.restore(); return;
  }
  if (kind === 'blanket') {
    rr(c, -s * .95, -s * .5, s * 1.9, s * 1.15, s * .24); paint(c, vertical(c, -s * .5, s * .65, ['#ff6a78', '#c22843']), w); c.save(); rr(c, -s * .95, -s * .5, s * 1.9, s * 1.15, s * .24); c.clip(); c.lineWidth = s * .13; for (const u of [-.55, 0, .55]) {c.strokeStyle = '#ffd9a0aa'; c.beginPath(); c.moveTo(u * s, -s); c.lineTo(u * s, s); c.stroke();} for (const v of [-.18, .3]) {c.strokeStyle = '#7a1730aa'; c.beginPath(); c.moveTo(-s, v * s); c.lineTo(s, v * s); c.stroke();} c.restore(); rr(c, -s * .95, -s * .78, s * 1.9, s * .42, s * .2); paint(c, '#ff8a94', w); for (let i = 0; i < 7; i++) line(c, (-.8 + i * .27) * s, s * .66, (-.8 + i * .27) * s, s * .84, w * 1.3, '#ffd9a0');
  } else if (kind === 'corn') {
    c.beginPath(); c.moveTo(-s * .5, -s * .42); c.bezierCurveTo(-s * 1.02, s * .1, -s * .9, s * .92, 0, s * .92); c.bezierCurveTo(s * .9, s * .92, s * 1.02, s * .1, s * .5, -s * .42); c.closePath(); for (const [dx, tilt] of [[-.28, -.3], [.02, 0], [.32, .32]]) {c.save(); c.translate(dx * s, -s * .45); c.rotate(tilt); ell(c, 0, -s * .16, s * .19, s * .4); paint(c, '#ffd23f', w); c.fillStyle = '#e09a1f'; for (let n = 0; n < 8; n++) {ell(c, (n % 2 ? .07 : -.07) * s, -s * (.42 - (n >> 1) * .13), s * .045, s * .045); c.fill();} poly(c, [[-s * .2, s * .1], [-s * .12, -s * .22], [0, s * .12]]); paint(c, '#7fb04a', w * .8); c.restore();}
    c.beginPath(); c.moveTo(-s * .5, -s * .3); c.bezierCurveTo(-s * 1.02, s * .1, -s * .9, s * .92, 0, s * .92); c.bezierCurveTo(s * .9, s * .92, s * 1.02, s * .1, s * .5, -s * .3); c.closePath(); paint(c, vertical(c, -s * .4, s, ['#e6c48e', '#a8763f']), w); line(c, -s * .56, -s * .2, s * .56, -s * .2, w * 2.4, '#7a4a2f'); crown(c, 0, s * .34, s * .56, '#c81e3c', w * .8);
  } else if (kind === 'straw') {
    const r = seeded(4); for (let i = 0; i < 26; i++) {const u = (r() - .5) * 1.7, v = (r() - .5) * .3; line(c, u * s * .52, s * .05, (u * 1.12 + v) * s, -s * (.8 + r() * .16), w * 1.2, ['#ffe79a', '#f0c050', '#c08a34'][i % 3]); line(c, u * s * .52, s * .05, (u * 1.12 + v) * s, s * (.76 + r() * .16), w * 1.2, ['#f6d270', '#dba63c', '#a87428'][i % 3]);} rr(c, -s * .6, -s * .15, s * 1.2, s * .36, s * .14); paint(c, '#c81e3c', w); line(c, s * .1, s * .06, s * .5, s * .5, w * 2.6, INK); line(c, s * .1, s * .06, s * .5, s * .5, w * 1.5, '#c81e3c');
  } else {
    glow(c, 0, s * .1, q * 1.15, '#ffb84a', .9); c.beginPath(); c.arc(0, -s * .62, s * .34, Math.PI, 0); c.lineWidth = w * 1.8; c.strokeStyle = INK; c.stroke(); c.lineWidth = w * .8; c.strokeStyle = '#d9a24a'; c.stroke(); poly(c, [[-s * .3, -s * .6], [s * .3, -s * .6], [s * .5, -s * .3], [-s * .5, -s * .3]]); paint(c, '#b0702c', w); rr(c, -s * .46, -s * .32, s * .92, s * 1.02, s * .12); paint(c, vertical(c, -s * .3, s * .7, ['#fff3b0', '#ffb43a']), w); c.beginPath(); c.moveTo(0, s * .5); c.bezierCurveTo(-s * .3, s * .3, -s * .14, s * .04, 0, -s * .16); c.bezierCurveTo(s * .14, s * .04, s * .3, s * .3, 0, s * .5); c.closePath(); c.fillStyle = '#ff7a2a'; c.fill(); for (const u of [-.18, .18]) line(c, u * s, -s * .3, u * s, s * .7, w * .7, '#8a5220'); rr(c, -s * .56, s * .66, s * 1.12, s * .24, s * .08); paint(c, '#b0702c', w);
  }
  c.restore();
}
export function acorn(c, x, y, s, a = 0) {c.save(); c.translate(x, y); c.rotate(a); const w = Math.max(1, s * .07); c.beginPath(); c.moveTo(-s * .32, -s * .5); c.bezierCurveTo(-s * .4, -s * .1, -s * .12, 0, 0, s * .06); c.bezierCurveTo(s * .12, 0, s * .4, -s * .1, s * .32, -s * .5); c.closePath(); paint(c, vertical(c, -s * .5, 0, ['#e6a552', '#a8662a']), w); c.beginPath(); c.arc(0, -s * .5, s * .4, Math.PI, 0); c.closePath(); paint(c, '#7a4a2f', w); line(c, 0, -s * .88, s * .06, -s * 1.04, w * 1.6, '#7a4a2f'); c.restore();}
// Acorns left behind in a neat little pile, as if to pay.
export function acorns(c, x, y, s) {
  const pile = painting('goose/acorns.png');
  if (pile) {c.drawImage(pile, x - s, y - s, 2 * s, s * 1.6); return;}
  for (const [dx, dy, a] of [[-.55, 0, -.2], [.55, 0, .2], [0, 0, 0], [-.28, -.62, .1], [.28, -.62, -.1], [0, -1.2, 0]]) acorn(c, x + dx * s, y + dy * s, s * .8, a);}

// ---------- Things to count ----------
// A basket of 1, 10, 100 or 1,000 apples with its foot at (x, y). `s` is the size of a basket of ten.
export function apple(c, x, y, q, color = '#e2373f') {const w = Math.max(1, q * .11); c.beginPath(); c.moveTo(x, y - q * .62); c.bezierCurveTo(x + q * .7, y - q * 1.05, x + q * 1.05, y + q * .1, x + q * .4, y + q * .72); c.quadraticCurveTo(x, y + q * .92, x - q * .4, y + q * .72); c.bezierCurveTo(x - q * 1.05, y + q * .1, x - q * .7, y - q * 1.05, x, y - q * .62); c.closePath(); paint(c, color, w); ell(c, x - q * .36, y - q * .24, q * .14, q * .22, .5); c.fillStyle = '#ffffff90'; c.fill(); line(c, x, y - q * .6, x + q * .1, y - q * 1.05, w * 1.4, '#6a3f22'); c.save(); c.translate(x + q * .12, y - q * .85); c.rotate(-.5); leafShape(c, q * .34); paint(c, '#6fae4a', w * .7); c.restore();}
const TAG = {1:'#e2373f', 10:'#3f8fe0', 100:'#8a5ad6', 1000:'#e08a24'};
export function basket(c, kind, x, y, s, {tag = true} = {}) {
  const w = Math.max(1.1, s * .045); c.save(); c.lineJoin = c.lineCap = 'round';
  if (kind === 1) apple(c, x, y - s * .3, s * .3);
  else if (kind === 10) {for (const [dx, dy] of [[-.3, -.62], [.3, -.62], [0, -.78], [-.15, -.56], [.16, -.56]]) apple(c, x + dx * s, y + dy * s, s * .2, dx > .2 ? '#f0a030' : '#e2373f'); poly(c, [[x - s * .56, y - s * .5], [x + s * .56, y - s * .5], [x + s * .42, y], [x - s * .42, y]]); paint(c, vertical(c, y - s * .5, y, ['#e8b566', '#a8703a']), w); c.save(); poly(c, [[x - s * .56, y - s * .5], [x + s * .56, y - s * .5], [x + s * .42, y], [x - s * .42, y]]); c.clip(); c.strokeStyle = '#7a4a2f88'; c.lineWidth = w * .8; for (let i = -4; i < 5; i++) {c.beginPath(); c.moveTo(x + i * s * .15, y - s * .5); c.lineTo(x + i * s * .12, y); c.stroke();} for (const v of [.18, .34]) {c.beginPath(); c.moveTo(x - s * .6, y - s * v); c.lineTo(x + s * .6, y - s * v); c.stroke();} c.restore(); rr(c, x - s * .6, y - s * .58, s * 1.2, s * .14, s * .06); paint(c, '#c98a4a', w);}
  else {const big = kind === 1000, u = s * (big ? 1.5 : 1.16), h = u * .86, rows = big ? 3 : 2; for (let i = 0; i < 5; i++) apple(c, x + (i - 2) * u * .19, y - h - u * .02 - (i % 2) * u * .06, u * .13, i % 3 === 1 ? '#f0a030' : i % 3 === 2 ? '#8fc04a' : '#e2373f'); rr(c, x - u * .52, y - h, u * 1.04, h, u * .05); paint(c, big ? '#a86a34' : '#c9904f', w); for (let i = 0; i < rows; i++) {rr(c, x - u * .52, y - h + i * h / rows, u * 1.04, h / rows - u * .03, u * .04); paint(c, vertical(c, y - h, y, big ? ['#d99a4e', '#8a5228'] : ['#f0c88a', '#b98148']), w * .9);} for (const side of [-1, 1]) {rr(c, x + side * u * .43 - u * .06, y - h, u * .12, h, u * .03); paint(c, big ? '#ffd044' : '#a06a36', w * .8);}}
  if (tag && kind > 1) {const u = kind === 10 ? s * .27 : kind === 100 ? s * .56 : s * .72, tw = s * (kind === 10 ? .62 : kind === 100 ? .82 : 1.16); rr(c, x - tw / 2, y - u - s * .17, tw, s * .37, s * .1); paint(c, TAG[kind], w); text(c, kind === 1000 ? '1,000' : String(kind), x, y - u + s * .02, s * .36, '#fff', null);} c.restore();
}
export const tagColor = kind => TAG[kind];

// ---------- Clocks ----------
// A clock face with its middle at (x, y). Times are minutes after 12:00. o = {rim, hot (0 to 1), plain, numbers: false for ticks only}
export function clock(c, x, y, q, time, {rim = ['#ffe39a', '#c5852f'], hot = 0, wrong = 0} = {}) {
  c.save(); c.translate(x, y); c.lineCap = 'round'; if (hot) glow(c, 0, 0, q * 1.9, '#ffe27a', hot); ell(c, 0, 0, q * 1.1, q * 1.1); paint(c, vertical(c, -q, q, rim), Math.max(1.6, q * .05)); ell(c, 0, 0, q * .95, q * .95); paint(c, wrong ? '#ffe0da' : '#fffaf0', Math.max(1.2, q * .035));
  for (let i = 0; i < 60; i++) {const a = i / 60 * TAU, five = i % 5 === 0; if (!five && q < 34) continue; c.beginPath(); c.moveTo(Math.sin(a) * q * .93, -Math.cos(a) * q * .93); c.lineTo(Math.sin(a) * q * (five ? .84 : .89), -Math.cos(a) * q * (five ? .84 : .89)); c.lineWidth = Math.max(.8, q * (five ? .035 : .014)); c.strokeStyle = '#3a2a55'; c.stroke();}
  for (let i = 1; i <= 12; i++) {const a = i / 12 * TAU; text(c, String(i), Math.sin(a) * q * .7, -Math.cos(a) * q * .7 + q * .02, q * .27, '#2b2145', null);}
  const m = time % 60 / 60 * TAU, h = (time % 720) / 720 * TAU; for (const [a, len, width, color] of [[h, .46, .13, '#c81e3c'], [m, .74, .075, '#2f5fd6']]) {c.save(); c.rotate(a); for (const [grow, hue] of [[q * .045, '#fff'], [0, color]]) {c.beginPath(); c.moveTo(0, q * .1); c.lineTo(0, -q * len); c.lineWidth = q * width + grow * 2; c.strokeStyle = hue; c.stroke();} c.restore();}
  ell(c, 0, 0, q * .09, q * .09); paint(c, '#ffd044', Math.max(1, q * .03)); c.restore();
}
// A bit of number line with ticks and labels. L = {lo, hi}, marks = [{n, color, big}], from (x, y) and w wide.
export function lineAt(L, x, w, n) {return x + (n - L.lo) / (L.hi - L.lo) * w;}

// ---------- Buildings for the map, the story and the chase ----------
export function barn(c, x, y, s, {lit = 0, open = 0, t = 0, quiet = false} = {}) {
  const w = Math.max(1.2, s * .02); c.save(); c.translate(x, y); c.lineJoin = 'round'; if (lit) glow(c, 0, -s * .5, s * 1.3, '#ffb84a', lit * .8);
  poly(c, [[-s * .6, 0], [-s * .6, -s * .56], [0, -s * 1.02], [s * .6, -s * .56], [s * .6, 0]]); paint(c, vertical(c, -s, 0, ['#d9573f', '#9c2f3a']), w); c.strokeStyle = '#7a203055'; c.lineWidth = w * .8; for (let i = -5; i < 6; i++) {c.beginPath(); c.moveTo(i * s * .1, 0); c.lineTo(i * s * .1, -s * (.96 - Math.abs(i) * .078)); c.stroke();}
  for (const side of [-1, 1]) {poly(c, [[0, -s * 1.12], [side * s * .72, -s * .56], [side * s * .68, -s * .46], [0, -s * .99]]); paint(c, vertical(c, -s * 1.1, -s * .5, ['#7d6a86', '#4d4060']), w);}
  ell(c, 0, -s * .7, s * .13, s * .13); paint(c, lit ? '#ffd97a' : '#3a2540', w); line(c, -s * .13, -s * .7, s * .13, -s * .7, w * 1.6, '#fff3e0'); line(c, 0, -s * .83, 0, -s * .57, w * 1.6, '#fff3e0');
  rr(c, -s * .3, -s * .46, s * .6, s * .46, s * .02); paint(c, lit ? vertical(c, -s * .46, 0, ['#fff0b0', '#ffb43a']) : '#2a1830', w); const d = s * .3 * (1 - open * .82); for (const side of [-1, 1]) {const x0 = side < 0 ? -s * .3 : s * .3 - d; c.save(); c.beginPath(); c.rect(x0, -s * .46, d, s * .46); c.clip(); c.fillStyle = '#b8402f'; c.fillRect(x0, -s * .46, d, s * .46); line(c, x0, -s * .46, x0 + d, 0, w * 2.4, '#fff3e0'); line(c, x0 + d, -s * .46, x0, 0, w * 2.4, '#fff3e0'); c.restore(); c.strokeStyle = '#fff3e0'; c.lineWidth = w * 1.8; c.strokeRect(x0, -s * .46, d, s * .46); c.strokeStyle = INK; c.lineWidth = w * .8; c.strokeRect(x0 - w, -s * .46 - w, d + w * 2, s * .46 + w);}
  c.restore();
}
export function windmill(c, x, y, s, turn, {lit = 0} = {}) {
  const w = Math.max(1.2, s * .017); c.save(); c.translate(x, y); c.lineJoin = 'round'; poly(c, [[-s * .3, 0], [-s * .19, -s * .78], [s * .19, -s * .78], [s * .3, 0]]); paint(c, vertical(c, -s * .8, 0, ['#fff3dc', '#e6cba0', '#b9946c']), w); for (const [dx, dy] of [[-.12, -.2], [.1, -.36], [-.08, -.56], [.14, -.12]]) {c.fillStyle = '#b9946c70'; c.fillRect(dx * s, dy * s, s * .07, s * .03);}
  c.beginPath(); c.moveTo(-s * .24, -s * .77); c.quadraticCurveTo(-s * .18, -s * 1.06, 0, -s * 1.1); c.quadraticCurveTo(s * .18, -s * 1.06, s * .24, -s * .77); c.closePath(); paint(c, vertical(c, -s * 1.1, -s * .77, ['#ef6f4a', '#a8343a']), w); c.beginPath(); c.moveTo(-s * .09, 0); c.lineTo(-s * .09, -s * .17); c.arc(0, -s * .17, s * .09, Math.PI, 0); c.lineTo(s * .09, 0); c.closePath(); paint(c, '#7a4a2b', w); rr(c, -s * .06, -s * .5, s * .12, s * .13, s * .02); paint(c, lit ? '#ffe08a' : '#4a5a94', w);
  c.translate(0, -s * .82); c.rotate(turn); for (let i = 0; i < 4; i++) {c.rotate(TAU / 4); line(c, 0, 0, 0, -s * .62, w * 2.6, INK); line(c, 0, 0, 0, -s * .62, w * 1.4, '#8a5a34'); rr(c, s * .01, -s * .62, s * .16, s * .46, s * .015); paint(c, '#fffaf0', w); c.strokeStyle = '#b9946c'; c.lineWidth = w * .7; for (let n = 1; n < 5; n++) {c.beginPath(); c.moveTo(s * .01, -s * (.16 + n * .092)); c.lineTo(s * .17, -s * (.16 + n * .092)); c.stroke();}} ell(c, 0, 0, s * .05, s * .05); paint(c, '#ffd044', w); c.restore();
}
// Marigold's cottage, s tall with its front step at (x, y). `open` swings the round door, and `lit` puts the lamps on inside.
export function cottage(c, x, y, s, {open = 1, lit = 0, t = 0, quiet = false} = {}) {
  const w = Math.max(1.2, s * .014), flower = (a, b, q, hue = '#ff9a2e') => {for (let i = 0; i < 6; i++) {ell(c, a + Math.cos(i * TAU / 6) * q * .55, b + Math.sin(i * TAU / 6) * q * .55, q * .42, q * .42); c.fillStyle = hue; c.fill();} ell(c, a, b, q * .36, q * .36); c.fillStyle = '#c2461f'; c.fill();}; c.save(); c.translate(x, y); c.lineJoin = c.lineCap = 'round';
  // Smoke, chimney, walls and timbers.
  if (lit && !quiet) for (let i = 0; i < 3; i++) {const u = (t * .22 + i / 3) % 1; c.globalAlpha = .5 * Math.sin(u * Math.PI); ell(c, s * (.31 + Math.sin(u * 5) * .03), -s * (1.02 + u * .3), s * (.03 + u * .05), s * (.03 + u * .05)); c.fillStyle = '#fff'; c.fill(); c.globalAlpha = 1;}
  rr(c, s * .24, -s * 1, s * .14, s * .36, s * .02); paint(c, vertical(c, -s, -s * .7, ['#c98a72', '#8f5548']), w); rr(c, s * .22, -s * 1.03, s * .18, s * .06, s * .015); paint(c, '#a8685a', w);
  rr(c, -s * .5, -s * .54, s, s * .54, s * .03); paint(c, vertical(c, -s * .54, 0, ['#bfe0ee', '#8fc0da', '#6a9cbe']), w); for (const [a, b, d, e] of [[-.5, -.02, -.5, -.5], [.5, -.02, .5, -.5], [-.17, -.02, -.17, -.5], [.17, -.02, .17, -.5]]) {line(c, a * s, b * s, d * s, e * s, s * .036 + w * 2, INK); line(c, a * s, b * s, d * s, e * s, s * .036, '#a8703e');} c.fillStyle = '#8b7a86'; for (let i = 0; i < 12; i++) {if (i > 3 && i < 8) continue; rr(c, -s * .5 + i * s * .0835, -s * .07, s * .078, s * .07, s * .02); paint(c, i % 2 ? '#b0a4ae' : '#978a97', w * .8);}
  // A thatched roof with a wavy edge.
  c.beginPath(); c.moveTo(-s * .64, -s * .44); c.quadraticCurveTo(-s * .42, -s * .6, -s * .3, -s * .82); c.quadraticCurveTo(-s * .2, -s * .97, 0, -s * .97); c.quadraticCurveTo(s * .2, -s * .97, s * .3, -s * .82); c.quadraticCurveTo(s * .42, -s * .6, s * .64, -s * .44); for (let i = 0; i < 8; i++) c.quadraticCurveTo(s * (.56 - i * .16), -s * (i % 2 ? .4 : .39), s * (.48 - i * .16), -s * (i === 7 ? .44 : .46)); c.closePath(); paint(c, vertical(c, -s * .97, -s * .4, ['#ffd98a', '#e0a24a', '#a86a2e']), w * 1.1);
  c.save(); c.clip(); for (let i = 0; i < 44; i++) {const u = (i * 37 % 44) / 43 * 2 - 1, v = (i * 17 % 44) / 43, a = u * s * (.16 + v * .46), b = -s * (.92 - v * .46); line(c, a, b, a + u * s * .05, b + s * .085, w * .9, i % 3 ? '#a8702c90' : '#fff0b0a0');} c.restore(); c.beginPath(); c.moveTo(-s * .33, -s * .76); c.quadraticCurveTo(0, -s * .68, s * .33, -s * .76); c.lineWidth = w * 1.4; c.strokeStyle = '#8a5424'; c.stroke();
  // Two windows with boxes of marigolds.
  for (const side of [-1, 1]) {const a = side * s * .335; rr(c, a - s * .085, -s * .36, s * .17, s * .17, s * .02); paint(c, lit ? vertical(c, -s * .36, -s * .19, ['#fff3b8', '#ffb84a']) : vertical(c, -s * .36, -s * .19, ['#4a6a94', '#2c3f68']), w * 1.2); line(c, a, -s * .36, a, -s * .19, w * 1.3, '#fff4da'); line(c, a - s * .085, -s * .275, a + s * .085, -s * .275, w * 1.3, '#fff4da'); rr(c, a - s * .1, -s * .19, s * .2, s * .055, s * .012); paint(c, '#a85a34', w); for (let i = -2; i <= 2; i++) flower(a + i * s * .042, -s * (.205 + (i % 2 ? .012 : 0)), s * .026, i % 2 ? '#ffd044' : '#ff9a2e');}
  // The round-topped door, a warm hall behind it, and the sign over it.
  const arch = q => {c.beginPath(); c.moveTo(-q, 0); c.lineTo(-q, -s * .25); c.arc(0, -s * .25, q, Math.PI, 0); c.lineTo(q, 0); c.closePath();}; arch(s * .145); paint(c, '#fff4da', w); arch(s * .115); paint(c, lit ? vertical(c, -s * .37, 0, ['#ffe9a0', '#f0a040']) : vertical(c, -s * .37, 0, ['#4a3048', '#2a1a30']), w); c.save(); arch(s * .115); c.clip(); c.fillStyle = lit ? '#c9743a' : '#3a2438'; c.fillRect(-s * .12, -s * .06, s * .24, s * .06); c.restore();
  const d = 1 - open * .62; c.save(); c.translate(-s * .115, 0); c.transform(d, -open * .12, 0, 1, 0, 0); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -s * .25); c.arc(s * .115, -s * .25, s * .115, Math.PI, 0); c.lineTo(s * .23, 0); c.closePath(); paint(c, vertical(c, -s * .36, 0, ['#ff8a5a', '#d24a3a']), w); for (const q of [.077, .153]) line(c, s * q, -s * .33, s * q, -s * .01, w * .8, '#8f2c30'); ell(c, s * .195, -s * .16, s * .013, s * .013); paint(c, '#ffd97a', w * .7); c.restore();
  rr(c, -s * .17, -s * .02, s * .34, s * .045, s * .012); paint(c, '#c9bcc4', w); rr(c, -s * .215, -s * .5, s * .43, s * .095, s * .02); paint(c, '#fff4da', w); text(c, 'MARIGOLD', 0, -s * .45, s * .073, '#a8401f', null);
  c.restore();
}
// A market stall with a striped awning, w wide with its foot at (x, y).
export function stall(c, x, y, w, h, colors = ['#e2574c', '#fff4da'], {counter = '#c98a4a', goods = null} = {}) {
  const e = Math.max(1.2, w * .014), top = y - h; for (const side of [-1, 1]) {rr(c, x + side * w * .44 - w * .025, top + h * .2, w * .05, h * .8, 2); paint(c, '#8a5a34', e);} goods?.(); rr(c, x - w * .5, y - h * .34, w, h * .34, w * .02); paint(c, vertical(c, y - h * .34, y, [counter, '#8a5a34']), e); rr(c, x - w * .53, y - h * .39, w * 1.06, h * .08, w * .02); paint(c, '#e8b974', e);
  const n = 7, q = w * 1.12 / n; for (let i = 0; i < n; i++) {const a = x - w * .56 + i * q; c.beginPath(); c.moveTo(lerp(x, a, .84), top); c.lineTo(lerp(x, a + q, .84), top); c.lineTo(a + q, top + h * .24); c.arc(a + q / 2, top + h * .24, q / 2, 0, Math.PI); c.closePath(); paint(c, colors[i % 2], e);}
}
export function bunting(c, x, y, u, v, k, t, quiet, sag = 16) {
  const at = p => [lerp(x, u, p), lerp(y, v, p) + Math.sin(p * Math.PI) * sag * k]; c.beginPath(); for (let i = 0; i <= 16; i++) c.lineTo(...at(i / 16)); c.lineWidth = 1.6 * k; c.strokeStyle = '#5a3a4a'; c.stroke(); const n = Math.max(3, Math.round(Math.hypot(u - x, v - y) / (26 * k))); for (let i = 0; i < n; i++) {const [a, b] = at((i + .5) / n), f = quiet ? 0 : Math.sin(t * 3 + i) * .16; c.save(); c.translate(a, b); c.rotate(f); poly(c, [[-7 * k, 0], [7 * k, 0], [0, 15 * k]]); paint(c, ['#e2574c', '#ffd044', '#3f8fe0', '#6fbf6a', '#b06ad6'][i % 5], 1.3 * k); c.restore();}
}
// A thick green stem that winds upward from (x, y) to `top`, swaying a little.
export function beanstalk(c, x, y, top, w, t, quiet, k) {
  const at = v => x + Math.sin(v * .017 / k + (quiet ? 0 : Math.sin(t * .6) * .1)) * w * .9, path = off => {c.beginPath(); for (let v = 0; y - v >= top - 10; v += 8 * k) c.lineTo(at(v + off) + (off ? Math.sin(v * .05 / k) * w * .55 : 0), y - v);}; c.lineCap = 'round'; path(0); c.lineWidth = w + 4 * k; c.strokeStyle = INK; c.stroke(); c.lineWidth = w; c.strokeStyle = '#4f9a3f'; c.stroke(); c.lineWidth = w * .34; c.strokeStyle = '#9bd65a'; c.stroke(); path(40 * k); c.lineWidth = w * .34 + 3 * k; c.strokeStyle = INK; c.stroke(); c.lineWidth = w * .34; c.strokeStyle = '#6fbf4a'; c.stroke(); return at;
}
export function bigLeaf(c, x, y, q, a, {hue = ['#b8e86a', '#5fae45', '#2f7a42'], edge = 2} = {}) {
  c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(q * .15, -q * .55, q * .75, -q * .6, q * 1.15, -q * .04); c.bezierCurveTo(q * .8, q * .3, q * .25, q * .34, 0, 0); c.closePath(); const g = c.createLinearGradient(0, -q * .5, 0, q * .3); hue.forEach((h, i) => g.addColorStop(i / 2, h)); paint(c, g, edge); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(q * .55, -q * .2, q * 1.08, -q * .05); c.lineWidth = edge * .9; c.strokeStyle = hue[2]; c.stroke(); for (const u of [.3, .52, .74]) {c.beginPath(); c.moveTo(q * u, -q * .14); c.lineTo(q * (u + .12), -q * .36); c.moveTo(q * u, -q * .14); c.lineTo(q * (u + .13), q * .06); c.lineWidth = edge * .6; c.stroke();} c.restore();
}

// ---------- A cropling ----------
// A Cukeskater: half cucumber, half pond skater, about q long, gliding on its reflection at (x, y). `stroke` from 0 to 1 is
// where it is in a push. Croplings are crops, so it has plain bead eyes and no expression.
export function cukeskater(c, x, y, q, stroke = 0, face = 1) {
  const w = Math.max(1, q * .028), push = Math.sin(stroke * Math.PI), high = -q * (.36 + push * .03); c.save(); c.translate(x, y); c.scale(face, 1); c.lineCap = c.lineJoin = 'round'; ell(c, 0, q * .02, q * .44, q * .05); c.fillStyle = '#0d3a5a45'; c.fill();
  const legs = [[-.3, -.62 - push * .1, -.02], [.3, .6 - push * .06, -.02], [-.16, -.34 - push * .16, .09], [.16, .33 - push * .05, .09]], leg = ([a, b, d]) => {const knee = [(a + b) * .52 * q + (b - a) * q * .12, high - q * .16]; for (const [size, color] of [[q * .05 + w * 1.6, INK], [q * .05, '#4f8f3a']]) {c.beginPath(); c.moveTo(a * q, high + q * .03); c.lineTo(...knee); c.lineTo(b * q, d * q); c.lineWidth = size; c.strokeStyle = color; c.stroke();}};
  for (const [, b, d] of legs) {ell(c, b * q, d * q, q * (.09 + push * .05), q * (.028 + push * .014)); c.lineWidth = w * 1.2; c.strokeStyle = '#ffffffcc'; c.stroke();} legs.slice(0, 2).forEach(leg);
  // Its body is a cucumber with a flower at the back.
  c.save(); c.translate(-q * .43, high); for (let i = 0; i < 5; i++) {ell(c, Math.cos(i * TAU / 5) * q * .065, Math.sin(i * TAU / 5) * q * .065, q * .052, q * .052); paint(c, '#ffd23f', w * .8);} ell(c, 0, 0, q * .036, q * .036); paint(c, '#e8922a', w * .7); c.restore();
  rr(c, -q * .4, high - q * .115, q * .84, q * .23, q * .115); paint(c, vertical(c, high - q * .115, high + q * .115, ['#8fd05a', '#4f9f3e', '#2f7036']), w * 1.2); for (const v of [-.055, .055]) for (let i = 0; i < 4; i++) line(c, (-.28 + i * .14) * q, high + v * q, (-.21 + i * .14) * q, high + v * q, w * .9, '#c4ea8a'); for (const [a, b] of [[-.24, 0], [-.08, .01], [.09, -.01]]) {ell(c, a * q, high + b * q, q * .013, q * .013); c.fillStyle = '#28602f'; c.fill();}
  for (const [a, b] of [[.27, -.03], [.36, -.035]]) {ell(c, a * q, high + b * q, q * .022, q * .026); c.fillStyle = INK; c.fill(); ell(c, a * q + q * .007, high + b * q - q * .009, q * .007, q * .007); c.fillStyle = '#fff'; c.fill();} for (const [a, b] of [[.3, .4], [.36, .52]]) {c.beginPath(); c.moveTo(a * q, high - q * .1); c.quadraticCurveTo(a * q + q * .01, high - q * .22, b * q, high - q * .25); c.lineWidth = w * 1.3; c.strokeStyle = '#2f6a34'; c.stroke(); ell(c, b * q, high - q * .25, q * .02, q * .02); paint(c, '#8fd05a', w * .7);} for (const a of [.24, .33]) line(c, q * a, high + q * .09, q * (a + .12), high + q * .16, w * 1.6, '#2f6a34'); legs.slice(2).forEach(leg); c.restore();
}
