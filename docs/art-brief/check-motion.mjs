// Run with node docs/art-brief/check-motion.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {makeRound} from '../../dist/questions.mjs';
import {lesson} from '../../dist/lesson.mjs';
import {CHAPTERS} from '../../dist/keys-story.mjs';
import {beginBeat, createScene, finishBeat, setProgress, updateScene} from '../../dist/keys-scene.mjs';
import {frameMeter} from '../../dist/painted-art.mjs';

const read = p => readFileSync(new URL(p, import.meta.url));
const manifest = [...JSON.parse(read('art-manifest.json')).items, ...JSON.parse(read('batch-2/art-manifest-batch-2.json')).items];
const files = new Set();
for (const job of JSON.parse(read('batch-2/arcade-motion-simpligen.json')).jobs) {
  assert.match(job.jobId,/^[\da-f-]{36}$/);
  for (const {file,sha256} of job.files) {
    assert.ok(!files.has(file), file);
    files.add(file);
    const data = read('../../dist/'+file);
    assert.equal(createHash('sha256').update(data).digest('hex'),sha256,file);
    if (!file.endsWith('.png')) continue;
    const entry = manifest.find(m=>m.file===file.replace(/-hot\.png$/,'.png'));
    assert.ok(entry,file);
    assert.equal(data.readUInt32BE(16)+'x'+data.readUInt32BE(20),entry.size,file);
    assert.ok([4,6].includes(data[25]) || data.includes('tRNS'), file);
  }
}

const seen = new Set();
for (let round=0;round<100;round++) for (const game of ['treasure-trail','ratio-rush','function-summit']) {
  for (const {answer,model,choices} of makeRound(game)) {
    assert.equal(choices.filter(v=>v===answer).length,1);
    if (model.kind==='fraction') continue;
    const {a,b,d,k,x,op} = model;
    const expected = {join:(a+b)+'/'+d, remove:(a-b)+'/'+d, split:2*a, flags:b*k, raft:b, map:a*k,
      square:x*x-b, vertex:x, line:a*x+b}[op];
    assert.equal(String(expected),answer);
    const html = lesson(model);
    assert.match(html,/^<svg/);
    assert.doesNotMatch(html,/NaN|undefined|Infinity/);
    seen.add(op);
  }
}
assert.equal(seen.size,9);

// Drive the real chapter at different cadences. The grip must precede the carry.
for (const fps of [30,60,120]) {
  const scene=createScene();
  const advance = seconds => {for (let i=0;i<seconds*fps;i++) updateScene(scene,1/fps);};
  let rescued = false;
  for (const beat of CHAPTERS[0].beats.slice(0,18)) {
    assert.ok(!beat.clip);
    beginBeat(scene,beat);
    for (const p of [.25,.5,.75,1]) {setProgress(scene,p); advance(.15);}
    const grip = scene.actors.get('leo')?.sprite==='leo-cub-reach';
    finishBeat(scene);
    if (grip) {
      assert.ok(scene.grab);
      const dot = scene.actors.get('dot'), leo = scene.actors.get('leo'), start = dot.x;
      advance(.25);
      assert.ok(dot.x<start && dot.alpha>.9);
      assert.equal(leo.sprite,'leo-cub-reach');
      advance(.3);
      assert.equal(dot.alpha,0);
      assert.equal(leo.sprite,'leo-cub-carry');
      assert.equal(scene.grab,null);
      rescued = true;
    }
    advance(beat.hold || 1);
    for(const a of scene.actors.values()) assert.ok(Number.isFinite(a.x+a.y));
  }
  assert.ok(rescued);
}
globalThis.location = {search:'?frameStats'};
globalThis.document = {hidden:false};
const canvas={dataset:{}}, record=frameMeter(canvas);
for(let i=0;i<=122;i++) record(i*1000/60,performance.now());
assert.equal(JSON.parse(canvas.dataset.frameGaps).over25,0);
document.hidden=true; record(5000,performance.now());
document.hidden=false; record(10000,performance.now());
for(let i=1;i<=62;i++) record(10000+i*1000/30,performance.now());
assert.ok(JSON.parse(canvas.dataset.frameGaps).worst<34);
console.log(files.size+' exports, 1,500 quiz questions, nine lesson types, Chapter 1 handoff at 30/60/120 Hz and frame meter passed.');
