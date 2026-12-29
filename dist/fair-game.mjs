import {ticketWords} from './goose-voice.mjs';
// The Balloon Fair: apples float away under balloons, in baskets of 1, 10, 100 and 1,000. Tap balloons and the baskets
// drop into Dot's wagon, each kind in its own part. Ten of a kind tie up into one of the next. Ring the bell when
// the load matches the ticket. After the last ticket, there is a flurry of balloons to pop just for fun.
import {TICKETS, STALLS, NAMES, makeTicket, total, ready, tie, right, next, wrong, tip, solved, patience, count, fmt, say} from './fair-engine.mjs';
import {HOURS, TAU, INK, clamp, lerp, ell, paint, line, vertical, rr, poly, text, glow, crown, makeFarm, drawFarm, driftLeaves, bunting, stall, basket, tagColor, folk, loadFolk, drawLeo, tally, drawDot, acorn, feather, wrap} from './goose-art.mjs';
import {sceneSize, rain, prizeClue, soak} from './goose-kit.mjs';
import {createScene, ease, out} from './isles-kit.mjs';

const STRONGER = ['', 'Bigger tickets now!', 'Look at you go! Trickier tickets.', 'Hundreds of apples! Keep popping.', 'These are big orders, Leo!', 'The biggest tickets at the fair!'];
const COLORS = {1:['#ff7a86', '#d9304a'], 10:['#6fb8ff', '#2f74d0'], 100:['#b68cff', '#6d3fc4'], 1000:['#ffc25a', '#dd8420']}, PARTY = [['#ff7a86', '#d9304a'], ['#ffd65a', '#e39a1c'], ['#7fd884', '#3a9a58'], ['#6fb8ff', '#2f74d0'], ['#d59aff', '#8a4ad0']];

function balloon(c, x, y, q, [light, dark], t, quiet, load) {
  const sway = quiet ? 0 : Math.sin(t * 1.4 + x) * q * .08; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y + q * 1.1); c.quadraticCurveTo(x + sway * 2, y + q * 1.5, x + sway, y + q * 1.9); c.lineWidth = Math.max(1.2, q * .05); c.strokeStyle = '#5a3a4a'; c.stroke(); load?.(x + sway, y + q * 1.86);
  c.beginPath(); c.moveTo(x, y + q * 1.06); c.bezierCurveTo(x - q * .7, y + q * .7, x - q, y + q * .2, x - q * .92, y - q * .28); c.bezierCurveTo(x - q * .8, y - q * 1.2, x + q * .8, y - q * 1.2, x + q * .92, y - q * .28); c.bezierCurveTo(x + q, y + q * .2, x + q * .7, y + q * .7, x, y + q * 1.06); c.closePath(); const g = c.createRadialGradient(x - q * .35, y - q * .45, q * .1, x, y, q * 1.15); g.addColorStop(0, '#fff'); g.addColorStop(.24, light); g.addColorStop(1, dark); paint(c, g, Math.max(1.4, q * .06)); poly(c, [[x - q * .12, y + q * 1.2], [x, y + q * 1.02], [x + q * .12, y + q * 1.2]]); paint(c, dark, Math.max(1, q * .04));
}

export function mountFair(host, level, api) {
  const {stall:booth, rng:r} = level, sound = api.sound, last = booth === STALLS.at(-1);
  let q = null, all = [], index = 0, phase = 'come', load = {1000:0, 100:0, 10:0, 1:0}, shown = {...load}, slips = 0, floats = [], drops = [], shots = [], buttons = [], parts = [], history = [], P = null, roll = 1, wobble = 0, tying = null, bell = 0, treat = null, popped = 0;
  const st = createScene(host, api, {
    key:'kh-royals-goose-chase-fair-v1', parts:TICKETS, part:'tickets', meter:'Skill', stronger:STRONGER, eased:'Smaller tickets for a bit. Easy does it.', picks:'Balloons',
    log:'<p class="wp-sum gc-sum" aria-live="polite"></p><button type="button" class="qs-btn gc-go"></button>', size:sceneSize([.56, 410, 540], [.52, 380, 470]),
    art:() => makeFarm(HOURS[level.index], st.k, st.dpr), step, draw, idle:() => phase === 'play', storm() {phase = 'wet'; sync(); soak(st, api, tip(q), () => {phase = 'play'; sync();});}, front:(c, u) => rain(st)(c, u), hoot() {api.say('Hoot! Rain is coming. '+ask());}, resized() {lay();}
  });
  const {$} = st, sum = $('.gc-sum'), go = $('.gc-go'), prize = prizeClue(st, sound, 'blanket'); go.innerHTML = 'Ring the bell'; $('.wp-log').classList.add('gc-log');
  const clear = () => phase === 'play' && !st.locked && !st.auto && !tying, ask = () => (q.kind === 'short' ? 'The baskets of '+q.sold+' are sold out! ' : '')+q.ask+'.'+(api.tries() >= 2 && !st.auto ? ' '+tip(q) : '');

  // ---------- Where things go ----------
  function lay() {
    if (!st.W || !q) return; const {W, H, k} = st, n = q.kinds.length, wide = st.wide, w = wide ? Math.min(W * .56, 156 * k * n + 40 * k) : W - 16, x = wide ? W * .5 - w / 2 : 8, h = (wide ? 118 : 104) * k, floor = H - (wide ? 40 : 88) * k, top = floor - 50 * k - h, unit = Math.min(wide ? 31 * k : 25, w / n / 5.1);
    P = {x, w, top, h, floor, n, unit, col:i => x + w * (i + .5) / n, cw:w / n, sky:(wide ? 62 : 50) * k}; const rows = wide ? 3 : 2, tall = top - P.sky - 26 * k; P.q = clamp(Math.min(tall / rows * .38, P.cw * .25), 16, 31 * k); P.rows = rows; place();
  }
  const spot = f => {const i = q.kinds.indexOf(f.kind), rows = P.rows, u = (f.row + .5) / rows, room = P.top - P.sky - 34 * st.k; return {x:P.col(i) + (rows === 1 ? 0 : (f.row % 2 ? 1 : -1) * P.cw * .19), y:P.sky + P.q * .7 + room * (u - .5 / rows) + (1 - out(f.in)) * (P.floor - P.sky) * .7 + (st.reduced ? 0 : Math.sin(st.now * 1.3 + f.row * 2 + i) * 4 * st.k)};};
  // The nth basket in a part of the wagon: rows of five, from the bottom up.
  const slot = (kind, n) => {const i = q.kinds.indexOf(kind), u = P.unit; return {x:P.col(i) + (n % 5 - 2) * u * .94, y:P.top + P.h - 5 * st.k - Math.floor(n / 5) * u * .9};};
  const small = kind => P.unit * (kind === 1 ? 1.25 : kind === 10 ? .82 : kind === 100 ? .72 : .58);

  // ---------- Tickets ----------
  function newTicket(first) {
    q = makeTicket(r, booth.kind, st.coach.step, all); all.push(q); api.question?.(ticketWords(q)); slips = 0; load = {...q.start}; shown = {...load}; history = []; drops = []; shots = []; phase = first ? 'play' : 'come'; api.fresh?.(); lay(); build(); st.calm(patience(api.option(), q)); st.lamps(index); roll = first ? 0 : 1; if (!first) {st.run(.8, u => {roll = 1 - out(u);}, () => {phase = 'play'; sync();}); api.say(ask());} show(); sync();
  }
  function build() {
    floats = q.kinds.flatMap(kind => kind === q.sold ? [] : Array.from({length:P?.rows || (st.wide ? 3 : 2)}, (_, row) => ({kind, row, in:0, gone:false}))); floats.forEach((f, i) => st.run(.6, u => {f.in = u;}, null, i * .05));
    st.box.innerHTML = floats.map((f, i) => '<button type="button" class="wp-pick gf-balloon" data-float="'+i+'"'+(f.row === 0 ? ' data-key="'+(q.kinds.indexOf(f.kind) + 1)+'"' : '')+' aria-label="Pop: '+(f.kind === 1 ? '1 apple' : fmt(f.kind)+' apples')+'"></button>').join('')+q.kinds.map(kind => '<button type="button" class="gf-part" data-part="'+kind+'"></button>').join('');
    buttons = [...st.box.querySelectorAll('.gf-balloon')]; parts = [...st.box.querySelectorAll('.gf-part')]; place();
  }
  function show(done) {
    sum.innerHTML = done ? '<b>'+q.kinds.filter(k => load[k]).map(k => count(load[k], k)).join(' + ')+' = '+fmt(q.goal)+'</b>' : '<small>Ticket '+(index + 1)+' of '+TICKETS+(q.sold ? ' · no '+NAMES[q.sold][1]+' left' : '')+'</small>'+q.ask.replace('Load ', ''); sum.classList.toggle('done', Boolean(done)); sum.classList.toggle('gc-long', sum.textContent.length > 34);
  }
  function sync() {
    const free = clear(), at = document.activeElement; buttons.forEach((b, i) => {const f = floats[i]; b.disabled = !free || f.gone || f.in < .5;}); parts.forEach(b => {const kind = Number(b.dataset.part), n = load[kind]; b.disabled = !free || !n; b.setAttribute('aria-label', NAMES[kind][1]+': '+n+'. Take one out.');}); go.disabled = !free;
    if (free && at?.dataset?.float && at.disabled) (buttons.find(b => !b.disabled && floats[b.dataset.float].kind === floats[at.dataset.float]?.kind) || go).focus({preventScroll:true});
  }
  function place() {
    if (!P || treat) return; buttons.forEach((b, i) => {const f = floats[i], p = spot(f), size = Math.max(48, P.q * 2.6); b.style.width = size+'px'; b.style.height = Math.max(56, P.q * 3.7)+'px'; b.style.transform = 'translate('+p.x.toFixed(1)+'px,'+(p.y + P.q * .8).toFixed(1)+'px) translate(-50%,-50%)';});
    parts.forEach((b, i) => {Object.assign(b.style, {left:P.x + P.w * i / P.n + 'px', top:P.top - 6 * st.k + 'px', width:P.w / P.n + 'px', height:P.h + 32 * st.k + 'px'});});
  }

  // ---------- Popping and loading ----------
  const hand = () => {const L = leo(); return {x:L.x + L.h * .3, y:L.y - L.h * .62};}, leo = () => st.wide ? {x:Math.max(P.x - 74 * st.k, 62 * st.k), y:P.floor + 14 * st.k, h:128 * st.k} : {x:st.W * .2, y:st.H - 10 * st.k, h:92 * st.k};
  function pop(i) {
    const f = floats[i]; if (phase !== 'play' || tying || !f || f.gone || f.in < .5) return; api.touch(); f.gone = true; load[f.kind]++; history.push(f.kind); const to = spot(f), from = hand(), n = load[f.kind] - 1; st.pose('throw', .45); sound.tone(700, .08, 'triangle', .04, 1100);
    const shot = {from, to, u:0}; shots.push(shot); st.run(.2, u => {shot.u = u;}, () => {
      shots.splice(shots.indexOf(shot), 1); sound.pop(); st.sparkle(to.x, to.y, 10, {speed:150, colors:COLORS[f.kind], q:4}); const d = {kind:f.kind, x:to.x, y:to.y + P.q * 1.9, to:slot(f.kind, n), u:0}; drops.push(d);
      st.run(.42, u => {d.u = u;}, () => {drops.splice(drops.indexOf(d), 1); shown[f.kind]++; wobble = 1; sound.play('land', {volume:.28}) || sound.click(); bundle();});
      st.run(.4, u => {f.in = u; if (u > .5 && f.gone) {f.gone = false; sync();}}, null, .1); f.in = 0;
    }); sync();
  }
  const busy = () => shots.length || drops.length || tying;
  // Ten of a kind tie themselves into one of the next.
  function bundle() {
    const kind = ready(shown, q.kinds); if (!kind || tying) {sync(); return;} const from = Array.from({length:10}, (_, n) => slot(kind, n)), to = slot(kind * 10, shown[kind * 10]); tying = {kind, from, to, u:0}; sync(); sound.spark(); if (!st.auto) api.say('Ten '+NAMES[kind][1]+' make one <b>'+NAMES[kind * 10][0]+'</b>!');
    st.run(.85, u => {tying.u = u;}, () => {tying = null; load = tie(load, kind); shown = tie(shown, kind); history = []; st.sparkle(to.x, to.y, 14, {speed:120, colors:[tagColor(kind * 10), '#fff']}); sound.place(); bundle();}, .15);
  }
  function back(kind) {
    if (phase !== 'play' || busy() || !load[kind]) return; api.touch(); load[kind]--; shown[kind]--; const n = history.lastIndexOf(kind); if (n >= 0) history.splice(n, 1); const from = slot(kind, load[kind]), d = {kind, x:from.x, y:from.y, up:true, u:0}; drops.push(d); sound.tone(520, .2, 'sine', .04, 260); st.run(.55, u => {d.u = u;}, () => drops.splice(drops.indexOf(d), 1)); sync();
  }
  function ring() {
    if (phase !== 'play') return; if (busy()) {phase = 'wait'; sync(); const again = () => {if (busy()) st.later(.1, again); else {phase = 'play'; ring();}}; again(); return;}
    phase = 'ring'; sync(); api.touch(); bell = 1; sound.tone(1568, .5, 'sine', .07, 1560); sound.tone(2093, .7, 'sine', .04, 2085); st.later(.35, () => right(q, load) ? sent() : no());
  }
  function no() {
    slips++; st.slip(); wobble = 1.6; st.shake = st.reduced ? 0 : .5; st.pose('no', .9); sound.clunk(); const auto = st.auto; api.miss(wrong(q, load), tip(q)); st.later(.9, () => {phase = 'play'; sync(); if (auto) autoPlay();});
  }
  function sent() {
    const clean = !slips && !st.auto; phase = 'done'; st.auto = false; index++; st.lamps(index); show(true); sync(); sound.yes(); st.cheer = 1; st.pose('cheer', 1.2); st.pass(clean); st.sparkle(P.x + P.w / 2, P.top, 26, {rx:P.w * .4, speed:150}); api.say(['Off it goes!', 'Lovely load!', 'Just right!', 'That’s the one!'][index - 1]+' '+solved(q), 'right');
    st.run(1.1, u => {roll = -ease(u);}, null, 1.15); st.later(2.3, () => index >= TICKETS ? flurry() : newTicket());
  }

  // ---------- The treat ----------
  function flurry() {
    st.limit = 0; if (st.reduced) {finish(); return;} phase = 'treat'; popped = 0; buttons = []; parts = []; const n = st.wide ? 14 : 10; sum.innerHTML = '<small>Just for fun</small>Pop them <b>all!</b>'; go.disabled = true; api.say('All the tickets are done! <b>Pop as many as you can!</b>', 'right');
    treat = Array.from({length:n}, (_, i) => ({x:st.W * (.1 + .8 * ((i * .618 + .3) % 1)), t0:st.now + .3 + i * .33, speed:(88 + i * 31 % 40) * st.k, hue:PARTY[i % 5], gold:i % 4 === 1, done:false})); st.box.innerHTML = treat.map((_, i) => '<button type="button" class="wp-pick gf-treat" data-treat="'+i+'" aria-label="Pop"></button>').join(''); buttons = [...st.box.children]; const wait = () => {if (treat.every(b => b.done || treatAt(b).y < -40 * st.k)) {finish(); return;} st.later(.2, wait);}; st.later(1, wait);
  }
  const treatAt = b => ({x:b.x + Math.sin((st.now - b.t0) * 1.7 + b.x) * 16 * st.k, y:st.H + 40 * st.k - Math.max(0, st.now - b.t0) * b.speed * 1.25});
  function popTreat(i) {
    const b = treat?.[i]; if (phase !== 'treat' || !b || b.done || st.locked) return; const p = treatAt(b); if (p.y > st.H + 10 * st.k) return; b.done = true; buttons[i].disabled = true; popped++; sound.pop(); if (b.gold) sound.spark(); st.pose('throw', .35); st.sparkle(p.x, p.y, b.gold ? 26 : 12, {speed:b.gold ? 210 : 150, colors:b.gold ? ['#ffe27a', '#fff'] : b.hue}); sum.innerHTML = '<small>Just for fun</small><b>'+popped+'</b> popped!';
  }
  function finish() {
    phase = 'over'; treat = null; st.box.innerHTML = ''; buttons = []; parts = []; st.finish(level.index === 0, api.tries() === 0 && !api.showed()); roll = 1; load = {1000:0, 100:0, 10:0, 1:0}; shown = {...load}; st.run(.9, u => {roll = 1 - out(u);}); st.cheer = 1;
    const win = () => api.win({stat:api.tries(), label:api.tries() === 1 ? 'Wrong load' : 'Wrong loads', note:'Every load was right.', again:'Can you fill every ticket with no wrong loads?', title:last ? 'A clue!' : undefined, praise:last ? 'A red blanket is missing, and someone paid with acorns. Who would do that?' : popped ? 'All packed! And '+popped+' balloons popped just for fun.' : 'All packed and on its way!', delay:last ? 2200 : 900});
    if (!last) {win(); return;} api.say('Wait, what’s this at the blanket stall?'); const L = leo(); prize.rise({x:st.W * (st.wide ? .9 : .82), y:P.floor - 40 * st.k}, {x:st.wide ? st.W * .5 : st.W * .56, y:P.top - (st.wide ? 40 : 30) * st.k}, win);
  }

  // ---------- Every frame ----------
  function step(dt) {
    wobble = Math.max(0, wobble - dt * 3); bell = Math.max(0, bell - dt * 1.4); place();
    if (treat) buttons.forEach((b, i) => {const p = treatAt(treat[i]); b.style.transform = 'translate('+p.x.toFixed(1)+'px,'+p.y.toFixed(1)+'px) translate(-50%,-50%)';});
  }
  function wagon(c, dx) {
    const {k} = st, {x, w, top, h, floor, n} = P, t = st.now, bounce = st.reduced ? 0 : Math.sin(wobble * 14) * wobble * 3 * k, y = top + bounce, turn = dx / (17 * k); c.save(); c.translate(dx, 0);
    // Dot pulls from the front.
    const lx = x + w + (st.wide ? 62 : 0) * k; if (st.wide) {line(c, x + w - 4 * k, floor - 26 * k, lx - 16 * k, floor - 24 * k, 7 * k, INK); line(c, x + w - 4 * k, floor - 26 * k, lx - 16 * k, floor - 24 * k, 4 * k, '#a8703a'); drawDot(c, phase === 'wet' ? 'scared' : st.cheer > 0 ? 'cheer' : 'stand', lx, floor + 6 * k, 88 * k, {t, quiet:st.reduced, run:Math.abs(dx) > 1 && !st.reduced ? 1 : 0, phase:t * 11, face:1});}
    ell(c, x + w / 2, floor + 5 * k, w * .52, 9 * k); c.fillStyle = 'rgba(30,20,40,.28)'; c.fill(); rr(c, x, y, w, h, 9 * k); paint(c, vertical(c, y, y + h, ['#8a5a34', '#5f3a26']), 2.6 * k);
    q.kinds.forEach((kind, i) => {const a = x + w * i / n; rr(c, a + 5 * k, y + 5 * k, w / n - 10 * k, h - 9 * k, 6 * k); c.fillStyle = kind === q.sold ? '#3a2530' : '#432b2c'; c.fill(); if (i) {rr(c, a - 3 * k, y - 3 * k, 6 * k, h + 4 * k, 2 * k); paint(c, '#c98a4a', 1.6 * k);}});
    // What's inside. A tied-up ten flies to the next part.
    c.save(); rr(c, x + 3 * k, y - 60 * k, w - 6 * k, h + 57 * k, 6 * k); c.clip(); for (const kind of q.kinds) {const hide = tying?.kind === kind ? 10 : 0; for (let m = shown[kind] - 1; m >= hide; m--) {const p = slot(kind, m - hide * (tying ? 0 : 1)); basket(c, kind, p.x, p.y + bounce, small(kind), {tag:kind >= 100});}} c.restore();
    rr(c, x - 4 * k, y + h - 2 * k, w + 8 * k, 28 * k, 6 * k); paint(c, vertical(c, y + h, y + h + 26 * k, ['#e8b566', '#a8703a']), 2.4 * k);
    q.kinds.forEach((kind, i) => {const cx = x + w * (i + .5) / n, size = st.wide ? 21 * k : 17, m = shown[kind], words = st.wide || n < 4 ? m+' '+NAMES[kind][m === 1 ? 0 : 1].toUpperCase() : m+' × '+fmt(kind), pw = P.cw * .94; rr(c, cx - pw / 2, y + h + 2 * k, pw, 21 * k, 5 * k); c.fillStyle = tagColor(kind); c.fill(); text(c, words, cx, y + h + 13.4 * k, Math.min(size, pw / (n > 3 ? 6.4 : 7) * 1.5), '#fff', null);});
    for (const u of [.12, .88]) {const wx = x + w * u, wy = floor - 9 * k; ell(c, wx, wy, 19 * k, 19 * k); paint(c, '#a8703a', 3 * k); ell(c, wx, wy, 13 * k, 13 * k); paint(c, '#e8b566', 1.6 * k); for (let i = 0; i < 4; i++) {const a = turn + i * TAU / 8; line(c, wx + Math.cos(a) * 14 * k, wy + Math.sin(a) * 14 * k, wx - Math.cos(a) * 14 * k, wy - Math.sin(a) * 14 * k, 2.6 * k, '#7a4a2f');} ell(c, wx, wy, 4.5 * k, 4.5 * k); paint(c, '#ffd044', 1.4 * k);}
    c.restore();
  }
  function draw(c) {
    if (!P || !q) return; const {W, H, k, now:t} = st, quiet = st.reduced, L = leo(), pose = st.ship(); drawFarm(c, st.art, {W, H, k, t, quiet, ground:st.wide ? P.floor - 78 * k : P.top + P.h * .5, trees:st.wide ? 4 : 3, castleAt:.12});
    bunting(c, -10, (st.wide ? 44 : 40) * k, W * .5, 40 * k, k, t, quiet, 20); bunting(c, W * .5, 40 * k, W + 10, 46 * k, k, t, quiet, 20);
    if (st.wide) {const sx = W * .915; stall(c, sx, P.floor - 6 * k, 128 * k, 150 * k, ['#e2574c', '#fff4da'], {goods() {const face = folk('grocer-hal'); if (face) {c.save(); c.beginPath(); c.rect(sx - 60 * k, P.floor - 190 * k, 120 * k, 136 * k); c.clip(); c.drawImage(face, sx - 42 * k, P.floor - 146 * k + (quiet ? 0 : Math.sin(t * 2) * 1.6 * k), 84 * k, 84 * k); c.restore();} else {ell(c, sx, P.floor - 84 * k, 22 * k, 22 * k); paint(c, '#c98a4a', 2 * k);}}}); for (let i = 0; i < 5; i++) basket(c, 1, sx + (i - 2) * 22 * k, P.floor - 60 * k, 30 * k);}
    wagon(c, roll * (roll > 0 ? -(P.x + P.w + 60 * k) : -(W - P.x + 80 * k)));
    // The bell on its post.
    const bx = st.wide ? P.x + P.w + 6 * k : W - 34 * k, by = st.wide ? P.top - 34 * k : P.floor + 16 * k, swing = quiet ? 0 : Math.sin(bell * 22) * bell * .5; if (st.wide) line(c, bx, P.floor, bx, by - 24 * k, 7 * k, INK); if (st.wide) {line(c, bx, P.floor, bx, by - 24 * k, 4 * k, '#8a5a34'); c.save(); c.translate(bx - 14 * k, by - 20 * k); line(c, 16 * k, 0, -6 * k, 0, 5 * k, '#8a5a34'); c.rotate(swing); c.beginPath(); c.moveTo(-13 * k, 24 * k); c.quadraticCurveTo(-10 * k, 18 * k, -9 * k, 9 * k); c.quadraticCurveTo(0, -5 * k, 9 * k, 9 * k); c.quadraticCurveTo(10 * k, 18 * k, 13 * k, 24 * k); c.closePath(); paint(c, vertical(c, 0, 24 * k, ['#fff0a8', '#e0a02c']), 2 * k); ell(c, 0, 27 * k, 4 * k, 4 * k); paint(c, '#b0702c', 1.4 * k); c.restore();}
    if (q.sold && phase !== 'treat' && phase !== 'over') {const i = q.kinds.indexOf(q.sold), sx = P.col(i), sy = lerp(P.sky, P.top, .5); c.save(); c.translate(sx, sy); c.rotate(-.08 + (quiet ? 0 : Math.sin(t * 1.5) * .03)); rr(c, -P.cw * .4, -20 * k, P.cw * .8, 40 * k, 7 * k); paint(c, '#fff4da', 2.4 * k); text(c, 'SOLD OUT', 0, 1, Math.min(24 * k, P.cw * .2), '#c81e3c', null); c.restore();}
    if (phase !== 'treat' && phase !== 'over') floats.forEach((f, i) => {if (f.gone && f.in === 0) return; const p = spot(f), hot = buttons[i]?.matches(':hover:not(:disabled),:focus-visible'); if (hot) glow(c, p.x, p.y, P.q * 2, '#fff3b0', .9); balloon(c, p.x, p.y, P.q, COLORS[f.kind], t + i, quiet, (x, y) => basket(c, f.kind, x, y + P.q * (f.kind === 1 ? .8 : .7), P.q * (f.kind === 1 ? 1.5 : f.kind === 10 ? 1.05 : .92)));});
    for (const d of drops) {const e = d.up ? -d.u * d.u * (P.top + 60 * k) : 0, x = d.up ? d.x : lerp(d.x, d.to.x, ease(d.u)), y = d.up ? d.y + e : lerp(d.y, d.to.y, d.u * d.u), size = d.up ? small(d.kind) : lerp(P.q * 1.05, small(d.kind), d.u); if (d.up) balloon(c, x, y - size * 2.7, size * .9, COLORS[d.kind], t, quiet); basket(c, d.kind, x, y, size, {tag:d.kind >= 100});}
    if (tying) {const {from, to, u, kind} = tying, g = ease(clamp(u * 1.25)); from.forEach((p, i) => {const a = i / 10 * TAU + u * 7, rad = Math.sin(clamp(u) * Math.PI) * 26 * k; basket(c, kind, lerp(p.x, to.x, g) + Math.cos(a) * rad, lerp(p.y, to.y, g) + Math.sin(a) * rad * .7 - Math.sin(u * Math.PI) * 50 * k, small(kind) * (1 - g * .55), {tag:false});}); if (u > .75) {glow(c, to.x, to.y - 10 * k, 60 * k, '#fff3b0', (u - .75) * 4); basket(c, kind * 10, to.x, to.y, small(kind * 10) * out((u - .75) * 4), {tag:kind >= 10});}}
    if (!st.wide) drawDot(c, phase === 'wet' ? 'scared' : st.cheer > 0 ? 'cheer' : 'stand', W * .56, H - 10 * k, 72 * k, {t, quiet, face:-1});
    drawLeo(c, L.x, L.y, L.h, {t, quiet, cheer:st.cheer, move:pose.move, moveK:pose.moveK}); tally(c, L.x + (st.wide ? -L.h * .42 : L.h * .86), L.y - L.h * (st.wide ? .86 : .42) + (quiet ? 0 : Math.sin(t * 2.2) * 4 * k), L.h * .42, t, false, {quiet, fly:true, happy:st.cheer > 0, face:1});
    for (const s of shots) acorn(c, lerp(s.from.x, s.to.x, s.u), lerp(s.from.y, s.to.y, s.u) - Math.sin(s.u * Math.PI) * 16 * k, 17 * k, s.u * 9);
    treat?.forEach(b => {if (b.done) return; const p = treatAt(b); balloon(c, p.x, p.y, 24 * k, b.hue, t, quiet, b.gold ? (x, y) => {c.save(); c.translate(x, y + 30 * k); c.rotate(.3); feather(c, 34 * k, ['#fff0a0', '#f0a82c']); c.restore();} : null);});
    driftLeaves(c, {W, H, k, t, quiet}, 6); prize.draw(c);
  }

  // ---------- Start ----------
  st.box.addEventListener('click', event => {const b = event.target.closest('button'); if (!b || st.auto) return; if (b.dataset.treat) popTreat(Number(b.dataset.treat)); else if (b.dataset.float) pop(Number(b.dataset.float)); else if (b.dataset.part) back(Number(b.dataset.part));}, {signal:st.signal}); go.addEventListener('click', () => {if (clear()) ring();}, {signal:st.signal});
  function popKind(kind) {const i = floats.findIndex(f => f.kind === kind && !f.gone && f.in >= .5); if (i >= 0) pop(i); return i >= 0;}
  function autoPlay() {
    if (st.dead || !st.auto) return; if (phase !== 'play' || busy()) {if (phase !== 'done') st.later(.12, autoPlay); return;} const n = next(q, load); if (!n) {st.later(.5, () => {if (st.auto) ring();}); return;} if (n > 0) popKind(n); else back(-n); st.later(.16, autoPlay);
  }
  loadFolk('grocer-hal').catch(() => {}); st.now = .01; q = makeTicket(r, booth.kind, st.coach.step, []); st.start(); q = null; newTicket(true); sync(); st.later(.62, sync);
  return {
    guide:'Keys: number keys pop a balloon from each row, left to right. Backspace takes the last basket back. B rings the bell.',
    shown:'',
    show() {st.auto = true; sync(); st.later(.02, () => api.say('Watch Leo load it. '+tip(q)+' (No crown for this one.)')); autoPlay();},
    key(event) {
      if (st.locked || st.auto) return false; if (phase === 'treat') {if (event.key === ' ' || event.key === 'Enter') {const i = treat.findIndex(b => !b.done && treatAt(b).y < st.H - 10); if (i >= 0) popTreat(i); return true;} return false;}
      if (/^(Arrow|[1-9]$|Tab)/.test(event.key)) host.classList.add('wp-keys'); if (!clear()) return false; const n = Number(event.key); if (n >= 1 && n <= q.kinds.length) {if (q.kinds[n - 1] !== q.sold) popKind(q.kinds[n - 1]); return true;}
      if (event.key === 'Backspace') {const kind = history.at(-1) || q.kinds.findLast(k => load[k]); if (kind) back(kind); return true;} if (/^b$/i.test(event.key)) {ring(); return true;}
      if (/^Arrow/.test(event.key)) {const list = [...buttons, ...parts, go].filter(b => !b.disabled), at = list.indexOf(document.activeElement); if (list.length) list[at < 0 ? 0 : (at + (/Right|Down/.test(event.key) ? 1 : -1) + list.length) % list.length].focus({preventScroll:true}); return true;} return false;
    },
    lock(on) {const opening = st.locked && !on; st.locked = on; sync(); if (opening && phase === 'play') st.calm(patience(api.option(), q), st.front);},
    destroy:st.destroy
  };
}
