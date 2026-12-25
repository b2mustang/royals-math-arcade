// The story of the Cloud Isles, told in moving pictures: how the Beacon went out, and how it was lit again. The map
// shows the beginning, and the Storm Dragon's last wall leads into the ending.
import {SHIP, clamp, lerp, seeded, makeArt, loadCrew, drawSky, drawTops, drawShip, drawFlame, drawBolt, lamb, tally, island} from './isles-art.mjs';
import {drawHero} from './climb-hero.mjs';
import {drawBeacon, drawBeams, drawDragon, drawCloudWall, makeWall, holder} from './dragon-art.mjs';
import {ease, out} from './isles-kit.mjs';

const COLORS = ['gold', 'green', 'blue', 'violet'], WALL = makeWall(true, 9);
const sky = (c, S, art, low, more = {}) => drawSky(c, art, {W:S.W, H:S.H, k:S.k, t:S.t, quiet:S.quiet, flash:0, scroll:S.t * 9, y0:S.H * low, ...more});
const tops = (c, S, art, low, front) => drawTops(c, art, {W:S.W, H:S.H, k:S.k, t:S.t, quiet:S.quiet, scroll:S.t * 9, y0:S.H * low}, front);
const rolling = (c, S, art, y, open = 0, burst = 0, alpha = 1) => drawCloudWall(c, art, {W:S.W, H:S.H, k:S.k, t:S.t, quiet:S.quiet}, WALL, {y:S.H * y, open, burst, alpha});
const ship = (c, S, art, x, y, s, more) => drawShip(c, art, S.W * x, S.H * y + (S.quiet ? 0 : Math.sin(S.t * 1.7) * 5 * S.k), s * S.k, {t:S.t, quiet:S.quiet, glow:.5, ...more});
const spot = (u, a, b, long = 1) => ease(clamp((u - a) / long)) * (b ?? 1);
const FAR = [[.09, .24], [.27, .15], [.74, .15], [.92, .27]];

const INTRO = [
  {sky:'dusk', next:'What happened?', text:'Every night, the Beacon of Kingdom Heights guides the sky ships home. Four flames keep it burning.',
    draw(c, S, art) {
      sky(c, S, art, 1.1); tops(c, S, art, .9, false); const x = S.W * .56, y = S.H * .93, q = S.H / 218;
      drawBeams(c, x, y - 118 * q, S.W * .8, S.t, 1); drawBeacon(c, x, y, q, S.t, {lit:1, flames:COLORS});
      ship(c, S, art, lerp(-.2, .2, out(clamp(S.u / 3.5))), .34, .42, {crew:false, speed:.4});
    }},
  {sky:'storm', next:'Who can help?', text:'Then a great storm rolled in. It blew out the Beacon and scattered the four flames across the Cloud Isles!',
    draw(c, S, art) {
      const x = S.W * .5, y = S.H * .95, q = S.H / 218, gone = clamp((S.u - .9) / .5);
      sky(c, S, art, 1.1); drawBeacon(c, x, y, q, S.t, {lit:1 - gone, flames:COLORS.map((n, i) => S.u < 1.3 + i * .3 ? n : null)});
      rolling(c, S, art, lerp(-.5, .16, out(clamp(S.u / 1.6))));
      const strike = (S.u - 1) % 5; if (!S.quiet && S.u > 1 && strike < .4) drawBolt(c, x - 60 * S.k, -10, x, y - 150 * q, S.k, 1 - strike / .4, 3 + Math.floor(strike * 14));
      COLORS.forEach((n, i) => {const u = clamp((S.u - 1.3 - i * .3) / 1.5); if (!u) return; const a = holder(x, y, q, i), e = ease(u); drawFlame(c, lerp(a.x, FAR[i][0] * S.W, e), lerp(a.y, (FAR[i][1] + .22) * S.H, e) - Math.sin(Math.PI * u) * 60 * S.k, lerp(6.5 * q, 13 * S.k, e), S.t + i, n);});
    }},
  {sky:'dawn', next:'Then what?', text:'So Leo, Tally the owl and the lamb climb aboard the royal airship. They’ll bring back all four flames.',
    draw(c, S, art) {
      sky(c, S, art, .94); S.isles ||= ['mill', 'locks', 'bay', 'vault'].map((kind, i) => island(kind, 11 + i * 7, art.sky.mist, S.dpr * .8));
      S.isles.forEach((img, i) => {const s = (S.wide ? .5 : .34) * S.k, x = FAR[i][0] * S.W, y = (FAR[i][1] + (S.wide ? .06 : .02)) * S.H + (S.quiet ? 0 : Math.sin(S.t + i * 2) * 4 * S.k); c.drawImage(img, x - 130 * s, y - 60 * s, 260 * s, 270 * s); drawFlame(c, x, y - 78 * s, 9 * S.k, S.t + i, COLORS[i]);});
      tops(c, S, art, .94, false); ship(c, S, art, lerp(-.3, .5, out(clamp(S.u / 2.4))), .6, S.wide ? 1.22 : 1.02, {speed:1 - clamp(S.u / 2.4), cheer:S.u > 2.2 ? .5 + Math.sin(S.t * 3) * .5 : 0}); tops(c, S, art, 1, true);
    }},
  {sky:'storm', next:'Set sail!', text:'But something is hiding in the middle of the storm. And it’s watching them…',
    draw(c, S, art) {
      sky(c, S, art, 1.1); drawDragon(c, S.W * .68, S.H * .95, 1.35 * S.k, {t:S.t, quiet:S.quiet, face:-1, mood:'curious', look:.5, shade:lerp(1, .93, clamp(S.u / 2)), fog:art.sky.under[0]});
      rolling(c, S, art, .92, .1); rolling(c, S, art, -.02, .2); ship(c, S, art, .24, .5, S.wide ? .72 : .56, {alarm:true, scared:true});
    }}
];
const ENDING = [
  {sky:'violet', next:'Show it the way', text:'The storm was never angry. It was a young dragon, lost in the fog and frightened, and it only wants to go home.',
    draw(c, S, art) {
      sky(c, S, art, 1.02); rolling(c, S, art, .2, .5, 0, .8); drawDragon(c, S.W * .7, S.H * .93, 1.4 * S.k, {t:S.t, quiet:S.quiet, face:-1, mood:S.u > 3.4 && !S.quiet ? 'curious' : 'sad', look:.6});
      tops(c, S, art, 1, false); ship(c, S, art, lerp(.16, .25, out(clamp(S.u / 2))), .5, S.wide ? .82 : .62, {glow:1});
    }},
  {sky:'dusk', next:'Light the Beacon!', text:'Leo carries the four flames back to Kingdom Heights and sets them in the Beacon, one by one.', sounds:[[1.7, 'pop'], [2.4, 'pop'], [3.1, 'pop'], [3.8, 'spark']],
    draw(c, S, art) {
      const x = S.W * .62, y = S.H * .94, q = S.H / 205, at = {x:S.W * .2, y:S.H * .5}, s = (S.wide ? .74 : .56) * S.k;
      sky(c, S, art, 1.1); tops(c, S, art, .92, false); drawBeacon(c, x, y, q, S.t, {flames:COLORS.map((n, i) => S.u > 1.7 + i * .7 ? n : null)});
      ship(c, S, art, lerp(-.2, .2, out(clamp(S.u / 1))), .5, S.wide ? .74 : .56, {glow:.8, cheer:S.u > 4 ? .5 + Math.sin(S.t * 3) * .5 : 0});
      COLORS.forEach((n, i) => {const u = clamp((S.u - .9 - i * .7) / .8); if (!u || u === 1) return; const to = holder(x, y, q, i), e = ease(u); drawFlame(c, lerp(at.x + SHIP.lantern.x * s, to.x, e), lerp(at.y + SHIP.lantern.y * s, to.y, e) - Math.sin(Math.PI * u) * 90 * S.k, 9 * S.k, S.t, n);});
    }},
  {sky:'dawn', next:'Goodbye, little dragon!', text:'Light pours over the clouds. The fog melts away, and the young dragon can see its way home!', sounds:[[.35, 'victory']],
    draw(c, S, art) {
      const x = S.W * .3, y = S.H * .95, q = S.H / 205, lit = spot(S.u, .3, 1, .9), fly = ease(clamp((S.u - 1.6) / 4.2));
      sky(c, S, art, 1.08); S.home ||= island('keep', 40, art.sky.mist, S.dpr * .8); const hs = (S.wide ? .92 : .66) * S.k, hx = S.W * .86, hy = S.H * .5; c.drawImage(S.home, hx - 130 * hs, hy - 118 * hs, 260 * hs, 270 * hs);
      drawDragon(c, hx - 30 * hs, hy + 14 * hs, .62 * hs, {t:S.t, quiet:S.quiet, face:-1, coat:'old', mood:'happy'});
      tops(c, S, art, .94, false); drawBeams(c, x, y - 118 * q, S.W, S.t, lit); drawBeacon(c, x, y, q, S.t, {lit, flames:COLORS});
      rolling(c, S, art, .3, .3, spot(S.u, .5, 1, 2)); const dx = lerp(.42, .72, fly), dy = lerp(.92, .52, fly) - Math.sin(Math.PI * fly) * .12;
      drawDragon(c, S.W * dx, S.H * dy + (S.quiet ? 0 : Math.sin(S.t * 3) * 5 * S.k), lerp(.95, .5, fly) * S.k, {t:S.t, quiet:S.quiet, mood:lit > .3 ? 'happy' : 'curious', fly:fly > 0, tilt:fly > 0 && fly < 1 ? -.2 : 0});
    }},
  {sky:'noon', next:'The end', text:'The Beacon burns again. And on clear days, a friendly dragon flies by to say hello.',
    draw(c, S, art) {
      const x = S.W * .8, y = S.H * .95, q = S.H / 235, h = (S.wide ? 150 : 124) * S.k, floor = S.H * .965, hop = i => S.quiet ? 0 : Math.abs(Math.sin(S.t * 4 + i)) * 7 * S.k, u = S.quiet ? .5 : (S.u * .15 + .12) % 1.3;
      sky(c, S, art, 1.1); tops(c, S, art, .86, false); drawBeams(c, x, y - 118 * q, S.W * .7, S.t, .5);
      drawDragon(c, S.W * lerp(-.15, 1.15, clamp(u / 1.15)), S.H * (.5 - Math.sin(Math.PI * clamp(u / 1.15)) * .1), .74 * S.k, {t:S.t, quiet:S.quiet, mood:'happy', fly:true, tilt:-.06});
      drawBeacon(c, x, y, q, S.t, {lit:1, flames:COLORS}); tops(c, S, art, 1.12, false);
      tally(c, S.W * (S.wide ? .19 : .13), floor - hop(1), h * .42, S.t); drawHero(c, S.W * (S.wide ? .32 : .32), floor, h, {face:1, rank:3, airborne:false, time:S.t, quiet:S.quiet, still:true, move:'cheer', k:S.quiet ? .5 : S.t * .8 % 1, flash:0}); lamb(c, 'cheer', S.W * (S.wide ? .455 : .52), floor - hop(2), h * .5);
    }}
];
export const PAGES = {intro:INTRO, ending:ENDING, both:[...INTRO, ...ENDING]};

// Plays the pages in `host`. The last button, or Skip, calls done().
export function mountStory(host, {which, reduced, sound, done}) {
  const pages = PAGES[which], events = new AbortController(), arts = new Map();
  host.setAttribute('role', 'group'); host.setAttribute('aria-label', 'The story');
  host.innerHTML = '<div class="is-screen"><canvas aria-hidden="true"></canvas><div class="is-dots" aria-hidden="true">'+'<i></i>'.repeat(pages.length)+'</div></div><p class="is-words" aria-live="polite"></p><div class="is-buttons"><button type="button" class="button gold" data-story-next></button><button type="button" class="qs-secondary" data-story-skip>Skip the story</button></div>';
  const $ = q => host.querySelector(q), screen = $('.is-screen'), canvas = $('canvas'), c = canvas.getContext('2d'), next = $('[data-story-next]'), skip = $('[data-story-skip]');
  const S = {W:0, H:0, k:1, t:0, u:0, dpr:1, wide:true, quiet:reduced};
  let page = 0, frame = 0, last = 0, dead = false, played = 0, over = false;
  const art = () => {const name = pages[page].sky; if (!arts.has(name)) {const a = makeArt(name, S.k, S.dpr); a.isles = a.isles.map((q, i) => ({...q, img:a.far[i % 2], kind:''})); arts.set(name, a);} return arts.get(name);};
  function fit() {
    const w = screen.clientWidth; if (dead || !w || w === S.W) return;
    S.W = w; S.wide = w >= 620; S.H = Math.round(S.wide ? clamp(w * .5, 300, clamp(innerHeight - 460, 300, 460)) : clamp(innerHeight * .46, 310, 400)); S.k = S.wide ? clamp(w / 900, .72, 1.08) : .72; S.dpr = Math.min(2, window.devicePixelRatio || 1); S.isles = S.home = null; arts.clear();
    canvas.style.height = S.H+'px'; canvas.width = Math.round(w * S.dpr); canvas.height = Math.round(S.H * S.dpr); draw();
  }
  // With reduced motion each picture opens on its finished moment.
  function open(n) {page = n; S.u = reduced ? 30 : 0; played = 0; $('.is-words').textContent = pages[n].text; next.textContent = pages[n].next; skip.hidden = n === pages.length - 1; host.querySelectorAll('.is-dots i').forEach((e, i) => e.classList.toggle('on', i <= n)); draw();}
  function draw() {if (!S.W) return; c.setTransform(S.dpr, 0, 0, S.dpr, 0, 0); c.clearRect(0, 0, S.W, S.H); pages[page].draw(c, S, art()); const u = clamp(S.u / .45); if (u < 1) {c.fillStyle = 'rgba(16,22,48,'+(1 - u)+')'; c.fillRect(0, 0, S.W, S.H);}}
  function tick(ms) {
    if (dead) return; const dt = last ? clamp(ms / 1000 - last, 0, .05) : 0; last = ms / 1000; S.u += dt; if (!reduced) S.t += dt;
    const list = pages[page].sounds || []; while (played < list.length && S.u >= list[played][0]) {const name = list[played++][1]; sound[name]?.();}
    draw(); frame = requestAnimationFrame(tick);
  }
  const end = () => {if (over) return; over = true; next.disabled = skip.disabled = true; done();};
  next.addEventListener('click', () => {if (page === pages.length - 1) end(); else {sound.unlock?.(); sound.whoosh(); open(page + 1);}}, {signal:events.signal}); skip.addEventListener('click', end, {signal:events.signal});
  const observer = new ResizeObserver(fit); observer.observe(screen); open(0); fit(); loadCrew().catch(() => {}); frame = requestAnimationFrame(tick);
  const wait = setTimeout(() => {if (dead) return; host.scrollIntoView({block:'nearest'}); next.focus({preventScroll:true});}, 60);
  return {destroy() {dead = true; clearTimeout(wait); cancelAnimationFrame(frame); observer.disconnect(); events.abort();}};
}
