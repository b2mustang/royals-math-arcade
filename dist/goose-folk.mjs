// The folk of the Great Goose Chase: Fennel the fox, Marigold the goose who runs the Harvest Fair, and her five goslings.
// Fennel and Marigold are painted pieces hung on small skeletons, with faces drawn from how they feel. The goslings are
// drawn. docs/art-brief/cut/folk.py cuts the pieces and prints where each one sits.
import {loadPainting, painting} from './painted-art.mjs';

const FENNEL = 'folk/fennel.webp', MARIGOLD = 'folk/marigold.webp', INK = '#1b1226', LINE = '#3e2018', TAU = Math.PI * 2;
export const loadNeighbors = () => Promise.all([FENNEL, MARIGOLD].map(loadPainting));
const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n)), mix = (a, b, k) => a + (b - a) * k;
function ell(c, x, y, rx, ry, angle = 0) {c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), angle, 0, TAU);}
function paint(c, fill, line = 0, edge = LINE) {if (fill) {c.fillStyle = fill; c.fill();} if (line) {c.lineWidth = line; c.strokeStyle = edge; c.stroke();}}
const turn = (c, x, y, a, draw) => {c.save(); c.translate(x, y); c.rotate(a); c.translate(-x, -y); draw(); c.restore();};
const shade = (c, x, y, rx, ry) => {ell(c, x, y, rx, ry); c.fillStyle = 'rgba(22,16,40,.3)'; c.fill();};
// What each of them was doing a moment ago, so one pose melts into the next.
const before = new WeakMap();
function settle(c, who, goal, t, quiet) {
  const key = c.canvas || c, all = before.get(key) || {}; before.set(key, all); const was = all[who], dt = was ? t - was.t : -1;
  if (!was || quiet || dt < 0 || dt > .4) return (all[who] = {t, now:{...goal}}).now;
  const k = 1 - Math.exp(-dt * 12); for (const n in goal) was.now[n] = mix(was.now[n], goal[n], k); was.t = t; return was.now;
}
// Big eyes that look around, blink, and shut when happy. `at` lists [x, y, rx, ry, side] for each one.
function eyes(c, at, {t, quiet, open = 1, happy = 0, look = 0, down = 0, iris = ['#7a3a12', '#e08a1e', '#ffd25e'], lash = 0}) {
  const shut = happy < .5 && !quiet && t % 4.1 < .13;
  for (const [x, y, rx, ry, side] of at) {
    if (happy > .5) {c.beginPath(); c.arc(x, y + ry * .45, rx * 1.02, Math.PI * 1.1, Math.PI * 1.9); paint(c, null, rx * .36); continue;}
    if (shut) {c.beginPath(); c.arc(x, y - ry * .25, rx * .95, .25, Math.PI - .25); paint(c, null, rx * .34); continue;}
    const h = ry * open, gx = x + look * rx * .24, gy = y + down * ry * .2; ell(c, x, y, rx, h); paint(c, '#fffaf0', rx * .2); c.save(); ell(c, x, y, rx, h); c.clip();
    const g = c.createLinearGradient(0, gy - ry * .7, 0, gy + ry * .8); g.addColorStop(0, iris[0]); g.addColorStop(.45, iris[1]); g.addColorStop(1, iris[2]); ell(c, gx, gy, rx * .8, ry * .8); paint(c, g); ell(c, gx, gy, rx * .5, ry * .54); paint(c, '#1c0e18'); c.restore();
    ell(c, gx + rx * .24, gy - ry * .34, rx * .3, rx * .34); paint(c, '#fff'); ell(c, gx - rx * .3, gy + ry * .3, rx * .13, rx * .14); paint(c, '#ffffffcc');
    c.beginPath(); c.ellipse(x, y, rx, h, 0, Math.PI * 1.08, Math.PI * 1.92); paint(c, null, rx * .36); if (lash) {c.beginPath(); for (const a of [1.12, 1.24]) {const q = side < 0 ? a : 3 - a, px = Math.cos(q * Math.PI), py = Math.sin(q * Math.PI); c.moveTo(x + px * rx, y + py * h); c.lineTo(x + px * rx * 1.42, y + py * h * 1.25 - 1);} paint(c, null, rx * .24);}
  }
}

// ---------- Fennel ----------
// Where each piece sits: its place on the sheet, its size, and its place on the whole figure. He looks to the right.
const F = {head:[2, 2, 196, 223, 297, 93], torso:[202, 2, 184, 205, 317, 259], tail:[2, 229, 228, 164, 131, 335], arm:[234, 229, 76, 157, 274, 379], farThigh:[314, 229, 81, 154, 405, 431], thigh:[399, 229, 99, 153, 327, 431], sleeve:[2, 397, 84, 149, 269, 264], shin:[90, 397, 78, 97, 318, 543], farShin:[172, 397, 69, 93, 411, 541], foot:[245, 397, 104, 65, 412, 605]};
const F_TALL = 577, F_FLOOR = 671, F_MID = 405, THIGH = 85, SHIN = 80;
// Angles in turns of the joint, in radians. Arms: 0 hangs down and plus lifts the arm out to its own side. A minus elbow folds
// the paw in. With hands at 1 the far arm is in front of him.
const F_POSES = {
  calm:{near:.07, nearFold:-.2, far:.08, farFold:-.3, nod:0, lean:0, sink:0, hands:0}, shy:{near:.16, nearFold:-1.02, far:.2, farFold:-1.2, nod:.09, lean:.02, sink:4, hands:1},
  worried:{near:.2, nearFold:-2.3, far:.3, farFold:-2.2, nod:.07, lean:.03, sink:7, hands:1}, happy:{near:.32, nearFold:-.5, far:2.25, farFold:.35, nod:-.05, lean:-.02, sink:0, hands:0},
  shh:{near:.12, nearFold:-.6, far:.52, farFold:-2.62, nod:.05, lean:.06, sink:3, hands:1}
};
// open: eyelids. happy: eyes shut in a smile. worry: brows. smile: mouth corners. mouth: how far it is open. ears: back when worried.
const F_FEELINGS = {
  calm:{open:1, happy:0, worry:0, smile:.8, mouth:0, blush:.35}, shy:{open:.9, happy:0, worry:.6, smile:.5, mouth:0, blush:1}, worried:{open:1.08, happy:0, worry:1, smile:-.8, mouth:.25, blush:.3},
  happy:{open:1, happy:1, worry:0, smile:1.2, mouth:1, blush:.8}, shh:{open:1.05, happy:0, worry:.5, smile:0, mouth:.32, blush:.3}
};
// Fennel stands s tall with his feet at (x, y). o = {t, quiet, run (0 to 1), phase, face (1 looks right), mood, carry (draws what
// hangs from his front paw, with the paw at the origin), medal, look (-1 looks back), lift, shadow, who (tells two on one canvas apart)}
export function fennel(c, x, y, s, {t = 0, quiet = false, run = 0, phase = 0, face = 1, mood = 'calm', carry = null, medal = false, look = 0, lift = 0, shadow = true, who = 'fennel'} = {}) {
  if (shadow) shade(c, x, y, s * .24, s * .04); const img = painting(FENNEL); if (!img) return false; if (!F_POSES[mood]) mood = 'calm'; if (quiet) run = 0;
  const p = settle(c, who, {...F_POSES[mood], ...F_FEELINGS[mood], run, carry:carry ? 1 : 0, look}, t, quiet), still = 1 - p.run, glad = clamp(p.happy), u = s / F_TALL; run = p.run;
  const wave = (speed, off = 0) => quiet ? 0 : Math.sin(t * speed + off), part = (name, dx = 0, dy = 0) => {const [sx, sy, w, h, ox, oy] = F[name]; c.drawImage(img, sx, sy, w, h, ox + dx, oy + dy, w, h);};
  c.save(); c.translate(x, y - lift); c.scale(face * u, u); c.imageSmoothingQuality = 'high'; c.lineCap = c.lineJoin = 'round';
  // Legs swing from the hip and fold at the knee as they come forward. The lower paw always meets the ground.
  const leg = (beat, side) => {const q = Math.sin(phase + beat), up = Math.max(0, Math.cos(phase + beat)); return {hip:run * (-.14 - .74 * q) + p.sink * (side ? -.03 : -.018), knee:run * (.28 + 1.15 * up) + p.sink * .04, foot:run * (.1 * q - .25 * up)};};
  const legs = [leg(0, 0), leg(Math.PI, 1)], reach = Math.max(...legs.map(l => THIGH * Math.cos(l.hip) + SHIN * Math.cos(l.hip + l.knee))), drop = THIGH + SHIN - reach, bounce = run * Math.abs(Math.sin(phase + .6)) * 18, bob = glad * still * Math.abs(wave(5)) * 8;
  c.translate(-F_MID, -F_FLOOR + drop - bounce - bob); if (run) {c.translate(F_MID, 462); c.rotate(run * (.13 + .03 * Math.sin(phase * 2))); c.translate(-F_MID, -462);}
  turn(c, 352, 474, .1 + .09 * wave(glad > .5 ? 9 : 2) + run * (.12 + .18 * Math.sin(phase * 2 - .8)) - clamp(p.worry) * still * .28, () => part('tail'));
  const bodyTurn = p.lean + .01 * wave(1.5) * still, breath = .008 * wave(2.2) * still, body = draw => {c.save(); c.translate(F_MID, 462); c.rotate(bodyTurn); c.scale(1 - breath * .6, 1 + breath); c.translate(-F_MID, -462); draw(); c.restore();};
  // His front arm holds out whatever he carries, and the other one swings as he runs.
  const swing = run * Math.sin(phase), wag = glad * still * wave(9);
  const near = mix(p.near + .03 * wave(2), -.05 + .95 * swing, run), nearFold = mix(p.nearFold, -1.2 - .3 * swing, run), hold = p.carry, far = mix(mix(p.far + .03 * wave(2, .5) + wag * .12, .1 + .9 * swing, run), .74 + .06 * Math.sin(phase * 2) * run, hold), farFold = mix(mix(p.farFold + wag * .3, 1.25 - .25 * swing, run), .62, hold);
  const joint = () => {ell(c, 304, 386, 26, 19); paint(c, '#d8702c', 2.4);}, arm = (a, fold) => turn(c, 322, 294, a, () => {turn(c, 304, 386, fold, () => {joint(); part('arm');}); part('sleeve');});
  const farArm = () => {
    c.save(); c.translate(478, 294); c.scale(-.95, .95); c.translate(-322, -294); arm(far, farFold); c.restore();
    if (carry && hold > .5) {const e = [-18, 92], h = [16, 122], spin = ([a, b], q) => [a * Math.cos(q) - b * Math.sin(q), a * Math.sin(q) + b * Math.cos(q)], f = spin(h, far + farFold), g = spin(e, far); c.save(); c.translate(478 - (g[0] + f[0]) * .95, 294 + (g[1] + f[1]) * .95); c.rotate(-bodyTurn - run * .13 + .1 * wave(3) + run * .16 * Math.sin(phase * 2)); c.scale(1 / u, 1 / u); carry(c, s); c.restore();}
  };
  if (p.hands < .5) body(farArm);
  const lower = (which, l, hx, kx, foot, dx) => {c.save(); c.translate(dx * run, 0); turn(c, hx, 465, l.hip, () => {turn(c, kx, 550, l.knee, () => {turn(c, kx - 6, 622, l.foot, () => part('foot', ...foot)); ell(c, kx, 552, 33, 24); paint(c, '#525c38'); part(which === 'far' ? 'farShin' : 'shin');}); part(which === 'far' ? 'farThigh' : 'thigh');}); c.restore();};
  lower('far', legs[1], 446, 443, [0, 0], -30); lower('near', legs[0], 372, 360, [-92, 1], 22); ell(c, 402, 462, 66, 20); paint(c, '#4c5634');
  body(() => {
    part('torso');
    if (medal) {const mx = 384, my = 398, sway = .05 * wave(2.4); turn(c, mx, 340, sway, () => {c.beginPath(); c.moveTo(mx - 26, 334); c.lineTo(mx - 5, my - 10); c.lineTo(mx + 14, my - 10); c.lineTo(mx + 34, 336); c.lineTo(mx + 18, 334); c.lineTo(mx + 4, my - 30); c.lineTo(mx - 10, 332); c.closePath(); paint(c, '#d02a44', 2.6); ell(c, mx + 4, my + 12, 27, 27); paint(c, '#ffcf49', 3.4); ell(c, mx + 4, my + 12, 19, 19); paint(c, '#ffe89a', 2, '#c5852f'); c.save(); c.translate(mx + 4, my + 13); c.beginPath(); c.moveTo(-11, 8); c.lineTo(-13, -7); c.lineTo(-5, -1); c.lineTo(0, -10); c.lineTo(5, -1); c.lineTo(13, -7); c.lineTo(11, 8); c.closePath(); paint(c, '#d02a44'); c.restore();});}
    const nod = p.nod + .022 * wave(1.2, .6) * still + run * .04 * Math.sin(phase * 2 - 1) - run * .08 + glad * still * .04 * wave(5, .4), back = clamp(-p.look);
    // Looking back turns his whole head the other way.
    turn(c, 407, 300, nod, () => {c.save(); if (back > .5) {c.translate(407, 0); c.scale(-1, 1); c.translate(-407, 0);} c.translate(0, p.sink * .5 + 1.4 * wave(2.2, -.7) * still); foxHead(c, part, p, {t, quiet, wave, glad}); c.restore();});
    if (p.hands >= .5) farArm(); arm(near, nearFold);
  });
  c.restore(); return true;
}
function foxHead(c, part, p, {t, quiet, wave, glad}) {
  part('head'); const worry = clamp(p.worry), glance = quiet ? 0 : clamp(Math.sin(t * .6) * 4 - 2.7) * (1 - glad), cheek = p.blush * .55;
  c.globalAlpha = cheek; for (const [x, y, rx] of [[352, 266, 17], [463, 262, 10]]) {ell(c, x, y, rx, 8); c.fillStyle = '#ff6f5a'; c.fill();} c.globalAlpha = 1;
  eyes(c, [[374, 238, 15, 18, -1], [446, 236, 11, 16.5, 1]], {t, quiet, open:p.open, happy:glad, look:.35 + glance * .7, down:worry * .15});
  // Brows: up in the middle when he worries.
  if (glad < .5) {c.beginPath(); c.moveTo(354, 213 + worry * 5); c.quadraticCurveTo(371, 205 - worry * 2, 391, 211 - worry * 9); c.moveTo(434, 210 - worry * 9); c.quadraticCurveTo(448, 204 - worry * 1, 461, 212 + worry * 5); paint(c, null, 5.4, '#5a2416');}
  const s = p.smile, open = p.mouth, my = 291, lx = 383, rx = 463; c.lineCap = 'round';
  if (open < .12) {c.beginPath(); c.moveTo(lx, my - 9 * s); c.quadraticCurveTo(404, my + 7 * s + 1, 429, my + 1); c.quadraticCurveTo(449, my + 5 * s, rx, my - 9 * s); paint(c, null, 3.6); return;}
  const mouth = () => {c.beginPath(); if (s > .4) {c.moveTo(lx + 8, my - 5); c.quadraticCurveTo(429, my + 4, rx - 6, my - 6); c.quadraticCurveTo(452, my + 18 * open, 428, my + 19 * open); c.quadraticCurveTo(404, my + 17 * open, lx + 8, my - 5);} else c.ellipse(430, my + 6, s < -.3 ? 15 : 9, 5 + 9 * open + (s < -.3 ? wave(7) : 0), 0, 0, TAU); c.closePath();};
  mouth(); paint(c, '#7c2430'); c.save(); mouth(); c.clip(); ell(c, 430, my + (s > .4 ? 20 * open : 17), 15, 9); paint(c, '#ff9290'); c.restore(); mouth(); paint(c, null, 3.2);
}

// ---------- Marigold ----------
const M = {dress:[2, 2, 212, 375, 84, 279], neck:[218, 2, 169, 165, 140, 146], wing:[391, 2, 66, 156, 107, 369], sleeve:[2, 381, 60, 112, 111, 285], hat:[66, 381, 179, 108, 122, 100], foot:[249, 381, 104, 76, 143, 640], collar:[357, 381, 112, 52, 137, 281]};
const M_TALL = 612, M_FLOOR = 713, M_MID = 192, M_WAIST = 440;
const M_POSES = {
  calm:{near:.1, nearFold:-.24, far:.1, farFold:-.24, nod:0, lean:0, hands:0}, happy:{near:.4, nearFold:-.5, far:2.2, farFold:.4, nod:-.05, lean:-.02, hands:0}, cheer:{near:2.1, nearFold:.5, far:2.15, farFold:.5, nod:-.08, lean:0, hands:0},
  worried:{near:.3, nearFold:-2, far:.35, farFold:-2, nod:.06, lean:.02, hands:1}, hug:{near:.5, nearFold:-.95, far:.55, farFold:-.95, nod:.12, lean:.03, hands:1}
};
const M_FEELINGS = {calm:{happy:0, worry:0, mouth:0}, happy:{happy:1, worry:0, mouth:.8}, cheer:{happy:1, worry:0, mouth:1}, worried:{happy:0, worry:1, mouth:.25}, hug:{happy:1, worry:0, mouth:0}};
// Marigold stands s tall with her feet at (x, y). o = {t, quiet, face (1 looks right), run, phase, mood, shine, waist (true shows
// her from the waist up, with her waist at (x, y))}
export function marigold(c, x, y, s, {t = 0, quiet = false, face = 1, run = 0, phase = 0, mood = 'calm', shine = 1, waist = false, shadow = true, lift = 0, who = 'marigold'} = {}) {
  if (shine) {const g = c.createRadialGradient(x, y - s * .5, 0, x, y - s * .5, s * .75); g.addColorStop(0, 'rgba(255,226,122,'+.5 * shine+')'); g.addColorStop(1, 'rgba(255,226,122,0)'); c.fillStyle = g; c.fillRect(x - s, y - s * 1.3, s * 2, s * 1.7);}
  if (shadow && !waist) shade(c, x, y, s * .2, s * .036); const img = painting(MARIGOLD); if (!img) return false; if (!M_POSES[mood]) mood = 'calm'; if (quiet) run = 0;
  const p = settle(c, who, {...M_POSES[mood], ...M_FEELINGS[mood], run}, t, quiet), still = 1 - p.run, glad = clamp(p.happy), u = s / M_TALL; run = p.run;
  const wave = (speed, off = 0) => quiet ? 0 : Math.sin(t * speed + off), part = (name, dx = 0, dy = 0) => {const [sx, sy, w, h, ox, oy] = M[name]; c.drawImage(img, sx, sy, w, h, ox + dx, oy + dy, w, h);}, bounce = run * Math.abs(Math.sin(phase)) * 14 + (waist ? 0 : glad * still * Math.abs(wave(5)) * (mood === 'cheer' ? 12 : 6));
  c.save(); c.translate(x, y - lift); c.scale(face * u, u); c.imageSmoothingQuality = 'high'; c.lineCap = c.lineJoin = 'round'; c.translate(-M_MID, -(waist ? M_WAIST : M_FLOOR));
  if (waist) {c.beginPath(); c.rect(-300, -200, 1000, M_WAIST + 200); c.clip();} else for (const [beat, dx] of [[Math.PI, 34], [0, -22]]) {const q = run * Math.sin(phase + beat), up = run * Math.max(0, Math.cos(phase + beat)) * 22; c.save(); c.translate(dx, -up); turn(c, 182, 600, -q * .42, () => part('foot')); c.restore();}
  c.translate(0, -bounce); const lean = p.lean + .01 * wave(1.5) * still + run * .06 * Math.sin(phase), breath = .008 * wave(2.2); c.translate(M_MID, 640); c.rotate(lean); c.scale(1 - breath * .5, 1 + breath * .6); c.translate(-M_MID, -640);
  const wag = glad * still * wave(9) * (mood === 'hug' ? .08 : 1), swing = run * Math.sin(phase) * .35, arm = (a, fold) => turn(c, 142, 306, a, () => {turn(c, 140, 380, fold, () => part('wing')); part('sleeve');});
  const near = p.near + .03 * wave(2) + swing + (mood === 'cheer' ? wag * .12 : 0), nearFold = p.nearFold + (mood === 'cheer' ? wag * .3 : 0), far = p.far + .03 * wave(2, .6) - swing + wag * .12, farFold = p.farFold + wag * .3, farArm = () => {c.save(); c.translate(244, 306); c.scale(-.94, .94); c.translate(-142, -306); arm(far, farFold); c.restore();};
  if (p.hands < .5) farArm(); part('dress');
  const nod = p.nod + .025 * wave(1.3, .6) * still + run * .05 * Math.sin(phase * 2) + glad * still * .05 * wave(5, .5);
  turn(c, 190, 296, nod, () => {
    // Her lower beak opens below the painted one.
    if (p.mouth > .08) {const a = p.mouth * .34; turn(c, 238, 226, a, () => {c.beginPath(); c.moveTo(234, 218); c.lineTo(286, 236); c.quadraticCurveTo(288, 246, 276, 247); c.quadraticCurveTo(250, 246, 234, 234); c.closePath(); paint(c, '#d9581a', 3);}); c.beginPath(); c.moveTo(238, 222); c.lineTo(284, 238); c.lineTo(276, 238 + 30 * a); c.lineTo(240, 236); c.closePath(); paint(c, '#7c2430');}
    part('neck'); c.globalAlpha = .5; ell(c, 208, 205, 12, 7); c.fillStyle = '#ff8a5a'; c.fill(); c.globalAlpha = 1; eyes(c, [[213, 180, 9.5, 12.5, -1]], {t, quiet, happy:glad, look:.4, down:p.worry * .2, iris:['#1c3a6a', '#2f6fc8', '#8fd0ff'], lash:1});
    if (p.worry > .2) {c.beginPath(); c.moveTo(202, 164); c.quadraticCurveTo(212, 159, 222, 155); paint(c, null, 3.4, '#8a5a1c');} turn(c, 200, 180, -.05 + .02 * wave(1.3), () => part('hat', -2, 3));
  });
  part('collar'); if (p.hands >= .5) farArm(); arm(near, nearFold); c.restore(); return true;
}

// ---------- The goslings ----------
// Five golden little ones, each in a bib of a different color.
export const BIBS = ['#e2574c', '#3f8fe0', '#39a878', '#9a6ad8', '#f08a2e'];
// A gosling, s tall with its feet at (x, y). o = {t, quiet, face, run, phase, lift, shell (1 sits in an egg, 2 wears a bit of it), happy, bib}
export function gosling(c, x, y, s, {t = 0, quiet = false, face = 1, run = 0, phase = 0, lift = 0, shell = 0, happy = false, bib = 0, shadow = true} = {}) {
  const w = Math.max(1, s * .026), walk = quiet ? 0 : run, sway = walk * Math.sin(phase) * .13 + (quiet ? 0 : Math.sin(t * 2.6 + x) * .025), hop = walk * Math.abs(Math.sin(phase)) * s * .08 + lift, flap = quiet ? .1 : happy ? .55 + Math.sin(t * 17 + x) * .5 : Math.sin(t * 2 + x) * .1 + walk * .4 * Math.sin(phase * 2);
  if (shadow) shade(c, x, y, s * .24, s * .05); c.save(); c.translate(x, y - hop); c.scale(face, 1); c.lineCap = c.lineJoin = 'round';
  const down = (cx, cy, r) => {const g = c.createRadialGradient(cx - r * .3, cy - r * .4, r * .1, cx, cy, r * 1.1); g.addColorStop(0, '#fff6b8'); g.addColorStop(.6, '#ffdb56'); g.addColorStop(1, '#eca832'); return g;}, wing = (side, a) => {c.save(); c.translate(side * s * .17, -s * .38); c.scale(side, 1); c.rotate(-a); c.beginPath(); c.moveTo(-s * .02, -s * .05); c.bezierCurveTo(s * .1, -s * .08, s * .17, s * .02, s * .15, s * .14); c.lineTo(s * .1, s * .11); c.lineTo(s * .085, s * .17); c.lineTo(s * .04, s * .12); c.bezierCurveTo(-s * .02, s * .1, -s * .05, s * .02, -s * .02, -s * .05); c.closePath(); paint(c, '#ffcf45', w * .9); c.restore();};
  if (shell !== 1) for (const side of [-1, 1]) {const beat = phase + (side > 0 ? 0 : Math.PI), f = walk * Math.sin(beat) * s * .1, up = walk * Math.max(0, Math.cos(beat)) * s * .07; c.beginPath(); c.moveTo(side * s * .085, -s * .16); c.lineTo(side * s * .085 + f, -up - s * .015); paint(c, null, s * .062); paint(c, null, s * .034, '#f08a24'); c.beginPath(); c.moveTo(side * s * .085 + f - s * .035, -up - s * .035); c.quadraticCurveTo(side * s * .085 + f + s * .06, -up - s * .06, side * s * .085 + f + s * .12, -up - s * .005); c.lineTo(side * s * .085 + f - s * .04, -up); c.closePath(); paint(c, '#f59a34', w * .8);}
  c.rotate(sway); wing(1, flap * 1.2 + .1); ell(c, 0, -s * .29, s * .225, s * .2); paint(c, down(0, -s * .29, s * .22), w);
  // The bib is tied behind, with a round white collar.
  c.save(); ell(c, 0, -s * .29, s * .225, s * .2); c.clip(); c.beginPath(); c.moveTo(-s * .3, -s * .43); c.quadraticCurveTo(0, -s * .3, s * .3, -s * .43); c.lineTo(s * .3, -s * .2); c.quadraticCurveTo(0, -s * .09, -s * .3, -s * .2); c.closePath(); paint(c, BIBS[bib % 5], w * .9); c.beginPath(); c.moveTo(-s * .24, -s * .235); c.quadraticCurveTo(0, -s * .13, s * .24, -s * .235); paint(c, null, w * .8, '#ffffff90'); c.restore(); ell(c, 0, -s * .29, s * .225, s * .2); paint(c, null, w);
  wing(-1, flap + .1); ell(c, s * .02, -s * .455, s * .15, s * .045); paint(c, '#fffaf0', w * .8);
  const hx = s * .035, hy = -s * .68; c.beginPath(); for (const a of [-.5, 0, .45]) {c.moveTo(hx + a * s * .05, hy - s * .2); c.quadraticCurveTo(hx + a * s * .12, hy - s * .3, hx + a * s * .28, hy - s * .3);} paint(c, null, w * 1.5, '#e09a26'); ell(c, hx, hy, s * .235, s * .215); paint(c, down(hx, hy, s * .23), w);
  for (const [dx, r] of [[-.13, .038], [.17, .03]]) {ell(c, hx + dx * s, hy + s * .07, s * r, s * r * .6); c.fillStyle = '#ff8f6ab0'; c.fill();}
  const blink = !quiet && (t + x * .013) % 3.3 < .12; for (const [dx, r] of [[-.055, .05], [.125, .042]]) {if (happy || blink) {c.beginPath(); if (happy) c.arc(hx + dx * s, hy + s * .005, s * r * .9, Math.PI * 1.1, Math.PI * 1.9); else c.arc(hx + dx * s, hy - s * .03, s * r * .9, .2, Math.PI - .2); paint(c, null, w * 1.2);} else {ell(c, hx + dx * s, hy - s * .015, s * r * .86, s * r * 1.15); c.fillStyle = '#2a1626'; c.fill(); ell(c, hx + dx * s + s * .013, hy - s * .036, s * .015, s * .018); c.fillStyle = '#fff'; c.fill();}}
  c.beginPath(); c.moveTo(hx + s * .005, hy + s * .045); c.quadraticCurveTo(hx + s * .07, hy + s * .005, hx + s * .14, hy + s * .05); c.quadraticCurveTo(hx + s * .075, hy + s * (happy ? .15 : .09), hx + s * .005, hy + s * .045); c.closePath(); paint(c, '#ff9a2e', w * .9); if (happy) {ell(c, hx + s * .074, hy + s * .085, s * .032, s * .018); c.fillStyle = '#a8323a'; c.fill();}
  const zig = (y0, up) => {c.beginPath(); c.moveTo(-s * .3, y0); for (let i = 1; i <= 8; i++) c.lineTo(-s * .3 + i * s * .075, y0 + (i % 2 ? up : 0));};
  if (shell === 1) {c.rotate(-sway); zig(-s * .34, s * .09); c.bezierCurveTo(s * .34, s * .02, s * .18, s * .05, 0, s * .05); c.bezierCurveTo(-s * .18, s * .05, -s * .34, s * .02, -s * .3, -s * .34); c.closePath(); const g = c.createLinearGradient(0, -s * .3, 0, s * .05); g.addColorStop(0, '#fff7da'); g.addColorStop(1, '#eacb8c'); paint(c, g, w);}
  if (shell) {c.save(); c.translate(hx, hy - s * .02); c.rotate(-.12); c.beginPath(); c.moveTo(-s * .225, -s * .06); for (let i = 1; i <= 6; i++) c.lineTo(-s * .225 + i * s * .075, -s * (i % 2 ? .125 : .06)); c.bezierCurveTo(s * .2, -s * .26, s * .1, -s * .33, 0, -s * .33); c.bezierCurveTo(-s * .1, -s * .33, -s * .2, -s * .26, -s * .225, -s * .06); c.closePath(); paint(c, '#fff4d2', w); c.restore();}
  c.restore();
}
