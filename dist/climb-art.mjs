// Castle Climb artwork, all drawn on canvas: the castle, its monsters, swords, potions and the caged lamb.
// Leo and the lamb are the Keys of the Kingdom drawings. Field units: the stage is always H units tall.
export const H = 720;
const FONT = '"Barlow Condensed", Impact, "Arial Narrow", sans-serif';
const INK = '#1c1630';
const GROUND = 92;
// One look per castle: a sunny training tower, the spires at sunset, the dragon's keep at night.
const THEMES = [
  {sky:['#3d8fe0','#7cc1f5','#cdeeff'], sun:'#fff6c2', far:'#7aa9cf', hills:'#4f9a5f', hillsDark:'#3b7f4e', grass:'#5fb555', dirt:'#7b5a3a',
    stone:'#9aa0b4', stoneDark:'#767c93', mortar:'#5d6278', room:'#4a4462', roomDark:'#352f4a', banner:'#2f56a0', glass:'#a9dcff'},
  {sky:['#2f2462','#a8487a','#f6a05b'], sun:'#ffe1a0', far:'#7b4570', hills:'#5b3554', hillsDark:'#43284a', grass:'#6f9a4f', dirt:'#6e4b36',
    stone:'#a3908f', stoneDark:'#7f6d70', mortar:'#5f4f57', room:'#4d3a4f', roomDark:'#36283a', banner:'#c23b55', glass:'#ffc58a'},
  {sky:['#0b0a24','#1d1750','#382a7a'], sun:'#f4f0ff', far:'#2c2660', hills:'#251f4c', hillsDark:'#19153a', grass:'#3f6a4a', dirt:'#4a3a3a',
    stone:'#6f6b8a', stoneDark:'#55516e', mortar:'#3c3954', room:'#2e2944', roomDark:'#1f1b31', banner:'#7a3fd0', glass:'#6b5cc0', stars:true}
];
const wave = n => Math.sin(n * 37.31 + 18) * .5 + .5;
const images = {};
function image(src) {
  if (!images[src]) {images[src] = new Image(); images[src].src = src;}
  return images[src];
}
export const LEO = 'assets/keys/leo-cub-idle.png';
export const LAMB = 'assets/keys/lamb-stand.png';
export const LAMB_SCARED = 'assets/keys/lamb-scared.png';
export function preload() {return Promise.all([LEO, LAMB, LAMB_SCARED].map(src => image(src).decode?.().catch(() => {})));}

function rr(c, x, y, w, h, r) {
  c.beginPath();
  if (c.roundRect) c.roundRect(x, y, w, h, r);
  else {c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();}
}
function ell(c, x, y, rx, ry, rot = 0) {c.beginPath(); c.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), rot, 0, Math.PI * 2);}
function ink(c, w) {c.strokeStyle = INK; c.lineWidth = w; c.lineJoin = 'round'; c.lineCap = 'round';}
function paint(c, fill, w) {c.fillStyle = fill; c.fill(); if (w) {ink(c, w); c.stroke();}}
// A bone or limb: a thick ink stroke with a thinner colored stroke on top.
function limb(c, points, width, color, lw) {
  c.beginPath(); c.moveTo(...points[0]);
  for (const p of points.slice(1)) c.lineTo(...p);
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = INK; c.lineWidth = width + lw * 2; c.stroke();
  c.strokeStyle = color; c.lineWidth = width; c.stroke();
}

// Where everything goes: Leo's start on the grass at the left, the tower to the right of it.
export function layout(tower, width) {
  const groundY = H - GROUND, wall = 14, top = 74;
  const floors = tower.floors + 1;
  const roomH = Math.min(150, (groundY - top - wall * (floors + 1)) / floors);
  const leoZone = Math.max(104, Math.min(width * .3, 360));
  const area = width - leoZone - 14;
  const roomW = Math.max(96, Math.min(tower.cols === 1 ? 290 : 240, (area - wall * (tower.cols + 1)) / tower.cols));
  const towerW = roomW * tower.cols + wall * (tower.cols + 1), towerH = roomH * floors + wall * (floors + 1);
  const x0 = leoZone + Math.max(0, (area - towerW) / 2), y0 = groundY - towerH;
  const rect = slot => slot.kind === 'boss'
    ? {x:x0 + wall, y:y0 + wall, w:towerW - wall * 2, h:roomH}
    : {x:x0 + wall + slot.col * (roomW + wall), y:groundY - (slot.floor + 1) * (roomH + wall), w:roomW, h:roomH};
  return {groundY, wall, roomH, roomW, width, tower:{x:x0, y:y0, w:towerW, h:towerH},
    rooms:tower.rooms.map(rect), spare:tower.spare && rect(tower.spare), start:{x:leoZone * .5, y:groundY + 8}};
}
// Leo stands on the left of a room; the monster or item, and the boss's cage, stand to his right.
export function leoSpot(lay, id) {
  if (id === null) return lay.start;
  const r = lay.rooms[id], boss = id === lay.rooms.length - 1;
  return {x:r.x + r.w * (boss ? .17 : .26), y:r.y + r.h - 6};
}
export function occupantSpot(lay, id) {
  const r = lay.rooms[id], boss = id === lay.rooms.length - 1;
  return {x:r.x + r.w * (boss ? .52 : .68), y:r.y + r.h - 6};
}
export function cageSpot(lay) {
  const r = lay.rooms.at(-1);
  return {x:r.x + r.w * .85, y:r.y + r.h - 6};
}
export const leoHeight = lay => Math.min(118, lay.roomH * .74);
const SIZES = {slime:.46, bat:.52, goblin:.6, skeleton:.66, ogre:.7, dragon:.84};
export function monsterSize(lay, room) {
  return lay.roomH * (room.kind === 'boss' ? .84 : room.kind === 'item' ? .46 : SIZES[room.monster]);
}

// ---------- The backdrop, painted once per tower and screen size ----------
function sky(c, t, w) {
  const g = c.createLinearGradient(0, 0, 0, H);
  t.sky.forEach((color, i) => g.addColorStop(i / (t.sky.length - 1) * .85, color));
  c.fillStyle = g; c.fillRect(0, 0, w, H);
  if (t.stars) for (let i = 0; i < 70; i++) {
    c.globalAlpha = .35 + wave(i * 3.1) * .6; c.fillStyle = '#fff';
    ell(c, wave(i) * w, wave(i * 7.7) * H * .55, 1.2 + wave(i * 2) * 1.3, 1.2 + wave(i * 2) * 1.3); c.fill();
  }
  c.globalAlpha = 1;
  const sx = w * .12, sy = H * .16;
  const glow = c.createRadialGradient(sx, sy, 5, sx, sy, 160);
  glow.addColorStop(0, t.sun + 'cc'); glow.addColorStop(1, t.sun + '00');
  c.fillStyle = glow; c.fillRect(0, 0, w, H);
  c.fillStyle = t.sun; ell(c, sx, sy, 34, 34); c.fill();
  if (!t.stars) {
    c.fillStyle = '#ffffff'; c.globalAlpha = .75;
    for (let i = 0; i < 4; i++) {
      const cx = wave(i * 5.3) * w, cy = 70 + wave(i * 9.1) * 130, k = .7 + wave(i) * .6;
      for (const [dx, dy, r] of [[-38, 6, 22], [-10, -8, 30], [24, 2, 24], [48, 10, 16]]) {ell(c, cx + dx * k, cy + dy * k, r * k, r * k * .8); c.fill();}
    }
    c.globalAlpha = 1;
  }
}
function hills(c, t, w, groundY) {
  c.fillStyle = t.far;
  c.beginPath(); c.moveTo(0, groundY);
  for (let x = 0; x <= w + 40; x += 40) c.lineTo(x, groundY - 150 - wave(x * .013) * 110);
  c.lineTo(w, groundY); c.fill();
  c.fillStyle = t.hills;
  c.beginPath(); c.moveTo(0, groundY);
  for (let x = 0; x <= w + 30; x += 30) c.lineTo(x, groundY - 60 - Math.sin(x * .006 + 1) * 30 - wave(x * .03) * 16);
  c.lineTo(w, groundY); c.fill();
  c.fillStyle = t.grass; c.fillRect(0, groundY, w, H - groundY);
  c.fillStyle = t.dirt; c.fillRect(0, groundY + 26, w, H - groundY);
  c.fillStyle = t.hillsDark;
  for (let x = 0; x < w; x += 14) {c.beginPath(); c.moveTo(x, groundY + 2); c.lineTo(x + 5, groundY - 8 - wave(x) * 8); c.lineTo(x + 9, groundY + 2); c.fill();}
  c.fillStyle = '#00000022';
  for (let i = 0; i < w / 40; i++) {ell(c, wave(i * 4.1) * w, groundY + 40 + wave(i * 2.3) * 40, 10 + wave(i) * 12, 4); c.fill();}
}
function bricks(c, t, x, y, w, h, size = 22) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  c.fillStyle = t.stone; c.fillRect(x, y, w, h);
  c.strokeStyle = t.mortar; c.lineWidth = 2;
  for (let row = 0, yy = y; yy < y + h; row++, yy += size * .62) {
    c.beginPath(); c.moveTo(x, yy); c.lineTo(x + w, yy); c.stroke();
    for (let xx = x - (row % 2) * size * .55; xx < x + w; xx += size * 1.1) {
      c.fillStyle = wave(xx * .7 + row * 3.3) > .6 ? t.stoneDark : t.stone;
      c.fillRect(xx + 2, yy + 1, size * 1.1 - 3, size * .62 - 2);
      c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx, yy + size * .62); c.stroke();
    }
  }
  c.restore();
}
function roomInside(c, t, r, boss) {
  c.save(); c.beginPath(); c.rect(r.x, r.y, r.w, r.h); c.clip();
  const g = c.createLinearGradient(0, r.y, 0, r.y + r.h);
  g.addColorStop(0, t.roomDark); g.addColorStop(1, t.room);
  c.fillStyle = g; c.fillRect(r.x, r.y, r.w, r.h);
  c.strokeStyle = '#00000030'; c.lineWidth = 1.5;
  for (let yy = r.y + 16; yy < r.y + r.h; yy += 18) {c.beginPath(); c.moveTo(r.x, yy); c.lineTo(r.x + r.w, yy); c.stroke();}
  // An arched window in the back wall.
  const wx = r.x + r.w * (boss ? .34 : .47), ww = Math.min(34, r.w * .16), wy = r.y + r.h * .2, wh = r.h * .34;
  c.fillStyle = t.glass; c.beginPath(); c.moveTo(wx - ww / 2, wy + wh); c.lineTo(wx - ww / 2, wy + ww / 2);
  c.arc(wx, wy + ww / 2, ww / 2, Math.PI, 0); c.lineTo(wx + ww / 2, wy + wh); c.closePath(); c.fill();
  c.strokeStyle = '#00000055'; c.lineWidth = 3; c.stroke();
  c.beginPath(); c.moveTo(wx, wy); c.lineTo(wx, wy + wh); c.moveTo(wx - ww / 2, wy + wh * .55); c.lineTo(wx + ww / 2, wy + wh * .55); c.lineWidth = 2; c.stroke();
  if (boss) {
    // Royal banners hang in the boss room.
    for (const bx of [r.x + r.w * .08, r.x + r.w * .62]) {
      c.fillStyle = t.banner; c.beginPath(); c.moveTo(bx, r.y + 6); c.lineTo(bx + 22, r.y + 6); c.lineTo(bx + 22, r.y + r.h * .5); c.lineTo(bx + 11, r.y + r.h * .42); c.lineTo(bx, r.y + r.h * .5); c.fill();
      c.fillStyle = '#ffd044'; c.fillRect(bx, r.y + 6, 22, 4);
    }
  }
  // Wooden floor and a shadow under the ceiling.
  c.fillStyle = '#6b4a2f'; c.fillRect(r.x, r.y + r.h - 9, r.w, 9);
  c.fillStyle = '#8a6240'; c.fillRect(r.x, r.y + r.h - 9, r.w, 3);
  const shade = c.createLinearGradient(0, r.y, 0, r.y + 22);
  shade.addColorStop(0, '#00000070'); shade.addColorStop(1, '#00000000');
  c.fillStyle = shade; c.fillRect(r.x, r.y, r.w, 22);
  c.restore();
  // Torch bracket; the flame itself flickers in the live layer.
  const tx = r.x + (boss ? r.w * .47 : 14);
  c.fillStyle = '#3b2a1e'; c.fillRect(tx - 3, r.y + r.h * .42, 6, 16);
}
export function torchSpot(r, boss) {return {x:r.x + (boss ? r.w * .47 : 14), y:r.y + r.h * .42};}
function towerShell(c, t, lay) {
  const {x, y, w, h} = lay.tower;
  // Shadow, walls and the battlements along the top.
  c.fillStyle = '#00000030'; ell(c, x + w / 2, lay.groundY + 6, w * .6, 12); c.fill();
  bricks(c, t, x, y, w, h);
  const m = 24, n = Math.max(3, Math.round(w / (m * 1.7)));
  const step = w / n;
  for (let i = 0; i < n; i++) {
    const mx = x + i * step + (step - m) / 2;
    bricks(c, t, mx, y - 24, m, 26, 14);
    ink(c, 3); c.strokeRect(mx, y - 24, m, 26);
  }
  ink(c, 4); c.strokeRect(x, y, w, h);
  // A flagpole over the boss room.
  const fx = x + w - 20;
  c.strokeStyle = '#3b2a1e'; c.lineWidth = 4; c.beginPath(); c.moveTo(fx, y - 24); c.lineTo(fx, y - 70); c.stroke();
  c.fillStyle = t.banner; c.beginPath(); c.moveTo(fx, y - 70); c.lineTo(fx - 40, y - 62); c.lineTo(fx, y - 52); c.fill();
  ink(c, 2.5); c.stroke();
  // Leo's starting spot: a little camp with a banner.
  const sx = lay.start.x;
  const px = sx - Math.min(70, sx - 12);
  c.strokeStyle = '#3b2a1e'; c.lineWidth = 4; c.beginPath(); c.moveTo(px, lay.groundY + 4); c.lineTo(px, lay.groundY - 86); c.stroke();
  c.fillStyle = '#2f56a0'; c.beginPath(); c.moveTo(px, lay.groundY - 86); c.lineTo(px + 34, lay.groundY - 80); c.lineTo(px + 28, lay.groundY - 68); c.lineTo(px, lay.groundY - 62); c.fill();
  c.fillStyle = '#ffd044'; c.font = 'italic 900 15px '+FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('KH', px + 17, lay.groundY - 73);
}
export function paintBackdrop(tower, lay, castle, scale) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(lay.width * scale); canvas.height = Math.ceil(H * scale);
  const c = canvas.getContext('2d');
  c.scale(scale, scale);
  const t = THEMES[castle];
  sky(c, t, lay.width);
  hills(c, t, lay.width, lay.groundY);
  towerShell(c, t, lay);
  lay.rooms.forEach((r, i) => roomInside(c, t, r, i === lay.rooms.length - 1));
  if (lay.spare) {
    const r = lay.spare;
    c.fillStyle = '#00000045'; c.fillRect(r.x + r.w / 2 - 5, r.y + r.h * .3, 10, r.h * .4);
  }
  for (const r of [...lay.rooms, ...(lay.spare ? [lay.spare] : [])]) {ink(c, 3); c.strokeRect(r.x, r.y, r.w, r.h);}
  return canvas;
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
const MONSTERS = {slime, bat, goblin, skeleton, ogre, dragon};

// ---------- Items, Leo, the cage and badges ----------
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
export function drawOccupant(c, lay, room, t, opts = {}) {
  const p = occupantSpot(lay, room.id), s = monsterSize(lay, room);
  c.save();
  c.globalAlpha = opts.alpha ?? 1;
  const x = p.x + (opts.dx || 0), y = p.y + (opts.dy || 0);
  if (opts.scale && opts.scale !== 1) {c.translate(x, y); c.scale(opts.scale, opts.scale); c.translate(-x, -y);}
  if (room.kind === 'item') room.item === 'sword' ? sword(c, x, y, s, t) : potion(c, x, y, s, t, room.value === 3);
  else MONSTERS[room.monster](c, x, y, s, t, room.kind === 'boss');
  if (opts.flash) {
    c.globalCompositeOperation = 'source-atop'; c.globalAlpha = opts.flash * .8;
    c.fillStyle = '#fff'; c.fillRect(x - s, y - s * 1.3, s * 2, s * 1.4);
  }
  c.restore();
}
export function drawLeo(c, lay, x, y, opts = {}) {
  const img = image(LEO), h = leoHeight(lay) * (opts.size || 1), w = h * 321 / 606;
  c.save();
  c.globalAlpha = opts.alpha ?? 1;
  c.fillStyle = '#00000035'; ell(c, x, y - 2, w * .5, h * .045); c.fill();
  c.translate(x, y); c.rotate(opts.rot || 0); c.scale(1 + (opts.squash || 0), 1 - (opts.squash || 0));
  if (img.complete && img.naturalWidth) c.drawImage(img, -w / 2, -h, w, h);
  else {c.fillStyle = '#e8b04a'; ell(c, 0, -h * .5, w * .45, h * .5); c.fill();}
  if (opts.flash) {c.globalCompositeOperation = 'source-atop'; c.globalAlpha = opts.flash; c.fillStyle = '#ff5d6c'; c.fillRect(-w / 2, -h, w, h);}
  c.restore();
  return h;
}
export function drawCage(c, lay, t, open, cheer) {
  const p = cageSpot(lay), h = lay.roomH * .6, w = Math.min(lay.rooms.at(-1).w * .22, h * .8);
  const lamb = image(open > .5 ? LAMB : LAMB_SCARED);
  const lh = h * .62, lw = lh * (open > .5 ? 381 / 435 : 383 / 369);
  const hop = cheer ? Math.abs(Math.sin(t * 9)) * h * .18 : 0;
  if (lamb.complete && lamb.naturalWidth) c.drawImage(lamb, p.x - lw / 2, p.y - lh - hop - 2, lw, lh);
  // The bars rise out of sight as the cage opens.
  const lift = open * h * 1.1;
  c.save(); c.beginPath(); c.rect(p.x - w, lay.rooms.at(-1).y, w * 2, p.y - lay.rooms.at(-1).y); c.clip();
  c.translate(0, -lift);
  ink(c, 3); c.fillStyle = '#c9a54a';
  rr(c, p.x - w / 2 - 3, p.y - h - 6, w + 6, 8, 3); c.fill(); c.stroke();
  for (let i = 0; i <= 4; i++) {const bx = p.x - w / 2 + i * w / 4; c.beginPath(); c.moveTo(bx, p.y - h); c.lineTo(bx, p.y - 2); ink(c, 6); c.stroke(); c.strokeStyle = '#d9b75a'; c.lineWidth = 3; c.stroke();}
  rr(c, p.x - w / 2 - 3, p.y - 8, w + 6, 7, 3); c.fillStyle = '#c9a54a'; c.fill(); ink(c, 3); c.stroke();
  c.restore();
}
export function drawTorches(c, lay, t) {
  lay.rooms.forEach((r, i) => {
    const p = torchSpot(r, i === lay.rooms.length - 1), f = 1 + Math.sin(t * 13 + i * 2.1) * .12 + Math.sin(t * 7.3 + i) * .08;
    const glow = c.createRadialGradient(p.x, p.y - 6, 1, p.x, p.y - 6, 46);
    glow.addColorStop(0, '#ffcf6a55'); glow.addColorStop(1, '#ffcf6a00');
    c.fillStyle = glow; c.fillRect(p.x - 46, p.y - 52, 92, 92);
    c.fillStyle = '#ff9a2e'; ell(c, p.x, p.y - 5 * f, 5, 9 * f); c.fill();
    c.fillStyle = '#ffe680'; ell(c, p.x, p.y - 3 * f, 2.6, 5 * f); c.fill();
  });
}
const BADGES = {leo:['#ffd044', INK], monster:['#ff5468', '#fff'], boss:['#c81e3c', '#fff'], add:['#3fcf91', INK], times:['#a77bff', '#fff']};
export function badge(c, x, y, text, size, kind, pulse = 0) {
  const [fill, color] = BADGES[kind];
  c.save();
  c.font = 'italic 900 '+size+'px '+FONT;
  const w = c.measureText(text).width + size * .75, h = size * 1.12;
  c.translate(x, y - h / 2); c.scale(1 + pulse * .25, 1 + pulse * .25);
  rr(c, -w / 2, -h / 2, w, h, h * .3);
  c.fillStyle = fill; c.fill(); ink(c, Math.max(2, size * .1)); c.stroke();
  if (kind === 'boss') {crown(c, -w / 2 + 2, -h / 2 + 3, size * .62);}
  c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(text, 0, size * .05);
  c.restore();
}
export function badgeFor(room) {return room.kind === 'item' ? room.op : room.kind;}
// The same gold glow for every room, so it never hints which ones Leo can beat.
export function highlight(c, r, t) {
  c.save();
  c.strokeStyle = '#ffd044'; c.lineWidth = 4 + Math.sin(t * 6) * 1.2;
  c.shadowColor = '#ffd044'; c.shadowBlur = 16;
  c.strokeRect(r.x + 2, r.y + 2, r.w - 4, r.h - 4);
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
