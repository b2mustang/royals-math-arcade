// Leo's two friends, jointed like he is. Dot the lamb walks on two legs in a blue tunic: painted pieces hung on a small
// skeleton, with a face drawn from Dot's feelings. Tally the owl has the head and wings of her own painting on a drawn body.
// docs/art-brief/LEO.md says how both were cut.
import {loadPainting, painting} from './painted-art.mjs';

export const DOT = 'dot/dot.webp';
const OWL = 'tally/tally.webp', INK = '#1b1226', TAU = Math.PI * 2;
export const loadCompanions = () => Promise.all([DOT, OWL].map(loadPainting));
export const loadDot = () => loadPainting(DOT);
const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n)), mix = (a, b, k) => a + (b - a) * k;
const calm = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : {matches:false};
const clock = () => performance.now() / 1000;
function ell(c, x, y, rx, ry, angle = 0) {c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), angle, 0, TAU);}
function paint(c, fill, line = 0, edge = INK) {if (fill) {c.fillStyle = fill; c.fill();} if (line) {c.lineWidth = line; c.strokeStyle = edge; c.stroke();}}

// ---------- Dot ----------
// Where each piece sits: its place on the sheet, its size, and its place in the painting it was cut from. Leo's clothes are
// on Dot's body already. The head, hooves and tail move there from the lamb's painting. Dot looks to the right.
const SHEET_DOT = {head:[2, 2, 213, 203, 127, 3], torso:[219, 2, 118, 188, 86, 145], hand:[341, 2, 49, 83, 154, 349], sleeve:[2, 209, 59, 81, 53, 167], tail:[65, 209, 56, 74, 3, 144], nearEar:[125, 209, 84, 62, 90, 71], thigh:[213, 209, 87, 62, 76, 314], farThigh:[304, 209, 58, 58, 143, 315], farEar:[2, 294, 55, 55, 323, 69], bag:[61, 294, 66, 55, 2, 4], shin:[131, 294, 66, 53, 76, 348], foot:[201, 294, 45, 50, 224, 371], farShin:[250, 294, 56, 48, 143, 347], cuff:[310, 294, 59, 47, 45, 219]};
const TALL = 463, FLOOR = 432, MID = 141, HEAD_AT = [-94, -34], THIGH = 30, SHIN = 78;
// Angles in turns of the joint, in radians. Arms: 0 hangs down and plus lifts the arm out to its own side. A minus elbow folds
// the hoof in. With hands at 1 the arms are in front of the head, and tuck draws the legs up.
const DOT_POSES = {
  stand:{near:.04, nearFold:-.34, far:.02, farFold:-.3, nod:0, lean:0, sink:0, hands:0, tuck:0},
  cheer:{near:1.72, nearFold:.72, far:1.78, farFold:.7, nod:-.06, lean:-.02, sink:0, hands:1, tuck:0},
  scared:{near:.3, nearFold:-2.62, far:.22, farFold:-2.62, nod:.08, lean:.04, sink:9, hands:1, tuck:0},
  held:{near:.5, nearFold:-.9, far:1.3, farFold:.5, nod:-.04, lean:0, sink:0, hands:0, tuck:.55}
};
// open: eyelids. happy: eyes shut in a smile. worry: brows. smile: mouth corners. mouth: how far it is open. ears: up or down.
const DOT_FEELINGS = {
  stand:{open:1, happy:0, worry:0, smile:1, mouth:0, ears:0}, cheer:{open:1, happy:1, worry:0, smile:1.3, mouth:1, ears:.42},
  scared:{open:1.1, happy:0, worry:1, smile:-1, mouth:.6, ears:-.5}, held:{open:1, happy:1, worry:0, smile:1.3, mouth:.55, ears:.2}
};
// The little ones at Meadowbrook's school wear the same clothes in other colors. Each takes the blue somewhere else.
const TUNICS = {green:[.42, 1, .5], gold:[1, .72, .16], plum:[.66, .36, .82]};
const dyed = {};
function sheetFor(img, dress) {
  if (!dress || !TUNICS[dress] || typeof document === 'undefined') return img; if (dyed[dress]?.from === img) return dyed[dress].sheet;
  const s = document.createElement('canvas'), [r, g, b] = TUNICS[dress]; s.width = img.naturalWidth; s.height = img.naturalHeight; const x = s.getContext('2d'); x.drawImage(img, 0, 0);
  try {
    const d = x.getImageData(0, 0, s.width, s.height), p = d.data;
    for (let i = 0; i < p.length; i += 4) {const blue = clamp((p[i + 2] - p[i] - 24) / 30); if (!blue) continue; const v = p[i + 2] * 1.04; p[i] = mix(p[i], v * r, blue); p[i + 1] = mix(p[i + 1], v * g, blue); p[i + 2] = mix(p[i + 2], v * b, blue);}
    x.putImageData(d, 0, 0);
  } catch {return img;}
  dyed[dress] = {from:img, sheet:s}; return s;
}
// What each Dot was doing a moment ago, so one pose melts into the next.
const before = new WeakMap();
function settle(c, who, goal, t, quiet) {
  const key = c.canvas || c, all = before.get(key) || {}; before.set(key, all); const was = all[who], dt = was ? t - was.t : -1;
  if (!was || quiet || dt < 0 || dt > .4) return (all[who] = {t, now:{...goal}}).now;
  const k = 1 - Math.exp(-dt * 13); for (const n in goal) was.now[n] = mix(was.now[n], goal[n], k); was.t = t; return was.now;
}
// Dot's feet are at (x, y) and Dot is h tall. mood is stand, cheer, scared or held. o = {t, quiet, run (0 to 1), phase, lift (how
// far off the ground), face (1 looks right), dress (one of TUNICS for another lamb), who (tells two on one canvas apart)}
export function drawDot(c, mood, x, y, h, {t = clock(), quiet = calm.matches, run = 0, phase = t * 13, lift = 0, face = -1, dress = '', who = dress} = {}) {
  const img = painting(DOT); if (!img) return false;
  const art = sheetFor(img, dress), u = h / TALL; if (!DOT_POSES[mood]) mood = 'stand'; if (quiet) run = lift = 0;
  const p = settle(c, who, {...DOT_POSES[mood], ...DOT_FEELINGS[mood], run, air:clamp(lift / (h * .2))}, t, quiet), still = 1 - p.run, scared = clamp(p.worry), glad = clamp(p.happy);
  const wave = (speed, off = 0) => quiet ? 0 : Math.sin(t * speed + off), shake = scared * wave(43) * 1.5; run = p.run;
  const part = (name, dx = 0, dy = 0) => {const [sx, sy, w, tall, ox, oy] = SHEET_DOT[name]; c.drawImage(art, sx, sy, w, tall, ox + dx, oy + dy, w, tall);};
  const turn = (px, py, a, draw) => {c.save(); c.translate(px, py); c.rotate(a); c.translate(-px, -py); draw(); c.restore();};
  c.save(); c.translate(x, y); c.scale(face * u, u); c.imageSmoothingQuality = 'high'; c.lineCap = c.lineJoin = 'round';

  // Legs swing from the hip and fold at the knee as they come forward. The lower hoof always meets the ground.
  const leg = (beat, side) => {
    const s = Math.sin(phase + beat), up = Math.max(0, Math.cos(phase + beat)), tuck = Math.max(p.air, p.tuck);
    return {hip:run * (-.12 - .7 * s) - tuck * (side ? .75 : .3) + p.sink * (side ? -.035 : -.02), knee:run * (.3 + 1.05 * up) + tuck * (side ? 1.15 : .95) + p.sink * .045, foot:run * (.1 * s - .25 * up) + tuck * .2};
  };
  const legs = [leg(0, 0), leg(Math.PI, 1)], reach = Math.max(...legs.map(l => THIGH * Math.cos(l.hip) + SHIN * Math.cos(l.hip + l.knee))), drop = THIGH + SHIN - reach;
  const bounce = run * Math.abs(Math.sin(phase + .6)) * 13, bob = glad * still * (1 - p.air) * Math.abs(wave(5.2)) * 7 * (mood === 'held' ? 0 : 1);
  // Dot stretches on leaving the ground.
  c.translate(shake, 0); c.scale(1 - p.air * .035, 1 + p.air * .05); c.translate(-MID, -FLOOR + drop - bounce - bob);
  if (run) {c.translate(MID, 317); c.rotate(run * (.1 + .025 * Math.sin(phase * 2))); c.translate(-MID, -317);}
  turn(98, 324, .16 + .1 * wave(glad ? 13 : 2.4) + run * .2 * Math.sin(phase * 2) - scared * .3, () => part('tail', 44, 150));
  const lower = (which, l, hx, kx, cuff, dx) => {c.save(); c.translate(dx * run, 0); turn(hx, 324, l.hip, () => {
    turn(kx, 354, l.knee, () => {turn(cuff[0], cuff[1], l.foot, () => part('foot', cuff[0] - 241, cuff[1] - 383)); ell(c, kx, 354, 24, 17); paint(c, '#6a4936'); part(which === 'far' ? 'farShin' : 'shin');});
    ell(c, hx, 327, 25, 17); paint(c, '#6a4936'); part(which === 'far' ? 'farThigh' : 'thigh');
  }); c.restore();};
  const bodyTurn = p.lean + .012 * wave(1.6) * still, breath = (.009 + scared * .012) * wave(scared > .5 ? 8 : 2.3) * still;
  const body = draw => {c.save(); c.translate(MID, 317); c.rotate(bodyTurn); c.scale(1 - breath * .6, 1 + breath); c.translate(-MID, -317); draw(); c.restore();};

  // Arms swing against the legs. At a cheer they wave, one after the other.
  const swing = run * Math.sin(phase), out = p.air * .85 * (1 - p.hands) * (glad > .5 ? .2 : 1), wag = glad * still * (mood === 'held' ? .25 : 1);
  const near = mix(p.near + .035 * wave(2.1) + wag * .16 * wave(9.4), -.05 + .75 * swing, run) + out, nearFold = mix(p.nearFold + wag * .24 * wave(9.4, -.8) + scared * .05 * wave(23), -1.3 - .25 * swing, run);
  const far = mix(p.far + .035 * wave(2.1, .5) + wag * .16 * wave(9.4, 1.9), .1 + .7 * swing, run) + out, farFold = mix(p.farFold + wag * .24 * wave(9.4, 1.1) + scared * .05 * wave(23, 1), 1.5 - .2 * swing, run);
  // The forearm and its rolled cuff turn together at the elbow.
  const arm = (a, fold) => turn(92, 190, a, () => {ell(c, 77, 236, 22, 21); paint(c, '#2f5fc4', 3, '#221a42'); part('sleeve'); turn(77, 238, fold, () => {part('hand', 77 - 178, 252 - 358); part('cuff');});});
  const nearArm = () => arm(near, nearFold), farArm = () => {c.save(); c.translate(188, 190); c.scale(-.96, .96); c.translate(-92, -190); arm(far, farFold); c.restore();};

  if (p.hands < .5) body(farArm);
  lower('far', legs[1], 173, 172, [170, 389], -17); lower('near', legs[0], 108, 107, [104, 394], 14);
  ell(c, 142, 320, 40, 13); paint(c, '#5e3f30');
  body(() => {
    part('torso');
    if (!dress) turn(189, 286, .06 * wave(2.3, .6) + run * .3 * Math.sin(phase * 2) + p.air * .35 - bodyTurn, () => {c.save(); c.translate(189, 286); c.scale(.86, .86); part('bag', -35, -10); c.restore();});
    if (p.hands >= .5 && p.hands < .8) farArm(); if (p.hands < .5) nearArm();
    // The head follows the body a moment later.
    const nod = p.nod + .025 * wave(1.3, .6) * still + run * .05 * Math.sin(phase * 2 - 1) - run * .06 - p.air * .06 + glad * still * .05 * wave(5.2, .4), glance = quiet ? 0 : clamp(Math.sin(t * .7) * 4 - 2.6) * still * (1 - glad) * (1 - scared);
    turn(146, 172, nod, () => {c.save(); c.translate(HEAD_AT[0], HEAD_AT[1] + p.sink * .5 + 1.6 * wave(2.3, -.7) * still); dotHead(c, part, turn, p, {t, quiet, glance, wave, run, phase, glad, scared}); c.restore();});
    if (p.hands >= .8) farArm(); if (p.hands >= .5) nearArm();
  });
  c.restore(); return true;
}
// Dot's head: ears that lift and droop, and a face drawn from the feelings above. Places are in the lamb's painting, facing right.
function dotHead(c, part, turn, p, {t, quiet, glance, wave, run, phase, glad, scared}) {
  const ink = '#4a2d24', flick = quiet ? 0 : .22 * Math.max(0, Math.sin(t * 15)) * clamp(Math.sin(t * .9 + 1) * 9 - 8), flap = p.ears + run * .22 * Math.sin(phase * 2 - .8) + p.air * .5 + glad * .1 * wave(10.4);
  turn(331, 96, -(flap < 0 ? flap * .45 : flap), () => part('farEar')); part('head'); turn(166, 98, flap + flick, () => part('nearEar'));
  const shut = glad > .5 ? 0 : quiet || scared > .5 ? 0 : t % 4.3 < .13 ? 1 : 0, look = glance * 3.5;
  for (const [ex, ey, rx, ry, side] of [[303, 125, 9.5, 16, 1], [225, 128, 14.5, 18, -1]]) {
    if (glad > .5) {c.beginPath(); c.arc(ex, ey + 8, rx * 1.02, Math.PI * 1.1, Math.PI * 1.9); paint(c, null, 5.5, ink); continue;}
    if (shut) {c.beginPath(); c.arc(ex, ey - 4, rx * .95, .25, Math.PI - .25); paint(c, null, 5, ink); continue;}
    // Wide, scared eyes show white around a smaller iris.
    const wide = scared, iris = 1 - .24 * wide, gx = ex + look * side * -.2 + look + wide * 1.2, gy = ey + wide * 1.5;
    ell(c, ex, ey, rx * (1 + .1 * wide), ry * p.open); paint(c, wide > .05 ? '#fffdf8' : '#241636', 3.4, ink); c.save(); ell(c, ex, ey, rx * (1 + .1 * wide), ry * p.open); c.clip();
    ell(c, gx, gy, rx * iris, ry * iris); paint(c, '#241636'); const g = c.createLinearGradient(0, gy - ry * .4, 0, gy + ry); g.addColorStop(0, '#2b4fae00'); g.addColorStop(.55, '#3f7fe0'); g.addColorStop(1, '#8fd0ff'); ell(c, gx, gy, rx * iris * .86, ry * iris * .9); paint(c, g);
    ell(c, gx, gy + 1, rx * iris * .44, ry * iris * .46); paint(c, '#1a1030'); c.restore();
    ell(c, gx + rx * .22, gy - ry * .4, rx * .34, rx * .4); paint(c, '#fff'); ell(c, gx - rx * .3, gy + ry * .42, rx * .16, rx * .17); paint(c, '#ffffffcc');
    c.beginPath(); c.ellipse(ex, ey, rx * (1 + .1 * wide), ry * p.open, 0, Math.PI * 1.12, Math.PI * 1.88); paint(c, null, 5, ink);
  }
  if (scared > .05) {c.globalAlpha = scared; c.beginPath(); c.moveTo(209, 107); c.quadraticCurveTo(222, 101, 238, 95); c.moveTo(293, 96); c.quadraticCurveTo(302, 100, 310, 107); paint(c, null, 4.5, ink); c.globalAlpha = 1;}
  // Nose and mouth.
  c.beginPath(); c.moveTo(271, 152); c.quadraticCurveTo(283, 147, 296, 151); c.quadraticCurveTo(292, 161, 284, 162); c.quadraticCurveTo(275, 161, 271, 152); c.closePath(); paint(c, '#f29a94', 3.4, ink);
  const my = 175, s = p.smile, open = Math.max(p.mouth, .34 * run * (1 - scared)), lx = 262 + glad * 1, rx = 300 - scared * 6; c.beginPath(); c.moveTo(284, 162); c.lineTo(284, my - (s < 0 ? 4 : 2)); paint(c, null, 3.4, ink);
  if (open < .08) {c.beginPath(); c.moveTo(lx, my - 4 * s); c.quadraticCurveTo(272, my + 7 * s, 284, my - 2); c.quadraticCurveTo(293, my + 6 * s, rx, my - 5 * s); paint(c, null, 4, ink); return;}
  const mouth = () => {
    c.beginPath();
    if (s > 0) {c.moveTo(lx, my - 4); c.quadraticCurveTo(284, my + 3, rx, my - 5); c.quadraticCurveTo(rx, my + 19 * open, 282, my + 20 * open); c.quadraticCurveTo(lx + 1, my + 18 * open, lx, my - 4);}
    else {c.moveTo(lx + 6, my + 9); c.quadraticCurveTo(270, my - 6, 283, my - 5); c.quadraticCurveTo(294, my - 4, rx, my + 8); c.quadraticCurveTo(rx - 4, my + 12 + 9 * open, 282, my + 8 + 11 * open + wave(19)); c.quadraticCurveTo(lx + 8, my + 11 + 8 * open, lx + 6, my + 9);}
    c.closePath();
  };
  mouth(); paint(c, '#8c2f3a'); c.save(); mouth(); c.clip(); ell(c, 283, my + 22 * open + (s > 0 ? 0 : 6), 13, 9); paint(c, '#ff9d9a'); c.restore(); mouth(); paint(c, null, 3.6, ink);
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
