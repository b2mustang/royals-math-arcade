// Plays a story in moving pictures, one page at a time. Each page is {sky, text, next (its button), draw(c, S, art), sounds}
// where S = {W, H, k, t (a clock), u (seconds on this page), wide, quiet, dpr}. make(sky, S) draws the art for a sky once.
// The last button, or Skip, calls done().
import {storyPage, stopNarration, welcome} from './narration.mjs';
import {clamp, loadCrew} from './isles-art.mjs';

export function playStory(host, {pages, make, reduced, sound, done}) {
  const events = new AbortController(), arts = new Map();
  host.setAttribute('role', 'group'); host.setAttribute('aria-label', 'The story');
  host.innerHTML = '<div class="is-screen"><canvas aria-hidden="true"></canvas><div class="is-dots" aria-hidden="true">'+'<i></i>'.repeat(pages.length)+'</div></div><p class="is-words" aria-live="polite"></p><div class="is-buttons"><button type="button" class="button gold" data-story-next></button><button type="button" class="qs-secondary" data-story-skip>Skip the story</button></div>';
  const $ = q => host.querySelector(q), screen = $('.is-screen'), canvas = $('canvas'), c = canvas.getContext('2d'), next = $('[data-story-next]'), skip = $('[data-story-skip]');
  const S = {W:0, H:0, k:1, t:0, u:0, dpr:1, wide:true, quiet:reduced};
  let page = 0, frame = 0, last = 0, dead = false, played = 0, over = false;
  const art = () => {const name = pages[page].sky; if (!arts.has(name)) arts.set(name, make(name, S)); return arts.get(name);};
  function fit() {
    const w = screen.clientWidth; if (dead || !w || w === S.W) return;
    S.W = w; S.wide = w >= 620; S.H = Math.round(S.wide ? clamp(w * .5, 300, clamp(innerHeight - 460, 300, 460)) : clamp(innerHeight * .38, 260, 350)); S.k = S.wide ? clamp(w / 900, .72, 1.08) : .72; S.dpr = Math.min(2, window.devicePixelRatio || 1); S.isles = S.home = S.city = null; arts.clear();
    canvas.style.height = S.H+'px'; canvas.width = Math.round(w * S.dpr); canvas.height = Math.round(S.H * S.dpr); draw();
  }
  // With reduced motion each picture opens on its finished moment.
  function open(n) {page = n; S.u = reduced ? 30 : 0; played = 0; $('.is-words').textContent = pages[n].text; storyPage(pages[n].text); next.textContent = pages[n].next; skip.hidden = n === pages.length - 1; host.querySelectorAll('.is-dots i').forEach((e, i) => e.classList.toggle('on', i <= n)); draw();}
  function draw() {if (!S.W) return; c.setTransform(S.dpr, 0, 0, S.dpr, 0, 0); c.clearRect(0, 0, S.W, S.H); pages[page].draw(c, S, art()); const u = clamp(S.u / .45); if (u < 1) {c.fillStyle = 'rgba(16,22,48,'+(1 - u)+')'; c.fillRect(0, 0, S.W, S.H);}}
  function tick(ms) {
    if (dead) return; const dt = last ? clamp(ms / 1000 - last, 0, .05) : 0; last = ms / 1000; S.u += dt; if (!reduced) S.t += dt;
    const list = pages[page].sounds || []; while (played < list.length && S.u >= list[played][0]) {const name = list[played++][1]; sound[name]?.();}
    draw(); frame = requestAnimationFrame(tick);
  }
  const end = () => {if (over) return; over = true; next.disabled = skip.disabled = true; done(); welcome();};
  next.addEventListener('click', () => {if (page === pages.length - 1) end(); else {sound.unlock?.(); sound.whoosh(); open(page + 1);}}, {signal:events.signal}); skip.addEventListener('click', end, {signal:events.signal});
  const observer = new ResizeObserver(fit); observer.observe(screen); open(0); fit(); loadCrew().catch(() => {}); frame = requestAnimationFrame(tick);
  const wait = setTimeout(() => {if (dead) return; host.scrollIntoView({block:'nearest'}); next.focus({preventScroll:true});}, 60);
  return {destroy() {stopNarration(); dead = true; clearTimeout(wait); cancelAnimationFrame(frame); observer.disconnect(); events.abort();}};
}
