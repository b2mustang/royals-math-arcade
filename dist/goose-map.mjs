// The map of the Great Goose Chase: four places around the farm and the old barn on the hill. Each place that's
// finished gives up a clue, and the clues go up on the case board. All four start the chase.
import {TAU, clamp, lerp, ell, paint, line, vertical, rr, poly, star, text, glow, HOURS, makeFarm, drawFarm, autumnTree, driftLeaves, drawParty, pawprint, fennel, marigold, gosling, clue, CLUES, clock, basket, barn, windmill, stall, bunting, beanstalk, loadFolk} from './goose-art.mjs';
import {loadCrew} from './isles-art.mjs';
import {mountStory} from './goose-story.mjs';
import {ease} from './isles-kit.mjs';

export const SPOTS = [
  {kind:'fair', clue:'blanket', wide:[.135, .4], tall:[.25, .18]},
  {kind:'mill', clue:'corn', wide:[.378, .4], tall:[.75, .18]},
  {kind:'stalk', clue:'straw', wide:[.622, .4], tall:[.25, .465]},
  {kind:'river', clue:'lantern', wide:[.865, .4], tall:[.75, .465]},
  {kind:'chase', wide:[.655, .81], tall:[.5, .745]}
];
const CHASE = 4, TOLD = 'kh-royals-goose-chase-story-v1', has = v => v !== null && v !== undefined;
export const cluesFound = best => SPOTS.map((s, i) => i < CHASE && has(best[i]));
export const chaseOpen = best => cluesFound(best).filter(Boolean).length === CHASE;

// A small picture of each place with its foot at (x, y), about 130 × s wide.
function place(c, kind, x, y, s, t, quiet, k) {
  if (kind === 'fair') {
    for (const [i, dx] of [-36, 34].entries()) stall(c, x + dx * s, y, 58 * s, 62 * s, [['#e2574c', '#fff4da'], ['#3f8fe0', '#fff4da']][i], {goods() {for (let n = 0; n < 3; n++) basket(c, 10, x + (dx + (n - 1) * 15) * s, y - 19 * s, 13 * s, {tag:false});}});
    for (const [i, [dx, dy, color]] of [[-48, 94, '#ff6a78'], [-14, 108, '#ffc23a'], [20, 99, '#5fb4ff'], [52, 86, '#8fd46a']].entries()) {const by = y - dy * s + (quiet ? 0 : Math.sin(t * 1.4 + i * 1.7) * 4 * s), bx = x + dx * s; line(c, bx, by + 12 * s, bx, by + 27 * s, 1.2 * s, '#fff'); ell(c, bx, by, 11 * s, 13 * s); paint(c, color, 1.6 * s); ell(c, bx - 4 * s, by - 5 * s, 2.6 * s, 3.4 * s); c.fillStyle = '#ffffffb0'; c.fill(); basket(c, 1, bx, by + 36 * s, 13 * s, {tag:false});}
  } else if (kind === 'mill') {
    windmill(c, x + 6 * s, y, 104 * s, quiet ? .35 : t * .6, {lit:1}); for (const [dx, q] of [[-46, 1], [-28, .84]]) {ell(c, x + dx * s, y - 12 * q * s, 11 * q * s, 13 * q * s); paint(c, '#e6c48e', 1.8 * s); line(c, x + (dx - 5) * s, y - 22 * q * s, x + (dx + 5) * s, y - 22 * q * s, 3 * s, '#7a4a2f');}
  } else if (kind === 'stalk') {
    beanstalk(c, x + 8 * s, y, y - 118 * s, 10 * s, t, quiet, s * .8); for (const [dx, dy, q] of [[-10, 116, 20], [18, 124, 24], [42, 116, 18], [14, 108, 26]]) {ell(c, x + dx * s, y - dy * s, q * s, q * .62 * s); c.fillStyle = '#ffffffe8'; c.fill();}
    for (const [dx, q] of [[-44, 12], [-24, 9], [46, 11]]) {for (const u of [-.5, .5, 0]) {ell(c, x + (dx + u * q) * s, y - q * .8 * s, q * .62 * s, q * .8 * s); paint(c, u ? '#e8772a' : '#ff9a3c', 1.4 * s);} line(c, x + dx * s, y - q * 1.6 * s, x + (dx + 2) * s, y - q * 2 * s, 2.6 * s, '#4f8a3a');}
  } else if (kind === 'river') {
    c.beginPath(); c.moveTo(x - 66 * s, y - 16 * s); c.quadraticCurveTo(x, y - 32 * s, x + 66 * s, y - 16 * s); c.quadraticCurveTo(x + 76 * s, y + 4 * s, x + 50 * s, y + 9 * s); c.lineTo(x - 50 * s, y + 9 * s); c.quadraticCurveTo(x - 76 * s, y + 4 * s, x - 66 * s, y - 16 * s); c.closePath(); paint(c, vertical(c, y - 26 * s, y + 9 * s, ['#9fdcf0', '#3f97c8']), 1.8 * s); for (let i = 0; i < 5; i++) {const u = quiet ? i / 5 : (t * .22 + i / 5) % 1; line(c, x + (-46 + u * 84) * s, y + (i % 3 * 5 - 5) * s, x + (-34 + u * 84) * s, y + (i % 3 * 5 - 5) * s, 1.8 * s, '#ffffffa0');}
    c.beginPath(); c.moveTo(x - 66 * s, y - 8 * s); c.lineTo(x - 66 * s, y - 40 * s); c.quadraticCurveTo(x, y - 62 * s, x + 66 * s, y - 40 * s); c.lineTo(x + 66 * s, y - 8 * s); c.lineTo(x + 54 * s, y - 8 * s); c.arc(x + 34 * s, y - 8 * s, 18 * s, 0, Math.PI, true); c.lineTo(x - 16 * s, y - 8 * s); c.arc(x - 34 * s, y - 8 * s, 18 * s, 0, Math.PI, true); c.closePath(); paint(c, vertical(c, y - 58 * s, y, ['#ead9bd', '#b99a78']), 2 * s); clock(c, x, y - 48 * s, 21 * s, 630 + (quiet ? 0 : Math.floor(t / 4) * 5));
  }
}

export function mountMap(panel, {chapter, best, chapters, reduced, sound, arrived}) {
  const won = cluesFound(best), open = chaseOpen(best), count = won.filter(Boolean).length, done = has(best[CHASE]), hour = done ? 'noon' : HOURS[Math.min(count, 4)];
  const crown = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 7 5 4 4-7 4 7 5-4-3 11H6z" fill="currentColor"/></svg>';
  const first = CLUES[SPOTS[won.indexOf(true)]?.clue]?.name, lead = done ? 'Case closed! Go anywhere you like. The goslings will come too.' : open ? 'All four clues are up! And there goes Fennel, over the hill. After that fox!' :
    ['Marigold is missing! Search the four places for clues, in any order.', first+'! Now, why would Fennel want that?', 'Two clues now. What would Fennel want with those?', 'Three clues! If you had all of those things, what would you make?'][count];
  panel.innerHTML = '<h2 id="qs-overlay-title">The Great Goose Chase</h2><p class="wm-lead">'+lead+'</p><div class="wm-map gc-map"><canvas aria-hidden="true"></canvas>'+SPOTS.map((spot, i) => {
    const ch = chapters[i], ready = ch && (i !== CHASE || open), score = best[i];
    return '<button type="button" class="wm-isle'+(i === CHASE ? ' wm-storm gc-barn' : '')+'" data-pick="'+i+'"'+(ready ? '' : ' disabled')+(chapter === i ? ' aria-current="true"' : '')+'><b>'+ch.name+'</b><span>'+(i === CHASE && !open ? 'Opens with four clues' : ch.skill)+'</span>'+(has(score) ? '<em aria-label="Best '+score+' of 5 crowns">'+crown+score+' / 5</em>' : '')+'</button>';
  }).join('')+'</div><p class="sr-only">Clues found: '+(count ? SPOTS.filter((s, i) => won[i]).map(s => CLUES[s.clue].name.toLowerCase()+' from '+CLUES[s.clue].where).join(', ') : 'none yet')+'.</p><div class="qs-panel-actions wm-actions"><button type="button" class="qs-secondary" data-action="exit">Game library</button><button type="button" class="qs-secondary" data-story>Watch the story</button></div>';
  const box = panel.querySelector('.wm-map'), canvas = box.querySelector('canvas'), c = canvas.getContext('2d'), buttons = [...box.querySelectorAll('.wm-isle')], events = new AbortController();
  let W = 0, H = 0, k = 1, wide = true, dpr = 1, art = null, frame = 0, last = 0, now = 0, dead = false, trip = null, tale = null, at = Math.min(chapter, SPOTS.length - 1), crew = {x:0, y:0, face:1, run:false}, trail = [], gift = null, bits = [];
  if (has(arrived) && arrived < CHASE && won[arrived]) gift = {i:arrived, t0:.7};
  const spotAt = i => {const [x, y] = SPOTS[i][wide ? 'wide' : 'tall']; return {x:x * W, y:y * H};}, size = () => (wide ? 1.08 : .74) * k;
  const foot = i => {const p = spotAt(i); return {x:p.x, y:p.y + (i === CHASE ? wide ? 16 : 6 : wide ? 34 : 19) * k};};
  // The crew waits beside its place, on the side with room.
  const dock = i => {const f = foot(i); return wide ? {x:i === CHASE ? f.x - 118 * k : f.x + (i === 3 ? -112 : 116) * k, y:f.y + (i === CHASE ? 24 : 26) * k} : {x:i === CHASE ? W * .24 : W * .5, y:f.y + (i === CHASE ? 6 : 14) * k};};
  // The case board stands at the bottom left, or along the bottom on a phone.
  const board = () => wide ? {x:W * .035, y:H * .685, w:W * .335, h:H * .25} : {x:W * .03, y:H * .885, w:W * .94, h:H * .1}, slot = i => {const b = board(); return wide ? {x:b.x + b.w * (.14 + i * .24), y:b.y + b.h * .645, q:Math.min(b.h * .46, b.w * .17)} : {x:b.x + b.w * (.39 + i * .175), y:b.y + b.h * .5, q:b.h * .74};};
  function fit() {
    const w = box.clientWidth; if (dead || !w || (w === W && art)) return;
    W = w; wide = w >= 620; H = Math.round(wide ? clamp(w * .5, 370, 470) : clamp(innerHeight * .56, 404, 460)); k = wide ? clamp(w / 900, .72, 1.1) : .86; dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.style.height = H+'px'; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); art = makeFarm(hour, k, dpr);
    buttons.forEach((b, i) => {const p = spotAt(i); b.style.left = p.x+'px'; b.style.top = p.y+'px';}); if (!trip) crew = {...crew, ...dock(at)}; draw();
  }
  // Lanes from place to place, with everything joined to the hill in the middle.
  function lanes() {
    const {path} = art.sky, ends = SPOTS.map((s, i) => {const f = foot(i); return {x:f.x, y:f.y + 10 * k};}), mid = wide ? {x:W * .5, y:H * .635} : null, hub = wide ? [[ends[0], mid], [ends[1], mid], [ends[2], mid], [ends[3], mid], [mid, ends[4]]] : [[ends[0], ends[1]], [ends[1], ends[3]], [ends[0], ends[2]], [ends[2], ends[3]], [{x:W * .5, y:ends[2].y}, ends[4]]];
    for (const [q, color] of [[17, path[1]], [12, path[0]]]) {c.lineCap = 'round'; c.lineWidth = q * k * (wide ? 1 : .8); c.strokeStyle = color; for (const [a, b] of hub) {c.beginPath(); c.moveTo(a.x, a.y); if (wide) c.quadraticCurveTo((a.x + b.x) / 2 + (b.y - a.y) * .2, Math.max(a.y, b.y) - 6 * k, b.x, b.y); else c.bezierCurveTo(a.x + 12 * k, (a.y + b.y) / 2 + 12 * k, b.x - 12 * k, (a.y + b.y) / 2 + 12 * k, b.x, b.y); c.stroke();}}
    if (!done) for (let i = 0; i < 6; i++) {const u = i / 6, a = wide ? mid : {x:W * .5, y:ends[2].y + 12 * k}, b = ends[4]; pawprint(c, lerp(a.x, b.x, u) + (i % 2 ? 5 : -5) * k, lerp(a.y, b.y, u) - (i % 2 ? 2 : 0) * k, 8 * k, wide ? 2.1 : Math.PI);}
  }
  function drawBoard() {
    const b = board(), m = 6 * k; if (wide) for (const u of [.12, .88]) {rr(c, b.x + b.w * u - 5 * k, b.y + b.h - 4, 10 * k, H - b.y - b.h + 10, 2 * k); paint(c, '#7a4a2f', 2 * k);} rr(c, b.x, b.y, b.w, b.h, 9 * k); paint(c, vertical(c, b.y, b.y + b.h, ['#c98a4a', '#8a5530']), 2.4 * k); rr(c, b.x + m, b.y + m, b.w - m * 2, b.h - m * 2, 5 * k); paint(c, '#e8c691', 1.6 * k);
    if (wide) text(c, done ? 'CASE CLOSED!' : 'THE CASE BOARD', b.x + b.w / 2, b.y + 20 * k, 17 * k, '#c81e3c', '#fff4da'); else {text(c, done ? 'CASE' : 'THE', b.x + b.w * .165, b.y + b.h * .32, 13 * k, '#c81e3c', '#fff4da'); text(c, done ? 'CLOSED!' : 'CLUES', b.x + b.w * .165, b.y + b.h * .68, 17 * k, '#c81e3c', '#fff4da');}
    SPOTS.slice(0, CHASE).forEach((s, i) => {const p = slot(i), got = won[i] && !(gift && gift.i === i); clue(c, s.clue, p.x, p.y, p.q, got ? (i % 2 ? .06 : -.06) : 0, !got); if (got && wide) {ell(c, p.x, p.y - p.q * .62, 4 * k, 4 * k); paint(c, '#e2374c', 1.4 * k);}});
  }
  function draw() {
    if (!art) return; const s = size(), t = reduced ? 0 : now; c.setTransform(dpr, 0, 0, dpr, 0, 0); drawFarm(c, art, {W, H, k, t:now, quiet:reduced, ground:H * (wide ? .36 : .15), scroll:0, trees:wide ? 4 : 0, castle:true, castleAt:.5}); lanes();
    const order = SPOTS.map((q, i) => i).sort((a, b) => foot(a).y - foot(b).y); for (const [x, y, q, kind, hue] of wide ? [[.955, .74, 1.2, 2, 'gold'], [.43, .84, 1, 0, 'orange'], [.89, .97, 1.1, 1, 'red']] : [[.06, .7, .8, 1, 'red'], [.94, .7, .85, 0, 'orange']]) autumnTree(c, art, x * W, y * H, q * k, kind, hue, Math.sin(t * .9 + x * 9) * .015);
    order.forEach(i => {
      const f = foot(i), hot = buttons[i].matches(':hover,:focus-visible') && !buttons[i].disabled; if (hot || at === i) glow(c, f.x, f.y - 40 * s, 112 * s, '#fff3b0', hot ? .85 : .45);
      if (i === CHASE) {const q = (wide ? 108 : 66) * k; if (open && !done) {const u = reduced ? .4 : (now * .16) % 1; fennel(c, f.x + q * (1.7 - u * 1.3), f.y + 8 * k, (wide ? 56 : 42) * k, {t:now, quiet:reduced, run:1, phase:now * 12, face:-1, mood:'worried', carry:(g, w) => clue(g, 'lantern', 0, w * .125, w * .26)});} barn(c, f.x, f.y, q, {lit:done ? 1 : open ? .7 : count >= 2 ? .35 : 0, open:done ? 1 : 0}); if (done) {marigold(c, f.x + q * (wide ? .92 : 1.15), f.y + 12 * k, (wide ? 68 : 52) * k, {t:now, quiet:reduced, face:-1, mood:'happy'}); fennel(c, f.x - q * .02, f.y + 7 * k, (wide ? 60 : 44) * k, {t:now, quiet:reduced, mood:'happy', medal:true});} return;}
      place(c, SPOTS[i].kind, f.x, f.y, s, now + i * 3, reduced, k);
      if (won[i]) {const fx = f.x - 60 * s, fy = f.y + 4 * s; line(c, fx, fy, fx, fy - 48 * s, 3 * s, '#7a4a2f'); poly(c, [[fx, fy - 48 * s], [fx + 24 * s, fy - 40 * s], [fx, fy - 31 * s]]); paint(c, '#ffd044', 1.6 * s);}
    });
    const chicks = () => done && trail.forEach((p, i) => gosling(c, p.x, p.y, 21 * k * (wide ? 1.1 : .9), {t:now, quiet:reduced, face:p.face, run:crew.run ? 1 : 0, phase:now * 14 + i, happy:i % 2 === 0, bib:i})); drawBoard(); if (wide) chicks();
    drawParty(c, crew.x, crew.y, (wide ? 62 : 45) * k, {t:now, quiet:reduced, face:crew.face, run:crew.run, wide:.9}); driftLeaves(c, {W, H, k, t:now, quiet:reduced}, 7); if (!wide) chicks();
    if (gift && gift.x !== undefined) {glow(c, gift.x, gift.y, 46 * k, CLUES[SPOTS[gift.i].clue].color, .9); clue(c, SPOTS[gift.i].clue, gift.x, gift.y, gift.q, gift.a);}
    for (const q of bits) {const u = q.life / q.max; c.globalAlpha = 1 - u * u; star(c, q.x, q.y, q.q * (1 - u * .5), q.life * 5, q.color); c.globalAlpha = 1;}
  }
  function burst(x, y, colors) {if (!reduced) for (let i = 0; i < 18; i++) {const a = i / 18 * TAU; bits.push({x, y, vx:Math.cos(a) * 90 * k, vy:Math.sin(a) * 90 * k, life:0, max:.8, q:(5 + i % 4) * k, color:colors[i % colors.length]});}}
  // The goslings keep in line behind Leo.
  // The goslings trail behind the crew. A phone has no room there, so they line up in front.
  function follow(dt) {let lead = wide ? {x:crew.x - crew.face * 40 * k, y:crew.y + 5 * k} : {x:crew.x + crew.face * 16 * k, y:crew.y + 19 * k}; for (let i = 0; i < 5; i++) {const p = trail[i] ||= {x:lead.x - crew.face * 15 * k, y:lead.y, face:crew.face}, dx = lead.x - p.x, dy = lead.y - p.y, d = Math.hypot(dx, dy), gap = (i ? wide ? 15 : 10 : 8) * k; if (d > gap) {const go = reduced ? 1 : Math.min(1, dt * 9); p.x += dx / d * (d - gap) * go; p.y += dy / d * (d - gap) * go; if (Math.abs(dx) > 2) p.face = Math.sign(dx);} lead = p;}}
  function tick(ms) {
    if (dead) return; const dt = last ? clamp(ms / 1000 - last, 0, .05) : 0; last = ms / 1000; now += dt;
    if (trip) {trip.u = clamp(trip.u + dt / trip.dur); const u = trip.u, {a, b} = trip; crew.x = lerp(a.x, b.x, u); crew.y = lerp(a.y, b.y, ease(u)) - Math.sin(Math.PI * u) * 12 * k; if (u === 1) {const go = trip.done; trip = null; crew.run = false; go();}}
    if (gift && now > gift.t0) {
      const u = clamp((now - gift.t0) / (reduced ? .5 : 1.4)), to = slot(gift.i); gift.x = lerp(crew.x, to.x, ease(u)); gift.y = lerp(crew.y - 40 * k, to.y, ease(u)) - Math.sin(Math.PI * u) * 70 * k; gift.q = lerp(30 * k, to.q, ease(u)); gift.a = (1 - u) * 6;
      if (u === 1) {burst(to.x, to.y, [CLUES[SPOTS[gift.i].clue].color, '#fff', '#ffd044']); sound.clunk(); sound.play('treasure', {volume:.5}); gift = null;}
    }
    if (done) follow(dt); for (const q of bits) {q.life += dt; q.x += q.vx * dt; q.y += q.vy * dt;} bits = bits.filter(q => q.life < q.max);
    if (!tale) draw(); frame = requestAnimationFrame(tick);
  }
  // The story takes the map's place until it ends.
  function tell(which) {
    if (tale || trip) return;
    const rest = [...panel.children].filter(e => !e.classList.contains('sr-only')), host = document.createElement('div'); rest.forEach(e => {e.style.display = 'none';}); host.className = 'is-story'; panel.append(host);
    tale = mountStory(host, {which, reduced, sound, done() {
      tale.destroy(); tale = null; host.remove(); rest.forEach(e => {e.style.display = '';}); try {localStorage.setItem(TOLD, 'yes');} catch {}
      fit(); (told ? panel.querySelector('[data-story]') : buttons[at]).focus({preventScroll:true}); told = true;
    }});
  }
  panel.querySelector('[data-story]').addEventListener('click', () => {sound.unlock(); tell(done ? 'both' : 'intro');}, {signal:events.signal});
  // Arrow keys go to the nearest place that way.
  box.addEventListener('keydown', event => {
    const way = {ArrowLeft:[-1, 0], ArrowRight:[1, 0], ArrowUp:[0, -1], ArrowDown:[0, 1]}[event.key], from = buttons.indexOf(document.activeElement); if (!way || from < 0) return; event.preventDefault();
    const a = spotAt(from), next = buttons.map((b, i) => {const p = spotAt(i), dx = p.x - a.x, dy = p.y - a.y, along = dx * way[0] + dy * way[1], off = Math.abs(dx * way[1]) + Math.abs(dy * way[0]); return {b, i, score:along + off * 2, along};}).filter(o => o.i !== from && !o.b.disabled && o.along > 8).sort((x, y) => x.score - y.score)[0];
    next?.b.focus({preventScroll:true});
  }, {signal:events.signal});
  const observer = new ResizeObserver(fit); observer.observe(box); fit(); loadCrew().catch(() => {}); loadFolk().catch(() => {}); frame = requestAnimationFrame(tick);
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
