// What every route of Leo's Letter Run shares: the scene with its clock and sparkles, the line of words over it, the
// keyboard and Leo's two paws under it, the ink that follows, and what is remembered about a player's typing.
import {keyFor, FINGERS, KEY_ROWS} from './keys-engine.mjs';
import {ROUTES, createTrack, wanted, type, speed, report, createChase, chase, outrun, cleanLog, addLog, spoken} from './letter-engine.mjs';
import {TAU, INK, clamp, lerp, ell, paint, rr, star, glow, FINGER, inkWave, splats, createSprites, envelope} from './letter-art.mjs';
import {loadCrew} from './isles-art.mjs';

export const ease = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
export const out = t => 1 - (1 - t) ** 3;
export const listing = words => words.length < 2 ? words.join('') : words.slice(0, -1).join(', ')+' and '+words.at(-1);

// ---------- What is remembered ----------
const KEYS = {log:'kh-royals-letter-run-keys-v1', speed:'kh-royals-letter-run-speed-v1', book:'kh-royals-letter-run-records-v1'};
const read = key => {try {return JSON.parse(localStorage.getItem(key)) || {};} catch {return {};}};
const write = (key, value) => {try {localStorage.setItem(key, JSON.stringify(value));} catch {}};
export const readLog = () => cleanLog(read(KEYS.log));
// The post book: for each mile, the best share of keys right first time and the best speed. {route: [{p, w}, …]}
export function readBook() {
  const saved = read(KEYS.book), ok = n => Number.isFinite(n) && n >= 0;
  return ROUTES.map(r => r.miles.map((_, i) => {const e = saved[r.id]?.[i]; return e && ok(e.p) ? {p:Math.min(100, e.p), w:ok(e.w) ? e.w : null} : null;}));
}
const usual = route => {const n = read(KEYS.speed)[route]; return Number.isFinite(n) && n > 0 && n < 30 ? n : null;};
// Returns true if this was the player's fastest time through this mile.
function remember(mile, track, r) {
  const id = ROUTES[mile.route].id, book = read(KEYS.book), row = Array.isArray(book[id]) ? book[id] : [], old = row[mile.index] || {}, quick = r.wpm !== null && r.percent >= 85 && r.wpm > (old.w ?? 0);
  row[mile.index] = {p:Math.max(old.p || 0, r.percent), w:quick ? r.wpm : old.w ?? null}; book[id] = Array.from({length:5}, (_, i) => row[i] || null); write(KEYS.book, book);
  write(KEYS.log, addLog(readLog(), track.log));
  if (track.seconds > 3) {const now = track.spans / track.seconds, before = usual(id); write(KEYS.speed, {...read(KEYS.speed), [id]:+(before ? (before + now) / 2 : now).toFixed(3)});}
  return quick && old.w > 0;
}

// ---------- Leo's paws ----------
const HANDS = {left:['lp', 'lr', 'lm', 'li', 'th'], right:['th', 'ri', 'rm', 'rr', 'rp']};
function drawPaw(c, side, finger, press) {
  const flip = side === 'right'; c.clearRect(0, 0, 120, 120); c.save(); if (flip) {c.translate(120, 0); c.scale(-1, 1);} c.lineJoin = c.lineCap = 'round';
  const names = flip ? ['rp', 'rr', 'rm', 'ri', 'th'] : HANDS.left, spots = [[21, 52, 21, -.3], [39, 36, 27, -.12], [60, 30, 29, .03], [80, 37, 26, .17], [101, 71, 21, .95]];
  names.forEach((name, i) => {
    const [x, y, long, a] = spots[i], on = name === finger; c.save(); c.translate(x, y + (on ? press * 5 - 3 : 0)); c.rotate(a); if (on) glow(c, 0, 0, 30, FINGER[name], 1);
    rr(c, -10.5, -11, 21, long + 22, 10.5); paint(c, on ? '#ffd27a' : '#e8a04c', 2.6); ell(c, 0, 0, 7.6, 8.6); paint(c, FINGER[name], on ? 2.4 : 1.5, on ? '#fff' : '#7a4a1c'); if (on) {ell(c, -2.4, -3, 2.2, 2.6); c.fillStyle = '#ffffffc0'; c.fill();} c.restore();
  });
  ell(c, 58, 80, 34, 26); paint(c, '#e8a04c', 2.6); c.fillStyle = '#e8a04c'; for (const [x, y] of [[36, 66], [52, 60], [72, 63]]) {ell(c, x, y, 11, 10); c.fill();} ell(c, 57, 80, 18, 13); c.fillStyle = '#c97c4e'; c.fill();
  rr(c, 27, 97, 62, 20, 7); paint(c, '#9fb2d8', 2.6); rr(c, 31, 100, 54, 5, 2.5); c.fillStyle = '#e8f0ff'; c.fill(); for (const x of [38, 58, 78]) {ell(c, x, 111, 2.4, 2.4); paint(c, '#ffd044', 1);} c.restore();
}

// ---------- The keyboard ----------
const PAIR = {}; for (const c of '!@#$%&?":') PAIR[keyFor(c).key] = c;
function keyboard(box, mile, press) {
  const lit = new Set([...mile.keys].map(c => keyFor(c)?.key)), shown = c => mile.keys.includes(c), key = (id, label, w, finger, more = '') => '<button type="button" tabindex="-1" class="lr-key f-'+finger+more+'" data-key="'+(id === '"' ? '&quot;' : id)+'" style="--w:'+w+'" aria-label="'+(spoken(id) === id ? id : spoken(id))+'">'+label+'</button>';
  box.innerHTML = KEY_ROWS.filter(r => r.row || mile.numbers).map(r => '<div class="lr-row" style="--x:'+(r.row === 3 ? 0 : r.x)+'">'+(r.row === 3 ? key('shift-left', 'shift', 1.65, 'lp', ' wide'+(mile.strict ? '' : ' off')) : '')+
    [...r.keys].filter(k => lit.has(k) || !"'/".includes(k)).map(k => key(k, (PAIR[k] && shown(PAIR[k]) ? '<small>'+PAIR[k].replace('&', '&amp;').replace('"', '&quot;')+'</small>' : '')+k, 1, keyFor(k).finger, (lit.has(k) ? '' : ' off')+('fj'.includes(k) ? ' bump' : ''))).join('')+
    (r.row === 3 ? key('shift-right', 'shift', 1.65, 'rp', ' wide right'+(mile.strict ? '' : ' off')) : '')+'</div>').join('')+'<div class="lr-row" style="--x:3.75">'+key(' ', 'space', 5.5, 'th', ' wide'+(lit.has(' ') ? '' : ' off'))+'</div>';
  const at = id => box.querySelector('[data-key="'+CSS.escape(id)+'"]'); let next = [], latch = false;
  const hold = on => {latch = on; box.classList.toggle('shifted', on); box.querySelectorAll('[data-key^="shift"]').forEach(b => b.setAttribute('aria-pressed', String(on)));};
  const tap = b => {const id = b.dataset.key; if (id.startsWith('shift')) {hold(!latch); return;} press(latch ? PAIR[id] || id.toUpperCase() : id, true); hold(false);};
  box.addEventListener('pointerdown', e => {const b = e.target.closest('.lr-key'); if (!b || e.button) return; e.preventDefault(); tap(b);});
  // A click without a tap comes from a screen reader.
  box.addEventListener('click', e => {const b = e.target.closest('.lr-key'); if (b && e.detail === 0) tap(b);});
  return {
    hold,
    next(char) {for (const b of next) b.classList.remove('next'); const k = char && keyFor(char); next = k ? [at(k.key), k.shift && mile.strict && at(k.shift)].filter(Boolean) : []; for (const b of next) b.classList.add('next');},
    down(id, wrong) {const b = at(id); if (!b) return; const name = wrong ? 'oops' : 'down'; b.classList.remove('oops', 'down'); void b.offsetWidth; b.classList.add(name); setTimeout(() => b.classList.remove(name), wrong ? 340 : 130);}
  };
}

// ---------- The line of words ----------
function wordLine(box) {
  let spans = [];
  return {
    show(text, next = '') {
      box.hidden = !text; if (!text) return; spans = []; const main = document.createElement('div'); main.className = 'lr-words'+(text.length > 34 ? ' long' : '');
      text.split(/(?<= )/).forEach(word => {const w = document.createElement('span'); for (const ch of word) {const s = document.createElement('i'); s.textContent = ch === ' ' ? '\u00a0' : ch; if (ch === ' ') s.className = 'gap'; w.append(s); spans.push(s);} main.append(w);});
      const more = document.createElement('div'); more.className = 'lr-after'; more.textContent = next; box.replaceChildren(main, more);
    },
    mark(pos, missed) {spans.forEach((s, i) => {s.classList.toggle('typed', i < pos); s.classList.toggle('now', i === pos);}); if (missed !== undefined) spans[missed]?.classList.add('fixed');},
    shake() {const s = box.querySelector('.now'); if (!s) return; s.classList.remove('shake'); void s.offsetWidth; s.classList.add('shake');}
  };
}

// ---------- The scene ----------
const TUNE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 16, 14, 12, 9, 7, 4, 2];
const ICONS = {mail:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18v12H3zM3 7l9 7 9-7"/></svg>', streak:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m13 2-8 12h6l-1 8 9-13h-6z" fill="currentColor"/></svg>', speed:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 18a9 9 0 1 1 16 0M12 15l4-6"/></svg>'};
// game = {size(W, wide, st) -> {H, k}, art(st), step(dt), draw(c), over(c), hit(h), miss(h), caught(), finish(done), resized(),
//   ground() (the y the ink rolls along), edge(gap) (the x of its front), words (true shows the line), mail (what is counted)}
export function createRun(host, api, mile, game) {
  const {sound, reduced} = api, events = new AbortController(), listen = {signal:events.signal}, id = ROUTES[mile.route].id;
  const track = createTrack(mile.items, mile), ink = createChase(api.option(), usual(id)); host.classList.add('lr-host');
  host.innerHTML = `<div class="lr">
    <div class="lr-scene"><canvas aria-hidden="true"></canvas><div class="lr-bar" aria-hidden="true"><i></i></div>
      <div class="lr-chips" aria-hidden="true"><span class="lr-chip">${ICONS.mail}<b data-mail>0 / ${game.total ?? mile.items.length}</b></span><span class="lr-chip" data-streak hidden>${ICONS.streak}<b></b></span><span class="lr-chip" data-speed hidden>${ICONS.speed}<b></b></span></div>
      <div class="lr-line ${game.paper || ''}" aria-hidden="true" hidden></div><p class="lr-banner" aria-hidden="true"></p></div>
    <div class="lr-desk"><canvas class="lr-paw" data-paw="left" aria-hidden="true"></canvas><div class="lr-keys"><p class="lr-finger"></p><div class="lr-board" role="group" aria-label="On-screen keyboard"></div></div><canvas class="lr-paw" data-paw="right" aria-hidden="true"></canvas></div>
    <p class="qs-sr" data-read aria-live="polite"></p></div>`;
  const $ = q => host.querySelector(q), scene = $('.lr-scene'), canvas = $('.lr-scene canvas'), c = canvas.getContext('2d'), banner = $('.lr-banner'), stage = host.closest('.qs-stage');
  const words = wordLine($('.lr-line')), board = keyboard($('.lr-board'), mile, (key, tapped) => press(key, null, tapped));
  let queue = [], runs = [], bits = [], frame = 0, last = 0, dead = false, bannerOff = 0, splash = null, misses = 0, noted = false, finger = '', pressed = 0, ended = false, lined = -1;
  const st = {
    $, scene, track, ink, reduced, art:null, sprite:null, W:0, H:0, k:1, wide:true, dpr:1, now:0, locked:false, gap:1, shake:0, shown:0, leo:{move:'idle', t0:0, dur:1}, words,
    later(d, fn) {queue.push({at:st.now + d, fn});},
    run(dur, draw, done, delay = 0) {runs.push({t0:st.now + delay, dur:Math.max(.01, reduced ? dur * .6 : dur), draw, done});},
    pose(move, dur) {st.leo = {move, t0:st.now, dur};},
    // Leo's pose now, for leo(): {move, k}.
    acting() {const u = (st.now - st.leo.t0) / st.leo.dur; return u < 1 ? {move:st.leo.move, k:u} : {move:'idle', k:0};},
    banner(text, long = 2.6) {banner.textContent = text; banner.classList.add('on'); bannerOff = st.now + long;},
    sparkle(x, y, n = 16, {speed:v = 130, colors = ['#ffe27a', '#fff'], q = 5, g = 90} = {}) {if (!reduced) for (let i = 0; i < n; i++) {const a = i / n * TAU + Math.random() * .4, w = v * (.5 + Math.random() * .8) * st.k; bits.push({x, y, vx:Math.cos(a) * w, vy:Math.sin(a) * w, g, life:0, max:.5 + Math.random() * .4, q:(q + Math.random() * q) * st.k, color:colors[i % colors.length], star:true});}},
    drops(x, y, n, color, {up = 200, wide = 26, q = 4} = {}) {if (!reduced) for (let i = 0; i < n; i++) bits.push({x:x + (Math.random() - .5) * wide * st.k, y, vx:(Math.random() - .5) * up * 1.3 * st.k, vy:-(Math.random() * .8 + .3) * up * st.k, g:720, life:0, max:.5 + Math.random() * .4, q:(q * .5 + Math.random() * q) * st.k, color});},
    // Soft dust: a little at every footfall and a ring of it at a landing.
    puff(x, y, n = 1, {wide = 8, color = '#fff3dc', q = 6} = {}) {if (!reduced) for (let i = 0; i < n; i++) {const side = n > 1 ? i / (n - 1) * 2 - 1 : -.6; bits.push({x:x + (side * wide * .4 + (Math.random() - .5) * 9) * st.k, y:y - Math.random() * 5 * st.k, vx:(side * wide * 1.6 + (Math.random() - .5) * 20) * st.k, vy:-(14 + Math.random() * 26) * st.k, g:-10, life:0, max:.22 + Math.random() * .3, q:(q * .6 + Math.random() * q * 1.7) * st.k, color, soft:true});}},
    // A flash where a blow lands.
    burst(x, y, q = 34) {if (!reduced) bits.push({x, y, vx:0, vy:0, g:0, life:0, max:.2, q:q * st.k, color:'#fff', spin:Math.random() * 3, burst:true});},
    // Call it every step with how far his stride has turned: dust flies as each foot lands.
    // He looks more and more worried as the ink gains on him.
    mood() {return ink.share ? {feel:'whoa', much:clamp((.55 - st.gap) / .3)} : null;},
    stepped(phase, x, y) {const n = Math.floor(phase / Math.PI + .1); if (n !== st.foot && st.foot !== undefined) st.puff(x, y); st.foot = n;},
    // Moves what has already been thrown up along with the road.
    slide(dx) {for (const b of bits) b.x -= dx;},
    mail(n) {$('[data-mail]').textContent = n+' / '+(game.total ?? mile.items.length);},
    get dead() {return dead;}, key, lock(on) {st.locked = on; board.hold(false);},
    start() {const watch = new ResizeObserver(fit); watch.observe(scene); events.signal.addEventListener('abort', () => watch.disconnect()); fit(); next(); chips(); loadCrew().catch(() => {}); frame = requestAnimationFrame(tick);},
    destroy() {dead = true; cancelAnimationFrame(frame); events.abort();}
  };
  // ---------- Typing ----------
  function next() {
    const char = wanted(track), k = char && keyFor(char); board.next(char); finger = k ? k.finger : ''; paws();
    $('.lr-finger').innerHTML = k ? '<i style="background:'+FINGER[finger]+'"></i><b>'+(char === ' ' ? 'space' : char === '&' ? '&amp;' : mile.strict ? char : char.toUpperCase())+'</b><span>'+FINGERS[finger].replace(/^./, l => l.toUpperCase())+(k.shift && mile.strict ? ', holding <b>shift</b> with the other paw' : '')+'</span>' : '&nbsp;';
    if (char && track.pos === 0) $('[data-read]').textContent = 'Type '+(mile.items[track.item].trim().length === 1 ? spoken(char) : mile.items[track.item]);
    if (game.words && !track.done) {if (lined !== track.item) {lined = track.item; words.show(mile.items[lined], mile.items[lined + 1] || '');} words.mark(track.pos);}
    else if (game.words) words.mark(Infinity);
    $('.lr-bar i').style.transform = 'scaleX('+(track.done ? 1 : (track.item + track.pos / Math.max(1, mile.items[track.item].length)) / mile.items.length)+')';
  }
  function chips() {
    const s = $('[data-streak]'), w = speed(track), v = $('[data-speed]'); s.hidden = track.streak < 5; s.lastElementChild.textContent = track.streak; s.classList.toggle('hot', track.streak >= 20);
    v.hidden = w === null; if (w !== null) v.lastElementChild.textContent = Math.round(w)+' wpm';
  }
  function press(raw, event, tapped) {
    if (dead || st.locked || ended || api.busy() || track.done) return;
    const key = {'‘':"'", '’':"'", '“':'"', '”':'"'}[raw] || raw, was = wanted(track), h = type(track, key, performance.now() / 1000); if (h.type === 'none') return;
    api.touch(); const spot = keyFor(key)?.key ?? key;
    if (h.type === 'miss') {
      misses++; board.down(spot, true); sound.tone(196, .1, 'sine', .055, 150); words.shake(); st.shake = reduced ? 0 : .35; game.miss?.(h);
      const caps = event?.getModifierState?.('CapsLock'), same = key.toLowerCase() === was.toLowerCase();
      if (mile.strict && same && caps) api.say('Caps Lock is on! Press it once to turn it off.', 'wrong');
      else if (mile.strict && same) api.say(was === was.toUpperCase() ? 'That one’s a capital. '+(tapped ? 'Tap <b>shift</b> first.' : 'Hold <b>shift</b> with your other paw.') : 'That one’s small. Let go of <b>shift</b> first.', 'wrong');
      else if (misses > 1) api.say('Look for <b>'+(was === '&' ? '&amp;' : spoken(was))+'</b>. It’s the '+FINGERS[keyFor(was).finger]+'’s key.', 'wrong');
      chips(); return;
    }
    misses = 0; board.down(spot); pressed = 1; outrun(ink); const n = TUNE[(track.keys - 1) % TUNE.length]; sound.tone(392 * 2 ** (n / 12), .13, 'triangle', .04);
    if (!h.clean) words.mark(track.pos, h.pos); if (track.streak && track.streak % 25 === 0) {st.banner(track.streak+' in a row!'); sound.spark();}
    game.hit(h); next(); chips(); if (h.done) finish();
  }
  function finish() {
    ended = true; const r = report(track), fastest = remember(mile, track, r), pace = r.wpm === null ? '' : r.wpm+' words a minute', watch = r.missed.filter(k => k !== ' ').map(k => '<b>'+(k === '&' ? '&amp;' : k.toUpperCase())+'</b>');
    game.finish(() => {
      const keys = watch.length ? ' '+(watch.length === 1 ? 'Key' : 'Keys')+' to watch: '+listing(watch)+'.' : '';
      api.win({stat:r.percent+'%', label:'Right first time', crown:r.crown, title:game.title, praise:game.praise || 'The mail got through!', fanfare:game.fanfare, delay:game.delay ?? 900,
        note:(pace ? pace+(fastest ? ', your fastest yet!' : ', with '+r.best+' keys in a row.') : r.best+' keys in a row.')+keys,
        again:(pace ? pace+(fastest ? ', your fastest yet!' : '.')+' ' : '')+'Get 95% right first time to earn the crown.'+keys});
    });
  }
  function key(event) {
    if (event.key === 'Shift') return false;
    if (event.key === 'Backspace') {if (!noted) {noted = true; api.say('No need to go back! Just press the right key, and Leo keeps going.');} return true;}
    if (event.key.length !== 1) return false; if (!event.repeat) press(event.key, event); return true;
  }
  // Space mustn't scroll the page in the moment between the last key and the results.
  document.addEventListener('keydown', e => {if (e.key === ' ' && ended && !api.busy() && (e.target === document.body || stage?.contains(e.target))) e.preventDefault();}, listen);
  // ---------- The clock ----------
  function fit() {
    const w = scene.clientWidth; if (dead || !w || (w === st.W && st.art)) return; st.W = w; st.wide = w >= 620; st.dpr = Math.min(2, window.devicePixelRatio || 1);
    const room = innerHeight - (stage ? 430 : 300) + (mile.numbers ? 0 : 36), H = st.wide ? clamp(Math.min(w * .38, room), 228, 400) : clamp(innerHeight * .3 + (game.words ? 26 : 0), 214, 286); st.H = Math.round(H); st.k = st.wide ? clamp(H / 340, .7, 1.12) : clamp(H / 330, .64, .8);
    canvas.style.height = st.H+'px'; canvas.width = Math.round(w * st.dpr); canvas.height = Math.round(st.H * st.dpr); st.sprite = createSprites(st.dpr * Math.max(1, st.k)); st.art = game.art?.(st) || {}; game.resized?.(); paws(); draw();
  }
  function paws() {host.querySelectorAll('.lr-paw').forEach(p => {if (!p.clientWidth) return; const q = Math.min(2, window.devicePixelRatio || 1); if (p.width !== Math.round(120 * q)) p.width = p.height = Math.round(120 * q); const g = p.getContext('2d'); g.setTransform(q, 0, 0, q, 0, 0); drawPaw(g, p.dataset.paw, HANDS[p.dataset.paw].includes(finger) ? finger : '', pressed);});}
  function step(dt) {
    for (const q of queue.splice(0).sort((a, b) => a.at - b.at)) if (q.at <= st.now) q.fn(); else queue.push(q);
    for (const q of [...runs]) {if (st.now < q.t0) continue; const u = clamp((st.now - q.t0) / q.dur); q.draw?.(u); if (u === 1) {runs.splice(runs.indexOf(q), 1); q.done?.();}}
    if (!st.locked && !ended && !api.busy() && !document.querySelector('dialog[open]') && chase(ink, track, dt)) {splash = {t0:st.now, seed:Math.floor(st.now * 97)}; sound.clunk(); sound.play('leo-oof', {volume:.5}); st.pose('hurt', .7); st.shake = reduced ? 0 : 1; api.say('Splash! The ink caught up. Shake it off and keep typing!', 'wrong'); chips(); game.caught?.();}
    st.gap += (ink.gap - st.gap) * Math.min(1, dt * 5); st.shake = Math.max(0, st.shake - dt * 2.6); if (pressed) {pressed = Math.max(0, pressed - dt * 7); paws();}
    if (bannerOff && st.now > bannerOff) {bannerOff = 0; banner.classList.remove('on');}
    for (const b of bits) {b.life += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= 1 - dt * 1.4; b.vy += b.g * st.k * dt;} bits = bits.filter(b => b.life < b.max); game.step(dt);
  }
  function draw() {
    if (!st.art) return; const {W, H, k, now, dpr} = st; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.lineJoin = c.lineCap = 'round'; if (st.shake > 0) c.translate(Math.sin(now * 71) * 4 * st.shake * k, Math.cos(now * 63) * 3 * st.shake * k); game.draw(c);
    if (ink.share && game.edge) inkWave(c, game.edge(st.gap), game.ground(), H, k, now, reduced, 1 - st.gap);
    for (const b of bits) {const u = b.life / b.max; c.globalAlpha = 1 - u * u;
      if (b.soft) {c.globalAlpha = .55 * (1 - u); ell(c, b.x, b.y, b.q * (.6 + u), b.q * (.5 + u * .8)); c.fillStyle = b.color; c.fill();}
      else if (b.burst) {
        const q = b.q * (.5 + .7 * Math.sqrt(u)); c.save(); c.translate(b.x, b.y); c.rotate(b.spin); for (const [size, color] of [[1.16, '#ff9f2e'], [1, '#ffe27a'], [.6, '#fff']]) {c.beginPath(); for (let i = 0; i < 18; i++) {const a = i / 18 * TAU, r = q * size * (i % 2 ? .42 : i % 4 ? 1 : .74); c.lineTo(Math.cos(a) * r, Math.sin(a) * r);} c.closePath(); c.fillStyle = color; c.fill();} c.restore();
      } else if (b.star) star(c, b.x, b.y, b.q * (1 - u * .5), b.life * 5, b.color); else {ell(c, b.x, b.y, b.q * (1 - u * .4), b.q * (1 - u * .4)); c.fillStyle = b.color; c.fill();} c.globalAlpha = 1;}
    game.over?.(c); if (splash) {const u = (st.now - splash.t0) / 1.5; if (u < 1) splats(c, W, H, k, u, splash.seed); else splash = null;}
  }
  function tick(ms) {if (dead) return; const t = ms / 1000, dt = last ? clamp(t - last, 0, .05) : 0; last = t; st.now += dt; step(dt); draw(); frame = requestAnimationFrame(tick);}
  return st;
}
// The letter that goes into the mailbox at the end of a mile. send() throws it, and draw() shows it on its way.
export function poster(st, S) {
  let t0 = null, flag = 0;
  return {
    get sent() {return t0 !== null;}, get flag() {return flag;},
    send(spot, done) {t0 = st.now; st.pose('throw', .7); S.whoosh(); st.later(.55, () => {const p = spot(); S.place(); S.play('treasure', {volume:.6}); st.sparkle(p.x, p.y, 24); st.pose('cheer', 1.6); st.run(.3, u => {flag = ease(u);}); st.later(.5, done);});},
    draw(c, from, to) {if (t0 !== null && st.now - t0 < .6) {const u = clamp((st.now - t0 - .12) / .43); envelope(c, lerp(from.x, to.x, u), lerp(from.y, to.y, u) - Math.sin(Math.PI * u) * 46 * st.k, 38 * st.k, u * 6);}}
  };
}
// The controller the shell asks for.
export const controls = (st, guide) => ({destroy:st.destroy, key:st.key, lock:st.lock, guide:guide ?? '<span>Just keep typing! A wrong key only waits for the right one, so you never need <kbd>Backspace</kbd></span>'});
export {TAU, INK, lerp};
