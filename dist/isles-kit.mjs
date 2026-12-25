// What the isles have in common: a canvas scene with buttons over it, a clock with timed moves, sparkles, the row of
// lamps, the strength meter, the storm that chases the ship in Brisk and Storm, and the math step it remembers.
// Windrider Pass came first and has its own copy; the Potion Locks, Serpent Bay, the Rune Vault and the dragon use this.
import {STEPS, coach, passed, bounced, landed} from './wind-engine.mjs';
import {star, clamp, lerp, loadCrew, drawStorm, drawBolt} from './isles-art.mjs';

export const ease = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
export const out = t => 1 - (1 - t) ** 3;
export const PRAISE = ['Just right!', 'Smooth sailing!', 'Spot on!', 'Leo knew it!', 'What a crew!'];
const store = key => ({
  read() {try {return coach(JSON.parse(localStorage.getItem(key)));} catch {return coach();}},
  keep(c) {try {localStorage.setItem(key, JSON.stringify({step:c.step, flown:c.flown}));} catch {}}
});

// How many clean answers in a row, for a game whose levels have only a part or two each.
const streaks = new Map();
// game = {key (where its math step is kept), parts (lamps), meter (the strength meter's word), part (what a lamp stands
//   for), stronger (a line for each step up), eased (a line for a step down), picks (label for the buttons), log (extra
//   HTML beside the sum), size(W) -> {H, k, s}, art(st), step(dt), draw(c), over(c), storm(), hoot(), idle() (true while
//   the storm may move), front(c, u) (draws something else in place of the storm, u from 0 to 1), resized(), carry (keep counting clean answers from one level to the next),
//   eyes (false hides the eyes in the storm that follows the ship)}
export function createScene(host, api, game) {
  const memory = store(game.key), sound = api.sound, reduced = api.reduced, events = new AbortController();
  host.classList.add('wp-host');
  host.innerHTML = `<div class="wp">
    <div class="wp-scene"><canvas aria-hidden="true"></canvas>
      <div class="wp-top"><div class="wp-lamps" role="img"></div><div class="wp-wind" role="img"><span>${game.meter}</span>${'<i></i>'.repeat(STEPS.length)}</div></div>
      <div class="wp-picks" role="group" aria-label="${game.picks}"></div>
      <p class="wp-banner" aria-hidden="true"></p></div>
    <div class="wp-log">${game.log || '<p class="wp-sum" aria-live="polite"></p><button type="button" class="qs-btn wp-back" hidden>Take one back</button>'}</div>
  </div>`;
  const $ = q => host.querySelector(q), scene = $('.wp-scene'), canvas = $('canvas'), c = canvas.getContext('2d'), banner = $('.wp-banner');
  let queue = [], runs = [], bits = [], last = 0, frame = 0, dead = false, bannerOff = 0, bolt = null, hooted = false;
  const st = {
    $, scene, canvas, box:$('.wp-picks'), signal:events.signal, reduced, coach:memory.read(), art:null,
    W:0, H:0, k:1, s:1, wide:true, dpr:1, now:0, locked:false, auto:false,
    // The storm: seconds it has been coming, and seconds until it arrives (0 means it never does).
    front:0, limit:0, flash:0, shake:0, cheer:0, wet:0, leo:{move:'idle', t0:0, dur:1},
    later(d, fn) {queue.push({at:st.now + d, fn});},
    // Runs draw(0..1) for `dur` seconds, then done.
    run(dur, draw, done, delay = 0) {runs.push({t0:st.now + delay, dur:Math.max(.01, reduced ? dur * .55 : dur), draw, done});},
    pose(move, dur) {st.leo = {move, t0:st.now, dur};},
    banner(text) {banner.textContent = text; banner.classList.add('on'); bannerOff = st.now + 3.4;},
    lamps(index) {
      $('.wp-lamps').innerHTML = Array.from({length:game.parts}, (_, i) => '<i class="'+(i < index ? 'lit' : i === index ? 'now' : '')+'"></i>').join('');
      $('.wp-lamps').setAttribute('aria-label', index+' of '+game.parts+' '+game.part+' done');
      st.meter();
    },
    meter() {
      const box = $('.wp-wind');
      box.setAttribute('aria-label', game.meter+' strength '+(st.coach.step + 1)+' of '+STEPS.length);
      box.querySelectorAll('i').forEach((e, i) => e.classList.toggle('on', i <= st.coach.step));
    },
    // The coach hears about every part. The numbers change at the next part, never in the middle of one.
    pass(clean) {if (passed(st.coach, clean)) {memory.keep(st.coach); st.meter(); st.banner(game.stronger[st.coach.step]); sound.spark();}},
    slip() {if (bounced(st.coach)) {memory.keep(st.coach); st.later(.1, () => {st.meter(); st.banner(game.eased);});}},
    finish(first, perfect) {if (first && landed(st.coach, perfect)) {st.banner(game.stronger[st.coach.step]); st.meter();} memory.keep(st.coach);},
    calm(limit, front = 0) {st.limit = limit; st.front = front; hooted = false;},
    strike(x, y) {bolt = {t0:st.now, seed:Math.floor(st.now * 1000), x, y}; st.flash = 1; st.shake = reduced ? 0 : 1.4; sound.clunk();},
    ship(more = {}) {
      const on = st.leo.move !== 'idle' && st.now - st.leo.t0 < st.leo.dur;
      return {t:st.now, quiet:reduced, cheer:st.cheer, wet:st.wet, move:on ? st.leo.move : 'idle', moveK:on ? (st.now - st.leo.t0) / st.leo.dur : 0, ...more};
    },
    sparkle(x, y, n = 22, {rx = 0, ry = 0, speed = 150, colors = ['#ffe27a', '#fff'], q = 6} = {}) {
      if (reduced) return;
      for (let i = 0; i < n; i++) {const a = i / n * Math.PI * 2, v = speed * (.6 + Math.random() * .7) * st.k; bits.push({x:x + Math.cos(a) * rx, y:y + Math.sin(a) * ry, vx:Math.cos(a) * v, vy:Math.sin(a) * v, g:90, life:0, max:.75 + Math.random() * .4, q:(q + Math.random() * q) * st.k, color:colors[i % colors.length], star:true});}
    },
    drops(x, y, n, color, {wide = 30, up = 220, g = 760, q = 4} = {}) {
      if (reduced) n = Math.min(n, 3);
      for (let i = 0; i < n; i++) bits.push({x:x + (Math.random() - .5) * wide * st.k, y, vx:(Math.random() - .5) * up * .8 * st.k, vy:-(Math.random() * .8 + .3) * up * st.k, g, life:0, max:.55 + Math.random() * .5, q:(q * .5 + Math.random() * q) * st.k, color});
    },
    fit() {
      const w = scene.clientWidth;
      if (dead || !w || (w === st.W && st.art)) return;
      st.W = w; st.wide = w >= 620;
      Object.assign(st, game.size(w, st.wide));
      st.dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.style.height = st.H+'px'; canvas.width = Math.round(w * st.dpr); canvas.height = Math.round(st.H * st.dpr);
      st.art = game.art(st); game.resized?.(); draw();
    },
    start() {
      const observer = new ResizeObserver(st.fit); observer.observe(scene);
      events.signal.addEventListener('abort', () => observer.disconnect());
      st.fit(); loadCrew().catch(() => {});
      document.fonts?.load('italic 900 40px "Barlow Condensed"').catch(() => {});
      frame = requestAnimationFrame(tick);
    },
    get dead() {return dead;},
    destroy() {dead = true; streaks.set(game.key, {clean:st.coach.clean, slips:st.coach.slips}); cancelAnimationFrame(frame); events.abort();}
  };
  if (game.carry) Object.assign(st.coach, streaks.get(game.key));
  function step(dt) {
    for (const q of queue.splice(0).sort((a, b) => a.at - b.at)) if (q.at <= st.now) q.fn(); else queue.push(q);
    for (const q of [...runs]) {
      if (st.now < q.t0) continue;
      const u = clamp((st.now - q.t0) / q.dur); q.draw(u);
      if (u === 1) {runs.splice(runs.indexOf(q), 1); q.done?.();}
    }
    if (st.limit && !st.locked && !st.auto && game.idle() && !document.querySelector('dialog[open]')) {
      st.front += dt;
      if (!hooted && st.front > st.limit * .6) {hooted = true; sound.play('owl'); game.hoot();}
      if (st.front >= st.limit) game.storm();
    }
    st.cheer = Math.max(0, st.cheer - dt * .8); st.shake = Math.max(0, st.shake - dt * 2.6); st.flash = Math.max(0, st.flash - dt * 1.8); st.wet = Math.max(0, st.wet - dt * .4);
    if (bannerOff && st.now > bannerOff) {bannerOff = 0; banner.classList.remove('on');}
    for (const b of bits) {b.life += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= 1 - dt * 1.5; b.vy += b.g * st.k * dt;}
    bits = bits.filter(b => b.life < b.max);
    game.step(dt);
  }
  function draw() {
    if (!st.art) return;
    const {k, now, dpr} = st;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (st.shake > 0) c.translate(Math.sin(now * 71) * 5 * st.shake * k, Math.cos(now * 63) * 4 * st.shake * k);
    game.draw(c);
    if (st.limit && game.front) game.front(c, clamp(st.front / st.limit));
    else if (st.limit) drawStorm(c, st.art, lerp(-130 * k, game.stormAt?.() ?? st.W * .3, st.front / st.limit), {H:st.H, k, t:now, quiet:reduced}, game.eyes === false ? 0 : st.front / st.limit);
    if (bolt && now - bolt.t0 < .45) drawBolt(c, bolt.x - 150 * st.s, -10, bolt.x, bolt.y, k, 1 - (now - bolt.t0) / .45, bolt.seed + Math.floor((now - bolt.t0) * 14));
    for (const b of bits) {
      const u = b.life / b.max; c.globalAlpha = 1 - u * u;
      if (b.star) star(c, b.x, b.y, b.q * (1 - u * .5), b.life * 5, b.color);
      else {c.beginPath(); c.arc(b.x, b.y, b.q * (1 - u * .4), 0, Math.PI * 2); c.fillStyle = b.color; c.fill();}
      c.globalAlpha = 1;
    }
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    game.over?.(c);
  }
  function tick(ms) {
    if (dead) return;
    const t = ms / 1000, dt = last ? clamp(t - last, 0, .05) : 0;
    last = t; st.now += dt; step(dt); draw();
    frame = requestAnimationFrame(tick);
  }
  return st;
}
// Arrow keys move between the buttons that can be pressed; number keys press one. Returns true if the key was used.
export function pickKeys(event, host, buttons, press) {
  const n = Number(event.key);
  if (/^(Arrow|[1-9]$|Tab)/.test(event.key)) host.classList.add('wp-keys');
  if (Number.isInteger(n) && n >= 1 && n <= buttons.length) {if (!buttons[n - 1].disabled) press(n - 1); return true;}
  if (!/^Arrow/.test(event.key)) return false;
  const open = buttons.filter(b => !b.disabled), at = open.indexOf(document.activeElement), on = /Right|Down/.test(event.key);
  if (!open.length) return false;
  open[at < 0 ? (on ? 0 : open.length - 1) : (at + (on ? 1 : -1) + open.length) % open.length].focus({preventScroll:true});
  return true;
}
