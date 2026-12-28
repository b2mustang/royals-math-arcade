// Leo's Letter Run drawings: Leo with his mailbag, the Great Blot and his blotlings, the ink that follows, key caps,
// envelopes and everything that stands along the five routes. Drawn in code; Leo, Dot, the croplings, the
// neighbors and the skies behind use the arcade's paintings once they load.
import {TAU, INK, clamp, lerp, surface, seeded, ell, paint, poly, line, vertical, rr, star, tally, drawDot, wrap} from './isles-art.mjs';
import {text, glow} from './city-art.mjs';
import {drawHero} from './climb-hero.mjs';
import {loadPainting, painting} from './painted-art.mjs';
import {keyFor} from './keys-engine.mjs';
import {cropling, loadCroplings, wandered} from './croplings.mjs';

export {TAU, INK, clamp, lerp, surface, seeded, ell, paint, poly, line, vertical, rr, star, tally, drawDot, wrap, text, glow, painting, loadPainting};
export const FINGER = {lp:'#c8a4ff', rp:'#c8a4ff', lr:'#71dbff', rr:'#71dbff', lm:'#81e6af', rm:'#81e6af', li:'#ffb36b', ri:'#ffb36b', th:'#aab6cc'};
export const fingerColor = char => FINGER[keyFor(char)?.finger] || '#aab6cc';
export const ROUND = 'ui-rounded,"SF Pro Rounded","Nunito","Segoe UI",system-ui,sans-serif';
// The croplings in the fields along the road, and how big each one is.
const FIELD = [['cottonmoth', 92], ['leekhopper', 104], ['rollymelon', 88], ['gourdhorn', 108], ['eggplant-ant', 90]];
export const loadFarm = () => Promise.all([loadCroplings(FIELD.map(([name]) => name)), loadPainting('architect/day/tree.png')]);
export const loadNeighbors = ids => Promise.all(ids.map(id => loadPainting('architect/villagers/'+id+'.png')));

// Pictures drawn once and kept until the screen changes size. draw(g) works in a w × h space.
export function createSprites(dpr) {
  const kept = new Map();
  return (name, w, h, draw) => {
    let s = kept.get(name);
    if (!s) {const canvas = surface(w * dpr, h * dpr), g = canvas.getContext('2d'); g.scale(dpr, dpr); g.lineJoin = g.lineCap = 'round'; draw(g); s = {canvas, w, h}; kept.set(name, s);}
    return s;
  };
}
// A painted sky a little wider than the screen, so it drifts as the mile goes by. `sky` is drawn until it loads.
export function createBackdrop(path, {wide = 1.2, top = 0, sky = ['#8fc4ff', '#ffe3b0'], shade = null} = {}) {
  let image = null, baked = null;
  loadPainting(path).then(i => {image = i; baked = null;});
  return {
    resize() {baked = null;},
    draw(c, W, H, u, dpr) {
      if (!image) {c.fillStyle = vertical(c, 0, H, sky); c.fillRect(0, 0, W, H); return;}
      if (!baked) {
        const bw = W * wide, k = Math.max(bw / image.naturalWidth, H / image.naturalHeight), sw = bw / k, sh = H / k;
        baked = surface(bw * dpr, H * dpr); const g = baked.getContext('2d'); g.scale(dpr, dpr);
        g.drawImage(image, (image.naturalWidth - sw) / 2, (image.naturalHeight - sh) * top, sw, sh, 0, 0, bw, H);
        if (shade) {g.fillStyle = shade; g.fillRect(0, 0, bw, H);}
      }
      c.drawImage(baked, -clamp(u) * W * (wide - 1), 0, W * wide, H);
    }
  };
}

// ---------- Leo ----------
// His feet are at (x, y) and `lift` raises him off the ground. o = {t, quiet, run (0 to 1), phase, move, k, lift, bag, mood}
export function leo(c, x, y, h, {t = 0, quiet = false, run = 0, phase = 0, move = 'idle', k = 0, lift = 0, bag = true, shadow = true, lean = 0, mood} = {}) {
  if (shadow) {const far = clamp(1 - lift / (h * 1.4), .25); ell(c, x, y, h * .27 * far, h * .055 * far); c.fillStyle = 'rgba(16,14,40,.32)'; c.fill();}
  c.save(); c.translate(x, y - lift); if (lean) c.rotate(lean);
  if (!drawHero(c, 0, 0, h, {face:1, rank:3, airborne:true, time:t, quiet, move, k, run, phase, mood, still:quiet, carry:bag ? (g, p) => satchel(g, -9, 27, 62, -p.lean * .7 + (quiet ? 0 : Math.sin(phase * 2 - .8) * .1 * run)) : null})) {ell(c, 0, -h * .72, h * .2, h * .2); paint(c, '#e9a24a', 2); rr(c, -h * .16, -h * .52, h * .32, h * .5, h * .08); paint(c, '#b52a45', 2);}
  c.restore();
}
// Dot comes along on most routes. act is Leo's pose now, so Dot cheers and worries with him.
export function friend(c, act, x, y, h, {t = 0, quiet = false, run = 0, phase = 0} = {}) {
  const lift = act.move === 'cheer' && !quiet ? Math.abs(Math.sin(t * 7.5)) * h * .2 : 0;
  ell(c, x, y, h * .4 * (1 - lift / h), h * .08); c.fillStyle = 'rgba(16,14,40,.28)'; c.fill(); drawDot(c, act.move === 'hurt' || act.scared ? 'scared' : act.move === 'cheer' ? 'cheer' : 'stand', x, y - lift, h, {t, quiet, run, phase, lift, face:1});
}
// The royal mailbag, with a letter or two sticking out.
export function satchel(c, x, y, s, a = 0) {
  c.save(); c.translate(x, y); c.rotate(a); c.lineJoin = 'round'; const w = Math.max(1.3, s * .075);
  line(c, -s * .42, -s * .28, s * .32, -s * 1.5, s * .17, INK); line(c, -s * .42, -s * .28, s * .32, -s * 1.5, s * .1, '#a5622f');
  envelope(c, -s * .12, -s * .36, s * .5, -.2); envelope(c, s * .16, -s * .32, s * .46, .24);
  rr(c, -s * .52, -s * .3, s * 1.04, s * .74, s * .16); paint(c, vertical(c, -s * .3, s * .44, ['#c9803f', '#8a4b22']), w);
  c.beginPath(); c.moveTo(-s * .56, -s * .32); c.lineTo(s * .56, -s * .32); c.quadraticCurveTo(s * .5, s * .16, 0, s * .2); c.quadraticCurveTo(-s * .5, s * .16, -s * .56, -s * .32); c.closePath(); paint(c, vertical(c, -s * .32, s * .2, ['#e09a53', '#a5622f']), w);
  crown(c, 0, s * .06, s * .3); c.restore();
}
export function crown(c, x, y, q, fill = '#ffd044', edge = Math.max(1, q * .09)) {
  poly(c, [[x - q * .5, y + q * .3], [x - q * .56, y - q * .28], [x - q * .24, y - q * .02], [x, y - q * .42], [x + q * .24, y - q * .02], [x + q * .56, y - q * .28], [x + q * .5, y + q * .3]]); c.lineJoin = 'round'; paint(c, fill, edge);
}
export function envelope(c, x, y, s, a = 0, {seal = '#d8405a', alpha = 1, paper = ['#fffdf3', '#f3dfb4']} = {}) {
  c.save(); c.translate(x, y); c.rotate(a); c.globalAlpha *= alpha; const w = s, h = s * .68, e = Math.max(1, s * .055); c.lineJoin = 'round';
  rr(c, -w / 2, -h / 2, w, h, s * .06); paint(c, vertical(c, -h / 2, h / 2, paper), e);
  c.beginPath(); c.moveTo(-w / 2, h / 2); c.lineTo(-w * .08, 0); c.moveTo(w / 2, h / 2); c.lineTo(w * .08, 0); c.lineWidth = e * .7; c.strokeStyle = '#a58a5f'; c.stroke();
  c.beginPath(); c.moveTo(-w / 2, -h / 2 + e); c.lineTo(0, h * .12); c.lineTo(w / 2, -h / 2 + e); c.lineWidth = e; c.strokeStyle = INK; c.stroke();
  ell(c, 0, h * .06, s * .115, s * .115); paint(c, seal, e * .8); c.restore();
}

// ---------- Key caps ----------
// A key like the ones on the keyboard, in the color of the finger that presses it. hot (0 to 1) makes it glow.
export function keycap(c, x, y, s, char, {hot = 0, shake = 0, alpha = 1, upper = false, word = null, gold = 0} = {}) {
  const color = fingerColor(char), shifted = !upper && Boolean(keyFor(char)?.shift), label = word || (upper ? char.toUpperCase() : char), w = word ? s * (.62 + word.length * .33) : s, r = s * .2, e = Math.max(1.4, s * .05);
  c.save(); c.globalAlpha *= alpha; c.translate(x + Math.sin(shake * 40) * shake * s * .16, y); const big = 1 + hot * .1; c.scale(big, big);
  if (hot) glow(c, 0, 0, Math.max(w, s) * 1.15, '#ffe27a', hot * .8);
  rr(c, -w / 2, -s / 2 + s * .1, w, s, r); paint(c, INK); rr(c, -w / 2 + e, -s / 2 + s * .08, w - e * 2, s - e, r * .9); c.fillStyle = color; c.fill();
  rr(c, -w / 2, -s / 2, w, s * .92, r); paint(c, vertical(c, -s / 2, s * .42, gold ? ['#fff6c4', '#ffd044'] : hot ? ['#ffffff', '#ffefb0'] : ['#fbfcff', '#d5deee']), e);
  rr(c, -w / 2 + s * .1, -s / 2 + s * .07, w - s * .2, s * .16, s * .08); c.fillStyle = '#ffffffb0'; c.fill();
  c.font = '800 '+s * (word ? .46 : .62)+'px '+ROUND; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = shake > 0 ? '#c81e3c' : '#1b1733'; c.fillText(label, 0, -s * .015);
  if (shifted) {c.beginPath(); c.moveTo(-w * .41, -s * .25); c.lineTo(-w * .33, -s * .35); c.lineTo(-w * .25, -s * .25); c.moveTo(-w * .33, -s * .35); c.lineTo(-w * .33, -s * .17); c.lineWidth = e * .9; c.strokeStyle = '#6a4fc4'; c.stroke();}
  c.restore();
}

// ---------- Ink ----------
const SKIN = {night:['#7d5bd6', '#3f2791', '#1a0f42'], blue:['#7fc0ff', '#2f6fe0', '#173a94']};
const tone = (a, b, u) => {const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), [x, y] = [p(a), p(b)]; return 'rgb('+x.map((n, i) => Math.round(lerp(n, y[i], u))).join(',')+')';};
// The Great Blot, sitting on (x, y), about 2 × s wide. mood: 'grin', 'oops', 'sad', 'curious' or 'happy'.
// mail (0 to 1) is how full of stolen letters he is, blue (0 to 1) turns him from midnight ink to royal blue.
export function drawBlot(c, x, y, s, {t = 0, quiet = false, mood = 'grin', mail = 0, blue = 0, look = [-.6, 0], squash = 0, open = 0, tear = 0, quill = true, arms = 0, hat = false} = {}) {
  const q = quiet ? 0 : 1, skin = SKIN.night.map((n, i) => tone(n, SKIN.blue[i], blue)), e = Math.max(1.6, s * .035), wob = a => 1 + q * (.028 * Math.sin(a * 3 + t * 2.3) + .02 * Math.sin(a * 5 - t * 1.7));
  c.save(); c.translate(x, y); c.scale(1 + squash * .5, 1 - squash); c.lineJoin = c.lineCap = 'round';
  // The puddle he sits in.
  ell(c, 0, 0, s * 1.22, s * .17); c.fillStyle = skin[2]; c.fill(); ell(c, -s * .95, s * .04, s * .3, s * .07); c.fill(); ell(c, s * 1.02, s * .03, s * .26, s * .06); c.fill();
  if (arms) for (const side of [-1, 1]) {const ax = side * s * .86, ay = -s * .7, up = arms * (q * Math.sin(t * 6 + side) * .12 + 1); for (const [w, color] of [[s * .3, INK], [s * .23, skin[1]]]) {c.beginPath(); c.moveTo(side * s * .6, -s * .62); c.quadraticCurveTo(ax + side * s * .3, ay, ax + side * s * .2, ay - s * .62 * up); c.lineWidth = w; c.strokeStyle = color; c.stroke();}}
  const body = () => {
    c.beginPath();
    for (let i = 0; i <= 40; i++) {
      const a = Math.PI * (1 + i / 40), r = wob(a), dx = Math.cos(a) * s * .98 * r, dy = Math.sin(a) * s * 1.42 * r;
      i ? c.lineTo(dx, dy) : c.moveTo(dx, dy);
    }
    // A runny hem.
    for (let i = 0; i < 6; i++) {const u = 1 - i / 3, v = 1 - (i + 1) / 3; c.quadraticCurveTo((u + v) / 2 * s * .98, s * (.12 + .05 * Math.sin(i * 2 + t * 2 * q)), v * s * .98, 0);}
    c.closePath();
  };
  if (quill) {c.save(); c.translate(s * .26, -s * 1.3); c.rotate(.42 + q * Math.sin(t * 1.9) * .05); feather(c, s * .92); c.restore();}
  body(); const g = c.createRadialGradient(-s * .36, -s * 1.05, s * .08, 0, -s * .6, s * 1.3); g.addColorStop(0, skin[0]); g.addColorStop(.5, skin[1]); g.addColorStop(1, skin[2]); paint(c, g, e);
  // A rim catches the light behind the moving expression, including during the blue transition.
  c.save(); body(); c.clip();
  const shine = c.createLinearGradient(0, -1.42*s, 0, -.6*s);
  shine.addColorStop(0, '#ffffff66'); shine.addColorStop(.43, '#ffffff12'); shine.addColorStop(1, '#ffffff00');
  c.fillStyle = shine; c.fillRect(-s, -1.45*s, 2*s, s); c.restore();
  // Letters, floating in his tummy.
  if (mail > 0) {
    c.save(); body(); c.clip(); const n = Math.round(mail * 9);
    for (let i = 0; i < n; i++) {const a = i * 2.4 + q * t * .35, d = s * (.18 + (i % 4) * .13); envelope(c, Math.cos(a) * d * 1.25, -s * .3 + Math.sin(a * 1.1) * d * .42, s * .3, Math.sin(a) * .8, {alpha:.5, paper:['#e6dcff', '#bca6ee'], seal:'#8a4fc0'});}
    c.restore();
  }
  ell(c, -s * .46, -s * 1.06, s * .13, s * .24, .6); c.fillStyle = '#ffffff70'; c.fill(); ell(c, -s * .66, -s * .76, s * .045, s * .09, .3); c.fill();
  // His face.
  const ey = -s * .84, blink = q && t % 4.6 < .13 && mood !== 'happy', wide = mood === 'oops' ? 1.16 : 1;
  for (const side of [-1, 1]) {
    const ex = side * s * .31;
    if (mood === 'happy') {c.beginPath(); c.arc(ex, ey + s * .08, s * .19, Math.PI * 1.12, Math.PI * 1.88); c.lineWidth = s * .075; c.strokeStyle = '#fff'; c.stroke();}
    else {
      ell(c, ex, ey, s * .24 * wide, s * (blink ? .03 : .28) * wide); paint(c, '#fbfaff', e);
      if (!blink) {const small = mood === 'oops' ? .09 : .135; ell(c, ex + look[0] * s * .08, ey + s * .03 + look[1] * s * .1, s * small, s * small * 1.18); c.fillStyle = blue > .5 ? '#123277' : '#2a1466'; c.fill(); ell(c, ex + look[0] * s * .08 - s * .045, ey - s * .03 + look[1] * s * .1, s * .045, s * .045); c.fillStyle = '#fff'; c.fill();}
      const tilt = {grin:.13, oops:-.06, sad:-.15, curious:-.05}[mood] ?? 0, up = {grin:.29, oops:.45, sad:.36, curious:.4}[mood] ?? .34;
      c.beginPath(); c.moveTo(ex - side * s * .2, ey - s * (up - tilt)); c.lineTo(ex + side * s * .2, ey - s * (up + tilt)); c.lineWidth = s * .085; c.strokeStyle = skin[2]; c.stroke();
    }
  }
  if (mood === 'happy' || mood === 'curious') for (const side of [-1, 1]) {ell(c, side * s * .6, -s * .58, s * .12, s * .075); c.fillStyle = '#ff9fd06a'; c.fill();}
  const my = -s * .44; c.beginPath();
  if (open > .05 || mood === 'oops') {const o = Math.max(open, mood === 'oops' ? .45 : 0); ell(c, look[0] * s * .05, my, s * (.12 + o * .16), s * (.05 + o * .22)); paint(c, '#140a33', e); ell(c, look[0] * s * .05, my + s * o * .12, s * (.07 + o * .08), s * o * .09); c.fillStyle = '#ff7f9f'; c.fill();}
  else if (mood === 'sad') {c.arc(0, my + s * .16, s * .19, Math.PI * 1.15, Math.PI * 1.85); c.lineWidth = s * .06; c.strokeStyle = '#120a2e'; c.stroke();}
  else if (mood === 'curious') {c.moveTo(-s * .1, my); c.quadraticCurveTo(0, my + s * .05, s * .12, my - s * .02); c.lineWidth = s * .06; c.strokeStyle = '#120a2e'; c.stroke();}
  else {c.moveTo(-s * .32, my - s * .05); c.quadraticCurveTo(0, my + s * (mood === 'happy' ? .34 : .28), s * .32, my - s * .05); c.quadraticCurveTo(0, my + s * .05, -s * .32, my - s * .05); c.closePath(); paint(c, '#140a33', e); if (mood === 'grin') {poly(c, [[-s * .19, my + s * .012], [-s * .07, my + s * .02], [-s * .13, my + s * .12]]); c.fillStyle = '#fff'; c.fill();} else {ell(c, 0, my + s * .13, s * .1, s * .045); c.fillStyle = '#ff7f9f'; c.fill();}}
  if (tear) {const u = q ? t * .5 % 1 : .4; c.globalAlpha *= tear * (1 - u * u); c.beginPath(); const tx = -s * .42, ty = ey + s * (.24 + u * .5), z = s * .08; c.moveTo(tx, ty - z * 1.7); c.quadraticCurveTo(tx + z * 1.3, ty, tx, ty + z * .7); c.quadraticCurveTo(tx - z * 1.3, ty, tx, ty - z * 1.7); paint(c, '#9be0ff', e * .7); c.globalAlpha = 1;}
  if (hat) {c.save(); c.translate(-s * .06, -s * 1.36); c.rotate(-.08); rr(c, -s * .46, -s * .3, s * .92, s * .32, s * .1); paint(c, vertical(c, -s * .3, 0, ['#e0445c', '#a01f3c']), e); c.beginPath(); c.moveTo(-s * .52, 0); c.quadraticCurveTo(0, s * .2, s * .52, 0); c.quadraticCurveTo(0, -s * .06, -s * .52, 0); c.closePath(); paint(c, '#1c2f6e', e); crown(c, 0, -s * .13, s * .2); c.restore();}
  c.restore();
}
export function feather(c, s, [light, dark, barb = '#8fa0cc'] = ['#fff', '#b9c8ee']) {
  const e = Math.max(1.2, s * .028); line(c, 0, 0, 0, -s * .5, e * 2.4, INK); line(c, 0, 0, 0, -s * .5, e, '#ffe9b0');
  c.beginPath(); c.moveTo(0, -s * .22); c.bezierCurveTo(-s * .26, -s * .4, -s * .2, -s * .86, s * .06, -s * 1.08); c.bezierCurveTo(s * .3, -s * .84, s * .24, -s * .42, 0, -s * .22); c.closePath(); const g = c.createLinearGradient(-s * .2, 0, s * .22, 0); g.addColorStop(0, light); g.addColorStop(1, dark); paint(c, g, e);
  c.beginPath(); c.moveTo(0, -s * .24); c.quadraticCurveTo(-s * .02, -s * .7, s * .06, -s); c.lineWidth = e * .8; c.strokeStyle = barb; c.stroke(); for (const u of [.42, .58, .74]) {c.beginPath(); c.moveTo(s * .01, -s * u); c.lineTo(-s * .14, -s * (u + .1)); c.moveTo(s * .01, -s * u); c.lineTo(s * .18, -s * (u + .08)); c.stroke();}
}
// One of the Blot's drips, bouncing along on two little feet. pop (0 to 1) splats it.
export function blotling(c, x, y, s, t, quiet = false, pop = 0) {
  if (pop >= 1) return; const hop = quiet ? 0 : Math.abs(Math.sin(t * 4.4)), sq = quiet ? 0 : (1 - hop) * .13, e = Math.max(1.4, s * .06);
  ell(c, x, y, s * .5, s * .09); c.fillStyle = 'rgba(16,14,40,.3)'; c.fill(); c.save(); c.translate(x, y - hop * s * .22); c.scale(1 + sq + pop * .8, 1 - sq - pop * .6); c.lineJoin = 'round';
  for (const side of [-1, 1]) {ell(c, side * s * .22, -s * .03, s * .17, s * .09); paint(c, '#2a1466', e * .8);}
  c.beginPath(); c.moveTo(0, -s * 1.18); c.bezierCurveTo(s * .14, -s * .8, s * .52, -s * .66, s * .5, -s * .36); c.bezierCurveTo(s * .48, -s * .02, -s * .48, -s * .02, -s * .5, -s * .36); c.bezierCurveTo(-s * .52, -s * .66, -s * .1, -s * .8, 0, -s * 1.18); c.closePath();
  const g = c.createRadialGradient(-s * .16, -s * .6, s * .04, 0, -s * .4, s * .7); g.addColorStop(0, '#8b66e8'); g.addColorStop(.55, '#47299e'); g.addColorStop(1, '#1c1047'); paint(c, g, e);
  for (const side of [-1, 1]) {ell(c, side * s * .17 - s * .03, -s * .48, s * .13, s * .16); paint(c, '#fff', e * .7); ell(c, side * s * .17 - s * .07, -s * .46, s * .06, s * .08); c.fillStyle = INK; c.fill();}
  c.beginPath(); c.moveTo(-s * .16, -s * .22); c.quadraticCurveTo(-s * .02, -s * .12, s * .13, -s * .22); c.lineWidth = e; c.strokeStyle = '#12082e'; c.stroke(); c.restore();
}
// The ink that rolls along behind Leo, with the Blot's head at the front. x is its front edge and y is the ground.
export function inkWave(c, x, y, H, k, t, quiet, near) {
  if (x < -30 * k) return; const q = quiet ? 0 : 1, r = (70 + near * 12) * k, hx = x - r * 1.02, hy = y - r * 1.12 + Math.sin(t * 5 * q) * 3 * k, back = u => y - r * (1.25 + .28 * Math.sin(u * 7 + t * 3.4 * q) + .12 * Math.sin(u * 15 - t * 5 * q)); c.save(); c.lineJoin = c.lineCap = 'round';
  // Drips thrown up behind him.
  for (let i = 0; i < 7; i++) {const u = (i * .37 + t * .8 * q) % 1, px = hx - (30 + i * 27) * k - u * 34 * k, py = hy - r * .5 - Math.sin(u * Math.PI) * (46 + i % 3 * 16) * k; ell(c, px, py, (7 - u * 3) * k, (8 - u * 3) * k); c.fillStyle = '#4a2ea8'; c.fill();}
  const edge = () => {
    c.beginPath(); c.moveTo(-20, H + 10); c.lineTo(-20, back(-.1)); const from = hx - r * .66; for (let i = 0; i <= 16; i++) {const px = lerp(-20, from, i / 16); c.lineTo(px, Math.min(y - r * .8, back((px - from) / (180 * k))));}
    c.quadraticCurveTo(hx - r * .62, hy - r * 1.02, hx, hy - r); c.bezierCurveTo(hx + r * .72, hy - r * .98, hx + r * 1.06, hy - r * .1, hx + r * .92, hy + r * .55);
    c.quadraticCurveTo(hx + r * .92, y - 4 * k, x + 16 * k, y + 2 * k); c.quadraticCurveTo(x + 30 * k, y + 10 * k, x + 8 * k, y + 14 * k); c.lineTo(x - 6 * k, H + 10); c.closePath();
  };
  edge(); const g = c.createRadialGradient(hx - r * .2, hy - r * .5, r * .1, hx, hy, r * 2.6); g.addColorStop(0, '#8a66e0'); g.addColorStop(.35, '#4c30a6'); g.addColorStop(1, '#190e42'); paint(c, g, 3.4 * k);
  const foam = painting('letter/ink-wave.png');
  if (foam) {
    c.save(); edge(); c.clip(); c.globalAlpha *= .42;
    c.drawImage(foam, hx - r * (2.5 + .07 * Math.sin(t * q * 3)), hy - r * 1.1, 3.9*r, 3*r);
    c.restore();
  }
  ell(c, hx - r * .3, hy - r * .62, r * .12, r * .24, .8); c.fillStyle = '#ffffff70'; c.fill(); for (let i = 0; i < 4; i++) {const px = hx - r * 1.3 - i * 46 * k; if (px > -20) {ell(c, px, back((px - hx + r * .66) / (180 * k)) + 16 * k, 13 * k, 4 * k, -.2); c.fillStyle = '#ffffff38'; c.fill();}}
  const quill = () => {c.save(); c.translate(hx - r * .3, hy - r * .9); c.rotate(-.5 + q * Math.sin(t * 7) * .07); feather(c, r * .9); c.restore();}; quill();
  const fx = hx + r * .28, fy = hy - r * .1, w = Math.max(1.8, r * .036);
  for (const side of [-1, 1]) {ell(c, fx + side * r * .27, fy, r * .22, r * .27); paint(c, '#fbfaff', w); ell(c, fx + side * r * .27 + r * .08, fy + r * .03, r * .12, r * .15); c.fillStyle = '#2a1466'; c.fill(); ell(c, fx + side * r * .27 + r * .04, fy - r * .04, r * .04, r * .04); c.fillStyle = '#fff'; c.fill(); line(c, fx + side * r * .1, fy - r * .27, fx + side * r * .46, fy - r * .42, r * .085, '#150b38');}
  const gape = near * .22; c.beginPath(); c.moveTo(fx - r * .32, fy + r * .38); c.quadraticCurveTo(fx + r * .06, fy + r * (.74 + gape * 2), fx + r * .44, fy + r * .35); c.quadraticCurveTo(fx + r * .06, fy + r * (.5 - gape), fx - r * .32, fy + r * .38); c.closePath(); paint(c, '#0f0729', w); poly(c, [[fx - r * .16, fy + r * .42], [fx - r * .03, fy + r * .45], [fx - r * .1, fy + r * .56]]); c.fillStyle = '#fff'; c.fill(); c.restore();
}
// Splats over the screen when the ink catches up. u runs from 0 to 1.
export function splats(c, W, H, k, u, seed) {
  const r = seeded(seed), a = clamp(2.2 - u * 2.2); c.save(); c.globalAlpha = a; c.fillStyle = '#2c1970';
  for (let i = 0; i < 7; i++) {const x = r() * W, y = r() * H * .8, q = (26 + r() * 46) * k * Math.min(1, u * 9); for (let n = 0; n < 9; n++) {const b = n / 9 * TAU + r(), d = q * (.6 + r() * .7); ell(c, x + Math.cos(b) * d, y + Math.sin(b) * d, q * .22, q * .22); c.fill();} ell(c, x, y, q * .8, q * .74); c.fill(); rr(c, x - q * .14, y, q * .28, q * (.8 + u * 2.4), q * .14); c.fill();}
  c.restore();
}
export function puddle(c, x, y, w, t, quiet, gone = 0) {
  c.save(); c.globalAlpha *= 1 - gone; c.translate(x, y); ell(c, 0, 0, w * .5, w * .1); c.fillStyle = '#150b38'; c.fill(); ell(c, 0, -w * .012, w * .47, w * .083); c.fillStyle = vertical(c, -w * .1, w * .1, ['#5f3fc0', '#24135e']); c.fill(); ell(c, -w * .16, -w * .03, w * .13, w * .017); c.fillStyle = '#ffffff66'; c.fill();
  if (!quiet) for (let i = 0; i < 3; i++) {const u = (t * .7 + i * .33) % 1; ell(c, (i - 1) * w * .22, -w * .01, w * .05 * u, w * .02 * u); c.lineWidth = 1.4; c.strokeStyle = 'rgba(200,180,255,'+(1 - u) * .7+')'; c.stroke();} c.restore();
}

// ---------- Things on the road ----------
export function crate(c, x, y, s) {
  const e = Math.max(1.6, s * .045); ell(c, x, y, s * .6, s * .09); c.fillStyle = 'rgba(16,14,40,.3)'; c.fill(); c.lineJoin = 'round';
  rr(c, x - s / 2, y - s, s, s, s * .06); paint(c, vertical(c, y - s, y, ['#e2a35c', '#a8662f']), e);
  for (let i = 1; i < 4; i++) line(c, x - s / 2 + i * s / 4, y - s * .96, x - s / 2 + i * s / 4, y - s * .04, e * .6, '#7a4520');
  for (const dy of [.0, .82]) {rr(c, x - s * .54, y - s * (1 - dy), s * 1.08, s * .18, s * .04); paint(c, '#c9864a', e); for (const side of [-1, 1]) {ell(c, x + side * s * .43, y - s * (.91 - dy), s * .028, s * .028); c.fillStyle = '#5b341b'; c.fill();}}
}
// A plank from a broken crate.
export function plank(c, x, y, s, a) {c.save(); c.translate(x, y); c.rotate(a); rr(c, -s / 2, -s * .11, s, s * .22, s * .05); paint(c, '#c9864a', Math.max(1.2, s * .06)); line(c, -s * .34, 0, s * .3, 0, 1.2, '#7a4520'); c.restore();}
export function balloon(c, x, y, s, color, t, quiet) {
  const sway = quiet ? 0 : Math.sin(t * 1.7 + x * .01) * .06, e = Math.max(1.4, s * .035); c.save(); c.translate(x, y); c.rotate(sway); c.lineJoin = 'round';
  c.beginPath(); c.moveTo(0, s * .62); c.bezierCurveTo(-s * .5, s * .3, -s * .58, -s * .62, 0, -s * .62); c.bezierCurveTo(s * .58, -s * .62, s * .5, s * .3, 0, s * .62); c.closePath(); const g = c.createRadialGradient(-s * .16, -s * .26, s * .05, 0, 0, s * .75); g.addColorStop(0, '#ffffffd0'); g.addColorStop(.3, color[0]); g.addColorStop(1, color[1]); paint(c, g, e); poly(c, [[-s * .08, s * .7], [s * .08, s * .7], [0, s * .58]]); paint(c, color[1], e);
  c.restore();
}
export function parcel(c, x, y, s, color = '#c98a4f') {
  const e = Math.max(1.4, s * .05); rr(c, x - s / 2, y - s * .42, s, s * .84, s * .07); paint(c, vertical(c, y - s * .42, y + s * .42, ['#e8b57c', color]), e); c.fillStyle = '#d8405a'; c.fillRect(x - s * .07, y - s * .4, s * .14, s * .8); c.fillRect(x - s * .48, y - s * .07, s * .96, s * .14);
  for (const side of [-1, 1]) {ell(c, x + side * s * .14, y - s * .5, s * .14, s * .08, side * .5); paint(c, '#d8405a', e * .8);}
}
export function kite(c, x, y, s, color, t, quiet) {
  const a = quiet ? -.2 : -.2 + Math.sin(t * 2.2 + x * .01) * .12, e = Math.max(1.4, s * .04); c.save(); c.translate(x, y); c.rotate(a);
  c.beginPath(); c.moveTo(0, s * .7); for (let i = 1; i <= 5; i++) c.quadraticCurveTo((i % 2 ? 1 : -1) * s * .16, s * (.7 + i * .12 - .06), 0, s * (.7 + i * .12)); c.lineWidth = e; c.strokeStyle = '#ffffffc0'; c.stroke(); for (const i of [2, 4]) {poly(c, [[-s * .1, s * (.66 + i * .12)], [s * .1, s * (.74 + i * .12)], [s * .1, s * (.66 + i * .12)], [-s * .1, s * (.74 + i * .12)]]); paint(c, color[0], e * .6);}
  poly(c, [[0, -s * .7], [s * .5, -s * .08], [0, s * .7], [-s * .5, -s * .08]]); paint(c, color[0], e); poly(c, [[0, -s * .7], [s * .5, -s * .08], [0, -s * .08]]); c.fillStyle = color[1]; c.fill(); poly(c, [[0, s * .7], [-s * .5, -s * .08], [0, -s * .08]]); c.fill(); poly(c, [[0, -s * .7], [s * .5, -s * .08], [0, s * .7], [-s * .5, -s * .08]]); paint(c, null, e); c.restore();
}
// A signpost with a board hanging from its arm. (x, y) is under the board and `spin` swings it round.
export function hangingSign(c, x, y, tall, k, spin = 0) {
  const px = x + 46 * k; ell(c, px, y, 14 * k, 4 * k); c.fillStyle = 'rgba(16,14,40,.3)'; c.fill();
  for (const [w, color] of [[11, INK], [6.5, '#a5682f']]) {line(c, px, y, px, y - tall - 26 * k, w * k, color); line(c, px, y - tall - 10 * k, x - 24 * k, y - tall - 10 * k, w * k * .8, color);} ell(c, px, y - tall - 28 * k, 6.5 * k, 6.5 * k); paint(c, '#ffd044', 1.8 * k);
  c.save(); c.translate(x, y - tall - 6 * k); c.scale(1, Math.cos(spin) || .01); for (const side of [-1, 1]) line(c, side * 15 * k, 0, side * 15 * k, 11 * k, 2 * k, INK); rr(c, -30 * k, 10 * k, 60 * k, 58 * k, 7 * k); paint(c, vertical(c, 10 * k, 68 * k, ['#d29052', '#8f5528']), 2.6 * k); c.restore();
}
// flag: 0 lies down, 1 stands up.
export function mailbox(c, x, y, s, flag = 0, lit = 0) {
  const e = Math.max(1.5, s * .032); if (lit) glow(c, x, y - s * .85, s * 1.1, '#ffe27a', lit * .8); ell(c, x, y, s * .34, s * .07); c.fillStyle = 'rgba(16,14,40,.3)'; c.fill(); c.lineJoin = 'round';
  rr(c, x - s * .08, y - s * .7, s * .16, s * .7, s * .03); paint(c, vertical(c, y - s * .7, y, ['#b9793f', '#6e4020']), e);
  c.beginPath(); c.moveTo(x - s * .42, y - s * .62); c.lineTo(x - s * .42, y - s * .92); c.arc(x - s * .2, y - s * .92, s * .22, Math.PI, Math.PI * 1.5); c.lineTo(x + s * .24, y - s * 1.14); c.arc(x + s * .24, y - s * .92, s * .22, Math.PI * 1.5, 0); c.lineTo(x + s * .46, y - s * .62); c.closePath(); paint(c, vertical(c, y - s * 1.14, y - s * .62, ['#5b8dff', '#2f55c8', '#1c327f']), e);
  c.beginPath(); c.moveTo(x - s * .42, y - s * .62); c.lineTo(x - s * .42, y - s * .92); c.arc(x - s * .2, y - s * .92, s * .22, Math.PI, 0); c.lineTo(x + s * .02, y - s * .62); c.closePath(); paint(c, vertical(c, y - s * 1.14, y - s * .62, ['#86aeff', '#3a63d6']), e); rr(c, x - s * .35, y - s * .9, s * .3, s * .07, s * .03); c.fillStyle = '#111b45'; c.fill(); crown(c, x - s * .2, y - s * .74, s * .17);
  c.save(); c.translate(x + s * .3, y - s * .84); c.rotate(lerp(Math.PI / 2, 0, clamp(flag))); line(c, 0, 0, 0, -s * .42, e * 2, INK); poly(c, [[0, -s * .44], [s * .24, -s * .36], [0, -s * .27]]); paint(c, '#ffd044', e); ell(c, 0, 0, s * .045, s * .045); paint(c, '#ffd044', e * .8); c.restore();
}

// ---------- The land ----------
export const LANDS = {
  morning:{hill:[['#b7dc92', '#86bd72'], ['#8fcf70', '#559a55']], grass:['#93d667', '#4c9a4c', '#2c6a42'], path:['#efd29a', '#c79a5c'], edge:'#3c7d46', leaf:['#d9f0a0', '#6fae5c', '#2a6149'], tint:.4, flower:['#fff', '#ffd044', '#ff8fb0']},
  sunset:{hill:[['#8c5a8c', '#653f78'], ['#8a6a3e', '#5d4040']], grass:['#a8913f', '#66683a', '#3c3f3c'], path:['#e0a879', '#93604f'], edge:'#4c4a34', leaf:['#ffc768', '#a8743a', '#4a2f3c'], tint:.58, flower:['#ff7a8a', '#ffd9a0', '#ff9b6a']}
};
function hills(c, W, y, scroll, k, rise, span, [a, b]) {
  c.beginPath(); c.moveTo(-5, y + 80 * k); for (let x = -5; x <= W + 12; x += 12) {const u = (x + scroll) / (span * k); c.lineTo(x, y - rise * k * (.55 + .3 * Math.sin(u * TAU) + .2 * Math.sin(u * TAU * 2.3 + 1)));} c.lineTo(W + 12, y + 80 * k); c.closePath(); c.fillStyle = vertical(c, y - rise * k, y + 30 * k, [a, b]); c.fill();
}
// A leafy tree, 104 × 112 with its foot at the bottom. Its leaves are the arcade's painted bush, clump upon clump.
const CLUMPS = [[[74, 60, 22], [30, 60, 22], [52, 66, 23], [38, 38, 24], [70, 40, 23], [53, 28, 24]], [[34, 66, 20], [72, 62, 23], [50, 60, 24], [34, 46, 21], [66, 38, 24], [46, 26, 22]], [[52, 70, 22], [28, 56, 20], [77, 54, 21], [44, 46, 25], [66, 34, 21], [48, 24, 19]]];
export function tree(g, land, kind) {
  const leaf = painting('architect/day/tree.png'), wood = g.createLinearGradient(44, 0, 60, 0); wood.addColorStop(0, '#a87449'); wood.addColorStop(1, '#5c3a26');
  g.beginPath(); g.moveTo(40, 110); g.quadraticCurveTo(47, 104, 47, 88); g.lineTo(48, 66); g.lineTo(57, 66); g.quadraticCurveTo(57, 98, 65, 110); g.quadraticCurveTo(52, 106, 40, 110); g.closePath(); paint(g, wood, 2.2);
  line(g, 51, 92, 41, 76, 5.4, INK); line(g, 51, 92, 41, 76, 2.8, '#8a5c3a'); line(g, 53, 86, 64, 72, 5, INK); line(g, 53, 86, 64, 72, 2.4, '#6f4930');
  for (const [x, y, q] of CLUMPS[kind]) {ell(g, x, y, q + 1.7, q + 1.7); g.fillStyle = INK; g.fill();}
  CLUMPS[kind].forEach(([x, y, q], i) => {
    ell(g, x, y, q, q); g.fillStyle = land.leaf[1]; g.fill(); g.save(); g.clip();
    if (leaf) {g.save(); g.translate(x, y); g.rotate(i * 1.9 + kind); g.drawImage(leaf, -q * 1.06, -q * 1.06, q * 2.12, q * 2.12); g.restore(); g.globalAlpha = land.tint; g.fillStyle = land.leaf[1]; g.fillRect(x - q, y - q, q * 2, q * 2); g.globalAlpha = 1;}
    const s = g.createRadialGradient(x - q * .45, y - q * .55, q * .1, x - q * .1, y - q * .1, q * 1.15); s.addColorStop(0, land.leaf[0]+'b0'); s.addColorStop(.45, land.leaf[1]+'20'); s.addColorStop(1, land.leaf[2]+'e0'); g.fillStyle = s; g.fillRect(x - q, y - q, q * 2, q * 2); g.restore();
  });
}
// Hills, trees, a fence and wandering croplings behind the road; then the road itself, with its top edge at y.
export function countryside(c, art, {W, H, y, k, t, scroll, quiet}) {
  const land = art.land; hills(c, W, y - 6 * k, scroll * .18, k, 66, 620, land.hill[0]); hills(c, W, y, scroll * .34, k, 36, 430, land.hill[1]);
  const span = W + 260 * k, ready = painting('architect/day/tree.png') ? 'leafy' : 'plain';
  for (let i = 0; i < 5; i++) {
    const s = (.82 + (i * 37 % 10) / 20) * k, x = wrap(i * span / 5 + i * 61 * k - scroll * .5, span) - 130 * k, foot = y - 4 * k, wood = art.sprite('tree-'+ready+i % 3, 208, 224, g => {g.scale(2, 2); tree(g, land, i % 3);});
    ell(c, x + 58 * s, foot, 34 * s, 5 * s); c.fillStyle = 'rgba(20,50,40,.25)'; c.fill();
    c.save(); c.translate(x + 52 * s, foot); c.rotate(quiet ? 0 : Math.sin(t * .9 + i * 1.7) * .014); c.drawImage(wood.canvas, -52 * s, -110 * s, 104 * s, 112 * s); c.restore();
  }
  FIELD.forEach(([name, big], i) => {const size = big * k, x = wrap(i * 610 * k + 260 * k + (quiet ? 0 : wandered(name, size, t)) - scroll * .72, 3050 * k) - 140 * k; if (x < W + 60 * k) cropling(c, name, x, y - 4 * k, size, {t, quiet});});
  // The fence keeps pace with the road.
  const gap = 58 * k; for (let i = -1; i < W / gap + 2; i++) {const x = i * gap - wrap(scroll * .86, gap), n = Math.floor(scroll * .86 / gap) + i; if (wrap(n, 14) > 8) continue; if (wrap(n, 14) < 8) for (const dy of [22, 11]) line(c, x, y + (4 - dy) * k, x + gap, y + (4 - dy) * k, 4.4 * k, '#8a5c34'); rr(c, x - 3.4 * k, y - 27 * k, 7 * k, 33 * k, 2 * k); paint(c, '#a8743f', 1.6 * k);}
  c.fillStyle = vertical(c, y - 4 * k, H, land.grass); c.fillRect(0, y - 2 * k, W, H - y + 4);
  road(c, land, W, H, y, k, scroll);
}
function road(c, land, W, H, y, k, scroll) {
  const a = y + 12 * k, b = y + 58 * k; c.beginPath(); c.moveTo(-5, a); for (let x = -5; x <= W + 10; x += 14) c.lineTo(x, a + Math.sin((x + scroll) / (37 * k)) * 2.2 * k); for (let x = W + 10; x >= -5; x -= 14) c.lineTo(x, b + Math.sin((x + scroll) / (29 * k) + 2) * 2.6 * k); c.closePath(); paint(c, vertical(c, a, b, land.path), 2 * k, land.edge);
  const span = W + 80 * k; c.fillStyle = 'rgba(90,55,25,.28)'; for (let i = 0; i < 16; i++) {const x = wrap(i * 97.3 * k - scroll, span) - 40 * k, v = (i * .618) % 1; ell(c, x, lerp(a + 7 * k, b - 7 * k, v), (4 + i % 4 * 2) * k, 2 * k); c.fill();}
  for (let i = 0; i < 18; i++) {const front = i % 3 === 0, x = wrap(i * 73.7 * k - scroll * (front ? 1.12 : 1), span) - 40 * k, fy = front ? Math.min(H - 6 * k, b + (12 + i % 5 * 5) * k) : y + 5 * k; c.fillStyle = land.flower[i % 3]; for (let n = 0; n < 5; n++) {const q = n / 5 * TAU; ell(c, x + Math.cos(q) * 3 * k, fy + Math.sin(q) * 3 * k, 2.3 * k, 2.3 * k); c.fill();} ell(c, x, fy, 1.9 * k, 1.9 * k); c.fillStyle = '#e59a2a'; c.fill();}
}

// The town's far roofs against the evening sky: two rows of houses with a light on here and there.
export function skyline(c, sprite, {W, H, k, scroll}) {
  for (const [row, speed, gap, base, tall, body, dark, rim] of [[0, .16, 96, 118, 1.05, '#9a3f86', '#6d2b75', '#ff9f8a'], [1, .3, 128, 84, 1.2, '#6f2d78', '#3f1a55', '#ff8f7a']]) for (let i = 0; i < 16; i++) {
    const span = 16 * gap * k, x = wrap(i * gap * k - scroll * speed, span) - 150 * k, n = (i * 7 + row * 3) % 5; if (x > W + 10 * k) continue;
    const s = sprite('far'+row+n, 150, 190, g => {
      const w = [92, 78, 110, 70, 100][n], y = 62 + [0, 16, 8, -8, 22][n], roof = [38, 46, 34, 58, 30][n], x0 = 75 - w / 2; g.fillStyle = vertical(g, y, 190, [body, dark]); g.fillRect(x0 + 5, y, w - 10, 190 - y);
      if (n % 2 === 0) {g.fillStyle = dark; g.fillRect(x0 + w * .66, y - roof * .86, 11, roof * .8); g.fillStyle = rim+'90'; g.fillRect(x0 + w * .66 + 9, y - roof * .86, 2, roof * .5);}
      poly(g, [[x0 - 4, y + 3], [75, y - roof], [x0 + w + 4, y + 3]]); g.fillStyle = vertical(g, y - roof, y, [dark, body]); g.fill(); g.lineWidth = 2; g.strokeStyle = rim+'b0'; g.beginPath(); g.moveTo(75, y - roof); g.lineTo(x0 + w + 4, y + 3); g.stroke();
      if (n === 3) {line(g, 75, y - roof, 75, y - roof - 15, 2.4, dark); poly(g, [[75, y - roof - 15], [88, y - roof - 11], [75, y - roof - 7]]); g.fillStyle = rim; g.fill();}
      for (let q = 0; q < 4; q++) {const lit = (q * 3 + n + row) % 4 < 2, wx = x0 + w * (q % 2 ? .64 : .24), wy = y + 14 + (q >> 1) * 34; g.fillStyle = lit ? '#ffd98a' : dark; rr(g, wx, wy, 12, 17, 3); g.fill(); if (lit) {g.fillStyle = dark; g.fillRect(wx + 5.2, wy, 1.6, 17);}}
    });
    c.drawImage(s.canvas, x, H - (base + 62) * k * tall, 150 * k * tall, 190 * k * tall);
  }
}

// ---------- Houses ----------
const WALLS = [['#fff3dc', '#e3c79a'], ['#ffe2cf', '#d7a58c'], ['#e4ecfa', '#a9b8d8'], ['#f5e8ff', '#c1a6d8']], TILES = [['#e2654c', '#a33a3c'], ['#4f8fd6', '#2a4f96'], ['#45a98a', '#22695f'], ['#e59a3c', '#a55f22'], ['#9a6cd0', '#563590']];
function tiles(g, x, y, w, h, [light, dark], size = 13) {
  g.save(); g.clip(); g.fillStyle = vertical(g, y, y + h, [light, dark]); g.fillRect(x, y, w, h); g.strokeStyle = 'rgba(40,14,40,.4)'; g.lineWidth = 1.5;
  for (let row = 0; row * size * .72 < h + size; row++) for (let i = -1; i < w / size + 1; i++) {g.beginPath(); g.arc(x + (i + (row % 2 ? .5 : 0)) * size + size / 2, y + row * size * .72, size / 2, 0, Math.PI); g.stroke();} g.restore();
}
function windowAt(g, x, y, w, h, lit, shutters = '#3f7f73') {
  if (shutters) for (const side of [-1, 1]) {rr(g, x + side * w * .78 - w * .22, y - h / 2, w * .44, h, 2); paint(g, shutters, 1.8);}
  rr(g, x - w / 2 - 3, y - h / 2 - 3, w + 6, h + 6, 3); paint(g, '#8a5a34', 1.8); g.fillStyle = lit ? vertical(g, y - h / 2, y + h / 2, ['#fff2b0', '#ffb84a']) : vertical(g, y - h / 2, y + h / 2, ['#8fb6e0', '#41608f']); g.fillRect(x - w / 2, y - h / 2, w, h); line(g, x, y - h / 2, x, y + h / 2, 2.4, '#8a5a34'); line(g, x - w / 2, y, x + w / 2, y, 2.4, '#8a5a34');
}
// A house for Market Street, drawn in a 210 × 250 space with its foot at the bottom. The big window is where the
// neighbor looks out: its middle is HOUSE.window.
export const HOUSE = {w:210, h:250, window:{x:145, y:168, w:62, h:58}, door:{x:60, y:248}};
export function cottage(sprite, seed, lit) {
  return sprite('house'+seed+lit, HOUSE.w, HOUSE.h, g => {
    const r = seeded(seed * 97 + 5), wall = WALLS[seed % 4], roof = TILES[(seed * 3 + 1) % 5], h = HOUSE.h, top = 92, trim = ['#8a4b34', '#3d5a8f', '#4b6b46'][seed % 3];
    rr(g, 142, 8, 24, 56, 3); paint(g, '#b36a52', 2.4); rr(g, 138, 5, 32, 10, 3); paint(g, '#8a4b3c', 2.2);
    g.fillStyle = vertical(g, top, h, wall); g.fillRect(14, top, 182, h - top); g.lineWidth = 3; g.strokeStyle = INK; g.strokeRect(14, top, 182, h - top - 1);
    for (const x of [17, 193, 99]) line(g, x, top + 4, x, h - 3, 7, trim); line(g, 16, top + 34, 194, top + 34, 6, trim); line(g, 190, h - 4, 166, h - 34, 5, trim);
    g.fillStyle = '#8b8aa3'; g.fillRect(14, h - 12, 182, 11); g.strokeRect(14, h - 12, 182, 11);
    // The roof has a small gable with a round window.
    const outline = () => poly(g, [[4, top + 8], [36, 30], [174, 30], [206, top + 8]]); outline(); tiles(g, 0, 28, 210, 80, roof, 14); outline(); paint(g, null, 3);
    poly(g, [[66, top + 7], [66, 58], [92, 34], [118, 58], [118, top + 7]]); paint(g, wall[0], 2.6); poly(g, [[58, 64], [92, 30], [126, 64], [118, 66], [92, 42], [66, 66]]); paint(g, roof[1], 2.4); windowAt(g, 92, 76, 22, 24, lit || r() > .5, null);
    const w = HOUSE.window; rr(g, w.x - w.w / 2 - 5, w.y - w.h / 2 - 5, w.w + 10, w.h + 10, 4); paint(g, '#8a5a34', 2.2); g.fillStyle = lit ? vertical(g, w.y - w.h / 2, w.y + w.h / 2, ['#fff2b0', '#ffb84a']) : '#33436b'; g.fillRect(w.x - w.w / 2, w.y - w.h / 2, w.w, w.h);
    rr(g, w.x - w.w / 2 - 6, w.y + w.h / 2 + 4, w.w + 12, 13, 3); paint(g, '#a5682f', 2); for (let i = 0; i < 7; i++) {ell(g, w.x - 32 + i * 11, w.y + w.h / 2 + 3, 5.5, 5); paint(g, ['#ff7a9a', '#ffd044', '#fff'][i % 3], 1.3);}
    const d = HOUSE.door; g.beginPath(); g.moveTo(d.x - 24, d.y); g.lineTo(d.x - 24, d.y - 58); g.arc(d.x, d.y - 58, 24, Math.PI, 0); g.lineTo(d.x + 24, d.y); g.closePath(); paint(g, vertical(g, d.y - 82, d.y, [TILES[(seed + 2) % 5][0], TILES[(seed + 2) % 5][1]]), 2.8); for (const dx of [-8, 8]) line(g, d.x + dx, d.y - 74, d.x + dx, d.y - 3, 1.5, '#1b173366'); ell(g, d.x + 14, d.y - 34, 3.6, 3.6); paint(g, '#ffd044', 1.4); rr(g, d.x - 12, d.y - 46, 22, 7, 2); paint(g, '#ffd98a', 1.6);
    g.fillStyle = '#8b8aa3'; g.fillRect(d.x - 30, h - 7, 60, 7); g.strokeRect(d.x - 30, h - 7, 60, 7);
  });
}
// A roof to run along: `w` wide, with its ridge at the top and the house going down out of sight.
export function rooftop(sprite, seed, w, h) {
  return sprite('roof'+seed+'/'+Math.round(w), w + 24, h, g => {
    const r = seeded(seed * 53 + 3), wall = WALLS[(seed + 2) % 4].map(n => tone(n, '#3b2a63', .42)), roof = TILES[seed % 5], tall = 40; g.fillStyle = vertical(g, tall, h, wall); g.fillRect(20, tall - 2, w - 16, h); g.lineWidth = 3; g.strokeStyle = INK; g.strokeRect(20, tall - 2, w - 16, h);
    const n = Math.max(1, Math.floor((w - 40) / 74)); for (let i = 0; i < n; i++) windowAt(g, 20 + (w - 16) * (i + .5) / n, tall + 44, 24, 30, r() > .35, ['#3f7f73', '#8a4b4b', '#4b5a94'][seed % 3]);
    const shape = () => poly(g, [[15, 8], [w + 9, 8], [w + 22, tall + 4], [2, tall + 4]]); shape(); tiles(g, 0, 6, w + 24, tall, roof, 15); shape(); paint(g, null, 3); rr(g, 8, 2, w + 8, 11, 5); paint(g, vertical(g, 2, 13, [tone(roof[0], '#ffffff', .4), roof[0]]), 2.6);
  });
}
export function chimney(c, x, y, k, t, quiet) {
  rr(c, x - 12 * k, y - 44 * k, 24 * k, 46 * k, 2 * k); paint(c, vertical(c, y - 44 * k, y, ['#b3705c', '#74404a']), 2.4 * k); rr(c, x - 16 * k, y - 50 * k, 32 * k, 10 * k, 3 * k); paint(c, '#8f5249', 2.2 * k);
  if (!quiet) for (let i = 0; i < 3; i++) {const u = (t * .3 + i / 3) % 1; ell(c, x + Math.sin(u * 5 + i) * 7 * k - u * 16 * k, y - (54 + u * 56) * k, (5 + u * 11) * k, (5 + u * 9) * k); c.fillStyle = 'rgba(255,236,246,'+(1 - u) * .34+')'; c.fill();}
}

// ---------- The mine ----------
export function crystal(c, x, y, s, hue, lit = 0) {
  const [a, b] = hue; if (lit) glow(c, x, y - s * .5, s * 1.5, a, lit * .65); c.lineJoin = 'round';
  for (const [dx, tall, lean] of [[-.3, .62, -.16], [.3, .72, .2], [0, 1.1, .03]]) {const u = x + dx * s, q = s * .19; poly(c, [[u - q, y], [u - q * .9 + lean * s, y - tall * s * .72], [u + lean * s * 1.25, y - tall * s], [u + q * .95 + lean * s, y - tall * s * .66], [u + q, y]]); paint(c, vertical(c, y - tall * s, y, [a, b]), Math.max(1.4, s * .035)); poly(c, [[u - q * .3, y - 2], [u - q * .2 + lean * s, y - tall * s * .7], [u + lean * s * 1.25, y - tall * s], [u + q * .3 + lean * s * .4, y - 2]]); c.fillStyle = '#ffffff55'; c.fill();}
}
// A lamp on a post that lights when Leo's cart rolls by.
export function mineLamp(c, x, y, k, lit) {
  if (lit) glow(c, x, y - 70 * k, 74 * k * (.7 + lit * .3), '#ffc85a', lit); for (const [w, color] of [[7, INK], [4, '#8a5a34']]) line(c, x, y, x, y - 62 * k, w * k, color); rr(c, x - 9 * k, y - 84 * k, 18 * k, 24 * k, 4 * k); paint(c, lit ? '#ffe7a0' : '#3a4a66', 2.2 * k); if (lit) {ell(c, x, y - 71 * k, 4 * k, 6.5 * k * (.6 + lit * .4)); c.fillStyle = '#ff8f2a'; c.fill();} rr(c, x - 11 * k, y - 87 * k, 22 * k, 6 * k, 2 * k); paint(c, '#ffcf5a', 1.8 * k);
}
// A mine cart with its wheels on (0, 0), about 112 wide. back(c) and front(c) draw what rides in it.
export function cart(c, x, y, k, angle, turn, inside, color = ['#8f9bbd', '#4d587d']) {
  c.save(); c.translate(x, y); c.rotate(angle); c.scale(k, k); c.lineJoin = 'round'; inside?.(c);
  poly(c, [[-56, -62], [56, -62], [44, -14], [-44, -14]]); paint(c, vertical(c, -62, -14, color), 3.2); rr(c, -60, -68, 120, 11, 5); paint(c, '#ffcf5a', 2.8); for (const u of [-34, 0, 34]) line(c, u * 1.06, -56, u * .86, -16, 2.6, '#2b335399'); for (const u of [-46, 46]) {ell(c, u * .98, -50, 2.6, 2.6); c.fillStyle = '#e6ecff'; c.fill();} rr(c, -17, -51, 34, 26, 4); paint(c, '#c8344c', 2.2); crown(c, 0, -38, 19);
  rr(c, -48, -17, 96, 8, 3); paint(c, '#3a3352', 2.2); for (const u of [-28, 28]) {ell(c, u, -11, 12, 12); paint(c, '#6d7391', 3); for (let i = 0; i < 4; i++) {const a = turn + i * TAU / 8; line(c, u + Math.cos(a) * 9, -11 + Math.sin(a) * 9, u - Math.cos(a) * 9, -11 - Math.sin(a) * 9, 2, '#c6cde2');} ell(c, u, -11, 3.6, 3.6); paint(c, '#ffd044', 1.4);} c.restore();
}

// ---------- Stamps ----------
// A postage stamp, `w` × `h`, with a perforated edge. picture(g) draws in a w × h space.
export function stamp(c, x, y, w, h, picture, {a = 0, faded = 0, border = '#fffaf0', hot = 0} = {}) {
  c.save(); c.translate(x, y); c.rotate(a); if (hot) {c.shadowColor = '#ffd044'; c.shadowBlur = 26 * hot;} else {c.shadowColor = '#00000066'; c.shadowBlur = 9; c.shadowOffsetY = 4;}
  const n = Math.round(w / 9), m = Math.round(h / 9), q = w / n * .3, dx = w / n, dy = h / m; c.beginPath(); c.moveTo(-w / 2, -h / 2);
  for (let i = 0; i < n; i++) {c.lineTo(-w / 2 + (i + .5) * dx - q, -h / 2); c.arc(-w / 2 + (i + .5) * dx, -h / 2, q, Math.PI, 0, true);} c.lineTo(w / 2, -h / 2); for (let i = 0; i < m; i++) {c.lineTo(w / 2, -h / 2 + (i + .5) * dy - q); c.arc(w / 2, -h / 2 + (i + .5) * dy, q, -Math.PI / 2, Math.PI / 2, true);} c.lineTo(w / 2, h / 2); for (let i = 0; i < n; i++) {c.lineTo(w / 2 - (i + .5) * dx + q, h / 2); c.arc(w / 2 - (i + .5) * dx, h / 2, q, 0, Math.PI, true);} c.lineTo(-w / 2, h / 2); for (let i = 0; i < m; i++) {c.lineTo(-w / 2, h / 2 - (i + .5) * dy + q); c.arc(-w / 2, h / 2 - (i + .5) * dy, q, Math.PI / 2, -Math.PI / 2, true);} c.closePath(); c.fillStyle = border; c.fill(); c.shadowColor = 'transparent';
  const b = Math.max(6, w * .055); c.save(); c.beginPath(); c.rect(-w / 2 + b, -h / 2 + b, w - b * 2, h - b * 2); c.clip(); c.translate(-w / 2, -h / 2); picture(c); if (faded) {c.fillStyle = 'rgba(214,206,226,'+faded+')'; c.fillRect(0, 0, w, h);} c.restore(); c.lineWidth = 1.4; c.strokeStyle = '#1b173355'; c.strokeRect(-w / 2 + b, -h / 2 + b, w - b * 2, h - b * 2); c.restore();
}
// The round mark that cancels a stamp when its route is finished.
export function postmark(c, x, y, q, words, a = -.24, alpha = .82, color = '#c81e3c') {
  c.save(); c.translate(x, y); c.rotate(a); c.globalAlpha *= alpha; c.strokeStyle = c.fillStyle = color; for (const [r, w] of [[1, .07], [.7, .035]]) {ell(c, 0, 0, q * r, q * r); c.lineWidth = q * w; c.stroke();} for (let i = 0; i < 3; i++) {c.beginPath(); for (let n = 0; n <= 12; n++) c.lineTo(q * (1.06 + n / 12 * 1.1), q * ((i - 1) * .34 + Math.sin(n * 1.05) * .07)); c.lineWidth = q * .06; c.stroke();} crown(c, 0, -q * .17, q * .52, color, 0); c.font = 'italic 900 '+q * .4+'px "Barlow Condensed","Arial Narrow",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(words, 0, q * .3); c.restore();
}
