// The Sleeping City's shared drawings: the desert sky, sand and dunes, houses with lamps that light as the city wakes,
// its clockwork townsfolk in their nightcaps, the crew, and the giant lion who carries it all. Everything is drawn in
// code. Leo and Dot use the arcade's paintings once they load.
import {TAU, INK, clamp, lerp, surface, seeded, ell, paint, poly, line, vertical, rr, star, tally, drawDot} from './isles-art.mjs';
import {drawHero} from './climb-hero.mjs';
export {TAU, INK, clamp, lerp, surface, seeded, ell, paint, poly, line, vertical, rr, star, tally, drawDot};

export const FONT = '"Barlow Condensed","Arial Narrow",sans-serif';
export function text(c, words, x, y, size, color = '#fff', edge = INK, width = .2, align = 'center') {
  c.font = 'italic 900 '+size+'px '+FONT; c.textAlign = align; c.textBaseline = 'middle'; c.lineJoin = 'round';
  if (edge) {c.lineWidth = size * width; c.strokeStyle = edge; c.strokeText(words, x, y);}
  c.fillStyle = color; c.fillText(words, x, y);
}
// The night goes by as a district wakes: one sky for each level.
export const SKIES = {
  midnight:{air:['#0d1338', '#223070', '#4a5a9c'], sand:['#5b6399', '#3c447c', '#252c5c'], stars:1, disc:'#eef3ff', glow:'#9fb4ff', at:[.8, .2], stone:['#8a86ad', '#67648f', '#45446f']},
  moonlit:{air:['#141b4d', '#38458f', '#7d7dbb'], sand:['#7f78a8', '#57548d', '#363766'], stars:.9, disc:'#fdf6e0', glow:'#c9ccff', at:[.74, .24], stone:['#a097b2', '#786f97', '#504b77']},
  predawn:{air:['#27306f', '#7a5aa0', '#e79aa0'], sand:['#c28f9a', '#8b6388', '#57426f'], stars:.45, disc:'#fff0dd', glow:'#ffb6a0', at:[.7, .46], stone:['#c4a3a4', '#967590', '#644d72']},
  dawn:{air:['#3f63b8', '#f0a58a', '#ffe0a0'], sand:['#f0c184', '#c98a5e', '#8c5a55'], stars:.1, disc:'#fff6cf', glow:'#ffd58a', at:[.72, .5], stone:['#e6c49a', '#bd9070', '#855d5a']},
  day:{air:['#1f86c9', '#7fd0ea', '#fdf0c4'], sand:['#ffdc94', '#e5ab5f', '#a9713f'], stars:0, disc:'#fffbe2', glow:'#fff0b0', at:[.8, .18], stone:['#f6dcae', '#d3a877', '#956c4c']}
};
export const HOURS = ['midnight', 'moonlit', 'predawn', 'dawn', 'day'];

function dune(w, h, seed, [light, mid, shade], dpr) {
  const canvas = surface(w * dpr, h * dpr), g = canvas.getContext('2d'), r = seeded(seed); g.scale(dpr, dpr);
  const tops = Array.from({length:4}, (_, i) => ({x:w * (i + .1 + r() * .7) / 4, y:h * (.12 + r() * .3), q:w * (.16 + r() * .12)}));
  const y = x => {let v = h * .62; for (const t of tops) {const d = (x - t.x) / t.q; v = Math.min(v, lerp(h * .62, t.y, Math.exp(-d * d))); } return v;};
  // The two ends meet, so the dune can repeat across any width.
  const smooth = x => {const e = Math.min(1, Math.min(x, w - x) / (w * .12)); return lerp(h * .62, y(x), e * e * (3 - 2 * e));};
  g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 3) g.lineTo(x, smooth(x)); g.lineTo(w, h); g.closePath(); g.fillStyle = vertical(g, 0, h, [light, mid, mid]); g.fill();
  g.save(); g.clip();
  for (const t of tops) for (const at of [t.x - w, t.x]) {g.beginPath(); g.moveTo(at, smooth(t.x)); g.quadraticCurveTo(at + t.q * .3, h * .6, at - t.q * .2, h); g.lineTo(at + t.q * 2.2, h); g.lineTo(at + t.q * 1.5, h * .6); g.closePath(); g.fillStyle = shade+'55'; g.fill();}
  const waves = Math.round(w * .05 / TAU); g.strokeStyle = light+'50'; g.lineWidth = 1.4; for (let i = 0; i < 9; i++) {const u = h * (.6 + i * .045); g.beginPath(); for (let x = 0; x <= w; x += 6) g.lineTo(x, u + Math.sin(x / w * TAU * waves + i * 1.7) * 2.4); g.stroke();}
  g.restore(); return canvas;
}
export function makeCityArt(name, k, dpr) {
  const sky = SKIES[name], w = 420 * k;
  return {name, sky, k, dpr, dunes:[dune(w, 120 * k, 5, sky.sand, dpr), dune(w, 130 * k, 23, sky.sand, dpr)], dune:{w, h:[120 * k, 130 * k]}};
}
// v = {W, H, k, t, quiet, ground (where the far dunes end), slide}
export function drawNight(c, art, v) {
  const {W, k, t} = v, H = v.H, sky = art.sky, ground = v.ground ?? H * .7; c.fillStyle = vertical(c, 0, ground, sky.air); c.fillRect(-20, -20, W + 40, ground + 20); c.fillStyle = vertical(c, ground, H, [sky.sand[1], sky.sand[2]]); c.fillRect(-20, ground - 1, W + 40, H - ground + 30);
  if (sky.stars > 0) {const r = seeded(77); for (let i = 0; i < 46; i++) {const x = r() * W, y = r() * ground * .75, q = (1 + r() * 1.7) * k, blink = v.quiet ? 1 : .6 + Math.sin(t * (1 + r() * 2) + i) * .4; c.globalAlpha = sky.stars * blink; if (i % 9 === 0) star(c, x, y, q * 3, 0, '#fff'); else {ell(c, x, y, q, q); c.fillStyle = '#fff'; c.fill();}} c.globalAlpha = 1;}
  const x = W * sky.at[0], y = ground * sky.at[1] + 16 * k, q = 24 * k, g = c.createRadialGradient(x, y, q * .6, x, y, q * 5.5); g.addColorStop(0, sky.glow+'aa'); g.addColorStop(1, sky.glow+'00'); c.fillStyle = g; c.fillRect(x - q * 6, y - q * 6, q * 12, q * 12);
  ell(c, x, y, q, q); c.fillStyle = sky.disc; c.fill();
  if (sky.stars > .4) for (const [a, b, s] of [[-.3, -.2, .2], [.25, .3, .16], [.35, -.35, .1]]) {ell(c, x + a * q, y + b * q, s * q, s * q); c.fillStyle = '#c8cfe855'; c.fill();}
  for (const i of [0, 1]) {const w = art.dune.w * (i ? 1.25 : 1), h = art.dune.h[i] * (i ? 1.1 : .9), from = -((v.slide || 0) * (i ? .35 : .15) % w) - (i ? w * .4 : 0); c.globalAlpha = i ? 1 : .8; for (let u = from; u < W; u += w - 1) c.drawImage(art.dunes[i], u, ground - h * (i ? .72 : .98), w, h); c.globalAlpha = 1;}
}
// Sand that falls from above and piles up, for Brisk and Sandstorm. `u` is 0 to 1.
export function drawSandfall(c, {W, H, k, t, quiet}, u) {
  if (u <= 0) return; const top = H * (1 - u * .3), a = clamp(u * 5);
  for (const [i, at] of [.07, .93].entries()) {const x = W * at, w = (5 + u * 11) * k; c.globalAlpha = .9 * a; c.fillStyle = '#f3cd84'; c.beginPath(); c.moveTo(x - w * .5, -4); for (let y = 0; y <= top; y += 14 * k) c.lineTo(x - w * .5 + (quiet ? 0 : Math.sin(y * .09 + t * 17 + i) * 1.6 * k), y); for (let y = top; y >= 0; y -= 14 * k) c.lineTo(x + w * .5 + (quiet ? 0 : Math.sin(y * .08 - t * 15 + i) * 1.6 * k), y); c.closePath(); c.fill();}
  c.beginPath(); c.moveTo(-6, H + 6); for (let x = -6; x <= W + 6; x += 9) {const edge = Math.min(Math.abs(x - W * .07), Math.abs(x - W * .93)) / (W * .43); c.lineTo(x, H - (H - top) * (.34 + .66 * (1 - Math.min(1, edge)) ** 1.6) + Math.sin(x * .05) * 2 * k);} c.lineTo(W + 6, H + 6); c.closePath(); c.fillStyle = vertical(c, top, H, ['#ffe3a4', '#dda95c', '#a9713f']); c.fill(); c.lineWidth = 2.2 * k; c.strokeStyle = '#fff0c4'; c.stroke(); c.globalAlpha = 1;
}
// A warm pool of light.
export function glow(c, x, y, q, color = '#ffc85a', a = 1) {const g = c.createRadialGradient(x, y, q * .06, x, y, q); g.addColorStop(0, color+Math.round(clamp(a) * 190).toString(16).padStart(2, '0')); g.addColorStop(1, color+'00'); c.fillStyle = g; c.fillRect(x - q, y - q, q * 2, q * 2);}

// ---------- Houses ----------
export const ROOFS = [['#e2574c', '#9c2f3d'], ['#37b3a6', '#1f6f7a'], ['#f0a63a', '#b3661f'], ['#7a6ae0', '#463a94']];
// A sandstone house with its foot at (x, y). `lit` (0 to 1) warms its windows.
export function house(c, x, y, w, h, o = {}) {
  const {stone = SKIES.midnight.stone, roof = 0, top = 'dome', lit = 0, seed = 1, edge = 2} = o, r = seeded(seed * 31), [light, mid, shade] = stone;
  const cap = top === 'dome' ? w * .42 : top === 'spire' ? w * .8 : 0;
  if (cap) {
    c.beginPath(); if (top === 'dome') {c.moveTo(x - w * .4, y - h + 1); c.bezierCurveTo(x - w * .5, y - h - cap * .9, x - w * .12, y - h - cap * .95, x, y - h - cap * 1.35); c.bezierCurveTo(x + w * .12, y - h - cap * .95, x + w * .5, y - h - cap * .9, x + w * .4, y - h + 1);} else {c.moveTo(x - w * .46, y - h + 1); c.lineTo(x, y - h - cap); c.lineTo(x + w * .46, y - h + 1);}
    c.closePath(); paint(c, vertical(c, y - h - cap, y - h, ROOFS[roof % 4]), edge); ell(c, x, y - h - cap * (top === 'dome' ? 1.4 : 1.02), w * .05, w * .05); paint(c, '#ffd044', edge * .7);
  }
  rr(c, x - w / 2, y - h, w, h + 2, Math.min(5, w * .08)); paint(c, vertical(c, y - h, y, [light, mid, shade]), edge);
  rr(c, x - w * .55, y - h - w * .05, w * 1.1, w * .12, w * .04); paint(c, light, edge * .8);
  c.fillStyle = shade+'66'; for (let i = 0; i < 4; i++) c.fillRect(x - w * .4 + r() * w * .7, y - h * (.15 + r() * .7), w * .13, Math.max(1.4, w * .025));
  const rows = Math.max(1, Math.round(h / (w * .62))), cols = w > 44 ? 2 : 1;
  for (let a = 0; a < rows; a++) for (let b = 0; b < cols; b++) {if (a === rows - 1 && b === 0 && !o.nodoor) continue; const wx = x + (cols === 1 ? 0 : (b - .5) * w * .46), wy = y - h + h * (a + .62) / rows, q = w * (cols === 1 ? .15 : .12), on = lit * (r() < .85 ? 1 : .25); c.beginPath(); c.moveTo(wx - q, wy + q * 1.1); c.lineTo(wx - q, wy - q * .4); c.arc(wx, wy - q * .4, q, Math.PI, 0); c.lineTo(wx + q, wy + q * 1.1); c.closePath(); paint(c, '#232a55', edge * .7); if (on > 0) {c.globalAlpha *= on; c.fillStyle = '#ffd56a'; c.fill(); c.globalAlpha /= on;}}
  if (!o.nodoor) {const dx = cols === 1 ? x : x - w * .23, q = w * (cols === 1 ? .16 : .13); c.beginPath(); c.moveTo(dx - q, y); c.lineTo(dx - q, y - h / rows * .42); c.arc(dx, y - h / rows * .42, q, Math.PI, 0); c.lineTo(dx + q, y); c.closePath(); paint(c, '#7a4a2b', edge * .7);}
}
// A gear with real teeth: `teeth` around a circle of radius q, turned by `a`.
export function gear(c, x, y, q, teeth, a, [light, mid, dark] = ['#ffe39a', '#e5a63a', '#94591d'], o = {}) {
  const deep = o.deep ?? Math.min(q * .2, 5.2 * TAU * q / teeth / 9), outer = q + deep / 2, inner = q - deep / 2, n = teeth * 4; c.save(); c.translate(x, y); c.rotate(a); c.beginPath();
  for (let i = 0; i < teeth; i++) {const p = TAU / teeth, m = i * p; c.lineTo(Math.cos(m - p * .3) * inner, Math.sin(m - p * .3) * inner); c.lineTo(Math.cos(m - p * .16) * outer, Math.sin(m - p * .16) * outer); c.lineTo(Math.cos(m + p * .16) * outer, Math.sin(m + p * .16) * outer); c.lineTo(Math.cos(m + p * .3) * inner, Math.sin(m + p * .3) * inner);}
  c.closePath(); const g = c.createRadialGradient(-q * .3, -q * .4, q * .1, 0, 0, q * 1.1); g.addColorStop(0, light); g.addColorStop(.6, mid); g.addColorStop(1, dark); paint(c, g, o.edge ?? Math.max(1.4, q * .045));
  if (q > 15 && !o.plain) {const holes = q > 40 ? 6 : 5; for (let i = 0; i < holes; i++) {const m = i / holes * TAU; ell(c, Math.cos(m) * q * .55, Math.sin(m) * q * .55, q * .15, q * .15); paint(c, o.hole || '#2a2550', Math.max(1, q * .03));}}
  ell(c, 0, 0, q * .2, q * .2); paint(c, dark, Math.max(1.2, q * .035)); if (o.mark !== false) {ell(c, inner * .8, 0, Math.max(2, q * .07), Math.max(2, q * .07)); c.fillStyle = '#fff'; c.fill();} c.restore(); return n;
}

// ---------- The townsfolk ----------
// A little clockwork person, about s tall. Asleep under a nightcap, or awake and waving.
export function townsfolk(c, x, y, s, t, {awake = 0, color = 0, quiet = false, face = 1} = {}) {
  const up = awake > .5, w = Math.max(1.2, s * .026), [light, dark] = ROOFS[color % 4], kind = color % 4, beat = t * 4 + x, breathe = quiet ? 0 : Math.sin(t * 1.6 + x), hop = up && !quiet ? Math.max(0, Math.sin(beat)) * s * .1 : 0, land = up && !quiet ? Math.max(0, -Math.sin(beat)) * .06 : 0;
  const [glow, fur, shade] = [['#ffe6a8', '#eba94a', '#a8632a'], ['#f3dcc0', '#c99468', '#83533a'], ['#fff6e6', '#e8d3bd', '#a98d86'], ['#e3dcf2', '#a99bc4', '#695a8c']][kind];
  const round = (rx, ry, x0, y0, colors, q = Math.max(rx, ry)) => {const g = c.createRadialGradient(x0 - rx * .35, y0 - ry * .45, q * .08, x0, y0, q * 1.15); colors.forEach((h, i) => g.addColorStop(i / (colors.length - 1), h)); ell(c, x0, y0, rx, ry); paint(c, g, w);};
  c.save(); c.translate(x, y); ell(c, 0, 0, s * .22 * (1 - hop / s), s * .045); c.fillStyle = 'rgba(12,10,34,.35)'; c.fill(); c.translate(0, -hop); c.scale(face * (1 + land), 1 - land); c.lineJoin = c.lineCap = 'round';
  // The key in the back turns lazily in sleep and spins once they wake.
  c.save(); c.translate(-s * .22, -s * .28); c.rotate(quiet ? .4 : t * (up ? 5 : .4)); for (const side of [-1, 1]) {ell(c, 0, side * s * .065, s * .045, s * .06); paint(c, '#ffd97a', w * .9); ell(c, 0, side * s * .068, s * .016, s * .024); paint(c, '#7a4a1c');} c.restore(); line(c, -s * .24, -s * .28, -s * .12, -s * .28, s * .05, INK); line(c, -s * .24, -s * .28, -s * .12, -s * .28, s * .025, '#e5a63a');
  // Tail, feet, body and buttons.
  if (kind !== 2) {const wag = quiet ? 0 : Math.sin(t * (up ? 9 : 1.3)) * s * .05; for (const [q, h] of [[s * .075, INK], [s * .045, fur]]) {c.beginPath(); c.moveTo(-s * .12, -s * .12); c.quadraticCurveTo(-s * .34, -s * .06, -s * .3 - wag, -s * .2 - (kind === 1 ? 0 : s * .06)); c.lineWidth = q; c.strokeStyle = h; c.stroke();}}
  for (const side of [-1, 1]) round(s * .085, s * .055, side * s * .095, -s * .045, [glow, fur, shade]);
  c.save(); c.translate(0, -s * .09); c.scale(1, 1 + breathe * .02); rr(c, -s * .175, -s * .36, s * .35, s * .36, s * .13); paint(c, vertical(c, -s * .36, 0, [light, dark]), w); c.save(); c.clip(); ell(c, s * .12, -s * .1, s * .12, s * .3, .2); c.fillStyle = 'rgba(20,10,50,.22)'; c.fill(); ell(c, -s * .1, -s * .25, s * .035, s * .1, .2); c.fillStyle = 'rgba(255,255,255,.4)'; c.fill(); c.restore(); for (const dy of [-.2, -.1]) {ell(c, s * .01, dy * s, s * .024, s * .024); paint(c, '#ffd97a', w * .7);} c.restore();
  const arm = (side, a) => {c.save(); c.translate(side * s * .15, -s * .37); c.rotate(side * a); rr(c, -s * .042, -s * .01, s * .084, s * .21, s * .04); paint(c, vertical(c, 0, s * .2, [light, dark]), w); round(s * .05, s * .048, 0, s * .2, [glow, fur, shade]); c.restore();};
  const wave = quiet ? 0 : Math.sin(t * 9 + x) * .22; arm(-1, up ? -2.5 + wave : -.24 + breathe * .03); arm(1, up ? -2.5 - wave : -.24 + breathe * .03);
  // The head nods as they breathe.
  c.save(); c.translate(0, -s * .43); c.rotate(up ? wave * .3 : .13 + breathe * .035); c.translate(0, -s * .19 + (up ? 0 : breathe * s * .006));
  for (const side of [-1, 1]) {
    if (kind === 0) {round(s * .075, s * .075, side * s * .17, -s * .15, [glow, fur, shade]); ell(c, side * s * .17, -s * .145, s * .036, s * .036); c.fillStyle = '#f7b7a0'; c.fill();}
    else if (kind === 2) {c.save(); c.translate(side * s * .1, -s * .14); c.rotate(side * (up ? .16 : 1.05 + breathe * .04)); round(s * .055, s * .17, 0, -s * .13, [glow, fur, shade]); ell(c, 0, -s * .12, s * .024, s * .11); c.fillStyle = '#f7b7b7'; c.fill(); c.restore();}
    else {c.beginPath(); c.moveTo(side * s * .06, -s * .17); c.quadraticCurveTo(side * s * .16, -s * .33, side * s * .23, -s * .3); c.quadraticCurveTo(side * s * .25, -s * .16, side * s * .19, -s * .05); c.closePath(); paint(c, fur, w); poly(c, [[side * s * .13, -s * .17], [side * s * .205, -s * .255], [side * s * .195, -s * .12]]); c.fillStyle = '#f7b7a0'; c.fill();}
  }
  round(s * .235, s * .2, 0, 0, [glow, fur, fur, shade]); ell(c, s * .02, s * .075, s * .11, s * .082); c.fillStyle = '#fff4df'; c.fill();
  for (const side of [-1, 1]) {
    ell(c, side * s * .155, s * .055, s * .04, s * .026); c.fillStyle = 'rgba(240,110,90,.45)'; c.fill();
    if (up) {ell(c, side * s * .09 + s * .01, -s * .02, s * .037, s * .05); c.fillStyle = INK; c.fill(); ell(c, side * s * .09 - s * .002, -s * .038, s * .014, s * .016); c.fillStyle = '#fff'; c.fill();}
    else {c.beginPath(); c.arc(side * s * .09 + s * .01, -s * .025, s * .042, .25, Math.PI - .25); c.lineWidth = w * 1.15; c.strokeStyle = INK; c.stroke();}
  }
  ell(c, s * .02, s * .035, s * .03, s * .021); c.fillStyle = '#5a2a2a'; c.fill();
  if (up) {c.beginPath(); c.moveTo(-s * .035, s * .075); c.quadraticCurveTo(s * .02, s * .16, s * .075, s * .075); c.closePath(); paint(c, '#c9425a', w * .8);} else {ell(c, s * .02, s * .092, s * (.02 + breathe * .006), s * (.017 + breathe * .008)); c.fillStyle = '#7a2f3f'; c.fill();}
  if (!up) nightcap(c, 0, -s * .115, s * .42, [light, dark], quiet ? 0 : breathe * .06, w);
  else {c.translate(0, -s * .19); poly(c, [[-s * .11, 0], [-s * .13, -s * .12], [-s * .05, -s * .06], [0, -s * .15], [s * .05, -s * .06], [s * .13, -s * .12], [s * .11, 0]]); paint(c, '#ffd044', w * .9);}
  c.restore(); c.restore();
  if (!up) for (let i = 0; i < 2; i++) {const u = quiet ? .5 - i * .25 : ((t * .32 + i * .5 + x * .013) % 1); c.save(); c.globalAlpha *= Math.sin(u * Math.PI) * .9; text(c, 'z', x + face * s * (.24 + u * .22), y - s * (.85 + u * .5), s * (.16 + u * .12), '#dfe8ff', '#1b1733aa'); c.restore();}
}
// A striped cap with a pompom. (x, y) is the middle of its brim and w the brim's width.
export function nightcap(c, x, y, w, [light, dark], sway = 0, edge = 2) {
  c.save(); c.translate(x, y); c.rotate(sway * .4); const tip = [w * (.72 + sway), -w * .22], up = w * .98;
  const shape = () => {c.beginPath(); c.moveTo(-w * .5, 0); c.bezierCurveTo(-w * .42, -up * .9, w * .3, -up * 1.1, tip[0], tip[1]); c.bezierCurveTo(w * .5, -up * .5, w * .42, -up * .3, w * .5, 0); c.closePath();};
  shape(); paint(c, light, edge); c.save(); shape(); c.clip(); c.fillStyle = '#fff6e2'; for (let i = 0; i < 4; i++) {c.beginPath(); c.ellipse(-w * .5 + w * (.18 + i * .36), -up * .3, w * .07, up * .8, .25 + i * .16, 0, TAU); c.fill();} c.restore(); shape(); c.lineWidth = edge; c.strokeStyle = INK; c.stroke();
  rr(c, -w * .56, -w * .1, w * 1.12, w * .2, w * .1); paint(c, '#fff6e2', edge); ell(c, tip[0], tip[1] + w * .06, w * .14, w * .14); paint(c, '#fffaf0', edge); c.restore();
}

// ---------- The lion ----------
// His face from the front, about 2.5 × s across. o = {t, quiet, open (0 to 1), smile, cap, yawn (0 to 1), glow}
export function drawFace(c, x, y, s, o = {}) {
  const {t = 0, quiet = false, open = 0, smile = 0, cap = false, yawn = 0, look = 0} = o, w = Math.max(1.4, s * .035), puff = quiet ? 0 : Math.sin(t * 1.5) * .012; c.save(); c.translate(x, y); c.scale(1 + puff, 1 + puff);
  for (const [n, out, size, colors] of [[15, 1.02, .36, ['#a8481f', '#74291a']], [13, .84, .34, ['#dd7a2a', '#a8481f']]]) for (let i = 0; i < n; i++) {const a = i / n * TAU + (n === 13 ? .2 : 0); c.save(); c.rotate(a); c.beginPath(); c.moveTo(s * (out - .34), -s * size * .55); c.quadraticCurveTo(s * (out + .16), -s * size * .5, s * (out + .3), s * .04); c.quadraticCurveTo(s * (out + .05), s * size * .62, s * (out - .34), s * size * .55); c.closePath(); const g = c.createLinearGradient(s * .5, 0, s * (out + .3), 0); g.addColorStop(0, colors[0]); g.addColorStop(1, colors[1]); paint(c, g, w); c.restore();}
  for (const side of [-1, 1]) {ell(c, side * s * .56, -s * .6, s * .22, s * .22); paint(c, '#e9a63c', w); ell(c, side * s * .56, -s * .58, s * .12, s * .12); c.fillStyle = '#c9583a'; c.fill();}
  c.beginPath(); c.ellipse(0, 0, s * .74, s * .7, 0, 0, TAU); const skin = c.createRadialGradient(-s * .2, -s * .35, s * .1, 0, 0, s * .85); skin.addColorStop(0, '#ffe7a0'); skin.addColorStop(.6, '#f5bd4e'); skin.addColorStop(1, '#c8842c'); paint(c, skin, w);
  // Joints in the gold show he is built, not born.
  c.strokeStyle = '#a7681f66'; c.lineWidth = w * .7; for (const [a, b, u, v] of [[-.72, -.1, -.4, -.02], [.72, -.1, .4, -.02], [-.18, -.68, -.12, -.4], [.18, -.68, .12, -.4], [-.52, .5, -.34, .3], [.52, .5, .34, .3]]) {c.beginPath(); c.moveTo(a * s, b * s); c.lineTo(u * s, v * s); c.stroke();}
  poly(c, [[0, -s * .56], [s * .1, -s * .43], [0, -s * .3], [-s * .1, -s * .43]]); paint(c, '#4fe0d2', w); poly(c, [[0, -s * .56], [s * .1, -s * .43], [0, -s * .43]]); c.fillStyle = '#c4fff6'; c.fill();
  for (const side of [-1, 1]) {
    const ex = side * s * .3, ey = -s * .12;
    if (open > .05) {c.save(); ell(c, ex, ey, s * .17, s * .19 * open); paint(c, '#fffdf2', w); c.clip(); ell(c, ex + look * s * .05, ey + s * .01, s * .115, s * .13); c.fillStyle = '#1f9d94'; c.fill(); ell(c, ex + look * s * .05, ey + s * .01, s * .06, s * .085); c.fillStyle = INK; c.fill(); ell(c, ex + look * s * .05 - s * .04, ey - s * .05, s * .035, s * .035); c.fillStyle = '#fff'; c.fill(); c.restore();}
    else {c.beginPath(); c.arc(ex, ey - s * .05, s * .16, .2, Math.PI - .2); c.lineWidth = w * 1.7; c.lineCap = 'round'; c.strokeStyle = INK; c.stroke();}
    c.beginPath(); c.moveTo(ex - side * s * .13, ey - s * (.23 + open * .03)); c.quadraticCurveTo(ex + side * s * .02, ey - s * (.3 + open * .1), ex + side * s * .15, ey - s * (.21 + open * .03)); c.lineWidth = w * 1.6; c.lineCap = 'round'; c.strokeStyle = '#8a4a1c'; c.stroke();
    if (smile) {ell(c, side * s * .47, s * .16, s * .13, s * .09); c.fillStyle = '#ff7f5a55'; c.fill();}
  }
  const jaw = yawn * s * .34; if (yawn > .02) {ell(c, 0, s * .34 + jaw * .4, s * .22, jaw); paint(c, '#7a1f2e', w); ell(c, 0, s * .36 + jaw * .8, s * .14, jaw * .35); c.fillStyle = '#f08a8a'; c.fill();}
  for (const side of [-1, 1]) {ell(c, side * s * .16, s * .24, s * .2, s * .15); paint(c, '#fff0c6', w); for (let i = 0; i < 3; i++) {ell(c, side * s * (.12 + i * .055), s * (.23 + (i % 2) * .05), s * .013, s * .013); c.fillStyle = '#9a6a35'; c.fill();}}
  poly(c, [[-s * .11, s * .07], [s * .11, s * .07], [0, s * .19]]); paint(c, '#8f2f3d', w);
  if (yawn < .1) for (const side of [-1, 1]) {c.beginPath(); c.arc(side * s * .11, s * .3 - smile * s * .02, s * .11, side > 0 ? .1 : .5, side > 0 ? Math.PI - .5 + smile * .3 : Math.PI - .1); c.lineWidth = w * 1.2; c.strokeStyle = '#6e3a1c'; c.stroke();}
  if (cap) nightcap(c, s * .02, -s * .62, s * 1.12, ['#d8405a', '#8f2338'], quiet ? 0 : Math.sin(t * 1.5) * .05, w);
  c.restore();
}
// The whole lion from the side, facing right, with his feet at (x, y): about 700 × s long. `rise` goes from lying down
// (0) to standing (1). o = {t, quiet, rise, open, smile, cap, yawn, walk (distance walked), wag}
export function drawLion(c, x, y, s, o = {}) {
  const {t = 0, quiet = false, rise = 0, walk = 0, wag = 0} = o, lift = rise * 118 * s, bob = rise > .9 && walk && !quiet ? Math.abs(Math.sin(walk * .05)) * 7 * s : quiet ? 0 : Math.sin(t * 1.5) * 1.6 * s, by = y - 92 * s - lift - bob, w = 3.6 * s, skin = vertical(c, by - 110 * s, by + 100 * s, ['#ffdf8c', '#eeb246', '#b06d22']), dim = vertical(c, by, by + 160 * s, ['#c98a2f', '#8a511c']);
  c.save(); c.lineJoin = c.lineCap = 'round';
  // Tail.
  const sway = quiet ? 0 : Math.sin(t * (wag ? 6 : 1.2)) * (wag ? 26 : 7) * s, tx = x - 300 * s, tip = [tx - 96 * s, by - (30 + rise * 90) * s + sway]; for (const [size, color] of [[25, INK], [18, '#e2a03a']]) {c.beginPath(); c.moveTo(tx + 20 * s, by + 10 * s); c.quadraticCurveTo(tx - 80 * s, by + (60 - rise * 80) * s, tip[0], tip[1]); c.lineWidth = size * s; c.strokeStyle = color; c.stroke();} ell(c, tip[0] - 6 * s, tip[1] - 14 * s, 26 * s, 32 * s, -.4); paint(c, '#a8481f', w);
  // Legs: folded when he lies down, and swinging when he walks.
  const leg = (at, far, n) => {
    const swing = rise > .9 && walk ? Math.sin(walk * .05 + n * Math.PI) * 34 * s : 0, up = rise > .9 && walk ? Math.max(0, Math.cos(walk * .05 + n * Math.PI)) * 16 * s : 0, fx = x + at * s + swing, fy = y - up, fill = far ? dim : skin;
    if (rise > .9 && walk) {
      ell(c, fx, y, 43 * s - up * .65, 6 * s);
      c.fillStyle = '#160e3566'; c.fill();
    }
    if (rise < .25) {rr(c, x + (at - 40) * s, y - 44 * s, 130 * s, 44 * s, 22 * s); paint(c, fill, w); for (let i = 0; i < 3; i++) line(c, x + (at + 62 + i * 9) * s, y - 14 * s, x + (at + 62 + i * 9) * s, y - 4 * s, w * .7, INK); return;}
    c.beginPath(); c.moveTo(x + (at - 44) * s, by + 30 * s); c.quadraticCurveTo(x + (at - 40) * s, (by + fy) / 2 + 20 * s, fx - 30 * s, fy - 26 * s); c.lineTo(fx + 30 * s, fy - 26 * s); c.quadraticCurveTo(x + (at + 42) * s, (by + fy) / 2 + 10 * s, x + (at + 48) * s, by + 30 * s); if (far) {c.closePath(); paint(c, fill, w);} else {c.fillStyle = fill; c.fill(); c.lineWidth = w; c.strokeStyle = INK; c.stroke(); c.beginPath(); c.arc(x + (at + 2) * s, by + 30 * s, 46 * s, Math.PI, 0); c.fill(); c.lineWidth = w * .8; c.strokeStyle = '#7a4a1caa'; c.stroke();} rr(c, fx - 40 * s, fy - 38 * s, 92 * s, 38 * s, 18 * s); paint(c, fill, w); for (let i = 0; i < 2; i++) line(c, fx + (18 + i * 14) * s, fy - 13 * s, fx + (18 + i * 14) * s, fy - 3 * s, w * .7, INK);
  };
  leg(-190, true, 1); leg(150, true, 0);
  // Body, built from great plates of gold.
  const body = () => {c.beginPath(); c.moveTo(x - 318 * s, by + 10 * s); c.bezierCurveTo(x - 330 * s, by - 92 * s, x - 210 * s, by - 96 * s, x - 120 * s, by - 90 * s); c.lineTo(x + 170 * s, by - 90 * s); c.bezierCurveTo(x + 270 * s, by - 92 * s, x + 280 * s, by + 40 * s, x + 210 * s, by + 78 * s); c.bezierCurveTo(x + 60 * s, by + 104 * s, x - 150 * s, by + 100 * s, x - 260 * s, by + 80 * s); c.quadraticCurveTo(x - 312 * s, by + 66 * s, x - 318 * s, by + 10 * s); c.closePath();}; body(); paint(c, skin, w);
  c.save(); body(); c.clip(); c.strokeStyle = '#9a5f1f80'; c.lineWidth = 2.4 * s; for (const u of [-220, -110, 0, 110]) {c.beginPath(); c.moveTo(x + u * s, by - 100 * s); c.quadraticCurveTo(x + (u + 26) * s, by, x + (u - 6) * s, by + 110 * s); c.stroke();} for (const u of [-262, -165, -55, 55, 160]) for (const v of [-62, 54]) {ell(c, x + u * s, by + v * s, 4 * s, 4 * s); c.fillStyle = '#8a511caa'; c.fill();} c.fillStyle = '#fff6cf50'; c.fillRect(x - 320 * s, by - 90 * s, 640 * s, 13 * s); c.restore();
  leg(-240, false, 0); leg(110, false, 1);
  if (rise < .25) for (const [at, q] of [[-215, 74], [118, 58]]) {c.beginPath(); c.arc(x + at * s, by + 34 * s, q * s, Math.PI * .98, Math.PI * 2.02); c.quadraticCurveTo(x + at * s, by + 78 * s, x + (at - q) * s, by + 36 * s); c.fillStyle = skin; c.fill(); c.beginPath(); c.arc(x + at * s, by + 34 * s, q * s, Math.PI * .98, Math.PI * 1.96); c.lineWidth = w * .8; c.strokeStyle = '#7a4a1caa'; c.stroke();}
  const hx = x + 262 * s, hy = by - (rise * 62 - 18 * (1 - rise)) * s; drawFace(c, hx, hy, 104 * s, o); c.restore();
  return {back:by - 90 * s, head:{x:hx, y:hy, r:104 * s}, chest:{x:x + 120 * s, y:by}, left:x - 250 * s, right:x + 150 * s};
}
// The city itself, drawn once: a skyline `w` wide standing on y = h. lit is 0 (asleep) or 1 (awake).
export function makeCity(w, h, stone, lit, dpr, seed = 9) {
  const canvas = surface(w * dpr, h * dpr), g = canvas.getContext('2d'), r = seeded(seed); g.scale(dpr, dpr); g.lineJoin = 'round';
  for (const [row, n, tall] of [[0, 9, .74], [1, 11, .46]]) for (let i = 0; i < n; i++) {const q = w / n, x = q * (i + .5) + (r() - .5) * q * .3, hump = 1 - Math.abs(i / (n - 1) - .5) * .9; house(g, x, h, q * (.72 + r() * .3), h * tall * hump * (.62 + r() * .38), {stone:row ? stone : [stone[1], stone[2], stone[2]], roof:Math.floor(r() * 4), top:['dome', 'dome', 'spire', 'flat'][Math.floor(r() * 4)], lit, seed:i + row * 20 + 1, edge:1.6});}
  return canvas;
}

// ---------- The crew ----------
// Leo, Dot and Tally together, with their feet at (x, y). Tally flies over Dot, clear of Leo's sword. h is Leo's height. o = {t, quiet, face, run, cheer, move, moveK, sad}
export function drawParty(c, x, y, h, o = {}) {
  const {t = 0, quiet = false, face = 1, run = false, cheer = 0, move = 'idle', moveK = 0, sad = false, wide = 1} = o, hop = n => cheer > 0 && !quiet ? Math.abs(Math.sin(t * 7 + n)) * h * .1 * Math.min(1, cheer * 2) : 0;
  const lx = x - face * h * .56 * wide; ell(c, lx, y, h * .24, h * .05); c.fillStyle = 'rgba(16,14,40,.3)'; c.fill();
  drawDot(c, sad ? 'scared' : cheer > 0 ? 'cheer' : 'stand', lx, y - hop(2), h * .62, {t, quiet, face, run:run ? 1 : 0, lift:hop(2)});
  drawLeo(c, x, y, h, {t, quiet, face, run, cheer, move, moveK, sad}); tally(c, lx - face * h * .1, y - h * .8 - hop(2) * 1.2 + (quiet ? 0 : Math.sin(t * 2.2) * h * .03), h * .46, t, false, {quiet, fly:true, happy:cheer > 0, face});
}
export function drawLeo(c, x, y, h, {t = 0, quiet = false, face = 1, run = false, cheer = 0, move = 'idle', moveK = 0, sad = false} = {}) {
  const act = move !== 'idle' ? {move, k:moveK} : cheer > 0 ? {move:'cheer', k:quiet ? .5 : t * .8 % 1} : sad ? {move:'sad', k:0} : {move:'idle', k:0};
  ell(c, x, y, h * .26, h * .055); c.fillStyle = 'rgba(16,14,40,.3)'; c.fill();
  if (!drawHero(c, x, y, h, {face, rank:3, airborne:true, time:t, quiet, still:true, ...act, run:run ? 1 : 0, phase:run ? t * 13 : 0, flash:0})) {ell(c, x, y - h * .72, h * .2, h * .2); paint(c, '#e9a24a', 2); rr(c, x - h * .16, y - h * .52, h * .32, h * .5, h * .08); paint(c, '#b52a45', 2);}
}
// ---------- Winding keys ----------
// Each district guards one of the four keys that wind the Great Heart.
export const KEYS = {teal:['#d6fff8', '#38c9bb', '#14716f'], gold:['#fff3b8', '#ffc23a', '#a8681a'], ruby:['#ffd3d6', '#ee4f63', '#8f1f3b'], violet:['#ecdcff', '#9a6cf0', '#4b2c9e']};
export function windingKey(c, x, y, q, color, a = 0, empty = false) {
  const [light, mid, dark] = KEYS[color], w = Math.max(1.4, q * .09); c.save(); c.translate(x, y); c.rotate(a);
  const shape = () => {c.beginPath(); for (const side of [-1, 1]) {c.moveTo(0, -q * .2); c.bezierCurveTo(side * q * .5, -q * 1.15, side * q * 1.25, -q * .85, side * q * 1.02, -q * .2); c.bezierCurveTo(side * q * .85, q * .25, side * q * .3, q * .12, 0, -q * .02);} c.rect(-q * .11, -q * .1, q * .22, q * 1.05);};
  if (empty) {c.globalAlpha *= .75; shape(); c.fillStyle = '#12153a'; c.fill(); c.lineWidth = w * .8; c.setLineDash([q * .16, q * .12]); c.strokeStyle = mid; c.stroke(); c.restore(); return;}
  shape(); paint(c, null, w * 2.4); c.fillStyle = vertical(c, -q, q, [light, mid, dark]); shape(); c.fill();
  for (const side of [-1, 1]) {ell(c, side * q * .62, -q * .42, q * .2, q * .22, side * .3); paint(c, '#1b1733', 0); c.lineWidth = w * .6; c.strokeStyle = light; c.stroke();}
  rr(c, -q * .24, q * .62, q * .48, q * .16, q * .05); paint(c, mid, w * .8); rr(c, -q * .2, -q * .2, q * .4, q * .22, q * .08); paint(c, light, w * .8); c.restore();
}
