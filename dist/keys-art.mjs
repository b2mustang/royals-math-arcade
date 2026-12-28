// Keys of the Kingdom art: loads illustrations from assets/keys/ and draws stand-in art for any that are missing.
// The world is 540 units tall. Characters stand with their feet at (0, 0), facing right, before flipping.

import {drawCub, loadCub} from './cub.mjs';
import {drawDot, loadDot} from './companions.mjs';

export const WORLD_H = 540;
const INK = '#1b1630';
const ART_DIR = 'assets/keys/';

// Backgrounds. width is in world units; ground is where feet stand.
export const BACKGROUNDS = {
  'ch1-farm-dawn': {file:'ch1-farm-dawn.jpg', width:1260, ground:482, paint:(c, w) => paintFarm(c, w, false)},
  // Until its own picture exists, the storm reuses the dawn painting, darkened.
  'ch1-farm-storm': {file:'ch1-farm-storm.jpg', width:1260, ground:482, paint:(c, w) => paintFarm(c, w, true),
    borrow:'ch1-farm-dawn', tint:'rgb(104,110,150)'},
  'ch1-ravine-storm': {file:'ch1-ravine-storm.jpg', width:960, ground:482, paint:paintRavine},
  'ch1-farm-sunset': {file:'ch1-farm-sunset.jpg', width:960, ground:482, paint:paintSunset}
};

// Character and prop pictures. h is the drawn height in world units; face is the way the art faces.
export const SPRITES = {
  'leo-cub-idle': {h:150, face:1, draw:(c, t, m) => puppet(c, CAST.leoCub, 'idle', t, m)},
  'leo-cub-run': {h:150, face:1, draw:(c, t, m) => puppet(c, CAST.leoCub, 'run', t, m)},
  'leo-cub-wave': {h:150, face:1, draw:(c, t, m) => puppet(c, CAST.leoCub, 'wave', t, m)},
  'leo-cub-reach': {h:66, face:1, frame:46, draw:(c, t, m) => puppet(c, CAST.leoCub, 'reach', t, m)},
  'leo-cub-carry': {h:150, face:1, draw:(c, t, m) => puppet(c, CAST.leoCub, 'carry', t, m)},
  'leo-cub-awe': {h:150, face:1, draw:(c, t, m) => puppet(c, CAST.leoCub, 'awe', t, m)},
  'barnabas-stand': {h:255, face:-1, draw:(c, t, m) => puppet(c, CAST.barnabas, 'stand', t, m)},
  'barnabas-kneel': {h:205, face:-1, frame:80, draw:(c, t, m) => puppet(c, CAST.barnabas, 'kneel', t, m)},
  'parents-wave': {h:215, face:1, draw:parents},
  'knights-marching': {h:205, face:1, frame:117, talkX:150, painted:paintedKnights, draw:knights},
  'prop-scroll': {h:52, face:1, frame:40, draw:scrollProp}
};
// Dot and three friends from Meadowbrook's little school. They have no pictures of their own here: companions.mjs draws
// them all with the same joints, each in a tunic of another color.
export const PUPILS = {dot:'', clover:'green', sunny:'gold', plum:'plum'};
for (const [who, dress] of Object.entries(PUPILS)) for (const mood of ['stand', 'scared', 'cheer']) {
  const h = who === 'dot' ? 88 : 98; SPRITES[who + '-' + mood] = {h, face:1, frame:h, live:true, draw:(c, t, m, quiet) => drawDot(c, mood, 0, 0, h, {t, quiet, run:m ? 1 : 0, face:1, dress, who})};
}
for (const [name, s] of Object.entries(SPRITES)) s.file = name + '.png';

// While art arrives one piece at a time, a missing pose borrows the same character's
// painted picture, so a character never flips between painted art and a stand-in.
const BORROW = {
  'leo-cub-idle': ['leo-cub-run', 'leo-cub-wave', 'leo-cub-reach', 'leo-cub-carry', 'leo-cub-awe'],
  'barnabas-stand': ['barnabas-kneel']
};
for (const [from, poses] of Object.entries(BORROW)) for (const pose of poses) SPRITES[pose].borrow = from;

// The picture actually drawn for a pose: its own file, a borrowed one, or its stand-in.
export function shownSprite(name, store) {
  const borrow = SPRITES[name]?.borrow;
  return !store.get(name) && borrow && store.get(borrow) ? borrow : name;
}

// ---------- Loading real art ----------

// Loads each picture once. Missing files fall back to the drawn stand-ins.
// Story clips (assets/keys/clips/NAME.mp4) load here too; a beat whose clip is
// missing or still loading shows its drawn scene instead.
export function createArtStore() {
  const ready = new Map(), tried = new Set(), clips = new Map();
  let wanted = [], loadingClips = false;
  async function pumpClips() {
    if (loadingClips) return;
    loadingClips = true;
    try {
      for (let name; (name = wanted.find(n => !clips.has(n)));) {
        const rec = {video:null, url:'', ready:false, failed:false};
        clips.set(name, rec);
        try {
          const res = await fetch(ART_DIR + 'clips/' + name + '.mp4');
          if (!res.ok) throw new Error('HTTP ' + res.status);
          // A clip played from memory can always seek, even from a server that ignores
          // range requests (which would pin a streamed clip to its first frame).
          rec.url = URL.createObjectURL(await res.blob());
          const video = document.createElement('video');
          video.muted = true; video.playsInline = true; video.preload = 'auto';
          await new Promise((resolve, reject) => {
            video.addEventListener('loadeddata', resolve, {once:true});
            video.addEventListener('error', reject, {once:true});
            video.src = rec.url;
          });
          rec.video = video; rec.ready = true;
        } catch {
          rec.failed = true;
        }
      }
    } finally {
      loadingClips = false;
    }
  }
  function attempt(name, files) {
    if (!files.length) return;
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      try {ready.set(name, SPRITES[name] ? prepareSprite(img) : img);} catch {ready.set(name, img);}
    };
    img.onerror = () => attempt(name, files.slice(1));
    img.src = ART_DIR + files[0];
  }
  return {
    load(names) {
      for (const name of names) {
        if (tried.has(name)) continue;
        tried.add(name);
        if (name.startsWith('leo-cub-')) {loadCub(); loadDot();}
        const spec = SPRITES[name] || BACKGROUNDS[name];
        if (spec?.live) loadDot();
        if (!spec || spec.live) continue;
        const other = spec.file.endsWith('.png') ? spec.file.replace(/png$/, 'jpg') : spec.file.replace(/jpg$/, 'png');
        attempt(name, [spec.file, other]);
      }
    },
    get: name => ready.get(name),
    count: () => ready.size,
    // Keeps the named clips loaded (or loading) and frees the rest. Clips load one at a
    // time, in the order given, so the next beat's clip arrives first.
    keepClips(names) {
      wanted = names;
      for (const [name, rec] of clips) {
        if (names.includes(name) || !rec.ready) continue;
        URL.revokeObjectURL(rec.url);
        rec.video.removeAttribute('src'); rec.video.load();
        clips.delete(name);
      }
      pumpClips();
    },
    clip: name => clips.get(name)
  };
}

// Shrinks big pictures, removes a flat green background and trims empty edges so feet sit on the ground.
function prepareSprite(img) {
  const shrink = Math.min(1, 1100 / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * shrink)), h = Math.max(1, Math.round(img.naturalHeight * shrink));
  const work = document.createElement('canvas');
  work.width = w; work.height = h;
  const g = work.getContext('2d', {willReadFrequently:true});
  g.drawImage(img, 0, 0, w, h);
  const pixels = g.getImageData(0, 0, w, h), d = pixels.data;
  const greenAt = (x, y) => {const i = (y * w + x) * 4; return d[i + 1] - Math.max(d[i], d[i + 2]) > 80 && d[i + 3] > 200;};
  const corners = [greenAt(1, 1), greenAt(w - 2, 1), greenAt(1, h - 2), greenAt(w - 2, h - 2)].filter(Boolean).length;
  if (corners >= 3) {
    for (let i = 0; i < d.length; i += 4) {
      const most = Math.max(d[i], d[i + 2]), green = d[i + 1] - most;
      if (green > 70) d[i + 3] = 0;
      else if (green > 22) {d[i + 3] = Math.round(d[i + 3] * (70 - green) / 48); d[i + 1] = most;}
      else if (green > 6) d[i + 1] = most + green * .4;
    }
  }
  let left = w, top = h, right = -1, bottom = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (d[(y * w + x) * 4 + 3] > 24) {
      if (x < left) left = x; if (x > right) right = x;
      if (y < top) top = y; if (y > bottom) bottom = y;
    }
  }
  g.putImageData(pixels, 0, 0);
  if (right < left) return work;
  const out = document.createElement('canvas');
  out.width = right - left + 1; out.height = bottom - top + 1;
  out.getContext('2d').drawImage(work, -left, -top);
  return out;
}

// ---------- Drawing ----------

// Draws a background across world x 0..width and y 0..540.
export function drawBackground(ctx, name, store, labels) {
  const spec = BACKGROUNDS[name];
  const own = store.get(name), img = own || (spec.borrow && store.get(spec.borrow));
  if (img) {
    const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    const s = Math.max(spec.width / iw, WORLD_H / ih);
    ctx.drawImage(img, (spec.width - iw * s) / 2, (WORLD_H - ih * s) / 2, iw * s, ih * s);
    // Keep the rescue ledge under Leo and Dot at their scripted coordinates.
    if (name === 'ch1-ravine-storm') paintedLedge(ctx, img);
    if (name === 'ch1-farm-sunset') farmhousePorch(ctx);
    if (!own) {
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = spec.tint || '#fff';
      ctx.fillRect(0, 0, spec.width, WORLD_H);
      ctx.restore();
      if (labels) tag(ctx, spec.file, 14, 30, 'left');
    }
    return;
  }
  spec.paint(ctx, spec.width);
  if (labels) tag(ctx, spec.file, 14, 30, 'left');
}

// Young Leo, Dot and the other pupils move at their joints. Everyone else is a still picture.
export const hasJoints = name => name.startsWith('leo-cub-') || Boolean(SPRITES[name]?.live);
function jointed(ctx, name, t, moving, reach, quiet) {
  if (name.startsWith('leo-cub-')) return drawCub(ctx, name.slice(8), SPRITES['leo-cub-idle'].h, {t, moving, reach, quiet});
  return false;
}

// Draws one character or prop with its feet at the origin, facing right.
export function drawSprite(ctx, name, store, {t = 0, moving = false, labels = false, reach = 0, quiet} = {}) {
  const shown = shownSprite(name, store), img = store.get(shown);
  if (img && !labels && jointed(ctx, name, t, moving, reach, quiet)) return;
  if (SPRITES[name].painted?.(ctx, store, quiet ? 0 : t, moving && !quiet)) return;
  if (img) {
    const spec = SPRITES[shown];
    const h = spec.h, w = h * img.width / img.height;
    ctx.save();
    if (spec.face < 0) ctx.scale(-1, 1);
    ctx.drawImage(img, -w / 2, -h, w, h);
    ctx.restore();
    if (labels && shown !== name) tag(ctx, SPRITES[name].file, 0, 22, 'center');
    return;
  }
  const spec = SPRITES[name], s = spec.h / (spec.frame || 100);
  ctx.save();
  ctx.scale(s, s);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  spec.draw(ctx, t, moving, quiet);
  ctx.restore();
  if (labels) tag(ctx, spec.file, 0, 22, 'center');
}

// True when a background has a painting to show (its own or a borrowed one).
export function hasBackgroundPicture(name, store) {
  const spec = BACKGROUNDS[name];
  return Boolean(store.get(name) || (spec.borrow && store.get(spec.borrow)));
}

export function isPlaceholder(name, store) {
  return !SPRITES[name]?.live && !store.get(shownSprite(name, store));
}

function tag(ctx, text, x, y, align) {
  ctx.save();
  ctx.font = '600 15px ui-monospace, Menlo, monospace';
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width + 14, left = align === 'center' ? x - w / 2 : x - 7;
  ctx.fillStyle = '#0d1424cc'; ctx.fillRect(left, y - 12, w, 24);
  ctx.fillStyle = '#ffd044'; ctx.fillText(text, x, y);
  ctx.restore();
}

// ---------- Stand-in characters ----------

const CAST = {
  leoCub: {kind:'lion', cub:true, fur:'#f2a93b', shade:'#d9842a', muzzle:'#fde7c0', eye:'#2f7bff', mane:'#f7b833', maneShade:'#e0861c',
    top:'#f3e6c8', bottom:'#7b5a3c', belt:'#8b6a42', neck:'#2f5fd0', tail:true},
  barnabas: {kind:'bear', fur:'#8a5a34', shade:'#6d4426', muzzle:'#cdb9a0', eye:'#e09a2c', armor:true, surcoat:'#2a4fb5', cape:'#1f3c8f',
    big:true, scar:true, shield:true},
  dad: {kind:'lion', fur:'#e0a050', shade:'#c07c34', muzzle:'#f8e2bd', eye:'#2f7bff', mane:'#b0763a', maneShade:'#8d5a26',
    top:'#efe3c6', vest:'#7a5233', bottom:'#6b4a30', tail:true},
  mom: {kind:'lioness', fur:'#f0b65a', shade:'#d29440', muzzle:'#fde9c6', eye:'#2f7bff', scarf:'#f3e6c8', dress:'#c9566b', apron:'#fbf7ee', tail:true},
  bear: {kind:'bear', fur:'#8a5a34', shade:'#6d4426', muzzle:'#cdb9a0', eye:'#2a1a10', armor:true, surcoat:'#2a4fb5', big:true},
  stag: {kind:'stag', fur:'#a9744a', shade:'#86562f', muzzle:'#e8d3b5', eye:'#2a1a10', armor:true, surcoat:'#2a4fb5'},
  lion: {kind:'lion', fur:'#e6a246', shade:'#c78132', muzzle:'#fbe3bc', eye:'#2a1a10', mane:'#c98a2e', maneShade:'#a06a1c', armor:true, surcoat:'#2a4fb5', tail:true},
  badger: {kind:'badger', fur:'#8c8f99', shade:'#6c6f79', muzzle:'#f4f4f4', eye:'#2a1a10', armor:true, surcoat:'#2a4fb5'},
  eagle: {kind:'eagle', fur:'#6b4a2e', shade:'#553a22', muzzle:'#ffffff', eye:'#2a1a10', armor:true, surcoat:'#2a4fb5'}
};

// Pose angles are in radians: 0 hangs straight down, positive swings forward.
const POSES = {
  idle:{armF:.18, armB:-.15},
  run:{lean:.2, armF:-.9, armB:.9, legF:.7, legB:-.6, cycle:true, mood:'brave'},
  wave:{armF:2.75, armB:-.25, item:'flag', mood:'wow', waveArm:true},
  reach:{lie:true, armF:2.95, armB:2.55, mood:'brave'},
  carry:{armF:1.2, armB:1.05, item:'dot', cycle:true},
  awe:{armF:2.25, armB:.25, item:'scroll', mood:'wow', look:-.28},
  stand:{armF:.3, armB:-.12, item:'helmet', mood:'gentle'},
  kneel:{kneel:true, armF:1.3, armB:.12, item:'scroll', mood:'gentle'},
  march:{armF:.2, armB:-.2, cycle:true, mood:'brave'},
  banner:{armF:1.2, armB:-.2, item:'banner', cycle:true, mood:'brave'},
  cheer:{armF:2.6, armB:.1, mood:'happy', waveArm:true},
  clasp:{armF:1.15, armB:1.0, mood:'happy'}
};

function path(ctx, fill, draw, width = 2.2) {
  ctx.beginPath(); draw();
  if (fill) {ctx.fillStyle = fill; ctx.fill();}
  ctx.lineWidth = width; ctx.strokeStyle = INK; ctx.stroke();
}
function rr(ctx, x, y, w, h, r) {
  ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h);
}
// A limb hanging from (x, y), swung forward by angle.
function limb(ctx, x, y, angle, len, width, color, end, endColor, endDraw) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(-angle);
  path(ctx, color, () => rr(ctx, -width / 2, -width / 2, width, len + width / 2, width / 2));
  if (end) path(ctx, endColor, () => ctx.ellipse(0, len, end, end * .82, 0, 0, Math.PI * 2));
  if (endDraw) {ctx.translate(0, len); endDraw();}
  ctx.restore();
}
function leg(ctx, x, y, thigh, shin, len, width, color, foot) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(-thigh);
  path(ctx, color, () => rr(ctx, -width / 2, -width / 2, width, len / 2 + width / 2, width / 2));
  ctx.translate(0, len / 2); ctx.rotate(thigh - shin);
  path(ctx, color, () => rr(ctx, -width / 2, -width / 2, width, len / 2 + width / 2, width / 2));
  ctx.translate(0, len / 2); ctx.rotate(shin);
  path(ctx, foot, () => ctx.ellipse(width * .25, 0, width * .7, width * .42, 0, 0, Math.PI * 2));
  ctx.restore();
}

function puppet(ctx, who, poseName, t, moving) {
  const pose = POSES[poseName];
  const cub = who.cub, big = who.big;
  // Body plan in a 100-unit frame.
  const legLen = cub ? 27 : 36, hipY = -legLen, torsoTop = cub ? -61 : -77, torsoW = cub ? 32 : big ? 48 : 34;
  const shoulderY = torsoTop + (cub ? 5 : 6), armLen = cub ? 24 : 31, armW = cub ? 9 : big ? 14 : 10, legW = cub ? 11 : big ? 16 : 12;
  const headR = cub ? 20 : big ? 14 : 12.5, headY = torsoTop - headR * (cub ? .82 : .95);
  let armF = pose.armF ?? 0, armB = pose.armB ?? 0, legF = pose.legF ?? .05, legB = pose.legB ?? -.05, lean = pose.lean ?? 0;
  if (pose.cycle && moving) {
    const p = Math.sin(t * 13);
    legF = p * .75; legB = -p * .75;
    if (poseName === 'run' || poseName === 'march') {armF = -p * .9; armB = p * .9;}
  }
  if (pose.waveArm) armF += Math.sin(t * 9) * .22;
  ctx.save();
  if (pose.lie) {ctx.translate(-44, -torsoW / 2 - 3); ctx.rotate(Math.PI / 2);}
  const kneel = pose.kneel;
  const drop = kneel ? legLen * .45 : 0;
  ctx.translate(0, drop);
  ctx.rotate(lean);
  const furLeg = who.armor ? '#cfd6e3' : who.bottom || who.fur;
  const foot = who.armor ? '#9aa6b8' : who.fur;
  // Cape and tail sit behind everything.
  if (who.cape) {
    const sway = Math.sin(t * 2.4) * 3 + (moving ? -6 : 0);
    path(ctx, who.cape, () => {ctx.moveTo(-torsoW * .45, shoulderY); ctx.quadraticCurveTo(-torsoW * .9 + sway, -40, -torsoW * .95 + sway, hipY + 26 - drop);
      ctx.lineTo(torsoW * .1, hipY + 20 - drop); ctx.lineTo(torsoW * .3, shoulderY); ctx.closePath();});
  }
  if (who.shield && !kneel) path(ctx, who.surcoat, () => ctx.arc(-torsoW * .42, torsoTop + 22, torsoW * .45, 0, Math.PI * 2));
  if (who.tail) {
    const wag = Math.sin(t * 3) * 4;
    ctx.save();
    ctx.lineWidth = cub ? 7 : 6; ctx.strokeStyle = INK;
    const tail = () => {ctx.beginPath(); ctx.moveTo(-torsoW * .4, hipY - 4); ctx.quadraticCurveTo(-torsoW * 1.1, hipY - 6, -torsoW * 1.05 + wag, hipY - 24);};
    tail(); ctx.stroke(); ctx.lineWidth = cub ? 3.6 : 3; ctx.strokeStyle = who.fur; tail(); ctx.stroke();
    path(ctx, who.mane || who.shade, () => ctx.ellipse(-torsoW * 1.05 + wag, hipY - 26, 4.5, 6, .3, 0, Math.PI * 2));
    ctx.restore();
  }
  const back = who.armor ? '#aeb8c9' : who.top ? shadeOf(who.top) : who.shade;
  const armColor = who.armor ? '#cfd6e3' : who.top || who.fur;
  // Back arm and back leg.
  limb(ctx, -torsoW * .18, shoulderY, armB, armLen, armW, shadeOf(armColor), armW * .62, who.armor ? '#9aa6b8' : who.shade);
  if (kneel) leg(ctx, -torsoW * .15, hipY, -.2, -1.5, legLen, legW, shadeOf(furLeg), foot);
  else leg(ctx, -torsoW * .15, hipY, legB, legB, legLen, legW, shadeOf(furLeg), foot);
  // Body.
  const bodyColor = who.armor ? '#d7dde8' : who.dress || who.top;
  path(ctx, bodyColor, () => rr(ctx, -torsoW / 2, torsoTop, torsoW, hipY - torsoTop + 6, cub ? 12 : 9));
  if (who.dress) {
    path(ctx, who.dress, () => {ctx.moveTo(-torsoW / 2, hipY - 4); ctx.lineTo(torsoW / 2, hipY - 4); ctx.lineTo(torsoW * .7, hipY + 22); ctx.lineTo(-torsoW * .7, hipY + 22); ctx.closePath();});
    path(ctx, who.apron, () => rr(ctx, -2, torsoTop + 14, torsoW * .48, hipY - torsoTop + 10, 4));
  }
  if (who.vest) path(ctx, who.vest, () => {ctx.moveTo(-torsoW / 2, torsoTop + 3); ctx.lineTo(-2, torsoTop + 3); ctx.lineTo(4, hipY + 2); ctx.lineTo(-torsoW / 2, hipY + 2); ctx.closePath();});
  if (who.armor) {
    path(ctx, who.surcoat, () => {ctx.moveTo(-torsoW * .32, torsoTop + 8); ctx.lineTo(torsoW * .38, torsoTop + 8); ctx.lineTo(torsoW * .42, hipY + 12); ctx.lineTo(-torsoW * .36, hipY + 12); ctx.closePath();});
    crownMark(ctx, torsoW * .04, torsoTop + 22, torsoW * .16);
  }
  if (who.belt) path(ctx, who.belt, () => rr(ctx, -torsoW / 2, hipY - 8, torsoW, 4, 2), 1.6);
  if (who.neck) path(ctx, who.neck, () => {ctx.moveTo(-torsoW * .32, torsoTop + 1); ctx.lineTo(torsoW * .42, torsoTop + 1); ctx.lineTo(torsoW * .12, torsoTop + 13); ctx.closePath();});
  // Front leg.
  if (kneel) leg(ctx, torsoW * .2, hipY, 1.45, 0, legLen, legW, furLeg, foot);
  else if (!who.dress || moving) leg(ctx, torsoW * .15, hipY, legF, legF, legLen, legW, furLeg, foot);
  else leg(ctx, torsoW * .15, hipY, .02, .02, legLen, legW, furLeg, foot);
  // Head.
  ctx.save();
  ctx.translate(torsoW * .1, headY);
  ctx.rotate(pose.look || 0);
  head(ctx, who, headR, pose.mood || 'happy', t);
  ctx.restore();
  // Dot in his arms, then the front arm on top.
  if (pose.item === 'dot') drawDot(ctx, 'held', torsoW * .5, hipY + 18, 52, {t, face:1});
  const item = pose.item === 'flag' ? () => flagItem(ctx, t) : pose.item === 'scroll' ? () => scrollItem(ctx)
    : pose.item === 'helmet' ? () => helmetItem(ctx) : pose.item === 'banner' ? () => bannerItem(ctx, t) : null;
  limb(ctx, torsoW * .2, shoulderY, armF, armLen, armW, armColor, armW * .62, who.armor ? '#b5c0d0' : who.fur, item);
  ctx.restore();
}

function shadeOf(hex) {
  const n = parseInt(hex.slice(1), 16);
  const f = c => Math.round(c * .8).toString(16).padStart(2, '0');
  return '#' + f(n >> 16) + f(n >> 8 & 255) + f(n & 255);
}

function head(ctx, who, r, mood, t) {
  const k = who.kind;
  if (k === 'lion' && !who.cub) {
    path(ctx, who.mane, () => spikes(ctx, -r * .1, 0, r * 1.65, r * 1.25, 14, 0));
  }
  if (who.cub) path(ctx, who.mane, () => spikes(ctx, -r * .35, -r * .45, r * 1.1, r * .85, 9, -1.2));
  // Ears.
  if (k === 'bear' || k === 'lion' || k === 'lioness' || k === 'badger') {
    for (const x of [-.55, .35]) path(ctx, who.fur, () => ctx.arc(r * x, -r * .82, r * .32, 0, Math.PI * 2));
  }
  if (k === 'stag') {
    ctx.save(); ctx.lineWidth = 3.2; ctx.strokeStyle = '#6b4a2a';
    ctx.beginPath(); ctx.moveTo(-r * .2, -r * .8); ctx.lineTo(-r * .6, -r * 2); ctx.moveTo(-r * .45, -r * 1.5); ctx.lineTo(-r * 1.05, -r * 1.8);
    ctx.moveTo(r * .25, -r * .85); ctx.lineTo(r * .5, -r * 2.05); ctx.moveTo(r * .42, -r * 1.55); ctx.lineTo(r * .95, -r * 1.85); ctx.stroke(); ctx.restore();
    path(ctx, who.fur, () => ctx.ellipse(-r * .85, -r * .45, r * .45, r * .2, -.4, 0, Math.PI * 2));
  }
  path(ctx, who.fur, () => ctx.arc(0, 0, r, 0, Math.PI * 2));
  if (k === 'lioness') {
    path(ctx, who.scarf, () => {ctx.arc(0, -r * .08, r * 1.05, Math.PI * 1.02, Math.PI * 1.98); ctx.lineTo(r * .9, -r * .12); ctx.quadraticCurveTo(0, -r * .55, -r * 1.02, -r * .05); ctx.closePath();});
    path(ctx, who.scarf, () => ctx.ellipse(-r * 1.05, r * .1, r * .28, r * .2, .6, 0, Math.PI * 2));
  }
  if (who.cub) path(ctx, who.mane, () => spikes(ctx, r * .05, -r * .78, r * .62, r * .42, 6, -1.5));
  if (k === 'badger') {
    ctx.fillStyle = '#26232e';
    ctx.beginPath(); ctx.ellipse(r * .2, -r * .15, r * .85, r * .3, -.25, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f4f4f4';
    ctx.beginPath(); ctx.ellipse(r * .15, -r * .48, r * .95, r * .2, -.2, 0, Math.PI * 2); ctx.fill();
  }
  if (k === 'eagle') {
    path(ctx, '#ffffff', () => ctx.arc(0, 0, r, 0, Math.PI * 2));
    path(ctx, '#f6c234', () => {ctx.moveTo(r * .55, -r * .15); ctx.quadraticCurveTo(r * 1.55, -r * .2, r * 1.3, r * .45); ctx.quadraticCurveTo(r * .9, r * .2, r * .55, r * .35); ctx.closePath();});
  } else {
    path(ctx, who.muzzle, () => ctx.ellipse(r * .52, r * .3, r * .5, r * .36, 0, 0, Math.PI * 2), 1.8);
    path(ctx, '#2a1f2b', () => ctx.ellipse(r * .92, r * .14, r * .15, r * .11, 0, 0, Math.PI * 2), 1.2);
  }
  // Eyes: big and bright for the cub.
  const ey = -r * .12, size = who.cub ? r * .24 : r * .16;
  const blink = Math.sin(t * 1.3) > .985;
  for (const [x, s] of [[r * .38, 1], [-r * .12, .78]]) {
    if (blink) {ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(x - size * s, ey); ctx.lineTo(x + size * s, ey); ctx.stroke(); continue;}
    path(ctx, '#ffffff', () => ctx.ellipse(x, ey, size * s * .9, size * 1.15, 0, 0, Math.PI * 2), 1.6);
    ctx.fillStyle = who.eye; ctx.beginPath(); ctx.ellipse(x + size * .15, ey + size * .1, size * s * .62, size * .85, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#101020'; ctx.beginPath(); ctx.ellipse(x + size * .2, ey + size * .15, size * s * .3, size * .45, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x - size * .1, ey - size * .35, size * .26, 0, Math.PI * 2); ctx.fill();
  }
  if (mood === 'brave') {
    ctx.lineWidth = 2.4; ctx.strokeStyle = INK;
    ctx.beginPath(); ctx.moveTo(r * .12, ey - size * 1.5); ctx.lineTo(r * .62, ey - size * 1.1); ctx.stroke();
  }
  if (who.scar) {ctx.lineWidth = 1.6; ctx.strokeStyle = '#5a2a20'; ctx.beginPath(); ctx.moveTo(r * .2, ey - size * 2.2); ctx.lineTo(r * .5, ey - size * .6); ctx.stroke();}
  // Mouth.
  ctx.lineWidth = 1.8; ctx.strokeStyle = INK;
  if (mood === 'wow') path(ctx, '#7a2236', () => ctx.ellipse(r * .6, r * .62, r * .12, r * .15, 0, 0, Math.PI * 2), 1.6);
  else {ctx.beginPath(); ctx.arc(r * .58, r * .42, r * .22, .25, Math.PI - .5); ctx.stroke();}
  if (who.cub && mood !== 'wow') {ctx.fillStyle = '#ff8a8a66'; ctx.beginPath(); ctx.ellipse(r * .05, r * .32, r * .2, r * .12, 0, 0, Math.PI * 2); ctx.fill();}
}

// A spiky mane shape around (x, y).
function spikes(ctx, x, y, rx, ry, n, start) {
  for (let i = 0; i <= n * 2; i++) {
    const a = start + i / (n * 2) * Math.PI * 2, out = i % 2 ? .78 : 1.08;
    const px = x + Math.cos(a) * rx * out, py = y + Math.sin(a) * ry * out;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath();
}

function crownMark(ctx, x, y, s) {
  path(ctx, '#ffcf3f', () => {ctx.moveTo(x - s, y + s * .5); ctx.lineTo(x - s, y - s * .5); ctx.lineTo(x - s * .45, y); ctx.lineTo(x, y - s * .8);
    ctx.lineTo(x + s * .45, y); ctx.lineTo(x + s, y - s * .5); ctx.lineTo(x + s, y + s * .5); ctx.closePath();}, 1.2);
}

// Items are drawn at the hand, pointing along the arm.
function flagItem(ctx, t) {
  path(ctx, '#8b5a2b', () => rr(ctx, -1.6, -4, 3.2, 44, 1.5), 1.4);
  const w = Math.sin(t * 8) * 3;
  path(ctx, '#2f5fd0', () => {ctx.moveTo(1.6, 40); ctx.quadraticCurveTo(12, 38 + w, 24, 42 + w); ctx.lineTo(24, 26 + w); ctx.quadraticCurveTo(12, 22 - w, 1.6, 26); ctx.closePath();}, 1.6);
  crownMark(ctx, 12, 33, 4);
}
function scrollItem(ctx) {
  path(ctx, '#f3e3b6', () => rr(ctx, -4, -2, 8, 22, 3), 1.6);
  path(ctx, '#2f5fd0', () => rr(ctx, -5, 8, 10, 3, 1), 1);
  path(ctx, '#ffcf3f', () => ctx.arc(0, 14, 2.6, 0, Math.PI * 2), 1);
}
function helmetItem(ctx) {
  path(ctx, '#d7dde8', () => {ctx.arc(0, 8, 11, Math.PI, 0); ctx.lineTo(11, 14); ctx.lineTo(-11, 14); ctx.closePath();});
  path(ctx, '#2f5fd0', () => ctx.ellipse(0, -4, 3, 6, 0, 0, Math.PI * 2), 1.2);
}
function bannerItem(ctx, t) {
  path(ctx, '#8b5a2b', () => rr(ctx, -1.8, -6, 3.6, 76, 1.6), 1.4);
  const w = Math.sin(t * 4) * 4;
  path(ctx, '#2a4fb5', () => {ctx.moveTo(1.8, 70); ctx.lineTo(30, 68 + w); ctx.lineTo(24, 58 + w); ctx.lineTo(30, 48 + w); ctx.lineTo(1.8, 50); ctx.closePath();}, 1.6);
  crownMark(ctx, 13, 59, 5);
}

function parents(ctx, t, moving) {
  ctx.save(); ctx.translate(-24, 0); puppet(ctx, CAST.dad, 'cheer', t, moving); ctx.restore();
  ctx.save(); ctx.translate(26, 0); ctx.scale(.94, .94); puppet(ctx, CAST.mom, 'clasp', t + 1.7, moving); ctx.restore();
}

// The column of knights: Sir Barnabas's painting leads, and the same painting in other furs marches behind him.
const FURS = {grey:['#23222c', '#7f8494', '#e4e8f0'], gold:['#3a1f0c', '#c98a34', '#ffe3a0'], dark:['#140d10', '#54372f', '#b28f78'], cream:['#4a3524', '#cdb089', '#fff4dc']};
const furred = {};
function inFur(img, fur) {
  if (!fur) return img; if (furred[fur]?.from === img) return furred[fur].sheet;
  const s = document.createElement('canvas'); s.width = img.width; s.height = img.height; const g = s.getContext('2d', {willReadFrequently:true}); g.drawImage(img, 0, 0);
  const all = g.getImageData(0, 0, s.width, s.height), d = all.data, ramp = FURS[fur].map(c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)));
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], gr = d[i + 1], b = d[i + 2], warm = Math.min(1, Math.max(0, (r - b - 22) / 26)), gilt = r > 176 && gr > 128 && r - b > 78; if (!warm || gilt || gr < b - 4) continue;
    const L = (r * .3 + gr * .59 + b * .11) / 210, k = Math.min(1, L) * 2, a = ramp[k < 1 ? 0 : 1], z = ramp[k < 1 ? 1 : 2], f = k < 1 ? k : k - 1; for (let j = 0; j < 3; j++) d[i + j] += ((a[j] + (z[j] - a[j]) * f) - d[i + j]) * warm;
  }
  g.putImageData(all, 0, 0); furred[fur] = {from:img, sheet:s}; return s;
}
function paintedKnights(ctx, store, t, moving) {
  const img = store.get('barnabas-stand'); if (!img) return false;
  // Keep Sir Barnabas in front of the smaller recruits, directly under his speech anchor.
  const recruits = store.get('knights-marching');
  if (recruits) {
    const rise = moving ? Math.abs(Math.sin(t * 5.4 - .55)) * 4 : 0;
    ctx.drawImage(recruits, -248, -168 - rise, 325, 166);
  }
  const formation = recruits ? [[128, 212, '', 0]] : [[-190, 158, 'cream', 0], [-124, 164, 'dark', 1], [-52, 160, 'gold', 0], [20, 168, 'grey', 1], [128, 212, '', 0]];
  for (const [x, h, fur, flag] of formation) {
    const beat = t * 5.4 + x * .05, w = h * img.width / img.height; ctx.save(); ctx.translate(x, moving ? -Math.abs(Math.sin(beat)) * h * .035 : 0); ctx.rotate(moving ? Math.sin(beat) * .035 : 0); if (!moving) ctx.scale(1, 1 + .008 * Math.sin(t * 2.2 + x));
    if (flag) {ctx.save(); ctx.translate(w * .34, -h * .5); ctx.rotate(.06); ctx.scale(1.9, -1.9); bannerItem(ctx, t + x); ctx.restore();}
    ctx.scale(-1, 1); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(inFur(img, fur), -w / 2, -h, w, h); ctx.restore();
  }
  return true;
}

function knights(ctx, t, moving) {
  const row = [[CAST.eagle, 'march'], [CAST.badger, 'banner'], [CAST.lion, 'march'], [CAST.stag, 'banner'], [CAST.bear, 'march']];
  row.forEach(([who, pose], i) => {
    ctx.save(); ctx.translate((i - 2) * 58, 0);
    puppet(ctx, who, pose, t + i * .45, moving);
    ctx.restore();
  });
}

function scrollProp(ctx, t) {
  const glow = .5 + Math.sin(t * 3) * .2;
  ctx.save();
  ctx.fillStyle = `rgba(255,214,90,${glow * .35})`;
  ctx.beginPath(); ctx.arc(0, -20, 24, 0, Math.PI * 2); ctx.fill();
  path(ctx, '#f6e7bd', () => rr(ctx, -18, -34, 36, 26, 3), 1.8);
  path(ctx, '#e8d29c', () => rr(ctx, -21, -38, 42, 8, 4), 1.8);
  path(ctx, '#e8d29c', () => rr(ctx, -21, -12, 42, 8, 4), 1.8);
  path(ctx, '#2f5fd0', () => rr(ctx, -3, -38, 6, 34, 1), 1.2);
  path(ctx, '#ffcf3f', () => ctx.arc(0, -12, 6, 0, Math.PI * 2), 1.4);
  ctx.restore();
}

// ---------- Stand-in backgrounds ----------

// Seeded random numbers keep the painted scenery the same every time.
function seeded(seed) {
  return () => {seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646;};
}
function sky(ctx, w, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, 380);
  stops.forEach(([at, color]) => g.addColorStop(at, color));
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, WORLD_H);
}
function ridge(ctx, w, base, amp, waves, phase, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, WORLD_H);
  for (let x = 0; x <= w; x += 12) ctx.lineTo(x, base - Math.sin(x / w * Math.PI * waves + phase) * amp - Math.sin(x / w * Math.PI * waves * 2.3 + phase * 2) * amp * .35);
  ctx.lineTo(w, WORLD_H); ctx.closePath(); ctx.fill();
}
function cloud(ctx, x, y, s, color) {
  ctx.fillStyle = color; ctx.beginPath();
  for (const [dx, dy, r] of [[0, 0, 26], [28, -10, 30], [58, 0, 24], [30, 8, 26]]) {ctx.moveTo(x + dx * s + r * s, y + dy * s); ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2);}
  ctx.fill();
}
function mountain(ctx, x, w, peakY, color, snow) {
  ctx.fillStyle = color; ctx.beginPath();
  ctx.moveTo(x - w * .55, 380); ctx.lineTo(x - w * .12, peakY + 40); ctx.lineTo(x, peakY); ctx.lineTo(x + w * .14, peakY + 30); ctx.lineTo(x + w * .6, 380); ctx.closePath(); ctx.fill();
  ctx.fillStyle = snow; ctx.beginPath();
  ctx.moveTo(x - w * .1, peakY + 36); ctx.lineTo(x, peakY); ctx.lineTo(x + w * .12, peakY + 28); ctx.lineTo(x + w * .05, peakY + 34); ctx.lineTo(x - w * .03, peakY + 26); ctx.closePath(); ctx.fill();
}
function castle(ctx, x, y, s, lit, glow) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (glow) {const g = ctx.createRadialGradient(0, -20, 5, 0, -20, 110); g.addColorStop(0, glow); g.addColorStop(1, 'rgba(255,220,140,0)'); ctx.fillStyle = g; ctx.fillRect(-120, -140, 240, 240);}
  const wall = '#eef0f6', shade = '#c9cfdd', roof = '#2f5fd0';
  ctx.lineWidth = 1.5; ctx.strokeStyle = '#3b3f5c';
  const tower = (tx, ty, tw, th) => {
    ctx.fillStyle = wall; ctx.fillRect(tx - tw / 2, ty - th, tw, th); ctx.strokeRect(tx - tw / 2, ty - th, tw, th);
    ctx.fillStyle = roof; ctx.beginPath(); ctx.moveTo(tx - tw * .65, ty - th); ctx.lineTo(tx, ty - th - tw * 1.3); ctx.lineTo(tx + tw * .65, ty - th); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#8b5a2b'; ctx.beginPath(); ctx.moveTo(tx, ty - th - tw * 1.3); ctx.lineTo(tx, ty - th - tw * 1.3 - 12); ctx.stroke();
    ctx.fillStyle = '#ffcf3f'; ctx.beginPath(); ctx.moveTo(tx, ty - th - tw * 1.3 - 12); ctx.lineTo(tx + 10, ty - th - tw * 1.3 - 9); ctx.lineTo(tx, ty - th - tw * 1.3 - 6); ctx.fill();
    ctx.strokeStyle = '#3b3f5c';
    ctx.fillStyle = lit ? '#ffd97a' : '#3b4570'; ctx.fillRect(tx - 2.5, ty - th * .7, 5, 8);
  };
  ctx.fillStyle = shade; ctx.fillRect(-46, -34, 92, 34); ctx.strokeRect(-46, -34, 92, 34);
  for (let i = -46; i < 46; i += 10) {ctx.fillStyle = shade; ctx.fillRect(i, -40, 6, 6);}
  tower(-44, 0, 18, 58); tower(44, 0, 18, 58); tower(0, -10, 24, 78); tower(-20, 0, 14, 44); tower(22, 0, 14, 44);
  ctx.fillStyle = '#4a3a2c'; ctx.beginPath(); ctx.arc(0, -6, 7, Math.PI, 0); ctx.lineTo(7, 0); ctx.lineTo(-7, 0); ctx.fill();
  ctx.restore();
}
function house(ctx, x, y, lit) {
  ctx.save(); ctx.translate(x, y);
  ctx.lineWidth = 2.4; ctx.strokeStyle = INK;
  ctx.fillStyle = '#4a4440'; ctx.fillRect(68, -150, 18, 40); ctx.strokeRect(68, -150, 18, 40);
  ctx.fillStyle = '#cdbd9f'; ctx.fillRect(-10, -100, 190, 100); ctx.strokeRect(-10, -100, 190, 100);
  ctx.save(); ctx.beginPath(); ctx.rect(-10, -100, 190, 100); ctx.clip();
  ctx.strokeStyle = '#a3937a'; ctx.lineWidth = 1.2;
  for (let r = 0; r < 5; r++) for (let c = -1; c < 8; c++) ctx.strokeRect(-10 + c * 24 + (r % 2) * 12, -100 + r * 20, 24, 20);
  ctx.restore();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
  ctx.fillStyle = '#d9a24a'; ctx.beginPath(); ctx.moveTo(-34, -96); ctx.lineTo(30, -170); ctx.lineTo(140, -170); ctx.lineTo(204, -96); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#b07c2c'; ctx.lineWidth = 1.4;
  for (let i = 0; i < 14; i++) {ctx.beginPath(); ctx.moveTo(-20 + i * 16, -100); ctx.lineTo(36 + i * 7.2, -166); ctx.stroke();}
  ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
  ctx.fillStyle = '#7a4a2a'; ctx.beginPath(); ctx.moveTo(62, 0); ctx.lineTo(62, -58); ctx.arc(80, -58, 18, Math.PI, 0); ctx.lineTo(98, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  for (const wx of [14, 132]) {ctx.fillStyle = lit ? '#ffd97a' : '#8fb4d9'; ctx.fillRect(wx, -72, 30, 28); ctx.strokeRect(wx, -72, 30, 28);
    ctx.beginPath(); ctx.moveTo(wx + 15, -72); ctx.lineTo(wx + 15, -44); ctx.moveTo(wx, -58); ctx.lineTo(wx + 30, -58); ctx.stroke();}
  ctx.restore();
}
function barn(ctx, x, y, dark) {
  ctx.save(); ctx.translate(x, y);
  ctx.lineWidth = 2.4; ctx.strokeStyle = INK;
  ctx.fillStyle = dark ? '#8e2f2a' : '#c0392b'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -92); ctx.lineTo(70, -140); ctx.lineTo(140, -92); ctx.lineTo(140, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#5b3a2a'; ctx.beginPath(); ctx.moveTo(-8, -88); ctx.lineTo(70, -146); ctx.lineTo(148, -88); ctx.lineTo(140, -84); ctx.lineTo(70, -134); ctx.lineTo(0, -84); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f2ece0'; ctx.fillRect(40, -62, 60, 62); ctx.strokeRect(40, -62, 60, 62);
  ctx.strokeStyle = dark ? '#8e2f2a' : '#c0392b'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(44, -58); ctx.lineTo(96, -4); ctx.moveTo(96, -58); ctx.lineTo(44, -4); ctx.stroke();
  ctx.restore();
}
function fence(ctx, x1, x2, y) {
  ctx.lineWidth = 2; ctx.strokeStyle = INK;
  ctx.fillStyle = '#d8b98a';
  for (const ry of [-34, -18]) {ctx.fillRect(x1, y + ry, x2 - x1, 6); ctx.strokeRect(x1, y + ry, x2 - x1, 6);}
  for (let x = x1; x <= x2; x += 46) {ctx.fillStyle = '#b48a58'; ctx.fillRect(x - 4, y - 44, 8, 44); ctx.strokeRect(x - 4, y - 44, 8, 44);}
}
function oak(ctx, x, y, s, color, shade) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.lineWidth = 2.4; ctx.strokeStyle = INK;
  ctx.fillStyle = '#6b4a2e'; ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(-7, -70); ctx.lineTo(7, -70); ctx.lineTo(14, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = shade; ctx.beginPath();
  for (const [cx, cy, r] of [[-38, -92, 34], [0, -120, 42], [40, -94, 34], [0, -80, 36]]) {ctx.moveTo(cx + r, cy); ctx.arc(cx, cy, r, 0, Math.PI * 2);}
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = color; ctx.beginPath();
  for (const [cx, cy, r] of [[-34, -98, 24], [2, -128, 30], [36, -100, 24]]) {ctx.moveTo(cx + r, cy); ctx.arc(cx, cy, r, 0, Math.PI * 2);}
  ctx.fill();
  ctx.restore();
}
function flowers(ctx, w, top, bottom, seed, colors) {
  const rand = seeded(seed);
  for (let i = 0; i < w / 7; i++) {
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath(); ctx.arc(rand() * w, top + rand() * (bottom - top), 1.6 + rand() * 2, 0, Math.PI * 2); ctx.fill();
  }
}
function road(ctx, w, top, color, rut) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, top + 6);
  for (let x = 0; x <= w; x += 30) ctx.lineTo(x, top + Math.sin(x / 140) * 4);
  ctx.lineTo(w, WORLD_H); ctx.lineTo(0, WORLD_H); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = rut; ctx.lineWidth = 3;
  for (const y of [top + 28, top + 52]) {ctx.beginPath(); ctx.moveTo(0, y); for (let x = 0; x <= w; x += 30) ctx.lineTo(x, y + Math.sin(x / 160 + y) * 3); ctx.stroke();}
}
function grassEdge(ctx, w, y, color, seed) {
  const rand = seeded(seed);
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, WORLD_H);
  for (let x = 0; x <= w; x += 9) ctx.lineTo(x, y - rand() * 16);
  ctx.lineTo(w, WORLD_H); ctx.closePath(); ctx.fill();
}

function paintFarm(ctx, w, storm) {
  sky(ctx, w, storm ? [[0, '#2c3150'], [.55, '#4e5574'], [1, '#6e7290']] : [[0, '#6f86d6'], [.5, '#f3a7b9'], [.82, '#ffd59a'], [1, '#fff0c4']]);
  if (!storm) {
    const sun = ctx.createRadialGradient(w * .6, 300, 10, w * .6, 300, 150);
    sun.addColorStop(0, '#fff6d0'); sun.addColorStop(.25, 'rgba(255,230,160,.85)'); sun.addColorStop(1, 'rgba(255,200,140,0)');
    ctx.fillStyle = sun; ctx.fillRect(0, 0, w, WORLD_H);
    ctx.fillStyle = '#fff7d8'; ctx.beginPath(); ctx.arc(w * .6, 300, 34, 0, Math.PI * 2); ctx.fill();
  }
  const cl = storm ? '#3b4060' : 'rgba(255,240,245,.75)';
  for (const [x, y, s] of [[.08, 70, 1], [.32, 110, .8], [.52, 60, 1.2], [.78, 150, .7]]) cloud(ctx, w * x, y, s, cl);
  if (storm) for (const [x, y, s] of [[.2, 40, 1.6], [.6, 90, 1.8], [.9, 50, 1.5]]) cloud(ctx, w * x, y, s, '#2a2e48');
  mountain(ctx, w * .87, w * .5, 150, storm ? '#4a4f6e' : '#8d8fc6', storm ? '#7b809e' : '#f2f0ff');
  castle(ctx, w * .87, 158, .78, storm, storm ? null : 'rgba(255,236,170,.55)');
  ridge(ctx, w, 318, 16, 3, .6, storm ? '#3f5a4c' : '#79b27c');
  ridge(ctx, w, 352, 12, 4, 2.1, storm ? '#4a6b50' : '#8ccb6c');
  flowers(ctx, w, 345, 430, 11, storm ? ['#6b7d8f', '#8a7d9a'] : ['#ffffff', '#ffd1e3', '#ffe680', '#c9b6ff']);
  // A creek near the oak tree.
  ctx.fillStyle = storm ? '#4c6a8a' : '#7cc3ea';
  ctx.beginPath(); ctx.ellipse(w * .9, 412, 140, 12, -.04, 0, Math.PI * 2); ctx.fill();
  oak(ctx, w * .73, 420, 1.05, storm ? '#3f6a42' : '#5fa04e', storm ? '#2f5234' : '#4a8540');
  house(ctx, 160, 432, storm);
  barn(ctx, 390, 432, storm);
  fence(ctx, 560, 880, 440);
  road(ctx, w, 446, storm ? '#7d6a52' : '#d4b17e', storm ? '#6a5843' : '#b8925e');
  grassEdge(ctx, w, 540, storm ? '#3c5a40' : '#6fae55', 5);
  if (storm) {ctx.fillStyle = 'rgba(80,110,150,.35)'; for (const [x, rx] of [[220, 70], [700, 90], [1050, 60]]) {ctx.beginPath(); ctx.ellipse(x, 500, rx, 7, 0, 0, Math.PI * 2); ctx.fill();}}
}

function paintRavine(ctx, w) {
  sky(ctx, w, [[0, '#262a45'], [.6, '#454b6a'], [1, '#5d6282']]);
  for (const [x, y, s] of [[.1, 60, 1.6], [.45, 40, 2], [.8, 80, 1.7]]) cloud(ctx, w * x, y, s, '#2d314d');
  // Far cliffs and the misty drop.
  ctx.fillStyle = '#3a3f5a'; ctx.beginPath(); ctx.moveTo(w * .55, WORLD_H); ctx.lineTo(w * .6, 230); ctx.lineTo(w * .72, 200); ctx.lineTo(w * .85, 240); ctx.lineTo(w, 210); ctx.lineTo(w, WORLD_H); ctx.fill();
  const mist = ctx.createLinearGradient(0, 300, 0, WORLD_H);
  mist.addColorStop(0, 'rgba(150,160,190,0)'); mist.addColorStop(1, 'rgba(170,180,205,.85)');
  ctx.fillStyle = mist; ctx.fillRect(w * .45, 300, w * .55, 240);
  ravineLedge(ctx);
}

// The same ledge cut from the painting's own rocks, so it looks like part of the picture.
function paintedLedge(ctx, img) {
  const rock = (pts, sx, sy, sw, sh) => {
    const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]), x = Math.min(...xs), y = Math.min(...ys), w = Math.max(...xs) - x, h = Math.max(...ys) - y;
    ctx.save(); ctx.beginPath(); pts.forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.closePath(); ctx.save(); ctx.clip(); ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
    const light = ctx.createLinearGradient(0, y, 0, y + h); light.addColorStop(0, 'rgba(126,176,205,.5)'); light.addColorStop(.3, 'rgba(90,130,170,.2)'); light.addColorStop(1, 'rgba(8,14,34,.35)'); ctx.fillStyle = light; ctx.fillRect(x, y, w, h); ctx.restore();
    ctx.lineJoin = 'round'; ctx.lineWidth = 2.6; ctx.strokeStyle = '#0a1226'; ctx.stroke(); ctx.restore();
  };
  rock([[446, 477], [520, 474], [640, 476], [742, 473], [826, 476], [852, 486], [806, 497], [748, 499], [700, 508], [640, 506], [588, 516], [520, 524], [452, 530]], 240, 520, 290, 70);
  rock([[-6, 474], [120, 471], [260, 475], [380, 472], [474, 476], [486, 492], [478, 508], [500, 524], [488, 546], [-6, 546]], 205, 512, 330, 124);
  // Cracks where it will give way, and wind-blown grass along the top.
  ctx.lineCap = 'round'; ctx.lineWidth = 1.8; ctx.strokeStyle = '#081022'; for (const x of [566, 652, 744]) {ctx.beginPath(); ctx.moveTo(x, 477); ctx.lineTo(x + 7, 487); ctx.lineTo(x + 1, 495); ctx.lineTo(x + 6, 503); ctx.stroke();}
  const rand = seeded(23); for (let x = 2; x < 470; x += 4 + rand() * 5) {const tall = 5 + rand() * 9, lean = 3 + rand() * 6; ctx.lineWidth = 1.6 + rand(); ctx.strokeStyle = rand() < .4 ? '#4f9a92' : rand() < .5 ? '#2f6f72' : '#1d4a56'; ctx.beginPath(); ctx.moveTo(x, 477); ctx.quadraticCurveTo(x + lean * .2, 477 - tall * .6, x + lean, 476 - tall); ctx.stroke();}
}
function ravineLedge(ctx) {
  // The muddy ledge on the left.
  ctx.lineWidth = 2.6; ctx.strokeStyle = INK;
  ctx.fillStyle = '#5b4a3c'; ctx.beginPath(); ctx.moveTo(0, 478); ctx.lineTo(470, 478); ctx.lineTo(500, 520); ctx.lineTo(470, WORLD_H); ctx.lineTo(0, WORLD_H); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#4d6b44'; ctx.fillRect(0, 470, 470, 10);
  grassEdge(ctx, 470, 480, '#4d6b44', 9);
  // The narrow crumbling outcrop over the ravine.
  ctx.fillStyle = '#6a5a4a'; ctx.beginPath();
  ctx.moveTo(460, 478); ctx.lineTo(820, 476); ctx.lineTo(850, 488); ctx.lineTo(800, 500); ctx.lineTo(700, 506); ctx.lineTo(600, 512); ctx.lineTo(520, 520); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#7d6c5a'; ctx.fillRect(470, 474, 350, 6);
  ctx.strokeStyle = '#3b3028'; ctx.lineWidth = 1.6;
  for (const x of [560, 650, 740, 800]) {ctx.beginPath(); ctx.moveTo(x, 480); ctx.lineTo(x + 8, 494); ctx.lineTo(x + 2, 504); ctx.stroke();}
  // The twisted tree at the tip.
  ctx.lineWidth = 7; ctx.strokeStyle = '#4a3626';
  ctx.beginPath(); ctx.moveTo(838, 482); ctx.bezierCurveTo(870, 440, 820, 410, 870, 370); ctx.moveTo(852, 420); ctx.lineTo(905, 400); ctx.stroke();
  ctx.fillStyle = '#34503a'; for (const [x, y, r] of [[875, 360, 22], [905, 392, 16], [848, 380, 14]]) {ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();}
}

function paintSunset(ctx, w) {
  sky(ctx, w, [[0, '#5a4f9e'], [.45, '#e7799a'], [.78, '#ffb36b'], [1, '#ffe0a0']]);
  const sun = ctx.createRadialGradient(w * .58, 320, 10, w * .58, 320, 200);
  sun.addColorStop(0, '#fff2c0'); sun.addColorStop(.2, 'rgba(255,200,120,.8)'); sun.addColorStop(1, 'rgba(255,160,110,0)');
  ctx.fillStyle = sun; ctx.fillRect(0, 0, w, WORLD_H);
  for (const [x, y, s] of [[.15, 90, 1.1], [.45, 50, 1.4], [.82, 120, .9]]) cloud(ctx, w * x, y, s, 'rgba(255,190,190,.55)');
  mountain(ctx, w * .82, w * .55, 160, '#8a6aa8', '#ffd9c8');
  castle(ctx, w * .82, 168, .8, true, 'rgba(255,214,140,.75)');
  ridge(ctx, w, 330, 14, 3, 1.2, '#7c8f6a');
  ridge(ctx, w, 366, 10, 4, 3.1, '#8aa86a');
  flowers(ctx, w, 372, 450, 23, ['#fff6c8', '#ffd1e3', '#ffe680']);
  farmhousePorch(ctx);
  ctx.fillStyle = '#6f9a58'; ctx.fillRect(0, 472, w, 70);
  grassEdge(ctx, w, 540, '#5c8a4a', 17);
  const rand = seeded(41);
  ctx.fillStyle = 'rgba(255,255,230,.8)';
  for (let i = 0; i < 40; i++) {ctx.beginPath(); ctx.arc(rand() * w, 478 + rand() * 60, 1.2, 0, Math.PI * 2); ctx.fill();}
}

function farmhousePorch(ctx) {
  // The farmhouse porch on the left.
  ctx.lineWidth = 2.4; ctx.strokeStyle = INK;
  ctx.fillStyle = '#cdbd9f'; ctx.fillRect(-10, 240, 290, 220); ctx.strokeRect(-10, 240, 290, 220);
  ctx.fillStyle = '#7a4a2a'; ctx.fillRect(110, 340, 56, 116); ctx.strokeRect(110, 340, 56, 116);
  ctx.fillStyle = '#ffd97a'; ctx.fillRect(28, 330, 48, 44); ctx.strokeRect(28, 330, 48, 44); ctx.fillRect(196, 330, 48, 44); ctx.strokeRect(196, 330, 48, 44);
  ctx.fillStyle = '#b07c2c'; ctx.beginPath(); ctx.moveTo(-20, 300); ctx.lineTo(330, 300); ctx.lineTo(300, 270); ctx.lineTo(-20, 270); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#9a6a3c'; ctx.fillRect(-10, 456, 320, 16); ctx.strokeRect(-10, 456, 320, 16);
  for (const x of [20, 290]) {ctx.fillStyle = '#9a6a3c'; ctx.fillRect(x - 6, 300, 12, 156); ctx.strokeRect(x - 6, 300, 12, 156);}
  for (let i = 0; i < 3; i++) {ctx.fillStyle = '#8a5d32'; ctx.fillRect(310 + i * 14, 462 + i * 6, 16, 8);}
}
