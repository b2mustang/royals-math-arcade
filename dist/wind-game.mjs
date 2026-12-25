// Windrider Pass: the flight. The ship's height is a number, and the next ring hangs at another. Riding a gust or
// cutting cargo really moves the ship by that much, along a number line at the side, so a right answer sails through
// the ring and a wrong one bounces off the wall of cloud. In Brisk and Storm, a storm front chases the ship.
import {GATES, STEPS, FLIGHTS, makeGate, land, solutions, patience, num, signed, term, sum, label, missed, tip, spoken, coach, passed, bounced, landed} from './wind-engine.mjs';
import {SHIP, WIND, makeArt, loadCrew, drawSky, drawTops, drawHeights, drawWall, drawRing, drawSign, drawShip, drawStone, drawBalloon, drawRope,
  drawGust, drawStorm, drawBolt, drawFlame, drawScale, star, clamp, lerp} from './isles-art.mjs';

const COACH = 'kh-royals-cloud-isles-wind-v1';
const readCoach = () => {try {return coach(JSON.parse(localStorage.getItem(COACH)));} catch {return coach();}};
const keepCoach = c => {try {localStorage.setItem(COACH, JSON.stringify({step:c.step, flown:c.flown}));} catch {}};
const STRONGER = ['', 'The wind picks up! Heights now go to 10 and −10.', 'Stronger winds! Heights now go to 15 and −15.', 'High winds! Heights now go to 20 and −20.',
  'Tricky winds! Now there are halves: 2.5 is between 2 and 3.', 'Master winds! Now there are tenths, like −3.4.'];
const PRAISE = ['Straight through!', 'Smooth sailing!', 'Right through the middle!', 'Leo never touched the sides!', 'What a flight!'];
const PX = [30, 30, 30, 30, 54, 92];

const ease = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
const out = t => 1 - (1 - t) ** 3;

export function mountWind(host, level, api) {
  const flight = level.flight, sound = api.sound, reduced = api.reduced, r = level.rng, c0 = readCoach();
  host.classList.add('wp-host');
  host.innerHTML = `<div class="wp">
    <div class="wp-scene"><canvas aria-hidden="true"></canvas>
      <div class="wp-top"><div class="wp-lamps" role="img"></div><div class="wp-wind" role="img"><span>Wind</span>${'<i></i>'.repeat(STEPS.length)}</div></div>
      <div class="wp-picks" role="group" aria-label="Gusts and cargo"></div>
      <p class="wp-banner" aria-hidden="true"></p></div>
    <div class="wp-log"><p class="wp-sum" aria-live="polite"></p><button type="button" class="qs-btn wp-back" hidden>Turn back</button></div>
  </div>`;
  const $ = q => host.querySelector(q), scene = $('.wp-scene'), canvas = $('canvas'), c = canvas.getContext('2d'), picksBox = $('.wp-picks'), banner = $('.wp-banner');
  const events = new AbortController();
  let W = 0, H = 0, k = 1, s = 1, wide = true, dpr = 1, art = null;
  let now = 0, last = 0, frame = 0, dead = false, locked = false, queue = [];
  // The ship: height in tenths, camera height, pixels per whole height, distance flown and sideways push.
  let height = flight.start, cam = flight.start, px = PX[c0.step], scroll = 0, push = 0, tilt = 0, span = STEPS[c0.step].max, speed = 0, squash = 0, shake = 0, climb = 0;
  let gate = null, gates = [], index = 0, picks = [], moves = [], phase = 'wait', clean = true, tried = new Set(), auto = false, buttons = [];
  let front = 0, flash = 0, nextFlash = 3, bolt = null, hooted = false, limit = 0;
  let leo = {move:'idle', t0:0, dur:1}, cheer = 0, glow = level.index / 5, flame = false, flameFly = null, lit = 0, spinBack = 0;
  let bits = [], loose = [], ride = null, bannerOff = 0;

  const later = (d, fn) => queue.push({at:now + d, fn});
  const pose = (move, dur) => {leo = {move, t0:now, dur};};
  const yOf = v => H * .5 - (v - cam) / 10 * px * k;
  const shipX = () => W * (wide ? .33 : .435) + push, shipY = () => yOf(height) + (reduced ? 0 : Math.sin(now * 1.7) * 3.5 * k);
  const gateHome = () => W * (wide ? .86 : .865);
  const ringH = () => (SHIP.half + 13) * s, screenX = g => gateHome() + g.x - scroll;

  // Runs `draw(0..1)` for `dur` seconds, then `done`.
  const runs = [];
  function run(dur, draw, done, delay = 0) {runs.push({t0:now + delay, dur:Math.max(.01, reduced ? dur * .55 : dur), draw, done});}

  // ---------- Rings ----------
  function lamps() {
    $('.wp-lamps').innerHTML = Array.from({length:GATES}, (_, i) => '<i class="'+(i < index ? 'lit' : i === index ? 'now' : '')+'"></i>').join('');
    $('.wp-lamps').setAttribute('aria-label', index+' of '+GATES+' rings passed');
    const wind = $('.wp-wind');
    wind.setAttribute('aria-label', 'Wind strength '+(c0.step + 1)+' of '+STEPS.length);
    wind.querySelectorAll('i').forEach((e, i) => e.classList.toggle('on', i <= c0.step));
  }
  function showBanner(text) {banner.textContent = text; banner.classList.add('on'); bannerOff = now + 3.4;}
  const blank = '<i class="wp-slot"></i>';
  // While the ship is moving, an arrow points at its height so far. The equals sign comes back when it arrives.
  function showSum(result = null) {
    const goal = result === null ? ' = <b>'+num(gate.target)+'</b>' : (phase === 'ride' ? ' → <b class="live">' : ' = <b'+(result === gate.target ? '>' : ' class="off">'))+num(result)+'</b>';
    let left = '<span>'+num(gate.start)+'</span>'+picks.map(i => '<span class="'+(gate.items[i].move > 0 ? 'up' : 'down')+'">'+term(gate.items[i])+'</span>').join('');
    for (let i = picks.length; i < gate.need; i++) left += gate.kind === 'mix' ? ' '+blank : (gate.kind === 'cargo' ? ' − ' : ' + ')+blank;
    $('.wp-sum').innerHTML = left+goal; $('.wp-sum').classList.toggle('done', phase === 'through' || phase === 'done');
    $('.wp-back').hidden = !(phase === 'choose' && picks.length && picks.length < gate.need);
  }
  // Hangs the next ring ahead of the ship. The ship glides to its starting height on the way.
  function nextGate(first) {
    const from = first ? null : height;
    gate = makeGate(r, flight, index, from, c0.step);
    gate.x = first ? 0 : scroll + (wide ? W * .94 : W * 1.14);
    gates.push(gate); gates = gates.slice(-2);
    picks = []; moves = []; tried = new Set(); clean = true; hooted = false; lit = 0;
    limit = patience(api.option(), gate, c0.step);
    if (first) {height = cam = gate.start; px = PX[c0.step]; span = gate.max;}
    api.fresh();
    buildPicks();
  }
  function startChoosing(words) {
    phase = 'choose'; showSum(); syncPicks();
    if (words) api.say(words);
  }
  const ask = () => 'The ship is at <b>'+num(gate.start)+'</b> and the ring is at <b>'+num(gate.target)+'</b>. '+
    (gate.need === 2 ? 'Use two'+(gate.kind === 'mix' ? '' : ' gusts')+' to get there.' : gate.kind === 'cargo' ? 'What should Leo cut loose?' : 'Which gust gets there?');

  // ---------- Gusts and cargo ----------
  // Real buttons sit over the drawings, so they work with a finger, a mouse, a keyboard and a screen reader.
  function buildPicks() {
    picksBox.replaceChildren();
    buttons = gate.items.map((it, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'wp-pick wp-'+it.kind+(it.move > 0 ? ' up' : ' down'); b.dataset.wind = i; b.dataset.key = i + 1;
      b.textContent = it.kind === 'gust' ? signed(it.value) : it.kind === 'stone' ? num(it.value) : '+'+num(it.value);
      b.setAttribute('aria-label', label(it)); b.disabled = true;
      picksBox.append(b);
      return {b, it, i, born:now, from:null};
    });
  }
  function syncPicks() {
    for (const {b, i} of buttons) {
      const used = picks.includes(i), off = tried.has(i);
      b.disabled = locked || phase !== 'choose' || used || off || auto;
      b.classList.toggle('used', used); b.classList.toggle('tried', off);
    }
  }
  // Where each button sits. Gusts float between the ship and the ring (or along the bottom on a phone).
  function place(p) {
    const same = buttons.filter(q => (q.it.kind === 'gust') === (p.it.kind === 'gust') && (p.it.kind === 'gust' || q.it.kind === p.it.kind)), n = same.length, i = same.indexOf(p);
    const bob = reduced ? 0 : Math.sin(now * 1.4 + p.i * 1.7) * 5 * k;
    if (p.it.kind === 'gust') {
      if (!wide) {const from = 70 * k, room = W - from - 8; return {x:from + room * (i + .5) / n, y:H - 46 + bob * .6};}
      const cx = W * .585, col = n > 3 ? 2 : 1;
      return col === 1 ? {x:cx + (i % 2 ? 48 : -26) * k, y:H * (.24 + .27 * i) + bob} : {x:cx + (i % 2 ? 68 : -40) * k, y:H * (.21 + .2 * i) + bob};
    }
    const x = shipX(), y = shipY();
    if (p.it.kind === 'stone') {const gap = Math.max(54, 78 * s); return {x:x - 4 * s + (i - (n - 1) / 2) * gap, y:y + SHIP.bottom * s + 36 * Math.max(k, .8) + (i % 2 && n === 3 ? 12 * k : 0)};}
    const side = Math.max(82, 150 * s);
    return i === 2 ? {x, y:y - SHIP.half * s - 40 * Math.max(k, .8)} : {x:Math.max(74, x + (i ? side * .96 : -side)), y:y - 74 * s};
  }
  const radius = kind => kind === 'gust' ? Math.max(27, 35 * k) : Math.max(23, 27 * k);
  function choose(i) {
    if (phase !== 'choose' || picks.includes(i) || tried.has(i)) return;
    const it = gate.items[i], from = height, to = from + it.move, p = buttons[i], spot = place(p);
    api.touch();
    picks.push(i); phase = 'ride'; moves.push([from, from]); const full = picks.length === gate.need; showSum(full ? from : null); syncPicks();
    if (it.kind === 'gust') {sound.whoosh(); p.from = {...spot, t0:now};}
    else {
      sound.play('sword-swing', {volume:.7}); pose('attack', .5);
      loose.push({kind:it.kind, x:spot.x, y:spot.y, q:radius(it.kind), vx:(Math.random() - .5) * 40 * k, vy:it.kind === 'stone' ? 30 * k : -50 * k, spin:0, life:0, text:p.b.textContent});
      p.gone = true;
    }
    const far = Math.abs(it.move) / 10, dur = clamp(.55 + far * .085, .7, 1.9);
    ride = {up:it.move > 0, gust:it.kind === 'gust'};
    let mark = Math.floor(from / 10);
    run(dur, u => {
      height = lerp(from, to, ease(u)); moves[moves.length - 1] = [from, height];
      const m = Math.floor(height / 10 + (it.move > 0 ? 1e-6 : 1 - 1e-6));
      if (m !== mark) {mark = m; sound.tone(300 * 2 ** (m / 14), .06, 'sine', .03); if (full) showSum(m * 10);}
    }, () => {
      height = to; moves[moves.length - 1] = [from, to]; ride = null;
      if (picks.length < gate.need) {
        startChoosing('Now the ship is at <b>'+num(to)+'</b>. '+(gate.kind === 'mix' ? 'One more to reach the ring.' : 'One more gust to reach the ring.'));
        if (auto) autoPick();
      } else if (to === gate.target) through();
      else bump();
    }, it.kind === 'gust' ? .16 : .1);
  }
  function turnBack() {
    if (phase !== 'choose' || !picks.length || auto) return;
    phase = 'return'; showSum(); syncPicks();
    const from = height;
    run(.6, u => {height = lerp(from, gate.start, ease(u));}, () => {restore(); startChoosing('Back at <b>'+num(gate.start)+'</b>. '+(gate.need === 2 ? 'Try a different pair.' : ''));});
  }
  function restore() {height = gate.start; picks = []; moves = []; for (const p of buttons) {p.gone = false; p.from = null; p.born = now;}}

  // ---------- Through the ring, or not ----------
  function through() {
    phase = 'through'; showSum(gate.target); syncPicks();
    const passing = gate, wasClean = clean && !auto, x0 = scroll, words = sum(gate, picks)+' = '+num(gate.target)+'. ', trip = gate.x - scroll + gateHome() - shipX() + SHIP.right * s;
    speed = 1;
    const more = index < GATES - 1;
    run(.85, u => {scroll = x0 + trip * (u * u * .35 + u * .65); if (!passing.rung && screenX(passing) < shipX() + 30 * s) ringOut(passing, words);}, () => {
      if (!passing.rung) ringOut(passing, words);
      index++; glow = Math.max(glow, (level.index + index / GATES) / 5); lamps();
      const change = passed(c0, wasClean); if (change) {keepCoach(c0); lamps(); showBanner(STRONGER[c0.step]); sound.spark();}
      auto = false;
      if (more) cruise(); else finish();
    });
  }
  function ringOut(g, words) {
    g.rung = true; lit = 1; cheer = 1; sound.yes(); pose('cheer', 1);
    const x = shipX(), y = shipY();
    if (!reduced) for (let i = 0; i < 26; i++) {const a = i / 26 * Math.PI * 2; bits.push({kind:'star', x:x + Math.cos(a) * 24 * s, y:y + Math.sin(a) * ringH(), vx:Math.cos(a) * 130 * k - 60 * k, vy:Math.sin(a) * 150 * k, life:0, max:.75 + Math.random() * .4, q:(5 + Math.random() * 7) * k, color:i % 3 ? '#ffe27a' : '#fff'});}
    api.say(words+(auto ? 'That’s the way through.' : PRAISE[Math.floor(Math.random() * PRAISE.length)]), 'right');
  }
  // Fly on to the next ring, drifting to its starting height if the winds have changed.
  function cruise() {
    const was = height, x0 = scroll, wasPx = px, storm0 = front, wasSpan = span;
    nextGate(false); phase = 'cruise'; showSum(); syncPicks();
    const trip = gate.x - scroll;
    run(1.25, u => {scroll = x0 + trip * out(u); height = lerp(was, gate.start, ease(u)); px = lerp(wasPx, PX[c0.step], ease(u)); span = lerp(wasSpan, gate.max, ease(u)); front = storm0 * (1 - out(u)); speed = 1 - u;},
      () => {height = gate.start; speed = 0; front = 0; startChoosing(ask());});
  }
  function finish() {
    phase = 'done'; showSum(gate.target); front = 0;
    const perfect = api.tries() === 0 && !api.showed();
    if (level.index === 0 && landed(c0, perfect)) {showBanner(STRONGER[c0.step]); lamps();}
    keepCoach(c0);
    const win = () => api.win({stat:api.tries(), label:api.tries() === 1 ? 'Bounce' : 'Bounces', note:'Every ring, no bounces.', again:'Can you fly it with no bounces?',
      title:flight === FLIGHTS[4] ? 'The golden flame!' : undefined, praise:flight === FLIGHTS[4] ? 'The golden flame of Windrider Pass is safe in the lantern!' : 'All five rings! The lantern burns brighter.', delay:flight === FLIGHTS[4] ? 1500 : 900});
    // The last flight ends with the isle's flame, which flies to the ship's lantern.
    if (flight !== FLIGHTS[4]) {later(.5, win); return;}
    api.say('Look, the golden flame of Windrider Pass!');
    run(reduced ? 1 : 2.1, u => {
      const lx = shipX() + SHIP.lantern.x * s, ly = shipY() + SHIP.lantern.y * s;
      flameFly = {x:lerp(W + 60 * k, lx, out(u)), y:lerp(H * .16, ly, u * u) + Math.sin(u * 9) * 22 * k * (1 - u), q:lerp(34, 10, u) * k};
    }, () => {
      flameFly = null; flame = true; glow = 1; sound.play('treasure'); cheer = 1; pose('cheer', 1.2);
      if (!reduced) for (let i = 0; i < 22; i++) {const a = Math.random() * 6.3; bits.push({kind:'star', x:shipX() + SHIP.lantern.x * s, y:shipY() + SHIP.lantern.y * s, vx:Math.cos(a) * 190 * k, vy:Math.sin(a) * 190 * k, life:0, max:1, q:9 * k, color:'#ffc64a'});}
      win();
    }, .4);
  }
  function burst(x, y, n = 14) {
    if (reduced) n = 4;
    for (let i = 0; i < n; i++) {const a = Math.PI * (.5 + Math.random()), v = (60 + Math.random() * 170) * k; bits.push({kind:'puff', x, y:y + (Math.random() - .5) * 90 * k, vx:Math.cos(a) * v, vy:Math.sin(a) * v * .7, life:0, max:.6 + Math.random() * .5, q:(14 + Math.random() * 20) * k});}
  }
  // The coach hears about every bounce; the numbers change at the next ring, never in the middle of one.
  function slip() {clean = false; if (bounced(c0)) {keepCoach(c0); later(.1, () => {lamps(); showBanner('The wind eases. A little less to think about.');});}}
  function bump() {
    phase = 'bump'; showSum(land(gate, picks)); syncPicks();
    const text = missed(gate, picks), hint = tip(gate), reach = Math.max(20 * k, screenX(gate) - 58 * k - SHIP.right * s * .9 - shipX());
    run(.42, u => {push = reach * u * u;}, () => {
      burst(shipX() + SHIP.right * s * .8, shipY()); shake = reduced ? 0 : 1; squash = -.12; pose('hurt', .8);
      sound.play('land'); if (gate.need === 1) tried.add(picks[0]); slip();
      later(.18, () => api.miss(text, hint));
      const from = height;
      run(.5, u => {push = reach * (1 - out(u)); squash = -.12 * (1 - u) * Math.cos(u * 14);}, () => {push = 0; squash = 0;});
      run(.75, u => {height = lerp(from, gate.start, ease(u));}, () => {restore(); startChoosing();}, .75);
    }, .12);
  }
  function stormHits() {
    phase = 'bump'; syncPicks(); slip();
    flash = 1; bolt = {t0:now, seed:Math.floor(now * 1000)}; shake = reduced ? 0 : 1.4; sound.clunk(); pose('hurt', .9); burst(shipX() + SHIP.left * s, shipY(), 10);
    later(.25, () => api.miss('The storm caught up! It blew the ship back to '+num(gate.start)+'.', tip(gate)));
    const from = height, f0 = front;
    if (!reduced) run(.9, u => {spinBack = Math.sin(u * Math.PI * 3) * .3 * (1 - u);}, () => {spinBack = 0;});
    run(1, u => {height = lerp(from, gate.start, ease(u)); front = lerp(f0, limit * .3, out(u));}, () => {hooted = false; restore(); startChoosing();}, .3);
  }
  function autoPick() {
    const best = solutions(gate)[0].find(i => !picks.includes(i));
    if (best !== undefined) later(.5, () => {if (!dead) choose(best);});
  }

  // ---------- Every frame ----------
  function step(dt) {
    for (const q of queue.splice(0).sort((a, b) => a.at - b.at)) if (q.at <= now) q.fn(); else queue.push(q);
    for (const q of [...runs]) {
      if (now < q.t0) continue;
      const u = clamp((now - q.t0) / q.dur); q.draw(u);
      if (u === 1) {runs.splice(runs.indexOf(q), 1); q.done?.();}
    }
    const was = cam, focus = height + clamp((gate.target - height) / 10, -1.6, 1.6) * (phase === 'choose' ? 10 : 0) * .4;
    cam += (focus - cam) * Math.min(1, dt * (reduced ? 20 : 6.5)); climb = lerp(climb, dt ? (cam - was) / dt : 0, .2);
    const want = clamp(-climb / 10 * px * .00042, -.24, .24); tilt = reduced ? 0 : lerp(tilt, want + Math.sin(now * 1.1) * .015, Math.min(1, dt * 7));
    if (phase === 'choose' && !locked && limit && !auto && !document.querySelector('dialog[open]')) {
      front += dt;
      if (!hooted && front > limit * .6) {hooted = true; sound.play('owl'); api.say('Hoot! The storm is getting close. '+ask());}
      if (front >= limit) stormHits();
    }
    cheer = Math.max(0, cheer - dt * .8); lit = Math.max(0, lit - dt * .9); shake = Math.max(0, shake - dt * 2.6); flash = Math.max(0, flash - dt * 1.8);
    if (!reduced && now > nextFlash) {nextFlash = now + 4 + Math.random() * 6; if (cam < 0) flash = Math.max(flash, .55);}
    if (bannerOff && now > bannerOff) {bannerOff = 0; banner.classList.remove('on');}
    for (const b of bits) {b.life += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= 1 - dt * 1.5; if (b.kind === 'star') b.vy += 90 * k * dt;}
    bits = bits.filter(b => b.life < b.max);
    for (const l of loose) {l.life += dt; l.vy += (l.kind === 'stone' ? 760 : -210) * k * dt; l.x += l.vx * dt - speed * 200 * k * dt; l.y += l.vy * dt; l.spin += dt * 2.2;}
    loose = loose.filter(l => l.y < H + 120 && l.y > -140);
  }
  function draw() {
    if (!art) return;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const v = {W, H, k, y0:yOf(0), scroll:scroll + (reduced ? 0 : now * 16 * k), t:now, quiet:reduced, flash};
    drawSky(c, art, v);
    if (shake > 0) c.translate(Math.sin(now * 71) * 5 * shake * k, Math.cos(now * 63) * 4 * shake * k);
    const seen = H / 2 / (px * k) + 1; drawHeights(c, v, yOf, Math.ceil(cam / 10 - seen), Math.floor(cam / 10 + seen));
    drawTops(c, art, v, false);
    const x = shipX(), y = shipY(), ry = ringH(), rx = 30 * k;
    const shown = gates.map(g => ({g, gx:screenX(g), gy:yOf(g.target)})).filter(q => q.gx > -170 * k && q.gx < W + 170 * k);
    for (const {gx, gy} of shown) {drawWall(c, art, v, gx, gy, ry); drawRing(c, gx, gy, rx, ry, k, 'back', 0);}
    if (ride) drawStreams(x, y);
    const active = leo.move !== 'idle' && now - leo.t0 < leo.dur;
    drawShip(c, art, x, y, s, {t:now, tilt:tilt + spinBack, squash, speed:speed + (ride ? .6 : 0), glow, flame, quiet:reduced, cheer, scared:phase === 'bump' || (limit && front > limit * .72),
      alarm:Boolean(limit && front > limit * .6) && phase !== 'through', move:active ? leo.move : 'idle', moveK:active ? (now - leo.t0) / leo.dur : 0});
    for (const {g, gx, gy} of shown) drawRing(c, gx, gy, rx, ry, k, 'front', g.rung ? lit : 0);
    drawTops(c, art, v, true);
    drawCargo(x, y);
    for (const {g, gx, gy} of shown) drawSign(c, gx, gy, ry, k, wide ? H - 40 * k : H - 122, num(g.target));
    for (const l of loose) l.kind === 'stone' ? drawStone(c, l.x, l.y, l.q, now, l.spin) : drawBalloon(c, l.x, l.y, l.q);
    if (limit) drawStorm(c, art, lerp(-130 * k, x + SHIP.left * s * .9, front / limit), v, front / limit);
    if (bolt && now - bolt.t0 < .45) drawBolt(c, x - 150 * s, -10, x - 20 * s, y - 90 * s, k, 1 - (now - bolt.t0) / .45, bolt.seed + Math.floor((now - bolt.t0) * 14));
    for (const p of buttons) if (p.it.kind === 'gust') {
      const spot = place(p), used = picks.includes(p.i), born = clamp((now - p.born) * 2.4 - p.i * .12), q = radius('gust');
      if (used) {const u = p.from ? (now - p.from.t0) / .34 : 1; if (u < 1) drawGust(c, lerp(p.from.x, x, u * u), lerp(p.from.y, y, u * u), q * (1 + u), p.it.move > 0, now * 2, 1 - u * .6, true);}
      else drawGust(c, spot.x, spot.y, q * (reduced ? 1 : out(born)), p.it.move > 0, reduced ? .4 : now, (phase === 'choose' || phase === 'cruise' ? 1 : .5) * (tried.has(p.i) ? .28 : 1) * born, p.b.matches(':hover,:focus-visible'));
    }
    for (const b of bits) {
      const u = b.life / b.max; c.globalAlpha = 1 - u * u;
      if (b.kind === 'star') star(c, b.x, b.y, b.q * (1 - u * .5), b.life * 5, b.color);
      else {const z = b.q * (1 + u * 1.7) * 2; c.drawImage(art.walls[0], b.x - z / 2, b.y - z / 2, z, z);}
      c.globalAlpha = 1;
    }
    if (flameFly) drawFlame(c, flameFly.x, flameFly.y, flameFly.q, now);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawScale(c, v, {max:gate.max, span, height, target:phase === 'done' ? null : gate.target, fog:gate.fog, moves});
    for (const p of buttons) {const spot = place(p); p.b.style.transform = 'translate('+spot.x.toFixed(1)+'px,'+spot.y.toFixed(1)+'px) translate(-50%,-50%)'; p.b.style.opacity = p.gone || picks.includes(p.i) ? 0 : clamp((now - p.born) * 2.4 - p.i * .12);}
  }
  function drawCargo(x, y) {
    for (const p of buttons) {
      if (p.it.kind === 'gust' || p.gone) continue;
      const spot = place(p), q = radius(p.it.kind) * (reduced ? 1 : out(clamp((now - p.born) * 2.4 - p.i * .12)));
      if (q < 1) continue;
      if (p.it.kind === 'stone') {drawRope(c, lerp(x, spot.x, .72), y + 84 * s, spot.x, spot.y - q * .8, k); drawStone(c, spot.x, spot.y, q, now, Math.sin(now * 1.3 + p.i) * .07);}
      else {drawRope(c, spot.x, spot.y + q * 1.3, x + (spot.x === x ? -34 * s : Math.sign(spot.x - x) * 74 * s), y + (spot.x === x ? -100 : 46) * s, k); drawBalloon(c, spot.x, spot.y, q);}
    }
  }
  // Air rushing past the ship while it rises or falls.
  function drawStreams(x, y) {
    if (reduced) return;
    const way = ride.up ? -1 : 1, [light, mid] = ride.up ? WIND.up : WIND.down;
    c.save(); c.lineCap = 'round';
    for (let i = 0; i < 16; i++) {
      const u = (now * 1.9 + i * .383) % 1, sx = x + ((i * .618 % 1) - .5) * 320 * s, sy = y + way * lerp(-210, 210, u) * s + Math.sin(i * 3) * 30 * s, bend = Math.sin(u * 6 + i) * 9 * k;
      c.globalAlpha = Math.sin(Math.PI * u) * (ride.gust ? .85 : .4); c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(sx + bend, sy - way * 32 * k, sx, sy - way * 64 * k); c.lineWidth = (i % 3 ? 2.6 : 4.4) * k; c.strokeStyle = i % 2 ? light : mid; c.stroke();
    }
    c.restore();
  }
  function tick(ms) {
    if (dead) return;
    const t = ms / 1000, dt = last ? Math.min(.05, t - last) : 0;
    last = t; now += dt;
    if (gate) {step(dt); draw();}
    frame = requestAnimationFrame(tick);
  }
  function fit() {
    const w = scene.clientWidth;
    if (!w || (w === W && art)) return;
    W = w; wide = W >= 620;
    H = wide ? Math.round(clamp(W * .54, 380, 520)) : Math.round(clamp(innerHeight * .54, 372, 460));
    k = wide ? clamp(W / 900, .72, 1.08) : .78; s = wide ? clamp(W / 900, .7, 1.06) : clamp(W / 640, .5, .7);
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.style.height = H+'px'; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    if (gates.length) {const moved = gate.x - scroll; gates = [gate]; if (phase === 'choose') {gate.x = scroll = 0;} else gate.x = scroll + moved;}
    art = makeArt(flight.sky, k, dpr);
    draw();
  }

  // ---------- Start ----------
  picksBox.addEventListener('click', event => {const b = event.target.closest('[data-wind]'); if (b && !b.disabled) choose(Number(b.dataset.wind));}, {signal:events.signal});
  $('.wp-back').addEventListener('click', turnBack, {signal:events.signal});
  nextGate(true); lamps(); showSum();
  const observer = new ResizeObserver(fit); observer.observe(scene);
  fit();
  loadCrew().catch(() => {});
  document.fonts?.load('italic 900 40px "Barlow Condensed"').catch(() => {});
  frame = requestAnimationFrame(tick);
  phase = 'choose'; syncPicks();

  return {
    guide:'Keys: arrows move between the '+(flight.kind === 'gust' ? 'gusts' : flight.kind === 'cargo' ? 'stones and balloons' : 'gusts and cargo')+', Enter picks one'+(flight.need === 2 ? ', Backspace turns back' : '')+'. The small keycaps work too.',
    shown:'Watch Leo fly this one. (No crown for this flight.)',
    show() {
      auto = true; syncPicks();
      const go = () => {
        if (dead) return;
        if (phase !== 'choose') {later(.2, go); return;}
        if (picks.length) {auto = false; turnBack(); auto = true; later(.8, go); return;}
        autoPick();
      };
      go();
    },
    key(event) {
      if (locked || auto) return false;
      const n = Number(event.key);
      if (/^(Arrow|[1-5]$|Tab)/.test(event.key)) host.classList.add('wp-keys');
      if (Number.isInteger(n) && n >= 1 && n <= buttons.length) {choose(n - 1); return true;}
      if (event.key === 'Backspace') {turnBack(); return true;}
      if (/^Arrow/.test(event.key)) {
        const open = buttons.filter(p => !p.b.disabled), at = open.findIndex(p => p.b === document.activeElement);
        if (!open.length) return false;
        const on = /Right|Down/.test(event.key), to = at < 0 ? (on ? 0 : open.length - 1) : (at + (on ? 1 : -1) + open.length) % open.length;
        open[to].b.focus({preventScroll:true});
        return true;
      }
      return false;
    },
    lock(on) {
      const opening = locked && !on;
      locked = on; syncPicks();
      if (opening && phase === 'choose') limit = patience(api.option(), gate, c0.step);
    },
    destroy() {dead = true; cancelAnimationFrame(frame); observer.disconnect(); events.abort();}
  };
}
