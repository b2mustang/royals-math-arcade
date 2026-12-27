// Run from the repo with node docs/art-brief/batch-2/check-orders.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CHAPTERS, DIRS, run, parse, freshState} from '../../../dist/orders-engine.mjs';
import {JESTER_CHAPTERS} from '../../../dist/jester-levels.mjs';
import {drawRoom, paintRoom, boardView, cellAt, feet, torchesOf, preload, heroPose} from '../../../dist/orders-art.mjs';
import {roomPose, durOf} from '../../../dist/orders-game.mjs';
import {contact, rig} from '../../../dist/climb-hero.mjs';

const read = name => readFileSync(new URL(name,import.meta.url));
const {items} = JSON.parse(read('art-manifest-batch-2.json'));
const {assets} = JSON.parse(read('orders-simpligen.json'));
const files = new Set();
for (const number of [...Array.from({length:18},(_,i) => 192 + i),214,239,240]) {
  const item = items.find(it => it.number === number);
  assert.match(assets[number].jobId, /^[\da-f-]{36}$/);
  const file = read('../../../dist/' + item.file);
  let width, height;
  if (item.file.endsWith('.png')) {
    assert.equal(file.toString('ascii',1,4),'PNG');
    width = file.readUInt32BE(16); height = file.readUInt32BE(20);
    assert.ok([4,6].includes(file[25]) || file.includes('tRNS'));
  } else if (item.file.endsWith('.webp')) {
    assert.equal(file.toString('ascii',8,16),'WEBPVP8 ');
    width = file.readUInt16LE(26) & 16383; height = file.readUInt16LE(28) & 16383;
  } else {
    assert.equal(file.readUInt16BE(),0xffd8);
    const sof = Math.max(...[192,194].map(type => file.indexOf(Buffer.from([255,type]))));
    assert.ok(sof > 0);
    width = file.readUInt16BE(sof+7); height = file.readUInt16BE(sof+5);
  }
  assert.equal(width+'x'+height, item.size, item.file);
  if (number <= 205 && number !== 202) files.add(item.file);
}

// Mock the canvas boundary only. Exercise the production game, replay clock and painter.
let depth = 0, layouts = 0, poses = 0, actions = 0;
const seen = new Set();
const gradient = () => ({addColorStop(){}});
const ctx = new Proxy({
  save(){depth++;}, restore(){assert.ok(--depth >= 0);},
  drawImage(img,...args){if (img.src) seen.add(img.src); assert.ok(args.every(Number.isFinite));},
  createLinearGradient:gradient, createRadialGradient:gradient,
  globalAlpha:1
}, {get:(obj,key) => obj[key] ?? ((...args) => {
  assert.ok(args.every(n=>typeof n !== 'number' || Number.isFinite(n)),key);
})});
globalThis.Path2D = class {addPath(){}};
globalThis.document = {createElement:()=>({getContext:()=>ctx})};
globalThis.Image = class {
  complete = true;
  naturalWidth = 512;
  naturalHeight = 512;
  set src(path) {read('../../../dist/'+path); this.path = path; queueMicrotask(()=>this.onload?.());}
  get src(){return this.path;}
  async decode(){}
};

const gate = CHAPTERS[0].rooms[4].lays[0];
const v = boardView(720,560,gate);
const before = freshState(gate);
const render = (view,lay,look,layer,t) => {
  drawRoom(ctx,view,lay,look,layer,torchesOf(lay,4),t);
  assert.equal(depth,0);
  poses++;
};
render(v,gate,roomPose(gate,before,null,1,0),paintRoom(v,gate,4),0);
assert.ok(![...seen].some(path=>files.has(path)));
await preload();

for (const chapter of [...CHAPTERS,...JESTER_CHAPTERS]) for (const room of chapter.rooms) for (const lay of room.lays) {
  layouts++;
  const script = typeof room.show === 'string' ? {main:room.show} : room.show;
  const ids = {n:0};
  const {frames,state,end} = run(lay,parse(script.main,ids),parse(script.spell || '',ids));
  assert.ok(end.win,room.name);
  const view = boardView(704,548,lay), small = boardView(326,247,lay);
  const layer = paintRoom(view,lay,4);
  for (let y=0;y<lay.h;y++) for (let x=0;x<lay.w;x++) {
    const p = feet(small,x,y);
    assert.deepEqual(cellAt(small,p.x,p.y),{x,y});
  }
  const gone = [];
  let t = 1, leoFace = DIRS[lay.start.dir][0] || 1;
  for (const f of frames) {
    const duration = durOf(f);
    assert.ok(duration>0);
    if (f.type === 'act') {
      actions++;
      const sample = (k,quiet=false) => roomPose(lay,f.before,f,k,t+k*duration,{leoFace,quiet,gone});
      const pose = sample(contact);
      render(view,lay,pose,layer,t);
      assert.equal(sample(.5,true).leo.hop,0);
      if (f.opened) {
        const key = f.opened.join(',');
        assert.equal(sample(0).doors[key],0);
        assert.ok(sample(.5).doors[key]>0 && sample(.5).doors[key]<1);
        assert.equal(sample(.99).doors[key],1);
        assert.equal(roomPose(lay,f.state,null,1,t+duration).doors[key],1);
      }
      if (f.order === 'jump') {
        assert.ok(sample(.5).leo.hop > .6);
        const mid = rig(heroPose(sample(.5).leo,t));
        assert.ok(mid.feet.every(foot=>foot.y < -30));
      }
      if (f.order === 'swing') {
        assert.equal(sample(contact-.01).monsters[f.hit].flash,0);
        assert.ok(pose.monsters[f.hit].flash > .8);
        assert.equal(heroPose(pose.leo,t).move,'attack');
        if (!f.left) gone[f.hit] = t + duration;
      }
    }
    leoFace = DIRS[f.state.dir][0] || leoFace;
    t += duration;
  }
  render(view,lay,roomPose(lay,state,null,1,t+.8,{freedAt:t,leoFace,gone}),layer,t+.8);
}
const trick = JESTER_CHAPTERS[0].rooms[0];
const wrong = run(trick.lays[0],parse(trick.bug.main)).frames.at(-1);
const bump = roomPose(trick.lays[0],wrong.before,wrong,.4,1);
assert.equal(heroPose(bump.leo,1).move,'hurt');
// Dot (dist/companions.mjs) is drawn from one jointed sheet, so the old lamb's cheering picture waits unused.
files.delete('assets/orders/lamb-cheer.png');
assert.ok(seen.has('assets/crew/dot.webp'),'Dot');
assert.ok(![...seen].some(path => /cage|lamb/.test(path)),'the old lamb');
for (const file of files) assert.ok(seen.has(file),file);
for (const file of ['monsters/goblin','monsters/bat','monsters/slime','monsters/ogre','monsters/skeleton','monsters/wolf']) {
  assert.ok(seen.has('assets/climb/'+file+'.png'),file);
}
assert.ok(!seen.has('assets/climb/monsters/yeti-king.png'));
console.log(Object.keys(assets).length,'exports verified. Checked',layouts,'layouts,',actions,'orders and',poses,'draws, including fallback art.');
