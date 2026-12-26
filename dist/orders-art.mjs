// Royal Orders artwork, drawn on canvas in screen pixels: a castle floor seen from above at a slight tilt, with stone
// walls, pits, wooden doors and the lamb's cage. Leo, the monsters, the cage and the sparks come from Castle Climb.
import {drawOccupant, drawLeo, drawCage, cageSpot, drawRing, drawEffects, preload as loadCast} from './climb-art.mjs';
import {spritePath} from './climb-sprites.mjs';
import {loadKnight, drawHero, runCycle} from './climb-hero.mjs';
import {loadPainting, painting, cover} from './painted-art.mjs';
import {drawLamb, loadCompanions} from './companions.mjs';
import {COLS, ROWS, DIRS, MONSTERS} from './orders-engine.mjs';
export {drawEffects};

const art = {};
const guards = Object.fromEntries(Object.values(MONSTERS).map(([name]) => [name,
  name === 'yeti' ? 'orders/yeti.png' : spritePath({kind:'monster', monster:name})]));
let loading;
export function preload() {
  // A room can be painted before this promise resolves. The game rebuilds its
  // static layer once when the paintings arrive, and keeps per-piece fallbacks.
  const stones = ['floor-1','floor-2','floor-3','pit','wall-top','wall-top-moss','wall-face','backdrop'];
  const props = ['torch','door-closed','door-open'];
  return loading ??= Promise.all([
    ...[...stones,...props].map(async name => {
      art[name] = await loadPainting('orders/' + name + (stones.includes(name) ? '.jpg' : '.png'));
    }),
    ...Object.values(guards).map(loadPainting), loadPainting('climb/props/cage.png'), loadCast(), loadKnight(), loadCompanions()
  ]);
}

const INK = '#1c1630';
const FONT = '"Barlow Condensed", Impact, "Arial Narrow", sans-serif';
const wave = n => Math.sin(n * 37.31 + 18) * .5 + .5;
function rr(c, x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function ell(c, x, y, rx, ry) {c.beginPath(); c.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), 0, 0, Math.PI * 2);}
function ink(c, w) {c.strokeStyle = INK; c.lineWidth = w; c.lineJoin = 'round'; c.lineCap = 'round';}
export function label(c, text, x, y, size, fill = '#fff') {
  c.font = 'italic 900 '+size+'px '+FONT; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineWidth = Math.max(2, size * .22); c.strokeStyle = INK; c.lineJoin = 'round'; c.strokeText(text, x, y);
  c.fillStyle = fill; c.fillText(text, x, y);
}

// ---------- Where things go ----------
// The board is COLS × ROWS squares of size T. Walls stand `lift` tall, so their tops sit a little above their squares.
export function boardView(W, H, lay) {
  // Upper corridors need clearance for raised swords, health pips and jumps.
  const first = lay?.tiles[0];
  const extra = first?.includes('o') ? 1 : first?.some(t => t !== '#') ? .52 : 0;
  const T = Math.max(16, Math.floor(Math.min((W - 14) / (COLS + .4), (H - 10) / (ROWS + .5 + extra))));
  const lift = Math.round(T * .27);
  const ox = Math.round((W - T * COLS) / 2), oy = Math.round((H - T * ROWS) / 2 + T * (.2 + extra / 2));
  return {W, H, T, lift, ox, oy, P:T * 1.12};
}
export const middle = (v, x, y) => ({x:v.ox + (x + .5) * v.T, y:v.oy + (y + .5) * v.T});
// Where a character's feet go on a square: a little below the middle, so the tilt reads.
export const feet = (v, x, y) => ({x:v.ox + (x + .5) * v.T, y:v.oy + (y + .62) * v.T});
export function cellAt(v, sx, sy) {
  const x = Math.floor((sx - v.ox) / v.T), y = Math.floor((sy - v.oy) / v.T);
  return x < 0 || y < 0 || x >= COLS || y >= ROWS ? null : {x, y};
}

// ---------- The still floor (painted once per room and size) ----------
const STONE = ['#a39079', '#a9977f', '#9d8a74', '#ae9b82'];
function floorTile(c, v, x, y, seed) {
  const {T} = v, px = v.ox + x * T, py = v.oy + y * T, k = wave(seed + x * 3.1 + y * 7.7);
  const tile = art[k > .88 ? 'floor-3' : k > .5 ? 'floor-2' : 'floor-1'];
  if (tile) {
    c.drawImage(tile, px, py, T, T);
    return;
  }
  c.fillStyle = STONE[Math.floor(k * 4) % 4]; c.fillRect(px, py, T, T);
  // Four flagstones to a square, with worn edges.
  const h = T / 2;
  for (let i = 0; i < 4; i++) {
    const sx = px + (i % 2) * h, sy = py + Math.floor(i / 2) * h, j = wave(seed * 1.3 + x * 5 + y * 11 + i * 2.7);
    rr(c, sx + T * .03, sy + T * .03, h - T * .06, h - T * .06, T * .06);
    c.fillStyle = j > .5 ? '#a3968466' : '#7f736544'; c.fill();
    c.strokeStyle = '#00000022'; c.lineWidth = Math.max(1, T * .02); c.stroke();
  }
  c.strokeStyle = '#5d5248'; c.lineWidth = Math.max(1, T * .025); c.strokeRect(px + .5, py + .5, T - 1, T - 1);
  if (k > .82) {c.beginPath(); c.moveTo(px + T * .2, py + T * .3); c.lineTo(px + T * .35, py + T * .42); c.lineTo(px + T * .3, py + T * .6); c.strokeStyle = '#5d524888'; c.stroke();}
}
function pitTile(c, v, x, y) {
  const {T} = v, px = v.ox + x * T, py = v.oy + y * T;
  if (art.pit) {c.drawImage(art.pit, px, py, T, T); return;}
  c.fillStyle = '#5a4e44'; c.fillRect(px, py, T, T);
  const g = c.createLinearGradient(0, py + T * .08, 0, py + T * .92);
  g.addColorStop(0, '#0b0710'); g.addColorStop(1, '#2a2030');
  rr(c, px + T * .08, py + T * .08, T * .84, T * .84, T * .14); c.fillStyle = g; c.fill();
  // The far wall of the hole catches a little light.
  c.save(); rr(c, px + T * .08, py + T * .08, T * .84, T * .84, T * .14); c.clip();
  c.fillStyle = '#4a3d36'; c.fillRect(px, py + T * .08, T, T * .2);
  c.strokeStyle = '#33292455'; c.lineWidth = Math.max(1, T * .02);
  for (let i = 1; i < 4; i++) {c.beginPath(); c.moveTo(px + T * i * .25, py + T * .08); c.lineTo(px + T * i * .25, py + T * .28); c.stroke();}
  c.restore();
  ink(c, Math.max(1.5, T * .035)); rr(c, px + T * .08, py + T * .08, T * .84, T * .84, T * .14); c.stroke();
}
const isWall = (lay, x, y) => x < 0 || y < 0 || x >= COLS || y >= ROWS || lay.tiles[y][x] === '#';
function wallTile(c, v, lay, x, y, seed) {
  const {T, lift} = v, px = v.ox + x * T, py = v.oy + y * T - lift;
  const below = y + 1 < ROWS && isWall(lay, x, y + 1);
  // Mix both coordinates so the same moss patch doesn't line up in columns.
  const moss = wave(31 * wave(seed * .43 + x * 7.67 + y * 2.41) + x * 11 + y) > .987;
  // Without the plain stones the mossy ones would stand out as odd patches, so then draw every wall by hand.
  const top = art['wall-top'] && ((moss && art['wall-top-moss']) || art['wall-top']);
  if (top && (below || art['wall-face'])) {
    if (moss && (x + y) % 2) {
      c.save(); c.translate(px + T, py); c.scale(-1, 1);
      c.drawImage(top, 0, 0, T, T); c.restore();
    } else c.drawImage(top, px, py, T, T);
    if (!below) {
      c.drawImage(art['wall-face'], px, py + T, T, lift);
      c.fillStyle = '#b7aadd'; c.fillRect(px, py + T - 2, T, 2);
      c.fillStyle = '#170e27'; c.fillRect(px, py + T + lift - 2, T, 2);
    }
    // Highlight the walkable boundary, never the joins within a wall.
    const rim = Math.max(1, Math.round(.035 * T));
    c.fillStyle = '#b7aadd';
    if (!isWall(lay, x, y - 1)) c.fillRect(px, py, T, rim);
    if (!isWall(lay, x - 1, y)) c.fillRect(px, py, rim, T);
    c.fillStyle = '#221832';
    if (!isWall(lay, x + 1, y)) c.fillRect(px + T - rim, py, rim, T);
    return;
  }
  // The top of the wall: big cut stones, in courses.
  c.fillStyle = '#5c536f'; c.fillRect(px, py, T, T + (below ? lift : 0));
  c.strokeStyle = '#4a4259'; c.lineWidth = Math.max(1, T * .025);
  for (let r = 0; r < 2; r++) {
    const ry = py + r * T / 2;
    c.beginPath(); c.moveTo(px, ry); c.lineTo(px + T, ry); c.stroke();
    const off = (r + x) % 2 ? T * .5 : T * .25;
    c.beginPath(); c.moveTo(px + off, ry); c.lineTo(px + off, ry + T / 2); c.stroke();
    if (off < T * .5) {c.beginPath(); c.moveTo(px + off + T * .5, ry); c.lineTo(px + off + T * .5, ry + T / 2); c.stroke();}
  }
  if (wave(seed + x * 2.3 + y * 4.1) > .72) {c.fillStyle = '#5f8a4a88'; ell(c, px + T * (.3 + wave(x + y) * .4), py + T * .7, T * .16, T * .07); c.fill();}
  // Light on the edges that face open floor.
  c.lineWidth = Math.max(1.5, T * .045); c.strokeStyle = '#9d93ad';
  if (!isWall(lay, x, y - 1)) {c.beginPath(); c.moveTo(px, py + 1); c.lineTo(px + T, py + 1); c.stroke();}
  c.strokeStyle = '#4a4258';
  if (!isWall(lay, x - 1, y)) {c.beginPath(); c.moveTo(px + 1, py); c.lineTo(px + 1, py + T); c.stroke();}
  if (!isWall(lay, x + 1, y)) {c.beginPath(); c.moveTo(px + T - 1, py); c.lineTo(px + T - 1, py + T); c.stroke();}
  // The wall's face, seen where open floor lies in front of it.
  if (!below) {
    const fy = py + T;
    c.fillStyle = '#3f374c'; c.fillRect(px, fy, T, lift);
    c.strokeStyle = '#2c2638'; c.lineWidth = Math.max(1, T * .02);
    c.beginPath(); c.moveTo(px, fy + lift / 2); c.lineTo(px + T, fy + lift / 2); c.stroke();
    for (let i = 0; i < 3; i++) {const bx = px + T * (i * .34 + ((x % 2) ? .17 : 0)); c.beginPath(); c.moveTo(bx, fy + (i % 2 ? 0 : lift / 2)); c.lineTo(bx, fy + (i % 2 ? lift / 2 : lift)); c.stroke();}
    c.fillStyle = '#00000033'; c.fillRect(px, fy + lift - 2, T, 2);
  }
}
// Squares that get a torch: wall faces above open floor, spread out.
export function torchesOf(lay, seed = 0) {
  const out = [];
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    if (!isWall(lay, x, y) || isWall(lay, x, y + 1)) continue;
    if (out.some(p => Math.abs(p.x - x) + Math.abs(p.y - y) < 3)) continue;
    if (wave(seed + x * 1.9 + y * 6.3) > .45) out.push({x, y});
  }
  return out;
}
// Paints the floor, pits and walls to an offscreen canvas.
export function paintRoom(v, lay, seed, scale = 1) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(v.W * scale); canvas.height = Math.round(v.H * scale);
  const c = canvas.getContext('2d');
  c.scale(scale, scale);
  const g = c.createRadialGradient(v.W / 2, v.H / 2, 10, v.W / 2, v.H / 2, Math.max(v.W, v.H) * .7);
  g.addColorStop(0, '#2c2440'); g.addColorStop(1, '#120d1c');
  c.fillStyle = g; c.fillRect(0, 0, v.W, v.H);
  if (art.backdrop) cover(c, art.backdrop, v.W, v.H);
  // A border of wall all round the board, so the room sits inside the castle.
  const {T, ox, oy} = v;
  c.fillStyle = '#00000055'; rr(c, ox - T * .22, oy - T * .3, COLS * T + T * .44, ROWS * T + T * .52, T * .16); c.fill();
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const t = lay.tiles[y][x];
    if (t === 'o') pitTile(c, v, x, y);
    else if (t !== '#') floorTile(c, v, x, y, seed);
  }
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    if (lay.tiles[y][x] === '#') continue;
    const px = ox + x * T, py = oy + y * T;
    if (isWall(lay, x, y - 1)) {const g = c.createLinearGradient(0, py, 0, py + T * .32); g.addColorStop(0, '#1a102866'); g.addColorStop(1, '#1a102800'); c.fillStyle = g; c.fillRect(px, py, T, T * .32);}
    if (isWall(lay, x - 1, y)) {const g = c.createLinearGradient(px, 0, px + T * .22, 0); g.addColorStop(0, '#1a102855'); g.addColorStop(1, '#1a102800'); c.fillStyle = g; c.fillRect(px, py, T * .22, T);}
  }
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (lay.tiles[y][x] === '#') wallTile(c, v, lay, x, y, seed);
  ink(c, Math.max(2, T * .05)); rr(c, ox - 1, oy - v.lift - 1, COLS * T + 2, ROWS * T + v.lift + 2, T * .08); c.stroke();
  return canvas;
}
export function dropRoom(canvas) {if (canvas) {canvas.width = 0; canvas.height = 0;}}

// ---------- Things that move ----------
function torch(c, v, p, t, quiet) {
  const {T, lift} = v, x = v.ox + (p.x + .5) * T, y = v.oy + (p.y + 1) * T - lift * .55;
  if (art.torch) {
    // Flicker above the iron socket, keeping the bracket bolted to the wall.
    const img = art.torch, w = T * .25, h = T * .645, fh = h * .49, cy = y - T * .19;
    const beat = quiet ? 0 : Math.sin(t*13+p.x*3)*.1 + Math.sin(t*7.3+p.y)*.07;
    const halo = c.createRadialGradient(x,cy,0,x,cy,T*(.77+beat));
    halo.addColorStop(0,'#fff5a5ea'); halo.addColorStop(.26,'#ffac4b87'); halo.addColorStop(1,'#ff852400');
    c.fillStyle = halo; c.fillRect(x-T,cy-T,2*T,2*T);
    c.drawImage(img,0,94,128,98,x-w/2,cy,w,h-fh);
    c.drawImage(img,0,0,128,95,x-w/2,cy-fh*(1+beat),w,fh*(1+beat)+.5);
    return;
  }
  c.fillStyle = '#2a2030'; c.fillRect(x - T * .03, y - T * .02, T * .06, T * .12);
  const f = 1 + Math.sin(t * 13 + p.x * 3) * .12 + Math.sin(t * 7.3 + p.y) * .08;
  const glow = c.createRadialGradient(x, y - T * .06, 1, x, y - T * .06, T * .5);
  glow.addColorStop(0, '#ffb54a55'); glow.addColorStop(1, '#ffb54a00');
  c.fillStyle = glow; ell(c, x, y - T * .06, T * .5, T * .4); c.fill();
  c.fillStyle = '#ff8a2a'; ell(c, x, y - T * .08 * f, T * .05, T * .09 * f); c.fill();
  c.fillStyle = '#ffe38a'; ell(c, x, y - T * .05 * f, T * .025, T * .05 * f); c.fill();
}
// A wooden door. `open` runs from 0 (shut) to 1 (swung back against the wall).
function door(c, v, x, y, open, flash) {
  const {T, lift} = v, px = v.ox + x * T, py = v.oy + y * T - lift;
  if (art['door-closed'] && art['door-open']) {
    const angle = open * Math.PI / 2, h = T + lift;
    const w = T * (.14 + .86 * Math.cos(angle));
    c.save(); c.translate(px, py);
    c.fillStyle = '#27182966'; ell(c, w * .51, h - .02*T, w * .52, .08*T); c.fill();
    c.drawImage(art['door-open'], 0, 0, T, h);
    if (open < 1) {
      // The free edge swings away. Both hinge ends stay fixed during the turn.
      c.transform(1, -Math.sin(2*angle)*.15, 0, 1, 0, 0);
      c.globalAlpha = Math.min(1, (1 - open) * 6);
      c.drawImage(art['door-closed'], 0, 0, w, h);
    }
    c.restore();
    return;
  }
  if (open >= 1) {
    c.fillStyle = '#6b4526'; c.fillRect(px + T * .02, py + lift, T * .1, T);
    ink(c, Math.max(1, T * .025)); c.strokeRect(px + T * .02, py + lift, T * .1, T);
    return;
  }
  const w = T * (1 - open * .88);
  c.save();
  c.fillStyle = '#3b2a1c'; c.fillRect(px, py + T, T, lift);
  rr(c, px, py, w, T + lift, T * .06);
  const g = c.createLinearGradient(px, 0, px + w, 0);
  g.addColorStop(0, '#9a6636'); g.addColorStop(1, '#7a4c28');
  c.fillStyle = g; c.fill(); ink(c, Math.max(1.5, T * .035)); c.stroke();
  c.strokeStyle = '#5a361a'; c.lineWidth = Math.max(1, T * .02);
  for (let i = 1; i < 4; i++) {c.beginPath(); c.moveTo(px + w * i / 4, py + T * .05); c.lineTo(px + w * i / 4, py + T + lift - T * .05); c.stroke();}
  c.fillStyle = '#4a4458';
  c.fillRect(px, py + T * .22, w, T * .08); c.fillRect(px, py + T * .78, w, T * .08);
  if (w > T * .4) {c.strokeStyle = '#d9b75a'; c.lineWidth = Math.max(1.5, T * .03); ell(c, px + w * .72, py + T * .55, T * .07, T * .07); c.stroke();}
  if (flash) {c.globalAlpha = flash; c.fillStyle = '#fff6c4'; rr(c, px, py, w, T + lift, T * .06); c.fill();}
  c.restore();
}
// Hearts over a monster that needs more than one swing.
function hearts(c, x, y, left, size) {
  for (let i = 0; i < left; i++) {
    const hx = x + (i - (left - 1) / 2) * size * 1.15;
    c.beginPath();
    c.moveTo(hx, y + size * .35);
    c.bezierCurveTo(hx - size * .6, y - size * .05, hx - size * .3, y - size * .55, hx, y - size * .2);
    c.bezierCurveTo(hx + size * .3, y - size * .55, hx + size * .6, y - size * .05, hx, y + size * .35);
    c.fillStyle = '#ff5d6c'; c.fill(); ink(c, Math.max(1, size * .14)); c.stroke();
  }
}
// When the lamb leaves the cage (seconds after Leo frees it) and how long its hop takes.
const LAMB_WAIT = .5, LAMB_HOP = .4;
// Where the freed lamb stands: towards an open floor square, beside Leo if it can.
function lambSide(lay, look, g) {
  const open = (x, y) => {
    const ch = lay.tiles[y]?.[x];
    return ch !== undefined && !'#oD'.includes(ch) && !lay.monsters.some((m, i) => m.x === x && m.y === y && (look.monsters[i]?.alpha ?? 1) > 0);
  };
  const face = look.leo.face < 0 ? -1 : 1;
  for (const sx of [face, -face]) if (open(g.x + sx, g.y)) return {dx:sx * .78, dy:.06};
  // Above or below, it goes a whole square, or Leo would hide it.
  if (open(g.x, g.y + 1)) return {dx:face * .3, dy:.8};
  if (open(g.x, g.y - 1)) return {dx:face * .3, dy:-1};
  return {dx:face * .7, dy:.06};
}
// The gold arrow on the square in front of Leo: where his next step will take him.
function arrow(c, v, x, y, angle, alpha, t) {
  const {T} = v, p = middle(v, x, y);
  const r = T * (.86 + Math.sin(t * 5) * .04 + Math.max(0, -Math.sin(angle)) * .33);
  c.save(); c.globalAlpha = alpha * .92;
  c.translate(p.x + Math.cos(angle) * r, p.y - T * .025 + Math.sin(angle) * r); c.rotate(angle);
  c.shadowColor = '#ffd044'; c.shadowBlur = T * .2;
  c.beginPath(); c.moveTo(T * .2, 0); c.lineTo(-T * .1, -T * .18); c.lineTo(-T * .03, 0); c.lineTo(-T * .1, T * .18); c.closePath();
  c.fillStyle = '#ffd044'; c.fill(); c.shadowBlur = 0; ink(c, Math.max(1.5, T * .035)); c.stroke();
  c.restore();
}
function trailDots(c, v, trail) {
  c.fillStyle = '#ffdc57'; c.strokeStyle = '#895322'; c.lineWidth = Math.max(1, v.T*.016);
  for (const [x, y] of trail) {const p = middle(v, x, y); ell(c, p.x, p.y + v.T * .05, v.T * .085, v.T * .059); c.fill(); c.stroke();}
}
// A red ring on the square that stopped Leo.
function failMark(c, v, at, t) {
  const p = middle(v, at[0], at[1]), r = v.T * (.36 + Math.sin(t * 8) * .03);
  c.save(); c.strokeStyle = '#ff5d6c'; c.lineWidth = Math.max(2, v.T * .06); c.shadowColor = '#ff5d6c'; c.shadowBlur = 10;
  c.setLineDash([v.T * .1, v.T * .07]); ell(c, p.x, p.y + v.T * .08, r, r * .8); c.stroke(); c.restore();
}

// Use the same normalized action clock at every speed and in single-card mode.
export function heroPose(leo, t, quiet = false) {
  const {order, k = 0, face, angle, fail} = leo;
  const pose = {rank:3, shield:true, time:t, k, face, quiet, airborne:leo.hop > 0};
  if (order === 'swing') {
    pose.move = 'attack';
    pose.target = Math.sin(angle) * 1.05;
  } else if (fail) pose.move = 'hurt';
  else if (order === 'step') Object.assign(pose, runCycle(leo.distance ?? k, 1, 1));
  else if (order === 'jump' || order === 'open' || order === 'cheer') pose.move = order;
  return pose;
}

function freedLamb(c, x, y, T, arc, t, quiet, face) {
  const hop = quiet ? 0 : arc + Math.abs(Math.sin(t * 8)) * T * .09;
  c.fillStyle = '#180e3044'; ell(c, x, y, T*.25-hop*.16, T*.06); c.fill();
  drawLamb(c, 'cheer', x, y - hop, T * .72, {t, quiet, lift:hop, face:-(face || 1)});
}

// Draws the whole room. `look` is what the game shows right now: Leo's place (squares, may be between them), facing
// angle and pose, the monsters' health and poses, open doors, the cage, the run's trail and any failure mark.
export function drawRoom(c, v, lay, look, layer, torches, t) {
  if (layer) c.drawImage(layer, 0, 0, v.W, v.H);
  if (look.quiet) t = 0;
  for (const p of torches) torch(c, v, p, t, look.quiet);
  if (look.trail?.length) trailDots(c, v, look.trail);
  // The arrow lies on the floor, under anything standing there, except when Leo faces up: then his head would hide it.
  const L = look.leo, up = Math.sin(L.angle) < -.5;
  if (look.fail && up) failMark(c, v, look.fail, t);
  if (look.arrow !== 0 && !up) arrow(c, v, L.x, L.y, L.angle, look.arrow ?? 1, t);
  // Things are drawn back to front, row by row, so nearer ones overlap farther ones.
  const items = [];
  lay.monsters.forEach((m, i) => {
    const s = look.monsters[i];
    if (s.alpha <= 0) return;
    items.push({y:m.y + (s.dy || 0), draw:() => {
      const f = feet(v, m.x, m.y), P = v.P;
      const id = i + 1;
      drawOccupant(c, {P, spots:{[id]:{x:f.x + (s.dx || 0) * v.T, y:f.y + (s.dy || 0) * v.T + P * .05}}}, {id, kind:'monster', monster:m.kind}, t,
        {spritePath:guards[m.kind], quiet:look.quiet, mirror:look.leo.x > m.x + .2, alpha:s.alpha, flash:s.flash || 0, scale:s.scale || 1});
      if (s.hp > 1 || (m.hp > 1 && s.hp > 0)) {
        const above = m.kind === 'yeti' ? 1.24 : 1.05;
        hearts(c, f.x + (s.dx || 0) * v.T, f.y - v.T * above, s.hp, Math.max(6, v.T * .14));
      }
    }});
  });
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (lay.tiles[y][x] === 'D') {
    const k = look.doors?.[x+','+y] ?? 0;
    items.push({y:y - .01, draw:() => door(c, v, x, y, k, look.doorFlash?.[x+','+y] || 0)});
  }
  if (lay.goal) {
    const g = lay.goal, f = feet(v, g.x, g.y), T = v.T;
    // Castle Climb draws the cage a set distance from its spot; work back from that so the cage stands on its square.
    const Q = v.P * 1.35, off = cageSpot({P:Q, spots:{c:{x:0, y:0}}, boss:'c'});
    const cageAt = (x, y, open, cheer) => drawCage(c, {P:Q, spots:{c:{x:x - off.x, y:y - off.y}}, boss:'c'}, t, open, cheer);
    // Once the bars are gone, the lamb hops off Leo's square to stand beside him, then cheers.
    const out = look.freed ? Math.min(1, Math.max(0, (look.freed - LAMB_WAIT) / LAMB_HOP)) : 0;
    if (out <= 0) items.push({y:g.y, draw:() => cageAt(f.x, f.y, look.cage || 0, false)});
    else {
      const side = lambSide(lay, look, g), e = out * out * (3 - 2 * out), arc = Math.sin(out * Math.PI) * T * .42;
      const x = f.x + side.dx * T * e, y = f.y + side.dy * T * e;
      items.push({y:g.y + side.dy * e + .1, draw:() => painting('keys/lamb-stand.png')
        ? freedLamb(c, x, y, T, arc, look.freed, look.quiet, Math.sign(side.dx))
        : cageAt(x, y - arc, 1, out >= 1)});
    }
  }
  items.push({y:L.y + .02, draw:() => {
    const f = feet(v, L.x, L.y);
    if (!look.hideRing) drawRing(c, {P:v.P * .78}, f.x, f.y, t, .7);
    const pose = heroPose(L, t, look.quiet);
    const y = f.y - (L.hop || 0) * v.T;
    c.save(); c.translate(f.x, y);
    const squash = look.quiet ? 0 : L.squash || 0;
    c.scale(1 - squash, 1 + squash * .35);
    if (!drawHero(c, 0, 0, v.P * 1.07, {...pose, flash:L.flash, tint:L.tint})) {
      drawLeo(c, {P:v.P}, 0, 0, {face:L.face, flash:L.flash || 0, tint:L.tint});
    }
    c.restore();
  }});
  items.sort((a, b) => a.y - b.y);
  for (const it of items) it.draw();
  if (look.arrow !== 0 && up && !look.fail) arrow(c, v, L.x, L.y, L.angle, look.arrow ?? 1, t);
  if (look.fail && !up) failMark(c, v, look.fail, t);
}
export const facingAngle = dir => [0, Math.PI / 2, Math.PI, -Math.PI / 2][dir];
export {DIRS};
