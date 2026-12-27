// Run with node docs/art-brief/check-crew.mjs. Uses only Node's standard library.
// Dot, Tally, Fennel, Marigold, the goslings and young Leo: their pictures and skeletons are sound, and in everything they do
// their feet stay flat, their limbs stay on and nothing jumps. They are drawn cell by cell here and every cell is measured.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const url = path => new URL(path, import.meta.url), loaded = [];
globalThis.Image = class {
  set src(path) {
    const file = readFileSync(url('../../dist/' + path)); assert.equal(file.toString('ascii', 8, 12), 'WEBP', path); assert.equal(file.toString('ascii', 12, 16), 'VP8X', path + ' has no see-through background');
    this.path = path; this.naturalWidth = file.readUIntLE(24, 3) + 1; this.naturalHeight = file.readUIntLE(27, 3) + 1; loaded.push(this); queueMicrotask(() => this.onload());
  }
};
globalThis.Path2D = class {};
const crew = await import('../../dist/companions.mjs'), folk = await import('../../dist/goose-folk.mjs'), young = await import('../../dist/cub.mjs');
await Promise.all([crew.loadCompanions(), folk.loadNeighbors(), young.loadCub()]);
const skins = Object.fromEntries(await Promise.all(['dot', 'tally', 'fennel', 'marigold', 'gosling', 'cub'].map(async n => [n, await import('../../dist/' + n + '-skin.mjs')])));

// ---------- Skeletons and pictures ----------
const box = {};
for (const [who, {BONES, PIECES, SHEET, FACE}] of Object.entries(skins)) {
  const img = loaded.find(i => i.path.endsWith('/' + who + '.webp')); assert.ok(img, who + ' has no picture'); assert.deepEqual(SHEET.size, [img.naturalWidth, img.naturalHeight], who + ': the sheet has another size');
  BONES.forEach(([name, x, y, parent], i) => assert.ok(Number.isFinite(x) && Number.isFinite(y) && parent < i, who + ': ' + name)); assert.equal(new Set(BONES.map(b => b[0])).size, BONES.length); assert.ok(FACE.w > 0 && FACE.h > 0);
  box[who] = {};
  for (const q of PIECES) {
    let at = 0; for (let i = 0; i < q.v.length / 4; i++) {const n = q.w[at++]; let sum = 0; for (let j = 0; j < n; j++) {assert.ok(BONES[q.w[at++]], who + ' ' + q.name); sum += q.w[at++];} assert.equal(sum, 255, who + ' ' + q.name);}
    assert.equal(at, q.w.length); assert.ok(q.f.length % 4 === 0 && Math.max(...q.f) < q.v.length / 4, who + ' ' + q.name); if (q.pic === 'expression') continue;
    const [x, y] = SHEET.at[q.pic], us = q.v.filter((_, i) => i % 4 === 0), vs = q.v.filter((_, i) => i % 4 === 1), b = box[who][q.pic] = [x + Math.min(...us), y + Math.min(...vs), x + Math.max(...us), y + Math.max(...vs)];
    assert.ok(b[0] >= 0 && b[1] >= 0 && b[2] <= img.naturalWidth + .5 && b[3] <= img.naturalHeight + .5, who + ': ' + q.pic + ' lies outside the sheet');
  }
}

// ---------- A canvas that measures ----------
// Only the pieces of `name` are measured: young Leo carries Dot, who has a sheet too.
function measuring(name) {
  let m = [1, 0, 0, 1, 0, 0], cells = [], lines = []; const kept = [];
  const by = (a, b, c, d, e, f) => {m = [m[0] * a + m[2] * b, m[1] * a + m[3] * b, m[0] * c + m[2] * d, m[1] * c + m[3] * d, m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]];};
  const own = {canvas:{width:4000, height:4000},
    save() {kept.push(m);}, restore() {assert.ok(kept.length, 'one restore too many'); m = kept.pop();}, translate:(x, y) => by(1, 0, 0, 1, x, y), scale:(x, y) => by(x, 0, 0, y, 0, 0), rotate:a => by(Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), 0, 0), transform:by,
    createLinearGradient:() => ({addColorStop() {}}), createRadialGradient:() => ({addColorStop() {}}), globalAlpha:1,
    drawImage(img, sx, sy, w, h, x, y, W, H) {
      assert.ok([sx, sy, w, h, x, y, W, H, ...m].every(Number.isFinite), img.path); assert.ok(sx >= 0 && sy >= 0 && sx + w <= img.naturalWidth + .5 && sy + h <= img.naturalHeight + .5, img.path + ': a cut outside the sheet');
      if (img.path.endsWith('/' + name + '.webp')) cells.push({sx:sx + w / 2, sy:sy + h / 2, m, at:[[x, y], [x + W, y], [x + W, y + H], [x, y + H]].map(([u, v]) => [m[0] * u + m[2] * v + m[4], m[1] * u + m[3] * v + m[5]])});
    }
  };
  const c = new Proxy(own, {get:(o, key) => o[key] ?? ((...a) => {assert.ok(a.every(n => typeof n !== 'number' || Number.isFinite(n)), String(key)); if (/To$|^arc|^ellipse/.test(key)) lines.push(key, ...a.map(n => Math.round(n * 4)));}), set(o, k, v) {o[k] = v; return true;}});
  return {c, take() {assert.equal(kept.length, 0, 'a save without a restore'); const all = {cells, lines:lines.join()}; cells = []; lines = []; return all;}};
}
const H = 400, inside = (b, q) => q.sx >= b[0] && q.sx <= b[2] && q.sy >= b[1] && q.sy <= b[3], tilt = q => Math.atan2(q.m[1], q.m[0]);
// Everything each of them can do. Every one is H tall with feet at 0, 0.
const who = {
  dot:{foot:'foot', moods:['stand', 'cheer', 'scared', 'held'], draw:(c, mood, o) => crew.drawDot(c, mood, 0, 0, H, {face:1, ...o})},
  fennel:{foot:'foot', moods:['calm', 'shy', 'worried', 'happy', 'shh'], draw:(c, mood, o) => folk.fennel(c, 0, 0, H, {mood, ...o})},
  marigold:{foot:'foot', moods:['calm', 'happy', 'cheer', 'worried', 'hug'], draw:(c, mood, o) => folk.marigold(c, 0, 0, H, {mood, ...o})},
  gosling:{foot:'leg', moods:['calm', 'happy'], draw:(c, mood, o) => folk.gosling(c, 0, 0, H, {happy:mood === 'happy', ...o})},
  cub:{foot:'foot', moods:['idle', 'run', 'wave', 'carry', 'awe', 'reach'], draw:(c, mood, {run, ...o}) => young.drawCub(c, mood, H, {moving:!!run, ...o})},
  tally:{moods:['rest', 'fly', 'happy', 'alarm'], draw:(c, mood, o) => crew.drawTally(c, 0, 0, H, {fly:mood !== 'rest', happy:mood === 'happy', alarm:mood === 'alarm', ...o})}
};
// The soles: the bottom of a foot. The rest of it gives with the ankle.
const under = (name, cells) => {const [x0, y0, x1, y1] = box[name][who[name].foot]; return cells.filter(q => inside([x0, y0 + (y1 - y0) * .8, x1, y1], q));};
const flat = (name, cells, label) => {for (const q of under(name, cells)) assert.ok(tilt(q) > -.09, label + ': the toes point up ' + (-tilt(q) * 57.3).toFixed(0) + ' degrees');};
const low = cells => Math.max(...cells.flatMap(q => q.at.map(p => p[1])));
// A cell keeps its shape: `most` is how far its longest side has been drawn out from the painting's own size.
const drawn = cells => Math.max(...cells.map(q => Math.max(Math.hypot(q.m[0], q.m[1]), Math.hypot(q.m[2], q.m[3]))));
// The top of a gosling's leg is out of sight in its down.
const hidden = (name, q) => name === 'gosling' && inside(box.gosling.leg, q) && q.sy < box.gosling.leg[1] + 23;

let worst = 0;
for (const [name, {foot, moods, draw}] of Object.entries(who)) {
  const pen = measuring(name), still = {}, faces = new Set(); let size = 0;
  for (const mood of moods) {
    // With reduced motion they are drawn the same way every time.
    draw(pen.c, mood, {t:3, quiet:true}); const a = pen.take(); draw(pen.c, mood, {t:8, quiet:true}); const b = pen.take(); assert.ok(a.cells.length > 20, name + ' is not drawn'); assert.deepEqual(a, b, name + ' ' + mood + ' moves with reduced motion');
    still[mood] = a; faces.add(a.lines); size ||= drawn(a.cells);
    if (mood === 'reach' || mood === 'held' || !foot) continue;
    // Standing, both feet lie flat on the ground.
    const soles = under(name, a.cells); flat(name, a.cells, name + ' ' + mood); assert.ok(Math.abs(low(soles)) < H * .035, name + ' ' + mood + ': the soles are ' + low(soles).toFixed(1) + ' off the ground'); for (const q of soles) assert.ok(Math.abs(tilt(q)) < .2, name + ' ' + mood + ': a foot is not flat');
  }
  if (name !== 'tally') assert.ok(faces.size >= Math.min(moods.length, 2) + (moods.length > 3 ? 1 : 0), name + ' shows the same face for everything');
  // Twelve seconds of standing, running and jumping from one mood into the next, at three frame rates. Nothing flies off, tears,
  // jumps from one frame to the next, or goes under the floor.
  for (const rate of [24, 60, 120]) {
    // One pose melts into the next, quickly at first. Anything faster than that is a jump.
    const pen = measuring(name), ease = 1 - Math.exp(-13 / rate); let last = null, was = '';
    for (let i = 0; i < rate * 12; i++) {
      const t = i / rate, mood = moods[Math.floor(t * 1.5) % moods.length], run = Math.floor(t / 3) % 2, up = Math.max(0, Math.sin(t * Math.PI * 1.5)) * H * .12, label = name + ' ' + mood + (run ? ' running' : '') + ' at ' + t.toFixed(2) + ' s, ' + rate + ' frames a second';
      if (name === 'marigold' || name === 'gosling' || name === 'fennel' || name === 'dot') draw(pen.c, mood, {t, run, phase:t * 13, lift:up}); else draw(pen.c, mood, {t, run});
      const {cells} = pen.take(), shown = cells.filter(q => !hidden(name, q)), far = Math.max(...cells.flatMap(q => q.at.map(p => Math.hypot(p[0], p[1] + H * .5)))), lying = mood === 'reach' || was === 'reach';
      assert.ok(far < H * 1.05, label + ': a piece is ' + far.toFixed(0) + ' away'); assert.ok(drawn(shown) < size * 2.6, label + ': ' + Object.keys(box[name]).filter(pic => drawn([shown[0], ...shown.filter(q => inside(box[name][pic], q))]) === drawn(shown)) + ' is stretched ' + (drawn(shown) / size).toFixed(1) + ' times'); worst = Math.max(worst, drawn(shown) / size);
      if (foot && !lying) {flat(name, cells, label); assert.ok(low(cells) < H * .06, label + ': ' + low(cells).toFixed(0) + ' under the floor');}
      // Pieces change places when the arms come forward, so each picture is compared with itself.
      const mid = {}; for (const [pic, b] of Object.entries(box[name])) {const own = cells.filter(q => inside(b, q)); if (own.length) mid[pic] = [0, 1].map(k => own.reduce((s, q) => s + (q.at[0][k] + q.at[2][k]) / 2, 0) / own.length);}
      if (last) for (const pic in mid) if (last[pic]) {const d = Math.hypot(mid[pic][0] - last[pic][0], mid[pic][1] - last[pic][1]); assert.ok(d < H * (lying ? 1.5 : .85) * ease + 4, label + ': ' + pic + ' jumps ' + d.toFixed(0));}
      last = mid; if (i % Math.round(rate / 1.5) === Math.round(rate / 1.5) - 1) was = mood;
    }
  }
  // Running: the foot on the ground only moves back, and each foot comes off the ground in its turn.
  if (foot) {
    const pen = measuring(name), path = [[], []]; for (let i = 0; i <= 240; i++) {
      const phase = i / 240 * Math.PI * 4; draw(pen.c, moods[0], {t:name === 'cub' ? i / 60 : 2 + i / 60, run:1, phase}); if (name === 'cub') {pen.take(); continue;}
      const soles = under(name, pen.take().cells), n = soles.length / 2; for (const k of [0, 1]) {const own = soles.slice(k * n, (k + 1) * n); path[k].push([own.reduce((s, q) => s + q.at[0][0], 0) / n, low(own)]);}
    }
    if (name !== 'cub') for (const p of path) {const down = q => q[1] > -H * .012; assert.ok(p.some(q => q[1] < -H * .018), name + ' drags a foot'); for (let i = 41; i <= 240; i++) if (down(p[i]) && down(p[i - 1])) assert.ok(p[i][0] - p[i - 1][0] < H * .004, name + ' skates forward on a planted foot');}
  }
}
// Tally's wings hang beside her at rest, above her toes, and open wide in the air.
{const span = mood => {const pen = measuring('tally'); who.tally.draw(pen.c, mood, {t:3, quiet:true}); const wing = pen.take().cells.filter(q => inside(box.tally.wing, q)).flatMap(q => q.at); return {wide:Math.max(...wing.map(p => p[0])) - Math.min(...wing.map(p => p[0])), low:Math.max(...wing.map(p => p[1]))};}, rest = span('rest'), fly = span('fly'); assert.ok(rest.low < H * .04, 'her wings reach ' + rest.low.toFixed(0) + ' under her feet'); assert.ok(fly.wide > rest.wide * 1.25, 'her wings do not open');}
// Every gosling has a bib of its own, and the pictures the games ask for are the new ones.
assert.equal(folk.BIBS.length, 5); assert.equal(new Set(loaded.map(i => i.path)).size, 6); assert.ok(loaded.every(i => i.path.startsWith('assets/crew/')));
console.log('The crew is sound: 6 skeletons, ' + Object.values(skins).reduce((n, s) => n + s.PIECES.length, 0) + ' pieces, ' + Object.values(who).reduce((n, w) => n + w.moods.length, 0) + ' moods at 3 frame rates. No piece is stretched more than ' + worst.toFixed(2) + ' times.');
