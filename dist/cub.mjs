// Leo as a cub, for Keys of the Kingdom. He is the arcade's one painting of young Leo (keys/leo-cub-idle.png), cut into whole
// limbs and hung on a skeleton in Blender (docs/art-brief/blender/crew.py), so he can run, wave, reach, carry Dot and look up in
// wonder. His eyes, brows and mouth are drawn from how he feels.
import {loadPainting, painting} from './painted-art.mjs';
import {drawDot} from './companions.mjs';
import {TAU, clamp, mix, skeleton, memory, settle, follow, chain, give, walker} from './puppet.mjs';
import {character} from './net-paint.mjs';
import * as skin from './cub-skin.mjs';

const FILE = 'crew/cub.webp', TALL = 598, INK = '#3a1d12';
export const loadCub = () => loadPainting(FILE);
// Units are pixels of the painting. His feet are at 0, 0 and he looks to the right.
const B = skeleton(skin.BONES), stride = walker(B, {stride:66, lift:42, toe:[50, 45], heel:[-20, 45], bounce:18, under:16});
const pieces = Object.fromEntries(skin.PIECES.map(p => [p.name, p])), LOWER = 'tail footF trouserF footN trouserN torso rope knot', BACK = LOWER.replace('tail', 'tail armF sleeveF') + ' head expression';
const LOOKS = Object.fromEntries(Object.entries({up:BACK + ' armN sleeveN', holding:BACK, arms:'armN sleeveN', lying:LOWER + ' armF sleeveF armN sleeveN head expression'}).map(([k, v]) => [k, v.split(' ').map(n => pieces[n])]));
const body = character({fine:8, wear:look => LOOKS[look], where:pic => pic === 'expression' ? {unit:2, x:0, y:0, k:1, size:[8, 8]} : {unit:0, x:skin.SHEET.at[pic][0], y:skin.SHEET.at[pic][1], k:1, size:skin.SHEET.size},
  face:{...skin.FACE, k:1, draw:drawFace, place:(c, M) => c.transform(...M[B.ID.face]), key:p => [...['open', 'high', 'worry', 'brave', 'smile', 'mouth', 'round', 'glance', 'down'].map(n => Math.round(p[n] * 12)), p.shut].join()}});
// Angles in turns of the joint, in radians. Arms: 0 hangs down and plus lifts the arm out to its own side. A minus elbow folds
// the paw in. lie is 1 when he is flat on the ground.
const POSES = {
  idle:{near:.05, nearFold:-.22, far:.03, farFold:-.2, nod:0, lean:0, sink:2, lie:0}, wave:{near:.12, nearFold:-.4, far:2.25, farFold:.35, nod:-.06, lean:-.03, sink:2, lie:0}, carry:{near:-.3, nearFold:-1.18, far:-.05, farFold:1.25, nod:.05, lean:-.05, sink:6, lie:0},
  awe:{near:.24, nearFold:-1.85, far:1.7, farFold:.3, nod:-.17, lean:-.06, sink:1, lie:0}, reach:{near:-2.72, nearFold:-.12, far:2.5, farFold:.3, nod:-.82, lean:0, sink:0, lie:1}
};
// open: eyelids. high: brows up. worry: brows up in the middle. brave: brows down in the middle. smile: mouth corners. mouth: how
// far it is open. round: the mouth of an "oh".
const calmly = {open:1, high:0, worry:0, brave:0, smile:1, mouth:0, round:0};
const FEELINGS = {
  idle:calmly, run:{...calmly, brave:.8, smile:.8, mouth:.45}, wave:{...calmly, high:.7, smile:1.3, mouth:1}, carry:{...calmly, open:.86, high:.2, worry:.35, smile:1.1}, awe:{...calmly, open:1.14, high:1.2, mouth:.8, round:1, smile:.3}, reach:{...calmly, open:1.06, worry:1, smile:-.5, mouth:.6}
};
const still = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : {matches:false};

// Draws him h tall with his feet at the origin, facing right. mood is one of POSES or 'run'; moving sets his legs going.
export function drawCub(c, mood, h, {t = 0, moving = false, quiet = still.matches, reach = 0} = {}) {
  const img = painting(FILE); if (!img) return false;
  const pose = POSES[mood] ? mood : 'idle', feel = pose === 'idle' && (moving || mood === 'run') ? 'run' : pose, it = memory(c, 'cub'), p = settle(it, {...POSES[pose], ...FEELINGS[feel], run:+moving, busy:+(mood === 'carry')}, t, quiet), {lie, busy} = p, run = quiet ? 0 : p.run * (1 - lie), rest = (1 - run) * (1 - lie), u = h / TALL;
  const phase = t * 12.5, wave = (speed, off = 0) => quiet ? 0 : Math.sin(t * speed + off), swing = run * Math.sin(phase), arms = run * (1 - busy), hi = pose === 'wave' ? 1 - run : 0, strain = pose === 'reach' ? 1 : 0, wow = pose === 'awe' ? 1 - run : 0;
  const glance = quiet || pose !== 'idle' ? 0 : clamp(Math.sin(t * .6) * 4 - 2.7) * rest;
  const extend = strain * clamp(reach);
  const M = stride({run, phase, air:lie * (.35 + .12 * wave(7)), sink:p.sink + hi * 4 * (1 - Math.abs(wave(4.6))), lean:p.lean + .012 * wave(1.6) * rest, bend:hi * .03 * wave(4.6, 1) - lie * .06, breath:.009 * wave(2.3) * rest, squash:give(it, run * Math.abs(Math.sin(phase + .6)) * 18),
    near:mix(p.near + .035 * wave(2.1) + strain * .12 * wave(5) * (1 - extend) - .13 * extend, -.05 + .8 * swing, arms), nearFold:mix(p.nearFold + .04 * wave(2.1, -.8), -1.3 - .25 * swing, arms), nearHand:.08 * wave(2.1, -1.4) * rest + strain * .2 * wave(5, -.8) * (1 - extend),
    far:mix(p.far + .035 * wave(2.1, .5) + strain * .12 * wave(5, 1) * (1 - extend) - .08 * extend - wow * .05 * wave(2.4), .1 + .75 * swing, arms), farFold:mix(p.farFold + hi * .42 * wave(9), 1.45 - .2 * swing, arms), farHand:hi * .3 * wave(9, -1) + strain * .2 * wave(5, .2),
    nod:p.nod + .022 * wave(1.4, .7) * rest + run * .045 * Math.sin(phase * 2 - 1) + glance * .04, neck:1.6 * wave(2.3, -.7) * rest, glance:[glance * 5 + run * 2 + busy * 3, busy * 3 - wow * 3 + extend * 3]});
  chain(B, M, it, ['tail0', 'tail1', 'tail2'], i => quiet ? 0 : (hi ? .2 : .08) * Math.sin(t * (hi ? 8 : 2.2) - i * .9) + run * (.1 + .2 * Math.sin(phase * 2 - .8 - i * .9)));
  const flick = quiet ? 0 : .25 * Math.max(0, Math.sin(t * 15)) * clamp(Math.sin(t * .8 + 2) * 9 - 8), ears = p.worry * .3 - p.high * .1;
  follow(B, M, it, [{bone:'earN', on:'skull', end:[-94, -523], k:.34, drag:.62, wind:.3, most:.5, push:-ears - flick}, {bone:'earF', on:'skull', end:[130, -521], k:.34, drag:.62, wind:.3, most:.5, push:ears}, {bone:'tuft', on:'skull', end:[54, -593], k:.26, drag:.7, wind:.45, most:.35},
    {bone:'knot', on:'chest', end:[78, -282], k:.18, drag:.74, wind:.8, most:1, hang:.8}, {bone:'rope', on:'body', end:[85, -148], k:.15, drag:.78, wind:.7, most:.8, hang:.9}], {t, wind:run * 1.1, rise:run * Math.abs(Math.sin(phase + .6)) * 4, quiet});
  Object.assign(p, {glance:glance + busy * .5 + strain * .7, down:busy * .8 - wow * .7 + extend * .46, shut:+(!quiet && t % 3.9 < .13)});
  c.save(); c.scale(u, u); c.imageSmoothingQuality = 'high'; c.lineCap = c.lineJoin = 'round'; if (lie) {c.translate(-285 * lie, -132 * lie); c.rotate(1.46 * lie);}
  body.paint(c, lie > .5 ? 'lying' : mood === 'carry' ? 'holding' : 'up', p, M, [img]);
  // Dot rides in his arms, between his chest and his near arm.
  if (mood === 'carry') {c.save(); c.transform(...M[B.ID.chest]); drawDot(c, 'held', 96, -61 + 3 * wave(2.3), 318, {t, quiet, face:1, who:'held'}); c.restore(); body.paint(c, 'arms', p, M, [img]);}
  c.restore(); return true;
}
// Places are in the painting.
function drawFace(c, p) {
  const shape = (fill, line = 0) => {if (fill) {c.fillStyle = fill; c.fill();} if (line) {c.lineWidth = line; c.strokeStyle = INK; c.stroke();}}, ell = (x, y, rx, ry) => {c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), 0, 0, TAU);};
  c.save(); c.translate(-172, -601); c.lineCap = c.lineJoin = 'round'; const {worry, brave, high} = p;
  for (const [x, y, rx, ry, ix, ir, side] of [[182, 131, 20.5, 18.5, 188, 13.2, -1], [257, 131, 11.8, 18, 254.5, 9.6, 1]]) {
    if (p.shut) {c.beginPath(); c.moveTo(x - rx, y + 1); c.quadraticCurveTo(x, y + 13, x + rx, y + 1); shape(null, 4.6); continue;}
    // The white, then the iris with a dark rim, a glow at its foot and two lights, all behind the lids.
    const top = ry * Math.min(1.16, p.open), eye = () => {c.beginPath(); c.moveTo(x - rx, y + 1); c.bezierCurveTo(x - rx * .86, y - top * 1.02, x - rx * .2, y - top * 1.12, x + rx * .2, y - top); c.bezierCurveTo(x + rx * .82, y - top * .86, x + rx * 1.06, y - top * .2, x + rx, y + 4); c.bezierCurveTo(x + rx * .8, y + ry * .92, x - rx * .72, y + ry * 1.1, x - rx, y + 1); c.closePath();};
    eye(); shape('#fdf9f4'); c.save(); eye(); c.clip(); const gx = ix + p.glance * ir * .42, gy = y - 1 + p.down * 5, tall = 16.5, g = c.createLinearGradient(0, gy - tall, 0, gy + tall); g.addColorStop(0, '#174a68'); g.addColorStop(.5, '#2f86ad'); g.addColorStop(1, '#8fd8ea');
    ell(gx, gy, ir, tall); shape(g, 2.4); ell(gx + .5, gy - 1, ir * .58, tall * .6); shape('#141a2c'); ell(gx - ir * .42, gy - 5.5, ir * .25, 3.6); shape('#ffffff'); ell(gx + ir * .36, gy + 7, ir * .14, 2); shape('#ffffffaa');
    c.fillStyle = 'rgba(58,29,18,.2)'; c.fillRect(x - rx - 2, y - top * 1.2, rx * 2 + 4, 6 + top * .2); c.restore();
    eye(); shape(null, 2); c.beginPath(); c.moveTo(x - rx, y + 1); c.bezierCurveTo(x - rx * .86, y - top * 1.02, x - rx * .2, y - top * 1.12, x + rx * .2, y - top); c.bezierCurveTo(x + rx * .82, y - top * .86, x + rx * 1.06, y - top * .2, x + rx, y + 4); shape(null, 4.6);
  }
  // Brows, thick in the middle and thin at the ends.
  for (const [x0, y0, x1, y1, x2, y2] of [[202, 97, 184, 81, 159, 103], [250, 96, 259, 82, 272, 101]]) {
    const inner = -worry * 9 + brave * 7 - high * 7, outer = worry * 3 - brave * 2 - high * 4, mid = -high * 7 + brave * 2.5; c.beginPath(); c.moveTo(x0, y0 + inner); c.quadraticCurveTo(x1, y1 + mid + inner * .4, x2, y2 + outer); c.quadraticCurveTo(x1 + (x0 - x1) * .1, y1 + 9.5 + mid + inner * .4, x0, y0 + 2 + inner); c.closePath(); shape('#4d2a1a', 2.6);
  }
  // From his nose down to his mouth.
  const s = p.smile, my = 190, open = p.mouth, cx = 238; c.beginPath(); c.moveTo(241, 177); c.lineTo(cx, my - (p.round > .5 ? 3 : 0)); shape(null, 3.4);
  if (p.round > .5) {ell(234, my + 9, 9 + open * 2, 6 + open * 7); shape('#8c2f3a'); c.save(); ell(234, my + 9, 9 + open * 2, 6 + open * 7); c.clip(); ell(234, my + 20, 9, 6); shape('#ff9d9a'); c.restore(); ell(234, my + 9, 9 + open * 2, 6 + open * 7); shape(null, 3.6); c.restore(); return;}
  const lip = () => {c.moveTo(190, my - 12 * s); c.bezierCurveTo(199, my + 1 * s, 214, my + 8 * s, cx, my); c.bezierCurveTo(248, my + 5 * s, 256, my + 3 * s, 263, my - 9 * s);};
  if (open > .1) {
    const mouth = () => {c.beginPath(); if (s > 0) {c.moveTo(199, my - 1); c.bezierCurveTo(212, my + 6, 226, my + 5, cx, my); c.bezierCurveTo(246, my + 4, 252, my + 2, 257, my - 2); c.bezierCurveTo(256, my + 8 + 13 * open, 244, my + 9 + 19 * open, 229, my + 8 + 19 * open); c.bezierCurveTo(212, my + 6 + 16 * open, 202, my + 4 + 9 * open, 199, my - 1);} else {c.moveTo(210, my + 12); c.quadraticCurveTo(222, my - 1, cx, my + 1); c.quadraticCurveTo(252, my - 1, 257, my + 9); c.quadraticCurveTo(254, my + 14 + 13 * open, 234, my + 13 + 15 * open); c.quadraticCurveTo(214, my + 14 + 12 * open, 210, my + 12);} c.closePath();};
    mouth(); shape('#8c2f3a'); c.save(); mouth(); c.clip(); ell(231, my + 14 + 22 * open, 17, 11); shape('#ff9d9a'); if (s > 0) {c.beginPath(); c.moveTo(214, my); c.lineTo(217, my + 9); c.lineTo(221, my); c.moveTo(248, my); c.lineTo(251, my + 8); c.lineTo(254, my - 2); shape('#ffffff');} c.restore(); mouth(); shape(null, 3.4); if (s <= 0) {c.restore(); return;}
  }
  c.beginPath(); lip(); shape(null, 3.8); c.beginPath(); c.moveTo(186, my - 11 * s); c.quadraticCurveTo(190, my - 14 * s, 194, my - 12 * s); shape(null, 3); c.restore();
}
