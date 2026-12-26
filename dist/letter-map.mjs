// The map of Leo's Letter Run is an enormous envelope with a stamp for each route. Finished routes get a postmark, and
// four postmarks open the last one. The Post Book keeps a player's best for every mile, and the keys worth practicing.
import {TAU, clamp, lerp, ell, rr, line, poly, paint, vertical, star, glow, createSprites, stamp, postmark, crown, envelope, leo, crate, keycap, mailbox, crystal, cart, cottage, rooftop, drawBlot, balloon, loadPainting, HOUSE} from './letter-art.mjs';
import {ROUTES, trickiest} from './letter-engine.mjs';
import {FINGERS, keyFor} from './keys-engine.mjs';
import {ease, readBook, readLog, listing} from './letter-kit.mjs';
import {loadCrew} from './isles-art.mjs';
import {mountStory} from './letter-story.mjs';

const SPOTS = [{wide:[.12, .285], tall:[.25, .185]}, {wide:[.365, .285], tall:[.75, .185]}, {wide:[.61, .285], tall:[.25, .505]}, {wide:[.855, .285], tall:[.75, .505]}, {wide:[.61, .755], tall:[.5, .83]}];
const LAST = 4, TOLD = 'kh-royals-letter-run-story-v1', has = n => n !== null && n !== undefined;
export const postmarks = best => SPOTS.map((_, i) => i < LAST && has(best[i]));
export const blotOpen = best => postmarks(best).filter(Boolean).length === LAST;

// The picture on each stamp, drawn in a 150 × 130 space.
const PICTURES = [
  (g, sprite) => {g.fillStyle = vertical(g, 0, 90, ['#8fd0ff', '#fff0c8']); g.fillRect(0, 0, 150, 130); ell(g, 118, 30, 15, 15); g.fillStyle = '#ffe27a'; g.fill(); ell(g, 40, 104, 90, 40); g.fillStyle = '#8fcf70'; g.fill(); ell(g, 130, 108, 80, 36); g.fillStyle = '#5fae5c'; g.fill(); g.fillStyle = '#e8c88c'; g.fillRect(0, 100, 150, 30); balloon(g, 112, 40, 26, ['#ff8fb0', '#d43d63'], 0, true); line(g, 112, 57, 112, 70, 1.4, '#fff'); keycap(g, 112, 78, 27, 'j', {upper:true}); crate(g, 52, 116, 50); keycap(g, 52, 91, 36, 'f', {upper:true, hot:.5});},
  (g, sprite) => {g.fillStyle = vertical(g, 0, 130, ['#6b3f8f', '#ff7a7a', '#ffcf7a']); g.fillRect(0, 0, 150, 130); ell(g, 74, 74, 24, 24); g.fillStyle = '#fff0b0'; g.fill(); for (const [x, y, seed] of [[-34, 78, 3], [88, 90, 6]]) {const s = rooftop(sprite, seed, 110, 90); g.drawImage(s.canvas, x, y, s.w * .8, s.h * .8);} line(g, 4, 30, 146, 30, 2, '#1b1733'); ['c', 'a', 't'].forEach((c, i) => keycap(g, 38 + i * 37, 47, 30, c, {hot:i ? 0 : .5}));},
  (g, sprite) => {g.fillStyle = vertical(g, 0, 130, ['#123c4f', '#1f7d80', '#0d2136']); g.fillRect(0, 0, 150, 130); glow(g, 92, 56, 78, '#7ff5e6', .6); crystal(g, 24, 116, 50, ['#e5c6ff', '#8a57e0']); crystal(g, 128, 112, 58, ['#8ffff0', '#1f8fa8']); line(g, 0, 114, 150, 104, 6, '#1b1733'); line(g, 0, 114, 150, 104, 3, '#cdd8ee'); cart(g, 74, 108, .72, -.06, .3, c => {for (const [x, y, a] of [[-26, -66, -.3], [4, -72, .1], [28, -65, .4]]) envelope(c, x, y, 36, a);});},
  (g, sprite) => {g.fillStyle = vertical(g, 0, 130, ['#8fd0ff', '#ffe9c0']); g.fillRect(0, 0, 150, 130); g.fillStyle = '#b9b0c9'; g.fillRect(0, 108, 150, 22); for (const [x, seed] of [[-14, 1], [78, 2]]) {const s = cottage(sprite, seed, true); g.drawImage(s.canvas, x, 112 - HOUSE.h * .42, HOUSE.w * .42, HOUSE.h * .42);} envelope(g, 75, 96, 58, -.08);},
  (g, sprite, open, friend) => {g.fillStyle = vertical(g, 0, 130, open ? ['#2b6b7d', '#17324f'] : ['#5a5480', '#2f2a52']); g.fillRect(0, 0, 150, 130); glow(g, 75, 70, 84, '#a98aff', .7); drawBlot(g, 75, 120, friend ? 46 : 50, friend ? {quiet:true, t:.8, mood:'happy', blue:1, arms:1, hat:true, quill:false} : {quiet:true, t:.8, mood:'grin', mail:open ? 1 : 0});}
];

// The Post Book: a page of best results.
function mountBook(host, chapters, close) {
  const book = readBook(), keys = trickiest(readLog()), all = book.flat().filter(Boolean), fastest = Math.max(0, ...all.map(e => e.w || 0)), crowns = all.filter(e => e.p >= 95).length;
  const tricky = keys.length ? 'Keys to practice: '+listing(keys.map(k => '<b>'+(k === '&' ? '&amp;' : k.toUpperCase())+'</b> <small>('+FINGERS[keyFor(k).finger]+')</small>'))+'. They’ll turn up more often.' : all.length ? 'No tricky keys right now. Lovely typing!' : 'Finish a mile, and its stamp will be stuck in here.';
  host.innerHTML = '<h2>Post Book</h2><p class="lr-sum">'+(all.length ? '<b>'+all.length+'</b> of 25 miles · <b>'+crowns+'</b> at 95% or better'+(fastest ? ' · fastest <b>'+fastest+'</b> words a minute' : '') : 'Your best typing goes in here.')+'</p><table class="lr-book"><thead><tr><th scope="col"><span class="qs-sr">Route</span></th>'+[1, 2, 3, 4, 5].map(n => '<th scope="col"><span class="qs-sr">'+'Mile </span>'+n+'</th>').join('')+'</tr></thead><tbody>'+
    ROUTES.map((r, i) => '<tr><th scope="row">'+chapters[i].name+'</th>'+book[i].map((e, n) => '<td title="'+r.miles[n].name.replace(/"/g, '&quot;')+'">'+(e ? '<div class="'+(e.p >= 95 ? 'best' : '')+'"><b>'+e.p+'%</b><small>'+(e.w ? e.w+' wpm' : '–')+'</small></div>' : '<div class="none"><span class="qs-sr">Not yet</span></div>')+'</td>').join('')+'</tr>').join('')+
    '</tbody></table><p class="lr-tricky">'+tricky+'</p><div class="qs-panel-actions"><button type="button" class="button gold" data-close>Back to the map</button></div>';
  const button = host.querySelector('[data-close]'); button.addEventListener('click', close); host.addEventListener('keydown', e => {if (e.key === 'Escape') {e.preventDefault(); close();}}); button.focus({preventScroll:true});
}

export function mountMap(panel, {chapter, best, chapters, reduced, sound, arrived}) {
  const won = postmarks(best), open = blotOpen(best), count = won.filter(Boolean).length, done = has(best[LAST]);
  const crownIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 7 5 4 4-7 4 7 5-4-3 11H6z" fill="currentColor"/></svg>';
  const lead = done ? 'All the mail got through! Run any route again to beat your best.' : open ? 'Four postmarks! Now, about that Blot…' : ['The king’s mail is scattered over four routes. Meadow Road is the best place to start.', 'One route delivered! Where to next?', 'Two routes delivered. The Blot looks worried.', 'Three routes delivered. One more, and we’ll find him!'][count];
  panel.innerHTML = '<h2 id="qs-overlay-title">Leo’s Letter Run</h2><p class="wm-lead">'+lead+'</p><div class="wm-map lr-map"><canvas aria-hidden="true"></canvas>'+SPOTS.map((_, i) => {const ch = chapters[i], score = best[i]; return '<button type="button" class="wm-isle'+(i === LAST ? ' lr-last' : '')+'" data-pick="'+i+'"'+(i !== LAST || open ? '' : ' disabled')+(chapter === i ? ' aria-current="true"' : '')+'><b>'+ch.name+'</b><span>'+(i === LAST && !open ? 'Opens with four postmarks' : ch.skill)+'</span>'+(has(score) ? '<em aria-label="Best '+score+' of 5 crowns">'+crownIcon+score+' / 5</em>' : '')+'</button>';}).join('')+
    '</div><div class="qs-panel-actions wm-actions"><button type="button" class="qs-secondary" data-action="exit">Game library</button><button type="button" class="qs-secondary" data-book>Post Book</button><button type="button" class="qs-secondary" data-story>Watch the story</button></div>';
  const box = panel.querySelector('.wm-map'), canvas = box.querySelector('canvas'), c = canvas.getContext('2d'), buttons = [...box.querySelectorAll('.wm-isle')], events = new AbortController();
  let W = 0, H = 0, k = 1, wide = true, dpr = 1, sprite = null, frame = 0, last = 0, now = 0, dead = false, trip = null, away = null, at = Math.min(chapter, LAST), runner = {x:0, y:0, run:0}, bits = [], mark = has(arrived) && arrived < LAST ? {i:arrived, t0:.7, hit:false} : null;
  const place = i => {const [x, y] = SPOTS[i][wide ? 'wide' : 'tall']; return {x:x * W, y:y * H - (wide ? 27 : 19) * (wide ? 1 : 1)};}, size = i => wide ? {w:134, h:116} : {w:96, h:78};
  const dock = i => {const p = place(i), s = size(i); return wide ? {x:p.x + (i === 3 ? -1 : 1) * (s.w / 2 + 27), y:p.y + s.h / 2 + 6} : {x:i === LAST ? W * .2 : W * .5, y:p.y + s.h / 2 + 8};};
  function fit() {
    const w = box.clientWidth; if (dead || !w || (w === W && sprite)) return; W = w; wide = w >= 620; H = Math.round(wide ? clamp(w * .46, 372, 430) : clamp(innerHeight * .47, 384, 410)); k = wide ? clamp(w / 900, .8, 1.1) : .8; dpr = Math.min(2, window.devicePixelRatio || 1); sprite = createSprites(dpr);
    canvas.style.height = H+'px'; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); buttons.forEach((b, i) => {const [x, y] = SPOTS[i][wide ? 'wide' : 'tall']; b.style.left = x * W+'px'; b.style.top = y * H+'px';}); if (!trip) runner = {...runner, ...dock(at)}; draw();
  }
  // The envelope itself: paper, folds, a striped edge and the address.
  const paper = () => sprite('paper', W, H, g => {
    g.fillStyle = vertical(g, 0, H, ['#4a3a72', '#2c2150']); g.fillRect(0, 0, W, H); const m = wide ? 11 : 7; g.save(); g.shadowColor = '#00000080'; g.shadowBlur = 18; g.shadowOffsetY = 6; rr(g, m, m, W - m * 2, H - m * 2, 14); g.fillStyle = vertical(g, 0, H, ['#fff8e4', '#f1dcae']); g.fill(); g.restore();
    g.save(); rr(g, m, m, W - m * 2, H - m * 2, 14); g.clip(); g.strokeStyle = '#d9bd86'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(m, m); g.lineTo(W / 2, H * .56); g.lineTo(W - m, m); g.moveTo(m, H - m); g.lineTo(W * .4, H * .47); g.moveTo(W - m, H - m); g.lineTo(W * .6, H * .47); g.stroke();
    g.lineWidth = wide ? 15 : 9; const n = Math.round((W + H) * 2 / 34), step = (W + H) * 2 / n; g.setLineDash([step / 3, step * 2 / 3]); for (const [i, color] of ['#d8405a', '#3f6fd8'].entries()) {g.lineDashOffset = -i * step / 2; rr(g, m, m, W - m * 2, H - m * 2, 14); g.strokeStyle = color; g.stroke();} g.setLineDash([]); g.restore();
    if (wide) {g.fillStyle = '#3a3f8f'; g.font = 'italic 700 '+Math.round(19 * k)+'px "Snell Roundhand","Segoe Script","Brush Script MT",cursive'; g.fillText('Everybody', W * .1, H * .68); g.fillText('The Whole Kingdom', W * .1, H * .77); g.fillText('Kingdom Heights', W * .1, H * .86); g.strokeStyle = '#c9ab72'; g.lineWidth = 1.6; for (const u of [.695, .785, .875]) {g.beginPath(); g.moveTo(W * .09, H * u); g.lineTo(W * .33, H * u); g.stroke();} }
  });
  function draw() {
    if (!sprite) return; const t = reduced ? 0 : now; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.lineJoin = c.lineCap = 'round'; c.drawImage(paper().canvas, 0, 0, W, H);
    // The way from one stamp to the next.
    const way = SPOTS.map((_, i) => {const p = place(i); return {x:p.x, y:p.y + size(i).h * .5 - 4};}); c.setLineDash([1, 11]); c.lineWidth = 5; c.strokeStyle = '#c8506a'; c.beginPath(); c.moveTo(way[0].x, way[0].y); if (wide) {c.lineTo(way[3].x, way[3].y); c.bezierCurveTo(way[3].x + 60, H * .72, way[4].x + 160, H * .8, way[4].x, way[4].y);} else for (const i of [1, 2, 3, 4]) c.lineTo(way[i].x, way[i].y); c.stroke(); c.setLineDash([]);
    SPOTS.forEach((_, i) => {
      const p = place(i), s = size(i), hot = buttons[i].matches(':hover,:focus-visible') && !buttons[i].disabled, locked = i === LAST && !open, lift = hot && !reduced ? Math.sin(now * 5) * .012 : 0, art = sprite('stamp'+i+locked, s.w + 40, s.h + 40, g => stamp(g, s.w / 2 + 20, s.h / 2 + 20, s.w, s.h, q => {q.save(); q.scale(s.w / 150, s.h / 130); PICTURES[i](q, sprite, !locked, done); q.restore();}, {faded:locked ? .62 : 0}));
      if (hot || at === i) glow(c, p.x, p.y, s.w * .95, '#ffb52e', hot ? .95 : .55); c.save(); c.translate(p.x, p.y); c.rotate([-.045, .03, -.025, .05, -.02][i] + lift); if (hot) c.scale(1.05, 1.05); c.drawImage(art.canvas, -s.w / 2 - 20, -s.h / 2 - 20, s.w + 40, s.h + 40); if (locked) {rr(c, -15, -4, 30, 24, 5); paint(c, '#ffcf5a', 2.4); c.beginPath(); c.arc(0, -5, 9.5, Math.PI, 0); c.lineWidth = 5; c.strokeStyle = '#1b1733'; c.stroke(); c.lineWidth = 2; c.strokeStyle = '#ffe9a8'; c.stroke(); ell(c, 0, 7, 3, 4); c.fillStyle = '#1b1733'; c.fill();} c.restore();
      if (has(best[i]) && !(mark && mark.i === i && !mark.hit)) postmark(c, p.x - s.w * .24, p.y - s.h * .2, s.h * .27, 'ROYAL');
    });
    if (mark && !mark.hit && now > mark.t0) {const p = place(mark.i), s = size(mark.i), u = clamp((now - mark.t0) / .4); c.save(); c.globalAlpha = Math.min(1, u * 2); const y = lerp(-90, 0, u * u); c.translate(p.x - s.w * .24, p.y - s.h * .2 + y); rr(c, -s.h * .3, -20, s.h * .6, 18, 4); paint(c, '#8a4b22', 2.4); rr(c, -9, -58, 18, 40, 8); paint(c, '#c9803f', 2.4); c.restore();}
    leo(c, runner.x, runner.y, wide ? 74 : 56, {t:now, quiet:reduced, run:runner.run, phase:now * 15});
    for (const q of bits) {const u = q.life / q.max; c.globalAlpha = 1 - u * u; star(c, q.x, q.y, q.q * (1 - u * .5), q.life * 5, q.color); c.globalAlpha = 1;}
  }
  function tick(ms) {
    if (dead) return; const dt = last ? clamp(ms / 1000 - last, 0, .05) : 0; last = ms / 1000; now += dt;
    if (trip) {trip.u = clamp(trip.u + dt / trip.dur); runner.x = lerp(trip.a.x, trip.b.x, trip.u); runner.y = lerp(trip.a.y, trip.b.y, ease(trip.u)); if (trip.u === 1) {const go = trip.done; trip = null; runner.run = 0; go();}}
    if (mark && !mark.hit && now > mark.t0 + .4) {mark.hit = true; const p = place(mark.i), s = size(mark.i); sound.clunk(); sound.play('treasure', {volume:.5}); if (!reduced) for (let i = 0; i < 16; i++) {const a = i / 16 * TAU; bits.push({x:p.x - s.w * .24, y:p.y - s.h * .2, vx:Math.cos(a) * 100, vy:Math.sin(a) * 100, life:0, max:.7, q:6 + i % 4, color:i % 2 ? '#ffd044' : '#ff8fb0'});}}
    for (const q of bits) {q.life += dt; q.x += q.vx * dt; q.y += q.vy * dt;} bits = bits.filter(q => q.life < q.max); if (!away) draw(); frame = requestAnimationFrame(tick);
  }
  // The story or the Post Book takes the map's place until it is closed.
  function swap(name, mount, back) {
    if (away || trip) return; const rest = [...panel.children], host = document.createElement('div'); rest.forEach(e => {e.style.display = 'none';}); host.className = name; panel.append(host); let view = null;
    away = {destroy() {view?.destroy?.();}}; view = mount(host, () => {view?.destroy?.(); away = null; host.remove(); rest.forEach(e => {e.style.display = '';}); fit(); back().focus({preventScroll:true});});
  }
  const tell = which => swap('is-story', (host, close) => mountStory(host, {which, reduced, sound, done() {try {localStorage.setItem(TOLD, 'yes');} catch {} close();}}), () => told ? panel.querySelector('[data-story]') : (told = true, buttons[at]));
  panel.querySelector('[data-story]').addEventListener('click', () => {sound.unlock(); tell(done ? 'both' : 'intro');}, {signal:events.signal});
  panel.querySelector('[data-book]').addEventListener('click', () => {sound.unlock(); swap('lr-pages', (host, close) => mountBook(host, chapters, close), () => panel.querySelector('[data-book]'));}, {signal:events.signal});
  // Arrow keys go to the nearest stamp that way.
  box.addEventListener('keydown', event => {
    const way = {ArrowLeft:[-1, 0], ArrowRight:[1, 0], ArrowUp:[0, -1], ArrowDown:[0, 1]}[event.key], from = buttons.indexOf(document.activeElement); if (!way || from < 0) return; event.preventDefault(); const a = place(from);
    buttons.map((b, i) => {const p = place(i), dx = p.x - a.x, dy = p.y - a.y, along = dx * way[0] + dy * way[1]; return {b, i, along, score:along + (Math.abs(dx * way[1]) + Math.abs(dy * way[0])) * 2};}).filter(o => o.i !== from && !o.b.disabled && o.along > 8).sort((x, y) => x.score - y.score)[0]?.b.focus({preventScroll:true});
  }, {signal:events.signal});
  const observer = new ResizeObserver(fit); observer.observe(box); fit(); loadCrew().catch(() => {}); loadPainting('keys/ch1-farm-dawn.jpg'); frame = requestAnimationFrame(tick);
  let told = true; try {told = localStorage.getItem(TOLD) === 'yes';} catch {} if (!told && !count) tell('intro');
  return {
    fly(i, go) {
      if (trip) return; buttons.forEach((b, n) => b.classList.toggle('going', n === i)); if (i === at) {go(); return;} const a = {x:runner.x, y:runner.y}, b = dock(i); at = i; sound.whoosh(); runner.run = 1; trip = {a, b, u:0, dur:reduced ? .3 : clamp(Math.hypot(a.x - b.x, a.y - b.y) / 460, .5, 1.2), done:go};
    },
    destroy() {dead = true; away?.destroy(); cancelAnimationFrame(frame); observer.disconnect(); events.abort();}
  };
}
