// Run with node docs/art-brief/check-leo.mjs. Uses only Node's standard library.
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {contact, shieldContact, outfits, upgraded, rig, drawHero, loadHero, runCycle} from '../../dist/climb-hero.mjs';

const url = path => new URL(path, import.meta.url);
const {assets} = JSON.parse(readFileSync(url('leo-simpligen.json')));
const dir = '../../dist/assets/climb/leo/';
assert.deepEqual(readdirSync(url(dir)).sort(), Object.keys(assets).sort());
for (const [file, source] of Object.entries(assets)) {
  assert.match(source.jobId, /^[a-f\d-]{36}$/);
  const bytes = readFileSync(url(dir+file));
  assert.equal(bytes.toString('ascii',1,4), 'PNG');
  assert.ok([4,6].includes(bytes[25]) || bytes.includes('tRNS'), file);
}

assert.equal(outfits.length,4);
assert.equal(['add','times','add','times'].reduce(upgraded,0),3);
for (let i=0; i<4; i++) {
  for (const op of ['add','times']) assert.equal(upgraded(i,op),Math.min(i+1,3));
  for (const op of ['gold','minus','torch','shield','crystal']) assert.equal(upgraded(i,op),i);
}

const stance = rig({});
const attack = rig({move:'attack',k:contact});
assert.ok(attack.hand.x > stance.hand.x+80 && attack.blade > 1);
assert.ok(rig({move:'guard',k:shieldContact}).offhand.y < stance.offhand.y-25);
assert.ok(rig({move:'fall',k:1}).hipY > stance.hipY+40);
for (const length of [0,30,100,280,4200]) {
  assert.equal(runCycle(0,length,95).run,0);
  assert.equal(runCycle(length,length,95).run,0);
}
const left = rig({run:1,phase:Math.PI/2}), right = rig({run:1,phase:Math.PI*1.5});
assert.ok(left.feet[0].y < left.feet[1].y && right.feet[1].y < right.feet[0].y);
assert.deepEqual(rig({quiet:true,time:5,run:1,phase:1}),rig({quiet:true}));

// Record the actual render commands and ensure missing images trigger the legacy fallback.
assert.equal(drawHero(null,0,0,100),false);
const loaded = new Set();
globalThis.Image = class {
  set src(path) {
    this.path=path;
    const file=readFileSync(url('../../dist/' + path));
    this.naturalWidth=file.readUInt32BE(16);
    this.naturalHeight=file.readUInt32BE(20);
    loaded.add(path.split('/').at(-1));
    queueMicrotask(()=>this.onload());
  }
};
globalThis.Path2D = class {};
await loadHero();
for (const file in assets) assert.ok(loaded.has(file),file);
let depth=0, calls=0;
const drawn = [];
const ctx = new Proxy({
  save(){depth++;}, restore(){assert.ok(--depth >= 0);},
  drawImage(img,...args){drawn.push(img.path);assert.ok(args.every(Number.isFinite));},
  globalAlpha:1,
}, {get(obj,key){return obj[key] ?? ((...args)=> {
  assert.ok(args.every(a=>typeof a !== 'number' || Number.isFinite(a)),key);
});}});
function render(opts) {
  drawn.length=0;
  assert.ok(drawHero(ctx,100,200,96,opts));
  assert.equal(depth,0);
  calls++;
  return drawn.filter(x=>/\/(crest|shield)\.png$/.test(x)).length;
}
for (let rank=0; rank<4; rank++) for (const face of [-1,1]) {
  const base={rank,face};
  assert.equal(render(base),0);
  assert.equal(render({...base,shield:true,move:'guard',k:shieldContact}),1);
  assert.equal(render({...base,shield:true,move:'guard',k:.8}),2);
  assert.equal(render({...base,move:'recover'}),0);
  for (const move of ['idle','run','slide','attack','guard','recover','hurt','fall','throw','cheer']) {
    for(let frame=0;frame<=60;frame++) {
      const k=frame/60;
      const count=render({...base,move,k,time:k,phase:4*Math.PI*k,run:move==='run'?1:0,shield:move==='guard'});
      if(move!=='guard') assert.equal(count,0);
    }
  }
}
console.log('Checked '+calls+' Leo poses, all equipment assets, both directions, shield break and reduced motion.');
