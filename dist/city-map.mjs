// The map of the Sleeping City. It lies on a hill of sand with a curious shape. The crew walks to whichever district is
// chosen, and each one that wakes up gives back a winding key for the Great Heart. A little more sand slides off the
// hill every time. The first visit starts with the story, and a button plays it again.
import {TAU, clamp, lerp, ell, paint, line, vertical, rr, star, poly, SKIES, HOURS, KEYS, ROOFS, makeCityArt, drawNight, house, gear, glow, townsfolk, windingKey, drawLion, drawParty, nightcap, text} from './city-art.mjs';
import {loadCrew} from './isles-art.mjs';
import {mountStory} from './city-story.mjs';
import {ease} from './isles-kit.mjs';

export const SPOTS = [
  {kind:'falls', key:'teal', wide:[.13, .37], tall:[.25, .18]},
  {kind:'lanes', key:'gold', wide:[.375, .325], tall:[.75, .18]},
  {kind:'gears', key:'ruby', wide:[.62, .325], tall:[.25, .51]},
  {kind:'toys', key:'violet', wide:[.865, .37], tall:[.75, .51]},
  {kind:'heart', wide:[.44, .78], tall:[.5, .835]}
];
const HEART = 4, TOLD = 'kh-royals-sleeping-city-story-v1';
export const keysWon = best => SPOTS.map((s, i) => i < HEART && best[i] !== null && best[i] !== undefined);
export const heartOpen = best => keysWon(best).filter(Boolean).length === HEART;

// A small picture of each district with its foot at (x, y), about 130 × s wide. `on` is 0 (asleep) or 1 (awake).
function district(c, kind, x, y, s, on, t, quiet, stone) {
  const e = 2 * s, home = (dx, w, h, o) => house(c, x + dx * s, y, w * s, h * s, {stone, lit:on, edge:e, ...o});
  if (on) glow(c, x, y - 40 * s, 105 * s, '#ffd36a', .55);
  if (kind === 'falls') {
    home(-48, 30, 40, {roof:1, seed:3}); home(49, 30, 48, {roof:0, top:'spire', seed:8});
    for (const [w, h, up] of [[92, 20, 0], [64, 19, 19], [36, 18, 37]]) {rr(c, x - w / 2 * s, y - (up + h) * s, w * s, h * s, 4 * s); paint(c, vertical(c, y - (up + h) * s, y - up * s, stone), e); rr(c, x - (w / 2 - 5) * s, y - (up + h) * s, (w - 10) * s, 6 * s, 3 * s); c.fillStyle = on ? '#8fe9f7' : '#3b4a78'; c.fill();}
    if (on) for (let i = 0; i < 5; i++) {const u = quiet ? i / 5 : (t * .7 + i / 5) % 1, dx = (i - 2) * 9; line(c, x + dx * u * 1.6 * s, y - (58 + Math.sin(u * 3.1) * 14 - u * 46) * s, x + dx * (u + .12) * 1.6 * s, y - (54 + Math.sin(u * 3.1) * 14 - u * 50) * s, 4 * s, '#c9f6ff');}
    ell(c, x, y - 63 * s, 9 * s, 8 * s); paint(c, '#37b3a6', e); line(c, x, y - 70 * s, x, y - 56 * s, 1.4 * s, '#1b1733');
  } else if (kind === 'lanes') {
    home(-44, 34, 52, {roof:2, seed:4}); home(-8, 32, 72, {roof:3, top:'spire', seed:9}); home(30, 34, 46, {roof:0, seed:2, top:'flat'});
    for (const dx of [-64, 9, 56]) {line(c, x + dx * s, y, x + dx * s, y - 42 * s, 4 * s, '#1b1733'); if (on) glow(c, x + dx * s, y - 48 * s, 26 * s, '#ffc23a', 1); rr(c, x + (dx - 6) * s, y - 57 * s, 12 * s, 16 * s, 3 * s); paint(c, on ? '#ffe27a' : '#3b4470', e);}
  } else if (kind === 'gears') {
    home(-44, 28, 38, {roof:0, seed:6, top:'flat'}); home(2, 42, 92, {roof:1, seed:7, top:'dome'}); home(48, 26, 32, {roof:2, seed:3});
    const a = quiet || !on ? .2 : t * .8; gear(c, x + 27 * s, y - 58 * s, 19 * s, 14, a, undefined, {plain:true, edge:e * .8}); gear(c, x + 27 * s + 30 * s * .86, y - 58 * s + 30 * s * .5, 11.5 * s, 8, -a * 14 / 8 + .1, KEYS.teal, {plain:true, edge:e * .8});
  } else if (kind === 'toys') {
    home(-46, 30, 60, {roof:3, seed:5, top:'spire'}); rr(c, x - 28 * s, y - 50 * s, 82 * s, 51 * s, 4 * s); paint(c, vertical(c, y - 50 * s, y, stone), e); rr(c, x - 21 * s, y - 28 * s, 42 * s, 20 * s, 3 * s); paint(c, on ? '#ffe08a' : '#232a55', e); rr(c, x + 27 * s, y - 31 * s, 19 * s, 32 * s, 3 * s); paint(c, '#7a4a2b', e);
    for (let i = 0; i < 6; i++) {c.beginPath(); c.moveTo(x + (-31 + i * 14.6) * s, y - 48 * s); c.lineTo(x + (-16.4 + i * 14.6) * s, y - 48 * s); c.lineTo(x + (-16.4 + i * 14.6) * s, y - 38 * s); c.arc(x + (-23.7 + i * 14.6) * s, y - 38 * s, 7.3 * s, 0, Math.PI); c.closePath(); paint(c, i % 2 ? '#fff4da' : '#e2574c', e * .8);}
    for (const [i, dx] of [-12, 1, 14].entries()) {ell(c, x + dx * s, y - 14 * s, 5 * s, 5.5 * s); paint(c, ROOFS[i][0], e * .7);} townsfolk(c, x + 12 * s, y - 49 * s, 34 * s, t, {awake:on, color:0, quiet});
  }
}
// The door to the Great Heart, with a place for each key. `open` lights it up.
function drawDoor(c, x, y, s, keys, open, t, quiet, stone) {
  const beat = quiet || !open ? 0 : Math.max(0, Math.sin(t * 5)) * .09; if (open) glow(c, x, y - 24 * s, 88 * s, '#ff9a5c', .75);
  c.beginPath(); c.moveTo(x - 46 * s, y); c.lineTo(x - 46 * s, y - 38 * s); c.arc(x, y - 38 * s, 46 * s, Math.PI, 0); c.lineTo(x + 46 * s, y); c.closePath(); paint(c, vertical(c, y - 84 * s, y, stone), 2.4 * s);
  c.beginPath(); c.moveTo(x - 25 * s, y); c.lineTo(x - 25 * s, y - 34 * s); c.arc(x, y - 34 * s, 25 * s, Math.PI, 0); c.lineTo(x + 25 * s, y); c.closePath(); paint(c, open ? '#7a2338' : '#1d2250', 2 * s);
  c.save(); c.translate(x, y - 27 * s); c.scale(1 + beat, 1 + beat); heart(c, 14 * s); paint(c, open ? '#ff6a5c' : '#4a5086', 2 * s); c.restore();
  keys.forEach((k, i) => {const p = socket(x, y, s, i); windingKey(c, p.x, p.y, 8.5 * s, k ? k : SPOTS[i].key, 0, !k);});
}
const socket = (x, y, s, i) => {const a = Math.PI * (1.12 + i * .2533); return {x:x + Math.cos(a) * 36 * s, y:y - 38 * s + Math.sin(a) * 36 * s};};
export function heart(c, q) {c.beginPath(); c.moveTo(0, q); c.bezierCurveTo(-q * 1.5, -q * .05, -q * .95, -q * 1.15, 0, -q * .45); c.bezierCurveTo(q * .95, -q * 1.15, q * 1.5, -q * .05, 0, q); c.closePath();}

export function mountMap(panel, {chapter, best, chapters, reduced, sound, arrived}) {
  const won = keysWon(best), open = heartOpen(best), count = won.filter(Boolean).length, done = best[HEART] !== null && best[HEART] !== undefined, hour = done ? 'day' : HOURS[Math.min(count, 3)];
  const crown = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 7 5 4 4-7 4 7 5-4-3 11H6z" fill="currentColor"/></svg>';
  const lead = done ? 'The city is wide awake. Go anywhere you like!' : open ? 'All four keys are home. The Great Heart is open!' :
    ['Everyone’s asleep! Four districts, four winding keys. Start anywhere you like.', 'One key found. Did that hill just move?', 'Two keys found. What’s that under the sand?', 'Three keys found. This is a very odd hill…'][count];
  panel.innerHTML = '<h2 id="qs-overlay-title">The Sleeping City</h2><p class="wm-lead">'+lead+'</p><div class="wm-map sc-map"><canvas aria-hidden="true"></canvas>'+SPOTS.map((spot, i) => {
    const ch = chapters[i], ready = ch && (i !== HEART || open), score = best[i];
    return '<button type="button" class="wm-isle'+(i === HEART ? ' wm-storm sc-heart' : '')+'" data-pick="'+i+'"'+(ready ? '' : ' disabled')+(chapter === i ? ' aria-current="true"' : '')+'><b>'+(ch ? ch.name : 'Still asleep')+'</b><span>'+
      (i === HEART && !open ? 'Opens with four keys' : ch ? ch.skill : 'Coming soon')+'</span>'+(score !== null && score !== undefined ? '<em aria-label="Best '+score+' of 5 crowns">'+crown+score+' / 5</em>' : '')+'</button>';
  }).join('')+'</div><div class="qs-panel-actions wm-actions"><button type="button" class="qs-secondary" data-action="exit">Game library</button><button type="button" class="qs-secondary" data-story>Watch the story</button></div>';
  const box = panel.querySelector('.wm-map'), canvas = box.querySelector('canvas'), c = canvas.getContext('2d'), buttons = [...box.querySelectorAll('.wm-isle')], events = new AbortController();
  let W = 0, H = 0, k = 1, wide = true, dpr = 1, art = null, frame = 0, last = 0, now = 0, dead = false, trip = null, tale = null, at = Math.min(chapter, SPOTS.length - 1), crew = {x:0, y:0, face:1, run:false}, gift = null, bits = [];
  if (arrived !== null && arrived !== undefined && arrived < HEART) gift = {i:arrived, t0:.7};
  const place = i => {const [x, y] = SPOTS[i][wide ? 'wide' : 'tall']; return {x:x * W, y:y * H};}, size = () => (wide ? 1 : .72) * k;
  const foot = i => {const p = place(i); return {x:p.x, y:p.y + (i === HEART ? wide ? 18 : 6 : wide ? 33 : 19) * k};};
  // The crew waits beside its district, on the side with room.
  const dock = i => {const f = foot(i); return wide ? {x:f.x + (i === HEART ? -112 : f.x > W * .8 ? -92 : 92) * k, y:f.y + (i === HEART ? 22 : 8) * k} : {x:i === HEART ? W * .17 : W * .5, y:f.y + (i === HEART ? 10 : 2) * k};};
  const door = () => {const f = foot(HEART); return {...f, s:(wide ? 1.12 : .66) * k};}, slot = i => {const d = door(); return socket(d.x, d.y, d.s, i);};
  const lion = () => wide ? {x:W * .46, y:H * 1.05, s:W / 730} : {x:W * .455, y:H * 1.01, s:W / 740};
  function fit() {
    const w = box.clientWidth; if (dead || !w || (w === W && art)) return;
    W = w; wide = w >= 620; H = Math.round(wide ? clamp(w * .48, 350, 450) : clamp(innerHeight * .47, 356, 400)); k = wide ? clamp(w / 900, .72, 1.1) : .86; dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.style.height = H+'px'; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); art = makeCityArt(hour, k, dpr);
    buttons.forEach((b, i) => {const p = place(i); b.style.left = p.x+'px'; b.style.top = p.y+'px';}); if (!trip) crew = {...crew, ...dock(at)}; draw();
  }
  function ridge(points, colors) {
    c.beginPath(); c.moveTo(-4, H + 4); c.lineTo(-4, points[0][1] * H); points.forEach(([x, y], i) => {const [u, v] = points[i + 1] || [1.02, y]; c.quadraticCurveTo(x * W, y * H, (x + u) / 2 * W, (y + v) / 2 * H);}); c.lineTo(W + 4, H + 4); c.closePath(); c.fillStyle = vertical(c, Math.min(...points.map(p => p[1])) * H, H, colors); c.fill(); c.lineWidth = 2.4 * k; c.strokeStyle = colors[0]; c.stroke();
  }
  // Where the sand has slid away, in the lion's own measurements: [x, y up from his feet, how big].
  const BARE = [[-196, 26, 56, 40], [146, 26, 70, 40], [200, 142, 46, 44], [262, 74, 92, 84]];
  function hill() {
    const L = lion(), sand = art.sky.sand, t = reduced ? 0 : now;
    if (done) {drawLion(c, L.x, L.y, L.s, {t:now, quiet:reduced, open:1, smile:1}); return;}
    ridge(wide ? [[0, .64], [.07, .47], [.2, .455], [.38, .4], [.62, .4], [.76, .43], [.88, .455], [.97, .62], [1.02, .76]] : [[0, .9], [.09, .78], [.3, .755], [.62, .755], [.74, .76], [.82, .74], [.93, .78], [1.02, .95]], [sand[0], sand[1], sand[2]]);
    BARE.forEach(([x, up, q, h], i) => {
      if (!won[i]) return; c.save(); const blob = grow => {c.beginPath(); for (let n = 0; n <= 28; n++) {const a = n / 28 * TAU, r = 1 + Math.sin(a * 3 + i) * .08 + Math.sin(a * 5 + i * 2) * .05; c.lineTo(L.x + (x + Math.cos(a) * (q * r + grow)) * L.s, L.y - (up + Math.sin(a) * (h * r + grow)) * L.s);} c.closePath();};
      blob(5); c.fillStyle = sand[2]; c.fill(); blob(0); c.clip(); drawLion(c, L.x, L.y, L.s, {t:now, quiet:reduced}); c.restore(); blob(0); c.lineWidth = 3 * k; c.strokeStyle = sand[0]; c.stroke();
    });
    // The tip of a striped something, poking out of the sand.
    const p = {x:L.x + (wide ? 338 : 330) * L.s, y:L.y - (wide ? 176 : 186) * L.s}; c.save(); c.translate(p.x, p.y); c.rotate(.5 + Math.sin(t * 1.1) * .05); for (let i = 0; i < 4; i++) {const q = (22 - i * 4.6) * L.s, u = i * 13 * L.s; poly(c, [[u, -q], [u + 13 * L.s, -q + 4.6 * L.s], [u + 13 * L.s, q - 4.6 * L.s], [u, q]]); paint(c, i % 2 ? '#fff6e2' : '#d8405a', 2 * k);} ell(c, 58 * L.s, 0, 11 * L.s, 11 * L.s); paint(c, '#fffaf0', 2 * k); c.restore();
    ell(c, p.x - 4 * L.s, p.y + 12 * L.s, 34 * L.s, 15 * L.s); c.fillStyle = sand[0]; c.fill();
  }
  function draw() {
    if (!art) return; const t = reduced ? 0 : now, stone = art.sky.stone, s = size(); c.setTransform(dpr, 0, 0, dpr, 0, 0); drawNight(c, art, {W, H, k, t:now, quiet:reduced, ground:H * (wide ? .5 : .24)});
    if (!wide) {ridge([[0, .29], [.25, .262], [.5, .29], [.75, .262], [1.02, .3]], [art.sky.sand[0], art.sky.sand[1], art.sky.sand[1]]); ridge([[0, .62], [.25, .592], [.5, .63], [.75, .592], [1.02, .62]], [art.sky.sand[0], art.sky.sand[1], art.sky.sand[2]]);}
    if (done && wide) ridge([[0, .8], [.5, .74], [1.02, .8]], [art.sky.sand[0], art.sky.sand[1], art.sky.sand[2]]);
    hill();
    SPOTS.forEach((spot, i) => {
      const f = foot(i), hot = buttons[i].matches(':hover,:focus-visible') && !buttons[i].disabled; if (hot || at === i) glow(c, f.x, f.y - 36 * s, 118 * s, '#fff3b0', hot ? .75 : .35);
      if (i === HEART) {const d = door(); drawDoor(c, d.x, d.y, d.s, SPOTS.slice(0, HEART).map((q, n) => won[n] && !(gift && gift.i === n) ? q.key : null), open, now, reduced, stone); return;}
      if (done) {rr(c, f.x - 74 * s, f.y - 3 * s, 148 * s, 12 * s, 6 * s); paint(c, stone[0], 2 * s);}
      district(c, spot.kind, f.x, f.y, s, won[i] ? 1 : 0, now + i * 3, reduced, stone);
      townsfolk(c, f.x - 66 * s * (i % 2 ? -1 : 1), f.y + 6 * s, 31 * s, now + i, {awake:won[i] ? 1 : 0, color:i + 1, quiet:reduced});
    });
    drawParty(c, crew.x, crew.y, (wide ? 62 : 46) * k, {t:now, quiet:reduced, face:crew.face, run:crew.run, wide:.9});
    if (gift && gift.x !== undefined) {glow(c, gift.x, gift.y, 34 * k, KEYS[SPOTS[gift.i].key][1], .9); windingKey(c, gift.x, gift.y, 15 * k, SPOTS[gift.i].key, gift.a);}
    for (const q of bits) {const u = q.life / q.max; c.globalAlpha = 1 - u * u; star(c, q.x, q.y, q.q * (1 - u * .5), q.life * 5, q.color); c.globalAlpha = 1;}
  }
  function burst(x, y, colors) {if (!reduced) for (let i = 0; i < 18; i++) {const a = i / 18 * TAU; bits.push({x, y, vx:Math.cos(a) * 90 * k, vy:Math.sin(a) * 90 * k, life:0, max:.8, q:(5 + i % 4) * k, color:colors[i % colors.length]});}}
  function tick(ms) {
    if (dead) return; const dt = last ? clamp(ms / 1000 - last, 0, .05) : 0; last = ms / 1000; now += dt;
    if (trip) {trip.u = clamp(trip.u + dt / trip.dur); const u = trip.u, {a, b} = trip; crew.x = lerp(a.x, b.x, u); crew.y = lerp(a.y, b.y, ease(u)) - Math.sin(Math.PI * u) * 12 * k; if (u === 1) {const go = trip.done; trip = null; crew.run = false; go();}}
    if (gift && now > gift.t0) {
      const u = clamp((now - gift.t0) / (reduced ? .5 : 1.3)), to = slot(gift.i); gift.x = lerp(crew.x, to.x, ease(u)); gift.y = lerp(crew.y - 40 * k, to.y, ease(u)) - Math.sin(Math.PI * u) * 70 * k; gift.a = (1 - u) * 7;
      if (u === 1) {burst(to.x, to.y, [KEYS[SPOTS[gift.i].key][1], '#fff']); sound.play('key-turn'); sound.play('treasure', {volume:.5}); gift = null;}
    }
    for (const q of bits) {q.life += dt; q.x += q.vx * dt; q.y += q.vy * dt;} bits = bits.filter(q => q.life < q.max);
    if (!tale) draw(); frame = requestAnimationFrame(tick);
  }
  // The story takes the map's place until it ends.
  function tell(which) {
    if (tale || trip) return;
    const rest = [...panel.children], host = document.createElement('div'); rest.forEach(e => {e.style.display = 'none';}); host.className = 'is-story'; panel.append(host);
    tale = mountStory(host, {which, reduced, sound, done() {
      tale.destroy(); tale = null; host.remove(); rest.forEach(e => {e.style.display = '';}); try {localStorage.setItem(TOLD, 'yes');} catch {}
      fit(); (told ? panel.querySelector('[data-story]') : buttons[at]).focus({preventScroll:true}); told = true;
    }});
  }
  panel.querySelector('[data-story]').addEventListener('click', () => {sound.unlock(); tell(done ? 'both' : 'intro');}, {signal:events.signal});
  // Arrow keys go to the nearest district that way.
  box.addEventListener('keydown', event => {
    const way = {ArrowLeft:[-1, 0], ArrowRight:[1, 0], ArrowUp:[0, -1], ArrowDown:[0, 1]}[event.key], from = buttons.indexOf(document.activeElement); if (!way || from < 0) return; event.preventDefault();
    const a = place(from), next = buttons.map((b, i) => {const p = place(i), dx = p.x - a.x, dy = p.y - a.y, along = dx * way[0] + dy * way[1], off = Math.abs(dx * way[1]) + Math.abs(dy * way[0]); return {b, i, score:along + off * 2, along};}).filter(o => o.i !== from && !o.b.disabled && o.along > 8).sort((x, y) => x.score - y.score)[0];
    next?.b.focus({preventScroll:true});
  }, {signal:events.signal});
  const observer = new ResizeObserver(fit); observer.observe(box); fit(); loadCrew().catch(() => {}); frame = requestAnimationFrame(tick);
  let told = true; try {told = localStorage.getItem(TOLD) === 'yes';} catch {}
  if (!told && !count) tell('intro');
  return {
    fly(i, done) {
      if (trip) return; buttons.forEach(b => {b.classList.toggle('going', Number(b.dataset.pick) === i);}); if (i === at) {done(); return;}
      const a = {x:crew.x, y:crew.y}, b = dock(i); at = i; sound.whoosh(); crew.run = true; crew.face = b.x < a.x ? -1 : 1; trip = {a, b, u:0, dur:reduced ? .35 : clamp(Math.hypot(a.x - b.x, a.y - b.y) / (420 * k), .55, 1.3), done};
    },
    destroy() {dead = true; tale?.destroy(); cancelAnimationFrame(frame); observer.disconnect(); events.abort();}
  };
}
