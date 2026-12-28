// The folk of the Great Goose Chase: Fennel the fox, Marigold the goose who runs the Harvest Fair, and her five goslings.
// They are painted pieces on skeletons from Blender (docs/art-brief/blender/crew.py): puppet.mjs moves the bones and
// net-paint.mjs bends the pieces over them. Their faces are drawn from how they feel.
import {loadPainting, painting} from './painted-art.mjs';
import {TAU, clamp, mix, spot, skeleton, memory, settle, follow, chain, give, walker} from './puppet.mjs';
import {character} from './net-paint.mjs';
import * as fennelSkin from './fennel-skin.mjs';
import * as marigoldSkin from './marigold-skin.mjs';
import * as goslingSkin from './gosling-skin.mjs';

const FENNEL = 'crew/fennel.webp', MARIGOLD = 'crew/marigold.webp', GOSLING = 'crew/gosling.webp', LINE = '#3e2018';
export const loadNeighbors = () => Promise.all([FENNEL, MARIGOLD, GOSLING].map(loadPainting));
function ell(c, x, y, rx, ry, angle = 0) {c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), angle, 0, TAU);}
function paint(c, fill, line = 0, edge = LINE) {if (fill) {c.fillStyle = fill; c.fill();} if (line) {c.lineWidth = line; c.strokeStyle = edge; c.stroke();}}
const shade = (c, x, y, rx, ry) => {ell(c, x, y, rx, ry); c.fillStyle = 'rgba(22,16,40,.3)'; c.fill();};
// Someone's painter: their skin, the order of their pieces for each look, and how their face is drawn. `names` lists what the
// face depends on, so that the same face is drawn only once.
function painter(skin, S, looks, draw, names) {
  const pieces = Object.fromEntries(skin.PIECES.map(p => [p.name, p])), worn = Object.fromEntries(Object.entries(looks).map(([k, v]) => [k, v.split(' ').map(n => pieces[n])]));
  return character({fine:8, wear:look => worn[look], where:pic => pic === 'expression' ? {unit:2, x:0, y:0, k:1, size:[8, 8]} : {unit:0, x:skin.SHEET.at[pic][0], y:skin.SHEET.at[pic][1], k:1, size:skin.SHEET.size},
    face:{...skin.FACE, k:1, draw, place:(c, M) => c.transform(...M[S.ID.face]), key:p => names.map(n => Math.round(p[n] * 14)).join()}});
}
const blinks = (t, quiet, off = 0) => +(!quiet && (t + off) % 4.1 < .13);
// Big eyes that look around, blink, and shut when happy. `at` lists [x, y, rx, ry, side] for each one.
function eyes(c, at, {shut = 0, open = 1, happy = 0, look = 0, down = 0, iris = ['#7a3a12', '#e08a1e', '#ffd25e'], lash = 0}) {
  shut = shut && happy < .5;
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
// Units are pixels of his painting. His feet are at 0, 0 and he looks to the right. F_HEAD is how far his neck lifts his head.
const F_TALL = 606, F_HEAD = 58, F = skeleton(fennelSkin.BONES), foxStep = walker(F, {stride:76, lift:48, toe:[46, 49], heel:[-14, 49], bounce:21, under:14, cloth:.3});
const foxBody = painter(fennelSkin, F, {calm:'tail armF sleeveF footF trouserF footN trouserN torso neck scarf head expression armN sleeveN', hands:'tail footF trouserF footN trouserN torso neck scarf head expression armF sleeveF armN sleeveN'}, foxFace, ['open', 'happy', 'worry', 'smile', 'mouth', 'blush', 'glance', 'shut', 'shiver']);
// Angles in turns of the joint, in radians. Arms: 0 hangs down and plus lifts the arm out to its own side. A minus elbow folds
// the paw in, and with the arm up a plus elbow brings it to his face. With hands at 1 the far arm is in front of him.
const F_POSES = {
  calm:{near:.07, nearFold:-.2, far:.08, farFold:-.3, nod:0, lean:0, sink:1.5, hands:0}, shy:{near:.16, nearFold:-1.02, far:.2, farFold:-1.2, nod:.09, lean:.02, sink:4, hands:1},
  worried:{near:.2, nearFold:-2.02, far:.3, farFold:-1.92, nod:.07, lean:.03, sink:9, hands:1}, happy:{near:.32, nearFold:-.5, far:2.25, farFold:.35, nod:-.05, lean:-.02, sink:2, hands:0},
  shh:{near:.12, nearFold:-.6, far:1.38, farFold:2.86, nod:.07, lean:.06, sink:3, hands:1}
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
  const u = s / F_TALL, it = memory(c, who), p = settle(it, {...F_POSES[mood], ...F_FEELINGS[mood], run, air:clamp(lift / (s * .2)), carry:carry ? 1 : 0, back:+(look < -.5)}, t, quiet), still = 1 - p.run, glad = clamp(p.happy), worry = clamp(p.worry), rise = lift / u; run = p.run;
  const wave = (speed, off = 0) => quiet ? 0 : Math.sin(t * speed + off), bob = glad * still * (1 - p.air), hold = p.carry, glance = quiet ? 0 : clamp(Math.sin(t * .6) * 4 - 2.7) * (1 - glad);
  // His front arm holds out whatever he carries, and the other one swings as he runs.
  const swing = run * Math.sin(phase), wag = glad * still * wave(9), late = glad * still * wave(9, -.9);
  const M = foxStep({run, phase, air:p.air, sink:p.sink + bob * 9 * (1 - Math.abs(wave(5))), lean:p.lean + .012 * wave(1.5) * still, bend:worry * .05 * still + bob * .03 * wave(5, 1), breath:.009 * wave(2.2) * still, squash:give(it, rise + run * Math.abs(Math.sin(phase + .6)) * 21), shrug:worry * still * 6, back:p.back,
    near:mix(p.near + .03 * wave(2), -.05 + .85 * swing, run), nearFold:mix(p.nearFold + .04 * wave(2, -.8), -1.25 - .3 * swing, run), nearHand:.1 * wave(2, -1.4) * still,
    far:mix(mix(p.far + .03 * wave(2, .5) + wag * .14, .1 + .8 * swing, run), .74 + .06 * Math.sin(phase * 2) * run, hold), farFold:mix(mix(p.farFold + late * .34, 1.35 - .25 * swing, run), .62, hold), farHand:late * .2 * (1 - hold),
    nod:p.nod + .025 * wave(1.2, .6) * still + run * .05 * Math.sin(phase * 2 - 1) + glad * still * .05 * wave(5, .4) + glance * .04, neck:p.sink * .4 + 1.6 * wave(2.2, -.7) * still, glance:[glance * 4 + run * 2 - 6 * p.back, worry * 2 + 2 * p.back]});
  const tail = quiet ? 0 : 1; chain(F, M, it, ['tail0', 'tail1', 'tail2'], i => .05 + tail * (glad * still * .2 * Math.sin(t * 9 - i * .9) + (1 - glad) * .07 * Math.sin(t * 2 - i * .8) + run * (.05 + .17 * Math.sin(phase * 2 - .8 - i * .9))) - worry * still * [.42, .2, .16][i] + p.air * .12);
  const flick = quiet ? 0 : .22 * Math.max(0, Math.sin(t * 15)) * clamp(Math.sin(t * .8 + 2) * 9 - 8), ears = worry * .34;
  follow(F, M, it, [{bone:'earN', on:'skull', end:[-103, -632], k:.34, drag:.62, wind:.35, most:.6, push:-ears - flick}, {bone:'earF', on:'skull', end:[82, -632], k:.34, drag:.62, wind:.35, most:.6, push:ears * .8}, {bone:'scarf', on:'chest', end:[29, -247], k:.17, drag:.76, wind:.9, most:1.2, hang:.8, push:.05 * wave(1.8)}], {t, wind:run * 1.2, rise, quiet});
  Object.assign(p, {glance, shut:blinks(t, quiet), shiver:p.smile < -.3 && p.mouth > .12 ? wave(7) : 0});
  c.save(); c.translate(x, y - lift); c.scale(face * u, u); c.imageSmoothingQuality = 'high'; c.lineCap = c.lineJoin = 'round'; const stops = [], front = p.hands >= .5;
  if (carry && hold > .5) {
    const paw = spot(M[F.ID.handF], 75, -174), turned = quiet ? 0 : .09 * wave(3, -.4) + run * .2 * Math.sin(phase * 2 - .73);
    stops.push({before:front ? 'armN' : 'footF', draw:() => {c.save(); c.translate(paw.x, paw.y); c.rotate(turned); c.scale(1 / u, 1 / u); carry(c, s); c.restore();}});
  }
  if (medal) stops.push({before:'head', draw:() => {c.save(); c.transform(...M[F.ID.chest]); c.translate(-405, -671); prize(c, .05 * wave(2.4)); c.restore();}});
  stops.sort((a, b) => (a.before === 'armN') - (b.before === 'armN')); foxBody.paint(c, front ? 'hands' : 'calm', p, M, [img], stops); c.restore(); return true;
}
// A gold medal with a crown, on a red ribbon.
function prize(c, sway) {
  const x = 384, y = 398; c.translate(x, 340); c.rotate(sway); c.translate(-x, -340);
  c.beginPath(); c.moveTo(x - 26, 334); c.lineTo(x - 5, y - 10); c.lineTo(x + 14, y - 10); c.lineTo(x + 34, 336); c.lineTo(x + 18, 334); c.lineTo(x + 4, y - 30); c.lineTo(x - 10, 332); c.closePath(); paint(c, '#d02a44', 2.6); ell(c, x + 4, y + 12, 27, 27); paint(c, '#ffcf49', 3.4); ell(c, x + 4, y + 12, 19, 19); paint(c, '#ffe89a', 2, '#c5852f');
  c.translate(x + 4, y + 13); c.beginPath(); c.moveTo(-11, 8); c.lineTo(-13, -7); c.lineTo(-5, -1); c.lineTo(0, -10); c.lineTo(5, -1); c.lineTo(13, -7); c.lineTo(11, 8); c.closePath(); paint(c, '#d02a44');
}
function foxFace(c, p) {
  c.save(); c.translate(-405, -671 - F_HEAD); c.lineCap = c.lineJoin = 'round'; const worry = clamp(p.worry), glad = clamp(p.happy), {glance} = p, cheek = p.blush * .55;
  c.globalAlpha = cheek; for (const [x, y, rx] of [[352, 266, 17], [463, 262, 10]]) {ell(c, x, y, rx, 8); c.fillStyle = '#ff6f5a'; c.fill();} c.globalAlpha = 1;
  eyes(c, [[374, 238, 15, 18, -1], [446, 236, 11, 16.5, 1]], {shut:p.shut, open:p.open, happy:glad, look:.35 + glance * .7, down:worry * .15});
  // Brows: up in the middle when he worries.
  if (glad < .5) {c.beginPath(); c.moveTo(354, 213 + worry * 5); c.quadraticCurveTo(371, 205 - worry * 2, 391, 211 - worry * 9); c.moveTo(434, 210 - worry * 9); c.quadraticCurveTo(448, 204 - worry * 1, 461, 212 + worry * 5); paint(c, null, 5.4, '#5a2416');}
  const s = p.smile, open = p.mouth, my = 291, lx = 383, rx = 463; c.lineCap = 'round';
  if (open < .12) {c.beginPath(); c.moveTo(lx, my - 9 * s); c.quadraticCurveTo(404, my + 7 * s + 1, 429, my + 1); c.quadraticCurveTo(449, my + 5 * s, rx, my - 9 * s); paint(c, null, 3.6); c.restore(); return;}
  const mouth = () => {c.beginPath(); if (s > .4) {c.moveTo(lx + 8, my - 5); c.quadraticCurveTo(429, my + 4, rx - 6, my - 6); c.quadraticCurveTo(452, my + 18 * open, 428, my + 19 * open); c.quadraticCurveTo(404, my + 17 * open, lx + 8, my - 5);} else c.ellipse(430, my + 6, s < -.3 ? 15 : 9, 5 + 9 * open + (s < -.3 ? p.shiver : 0), 0, 0, TAU); c.closePath();};
  mouth(); paint(c, '#7c2430'); c.save(); mouth(); c.clip(); ell(c, 430, my + (s > .4 ? 20 * open : 17), 15, 9); paint(c, '#ff9290'); c.restore(); mouth(); paint(c, null, 3.2); c.restore();
}

// ---------- Marigold ----------
const M_TALL = 612, M_WAIST = 273, G = skeleton(marigoldSkin.BONES), gooseStep = walker(G, {stride:42, lift:30, toe:[36, 23], heel:[-22, 23], bounce:12, under:20, cloth:.12});
const gooseBody = painter(marigoldSkin, G, {calm:'footF footN wingF sleeveF dress maw jaw neck expression hat wingN sleeveN collar', hands:'footF footN dress maw jaw neck expression hat collar wingF sleeveF wingN sleeveN'}, gooseFace, ['happy', 'worry', 'glance', 'shut']);
// nod bends her neck at its foot, crane in the middle and tip under her chin, so her head can stay level while her neck moves.
const M_POSES = {
  calm:{near:.1, nearFold:-.24, far:.1, farFold:-.24, nod:0, crane:0, tip:0, lean:0, hands:0}, happy:{near:.4, nearFold:-.5, far:2.2, farFold:.4, nod:-.06, crane:.02, tip:-.05, lean:-.02, hands:0}, cheer:{near:2.1, nearFold:.5, far:2.15, farFold:.5, nod:-.06, crane:-.05, tip:-.08, lean:0, hands:0},
  worried:{near:.3, nearFold:-2, far:.35, farFold:-2, nod:.2, crane:-.26, tip:.1, lean:.02, hands:1}, hug:{near:.5, nearFold:-.95, far:.55, farFold:-.95, nod:.1, crane:.1, tip:.06, lean:.03, hands:1}
};
const M_FEELINGS = {calm:{happy:0, worry:0, mouth:0}, happy:{happy:1, worry:0, mouth:.8}, cheer:{happy:1, worry:0, mouth:1}, worried:{happy:0, worry:1, mouth:.25}, hug:{happy:1, worry:0, mouth:0}};
// Marigold stands s tall with her feet at (x, y). o = {t, quiet, face (1 looks right), run, phase, mood, shine, waist (true shows
// her from the waist up, with her waist at (x, y))}
export function marigold(c, x, y, s, {t = 0, quiet = false, face = 1, run = 0, phase = 0, mood = 'calm', shine = 1, waist = false, shadow = true, lift = 0, who = 'marigold'} = {}) {
  if (shine) {const g = c.createRadialGradient(x, y - s * .5, 0, x, y - s * .5, s * .75); g.addColorStop(0, 'rgba(255,226,122,'+.5 * shine+')'); g.addColorStop(1, 'rgba(255,226,122,0)'); c.fillStyle = g; c.fillRect(x - s, y - s * 1.3, s * 2, s * 1.7);}
  if (shadow && !waist) shade(c, x, y, s * .2, s * .036); const img = painting(MARIGOLD); if (!img) return false; if (!M_POSES[mood]) mood = 'calm'; if (quiet) run = 0;
  const u = s / M_TALL, it = memory(c, who), p = settle(it, {...M_POSES[mood], ...M_FEELINGS[mood], run, air:clamp(lift / (s * .2)), cheer:+(mood === 'cheer'), hug:+(mood === 'hug')}, t, quiet), still = 1 - p.run, glad = clamp(p.happy), worry = clamp(p.worry), rise = lift / u; run = p.run;
  const wave = (speed, off = 0) => quiet ? 0 : Math.sin(t * speed + off), wag = glad * still * (1 - .92 * p.hug), swing = run * Math.sin(phase) * .4, bob = glad * still * (waist ? .4 : 1) * (1 - p.hug * .7), step = run * Math.sin(phase * 2 - .6), glance = quiet ? 0 : clamp(Math.sin(t * .5 + 1) * 4 - 2.8) * still * (1 - glad);
  const M = gooseStep({run, phase, air:p.air, sink:2 + worry * 6 + bob * (7 + 6 * p.cheer) * (1 - Math.abs(wave(5))), lean:p.lean + .012 * wave(1.5) * still + run * .05 * Math.sin(phase), bend:bob * .04 * wave(5, 1), breath:.009 * wave(2.2) * still, squash:give(it, rise + run * Math.abs(Math.sin(phase + .6)) * 12),
    near:p.near + .03 * wave(2) + swing + p.cheer * wag * .14 * wave(9), nearFold:p.nearFold + p.cheer * wag * .32 * wave(9, -.9) - run * .3, nearHand:p.cheer * wag * .24 * wave(9, -1.8) + .06 * wave(2, -1), far:p.far + .03 * wave(2, .6) - swing + wag * .14 * wave(9, .5), farFold:p.farFold + wag * .32 * wave(9, -.4) - run * .3, farHand:wag * .24 * wave(9, -1.3), shrug:worry * 6,
    // A goose walks with her neck: it reaches forward and comes back, and her head stays level.
    nod:p.nod + .03 * wave(1.3, .6) * still + .13 * step + bob * .06 * wave(5, .5), crane:p.crane - .03 * wave(1.3, 0) * still - .17 * step - bob * .05 * wave(5, 0) + glance * .06, tip:p.tip + .05 * step + bob * .05 * wave(5, -.6) - glance * .09, glance:[glance * 2, 0]});
  G.turn(M, 'jaw', p.mouth * (.4 + .06 * wave(9, 1) * glad));
  follow(G, M, it, [{bone:'hat', on:'skull', end:[14, -593], k:.34, drag:.6, wind:.15, most:.1}, {bone:'skirtN', on:'hemN', end:[-72, -73], k:.15, drag:.78, wind:.6, most:.3, hang:.5, push:.03 * wave(1.7)}, {bone:'skirtF', on:'hemF', end:[68, -73], k:.15, drag:.78, wind:.6, most:.3, hang:.5, push:.03 * wave(1.7, -.7)}], {t, wind:run * .9, rise, quiet});
  Object.assign(p, {glance, shut:blinks(t, quiet, 1.3)}); c.save(); c.translate(x, y - lift); c.scale(face * u, u); c.imageSmoothingQuality = 'high';
  if (waist) {c.beginPath(); c.rect(-500, -640, 1000, 640); c.clip(); c.translate(0, M_WAIST);} gooseBody.paint(c, p.hands >= .5 ? 'hands' : 'calm', p, M, [img]); c.restore(); return true;
}
function gooseFace(c, p) {
  c.save(); c.translate(-192, -713); c.lineCap = c.lineJoin = 'round'; c.globalAlpha = .5; ell(c, 208, 205, 12, 7); c.fillStyle = '#ff8a5a'; c.fill(); c.globalAlpha = 1; eyes(c, [[213, 180, 9.5, 12.5, -1]], {shut:p.shut, happy:p.happy, look:.4 + p.glance * .5, down:p.worry * .2, iris:['#1c3a6a', '#2f6fc8', '#8fd0ff'], lash:1});
  if (p.worry > .2) {c.beginPath(); c.moveTo(202, 164); c.quadraticCurveTo(212, 159, 222, 155); paint(c, null, 3.4, '#8a5a1c');} c.restore();
}

// ---------- The goslings ----------
// Five golden little ones, each in a bib of a different color. Their pictures are painted in docs/art-brief/cut/gosling.py.
export const BIBS = ['#e2574c', '#3f8fe0', '#39a878', '#9a6ad8', '#f08a2e'];
const Q = skeleton(goslingSkin.BONES), waddle = walker(Q, {stride:25, lift:17, toe:[25, 8.5], heel:[-8, 8.5], bounce:13, under:26});
const littleBody = painter(goslingSkin, Q, Object.fromEntries(BIBS.flatMap((_, b) => [
  [b + '-0', `wingF legF legN body bib${b} collar tuft head jaw beak expression wingN`], [b + '-1', `wingF body bib${b} collar head jaw beak expression cap wingN shell`], [b + '-2', `wingF legF legN body bib${b} collar head jaw beak expression cap wingN`]
])), goslingFace, ['happy', 'shut', 'glance']);
// A gosling, s tall with its feet at (x, y). o = {t, quiet, face, run, phase, lift, shell (1 sits in an egg, 2 wears a bit of it),
// happy, bib, who (tells two in the same bib on one canvas apart)}
export function gosling(c, x, y, s, {t = 0, quiet = false, face = 1, run = 0, phase = 0, lift = 0, shell = 0, happy = false, bib = 0, shadow = true, who = ''} = {}) {
  if (shadow) shade(c, x, y, s * .24, s * .05); const img = painting(GOSLING); if (!img) return; bib %= 5; if (quiet) run = 0;
  const u = s / 240, it = memory(c, 'gosling' + bib + who), p = settle(it, {happy:+!!happy, run, air:clamp(lift / (s * .16))}, t, quiet), still = 1 - p.run, glad = p.happy, own = bib * 1.7, rise = lift / u; run = p.run;
  const wave = (speed, off = 0) => quiet ? 0 : Math.sin(t * speed + own + off), glance = quiet ? 0 : clamp(Math.sin(t * .7 + own * 2) * 4 - 2.4) * (1 - glad), step = run * Math.sin(phase);
  // Glad wings flutter, with the tips a beat behind. When they run, the wings go out for balance.
  const flap = off => .1 + .1 * wave(2, off) * still + glad * (.6 + .55 * wave(17, off)) + run * (.35 + .3 * Math.sin(phase * 2 + off)) + p.air * .5, squash = give(it, rise + run * Math.abs(Math.sin(phase + .6)) * 13, 1.4);
  const M = waddle({run, phase, air:p.air, sink:1 + glad * still * (1 - p.air) * 4 * (1 - Math.abs(wave(8))), lean:step * .24 + .05 * wave(2.6) * still, bend:-step * .1 + glad * still * .05 * wave(8), breath:.014 * wave(2.6) * still, squash,
    near:flap(0) * 1.15, nearFold:(flap(-.9) - flap(0)) * .9, nearHand:(flap(-1.7) - flap(-.9)) * .8, far:flap(.4) * 1.15, farFold:(flap(-.5) - flap(.4)) * .9, farHand:(flap(-1.3) - flap(-.5)) * .8,
    nod:-step * .16 + .05 * wave(1.7) * still + glad * .07 * wave(8, .6), tip:-step * .1 + glance * .1, glance:[glance * 5 + run * 2, glad * -1.5]});
  const chirp = quiet ? glad * .5 : glad * (.45 + .35 * wave(11)) + (1 - glad) * .5 * clamp(Math.sin(t * 1.1 + own * 3) * 8 - 7) * Math.abs(wave(14)); Q.turn(M, 'jaw', 0, 0, (chirp - 1) * 7, 1 - .12 * (1 - chirp), .35 + .65 * chirp);
  Q.turn(M, 'shell', shell === 1 ? .045 * wave(9) * (.4 + .6 * glad) : 0); Q.turn(M, 'cap', -.12);
  follow(Q, M, it, [{bone:'tuft', on:'skull', end:[10, -238], k:.24, drag:.76, wind:.5, most:.8, push:.08 * wave(3)}], {t, wind:run, rise, quiet}); Object.assign(p, {glance, shut:blinks(t * 1.2, quiet, own)});
  c.save(); c.translate(x, y - lift); c.scale(face * u, u); c.imageSmoothingQuality = 'high'; littleBody.paint(c, bib + '-' + shell, p, M, [img]); c.restore();
}
function goslingFace(c, p) {
  c.save(); c.scale(240, 240); c.lineCap = 'round';
  for (const [x, r] of [[-.02, .05], [.16, .042]]) {
    if (p.happy > .5) {c.beginPath(); c.arc(x, -.675, r * .9, Math.PI * 1.1, Math.PI * 1.9); paint(c, null, .024, '#3a1c14'); continue;} if (p.shut) {c.beginPath(); c.arc(x, -.71, r * .9, .2, Math.PI - .2); paint(c, null, .022, '#3a1c14'); continue;}
    const gx = x + p.glance * .006; ell(c, gx, -.695, r * .88, r * 1.18); paint(c, '#2a1626'); ell(c, gx, -.678, r * .6, r * .66); paint(c, '#7a3f24'); ell(c, gx, -.694, r * .56, r * .7); paint(c, '#2a1626'); ell(c, gx + r * .28, -.717, r * .32, r * .36); paint(c, '#fff'); ell(c, gx - r * .3, -.672, r * .15, r * .15); paint(c, '#ffffffcc');
  }
  c.restore();
}
