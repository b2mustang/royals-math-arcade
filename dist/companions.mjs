// Leo's two friends. Dot the lamb walks on two legs in a blue tunic. Tally the owl keeps the treasury's sums and flies.
// Both are painted pieces on a skeleton from Blender (docs/art-brief/blender/crew.py): puppet.mjs moves the bones, net-paint.mjs
// bends the pieces over them, and their faces are drawn from what they feel. docs/art-brief/LEO.md says how they were made.
import {loadPainting, painting} from './painted-art.mjs';
import {TAU, clamp, mix, skeleton, memory, settle, follow, give, walker} from './puppet.mjs';
import {character} from './net-paint.mjs';
import * as dotSkin from './dot-skin.mjs';
import * as tallySkin from './tally-skin.mjs';

export const DOT = 'crew/dot.webp';
const OWL = 'crew/tally.webp', INK = '#1b1226';
export const loadCompanions = () => Promise.all([DOT, OWL].map(loadPainting));
export const loadDot = () => loadPainting(DOT);
const calm = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : {matches:false};
const clock = () => performance.now() / 1000;
function ell(c, x, y, rx, ry, angle = 0) {c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), angle, 0, TAU);}
function paint(c, fill, line = 0, edge = INK) {if (fill) {c.fillStyle = fill; c.fill();} if (line) {c.lineWidth = line; c.strokeStyle = edge; c.stroke();}}

// ---------- Dot ----------
const TALL = 463, D = skeleton(dotSkin.BONES), stride = walker(D, {stride:52, lift:30, toe:[17, 36], heel:[-9, 36], bounce:13, under:14});
// Angles in turns of the joint, in radians. Arms: 0 hangs down and plus lifts the arm out to its own side. A minus elbow folds
// the hoof in. With hands at 1 the arms are in front of the head, and tuck draws the legs up.
const DOT_POSES = {
  stand:{near:.04, nearFold:-.34, far:.02, farFold:-.3, nod:0, lean:0, sink:1.5, hands:0, tuck:0},
  cheer:{near:1.72, nearFold:.72, far:1.78, farFold:.7, nod:-.06, lean:-.03, sink:2, hands:1, tuck:0},
  scared:{near:.42, nearFold:-2.4, far:.36, farFold:-2.4, nod:.08, lean:.09, sink:11, hands:1, tuck:0},
  held:{near:.5, nearFold:-.9, far:1.3, farFold:.5, nod:-.04, lean:0, sink:0, hands:0, tuck:.75}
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
// The order of the pieces, from back to front. When Dot cheers or cowers, both arms come in front of the head.
const LOOKS = {}, dotPieces = Object.fromEntries(dotSkin.PIECES.map(p => [p.name, p]));
for (const [name, order] of Object.entries({
  calm:'tail armF sleeveF footF trouserF footN trouserN torso rope knot bag armN sleeveN earF head expression earN', hands:'tail footF trouserF footN trouserN torso rope knot bag earF head expression earN armF sleeveF armN sleeveN'
})) {LOOKS[name] = order.split(' ').map(n => dotPieces[n]); LOOKS[name + '-friend'] = LOOKS[name].filter(p => p.name !== 'bag');}
const dotBody = character({fine:8, wear:look => LOOKS[look], where:pic => pic === 'expression' ? {unit:2, x:0, y:0, k:1, size:[8, 8]} : {unit:0, x:dotSkin.SHEET.at[pic][0], y:dotSkin.SHEET.at[pic][1], k:1, size:dotSkin.SHEET.size},
  face:{...dotSkin.FACE, k:1, draw:dotFace, place:(c, M) => c.transform(...M[D.ID.face]), key:p => [p.open, p.happy, p.worry, p.smile, p.mouth, p.gasp, p.look, p.shiver].map(n => Math.round(n * 16)).join() + p.shut}});
// Dot's feet are at (x, y) and Dot is h tall. mood is stand, cheer, scared or held. o = {t, quiet, run (0 to 1), phase, lift (how
// far off the ground), face (1 looks right), dress (one of TUNICS for another lamb), who (tells two on one canvas apart)}
export function drawDot(c, mood, x, y, h, {t = clock(), quiet = calm.matches, run = 0, phase = t * 13, lift = 0, face = -1, dress = '', who = dress} = {}) {
  const img = painting(DOT); if (!img) return false;
  const u = h / TALL; if (!DOT_POSES[mood]) mood = 'stand'; if (quiet) run = lift = 0;
  const it = memory(c, 'dot' + who), p = settle(it, {...DOT_POSES[mood], ...DOT_FEELINGS[mood], run, air:clamp(lift / (h * .2))}, t, quiet), still = 1 - p.run, scared = clamp(p.worry), glad = clamp(p.happy), free = mood === 'held' ? 0 : 1;
  const wave = (speed, off = 0) => quiet ? 0 : Math.sin(t * speed + off), rise = lift / u; run = p.run;
  // Glad knees bob, and at a cheer the arms wave one after the other. Arms swing against the legs.
  const bob = glad * still * (1 - p.air) * free, swing = run * Math.sin(phase), out = p.air * .85 * (1 - p.hands) * (glad > .5 ? .2 : 1), wag = glad * still * (free ? 1 : .25);
  const glance = quiet ? 0 : clamp(Math.sin(t * .7) * 4 - 2.6) * still * (1 - glad) * (1 - scared), near = mix(p.near + .035 * wave(2.1) + wag * .16 * wave(9.4), -.05 + .75 * swing, run) + out, far = mix(p.far + .035 * wave(2.1, .5) + wag * .16 * wave(9.4, 1.9), .1 + .7 * swing, run) + out;
  const M = stride({run, phase, air:p.air, tuck:p.tuck, sink:p.sink + bob * 7 * (1 - Math.abs(wave(5.2))), shake:scared * wave(43) * 1.5, lean:p.lean + .015 * wave(1.6) * still + bob * .02 * wave(5.2), bend:scared * .06 + bob * .04 * wave(5.2, 1) - p.air * .06 * (1 - scared), breath:(.009 + scared * .012) * wave(scared > .5 ? 8 : 2.3) * still, squash:give(it, rise + run * Math.abs(Math.sin(phase + .6)) * 13),
    near, far, nearFold:mix(p.nearFold + wag * .24 * wave(9.4, -.8) + scared * .05 * wave(23), -1.3 - .25 * swing, run), farFold:mix(p.farFold + wag * .24 * wave(9.4, 1.1) + scared * .05 * wave(23, 1), 1.5 - .2 * swing, run), nearHand:.16 * wag * wave(9.4, -1.8), farHand:.16 * wag * wave(9.4, .2), shrug:scared * 5,
    nod:p.nod + .025 * wave(1.3, .6) * still + run * .05 * Math.sin(phase * 2 - 1) - p.air * .06 + bob * .05 * wave(5.2, .4) + glance * .03, neck:scared * 5 + 1.6 * wave(2.3, -.7) * still, glance:[glance * 5 + run * 2, scared * 2]});
  // Ears droop when Dot is scared and lift when Dot is glad. Now and then one flicks.
  const flick = quiet ? 0 : .3 * Math.max(0, Math.sin(t * 15)) * clamp(Math.sin(t * .9 + 1) * 9 - 8), perk = p.ears < 0 ? p.ears * .7 : p.ears;
  follow(D, M, it, [
    {bone:'earN', on:'skull', end:[-111, -356], k:.3, drag:.66, wind:.25, push:perk + flick}, {bone:'earNtip', on:'earN', end:[-137, -348], k:.2, drag:.7, wind:.6, hang:.12, push:perk * .4 + flick}, {bone:'earF', on:'skull', end:[121, -364], k:.3, drag:.66, wind:.25, push:-perk}, {bone:'earFtip', on:'earF', end:[143, -360], k:.2, drag:.7, wind:.6, hang:.12, push:-perk * .4},
    {bone:'woolTop', on:'skull', end:[9, -452], k:.34, drag:.6, wind:.3, most:.12}, {bone:'woolBack', on:'skull', end:[-93, -302], k:.3, drag:.62, wind:.2, most:.12}, {bone:'tail', on:'hips', end:[-75, -94], k:.3, drag:.66, push:.12 * wave(glad ? 13 : 2.4) - scared * .4},
    {bone:'knot', on:'chest', end:[39, -202], k:.2, drag:.72, wind:.5, most:.9, hang:.8}, {bone:'rope', on:'body', end:[44, -106], k:.16, drag:.76, wind:.5, most:.8, hang:.9}, {bone:'bag', on:'body', end:[48, -98], k:.13, drag:.8, wind:.3, most:.7, hang:.9}
  ], {t, wind:run * 1.1, rise, quiet});
  Object.assign(p, {look:glance, shiver:wave(19) * scared * p.mouth, shut:glad > .5 || quiet || scared > .5 ? 0 : t % 4.3 < .13 ? 1 : 0, mouth:Math.max(p.mouth, 0), gasp:.34 * run * (1 - scared)});
  c.save(); c.translate(x, y); c.scale(face * u, u); c.imageSmoothingQuality = 'high'; c.lineCap = c.lineJoin = 'round';
  dotBody.paint(c, (p.hands >= .5 ? 'hands' : 'calm') + (dress ? '-friend' : ''), p, M, [sheetFor(img, dress)]); c.restore(); return true;
}
// Dot's face, drawn from the feelings above. Places are in the lamb's painting, facing right.
function dotFace(c, p) {
  c.save(); c.translate(-235, -466); c.lineCap = c.lineJoin = 'round'; const ink = '#4a2d24', scared = clamp(p.worry), glad = clamp(p.happy), {shut, look, shiver} = p;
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
  const my = 175, s = p.smile, open = Math.max(p.mouth, p.gasp), lx = 262 + glad * 1, rx = 300 - scared * 6; c.beginPath(); c.moveTo(284, 162); c.lineTo(284, my - (s < 0 ? 4 : 2)); paint(c, null, 3.4, ink);
  if (open < .08) {c.beginPath(); c.moveTo(lx, my - 4 * s); c.quadraticCurveTo(272, my + 7 * s, 284, my - 2); c.quadraticCurveTo(293, my + 6 * s, rx, my - 5 * s); paint(c, null, 4, ink); c.restore(); return;}
  const mouth = () => {
    c.beginPath();
    if (s > 0) {c.moveTo(lx, my - 4); c.quadraticCurveTo(284, my + 3, rx, my - 5); c.quadraticCurveTo(rx, my + 19 * open, 282, my + 20 * open); c.quadraticCurveTo(lx + 1, my + 18 * open, lx, my - 4);}
    else {c.moveTo(lx + 6, my + 9); c.quadraticCurveTo(270, my - 6, 283, my - 5); c.quadraticCurveTo(294, my - 4, rx, my + 8); c.quadraticCurveTo(rx - 4, my + 12 + 9 * open, 282, my + 8 + 11 * open + shiver); c.quadraticCurveTo(lx + 8, my + 11 + 8 * open, lx + 6, my + 9);}
    c.closePath();
  };
  mouth(); paint(c, '#8c2f3a'); c.save(); mouth(); c.clip(); ell(c, 283, my + 22 * open + (s > 0 ? 0 : 6), 13, 9); paint(c, '#ff9d9a'); c.restore(); mouth(); paint(c, null, 3.6, ink); c.restore();
}

// ---------- Tally ----------
const T = skeleton(tallySkin.BONES), owlPieces = Object.fromEntries(tallySkin.PIECES.map(p => [p.name, p]));
// In the air her wings are behind her. At rest they lie along her sides, in front.
const OWL_LOOKS = Object.fromEntries(Object.entries({fly:'tail wingN wingF legN legF body head eyeN eyeF expression', rest:'tail legN legF body wingN wingF head eyeN eyeF expression'}).map(([k, v]) => [k, v.split(' ').map(n => owlPieces[n])]));
const owlBody = character({fine:8, wear:look => OWL_LOOKS[look], where:pic => pic === 'expression' ? {unit:2, x:0, y:0, k:1, size:[8, 8]} : {unit:0, x:tallySkin.SHEET.at[pic][0], y:tallySkin.SHEET.at[pic][1], k:1, size:tallySkin.SHEET.size},
  face:{...tallySkin.FACE, k:1, draw:owlLids, place:(c, M) => c.transform(...M[T.ID.face]), key:p => [Math.round(p.lid * 12), Math.round(p.glad * 8), Math.round(p.fear * 8)].join()}});
// Her feet are at (x, y) and she is s tall. fly keeps her in the air on beating wings. o = {t, quiet, alarm, fly, happy, face, who}
export function drawTally(c, x, y, s, {t = clock(), quiet = calm.matches, alarm = false, fly = false, happy = false, face = 1, who = ''} = {}) {
  const img = painting(OWL); if (!img) return false;
  const wave = (speed, off = 0) => quiet ? 0 : Math.sin(t * speed + off), it = memory(c, 'tally' + who), p = settle(it, {fly:+!!fly, fear:+!!alarm, glad:+!!(happy && !alarm), flap:+!!(fly || alarm || happy)}, t, quiet, 10), still = 1 - p.flap;
  // Her wings beat from the shoulder, faster down than up. The middle and the tips come after, so the wing bends like a whip.
  it.beat = it.fresh ? t * 12.5 : it.beat + it.dt * (12.5 + 4.5 * p.glad + 10.5 * p.fear); const beat = off => quiet ? .2 : Math.sin(it.beat - off + .35 * Math.sin(it.beat - off));
  const u = s / 357, rise = quiet ? 0 : p.fly * 6.4 * Math.cos(it.beat - .35), shrug = quiet ? 0 : .3 * Math.max(0, Math.sin(t * 13)) * clamp(Math.sin(t * .81 + 2) * 9 - 8) * still, M = [[1, 0, 0, 1, 0, 0]];
  const curious = quiet ? 0 : clamp(Math.sin(t * .53) * 5 - 3.8) * (1 - p.fear), aside = quiet ? 0 : clamp(Math.sin(t * .37 + 1) * 6 - 4.6) * still, squash = give(it, rise, .6), breath = .014 * wave(2.2) * still;
  T.turn(M, 'body', .03 * p.fly * wave(1.7) + .02 * p.glad * wave(8), 0, -rise, 1 - breath - squash, 1 + breath + squash); T.turn(M, 'chest', .03 * wave(1.1) + .05 * p.fly * wave(1.7, -.6), 0, -1.5 * wave(2.2, -.3) * still);
  T.turn(M, 'head', .05 * wave(1.1, .4) + .17 * curious + .045 * p.fear * wave(31) - .05 * p.glad * wave(8, .8), 0, 1.6 * p.flap * beat(1.1) - 4 * p.fear); T.turn(M, 'face', 0, -5 * aside + 4 * curious + 1.5 * wave(.8), 2 * p.glad - 1.5 * curious);
  for (const [bone, side] of [['eyeN', 1], ['eyeF', 1]]) T.turn(M, bone, 0, side * (-3.4 * aside + 2.6 * curious), 1.6 * curious, 1 + .09 * p.fear, 1 + .09 * p.fear);
  for (const [s, side] of [['N', -1], ['F', 1]]) {
    const at = off => beat(off), rest = .4 + .04 * wave(2.2, .5) - shrug;
    const size = mix(.84, 1, p.flap); T.turn(M, 'wing' + s, side * mix(rest, -.5 + .8 * at(0), p.flap), 0, 2 * p.flap * at(0), size, size); T.turn(M, 'mid' + s, side * mix(.2, -.12 + .42 * at(.95), p.flap)); T.turn(M, 'tip' + s, side * mix(.26, -.16 + .56 * at(1.75), p.flap));
  }
  follow(T, M, it, [
    {bone:'tuftN', on:'head', end:[-93, -310], k:.3, drag:.68, wind:.2, most:.5, push:-.12 * p.fear + .16 * p.glad}, {bone:'tuftF', on:'head', end:[123, -307], k:.3, drag:.68, wind:.2, most:.5, push:.12 * p.fear - .16 * p.glad},
    {bone:'tail', on:'body', end:[0, -4], k:.22, drag:.74, most:.6, push:.05 * wave(3) + .12 * p.glad * wave(11)}, {bone:'tailTip', on:'tail', end:[0, 22], k:.18, drag:.76, most:.6, push:.06 * wave(3, -.8) + .16 * p.glad * wave(11, -.9)},
    {bone:'legN', on:'body', end:[-33, -6], k:.16, drag:.8, most:.5 * p.fly, hang:.7, push:.16 * p.fly}, {bone:'legF', on:'body', end:[33, -6], k:.16, drag:.8, most:.5 * p.fly, hang:.7, push:-.1 * p.fly}
  ], {t, rise, quiet});
  const blink = t % 3.7; Object.assign(p, {lid:Math.max(p.glad, quiet || alarm ? 0 : blink < .18 ? Math.sin(blink / .18 * Math.PI) : 0)});
  c.save(); c.translate(x, y); c.scale(face * u, u); c.imageSmoothingQuality = 'high'; owlBody.paint(c, p.flap > .5 ? 'fly' : 'rest', p, M, [img]); c.restore(); return true;
}
// Her lids close behind her glasses, and shut in a smile when she is glad. Places are in her painting.
function owlLids(c, p) {
  if (p.lid < .04) return;
  c.save(); c.scale(.75, .75); c.translate(-862, -465); c.lineCap = 'round';
  for (const [x, y, rx, ry] of [[771, 215, 42, 43], [917, 216, 49, 47]]) {
    const low = mix(y - ry, y + ry, p.lid), dip = ry * .34 * (1 - Math.abs(p.lid * 2 - 1)); c.save(); ell(c, x, y, rx, ry); c.clip();
    const g = c.createLinearGradient(0, y - ry, 0, y + ry); g.addColorStop(0, '#7a3a2c'); g.addColorStop(1, '#b8683f'); c.beginPath(); c.moveTo(x - rx, y - ry); c.lineTo(x + rx, y - ry); c.lineTo(x + rx, low - dip * .4); c.quadraticCurveTo(x, low + dip * 1.6, x - rx, low - dip * .4); c.closePath(); paint(c, g, p.lid < .96 ? 7 : 0, '#2a1626'); c.restore();
    if (p.glad > .5) {c.beginPath(); c.arc(x, y + 16, rx * .62, Math.PI * 1.1, Math.PI * 1.9); paint(c, null, 9, '#2a1626');} else if (p.lid >= .96) {c.beginPath(); c.arc(x, y - 8, rx * .72, .25, Math.PI - .25); paint(c, null, 8, '#2a1626');}
  }
  c.restore();
}
