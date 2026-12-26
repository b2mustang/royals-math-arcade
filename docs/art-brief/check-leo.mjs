// Run with node docs/art-brief/check-leo.mjs. Uses only Node's standard library.
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {contact, shieldContact, outfits, upgraded, rig, drawHero, loadHero, runCycle, releasePoint, drawFlight} from '../../dist/climb-hero.mjs';
import {action, release, impact, travel, approach, stanceTransitions} from '../../dist/climb-motion.mjs';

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
assert.equal(rig({...action('wait'),time:.94}).blink,1);
assert.ok(rig({...action('watch'),gaze:-.23}).tilt < rig(action('wait')).tilt);
assert.ok(rig(action('reveal',.08)).feet[1].y < stance.feet[1].y-25);
assert.equal(rig(action('lost')).sit,1);
assert.equal(rig(action('rise',0)).sit,1);
assert.equal(rig(action('rise',1)).sit,0);
const settle=stanceTransitions();
const greeting=settle(rig({move:'shop',time:1}));
assert.deepEqual(settle(rig({move:'wait',time:1})).offhand,greeting.offhand);
const halfway=settle(rig({move:'wait',time:1.08}));
assert.ok(halfway.offhand.y>greeting.offhand.y && halfway.offhand.y<rig({move:'wait',time:1.08}).offhand.y);
assert.deepEqual(settle(rig({move:'watch',time:1.08})).hand,halfway.hand);
assert.deepEqual(settle(rig({move:'watch',time:1.25})),rig({move:'watch',time:1.25}));
assert.deepEqual(settle(rig({move:'attack',k:contact})),attack);
assert.deepEqual(settle(rig({move:'wait',quiet:true})),rig({move:'wait',quiet:true}));
assert.equal(travel(0),0);
assert.equal(travel(1),1);
for (let i=1;i<=60;i++) assert.ok(travel(i/60)>travel((i-1)/60));
for (const type of ['open','defeat','curse','unlock']) {
  assert.equal(action(type,approach).move,'run');
  assert.equal(action(type,approach).k,0);
  assert.equal(action(type,1).k,1);
}

// Record the actual render commands and ensure missing images trigger the legacy fallback.
assert.equal(drawHero(null,0,0,100),false);
const loaded = new Set();
globalThis.Image = class {
  set src(path) {
    this.path=path;
    const file=readFileSync(url('../../dist/' + path));
    const webp=file.toString('ascii',8,12)==='WEBP';
    if (webp) assert.equal(file.toString('ascii',12,16),'VP8X',path+' has no see-through background');
    this.naturalWidth=webp ? file.readUIntLE(24,3)+1 : file.readUInt32BE(16);
    this.naturalHeight=webp ? file.readUIntLE(27,3)+1 : file.readUInt32BE(20);
    loaded.add(path.split('/').at(-1));
    queueMicrotask(()=>this.onload());
  }
};
globalThis.Path2D = class {};
await loadHero();
// The painted sheets, the linen tunic and the small shield. The older torsos and shoulders in climb/leo are no longer drawn.
for (const file of ['head.webp','royal.webp','steel.webp','leather.webp','linen.webp','linen.png','shield.png']) assert.ok(loaded.has(file),file);
let depth=0, calls=0;
const drawn = [];
let translation;
const ctx = new Proxy({
  save(){depth++;}, restore(){assert.ok(--depth >= 0);},
  createRadialGradient(){return {addColorStop(){}};},
  translate(x,y){assert.ok(Number.isFinite(x)&&Number.isFinite(y));translation={x,y};},
  drawImage(img,...args){
    assert.ok(args.every(Number.isFinite));
    // Every cut must lie inside its sheet, or the browser quietly draws less of it.
    if (args.length===8) assert.ok(args[0]>=0 && args[1]>=0 && args[0]+args[2]<=img.naturalWidth+.5 && args[1]+args[3]<=img.naturalHeight+.5,img.path+' '+args);
    // The royal shield shares a sheet with his head and lies to the left of it.
    drawn.push(img.path.endsWith('head.webp') && args[0]<215 && args[1]<280 ? 'assets/leo/shield' : img.path);
  },
  globalAlpha:1,
}, {get(obj,key){return obj[key] ?? ((...args)=> {
  assert.ok(args.every(a=>typeof a !== 'number' || Number.isFinite(a)),key);
});}});
function render(opts) {
  drawn.length=0;
  assert.ok(drawHero(ctx,100,200,96,opts));
  assert.equal(depth,0);
  calls++;
  return drawn.filter(x=>/\/shield(\.png)?$/.test(x)).length;
}
// Cover every timed encounter plus the player-controlled poses, HUD and overlays.
const events = {
  walk:'run', clash:'attack', shard:'attack', hit:'hurt', knock:'fall',
  open:'chest', curse:'curse', defeat:'defeat', unlock:'unlock', collect:'collect',
  free:'cheer', reveal:'reveal', split:'cast', melt:'cast', lost:'fall', rise:'rise', tide:'tide', bridge:'bridge',
  wait:'wait', watch:'watch', arrive:'arrive', shop:'shop', no:'no', tower:'victory', castle:'victory'
};
const game=readFileSync(url('../../dist/climb-game.mjs'),'utf8');
for (const [,type] of game.matchAll(/anim\s*=\s*\{\s*type:\s*'(\w+)'/g)) {
  assert.ok(Object.hasOwn(events,type),'Untested encounter '+type);
}
const cases = Object.entries(events).concat([
  ['hit','guard',{blocked:true}], ['knock','recover',{blocked:true}],
  ['walk','slide',{slide:true}], ['collect','equip',{op:'shield'}],
  ...Object.keys(impact).flatMap(tool=>[['aim','aim',{tool}],['walk','run',{tool}]])
]);
for (const [type,move,details] of cases) {
  assert.equal(action(type,.2,details).move,move);
  // Time and gait input cannot animate a frozen pose.
  const pose={...action(type,.2,details),quiet:true};
  assert.deepEqual(rig({...pose,time:3.4,run:1,phase:1}),rig(pose),move);
}
for (let rank=0; rank<4; rank++) for (const face of [-1,1]) {
  const base={rank,face};
  assert.equal(render(base),0);
  assert.equal(render({...base,shield:true,move:'guard',k:shieldContact}),1);
  assert.equal(render({...base,shield:true,move:'guard',k:.8}),2);
  assert.equal(render({...base,move:'recover'}),0);
  for (const [type,move,details] of cases) for (const quiet of [false,true]) {
    const shield=move==='guard'||move==='equip'||move==='cast'||move==='aim';
    for (let frame=0;frame<=60;frame++) {
      const k=frame/60, pose=action(type,k,details);
      const gait=pose.move==='run'?runCycle(4*travel(pose.k),4,1):{};
      const hero={...base,...pose,...gait,quiet,shield,time:k};
      const count=render(hero);
      if (!shield) assert.equal(count,0);
      if (!pose.tool || quiet) continue;
      const path='assets/climb/items/'+pose.tool+'.png';
      assert.equal(drawn.includes(path),move!=='cast'||k<release);
      drawFlight(ctx,hero,100,200,96,1,250,70,54);
      assert.equal(depth,0);
      assert.equal(drawn.filter(x=>x===path).length,Number(move!=='cast'||k<impact[pose.tool]));
    }
    if (move==='cast'&&!quiet) {
      const hero={...base,...action(type,release),time:release};
      const {x,y}=releasePoint(hero,100,200,96);
      drawFlight(ctx,hero,100,200,96,1,250,70,54);
      assert.deepEqual(translation,{x,y});
      drawn.length=0;
      drawFlight(ctx,{...hero,k:impact[hero.tool]},100,200,96,1,250,70,54);
      assert.equal(drawn.length,0);
    }
  }
}
console.log('Checked '+calls+' Leo poses across '+cases.length+' cases, all outfits, both directions, shield break, throws and reduced motion.');
