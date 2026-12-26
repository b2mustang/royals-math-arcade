// Castle Climb artwork, all drawn on canvas: an isometric dungeon of stone platforms joined by stairs, its monsters,
// swords, potions, shields, treasure chests, Tally the owl's trading stall and Dot's locked tower room. Leo is the arcade's
// adult knight, and Dot is the jointed lamb from companions.mjs.
// Field units: the view is always H units tall; the map can be much wider and taller, and the game moves a camera over
// it. P is one lattice step: a platform is 1.2 P wide on screen.
import {START} from './climb-engine.mjs';
import {drawSprite} from './climb-sprites.mjs';
import {drawDot, loadDot} from './companions.mjs';
import {cover, loadPainting, painting} from './painted-art.mjs';
import {prepareScenery, lampGlow, drawPost, drawCog, drawFlyingBook} from './climb-scenery.mjs';
export const H = 720;
const FONT = '"Barlow Condensed", Impact, "Arial Narrow", sans-serif';
const INK = '#1c1630';
const HALF = .3, BOSS_HALF = .38, RISE = .36, LEVEL = .5 + RISE, DEPTH = 2.4, STAIR = .36;
// One look per castle: blue-grey stone over a misty drop, rosy sandstone at sunset, the dragon's keep over lava.
const THEMES = [
  {abyss:['#2b3858','#141b2f','#06090f'], glow:'#4f7fd6', top:'#aab4c9', topDark:'#8792ab', seam:'#5d6782', left:'#4a5470', right:'#646f8d',
    mortar:'#323a54', lip:'#c9d2e5', banner:'#2f56a0', mote:'#bcd6ff'},
  {abyss:['#4d2848','#27142c','#0d0510'], glow:'#ff8a5c', top:'#d3b19e', topDark:'#b18e7e', seam:'#7b5a57', left:'#6a4552', right:'#8a5f67',
    mortar:'#43283a', lip:'#eed6c4', banner:'#c23b55', mote:'#ffd2a8'},
  {abyss:['#22163a','#120a1e','#2c0b08'], glow:'#ff5a24', top:'#938cad', topDark:'#736c93', seam:'#4c4669', left:'#36304f', right:'#4c466b',
    mortar:'#221d35', lip:'#b0a9ca', banner:'#7a3fd0', mote:'#ffa452', embers:true},
  // Crystal Mines: warm brown rock over a deep teal dark, with glowing crystals and crystal lamps.
  {abyss:['#123040','#0b1a26','#04090f'], glow:'#2fe0c8', top:'#ab9c8f', topDark:'#8b7d72', seam:'#5e5048', left:'#4c3f3a', right:'#685850',
    mortar:'#2e2522', lip:'#d0c1b2', banner:'#1f9d8f', mote:'#9ff7ee', crystals:true},
  // Mossy Temple Ruins: green-gold stone under moss and vines, over a deep jungle green with waterfalls and fireflies.
  {abyss:['#1f3d2c','#10241a','#050e09'], glow:'#d6e86a', top:'#b8b48c', topDark:'#96936c', seam:'#61613f', left:'#4c5436', right:'#677049',
    mortar:'#2c3220', lip:'#ddd8ac', banner:'#3d8f3a', mote:'#eaff8f', moss:true},
  // Frozen Crypt: pale frosted stone under snow and icicles, over a deep icy blue with burial niches and falling snow.
  {abyss:['#1c3a5a','#0d1d33','#040a16'], glow:'#7fd8ff', top:'#cbd9e8', topDark:'#a5b8cd', seam:'#71859f', left:'#495d7a', right:'#61779a',
    mortar:'#2a3956', lip:'#f2f8ff', banner:'#3b78c4', mote:'#ffffff', frost:true},
  // Sunken Library: tall wooden bookcases with plank floors, lit by lanterns, over deep teal water with floating books.
  {abyss:['#123b47','#0a222e','#020b11'], glow:'#4fd0c4', top:'#b48c5f', topDark:'#916d47', seam:'#5f442b', left:'#4b3121', right:'#66432c',
    mortar:'#2a1b12', lip:'#dcbd8f', banner:'#7d2e4f', mote:'#ffe7a3', books:true},
  // Clockwork Tower: brass floor plates on riveted iron, giant gears turning in the dark and steam over a furnace glow.
  {abyss:['#2f2a28','#181514','#070605'], glow:'#ff8a3c', top:'#c9a35a', topDark:'#a5813f', seam:'#6e5326', left:'#45403f', right:'#5d5753',
    mortar:'#221d1c', lip:'#f3dc9c', banner:'#8f2f2a', mote:'#ffc46b', gears:true}
];
const wave = n => Math.sin(n * 37.31 + 18) * .5 + .5;
const images = {};
function image(src) {
  if (!images[src]) {images[src] = new Image(); images[src].src = src;}
  return images[src];
}
// Adult Leo, cut out of the arcade's knight painting. The left-facing copy keeps his shield's letters readable.
export const LEO_RIGHT = 'assets/climb/leo-knight-right.webp';
export const LEO_LEFT = 'assets/climb/leo-knight-left.webp';
export function preload() {return Promise.all([...[LEO_RIGHT, LEO_LEFT].map(src => image(src).decode?.().catch(() => {})), loadDot()]);}

function rr(c, x, y, w, h, r) {
  c.beginPath();
  if (c.roundRect) c.roundRect(x, y, w, h, r);
  else {c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();}
}
function ell(c, x, y, rx, ry, rot = 0) {c.beginPath(); c.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), rot, 0, Math.PI * 2);}
function ink(c, w) {c.strokeStyle = INK; c.lineWidth = w; c.lineJoin = 'round'; c.lineCap = 'round';}
function paint(c, fill, w) {c.fillStyle = fill; c.fill(); if (w) {ink(c, w); c.stroke();}}
function poly(c, points) {c.beginPath(); c.moveTo(...points[0]); for (const p of points.slice(1)) c.lineTo(...p); c.closePath();}
const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const down = (p, d) => [p[0], p[1] + d];
function rgb(color) {const n = parseInt(color.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255];}
function mix(a, b, k) {const x = rgb(a), y = rgb(b); return 'rgb('+x.map((v, i) => Math.round(v + (y[i] - v) * k)).join(',')+')';}
// A theme's colors, sunk into the dark by `fog` (0 to 1) for platforms far off in the background.
function shade(t, fog) {
  const out = {...t};
  if (fog) for (const key of ['top', 'topDark', 'seam', 'left', 'right', 'mortar', 'lip']) out[key] = mix(t[key], t.abyss[1], fog);
  return out;
}
// Paints a flash of `color` over a drawing only (not the scene behind it), using an offscreen canvas.
// `box` is in the current drawing units and `paintFn` draws into the context it is given.
const scratch = typeof document === 'undefined' ? null : document.createElement('canvas');
function tinted(c, box, color, alpha, paintFn) {
  if (!scratch || alpha <= 0) return;
  const m = c.getTransform(), k = Math.min(4, Math.hypot(m.a, m.b) || 1);
  const w = Math.ceil(box.w * k), h = Math.ceil(box.h * k);
  if (w < 1 || h < 1) return;
  if (scratch.width < w || scratch.height < h) {
    scratch.width = Math.max(w, scratch.width); scratch.height = Math.max(h, scratch.height);
  }
  const g = scratch.getContext('2d');
  g.save();
  g.clearRect(0, 0, w, h);
  g.setTransform(k, 0, 0, k, -box.x * k, -box.y * k);
  paintFn(g);
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, w, h);
  g.restore();
  c.save(); c.globalAlpha *= alpha; c.drawImage(scratch, 0, 0, w, h, box.x, box.y, box.w, box.h); c.restore();
}
// A limb or bone: a thick ink stroke with a thinner colored stroke on top.
function limb(c, points, width, color, lw) {
  c.beginPath(); c.moveTo(...points[0]);
  for (const p of points.slice(1)) c.lineTo(...p);
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = INK; c.lineWidth = width + lw * 2; c.stroke();
  c.strokeStyle = color; c.lineWidth = width; c.stroke();
}

// ---------- Where everything goes ----------
// Level d sits LEVEL * P higher than level d - 1; spot l sits l * P to the right of the middle. P keeps platforms a
// comfortable size to tap, and the map is as wide and tall as the castle needs.
export function layout(tower, width) {
  const nodes = [{id:START, level:0, spot:0}, ...tower.rooms];
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const n of nodes) {
    const boss = n.kind === 'boss', half = boss ? BOSS_HALF : HALF, y = -n.level * LEVEL;
    x0 = Math.min(x0, n.spot - half * 2 - .3); x1 = Math.max(x1, n.spot + half * 2 + .3);
    // Extra headroom over the boss keeps its fight clear of the top of the view.
    y0 = Math.min(y0, y - (boss ? 2.7 : 1.6)); y1 = Math.max(y1, y + half + .5);
  }
  const P = Math.max(84, Math.min(116, width / 5.4));
  const wide = (x1 - x0) * P, mapW = Math.max(width, wide);
  const tall = (y1 - y0) * P + 16, mapH = Math.max(H, tall);
  const ox = mapW / 2 - (x0 + x1) / 2 * P, oy = (mapH - tall) / 2 + 8 - y0 * P;
  const seed = tower.seed % 997 + tower.index * 13.7 + tower.castle * 101.3;
  const spots = {}, torches = [];
  for (const n of nodes) {
    const boss = n.kind === 'boss', half = boss ? BOSS_HALF : HALF;
    const s = {id:n.id, kind:n.kind, x:ox + n.spot * P, y:oy - n.level * LEVEL * P, level:n.level, spot:n.spot, half, boss, pillars:[], sealed:n.sealed !== undefined, ice:Boolean(n.ice)};
    const hw = half * 2 * P, hh = half * P;
    // Pillars: torch pillars at the boss's side corners, a pillar at the back corner of some platforms.
    if (boss) s.pillars.push({x:s.x - hw * .84, y:s.y, h:P * .95, torch:true}, {x:s.x + hw * .84, y:s.y, h:P * .95, torch:true});
    else if (n.id !== START && n.kind !== 'vendor' && n.kind !== 'chest' && n.kind !== 'lock' && !n.ice && !n.pivot && wave(seed + n.id * 3.3) > (n.kind === 'empty' ? .7 : .5)) {
      s.pillars.push({x:s.x, y:s.y - hh * .8, h:P * (.7 + wave(seed + n.id) * .25), torch:wave(seed * 2 + n.id * 5.1) > .45});
    }
    for (const p of s.pillars) if (p.torch) torches.push({x:p.x, y:p.y - p.h - P * .09});
    spots[n.id] = s;
  }
  // A chest or the trader's stall stands on the far side of its platform from the stair, and Leo stops on the near side.
  for (const n of tower.rooms) {
    if (n.kind !== 'chest' && n.kind !== 'vendor') continue;
    const s = spots[n.id], u = axis({P}, s, spots[tower.adj[n.id][0]]);
    s.thing = {x:s.x - u.x * .24, y:s.y - u.y * .24};
    s.stand = {x:s.x + u.x * .2, y:s.y + u.y * .2};
  }
  // Background platforms, sunk into the dark away from the castle's own, fill the rest of the dungeon.
  const used = new Set(nodes.map(n => n.level+','+n.spot)), decor = [];
  const crowded = (level, spot) => [[0, 0], [1, 1], [1, -1], [-1, 1], [-1, -1], [0, 2], [0, -2]].some(([a, b]) => used.has((level + a)+','+(spot + b)));
  const reach = Math.ceil(mapW / 2 / P) + 2, mid = Math.round((ox - mapW / 2) / -P);
  for (let level = -2; level <= tower.levels + 3; level++) for (let spot = mid - reach; spot <= mid + reach; spot++) {
    if (Math.abs(spot - level) % 2 || crowded(level, spot)) continue;
    if (wave(seed + level * 7.13 + spot * 3.71) < .5) continue;
    const sink = (.4 + wave(seed * 1.3 + level * 2.1 + spot * 5.3) * 1.2) * P;
    const x = ox + spot * P, y = oy - level * LEVEL * P + sink;
    if (x < -P || x > mapW + P || y < -.4 * P || y > mapH + .4 * P) continue;
    decor.push({x, y, level, half:HALF * (.85 + wave(level * 1.7 + spot) * .35), fog:.45 + Math.min(.4, sink / P * .28),
      pillar:wave(spot * 9.1 + level + seed) > .6 ? P * (.6 + wave(spot + level * 2) * .5) : 0});
  }
  // A turning bridge is drawn as it swings, so its links to the arms are left out of the painted map.
  const swung = new Set((tower.bridges || []).flatMap(b => b.arms.flatMap(arm => [b.pivot+','+arm[0], arm[0]+','+b.pivot])));
  return {P, width, mapW, mapH, spots, links:tower.links.filter(([a, b]) => !swung.has(a+','+b)), boss:tower.rooms.at(-1).id, decor, torches, seed,
    lamps:Boolean(THEMES[tower.castle]?.crystals), frost:Boolean(THEMES[tower.castle]?.frost), books:Boolean(THEMES[tower.castle]?.books), gears:Boolean(THEMES[tower.castle]?.gears)};
}
// A flat step along the stair joining platform a to its neighbor b.
function axis(lay, a, b) {return {x:Math.sign(b.spot - a.spot) * lay.P, y:-Math.sign(b.level - a.level) * lay.P / 2};}
// The point on platform `from` where the stair to `toward` lands, `inset` lattice steps in from the edge.
export function edgeSpot(lay, from, toward, inset = 0) {
  const a = lay.spots[from], b = lay.spots[toward], u = axis(lay, a, b), k = a.half - inset;
  return {x:a.x + u.x * k, y:a.y + u.y * k};
}
// Where Leo stands on a platform: the middle, or beside a chest or the stall.
export function centerSpot(lay, id) {const s = lay.spots[id]; return s.stand ? {...s.stand} : {x:s.x, y:s.y};}
export function occupantSpot(lay, id) {
  const s = lay.spots[id];
  return s.boss ? {x:s.x - lay.P * .285, y:s.y + lay.P * .06} : s.thing ? {...s.thing} : {x:s.x, y:s.y - lay.P * .05};
}
export function cellSpot(lay) {const s = lay.spots[lay.boss]; return {x:s.x + lay.P * .435, y:s.y + lay.P * .025};}
export const leoHeight = lay => lay.P * 1.02;
const SIZES = {slime:.56, bat:.64, goblin:.74, skeleton:.8, ogre:.86, dragon:1, mole:.72, golem:.86, crystal:.88, frog:.62, monkey:.7, vine:.84, guardian:1,
  ice:.58, wolf:.76, frost:.82, yeti:1, worm:.62, paper:.66, jelly:.8, kraken:1, mouse:.56, spider:.7, knight:.82, clock:1};
const THINGS = {boss:1.1, item:.56, chest:.62, vendor:.95, empty:.3, plate:.5, lock:.74};
export function monsterSize(lay, room) {return lay.P * (THINGS[room.kind] ?? SIZES[room.monster]);}
// How far above its feet a monster or item reaches.
export function reachOf(lay, room) {return monsterSize(lay, room) * (room.kind === 'item' ? 1.3 : room.kind === 'vendor' ? 1.12 : room.kind === 'lock' ? 1.48 : 1.02);}
// The tap area for a platform: its top and whatever stands on it.
export function roomBox(lay, id) {
  const s = lay.spots[id], kind = s.kind, w = s.boss ? 1.3 : 1.1;
  const top = s.boss ? 1.5 : s.sealed ? 1.05 : kind === 'empty' ? .42 : kind === 'plate' ? .5 : kind === 'chest' ? .95 : kind === 'vendor' ? 1.3 : 1.22;
  return {x:s.x - w * lay.P / 2, y:s.y - top * lay.P, w:w * lay.P, h:(top + s.half + .03) * lay.P};
}
export const badgeSize = lay => Math.max(21, Math.min(36, lay.P * .31));

// ---------- The dungeon, painted once per tower and screen size ----------
function abyss(c, t, w, H, P, seed) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, t.abyss[0]); g.addColorStop(.55, t.abyss[1]); g.addColorStop(1, t.abyss[2]);
  c.fillStyle = g; c.fillRect(0, 0, w, H);
  // A glow far below: blue mist, a sunset haze, or the dragon's lava.
  const glow = c.createRadialGradient(w / 2, H * 1.2, 20, w / 2, H * 1.2, Math.max(w, H) * .8);
  glow.addColorStop(0, t.glow + '70'); glow.addColorStop(1, t.glow + '00');
  c.fillStyle = glow; c.fillRect(0, 0, w, H);
  // Huge pillars far off in the dark.
  for (let i = 0; i < Math.ceil(w / 140); i++) {
    const px = (i + .2 + wave(seed + i * 4.7) * .6) * 140, pw = (.3 + wave(i * 2.9 + seed) * .4) * P, top = wave(i * 6.1 + seed) * H * .45;
    const face = c.createLinearGradient(px - pw / 2, 0, px + pw / 2, 0);
    face.addColorStop(0, mix(t.abyss[1], t.left, .35)); face.addColorStop(.5, mix(t.abyss[1], t.left, .35)); face.addColorStop(.51, mix(t.abyss[1], t.right, .3)); face.addColorStop(1, mix(t.abyss[1], t.right, .3));
    c.globalAlpha = .7;
    c.fillStyle = face; c.fillRect(px - pw / 2, top, pw, H - top);
    c.fillRect(px - pw * .65, top - pw * .28, pw * 1.3, pw * .3);
    c.globalAlpha = 1;
  }
  // In the mines, giant crystals rise out of the deep, glowing.
  if (t.crystals) for (let i = 0; i < Math.ceil(w / 240); i++) {
    const px = (i + .25 + wave(seed + i * 2.3) * .5) * 240, len = H * (.3 + wave(seed + i * 5.9) * .35), wid = P * (.22 + wave(i * 1.7 + seed) * .25);
    const g = c.createRadialGradient(px, H - len * .45, 4, px, H - len * .45, len * .75);
    g.addColorStop(0, t.glow + '38'); g.addColorStop(1, t.glow + '00');
    c.fillStyle = g; c.fillRect(px - len, H - len * 1.3, len * 2, len * 1.3);
    c.globalAlpha = .6;
    spike(c, px, H + P * .2, len, wid, (wave(i * 3.3 + seed) - .5) * .45, mix(t.abyss[1], '#7ff5ea', .38), mix(t.abyss[1], '#2bb3a8', .26), 0);
    spike(c, px + wid * 1.6, H + P * .2, len * .55, wid * .6, .35, mix(t.abyss[1], '#7ff5ea', .3), mix(t.abyss[1], '#2bb3a8', .2), 0);
    c.globalAlpha = 1;
  }
  if (t.moss) jungle(c, t, w, H, P, seed);
  if (t.frost) catacomb(c, t, w, H, P, seed);
  if (t.books) archive(c, t, w, H, P, seed);
  if (t.gears) foundry(c, t, w, H, P, seed);
  const veil = c.createLinearGradient(0, 0, 0, H);
  veil.addColorStop(0, t.abyss[0] + '00'); veil.addColorStop(1, t.abyss[2] + 'cc');
  c.fillStyle = veil; c.fillRect(0, 0, w, H);
}
// The temple's far jungle: waterfalls pouring into a misty deep, vines hanging from the canopy and leaves along the top.
function jungle(c, t, w, H, P, seed) {
  for (let i = 0; i < Math.ceil(w / 300); i++) {
    const px = (i + .3 + wave(seed + i * 3.9) * .4) * 300, fw = P * (.22 + wave(seed + i * 1.3) * .3), top = H * wave(seed + i * 8.1) * .3;
    const g = c.createLinearGradient(0, top, 0, H);
    g.addColorStop(0, '#d8f4ee50'); g.addColorStop(.6, '#9fd8d830'); g.addColorStop(1, '#9fd8d800');
    c.fillStyle = g; c.fillRect(px - fw / 2, top, fw, H - top);
    c.strokeStyle = '#effffb2a'; c.lineWidth = Math.max(1, fw * .07);
    for (let j = 0; j < 5; j++) {
      const sx = px - fw / 2 + fw * (j + .5) / 5;
      c.beginPath(); c.moveTo(sx, top); c.lineTo(sx + (wave(i * 9 + j) - .5) * fw * .15, top + (H - top) * (.45 + wave(j * 3 + i) * .45)); c.stroke();
    }
    const m = c.createRadialGradient(px, H * .9, 2, px, H * .9, fw * 3);
    m.addColorStop(0, '#dff6f033'); m.addColorStop(1, '#dff6f000');
    c.fillStyle = m; c.fillRect(px - fw * 3, H * .9 - fw * 3, fw * 6, fw * 6);
  }
  const vine = mix(t.abyss[1], '#4f8a3a', .5), leaf = mix(t.abyss[1], '#6aa046', .5);
  for (let i = 0; i < Math.ceil(w / 55); i++) {
    const vx = (i + wave(seed + i * 1.7)) * 55, len = H * (.08 + wave(seed + i * 4.3) * .3);
    c.strokeStyle = vine; c.lineWidth = 2 + wave(i * 2.2) * 2;
    c.beginPath(); c.moveTo(vx, 0);
    for (let y = 10; y <= len; y += 10) c.lineTo(vx + Math.sin(y * .045 + i) * 6, y);
    c.stroke();
    c.fillStyle = leaf;
    for (let y = 24; y <= len; y += 26) {const lx = vx + Math.sin(y * .045 + i) * 6, side = (y / 26) % 2 ? 1 : -1; ell(c, lx + side * 6, y, 7, 3.5, side * .6); c.fill();}
  }
  for (let i = 0; i < Math.ceil(w / 34); i++) {
    const lx = i * 34 + wave(seed + i * 2.1) * 20, ly = wave(seed + i * 5.3) * 26;
    c.fillStyle = i % 2 ? mix(t.abyss[1], '#3f7a32', .55) : mix(t.abyss[1], '#2f6228', .6);
    ell(c, lx, ly, 26 + wave(i * 3.1) * 16, 12 + wave(i * 1.9) * 8, (wave(i * 4.4) - .5) * .8); c.fill();
  }
}
// The crypt's far dark: burial niches with stone coffins down the huge pillars, frozen falls hanging from the roof,
// and a fringe of icicles along the top.
function catacomb(c, t, w, H, P, seed) {
  for (let i = 0; i < Math.ceil(w / 140); i++) {
    // The same pillars the far dark already holds.
    const px = (i + .2 + wave(seed + i * 4.7) * .6) * 140, pw = (.3 + wave(i * 2.9 + seed) * .4) * P, top = wave(i * 6.1 + seed) * H * .45;
    const nw = pw * .62, nh = nw * .7;
    c.globalAlpha = .75;
    for (let y = top + pw * .45, j = 0; y < H - nh; y += nh * 1.9, j++) {
      if (wave(seed + i * 3.3 + j * 1.7) < .35) continue;
      c.fillStyle = mix(t.abyss[2], '#000000', .3);
      c.beginPath(); c.moveTo(px - nw / 2, y + nh); c.lineTo(px - nw / 2, y + nw / 2); c.arc(px, y + nw / 2, nw / 2, Math.PI, 0); c.lineTo(px + nw / 2, y + nh); c.closePath(); c.fill();
      // A coffin lying in the niche, its end toward us, frosted along the top.
      c.fillStyle = mix(t.abyss[1], t.top, .32);
      poly(c, [[px - nw * .34, y + nh], [px - nw * .4, y + nh * .72], [px - nw * .26, y + nh * .56], [px + nw * .26, y + nh * .56], [px + nw * .4, y + nh * .72], [px + nw * .34, y + nh]]); c.fill();
      c.fillStyle = mix(t.abyss[1], '#ffffff', .45);
      poly(c, [[px - nw * .4, y + nh * .72], [px - nw * .26, y + nh * .56], [px + nw * .26, y + nh * .56], [px + nw * .4, y + nh * .72], [px + nw * .3, y + nh * .66], [px - nw * .3, y + nh * .66]]); c.fill();
    }
    c.globalAlpha = 1;
  }
  // Frozen falls: curtains of pale ice from the roof, ending in ragged points.
  for (let i = 0; i < Math.ceil(w / 260); i++) {
    const px = (i + .3 + wave(seed + i * 3.1) * .4) * 260, fw = P * (.28 + wave(seed + i * 1.9) * .3), len = H * (.3 + wave(seed + i * 6.7) * .35);
    const g = c.createLinearGradient(px - fw / 2, 0, px + fw / 2, 0);
    g.addColorStop(0, '#cfefff26'); g.addColorStop(.35, '#eefaff50'); g.addColorStop(1, '#8fc8ea1c');
    c.fillStyle = g;
    c.beginPath(); c.moveTo(px - fw / 2, 0); c.lineTo(px + fw / 2, 0);
    for (let j = 5; j >= 0; j--) {
      const x = px - fw / 2 + fw * j / 5;
      c.lineTo(x, len * (.7 + wave(seed + i * 5 + j) * .12));
      if (j) c.lineTo(x - fw / 10, len * (.84 + wave(i * 7 + j * 3) * .16));
    }
    c.closePath(); c.fill();
    c.strokeStyle = '#ffffff1e'; c.lineWidth = Math.max(1, fw * .05);
    for (let j = 1; j < 4; j++) {const sx = px - fw / 2 + fw * j / 4; c.beginPath(); c.moveTo(sx, 0); c.lineTo(sx, len * (.5 + wave(i + j) * .25)); c.stroke();}
  }
  for (let i = 0; i < Math.ceil(w / 16); i++) {
    const x = i * 16 + wave(seed + i * 1.3) * 9, len = 12 + wave(seed + i * 2.7) * 44, wid = 3 + wave(i * 3.9) * 5;
    c.fillStyle = mix(t.abyss[1], '#cfefff', .3 + wave(i * 1.1) * .25);
    poly(c, [[x - wid, 0], [x + wid, 0], [x, len]]); c.fill();
  }
}
const SNOW = '#f3f9ff';
// Icicles along a front edge from a to b, hanging below the rim.
function icicles(c, a, b, P, drop, seed, color) {
  const n = 3 + Math.floor(wave(seed) * 3);
  c.fillStyle = color;
  for (let i = 0; i < n; i++) {
    const f = (i + .3 + wave(seed + i * 2.3) * .4) / n, p = lerp(a, b, f), len = P * (.05 + wave(seed + i * 4.1) * .14), wid = P * (.014 + wave(seed + i) * .014);
    poly(c, [[p[0] - wid, p[1] + drop], [p[0] + wid, p[1] + drop], [p[0], p[1] + drop + len]]); c.fill();
  }
}
// Snow drifted against a crypt platform's back edges, frost sparkles, and icicles hanging from its front edges. A
// chute's ice (`bare`) only gets the icicles.
function frostCap(c, t, P, fog, seed, T, R, B, L, bare) {
  const snow = mix(SNOW, t.abyss[1], fog * .85);
  if (!bare) frostTop(c, P, fog, seed, T, R, B, L, snow);
  const lip = P * .07, ice = mix('#d9f2ff', t.abyss[1], fog * .85);
  if (t.art?.icicles) {
    fringe(c, t.art.icicles, L, B, R, P * .052, P * .177, fog);
    return;
  }
  icicles(c, L, B, P, lip, seed, ice);
  icicles(c, B, R, P, lip, seed + 7, ice);
}
function frostTop(c, P, fog, seed, T, R, B, L, snow) {
  c.save(); poly(c, [T, R, B, L]); c.clip();
  c.fillStyle = snow;
  for (const [a, b] of [[L, T], [T, R]]) for (let i = 0; i < 5; i++) {
    const p = lerp(a, b, (i + .5) / 5);
    ell(c, p[0], p[1] + P * .02, P * (.1 + wave(seed + i * 3.7) * .08), P * (.045 + wave(seed + i * 1.3) * .03)); c.fill();
  }
  for (let i = 0; i < 2; i++) {
    const p = lerp(lerp(L, R, .3 + wave(seed + i * 5.1) * .4), lerp(T, B, .5), .4);
    c.globalAlpha = .7; ell(c, p[0] + (wave(seed * 3 + i) - .5) * P * .4, p[1] + (wave(seed + i * 9) - .5) * P * .12, P * .09, P * .03); c.fill();
  }
  c.globalAlpha = 1;
  if (!fog) {
    c.fillStyle = '#ffffff';
    for (let i = 0; i < 4; i++) {const p = lerp(lerp(L, R, wave(seed + i * 2.2)), lerp(T, B, wave(seed + i * 6.6)), .5); ell(c, p[0], p[1], P * .012, P * .012); c.fill();}
  }
  c.restore();
}
// A crypt chute's ice: a glossy sheet over the whole platform top, with bright streaks and a crack.
function iceSheet(c, P, T, R, B, L, ice) {
  const g = c.createLinearGradient(L[0], T[1], R[0], B[1]);
  g.addColorStop(0, '#e6f8ff'); g.addColorStop(.5, '#a9dcf6'); g.addColorStop(1, '#7cbfe6');
  poly(c, [T, R, B, L]); c.fillStyle = g; c.fill();
  c.save(); c.clip();
  texture(c, ice, T, R, L, .74);
  c.strokeStyle = '#ffffffb0'; c.lineCap = 'round';
  for (const [f, w] of [[.3, .03], [.42, .015], [.62, .022]]) {
    const a = lerp(L, T, f), b = lerp(B, R, f);
    c.lineWidth = P * w; c.beginPath(); c.moveTo(...lerp(a, b, .15)); c.lineTo(...lerp(a, b, .6)); c.stroke();
  }
  c.strokeStyle = '#5f9cc4'; c.lineWidth = Math.max(1, P * .01);
  const k = lerp(lerp(L, R, .55), lerp(T, B, .62), .5);
  c.beginPath(); c.moveTo(...k); c.lineTo(k[0] + P * .1, k[1] - P * .03); c.lineTo(k[0] + P * .16, k[1] + P * .02); c.moveTo(k[0] + P * .1, k[1] - P * .03); c.lineTo(k[0] + P * .13, k[1] - P * .08); c.stroke();
  c.restore();
  c.strokeStyle = '#ffffff'; c.lineWidth = Math.max(1.5, P * .025); poly(c, [T, R, B, L]); c.stroke();
}
// A stone coffin lying on a background platform of the crypt, its lid crusted with snow.
function coffin(c, t, x, y, P, fog) {
  if (t.art?.coffin) {
    c.save(); c.globalAlpha *= 1 - fog * .85;
    c.drawImage(t.art.coffin, x - P * .4, y - P * .32, P * .8, P * .47);
    c.restore();
    return;
  }
  const k = shade(t, fog), a = P * .26, b = P * .12, h = P * .16, U = [1, .5], V = [1, -.5];
  const at = (u, v, z) => [x + U[0] * u + V[0] * v, y + U[1] * u + V[1] * v - z];
  const lw = Math.max(1, P * .015);
  c.strokeStyle = k.mortar; c.lineWidth = lw;
  poly(c, [at(-a, -b, 0), at(a, -b, 0), at(a, -b, h), at(-a, -b, h)]); c.fillStyle = k.left; c.fill(); c.stroke();
  poly(c, [at(a, -b, 0), at(a, b, 0), at(a, b, h), at(a, -b, h)]); c.fillStyle = k.right; c.fill(); c.stroke();
  poly(c, [at(-a * 1.08, -b * 1.15, h), at(a * 1.08, -b * 1.15, h), at(a * 1.08, b * 1.15, h), at(-a * 1.08, b * 1.15, h)]); c.fillStyle = k.top; c.fill(); c.stroke();
  poly(c, [at(-a * .9, -b * .7, h + P * .045), at(a * .9, -b * .7, h + P * .045), at(a * .9, b * .7, h + P * .045), at(-a * .9, b * .7, h + P * .045)]);
  c.fillStyle = mix(SNOW, t.abyss[1], fog * .85); c.fill();
}
// Book bindings: old leather in deep reds, blues, greens, golds and plums.
const BINDINGS = ['#8c2f39', '#2f4f8c', '#2f7a4f', '#b88a2e', '#5a3a7a', '#a3552e', '#2c6b72', '#7a2f5c', '#c9b48a'];
const binding = n => BINDINGS[Math.floor(wave(n) * BINDINGS.length) % BINDINGS.length];
// One side of a library platform: a bookcase whose shelves are packed with books, fading into the dark below.
function shelfFace(c, t, a, b, depth, color, fog, P, seed) {
  poly(c, [a, b, down(b, depth), down(a, depth)]);
  c.fillStyle = color; c.fill();
  c.save(); c.clip();
  c.fillStyle = '#00000080'; c.fill();
  const shelf = P * .34, board = P * .045, lw = Math.max(.8, P * .009);
  for (let row = 0, y = P * .09; y < depth * .75; row++, y += shelf) {
    for (let j = 0, f = .05; f < .95; j++) {
      const f1 = Math.min(.95, f + .045 + wave(seed + row * 7.1 + j * 1.3) * .05), tall = shelf * (.55 + wave(seed + row * 3.3 + j * 5.7) * .35);
      // Now and then a gap where a book is missing.
      if (wave(seed * 1.9 + row * 2.2 + j * 3.1) > .9) {f = f1 + .02; continue;}
      const p0 = down(lerp(a, b, f), y + shelf), p1 = down(lerp(a, b, f1), y + shelf);
      poly(c, [p0, p1, down(p1, -tall), down(p0, -tall)]); c.fillStyle = mix(binding(seed + row * 5.3 + j * 2.9), t.abyss[1], fog * .85); c.fill();
      if (wave(seed + j * 4.4 + row) > .45) {
        const q0 = down(p0, -tall * .8), q1 = down(p1, -tall * .8);
        poly(c, [q0, q1, down(q1, -tall * .08), down(q0, -tall * .08)]); c.fillStyle = mix('#e8c45a', t.abyss[1], Math.min(1, fog * .85 + .2)); c.fill();
      }
      c.strokeStyle = '#00000066'; c.lineWidth = lw; c.beginPath(); c.moveTo(...p1); c.lineTo(...down(p1, -tall)); c.stroke();
      f = f1;
    }
    const b0 = down(a, y + shelf), b1 = down(b, y + shelf);
    poly(c, [b0, b1, down(b1, board), down(b0, board)]); c.fillStyle = color; c.fill();
    c.fillStyle = '#ffffff1a'; poly(c, [b0, b1, down(b1, board * .35), down(b0, board * .35)]); c.fill();
  }
  // The uprights at both ends of the case.
  for (const [f0, f1] of [[0, .05], [.95, 1]]) {
    const p0 = lerp(a, b, f0), p1 = lerp(a, b, f1);
    poly(c, [p0, p1, down(p1, depth), down(p0, depth)]); c.fillStyle = color; c.fill();
  }
  c.restore();
}
// A library floor of wooden planks, with staggered joints.
function planks(c, k, P, seed, T, R, B, L) {
  const n = 6;
  c.save(); poly(c, [T, R, B, L]); c.clip();
  for (let i = 0; i < n; i++) {
    const a0 = lerp(T, L, i / n), a1 = lerp(T, L, (i + 1) / n), b0 = lerp(R, B, i / n), b1 = lerp(R, B, (i + 1) / n);
    const v = wave(seed + i * 3.7);
    if (v > .55) {poly(c, [a0, b0, b1, a1]); c.fillStyle = v > .8 ? '#ffffff12' : '#0000001a'; c.fill();}
    c.strokeStyle = k.seam; c.lineWidth = Math.max(1, P * .012);
    if (i) {c.beginPath(); c.moveTo(...a0); c.lineTo(...b0); c.stroke();}
    for (const g of [.2 + wave(seed + i * 1.9) * .25, .6 + wave(seed + i * 5.1) * .3]) {
      c.beginPath(); c.moveTo(...lerp(a0, b0, g)); c.lineTo(...lerp(a1, b1, g)); c.stroke();
    }
  }
  c.restore();
}
// A stack of big old books on a platform's back corner (the library's answer to a pillar).
function bookStack(c, t, x, y, h, P, fog = 0) {
  const n = Math.max(3, Math.min(6, Math.round(h / (P * .12)))), th = h / n, lw = Math.max(1, P * .012), edge = mix(INK, t.abyss[1], fog * .6);
  for (let i = 0, z = 0; i < n; i++, z += th) {
    const w = P * (.19 - i * .012), cx = x + (wave(x * .3 + y * .1 + i * 2.7) - .5) * P * .06, cy = y - z;
    const L = [cx - w, cy], B = [cx, cy + w / 2], R = [cx + w, cy], T = [cx, cy - w / 2];
    const cover = mix(binding(x * .7 + y + i * 3.1), t.abyss[1], fog * .85), pages = mix('#efe3c4', t.abyss[1], fog * .85);
    // Pages on one side and the spine on the other, swapping from book to book.
    const [left, right] = i % 2 ? [cover, pages] : [pages, cover];
    poly(c, [L, B, down(B, -th), down(L, -th)]); c.fillStyle = left; c.fill();
    poly(c, [B, R, down(R, -th), down(B, -th)]); c.fillStyle = right; c.fill();
    c.fillStyle = '#00000026'; c.fill();
    const face = i % 2 ? [B, R] : [L, B];
    c.strokeStyle = '#00000030'; c.lineWidth = lw * .7;
    for (let j = 1; j < 3; j++) {c.beginPath(); c.moveTo(...down(face[0], -th * j / 3)); c.lineTo(...down(face[1], -th * j / 3)); c.stroke();}
    poly(c, [down(T, -th), down(R, -th), down(B, -th), down(L, -th)]); c.fillStyle = cover; c.fill();
    c.strokeStyle = edge; c.lineWidth = lw;
    poly(c, [L, B, R, down(R, -th), down(T, -th), down(L, -th)]); c.stroke();
    c.beginPath(); c.moveTo(...down(B, -th)); c.lineTo(...B); c.stroke();
  }
}
// The library's far dark: giant bookcases on the huge pillars, shafts of light from above, lanterns hanging on long
// chains, floating books, and still water far below.
function archive(c, t, w, H, P, seed) {
  for (let i = 0; i < Math.ceil(w / 140); i++) {
    // The same pillars the far dark already holds, lined with shelves.
    const px = (i + .2 + wave(seed + i * 4.7) * .6) * 140, pw = (.3 + wave(i * 2.9 + seed) * .4) * P, top = wave(i * 6.1 + seed) * H * .45;
    const rowH = Math.max(14, pw * .5);
    c.globalAlpha = .6;
    for (let y = top + pw * .35, row = 0; y < H; y += rowH, row++) {
      for (let x = px - pw * .44, j = 0; x < px + pw * .42; j++) {
        const bw = Math.max(2, pw * (.06 + wave(seed + i * 9 + row * 3.1 + j * 1.7) * .07)), bh = rowH * (.55 + wave(i + row * 5.3 + j * 2.3) * .35);
        c.fillStyle = mix(binding(seed + i * 2 + row * 3.7 + j * 1.1), t.abyss[1], .6);
        c.fillRect(x, y + rowH - bh, bw * .88, bh);
        x += bw;
      }
      c.fillStyle = mix(t.abyss[1], '#7a5536', .45); c.fillRect(px - pw / 2, y + rowH, pw, Math.max(2, rowH * .1));
    }
    c.globalAlpha = 1;
  }
  for (let i = 0; i < Math.ceil(w / 320); i++) {
    const x0 = (i + .1 + wave(seed + i * 2.3) * .6) * 320, wid = 30 + wave(seed + i * 4.1) * 60, lean = H * .3;
    const g = c.createLinearGradient(0, 0, 0, H * .9);
    g.addColorStop(0, '#c8f5ec26'); g.addColorStop(1, '#c8f5ec00');
    c.fillStyle = g; poly(c, [[x0, 0], [x0 + wid, 0], [x0 + wid + lean, H * .9], [x0 + lean, H * .9]]); c.fill();
  }
  for (let i = 0; i < Math.ceil(w / 170); i++) {
    const lx = (i + .5 + (wave(seed + i * 6.3) - .5) * .6) * 170, ly = H * (.1 + wave(seed + i * 3.9) * .32), r = 4 + wave(i * 2.1 + seed) * 4;
    c.strokeStyle = mix(t.abyss[1], '#8a7a5a', .35); c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(lx, 0); c.lineTo(lx, ly - r * 1.6); c.stroke();
    const g = c.createRadialGradient(lx, ly, 1, lx, ly, r * 7);
    g.addColorStop(0, '#ffcf6a66'); g.addColorStop(1, '#ffcf6a00');
    c.fillStyle = g; c.fillRect(lx - r * 7, ly - r * 7, r * 14, r * 14);
    c.fillStyle = mix(t.abyss[1], '#3b2a1e', .5); c.fillRect(lx - r * .9, ly - r * 1.6, r * 1.8, r * .5);
    c.fillStyle = '#ffd98a'; rr(c, lx - r * .7, ly - r * 1.1, r * 1.4, r * 1.9, r * .3); c.fill();
  }
  for (let i = 0; i < Math.ceil(w / 110); i++) {
    const bx = (i + wave(seed + i * 7.9)) * 110, by = H * (.15 + wave(seed + i * 2.7) * .55), bs = 6 + wave(i * 3.3 + seed) * 7, tilt = (wave(i * 5.5) - .5) * .6;
    c.save(); c.translate(bx, by); c.rotate(tilt); c.globalAlpha = .45;
    c.fillStyle = mix(t.abyss[1], '#efe3c4', .35);
    poly(c, [[0, 0], [-bs, -bs * .35], [-bs * 1.05, bs * .25], [0, bs * .5]]); c.fill();
    poly(c, [[0, 0], [bs, -bs * .35], [bs * 1.05, bs * .25], [0, bs * .5]]); c.fill();
    c.restore();
  }
  c.globalAlpha = 1;
  const wy = H * .86, g = c.createLinearGradient(0, wy, 0, H);
  g.addColorStop(0, '#2b9aa255'); g.addColorStop(1, '#05303a99');
  c.fillStyle = g; c.fillRect(0, wy, w, H - wy);
  c.strokeStyle = '#a8f2e655'; c.lineWidth = 2;
  c.beginPath(); for (let x = 0; x <= w; x += 12) c.lineTo(x, wy + Math.sin(x * .05 + seed) * 2); c.stroke();
}
// A gear wheel: `teeth` teeth round an ellipse of radii rx, ry (a flat gear seen from the front has rx = ry; one lying
// on a floor is squashed to half height), turned by `turn` radians.
function gearPath(c, x, y, rx, ry, teeth, turn, depth = .17) {
  c.beginPath();
  for (let i = 0; i < teeth * 4; i++) {
    const a = turn + i * Math.PI / (teeth * 2), k = i % 4 === 1 || i % 4 === 2 ? 1 : 1 - depth;
    c.lineTo(x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k);
  }
  c.closePath();
}
// A big gear far off in the dark: rim, spokes and hub in one dim color.
function farGear(c, x, y, r, teeth, turn, color, hole) {
  gearPath(c, x, y, r, r, teeth, turn); c.fillStyle = color; c.fill();
  c.fillStyle = hole; ell(c, x, y, r * .68, r * .68); c.fill();
  c.fillStyle = color;
  for (let i = 0; i < 5; i++) {
    const a = turn + i * Math.PI * 2 / 5;
    c.save(); c.translate(x, y); c.rotate(a); c.fillRect(-r * .07, 0, r * .14, r * .72); c.restore();
  }
  ell(c, x, y, r * .2, r * .2); c.fill();
}
// The clockwork tower's far dark: copper pipes running up into the gloom, giant still gears and a great clock face.
function foundry(c, t, w, H, P, seed) {
  for (let i = 0; i < Math.ceil(w / 170); i++) {
    const px = (i + .3 + wave(seed + i * 3.7) * .4) * 170, pw = P * (.07 + wave(i * 2.1 + seed) * .06), color = mix(t.abyss[1], '#b0683a', .2 + wave(i * 5.3) * .1);
    c.fillStyle = color; c.fillRect(px - pw, 0, pw * 2, H);
    for (let y = wave(i * 7.1 + seed) * P; y < H; y += P * 1.3) c.fillRect(px - pw * 1.5, y, pw * 3, P * .07);
    // Now and then a pipe bends off sideways.
    if (wave(seed + i * 9.3) > .5) {const y = H * (.2 + wave(i * 4.4) * .6); c.fillRect(px, y - pw, P * 1.4, pw * 2);}
  }
  const hole = mix(t.abyss[1], '#000000', .25);
  for (let i = 0; i < Math.ceil(w / 300); i++) {
    const gx = (i + .2 + wave(seed + i * 6.1) * .6) * 300, gy = H * (.15 + wave(seed + i * 2.9) * .7), r = P * (.9 + wave(i * 3.7 + seed) * .9);
    farGear(c, gx, gy, r, 12 + Math.floor(wave(i * 1.3) * 8), wave(i * 8.1) * 6, mix(t.abyss[1], '#a07a3e', .2), hole);
  }
  const cx = w * (.25 + wave(seed * 1.9) * .5), cy = H * .2, r = P * 1.4;
  c.fillStyle = mix(t.abyss[1], '#efe2bf', .14); ell(c, cx, cy, r, r); c.fill();
  c.strokeStyle = mix(t.abyss[1], '#c99a3e', .3); c.lineWidth = P * .09; ell(c, cx, cy, r, r); c.stroke();
  c.lineWidth = P * .03;
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6, k = i % 3 ? .86 : .78;
    c.beginPath(); c.moveTo(cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * k); c.lineTo(cx + Math.cos(a) * r * .94, cy + Math.sin(a) * r * .94); c.stroke();
  }
  c.lineWidth = P * .05; c.lineCap = 'round';
  c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx - r * .45, cy - r * .3); c.moveTo(cx, cy); c.lineTo(cx + r * .62, cy - r * .42); c.stroke();
}
// One side of a clockwork platform: dark iron panels joined by seams with rows of rivets, fading into the dark.
function ironFace(c, a, b, depth, color, mortar, P, seed) {
  poly(c, [a, b, down(b, depth), down(a, depth)]);
  c.fillStyle = color; c.fill();
  c.save(); c.clip();
  const bands = [P * .22, P * .66, P * 1.12];
  if (wave(seed) > .45) {c.fillStyle = '#0000001c'; poly(c, [down(a, bands[0]), down(lerp(a, b, .5), bands[0]), down(lerp(a, b, .5), bands[1]), down(a, bands[1])]); c.fill();}
  c.strokeStyle = mortar; c.lineWidth = Math.max(1, P * .016);
  for (const y of bands) {c.beginPath(); c.moveTo(...down(a, y)); c.lineTo(...down(b, y)); c.stroke();}
  c.beginPath(); c.moveTo(...lerp(a, b, .5)); c.lineTo(...down(lerp(a, b, .5), depth)); c.stroke();
  c.fillStyle = '#ffffff38';
  for (const y of [P * .1, ...bands.map(v => v + P * .07)]) for (let i = 1; i < 6; i++) {const p = down(lerp(a, b, i / 6), y); ell(c, p[0], p[1], P * .015, P * .012); c.fill();}
  c.restore();
}
// A clockwork platform's floor: four brass plates with a rivet near each corner.
function brassPlates(c, k, P, seed, T, R, B, L) {
  const at = (i, j) => [T[0] + (R[0] - T[0]) * i + (L[0] - T[0]) * j, T[1] + (R[1] - T[1]) * i + (L[1] - T[1]) * j];
  const lit = Math.floor(wave(seed * 2.3) * 4);
  for (let q = 0; q < 4; q++) {
    const i = q % 2 * .5, j = (q >> 1) * .5;
    if (q === lit || wave(seed + q * 3.1) > .75) {c.fillStyle = q === lit ? '#ffffff16' : '#0000001a'; poly(c, [at(i, j), at(i + .5, j), at(i + .5, j + .5), at(i, j + .5)]); c.fill();}
  }
  c.strokeStyle = k.seam; c.lineWidth = Math.max(1, P * .018);
  c.beginPath(); c.moveTo(...at(.5, 0)); c.lineTo(...at(.5, 1)); c.moveTo(...at(0, .5)); c.lineTo(...at(1, .5)); c.stroke();
  c.fillStyle = k.seam;
  for (const i of [.09, .41, .59, .91]) for (const j of [.09, .41, .59, .91]) {const p = at(i, j); ell(c, p[0], p[1], P * .016, P * .009); c.fill();}
}
// A copper steam pipe on a platform's back corner, with flanges and a red valve wheel (the tower's answer to a pillar).
function pipe(c, t, x, y, h, P, fog = 0) {
  const f = fog * .85, copper = mix('#c8743a', t.abyss[1], f), light = mix('#f2a86c', t.abyss[1], f), dark = mix('#7a3f1c', t.abyss[1], f), w = P * .075, lw = Math.max(1, P * .014);
  const g = c.createLinearGradient(x - w, 0, x + w, 0);
  g.addColorStop(0, dark); g.addColorStop(.35, light); g.addColorStop(1, copper);
  c.fillStyle = g; c.fillRect(x - w, y - h, w * 2, h);
  c.strokeStyle = mix('#3a1d0c', t.abyss[1], f); c.lineWidth = lw; c.strokeRect(x - w, y - h, w * 2, h);
  // The pipe bends away at the top, toward the back.
  c.fillStyle = g; c.fillRect(x - w, y - h - w * 1.6, w * 2, w * 1.6); c.strokeRect(x - w, y - h - w * 1.6, w * 2, w * 1.6);
  for (const k of [0, .5, 1]) {
    rr(c, x - w * 1.45, y - h * k - P * .028, w * 2.9, P * .056, P * .01); c.fillStyle = k === 1 ? copper : dark; c.fill(); c.stroke();
  }
  const vx = x - w * 1.9, vy = y - h * .72, vr = P * .065;
  c.strokeStyle = mix('#c8323a', t.abyss[1], f); c.lineWidth = Math.max(1.5, P * .02);
  ell(c, vx, vy, vr, vr); c.stroke();
  c.beginPath(); c.moveTo(vx - vr, vy); c.lineTo(vx + vr, vy); c.moveTo(vx, vy - vr); c.lineTo(vx, vy + vr); c.stroke();
  c.fillStyle = dark; c.fillRect(vx, vy - P * .012, w * .9, P * .024);
}
const MOSS = ['#46762f', '#5f913b', '#7fb04b'];
// A vine hanging from (x, y): a wavy stem with leaves, fading into the dark as it falls.
function vineStrand(c, x, y, len, P, moss, seed) {
  const n = Math.max(3, Math.round(len / (P * .1))), step = len / n, pts = [];
  for (let j = 0; j <= n; j++) pts.push([x + Math.sin(j * .9 + seed) * P * .03, y + j * step]);
  c.lineCap = 'round';
  for (let j = 0; j < n; j++) {
    c.globalAlpha = 1 - j / n;
    c.strokeStyle = moss[0]; c.lineWidth = Math.max(1, P * .022);
    c.beginPath(); c.moveTo(...pts[j]); c.lineTo(...pts[j + 1]); c.stroke();
    if (j % 2) {const side = j % 4 === 1 ? 1 : -1; c.fillStyle = moss[2]; ell(c, pts[j][0] + side * P * .035, pts[j][1], P * .04, P * .02, side * .7); c.fill();}
  }
  c.globalAlpha = 1;
}
// Moss on a temple platform's floor, and vines hanging over its front edges.
// Shear the upper border along the diamond while leaving the hanging tips vertical.
function fringe(c, img, L, B, R, offset, height, fog) {
  for (const [a, b] of [[L, B], [B, R]]) {
    const top = down(a, offset);
    texture(c, img, top, down(b, offset), down(top, height), 1 - fog * .8);
  }
}
function overgrow(c, t, P, fog, seed, T, R, B, L) {
  const moss = MOSS.map(m => mix(m, t.abyss[1], fog * .9));
  c.save(); poly(c, [T, R, B, L]); c.clip();
  const edges = [[T, R], [R, B], [B, L], [L, T]], patches = 3 + Math.floor(wave(seed * 2.3) * 3);
  for (let i = 0; i < patches; i++) {
    const [a, b] = edges[Math.floor(wave(seed + i * 4.1) * 4) % 4], p = lerp(a, b, .15 + wave(seed + i * 7.3) * .7), r = P * (.09 + wave(seed + i * 2.9) * .11);
    for (let j = 0; j < 4; j++) {
      c.fillStyle = moss[(i + j) % 3];
      ell(c, p[0] + (wave(seed + i * 3 + j * 1.3) - .5) * r * 1.6, p[1] + (wave(seed + i * 5 + j * 2.1) - .5) * r * .8, r * (.55 + wave(i + j) * .5), r * (.28 + wave(i * 2 + j) * .22));
      c.fill();
    }
  }
  c.restore();
  if (t.art?.vines) fringe(c, t.art.vines, L, B, R, -.012 * P, .36 * P, fog);
  const strands = t.art?.vines ? 1 : 2 + Math.floor(wave(seed * 3.7) * 3);
  for (let i = 0; i < strands; i++) {
    const f = .12 + wave(seed + i * 9.1) * .76, top = wave(seed + i * 6.7) < .5 ? lerp(L, B, f) : lerp(B, R, f);
    vineStrand(c, top[0], top[1] + P * .03, P * (.3 + wave(seed + i * 3.3) * .8), P, moss, seed + i);
  }
}
// One side of a platform's column: brick courses that fade into the dark.
function columnFace(c, a, b, depth, color, mortar, P, seed) {
  poly(c, [a, b, down(b, depth), down(a, depth)]);
  c.fillStyle = color; c.fill();
  c.save(); c.clip();
  const course = P * .15;
  c.strokeStyle = mortar; c.lineWidth = Math.max(1, P * .016);
  for (let row = 0, y = course * .55; y < depth * .7; row++, y += course) {
    for (let j = 0; j < 3; j++) {
      const f0 = (j + (row % 2) * .5) / 3, f1 = Math.min(1, f0 + 1 / 3);
      if (wave(seed + row * 3.7 + j * 1.9) > .7) {
        c.fillStyle = '#0000001f'; poly(c, [down(lerp(a, b, f0), y), down(lerp(a, b, f1), y), down(lerp(a, b, f1), y + course), down(lerp(a, b, f0), y + course)]); c.fill();
      }
      const p = down(lerp(a, b, f0), y);
      c.beginPath(); c.moveTo(...p); c.lineTo(p[0], p[1] + course); c.stroke();
    }
    c.beginPath(); c.moveTo(...down(a, y + course)); c.lineTo(...down(b, y + course)); c.stroke();
  }
  c.restore();
}
// Map one flat painting onto a face of the isometric masonry. This is run at bake time only.
function texture(c, img, a, b, d, opacity) {
  if (!img) return;
  c.save();
  c.globalAlpha *= opacity;
  c.transform(b[0] - a[0], b[1] - a[1], d[0] - a[0], d[1] - a[1], a[0], a[1]);
  c.drawImage(img, 0, 0, 1, 1);
  c.restore();
}
function platform(c, t, s, P, fog = 0) {
  const k = shade(t, fog), hw = s.half * 2 * P, hh = s.half * P, depth = DEPTH * P;
  const T = [s.x, s.y - hh], R = [s.x + hw, s.y], B = [s.x, s.y + hh], L = [s.x - hw, s.y];
  const seed = s.x * .13 + s.y * .29;
  if (t.books) {shelfFace(c, t, L, B, depth, k.left, fog, P, seed); shelfFace(c, t, B, R, depth, k.right, fog, P, seed + 5);}
  else if (t.gears) {ironFace(c, L, B, depth, k.left, k.mortar, P, seed); ironFace(c, B, R, depth, k.right, k.mortar, P, seed + 5);}
  else {columnFace(c, L, B, depth, k.left, k.mortar, P, seed); columnFace(c, B, R, depth, k.right, k.mortar, P, seed + 5);}
  if (t.wall && !fog) {
    // Faces disappear into mist near the base. Mirror every second course for continuous joints.
    for (const [a,b] of [[L,B],[B,R]]) {
      const h = depth / 4;
      for (let i = 0; i < 4; i++) {
        const start = (i % 2 ? i + 1 : i) * h, end = (i % 2 ? i : i + 1) * h;
        texture(c, t.wall, down(a, start), down(b, start), down(a, end), .29);
      }
    }
  }
  // Cap stones just under the rim.
  const lip = P * .07;
  c.fillStyle = mix(t.lip, t.abyss[1], Math.min(1, fog + .35));
  poly(c, [L, B, R, down(R, lip), down(B, lip), down(L, lip)]); c.fill();
  c.strokeStyle = k.mortar; c.lineWidth = Math.max(1, P * .015);
  c.beginPath(); c.moveTo(...down(L, lip)); c.lineTo(...down(B, lip)); c.lineTo(...down(R, lip)); c.stroke();
  const fade = c.createLinearGradient(0, s.y, 0, s.y + depth);
  fade.addColorStop(0, t.abyss[1] + '00'); fade.addColorStop(.4, t.abyss[1] + 'b8'); fade.addColorStop(.85, t.abyss[1] + 'ff');
  c.fillStyle = fade; poly(c, [L, B, R, down(R, depth), down(B, depth), down(L, depth)]); c.fill();
  // The floor: worn tiles in a grid, some darker, with a crack or two.
  const top = c.createLinearGradient(s.x, T[1], s.x, B[1]);
  top.addColorStop(0, k.top); top.addColorStop(1, k.topDark);
  poly(c, [T, R, B, L]); c.fillStyle = top; c.fill();
  const n = s.boss ? 4 : 3, at = (i, j) => [T[0] + (R[0] - T[0]) * i / n + (L[0] - T[0]) * j / n, T[1] + (R[1] - T[1]) * i / n + (L[1] - T[1]) * j / n];
  if (t.books) planks(c, k, P, seed, T, R, B, L);
  else if (t.gears) brassPlates(c, k, P, seed, T, R, B, L);
  else for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const v = wave(seed + i * 3.1 + j * 7.7);
    if (v > .58) {c.fillStyle = v > .82 ? '#ffffff14' : '#00000018'; poly(c, [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]); c.fill();}
  }
  c.strokeStyle = k.seam; c.lineWidth = Math.max(1, P * .014);
  if (!fog && t.floor) texture(c, t.floor, T, R, L, t.books || t.gears ? .32 : .55);
  else if (!t.books && !t.gears) for (let i = 1; i < n; i++) {
    c.beginPath(); c.moveTo(...at(i, 0)); c.lineTo(...at(i, n)); c.stroke();
    c.beginPath(); c.moveTo(...at(0, i)); c.lineTo(...at(n, i)); c.stroke();
  }
  if (!t.floor && !t.books && !t.gears && wave(seed * 1.7) > .5) {
    const a = at(.6 + wave(seed) * 1.2, .5 + wave(seed * 3) * 1.5);
    c.beginPath(); c.moveTo(...a); c.lineTo(a[0] + P * .08, a[1] + P * .03); c.lineTo(a[0] + P * .12, a[1] - P * .02); c.lineTo(a[0] + P * .2, a[1] + P * .01); c.stroke();
  }
  // A bright worn rim along the edges.
  c.strokeStyle = k.lip; c.lineWidth = Math.max(1.2, P * .022); c.globalAlpha = .85;
  poly(c, [T, R, B, L]); c.stroke();
  c.globalAlpha = 1;
  if (t.moss) overgrow(c, t, P, fog, seed, T, R, B, L);
  if (s.ice) iceSheet(c, P, T, R, B, L, t.art?.ice);
  if (t.frost) frostCap(c, t, P, fog, seed, T, R, B, L, s.ice);
}
function pillar(c, t, x, y, h, P, fog = 0) {
  const k = shade(t, fog), hw = P * .12, hh = hw / 2;
  const box = (cx, cy, w, height, light) => {
    const L = [cx - w, cy], B = [cx, cy + w / 2], R = [cx + w, cy], T = [cx, cy - w / 2];
    c.fillStyle = k.left; poly(c, [L, B, down(B, -height), down(L, -height)]); c.fill();
    c.fillStyle = k.right; poly(c, [B, R, down(R, -height), down(B, -height)]); c.fill();
    c.fillStyle = light; poly(c, [down(T, -height), down(R, -height), down(B, -height), down(L, -height)]); c.fill();
    c.strokeStyle = k.mortar; c.lineWidth = Math.max(1, P * .014);
    poly(c, [L, B, R, down(R, -height), down(T, -height), down(L, -height)]); c.stroke();
    c.beginPath(); c.moveTo(...down(B, -height)); c.lineTo(...B); c.stroke();
  };
  box(x, y + hh * .2, hw * 1.3, P * .08, k.top);
  box(x, y - P * .08, hw, h - P * .16, k.topDark);
  box(x, y - h + P * .08, hw * 1.35, P * .1, k.top);
  // In the temple a vine winds down every pillar, with moss on its cap.
  if (t.moss) {
    const moss = MOSS.map(m => mix(m, t.abyss[1], fog * .9)), seed = x * .31 + y * .17;
    c.fillStyle = moss[1]; ell(c, x - hw * .2, y - h - P * .02, hw * 1.1, hw * .5); c.fill();
    c.fillStyle = moss[2]; ell(c, x + hw * .5, y - h - P * .01, hw * .6, hw * .3); c.fill();
    const turns = 4, pts = [];
    for (let i = 0; i <= turns; i++) pts.push([x + (i % 2 ? hw : -hw) * 1.05, y - h * (.9 - i * .19) + (i % 2 ? hw * .5 : 0)]);
    c.strokeStyle = moss[0]; c.lineWidth = Math.max(1.2, P * .024); c.lineCap = 'round';
    c.beginPath(); c.moveTo(...pts[0]);
    for (let i = 1; i < pts.length; i++) c.quadraticCurveTo((pts[i - 1][0] + pts[i][0]) / 2, (pts[i - 1][1] + pts[i][1]) / 2 + hw * .5, ...pts[i]);
    c.stroke();
    c.fillStyle = moss[2];
    pts.forEach((p, i) => {ell(c, p[0], p[1], P * .04, P * .02, (i % 2 ? .6 : -.6) + wave(seed + i) * .3); c.fill();});
    if (wave(seed) > .45) vineStrand(c, x + hw * .9, y - h + P * .02, P * (.25 + wave(seed * 2) * .3), P, moss, seed);
  }
  // In the crypt every pillar wears a cap of snow, with icicles under its rim.
  if (t.frost) {
    const snow = mix(SNOW, t.abyss[1], fog * .85), w = hw * 1.35, cy = y - h + P * .08;
    c.fillStyle = snow; ell(c, x, y - h - P * .02, w * 1.02, w * .5); c.fill();
    ell(c, x - w * .35, y - h - P * .05, w * .55, w * .3); c.fill();
    const ice = mix('#d9f2ff', t.abyss[1], fog * .85);
    icicles(c, [x - w, cy], [x, cy + w / 2], P * .7, 0, x * .3 + y, ice);
    icicles(c, [x, cy + w / 2], [x + w, cy], P * .7, 0, x * .7 + y, ice);
  }
}
// One crystal: two lit faces meeting at a point, its base at (x, y), leaning by `ang` radians from straight up.
function spike(c, x, y, len, wid, ang, light, dark, lw) {
  c.save(); c.translate(x, y); c.rotate(ang);
  const sh = -len * .74;
  c.beginPath(); c.moveTo(-wid, 0); c.lineTo(-wid, sh); c.lineTo(0, -len); c.lineTo(0, 0); c.closePath(); c.fillStyle = light; c.fill();
  c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -len); c.lineTo(wid, sh); c.lineTo(wid, 0); c.closePath(); c.fillStyle = dark; c.fill();
  if (lw) {c.beginPath(); c.moveTo(-wid, 0); c.lineTo(-wid, sh); c.lineTo(0, -len); c.lineTo(wid, sh); c.lineTo(wid, 0); c.closePath(); ink(c, lw); c.stroke();}
  c.restore();
}
// A cluster of glowing crystals growing from a platform's back corner (the mines' answer to a pillar).
function cluster(c, t, x, y, h, P, fog = 0) {
  const light = mix('#c9fffa', t.abyss[1], fog * .85), dark = mix('#2cbcb0', t.abyss[1], fog * .85), lw = Math.max(1, P * .014), seed = x * .37 + y * .11;
  if (fog < .6) {
    const g = c.createRadialGradient(x, y - h * .4, 2, x, y - h * .4, h * .95);
    g.addColorStop(0, t.glow + (fog ? '20' : '48')); g.addColorStop(1, t.glow + '00');
    c.fillStyle = g; c.fillRect(x - h, y - h * 1.4, h * 2, h * 1.8);
  }
  const parts = [[-.13, -.55, .55], [.12, .5, .62], [-.03, -.08, 1], [.05, .22, .78]];
  for (const [dx, ang, len] of parts) {
    const k = .8 + wave(seed + dx * 9) * .35;
    spike(c, x + dx * P, y + Math.abs(dx) * P * .2, h * len * k, P * (.045 + len * .025), ang + (wave(seed + len * 7) - .5) * .2, light, dark, lw);
  }
}
// A stair from platform lo up to platform hi, a solid run of steps along one isometric axis.
function stair(c, t, lo, hi, P, fog = 0) {
  const k = shade(t, fog), sx = Math.sign(hi.spot - lo.spot);
  const u = [sx * P, -P / 2], v = [sx * P, P / 2];
  const S = [lo.x + u[0] * lo.half, lo.y + u[1] * lo.half], E = [hi.x - u[0] * hi.half, hi.y - u[1] * hi.half];
  const run = 1 - lo.half - hi.half, rise = S[1] + u[1] * run - E[1], w = STAIR / 2, n = 4, thick = P * .55;
  const at = (f, side, z) => [S[0] + u[0] * run * f + v[0] * side, S[1] + u[1] * run * f + v[1] * side - z];
  const riser = sx > 0 ? k.left : k.right, side = sx > 0 ? k.right : k.left;
  // The side wall facing us, cut in steps along the top.
  const wall = [at(0, w, -thick)];
  for (let q = 0; q < n; q++) wall.push(at(q / n, w, rise * q / n), at(q / n, w, rise * (q + 1) / n));
  wall.push(at(1, w, rise), at(1, w, rise - thick));
  poly(c, wall); c.fillStyle = side; c.fill();
  c.save(); c.clip();
  texture(c, t.wall, at(0, w, rise), at(1, w, rise), at(0, w, -thick), .4);
  const fade = c.createLinearGradient(0, E[1] - rise * .2, 0, S[1] + thick);
  fade.addColorStop(0, t.abyss[1] + '00'); fade.addColorStop(1, t.abyss[1] + 'e0');
  c.fillStyle = fade; c.fillRect(Math.min(S[0], E[0]) - P, E[1] - P, Math.abs(E[0] - S[0]) + 2 * P, S[1] - E[1] + thick + 2 * P);
  c.restore();
  c.strokeStyle = k.mortar; c.lineWidth = Math.max(1, P * .015); poly(c, wall); c.stroke();
  for (let q = n - 1; q >= 0; q--) {
    const f0 = q / n, f1 = (q + 1) / n, z0 = rise * q / n, z1 = rise * (q + 1) / n;
    poly(c, [at(f0, -w, z1), at(f1, -w, z1), at(f1, w, z1), at(f0, w, z1)]);
    c.fillStyle = k.top; c.fill(); c.stroke();
    texture(c, t.floor, at(f0, -w, z1), at(f1, -w, z1), at(f0, w, z1), .3);
    poly(c, [at(f0, -w, z0), at(f0, w, z0), at(f0, w, z1), at(f0, -w, z1)]);
    c.fillStyle = riser; c.fill(); c.stroke();
    c.strokeStyle = k.lip; c.globalAlpha = .7; c.beginPath(); c.moveTo(...at(f0, -w, z1)); c.lineTo(...at(f0, w, z1)); c.stroke();
    c.globalAlpha = 1; c.strokeStyle = k.mortar;
  }
  // A crypt chute: smooth ice poured over the steps, filling them in along the near side.
  if (t.frost && (lo.ice || hi.ice)) {
    const z0 = rise / n, bend = 1 - 1 / n, lw = Math.max(1.2, P * .02);
    const near = [at(0, w, z0), at(bend, w, rise), at(1, w, rise)];
    for (let q = n - 1; q >= 0; q--) near.push(at((q + 1) / n, w, rise * (q + 1) / n), at(q / n, w, rise * (q + 1) / n));
    poly(c, near); c.fillStyle = '#a9d8f2d8'; c.fill();
    poly(c, [at(0, -w, z0), at(bend, -w, rise), at(1, -w, rise), at(1, w, rise), at(bend, w, rise), at(0, w, z0)]);
    const g = c.createLinearGradient(S[0], S[1], E[0], E[1]);
    g.addColorStop(0, '#93cdeef0'); g.addColorStop(1, '#e2f6fff0');
    c.fillStyle = g; c.fill(); c.strokeStyle = '#ffffff'; c.lineWidth = lw; c.stroke();
    texture(c, t.art?.ice, at(0, -w, z0), at(bend, -w, rise), at(0, w, z0), .63);
    c.strokeStyle = '#ffffffb8'; c.lineWidth = P * .025; c.lineCap = 'round';
    c.beginPath(); c.moveTo(...at(.12, -w * .3, rise * (.12 + 1 / n))); c.lineTo(...at(.62, -w * .3, rise * (.62 + 1 / n))); c.stroke();
    c.lineWidth = P * .012;
    c.beginPath(); c.moveTo(...at(.3, w * .35, rise * (.3 + 1 / n))); c.lineTo(...at(.55, w * .35, rise * (.55 + 1 / n))); c.stroke();
  }
}
// The boss platform: low battlement walls along the back edges, with banners.
function bossWalls(c, t, s, P) {
  const hw = s.half * 2 * P, hh = s.half * P, height = P * .38, inset = .9;
  const T = [s.x, s.y - hh * inset], L = [s.x - hw * inset, s.y], R = [s.x + hw * inset, s.y];
  for (const [a, b, color] of [[L, T, t.right], [T, R, t.left]]) {
    poly(c, [a, b, down(b, -height), down(a, -height)]); c.fillStyle = color; c.fill();
    c.strokeStyle = t.mortar; c.lineWidth = Math.max(1, P * .015); c.stroke();
    for (let i = 1; i < 4; i++) {const y = height * i / 4; c.beginPath(); c.moveTo(...down(a, -y)); c.lineTo(...down(b, -y)); c.stroke();}
    // Merlons along the top.
    for (let i = 0; i < 5; i++) {
      const p0 = down(lerp(a, b, i / 5 + .03), -height), p1 = down(lerp(a, b, i / 5 + .14), -height);
      poly(c, [p0, p1, down(p1, -P * .1), down(p0, -P * .1)]); c.fillStyle = color; c.fill(); c.stroke();
    }
    // A banner in the middle of the wall.
    if (t.art?.banner) {
      // The stairs meet both sides halfway along. Hang the cloth on the exposed
      // stone at the front corner, keeping its top bar parallel to the lip.
      const side = a === L ? -1 : 1, insetX = hw * .166, x = s.x + side * insetX;
      const y = s.y + hh - insetX / 2 + P * .06, width = P * .22;
      c.save();
      c.transform(1, -side * .5, 0, 1, x, y);
      c.drawImage(t.art.banner, -width / 2, 0, width, width * 2);
      c.restore();
      continue;
    }
    const m0 = lerp(a, b, .42), m1 = lerp(a, b, .58), drop = P * .42;
    poly(c, [down(m0, -height * .95), down(m1, -height * .95), down(m1, -height * .95 + drop), lerp(down(m0, -height * .95 + drop * .8), down(m1, -height * .95 + drop * .8), .5), down(m0, -height * .95 + drop)]);
    c.fillStyle = t.banner; c.fill(); ink(c, Math.max(1.5, P * .02)); c.stroke();
    c.fillStyle = '#ffd044'; poly(c, [down(m0, -height * .95), down(m1, -height * .95), down(m1, -height * .95 + P * .05), down(m0, -height * .95 + P * .05)]); c.fill();
  }
}
// Two layers: the far dark with its huge pillars (bigger than the view, so it can drift slowly as the camera moves)
// and the map itself. A big castle is painted at a lower resolution, keeping the picture within what phones can hold.
const MAX_PIXELS = 9e6;
export function paintBackdrop(tower, lay, castle, scale) {
  const {backdrop, art, pending} = prepareScenery(castle);
  const t = {...THEMES[castle], art}, P = lay.P;
  const glow = lampGlow(lay);
  const farW = lay.width + (lay.mapW - lay.width) * .25, farH = H + (lay.mapH - H) * .25;
  const far = document.createElement('canvas');
  far.width = Math.ceil(farW * scale); far.height = Math.ceil(farH * scale);
  const f = far.getContext('2d');
  f.scale(scale, scale);
  abyss(f, t, farW, farH, P, lay.seed);
  // Each layer belongs to just this tower. An old decode must never paint over the next tower.
  const skyReady = loadPainting(backdrop).then(img => {
    if (!img || !far.width) return;
    f.save();
    f.globalAlpha = .85;
    cover(f, img, farW, farH);
    const haze = f.createLinearGradient(0, 0, 0, farH);
    haze.addColorStop(0, t.abyss[0] + '36');
    haze.addColorStop(.5, t.abyss[1] + '68');
    haze.addColorStop(1, t.abyss[2] + 'a8');
    f.fillStyle = haze;
    f.fillRect(0, 0, farW, farH);
    f.restore();
  });
  const mapScale = Math.min(scale, Math.sqrt(MAX_PIXELS / (lay.mapW * lay.mapH)));
  const map = document.createElement('canvas');
  map.width = Math.ceil(lay.mapW * mapScale); map.height = Math.ceil(lay.mapH * mapScale);
  const c = map.getContext('2d');
  c.scale(mapScale, mapScale);
  c.imageSmoothingQuality = 'medium';
  const post = (x, y, h, torch, fog = 0) => {
    if (drawPost(c, art, x, y, h, P, torch, fog)) return;
    if (!torch && t.crystals) cluster(c, t, x, y, h * .85, P, fog);
    else if (!torch && t.books) bookStack(c, t, x, y, h * .65, P, fog);
    else if (!torch && t.gears) pipe(c, t, x, y, h, P, fog);
    else pillar(c, t, x, y, h, P, fog);
  };
  // Paint back to front: higher levels are further away. A stair sits between the two levels it joins.
  const items = [];
  for (const d of lay.decor) items.push({level:d.level, draw:() => {
    platform(c, t, d, P, d.fog);
    if (d.pillar) post(d.x, d.y - d.half * P * .8, d.pillar, false, d.fog);
    else if (t.books && art.stack) {
      c.save(); c.globalAlpha *= 1 - d.fog * .85;
      c.drawImage(art.stack, d.x - P * .24, d.y - P * .38, P * .48, P * .48);
      c.restore();
    }
    else if (t.frost && wave(d.x * .37 + d.y * .11) > .4) coffin(c, t, d.x, d.y, P, d.fog);
  }});
  for (const s of Object.values(lay.spots)) items.push({level:s.level, draw:() => {
    platform(c, t, s, P);
    if (s.boss) bossWalls(c, t, s, P);
    for (const p of s.pillars) post(p.x, p.y, p.h, p.torch);
  }});
  for (const [a, b] of lay.links) {
    const A = lay.spots[a], B = lay.spots[b], lo = A.level < B.level ? A : B, hi = lo === A ? B : A;
    items.push({level:lo.level + .5, draw:() => stair(c, t, lo, hi, P)});
  }
  items.sort((p, q) => q.level - p.level);
  const bake = () => {
    t.floor = art.floor; t.wall = art.wall;
    c.clearRect(0, 0, lay.mapW + 1, lay.mapH + 1);
    for (const item of items) item.draw();
  };
  bake();
  const mapReady = pending?.then(entries => {
    if (!map.width) return;
    Object.assign(art, Object.fromEntries(entries));
    if (entries.some(([, img]) => img)) bake();
  });
  return {far, map, farW, farH, scale, mapScale, art, glow, ready:Promise.all([skyReady, mapReady])};
}
// Frees a painted backdrop's memory straight away (phones are slow to do it on their own).
export function dropBackdrop(layers) {for (const canvas of [layers?.far, layers?.map, layers?.glow]) if (canvas) {canvas.width = 0; canvas.height = 0;}}
// The view's own shading: darker toward the bottom, drawn over the map every frame.
export function drawVeil(c, lay, castle) {
  const t = THEMES[castle], fog = c.createLinearGradient(0, H * .7, 0, H);
  fog.addColorStop(0, t.abyss[2] + '00'); fog.addColorStop(1, t.abyss[2] + '99');
  c.fillStyle = fog; c.fillRect(0, H * .7, lay.width, H * .3);
}

// ---------- Monsters ----------
function eyes(c, x, y, gap, r, look = -1, color = '#fff', pupil = INK) {
  for (const side of [-1, 1]) {
    c.fillStyle = color; ell(c, x + side * gap, y, r, r * 1.1); c.fill(); ink(c, r * .35); c.stroke();
    c.fillStyle = pupil; ell(c, x + side * gap + look * r * .3, y + r * .1, r * .5, r * .6); c.fill();
    c.fillStyle = '#fff'; ell(c, x + side * gap + look * r * .3 - r * .2, y - r * .2, r * .17, r * .17); c.fill();
  }
}
function brows(c, x, y, gap, r) {
  ink(c, r * .5);
  for (const side of [-1, 1]) {c.beginPath(); c.moveTo(x + side * (gap + r), y - r * 1.5); c.lineTo(x + side * (gap - r * .6), y - r * .9); c.stroke();}
}
function crown(c, x, y, w) {
  c.beginPath();
  c.moveTo(x - w / 2, y); c.lineTo(x - w / 2, y - w * .5); c.lineTo(x - w / 4, y - w * .22); c.lineTo(x, y - w * .6);
  c.lineTo(x + w / 4, y - w * .22); c.lineTo(x + w / 2, y - w * .5); c.lineTo(x + w / 2, y); c.closePath();
  paint(c, '#ffd044', Math.max(2, w * .07));
  c.fillStyle = '#e8424f'; ell(c, x, y - w * .16, w * .08, w * .08); c.fill();
}
function slime(c, x, y, s, t) {
  const k = Math.sin(t * 3.2) * .06, w = s * 1.2 * (1 + k), h = s * (1 - k), lw = Math.max(2, s * .045);
  c.beginPath(); c.moveTo(x - w / 2, y);
  c.bezierCurveTo(x - w / 2, y - h * .72, x - w * .26, y - h, x, y - h);
  c.bezierCurveTo(x + w * .26, y - h, x + w / 2, y - h * .72, x + w / 2, y);
  c.quadraticCurveTo(x, y + s * .05, x - w / 2, y);
  const g = c.createLinearGradient(0, y - h, 0, y);
  g.addColorStop(0, '#a6f27e'); g.addColorStop(1, '#2f9d4e');
  paint(c, g, lw);
  c.fillStyle = '#ffffff90'; ell(c, x - w * .22, y - h * .72, w * .08, h * .13, -.5); c.fill();
  eyes(c, x, y - h * .5, w * .15, s * .1);
  ink(c, lw); c.beginPath(); c.arc(x - s * .03, y - h * .3, s * .07, .2 * Math.PI, .8 * Math.PI); c.stroke();
}
function bat(c, x, y, s, t) {
  const cy = y - s * .62 + Math.sin(t * 4) * s * .05, flap = Math.sin(t * 13), lw = Math.max(2, s * .04);
  c.fillStyle = '#00000030'; ell(c, x, y - 2, s * .28, s * .05); c.fill();
  for (const side of [-1, 1]) {
    const tip = cy - s * .26 - flap * s * .14;
    c.beginPath(); c.moveTo(x + side * s * .12, cy - s * .08);
    c.quadraticCurveTo(x + side * s * .4, cy - s * .32 - flap * s * .1, x + side * s * .66, tip);
    c.quadraticCurveTo(x + side * s * .56, cy + s * .04, x + side * s * .46, cy + s * .08);
    c.quadraticCurveTo(x + side * s * .38, cy - s * .02, x + side * s * .3, cy + s * .1);
    c.quadraticCurveTo(x + side * s * .22, cy, x + side * s * .1, cy + s * .1);
    c.closePath(); paint(c, '#55398a', lw);
  }
  for (const side of [-1, 1]) {
    c.beginPath(); c.moveTo(x + side * s * .06, cy - s * .16); c.lineTo(x + side * s * .16, cy - s * .36); c.lineTo(x + side * s * .2, cy - s * .12); c.closePath();
    paint(c, '#7a55b8', lw);
  }
  ell(c, x, cy, s * .22, s * .24); paint(c, '#7a55b8', lw);
  c.fillStyle = '#9b7ad6'; ell(c, x, cy + s * .08, s * .12, s * .1); c.fill();
  eyes(c, x, cy - s * .04, s * .085, s * .06, -1, '#ffe14d');
  c.fillStyle = '#fff';
  for (const side of [-1, 1]) {c.beginPath(); c.moveTo(x + side * s * .05, cy + s * .08); c.lineTo(x + side * s * .03, cy + s * .15); c.lineTo(x + side * s * .01, cy + s * .08); c.fill();}
}
function goblin(c, x, y, s, t) {
  const bob = Math.sin(t * 3) * s * .015, lw = Math.max(2, s * .04);
  for (const side of [-1, 1]) {limb(c, [[x + side * s * .09, y - s * .22], [x + side * s * .1, y - s * .03]], s * .08, '#4f9a3a', lw); ell(c, x + side * s * .12, y - s * .02, s * .08, s * .04); paint(c, '#5b3b22', lw);}
  // Dagger arm, pointed at Leo.
  limb(c, [[x - s * .14, y - s * .44], [x - s * .3, y - s * .36]], s * .07, '#6fbf4a', lw);
  c.beginPath(); c.moveTo(x - s * .32, y - s * .42); c.lineTo(x - s * .52, y - s * .56); c.lineTo(x - s * .36, y - s * .33); c.closePath(); paint(c, '#d7dde8', lw * .8);
  c.beginPath(); c.moveTo(x - s * .19, y - s * .56); c.lineTo(x + s * .19, y - s * .56); c.lineTo(x + s * .24, y - s * .18); c.lineTo(x - s * .24, y - s * .18); c.closePath();
  paint(c, '#8b5a2b', lw);
  c.fillStyle = '#5b3b22'; c.fillRect(x - s * .22, y - s * .32, s * .44, s * .05);
  const hy = y - s * .72 + bob;
  for (const side of [-1, 1]) {c.beginPath(); c.moveTo(x + side * s * .14, hy - s * .07); c.lineTo(x + side * s * .44, hy - s * .16); c.lineTo(x + side * s * .16, hy + s * .08); c.closePath(); paint(c, '#6fbf4a', lw);}
  ell(c, x, hy, s * .22, s * .2); paint(c, '#7ccc55', lw);
  eyes(c, x - s * .02, hy - s * .02, s * .08, s * .055, -1, '#ffe14d');
  brows(c, x - s * .02, hy - s * .02, s * .08, s * .055);
  c.beginPath(); c.moveTo(x - s * .1, hy + s * .09); c.quadraticCurveTo(x, hy + s * .15, x + s * .08, hy + s * .08); ink(c, lw); c.stroke();
  c.fillStyle = '#fff'; c.fillRect(x - s * .06, hy + s * .1, s * .03, s * .035); c.fillRect(x + s * .02, hy + s * .1, s * .03, s * .035);
}
function skeleton(c, x, y, s, t, king) {
  const bone = '#efe9d8', lw = Math.max(2, s * .035), sway = Math.sin(t * 2.4) * s * .01;
  for (const side of [-1, 1]) {limb(c, [[x + side * s * .07, y - s * .34], [x + side * s * .1, y - s * .17], [x + side * s * .09, y - s * .02]], s * .045, bone, lw); ell(c, x + side * s * .12, y - s * .02, s * .07, s * .03); paint(c, bone, lw);}
  rr(c, x - s * .12, y - s * .4, s * .24, s * .08, s * .03); paint(c, bone, lw);
  limb(c, [[x + sway, y - s * .4], [x + sway, y - s * .64]], s * .04, bone, lw);
  for (let i = 0; i < 3; i++) {
    const ry = y - s * .6 + i * s * .065, rw = s * (.15 - i * .02);
    c.beginPath(); c.ellipse(x + sway, ry, rw, s * .035, 0, Math.PI * .05, Math.PI * .95);
    ink(c, s * .04 + lw * 2); c.stroke(); c.strokeStyle = bone; c.lineWidth = s * .04; c.stroke();
  }
  // A rusty sword in the arm nearest Leo.
  limb(c, [[x + sway + s * .15, y - s * .6], [x + s * .2, y - s * .44]], s * .04, bone, lw);
  limb(c, [[x + sway - s * .15, y - s * .6], [x - s * .26, y - s * .46]], s * .04, bone, lw);
  c.beginPath(); c.moveTo(x - s * .27, y - s * .5); c.lineTo(x - s * .5, y - s * .78); c.lineTo(x - s * .46, y - s * .8); c.lineTo(x - s * .24, y - s * .52); c.closePath(); paint(c, '#a9a39a', lw * .8);
  limb(c, [[x - s * .32, y - s * .43], [x - s * .2, y - s * .55]], s * .035, '#6b4a2f', lw * .7);
  const hy = y - s * .8 + sway;
  ell(c, x, hy, s * .17, s * .16); paint(c, bone, lw);
  rr(c, x - s * .09, hy + s * .08, s * .18, s * .09, s * .03); paint(c, bone, lw);
  for (const side of [-1, 1]) {c.fillStyle = INK; ell(c, x + side * s * .065, hy, s * .05, s * .055); c.fill(); c.fillStyle = '#ff4d5e'; ell(c, x + side * s * .065 - s * .01, hy + s * .005, s * .018, s * .018); c.fill();}
  c.fillStyle = INK; c.beginPath(); c.moveTo(x, hy + s * .04); c.lineTo(x - s * .02, hy + s * .08); c.lineTo(x + s * .02, hy + s * .08); c.fill();
  ink(c, lw * .7); for (let i = -1; i <= 1; i++) {c.beginPath(); c.moveTo(x + i * s * .04, hy + s * .1); c.lineTo(x + i * s * .04, hy + s * .16); c.stroke();}
  if (king) crown(c, x, hy - s * .12, s * .26);
}
function ogre(c, x, y, s, t, king) {
  const skin = '#8fae5b', lw = Math.max(2, s * .035), breathe = Math.sin(t * 2) * s * .012;
  for (const side of [-1, 1]) {rr(c, x + side * s * .14 - s * .08, y - s * .2, s * .16, s * .2, s * .05); paint(c, skin, lw); ell(c, x + side * s * .15, y - s * .02, s * .11, s * .045); paint(c, '#5b3b22', lw);}
  // A spiked club in the hand nearest Leo.
  c.save(); c.translate(x - s * .36, y - s * .42); c.rotate(-.55 + Math.sin(t * 2) * .05);
  rr(c, -s * .05, -s * .5, s * .1, s * .5, s * .04); paint(c, '#8a5a32', lw);
  ell(c, 0, -s * .5, s * .1, s * .14); paint(c, '#9c6a3c', lw);
  c.restore();
  ell(c, x, y - s * .38 + breathe, s * .34, s * .27 + breathe); paint(c, skin, lw);
  c.fillStyle = '#a7c46f'; ell(c, x, y - s * .34, s * .2, s * .16); c.fill();
  c.beginPath(); c.moveTo(x - s * .3, y - s * .22); c.lineTo(x + s * .3, y - s * .22); c.lineTo(x + s * .22, y - s * .1); c.lineTo(x - s * .22, y - s * .1); c.closePath(); paint(c, '#6b4a2f', lw);
  limb(c, [[x - s * .26, y - s * .52], [x - s * .36, y - s * .4]], s * .1, skin, lw);
  limb(c, [[x + s * .26, y - s * .52], [x + s * .34, y - s * .3]], s * .1, skin, lw);
  const hy = y - s * .74;
  ell(c, x, hy, s * .2, s * .17); paint(c, skin, lw);
  for (const side of [-1, 1]) {c.beginPath(); c.moveTo(x + side * s * .2, hy - s * .02); c.lineTo(x + side * s * .27, hy - s * .07); c.lineTo(x + side * s * .2, hy + s * .05); c.closePath(); paint(c, skin, lw);}
  eyes(c, x - s * .01, hy - s * .03, s * .07, s * .045, -1, '#fff7d0');
  brows(c, x - s * .01, hy - s * .03, s * .07, s * .05);
  ink(c, lw); c.beginPath(); c.moveTo(x - s * .09, hy + s * .09); c.lineTo(x + s * .09, hy + s * .09); c.stroke();
  for (const side of [-1, 1]) {c.beginPath(); c.moveTo(x + side * s * .08, hy + s * .09); c.lineTo(x + side * s * .065, hy + s * .03); c.lineTo(x + side * s * .045, hy + s * .09); paint(c, '#fffbe8', lw * .6);}
  if (king) crown(c, x, hy - s * .13, s * .26);
}
function dragon(c, x, y, s, t) {
  const red = '#e2483f', lw = Math.max(2, s * .03), flap = Math.sin(t * 2.2);
  // Tail curling out to the right.
  c.beginPath(); c.moveTo(x + s * .2, y - s * .14); c.quadraticCurveTo(x + s * .55, y - s * .02, x + s * .5, y - s * .3);
  ink(c, s * .09 + lw * 2); c.stroke(); c.strokeStyle = red; c.lineWidth = s * .09; c.stroke();
  c.beginPath(); c.moveTo(x + s * .5, y - s * .3); c.lineTo(x + s * .43, y - s * .4); c.lineTo(x + s * .58, y - s * .38); c.closePath(); paint(c, '#b02b33', lw);
  // Wings behind the body.
  for (const side of [-1, 1]) {
    const wx = x + side * s * .12, wy = y - s * .55;
    c.beginPath(); c.moveTo(wx, wy);
    c.lineTo(wx + side * s * .5, wy - s * .3 - flap * s * .06);
    c.quadraticCurveTo(wx + side * s * .42, wy - s * .05, wx + side * s * .48, wy + s * .1);
    c.quadraticCurveTo(wx + side * s * .3, wy + s * .02, wx + side * s * .22, wy + s * .16);
    c.quadraticCurveTo(wx + side * s * .12, wy + s * .05, wx, wy + s * .12);
    c.closePath(); paint(c, '#a32c39', lw);
  }
  for (const side of [-1, 1]) {ell(c, x + side * s * .14, y - s * .05, s * .11, s * .07); paint(c, red, lw);}
  ell(c, x, y - s * .3, s * .27, s * .27); paint(c, red, lw);
  ell(c, x - s * .03, y - s * .27, s * .15, s * .2); paint(c, '#ffd27a', lw * .7);
  ink(c, lw * .6); for (let i = 0; i < 3; i++) {c.beginPath(); c.moveTo(x - s * .15, y - s * .36 + i * s * .07); c.lineTo(x + s * .09, y - s * .36 + i * s * .07); c.stroke();}
  // Neck and head, looking toward Leo.
  limb(c, [[x - s * .04, y - s * .45], [x - s * .1, y - s * .66]], s * .14, red, lw);
  const hx = x - s * .14, hy = y - s * .76;
  for (const side of [-1, 1]) {c.beginPath(); c.moveTo(hx + side * s * .06 + s * .03, hy - s * .1); c.quadraticCurveTo(hx + side * s * .08 + s * .12, hy - s * .26, hx + side * s * .04 + s * .2, hy - s * .24); c.lineTo(hx + side * s * .05 + s * .06, hy - s * .06); c.closePath(); paint(c, '#ffe3a3', lw);}
  ell(c, hx, hy, s * .17, s * .14); paint(c, red, lw);
  ell(c, hx - s * .13, hy + s * .04, s * .11, s * .08); paint(c, red, lw);
  c.fillStyle = INK; ell(c, hx - s * .2, hy + s * .02, s * .015, s * .02); c.fill();
  c.fillStyle = '#ffe14d'; ell(c, hx - s * .02, hy - s * .03, s * .05, s * .05); c.fill(); ink(c, lw * .7); c.stroke();
  c.fillStyle = INK; ell(c, hx - s * .03, hy - s * .03, s * .012, s * .04); c.fill();
  brows(c, hx - s * .02, hy - s * .01, 0, s * .03);
  // Smoke puffs from the nostrils now and then.
  const puff = (t * .6) % 1;
  if (puff < .5) {c.fillStyle = 'rgba(220,220,230,'+(.5 - puff)+')'; ell(c, hx - s * .26 - puff * s * .2, hy - puff * s * .25, s * (.03 + puff * .08), s * (.03 + puff * .08)); c.fill();}
}
// A mole miner in a yellow helmet with a lamp, pickaxe raised toward Leo.
function mole(c, x, y, s, t) {
  const lw = Math.max(2, s * .04), bob = Math.sin(t * 3.4) * s * .015, fur = '#7b5338', belly = '#bd8f66', pink = '#f4a3b4';
  for (const side of [-1, 1]) {ell(c, x + side * s * .14, y - s * .03, s * .1, s * .05); paint(c, pink, lw);}
  limb(c, [[x - s * .14, y - s * .3 + bob], [x - s * .4, y - s * .72 + bob]], s * .05, '#8a5a32', lw);
  c.beginPath(); c.moveTo(x - s * .62, y - s * .6 + bob); c.quadraticCurveTo(x - s * .48, y - s * .84 + bob, x - s * .22, y - s * .8 + bob);
  c.lineTo(x - s * .25, y - s * .73 + bob); c.quadraticCurveTo(x - s * .45, y - s * .74 + bob, x - s * .57, y - s * .57 + bob); c.closePath();
  paint(c, '#c9d2de', lw * .8);
  ell(c, x, y - s * .33 + bob, s * .3, s * .32); paint(c, fur, lw);
  c.fillStyle = belly; ell(c, x + s * .02, y - s * .24 + bob, s * .17, s * .19); c.fill();
  ell(c, x - s * .2, y - s * .37 + bob, s * .075, s * .065); paint(c, pink, lw * .8);
  ell(c, x - s * .21, y - s * .49 + bob, s * .13, s * .085); paint(c, belly, lw);
  ell(c, x - s * .33, y - s * .5 + bob, s * .05, s * .045); paint(c, '#ff6f91', lw * .7);
  ink(c, lw * .5);
  for (const k of [-1, 1]) {c.beginPath(); c.moveTo(x - s * .27, y - s * .47 + bob); c.lineTo(x - s * .42, y - s * (.47 - k * .05) + bob); c.stroke();}
  c.fillStyle = INK;
  for (const ex of [-.12, .02]) {ell(c, x + ex * s, y - s * .6 + bob, s * .026, s * .032); c.fill();}
  const hy = y - s * .65 + bob;
  c.beginPath(); c.ellipse(x - s * .03, hy, s * .22, s * .16, 0, Math.PI, 0); c.closePath(); paint(c, '#ffcf3a', lw);
  rr(c, x - s * .29, hy - s * .02, s * .5, s * .055, s * .02); paint(c, '#e0a51f', lw * .8);
  const glow = c.createRadialGradient(x - s * .2, hy - s * .1, 1, x - s * .2, hy - s * .1, s * .3);
  glow.addColorStop(0, '#fff3a090'); glow.addColorStop(1, '#fff3a000');
  c.fillStyle = glow; ell(c, x - s * .2, hy - s * .1, s * .3, s * .3); c.fill();
  ell(c, x - s * .18, hy - s * .09, s * .055, s * .05); paint(c, '#fffbe0', lw * .7);
}
// A golem of boulders with glowing eyes and crystals on its back. `glass` makes a crystal golem (the mines' tunnel
// guards); `king` is the Golem King boss, with big violet crystals and a crown.
function golem(c, x, y, s, t, king, glass) {
  const lw = Math.max(2, s * .035), breathe = Math.sin(t * 1.8) * s * .01;
  const rock = glass ? '#8ff3ea' : '#8a8797', deep = glass ? '#36bdb2' : '#5f5c74', light = glass ? '#e2fffc' : '#aeabbd';
  const fill = (top, bottom) => {const g = c.createLinearGradient(0, top, 0, bottom); g.addColorStop(0, light); g.addColorStop(.45, rock); g.addColorStop(1, deep); return g;};
  if (glass) {
    const halo = c.createRadialGradient(x, y - s * .5, 2, x, y - s * .5, s * .8);
    halo.addColorStop(0, '#5ff5e055'); halo.addColorStop(1, '#5ff5e000');
    c.fillStyle = halo; ell(c, x, y - s * .5, s * .8, s * .75); c.fill();
  }
  const big = king ? 1.4 : glass ? 1.1 : .75, [cl, cd] = king ? ['#ead6ff', '#9a62ff'] : ['#c9fffa', '#2cbcb0'];
  spike(c, x - s * .2, y - s * .6, s * .32 * big, s * .06 * big, -.5, cl, cd, lw * .7);
  spike(c, x + s * .05, y - s * .68, s * .42 * big, s * .07 * big, .08, cl, cd, lw * .7);
  spike(c, x + s * .27, y - s * .58, s * .3 * big, s * .06 * big, .55, cl, cd, lw * .7);
  for (const side of [-1, 1]) {rr(c, x + side * s * .15 - s * .1, y - s * .2, s * .2, s * .2, s * .05); paint(c, fill(y - s * .2, y), lw);}
  poly(c, [[x - s * .34, y - s * .2], [x - s * .38, y - s * .46], [x - s * .24, y - s * .66 + breathe], [x + s * .02, y - s * .72 + breathe],
    [x + s * .28, y - s * .64 + breathe], [x + s * .37, y - s * .42], [x + s * .3, y - s * .19], [x, y - s * .14]]);
  paint(c, fill(y - s * .72, y - s * .14), lw);
  c.strokeStyle = glass ? '#ffffffb0' : deep; c.lineWidth = lw * .8;
  c.beginPath(); c.moveTo(x - s * .08, y - s * .62); c.lineTo(x + s * .01, y - s * .47); c.lineTo(x - s * .1, y - s * .33); c.stroke();
  c.beginPath(); c.moveTo(x + s * .18, y - s * .5); c.lineTo(x + s * .26, y - s * .36); c.stroke();
  spike(c, x + s * .1, y - s * .3, s * .14, s * .035, .2, cl, cd, lw * .5);
  // Arms: the fist nearest Leo raised a little.
  ell(c, x - s * .39, y - s * .5, s * .12, s * .11); paint(c, fill(y - s * .6, y - s * .4), lw);
  ell(c, x - s * .46, y - s * .32 + Math.sin(t * 2) * s * .015, s * .13, s * .12); paint(c, fill(y - s * .44, y - s * .2), lw);
  ell(c, x + s * .38, y - s * .48, s * .11, s * .1); paint(c, fill(y - s * .58, y - s * .38), lw);
  ell(c, x + s * .41, y - s * .29, s * .12, s * .11); paint(c, fill(y - s * .4, y - s * .18), lw);
  const hy = y - s * .8 + breathe;
  poly(c, [[x - s * .14, hy + s * .08], [x - s * .17, hy - s * .05], [x - s * .06, hy - s * .14], [x + s * .1, hy - s * .12], [x + s * .16, hy], [x + s * .1, hy + s * .09]]);
  paint(c, fill(hy - s * .14, hy + s * .09), lw);
  c.save(); c.shadowColor = king ? '#c79bff' : '#46e0ff'; c.shadowBlur = s * .12; c.fillStyle = glass ? '#ffffff' : king ? '#f0dcff' : '#8ff8ff';
  for (const side of [-1, 1]) {ell(c, x - s * .03 + side * s * .06, hy - s * .01, s * .036, s * .022, side * .25); c.fill();}
  c.restore();
  ink(c, lw); c.beginPath(); c.moveTo(x - s * .13, hy - s * .07); c.lineTo(x - s * .03, hy - s * .04); c.lineTo(x + s * .08, hy - s * .07); c.stroke();
  if (king) crown(c, x, hy - s * .13, s * .26);
}
const crystalGolem = (c, x, y, s, t, king) => golem(c, x, y, s, t, king, true);
// ---------- The temple's creatures ----------
// A stone frog: a squat mossy statue come to life, with golden eyes and a tongue that flicks out at Leo.
function frog(c, x, y, s, t) {
  const lw = Math.max(2, s * .04), dark = '#55663f', light = '#b3c48a', breathe = Math.sin(t * 2.6) * s * .012;
  const fill = (top, bottom) => {const g = c.createLinearGradient(0, top, 0, bottom); g.addColorStop(0, light); g.addColorStop(.5, '#88a064'); g.addColorStop(1, dark); return g;};
  for (const side of [-1, 1]) {ell(c, x + side * s * .3, y - s * .14, s * .17, s * .13, side * .3); paint(c, fill(y - s * .27, y), lw);}
  ell(c, x, y - s * .27 - breathe, s * .38, s * .27 + breathe); paint(c, fill(y - s * .55, y), lw);
  // A pale belly that puffs in and out under the chin.
  const sac = (Math.sin(t * 5) * .5 + .5) * s * .02;
  c.fillStyle = '#dfe2bd'; ell(c, x - s * .07, y - s * .17, s * .21 + sac, s * .12 + sac * .6); c.fill();
  for (const fx of [-.22, .06]) {ell(c, x + fx * s, y - s * .03, s * .09, s * .045); paint(c, '#88a064', lw);}
  c.fillStyle = '#5f913b'; ell(c, x + s * .1, y - s * .47, s * .16, s * .06, -.2); c.fill(); ell(c, x + s * .26, y - s * .38, s * .08, s * .05, .5); c.fill();
  c.strokeStyle = dark; c.lineWidth = lw * .7;
  c.beginPath(); c.moveTo(x + s * .17, y - s * .32); c.lineTo(x + s * .23, y - s * .24); c.lineTo(x + s * .19, y - s * .15); c.stroke();
  ink(c, lw); c.beginPath(); c.moveTo(x - s * .37, y - s * .31); c.quadraticCurveTo(x - s * .16, y - s * .24, x + s * .08, y - s * .33); c.stroke();
  c.fillStyle = INK; ell(c, x - s * .3, y - s * .4, s * .014, s * .01); c.fill(); ell(c, x - s * .25, y - s * .41, s * .014, s * .01); c.fill();
  for (const ex of [-.19, .05]) {
    const cx = x + ex * s, cy = y - s * .5 - breathe;
    ell(c, cx, cy, s * .1, s * .095); paint(c, fill(cy - s * .1, cy + s * .1), lw);
    c.fillStyle = '#ffd044'; ell(c, cx - s * .015, cy - s * .005, s * .062, s * .06); c.fill(); ink(c, lw * .6); c.stroke();
    c.fillStyle = INK; ell(c, cx - s * .03, cy, s * .016, s * .045); c.fill();
  }
  const flick = (t * .45) % 1;
  if (flick < .12) {
    const k = Math.sin(flick / .12 * Math.PI), tx = x - s * .34 - k * s * .42;
    limb(c, [[x - s * .32, y - s * .32], [tx, y - s * .35]], s * .045, '#f0607a', lw * .8);
    ell(c, tx, y - s * .35, s * .05, s * .045); paint(c, '#f0607a', lw * .6);
  }
}
// A temple monkey in a golden headband, a coconut raised to throw at Leo.
function monkey(c, x, y, s, t) {
  const lw = Math.max(2, s * .04), fur = '#8a5a34', face = '#e8c79c', hop = Math.abs(Math.sin(t * 3.2)) * s * .035, by = y - hop;
  c.beginPath(); c.moveTo(x + s * .16, by - s * .2); c.bezierCurveTo(x + s * .52, by - s * .18, x + s * .52, by - s * .64, x + s * .32, by - s * .62);
  c.quadraticCurveTo(x + s * .2, by - s * .6, x + s * .27, by - s * .5);
  ink(c, s * .06 + lw * 2); c.stroke(); c.strokeStyle = fur; c.lineWidth = s * .06; c.stroke();
  for (const side of [-1, 1]) {
    limb(c, [[x + side * s * .1, by - s * .2], [x + side * s * .14, y - s * .05]], s * .08, fur, lw);
    ell(c, x + side * s * .15, y - s * .02, s * .08, s * .035); paint(c, face, lw * .8);
  }
  limb(c, [[x + s * .15, by - s * .42], [x + s * .25, by - s * .25]], s * .065, fur, lw);
  ell(c, x, by - s * .32, s * .2, s * .2); paint(c, fur, lw);
  c.fillStyle = face; ell(c, x - s * .02, by - s * .29, s * .11, s * .13); c.fill();
  const sw = Math.sin(t * 3.2) * s * .03;
  limb(c, [[x - s * .14, by - s * .43], [x - s * .3, by - s * .55 + sw], [x - s * .33, by - s * .7 + sw]], s * .065, fur, lw);
  ell(c, x - s * .34, by - s * .79 + sw, s * .1, s * .095); paint(c, '#7a4b25', lw);
  c.fillStyle = '#a8743f'; ell(c, x - s * .37, by - s * .83 + sw, s * .04, s * .025, -.4); c.fill();
  c.fillStyle = INK; for (const [dx, dy] of [[-.02, -.01], [.03, .0], [0, .04]]) {ell(c, x - s * .34 + dx * s, by - s * .79 + sw + dy * s, s * .013, s * .013); c.fill();}
  const hy = by - s * .64;
  for (const side of [-1, 1]) {ell(c, x + side * s * .19, hy, s * .075, s * .08); paint(c, fur, lw); c.fillStyle = '#e8a68a'; ell(c, x + side * s * .19, hy, s * .04, s * .045); c.fill();}
  ell(c, x, hy, s * .19, s * .17); paint(c, fur, lw);
  c.fillStyle = face;
  ell(c, x - s * .065, hy - s * .02, s * .075, s * .08); c.fill(); ell(c, x + s * .045, hy - s * .02, s * .075, s * .08); c.fill(); ell(c, x - s * .01, hy + s * .06, s * .12, s * .075); c.fill();
  eyes(c, x - s * .01, hy - s * .03, s * .055, s * .04);
  c.fillStyle = INK; ell(c, x - s * .03, hy + s * .03, s * .012, s * .01); c.fill(); ell(c, x + s * .01, hy + s * .03, s * .012, s * .01); c.fill();
  ink(c, lw * .8); c.beginPath(); c.arc(x - s * .01, hy + s * .045, s * .06, .2 * Math.PI, .8 * Math.PI); c.stroke();
  c.beginPath(); c.ellipse(x, hy - s * .06, s * .19, s * .07, 0, Math.PI * 1.08, Math.PI * 1.92);
  c.strokeStyle = INK; c.lineWidth = s * .045 + lw * 2; c.stroke(); c.strokeStyle = '#ffd044'; c.lineWidth = s * .045; c.stroke();
  ell(c, x - s * .01, hy - s * .13, s * .032, s * .032); paint(c, '#3fcf91', lw * .5);
}
// A snapping vine: a thorny stem coiled out of the rubble, with a hungry pod for a head that snaps at Leo.
function snapper(c, x, y, s, t) {
  const lw = Math.max(2, s * .035), green = '#4f9a3c', sway = Math.sin(t * 1.8) * s * .04;
  for (const side of [-1, 1]) {
    c.beginPath(); c.moveTo(x, y - s * .06); c.quadraticCurveTo(x + side * s * .3, y - s * .3, x + side * s * .44, y - s * .12);
    c.quadraticCurveTo(x + side * s * .25, y - s * .05, x, y - s * .06); paint(c, side < 0 ? green : '#3f8a35', lw);
  }
  for (const [dx, r] of [[-.15, .09], [.15, .1], [0, .12]]) {ell(c, x + dx * s, y - s * .05, s * r, s * r * .6); paint(c, '#8f8c70', lw);}
  const hx = x - s * .14 + sway, hy = y - s * .68;
  const P0 = [x, y - s * .1], P1 = [x + s * .26, y - s * .3], P2 = [x - s * .22, y - s * .46], P3 = [hx + s * .1, hy + s * .06];
  c.beginPath(); c.moveTo(...P0); c.bezierCurveTo(...P1, ...P2, ...P3);
  ink(c, s * .075 + lw * 2); c.stroke(); c.strokeStyle = green; c.lineWidth = s * .075; c.stroke();
  const at = k => [0, 1].map(i => (1 - k) ** 3 * P0[i] + 3 * (1 - k) ** 2 * k * P1[i] + 3 * (1 - k) * k * k * P2[i] + k ** 3 * P3[i]);
  [.22, .42, .62, .8].forEach((k, i) => {
    const [px, py] = at(k), side = i % 2 ? 1 : -1;
    poly(c, [[px + side * s * .03, py - s * .02], [px + side * s * .1, py - s * .05], [px + side * s * .03, py + s * .03]]); paint(c, '#c9e07a', lw * .5);
  });
  const [lx, ly] = at(.5);
  c.beginPath(); c.moveTo(lx, ly); c.quadraticCurveTo(lx + s * .2, ly - s * .14, lx + s * .3, ly - s * .02); c.quadraticCurveTo(lx + s * .16, ly + s * .03, lx, ly); paint(c, '#5fae46', lw * .8);
  // The pod's jaws open slowly, then snap shut.
  const snap = Math.max(0, Math.sin(t * 2.2)) ** 2, open = .12 + snap * .42, rx = s * .2, ry = s * .14, hinge = s * .12;
  c.save(); c.translate(hx, hy);
  for (const side of [-1, 1]) {c.beginPath(); c.moveTo(hinge, 0); c.quadraticCurveTo(hinge + s * .14, side * s * .16, hinge + s * .2, side * s * .06); c.closePath(); paint(c, '#3f8a35', lw * .8);}
  c.fillStyle = '#5a1020'; ell(c, -s * .04, 0, rx * .9, Math.sin(open) * rx * .9 + 1); c.fill();
  const jaw = dir => {
    c.save(); c.translate(hinge, 0); c.rotate(dir * open); c.translate(-hinge, 0);
    c.beginPath(); c.ellipse(-s * .04, 0, rx, ry * (dir < 0 ? 1 : .8), 0, dir < 0 ? Math.PI : 0, dir < 0 ? Math.PI * 2 : Math.PI); c.closePath();
    const g = c.createLinearGradient(0, dir < 0 ? -ry : ry, 0, 0); g.addColorStop(0, '#c23048'); g.addColorStop(1, '#ee6a7c');
    paint(c, g, lw);
    c.fillStyle = '#ffd96a';
    for (const [sx, sy, r] of [[-.1, .07, .025], [.03, .09, .02], [.09, .05, .018]]) {ell(c, sx * s, -dir * sy * s * (dir < 0 ? 1 : .7), r * s, r * s * .8); c.fill();}
    c.fillStyle = '#fffbe8';
    for (let i = 0; i < 4; i++) {const tx = -s * .2 + i * s * .075; poly(c, [[tx, 0], [tx + s * .035, 0], [tx + s * .017, dir * s * .045]]); c.fill(); ink(c, lw * .4); c.stroke();}
    if (dir < 0) eyes(c, -s * .02, -ry * .62, s * .05, s * .032, -1, '#fff6c4');
    c.restore();
  };
  jaw(1); jaw(-1);
  c.restore();
}
// The stone guardian: a living temple statue under moss, with a carved mask, glowing eyes, a fan of stone feathers,
// a sun shield and a gold-tipped spear held out toward Leo.
function guardian(c, x, y, s, t, king) {
  const lw = Math.max(2, s * .03), dark = '#6c6a50', light = '#cbc9a8', breathe = Math.sin(t * 1.6) * s * .01, eye = '#d8ff6a';
  const fill = (top, bottom) => {const g = c.createLinearGradient(0, top, 0, bottom); g.addColorStop(0, light); g.addColorStop(.5, '#a3a184'); g.addColorStop(1, dark); return g;};
  const moss = (mx, my, w) => {c.fillStyle = '#5f913b'; ell(c, mx, my, w, w * .4); c.fill(); c.fillStyle = '#7fb04b'; ell(c, mx + w * .3, my - w * .1, w * .5, w * .22); c.fill();};
  // The spear, behind the arm that holds it.
  const sx = x - s * .44, sway = Math.sin(t * 1.6) * s * .01;
  limb(c, [[sx + sway, y - s * .02], [sx + sway, y - s * .86]], s * .035, '#7a5a34', lw);
  poly(c, [[sx + sway - s * .05, y - s * .85], [sx + sway, y - s * 1.02], [sx + sway + s * .05, y - s * .85], [sx + sway, y - s * .8]]); paint(c, '#ffd044', lw);
  for (const side of [-1, 1]) {
    rr(c, x + side * s * .13 - s * .085, y - s * .26, s * .17, s * .24, s * .03); paint(c, fill(y - s * .26, y), lw);
    rr(c, x + side * s * .13 - s * .11, y - s * .07, s * .22, s * .07, s * .02); paint(c, '#8e8c6f', lw);
  }
  poly(c, [[x - s * .3, y - s * .66 + breathe], [x + s * .3, y - s * .66 + breathe], [x + s * .22, y - s * .24], [x - s * .22, y - s * .24]]);
  paint(c, fill(y - s * .66, y - s * .24), lw);
  rr(c, x - s * .24, y - s * .34, s * .48, s * .07, s * .02); paint(c, '#c9a54a', lw * .8);
  c.save(); c.shadowColor = eye; c.shadowBlur = s * .08;
  c.strokeStyle = '#e9ff9a'; c.lineWidth = lw * .9;
  c.beginPath(); c.arc(x, y - s * .5 + breathe, s * .06, 0, Math.PI * 2); c.stroke();
  for (let i = 0; i < 8; i++) {const a = i * Math.PI / 4; c.beginPath(); c.moveTo(x + Math.cos(a) * s * .085, y - s * .5 + breathe + Math.sin(a) * s * .085); c.lineTo(x + Math.cos(a) * s * .12, y - s * .5 + breathe + Math.sin(a) * s * .12); c.stroke();}
  c.restore();
  // The shield arm, away from Leo.
  ell(c, x + s * .3, y - s * .6 + breathe, s * .1, s * .08); paint(c, fill(y - s * .68, y - s * .52), lw);
  ell(c, x + s * .33, y - s * .4, s * .16, s * .17); paint(c, fill(y - s * .57, y - s * .23), lw);
  c.strokeStyle = '#c9a54a'; c.lineWidth = lw * 1.2; ell(c, x + s * .33, y - s * .4, s * .11, s * .12); c.stroke();
  c.fillStyle = '#c9a54a'; ell(c, x + s * .33, y - s * .4, s * .035, s * .035); c.fill();
  // The spear arm.
  ell(c, x - s * .3, y - s * .6 + breathe, s * .1, s * .08); paint(c, fill(y - s * .68, y - s * .52), lw);
  limb(c, [[x - s * .32, y - s * .56], [x - s * .4, y - s * .46]], s * .09, '#a3a184', lw);
  ell(c, sx + sway, y - s * .46, s * .06, s * .06); paint(c, '#a3a184', lw);
  moss(x - s * .3, y - s * .66 + breathe, s * .09); moss(x + s * .12, y - s * .3, s * .06);
  vineStrand(c, x + s * .26, y - s * .66, s * .32, s, MOSS, 3);
  // The head: a carved mask under a fan of stone feathers.
  const hx = x - s * .02, hy = y - s * .77 + breathe;
  for (let i = -2; i <= 2; i++) {
    c.save(); c.translate(hx, hy - s * .02); c.rotate(i * (king ? .46 : .32));
    rr(c, -s * .035, -s * .26, s * .07, s * .2, s * .03); paint(c, i % 2 ? '#a3a184' : '#8e8c6f', lw * .8);
    c.fillStyle = '#5f913b'; ell(c, 0, -s * .24, s * .03, s * .025); c.fill();
    c.restore();
  }
  rr(c, hx - s * .13, hy - s * .12, s * .26, s * .24, s * .05); paint(c, fill(hy - s * .12, hy + s * .12), lw);
  ink(c, lw); c.beginPath(); c.moveTo(hx - s * .11, hy - s * .05); c.lineTo(hx + s * .11, hy - s * .05); c.stroke();
  c.save(); c.shadowColor = eye; c.shadowBlur = s * .1; c.fillStyle = eye;
  for (const side of [-1, 1]) {rr(c, hx + side * s * .055 - s * .035, hy - s * .02, s * .07, s * .03, s * .01); c.fill();}
  c.restore();
  rr(c, hx - s * .06, hy + s * .05, s * .12, s * .035, s * .01); c.fillStyle = INK; c.fill();
  moss(hx + s * .05, hy - s * .12, s * .06);
  if (king) crown(c, hx, hy - s * .13, s * .26);
}
// An ice slime: a pale blue blob with icicle spikes on top and cold pink cheeks.
function iceSlime(c, x, y, s, t) {
  const k = Math.sin(t * 3.2) * .05, w = s * 1.2 * (1 + k), h = s * (1 - k), lw = Math.max(2, s * .045);
  for (const [dx, len, ang] of [[-.17, .22, -.4], [0, .3, 0], [.17, .2, .4]]) spike(c, x + dx * w, y - h * .9 + Math.abs(dx) * h * .4, s * len, s * .06, ang, '#f2fbff', '#9fd4f2', lw * .8);
  c.beginPath(); c.moveTo(x - w / 2, y);
  c.bezierCurveTo(x - w / 2, y - h * .72, x - w * .26, y - h, x, y - h);
  c.bezierCurveTo(x + w * .26, y - h, x + w / 2, y - h * .72, x + w / 2, y);
  c.quadraticCurveTo(x, y + s * .05, x - w / 2, y);
  const g = c.createLinearGradient(0, y - h, 0, y);
  g.addColorStop(0, '#e2f7ff'); g.addColorStop(.55, '#8cc8ee'); g.addColorStop(1, '#3f8ccc');
  paint(c, g, lw);
  c.fillStyle = '#ffffffb0'; ell(c, x - w * .22, y - h * .72, w * .08, h * .13, -.5); c.fill();
  c.fillStyle = '#ffffff70'; ell(c, x + w * .2, y - h * .2, w * .1, h * .05); c.fill();
  eyes(c, x, y - h * .5, w * .15, s * .1, -1, '#fff', '#16385c');
  c.fillStyle = '#ff9fc488'; ell(c, x - w * .3, y - h * .35, w * .06, h * .04); c.fill(); ell(c, x + w * .27, y - h * .35, w * .06, h * .04); c.fill();
  ink(c, lw); c.beginPath(); c.arc(x - s * .03, y - h * .3, s * .07, .2 * Math.PI, .8 * Math.PI); c.stroke();
}
// A snow wolf sitting up, facing Leo: a fluffy white coat, a bushy tail and frosty breath.
function wolf(c, x, y, s, t) {
  const fur = '#eef4fa', shadow = '#b8c8da', lw = Math.max(2, s * .035), breathe = Math.sin(t * 2.2) * s * .01;
  c.beginPath(); c.moveTo(x + s * .18, y - s * .06);
  c.quadraticCurveTo(x + s * .52, y - s * .08, x + s * .5, y - s * .42);
  c.quadraticCurveTo(x + s * .47, y - s * .6, x + s * .37, y - s * .52);
  c.quadraticCurveTo(x + s * .38, y - s * .26, x + s * .14, y - s * .2);
  c.closePath(); paint(c, fur, lw);
  c.fillStyle = shadow; ell(c, x + s * .44, y - s * .5, s * .045, s * .06, .4); c.fill();
  ell(c, x + s * .12, y - s * .19, s * .22, s * .19); paint(c, fur, lw);
  ell(c, x - s * .02, y - s * .4 + breathe, s * .19, s * .29, .25); paint(c, fur, lw);
  rr(c, x - s * .03, y - s * .34, s * .08, s * .34, s * .04); paint(c, shadow, lw);
  rr(c, x - s * .17, y - s * .38, s * .09, s * .38, s * .04); paint(c, fur, lw);
  for (const px of [x - s * .14, x + s * .01]) {ell(c, px, y - s * .01, s * .065, s * .032); paint(c, fur, lw);}
  // The ruff of fur on its chest.
  poly(c, [[x - s * .2, y - s * .58], [x - s * .05, y - s * .6], [x - s * .07, y - s * .5], [x - s * .01, y - s * .46], [x - s * .09, y - s * .4], [x - s * .05, y - s * .32], [x - s * .15, y - s * .34], [x - s * .21, y - s * .43]]);
  paint(c, '#ffffff', lw * .8);
  const hx = x - s * .14, hy = y - s * .7 + breathe;
  for (const [base, tip] of [[.06, [.15, -.34]], [-.07, [-.06, -.36]]]) {
    poly(c, [[hx + base * s - s * .07, hy - s * .07], [hx + tip[0] * s, hy + tip[1] * s], [hx + base * s + s * .06, hy - s * .1]]); paint(c, fur, lw);
    poly(c, [[hx + base * s - s * .03, hy - s * .1], [hx + tip[0] * s * .9 + base * s * .1, hy + tip[1] * s * .75], [hx + base * s + s * .03, hy - s * .11]]); c.fillStyle = '#9fb4cc'; c.fill();
  }
  ell(c, hx, hy, s * .18, s * .16); paint(c, fur, lw);
  // A blue-grey cap over the brow and down the back of the head, like a husky's.
  c.save(); ell(c, hx, hy, s * .18 - lw / 2, s * .16 - lw / 2); c.clip();
  c.fillStyle = shadow; ell(c, hx + s * .06, hy - s * .1, s * .16, s * .08, .2); c.fill();
  c.restore();
  c.beginPath(); c.moveTo(hx - s * .1, hy - s * .05); c.quadraticCurveTo(hx - s * .27, hy - s * .04, hx - s * .29, hy + s * .04);
  c.quadraticCurveTo(hx - s * .28, hy + s * .12, hx - s * .1, hy + s * .12); c.closePath(); paint(c, '#f8fbff', lw);
  c.fillStyle = INK; ell(c, hx - s * .275, hy + s * .025, s * .042, s * .032); c.fill();
  ink(c, lw * .8); c.beginPath(); c.moveTo(hx - s * .26, hy + s * .09); c.quadraticCurveTo(hx - s * .19, hy + s * .11, hx - s * .12, hy + s * .085); c.stroke();
  c.fillStyle = '#fff'; poly(c, [[hx - s * .21, hy + s * .097], [hx - s * .175, hy + s * .1], [hx - s * .19, hy + s * .14]]); c.fill(); ink(c, lw * .5); c.stroke();
  eyes(c, hx - s * .04, hy - s * .02, s * .055, s * .038, -1, '#d4f7ff', '#16385c');
  brows(c, hx - s * .04, hy - s * .02, s * .055, s * .04);
  const puff = (t * .8) % 1;
  c.globalAlpha = (1 - puff) * .3; c.fillStyle = '#ffffff';
  ell(c, hx - s * .33 - puff * s * .14, hy + s * .08 - puff * s * .05, s * .025 + puff * s * .04, s * .02 + puff * s * .03); c.fill();
  c.globalAlpha = 1;
}
// A frost skeleton: frosted bones under a horned ice helm, a tattered blue cape and a sword of ice.
function frostSkeleton(c, x, y, s, t) {
  const bone = '#e3eef8', lw = Math.max(2, s * .035), sway = Math.sin(t * 2.4) * s * .01, glow = '#5fe1ff';
  poly(c, [[x - s * .17 + sway, y - s * .62], [x + s * .17 + sway, y - s * .62], [x + s * .24, y - s * .12], [x + s * .12, y - s * .18], [x + s * .04, y - s * .1], [x - s * .06, y - s * .2], [x - s * .16, y - s * .12]]);
  paint(c, '#2f5f9a', lw);
  for (const side of [-1, 1]) {limb(c, [[x + side * s * .07, y - s * .34], [x + side * s * .1, y - s * .17], [x + side * s * .09, y - s * .02]], s * .045, bone, lw); ell(c, x + side * s * .12, y - s * .02, s * .07, s * .03); paint(c, bone, lw);}
  rr(c, x - s * .12, y - s * .4, s * .24, s * .08, s * .03); paint(c, bone, lw);
  limb(c, [[x + sway, y - s * .4], [x + sway, y - s * .64]], s * .04, bone, lw);
  for (let i = 0; i < 3; i++) {
    const ry = y - s * .6 + i * s * .065, rw = s * (.15 - i * .02);
    c.beginPath(); c.ellipse(x + sway, ry, rw, s * .035, 0, Math.PI * .05, Math.PI * .95);
    ink(c, s * .04 + lw * 2); c.stroke(); c.strokeStyle = bone; c.lineWidth = s * .04; c.stroke();
  }
  for (const side of [-1, 1]) spike(c, x + sway + side * s * .14, y - s * .62, s * .14, s * .035, side * .7, '#f2fbff', '#9fd4f2', lw * .7);
  limb(c, [[x + sway + s * .15, y - s * .6], [x + s * .2, y - s * .44]], s * .04, bone, lw);
  limb(c, [[x + sway - s * .15, y - s * .6], [x - s * .26, y - s * .46]], s * .04, bone, lw);
  // The ice sword, pointed up at Leo.
  c.beginPath(); c.moveTo(x - s * .28, y - s * .5); c.lineTo(x - s * .5, y - s * .84); c.lineTo(x - s * .42, y - s * .82); c.lineTo(x - s * .24, y - s * .53); c.closePath();
  const g = c.createLinearGradient(x - s * .5, y - s * .84, x - s * .26, y - s * .5);
  g.addColorStop(0, '#f2fbff'); g.addColorStop(1, '#7fc4ec');
  paint(c, g, lw * .8);
  limb(c, [[x - s * .34, y - s * .42], [x - s * .2, y - s * .56]], s * .035, '#5c7fa6', lw * .7);
  const hy = y - s * .8 + sway;
  ell(c, x, hy, s * .17, s * .16); paint(c, bone, lw);
  rr(c, x - s * .09, hy + s * .08, s * .18, s * .09, s * .03); paint(c, bone, lw);
  c.save(); c.shadowColor = glow; c.shadowBlur = s * .08;
  for (const side of [-1, 1]) {c.fillStyle = INK; ell(c, x + side * s * .065, hy, s * .05, s * .055); c.fill(); c.fillStyle = glow; ell(c, x + side * s * .065 - s * .01, hy + s * .005, s * .02, s * .02); c.fill();}
  c.restore();
  c.fillStyle = INK; c.beginPath(); c.moveTo(x, hy + s * .04); c.lineTo(x - s * .02, hy + s * .08); c.lineTo(x + s * .02, hy + s * .08); c.fill();
  ink(c, lw * .7); for (let i = -1; i <= 1; i++) {c.beginPath(); c.moveTo(x + i * s * .04, hy + s * .1); c.lineTo(x + i * s * .04, hy + s * .16); c.stroke();}
  // The horned helm of ice.
  c.beginPath(); c.ellipse(x, hy - s * .04, s * .18, s * .13, 0, Math.PI, 0); c.closePath(); paint(c, '#bfe6fa', lw);
  for (const side of [-1, 1]) spike(c, x + side * s * .15, hy - s * .06, s * .2, s * .045, side * .55, '#f2fbff', '#8ccbee', lw * .8);
  spike(c, x, hy - s * .15, s * .12, s * .04, 0, '#f2fbff', '#8ccbee', lw * .7);
}
// A scalloped, furry outline round an ellipse, for the Yeti King.
function fluff(c, cx, cy, rx, ry, n, amp, rot = 0) {
  c.beginPath();
  for (let i = 0; i <= n; i++) {
    const a = rot + i / n * Math.PI * 2, p = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
    if (!i) {c.moveTo(...p); continue;}
    const m = a - Math.PI / n;
    c.quadraticCurveTo(cx + Math.cos(m) * rx * (1 + amp), cy + Math.sin(m) * ry * (1 + amp), ...p);
  }
  c.closePath();
}
// The Yeti King: a huge shaggy white beast with a blue face, one fist raised at Leo.
function yeti(c, x, y, s, t, king) {
  const fur = '#f2f6fb', shade = '#c3d1e0', skin = '#7d9cc4', lw = Math.max(2, s * .03), breathe = Math.sin(t * 1.8) * s * .012, swing = Math.sin(t * 1.8) * .1;
  for (const side of [-1, 1]) {
    fluff(c, x + side * s * .14, y - s * .14, s * .12, s * .14, 7, .14); paint(c, fur, lw);
    ell(c, x + side * s * .15 - s * .03, y - s * .025, s * .13, s * .05); paint(c, skin, lw);
  }
  fluff(c, x + s * .33, y - s * .42, s * .1, s * .21, 7, .16, .3); paint(c, shade, lw);
  ell(c, x + s * .36, y - s * .21, s * .08, s * .07); paint(c, skin, lw);
  fluff(c, x, y - s * .48 + breathe, s * .34, s * .36, 14, .08); paint(c, fur, lw);
  c.fillStyle = '#e1e9f2'; ell(c, x - s * .03, y - s * .34 + breathe, s * .18, s * .16); c.fill();
  // The raised fist on Leo's side.
  c.save(); c.translate(x - s * .26, y - s * .58 + breathe); c.rotate(2.25 + swing);
  fluff(c, 0, s * .14, s * .1, s * .19, 7, .16); paint(c, fur, lw);
  ell(c, 0, s * .32, s * .1, s * .09); paint(c, skin, lw);
  ink(c, lw * .7); for (const k of [-.4, .1]) {c.beginPath(); c.moveTo(-s * .06, s * .32 + k * s * .1); c.lineTo(s * .02, s * .32 + k * s * .1); c.stroke();}
  c.restore();
  const hx = x - s * .05, hy = y - s * .7 + breathe;
  ell(c, hx, hy, s * .17, s * .14); paint(c, skin, lw);
  c.fillStyle = fur;
  for (let i = 0; i < 6; i++) {const fx = hx - s * .16 + i * s * .064; poly(c, [[fx - s * .04, hy - s * .13], [fx + s * .05, hy - s * .13], [fx + s * .01, hy - s * .05 - (i % 2) * s * .02]]); c.fill();}
  eyes(c, hx, hy - s * .015, s * .07, s * .045, -1, '#fff', INK);
  brows(c, hx, hy - s * .015, s * .07, s * .05);
  c.fillStyle = '#5c7aa3'; ell(c, hx - s * .01, hy + s * .04, s * .035, s * .022); c.fill();
  c.beginPath(); c.moveTo(hx - s * .1, hy + s * .07); c.quadraticCurveTo(hx, hy + s * .13, hx + s * .09, hy + s * .07); c.closePath(); paint(c, '#2b2244', lw * .8);
  for (const fx of [hx - s * .06, hx + s * .05]) {poly(c, [[fx - s * .018, hy + s * .1], [fx + s * .018, hy + s * .1], [fx, hy + s * .065]]); paint(c, '#fff', lw * .5);}
  if (king) crown(c, hx, hy - s * .19, s * .3);
}
// A bookworm wriggling out of an open book, peering at Leo through round spectacles.
function bookworm(c, x, y, s, t) {
  const lw = Math.max(2, s * .045), sway = Math.sin(t * 2.6) * s * .03, bw = s * .6, by = y - s * .04, bh = s * .24;
  // One page of the open book: it bows up from the spine, with lines of text across it.
  const page = side => {
    c.beginPath(); c.moveTo(x, by + bh * .3);
    c.quadraticCurveTo(x + side * bw * .5, by + bh * .1, x + side * bw * .95, by + bh * .2);
    c.lineTo(x + side * bw * .95, by - bh * .45);
    c.quadraticCurveTo(x + side * bw * .5, by - bh * .72, x, by - bh * .38);
    c.closePath(); paint(c, '#f6ecd2', lw);
    c.strokeStyle = '#a39373'; c.lineWidth = Math.max(1, s * .014);
    for (let i = 0; i < 3; i++) {
      const k = .3 + i * .22;
      c.beginPath(); c.moveTo(x + side * bw * .16, by - bh * (.4 - k * .55)); c.quadraticCurveTo(x + side * bw * .5, by - bh * (.58 - k * .55), x + side * bw * .82, by - bh * (.42 - k * .55)); c.stroke();
    }
  };
  // The red cover, a little bigger than the pages, with the page edges showing along its front.
  poly(c, [[x - bw * 1.08, by + bh * .42], [x + bw * 1.08, by + bh * .42], [x + bw * 1.03, by - bh * .3], [x - bw * 1.03, by - bh * .3]]); paint(c, '#8c2f39', lw);
  c.fillStyle = '#e4d6b2'; poly(c, [[x - bw * .97, by + bh * .22], [x + bw * .97, by + bh * .22], [x + bw * .97, by + bh * .34], [x - bw * .97, by + bh * .34]]); c.fill();
  page(-1);
  // The worm's body rises from between the pages toward Leo, ending in its head. The right page is laid over the
  // lowest coil, so the worm comes out of the book rather than sitting on it.
  const hx = x - s * .2 + sway, hy = y - s * .7;
  const pts = [[x + s * .1, by - bh * .25], [x + s * .11, y - s * .34], [x + s * .03, y - s * .52], [hx + s * .1, hy + s * .1]];
  const radii = [.12, .125, .12, .115];
  for (let i = 0; i < pts.length; i++) {
    if (i === 1) page(1);
    ell(c, pts[i][0], pts[i][1], s * radii[i], s * radii[i] * .95); paint(c, i % 2 ? '#7cc95c' : '#94dc74', lw);
  }
  ell(c, hx, hy, s * .18, s * .16); paint(c, '#a8e88a', lw);
  c.fillStyle = '#ff9fb488'; ell(c, hx + s * .08, hy + s * .07, s * .035, s * .022); c.fill();
  // Round spectacles with a gold rim.
  for (const side of [-1, 1]) {
    const ex = hx + side * s * .075;
    c.fillStyle = '#fff'; ell(c, ex, hy - s * .01, s * .062, s * .062); c.fill();
    c.fillStyle = INK; ell(c, ex - s * .02, hy, s * .026, s * .03); c.fill();
    ell(c, ex, hy - s * .01, s * .068, s * .068); c.strokeStyle = '#c99127'; c.lineWidth = Math.max(1.5, s * .03); c.stroke();
    c.fillStyle = '#ffffff90'; ell(c, ex - s * .025, hy - s * .035, s * .018, s * .012); c.fill();
  }
  c.beginPath(); c.moveTo(hx - s * .01, hy - s * .02); c.quadraticCurveTo(hx, hy - s * .04, hx + s * .01, hy - s * .02); c.strokeStyle = '#c99127'; c.stroke();
  ink(c, lw * .8); c.beginPath(); c.arc(hx - s * .02, hy + s * .06, s * .045, .15 * Math.PI, .85 * Math.PI); c.stroke();
}
// A paper bat folded from an old page: crisp creased wings with lines of writing, and inked-on angry eyes.
function paperBat(c, x, y, s, t) {
  const cy = y - s * .62 + Math.sin(t * 4) * s * .05, flap = Math.sin(t * 11), lw = Math.max(2, s * .04);
  c.fillStyle = '#00000030'; ell(c, x, y - 2, s * .28, s * .05); c.fill();
  for (const side of [-1, 1]) {
    const tip = [x + side * s * .64, cy - s * .3 - flap * s * .16], root = [x + side * s * .09, cy - s * .08];
    const notches = [[x + side * s * .52, cy + s * .03], [x + side * s * .38, cy - s * .04], [x + side * s * .25, cy + s * .1], [x + side * s * .1, cy + s * .08]];
    poly(c, [root, tip, ...notches]); paint(c, '#f5edd8', lw);
    // The lower fold, in shade, and the creases running in from each notch.
    poly(c, [root, [x + side * s * .4, cy - s * .12 - flap * s * .05], ...notches]); c.fillStyle = '#e0d2ae'; c.fill();
    c.strokeStyle = '#b9a67c'; c.lineWidth = Math.max(1, s * .015);
    for (const n of notches.slice(0, 3)) {c.beginPath(); c.moveTo(...n); c.lineTo(...lerp(root, tip, .35)); c.stroke();}
    c.strokeStyle = '#7d8aa0'; c.lineWidth = Math.max(1, s * .012);
    for (let i = 0; i < 3; i++) {const a = lerp(root, tip, .3 + i * .15); c.beginPath(); c.moveTo(a[0], a[1] + s * .04); c.lineTo(a[0] + side * s * .08, a[1] + s * .025); c.stroke();}
    poly(c, [root, tip, ...notches]); ink(c, lw); c.stroke();
  }
  for (const side of [-1, 1]) {poly(c, [[x + side * s * .03, cy - s * .2], [x + side * s * .13, cy - s * .38], [x + side * s * .15, cy - s * .14]]); paint(c, '#efe4c8', lw);}
  poly(c, [[x, cy - s * .25], [x + s * .14, cy - s * .04], [x, cy + s * .17], [x - s * .14, cy - s * .04]]); paint(c, '#f2e8cf', lw);
  c.strokeStyle = '#c9b994'; c.lineWidth = Math.max(1, s * .015); c.beginPath(); c.moveTo(x, cy - s * .25); c.lineTo(x, cy + s * .17); c.stroke();
  for (const side of [-1, 1]) {c.fillStyle = INK; ell(c, x + side * s * .055 - s * .01, cy - s * .07, s * .028, s * .034); c.fill();}
  brows(c, x - s * .01, cy - s * .06, s * .055, s * .028);
  ink(c, lw * .7); c.beginPath(); c.moveTo(x - s * .05, cy + s * .04); c.lineTo(x - s * .025, cy + s * .02); c.lineTo(x, cy + s * .04); c.lineTo(x + s * .025, cy + s * .02); c.stroke();
}
// An ink jellyfish: a glowing violet bell trailing inky tentacles that drip.
function inkJelly(c, x, y, s, t) {
  const bob = Math.sin(t * 2.2) * s * .05, cy = y - s * .66 + bob, lw = Math.max(2, s * .04), base = cy + s * .08;
  c.fillStyle = '#00000030'; ell(c, x, y - 2, s * .26, s * .05); c.fill();
  const halo = c.createRadialGradient(x, cy, 2, x, cy, s * .7);
  halo.addColorStop(0, '#9b7bff40'); halo.addColorStop(1, '#9b7bff00');
  c.fillStyle = halo; ell(c, x, cy, s * .7, s * .62); c.fill();
  for (let i = 0; i < 5; i++) {
    const tx = x + (i - 2) * s * .12, len = s * (.42 + wave(i * 2.7) * .12) - bob, pts = [];
    for (let j = 0; j <= 8; j++) pts.push([tx + Math.sin(t * 2.4 + i * 1.3 + j * .8) * s * .04 * (j / 8), base + len * j / 8]);
    limb(c, pts, s * .045 * (i % 2 ? .8 : 1), '#4a2f99', lw * .8);
    const end = pts.at(-1), drip = ((t * .7 + i * .23) % 1);
    c.fillStyle = '#2a1d55';
    c.beginPath(); c.moveTo(end[0], end[1] + drip * s * .12 - s * .03); c.quadraticCurveTo(end[0] + s * .03, end[1] + drip * s * .12 + s * .03, end[0], end[1] + drip * s * .12 + s * .04);
    c.quadraticCurveTo(end[0] - s * .03, end[1] + drip * s * .12 + s * .03, end[0], end[1] + drip * s * .12 - s * .03); c.fill();
  }
  c.beginPath(); c.moveTo(x - s * .35, base);
  c.bezierCurveTo(x - s * .37, cy - s * .3, x - s * .15, cy - s * .38, x, cy - s * .38);
  c.bezierCurveTo(x + s * .15, cy - s * .38, x + s * .37, cy - s * .3, x + s * .35, base);
  for (let i = 3; i >= 0; i--) {const x0 = x - s * .35 + s * .175 * i; c.quadraticCurveTo(x0 + s * .0875, base + s * .08, x0, base);}
  c.closePath();
  const g = c.createLinearGradient(0, cy - s * .38, 0, base);
  g.addColorStop(0, '#b9a2ff'); g.addColorStop(.6, '#7656d8'); g.addColorStop(1, '#4a2f99');
  paint(c, g, lw);
  c.fillStyle = '#2a1d5560';
  for (const [dx, dy, r] of [[.17, -.17, .045], [.24, -.04, .03], [-.21, -.06, .035]]) {ell(c, x + dx * s, cy + dy * s, r * s, r * s * .8); c.fill();}
  c.fillStyle = '#ffffffa0'; ell(c, x - s * .14, cy - s * .24, s * .07, s * .035, -.5); c.fill();
  eyes(c, x - s * .02, cy - s * .06, s * .085, s * .055, -1, '#fff', '#21154a');
  ink(c, lw * .8); c.beginPath(); c.arc(x - s * .03, cy + s * .01, s * .05, .2 * Math.PI, .8 * Math.PI); c.stroke();
}
// One kraken arm: a chain of blobs that narrows toward its curled tip, with pale suckers on the inside.
function tentacle(c, pts, r0, color, lw, suckers) {
  const at = k => {
    const n = pts.length - 1, i = Math.min(n - 1, Math.floor(k * n)), f = k * n - i;
    return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f];
  };
  const steps = 22, r = k => r0 * (1 - k * .78);
  c.fillStyle = INK;
  for (let i = 0; i <= steps; i++) {const p = at(i / steps); ell(c, p[0], p[1], r(i / steps) + lw, r(i / steps) + lw); c.fill();}
  c.fillStyle = color;
  for (let i = 0; i <= steps; i++) {const p = at(i / steps); ell(c, p[0], p[1], r(i / steps), r(i / steps)); c.fill();}
  if (suckers) {
    c.fillStyle = '#e9d2ff';
    for (let i = 2; i < steps - 3; i += 3) {const p = at(i / steps), q = r(i / steps); ell(c, p[0], p[1] + q * .45, q * .32, q * .26); c.fill();}
  }
}
// The Ink Kraken: a great violet squid of the deep stacks, arms curling across the floor, a quill raised at Leo.
function kraken(c, x, y, s, t, king) {
  const lw = Math.max(2, s * .03), breathe = Math.sin(t * 1.8) * s * .015, sw = Math.sin(t * 1.6), body = '#6a4bc4', deep = '#46308f';
  // Arms curling out along the floor behind and beside the body.
  tentacle(c, [[x + s * .15, y - s * .3], [x + s * .42, y - s * .18], [x + s * .56, y - s * .3 + sw * s * .03], [x + s * .5, y - s * .44]], s * .08, deep, lw, false);
  tentacle(c, [[x + s * .05, y - s * .2], [x + s * .3, y - s * .05], [x + s * .5, y - s * .06], [x + s * .58, y - s * .16 - sw * s * .02]], s * .085, body, lw, true);
  tentacle(c, [[x - s * .08, y - s * .2], [x - s * .3, y - s * .04], [x - s * .48, y - s * .06], [x - s * .55, y - s * .17 + sw * s * .02]], s * .085, body, lw, true);
  tentacle(c, [[x - s * .02, y - s * .22], [x - s * .02, y - s * .04], [x + s * .12, y + s * .01], [x + s * .2, y - s * .05]], s * .075, body, lw, true);
  // The mantle: a tall rounded head with darker spots and a sheen.
  const hy = y - s * .6 + breathe;
  ell(c, x + s * .02, hy, s * .3, s * .34);
  const g = c.createLinearGradient(0, hy - s * .34, 0, hy + s * .34);
  g.addColorStop(0, '#9d86ea'); g.addColorStop(.5, body); g.addColorStop(1, deep);
  paint(c, g, lw);
  c.fillStyle = deep;
  for (const [dx, dy, r] of [[.14, -.2, .05], [.2, -.05, .035], [-.06, -.27, .04], [.07, -.32, .025]]) {ell(c, x + dx * s, hy + dy * s, r * s, r * s * .8); c.fill();}
  c.fillStyle = '#ffffff55'; ell(c, x - s * .11, hy - s * .2, s * .08, s * .04, -.6); c.fill();
  // Big golden eyes with slit pupils, glaring at Leo.
  for (const side of [-1, 1]) {
    const ex = x - s * .04 + side * s * .11, ey = hy + s * .08;
    ell(c, ex, ey, s * .075, s * .085); paint(c, '#ffd044', lw * .8);
    c.fillStyle = INK; ell(c, ex - s * .02, ey, s * .016, s * .06); c.fill();
    c.fillStyle = '#fff'; ell(c, ex - s * .035, ey - s * .035, s * .014, s * .014); c.fill();
  }
  brows(c, x - s * .04, hy + s * .1, s * .11, s * .05);
  // The front arm on Leo's side, raised with a dripping quill.
  const qx = x - s * .5, qy = y - s * .86 + sw * s * .03;
  tentacle(c, [[x - s * .14, hy + s * .26], [x - s * .36, hy + s * .24], [x - s * .46, y - s * .62], [qx, qy]], s * .075, body, lw, true);
  c.save(); c.translate(qx, qy); c.rotate(-.5 + sw * .08);
  c.beginPath(); c.moveTo(0, s * .06); c.quadraticCurveTo(-s * .1, -s * .16, s * .02, -s * .38); c.quadraticCurveTo(s * .1, -s * .14, 0, s * .06); paint(c, '#f4efe2', lw * .8);
  c.strokeStyle = '#b8ad95'; c.lineWidth = Math.max(1, s * .012); c.beginPath(); c.moveTo(0, s * .06); c.quadraticCurveTo(0, -s * .15, s * .02, -s * .36); c.stroke();
  c.beginPath(); c.moveTo(0, s * .06); c.lineTo(-s * .012, s * .14); c.lineTo(s * .012, s * .08); c.closePath(); paint(c, '#2a1d55', lw * .6);
  c.restore();
  const drip = (t * .8) % 1;
  c.fillStyle = '#2a1d55'; ell(c, qx - s * .07, qy + s * .14 + drip * s * .25, s * .018, s * .024); c.fill();
  if (king) crown(c, x + s * .02, hy - s * .3, s * .26);
}
// A wind-up key: a stem and a bow of two loops that turns, so the loops widen and narrow (`spin` is its cosine).
function windKey(c, x, y, len, size, spin, lw) {
  rr(c, x, y - size * .14, len, size * .28, size * .1); paint(c, '#c99a3e', lw * .8);
  const w = Math.max(size * .08, Math.abs(spin) * size * .5);
  for (const side of [-1, 1]) {ell(c, x + len + size * .32, y + side * size * .3 * Math.sign(spin || 1), size * .34, w * .62); paint(c, '#ffd044', lw * .8);}
  ell(c, x + len + size * .32, y, size * .14, size * .14); paint(c, '#c99a3e', lw * .6);
}
// A clockwork mouse on little wheels, nose twitching, its key turning on its back.
function clockMouse(c, x, y, s, t) {
  const lw = Math.max(2, s * .045), by = y - s * .1 - Math.abs(Math.sin(t * 7)) * s * .012, roll = t * 5;
  // A curly wire tail.
  const tail = () => {c.beginPath(); c.moveTo(x + s * .34, by - s * .12); c.bezierCurveTo(x + s * .52, by - s * .1, x + s * .58, by - s * .32, x + s * .47, by - s * .35); c.bezierCurveTo(x + s * .38, by - s * .38, x + s * .38, by - s * .25, x + s * .47, by - s * .25); c.stroke();};
  c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = lw * 1.8; tail(); c.strokeStyle = '#d4a64e'; c.lineWidth = lw * .75; tail();
  ell(c, x + s * .02, by - s * .44, s * .11, s * .12); paint(c, '#b8743a', lw);
  windKey(c, x + s * .12, by - s * .5, s * .02, s * .22, Math.cos(t * 5), lw);
  // A round tin body tapering to a pointed nose.
  c.beginPath(); c.moveTo(x - s * .46, by - s * .1);
  c.bezierCurveTo(x - s * .3, by - s * .46, x + s * .22, by - s * .5, x + s * .37, by - s * .14);
  c.quadraticCurveTo(x + s * .39, by, x + s * .22, by); c.lineTo(x - s * .3, by); c.quadraticCurveTo(x - s * .42, by, x - s * .46, by - s * .1); c.closePath();
  const g = c.createLinearGradient(0, by - s * .46, 0, by);
  g.addColorStop(0, '#eef1f6'); g.addColorStop(1, '#8b92a3'); paint(c, g, lw);
  c.strokeStyle = '#6d7486'; c.lineWidth = lw * .6;
  c.beginPath(); c.moveTo(x + s * .02, by - s * .4); c.quadraticCurveTo(x + s * .07, by - s * .2, x + s * .03, by - s * .02); c.stroke();
  c.fillStyle = '#5d6476';
  for (const k of [.32, .2, .09]) {ell(c, x + s * .075 + (k - .2) * s * .1, by - s * k, s * .016, s * .016); c.fill();}
  ell(c, x - s * .15, by - s * .42, s * .125, s * .135); paint(c, '#d98c4a', lw);
  c.fillStyle = '#f2b27c'; ell(c, x - s * .15, by - s * .42, s * .065, s * .075); c.fill();
  c.fillStyle = INK; ell(c, x - s * .27, by - s * .24, s * .042, s * .048); c.fill();
  c.fillStyle = '#fff'; ell(c, x - s * .285, by - s * .26, s * .014, s * .014); c.fill();
  const twitch = Math.sin(t * 11) * s * .008;
  ink(c, Math.max(1, lw * .4));
  for (const dy of [-.06, .02]) {c.beginPath(); c.moveTo(x - s * .38, by - s * .13); c.lineTo(x - s * .58, by - s * .13 + dy * s + twitch); c.stroke();}
  ell(c, x - s * .465, by - s * .11 + twitch, s * .042, s * .042); paint(c, '#e8424f', lw * .7);
  for (const wx of [-.2, .17]) {
    ell(c, x + wx * s, by + s * .01, s * .075, s * .075); paint(c, '#c99a3e', lw * .8);
    c.strokeStyle = '#6b4a20'; c.lineWidth = Math.max(1, lw * .45);
    for (let j = 0; j < 3; j++) {const a = roll + j * Math.PI / 3; c.beginPath(); c.moveTo(x + wx * s - Math.cos(a) * s * .055, by + s * .01 - Math.sin(a) * s * .055); c.lineTo(x + wx * s + Math.cos(a) * s * .055, by + s * .01 + Math.sin(a) * s * .055); c.stroke();}
  }
}
// A gear spider: a turning bronze gear for a body with one glowing eye, a smaller gear behind, and eight jointed legs
// tapping the floor.
function gearSpider(c, x, y, s, t) {
  const lw = Math.max(2, s * .04), cy = y - s * .36 + Math.sin(t * 3) * s * .015;
  // Three jointed legs a side, spread wide so each one reads: up and out to a brass knee, then down to the floor.
  // They tap the floor in turn.
  const LEGS = [[.12, -.03, .3, -.3, .38, 0], [.15, .03, .45, -.21, .57, -.03], [.13, .09, .58, -.09, .74, -.07]];
  LEGS.forEach(([hx, hy, kx, ky, fx, fy], i) => {
    for (const side of [1, -1]) {
      const lift = Math.max(0, Math.sin(t * 6 + i * 2.1 + (side > 0 ? 0 : Math.PI))) * s * .06;
      const knee = [x + side * kx * s, cy + ky * s - lift], foot = [x + side * fx * s, y + fy * s - s * .02 - lift * .5];
      limb(c, [[x + side * hx * s, cy + hy * s], knee, foot], s * .03, i === 1 ? '#7d8597' : '#a8b0c2', lw * .55);
      c.fillStyle = '#d4a64e'; ell(c, knee[0], knee[1], s * .032, s * .032); c.fill(); ink(c, Math.max(1, lw * .4)); c.stroke();
    }
  });
  gearPath(c, x + s * .2, cy - s * .13, s * .15, s * .15, 8, -t * 1.3); paint(c, '#8c6a36', lw);
  c.fillStyle = '#5a4322'; ell(c, x + s * .2, cy - s * .13, s * .05, s * .05); c.fill();
  gearPath(c, x, cy, s * .25, s * .25, 10, t * .8);
  const g = c.createLinearGradient(0, cy - s * .25, 0, cy + s * .25);
  g.addColorStop(0, '#e8b866'); g.addColorStop(1, '#9a6a2c'); paint(c, g, lw);
  ell(c, x, cy, s * .16, s * .16); paint(c, '#b98b45', lw * .7);
  const eye = c.createRadialGradient(x - s * .04, cy - s * .02, 1, x - s * .03, cy, s * .1);
  eye.addColorStop(0, '#fff1b0'); eye.addColorStop(.45, '#ff9a3c'); eye.addColorStop(1, '#d8342a');
  ell(c, x - s * .03, cy, s * .095, s * .095); paint(c, eye, lw * .8);
  c.fillStyle = INK; ell(c, x - s * .055, cy, s * .022, s * .055); c.fill();
  c.fillStyle = '#fff'; ell(c, x - s * .07, cy - s * .04, s * .016, s * .016); c.fill();
  for (const dx of [-.12, -.04]) {
    c.beginPath(); c.moveTo(x + dx * s, cy + s * .19); c.quadraticCurveTo(x + dx * s - s * .045, cy + s * .26, x + dx * s - s * .01, cy + s * .3);
    c.lineTo(x + dx * s + s * .02, cy + s * .21); c.closePath(); paint(c, '#d9dde6', lw * .6);
  }
}
// A wind-up tin knight that rocks from foot to foot, a toy sword raised and a big key turning in its back. The boss,
// the Great Clock Knight, is a bigger brass knight with a ticking clock in its chest and gears on its shoulders.
// The mechanical pieces keep moving independently of the painted armor.
function clockwork(c, kind, size, t, front) {
  const lw = Math.max(1.2, size * .022);
  if (front) {
    clockFace(c, -size * .045, -size * .54, size * .102, lw, t);
  } else {
    const boss = kind === 'clock';
    windKey(c, size * .18, -size * (boss ? .76 : kind === 'mouse' ? .47 : .6), size * (boss ? .15 : .23),
      size * (boss ? .18 : .22), Math.cos(t * (boss ? 2.4 : 4)), lw);
  }
}
function clockFace(c, fx, fy, r, lw, t) {
  ell(c, fx, fy, r * 1.15, r * 1.15); paint(c, '#c99a3e', lw * .8);
  ell(c, fx, fy, r, r); paint(c, '#fbf3dc', lw * .6);
  ink(c, Math.max(1, lw * .4));
  for (let i = 0; i < 12; i++) {const a = i * Math.PI / 6; c.beginPath(); c.moveTo(fx + Math.cos(a) * r * .78, fy + Math.sin(a) * r * .78); c.lineTo(fx + Math.cos(a) * r * .92, fy + Math.sin(a) * r * .92); c.stroke();}
  ink(c, Math.max(1.5, lw * .7));
  c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx + Math.cos(t * .3 - 1.6) * r * .5, fy + Math.sin(t * .3 - 1.6) * r * .5); c.stroke();
  c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx + Math.cos(t * 1.2 - 1.6) * r * .8, fy + Math.sin(t * 1.2 - 1.6) * r * .8); c.stroke();
  c.fillStyle = '#e8424f'; ell(c, fx, fy, r * .1, r * .1); c.fill();
}
function windKnight(c, x, y, s, t, king, boss) {
  const lw = Math.max(2, s * .04), step = Math.sin(t * (boss ? 3 : 4)), metal = boss ? ['#f0cf86', '#9a7232'] : ['#e3e7ef', '#7f8798'];
  const trim = boss ? '#6b4a1e' : '#c99a3e', dark = boss ? '#7a5626' : '#5d6476';
  windKey(c, x + s * .2, y - s * .5, s * .14, s * (boss ? .32 : .28), Math.cos(t * (boss ? 2.4 : 4)), lw);
  c.save(); c.translate(x, y); c.rotate(step * .05); c.translate(-x, -y);
  for (const side of [-1, 1]) {
    const lift = Math.max(0, side * step) * s * .05;
    rr(c, x + side * s * .1 - s * .06, y - s * .25 - lift, s * .12, s * .21, s * .03); paint(c, dark, lw);
    ell(c, x + side * s * .1 - s * .03, y - s * .035 - lift, s * .1, s * .05); paint(c, '#3f4552', lw);
  }
  rr(c, x - s * .25, y - s * .68, s * .5, s * .47, s * .13);
  const g = c.createLinearGradient(x - s * .25, 0, x + s * .25, 0);
  g.addColorStop(0, metal[0]); g.addColorStop(1, metal[1]); paint(c, g, lw);
  rr(c, x - s * .255, y - s * .36, s * .51, s * .065, s * .02); paint(c, trim, lw * .8);
  c.fillStyle = dark;
  for (let i = 0; i < 5; i++) {ell(c, x - s * .18 + i * s * .09, y - s * .64, s * .014, s * .014); c.fill();}
  if (boss) {
    // A clock face in its chest, the hands ticking round.
    clockFace(c, x - s * .02, y - s * .5, s * .12, lw, t);
  } else {
    gearPath(c, x - s * .03, y - s * .5, s * .075, s * .075, 7, t * 1.5); paint(c, '#d4a64e', lw * .6);
    c.fillStyle = INK; ell(c, x - s * .03, y - s * .5, s * .022, s * .022); c.fill();
  }
  for (const side of [-1, 1]) {
    if (boss) {gearPath(c, x + side * s * .23, y - s * .63, s * .1, s * .1, 8, side * t); paint(c, '#d4a64e', lw * .7); c.fillStyle = INK; ell(c, x + side * s * .23, y - s * .63, s * .03, s * .03); c.fill();}
    else {ell(c, x + side * s * .22, y - s * .62, s * .085, s * .06); paint(c, trim, lw * .7);}
  }
  const hy = y - s * .68;
  rr(c, x - s * .17, hy - s * .31, s * .34, s * .33, s * .1);
  const hg = c.createLinearGradient(x - s * .17, 0, x + s * .17, 0);
  hg.addColorStop(0, metal[0]); hg.addColorStop(1, metal[1]); paint(c, hg, lw);
  rr(c, x - s * .16, hy - s * .2, s * .25, s * .065, s * .03); c.fillStyle = INK; c.fill();
  c.fillStyle = boss ? '#ff6a3c' : '#ffe066';
  for (const ex of [-.11, -.03]) {ell(c, x + ex * s, hy - s * .168, s * .024, s * .02); c.fill();}
  if (king) crown(c, x, hy - s * .3, s * .3);
  else {
    c.beginPath(); c.moveTo(x - s * .02, hy - s * .3); c.bezierCurveTo(x + s * .02, hy - s * .5, x + s * .22, hy - s * .5, x + s * .26, hy - s * .34);
    c.bezierCurveTo(x + s * .16, hy - s * .42, x + s * .08, hy - s * .38, x + s * .06, hy - s * .3); c.closePath(); paint(c, '#e0473f', lw * .8);
  }
  // The sword arm, out in front toward Leo.
  const swing = Math.sin(t * 2.2) * .12, hx = x - s * .33, hy2 = y - s * .47;
  limb(c, [[x - s * .19, y - s * .58], [hx, hy2]], s * .075, metal[1], lw * .8);
  c.save(); c.translate(hx, hy2); c.rotate(-.45 + swing);
  const blade = s * (boss ? .62 : .46);
  poly(c, [[-s * .03, -s * .04], [s * .03, -s * .04], [s * .02, -blade], [0, -blade - s * .06], [-s * .02, -blade]]); paint(c, '#e3ecf7', lw * .8);
  rr(c, -s * .1, -s * .06, s * .2, s * .045, s * .02); paint(c, '#ffd044', lw * .7);
  c.restore();
  c.fillStyle = metal[1]; ell(c, hx, hy2, s * .05, s * .05); c.fill(); ink(c, lw * .7); c.stroke();
  c.restore();
}
const clockKnight = (c, x, y, s, t, king) => windKnight(c, x, y, s, t, king, true);
const MONSTERS = {slime, bat, goblin, skeleton, ogre, dragon, mole, golem, crystal:crystalGolem, frog, monkey, vine:snapper, guardian,
  ice:iceSlime, wolf, frost:frostSkeleton, yeti, worm:bookworm, paper:paperBat, jelly:inkJelly, kraken, mouse:clockMouse, spider:gearSpider, knight:windKnight, clock:clockKnight};

// ---------- Items, Leo, Dot's tower room and badges ----------
function sword(c, x, y, s, t) {
  const cy = y - s * .7 + Math.sin(t * 2.6) * s * .06, lw = Math.max(2, s * .05);
  const glow = c.createRadialGradient(x, cy, 2, x, cy, s * .8);
  glow.addColorStop(0, '#fff3a080'); glow.addColorStop(1, '#fff3a000');
  c.fillStyle = glow; ell(c, x, cy, s * .8, s * .8); c.fill();
  c.save(); c.translate(x, cy); c.rotate(.6);
  c.beginPath(); c.moveTo(-s * .07, -s * .1); c.lineTo(0, -s * .72); c.lineTo(s * .07, -s * .1); c.closePath(); paint(c, '#e3ecf7', lw);
  c.strokeStyle = '#9fb2c8'; c.lineWidth = lw * .7; c.beginPath(); c.moveTo(0, -s * .14); c.lineTo(0, -s * .6); c.stroke();
  rr(c, -s * .22, -s * .12, s * .44, s * .08, s * .03); paint(c, '#ffd044', lw);
  rr(c, -s * .045, -s * .04, s * .09, s * .26, s * .03); paint(c, '#6b4a2f', lw);
  ell(c, 0, s * .25, s * .07, s * .07); paint(c, '#ffd044', lw);
  c.restore();
}
function potion(c, x, y, s, t, triple) {
  const cy = y - s * .5 + Math.sin(t * 2.6 + 1) * s * .05, lw = Math.max(2, s * .05);
  const color = triple ? '#ffb020' : '#b07bff';
  const glow = c.createRadialGradient(x, cy, 2, x, cy, s * .8);
  glow.addColorStop(0, color + '70'); glow.addColorStop(1, color + '00');
  c.fillStyle = glow; ell(c, x, cy, s * .8, s * .8); c.fill();
  rr(c, x - s * .1, cy - s * .58, s * .2, s * .24, s * .04); paint(c, '#d5e6f2', lw);
  rr(c, x - s * .13, cy - s * .7, s * .26, s * .12, s * .04); paint(c, '#8a5a32', lw);
  ell(c, x, cy - s * .1, s * .36, s * .34); paint(c, '#d5e6f2', lw);
  c.save(); ell(c, x, cy - s * .1, s * .32, s * .3); c.clip();
  c.fillStyle = color; c.fillRect(x - s * .4, cy - s * .16 + Math.sin(t * 3) * s * .02, s * .8, s * .5);
  c.fillStyle = '#ffffffaa';
  for (let i = 0; i < 3; i++) {const b = (t * .7 + i / 3) % 1; ell(c, x - s * .12 + i * s * .12, cy + s * .14 - b * s * .3, s * .03, s * .03); c.fill();}
  c.restore();
  c.fillStyle = '#ffffffb0'; ell(c, x - s * .16, cy - s * .2, s * .05, s * .1, .4); c.fill();
}
// A splitting crystal: one tall crystal with two small ones, floating in a cyan glow.
function crystal(c, x, y, s, t) {
  const cy = y - s * .62 + Math.sin(t * 2.6 + .5) * s * .05, lw = Math.max(2, s * .05);
  const glow = c.createRadialGradient(x, cy, 2, x, cy, s * .85);
  glow.addColorStop(0, '#5ff5e080'); glow.addColorStop(1, '#5ff5e000');
  c.fillStyle = glow; ell(c, x, cy, s * .85, s * .85); c.fill();
  spike(c, x - s * .17, cy + s * .3, s * .36, s * .08, -.5, '#bffcf6', '#2bb3a8', lw * .8);
  spike(c, x + s * .17, cy + s * .3, s * .32, s * .08, .55, '#bffcf6', '#2bb3a8', lw * .8);
  spike(c, x, cy + s * .34, s * .8, s * .16, 0, '#dcfffb', '#33cbbd', lw);
  const tw = (t * 1.3) % 1;
  if (tw < .4) {
    const k = Math.sin(tw / .4 * Math.PI), sx = x - s * .05, sy = cy - s * .3;
    c.fillStyle = '#ffffff'; c.globalAlpha = k;
    poly(c, [[sx, sy - s * .12 * k], [sx + s * .03, sy], [sx, sy + s * .12 * k], [sx - s * .03, sy]]); c.fill();
    poly(c, [[sx - s * .12 * k, sy], [sx, sy - s * .03], [sx + s * .12 * k, sy], [sx, sy + s * .03]]); c.fill();
    c.globalAlpha = 1;
  }
}
// The crystal Leo throws at a monster, small and spinning.
export function drawThrown(c, lay, x, y, t) {
  const P = lay.P;
  c.save(); c.translate(x, y); c.rotate(t * 9);
  const glow = c.createRadialGradient(0, 0, 1, 0, 0, P * .3);
  glow.addColorStop(0, '#9ff7eecc'); glow.addColorStop(1, '#5ff5e000');
  c.fillStyle = glow; ell(c, 0, 0, P * .3, P * .3); c.fill();
  spike(c, 0, P * .12, P * .26, P * .06, 0, '#dcfffb', '#33cbbd', Math.max(1.5, P * .02));
  c.restore();
}
// A torch: a wooden handle with an iron cup and a warm, flickering flame, floating in its glow.
function torch(c, x, y, s, t) {
  const cy = y - s * .42 + Math.sin(t * 2.6 + 1.5) * s * .05, lw = Math.max(2, s * .05), f = 1 + Math.sin(t * 14) * .08 + Math.sin(t * 9.3) * .06;
  const glow = c.createRadialGradient(x, cy - s * .35, 2, x, cy - s * .35, s * .9);
  glow.addColorStop(0, '#ffb34a88'); glow.addColorStop(1, '#ff8a2e00');
  c.fillStyle = glow; ell(c, x, cy - s * .35, s * .9, s * .9); c.fill();
  c.save(); c.translate(x, cy); c.rotate(.18);
  rr(c, -s * .055, -s * .1, s * .11, s * .52, s * .04); paint(c, '#8a5a32', lw);
  c.strokeStyle = '#5d6678'; c.lineWidth = lw * 1.4;
  for (const by of [.12, .28]) {c.beginPath(); c.moveTo(-s * .055, by * s); c.lineTo(s * .055, by * s); c.stroke();}
  poly(c, [[-s * .14, -s * .22], [s * .14, -s * .22], [s * .08, -s * .06], [-s * .08, -s * .06]]); paint(c, '#5d6678', lw);
  c.beginPath(); c.moveTo(-s * .13, -s * .22); c.quadraticCurveTo(-s * .17, -s * .44 * f, 0, -s * .66 * f); c.quadraticCurveTo(s * .17, -s * .44 * f, s * .13, -s * .22); c.closePath();
  paint(c, '#ff8a2e', lw * .8);
  c.beginPath(); c.moveTo(-s * .065, -s * .23); c.quadraticCurveTo(-s * .085, -s * .38 * f, 0, -s * .5 * f); c.quadraticCurveTo(s * .085, -s * .38 * f, s * .065, -s * .23); c.closePath();
  c.fillStyle = '#ffe680'; c.fill();
  c.restore();
}
// The torch Leo throws at a frozen monster, tumbling end over end in a ball of fire.
export function drawFlame(c, lay, x, y, t) {
  const P = lay.P;
  c.save(); c.translate(x, y);
  const glow = c.createRadialGradient(0, 0, 1, 0, 0, P * .34);
  glow.addColorStop(0, '#fff1b0ee'); glow.addColorStop(.4, '#ff9a3cb0'); glow.addColorStop(1, '#ff5a2400');
  c.fillStyle = glow; ell(c, 0, 0, P * .34, P * .34); c.fill();
  c.rotate(t * 10);
  rr(c, -P * .022, 0, P * .044, P * .17, P * .015); paint(c, '#8a5a32', Math.max(1.2, P * .015));
  c.fillStyle = '#ff8a2e'; ell(c, 0, -P * .03, P * .075, P * .1); c.fill();
  c.fillStyle = '#ffe680'; ell(c, 0, -P * .02, P * .04, P * .06); c.fill();
  c.restore();
}
// The block of ice round a frozen monster. `k` (0 to 1) is how much of it is left as it melts.
function iceBlock(c, x, y, s, k, t) {
  if (k <= 0) return;
  const a = s * .3, h = s * 1.12 * k, lw = Math.max(1.5, s * .025);
  const L = [x - a * 2, y], F = [x, y + a], R = [x + a * 2, y], B = [x, y - a], up = p => [p[0], p[1] - h];
  c.save(); c.globalAlpha *= Math.min(1, .3 + k * .7);
  const block = painting('climb/props/ice-block.png');
  if (block) {
    c.drawImage(block, x - a * 2.25, y - h - a, a * 4.5, h + a * 2);
  } else {
    poly(c, [L, F, up(F), up(L)]); c.fillStyle = 'rgba(200,238,255,.4)'; c.fill();
    poly(c, [F, R, up(R), up(F)]); c.fillStyle = 'rgba(140,204,240,.42)'; c.fill();
    poly(c, [up(L), up(F), up(R), up(B)]); c.fillStyle = 'rgba(234,249,255,.62)'; c.fill();
  }
  c.strokeStyle = '#ffffffd8'; c.lineWidth = lw;
  c.beginPath(); c.moveTo(...up(L)); c.lineTo(...up(F)); c.lineTo(...up(R)); c.moveTo(...F); c.lineTo(...up(F)); c.stroke();
  c.strokeStyle = '#ffffff90'; c.lineCap = 'round';
  c.lineWidth = lw * 2.2; c.beginPath(); c.moveTo(L[0] + a * .45, y + a * .1 - h * .2); c.lineTo(L[0] + a * 1.05, y + a * .35 - h * .72); c.stroke();
  c.lineWidth = lw * 1.1; c.beginPath(); c.moveTo(L[0] + a * .95, y + a * .35 - h * .2); c.lineTo(L[0] + a * 1.3, y + a * .5 - h * .45); c.stroke();
  // Frost round the foot of the block.
  c.fillStyle = '#f3f9ff';
  for (let i = 0; i < 5; i++) {const p = i < 3 ? lerp(L, F, (i + .5) / 3) : lerp(F, R, (i - 2.5) / 2); ell(c, p[0], p[1] - s * .015, s * .07, s * .03); c.fill();}
  if (!block) {ink(c, lw); c.globalAlpha *= .6; poly(c, [L, F, R, up(R), up(B), up(L)]); c.stroke();}
  c.restore();
  const tw = (t * .7 + x * .013) % 1;
  if (tw < .3 && k > .5) {
    const q = Math.sin(tw / .3 * Math.PI), sx = L[0] + a * .8, sy = y - h * .62;
    c.save(); c.globalAlpha = q; c.fillStyle = '#ffffff';
    poly(c, [[sx, sy - s * .09 * q], [sx + s * .02, sy], [sx, sy + s * .09 * q], [sx - s * .02, sy]]); c.fill();
    poly(c, [[sx - s * .09 * q, sy], [sx, sy - s * .02], [sx + s * .09 * q, sy], [sx, sy + s * .02]]); c.fill();
    c.restore();
  }
}
// A cursed idol: a squat stone head with glowing eyes and a grim mouth, wrapped in a green curse.
function idol(c, x, y, s, t) {
  const lw = Math.max(2, s * .05), k = s * 1.18, pulse = .6 + Math.sin(t * 3) * .25;
  const aura = c.createRadialGradient(x, y - k * .45, 2, x, y - k * .45, k * .85);
  aura.addColorStop(0, 'rgba(170,255,90,'+(.34 * pulse).toFixed(3)+')'); aura.addColorStop(.6, 'rgba(120,60,200,'+(.16 * pulse).toFixed(3)+')'); aura.addColorStop(1, 'rgba(120,60,200,0)');
  c.fillStyle = aura; ell(c, x, y - k * .45, k * .85, k * .8); c.fill();
  rr(c, x - k * .32, y - k * .15, k * .64, k * .15, k * .03); paint(c, '#6c6a50', lw);
  const top = y - k * .84, g = c.createLinearGradient(0, top, 0, y - k * .14);
  g.addColorStop(0, '#bdbb9a'); g.addColorStop(.5, '#8e8c72'); g.addColorStop(1, '#5f5d46');
  rr(c, x - k * .26, top, k * .52, k * .7, k * .13); paint(c, g, lw);
  c.fillStyle = '#5f913b'; ell(c, x - k * .06, top + k * .03, k * .17, k * .05); c.fill(); c.fillStyle = '#7fb04b'; ell(c, x + k * .1, top + k * .02, k * .07, k * .03); c.fill();
  ink(c, lw * 1.1);
  for (const side of [-1, 1]) {c.beginPath(); c.moveTo(x + side * k * .2, top + k * .18); c.lineTo(x + side * k * .04, top + k * .25); c.stroke();}
  c.save(); c.shadowColor = '#b6ff5a'; c.shadowBlur = k * .14 * pulse; c.fillStyle = '#d4ff7a';
  for (const side of [-1, 1]) {ell(c, x + side * k * .11, top + k * .31, k * .06, k * .035, side * -.25); c.fill();}
  c.restore();
  c.strokeStyle = '#6c6a50'; c.lineWidth = lw * .8; c.beginPath(); c.moveTo(x, top + k * .3); c.lineTo(x - k * .035, top + k * .42); c.lineTo(x + k * .035, top + k * .42); c.stroke();
  rr(c, x - k * .15, top + k * .48, k * .3, k * .11, k * .03); c.fillStyle = INK; c.fill();
  c.fillStyle = '#d8d6b6'; for (let i = 0; i < 4; i++) c.fillRect(x - k * .12 + i * k * .07, top + k * .48, k * .035, k * .035);
  // Curse wisps curl up from the idol.
  for (let i = 0; i < 3; i++) {
    const p = (t * .5 + i / 3) % 1, wx = x + (i - 1) * k * .2 + Math.sin(p * 7 + i) * k * .06, wy = top - p * k * .5;
    c.globalAlpha = Math.sin(p * Math.PI) * .8;
    c.fillStyle = i % 2 ? '#c7a6ff' : '#c6ff6b'; ell(c, wx, wy, k * .035 * (1 - p * .5), k * .035 * (1 - p * .5)); c.fill();
  }
  c.globalAlpha = 1;
}
// A golden relic: a lion's head medallion in a sunburst mane, floating over a mossy stone pedestal.
function relic(c, x, y, s, t) {
  const lw = Math.max(2, s * .05);
  rr(c, x - s * .22, y - s * .2, s * .44, s * .2, s * .03); paint(c, '#8e8c6f', lw);
  rr(c, x - s * .28, y - s * .26, s * .56, s * .08, s * .03); paint(c, '#b5b292', lw);
  c.fillStyle = '#5f913b'; ell(c, x - s * .12, y - s * .25, s * .12, s * .035); c.fill();
  const cy = y - s * .72 + Math.sin(t * 2.6 + .8) * s * .05;
  const glow = c.createRadialGradient(x, cy, 2, x, cy, s * .9);
  glow.addColorStop(0, '#ffe27a90'); glow.addColorStop(1, '#ffd04400');
  c.fillStyle = glow; ell(c, x, cy, s * .9, s * .9); c.fill();
  c.beginPath();
  for (let i = 0; i < 24; i++) {const a = i * Math.PI / 12 + t * .4, r = i % 2 ? s * .25 : s * .36; c.lineTo(x + Math.cos(a) * r, cy + Math.sin(a) * r);}
  c.closePath(); paint(c, '#ffb020', lw);
  ell(c, x, cy, s * .22, s * .22); paint(c, '#ffd044', lw);
  for (const side of [-1, 1]) {ell(c, x + side * s * .15, cy - s * .15, s * .05, s * .05); paint(c, '#ffd044', lw * .7);}
  c.fillStyle = INK; for (const side of [-1, 1]) {ell(c, x + side * s * .075, cy - s * .04, s * .025, s * .032); c.fill();}
  poly(c, [[x - s * .045, cy + s * .03], [x + s * .045, cy + s * .03], [x, cy + s * .08]]); c.fillStyle = '#a8570e'; c.fill();
  ink(c, lw * .6); c.beginPath(); c.moveTo(x, cy + s * .08); c.lineTo(x, cy + s * .11); c.moveTo(x - s * .06, cy + s * .13); c.quadraticCurveTo(x, cy + s * .1, x + s * .06, cy + s * .13); c.stroke();
  c.fillStyle = '#fff7c8'; ell(c, x - s * .1, cy - s * .1, s * .04, s * .025, -.6); c.fill();
  const tw = (t * 1.1) % 1;
  if (tw < .35) {
    const k = Math.sin(tw / .35 * Math.PI), sx = x + s * .2, sy = cy - s * .22;
    c.fillStyle = '#ffffff'; c.globalAlpha = k;
    poly(c, [[sx, sy - s * .12 * k], [sx + s * .03, sy], [sx, sy + s * .12 * k], [sx - s * .03, sy]]); c.fill();
    poly(c, [[sx - s * .12 * k, sy], [sx, sy - s * .03], [sx + s * .12 * k, sy], [sx, sy + s * .03]]); c.fill();
    c.globalAlpha = 1;
  }
}
// The carved sun on pressure plates and on the stones in front of secret rooms.
function sunGlyph(c, x, y, r, glow, lw) {
  c.save(); c.translate(x, y); c.scale(1, .5);
  c.shadowColor = '#ffd044'; c.shadowBlur = r * .5 * glow;
  c.strokeStyle = 'rgba(255,214,90,'+(.35 + glow * .65).toFixed(3)+')'; c.lineWidth = lw; c.lineCap = 'round';
  c.beginPath(); c.arc(0, 0, r * .34, 0, Math.PI * 2); c.stroke();
  for (let i = 0; i < 8; i++) {const a = i * Math.PI / 4; c.beginPath(); c.moveTo(Math.cos(a) * r * .55, Math.sin(a) * r * .55); c.lineTo(Math.cos(a) * r * .85, Math.sin(a) * r * .85); c.stroke();}
  c.restore();
}
// A pressure plate: a round stone set in the floor with a carved sun. It stands a little proud until Leo steps on it.
function plate(c, x, y, s, t, pressed) {
  const lw = Math.max(1.5, s * .045), rx = s * .62, ry = rx * .5, cy = y + s * .06, lift = pressed ? 0 : s * .08;
  c.fillStyle = '#00000050'; ell(c, x, cy, rx * 1.1, ry * 1.1); c.fill();
  if (lift) {
    c.beginPath(); c.ellipse(x, cy, rx, ry, 0, 0, Math.PI); c.lineTo(x - rx, cy - lift); c.ellipse(x, cy - lift, rx, ry, 0, Math.PI, 0, true); c.closePath();
    paint(c, '#7c7a5e', lw);
  }
  const tile = painting(pressed ? 'climb/props/plate-down.png' : 'climb/props/plate-up.png');
  if (tile) {
    c.drawImage(tile, x - rx * 1.07, cy - lift - ry * 1.07, rx * 2.14, ry * 2.14);
    c.fillStyle = pressed ? '#ffde6340' : '#17132b26';
    ell(c, x, cy - lift, rx, ry); c.fill();
    return;
  }
  ell(c, x, cy - lift, rx, ry); paint(c, pressed ? '#9a977a' : '#c2be9c', lw);
  c.strokeStyle = '#00000030'; c.lineWidth = lw; ell(c, x, cy - lift, rx * .82, ry * .82); c.stroke();
  sunGlyph(c, x, cy - lift, rx * .78, pressed ? 1 : .35 + Math.sin(t * 3) * .3, Math.max(1.5, s * .05));
}
// Thick thorny vines heaped over a secret platform, around a standing stone carved with the plate's sun. `k` pulls
// them back into the floor (0 shut, 1 gone).
export function drawVines(c, lay, id, t, k = 0) {
  if (k >= 1) return;
  const sp = lay.spots[id], P = lay.P, x = sp.x, y = sp.y, lw = Math.max(1.5, P * .02), seed = id * 7.7;
  c.save();
  c.globalAlpha = k > .65 ? Math.max(0, 1 - (k - .65) / .35) : 1;
  c.translate(x, y); c.scale(1 + k * .2, Math.max(.02, 1 - k)); c.translate(-x, -y);
  const seal = painting('climb/props/vine-seal.png');
  if (seal) {
    c.drawImage(seal, x - P * .625, y - P * .79, P * 1.25, P);
    c.translate(x - P * .065, y - P * .36);
    c.scale(1, 2);
    sunGlyph(c, 0, 0, P * .155, .66 + Math.sin(t * 2) * .23, P * .025);
    c.restore();
    return;
  }
  // A leafy mound over the floor.
  for (let i = 0; i < 9; i++) {
    c.fillStyle = MOSS[i % 3];
    ell(c, x + (wave(seed + i * 1.9) - .5) * P * .95, y + (wave(seed + i * 2.7) - .5) * P * .32, P * (.16 + wave(seed + i) * .08), P * .085); c.fill();
  }
  // Thick stems arch from one side of the platform to the other, with thorns and leaves.
  const strand = (i, front) => {
    const flip = i % 2 ? 1 : -1, a0 = flip * (.35 + wave(seed + i) * .6), a1 = -flip * (.2 + wave(seed + i * 2.3) * .75);
    const h = P * (front ? .2 + wave(seed + i * 3.1) * .14 : .5 + wave(seed + i * 3.1) * .3);
    const p0 = [x + a0 * P * .55, y + ((front ? .1 : -.1) + (wave(seed + i * 5) - .5) * .1) * P], p1 = [x + a1 * P * .55, y + ((front ? .12 : -.06) + (wave(seed + i * 6) - .5) * .1) * P];
    const sway = Math.sin(t * 1.4 + i) * P * .02, c0 = [p0[0] + sway, p0[1] - h], c1 = [p1[0] + sway, p1[1] - h];
    c.beginPath(); c.moveTo(...p0); c.bezierCurveTo(...c0, ...c1, ...p1);
    ink(c, P * .065 + lw * 2); c.stroke(); c.strokeStyle = i % 3 ? '#4f8f3a' : '#3d7a30'; c.lineWidth = P * .065; c.stroke();
    const at = f => [0, 1].map(j => (1 - f) ** 3 * p0[j] + 3 * (1 - f) ** 2 * f * c0[j] + 3 * (1 - f) * f * f * c1[j] + f ** 3 * p1[j]);
    [.18, .34, .5, .66, .82].forEach((f, j) => {
      const [bx, by] = at(f);
      if (j % 2) {poly(c, [[bx - P * .018, by - P * .02], [bx, by - P * .075], [bx + P * .018, by - P * .02]]); paint(c, '#e2ef9c', lw * .5);}
      else {const side = j % 4 ? 1 : -1; ell(c, bx + side * P * .05, by + P * .01, P * .075, P * .034, side * .5); paint(c, j === 2 ? '#7fb04b' : '#5fa046', lw * .5);}
    });
  };
  for (let i = 0; i < 7; i++) strand(i, false);
  // The standing stone with the plate's sun, half buried in the vines.
  const sy = y + P * .04;
  rr(c, x - P * .15, sy - P * .46, P * .3, P * .46, P * .06); paint(c, '#a3a184', lw * 1.4);
  c.fillStyle = '#5f913b'; ell(c, x + P * .04, sy - P * .45, P * .11, P * .03); c.fill();
  c.save(); c.translate(x, sy - P * .26); c.scale(1, 2); sunGlyph(c, 0, 0, P * .24, .25 + Math.sin(t * 2) * .12, Math.max(1.5, P * .022)); c.restore();
  for (let i = 7; i < 10; i++) strand(i, true);
  c.restore();
}
// A wisp of the idol's curse, drifting from the idol to Leo.
export function drawCurse(c, lay, x, y, t) {
  const P = lay.P, g = c.createRadialGradient(x, y, 1, x, y, P * .28);
  g.addColorStop(0, '#efffc0'); g.addColorStop(.35, '#b6ff5a99'); g.addColorStop(1, '#7a3fd000');
  c.fillStyle = g; ell(c, x, y, P * .28, P * .28); c.fill();
  c.fillStyle = '#ffffff'; ell(c, x, y, P * .035, P * .035); c.fill();
}
function shieldIcon(c, x, cy, s, lw) {
  const w = s * .5, top = cy - s * .34, bottom = cy + s * .34;
  c.beginPath(); c.moveTo(x - w / 2, top); c.lineTo(x + w / 2, top); c.lineTo(x + w / 2, cy - s * .02);
  c.quadraticCurveTo(x + w / 2, bottom - s * .14, x, bottom); c.quadraticCurveTo(x - w / 2, bottom - s * .14, x - w / 2, cy - s * .02); c.closePath();
  const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
  g.addColorStop(0, '#4f8cff'); g.addColorStop(.5, '#4f8cff'); g.addColorStop(.51, '#2f63d6'); g.addColorStop(1, '#2f63d6');
  paint(c, g, lw);
  c.strokeStyle = '#ffd044'; c.lineWidth = lw * 1.1;
  c.beginPath(); c.moveTo(x - w * .36, top + s * .06); c.lineTo(x + w * .36, top + s * .06); c.lineTo(x + w * .36, cy - s * .02);
  c.quadraticCurveTo(x + w * .36, bottom - s * .2, x, bottom - s * .08); c.quadraticCurveTo(x - w * .36, bottom - s * .2, x - w * .36, cy - s * .02); c.closePath(); c.stroke();
  // A five-pointed star in the middle.
  c.beginPath();
  for (let i = 0; i < 10; i++) {const r = i % 2 ? s * .055 : s * .13, a = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(x + Math.cos(a) * r, cy - s * .03 + Math.sin(a) * r);}
  c.closePath(); c.fillStyle = '#fff4c2'; c.fill();
}
function shield(c, x, y, s, t) {
  const cy = y - s * .62 + Math.sin(t * 2.6 + 2) * s * .05, lw = Math.max(2, s * .05);
  const glow = c.createRadialGradient(x, cy, 2, x, cy, s * .8);
  glow.addColorStop(0, '#9fd0ff80'); glow.addColorStop(1, '#9fd0ff00');
  c.fillStyle = glow; ell(c, x, cy, s * .8, s * .8); c.fill();
  shieldIcon(c, x, cy, s * 1.1, lw);
}
// A treasure chest. `open` swings the lid back (0 to 1); an emptied chest shows its dark inside. In the crypt a
// closed chest wears snow on its lid and icicles along its edge.
function chest(c, x, y, s, t, open, empty, frosty) {
  chestBody(c, x, y, s, t, open, empty);
  if (!frosty || open > .4) return;
  const lid = s * .3, ly = y - s * .46 - open / .4 * lid * .25;
  c.fillStyle = SNOW;
  ell(c, x, ly - lid * .9, s * .36, lid * .2); c.fill();
  ell(c, x - s * .26, ly - lid * .7, s * .16, lid * .17); c.fill();
  ell(c, x + s * .24, ly - lid * .74, s * .14, lid * .15); c.fill();
  icicles(c, [x - s * .44, ly], [x + s * .44, ly], s * 1.1, 0, x * .1 + y * .3, '#e4f6ff');
}
function chestBody(c, x, y, s, t, open, empty) {
  const lw = Math.max(2, s * .05), w = s * .92, h = s * .46, lid = s * .3, top = y - h;
  if (!open) {
    const glow = c.createRadialGradient(x, y - h, 2, x, y - h, s * .9);
    glow.addColorStop(0, '#ffd04455'); glow.addColorStop(1, '#ffd04400');
    c.fillStyle = glow; ell(c, x, y - h, s * .9, s * .7); c.fill();
  }
  // The lid, swung open behind the box.
  if (open > .4) {
    const k = Math.min(1, (open - .4) / .6), back = top - lid * (.4 + k * 1.1);
    poly(c, [[x - w / 2, top], [x + w / 2, top], [x + w * .46, back], [x - w * .46, back]]); paint(c, '#5c3418', lw);
    c.fillStyle = '#ffd044'; poly(c, [[x - w * .08, top], [x + w * .08, top], [x + w * .075, back], [x - w * .075, back]]); c.fill();
  }
  rr(c, x - w / 2, top, w, h, s * .05); paint(c, '#a4632f', lw);
  c.strokeStyle = '#7a4320'; c.lineWidth = lw * .6;
  for (let i = 1; i < 3; i++) {c.beginPath(); c.moveTo(x - w / 2 + lw, top + h * i / 3); c.lineTo(x + w / 2 - lw, top + h * i / 3); c.stroke();}
  for (const side of [-1, 1]) {rr(c, x + side * w * .36 - w * .06, top, w * .12, h, 2); paint(c, '#ffd044', lw * .7);}
  if (open > .4) {
    // The inside: a heap of gold, or bare wood once it has been emptied.
    poly(c, [[x - w / 2 + lw, top + lw * .5], [x + w / 2 - lw, top + lw * .5], [x + w / 2 - lw * 2, top - h * .1], [x - w / 2 + lw * 2, top - h * .1]]);
    c.fillStyle = '#3a200e'; c.fill();
    if (!empty) {
      c.fillStyle = '#ffd044'; ell(c, x, top - h * .02, w * .4, h * .2); c.fill(); ink(c, lw * .6); c.stroke();
      c.fillStyle = '#fff3a0';
      for (let i = 0; i < 4; i++) {const sp = (t * 2 + i * .27) % 1; if (sp < .3) {ell(c, x - w * .3 + i * w * .2, top - h * .12, s * .02 + sp * s * .04, s * .02 + sp * s * .04); c.fill();}}
    }
  } else {
    // Closed: a rounded lid that lifts a little as it starts to open.
    const lift = open / .4 * lid * .25, ly = top - lift;
    c.beginPath(); c.moveTo(x - w / 2, ly); c.lineTo(x - w / 2, ly - lid * .45);
    c.quadraticCurveTo(x - w / 2, ly - lid, x, ly - lid); c.quadraticCurveTo(x + w / 2, ly - lid, x + w / 2, ly - lid * .45);
    c.lineTo(x + w / 2, ly); c.closePath(); paint(c, '#b8743a', lw);
    for (const side of [-1, 1]) {
      c.beginPath(); c.moveTo(x + side * w * .3, ly); c.lineTo(x + side * w * .3, ly - lid * .78);
      c.strokeStyle = INK; c.lineWidth = w * .12 + lw; c.stroke(); c.strokeStyle = '#ffd044'; c.lineWidth = w * .12 - lw * .4; c.stroke();
    }
    rr(c, x - s * .08, ly - s * .1, s * .16, s * .18, s * .03); paint(c, '#ffd044', lw * .7);
    c.fillStyle = INK; ell(c, x, ly - s * .03, s * .022, s * .022); c.fill(); c.fillRect(x - s * .01, ly - s * .03, s * .02, s * .06);
  }
}
// Tally the owl's trading stall: a striped awning, a counter with wares, and Tally behind it.
function stall(c, x, y, s, t) {
  const lw = Math.max(2, s * .035), w = s * 1.05, counter = s * .34, high = s * 1.02;
  for (const side of [-1, 1]) {rr(c, x + side * w * .44 - s * .03, y - high, s * .06, high, 2); paint(c, '#6b4424', lw);}
  // Tally: a round brown owl with big eyes and a little green cap, blinking now and then.
  const oy = y - counter - s * .2, bob = Math.sin(t * 2.2) * s * .01, blink = (t % 3.7) < .14;
  for (const side of [-1, 1]) {c.beginPath(); c.moveTo(x + side * s * .1, oy - s * .2 + bob); c.lineTo(x + side * s * .2, oy - s * .34 + bob); c.lineTo(x + side * s * .2, oy - s * .14 + bob); c.closePath(); paint(c, '#8a5a32', lw);}
  ell(c, x, oy + bob, s * .22, s * .24); paint(c, '#9c6a3c', lw);
  c.fillStyle = '#e8c999'; ell(c, x, oy + s * .1 + bob, s * .13, s * .12); c.fill();
  for (const side of [-1, 1]) {
    const ex = x + side * s * .085, ey = oy - s * .06 + bob;
    c.fillStyle = '#fff6d8'; ell(c, ex, ey, s * .075, blink ? s * .012 : s * .075); c.fill(); ink(c, lw * .7); c.stroke();
    if (!blink) {c.fillStyle = INK; ell(c, ex - s * .01, ey + s * .005, s * .035, s * .038); c.fill(); c.fillStyle = '#fff'; ell(c, ex - s * .022, ey - s * .012, s * .012, s * .012); c.fill();}
  }
  c.beginPath(); c.moveTo(x - s * .03, oy + s * .01 + bob); c.lineTo(x + s * .03, oy + s * .01 + bob); c.lineTo(x, oy + s * .07 + bob); c.closePath(); paint(c, '#ff9f2e', lw * .6);
  rr(c, x - s * .13, oy - s * .29 + bob, s * .26, s * .08, s * .03); paint(c, '#3fa66b', lw * .7);
  // The counter, with a stack of coins, a little potion and a sword laid across it.
  rr(c, x - w / 2, y - counter, w, counter, s * .03); paint(c, '#a4632f', lw);
  c.strokeStyle = '#7a4320'; c.lineWidth = lw * .6;
  for (let i = 1; i < 4; i++) {c.beginPath(); c.moveTo(x - w / 2 + w * i / 4, y - counter + lw); c.lineTo(x - w / 2 + w * i / 4, y - lw); c.stroke();}
  rr(c, x - w / 2 - s * .03, y - counter - s * .05, w + s * .06, s * .07, s * .02); paint(c, '#c98a4a', lw);
  for (let i = 0; i < 3; i++) {ell(c, x - w * .3, y - counter - s * .07 - i * s * .035, s * .07, s * .025); paint(c, '#ffd044', lw * .5);}
  rr(c, x + w * .22, y - counter - s * .17, s * .07, s * .12, s * .02); paint(c, '#b07bff', lw * .6);
  // The striped awning and a hanging coin sign.
  const ay = y - high, stripes = 6;
  for (let i = 0; i < stripes; i++) {
    const x0 = x - w * .56 + i * w * 1.12 / stripes, x1 = x0 + w * 1.12 / stripes;
    c.beginPath(); c.moveTo(x0 + s * .02, ay - s * .12); c.lineTo(x1 + s * .02, ay - s * .12); c.lineTo(x1, ay + s * .06);
    c.quadraticCurveTo((x0 + x1) / 2, ay + s * .13, x0, ay + s * .06); c.closePath();
    paint(c, i % 2 ? '#fff1d6' : '#d8394b', lw);
  }
  const sy = ay + s * .16 + Math.sin(t * 1.6) * s * .01;
  ink(c, lw * .6); c.beginPath(); c.moveTo(x + w * .3, ay + s * .06); c.lineTo(x + w * .3, sy - s * .07); c.stroke();
  ell(c, x + w * .3, sy, s * .09, s * .09); paint(c, '#ffd044', lw * .8);
  c.fillStyle = INK; c.font = 'italic 900 '+(s * .13)+'px '+FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('G', x + w * .3, sy + s * .01);
}
// A clockwork number gate: an iron frame with a dial on top and bars that wind up out of the way as it opens.
function gateBars(c, x, y, s, t, open) {
  const shut = painting('climb/props/gate-closed.png'), frame = painting('climb/props/gate-open.png');
  if (shut && frame) {
    const w = s * 1.1, h = w * 1.25, left = x - w / 2, top = y - h * .975;
    if (open <= 0) c.drawImage(shut, left, top, w, h);
    else {
      // Raise the sliding portcullis behind the fixed arch. Both variants share a silhouette.
      if (open < 1) {
        c.save();
        c.beginPath(); c.rect(left + w * .235, top + h * .25, w * .53, h * .71); c.clip();
        c.drawImage(shut, left, top - open * h * .73, w, h);
        c.restore();
      }
      c.drawImage(frame, left, top, w, h);
    }
    return;
  }
  const lw = Math.max(2, s * .045), w = s * .8, h = s * 1.02, top = y - h;
  for (const side of [-1, 1]) {rr(c, x + side * w / 2 - s * .07, top, s * .14, h, s * .03); paint(c, '#4d5260', lw);}
  c.save();
  c.beginPath(); c.rect(x - w / 2 + s * .07, top + s * .08, w - s * .14, h - s * .08); c.clip();
  const lift = open * h, bars = 5;
  for (let i = 0; i < bars; i++) {
    const bx = x - w / 2 + s * .14 + i * (w - s * .28) / (bars - 1);
    c.beginPath(); c.moveTo(bx, top - lift); c.lineTo(bx, y - s * .04 - lift);
    ink(c, s * .065); c.stroke(); c.strokeStyle = '#9aa3b6'; c.lineWidth = s * .03; c.stroke();
  }
  for (const k of [.3, .66]) {
    rr(c, x - w / 2 + s * .07, y - h * k - lift - s * .025, w - s * .14, s * .05, s * .02); paint(c, '#6d7486', lw * .7);
  }
  c.restore();
  rr(c, x - w / 2 - s * .08, top - s * .03, w + s * .16, s * .12, s * .03); paint(c, '#b8863c', lw);
  for (const side of [-1, 1]) {
    gearPath(c, x + side * w / 2, top - s * .03, s * .1, s * .1, 7, side * (t * 1.2 + open * 6)); paint(c, '#d4a64e', lw * .7);
    c.fillStyle = INK; ell(c, x + side * w / 2, top - s * .03, s * .025, s * .025); c.fill();
  }
}
function numberGate(c, x, y, s, t, open) {
  gateBars(c, x, y, s, t, open);
  const lw = Math.max(2, s * .045), dy = y - s * 1.22;
  ell(c, x, dy, s * .18, s * .18); paint(c, '#c99a3e', lw);
  ell(c, x, dy, s * .135, s * .135); paint(c, '#fbf3dc', lw * .6);
  ink(c, Math.max(1, lw * .4));
  for (let i = 0; i < 8; i++) {const a = i * Math.PI / 4; c.beginPath(); c.moveTo(x + Math.cos(a) * s * .1, dy + Math.sin(a) * s * .1); c.lineTo(x + Math.cos(a) * s * .125, dy + Math.sin(a) * s * .125); c.stroke();}
  const a = -Math.PI / 2 + Math.sin(t * 1.3) * .25 + open * Math.PI * 2;
  ink(c, Math.max(1.5, lw * .7)); c.beginPath(); c.moveTo(x, dy); c.lineTo(x + Math.cos(a) * s * .11, dy + Math.sin(a) * s * .11); c.stroke();
  c.fillStyle = '#e8424f'; ell(c, x, dy, s * .022, s * .022); c.fill();
}
export function drawOccupant(c, lay, room, t, opts = {}) {
  const p = occupantSpot(lay, room.id), s = monsterSize(lay, room);
  c.save();
  c.globalAlpha = opts.alpha ?? 1;
  const x = p.x + (opts.dx || 0), y = p.y + (opts.dy || 0);
  if (opts.scale && opts.scale !== 1) {c.translate(x, y); c.scale(opts.scale, opts.scale); c.translate(-x, -y);}
  if (room.kind !== 'plate') {c.fillStyle = '#00000040'; ell(c, x, y, s * .34, s * .12); c.fill();}
  // Monsters are drawn facing left; they turn to face Leo when he is on their right.
  if (opts.mirror) {c.translate(x, 0); c.scale(-1, 1); c.translate(-x, 0);}
  // A monster frozen in ice holds still, tinted blue inside its block.
  const ice = opts.ice || 0, still = ice > 0 ? 0 : t;
  const fallback = g => room.kind === 'item' ? room.item === 'sword' ? sword(g, x, y, s, t) : room.item === 'shield' ? shield(g, x, y, s, t)
      : room.item === 'crystal' ? crystal(g, x, y, s, t) : room.item === 'idol' ? idol(g, x, y, s, t) : room.item === 'relic' ? relic(g, x, y, s, t)
      : room.item === 'torch' ? torch(g, x, y, s, t) : potion(g, x, y, s, t, room.value === 3)
    : room.kind === 'chest' ? chest(g, x, y, s, t, opts.open || 0, opts.empty, lay.frost)
    : room.kind === 'plate' ? plate(g, x, y, s, t, opts.pressed)
    : room.kind === 'lock' ? numberGate(g, x, y, s, t, opts.open || 0)
    : room.kind === 'vendor' ? stall(g, x, y, s, t)
    : MONSTERS[room.monster](g, x, y, s, still, room.kind === 'boss');
  const art = g => {
    if (!drawSprite(g, room, x, y, s, still, opts, clockwork)) fallback(g);
  };
  art(c);
  const box = {x:x - s * 1.1, y:y - s * 1.45, w:s * 2.2, h:s * 1.6};
  if (ice > 0) {tinted(c, box, '#bfe6ff', .42 * Math.min(1, ice * 1.5), art); iceBlock(c, x, y, s, ice, t);}
  if (opts.flash) tinted(c, box, '#fff', opts.flash * .8, art);
  c.restore();
}
// The glowing ring Leo stands on, like a hero's spotlight.
export function drawRing(c, lay, x, y, t, alpha = 1) {
  const P = lay.P, rx = P * .48, ry = P * .24;
  c.save();
  c.globalAlpha = alpha;
  const fill = c.createRadialGradient(x, y, 1, x, y, rx);
  fill.addColorStop(0, '#46e0ff55'); fill.addColorStop(1, '#46e0ff00');
  c.fillStyle = fill; ell(c, x, y, rx, ry); c.fill();
  c.shadowColor = '#46e0ff'; c.shadowBlur = P * .18;
  c.strokeStyle = '#7ff0ff'; c.lineWidth = Math.max(2, P * .035);
  ell(c, x, y, rx, ry); c.stroke();
  c.setLineDash([P * .12, P * .09]); c.lineDashOffset = -t * P * .35;
  c.strokeStyle = '#e8fdff'; c.lineWidth = Math.max(1.5, P * .02);
  ell(c, x, y, rx * .78, ry * .78); c.stroke();
  c.restore();
}
// A little blue light that floats beside Leo.
export function drawWisp(c, lay, x, y, t, face = 1) {
  const P = lay.P, wx = x - face * P * .62 + Math.sin(t * 1.7) * P * .05, wy = y - P * .95 + Math.sin(t * 2.3) * P * .07;
  c.save();
  for (let i = 3; i > 0; i--) {
    c.globalAlpha = .12 * (4 - i);
    c.fillStyle = '#9fe6ff'; ell(c, wx + face * i * P * .035, wy + Math.sin(t * 2.3 - i * .4) * P * .03 + i * P * .01, P * .035 * (1 - i * .15), P * .035 * (1 - i * .15)); c.fill();
  }
  c.globalAlpha = 1;
  const glow = c.createRadialGradient(wx, wy, 1, wx, wy, P * .26);
  glow.addColorStop(0, '#9fe6ffaa'); glow.addColorStop(.35, '#46b8ff44'); glow.addColorStop(1, '#46b8ff00');
  c.fillStyle = glow; ell(c, wx, wy, P * .26, P * .26); c.fill();
  c.fillStyle = '#f2fdff'; ell(c, wx, wy, P * .045, P * .045); c.fill();
  c.restore();
}
// Adult Leo. `face` picks the right- or left-facing picture (never a mirror, so his shield reads KH ROYALS).
export function drawLeo(c, lay, x, y, opts = {}) {
  const img = image((opts.face || 1) < 0 ? LEO_LEFT : LEO_RIGHT), h = leoHeight(lay) * (opts.size || 1);
  const w = h * (img.naturalWidth ? img.naturalWidth / img.naturalHeight : 1.1);
  c.save();
  c.globalAlpha = opts.alpha ?? 1;
  c.fillStyle = '#00000050'; ell(c, x, y, w * .36, h * .07); c.fill();
  c.translate(x, y); c.rotate(opts.rot || 0); c.scale(1 + (opts.squash || 0), 1 - (opts.squash || 0));
  const sprite = g => {
    if (img.complete && img.naturalWidth) g.drawImage(img, -w / 2, -h, w, h);
    else {g.fillStyle = '#e8b04a'; ell(g, 0, -h * .5, w * .4, h * .5); g.fill();}
  };
  sprite(c);
  if (opts.flash) tinted(c, {x:-w / 2, y:-h, w, h}, opts.tint || '#ff5d6c', opts.flash, sprite);
  c.restore();
  return h;
}
// The little tower room beside each boss, where Dot is locked in. Its bars rise out of sight as it opens, then the room
// fades and Dot stands there cheering.
export function drawCell(c, lay, t, open, cheer) {
  const p = cellSpot(lay), P = lay.P, w = P * .5, h = P * .64, top = p.y - h, fade = 1 - Math.max(0, open - .6) / .4, line = Math.max(1.5, P * .02);
  const hop = cheer ? Math.abs(Math.sin(t * 9)) * P * .1 : 0, aw = w * .39, arch = p.y - h * .5;
  const opening = () => {c.beginPath(); c.moveTo(p.x - aw, p.y - P * .03); c.lineTo(p.x - aw, arch); c.bezierCurveTo(p.x - aw, arch - h * .5, p.x + aw, arch - h * .5, p.x + aw, arch); c.lineTo(p.x + aw, p.y - P * .03); c.closePath();};
  c.fillStyle = '#00000040'; ell(c, p.x, p.y, w * .6, w * .17); c.fill();
  if (fade > 0) {
    c.save(); c.globalAlpha *= fade;
    // Stone walls with battlements on top.
    const notch = P * .075, m = w / 5; c.beginPath(); c.moveTo(p.x - w / 2, p.y);
    for (let i = 0; i < 5; i++) {const x = p.x - w / 2 + i * m, y = i % 2 ? top : top - notch; c.lineTo(x, y); c.lineTo(x + m, y);}
    c.lineTo(p.x + w / 2, p.y); c.closePath();
    const stone = c.createLinearGradient(p.x - w / 2, 0, p.x + w / 2, 0); stone.addColorStop(0, '#b4b2cc'); stone.addColorStop(.45, '#8d8bad'); stone.addColorStop(1, '#5c5a80'); c.fillStyle = stone; c.fill(); ink(c, line * 1.3); c.stroke();
    c.save(); c.clip(); ink(c, line * .5); c.globalAlpha *= .4; c.beginPath();
    for (let r = 1; r < 6; r++) {const y = p.y - r * h / 6; c.moveTo(p.x - w / 2, y); c.lineTo(p.x + w / 2, y); for (const x of r % 2 ? [-.46, .43] : [-.42, .47]) {c.moveTo(p.x + x * w, y); c.lineTo(p.x + x * w, y + h / 6);}}
    c.stroke(); c.restore();
    opening(); const dark = c.createLinearGradient(0, top, 0, p.y); dark.addColorStop(0, '#120c2a'); dark.addColorStop(1, '#4b3a78'); c.fillStyle = dark; c.fill(); ink(c, line * 1.6); c.stroke();
    c.restore();
  }
  drawDot(c, open > .5 ? 'cheer' : 'scared', p.x, p.y - hop - P * .025, P * .47, {t, lift:hop, face:-1, who:'cell' + lay.boss});
  if (fade <= 0) return;
  c.save(); c.globalAlpha *= fade; opening(); c.save(); c.clip(); c.translate(0, -open * h * 1.15);
  for (const [width, color] of [[P * .034, INK], [P * .018, '#ffd257']]) {
    c.lineWidth = Math.max(1, width); c.strokeStyle = color; c.beginPath(); for (let i = -1.5; i <= 1.5; i++) {c.moveTo(p.x + i * aw * .5, top); c.lineTo(p.x + i * aw * .5, p.y);} for (const y of [.62, .14]) {c.moveTo(p.x - aw, p.y - h * y); c.lineTo(p.x + aw, p.y - h * y);} c.stroke();
  }
  c.restore();
  // The padlock drops off as the bars go up.
  const fall = open * open * P * .3; c.globalAlpha *= Math.max(0, 1 - open * 1.6); c.translate(p.x, p.y - h * .17 + fall); c.rotate(open * 1.2);
  ink(c, line * 2.2); c.beginPath(); c.arc(0, -P * .035, P * .026, Math.PI, 0); c.stroke(); rr(c, -P * .042, -P * .035, P * .084, P * .072, P * .014); c.fillStyle = '#f0b232'; c.fill(); ink(c, line); c.stroke(); c.fillStyle = INK; ell(c, 0, 0, P * .011, P * .013); c.fill();
  c.restore();
}
export function drawTorches(c, lay, t, inView, layers) {
  const P = lay.P;
  lay.torches.forEach((p, i) => {
    if (inView && !inView(p, P)) return;
    const f = 1 + Math.sin(t * 13 + i * 2.1) * .12 + Math.sin(t * 7.3 + i) * .08;
    if (layers?.art.lamp) {
      const r = P * (.46 + .13 * f);
      c.save();
      c.globalAlpha = .68 * f;
      c.drawImage(layers.glow, p.x - r, p.y - r, 2 * r, 2 * r);
      c.restore();
      return;
    }
    // In the library each post holds a brass lantern, its flame flickering behind the glass.
    if (lay.books) {
      const bottom = p.y + P * .08, glow = c.createRadialGradient(p.x, bottom - P * .1, 1, p.x, bottom - P * .1, P * .75);
      glow.addColorStop(0, '#ffcf6a'+(f > 1.05 ? '5c' : '50')); glow.addColorStop(1, '#ffcf6a00');
      c.fillStyle = glow; c.fillRect(p.x - P * .75, bottom - P * .85, P * 1.5, P * 1.5);
      const lw = Math.max(1.5, P * .016);
      rr(c, p.x - P * .065, bottom - P * .035, P * .13, P * .035, P * .01); paint(c, '#7a5a2e', lw);
      rr(c, p.x - P * .05, bottom - P * .19, P * .1, P * .155, P * .02);
      const glass = c.createLinearGradient(0, bottom - P * .19, 0, bottom - P * .035);
      glass.addColorStop(0, '#fff3c4'); glass.addColorStop(1, '#ffb347');
      paint(c, glass, lw);
      c.fillStyle = '#fffbe8'; ell(c, p.x, bottom - P * .1, P * .022 * f, P * .04 * f); c.fill();
      ink(c, lw * .7); c.beginPath(); c.moveTo(p.x, bottom - P * .19); c.lineTo(p.x, bottom - P * .035); c.stroke();
      c.beginPath(); c.moveTo(p.x - P * .065, bottom - P * .19); c.lineTo(p.x, bottom - P * .24); c.lineTo(p.x + P * .065, bottom - P * .19); c.closePath(); paint(c, '#7a5a2e', lw);
      ell(c, p.x, bottom - P * .26, P * .018, P * .018); ink(c, lw * .8); c.stroke();
      return;
    }
    // In the clockwork tower each post holds a gas lamp: a glass globe on an iron cap.
    if (lay.gears) {
      const bottom = p.y + P * .08, glow = c.createRadialGradient(p.x, bottom - P * .12, 1, p.x, bottom - P * .12, P * .72);
      glow.addColorStop(0, '#ffb85c'+(f > 1.05 ? '58' : '4c')); glow.addColorStop(1, '#ffb85c00');
      c.fillStyle = glow; c.fillRect(p.x - P * .72, bottom - P * .84, P * 1.44, P * 1.44);
      const lw = Math.max(1.5, P * .016);
      rr(c, p.x - P * .055, bottom - P * .04, P * .11, P * .04, P * .01); paint(c, '#3f4552', lw);
      ell(c, p.x, bottom - P * .12, P * .065, P * .075);
      const glass = c.createRadialGradient(p.x, bottom - P * .12, 1, p.x, bottom - P * .12, P * .07);
      glass.addColorStop(0, '#fffbe6'); glass.addColorStop(1, '#ffb347');
      paint(c, glass, lw);
      c.fillStyle = '#ffffff'; ell(c, p.x, bottom - P * .12, P * .02 * f, P * .032 * f); c.fill();
      rr(c, p.x - P * .035, bottom - P * .215, P * .07, P * .03, P * .01); paint(c, '#3f4552', lw);
      return;
    }
    const [halo, outer, inner] = lay.lamps ? ['#5ff5e0', '#2fe0c8', '#e6fffb'] : lay.frost ? ['#8fdcff', '#3fa8ff', '#eefbff'] : ['#ffcf6a', '#ff8a2e', '#ffe680'];
    const glow = c.createRadialGradient(p.x, p.y - P * .08, 1, p.x, p.y - P * .08, P * .7);
    glow.addColorStop(0, halo + '50'); glow.addColorStop(1, halo + '00');
    c.fillStyle = glow; c.fillRect(p.x - P * .7, p.y - P * .78, P * 1.4, P * 1.4);
    c.fillStyle = '#3b2a1e'; ell(c, p.x, p.y + P * .02, P * .1, P * .04); c.fill();
    c.fillStyle = outer; ell(c, p.x, p.y - P * .07 * f, P * .065, P * .12 * f); c.fill();
    c.fillStyle = inner; ell(c, p.x, p.y - P * .04 * f, P * .033, P * .065 * f); c.fill();
  });
}
// Drifting motes of dust, or embers rising from the lava under Dragon Keep.
export function drawAmbient(c, lay, castle, t) {
  const theme = THEMES[castle], n = Math.round(lay.width / 26);
  c.save();
  // Fireflies wander and blink over the temple.
  if (theme.moss) {
    for (let i = 0; i < Math.round(n * .7); i++) {
      const x = wave(i * 3.3) * lay.width + Math.sin(t * .37 + i * 1.3) * 46, y = H * (.08 + wave(i * 5.1) * .84) + Math.cos(t * .29 + i * 1.7) * 30;
      const blink = Math.max(0, Math.sin(t * (.9 + wave(i) * .8) + i * 2.3));
      if (blink < .05) continue;
      c.globalAlpha = blink * .22; c.fillStyle = theme.mote; ell(c, x, y, 7, 7); c.fill();
      c.globalAlpha = blink * .9; c.fillStyle = '#fbffd8'; ell(c, x, y, 1.8, 1.8); c.fill();
    }
    c.restore();
    return;
  }
  // Steam puffs drift up through the clockwork tower, with sparks from the furnace below.
  if (theme.gears) {
    for (let i = 0; i < Math.round(n * .35); i++) {
      const span = H + 160, k = ((t * (9 + wave(i * 2.3) * 8) + wave(i * 5.1) * span) % span) / span;
      const y = H + 80 - k * span, x = wave(i * 3.3) * lay.width + Math.sin(t * .3 + i) * 30, r = 12 + k * 46;
      c.globalAlpha = .08 * Math.sin(k * Math.PI); c.fillStyle = '#efe9df';
      ell(c, x, y, r, r * .75); c.fill(); ell(c, x + r * .5, y + r * .15, r * .6, r * .45); c.fill();
    }
    c.fillStyle = theme.mote;
    for (let i = 0; i < Math.round(n * .5); i++) {
      const speed = 26 * (.5 + wave(i * 2.3)), span = H + 60, y = H + 30 - ((t * speed + wave(i * 5.1) * span) % span), x = wave(i * 3.3) * lay.width + Math.sin(t * .8 + i) * 14;
      c.globalAlpha = (.2 + wave(i * 7.7) * .5) * Math.min(1, (H - y) / 140 + .2);
      ell(c, x, y, 1.2 + wave(i * 1.9) * 1.3, 1.2 + wave(i * 1.9) * 1.3); c.fill();
    }
    c.restore();
    return;
  }
  // Dust glints in the lantern light over the library.
  if (theme.books) {
    c.fillStyle = theme.mote;
    for (let i = 0; i < n; i++) {
      const span = H + 60, y = H + 30 - ((t * (6 + wave(i * 2.3) * 8) + wave(i * 5.1) * span) % span), x = wave(i * 3.3) * lay.width + Math.sin(t * .4 + i) * 26;
      c.globalAlpha = .15 + wave(i * 7.7) * .4;
      ell(c, x, y, 1 + wave(i * 1.9) * 1.4, 1 + wave(i * 1.9) * 1.4); c.fill();
    }
    c.restore();
    return;
  }
  // Snow drifts down through the crypt, big flakes nearer and slower than the small ones.
  if (theme.frost) {
    c.fillStyle = theme.mote;
    for (let i = 0; i < Math.round(n * 1.3); i++) {
      const r = 1 + wave(i * 1.9) * 2.6, speed = 14 + r * 9, span = H + 60;
      const y = (t * speed + wave(i * 5.1) * span) % span - 30, x = wave(i * 3.3) * lay.width + Math.sin(t * .7 + i * 1.7) * 22;
      c.globalAlpha = .25 + wave(i * 7.7) * .5;
      ell(c, x, y, r, r); c.fill();
    }
    c.restore();
    return;
  }
  c.fillStyle = theme.mote;
  for (let i = 0; i < n; i++) {
    const speed = (theme.embers ? 34 : 12) * (.5 + wave(i * 2.3)), span = H + 60;
    const y = H + 30 - ((t * speed + wave(i * 5.1) * span) % span);
    const x = wave(i * 3.3) * lay.width + Math.sin(t * .6 + i) * 18;
    c.globalAlpha = (.18 + wave(i * 7.7) * .45) * Math.min(1, (H - y) / 120 + .3);
    const r = (theme.embers ? 1.6 : 1.2) + wave(i * 1.9) * 1.6;
    ell(c, x, y, r, r); c.fill();
  }
  c.restore();
}
// Things moving far behind the castle, drawn over the far dark and under the castle so they never cover a platform or
// a number: in the clockwork tower, giant gears turning in pairs; in the library, books flying past, flapping their
// covers like wings.
const BIG_GEARS = [[.07, .3, 1.35, 16, .22], [.07, .3, .8, 10, 0, .95], [.92, .64, 1.6, 20, -.15], [.92, .64, .72, 9, 0, 3.6]];
export function drawBehind(c, lay, castle, t, art = {}) {
  if (THEMES[castle].gears) {
    const P = lay.P;
    c.save(); c.globalAlpha = .6;
    let last = null;
    for (const [fx, fy, size, teeth, speed, angle] of BIG_GEARS) {
      const r = P * size;
      // A small gear meshes with the big one before it, turning the other way, faster.
      const g = speed ? {x:lay.width * fx, y:H * fy, r, teeth, turn:t * speed} : (() => {
        const d = last.r + r * .86;
        const ratio = art.big && art.small ? last.r / r : last.teeth / teeth;
        return {x:last.x + Math.cos(angle) * d, y:last.y + Math.sin(angle) * d, r, teeth, turn:-last.turn * ratio + Math.PI / teeth};
      })();
      const wheel = speed ? art.big : art.small;
      if (wheel) {
        c.globalAlpha = .39;
        drawCog(c, wheel, g.x, g.y, g.r, g.turn);
      } else {
        c.globalAlpha = .6;
        farGear(c, g.x, g.y, g.r, g.teeth, g.turn, '#4a3a26', '#1d1712');
        c.strokeStyle = '#7a6038'; c.lineWidth = Math.max(1.5, P * .02); gearPath(c, g.x, g.y, g.r, g.r, g.teeth, g.turn); c.stroke();
      }
      last = g;
    }
    c.restore();
    return;
  }
  if (!THEMES[castle].books) return;
  c.save();
  for (let i = 0; i < 4; i++) {
    const way = i % 2 ? -1 : 1, span = lay.width + 300, speed = 20 + wave(i * 4.1) * 18;
    const along = (t * speed + wave(i * 6.7) * span) % span - 150, x = way > 0 ? along : lay.width - along;
    const y = H * (.12 + wave(i * 2.1) * .6) + Math.sin(t * .8 + i * 2) * 26, size = 22 + wave(i * 3.3) * 12, flap = Math.sin(t * 6 + i * 2.4);
    const lw = Math.max(1.2, size * .07);
    c.globalAlpha = .85;
    if (art.open) {
      drawFlyingBook(c, art.open, x, y, size * 1.2, flap, Math.sin(t * .86 + i) * .14);
      continue;
    }
    for (const side of [-1, 1]) {
      // A cover swinging on the spine, with the page block inside it.
      const tip = [x + side * size, y - size * (.1 + flap * .42)], back = [x + side * size * .96, y + size * (.5 - flap * .3)];
      poly(c, [[x, y - size * .02], tip, back, [x, y + size * .56]]); paint(c, binding(i * 4.7 + 1), lw);
      poly(c, [[x, y + size * .03], lerp([x, y], tip, .86), lerp([x, y + size * .5], back, .86), [x, y + size * .5]]); paint(c, '#f4ead2', lw * .7);
      c.strokeStyle = '#a39373'; c.lineWidth = lw * .5;
      for (const k of [.3, .55]) {c.beginPath(); c.moveTo(...lerp([x, y + size * .5 * k], lerp(tip, back, k), .2)); c.lineTo(...lerp([x, y + size * .5 * k], lerp(tip, back, k), .7)); c.stroke();}
    }
  }
  c.restore();
}
// The library's tide: teal water up to `h` levels high, drawn over the castle (but under the number badges), with a
// rippling bright surface, light playing just below it, rising bubbles and a few books bobbing on top.
export function drawWater(c, lay, h, t, art = {}) {
  const P = lay.P, y = lay.spots[START].y - (h - .4) * LEVEL * P, x0 = -P, x1 = lay.mapW + P;
  if (y > lay.mapH + P) return;
  const surface = x => y + Math.sin(x * .035 + t * 1.6) * 3 + Math.sin(x * .013 - t) * 2;
  c.save();
  c.beginPath(); c.moveTo(x0, lay.mapH + P);
  for (let x = x0; x <= x1; x += 16) c.lineTo(x, surface(x));
  c.lineTo(x1, lay.mapH + P); c.closePath();
  const g = c.createLinearGradient(0, y, 0, y + P * 4);
  g.addColorStop(0, '#46c9c040'); g.addColorStop(.3, '#1f8a9a5e'); g.addColorStop(1, '#0a4a5e90');
  c.fillStyle = g; c.fill();
  c.strokeStyle = '#bff7ee'; c.globalAlpha = .75; c.lineWidth = 2.5;
  c.beginPath(); for (let x = x0; x <= x1; x += 16) c.lineTo(x, surface(x)); c.stroke();
  c.globalAlpha = .2; c.strokeStyle = '#c8fff6'; c.lineWidth = 1.5;
  for (let i = 0; i < Math.ceil(lay.mapW / 90); i++) {
    const cx = i * 90 + wave(i * 3.1) * 60 + Math.sin(t * .9 + i) * 8, cy = y + P * (.25 + wave(i * 1.7) * .8), r = 14 + wave(i * 5.3) * 16;
    if (cy > lay.mapH) continue;
    c.beginPath(); c.ellipse(cx, cy, r, r * .3, 0, 0, Math.PI * 1.4 + Math.sin(t + i) * .5); c.stroke();
  }
  c.globalAlpha = .55; c.strokeStyle = '#d8fff8'; c.lineWidth = 1.2;
  for (let i = 0; i < Math.ceil(lay.mapW / 70); i++) {
    const span = P * 3, k = (t * (18 + wave(i * 2.3) * 14) / span + wave(i * 7.1)) % 1;
    const bx = i * 70 + wave(i * 4.4) * 50 + Math.sin(t * 2 + i) * 4, by = y + span * (1 - k), r = 1.6 + wave(i) * 2.4;
    if (by < y + 5 || by > lay.mapH) continue;
    ell(c, bx, by, r, r); c.stroke();
  }
  c.globalAlpha = 1;
  for (let i = 0; i < Math.ceil(lay.mapW / 240); i++) {
    const bx = (i + .3 + wave(i * 8.3 + lay.seed) * .4) * 240, by = surface(bx) + Math.sin(t * 1.3 + i) * 1.5, sz = P * .2, tilt = Math.sin(t * 1.1 + i * 2) * .08;
    c.save(); c.translate(bx, by); c.rotate(tilt);
    if (art.closed) {
      c.drawImage(art.closed, -sz * 1.22, -sz * 1.22, sz * 2.44, sz * 1.5);
      c.restore();
      continue;
    }
    const lw = Math.max(1.5, P * .016);
    poly(c, [[-sz * 1.06, sz * .14], [sz * 1.06, sz * .14], [sz * 1.02, -sz * .12], [-sz * 1.02, -sz * .12]]); paint(c, binding(i * 5.9 + 2), lw);
    for (const side of [-1, 1]) {
      c.beginPath(); c.moveTo(0, sz * .08); c.quadraticCurveTo(side * sz * .5, -sz * .02, side * sz * .96, sz * .04);
      c.lineTo(side * sz * .96, -sz * .26); c.quadraticCurveTo(side * sz * .5, -sz * .36, 0, -sz * .2); c.closePath(); paint(c, '#f4ead2', lw);
      c.strokeStyle = '#a39373'; c.lineWidth = lw * .55;
      for (const k of [-.12, -.03]) {c.beginPath(); c.moveTo(side * sz * .2, k * sz - sz * .04); c.lineTo(side * sz * .8, k * sz - sz * .02); c.stroke();}
    }
    c.restore();
  }
  c.restore();
}
// A clockwork turning bridge: a brass turntable set into its platform, and a railed ramp from it to one of two arm
// platforms. `bridge` gives the turntable's platform, the platform its own stair comes from, and the arm the ramp
// swings from and to; `k` (0 to 1) is how far through the swing it is. The ramp swings round on the turntable the
// way that misses the stair, lifting a little as it goes.
const groundAngle = (a, b) => Math.atan2((Math.sign(b.level - a.level) - Math.sign(b.spot - a.spot)) / 2, (Math.sign(b.spot - a.spot) + Math.sign(b.level - a.level)) / 2);
export function drawBridge(c, lay, bridge, k, t) {
  const P = lay.P, s = lay.spots[bridge.pivot], A = lay.spots[bridge.from], B = lay.spots[bridge.to], R = lay.spots[bridge.root];
  const ground = (phi, r) => [(Math.cos(phi) - Math.sin(phi)) * r * P, -(Math.cos(phi) + Math.sin(phi)) * r * P / 2];
  const a0 = groundAngle(s, A), a1 = groundAngle(s, B), ar = groundAngle(s, R);
  let turn = Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0));
  if (Math.abs(Math.abs(turn) - Math.PI) < .01) {
    const mid = a0 + Math.PI / 2;
    turn = Math.abs(Math.atan2(Math.sin(mid - ar), Math.cos(mid - ar))) < .01 ? -Math.PI : Math.PI;
  }
  const e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2, phi = a0 + turn * e;
  const rise = side => Math.sign(side.level - s.level) * RISE * P;
  const h = rise(A) + (rise(B) - rise(A)) * e + Math.sin(Math.PI * k) * P * .18;
  const lw = Math.max(1.5, P * .018), cx = s.x, cy = s.y;
  // The turntable: a toothed brass disc on the platform, turning with the ramp.
  const rx = P * .38, ry = P * .19;
  c.fillStyle = '#3a2a18'; ell(c, cx, cy + P * .035, rx * 1.06, ry * 1.06); c.fill();
  gearPath(c, cx, cy, rx * 1.06, ry * 1.06, 14, phi * 1.5, .12);
  const g = c.createLinearGradient(0, cy - ry, 0, cy + ry);
  g.addColorStop(0, '#e6c072'); g.addColorStop(1, '#a87c36'); paint(c, g, lw);
  ell(c, cx, cy, rx * .74, ry * .74); c.strokeStyle = '#7a5626'; c.lineWidth = lw; c.stroke();
  c.fillStyle = '#5a4322'; ell(c, cx, cy, rx * .18, ry * .18); c.fill();
  // The ramp, from the hub out to the arm's edge.
  const r0 = .14, r1 = .7, w = .12, dir = ground(phi, 1), side = ground(phi + Math.PI / 2, w);
  const at = (r, sgn) => [cx + dir[0] * r + side[0] * sgn, cy + dir[1] * r + side[1] * sgn - h * Math.max(0, (r - r0) / (r1 - r0))];
  const thick = P * .07;
  for (const sgn of [1, -1]) {poly(c, [at(r0, sgn), at(r1, sgn), down(at(r1, sgn), thick), down(at(r0, sgn), thick)]); paint(c, '#5c4020', lw);}
  poly(c, [at(r0, 1), at(r1, 1), at(r1, -1), at(r0, -1)]);
  const deck = c.createLinearGradient(...at(r0, 0), ...at(r1, 0));
  deck.addColorStop(0, '#b88a42'); deck.addColorStop(1, '#d6a95a'); paint(c, deck, lw);
  c.strokeStyle = '#7a5626'; c.lineWidth = Math.max(1, P * .012);
  for (let i = 1; i < 6; i++) {const r = r0 + (r1 - r0) * i / 6; c.beginPath(); c.moveTo(...at(r, .85)); c.lineTo(...at(r, -.85)); c.stroke();}
  // Railings: posts along both edges with a bar across their tops.
  for (const sgn of [1, -1]) {
    const tops = [];
    for (let i = 0; i <= 4; i++) {
      const p = at(r0 + .04 + (r1 - r0 - .06) * i / 4, sgn * .92), q = [p[0], p[1] - P * .12];
      ink(c, lw * 2.2); c.beginPath(); c.moveTo(...p); c.lineTo(...q); c.stroke();
      c.strokeStyle = '#8a93a6'; c.lineWidth = lw; c.stroke();
      tops.push(q);
    }
    ink(c, lw * 2.4); c.beginPath(); c.moveTo(...tops[0]); tops.forEach(q => c.lineTo(...q)); c.stroke();
    c.strokeStyle = '#d4a64e'; c.lineWidth = lw * 1.1; c.stroke();
  }
}
const BADGES = {leo:['#2f7bff', '#fff'], monster:['#e3303f', '#fff'], boss:['#a8122b', '#fff'], add:['#3fcf91', INK], times:['#a77bff', '#fff'],
  shield:['#4f8cff', '#fff'], gold:['#ffcf49', INK], crystal:['#36d6c6', INK], minus:['#3b2a55', '#d4ff7a'], frozen:['#dff4ff', '#123a5e'], torch:['#ff9f2e', INK],
  lock:['#2b3d5c', '#ffe08a']};
export function badge(c, x, y, text, size, kind, pulse = 0, width) {
  const [fill, color] = BADGES[kind];
  c.save();
  c.font = 'italic 900 '+size+'px '+FONT;
  const w = width ?? c.measureText(text).width + size * .75, h = size * 1.12;
  c.translate(x, y - h / 2); c.scale(1 + pulse * .25, 1 + pulse * .25);
  // A frozen monster's badge is a slab of ice with icicles hanging from it.
  if (kind === 'frozen') for (const [f, len] of [[-.3, .34], [-.08, .22], [.22, .4]]) {
    poly(c, [[f * w - size * .1, h * .4], [f * w + size * .1, h * .4], [f * w, h / 2 + size * len]]); c.fillStyle = fill; c.fill(); ink(c, Math.max(1.5, size * .07)); c.stroke();
  }
  rr(c, -w / 2, -h / 2, w, h, h * .3);
  c.fillStyle = fill; c.fill(); ink(c, Math.max(2, size * .1)); c.stroke();
  if (kind === 'frozen') {c.fillStyle = '#ffffffc0'; rr(c, -w / 2 + h * .25, -h / 2 + h * .14, w * .4, h * .13, h * .06); c.fill();}
  if (kind === 'boss') {crown(c, -w / 2 + 2, -h / 2 + 3, size * .62);}
  c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(text, 0, size * .05);
  c.restore();
}
export function badgeFor(room) {return room.kind === 'item' ? room.op : room.kind === 'chest' || room.kind === 'vendor' ? 'gold' : room.kind;}
export function badgeWidth(c, text, size) {c.save(); c.font = 'italic 900 '+size+'px '+FONT; const w = c.measureText(text).width + size * .75; c.restore(); return w;}
function diamond(c, lay, id, grow = 0) {
  const s = lay.spots[id], hw = (s.half + grow) * 2 * lay.P, hh = (s.half + grow) * lay.P;
  poly(c, [[s.x, s.y - hh], [s.x + hw, s.y], [s.x, s.y + hh], [s.x - hw, s.y]]);
}
// Hovering a platform: a gold outline if Leo can walk there now, a faint grey one if not. Gold never hints who Leo can beat.
export function highlight(c, lay, id, t, open) {
  c.save();
  diamond(c, lay, id, -.02);
  if (open) {c.strokeStyle = '#ffd044'; c.shadowColor = '#ffd044'; c.shadowBlur = 16; c.lineWidth = 3.5 + Math.sin(t * 6) * 1.2;}
  else {c.strokeStyle = '#ffffff80'; c.setLineDash([8, 7]); c.lineWidth = 2.5;}
  c.stroke();
  c.restore();
}
// While Leo holds a crystal ready, monsters he could split get a dashed cyan ring; with a torch, frozen ones get an
// orange ring.
export function aimGlow(c, lay, id, t, warm = false) {
  c.save();
  diamond(c, lay, id, .01);
  c.strokeStyle = warm ? '#ffc46b' : '#9ff7ee'; c.shadowColor = warm ? '#ff8a2e' : '#2fe0c8'; c.shadowBlur = 12; c.lineWidth = Math.max(2.5, lay.P * .035);
  c.setLineDash([lay.P * .12, lay.P * .08]); c.lineDashOffset = -t * lay.P * .3;
  c.stroke();
  c.restore();
}
// Platforms Leo can walk to now glow softly along their rim.
export function reachGlow(c, lay, id, t) {
  c.save();
  diamond(c, lay, id, -.015);
  c.strokeStyle = '#bff6ff'; c.globalAlpha = .35 + Math.sin(t * 3.2) * .2;
  c.shadowColor = '#46e0ff'; c.shadowBlur = 10; c.lineWidth = Math.max(2, lay.P * .03);
  c.stroke();
  c.restore();
}
// A cleared platform keeps a faint gold seal.
export function clearedMark(c, lay, id) {
  const s = lay.spots[id], P = lay.P;
  c.save();
  c.strokeStyle = '#ffd044'; c.globalAlpha = .35; c.lineWidth = Math.max(1.5, P * .02);
  ell(c, s.x, s.y, P * .26, P * .13); c.stroke();
  ell(c, s.x, s.y, P * .17, P * .085); c.stroke();
  c.restore();
}

// ---------- Effects ----------
export function drawEffects(c, fx, now) {
  for (const p of fx.particles) {
    const k = 1 - p.age / p.life;
    c.globalAlpha = Math.max(0, k);
    c.fillStyle = p.color;
    if (p.star) {
      c.save(); c.translate(p.x, p.y); c.rotate(p.age * 6);
      c.beginPath();
      for (let i = 0; i < 10; i++) {const r = i % 2 ? p.size * .45 : p.size, a = i * Math.PI / 5; c.lineTo(Math.cos(a) * r, Math.sin(a) * r);}
      c.closePath(); c.fill(); c.restore();
    } else {ell(c, p.x, p.y, p.size * k, p.size * k); c.fill();}
  }
  c.globalAlpha = 1;
  for (const s of fx.slashes) {
    const k = s.age / s.life;
    c.save(); c.translate(s.x, s.y); c.rotate(s.angle);
    c.globalAlpha = 1 - k;
    c.strokeStyle = '#fff6c4'; c.shadowColor = '#ffd044'; c.shadowBlur = 18; c.lineCap = 'round';
    c.lineWidth = s.size * .09 * (1 - k * .6);
    c.beginPath(); c.arc(0, 0, s.size * .55, -1.2 + k * .6, .6 + k * 1.4); c.stroke();
    c.restore();
  }
  c.globalAlpha = 1;
  for (const f of fx.texts) {
    const k = f.age / f.life;
    c.globalAlpha = k < .7 ? 1 : (1 - k) / .3;
    c.font = 'italic 900 '+f.size+'px '+FONT; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineWidth = f.size * .16; c.strokeStyle = INK; c.lineJoin = 'round';
    const y = f.y - k * 46;
    c.strokeText(f.text, f.x, y); c.fillStyle = f.color; c.fillText(f.text, f.x, y);
  }
  c.globalAlpha = 1;
}
