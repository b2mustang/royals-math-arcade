// The Great Goose Chase's shared drawings: the farmland in autumn, Fennel the fox, Marigold the golden goose and her
// goslings, the clues, apples, clocks and rain. Drawn in code; Leo, Dot, Tally, the goose and the trees use the
// arcade's paintings once they load.
import {TAU, INK, clamp, lerp, surface, seeded, ell, paint, poly, line, vertical, rr, star, tally, drawDot, wrap} from './isles-art.mjs';
import {text, glow, drawParty, drawLeo} from './city-art.mjs';
import {tree, createSprites, crown, feather} from './letter-art.mjs';
import {loadPainting, painting} from './painted-art.mjs';
export {TAU, INK, clamp, lerp, surface, seeded, ell, paint, poly, line, vertical, rr, star, tally, drawDot, wrap, text, glow, drawParty, drawLeo, crown, feather, painting, loadPainting};

const GOOSE = 'architect/day/goose.png', TREE = 'architect/day/tree.png';
export const loadFolk = (...names) => Promise.all([GOOSE, TREE, ...names.map(n => 'architect/villagers/'+n+'.png')].map(loadPainting));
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

// ---------- Fennel ----------
// The fox, about s tall with feet at (x, y). o = {t, quiet, run (0 to 1), phase, face, mood: 'calm' | 'worried' | 'happy' | 'asleep', sit, carry (draws what is in the mouth), look, medal}
export function fox(c, x, y, s, {t = 0, quiet = false, run = 0, phase = 0, face = 1, mood = 'calm', sit = false, carry = null, medal = false, shadow = true, lift = 0} = {}) {
  const w = Math.max(1.2, s * .024), still = quiet ? 0 : 1, breathe = still * Math.sin(t * 2.1) * .012, hop = run * Math.abs(Math.sin(phase)) * s * .1;
  if (shadow) {ell(c, x, y, s * (sit ? .36 : .52), s * .06); c.fillStyle = 'rgba(22,16,40,.3)'; c.fill();}
  c.save(); c.translate(x, y - hop - lift); c.scale(face * s, s); c.lineJoin = c.lineCap = 'round'; const L = w / s, sock = '#4a2230', coat = c.createLinearGradient(0, -.9, 0, 0); coat.addColorStop(0, '#ffab4f'); coat.addColorStop(.55, '#ef7422'); coat.addColorStop(1, '#b9461f');
  const limb = (pts, width, color) => {for (const [q, h] of [[width + L * 2, INK], [width, color]]) {c.beginPath(); pts.forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.lineWidth = q; c.strokeStyle = h; c.stroke();}};
  // A leg swings from its hip, bends at the knee and ends in a dark sock.
  const leg = (hx, hy, off, back, far) => {
    const a = phase + off, swing = run * Math.sin(a) * .95 + (back ? .1 : -.04) * (1 - run), up = run * Math.max(0, Math.cos(a)), kx = hx + Math.sin(swing) * .19, ky = hy + Math.cos(swing) * .19, bend = swing + (back ? -1 : 1) * (run * (.35 + up * .9)) - (back ? .1 : -.04) * (1 - run), fx = kx + Math.sin(bend) * .2, fy = Math.min(0, ky + Math.cos(bend) * .2); limb([[hx, hy], [kx, ky]], back ? .13 : .105, far ? '#b9461f' : '#ef7422'); limb([[kx, ky], [fx, fy], [fx + .045, fy]], .07, far ? '#331623' : sock);
  };
  const tail = (bx, by, len, up, sway) => {
    const mid = [bx - len * .5, by - up * .1 + sway * .5], tip = [bx - len, by - up + sway]; const shape = () => {c.beginPath(); c.moveTo(bx + .04, by - .05); c.bezierCurveTo(bx - len * .25, by - .22 - up * .2, mid[0] - len * .15, mid[1] - .24, tip[0], tip[1]); c.bezierCurveTo(mid[0] - len * .18, mid[1] + .2, bx - len * .2, by + .16, bx + .04, by + .06); c.closePath();};
    shape(); paint(c, coat, L); c.save(); shape(); c.clip(); ell(c, tip[0] + .02, tip[1] + .02, .2, .24); c.fillStyle = '#fff3e0'; c.fill(); c.restore(); shape(); c.lineWidth = L; c.strokeStyle = INK; c.stroke();
  };
  const wag = still * Math.sin(t * (mood === 'happy' ? 8 : 2.2)) * (mood === 'happy' ? .09 : .035);
  let hx = .43, hy = -.67;
  if (sit) {
    tail(-.12, -.1, .52, .3, wag); c.beginPath(); c.moveTo(-.25, -.02); c.bezierCurveTo(-.34, -.42, -.08, -.66, .1, -.64); c.bezierCurveTo(.26, -.58, .2, -.2, .22, -.02); c.closePath(); paint(c, coat, L); c.beginPath(); c.moveTo(.1, -.6); c.bezierCurveTo(.26, -.5, .2, -.2, .15, -.06); c.bezierCurveTo(.02, -.2, .02, -.44, .1, -.6); c.closePath(); c.fillStyle = '#fff3e0'; c.fill(); limb([[.13, -.3], [.17, -.03], [.23, -.03]], .075, sock); ell(c, -.12, -.07, .17, .1); paint(c, '#ef7422', L); limb([[-.04, -.025], [.05, -.025]], .06, sock); hx = .14; hy = -.8 - breathe;
  } else {
    const lean = run * Math.sin(phase * 2) * .05; c.save(); c.rotate(lean); tail(-.34, -.44, .62, .1 + run * .06, wag + run * Math.sin(phase * 2 - 1) * .08); leg(-.25, -.36, 2.6, true, true); leg(.26, -.35, .7, false, true);
    c.beginPath(); c.moveTo(-.38, -.42); c.bezierCurveTo(-.36, -.62, -.05, -.6 - breathe, .16, -.6); c.bezierCurveTo(.34, -.66, .42, -.52, .36, -.38); c.bezierCurveTo(.26, -.22, .02, -.27, -.14, -.26); c.bezierCurveTo(-.32, -.23, -.4, -.3, -.38, -.42); c.closePath(); paint(c, coat, L); c.beginPath(); c.moveTo(.34, -.56); c.bezierCurveTo(.42, -.46, .34, -.3, .2, -.28); c.bezierCurveTo(.26, -.4, .26, -.5, .34, -.56); c.closePath(); c.fillStyle = '#fff3e0'; c.fill();
    leg(-.2, -.36, 2.6 + Math.PI * .22, true, false); leg(.22, -.34, .7 + Math.PI * .22, false, false); for (const [a, b, q] of [[-.21, -.4, .1], [.22, -.385, .085]]) {ell(c, a, b, q, q * .9); c.fillStyle = '#f07f2b'; c.fill();} c.restore(); hy += Math.sin(phase * 2) * .015 * run;
  }
  // The green scarf, and the head on top of it.
  const flap = .12 + run * .16 + wag; c.beginPath(); c.moveTo(hx - .15, hy + .13); c.quadraticCurveTo(hx - .3 - run * .12, hy + .16 - flap * .2, hx - .26 - run * .2, hy + .3 - run * .16); c.quadraticCurveTo(hx - .16, hy + .28, hx - .06, hy + .17); c.closePath(); paint(c, '#2f9a72', L); limb([[hx - .14, hy + .13], [hx + .1, hy + .15]], .075, '#3fbf8c');
  const face3 = c.createLinearGradient(0, -.3, 0, .18); face3.addColorStop(0, '#ffb35a'); face3.addColorStop(.6, '#f07c28'); face3.addColorStop(1, '#d85c1e');
  c.save(); c.translate(hx, hy); c.rotate(mood === 'asleep' ? .25 : mood === 'worried' ? .06 : still * Math.sin(t * 1.1) * .03); for (const [ex, tilt] of [[-.02, .06], [-.13, -.16]]) {c.save(); c.translate(ex, -.12); c.rotate(tilt + (mood === 'worried' ? -.42 : 0) + still * .05 * Math.max(0, Math.sin(t * 3.1 + ex * 9) * 4 - 3)); poly(c, [[-.075, .02], [0, -.22], [.075, .03]]); paint(c, face3, L); poly(c, [[-.028, -.12], [0, -.22], [.028, -.12]]); c.fillStyle = sock; c.fill(); poly(c, [[-.035, 0], [0, -.11], [.035, .01]]); c.fillStyle = '#ffd0b0'; c.fill(); c.restore();}
  c.beginPath(); c.moveTo(-.2, .02); c.bezierCurveTo(-.2, -.18, .02, -.2, .1, -.11); c.quadraticCurveTo(.2, -.02, .33, .04); c.quadraticCurveTo(.34, .09, .24, .1); c.bezierCurveTo(.12, .17, -.14, .2, -.2, .02); c.closePath(); paint(c, face3, L); c.beginPath(); c.moveTo(-.17, .07); c.quadraticCurveTo(-.03, .01, .1, .05); c.quadraticCurveTo(.22, .06, .31, .06); c.quadraticCurveTo(.26, .1, .2, .1); c.bezierCurveTo(.1, .15, -.12, .17, -.17, .07); c.closePath(); c.fillStyle = '#fff3e0'; c.fill();
  ell(c, .33, .045, .032, .026); paint(c, '#2a1626', L * .6); ell(c, .318, .036, .009, .007); c.fillStyle = '#fff'; c.fill();
  const shut = mood === 'asleep' || mood === 'happy' || (still && t % 3.9 < .12); c.strokeStyle = '#2a1626'; if (shut) {c.lineWidth = L * 1.1; c.beginPath(); if (mood === 'happy') c.arc(.06, -.015, .034, Math.PI * 1.08, Math.PI * 1.92); else c.arc(.06, -.04, .032, .2, Math.PI - .2); c.stroke();} else {ell(c, .06, -.03, .036, .044); c.fillStyle = '#fffaf0'; c.fill(); c.lineWidth = L * .7; c.stroke(); ell(c, .071, -.027, .021, .03); c.fillStyle = '#3a1a22'; c.fill(); ell(c, .078, -.04, .008, .01); c.fillStyle = '#fff'; c.fill();}
  if (mood === 'worried' || mood === 'calm') {c.lineWidth = L; c.beginPath(); if (mood === 'worried') {c.moveTo(.02, -.085); c.lineTo(.09, -.115);} else {c.moveTo(.02, -.1); c.quadraticCurveTo(.06, -.12, .1, -.095);} c.stroke();}
  if (!carry) {c.lineWidth = L * .9; c.beginPath(); if (mood === 'worried') {c.moveTo(.18, .092); c.quadraticCurveTo(.23, .072, .28, .085);} else {c.moveTo(.13, .075); c.quadraticCurveTo(.21, .125, .29, .078);} c.stroke();} else {c.save(); c.translate(.25, .09); c.scale(1 / s, 1 / s); carry(c, s); c.restore();}
  c.restore();
  if (medal) {line(c, hx - .02, hy + .18, hx + .03, hy + .3, .03, '#c81e3c'); line(c, hx + .09, hy + .18, hx + .04, hy + .3, .03, '#c81e3c'); ell(c, hx + .035, hy + .34, .06, .06); paint(c, '#ffd044', L); c.save(); c.translate(hx + .035, hy + .345); c.scale(.0016, .0016); crown(c, 0, 0, 44, '#c81e3c', 0); c.restore();}
  c.restore();
}
export function pawprint(c, x, y, q, a = 0, color = '#7a4a2f') {c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = color; ell(c, 0, q * .22, q * .42, q * .34); c.fill(); for (const [dx, dy] of [[-.42, -.18], [-.15, -.44], [.15, -.44], [.42, -.18]]) {ell(c, dx * q, dy * q, q * .14, q * .19, dx * .5); c.fill();} c.restore();}

// ---------- Marigold and the goslings ----------
let gilded = null;
function goldGoose() {
  const img = painting(GOOSE); if (!img) return null; if (gilded) return gilded; const canvas = surface(256, 256), g = canvas.getContext('2d'); g.drawImage(img, 0, 0, 256, 256); g.globalCompositeOperation = 'multiply'; g.fillStyle = vertical(g, 20, 250, ['#ffe777', '#ffc93a', '#f0a02c']); g.fillRect(0, 0, 256, 256); g.globalCompositeOperation = 'destination-in'; g.drawImage(img, 0, 0, 256, 256); return gilded = canvas;
}
// Marigold, s tall with her feet at (x, y). o = {t, quiet, face, run, phase, sit (in the nest), shine}
export function goose(c, x, y, s, {t = 0, quiet = false, face = 1, run = 0, phase = 0, sit = false, shine = 1, shadow = true} = {}) {
  const bob = quiet ? 0 : run ? Math.abs(Math.sin(phase)) * s * .06 * run : Math.sin(t * 2) * s * .008; if (shine) glow(c, x, y - s * .5, s * .8, '#ffe27a', .5 * shine); if (shadow && !sit) {ell(c, x, y, s * .3, s * .05); c.fillStyle = 'rgba(22,16,40,.3)'; c.fill();}
  const img = goldGoose(); c.save(); c.translate(x, y - bob); c.scale(face, 1); c.rotate(quiet ? 0 : run * Math.sin(phase) * .09 + Math.sin(t * 1.3) * .012 * (1 - run));
  if (img) {if (sit) {c.beginPath(); c.rect(-s, -s * 1.2, s * 2, s * 1.02); c.clip(); c.drawImage(img, -s * .5, -s * .76, s, s);} else c.drawImage(img, -s * .5, -s * .97, s, s);} else {ell(c, -s * .06, -s * .42, s * .32, s * .24); paint(c, '#ffcf49', 2); ell(c, s * .24, -s * .84, s * .1, s * .1); paint(c, '#ffcf49', 2); line(c, s * .16, -s * .5, s * .22, -s * .8, s * .1, '#ffcf49');} c.restore();
}
// A fluffy golden gosling, s tall. o = {t, quiet, face, run, phase, lift, look, mood}
export function gosling(c, x, y, s, {t = 0, quiet = false, face = 1, run = 0, phase = 0, lift = 0, shell = 0, happy = false, shadow = true} = {}) {
  const w = Math.max(1, s * .035), walk = quiet ? 0 : run, sway = walk * Math.sin(phase) * .16 + (quiet ? 0 : Math.sin(t * 2.6 + x) * .03), hop = walk * Math.abs(Math.sin(phase)) * s * .1 + lift, flap = quiet ? 0 : happy ? Math.sin(t * 19) * .6 : Math.sin(t * 2 + x) * .1;
  if (shadow) {ell(c, x, y, s * .28, s * .06); c.fillStyle = 'rgba(22,16,40,.28)'; c.fill();} c.save(); c.translate(x, y - hop); c.scale(face, 1); c.lineCap = c.lineJoin = 'round';
  if (!shell) for (const side of [-1, 1]) {const f = walk * Math.sin(phase + (side > 0 ? 0 : Math.PI)) * s * .1, up = walk * Math.max(0, Math.cos(phase + (side > 0 ? 0 : Math.PI))) * s * .06; line(c, side * s * .08, -s * .16, side * s * .08 + f, -up, s * .06, INK); line(c, side * s * .08, -s * .16, side * s * .08 + f, -up, s * .035, '#f08a24'); ell(c, side * s * .08 + f + s * .04, -up, s * .08, s * .03); paint(c, '#f08a24', w * .8);}
  c.rotate(sway); const puff = c.createRadialGradient(-s * .1, -s * .4, s * .04, 0, -s * .28, s * .36); puff.addColorStop(0, '#fff6b0'); puff.addColorStop(.6, '#ffd84a'); puff.addColorStop(1, '#eba52c'); poly(c, [[-s * .2, -s * .34], [-s * .4, -s * .42], [-s * .26, -s * .22]]); paint(c, '#ffd84a', w); ell(c, 0, -s * .3, s * .28, s * .22); paint(c, puff, w);
  c.save(); c.translate(-s * .04, -s * .34); c.rotate(-.1 + flap); ell(c, -s * .08, s * .02, s * .14, s * .085, .3); paint(c, '#ffc93a', w * .9); c.restore();
  const hy = -s * .7, head = c.createRadialGradient(s * .1, hy - s * .08, s * .03, s * .15, hy, s * .24); head.addColorStop(0, '#fff6b0'); head.addColorStop(.6, '#ffd84a'); head.addColorStop(1, '#eba52c'); ell(c, s * .15, hy, s * .2, s * .19); paint(c, head, w); c.lineWidth = w; c.strokeStyle = '#d99322'; for (const a of [-.5, -.1, .3]) {c.beginPath(); c.moveTo(s * (.11 + a * .1), hy - s * .18); c.quadraticCurveTo(s * (.08 + a * .2), hy - s * .27, s * (.12 + a * .34), hy - s * .28); c.stroke();}
  poly(c, [[s * .31, hy - s * .05], [s * .47, hy + s * .02], [s * .31, hy + s * .08]]); paint(c, '#ff9a2e', w * .9); if (happy) {c.lineWidth = w * 1.2; c.strokeStyle = '#2a1626'; c.beginPath(); c.arc(s * .2, hy, s * .045, Math.PI * 1.1, Math.PI * 1.9); c.stroke();} else {const blink = !quiet && (t + x * .01) % 3.3 < .12; ell(c, s * .2, hy - s * .03, s * .035, blink ? s * .006 : s * .045); c.fillStyle = '#2a1626'; c.fill(); if (!blink) {ell(c, s * .212, hy - s * .045, s * .012, s * .014); c.fillStyle = '#fff'; c.fill();}} ell(c, s * .1, hy + s * .06, s * .04, s * .025); c.fillStyle = '#ff9f8a90'; c.fill();
  if (shell) {c.rotate(-sway); c.beginPath(); c.moveTo(-s * .34, -s * .3); for (let i = 1; i <= 8; i++) c.lineTo(-s * .34 + i * s * .085, -s * (i % 2 ? .2 : .32)); c.bezierCurveTo(s * .36, s * .02, s * .2, s * .06, 0, s * .06); c.bezierCurveTo(-s * .2, s * .06, -s * .36, s * .02, -s * .34, -s * .3); c.closePath(); paint(c, vertical(c, -s * .3, s * .06, ['#fff7da', '#eacb8c']), w);}
  c.restore();
}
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
export function acorns(c, x, y, s) {for (const [dx, dy, a] of [[-.55, 0, -.2], [.55, 0, .2], [0, 0, 0], [-.28, -.62, .1], [.28, -.62, -.1], [0, -1.2, 0]]) acorn(c, x + dx * s, y + dy * s, s * .8, a);}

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
