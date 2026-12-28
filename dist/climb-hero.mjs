// Leo the Lion, the jointed hero of every game. Coordinates are 1/256 of his height, feet at y=0.
// He was cut from the arcade's own painting of him and hung on a skeleton in Blender (docs/art-brief/LEO.md says how).
// climb-motion.mjs holds his moves, skeleton.mjs his bones, leo-soft.mjs his cape, tail and mane, leo-face.mjs his feelings,
// and leo-paint.mjs bends his pieces over the bones. This file puts them together and adds what he carries.
import {loadPainting, painting} from './painted-art.mjs';
import {animate, release, impact, sample, stanceTransitions} from './climb-motion.mjs';
import {HIP, SOLE, ID, along, bones, frame, ramp, spot} from './skeleton.mjs';
import {follow, loose} from './leo-soft.mjs';
import {paint} from './leo-paint.mjs';
import {LION} from './leo-skin.mjs';

export const outfits = ['Linen tunic', 'Leather vest', 'Steel armor', 'Royal armor'];
const suits = ['linen', 'leather', 'steel', 'royal'];
const files = {lion:'leo/lion.webp', ...Object.fromEntries(suits.map(name => [name, 'leo/suit-' + name + '.webp']))};
files.shield = 'climb/items/shield.png';
files.crystal = 'climb/items/crystal.png';
files.torch = 'climb/items/torch.png';
const part = name => painting(files[name]);
export const loadHero = () => Promise.all(Object.values(files).map(loadPainting));
export const loadKnight = () => Promise.all(['lion', 'royal'].map(name => loadPainting(files[name])));

// Gear records actual upgrades, never current power. Curses and changing towers affect
// the math independently. A shield is a consumable and never changes armor rank.
export function upgraded(rank, op) {
  return op === 'add' || op === 'times' ? Math.min(rank + 1, outfits.length - 1) : rank;
}

const pi = Math.PI;
const clamp = n => Math.max(0, Math.min(1, n));
const mix = (a, b, k) => a + (b - a) * k;
export const contact = .46;
export const shieldContact = .4;

// Distance drives the gait, including on the final steps after defeating a monster.
export function runCycle(distance, length, unit) {
  if (!length) return {phase:0, run:0};
  const steps = Math.max(1, Math.round(length / (unit * .48)));
  const travelled = distance / length * steps;
  return {phase:travelled * pi, run:ramp(Math.min(travelled, steps - travelled), 0, .38)};
}

// ---------- The pose ----------
// Action time is normalized by the game. Keep distinct silhouettes with reduced motion.
export function rig(options = {}) {
  let {move = 'idle', k = 0, time = 0, phase = 0, run = 0, quiet = false, rank = 0, target = 0, stun = false} = options;
  if (quiet) {
    time = phase = run = 0; k = .5;
    if (move === 'attack' || move === 'forge') k = contact;
    if (move === 'guard' || move === 'hurt') k = shieldContact;
    if (move === 'fall' || move === 'rise') k = 1;
  }
  const s = sample({move, k, run, phase, target, stun}), bell = (a, b, c, d) => ramp(k, a, b) * (1 - ramp(k, c, d));
  const pose = {rank, time, move, k, quiet, run, phase, hipX:s.hx, hipY:HIP + s.hy, lean:s.ln, tilt:s.hd, headX:0, headY:0, twist:s.tw,
    sa:s.sa, se:s.se, sw:s.sw, fa:s.fa, fe:s.fe, capeLift:s.cp, tailLift:s.tl, bend:s.bd, hip:s.hp, shrug:s.sh, turn:0,
    feet:[{x:s.nx, y:s.ny - SOLE, tilt:s.nt, side:-1}, {x:s.fx, y:s.fy - SOLE, tilt:s.ft, side:1}],
    cut:move === 'attack' ? bell(.24, contact, .66, .9) : 0,
    guard:move === 'guard' ? bell(0, .2, .72, 1) : move === 'equip' ? .6 * bell(0, .26, .62, 1) : 0,
    block:move === 'guard' ? Math.sin(pi * clamp((k - .34) / .34)) : 0,
    hurt:move === 'hurt' ? stun ? ramp(k, .1, .22) : bell(.1, .21, .52, .68) : move === 'fall' ? 1 - ramp(k, .5, .74) : 0,
    sit:move === 'fall' ? ramp(k, .5, .8) : move === 'rise' ? 1 - ramp(k, .1, .5) : 0};
  animate(pose, options);
  return bones(pose);
}
// The middle of his head, in the same units, for a portrait that follows him.
export const headSpot = p => spot(frame(p)[ID.head], -7, HIP - 86);

const ink = '#1b1226';

// ---------- Simple shapes ----------
function finish(c, color, width = 0, edge = ink) {
  if (color) {c.fillStyle = color; c.fill();}
  if (width) {c.lineWidth = width; c.strokeStyle = edge; c.stroke();}
}
function oval(c, x, y, w, h, color, line = 0, angle = 0) {c.beginPath(); c.ellipse(x, y, w, h, angle, 0, pi * 2); finish(c, color, line);}
function star(c, x, y, size, angle, color = '#ffdc54') {
  c.save(); c.translate(x, y); c.rotate(angle); c.beginPath();
  for (let i = 0; i < 10; i++) {const a = i * pi / 5, r = size * (i % 2 ? .48 : 1); c.lineTo(Math.sin(a) * r, -Math.cos(a) * r);}
  c.closePath(); finish(c, color, Math.max(1.4, size * .16)); c.restore();
}
// The path the blade has just swept, brightest where the sword is now.
const BLADES = [70, 62, 88, 96];
function trail(c, p, options) {
  if (p.quiet || p.move !== 'attack' || p.k < .3 || p.k > .66) return;
  const l = BLADES[p.rank], n = 20, span = .13, path = [], strength = Math.sin(pi * clamp((p.k - .3) / .36));
  for (let i = 0; i <= n; i++) {const M = frame(rig({...options, k:Math.max(.3, p.k - span * i / n)})); path.push([along(M, l), along(M, l * .5)]);}
  const [glow, core] = p.rank ? ['#8fdcff', '#fffbe0'] : ['#ffcf6a', '#fff6d8']; c.save();
  const alpha = c.globalAlpha; for (let i = 0; i < n; i++) {
    const [a, b] = path[i], [d, e] = path[i + 1], fade = (1 - i / n) * strength, m = u => ({x:mix(b.x, a.x, u), y:mix(b.y, a.y, u)}), o = u => ({x:mix(e.x, d.x, u), y:mix(e.y, d.y, u)});
    for (const [from, color, q] of [[mix(.05, .75, i / n), glow, .55], [mix(.62, .95, i / n), core, .95]]) {const r = m(from), t = o(from + (1 - from) / n); c.globalAlpha = alpha * fade * q; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(d.x, d.y); c.lineTo(t.x, t.y); c.lineTo(r.x, r.y); c.closePath(); finish(c, color);}
  }
  c.restore();
}
function shield(c, p, x, y, options) {
  const royal = p.rank === 3, img = part(royal ? 'lion' : 'shield'); if (!img) return;
  const broken = p.move === 'guard' && !p.quiet ? ramp(p.k, .59, .98) : 0;
  c.save(); c.translate(x, y); c.rotate(.1 - p.guard * .12 + p.block * .16 + p.lean * .5); const s = .98 + p.guard * .3; c.scale(s * (.84 + p.guard * .16), s);
  // The letters on it always read the right way round.
  if (options.face === -1) c.scale(-1, 1);
  const [sx, sy, w, h] = royal ? LION.shield : [0, 0, img.naturalWidth, img.naturalHeight], q = royal ? .495 : w / 460, u = .165 / q, W = w * u, H = h * u;
  const show = () => c.drawImage(img, sx, sy, w, h, -W / 2, -H / 2, W, H);
  if (!broken) show();
  else {
    c.globalAlpha *= 1 - broken;
    for (const side of [-1, 1]) {
      c.save(); c.translate(side * broken * 26, 46 * broken * broken); c.rotate(side * broken * .55);
      c.drawImage(img, side < 0 ? sx : sx + w / 2, sy, w / 2, h, side < 0 ? -W / 2 : 0, -H / 2, W / 2, H); c.restore();
    }
  }
  if (p.block && !p.quiet) {
    c.globalAlpha *= p.block; oval(c, 0, 0, 50 + 18 * p.block, 56 + 18 * p.block, null, 6, 0); finish(c, null, 3.4, '#aef4ff');
    for (let i = 0; i < 5; i++) star(c, 34 + Math.cos(i * 1.3) * 34 * p.block, Math.sin(i * 1.3) * 40 * p.block, (i % 2 ? 7 : 11) * p.block, i, i % 2 ? '#fff' : '#ffdc54');
  }
  c.restore();
}


// ---------- Things he throws ----------
// Keep a thrown object at exactly the same scale and angle as the one in Leo's paw.
function heldOffset(tool) {return tool === 'torch' ? -25 : -21;}
export function drawTool(c, tool, x, y, height, rotation = 0, time = 0) {
  const img = part(tool);
  if (!img) return;
  const s = height / 256, fire = tool === 'torch';
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(rotation);
  const cy = fire ? -22 : 0, glow = c.createRadialGradient(0, cy, 1, 0, cy, 46 + 3 * Math.sin(time * 11));
  glow.addColorStop(0, fire ? '#ffd75fbf' : '#79fbffaf'); glow.addColorStop(1, fire ? '#ff951100' : '#13caff00');
  c.fillStyle = glow; c.fillRect(-50, cy - 50, 100, 100);
  const size = fire ? 84 : 62; c.drawImage(img, -size / 2, -size / 2, size, size); c.restore();
}
export function releasePoint(options, x, y, height) {
  const p = rig({...options, k:release, quiet:false}), s = height / 256, q = {x:p.offhand.x, y:p.offhand.y + heldOffset(options.tool)}, face = options.face || 1;
  return {x:x + face * s * q.x, y:y + s * q.y, angle:p.lean * face};
}
// Anchor the trajectory to the wrist at release, even while the arm follows through.
export function drawFlight(c, hero, x, y, height, duration, targetX, targetY, arc) {
  if (hero.quiet || hero.move !== 'cast' || hero.k < release || hero.k >= impact[hero.tool]) return;
  const elapsed = hero.k - release, u = elapsed / (impact[hero.tool] - release);
  const start = releasePoint({...hero, time:(hero.time ?? 0) - elapsed * duration}, x, y, height);
  drawTool(c, hero.tool, mix(start.x, targetX, u), mix(start.y, targetY, u) - 4 * u * (1 - u) * arc,
    height, start.angle + (hero.face || 1) * u * pi * 2, hero.time);
}

// ---------- The whole lion ----------
// What the games add between his pieces, from back to front: the thing in his free paw, the shield, a bag on his shoulder.
function extras(c, p, M, options) {
  const list = [], paw = spot(M[ID.handF], 32, HIP + 27), guarding = options.shield && !p.hold, early = guarding && p.move === 'attack';
  if (p.tool) list.push({before:'fistF', draw:() => drawTool(c, p.tool, paw.x, paw.y + heldOffset(p.tool), 256, p.lean, p.time)});
  if (options.shield && p.hold) list.push({before:'seat', draw:() => {const back = spot(M[ID.chest], -44, HIP - 40); c.save(); c.globalAlpha *= p.hold; shield(c, {...p, guard:0, block:0}, back.x, back.y, options); c.restore();}});
  // Something slung over his shoulder, drawn by the game in Leo's own units from the middle of his hips.
  if (options.carry || early) list.push({before:'head', draw:() => {
    if (options.carry) {c.save(); c.transform(...M[ID.spine]); c.translate(0, HIP); options.carry(c, p); c.restore();}
    if (early) shield(c, p, paw.x + 2, paw.y - 4, options);
  }});
  if (guarding && !early) list.push({before:'sleeveN', draw:() => shield(c, p, paw.x + 3, paw.y - 6, options)});
  // Follow the blended grip and wrist, leaving the near fist in front of the handle.
  if (options.weapon) list.push({before:'sword', replace:true, draw:() => {
    const grip = along(M, 0), tip = along(M, 1);
    c.save(); c.translate(grip.x, grip.y); c.rotate(Math.atan2(tip.x - grip.x, grip.y - tip.y));
    options.weapon(c, p);
    c.restore();
  }});
  return list;
}
// Each Leo on a canvas keeps his own last pose and his own swinging cape. A lion of nearly the same height, a moment
// later, is the same lion, even while the view zooms.
const seen = new WeakMap();
function known(c, height, options) {
  let list = seen.get(c); if (!list) seen.set(c, list = []);
  let it = options.who ? list.find(q => q.who === options.who) : list.find(q => !q.who && Math.abs(q.height / height - 1) < .2);
  if (!it) {if (list.length > 7) list.shift(); list.push(it = {who:options.who, blend:stanceTransitions(true), soft:loose()});}
  it.height = height; return it;
}
export function drawHero(c, x, y, height, options = {}, given = null) {
  const rank = given?.rank ?? options.rank ?? 0, sheet = part(suits[rank]), lion = part('lion'); if (!lion || !sheet) return false;
  const it = known(c, height, options); let p = given || rig(options); if (!given && !options.quiet && options.time !== undefined) p = it.blend(p);
  const M = follow(it.soft, p), scale = height / 256;
  c.save(); c.translate(x, y); c.scale((options.face || 1) * scale, scale); c.lineCap = c.lineJoin = 'round'; c.imageSmoothingQuality = 'high';
  if (!options.airborne) {const high = clamp(-Math.max(p.feet[0].y, p.feet[1].y) / 60 - .2); oval(c, p.hipX * .5 + 2, 0, 62 * (1 - high * .35), 11 * (1 - high * .35), '#120e2759');}
  // The sweep of the blade passes behind him, so it never hides his face.
  if (!options.still && !options.weapon) trail(c, p, options);
  const flash = !p.quiet && options.flash > 0 ? Math.min(.85, options.flash * .9) * .8 : 0, tint = options.tint || '#ff5954';
  paint(c, p, M, [sheet, lion], extras(c, p, M, options), [...[1, 3, 5].map(i => parseInt(tint.slice(i, i + 2), 16) / 255), flash]);
  if (!p.quiet && options.glint > 0) {
    const t = 1 - options.glint;
    for (let i = 0; i < 7; i++) {const a = i * 2 * pi / 7 + t * 2; star(c, Math.cos(a) * (70 + 24 * t), -96 - t * 70 + Math.sin(a) * 58, Math.sin(pi * t) * (i % 2 ? 9 : 14), a, i % 2 ? '#fff6cf' : '#ffdc54');}
  }
  if (!p.quiet && p.sit > .3 && p.move === 'fall') {
    const h = spot(M[ID.head], 2, HIP - 118);
    for (let i = 0; i < 4; i++) {const a = p.time * 4.4 + i * pi / 2; star(c, h.x + Math.cos(a) * 42, h.y + Math.sin(a) * 11, (8 + 3 * Math.sin(a)) * p.sit, a);}
  }
  c.restore();
  return true;
}
