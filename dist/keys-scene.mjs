// Keys of the Kingdom scene director: actors, camera, lighting and effects, driven by short story commands.
// Story beats say what happens when a beat starts, on each correct key, and when the word is done.
// Everything except drawScene works without a browser, so the story can be checked in Node.
import {WORLD_H, BACKGROUNDS, SPRITES, drawBackground, drawSprite, shownSprite, hasBackgroundPicture, hasJoints} from './keys-art.mjs';

// Color washes multiplied over the picture: [red, green, blue, strength].
export const LIGHTS = {
  day:[255, 255, 255, 0], night:[38, 50, 112, .74], dawn:[255, 176, 150, .26], storm:[118, 124, 168, .3],
  clear:[255, 240, 214, .1], sunset:[255, 156, 98, .24], dusk:[112, 92, 176, .48]
};

const lerp = (a, b, f) => a + (b - a) * f;
const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const smooth = f => f * f * (3 - 2 * f);

export function createScene() {
  return {
    t:0, bg:null, oldBg:null, bgFade:0,
    actors:new Map(), flags:[],
    cam:{x:600, y:null, zoom:1.3}, goal:{x:600, y:null, zoom:1.3}, follow:null,
    light:{from:LIGHTS.day, to:LIGHTS.day, f:1, dur:0, time:0},
    rain:0, rainGoal:0, wind:0, windGoal:0, speed:0, speedGoal:0, bars:0, barsGoal:0,
    particles:[], pops:[], bubbles:[], flash:0, flashColor:'#ffffff', shake:0, bolt:null, nextFlicker:4,
    beat:null, events:[], title:null, clip:null
  };
}

// A story clip runs at most this much faster than real time while it catches up with typing.
const CLIP_SPEED = 1.25;

function ground(scene) {
  return BACKGROUNDS[scene.bg]?.ground ?? 482;
}
function actorOf(scene, id) {
  const a = scene.actors.get(id);
  if (!a) throw new Error('No actor named "' + id + '" in the scene');
  return a;
}
function spriteOf(name) {
  if (!SPRITES[name]) throw new Error('No picture named "' + name + '"');
  return name;
}
function num(value, fallback) {
  if (value === undefined || value === '-') return fallback;
  const n = Number(value);
  if (!Number.isFinite(n)) throw new Error('Expected a number, got "' + value + '"');
  return n;
}
function onOff(value) {
  if (value !== 'on' && value !== 'off') throw new Error('Expected on or off, got "' + value + '"');
  return value === 'on' ? 1 : 0;
}
function lightNow(scene) {
  const L = scene.light, f = smooth(clamp(L.f));
  return L.from.map((v, i) => lerp(v, L.to[i], f));
}
// Size of the picture as drawn (a borrowed pose has its lender's size).
function heightOf(a) {
  return SPRITES[a.shown || a.sprite].h;
}
// Where on an actor an effect starts: its middle, feet or head.
function spot(scene, id, part = 'middle') {
  const a = actorOf(scene, id), h = heightOf(a);
  return {x:a.x, y:a.y + a.hopY - (part === 'feet' ? 4 : part === 'head' ? h * .9 : h * .5), h, a};
}
function rand(lo, hi) {return lo + Math.random() * (hi - lo);}

function burst(scene, kind, at, n, spread) {
  for (let i = 0; i < n; i++) {
    const p = {kind, x:at.x + rand(-spread, spread), y:at.y + rand(-spread, spread) * .6, vx:rand(-60, 60), vy:rand(-90, -20),
      life:0, max:rand(.6, 1.1), size:rand(5, 10), rot:rand(0, 6), vr:rand(-4, 4), g:0};
    if (kind === 'dust') {p.vx = rand(-80, 80); p.vy = rand(-40, -5); p.size = rand(8, 16); p.max = rand(.35, .6);}
    if (kind === 'heart') {p.vx = rand(-25, 25); p.vy = rand(-90, -50); p.size = rand(9, 14); p.max = rand(1, 1.5);}
    if (kind === 'rock') {p.vx = rand(-40, 40); p.vy = rand(-60, 20); p.g = 900; p.size = rand(5, 11); p.max = 1.4;}
    scene.particles.push(p);
  }
}

// Every story command. Unknown commands or actors throw, so mistakes show up in the story checks.
const COMMANDS = {
  bg(scene, [name]) {
    if (!BACKGROUNDS[name]) throw new Error('No background named "' + name + '"');
    if (scene.bg && scene.bg !== name) {scene.oldBg = scene.bg; scene.bgFade = 1;}
    scene.bg = name;
  },
  clear(scene) {scene.actors.clear(); scene.flags = []; scene.particles = []; scene.bubbles = [];},
  put(scene, [id, sprite, x, y]) {
    const old = scene.actors.get(id);
    const a = {id, sprite:spriteOf(sprite), x:num(x), y:num(y, ground(scene)), goalX:num(x), face:old?.face ?? 1, alpha:1, alphaGoal:1,
      hopY:0, hopV:0, wobble:0, walk:null, moving:false, glow:false, front:false, phase:Math.random() * 6};
    scene.actors.set(id, a);
  },
  pose(scene, [id, sprite]) {actorOf(scene, id).sprite = spriteOf(sprite);},
  face(scene, [id, way]) {
    if (way !== 'left' && way !== 'right') throw new Error('face needs left or right');
    actorOf(scene, id).face = way === 'left' ? -1 : 1;
  },
  hide(scene, [id]) {actorOf(scene, id).alphaGoal = 0;},
  show(scene, [id]) {const a = actorOf(scene, id); a.alphaGoal = 1;},
  walk(scene, [id, x, dur]) {const a = actorOf(scene, id); a.walk = {from:a.goalX, to:num(x), dur:Math.max(.05, num(dur, 1)), time:0};},
  hop(scene, [id, h]) {const a = actorOf(scene, id); if (a.hopY > -2) a.hopV = -Math.sqrt(2 * 2400 * num(h, 24));},
  stumble(scene, [id]) {actorOf(scene, id).wobble = 1;},
  glow(scene, [id, on]) {actorOf(scene, id).glow = Boolean(onOff(on ?? 'on'));},
  front(scene, [id]) {actorOf(scene, id).front = true;},
  dust(scene, [id]) {burst(scene, 'dust', spot(scene, id, 'feet'), 4, 14);},
  sparkle(scene, [id, n]) {const s = spot(scene, id); burst(scene, 'sparkle', s, num(n, 10), s.h * .45);},
  hearts(scene, [id, n]) {const s = spot(scene, id, 'head'); burst(scene, 'heart', s, num(n, 6), Math.min(80, s.h * .4));},
  slash(scene, [id]) {const s = spot(scene, id); scene.particles.push({kind:'arc', x:s.x + s.a.face * s.h * .35, y:s.y - s.h * .15, face:s.a.face, life:0, max:.28, size:s.h * .5});},
  rocks(scene, [id]) {
    const a = actorOf(scene, id);
    burst(scene, 'rock', {x:a.x - a.face * 70, y:a.y + 6}, 4, 30);
    burst(scene, 'dust', {x:a.x - a.face * 70, y:a.y}, 2, 20);
  },
  pop(scene, words) {
    if (!words.length) throw new Error('pop needs text');
    scene.pops.push({text:words.join(' '), life:0, max:1.15}); scene.events.push({type:'sound', name:'pop'});
  },
  say(scene, [id, ...words]) {
    if (!words.length) throw new Error('say needs text');
    if (id !== 'left' && id !== 'right') actorOf(scene, id);
    scene.bubbles = scene.bubbles.filter(b => b.id !== id);
    scene.bubbles.push({id, text:words.join(' '), life:0, max:2.6});
  },
  flash(scene, [color]) {scene.flash = 1; scene.flashColor = color || '#ffffff';},
  shake(scene, [n]) {scene.shake = Math.max(scene.shake, num(n, 4));},
  lightning(scene) {
    scene.flash = 1; scene.flashColor = '#e8ecff'; scene.shake = Math.max(scene.shake, 6);
    scene.bolt = {x:rand(.2, .8), life:0, seed:Math.floor(rand(1, 9999))};
    scene.events.push({type:'sound', name:'thunder'});
  },
  rain(scene, [on]) {scene.rainGoal = onOff(on);},
  wind(scene, [on]) {scene.windGoal = onOff(on);},
  speed(scene, [on]) {scene.speedGoal = onOff(on);},
  letterbox(scene, [on]) {scene.barsGoal = onOff(on);},
  light(scene, [name, dur]) {
    if (!LIGHTS[name]) throw new Error('No light named "' + name + '"');
    scene.light = {from:lightNow(scene), to:LIGHTS[name], f:0, dur:Math.max(.01, num(dur, 1.2)), time:0};
  },
  look(scene, [x, zoom, y]) {
    scene.follow = null;
    scene.goal.x = num(x, scene.goal.x); scene.goal.zoom = num(zoom, scene.goal.zoom);
    scene.goal.y = y === undefined ? null : num(y);
  },
  follow(scene, [id]) {scene.follow = id === 'off' ? null : (actorOf(scene, id), id);},
  flagpole(scene, [x]) {scene.flags.push({x:num(x), y:ground(scene), grow:0});},
  sound(scene, [name]) {if (!name) throw new Error('sound needs a name'); scene.events.push({type:'sound', name});}
};

export function runCommand(scene, command) {
  const [verb, ...args] = command.trim().split(/\s+/);
  const run = COMMANDS[verb];
  if (!run) throw new Error('Unknown scene command "' + command + '"');
  run(scene, args);
}
function runAll(scene, list) {
  for (const command of list || []) runCommand(scene, command);
}

// Starts a story beat: runs its start commands and places everything for zero progress.
export function beginBeat(scene, beat) {
  const now = lightNow(scene);
  scene.light = {from:now, to:now, f:1, dur:0, time:0};
  scene.beat = beat;
  scene.grab = null;
  scene.progress = 0;
  // A pause beat has nothing to type along with, so its clip plays on its own.
  scene.clip = beat.clip ? {name:beat.clip, pos:0, target:beat.type === ' ' ? 1 : 0, duration:5} : null;
  runAll(scene, beat.start);
  for (const id of Object.keys(beat.path || {})) {
    const a = actorOf(scene, id);
    a.walk = null;
    // Snap actors placed by this beat; others glide to the path start.
    if ((beat.start || []).some(c => c.startsWith('put ' + id + ' '))) a.x = beat.path[id][0];
  }
  setProgress(scene, 0);
}

// Typing progress from 0 to 1 moves anything the beat ties to it.
export function setProgress(scene, p) {
  const beat = scene.beat;
  if (!beat) return;
  scene.progress = p;
  for (const [id, [from, to]] of Object.entries(beat.path || {})) actorOf(scene, id).goalX = lerp(from, to, p);
  if (beat.cam) {scene.follow = null; scene.goal.x = lerp(beat.cam[0], beat.cam[1], p);}
  if (beat.zoom) scene.goal.zoom = lerp(beat.zoom[0], beat.zoom[1], p);
  if (beat.light) scene.light = {from:LIGHTS[beat.light[0]], to:LIGHTS[beat.light[1]], f:p, dur:0, time:0};
  if (scene.clip) scene.clip.target = Math.max(scene.clip.target, p);
}

// Seconds the beat's clip still needs to reach its end (0 without a clip).
export function clipTimeLeft(scene) {
  const c = scene.clip;
  return c ? (1 - c.pos) * c.duration / CLIP_SPEED : 0;
}
// One clip of a chapter's opening film. It plays in real time once the game lets it
// (target 1), with no beat, so no beat light goes over it.
export function playFilm(scene, name) {
  scene.beat = null;
  scene.clip = {name, pos:0, target:0, duration:5, speed:1};
}
export function keyEffects(scene) {
  runAll(scene, scene.beat?.key);
}
export function finishBeat(scene, reduced = false) {
  setProgress(scene, 1);
  // Let the last reach land before the rig takes over Dot. Never paint two Dots.
  const leo = scene.actors.get('leo'), dot = scene.actors.get('dot');
  if (leo?.sprite === 'leo-cub-reach' && dot && scene.beat?.done?.includes('pose leo leo-cub-carry')) {
    if (reduced) {
      dot.alpha = dot.alphaGoal = 0;
      runAll(scene, scene.beat.done);
      return;
    }
    scene.grab = {time:0, done:scene.beat.done, x:dot.x, y:dot.y};
    return;
  }
  runAll(scene, scene.beat?.done);
}

export function showTitle(scene, label, text) {
  scene.title = {label, text, time:0, dur:3.3};
}

export function updateScene(scene, dt) {
  scene.t += dt;
  if (scene.clip) {
    const c = scene.clip;
    c.pos = Math.min(c.target, c.pos + dt * (c.speed ?? CLIP_SPEED) / c.duration);
  }
  const ease = rate => 1 - Math.exp(-dt * rate);
  for (const a of scene.actors.values()) {
    if (a.walk) {
      a.walk.time += dt;
      const f = clamp(a.walk.time / a.walk.dur);
      a.goalX = lerp(a.walk.from, a.walk.to, f);
      if (f >= 1) a.walk = null;
    }
    const before = a.x;
    a.x += (a.goalX - a.x) * ease(7);
    if (Math.abs(a.goalX - a.x) < .3) a.x = a.goalX;
    const step = a.x - before;
    a.moving = dt > 0 && Math.abs(step) / dt > 18;
    if (a.moving) a.face = Math.sign(step);
    a.hopV += 2400 * dt;
    a.hopY = Math.min(0, a.hopY + a.hopV * dt);
    if (a.hopY === 0) a.hopV = Math.min(a.hopV, 0);
    a.alpha += (a.alphaGoal - a.alpha) * ease(6);
    a.wobble = Math.max(0, a.wobble - dt * 2.5);
  }
  if (scene.grab) {
    const grip = scene.grab, dot = scene.actors.get('dot'), leo = scene.actors.get('leo');
    grip.time += dt;
    const u = clamp((grip.time - .12) / .33);
    const pull = u*u*(3 - 2*u);
    dot.x = dot.goalX = lerp(grip.x, leo.x + 42, pull);
    dot.y = grip.y - 12*pull - 9*Math.sin(u*Math.PI);
    if (u >= 1) {
      dot.alpha = dot.alphaGoal = 0;
      runAll(scene, grip.done);
      scene.grab = null;
    }
  }
  if (scene.follow) {
    const a = scene.actors.get(scene.follow);
    if (a) scene.goal.x = a.x + a.face * 60;
  }
  const cam = scene.cam, goal = scene.goal;
  cam.x += (goal.x - cam.x) * ease(scene.follow ? 4 : 2.4);
  cam.zoom += (goal.zoom - cam.zoom) * ease(2.4);
  if (goal.y === null) cam.y = null;
  else cam.y = cam.y === null ? goal.y : cam.y + (goal.y - cam.y) * ease(2.4);
  const L = scene.light;
  if (L.dur > 0 && L.f < 1) {L.time += dt; L.f = clamp(L.time / L.dur);}
  scene.rain += (scene.rainGoal - scene.rain) * ease(1.5);
  scene.wind += (scene.windGoal - scene.wind) * ease(1.5);
  scene.speed += (scene.speedGoal - scene.speed) * ease(6);
  scene.bars += (scene.barsGoal - scene.bars) * ease(4);
  scene.bgFade = Math.max(0, scene.bgFade - dt / .9);
  scene.flash = Math.max(0, scene.flash - dt * 3.2);
  scene.shake = Math.max(0, scene.shake - dt * 18);
  if (scene.bolt && (scene.bolt.life += dt) > .32) scene.bolt = null;
  // Distant flickers during heavy rain.
  if (scene.rain > .6 && (scene.nextFlicker -= dt) <= 0) {
    scene.nextFlicker = rand(5, 9);
    scene.flash = Math.max(scene.flash, .35); scene.flashColor = '#dfe6ff';
    scene.events.push({type:'sound', name:'rumble'});
  }
  for (const p of scene.particles) {
    p.life += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
    if (p.kind === 'dust') {p.vx *= .92; p.vy *= .92;}
  }
  scene.particles = scene.particles.filter(p => p.life < p.max);
  for (const p of scene.pops) p.life += dt;
  scene.pops = scene.pops.filter(p => p.life < p.max);
  for (const b of scene.bubbles) b.life += dt;
  scene.bubbles = scene.bubbles.filter(b => b.life < b.max);
  for (const f of scene.flags) f.grow = Math.min(1, f.grow + dt * 2.5);
  if (scene.title) scene.title.time += dt;
  if (scene.title && scene.title.time > scene.title.dur) scene.title = null;
}

// ---------- Drawing ----------

const bgCache = new Map();
// Stand-in backgrounds are painted once into an offscreen canvas at about screen resolution.
function backgroundLayer(name, store, k, labels) {
  if (hasBackgroundPicture(name, store)) return null;
  const key = name + '|' + labels;
  const old = bgCache.get(key);
  if (old && Math.abs(old.k - k) / k < .15) return old;
  const spec = BACKGROUNDS[name], scale = Math.min(3, k);
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(spec.width * scale); canvas.height = Math.ceil(WORLD_H * scale);
  const g = canvas.getContext('2d');
  g.scale(scale, scale);
  drawBackground(g, name, store, labels);
  const layer = {canvas, k};
  bgCache.set(key, layer);
  return layer;
}
function paintBackground(ctx, name, store, k, labels) {
  const layer = backgroundLayer(name, store, k, labels);
  if (layer) ctx.drawImage(layer.canvas, 0, 0, BACKGROUNDS[name].width, WORLD_H);
  else drawBackground(ctx, name, store, labels);
}

// view: {w, h} in device pixels, plus labels and reduced motion flags.
export function drawScene(ctx, scene, store, view) {
  const {w, h} = view;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0d1424'; ctx.fillRect(0, 0, w, h);
  if (!scene.bg) return;
  const t = scene.t, spec = BACKGROUNDS[scene.bg], base = h / WORLD_H;
  const zoom = Math.max(scene.cam.zoom, w / base / spec.width, 1);
  const k = base * zoom, visW = w / k, visH = h / k;
  const cx = clamp(scene.cam.x, visW / 2, spec.width - visW / 2);
  const cy = clamp(scene.cam.y ?? WORLD_H - visH / 2, visH / 2, WORLD_H - visH / 2);
  const jolt = view.reduced ? 0 : scene.shake;
  const sx = (Math.random() - .5) * jolt * k, sy = (Math.random() - .5) * jolt * k;
  const world = () => ctx.setTransform(k, 0, 0, k, w / 2 - cx * k + sx, h / 2 - cy * k + sy);
  const clipRec = scene.clip && store.clip?.(scene.clip.name);
  const filmed = Boolean(clipRec && clipRec.ready && !clipRec.failed);
  if (filmed) drawClip(ctx, scene.clip, clipRec.video, w, h, sx, sy);
  else drawWorld();
  function drawWorld() {
    world();
    if (scene.bgFade > 0 && scene.oldBg) {
      paintBackground(ctx, scene.oldBg, store, k, view.labels);
      ctx.globalAlpha = 1 - scene.bgFade;
    }
    paintBackground(ctx, scene.bg, store, k, view.labels);
    ctx.globalAlpha = 1;
    // Actors further down the screen stand in front; props marked front always do.
    const actors = [...scene.actors.values()].filter(a => a.alpha > .02).sort((a, b) => (a.front ? 1e4 : a.y) - (b.front ? 1e4 : b.y));
    // Soft shadows under everyone.
    for (const a of actors) {
      const hh = heightOf(a), lift = clamp(1 + a.hopY / 120, .4, 1);
      ctx.fillStyle = `rgba(20,16,40,${.22 * a.alpha * lift})`;
      ctx.beginPath(); ctx.ellipse(a.x, a.y + 2, Math.min(120, hh * .24) * lift, Math.min(16, hh * .045), 0, 0, Math.PI * 2); ctx.fill();
    }
    for (const f of scene.flags) drawFlagpole(ctx, f, t);
    for (const a of actors) drawActor(ctx, a, store, t, view, scene);
    for (const p of scene.particles) if (p.kind === 'dust' || p.kind === 'rock') drawParticle(ctx, p);
  }
  // Lighting.
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // A clip has its own light, so only light that follows typing (beat.light) goes over it.
  const [r, g, b, s] = !filmed || scene.beat?.light ? lightNow(scene) : [255, 255, 255, 0];
  if (s > .005) {
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = `rgba(${r | 0},${g | 0},${b | 0},${s})`;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'source-over';
  }
  const dark = s * (1 - (r + g + b) / 765);
  if (dark > .32) drawStars(ctx, w, h, clamp((dark - .32) / .15), t);
  if (!filmed) {
    world();
    for (const a of scene.actors.values()) if (a.glow && a.alpha > .02) drawGlow(ctx, a, t);
    for (const p of scene.particles) if (p.kind !== 'dust' && p.kind !== 'rock') drawParticle(ctx, p);
    if (scene.bolt) drawBolt(ctx, scene, spec.width);
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (scene.rain > .02) drawRain(ctx, w, h, scene.rain, scene.wind, t);
  if (scene.wind > .02) drawWind(ctx, w, h, scene.wind, t);
  if (scene.speed > .02 && !view.reduced) drawSpeedLines(ctx, w, h, scene.speed, t);
  // Over a clip the game can't see where anyone stands, so a character's bubble goes to the
  // screen edge on their side (or the side the beat names in speakers); bubbles on one side stack.
  const slots = {left:0, right:0};
  for (const b of scene.bubbles) {
    let side = b.id === 'left' || b.id === 'right' ? b.id : null;
    if (!side && filmed) side = scene.beat?.speakers?.[b.id] || ((scene.actors.get(b.id)?.x ?? cx) < cx ? 'left' : 'right');
    drawBubble(ctx, scene, b, {w, h, k, cx, cy, sx, sy}, side, side ? slots[side]++ : 0);
  }
  for (const p of scene.pops) drawPop(ctx, p, w, h);
  if (scene.bars > .01) {
    const bar = scene.bars * h * .1;
    ctx.fillStyle = '#05070e'; ctx.fillRect(0, 0, w, bar); ctx.fillRect(0, h - bar, w, bar);
  }
  if (scene.flash > .01) {
    ctx.globalAlpha = scene.flash * (view.reduced ? .35 : .75); ctx.fillStyle = scene.flashColor; ctx.fillRect(0, 0, w, h); ctx.globalAlpha = 1;
  }
  if (scene.title) drawTitle(ctx, scene.title, w, h, view.reduced);
}

// Shows the clip frame for the clip's position, filling the stage. Wide stages crop
// more from the sky than from the ground.
function drawClip(ctx, clip, video, w, h, sx, sy) {
  const dur = video.duration;
  if (dur > 0) {
    clip.duration = dur;
    const want = Math.min(clip.pos * dur, dur - .05);
    if (!video.seeking && Math.abs(video.currentTime - want) > 1 / 40) video.currentTime = Math.max(0, want);
  }
  const vw = video.videoWidth || 16, vh = video.videoHeight || 9;
  const s = Math.max(w / vw, h / vh), dw = vw * s, dh = vh * s;
  ctx.drawImage(video, (w - dw) / 2 + sx, (h - dh) * .65 + sy, dw, dh);
}

function drawActor(ctx, a, store, t, view, scene) {
  a.shown = shownSprite(a.sprite, store);
  const h = heightOf(a), img = store.get(a.shown);
  ctx.save();
  ctx.globalAlpha = a.alpha;
  ctx.translate(a.x, a.y + a.hopY);
  // Pictures get life from breathing and a running bounce; stand-ins animate their own limbs.
  const joints = hasJoints(a.sprite) || a.sprite === 'knights-marching', breathe = joints || view.reduced ? 1 : 1 + Math.sin(t * 2.3 + a.phase) * .012;
  if (!view.reduced && img && a.moving && !joints) {ctx.translate(0, -Math.abs(Math.sin(t * 12 + a.phase)) * h * .035); ctx.rotate(a.face * .05);}
  if (!view.reduced && a.wobble > 0) ctx.rotate(Math.sin(t * 34) * a.wobble * .14);
  ctx.scale(a.face / breathe, breathe);
  drawSprite(ctx, a.sprite, store, {t:t + a.phase, moving:a.moving, labels:view.labels,
    reach:a.sprite === 'leo-cub-reach' ? scene.progress : 0, quiet:view.reduced});
  ctx.restore();
}

function drawGlow(ctx, a, t) {
  const h = heightOf(a), r = h * (.9 + Math.sin(t * 3) * .08);
  const g = ctx.createRadialGradient(a.x, a.y - h * .5, 0, a.x, a.y - h * .5, r);
  g.addColorStop(0, `rgba(255,225,120,${.55 * a.alpha})`); g.addColorStop(1, 'rgba(255,225,120,0)');
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = g; ctx.fillRect(a.x - r, a.y - h * .5 - r, r * 2, r * 2);
  ctx.globalCompositeOperation = 'source-over';
}

function drawFlagpole(ctx, f, t) {
  const tall = 110 * smooth(f.grow), wave = Math.sin(t * 6) * 4;
  ctx.lineWidth = 2.4; ctx.strokeStyle = '#1b1630';
  ctx.fillStyle = '#8b5a2b'; ctx.fillRect(f.x - 3, f.y - tall, 6, tall); ctx.strokeRect(f.x - 3, f.y - tall, 6, tall);
  if (f.grow < .6) return;
  ctx.fillStyle = '#2f5fd0'; ctx.beginPath();
  ctx.moveTo(f.x + 3, f.y - tall); ctx.quadraticCurveTo(f.x + 26, f.y - tall - 4 + wave, f.x + 50, f.y - tall + wave);
  ctx.lineTo(f.x + 50, f.y - tall + 32 + wave); ctx.quadraticCurveTo(f.x + 26, f.y - tall + 28 - wave, f.x + 3, f.y - tall + 32); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffcf3f'; ctx.beginPath();
  const cx = f.x + 26, cy = f.y - tall + 16 + wave * .5;
  ctx.moveTo(cx - 9, cy + 5); ctx.lineTo(cx - 9, cy - 5); ctx.lineTo(cx - 4, cy); ctx.lineTo(cx, cy - 8); ctx.lineTo(cx + 4, cy); ctx.lineTo(cx + 9, cy - 5); ctx.lineTo(cx + 9, cy + 5); ctx.closePath(); ctx.fill();
}

function star(ctx, r) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {const a = i * Math.PI / 4, d = i % 2 ? r * .32 : r; ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d);}
  ctx.closePath(); ctx.fill();
}
function drawParticle(ctx, p) {
  const f = p.life / p.max, fade = 1 - f;
  ctx.save(); ctx.translate(p.x, p.y);
  if (p.kind === 'dust') {ctx.fillStyle = `rgba(214,200,176,${.55 * fade})`; ctx.beginPath(); ctx.arc(0, 0, p.size * (1 + f), 0, Math.PI * 2); ctx.fill();}
  else if (p.kind === 'rock') {ctx.rotate(p.rot); ctx.fillStyle = '#5d4c3d'; ctx.strokeStyle = '#1b1630'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-p.size, 0); ctx.lineTo(0, -p.size * .8); ctx.lineTo(p.size, -p.size * .2); ctx.lineTo(p.size * .4, p.size * .7); ctx.closePath(); ctx.fill(); ctx.stroke();}
  else if (p.kind === 'sparkle') {ctx.rotate(p.rot); ctx.globalAlpha = fade; ctx.fillStyle = f < .5 ? '#fff6c4' : '#ffd044'; star(ctx, p.size * (1 - f * .5));}
  else if (p.kind === 'heart') {
    ctx.globalAlpha = Math.min(1, fade * 1.6); ctx.fillStyle = '#ff6f91'; ctx.strokeStyle = '#1b1630'; ctx.lineWidth = 1.4;
    const s = p.size; ctx.beginPath(); ctx.moveTo(0, s * .35); ctx.bezierCurveTo(-s, -s * .3, -s * .45, -s, 0, -s * .45); ctx.bezierCurveTo(s * .45, -s, s, -s * .3, 0, s * .35); ctx.fill(); ctx.stroke();
  } else if (p.kind === 'arc') {
    ctx.scale(p.face, 1); ctx.globalAlpha = fade; ctx.strokeStyle = '#ffffff'; ctx.lineCap = 'round';
    ctx.lineWidth = p.size * .09; ctx.beginPath(); ctx.arc(0, 0, p.size * .6, -1.6 + f * 1.2, .4 + f * 1.2); ctx.stroke();
    ctx.strokeStyle = '#ffd044'; ctx.lineWidth = p.size * .035; ctx.stroke();
  }
  ctx.restore();
}

function drawStars(ctx, w, h, a, t) {
  for (let i = 0; i < 60; i++) {
    const x = (i * 1973 % 1000) / 1000 * w, y = (i * 769 % 1000) / 1000 * h * .42;
    ctx.globalAlpha = a * (.45 + .55 * Math.abs(Math.sin(t * 1.4 + i)));
    ctx.fillStyle = '#fff8dc'; ctx.beginPath(); ctx.arc(x, y, h * .0035 + (i % 3) * .5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawBolt(ctx, scene, width) {
  const b = scene.bolt;
  let seed = b.seed;
  const next = () => {seed = seed * 16807 % 2147483647; return seed / 2147483647;};
  let x = b.x * width, y = 0;
  ctx.globalAlpha = 1 - b.life / .32;
  ctx.strokeStyle = '#f4f6ff'; ctx.lineWidth = 5; ctx.shadowColor = '#a8b8ff'; ctx.shadowBlur = 20;
  ctx.beginPath(); ctx.moveTo(x, y);
  while (y < 330) {x += (next() - .5) * 60; y += 25 + next() * 25; ctx.lineTo(x, y);}
  ctx.stroke();
  ctx.shadowBlur = 0; ctx.globalAlpha = 1;
}

function drawRain(ctx, w, h, amount, wind, t) {
  const n = Math.round(150 * amount), slant = .18 + wind * .25;
  ctx.strokeStyle = 'rgba(200,215,255,.45)'; ctx.lineWidth = Math.max(1, h * .0025);
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const speed = .9 + (i * 37 % 10) / 20, len = h * (.035 + (i % 4) * .008);
    const y = ((i * 211 % 997) / 997 * (h + len) + t * h * 1.6 * speed) % (h + len) - len;
    const x = ((i * 547 % 991) / 991 * (w + h * .4) - y * slant) % (w + h * .4);
    ctx.moveTo(x, y); ctx.lineTo(x - len * slant, y + len);
  }
  ctx.stroke();
}

function drawWind(ctx, w, h, amount, t) {
  ctx.strokeStyle = `rgba(255,255,255,${.28 * amount})`; ctx.lineWidth = Math.max(1, h * .003); ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const speed = .5 + (i % 4) * .18, y = h * (.12 + (i * 53 % 70) / 100);
    const x = ((i * 0.37 + t * speed) % 1.4 - .2) * w, len = w * .12;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + len * .5, y - h * .02, x + len, y + h * .01); ctx.stroke();
  }
}

function drawSpeedLines(ctx, w, h, amount, t) {
  let seed = Math.floor(t * 14) + 7;
  const next = () => {seed = seed * 16807 % 2147483647; return seed / 2147483647;};
  ctx.fillStyle = `rgba(255,255,255,${.55 * amount})`;
  const cx = w / 2, cy = h / 2, r = Math.hypot(w, h) / 2;
  for (let i = 0; i < 46; i++) {
    const a = next() * Math.PI * 2, inner = r * (.55 + next() * .3), spread = .006 + next() * .01;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r * 1.1, cy + Math.sin(a) * r * 1.1);
    ctx.lineTo(cx + Math.cos(a + spread) * r * 1.1, cy + Math.sin(a + spread) * r * 1.1);
    ctx.lineTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
    ctx.fill();
  }
}

function outlinedText(ctx, text, x, y, size, fill, stroke) {
  ctx.font = `italic 900 ${size}px "Barlow Condensed", Impact, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.lineWidth = size * .16; ctx.strokeStyle = stroke; ctx.strokeText(text, x, y);
  ctx.fillStyle = fill; ctx.fillText(text, x, y);
}

function drawPop(ctx, p, w, h) {
  const f = p.life / p.max;
  const grow = f < .15 ? f / .15 * 1.15 : f < .25 ? 1.15 - (f - .15) / .1 * .15 : 1;
  ctx.save();
  ctx.globalAlpha = f > .75 ? 1 - (f - .75) / .25 : 1;
  ctx.translate(w / 2, h * (.3 - f * .05)); ctx.rotate(-.06); ctx.scale(grow, grow);
  const size = h * .16;
  const g = ctx.createLinearGradient(0, -size / 2, 0, size / 2);
  g.addColorStop(0, '#fff6c4'); g.addColorStop(1, '#ffc928');
  outlinedText(ctx, p.text, 0, 0, size, g, '#1b1630');
  ctx.restore();
}

function drawBubble(ctx, scene, b, cam, side, slot) {
  const {w, h, k, cx, cy, sx, sy} = cam;
  let x, y;
  if (side) {x = side === 'left' ? w * .16 : w * .84; y = h * (.3 + slot * .14);}
  else {
    const a = scene.actors.get(b.id);
    if (!a || a.alpha < .2) return;
    const spec = SPRITES[a.shown || a.sprite];
    x = w / 2 + (a.x + (spec.talkX || 0) * a.face - cx) * k + sx;
    y = h / 2 + (a.y + a.hopY - spec.h * 1.02 - cy) * k + sy;
  }
  const f = b.life / b.max, size = Math.max(13, h * .052);
  ctx.save();
  ctx.font = `700 ${size}px ui-rounded, "Nunito", system-ui, sans-serif`;
  const tw = ctx.measureText(b.text).width, pad = size * .6, bw = tw + pad * 2, bh = size * 1.8;
  x = clamp(x, bw / 2 + 8, w - bw / 2 - 8); y = clamp(y, bh + 8, h - 8);
  const pop = f < .08 ? f / .08 : 1;
  ctx.globalAlpha = f > .85 ? (1 - f) / .15 : 1;
  ctx.translate(x, y); ctx.scale(pop, pop);
  ctx.fillStyle = '#fffdf4'; ctx.strokeStyle = '#1b1630'; ctx.lineWidth = Math.max(2, size * .12);
  ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-bw / 2, -bh, bw, bh, bh / 2) : ctx.rect(-bw / 2, -bh, bw, bh);
  ctx.moveTo(-size * .3, -2); ctx.lineTo(0, size * .55); ctx.lineTo(size * .3, -2);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fffdf4'; ctx.fillRect(-size * .26, -ctx.lineWidth - 2, size * .52, ctx.lineWidth + 1);
  ctx.fillStyle = '#1b1630'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(b.text, 0, -bh / 2);
  ctx.restore();
}

function drawTitle(ctx, title, w, h, reduced) {
  const f = title.time / title.dur;
  const slide = reduced ? 1 : smooth(clamp(title.time / .45));
  const fade = f > .82 ? 1 - (f - .82) / .18 : 1;
  ctx.save();
  ctx.globalAlpha = fade;
  const band = h * .34, top = h / 2 - band / 2;
  ctx.fillStyle = 'rgba(8,12,30,.82)';
  ctx.beginPath(); ctx.moveTo(0, top + band * .1); ctx.lineTo(w, top - band * .05); ctx.lineTo(w, top + band * .95); ctx.lineTo(0, top + band * 1.08); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd044'; ctx.fillRect((1 - slide) * -w, top + band * .1 - 4, w, 4);
  const x = w / 2 + (1 - slide) * w * .6;
  outlinedText(ctx, title.label.toUpperCase(), x, top + band * .3, h * .07, '#ffd044', '#0b1022');
  outlinedText(ctx, title.text.toUpperCase(), w / 2 - (1 - slide) * w * .6, top + band * .64, Math.min(h * .12, w * .06), '#ffffff', '#0b1022');
  ctx.restore();
}
