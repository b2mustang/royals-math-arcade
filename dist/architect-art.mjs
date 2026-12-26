// Royal Architect artwork, all drawn on canvas in screen pixels: the village plot seen from above with its trees,
// pens, market floors and gardens, and the night field beyond the castle wall with the ballista and its protractor.
// The night's monsters and Leo come from Castle Climb, so they look the same in both games.
import {drawOccupant, drawLeo, drawEffects, preload as preloadClimb} from './climb-art.mjs';
import {loadPainting} from './painted-art.mjs';
import {drawTally, loadCompanions} from './companions.mjs';
import {drawHero, loadKnight} from './climb-hero.mjs';
import {prepareSprites} from './climb-sprites.mjs';
import {CHAPTERS, COLS, ROWS, kindOf} from './architect-engine.mjs';
export {drawEffects};

// Keep stable room identities for Castle Climb's sprite cache throughout the night.
const monsters = new Map(CHAPTERS.flatMap(chapter => chapter.monsters)
  .map(monster => [monster, {id:1, kind:'monster', monster}]));
const art = new Map();
const dayFiles = [
  'grass.jpg', 'meadow.jpg', 'path.jpg', 'tree.png', 'rock.png',
  'fence.png', 'wall.png', 'wall-post.png',
  'tile-bakery.jpg', 'tile-fish.jpg', 'tile-cloth.jpg', 'tile-fruit.jpg', 'tile-pottery.jpg',
  'tile-sand.jpg', 'tile-flowers.jpg', 'tile-pen.jpg',
  'sheep.png', 'goat.png', 'pig.png', 'goose.png', 'pony.png',
  'ware-bread.png', 'ware-fish.png', 'ware-cloth.png', 'ware-apples.png', 'ware-pots.png',
  'fountain.png'
];
export async function preload() {
  prepareSprites({rooms:monsters.values()});
  const field = !art.has('field') && loadPainting('architect/night/field.jpg').then(image => {
    if (image) art.set('field', image);
  });
  await Promise.all([preloadClimb(), loadKnight(), loadCompanions(), field, ...dayFiles.map(async file => {
    const key = file.split('.')[0];
    if (art.has(key)) return;
    const image = await loadPainting('architect/day/' + file);
    if (image) art.set(key, image);
  })]);
}
function sprite(c, key, x, y, size) {
  const image = art.get(key);
  if (!image) return false;
  c.drawImage(image, x - size / 2, y - size / 2, size, size);
  return true;
}

// Work in local tile coordinates so the pattern stays aligned to the plot when it turns.
function texture(c, image, x, y, w, h, step) {
  c.save();
  c.translate(x, y);
  const scale = step / image.naturalWidth;
  c.scale(scale, scale);
  c.fillStyle = c.createPattern(image, 'repeat');
  c.fillRect(0, 0, w / scale, h / scale);
  c.restore();
}

const calm = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : {matches:false};
const INK = '#1c1630';
const FONT = '"Barlow Condensed", Impact, "Arial Narrow", sans-serif';
const wave = n => Math.sin(n * 37.31 + 18) * .5 + .5;
function rr(c, x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function ell(c, x, y, rx, ry, rot = 0) {c.beginPath(); c.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), rot, 0, Math.PI * 2);}
function ink(c, w) {c.strokeStyle = INK; c.lineWidth = w; c.lineJoin = 'round'; c.lineCap = 'round';}
function paint(c, fill, w) {c.fillStyle = fill; c.fill(); if (w) {ink(c, w); c.stroke();}}
function label(c, text, x, y, size, fill = '#fff', stroke = INK) {
  c.font = 'italic 900 '+size+'px '+FONT; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineWidth = Math.max(2, size * .22); c.strokeStyle = stroke; c.lineJoin = 'round'; c.strokeText(text, x, y);
  c.fillStyle = fill; c.fillText(text, x, y);
}
// A rounded number tag, like Castle Climb's badges.
export function tag(c, text, x, y, size, fill = '#ffd044', color = INK) {
  c.save();
  c.font = 'italic 900 '+size+'px '+FONT;
  const w = Math.max(size * 1.15, c.measureText(text).width + size * .62), h = size * 1.1;
  rr(c, x - w / 2, y - h / 2, w, h, h * .32); paint(c, fill, Math.max(1.5, size * .1));
  c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, x, y + size * .04);
  c.restore();
}

// ---------- The plot ----------
// The plot is COLS × ROWS squares. On a tall screen it is drawn turned on its side (`turned`), so the same plot fills
// a phone held upright. `margin` leaves room round the edge for side-length tags.
export function plotView(W, H) {
  const turned = H > W * 1.05, cols = turned ? ROWS : COLS, rows = turned ? COLS : ROWS;
  const margin = Math.min(H, W) < 300 ? 17 : Math.max(26, Math.min(W, H) * .07);
  const cell = Math.floor(Math.min((W - margin * 2) / cols, (H - margin * 2) / rows));
  const ox = Math.round((W - cell * cols) / 2), oy = Math.round((H - cell * rows) / 2);
  return {W, H, turned, cols, rows, cell, ox, oy};
}
// A rectangle of plot squares on screen. Turned plots swap across and down.
export function screenRect(v, b) {
  return v.turned ? {x:v.ox + b.y * v.cell, y:v.oy + b.x * v.cell, w:b.h * v.cell, h:b.w * v.cell}
    : {x:v.ox + b.x * v.cell, y:v.oy + b.y * v.cell, w:b.w * v.cell, h:b.h * v.cell};
}
// The plot square under a screen point, or null off the plot.
export function cellAt(v, sx, sy) {
  const col = Math.floor((sx - v.ox) / v.cell), row = Math.floor((sy - v.oy) / v.cell);
  if (col < 0 || row < 0 || col >= v.cols || row >= v.rows) return null;
  return v.turned ? {x:row, y:col} : {x:col, y:row};
}
// The plot rectangle spanned by two squares (in either order).
export const spanOf = (a, b) => ({x:Math.min(a.x, b.x), y:Math.min(a.y, b.y), w:Math.abs(a.x - b.x) + 1, h:Math.abs(a.y - b.y) + 1});
// How a plot rectangle reads on screen: across × down.
export const shown = (v, b) => v.turned ? {across:b.h, down:b.w} : {across:b.w, down:b.h};

export function drawGround(c, v, t) {
  const {W, H, cell, ox, oy, cols, rows} = v;
  // A meadow round the plot, a dirt path along its edge and mown stripes inside.
  if (art.has('meadow')) texture(c, art.get('meadow'), 0, 0, W, H, cell * 4.5);
  else {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#4f8a3c'); g.addColorStop(1, '#3c7232');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = '#6aa64a';
    for (let i = 0; i < 90; i++) {
      const x = wave(i * 1.7) * W, y = wave(i * 2.9 + 4) * H;
      if (x > ox - 8 && x < ox + cols * cell + 8 && y > oy - 8 && y < oy + rows * cell + 8) continue;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x - 3, y - 7); c.moveTo(x, y); c.lineTo(x + 3, y - 6);
      c.strokeStyle = '#6aa64a'; c.lineWidth = 1.6; c.stroke();
    }
  }
  const path = cell * .26;
  rr(c, ox - path, oy - path, cols * cell + path * 2, rows * cell + path * 2, path * 1.2); paint(c, '#c9a46a', 2.5);
  if (art.has('path')) {
    c.save(); c.clip();
    c.translate(ox, oy);
    for (const length of [cols, rows, cols, rows]) {
      texture(c, art.get('path'), -path, -path, length * cell + path * 2, path + 1, path * 4);
      c.translate(length * cell, 0); c.rotate(Math.PI / 2);
    }
    c.restore(); ink(c, 2.5); c.stroke();
  } else {
    c.fillStyle = '#b48d55';
    for (let i = 0; i < 40; i++) {
      const k = wave(i * 3.1), side = i % 4, along = wave(i * 5.3);
      const x = side === 0 ? ox + along * cols * cell : side === 1 ? ox + cols * cell + path * .5 : side === 2 ? ox + along * cols * cell : ox - path * .5;
      const y = side === 0 ? oy - path * .5 : side === 1 ? oy + along * rows * cell : side === 2 ? oy + rows * cell + path * .5 : oy + along * rows * cell;
      ell(c, x, y, 1.5 + k * 2, 1 + k * 1.5); c.fill();
    }
  }
  if (art.has('grass')) {
    texture(c, art.get('grass'), ox, oy, cols * cell, rows * cell, cell);
    c.fillStyle = '#fff8ae14';
    for (let col = 1; col < cols; col += 2) c.fillRect(ox + col * cell, oy, cell, rows * cell);
  } else {
    for (let col = 0; col < cols; col++) {
      c.fillStyle = col % 2 ? '#8bc65c' : '#83bf55';
      c.fillRect(ox + col * cell, oy, cell, rows * cell);
    }
  }
  c.strokeStyle = '#ffffff50'; c.lineWidth = 1;
  c.beginPath();
  for (let col = 1; col < cols; col++) {c.moveTo(ox + col * cell + .5, oy); c.lineTo(ox + col * cell + .5, oy + rows * cell);}
  for (let row = 1; row < rows; row++) {c.moveTo(ox, oy + row * cell + .5); c.lineTo(ox + cols * cell, oy + row * cell + .5);}
  c.stroke();
  ink(c, 2.5); c.strokeRect(ox, oy, cols * cell, rows * cell);
}
export function drawProp(c, v, p, t) {
  const r = screenRect(v, {x:p.x, y:p.y, w:1, h:1}), x = r.x + r.w / 2, y = r.y + r.h / 2, s = v.cell, lw = Math.max(1.5, s * .045);
  c.fillStyle = '#00000030'; ell(c, x + s * .06, y + s * .1, s * .38, s * .3); c.fill();
  if (p.kind === 'tree') {
    const sway = Math.sin(t * 1.3 + p.x * 1.7 + p.y) * s * .012;
    if (sprite(c, 'tree', x + sway, y, s * .98)) return;
    ell(c, x + sway, y, s * .4, s * .38); paint(c, '#2f7a3a', lw);
    ell(c, x - s * .1 + sway, y - s * .08, s * .24, s * .22); c.fillStyle = '#46994a'; c.fill();
    ell(c, x + s * .1 + sway, y + s * .05, s * .16, s * .14); c.fillStyle = '#3a8a42'; c.fill();
    ell(c, x - s * .15 + sway, y - s * .14, s * .08, s * .06); c.fillStyle = '#7cc66a'; c.fill();
  } else {
    if (sprite(c, 'rock', x, y, s * .9)) return;
    c.beginPath(); c.moveTo(x - s * .34, y + s * .12); c.quadraticCurveTo(x - s * .36, y - s * .22, x - s * .04, y - s * .28);
    c.quadraticCurveTo(x + s * .3, y - s * .3, x + s * .34, y + s * .02); c.quadraticCurveTo(x + s * .32, y + s * .26, x, y + s * .26);
    c.quadraticCurveTo(x - s * .3, y + s * .28, x - s * .34, y + s * .12); paint(c, '#9a98a6', lw);
    ell(c, x - s * .1, y - s * .12, s * .12, s * .07, -.3); c.fillStyle = '#c4c2ce'; c.fill();
  }
}

// What each order looks like once built: the floor inside, the edge round it and what lives there.
const SHOPS = {
  bakery:{tile:['#e8c99a', '#dcb882'], ware:'bread'}, 'fish stall':{tile:['#c9d9e2', '#b6c9d4'], ware:'fish'},
  'cloth stall':{tile:['#e6c3d6', '#d9aec6'], ware:'cloth'}, 'fruit stall':{tile:['#f0d9a8', '#e4c98f'], ware:'apples'},
  'pottery stall':{tile:['#e3b48f', '#d6a07a'], ware:'pots'}
};
export function lookOf(order) {
  switch (order.kind) {
    case 'pen': case 'penSide': return {floor:'grass', edge:'fence', decor:order.animal};
    case 'floor': case 'floorSide': return {floor:'tiles', surface:order.shop.split(' ')[0], tile:SHOPS[order.shop].tile, edge:null, decor:SHOPS[order.shop].ware};
    case 'garden': return {floor:'flowers', edge:'wall', decor:'fountain'};
    case 'paddock': return {floor:'grass', edge:'fence', decor:'pony'};
    default: return {floor:'sand', tile:['#e9d29a', '#dfc486'], edge:'wall', decor:'dummy'};
  }
}
// The unit edges round a screen rectangle, clockwise from the top left: the order the fence goes up in.
export function edgesOf(r, cell) {
  const across = Math.round(r.w / cell), down = Math.round(r.h / cell), out = [];
  for (let i = 0; i < across; i++) out.push({x1:r.x + i * cell, y1:r.y, x2:r.x + (i + 1) * cell, y2:r.y, nx:0, ny:-1});
  for (let i = 0; i < down; i++) out.push({x1:r.x + r.w, y1:r.y + i * cell, x2:r.x + r.w, y2:r.y + (i + 1) * cell, nx:1, ny:0});
  for (let i = across - 1; i >= 0; i--) out.push({x1:r.x + (i + 1) * cell, y1:r.y + r.h, x2:r.x + i * cell, y2:r.y + r.h, nx:0, ny:1});
  for (let i = down - 1; i >= 0; i--) out.push({x1:r.x, y1:r.y + (i + 1) * cell, x2:r.x, y2:r.y + i * cell, nx:-1, ny:0});
  return out;
}
// The tiles of a screen rectangle, row by row: the order they are laid in.
export function tilesOf(r, cell) {
  const out = [], across = Math.round(r.w / cell), down = Math.round(r.h / cell);
  for (let j = 0; j < down; j++) for (let i = 0; i < across; i++) out.push({x:r.x + i * cell, y:r.y + j * cell});
  return out;
}
function sheep(c, x, y, s, t, k) {
  const lw = Math.max(1.2, s * .05), bob = Math.sin(t * 3 + k * 2) * s * .02;
  ell(c, x, y + bob, s * .3, s * .24); paint(c, '#fbf8ef', lw);
  for (const [dx, dy] of [[-.18, -.12], [.18, -.12], [-.2, .12], [.2, .12], [0, -.2]]) {ell(c, x + dx * s, y + dy * s + bob, s * .1, s * .09); c.fillStyle = '#fbf8ef'; c.fill();}
  ell(c, x + s * .27, y - s * .02 + bob, s * .12, s * .1); paint(c, '#2c2833', lw * .8);
  c.fillStyle = '#fff'; ell(c, x + s * .31, y - s * .05 + bob, s * .025, s * .025); c.fill();
}
function goat(c, x, y, s, t, k) {
  const lw = Math.max(1.2, s * .05), bob = Math.sin(t * 3 + k * 2) * s * .02;
  ell(c, x, y + bob, s * .28, s * .17); paint(c, '#e9e2d6', lw);
  ell(c, x + s * .27, y - s * .04 + bob, s * .11, s * .09); paint(c, '#e9e2d6', lw * .8);
  ink(c, lw); c.beginPath(); c.moveTo(x + s * .25, y - s * .12 + bob); c.quadraticCurveTo(x + s * .2, y - s * .24 + bob, x + s * .1, y - s * .22 + bob); c.stroke();
  c.fillStyle = INK; ell(c, x + s * .3, y - s * .06 + bob, s * .02, s * .02); c.fill();
  c.fillStyle = '#b9ad98'; ell(c, x - s * .05, y + bob, s * .1, s * .07); c.fill();
}
function pig(c, x, y, s, t, k) {
  const lw = Math.max(1.2, s * .05), bob = Math.sin(t * 3 + k * 2) * s * .02;
  ell(c, x, y + bob, s * .29, s * .2); paint(c, '#f4a9b8', lw);
  ell(c, x + s * .29, y + bob, s * .08, s * .07); paint(c, '#e88aa0', lw * .7);
  c.fillStyle = INK; ell(c, x + s * .2, y - s * .08 + bob, s * .022, s * .022); c.fill();
  ink(c, lw * .8); c.beginPath(); c.arc(x - s * .32, y + bob, s * .05, 0, Math.PI * 1.5); c.stroke();
}
function goose(c, x, y, s, t, k) {
  const lw = Math.max(1.2, s * .05), bob = Math.sin(t * 4 + k * 2) * s * .02;
  ell(c, x, y + bob, s * .22, s * .15); paint(c, '#ffffff', lw);
  ell(c, x + s * .2, y - s * .1 + bob, s * .08, s * .07); paint(c, '#ffffff', lw * .8);
  c.beginPath(); c.moveTo(x + s * .27, y - s * .12 + bob); c.lineTo(x + s * .38, y - s * .09 + bob); c.lineTo(x + s * .27, y - s * .06 + bob); paint(c, '#ff9f2e', lw * .6);
}
function pony(c, x, y, s, t) {
  // A pony seen from the side, its head up and its tail swishing. `s` is about its length.
  const lw = Math.max(1.4, s * .035), swish = Math.sin(t * 2.4) * s * .05, nod = Math.sin(t * 1.7) * s * .015;
  const coat = '#b5773f', dark = '#5a3418';
  for (const [dx, back] of [[-.27, 1], [.2, 1], [-.2, 0], [.27, 0]]) {
    rr(c, x + dx * s - s * .04, y + s * .02, s * .08, s * .3, s * .03); paint(c, back ? '#97602f' : coat, lw);
    rr(c, x + dx * s - s * .05, y + s * .28, s * .1, s * .06, s * .02); paint(c, dark, lw * .7);
  }
  c.beginPath(); c.moveTo(x - s * .38, y - s * .06); c.quadraticCurveTo(x - s * .55 + swish, y + s * .02, x - s * .5 + swish, y + s * .22);
  c.lineWidth = s * .07; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = s * .045; c.strokeStyle = dark; c.stroke();
  ell(c, x, y, s * .4, s * .17); paint(c, coat, lw);
  c.beginPath(); c.moveTo(x + s * .22, y - s * .08); c.lineTo(x + s * .36, y - s * .36 + nod); c.lineTo(x + s * .48, y - s * .3 + nod); c.lineTo(x + s * .38, y + s * .02); c.closePath(); paint(c, coat, lw);
  ell(c, x + s * .5, y - s * .3 + nod, s * .14, s * .08, .45); paint(c, coat, lw);
  c.beginPath(); c.moveTo(x + s * .35, y - s * .44 + nod); c.lineTo(x + s * .39, y - s * .52 + nod); c.lineTo(x + s * .42, y - s * .4 + nod); c.closePath(); paint(c, coat, lw * .7);
  c.beginPath(); c.moveTo(x + s * .38, y - s * .42 + nod); c.quadraticCurveTo(x + s * .24, y - s * .28, x + s * .2, y - s * .08);
  c.lineWidth = s * .06; c.strokeStyle = dark; c.stroke();
  c.fillStyle = INK; ell(c, x + s * .47, y - s * .34 + nod, s * .022, s * .022); c.fill();
  ell(c, x + s * .6, y - s * .26 + nod, s * .015, s * .015); c.fill();
}
const ANIMALS = {sheep, goats:goat, pigs:pig, geese:goose};
const animalFiles = {sheep:'sheep', goats:'goat', pigs:'pig', geese:'goose'};
function ware(c, kind, x, y, s) {
  if (sprite(c, kind === 'fountain' || kind === 'dummy' ? kind : 'ware-' + kind, x, y, s)) return;
  const lw = Math.max(1.2, s * .05);
  if (kind === 'bread') {ell(c, x, y, s * .3, s * .17, -.3); paint(c, '#c98a3e', lw); ink(c, lw * .7); for (let i = -1; i <= 1; i++) {c.beginPath(); c.moveTo(x + i * s * .1 - s * .05, y - s * .08); c.lineTo(x + i * s * .1 + s * .05, y + s * .06); c.stroke();}}
  else if (kind === 'fish') {c.beginPath(); c.ellipse(x - s * .03, y, s * .25, s * .11, 0, 0, Math.PI * 2); paint(c, '#7fb2d4', lw);
    c.beginPath(); c.moveTo(x + s * .2, y); c.lineTo(x + s * .34, y - s * .1); c.lineTo(x + s * .34, y + s * .1); c.closePath(); paint(c, '#5e94bb', lw * .8);
    c.fillStyle = INK; ell(c, x - s * .17, y - s * .02, s * .025, s * .025); c.fill();}
  else if (kind === 'cloth') {for (const [dy, col] of [[-.12, '#c23b55'], [0, '#2f56a0'], [.12, '#3d8f3a']]) {rr(c, x - s * .28, y + dy * s - s * .06, s * .56, s * .12, s * .05); paint(c, col, lw * .8);}}
  else if (kind === 'apples') {rr(c, x - s * .3, y - s * .2, s * .6, s * .4, s * .06); paint(c, '#9c6a3c', lw);
    for (const [dx, dy] of [[-.14, -.06], [0, -.08], [.14, -.06], [-.07, .07], [.07, .07]]) {ell(c, x + dx * s, y + dy * s, s * .075, s * .075); paint(c, '#e2483f', lw * .5);}}
  else if (kind === 'pots') {for (const dx of [-.16, .14]) {ell(c, x + dx * s, y, s * .14, s * .14); paint(c, '#c46a3a', lw); ell(c, x + dx * s, y, s * .06, s * .06); paint(c, '#7a3a1c');}}
  else if (kind === 'fountain') {ell(c, x, y, s * .4, s * .4); paint(c, '#b8b8c8', lw); ell(c, x, y, s * .3, s * .3); paint(c, '#5fb8e8', lw * .7);
    ell(c, x, y, s * .08, s * .08); paint(c, '#dff4ff', lw * .6);}
  else if (kind === 'dummy') {ink(c, lw * 1.6); c.beginPath(); c.moveTo(x - s * .3, y); c.lineTo(x + s * .3, y); c.stroke();
    ell(c, x, y, s * .22, s * .22); paint(c, '#e8d4a0', lw); ell(c, x, y, s * .13, s * .13); paint(c, '#e2483f', lw * .7); ell(c, x, y, s * .05, s * .05); paint(c, '#fff');}
}
const FLOWERS = ['#ff6f91', '#ffd044', '#b07bff', '#ffffff', '#ff9f2e'];
function floorTile(c, look, x, y, s, i, pop) {
  const pad = s * .06, k = pop ? 1 + pop * .25 : 1, cx = x + s / 2, cy = y + s / 2, lw = Math.max(1, s * .035);
  c.save(); c.translate(cx, cy); c.scale(k, k); c.translate(-cx, -cy);
  const tile = art.get('tile-' + (look.surface || look.floor));
  if (tile) {
    // Keep a continuous ink edge around each countable square, even on pale textures.
    const d = s - 2 * pad;
    rr(c, x + pad, y + pad, d, d, s * .1);
    c.save();
    c.clip();
    c.drawImage(tile, x + pad, y + pad, d, d);
    if ((Math.floor(x / s) + Math.floor(y / s)) % 2) {
      c.fillStyle = '#753d3214'; c.fillRect(x, y, s, s);
    }
    if (look.floor === 'sand') {c.lineWidth = s * .12; c.strokeStyle = '#b37942'; c.stroke();}
    c.restore();
    ink(c, lw); c.stroke();
  } else if (look.floor === 'flowers') {
    rr(c, x + pad, y + pad, s - pad * 2, s - pad * 2, s * .14); paint(c, '#5e9a3e', lw);
    for (let j = 0; j < 4; j++) {
      const fx = x + s * (.3 + (j % 2) * .4), fy = y + s * (.3 + Math.floor(j / 2) * .4);
      c.fillStyle = FLOWERS[(i + j) % FLOWERS.length];
      for (let p = 0; p < 5; p++) {const a = p * Math.PI * 2 / 5; ell(c, fx + Math.cos(a) * s * .06, fy + Math.sin(a) * s * .06, s * .05, s * .05); c.fill();}
      c.fillStyle = '#ffe14d'; ell(c, fx, fy, s * .035, s * .035); c.fill();
    }
  } else {
    const [a, b] = look.tile;
    rr(c, x + pad, y + pad, s - pad * 2, s - pad * 2, s * .1); paint(c, (Math.floor(x / s) + Math.floor(y / s)) % 2 ? a : b, lw);
    c.fillStyle = '#ffffff40'; rr(c, x + pad * 2, y + pad * 2, s * .4, s * .12, s * .05); c.fill();
  }
  c.restore();
}
function paintedEdge(c, key, e, s, pop) {
  const image = art.get(key);
  if (!image) return false;
  const post = key === 'wall' && art.get('wall-post');
  c.save();
  c.translate((e.x1 + e.x2) / 2, (e.y1 + e.y2) / 2);
  if (e.x1 === e.x2) c.rotate(Math.PI / 2);
  const size = s * (1 + pop * .3);
  if (key === 'fence') {
    // Keep both rails legible even at phone scale, where each rail is roughly one pixel.
    ink(c, Math.max(2, size * .088));
    for (const side of [-1, 1]) {
      const y = side * size * .085;
      c.beginPath(); c.moveTo(-size / 2, y); c.lineTo(size / 2, y); c.stroke();
    }
  }
  c.drawImage(image, -size / 2, -size / 8, size, size / 4);
  // Center each cap on the grid join so adjacent pieces share a single counting boundary.
  for (const x of [-s / 2, s / 2]) {
    if (post) c.drawImage(post, x - size * .15, -size * .15, size * .3, size * .3);
    else if (key === 'fence') {
      rr(c, x - size * .12, -size * .12, size * .24, size * .24, size * .04);
      paint(c, '#8a5a32', Math.max(1.25, size * .035));
      c.fillStyle = '#e1a561'; c.fillRect(x - size * .075, -size * .075, size * .15, size * .04);
    }
  }
  c.restore();
  return true;
}
function fencePiece(c, e, s, pop) {
  if (paintedEdge(c, 'fence', e, s, pop)) return;
  const lw = Math.max(1.4, s * .05), dx = e.x2 - e.x1, dy = e.y2 - e.y1;
  c.save();
  if (pop) {const mx = (e.x1 + e.x2) / 2, my = (e.y1 + e.y2) / 2; c.translate(mx, my); c.scale(1 + pop * .3, 1 + pop * .3); c.translate(-mx, -my);}
  for (const off of [-.07, .07]) {
    c.beginPath(); c.moveTo(e.x1 + (dy ? off * s : 0), e.y1 + (dx ? off * s : 0)); c.lineTo(e.x2 + (dy ? off * s : 0), e.y2 + (dx ? off * s : 0));
    ink(c, s * .09 + lw); c.stroke(); c.strokeStyle = '#c98a4a'; c.lineWidth = s * .09; c.stroke();
  }
  for (const [x, y] of [[e.x1, e.y1], [e.x2, e.y2]]) {rr(c, x - s * .09, y - s * .09, s * .18, s * .18, s * .04); paint(c, '#8a5a32', lw);}
  c.restore();
}
function wallPiece(c, e, s, pop) {
  if (paintedEdge(c, 'wall', e, s, pop)) return;
  const lw = Math.max(1.4, s * .05), t = s * .2, horiz = e.y1 === e.y2;
  const x = Math.min(e.x1, e.x2) - (horiz ? 0 : t / 2), y = Math.min(e.y1, e.y2) - (horiz ? t / 2 : 0);
  const w = horiz ? Math.abs(e.x2 - e.x1) : t, h = horiz ? t : Math.abs(e.y2 - e.y1);
  c.save();
  if (pop) {const mx = x + w / 2, my = y + h / 2; c.translate(mx, my); c.scale(1 + pop * .3, 1 + pop * .3); c.translate(-mx, -my);}
  rr(c, x - t * .1, y - t * .1, w + t * .2, h + t * .2, t * .25); paint(c, '#a9a6b8', lw);
  c.strokeStyle = '#7d7a8f'; c.lineWidth = Math.max(1, lw * .6);
  c.beginPath(); if (horiz) {c.moveTo(x + w / 2, y - t * .05); c.lineTo(x + w / 2, y + h + t * .05);} else {c.moveTo(x - t * .05, y + h / 2); c.lineTo(x + w + t * .05, y + h / 2);} c.stroke();
  c.restore();
}
// A building. `opts.tiles` and `opts.edges` say how many tiles and edge pieces are down so far (for the counting),
// `opts.numbers` writes each one's count on it, and `opts.done` adds what lives there.
export function drawBuilding(c, v, b, look, t, opts = {}) {
  const r = screenRect(v, b), s = v.cell, lw = Math.max(1.5, s * .05);
  const tiles = tilesOf(r, s), edges = edgesOf(r, s);
  const nt = opts.tiles ?? tiles.length, ne = opts.edges ?? edges.length;
  c.save();
  c.globalAlpha = opts.alpha ?? 1;
  if (opts.shake) c.translate(Math.sin(t * 60) * s * .06 * opts.shake, 0);
  if (look.floor === 'grass' && art.has('tile-pen')) {
    texture(c, art.get('tile-pen'), r.x, r.y, r.w, r.h, s);
  } else if (look.floor === 'grass') {
    rr(c, r.x + 1, r.y + 1, r.w - 2, r.h - 2, s * .08); c.fillStyle = look.decor === 'pony' ? '#9ccf62' : '#a6d46a'; c.fill();
    c.fillStyle = '#d9c26a';
    for (let i = 0; i < tiles.length; i++) if (wave(b.x * 3.1 + b.y * 7.3 + i) > .72) {const p = tiles[i]; ell(c, p.x + s * .5, p.y + s * .55, s * .16, s * .08, .3); c.fill();}
  } else {
    for (let i = 0; i < Math.min(nt, tiles.length); i++) floorTile(c, look, tiles[i].x, tiles[i].y, s, i, opts.popTile === i ? opts.pop : 0);
  }
  if (opts.done) {
    if (ANIMALS[look.decor]) {
      const n = Math.min(3, Math.max(1, Math.floor(tiles.length / 2)));
      const cols = Math.round(r.w / s), rows = Math.round(r.h / s);
      for (let k = 0; k < n; k++) {
        // Choose different cells even in narrow pens. Bob gently out of phase.
        const col = Math.round((cols - 1) * (n === 1 ? .5 : k / (n - 1)));
        const row = cols === 1 ? Math.round((rows - 1) * k / Math.max(1, n - 1))
          : (k + b.x + b.y) % 2 ? 0 : rows - 1;
        const p = tiles[row * cols + col];
        const bob = Math.sin(t * 2.6 + k * 2.4 + b.x) * s * .024;
        const x = p.x + s * .5 + Math.sign(cols - 1 - 2 * col) * s * .09;
        const y = p.y + s * .5 + Math.sign(rows - 1 - 2 * row) * s * .09;
        if (!sprite(c, animalFiles[look.decor], x, y + bob, s * .78)) {
          ANIMALS[look.decor](c, p.x + s * .5, p.y + s * .52, s * .9, t, k);
        }
      }
    } else if (look.decor === 'pony') {
      const size = Math.min(s * 2.2, r.w * .78, r.h * 1.05);
      const bob = Math.sin(t * 2.1) * size * .012;
      if (!sprite(c, 'pony', r.x + r.w / 2, r.y + r.h / 2 + bob, Math.min(size, r.h * .94))) {
        pony(c, r.x + r.w / 2 - size * .06, r.y + r.h / 2 + size * .09, size, t);
      }
    } else ware(c, look.decor, r.x + r.w / 2, r.y + r.h / 2, Math.min(s * 1.3, Math.min(r.w, r.h) * .8));
  }
  if (look.edge) for (let i = 0; i < Math.min(ne, edges.length); i++) (look.edge === 'wall' ? wallPiece : fencePiece)(c, edges[i], s, opts.popEdge === i ? opts.pop : 0);
  else {ink(c, lw); rr(c, r.x, r.y, r.w, r.h, s * .08); c.stroke();}
  if (opts.numbers) {
    const size = Math.max(11, Math.min(26, s * .36));
    if (opts.numbers === 'tiles') for (let i = 0; i < Math.min(nt, tiles.length); i++) label(c, String(i + 1), tiles[i].x + s / 2, tiles[i].y + s / 2, size, '#fff4c2');
    if (opts.numbers === 'edges') for (let i = 0; i < Math.min(ne, edges.length); i++) {
      const e = edges[i];
      tag(c, String(i + 1), (e.x1 + e.x2) / 2 + e.nx * s * .38, (e.y1 + e.y2) / 2 + e.ny * s * .38, size * .82, '#fff4c2');
    }
  }
  c.restore();
}
// The rectangle Leo is marking out: gold when it fits, red over something, with each side's length on it.
export function drawSelection(c, v, b, ok, t, hint = false) {
  const r = screenRect(v, b), s = v.cell, size = Math.max(13, Math.min(24, s * .38));
  c.save();
  c.fillStyle = hint ? '#7fd8ff40' : ok ? '#fff3a060' : '#ff4d5e55'; c.fillRect(r.x, r.y, r.w, r.h);
  c.setLineDash([s * .22, s * .14]); c.lineDashOffset = -t * s * .6;
  c.strokeStyle = hint ? '#bfe9ff' : ok ? '#fff1a8' : '#ff8a96'; c.lineWidth = Math.max(2.5, s * .07);
  c.strokeRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2);
  c.setLineDash([]);
  const {across, down} = shown(v, b), fill = hint ? '#bfe9ff' : ok ? '#ffd044' : '#ff8a96';
  const out = s * .4;
  tag(c, String(across), r.x + r.w / 2, r.y - out, size, fill);
  tag(c, String(across), r.x + r.w / 2, r.y + r.h + out, size, fill);
  tag(c, String(down), r.x - out, r.y + r.h / 2, size, fill);
  tag(c, String(down), r.x + r.w + out, r.y + r.h / 2, size, fill);
  c.restore();
}
// A big total in the middle of a building as the counting finishes.
export function drawTotal(c, v, b, text, k, good) {
  const r = screenRect(v, b), size = Math.max(18, Math.min(40, v.cell * .62)) * (1 + (1 - k) * .3);
  c.save(); c.globalAlpha = Math.min(1, k * 3);
  tag(c, text, r.x + r.w / 2, r.y + r.h / 2, size, good === false ? '#ff8a96' : good ? '#7cf0a8' : '#fff4c2');
  c.restore();
}
// Leo the architect, beside the plot when there is room.
export function drawArchitect(c, v, t, act = {}) {
  const room = v.ox - 8, h = Math.min(v.H * .42, room * 1.5);
  if (h < 90) return;
  if (!drawHero(c, v.ox / 2 - h * .02, v.H - 14, h * 1.06, {face:1, rank:3, shield:true, time:t, quiet:calm.matches, ...act})) drawLeo(c, {P:h / 1.02}, v.ox / 2, v.H - 14 + Math.sin(t * 2) * 1.5, {face:1});
}

// ---------- The night ----------
// The castle wall runs along the bottom; the ballista stands on it at (px, py). Protractor degrees turn
// counterclockwise from the wall on the right. `pr` is the protractor's radius and `mr` where monsters stand.
export function nightLayout(W, H) {
  const tall = H > W * 1.05, py = Math.round(H * (tall ? .78 : .8)), px = W / 2;
  const R = Math.min(W * .48, py * .94);
  // On a tall screen the protractor spans nearly the whole width so its numbers stay readable.
  const pr = tall ? Math.min(W * .44, py * .75) : Math.min(R * .6, py * .62);
  return {W, H, px, py, R, pr, mr:tall ? py - Math.max(64, R * .4) : Math.max(R * .8, pr * 1.3), tall};
}
// How far out a monster at this angle stands: as far as `mr`, but never past the edge of the field.
export function reach(n, angle) {
  const rad = angle * Math.PI / 180, c = Math.cos(rad), sn = Math.sin(rad), side = n.R * .17, top = n.R * .3;
  let r = n.mr;
  if (c > .01) r = Math.min(r, (n.W - side - n.px) / c);
  if (c < -.01) r = Math.min(r, (n.px - side) / -c);
  if (sn > .01) r = Math.min(r, (n.py - top) / sn);
  return r;
}
export const toward = (n, angle, radius) => ({x:n.px + Math.cos(angle * Math.PI / 180) * radius, y:n.py - Math.sin(angle * Math.PI / 180) * radius});
// The angle a screen point makes from the ballista, clamped to the field in front of the wall.
export function angleAt(n, x, y) {
  const a = Math.atan2(n.py - y, x - n.px) * 180 / Math.PI;
  return Math.round(Math.max(0, Math.min(180, a < -90 ? 180 : a < 0 ? 0 : a)));
}
const ANGLE_COLORS = {acute:'#7cf0a8', right:'#ffd044', obtuse:'#c8a4ff', straight:'#ff9f2e'};
export const angleWord = a => ({acute:'acute', right:'right angle', obtuse:'obtuse', straight:'straight'})[kindOf(a)];
function nightField(c, n, t) {
  const {W, H, px, py} = n;
  const field = art.get('field');
  if (field) {
    // Keep the moon at 72% of the width, including on narrow screens.
    const scale = Math.max(W / field.naturalWidth, H / field.naturalHeight);
    const w = field.naturalWidth * scale, h = field.naturalHeight * scale;
    c.drawImage(field, (W - w) * .72, 0, w, h);
    c.fillStyle = '#09133459'; c.fillRect(0, 0, W, py);
  } else {
    const g = c.createRadialGradient(px, py, n.R * .2, px, py, Math.max(W, H));
    g.addColorStop(0, '#2b4a3a'); g.addColorStop(.55, '#17293a'); g.addColorStop(1, '#0a1220');
    c.fillStyle = g; c.fillRect(0, 0, W, py);
    // Far trees along the top, a moon and a few stars.
    c.fillStyle = '#e9f2ff'; for (let i = 0; i < 26; i++) {const x = wave(i * 2.7) * W, y = wave(i * 4.3) * py * .28; c.globalAlpha = .35 + .5 * wave(i + Math.floor(t * 1.5 + i) * .1); c.fillRect(x, y, 1.6, 1.6);}
    c.globalAlpha = 1;
    const moon = c.createRadialGradient(W * .82, py * .1, 2, W * .82, py * .1, 46);
    moon.addColorStop(0, '#fffbe8'); moon.addColorStop(.25, '#fff3c0'); moon.addColorStop(.3, '#fff3c040'); moon.addColorStop(1, '#fff3c000');
    c.fillStyle = moon; c.fillRect(W * .82 - 46, py * .1 - 46, 92, 92);
    c.fillStyle = '#0d1a24';
    for (let i = 0; i < 18; i++) {const x = i / 17 * W, r = 20 + wave(i * 3.3) * 26; ell(c, x, py * .3 + wave(i) * 14, r, r * .8); c.fill();}
  }
  // Fog drifting across the field.
  for (let i = 0; i < 9; i++) {
    const x = (wave(i * 1.9) * W + t * (8 + i * 2)) % (W + 240) - 120, y = py * (.35 + wave(i * 3.7) * .5), r = 90 + wave(i * 5.1) * 90;
    const f = c.createRadialGradient(x, y, 4, x, y, r); f.addColorStop(0, '#9fb8c844'); f.addColorStop(1, '#9fb8c800');
    c.fillStyle = f; ell(c, x, y, r, r * .45); c.fill();
  }
}
function nightWall(c, n, t) {
  const {W, H, px, py} = n, lw = 2.5, merlon = Math.max(22, W / 26);
  c.fillStyle = '#56607a'; c.fillRect(0, py, W, H - py);
  ink(c, lw); c.beginPath(); c.moveTo(0, py); c.lineTo(W, py); c.stroke();
  c.strokeStyle = '#3f4860'; c.lineWidth = 1.5;
  for (let row = 0; row < 4; row++) {
    const y = py + 14 + row * 18; if (y > H) break;
    c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke();
    for (let x = (row % 2) * 22; x < W; x += 44) {c.beginPath(); c.moveTo(x, y - 18); c.lineTo(x, y); c.stroke();}
  }
  // Merlons along the front edge, with a gap for the ballista's round tower.
  for (let x = 0; x < W; x += merlon * 2) {
    if (Math.abs(x + merlon / 2 - px) < n.pr + merlon * .9) continue;
    rr(c, x + 2, py - merlon * .5, merlon - 4, merlon * .7, 3); paint(c, '#6a7590', lw);
  }
  ell(c, px, py, n.R * .14, n.R * .14 * .62); paint(c, '#7b86a2', lw);
}
// The protractor: a half circle of brass with a tick every degree, longer ticks every 5° and 10°, and numbers every 10°.
function protractor(c, n) {
  const {px, py, pr} = n;
  c.save();
  c.beginPath(); c.arc(px, py, pr, Math.PI, 0); c.lineTo(px + pr, py); c.closePath();
  c.fillStyle = '#11182c88'; c.fill(); ink(c, 2); c.stroke();
  c.beginPath(); c.arc(px, py, pr, Math.PI, 0); c.strokeStyle = '#ffe08a'; c.lineWidth = 2; c.stroke();
  const fine = pr > 170;
  for (let a = 0; a <= 180; a += fine ? 1 : 5) {
    const long = a % 10 === 0 ? .1 : a % 5 === 0 ? .065 : .035, rad = a * Math.PI / 180;
    c.beginPath(); c.moveTo(px + Math.cos(rad) * pr, py - Math.sin(rad) * pr); c.lineTo(px + Math.cos(rad) * pr * (1 - long), py - Math.sin(rad) * pr * (1 - long));
    c.strokeStyle = a % 10 === 0 ? '#fff4c2' : '#ffe08aaa'; c.lineWidth = a % 10 === 0 ? 1.8 : 1; c.stroke();
  }
  const size = Math.max(10, Math.min(15, pr * .075));
  c.font = '800 '+size+'px '+FONT; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (let a = 0; a <= 180; a += 10) {
    const rad = a * Math.PI / 180, x = px + Math.cos(rad) * pr * .8, y = py - Math.sin(rad) * pr * .8 - (a === 0 || a === 180 ? size * .55 : 0);
    ink(c, Math.max(2, size * .18)); c.strokeText(String(a), x, y);
    c.fillStyle = a % 90 === 0 ? '#ffd044' : '#fff4c2';
    c.fillText(String(a), x, y);
  }
  c.restore();
}
// The shaded angle between the wall (0°) and where the ballista points, coloured by its kind.
function wedge(c, n, aim) {
  const {px, py, pr} = n, r = pr * .4, rad = aim * Math.PI / 180, color = ANGLE_COLORS[kindOf(aim)];
  c.save();
  c.beginPath(); c.moveTo(px, py); c.arc(px, py, r, 0, -rad, true); c.closePath();
  c.fillStyle = color + '44'; c.fill(); c.strokeStyle = color; c.lineWidth = 2; c.stroke();
  if (aim === 90) {const k = r * .32; c.beginPath(); c.moveTo(px + k, py); c.lineTo(px + k, py - k); c.lineTo(px, py - k); c.strokeStyle = '#ffd044'; c.lineWidth = 2.5; c.stroke();}
  c.beginPath(); c.moveTo(px, py); c.lineTo(px + pr * 1.04, py); c.strokeStyle = '#ffffffaa'; c.lineWidth = 2; c.stroke();
  c.restore();
}
function ballista(c, n, aim, t, recoil = 0) {
  const {px, py, R} = n, s = R * .16, lw = Math.max(2, s * .05), rad = -aim * Math.PI / 180;
  c.save(); c.translate(px, py); c.rotate(rad); c.translate(-recoil * s * .25, 0);
  rr(c, -s * .5, -s * .1, s * 1.25, s * .2, s * .06); paint(c, '#8a5a32', lw);
  c.beginPath(); c.moveTo(s * .45, -s * .62); c.quadraticCurveTo(s * .2, 0, s * .45, s * .62); ink(c, s * .12 + lw); c.stroke(); c.strokeStyle = '#c98a4a'; c.lineWidth = s * .12; c.stroke();
  c.beginPath(); c.moveTo(s * .45, -s * .62); c.lineTo(recoil ? s * .4 : -s * .15, 0); c.lineTo(s * .45, s * .62); c.strokeStyle = '#efe3c6'; c.lineWidth = Math.max(1, lw * .6); c.stroke();
  if (!recoil) {c.beginPath(); c.moveTo(-s * .15, 0); c.lineTo(s * .95, 0); ink(c, lw * 2.2); c.stroke(); c.strokeStyle = '#d5dde8'; c.lineWidth = lw; c.stroke();
    c.beginPath(); c.moveTo(s * .95, -s * .07); c.lineTo(s * 1.12, 0); c.lineTo(s * .95, s * .07); c.closePath(); paint(c, '#e3ecf7', lw * .6);}
  c.restore();
  ell(c, px, py, s * .18, s * .18); paint(c, '#ffd044', lw);
}
// Tally the owl, the night lookout, perched on the wall.
export function owl(c, x, y, s, t) {
  if (drawTally(c, x, y, s, {t})) return;
  const lw = Math.max(1.5, s * .045), bob = Math.sin(t * 2.2) * s * .02, blink = (t % 3.7) < .14;
  for (const side of [-1, 1]) {c.beginPath(); c.moveTo(x + side * s * .12, y - s * .62 + bob); c.lineTo(x + side * s * .24, y - s * .8 + bob); c.lineTo(x + side * s * .26, y - s * .56 + bob); c.closePath(); paint(c, '#7a4f2b', lw * .8);}
  ell(c, x, y - s * .38 + bob, s * .3, s * .38); paint(c, '#9c6a3c', lw);
  ell(c, x, y - s * .28 + bob, s * .18, s * .2); c.fillStyle = '#e8c999'; c.fill();
  for (const side of [-1, 1]) {
    const ex = x + side * s * .12, ey = y - s * .5 + bob;
    ell(c, ex, ey, s * .1, blink ? s * .015 : s * .1); paint(c, '#fff6d8', lw * .7);
    if (!blink) {c.fillStyle = INK; ell(c, ex - s * .01, ey, s * .05, s * .05); c.fill();}
  }
  c.beginPath(); c.moveTo(x - s * .04, y - s * .42 + bob); c.lineTo(x + s * .04, y - s * .42 + bob); c.lineTo(x, y - s * .33 + bob); c.closePath(); paint(c, '#ff9f2e', lw * .6);
  rr(c, x - s * .16, y - s * .78 + bob, s * .32, s * .1, s * .04); paint(c, '#3fa66b', lw * .7);
}
function monster(c, n, m, t, opts = {}) {
  const p = toward(n, m.angle, reach(n, m.angle)), P = n.R * .3;
  drawOccupant(c, {P, spots:{1:{x:p.x, y:p.y + P * .05}}}, monsters.get(m.monster), t, {mirror:m.angle > 95, ...opts});
}
function eyes(c, n, angle, t) {
  const p = toward(n, angle, reach(n, angle)), s = n.R * .05, blink = ((t + angle) % 2.9) < .12;
  c.save(); c.shadowColor = '#ffe14d'; c.shadowBlur = s * 1.5; c.fillStyle = '#ffe14d';
  for (const side of [-1, 1]) {ell(c, p.x + side * s * .9, p.y - n.R * .12, s * .45, blink ? s * .08 : s * .4); c.fill();}
  c.restore();
}
// The whole night scene. `s` holds what to show: the aim, the monsters, the bolt in flight and any miss to explain.
export function drawNight(c, n, s, t) {
  nightField(c, n, t);
  protractor(c, n);
  // Monsters: a herd to pick from, the target once it is seen, or just its eyes in the fog.
  for (const m of s.herd || []) if (!m.gone) monster(c, n, m, t, {flash:m.flash || 0, alpha:m.alpha ?? 1});
  if (s.target && s.target.shown && !s.target.gone) monster(c, n, s.target, t, {flash:s.target.flash || 0, alpha:s.target.alpha ?? 1});
  else if (s.target && s.eyes && !s.target.gone) eyes(c, n, s.target.angle, t);
  // A miss: where the bolt went, where the monster is, and the gap between them.
  if (s.miss) {
    const {aim, angle} = s.miss;
    c.save(); c.setLineDash([8, 7]);
    for (const [a, color] of [[aim, '#ff8a96'], [angle, '#7cf0a8']]) {const e = toward(n, a, reach(n, a) * .98); c.beginPath(); c.moveTo(n.px, n.py); c.lineTo(e.x, e.y); c.strokeStyle = color; c.lineWidth = 3; c.stroke();}
    c.setLineDash([]);
    const lo = Math.min(aim, angle), hi = Math.max(aim, angle), ar = n.pr * 1.12;
    c.beginPath(); c.arc(n.px, n.py, ar, -hi * Math.PI / 180, -lo * Math.PI / 180); c.strokeStyle = '#fff4c2'; c.lineWidth = 3; c.stroke();
    const mid = toward(n, (aim + angle) / 2, ar + 16);
    tag(c, Math.abs(aim - angle)+'°', mid.x, mid.y, 17, '#fff4c2');
    c.restore();
  }
  nightWall(c, n, t);
  wedge(c, n, s.aim);
  // The line the ballista points along, out to the protractor's edge and beyond.
  const end = toward(n, s.aim, Math.max(n.R * 1.05, n.pr * 1.25));
  c.save(); c.beginPath(); c.moveTo(n.px, n.py); c.lineTo(end.x, end.y); c.strokeStyle = '#ffffff55'; c.lineWidth = 1.5; c.setLineDash([4, 6]); c.stroke(); c.restore();
  ballista(c, n, s.aim, t, s.recoil || 0);
  if (s.bolt) {
    const b = toward(n, s.bolt.angle, s.bolt.d), rad = -s.bolt.angle * Math.PI / 180, L = n.R * .12;
    const glow = c.createRadialGradient(b.x, b.y, 2, b.x, b.y, n.R * .28);
    glow.addColorStop(0, '#ffe9a888'); glow.addColorStop(1, '#ffe9a800');
    c.fillStyle = glow; ell(c, b.x, b.y, n.R * .28, n.R * .28); c.fill();
    c.save(); c.translate(b.x, b.y); c.rotate(rad);
    c.beginPath(); c.moveTo(-L, 0); c.lineTo(0, 0); ink(c, 5); c.stroke(); c.strokeStyle = '#d5dde8'; c.lineWidth = 2.5; c.stroke();
    c.beginPath(); c.moveTo(0, -4); c.lineTo(8, 0); c.lineTo(0, 4); c.closePath(); paint(c, '#fff4c2', 1.5);
    c.restore();
  }
  // Tally on the wall to the left, and Leo's reading of the angle when this chapter shows it.
  const owlSize = Math.max(34, n.R * .2), beside = n.px - n.pr - owlSize * .9;
  if (beside > owlSize) owl(c, Math.min(beside, n.px - n.R * .62), n.py + 4, owlSize, t);
  else owl(c, n.W * .14, n.H - 6, owlSize, t);
  const kind = kindOf(s.aim), size = Math.max(15, Math.min(26, n.R * .085));
  const words = s.readout ? s.aim+'° · '+angleWord(s.aim) : angleWord(s.aim);
  tag(c, words, n.px + n.R * .52, n.py + (n.H - n.py) * .45, size, ANGLE_COLORS[kind]);
}
// Dusk falling over the plot, or night lifting: `k` from 0 (clear) to 1 (dark).
export function drawDusk(c, W, H, k) {
  if (k <= 0) return;
  c.fillStyle = 'rgba(12,20,44,'+(k * .78).toFixed(3)+')'; c.fillRect(0, 0, W, H);
}
