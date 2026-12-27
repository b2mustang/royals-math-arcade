// Run from the repository with node docs/art-brief/batch-2/check-art.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CHAPTERS, DAYS, makeDay} from '../../../dist/architect-engine.mjs';
import {showOrderPortrait} from '../../../dist/architect-game.mjs';
import {CROPLINGS} from '../../../dist/croplings.mjs';
import {preload, plotView, screenRect, cellAt, drawGround, drawProp, drawBuilding, lookOf,
  edgesOf, tilesOf, nightLayout, drawNight} from '../../../dist/architect-art.mjs';

const read = file => readFileSync(new URL(file, import.meta.url));
const manifest = JSON.parse(read('art-manifest-batch-2.json')).items;
const {assets} = JSON.parse(read('simpligen.json'));
const files = new Set();
for (const [number, job] of Object.entries(assets)) {
  const item = manifest.find(i => i.number === Number(number));
  assert.match(job.jobId, /^[\da-f-]{36}$/);
  const data = read('../../../dist/' + item.file);
  if (item.file.endsWith('.png')) {
    assert.equal(data.toString('ascii', 1, 4), 'PNG');
    assert.equal(data.readUInt32BE(16) + 'x' + data.readUInt32BE(20), item.size);
    assert.ok([4,6].includes(data[25]) || data.includes('tRNS'), item.name);
  } else {
    assert.equal(data.readUInt16BE(), 0xffd8);
    const pos = data.indexOf(Buffer.from([255,194]));
    const start = pos < 0 ? data.indexOf(Buffer.from([255,192])) : pos;
    assert.ok(start > 0);
    assert.equal(data.readUInt16BE(start+7) + 'x' + data.readUInt16BE(start+5), item.size);
  }
  files.add(item.file);
}

// Exercise both the drawn fallback and the painted path without a browser or test dependency.
let depth = 0;
const draws = [], seen = new Set();
const ctx = new Proxy({
  save(){depth++;}, restore(){assert.ok(--depth >= 0);},
  drawImage(img,...args){assert.ok(args.every(Number.isFinite)); draws.push(img.src); seen.add(img.src);},
  createPattern(img){seen.add(img.src); return {};},
  createLinearGradient(){return {addColorStop(){}};},
  createRadialGradient(){return {addColorStop(){}};},
  measureText(){return {width:14};}
}, {get:(obj,key) => obj[key] ?? (() => {})});
function scenes(painted) {
  for (const [w,h] of [[1040,640],[360,600]]) {
    const v = plotView(w,h), b = {x:1,y:2,w:4,h:3}, r = screenRect(v,b);
    assert.deepEqual(cellAt(v,r.x+1,r.y+1),{x:1,y:2});
    drawGround(ctx,v,0);
    for (const kind of ['tree','rock']) drawProp(ctx,v,{kind,x:0,y:0},.25);
    const edges = edgesOf(r,v.cell), tiles = tilesOf(r,v.cell);
    assert.equal(edges.length,14);
    assert.equal(tiles.length,12);
    for (const e of edges) assert.equal(Math.hypot(e.x2-e.x1,e.y2-e.y1),v.cell);
    const orders = [
      ...['cottonmoth','leekhopper','rollymelon','eggplant-ant'].map(crop=>({kind:'pen',crop})),
      ...['bakery','cucumber stall','cloth stall','fruit stall','pottery stall'].map(shop=>({kind:'floor',shop})),
      {kind:'paddock'},{kind:'garden'},{kind:'both'}
    ];
    for (const order of orders) {
      const look = lookOf(order);
      drawBuilding(ctx,v,b,look,.25,{done:true});
      draws.length = 0;
      drawBuilding(ctx,v,b,look,.5,{tiles:5,edges:7,numbers:look.edge?'edges':'tiles'});
      if (painted && files.has('assets/architect/day/' + look.edge + '.png')) {
        assert.equal(draws.filter(path=>path.endsWith('/' + look.edge + '.png')).length,7);
      }
      if (painted && files.has('assets/architect/day/tile-' + (look.surface || look.floor) + '.jpg')) {
        assert.equal(draws.filter(path=>path.includes('/tile-')).length,5);
      }
      assert.equal(depth,0);
    }
    if (painted) {
      drawNight(ctx,nightLayout(w,h),{aim:65,readout:true,herd:[{angle:90,monster:'goblin'}]},.5);
      assert.ok(seen.has('assets/climb/monsters/goblin.png'));
    }
    assert.equal(depth,0);
  }
}
scenes(false);
globalThis.Image = class {
  naturalWidth = 256;
  naturalHeight = 256;
  complete = true;
  set src(path) {
    this.path = path;
    if (path.startsWith('assets/architect/') && !files.has(path)) {
      queueMicrotask(()=>this.onerror?.());
      return;
    }
    queueMicrotask(()=>this.onload?.());
  }
  get src(){return this.path;}
  async decode(){}
};
await preload();
scenes(true);
// Check the same image element across successive orders, night watch and failed loads.
const portraits = manifest.filter(item => item.group === 'Villagers');
assert.equal(portraits.length, 12);
const img = {dataset:{}};
const speakers = new Set();
for (let chapter = 0; chapter < CHAPTERS.length; chapter++) {
  for (let day = 0; day < DAYS; day++) {
    for (const {who, crop} of makeDay(chapter, day, 1234).orders) {
      if (crop) assert.ok(CROPLINGS[crop], crop + ' is not a cropling');
      showOrderPortrait(img, who);
      assert.equal(img.src, portraits.find(item => item.name === who)?.file, who);
      speakers.add(who);
      seen.add(img.src);
    }
    showOrderPortrait(img);
    assert.equal(img.src, 'assets/leo-knight.jpg');
  }
}
assert.equal(speakers.size, portraits.length);
for (const {file} of portraits) assert.ok(files.has(file), file);
showOrderPortrait(img, 'Farmer Bramble');
img.onerror();
assert.equal(img.src, 'assets/leo-knight.jpg');
assert.equal(img.onerror, null);
showOrderPortrait(img, 'Farmer Bramble');
assert.equal(img.src, 'assets/leo-knight.jpg');
showOrderPortrait(img, 'Captain Rook');
assert.equal(img.src, 'assets/architect/villagers/captain-rook.png');
for (const path of files) assert.ok(seen.has(path),path + ' was never drawn');
for (const name of Object.keys(CROPLINGS)) assert.ok(seen.has('assets/croplings/' + name + '.webp'), name + ' never wandered into a pen');
// Nobody in the kingdom is livestock or a meal (docs/lore/LORE.md), so the old farm words stay out of the game.
const words = /\b(sheep|lambs?|goats?|goatherd|pigs?|goose|geese|pony|ponies|horses?|cows?|fish|fishmonger|farm animals?|humans?|man|men|woman|women)\b/i;
for (const file of ['architect-engine', 'architect-game', 'architect-art']) {
  const said = read('../../../dist/' + file + '.mjs').toString().match(/'(?:[^'\\\n]|\\.)*'/g).filter(s => words.test(s.replaceAll('-', '_')));
  assert.deepEqual(said, [], file + ' still says ' + said.join(', '));
}
// The old four-legged lamb is Dot now, in the whole list. Its toys and Dot's own looks may still say lamb.
for (const i of manifest) {
  assert.ok(!/\bthe (little )?lamb\b|painted-lamb|four hooves/i.test([i.name, i.where, i.description, i.prompt].join(' ')), '#' + i.number + ' still has the old lamb');
  assert.ok(i.prompt.startsWith(i.description), '#' + i.number + ' has a prompt that no longer matches');
}
console.log(files.size + ' Royal Architect assets verified with landscape, portrait and fallback rendering.');
