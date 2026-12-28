// The map of the Cloud Isles: the ship flies to whichever isle is chosen. Each isle keeps its flame until Leo wins it,
// then the flame burns in the Beacon of Kingdom Heights. Four flames open the storm in the middle. The first visit
// starts with the story, and a button plays it again.
import {TAU, clamp, lerp, ell, star, SHIP, FLAMES, makeArt, loadCrew, island, blades, wrap, drawSky, drawShip, drawFlame} from './isles-art.mjs';
import {drawBeacon, drawBeams, drawDragon, holder} from './dragon-art.mjs';
import {mountStory} from './isles-story.mjs';
import {loadPainting, painting} from './painted-art.mjs';
import {ease} from './isles-kit.mjs';

export const SPOTS = [
  {kind:'mill', flame:'gold', wide:[.155, .37], tall:[.25, .35]},
  {kind:'locks', flame:'green', wide:[.32, .765], tall:[.75, .35]},
  {kind:'bay', flame:'blue', wide:[.68, .765], tall:[.25, .69]},
  {kind:'vault', flame:'violet', wide:[.845, .37], tall:[.75, .69]},
  {kind:'storm', wide:[.5, .3], tall:[.5, .11]}
];
const DRAGON = 4, TOLD = 'kh-royals-cloud-isles-story-v1';
export const flamesWon = best => SPOTS.map((s, i) => i < DRAGON && best[i] !== null && best[i] !== undefined);
export const stormOpen = best => flamesWon(best).filter(Boolean).length === DRAGON;

export function mountMap(panel, {chapter, best, chapters, reduced, sound, arrived}) {
  const pictures = ['windmill', 'locks', 'bay', 'vault'].map(id => 'isles/isle-' + id + '.png');
  pictures.forEach(loadPainting);
  const won = flamesWon(best), open = stormOpen(best), count = won.filter(Boolean).length, done = best[DRAGON] !== null && best[DRAGON] !== undefined;
  const crown = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 7 5 4 4-7 4 7 5-4-3 11H6z" fill="currentColor"/></svg>';
  const lead = done ? 'The Beacon burns again. Fly anywhere you like!' : open ? 'All four flames burn. The storm is opening!' :
    count ? count+' of 4 flames home. Where next?' : 'Four flames, four isles. Fly anywhere you like.';
  panel.innerHTML = '<h2 id="qs-overlay-title">The Cloud Isles</h2><p class="wm-lead">'+lead+'</p><div class="wm-map"><canvas aria-hidden="true"></canvas>'+SPOTS.map((spot, i) => {
    const c = chapters[i], ready = c && (i !== DRAGON || open), score = best[i];
    return '<button type="button" class="wm-isle'+(i === DRAGON ? ' wm-storm' : '')+'" data-pick="'+i+'"'+(ready ? '' : ' disabled')+(chapter === i ? ' aria-current="true"' : '')+'><b>'+(c ? c.name : 'Lost in the fog')+'</b><span>'+
      (i === DRAGON && !open ? 'Opens with four flames' : c ? c.skill : 'Coming soon')+'</span>'+(score !== null && score !== undefined ? '<em aria-label="Best '+score+' of 5 crowns">'+crown+score+' / 5</em>' : '')+'</button>';
  }).join('')+'</div><div class="qs-panel-actions wm-actions"><button type="button" class="qs-secondary" data-action="exit">Game library</button><button type="button" class="qs-secondary" data-story>Watch the story</button></div>';
  const box = panel.querySelector('.wm-map'), canvas = box.querySelector('canvas'), c = canvas.getContext('2d'), buttons = [...box.querySelectorAll('.wm-isle')], events = new AbortController();
  let W = 0, H = 0, k = 1, s = 1, wide = true, dpr = 1, art = null, isles = [], frame = 0, last = 0, now = 0, dead = false, trip = null, tale = null, at = Math.min(chapter, SPOTS.length - 1), hero = {x:0, y:0, tilt:0, speed:0}, gift = null, bits = [];
  if (arrived !== null && arrived !== undefined && arrived < DRAGON) gift = {i:arrived, t0:.7};
  const place = i => {const [x, y] = SPOTS[i][wide ? 'wide' : 'tall']; return {x:x * W, y:y * H};};
  // The ship waits beside its isle, on the side with room.
  const dock = i => {
    const p = place(i), side = p.x > W * .5 ? 1 : -1;
    if (!wide) return {x:W * .5 + (i === DRAGON ? 0 : side * 9), y:i === DRAGON ? p.y + 62 * k : p.y - 30 * k};
    return i === DRAGON ? {x:p.x - 150 * k, y:p.y + 40 * k} : {x:p.x - side * 100 * k, y:p.y - 66 * k};
  };
  const beacon = () => ({x:W * .5, y:H * (wide ? .965 : .99)});
  const socket = i => {const b = beacon(); return holder(b.x, b.y, (wide ? 1 : .8) * k, i);};
  function fit() {
    const w = box.clientWidth;
    if (dead || !w || (w === W && art)) return;
    W = w; wide = w >= 620; H = Math.round(wide ? clamp(w * .48, 350, 450) : clamp(innerHeight * .47, 356, 400)); k = wide ? clamp(w / 900, .72, 1.1) : .86; s = (wide ? .36 : .3) * k; dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.style.height = H+'px'; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    art = makeArt(done ? 'dawn' : 'dusk', k, dpr);
    isles = SPOTS.map((spot, i) => i === DRAGON ? null : island(spot.kind, 11 + i * 7, art.sky.mist, dpr * .8));
    buttons.forEach((b, i) => {const p = place(i); b.style.left = p.x+'px'; b.style.top = p.y+'px';});
    if (!trip) hero = {...dock(at), tilt:0, speed:0};
    draw();
  }
  function drawTower() {
    const {x, y} = beacon(), q = (wide ? 1 : .8) * k, t = reduced ? 0 : now;
    if (done) drawBeams(c, x, y - 118 * q, W * .55, t, .7);
    drawBeacon(c, x, y, q, t, {lit:done ? 1 : 0, flames:won.map((w, i) => w && !(gift && gift.i === i) ? SPOTS[i].flame : null)});
  }
  function drawStormSpot() {
    const p = place(DRAGON), q = (wide ? 1 : .62) * k, t = reduced ? 0 : now;
    if (done) {const g = c.createRadialGradient(p.x, p.y, 5, p.x, p.y, 110 * q); g.addColorStop(0, '#fff6cf'); g.addColorStop(1, '#fff6cf00'); c.fillStyle = g; c.fillRect(p.x - 120 * q, p.y - 120 * q, 240 * q, 240 * q);}
    for (let i = 0; i < 9; i++) {const a = i / 9 * TAU + t * (open ? .5 : .2), d = (i % 3 ? 74 : 44) * q, size = 130 * q; c.globalAlpha = done ? .35 : .95; c.drawImage((done ? art.walls : art.front)[i % 3], p.x + Math.cos(a) * d * 1.25 - size / 2, p.y + Math.sin(a) * d * .5 - size / 2, size, size); c.globalAlpha = 1;}
    const blink = t % 4.1 < .16 ? .12 : 1;
    if (done) drawDragon(c, p.x + Math.sin(t * .5) * 26 * q, p.y + (22 + Math.sin(t * 1.3) * 5) * q, .5 * q, {t:now, quiet:reduced, mood:'happy', fly:true, face:Math.cos(t * .5) < 0 ? -1 : 1});
    else {c.save(); c.shadowColor = '#ffd24a'; c.shadowBlur = 18 * q; c.fillStyle = '#ffe27a'; for (const side of [-1, 1]) {ell(c, p.x + side * 20 * q, p.y - 26 * q, 9 * q, 11 * q * blink, side * .22); c.fill();} c.restore(); if (blink === 1) for (const side of [-1, 1]) {c.fillStyle = '#1a1430'; ell(c, p.x + side * 20 * q + 2 * q, p.y - 26 * q, 2.6 * q, 8 * q); c.fill();}}
  }
  function draw() {
    if (!art) return;
    const t = reduced ? 0 : now;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawSky(c, {...art, isles:art.isles.map(i => ({...i, img:art.far[0], kind:''}))}, {W, H, y0:H + 500 * k, scroll:t * 4, t, k, quiet:reduced, flash:0});
    for (let i = 0; i < 6; i++) {const span = W + 320 * k, x = wrap(i * span / 6 + t * (6 + i % 3 * 3), span) - 300 * k; c.globalAlpha = .75; c.drawImage(art.banks[i % 3], x, H * (.72 + (i % 3) * .1), 300 * k, 130 * k); c.globalAlpha = 1;}
    // The route home: a dotted line from each isle to the Beacon.
    c.save(); c.setLineDash([2 * k, 9 * k]); c.lineCap = 'round'; c.lineWidth = 3 * k; c.strokeStyle = '#ffffff9c';
    const b = beacon(); for (let i = 0; i < DRAGON; i++) {const p = place(i); c.beginPath(); c.moveTo(p.x, p.y); c.quadraticCurveTo((p.x + b.x) / 2, Math.min(p.y, b.y) + 30 * k, b.x, b.y - 90 * k); c.stroke();} c.restore();
    drawStormSpot(); drawTower();
    SPOTS.forEach((spot, i) => {
      if (i === DRAGON) return;
      const p = place(i), q = (wide ? .62 : .44) * k, lift = reduced ? 0 : Math.sin(t * .8 + i * 1.7) * 3 * k, hot = buttons[i].matches(':hover,:focus-visible') && !buttons[i].disabled, y = p.y - 100 * q + lift, x = p.x - 130 * q;
      if (hot || at === i) {const g = c.createRadialGradient(p.x, p.y - 20 * q, 10 * q, p.x, p.y - 20 * q, 170 * q); g.addColorStop(0, hot ? '#fff3b0a0' : '#fff3b050'); g.addColorStop(1, '#fff3b000'); c.fillStyle = g; c.fillRect(p.x - 180 * q, p.y - 190 * q, 360 * q, 340 * q);}
      if (!chapters[i]) c.globalAlpha = .5;
      const image = painting(pictures[i]);
      c.drawImage(image || isles[i], x, y - 62 * q, 260 * q, 270 * q);
      if (spot.kind === 'mill') blades(c, x + 130 * q, y - (image ? 31 : 12) * q, q, reduced ? 0 : now + i);
      if (!chapters[i]) {c.globalAlpha = .92; for (let n = 0; n < 4; n++) c.drawImage(art.walls[n % 3], x + n * 46 * q - 20 * q, y - 30 * q + (n % 2) * 40 * q, 170 * q, 170 * q); c.globalAlpha = 1;}
      else if (!won[i]) drawFlame(c, p.x + (spot.kind === 'mill' ? 58 : 0) * q, y - 74 * q + (spot.kind === 'mill' ? 66 * q : 0), 13 * q, t + i, spot.flame);
    });
    drawShip(c, art, hero.x, hero.y + (reduced ? 0 : Math.sin(now * 1.9) * 2 * k), s, {t:now, quiet:reduced, tilt:hero.tilt, speed:hero.speed, glow:clamp(count / 4, .2, 1)});
    if (gift && gift.x !== undefined) drawFlame(c, gift.x, gift.y, 9 * k, t, SPOTS[gift.i].flame);
    for (const q of bits) {const u = q.life / q.max; c.globalAlpha = 1 - u * u; star(c, q.x, q.y, q.q * (1 - u * .5), q.life * 5, q.color); c.globalAlpha = 1;}
  }
  function burst(x, y, colors) {if (!reduced) for (let i = 0; i < 18; i++) {const a = i / 18 * TAU; bits.push({x, y, vx:Math.cos(a) * 90 * k, vy:Math.sin(a) * 90 * k, life:0, max:.8, q:(5 + i % 4) * k, color:colors[i % colors.length]});}}
  function tick(ms) {
    if (dead) return;
    const dt = last ? clamp(ms / 1000 - last, 0, .05) : 0; last = ms / 1000; now += dt;
    if (trip) {
      trip.u = clamp(trip.u + dt / trip.dur); const u = ease(trip.u), {a, b, m} = trip, x = (1 - u) ** 2 * a.x + 2 * u * (1 - u) * m.x + u * u * b.x, y = (1 - u) ** 2 * a.y + 2 * u * (1 - u) * m.y + u * u * b.y;
      hero.tilt = reduced ? 0 : clamp((y - hero.y) * .03, -.22, .22) * (b.x > a.x ? 1 : -1); hero.speed = Math.sin(Math.PI * trip.u); hero.x = x; hero.y = y;
      if (trip.u === 1) {const go = trip.done; trip = null; hero.tilt = hero.speed = 0; go();}
    }
    if (gift && now > gift.t0) {
      const u = clamp((now - gift.t0) / (reduced ? .5 : 1.3)), to = socket(gift.i), from = {x:hero.x + SHIP.lantern.x * s, y:hero.y + SHIP.lantern.y * s};
      gift.x = lerp(from.x, to.x, ease(u)); gift.y = lerp(from.y, to.y, ease(u)) - Math.sin(Math.PI * u) * 70 * k;
      if (u === 1) {burst(to.x, to.y, [FLAMES[SPOTS[gift.i].flame][1], '#fff']); sound.play('treasure', {volume:.6}); gift = null;}
    }
    for (const q of bits) {q.life += dt; q.x += q.vx * dt; q.y += q.vy * dt;} bits = bits.filter(q => q.life < q.max);
    if (!tale) draw();
    frame = requestAnimationFrame(tick);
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
  // Arrow keys go to the nearest isle that way.
  box.addEventListener('keydown', event => {
    const way = {ArrowLeft:[-1, 0], ArrowRight:[1, 0], ArrowUp:[0, -1], ArrowDown:[0, 1]}[event.key], from = buttons.indexOf(document.activeElement);
    if (!way || from < 0) return;
    event.preventDefault();
    const a = place(from), next = buttons.map((b, i) => {const p = place(i), dx = p.x - a.x, dy = p.y - a.y, along = dx * way[0] + dy * way[1], off = Math.abs(dx * way[1]) + Math.abs(dy * way[0]); return {b, i, score:along + off * 2, along};}).filter(o => o.i !== from && !o.b.disabled && o.along > 8).sort((x, y) => x.score - y.score)[0];
    next?.b.focus({preventScroll:true});
  }, {signal:events.signal});
  const observer = new ResizeObserver(fit); observer.observe(box); fit(); loadCrew().catch(() => {});
  frame = requestAnimationFrame(tick);
  let told = true; try {told = localStorage.getItem(TOLD) === 'yes';} catch {}
  if (!told && !count) tell('intro');
  return {
    fly(i, done) {
      if (trip) return;
      buttons.forEach(b => {b.classList.toggle('going', Number(b.dataset.pick) === i);});
      if (i === at) {done(); return;}
      const a = {x:hero.x, y:hero.y}, b = dock(i); at = i; sound.whoosh();
      trip = {a, b, m:{x:(a.x + b.x) / 2, y:Math.min(a.y, b.y) - 50 * k}, u:0, dur:reduced ? .35 : 1.15, done};
    },
    destroy() {dead = true; tale?.destroy(); cancelAnimationFrame(frame); observer.disconnect(); events.abort();}
  };
}
