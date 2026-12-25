// The Potion Locks: the ship floats in a canal lock, and each flask poured in raises it by the amount on the label. The
// water is stacked in layers, one for each flask. Reach the gold line exactly and the gate opens onto the next canal,
// which is at the very same height. Go over and the wave soaks the lamb.
import {ONE, LOCKS, CANALS, makeLock, level as levelOf, solutions, patience, html, plain, tell, spoken, label, spilled, short, tip} from './potion-engine.mjs';
import {SHIP, FLAMES, clamp, lerp, drawSky, drawShip, drawFlame} from './isles-art.mjs';
import {POTIONS, WATER, makeLockArt, plan, drawLockBack, drawMarks, drawGoldLine, drawWater, drawLayerNames, drawLockFront, drawLockSign, drawSpill, drawStream, drawFlask, drawShelf} from './locks-art.mjs';
import {createScene, pickKeys, ease, out, PRAISE} from './isles-kit.mjs';

const STRONGER = ['', 'A stronger brew! Some locks need two flasks.', 'Stronger still! The pieces are smaller now.', 'Tricky brews! Five flasks to choose from.',
  'Master brews! Three flasks to a lock, and lines above 1.', 'The strongest brews in the isles!'];
const DRAFT = 70;

export function mountLocks(host, level, api) {
  const canal = level.canal, sound = api.sound, r = level.rng, last = canal === CANALS.at(-1);
  let locks = [], lock = null, index = 0, picks = [], found = [], way = 1, phase = 'wait', clean = true, buttons = [], flasks = [], tried = new Set();
  let slide = 1, drop = 0, tilt = 0, speed = 0, lit = 0, spill = 0, swell = 1.6, glow = level.index / 5, flame = '', flying = null, stream = null, surfaceY = 0;
  const st = createScene(host, api, {
    key:'kh-royals-cloud-isles-potion-v1', parts:LOCKS, part:'locks', meter:'Brew', stronger:STRONGER, eased:'A gentler brew. A little less to think about.', picks:'Flasks',
    size(W, wide) {
      const H = wide ? Math.round(clamp(W * .54, 390, 540)) : Math.round(clamp(innerHeight * .54, 384, 470)), k = wide ? clamp(W / 900, .72, 1.08) : .78, s = wide ? clamp(W / 1200, .55, .82) : clamp(W / 640, .5, .7);
      const shelf = H - (wide ? 116 * k : 102), depth = Math.max(18, 32 * s), zero = shelf - 14 * k - depth;
      return {H, k, s, shelf, depth, zero, room:zero - 42 - (DRAFT + 116) * s};
    },
    art:() => makeLockArt(canal.sky, st.k, st.dpr), step, draw, over, idle:() => phase === 'choose', storm:stormHits, stormAt:() => shipX() + SHIP.left * st.s * .9,
    hoot() {api.say('Hoot! The storm is getting close. '+ask());}
  });
  const {$} = st, shipX = () => st.W * (st.wide ? .56 : .6);

  // ---------- Locks ----------
  const blank = '<i class="wp-slot"></i>', colorOf = i => flasks[i].color;
  function showSum(result = null) {
    const words = [...(lock.start.v ? ['<span>'+html(lock.start)+'</span>'] : []), ...picks.map(i => '<span style="color:'+colorOf(i)[0]+'">'+html(lock.items[i])+'</span>')];
    if (result === null || result < lock.target.v) for (let i = picks.length; i < lock.need; i++) words.push(blank);
    const goal = result === null ? ' = <b>'+html(lock.target)+'</b>' : ' = <b class="'+(result === lock.target.v ? '' : result > lock.target.v ? 'off' : 'live')+'">'+(result === lock.target.v ? html(lock.target) : tell(lock, result))+'</b>';
    $('.wp-sum').innerHTML = (lock.ways > 1 ? '<small>Way '+way+' of '+lock.ways+(way > 1 ? ' · Already found: '+found[0].split(',').map(i => plain(lock.items[i])).join(' + ') : '')+'</small>' : '')+words.join(' + ')+(phase === 'pour' && picks.length >= lock.need ? ' → <b class="live">?</b>' : goal);
    $('.wp-sum').classList.toggle('done', phase === 'open' || phase === 'done');
    $('.wp-back').hidden = !(phase === 'choose' && picks.length && !st.auto);
  }
  const ask = () => (lock.start.v ? 'The lock holds <b>'+plain(lock.start)+'</b>' : 'The lock is empty')+' and the line is at <b>'+plain(lock.target)+'</b>. '+
    (lock.ways > 1 ? 'Find two different ways to fill it.' : lock.need === 1 ? 'Which flask fills it exactly?' : 'Which '+(lock.need === 2 ? 'two' : 'three')+' flasks fill it exactly?');
  function nextLock() {
    lock = makeLock(r, canal, index, st.coach.step);
    const room = {lock, layers:lock.start.v ? [{v:lock.start.v, h:1, it:lock.start, color:WATER}] : [], left:1, right:0};
    locks = [...locks, room].slice(-2); picks = []; found = []; way = 1; clean = true; tried = new Set();
    st.calm(patience(api.option(), lock, st.coach.step), st.front);
    api.fresh(); buildFlasks();
  }
  function buildFlasks() {
    st.box.replaceChildren();
    // A flask is as full as its label says. In the Grand Lock they all look the same, so the labels must be read.
    flasks = lock.items.map((it, i) => ({it, i, color:POTIONS[i], full:last ? .66 : .14 + .86 * it.v / ONE, fill:1, go:0, tip:0, born:st.now}));
    buttons = lock.items.map((it, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'wp-pick wp-flask'+(plain(it).length > 4 && it.form !== 'frac' ? ' long' : ''); b.dataset.flask = i; b.dataset.key = i + 1; b.innerHTML = html(it); b.disabled = true;
      st.box.append(b); return b;
    });
    syncFlasks();
  }
  function syncFlasks() {
    buttons.forEach((b, i) => {
      const used = picks.includes(i);
      b.disabled = st.locked || phase !== 'choose' || st.auto || (!used && tried.has(i));
      b.classList.toggle('poured', used); b.classList.toggle('tried', tried.has(i) && !used);
      b.setAttribute('aria-label', used ? 'Take back '+spoken(lock.items[i]) : label(lock.items[i]));
    });
  }
  function choosing(words, tone) {phase = 'choose'; showSum(picks.length >= lock.need ? levelOf(lock, picks) : null); syncFlasks(); if (words) api.say(words, tone);}

  // ---------- Pouring ----------
  const rest = i => ({x:st.W * (i + .5) / flasks.length * (st.wide ? .78 : .98) + st.W * (st.wide ? .11 : .01), y:(st.shelf + st.H) / 2 + (st.wide ? 9 * st.k : 11)});
  const spout = () => {const P = plan(st, lock); return {x:P.x0 + (st.wide ? 118 : 62) * st.k, y:Math.max(66, P.top - 34 * st.k)};};
  const radius = () => st.wide ? 32 * st.k : clamp(st.W / 13.6, 23, 28);
  const layersNow = () => locks.at(-1).layers;
  function press(i) {if (picks.includes(i)) takeBack(i); else pour(i);}
  function pour(i) {
    if (phase !== 'choose' || picks.includes(i) || tried.has(i)) return;
    const it = lock.items[i], f = flasks[i];
    api.touch(); picks.push(i); phase = 'pour'; showSum(); syncFlasks(); st.pose('throw', .5); sound.whoosh();
    st.run(.34, u => {f.go = ease(u); f.tip = ease(clamp(u * 1.6 - .6)) * .75;}, () => {
      const layer = {v:it.v, h:0, it, color:f.color, i}, dur = clamp(.55 + it.v / lock.target.v * .9, .6, 1.3); let glug = 0;
      layersNow().push(layer); stream = {f, u:0};
      st.run(dur, u => {
        layer.h = u; f.fill = 1 - u; f.tip = .75 + .25 * u; swell = 3.4; stream && (stream.u = u);
        if (u * dur > glug * .13) {glug++; sound.tone(240 + 420 * levelOf(lock, picks) / lock.target.v * u, .07, 'sine', .03, 330 + 420 * u);}
      }, () => {
        stream = null; layer.h = 1; f.fill = 0;
        st.run(.3, u => {f.go = 1 - ease(u); f.tip = 1 - ease(u);});
        settle();
      });
    });
  }
  function settle() {
    const v = levelOf(lock, picks), goal = lock.target.v;
    if (v > goal) return overflow();
    if (v < goal) {
      const more = lock.need - picks.length;
      if (more <= 0) {clean = false; choosing(short(lock, picks)+' Tap an empty flask to take it back.'); sound.tone(300, .16, 'sine', .05, 220);}
      else {choosing('Now the lock holds <b>'+tell(lock, v)+'</b>. '+(more === 1 ? 'One more flask.' : 'Two more flasks.'));}
      if (st.auto) autoPour();
      return;
    }
    const mine = [...picks].sort().join();
    if (lock.ways > 1 && !found.length) {
      found.push(mine); lit = 1; sound.yes(); st.pose('cheer', 1); st.cheer = 1; st.sparkle(shipX(), plan(st, lock).line, 20, {rx:90 * st.s});
      phase = 'drain'; showSum(goal); syncFlasks();
      api.say(mine.split(',').map(i => plain(lock.items[i])).join(' + ')+' works! Now the lock drains. Can you find a <b>different</b> way?', 'right');
      drain(1.1, () => {way = 2; st.calm(st.limit, 0); choosing(); if (st.auto) autoPour();});
    } else if (found.includes(mine)) {
      phase = 'drain'; showSum(goal); syncFlasks(); api.say('That’s the way you found before. Use at least one different flask.');
      drain(.5, () => choosing());
    } else open();
  }
  // Every flask goes back to full, and the water back to where it started.
  function drain(delay, done) {
    const back = layersNow().filter(l => l.i !== undefined);
    st.run(.8, u => {for (const l of back) {l.h = 1 - ease(u); flasks[l.i].fill = ease(u);} swell = 3;}, () => {locks.at(-1).layers = layersNow().filter(l => l.i === undefined); picks = []; done();}, delay);
  }
  function takeBack(i, quiet) {
    if (phase !== 'choose' || !picks.includes(i)) return;
    const l = layersNow().find(l => l.i === i); phase = 'back'; picks = picks.filter(n => n !== i); showSum(); syncFlasks(); if (!quiet) sound.tone(520, .2, 'sine', .04, 260);
    st.run(.45, u => {l.h = 1 - ease(u); flasks[i].fill = ease(u); swell = 2.6;}, () => {
      locks.at(-1).layers = layersNow().filter(q => q !== l); choosing(st.auto ? '' : 'The lock holds <b>'+tell(lock, levelOf(lock, picks))+'</b> again.'); if (st.auto) autoPour();
    });
  }

  // ---------- Too much ----------
  function overflow() {
    const i = picks.at(-1), l = layersNow().at(-1), text = spilled(lock, picks), hint = tip(lock), P = plan(st, lock);
    phase = 'spill'; showSum(levelOf(lock, picks)); syncFlasks(); clean = false; st.slip();
    swell = 9; st.wet = 1; st.shake = st.reduced ? 0 : .7; st.pose('hurt', .9); sound.play('land'); sound.tone(180, .4, 'sawtooth', .03, 90);
    st.drops(P.x0 + 6 * st.k, P.top, 26, '#bfeaff', {wide:40, up:300}); st.drops(shipX() + 30 * st.s, surfaceY - 40 * st.s, 22, '#dff6ff', {wide:150 * st.s, up:260});
    st.run(1.15, u => {spill = Math.sin(Math.PI * Math.min(1, u * 1.15)); tilt = st.reduced ? 0 : Math.sin(u * 15) * .13 * (1 - u);}, () => {spill = 0; tilt = 0;});
    st.later(.2, () => api.miss(text, hint));
    st.run(.6, u => {l.h = 1 - ease(u); flasks[i].fill = ease(u);}, () => {
      locks.at(-1).layers = layersNow().filter(q => q !== l); picks.pop(); if (levelOf(lock, [i]) > lock.target.v) tried.add(i); choosing();
    }, 1.05);
  }
  function stormHits() {
    phase = 'spill'; clean = false; st.slip(); syncFlasks(); st.strike(shipX() - 20 * st.s, surfaceY - 120 * st.s); st.pose('hurt', .9); swell = 8;
    st.later(.25, () => api.miss('The storm caught up! It shook the lock and the flasks went back on the shelf.', tip(lock)));
    const from = st.front; st.run(1, u => {st.front = lerp(from, st.limit * .3, out(u)); tilt = st.reduced ? 0 : Math.sin(u * 14) * .12 * (1 - u);}, () => {tilt = 0; st.calm(st.limit, st.front);}, .3);
    drain(.5, () => st.later(.3, () => choosing()));
  }

  // ---------- The gate opens ----------
  function open() {
    const room = locks.at(-1), P = plan(st, lock), wasClean = clean && !st.auto, words = [...(lock.start.v ? [lock.start] : []), ...picks.map(i => lock.items[i])].map(plain).join(' + ')+' = '+plain(lock.target)+'. ';
    phase = 'open'; showSum(lock.target.v); syncFlasks(); lit = 1; st.cheer = 1; st.pose('cheer', 1); sound.yes();
    st.sparkle((P.x0 + P.x1) / 2, P.line, 28, {rx:(P.x1 - P.x0) / 2, speed:110});
    api.say(words+(st.auto ? 'That fills it.' : PRAISE[Math.floor(Math.random() * PRAISE.length)]), 'right');
    st.later(.35, () => sound.play('gear-snap', {volume:.6}));
    st.run(.7, u => {room.right = ease(u);}, () => {
      index++; glow = Math.max(glow, (level.index + index / LOCKS) / 5); st.lamps(index); st.pass(wasClean); st.auto = false;
      if (index < LOCKS) sail(); else finish();
    }, .4);
  }
  // The next canal is level with this lock, so the ship sails straight on and the camera climbs.
  function sail() {
    const old = locks.at(-1), before = plan(st, old.lock), storm0 = st.front;
    nextLock(); phase = 'sail'; showSum(); syncFlasks(); slide = 0;
    const now = locks.at(-1), after = plan(st, now.lock); drop = after.start - before.line;
    st.run(1.7, u => {slide = ease(u); speed = Math.sin(Math.PI * u); st.front = storm0 * (1 - out(u));}, () => {
      slide = 1; speed = 0; st.front = 0; locks = [now]; sound.play('gear-snap', {volume:.35});
      st.run(.45, u => {now.left = 1 - ease(u);}); choosing(ask());
    });
  }
  function finish() {
    phase = 'done'; showSum(lock.target.v); st.front = 0; st.limit = 0;
    const perfect = api.tries() === 0 && !api.showed(), P = plan(st, lock);
    st.finish(level.index === 0, perfect);
    const win = () => api.win({stat:api.tries(), label:api.tries() === 1 ? 'Spill' : 'Spills', note:'Every lock filled without a spill.', again:'Can you fill them all without a spill?',
      title:last ? 'The green flame!' : undefined, praise:last ? 'The green flame of the Potion Locks is safe in the lantern!' : 'All five locks! The lantern burns brighter.', delay:last ? 1500 : 900});
    if (!last) {st.later(.5, win); return;}
    api.say('Look, the green flame of the Potion Locks!');
    st.run(st.reduced ? 1 : 2.1, u => {
      const lx = shipX() + SHIP.lantern.x * st.s, ly = surfaceY - DRAFT * st.s + SHIP.lantern.y * st.s;
      flying = {x:lerp(st.W + 50 * st.k, lx, out(u)), y:lerp(P.line - 120 * st.k, ly, u * u) + Math.sin(u * 9) * 20 * st.k * (1 - u), q:lerp(32, 10, u) * st.k};
    }, () => {
      flying = null; flame = 'green'; glow = 1; sound.play('treasure'); st.cheer = 1; st.pose('cheer', 1.2);
      st.sparkle(shipX() + SHIP.lantern.x * st.s, surfaceY - DRAFT * st.s + SHIP.lantern.y * st.s, 24, {speed:190, colors:[FLAMES.green[1], FLAMES.green[2]], q:8}); win();
    }, .4);
  }
  // Show me: empty what doesn't belong, then pour the answer.
  function autoPour() {
    st.later(.45, () => {
      if (st.dead || !st.auto || phase !== 'choose') return;
      const want = solutions(lock).find(p => !found.includes([...p].sort().join())), extra = picks.find(i => !want.includes(i));
      if (extra !== undefined) takeBack(extra, true); else pour(want.find(i => !picks.includes(i)));
    });
  }

  // ---------- Every frame ----------
  function step(dt) {lit = Math.max(0, lit - dt * .7); swell = lerp(swell, 1.6, Math.min(1, dt * 1.6));}
  function draw(c) {
    const {W, H, k, s, art} = st, near = st.limit ? st.front / st.limit : 0;
    const v = {W, H, k, t:st.now, quiet:st.reduced, flash:0, y0:H + 90 * k, scroll:(index - (phase === 'sail' ? 1 - slide : 0)) * W * .6 + (st.reduced ? 0 : st.now * 5 * k)};
    drawSky(c, art, v);
    const views = locks.map((q, i) => ({q, P:locks.length === 2 && i === 0 ? plan(st, q.lock, -W * slide, drop * slide) : plan(st, q.lock, slide < 1 ? W * (1 - slide) : 0, slide < 1 ? -drop * (1 - slide) : 0)}));
    for (const {q, P} of views) drawLockBack(c, art, v, P, q.lock);
    for (const {q, P} of views) {drawGoldLine(c, v, P, q.right || q === locks.at(-1) ? lit : 0);}
    const here = views.at(-1), held = here.q.layers.reduce((n, l) => n + l.v * l.h, 0);
    // While a flask is over the line, the wave stops at the gate and goes over it.
    surfaceY = phase === 'sail' ? here.P.start : Math.max(here.P.top - 9 * k, here.P.zero - held * here.P.per);
    const y = surfaceY - DRAFT * s + (st.reduced ? 0 : Math.sin(st.now * 1.9) * (1.6 + swell * .5) * k);
    drawShip(c, art, shipX(), y, s, st.ship({tilt:tilt + (st.reduced ? 0 : Math.sin(st.now * 1.3) * .012 * swell / 1.6), speed, glow, flame, scared:near > .72 && phase === 'choose', alarm:near > .6 && phase === 'choose'}));
    for (const {q, P} of views) {
      c.save(); c.beginPath(); c.rect(P.left - 1, P.top - 9 * k - swell * k, W + 2, H); c.clip(); drawWater(c, v, P, q.layers, swell); c.restore();
      drawMarks(c, v, P, q.lock); drawLayerNames(c, v, P, q.layers); drawLockFront(c, art, v, P, q);
    }
    for (const {q, P} of views) drawLockSign(c, v, P, q.lock.target, q === here.q ? lit : 0);
    drawSpill(c, v, here.P, spill);
    drawShelf(c, v, st.shelf);
    if (flying) drawFlame(c, flying.x, flying.y, flying.q, st.now, 'green');
  }
  function over(c) {
    const q = radius(), to = lock && spout();
    for (const f of [...flasks].sort((a, b) => a.go - b.go)) {
      const a = rest(f.i), born = clamp((st.now - f.born) * 2.2 - f.i * .12), x = lerp(a.x, to.x, f.go), y = lerp(a.y, to.y, f.go) - Math.sin(Math.PI * f.go) * 24 * st.k + (st.reduced ? 0 : (1 - out(born)) * 70), b = buttons[f.i];
      const tipped = f.tip * 1.95, mouth = {x:x + Math.sin(tipped) * q * 1.75, y:y - Math.cos(tipped) * q * 1.75};
      if (stream?.f === f) drawStream(c, mouth.x + 2, mouth.y, Math.max(mouth.y + 8, surfaceY), q * .3 * Math.sin(Math.PI * clamp(stream.u * .9 + .08)) + 2, f.color, st.now);
      drawFlask(c, x, y, q, {color:f.color, fill:f.fill * f.full, tilt:tipped, hot:b.matches(':hover,:focus-visible') && !b.disabled, dim:tried.has(f.i) && !picks.includes(f.i), t:st.reduced ? 0 : st.now});
      b.style.transform = 'translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) translate(-50%,-50%)'; b.style.opacity = f.go > .02 ? 0 : born;
    }
  }

  // ---------- Start ----------
  st.box.addEventListener('click', event => {const b = event.target.closest('[data-flask]'); if (b && !b.disabled) press(Number(b.dataset.flask));}, {signal:st.signal});
  $('.wp-back').addEventListener('click', () => picks.length && takeBack(picks.at(-1)), {signal:st.signal});
  nextLock(); locks[0].left = 0; st.lamps(0); showSum();
  phase = 'choose'; st.start(); syncFlasks();
  return {
    guide:'Keys: arrows move between the flasks, Enter pours one or takes it back, Backspace takes back the last. The small keycaps work too.',
    shown:'Watch Leo fill this one. (No crown for this canal.)',
    show() {st.auto = true; syncFlasks(); showSum(); const go = () => {if (st.dead) return; if (phase === 'choose') autoPour(); else st.later(.2, go);}; go();},
    key(event) {
      if (st.locked || st.auto) return false;
      if (event.key === 'Backspace') {if (picks.length) takeBack(picks.at(-1)); return true;}
      return pickKeys(event, host, buttons, press);
    },
    lock(on) {
      const opening = st.locked && !on;
      st.locked = on; syncFlasks();
      if (opening && phase === 'choose') st.calm(patience(api.option(), lock, st.coach.step), st.front);
    },
    destroy:st.destroy
  };
}
