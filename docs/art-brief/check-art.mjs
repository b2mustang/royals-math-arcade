// Run with node docs/art-brief/check-art.mjs from the repository. No packages required.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeTower, CASTLES, TOWERS} from '../../dist/climb-engine.mjs';
import {prepareSprites, drawSprite, spritePath} from '../../dist/climb-sprites.mjs';
import {loadPainting} from '../../dist/painted-art.mjs';
import {loadDot} from '../../dist/companions.mjs';
import {drawOccupant, drawCell, drawVines, layout, paintBackdrop, drawBehind, drawTorches,
  drawWater, dropBackdrop} from '../../dist/climb-art.mjs';
import {sceneryFiles, castleThumbnail} from '../../dist/climb-scenery.mjs';
import {drawBackground} from '../../dist/keys-art.mjs';

const read = file => readFileSync(new URL(file, import.meta.url));
const manifest = JSON.parse(read('art-manifest.json')).items;
const {assets} = JSON.parse(read('simpligen.json'));
const paths = new Set();
for (const [number, job] of Object.entries(assets)) {
  const asset = manifest.find(entry => entry.number === Number(number));
  assert.ok(asset, 'Unknown manifest entry ' + number);
  assert.match(job.jobId, /^[\da-f-]{36}$/);
  const data = read('../../dist/' + asset.file);
  if (asset.file.endsWith('.png')) {
    assert.equal(data.toString('ascii', 1, 4), 'PNG');
    assert.equal(data.readUInt32BE(16) + 'x' + data.readUInt32BE(20), asset.size, asset.file);
    if (asset.background === 'transparent') {
      assert.ok([4,6].includes(data[25]) || data.includes('tRNS'), 'Missing alpha in ' + asset.file);
    }
  } else {
    assert.equal(data.readUInt16BE(), 0xffd8);
    const start = data.indexOf(Buffer.from([255,194]));
    const marker = start < 0 ? data.indexOf(Buffer.from([255,192])) : start;
    assert.ok(marker > 0);
    assert.equal(data.readUInt16BE(marker + 7) + 'x' + data.readUInt16BE(marker + 5), asset.size, asset.file);
  }
  paths.add(asset.file.slice('assets/'.length));
}
const seen = new Set();
for (let castle = 0; castle < CASTLES.length; castle++) {
  for (let level = 0; level < TOWERS; level++) {
    const tower = makeTower(castle, level, 12344);
    for (const room of tower.rooms) {
      const path = spritePath(room, castle === 5);
      if (['monster','boss','item','vendor','chest'].includes(room.kind)) assert.ok(path, room.kind);
      if (path) {
        assert.ok(paths.has(path), path);
        seen.add(path);
      }
    }
  }
}
for (const asset of manifest.filter(i => i.number <= 37)) assert.ok(seen.has(asset.file.slice(7)), asset.name);
for (const asset of manifest.filter(i => ['P1','P2','P3','P4'].includes(i.priority))) {
  assert.ok(paths.has(asset.file.slice(7)), asset.file);
}
for (const state of ['closed','open','empty','frosty']) assert.ok(paths.has('climb/props/chest-' + state + '.png'));

// Exercise the same sprite in motion, in ice, with reduced motion, and before the file is ready.
const room = {id:1, kind:'monster', monster:'slime'};
const trace = (t, opts) => {
  const calls = [];
  const ctx = new Proxy({}, {get:(_,name) => (...args) => calls.push([name,...args])});
  return drawSprite(ctx, room, 0, 0, 80, t, opts) ? calls : null;
};
assert.equal(trace(0, {}), null);
globalThis.Image = class {
  set src(path) {
    this.path = path;
    this.complete = true;
    this.naturalWidth = 200;
    this.naturalHeight = 200;
    queueMicrotask(() => this.onload?.());
  }
};
prepareSprites({castle:0, rooms:[room]});
await loadPainting(spritePath(room));
assert.notDeepEqual(trace(1, {}), trace(2, {}));
for (const opts of [{ice:1},{quiet:true}]) assert.deepEqual(trace(1, opts), trace(2, opts));
// Step through transitions with a recording context so that a missing sprite can't hide
// behind a working fallback. Also check that paths stay balanced during a frame.
const draws = [];
let depth = 0;
const ctx = new Proxy({
  save() { depth++; },
  restore() { assert.ok(depth > 0); depth--; },
  drawImage(img, ...dimensions) {
    assert.ok(dimensions.every(Number.isFinite), 'Invalid image coordinates for ' + img.path);
    draws.push(img.path);
  },
  createLinearGradient() { return {addColorStop(){}}; },
  createRadialGradient() { return {addColorStop(){}}; }
}, {get:(target, name) => target[name] ?? (() => {})});
const chest = {kind:'chest', id:1}, ice = {kind:'monster', monster:'ice', id:1};
for (const castle of [4,5,7]) prepareSprites({castle, rooms:castle === 5 ? [ice] : [chest]});
await Promise.all([...paths].filter(p => p.startsWith('climb/props/')).map(loadPainting));
await loadPainting(spritePath(ice));
await loadDot();
const lay = layout(makeTower(7, 0, 12344), 720);
for (const open of [0,.5,1]) {
  drawOccupant(ctx, lay, chest, .25, {open,empty:open === 1});
  drawOccupant(ctx, lay, ice, .25, {ice:1 - open});
  drawOccupant(ctx, lay, {kind:'lock',id:1}, .25, {open});
  drawOccupant(ctx, lay, {kind:'plate',id:1}, .25, {pressed:open > 0});
  drawCell(ctx, lay, .25, open, open === 1);
  drawVines(ctx, lay, 1, .25, open);
  assert.equal(depth, 0);
}
for (const file of ['gate-closed','gate-open','vine-seal','plate-up','plate-down','ice-block','chest-closed','chest-open','chest-empty']) {
  assert.ok(draws.includes('assets/climb/props/' + file + '.png'), file);
}
// Dot waits in the tower room, drawn from the jointed sheet. The old lamb and its cage stay out of the game.
assert.ok(draws.includes('assets/crew/dot.webp'), 'Dot');
assert.ok(!draws.some(path => /cage|lamb/.test(path)), 'the old lamb');
for (const name of ['ch1-ravine-storm','ch1-farm-sunset']) {
  const path = 'assets/keys/' + name + '.jpg';
  drawBackground(ctx, name, new Map([[name,{path,width:1138,height:640}]]));
  assert.equal(draws.at(-1), path);
}
// Test every castle in both the cold and cached cases. Exercise the effects behind
// platforms and the waterline separately because they are not baked into the map.
globalThis.document = {createElement(name) {
  assert.equal(name, 'canvas');
  return {getContext:() => ctx};
}};
for (let castle = 0; castle < CASTLES.length; castle++) {
  const tower = makeTower(castle, 1, 12344);
  const level = layout(tower, 1140);
  const entry = draws.length;
  if (castle === 5) {
    level.spots[tower.rooms[0].id].ice = true;
    level.decor.push({x:2, y:300, half:.25, level:1, fog:.55});
  }
  for (const ratio of [1,2]) {
    const layers = paintBackdrop(tower, level, castle, ratio);
    await layers.ready;
    drawTorches(ctx, level, .7, null, layers);
    drawBehind(ctx, level, castle, .7, layers.art);
    if (level.books) drawWater(ctx, level, 2, .7, layers.art);
    assert.ok(layers.map.width * layers.map.height < 9.1e6, 'Map too large');
    dropBackdrop(layers);
    assert.equal(layers.map.width + layers.far.width + layers.glow.width, 0);
    assert.equal(depth, 0);
  }
  const rendered = new Set(draws.slice(entry));
  for (const path of Object.values(sceneryFiles(castle))) {
    assert.ok(paths.has(path), 'Missing painting ' + path);
    assert.ok(rendered.has('assets/' + path), 'Unused painting ' + path);
  }
  assert.ok(paths.has(castleThumbnail(castle)), 'Missing picker artwork for ' + CASTLES[castle].name);
}
const lastTower = makeTower(0, 0, 12344);
const discarded = paintBackdrop(lastTower, layout(lastTower, 900), 0, 1);
dropBackdrop(discarded);
const lastDraw = draws.length;
await discarded.ready;
assert.equal(draws.length, lastDraw, 'Late decode on discarded map');
console.log(paths.size + ' assets validated, ' + CASTLES.length * TOWERS + ' tower layouts checked, motion, fallback, transition and scenery checks passed.');
