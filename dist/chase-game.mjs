import {chaseWords} from './goose-voice.mjs';
// After That Fox!: five dashes over the fields, each made of three quick questions from one place. Get one right and Leo
// clears whatever is in the way and gains on Fennel. Get one wrong and he lands in the hay. The last dash ends at the
// old barn, and the ending of the story.
import {LEAPS, KEYS, makeQuestion, ask, board, shows, wrong, tip, solved, patience} from './chase-engine.mjs';
import {split} from './fair-engine.mjs';
import {signed, fmt as num, NEAREST} from './stalk-engine.mjs';
import {short} from './river-engine.mjs';
import {TAU, INK, clamp, lerp, wrap, ell, paint, line, vertical, rr, poly, text, glow, makeFarm, drawFarm, drawPath, driftLeaves, windmill, stall, bunting, beanstalk, barn, basket, clock, clue, acorn, fennel, loadFolk, tally, drawDot} from './goose-art.mjs';
import {leo} from './letter-art.mjs';
import {sceneSize, rain, soak} from './goose-kit.mjs';
import {mountStory} from './goose-story.mjs';
import {createScene, pickKeys, ease, out} from './isles-kit.mjs';

const STRONGER = ['', 'You’re fast! The numbers grow.', 'Bigger numbers now. Keep running!', 'Trickier ones! Don’t lose that fox.', 'These are hard ones. Steady, Leo!', 'The hardest numbers on the farm!'], YES = ['Hup!', 'Over you go!', 'Nearly caught up!'];
// What the crew notices after each dash.
const SEEN = ['He dropped an acorn! And look, he’s carrying a lantern. But it isn’t even dark yet…', 'He keeps looking back. He doesn’t look sneaky. He looks worried!', 'He could have hidden back there, and he didn’t. Does he want us to follow him?', 'There’s a light in the old barn. Nobody has used that barn for years!', 'Shh! Listen. What’s that little tapping sound?'];
const SKY = ['noon', 'gold', 'sunset', 'sunset', 'dusk'], THINGS = ['hay', 'pumpkins', 'fence', 'log', 'hay', 'fence'];

export function mountChase(host, level, api) {
  const {dash, index:stage, rng:r} = level, {kind} = dash, sound = api.sound, last = stage === 4;
  let s = null, all = [], hits = 0, phase = 'choose', slips = 0, buttons = [], tried = new Set(), scroll = stage * 300, pace = 1, gap = 1, lift = 0, thing = null, tumble = 0, swing = 0, P = null, home = 0, hide = 0, story = null, stride = 0;
  const st = createScene(host, api, {
    key:KEYS[kind], parts:LEAPS, part:'leaps', meter:'Skill', stronger:STRONGER, eased:'A bit easier for a while. Catch your breath.', picks:'Answers', log:'<div class="rv-frame"><p class="wp-sum sd-sum gc-sum" aria-live="polite"></p></div><div class="sd-tray" role="group" aria-label="Answers"></div>',
    size:sceneSize([.5, 380, 500], [.47, 350, 430]), art:() => makeFarm(SKY[stage], st.k, st.dpr), step, draw, idle:() => phase === 'choose', storm() {phase = 'wet'; sync(); soak(st, api, tip(s), () => {phase = 'choose'; sync();});}, front:(c, u) => rain(st)(c, u), hoot() {api.say('Hoot! Rain is coming. '+ask(s));}, resized:lay
  });
  const {$} = st, tray = $('.sd-tray'), sum = $('.sd-sum'), clear = () => phase === 'choose' && !st.locked && !st.auto; $('.wp-log').classList.add('rv-log', 'sd-log');
  function lay() {const {W, H, k, wide} = st; P = {ground:H - (wide ? 46 : 36) * k, x:W * (wide ? .24 : .25), h:(wide ? 126 : 94) * k, board:wide ? {x:W / 2, y:50 * k, w:Math.min(W * .62, 560 * k), h:176 * k} : {x:W / 2, y:44, w:W - 16, h:142}};}

  // ---------- Questions ----------
  function nextQuestion(first) {
    s = makeQuestion(r, kind, stage, st.coach.step, all); all.push(s); api.question?.(chaseWords(s)); slips = 0; tried = new Set(); phase = 'choose'; swing = st.reduced ? 1 : 0; api.fresh?.(); st.calm(patience(api.option(), s, st.coach.step)); st.lamps(hits);
    tray.innerHTML = s.items.map((it, i) => '<button type="button" class="sd-chip gx-chip '+kind+(it.label.length > 8 ? ' long' : '')+'" data-chip="'+i+'" data-key="'+(i + 1)+'" aria-label="'+it.say+'">'+it.label.replace('<', '&lt;').replace('▢', '<i class="wp-slot"></i>')+'</button>').join(''); buttons = [...tray.children]; show(); sync(); if (!first) {api.say(ask(s)+(api.tries() >= 2 ? ' '+tip(s) : '')); if (document.activeElement === document.body) buttons[0].focus({preventScroll:true});}
  }
  function show(done) {sum.innerHTML = '<small>'+(done ? YES[hits - 1] : 'Leap '+(Math.min(hits, LEAPS - 1) + 1)+' of '+LEAPS)+'</small>'+(done ? solved(s) : kind === 'mill' ? 'Which number makes it true?' : ask(s)); sum.classList.toggle('gc-long', sum.textContent.length > 30); if (!done && shows(s)) sum.insertAdjacentHTML('beforeend', '<span class="sr-only"> '+shows(s)+'</span>'); sum.classList.toggle('done', Boolean(done));}
  function sync() {const free = clear(), held = document.activeElement?.dataset?.chip; buttons.forEach((b, i) => {b.disabled = !free || tried.has(i); b.classList.toggle('tried', tried.has(i));}); if (held !== undefined && free && buttons[held]?.disabled) buttons.find(b => !b.disabled)?.focus({preventScroll:true});}

  // ---------- Running and leaping ----------
  function press(i) {
    if (phase !== 'choose' || tried.has(i)) return; api.touch(); phase = 'act'; sync(); buttons[i].classList.add('sent'); sound.whoosh(); const {W, k} = st, ok = i === s.best, from = W + 70 * k; thing = {kind:THINGS[(stage * 3 + hits + slips) % THINGS.length], x:from, burst:0}; pace = 2.6;
    const mine = thing; st.run(.75, u => {mine.x = lerp(from, P.x, u);}, () => ok ? over() : trip(i)); if (ok) {st.run(.62, u => {lift = Math.sin(u * Math.PI) * 86 * k;}, () => {lift = 0; sound.play('land', {volume:.3});}, .44); st.later(st.reduced ? .2 : .44, () => sound.play('jump', {volume:.5}));}
  }
  function over() {
    const clean = !slips && !st.auto, from = thing.x, g0 = gap, to = 1 - (hits + 1) * .27; st.auto = false; hits++; phase = 'hit'; show(true); sync(); sound.yes(); st.cheer = 1; st.lamps(hits); st.pass(clean); api.say(YES[hits - 1]+' '+solved(s), 'right'); st.sparkle(P.x, P.ground - P.h, 22, {speed:180, colors:['#ffe27a', '#ffb84a', '#fff']});
    const mine = thing; st.run(.6, u => {mine.x = lerp(from, -90 * st.k, u);}, () => {if (thing === mine) thing = null; pace = 1.3;}); st.run(1, u => {gap = lerp(g0, to, ease(u));}, null, .3); const was = st.front; st.run(.6, u => {st.front = was * (1 - u);}); st.later(2.3, () => {if (hits >= LEAPS) finish(); else nextQuestion();});
  }
  function trip(i) {
    const auto = st.auto, g0 = gap; slips++; st.slip(); tried.add(i); phase = 'miss'; pace = 0; thing.burst = .01; sound.clunk(); sound.play('leo-oof', {volume:.5}); st.shake = st.reduced ? 0 : .9; st.drops(P.x + 20 * st.k, P.ground - 24 * st.k, 34, '#ffd25a', {wide:90, up:300, g:620, q:7}); st.drops(P.x, P.ground - 20 * st.k, 16, '#c98a34', {wide:80, up:220, q:6}); api.miss('Oof! '+wrong(s, i), tip(s));
    st.run(1.25, u => {tumble = u;}, () => {tumble = 0;}); st.run(.8, u => {gap = Math.min(1, lerp(g0, g0 + .1, u));}); st.later(1.35, () => {pace = 1; const mine = thing, x0 = mine.x; st.run(.7, u => {mine.x = lerp(x0, -110 * st.k, u);}, () => {if (thing === mine) thing = null;}); phase = 'choose'; show(); sync(); if (auto) autoPlay();});
  }
  function finish() {
    phase = 'done'; sync(); st.limit = 0; st.finish(false, false); st.cheer = 1; pace = last ? 1.6 : 1.2; const more = {stat:api.tries(), label:api.tries() === 1 ? 'Tumble' : 'Tumbles', note:'Not one tumble.', again:'Can you do it with no tumbles?'};
    if (!last) {const g0 = gap; st.run(1.8, u => {gap = lerp(g0, .9, ease(u));}, null, .6); api.win({...more, title:'So close!', praise:SEEN[stage], delay:2200}); return;}
    // The fox slips into the old barn, and the light spills out.
    st.run(1.3, u => {home = ease(u);}); st.run(.9, u => {hide = u; pace = 1.6 * (1 - u);}, () => {pace = 0; api.say(SEEN[4], 'right'); for (const [i, d] of [.3, .5, .9, 1.1, 1.3].entries()) st.later(d, () => sound.tone(900 + i * 60, .05, 'square', .03, 700));}, 1.1);
    st.later(4.4, () => {host.querySelector('.wp').style.display = 'none'; const el = document.createElement('div'); el.className = 'is-story'; host.append(el); story = mountStory(el, {which:'ending', reduced:st.reduced, sound, done() {api.win({...more, title:'Case closed!', praise:'Marigold is found, and Fennel is a hero!', delay:300, fanfare:false});}});});
  }

  // ---------- Every frame ----------
  function step(dt) {if (st.locked) return; swing = Math.min(1, swing + dt * 2.2); if (!st.reduced) {scroll += dt * 190 * pace * st.k; stride += dt * 11 * Math.min(1.5, pace);} if (thing?.burst) thing.burst = Math.min(1, thing.burst + dt * 2);}
  const foxX = () => {const b = barnX(); return lerp(lerp(P.x + P.h * 1.15, st.W * .84, gap), b, last ? hide : 0);}, barnX = () => lerp(st.W * 1.5, st.W * (st.wide ? .8 : .76), clamp(home ? .55 + home * .45 : hits * .13));
  function decor(c, t) {
    const {W, H, k, reduced:still} = st, y = P.ground - 34 * k, span = W + 560 * k, at = n => wrap(n - scroll * .5, span) - 280 * k;
    if (last) {const b = barnX(); barn(c, b, P.ground - 14 * k, (st.wide ? 190 : 150) * k, {lit:.35 + home * .65, open:hide > .75 ? (hide - .75) * 4 : 0}); return;}
    if (kind === 'fair') {for (let i = 0; i < 3; i++) {const x = at(i * span / 3 + 60 * k); stall(c, x, y + 8 * k, 104 * k, 112 * k, [['#e2574c', '#fff4da'], ['#3f8fe0', '#fff4da'], ['#7ab84e', '#fff4da']][i], {goods() {for (let n = 0; n < 4; n++) basket(c, n % 2 ? 10 : 1, x + (n - 1.5) * 23 * k, y - 34 * k, 25 * k, {tag:false});}});} for (let i = 0; i < 4; i++) {const x = wrap(i * 260 * k - scroll * .4, W + 520 * k) - 260 * k; bunting(c, x, y - 124 * k, x + 260 * k, y - 124 * k, k, t, still, 20);}}
    if (kind === 'mill') windmill(c, at(span * .62), y + 6 * k, 210 * k, still ? .3 : t * .5);
    if (kind === 'stalk') {const x = at(span * .7); if (x > -90 * k && x < W + 90 * k) beanstalk(c, x, y + 8 * k, -10, 17 * k, t, still, k); strawLion(c, at(span * .25), y + 8 * k, 112 * k, t, still, true);}
    if (kind === 'river') {const b = y + 14 * k; c.fillStyle = vertical(c, y - 14 * k, b, ['#9fdcf0', '#3f97c8']); c.fillRect(-10, y - 14 * k, W + 20, b - y + 14 * k); for (let i = 0; i < 12; i++) {const x = wrap(i * 83 * k - scroll * .7, W + 80 * k) - 40 * k; line(c, x, y - 6 * k + (i % 3) * 8 * k, x + 24 * k, y - 6 * k + (i % 3) * 8 * k, 2 * k, '#ffffff80');} const x = at(span * .5); for (const o of [-1, 0, 1]) {c.beginPath(); c.moveTo(x + (o - .5) * 54 * k, b); c.arc(x + o * 54 * k, b, 27 * k, Math.PI, 0); c.lineTo(x + (o + .5) * 54 * k, y - 40 * k); c.lineTo(x + (o - .5) * 54 * k, y - 40 * k); c.closePath(); paint(c, '#d8c2a2', 2 * k);} clock(c, x, y - 58 * k, 19 * k, 615);}
  }
  function hurdle(c, o) {
    const {k} = st, y = P.ground + 4 * k, x = o.x, b = o.burst, fall = b ? ease(b) : 0; c.save(); c.translate(x, y); if (b) c.rotate(-.12 * fall); const flat = 1 - fall * .45;
    if (o.kind === 'hay') {rr(c, -38 * k, -46 * k * flat, 76 * k, 46 * k * flat, 9 * k); paint(c, vertical(c, -46 * k, 0, ['#ffe487', '#d29a34']), 2.4 * k); for (const u of [-.3, .3]) line(c, u * 76 * k, -45 * k * flat, u * 76 * k, -1 * k, 3 * k, '#c81e3c'); for (let i = 0; i < 12; i++) line(c, (-32 + i * 5.6) * k, (-10 - i % 4 * 8) * k * flat, (-24 + i * 5.6) * k, (-13 - i % 4 * 8) * k * flat, 1.5 * k, '#a8741f');}
    else if (o.kind === 'pumpkins') for (const [dx, q] of [[-24, 21], [22, 24], [0, 17]]) {for (const u of [-.55, .55, 0]) {ell(c, (dx + u * q) * k, -q * .82 * k * flat, q * .62 * k, q * .82 * k * flat); paint(c, u ? '#e8772a' : '#ff9a3c', 1.8 * k);} line(c, dx * k, -q * 1.6 * k * flat, (dx + 4) * k, -(q * 1.6 + 8) * k * flat, 4 * k, '#4f8a3a');}
    else if (o.kind === 'fence') {for (const dx of [-32, 0, 32]) {poly(c, [[(dx - 7) * k, 0], [(dx - 7) * k, -44 * k * flat], [dx * k, -54 * k * flat], [(dx + 7) * k, -44 * k * flat], [(dx + 7) * k, 0]]); paint(c, '#fff6e2', 2 * k);} for (const v of [-34, -16]) {rr(c, -46 * k, v * k * flat, 92 * k, 8 * k, 2 * k); paint(c, '#f0dfc0', 2 * k);}}
    else {rr(c, -44 * k, -31 * k * flat, 88 * k, 31 * k * flat, 14 * k); paint(c, vertical(c, -31 * k, 0, ['#b07a48', '#6f4428']), 2.4 * k); ell(c, 34 * k, -15.5 * k * flat, 12 * k, 14.5 * k * flat); paint(c, '#e8c08a', 2 * k); ell(c, 34 * k, -15.5 * k * flat, 5 * k, 6.5 * k * flat); c.lineWidth = 1.6 * k; c.strokeStyle = '#a06a3a'; c.stroke();}
    c.restore();
  }
  // ---------- The board ----------
  function words(c, str, x, y, size, max) {
    const font = q => 'italic 900 '+q+'px "Barlow Condensed",sans-serif', tokens = str.split(' '); let q = size, total = 0, w = []; for (;;) {c.font = font(q); w = tokens.map(o => o === '▢' ? q * .95 : c.measureText(o).width); total = w.reduce((a, b) => a + b, 0) + (tokens.length - 1) * q * .28; if (total <= max || q < 12) break; q *= .94;}
    let px = x - total / 2; tokens.forEach((o, i) => {if (o === '▢') {rr(c, px, y - q * .46, q * .95, q * .92, q * .16); c.fillStyle = '#ffe9b0'; c.fill(); c.setLineDash([q * .16, q * .12]); c.lineWidth = q * .07; c.strokeStyle = '#c81e3c'; c.stroke(); c.setLineDash([]); if (phase === 'hit') text(c, String(s.items[s.best].label), px + q * .47, y + q * .03, q * .8, '#c81e3c', null);} else text(c, o, px + w[i] / 2, y + q * .03, q, '#3a2530', null); px += w[i] + q * .28;});
  }
  function drawBoard(c, t) {
    const {k, wide} = st, b = P.board, drop = (1 - out(swing)) * -(b.h + b.y + 20 * k), tilt = st.reduced ? 0 : Math.sin(t * 1.3) * .008; if (phase === 'done') return; c.save(); c.translate(b.x, drop); c.rotate(tilt); const x = -b.w / 2, y = b.y; for (const u of [-.36, .36]) line(c, b.w * u, -10, b.w * u, y + 6, 4 * k, '#7a4a2f'); rr(c, x, y, b.w, b.h, 14 * k); paint(c, vertical(c, y, y + b.h, ['#c98a4a', '#8a5530']), 3 * k); const m = 8 * k; rr(c, x + m, y + m, b.w - m * 2, b.h - m * 2, 9 * k); paint(c, '#fff8e4', 2 * k); const cx = 0, cy = y + b.h / 2, w = b.w - 44 * k, h = b.h - 34 * k, big = (wide ? 62 : 46) * k;
    if (s.kind === 'fair' && s.picture) {
      const d = split(s.q.goal), WIDE = {1:.66, 10:1.22, 100:1.24, 1000:1.6}, TALL = {1:.72, 10:1.12, 100:1.2, 1000:1.62}, groups = [1000, 100, 10, 1].filter(n => d[n]).map(n => ({n, m:d[n], cols:Math.min(d[n], n === 1000 ? 3 : 5), rows:Math.ceil(d[n] / (n === 1000 ? 3 : 5))})), units = groups.reduce((a, g) => a + g.cols * WIDE[g.n], 0) + (groups.length - 1) * .5, high = Math.max(...groups.map(g => g.rows * TALL[g.n])), q = Math.min(w / units, h / high, 50 * k); let px = cx - units * q / 2;
      for (const g of groups) {for (let i = 0; i < g.m; i++) basket(c, g.n, px + (i % g.cols + .5) * WIDE[g.n] * q, cy + high * q / 2 - (g.rows - 1 - Math.floor(i / g.cols)) * TALL[g.n] * q, q); px += (g.cols * WIDE[g.n] + .5) * q;}
    } else if (s.kind === 'river') {
      const q = s.q, rad = Math.min(h * .46, 74 * k); if (q.kind === 'long') {const gap2 = Math.min(b.w * .26, rad * 2.1); clock(c, cx - gap2, cy, rad, q.from); clock(c, cx + gap2, cy, rad, q.to); line(c, cx - 16 * k, cy, cx + 12 * k, cy, 5 * k, '#c81e3c'); poly(c, [[cx + 20 * k, cy], [cx + 6 * k, cy - 10 * k], [cx + 6 * k, cy + 10 * k]]); c.fillStyle = '#c81e3c'; c.fill();}
      else if (q.kind === 'later') {clock(c, cx - b.w * .22, cy, rad, q.from); words(c, (q.by > 0 ? '+ ' : '− ')+short(Math.abs(q.by)), cx + b.w * .2, cy - 12 * k, big * .8, b.w * .42); text(c, q.by > 0 ? 'later' : 'earlier', cx + b.w * .2, cy + 26 * k, big * .5, '#c81e3c', null);} else clock(c, cx, cy, rad, q.t);
    } else if (s.kind === 'stalk') {
      const q = s.q, under = q.kind === 'round' ? 'nearest '+NEAREST[q.to] : q.kind === 'choose' ? 'between '+num(q.gate.lo)+' and '+num(q.gate.hi) : q.kind === 'signs' ? 'Which is true?' : 'Where does it fit?', top = q.kind === 'choose' ? num(q.from)+' ± ▢' : q.kind === 'drop' ? num(q.from)+' '+signed(q.by).replace(/^(.)/, '$1 ') : num(q.n); words(c, top.replace('±', 'and'), cx, cy - 14 * k, big, w); words(c, under, cx, cy + (wide ? 44 : 34) * k, big * .5, w);
    } else {const str = board(s), split2 = str.length > (wide ? 26 : 20), mid = split2 ? str.indexOf(' ', Math.floor(str.length / 2)) : -1; if (mid > 0) {words(c, str.slice(0, mid), cx, cy - big * .42, big * .8, w); words(c, str.slice(mid + 1), cx, cy + big * .46, big * .8, w);} else words(c, str, cx, cy, big * (s.kind === 'mill' ? 1.08 : 1), w);}
    c.restore();
  }
  function draw(c) {
    if (!P || !s) return; const {W, H, k, now:t, wide} = st, still = st.reduced, run = still ? 0 : clamp(pace), y = P.ground; drawFarm(c, st.art, {W, H, k, t, quiet:still, ground:y - 40 * k, trees:last ? 2 : 4, castleAt:.1, scroll}); decor(c, t); drawPath(c, st.art, {W, k, scroll}, y - 16 * k, y + 20 * k);
    // Fennel, with the lantern held out in front. He hops over things too, and keeps looking back.
    const fx = foxX(), fs = P.h * .98 * (1 - hide * .25), over2 = thing ? clamp(1 - Math.abs(thing.x - fx) / (100 * k)) : 0; if (hide < .96) {for (let i = 1; i < 4; i++) {if (still || !run) break; const u = (stride * .16 + i / 3) % 1; ell(c, fx - (.26 + u * .46) * fs, y - u * 12 * k, (4 + u * 6) * k, (3 + u * 4) * k); c.fillStyle = 'rgba(255,240,210,'+(1 - u) * .6+')'; c.fill();} c.save(); c.globalAlpha = hide > .8 ? (1 - hide) * 5 : 1; fennel(c, fx, y, fs, {t, quiet:still, run, phase:stride * 1.15, face:pace === 0 && phase === 'miss' ? -1 : 1, mood:'worried', look:run > .5 && t % 5 > 3.7 ? -1 : 0, lift:Math.sin(over2 * Math.PI / 2) * 54 * k, carry:(g, q) => clue(g, 'lantern', 0, q * .115, q * .24)}); c.restore();}
    if (!still && !last && phase !== 'done') {const ax = P.x + P.h * 1.3 + wrap(-scroll * 1, W * .9); acorn(c, ax, y + 12 * k, 12 * k, 1.2);}
    if (thing) hurdle(c, thing);
    // The crew, in front of the sign so a leap never hides Leo.
    drawBoard(c, t);
    const h = P.h, fallen = tumble > 0, down = fallen ? tumble < .62 : false, pose = st.ship(); drawDot(c, fallen ? 'scared' : st.cheer > 0 ? 'cheer' : 'stand', P.x - h * .78, y + 6 * k, h * .6, {t, quiet:still, run, phase:stride, face:1, lift:thing && !thing.burst ? Math.sqrt(clamp(1 - Math.abs(thing.x - P.x + h * .78) / (92 * k))) * 62 * k : 0}); 
    leo(c, P.x, y + 2 * k, h, {t, quiet:still, run:fallen ? 0 : run, phase:stride, bag:false, lift, ...(fallen ? {move:down ? 'fall' : 'rise', k:down ? clamp(tumble / .5) : clamp((tumble - .62) / .38)} : lift > 2 ? {move:'jump', k:clamp(.2 + lift / (86 * k) * .4)} : pose.move !== 'idle' ? {move:pose.move, k:pose.moveK} : {}), mood:{feel:st.cheer > 0 ? 'laugh' : 'focus', much:.6}});
    if (fallen && tumble > .3) for (let i = 0; i < 5; i++) line(c, P.x + (i - 2) * 7 * k, y - h * (.74 + (i % 2) * .07) + (down ? h * .45 : 0), P.x + (i - 1.4) * 9 * k, y - h * (.86 + (i % 3) * .05) + (down ? h * .45 : 0), 2.4 * k, '#ffd25a');
    tally(c, P.x + h * .62, y - h * 1.02 + (still ? 0 : Math.sin(t * 2.2) * 5 * k), h * .42, t, false, {quiet:still, fly:true, happy:st.cheer > 0, face:1}); driftLeaves(c, {W, H, k, t, quiet:still}, 8, scroll * .2);
  }

  // ---------- Start ----------
  tray.addEventListener('click', event => {const b = event.target.closest('[data-chip]'); if (b && clear()) press(Number(b.dataset.chip));}, {signal:st.signal});
  function autoPlay() {if (st.dead || !st.auto || phase !== 'choose') return; st.later(1, () => {if (st.auto && phase === 'choose') press(s.best);});}
  loadFolk().catch(() => {}); s = makeQuestion(r, kind, stage, st.coach.step, []); st.start(); lay(); nextQuestion(true);
  return {
    guide:'Keys: number keys answer. Arrow keys choose one, and Enter sends it.',
    shown:'',
    show() {st.auto = true; sync(); st.later(.02, () => api.say('Watch Leo do it. '+tip(s)+' (No crown for this dash.)')); autoPlay();},
    key(event) {return !story && clear() && pickKeys(event, host, buttons, press);},
    lock(on) {const opening = st.locked && !on; st.locked = on; sync(); if (opening && phase === 'choose') st.calm(patience(api.option(), s, st.coach.step), st.front);},
    destroy() {story?.destroy(); st.destroy();}
  };
}
// The Harvest Fair's straw lion, on its post beside the garden. `bare` shows it after Fennel has borrowed its mane.
export function strawLion(c, x, y, s, t, quiet, bare = false) {
  const w = Math.max(1.2, s * .02), a = quiet ? 0 : Math.sin(t * 1.2) * .03; c.save(); c.translate(x, y); c.rotate(a); c.lineJoin = c.lineCap = 'round'; line(c, 0, 0, 0, -s * .8, w * 3.4, '#7a4a2f'); line(c, -s * .4, -s * .56, s * .4, -s * .56, w * 3, '#7a4a2f');
  // A rope tail, straw paws and a patched blue tunic.
  c.beginPath(); c.moveTo(s * .14, -s * .22); c.quadraticCurveTo(s * .34, -s * .14, s * .32, -s * .34); for (const [q, h] of [[w * 3.4, INK], [w * 1.8, '#e0b060']]) {c.lineWidth = q; c.strokeStyle = h; c.stroke();} for (let i = -2; i <= 2; i++) line(c, s * .32, -s * .33, s * (.32 + i * .025), -s * .43, w * 1.4, i % 2 ? '#f0c050' : '#c88a34');
  for (const side of [-1, 1]) for (let i = 0; i < 5; i++) line(c, side * s * .36, -s * .56, side * s * (.44 + i % 2 * .03), -s * (.5 + i * .03), w * 1.3, '#f0c050');
  poly(c, [[-s * .36, -s * .64], [s * .36, -s * .64], [s * .34, -s * .48], [s * .17, -s * .46], [s * .19, -s * .18], [-s * .19, -s * .18], [-s * .17, -s * .46], [-s * .34, -s * .48]]); paint(c, '#4a7fd0', w); for (const v of [-.3, -.42]) {rr(c, -s * .05 + (v < -.35 ? s * .06 : 0), s * v, s * .1, s * .09, w); paint(c, '#e2574c', w * .8);}
  // The mane is a ring of straw. Two tufts are left when it's bare.
  for (let i = 0; i < 26; i++) {if (bare && ![1, 2, 11, 12].includes(i)) continue; const q = i / 26 * TAU, r = s * (.26 + i % 3 * .022); line(c, Math.cos(q) * s * .13, -s * .78 + Math.sin(q) * s * .13, Math.cos(q) * r, -s * .78 + Math.sin(q) * r, w * 3, INK); line(c, Math.cos(q) * s * .13, -s * .78 + Math.sin(q) * s * .13, Math.cos(q) * r, -s * .78 + Math.sin(q) * r, w * 1.8, ['#ffe08a', '#f0c050', '#d99a34'][i % 3]);}
  for (const side of [-1, 1]) {ell(c, side * s * .125, -s * .9, s * .055, s * .055); paint(c, '#e8b45c', w); ell(c, side * s * .125, -s * .895, s * .028, s * .028); c.fillStyle = '#c97a4a'; c.fill();} ell(c, 0, -s * .78, s * .16, s * .155); paint(c, '#f0c878', w); ell(c, 0, -s * .72, s * .08, s * .058); paint(c, '#fff0cf', w * .7); poly(c, [[-s * .026, -s * .765], [s * .026, -s * .765], [0, -s * .735]]); paint(c, '#a8503a', w * .7);
  c.lineWidth = w; c.strokeStyle = INK; for (const side of [-1, 1]) {ell(c, side * s * .068, -s * .81, s * .021, s * .021); paint(c, '#5a3a24', w * .7); c.beginPath(); c.moveTo(0, -s * .735); c.quadraticCurveTo(side * s * .01, -s * .7, side * s * .05, -s * .71); c.lineWidth = w * .9; c.strokeStyle = INK; c.stroke();}
  ell(c, 0, -s * .905, s * .2, s * .04); paint(c, '#c98a4a', w); poly(c, [[-s * .11, -s * .91], [-s * .05, -s * 1.09], [s * .08, -s * 1.11], [s * .12, -s * .91]]); paint(c, '#d99a52', w); line(c, -s * .1, -s * .93, s * .11, -s * .93, w * 2.4, '#c81e3c'); if (bare) for (const dx of [-.15, .17]) acorn(c, dx * s, -s * .925, s * .07, dx); c.restore();
}
