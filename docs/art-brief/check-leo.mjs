// Run with node docs/art-brief/check-leo.mjs. Uses only Node's standard library.
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {contact, shieldContact, outfits, upgraded, rig, drawHero, loadHero, runCycle, releasePoint, drawFlight} from '../../dist/climb-hero.mjs';
import {action, release, impact, travel, approach, stanceTransitions} from '../../dist/climb-motion.mjs';
import {BONE, ID, LIMIT, along, elbowRange, frame, spot} from '../../dist/skeleton.mjs';
import {BONES, PIECES, LION, SHEETS} from '../../dist/leo-skin.mjs';
import {follow, loose} from '../../dist/leo-soft.mjs';
import {bend} from '../../dist/leo-paint.mjs';
import {FEELINGS, feeling} from '../../dist/leo-face.mjs';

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
// The blow lands well ahead of him, blade out.
assert.ok(along(frame(attack),60).x > 85 && attack.blade > 1);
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

// ---------- The skeleton ----------
// In every move, and halfway between moves, his bones keep their length and no joint is asked to bend further than it can.
const turn = a => a - 360*Math.round(a/360), degrees = 180/Math.PI, length = (x,y,u,v) => Math.hypot(u-x,v-y);
let bent = 0;
function sound(p, label) {
  const same = (a,b) => assert.ok(Math.abs(a-b)<.01, label+': a bone changed length');
  for (const a of p.arms) {same(length(a.sx,a.sy,a.ex,a.ey),BONE.upper); same(length(a.ex,a.ey,a.x,a.y),BONE.fore);}
  for (const l of p.legs) {same(length(l.hx,l.hy,l.kx,l.ky),BONE.thigh); same(length(l.kx,l.ky,l.x,l.y),BONE.shin); assert.ok(l.y<=-12, label+': a foot is under the floor');}
  assert.deepEqual([p.hand,p.offhand],p.arms.map(a=>({x:a.x,y:a.y})));
  const [least,most] = elbowRange(p.sa);
  bent = Math.max(bent,least-p.se,p.se-most,LIMIT.elbow[0]-p.fe,p.fe-LIMIT.elbow[1],Math.abs(turn(p.sw))-LIMIT.wrist,LIMIT.free[0]-turn(p.fa),turn(p.fa)-LIMIT.free[1]);
  assert.ok(bent<2, label+': a joint is bent '+bent.toFixed(1)+' degrees too far');
}
// His sword points ahead of him, or up to straight over his head. It never points behind him.
function armed(p, label) {const a=p.blade*degrees; assert.ok(a>-12 && a<165, label+': his sword points behind him ('+a.toFixed(0)+' degrees)');}
// A foot on the ground lies flat or rises onto its toes. Only a lion knocked off his feet shows his soles.
const tumbled = new Set(['fall','rise','hurt']);
function footed(p, move, label) {
  if (!tumbled.has(move)) for (const f of p.feet) assert.ok(f.tilt>-.08, label+': his toes point up '+(-f.tilt*degrees).toFixed(0)+' degrees');
}
const every = ['idle','wait','watch','shop','victory','aim','ready','sad','slide','run','attack','forge','guard','equip','recover','hurt','fall','rise','throw','cheer','jump','open','arrive','chest','unlock','collect','reveal','tide','bridge','curse','no','defeat','cast'];
for (const move of every) for (let i=0;i<=120;i++) {
  const k=i/120, p=rig({move,k,time:k*3,rank:3,...(move==='run'?{run:1,phase:k*Math.PI*2}:{})});
  sound(p,move+' at '+k.toFixed(2));
  // The tip of the longest sword stays out of the floor.
  assert.ok(along(frame(p),98).y<4, move+' at '+k.toFixed(2)+': the sword is in the floor');
  armed(p,move+' at '+k.toFixed(2)); footed(p,move,move+' at '+k.toFixed(2));
}
for (const target of [-1.05,1.05]) for (let i=0;i<=60;i++) {const p=rig({move:'attack',k:i/60,target}); sound(p,'aimed attack'); armed(p,'aimed attack');}
for (const a of every) for (const b of every) {
  const blend=stanceTransitions(true); blend(rig({move:a,k:.4,time:1}));
  for (let i=0;i<=8;i++) {const p=blend(rig({move:b,k:i/60,time:1+i/60})); armed(p,a+' into '+b); if (!tumbled.has(a)) footed(p,b,a+' into '+b); for (const q of p.arms) {assert.ok(Math.abs(length(q.sx,q.sy,q.ex,q.ey)-BONE.upper)<.01 && Math.abs(length(q.ex,q.ey,q.x,q.y)-BONE.fore)<.01, a+' into '+b);}}
}
// A planted foot stays put while the ground passes under him, 232 for each full stride.
for (const foot of [0,1]) {
  let from=null;
  for (let i=0;i<=400;i++) {
    // The ball of the foot is what stays on the ground, from the heel's landing to the last push of the toes.
    const u=i/200, p=rig({move:'run',run:1,phase:u*Math.PI*2}), name='foot'+'NF'[foot], [,ax,ay]=BONES[ID[name]], ball=spot(frame(p)[ID[name]],ax+15.2,ay+7.8), x=ball.x+232*u;
    if (ball.y<-5.6) from=null; else {from??=x; assert.ok(Math.abs(x-from)<2.5,'a planted foot slides '+(x-from).toFixed(1));}
  }
}

// ---------- His painted pieces ----------
// Every point belongs to bones that exist, its shares add up, and every picture lies inside its sheet.
for (const [rank,sheet] of SHEETS.entries()) for (const q of PIECES.filter(q=>q.on>>rank&1)) {
  let at=0; for (let i=0;i<q.v.length/4;i++) {const n=q.w[at++]; let sum=0; for (let j=0;j<n;j++) {assert.ok(BONES[q.w[at++]]); sum+=q.w[at++];} assert.equal(sum,255,q.name);}
  assert.equal(at,q.w.length); assert.ok(Math.max(...q.f)<q.v.length/4 && q.f.length%4===0,q.name);
  if (q.pic!=='expression') assert.ok(q.pic==='head' ? LION.head : sheet[q.pic],q.name+' has no picture for outfit '+rank);
}
// At rest, with every bone where it was in Blender, the net lies exactly where it was drawn.
{const M=BONES.map(()=>[1,0,0,1,0,0]), n=bend(3,M); for (let i=0;i<n.now.length;i++) assert.ok(Math.abs(n.now[i]-n.rest[i])<.001);}
// Through ten seconds of changing moves at three frame rates, nothing on him flies apart, and his cape stays off the floor.
let wildest=0;
for (const rate of [24,60,120]) {
  const soft=loose(), blend=stanceTransitions(true); let last=null;
  for (let i=0;i<rate*10;i++) {
    const t=i/rate, move=every[Math.floor(t*2)%every.length], p=blend(rig({move,k:t*2%1,time:t,rank:3,...(move==='run'?{run:1,phase:t*9.4}:{})})), M=follow(soft,p), {now}=bend(3,M);
    let far=0, low=-1e9; for (let j=0;j<now.length;j+=2) {far=Math.max(far,Math.hypot(now[j]-p.hipX,now[j+1]-p.hipY)); low=Math.max(low,now[j+1]);}
    assert.ok(Number.isFinite(far) && far<290,move+' at '+rate+' frames a second: a piece is '+far.toFixed(0)+' from his hips'); assert.ok(low<12,move+': something hangs '+low.toFixed(0)+' under the floor'); wildest=Math.max(wildest,far);
  }
}
// Standing still with reduced motion, he is drawn the same way every time.
assert.deepEqual(follow(loose(),rig({quiet:true,time:3})),follow(loose(),rig({quiet:true,time:8})));

// ---------- His face ----------
// Every feeling is complete, every action shows more than one, and no feature jumps from one frame to the next.
const spread = (a,b) => Math.max(...Object.keys(a).filter(n=>n!=='m').map(n=>Math.abs(a[n]-b[n])/({in:40,mid:40,out:40,cock:40,teeth:20,fang:20}[n] ?? 1)), ...a.m.map((v,i)=>Math.abs(v-b.m[i])/60));
for (const [name,f] of Object.entries(FEELINGS)) {
  assert.deepEqual(Object.keys(f),Object.keys(FEELINGS.grin)); assert.equal(f.m.length,12);
  assert.ok(Object.values(f).flat().every(Number.isFinite),name);
}
const still = new Set(['idle','wait','watch','shop','victory','aim','ready','sad','slide','run']);
for (const move of every) {
  let last=feeling({move,k:0,time:1}), most=0;
  for (let i=1;i<=240;i++) {const f=feeling({move,k:i/240,time:1}); assert.ok(spread(f,last)<.4,move+': his face jumps at '+(i/240).toFixed(2)); most=Math.max(most,spread(f,feeling({move,k:0,time:1}))); last=f;}
  if (!still.has(move)) assert.ok(most>.5,move+': his face never changes');
}
assert.deepEqual(feeling({move:'run',run:1,phase:1,mood:{feel:'whoa',much:1}}),FEELINGS.whoa);
assert.notDeepEqual(rig({move:'attack',k:contact}).face,rig({}).face);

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
// His head, a sheet for each outfit and the small shield. The older pieces in climb/leo are no longer drawn.
for (const file of ['lion.webp','suit-royal.webp','suit-steel.webp','suit-leather.webp','suit-linen.webp','shield.png']) assert.ok(loaded.has(file),file);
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
    drawn.push(img.path.endsWith('lion.webp') && args[0]<LION.head[0]-2 ? 'assets/leo/shield' : img.path);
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
// Forge replaces exactly the sword layer. The hammer grip follows the wrist in every outfit.
for (let rank=0;rank<4;rank++) for (const quiet of [false,true]) {
  const opts={move:'forge',k:contact,rank,quiet}, pose=rig(opts);
  const center=along(frame(pose),60);
  assert.ok(Math.abs(center.x-132)<3 && Math.abs(center.y+135)<3, 'hammer missed the mold');
  render(opts);
  const normal=drawn.length;
  let hammers=0;
  render({...opts, weapon(){
    hammers++;
    assert.ok(Math.hypot(translation.x-pose.hand.x,translation.y-pose.hand.y)<.1);
  }});
  assert.equal(hammers,1);
  assert.ok(drawn.length<normal,'the sword was still drawn');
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
    // This draws him cell by cell, the slower way, so a few moments of each move are enough. A frozen pose needs only one.
    for (const k of quiet ? [.5] : [0,.1,.13,.37,.62,1]) {
      const pose=action(type,k,details);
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
console.log('Checked '+calls+' Leo poses across '+cases.length+' cases, all outfits, both directions, shield break, throws and reduced motion. His bones keep their length in '+every.length+' moves and '+every.length*every.length+' changes of move.');
