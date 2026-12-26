// Leo's two friends, jointed like he is. The lamb is the arcade's painted lamb with legs that walk and a head that
// nods. Tally the owl has the head and wings of her own painting (docs/art-brief/LEO.md says how they were cut) on a drawn body.
import {loadPainting, painting} from './painted-art.mjs';

const LAMB = {stand:'keys/lamb-stand.png', scared:'keys/lamb-scared.png'}, OWL = 'tally/tally.webp', INK = '#1b1226', TAU = Math.PI * 2;
export const loadCompanions = () => Promise.all([...Object.values(LAMB), OWL].map(loadPainting));
export const loadLamb = () => Promise.all(Object.values(LAMB).map(loadPainting));
const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n)), mix = (a, b, k) => a + (b - a) * k;
const calm = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : {matches:false};
const clock = () => performance.now() / 1000;
function ell(c, x, y, rx, ry, angle = 0) {c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), angle, 0, TAU);}
function paint(c, fill, line = 0, edge = INK) {if (fill) {c.fillStyle = fill; c.fill();} if (line) {c.lineWidth = line; c.strokeStyle = edge; c.stroke();}}

// ---------- The lamb ----------
// Places in the painting: each leg's box, the joint it swings on and its turn in the walk. The lamb looks to the left.
const LEGS = [[238, 322, 54, 84, 266, 334, .5], [300, 326, 60, 92, 332, 338, 0], [110, 334, 54, 92, 138, 344, 0], [174, 342, 54, 92, 201, 352, .5]];
const HEAD = [[-9, -9], [250, -9], [300, 80], [300, 138], [246, 138], [244, 165], [224, 190], [166, 204], [100, 203], [58, 192], [36, 150], [-9, 130]];
const trace = (c, pts) => {c.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) c.lineTo(p[0], p[1]); c.closePath();};
// Its feet are at (x, y) and it is h tall. o = {t, quiet, run (0 to 1), phase, lift (how far off the ground it is), face (1 looks right)}
export function drawLamb(c, mood, x, y, h, {t = clock(), quiet = calm.matches, run = 0, phase = t * 13, lift = 0, face = -1} = {}) {
  const scared = mood === 'scared' && painting(LAMB.scared), img = scared || painting(LAMB.stand); if (!img) return false;
  const happy = mood === 'cheer', w = img.naturalWidth, tall = img.naturalHeight, u = h / tall; if (quiet) {run = lift = 0;}
  const wave = (speed, off = 0) => quiet ? 0 : Math.sin(t * speed + off), air = clamp(lift / (h * .22)), bounce = run * Math.abs(Math.sin(phase));
  c.save(); c.translate(x, y); c.scale(-face * u, u); c.imageSmoothingQuality = 'high';
  if (scared) {c.translate(quiet ? 0 : Math.sin(t * 46) * 1.6, 0); c.scale(1 - .012 * wave(9), 1 + .02 * wave(9)); c.drawImage(img, -w / 2, -tall); c.restore(); return true;}
  // It breathes, stretches as it leaves the ground and squashes as it lands.
  const push = .016 * wave(2.4) * (1 - run) + air * .07 - (happy && !quiet ? (1 - air) * .045 : 0) + run * (.03 - .06 * (1 - bounce / Math.max(run, .01)));
  c.translate(0, -run * bounce * 20); c.scale(1 - push * .7, 1 + push); c.rotate(run * .05 * Math.sin(phase * 2)); c.translate(-w / 2, -tall);
  for (const [lx, ly, lw, lh, px, py, beat] of LEGS) {
    const a = phase + beat * TAU, hind = px > 230 ? 1 : -1, step = Math.cos(a), turn = run * .5 * step + air * .42 * hind;
    c.save(); c.translate(px, py - run * Math.max(0, Math.sin(a)) * 12); c.rotate(turn); c.translate(-px, -py); c.drawImage(img, lx, ly, lw, lh, lx, ly, lw, lh); c.restore();
  }
  c.save(); c.beginPath(); c.rect(-20, -20, w + 40, tall + 40); trace(c, HEAD); for (const [lx, , lw, lh, , py] of LEGS) c.rect(lx, py, lw, lh + 12); c.clip('evenodd'); c.drawImage(img, 0, 0); c.restore();
  ell(c, 158, 190, 74, 26); paint(c, '#e9dcd2');
  // The head follows the body a moment later.
  const nod = .03 * wave(1.3, .6) * (1 - run) + run * .06 * Math.sin(phase * 2 - 1) - air * .1, glance = quiet ? 0 : .06 * clamp(Math.sin(t * .7) * 4 - 2.6);
  c.save(); c.translate(155, 196); c.rotate(nod + glance); c.translate(-155, -196 + 2.4 * wave(2.4, -.7) * (1 - run)); c.save(); c.beginPath(); trace(c, HEAD); c.clip(); c.drawImage(img, 0, 0); c.restore();
  const shut = happy ? 1 : quiet ? 0 : (t % 4.3 < .13 ? 1 : 0);
  if (shut) {
    c.lineCap = 'round'; for (const [ex, ey, rx, ry] of [[78, 124, 13, 20], [157, 128, 18, 21]]) {
      ell(c, ex, ey, rx, ry); paint(c, '#fde6d2'); c.beginPath(); if (happy) c.arc(ex, ey + 6, rx * .82, Math.PI * 1.1, Math.PI * 1.9); else c.arc(ex, ey - 6, rx * .8, .2, Math.PI - .2); paint(c, null, 5.5, '#4a2d24');
    }
    if (happy) {c.beginPath(); c.moveTo(86, 172); c.quadraticCurveTo(102, 196, 118, 172); c.closePath(); paint(c, '#d9566a', 3.6, '#4a2d24');}
  }
  c.restore(); c.restore(); return true;
}

// ---------- Tally ----------
const SHEET = {head:[2, 2, 239, 202, 672, 21], wing:[2, 206, 131, 131, 998, 245]}, Q = .62;
// Her feet are at (x, y) and she is s tall. fly keeps her in the air on beating wings. o = {t, quiet, alarm, fly, happy, face}
export function drawTally(c, x, y, s, {t = clock(), quiet = calm.matches, alarm = false, fly = false, happy = false, face = 1} = {}) {
  const img = painting(OWL); if (!img) return false;
  const wave = (speed, off = 0) => quiet ? 0 : Math.sin(t * speed + off), u = s * .0021, w = Math.max(.9, s * .02), beat = alarm ? 23 : happy ? 17 : 12.5, flap = fly || alarm || happy;
  const rise = fly ? -wave(beat, .9) * s * .018 : 0, puff = 1 + .025 * wave(2.2) * (flap ? 0 : 1), tilt = .05 * wave(1.1, .4) + (quiet ? 0 : .16 * clamp(Math.sin(t * .53) * 5 - 3.8)) + (alarm ? .05 * wave(31) : 0);
  c.save(); c.translate(x, y + rise); c.scale(face, 1); c.imageSmoothingQuality = 'high'; c.lineJoin = c.lineCap = 'round';
  // Wings beat from the shoulder, faster down than up. At rest they lie along her sides.
  const swing = quiet ? .2 : Math.sin(t * beat + .35 * Math.sin(t * beat)), rest = 1.24 + .05 * wave(2.2, .5) - (quiet ? 0 : .3 * Math.max(0, Math.sin(t * 13)) * clamp(Math.sin(t * .81 + 2) * 9 - 8));
  const wing = side => {
    const [sx, sy, a, b, ox, oy] = SHEET.wing; c.save(); c.scale(side, 1); c.translate(s * .19, -s * .35); c.rotate((flap ? .28 + swing * .82 : rest) - .8); c.scale(u * .94, u * (flap ? .94 : .86)); c.drawImage(img, sx, sy, a, b, ox - 1036, oy - 286, a / Q, b / Q); c.restore();
  };
  // Tail, feet and body.
  for (const a of [-.34, 0, .34]) {c.save(); c.translate(0, -s * .1); c.rotate(a + .04 * wave(3)); ell(c, 0, s * .06, s * .05, s * .12); paint(c, '#4c3a9c', w); c.restore();}
  if (flap) {wing(-1); wing(1);}
  for (const side of [-1, 1]) {const fy = fly ? -s * .015 + rise * .4 : 0; for (const d of [-.034, 0, .034]) {ell(c, side * s * .095 + d * s, fy - s * .012, s * .02, s * .034); paint(c, '#ffb13b', w * .8);}}
  c.save(); c.translate(0, -s * .24); c.scale(2 - puff, puff);
  const g = c.createLinearGradient(-s * .24, -s * .2, s * .24, s * .2); g.addColorStop(0, '#d5793a'); g.addColorStop(.5, '#a04a30'); g.addColorStop(1, '#5f2c44'); ell(c, 0, 0, s * .235, s * .225); paint(c, g, w * 1.2);
  c.save(); ell(c, -s * .012, s * .03, s * .165, s * .19); const cream = c.createLinearGradient(-s * .15, 0, s * .16, s * .1); cream.addColorStop(0, '#ffe3bd'); cream.addColorStop(1, '#cf9c93'); paint(c, cream); c.clip();
  // Three rows of soft breast feathers.
  for (let r = 0; r < 3; r++) for (let i = -2; i <= 2; i++) {c.beginPath(); c.arc((i + (r % 2) / 2) * s * .075, -s * .02 + r * s * .062, s * .04, .25, Math.PI - .25); paint(c, null, w * .9, '#b5776a');}
  c.restore(); c.restore();
  if (!flap) {wing(-1); wing(1);}
  // Her head, with lids that close behind her glasses.
  const [sx, sy, a, b, ox, oy] = SHEET.head; c.save(); c.translate(0, -s * .3 + s * .008 * wave(2.2, -.6)); c.rotate(tilt); c.scale(u, u); c.translate(-862, -322); c.drawImage(img, sx, sy, a, b, ox, oy, a / Q, b / Q);
  const shut = happy ? 1 : quiet || alarm ? 0 : t % 3.7 < .14 ? 1 : 0;
  if (shut) for (const [ex, ey, rx, ry] of [[769, 214, 43, 44], [919, 214, 50, 50]]) {
    ell(c, ex, ey, rx, ry); paint(c, '#9a4f35'); c.beginPath(); if (happy) c.arc(ex, ey + 16, rx * .62, Math.PI * 1.1, Math.PI * 1.9); else c.arc(ex, ey - 10, rx * .72, .25, Math.PI - .25); paint(c, null, 10);
  }
  c.restore(); c.restore(); return true;
}
