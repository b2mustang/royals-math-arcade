// The Sum Mill: a row of round stones with numbers chalked around them. Turn each one until the row is true and pull the
// lever. The numbers are ground up, so each works once, and four rows fill the sacks. A row that isn't true jams the mill:
// Leo gets a faceful of flour, and a number line shows where the sum really lands.
import {SACKS, GRINDS, makeStones, rowOf, truth, trueTurns, spend, aim, spoken, wrong, tip, solved, hops, text as rowText, patience} from './mill-engine.mjs';
import {HOURS, TAU, INK, clamp, lerp, ell, paint, line, vertical, rr, poly, text, glow, crown, makeFarm, drawFarm, driftLeaves, windmill, folk, loadFolk, drawLeo, tally, drawDot} from './goose-art.mjs';
import {sceneSize, rain, prizeClue, soak} from './goose-kit.mjs';
import {createScene, ease, out, PRAISE} from './isles-kit.mjs';

const STRONGER = ['', 'The numbers grow!', 'Bigger numbers now. Keep it turning!', 'Two-digit stones! You can do it.', 'Heavy stones, Leo! Take your time.', 'The biggest stones in the mill!'], NTH = ['First', 'Second', 'Third', 'Fourth'];

export function mountMill(host, level, api) {
  const {grind, rng:r} = level, sound = api.sound, last = grind === GRINDS.at(-1);
  let mill = null, turn = [], pos = [], used = [], index = 0, phase = 'play', slips = 0, stones = [], P = null, sails = 0, spin = 0, jam = 0, lever = 0, flour = 0, stream = 0, fill = 0, card = null, chalk = 1, picked = 0;
  const st = createScene(host, api, {
    key:'kh-royals-goose-chase-mill-v1', parts:SACKS, part:'sacks', meter:'Skill', stronger:STRONGER, eased:'Smaller numbers for a bit. Easy does it.', picks:'Stones',
    log:'<p class="wp-sum gc-sum" aria-live="polite"></p><button type="button" class="qs-btn gc-go">Pull the lever</button>', size:sceneSize([.54, 400, 520], [.54, 392, 480]),
    art:() => makeFarm(HOURS[level.index], st.k, st.dpr), step, draw, idle:() => phase === 'play', storm() {phase = 'wet'; sync(); soak(st, api, tip(mill, SACKS - index), () => {phase = 'play'; sync();});}, front:(c, u) => rain(st)(c, u), hoot() {api.say('Hoot! Rain is coming. Make the row true.');}, resized() {lay();}
  });
  const {$} = st, sum = $('.gc-sum'), go = $('.gc-go'), prize = prizeClue(st, sound, 'corn'); $('.wp-log').classList.add('gc-log');
  const clear = () => phase === 'play' && !st.locked && !st.auto, live = i => mill.stones[i].faces.map((_, f) => f).filter(f => !used[i][f]), row = () => rowOf(mill, turn);

  // ---------- Where things go ----------
  function lay() {
    if (!st.W || !mill) return; const {W, H, k, wide} = st, n = mill.stones.length, signs = mill.plan.length - n, sw = wide ? 44 * k : n > 3 ? 21 : 30, room = wide ? W * .56 : W - 22, w = Math.min(wide ? 104 * k : 84, (room - signs * sw) / n - (wide ? 8 : 4)), h = wide ? 158 * k : 112, gap = wide ? 8 * k : 4, all = n * (w + gap) + signs * sw, x0 = W * (wide ? .47 : .5) - all / 2, y = wide ? H * .5 : H * .5 + 8;
    let x = x0; const at = [], plates = []; let m = 0; for (const p of mill.plan) {if (p === '#' || p === '~') {at.push({x:x + (w + gap) / 2, i:m++}); x += w + gap;} else {plates.push({x:x + sw / 2, p}); x += sw;}}
    P = {w, h, y, x0, x1:x0 + all, at, plates, sw, btn:wide ? 46 * k : 42, floor:H - (wide ? 22 * k : 12)}; place();
  }
  function place() {
    if (!P) return; stones.forEach((e, i) => {const p = P.at[i], b = Math.max(44, P.btn); if (p) Object.assign(e.style, {left:p.x - P.w / 2 + 'px', top:P.y - P.h / 2 - b + 'px', width:P.w + 'px', height:P.h + b * 2 + 'px', gridTemplateRows:b+'px 1fr '+b+'px'});});
  }

  // ---------- Stones ----------
  function chalkUp() {
    mill = makeStones(r, grind.kind, st.coach.step, SACKS - index); turn = [...mill.turn]; used = mill.stones.map(s => [...s.used]); pos = turn.map((f, i) => live(i).indexOf(f)); picked = 0; let n = 0;
    st.box.innerHTML = mill.stones.map((s, i) => {const name = s.sign ? 'Sign' : NTH[n++]+' number'; return '<div class="gm-stone" data-stone="'+i+'"><button type="button" class="gm-up" tabindex="-1" aria-hidden="true">'+ARROW+'</button><div class="gm-face" role="spinbutton" tabindex="0" aria-label="'+name+'"></div><button type="button" class="gm-down" tabindex="-1" aria-hidden="true">'+ARROW+'</button></div>';}).join('');
    stones = [...st.box.children]; chalk = 0; st.run(.6, u => {chalk = u;}); lay(); sync();
  }
  function sync() {
    const free = clear(); stones.forEach((e, i) => {const face = e.querySelector('.gm-face'), v = mill.stones[i].faces[turn[i]], many = live(i).length > 1; face.setAttribute('aria-valuetext', spoken([v])); face.setAttribute('aria-valuenow', typeof v === 'number' ? v : turn[i]); face.setAttribute('aria-disabled', String(!free)); e.classList.toggle('one', !many); for (const b of e.querySelectorAll('button')) b.disabled = !free || !many;}); go.disabled = !free;
  }
  function show(done) {
    const words = row().map((p, i) => mill.plan[i] === '#' || mill.plan[i] === '~' ? '<b'+(done ? '' : ' class="live"')+'>'+p+'</b>' : p).join(' '); sum.innerHTML = '<small>'+(done ? 'Into the sack!' : 'Sack '+(Math.min(index, SACKS - 1) + 1)+' of '+SACKS)+'</small>'+words; sum.classList.toggle('done', Boolean(done)); sum.classList.toggle('gc-long', sum.textContent.length > 34);
  }
  function roll(i, d) {
    const list = live(i); if (phase !== 'play' || list.length < 2) return; api.touch(); card = null; const at = list.indexOf(turn[i]); turn[i] = list[(at + d + list.length) % list.length]; const target = pos[i] + d, from = pos[i]; const tag = stones[i].dataset.go = String(Number(stones[i].dataset.go || 0) + 1), e = stones[i]; pos[i] = target; e.shift = (e.shift || 0) - d; const s0 = e.shift; st.run(.24, u => {if (e.dataset.go === tag) e.shift = s0 * (1 - out(u));}, () => {if (e.dataset.go === tag) e.shift = 0;}); sound.tone(170 + i * 24, .09, 'triangle', .06, 120); show(); sync();
  }

  // ---------- Grinding ----------
  function pull() {
    if (phase !== 'play') return; phase = 'grind'; api.touch(); card = null; sync(); st.pose('open', .6); sound.clunk(); st.run(.35, u => {lever = ease(u);}, () => {st.run(.5, u => {lever = 1 - ease(u);}, null, .3);}); st.later(.38, () => truth(row()) ? good() : bad());
  }
  function good() {
    const clean = !slips && !st.auto, done = row(), at = index; phase = 'done'; st.auto = false; sound.yes(); st.cheer = 1; api.say(PRAISE[index % PRAISE.length]+' '+solved(done), 'right'); show(true); st.pass(clean); index++; st.lamps(index);
    st.run(1.7, u => {spin = Math.sin(u * Math.PI); stream = u > .18 && u < .95 ? 1 : 0; fill = at + clamp((u - .2) / .75);}, () => {fill = at + 1; stream = 0; const p = sackAt(at); st.sparkle(p.x, p.y - 30 * st.k, 14, {speed:120, colors:['#fff3c4', '#ffd044']}); sound.place();}); for (let i = 0; i < 8; i++) st.later(i * .2, () => sound.tone(90 + (i % 2) * 14, .18, 'sawtooth', .025, 80));
    st.later(1, () => st.pose('cheer', 1.1)); st.later(2.5, () => {
      if (index >= SACKS) {finish(); return;} used = spend(mill, turn, used); mill.stones.forEach((s, i) => {if (!s.sign) s.used = used[i];}); slips = 0; api.fresh?.(); st.calm(patience(api.option(), mill)); const from = st.box.contains(document.activeElement);
      if (!trueTurns(mill).length) {api.say('Those numbers are all used up. The miller chalks on new ones!'); chalkUp();} else {turn = turn.map((f, i) => used[i][f] ? live(i)[0] : f); pos = turn.map((f, i) => live(i).indexOf(f)); if (truth(row())) nudge(); api.say('Now make another one.'+(api.tries() >= 2 ? ' '+tip(mill, SACKS - index) : ''));}
      phase = 'play'; show(); sync(); if (from) stones[0].querySelector('.gm-face').focus({preventScroll:true});
    });
  }
  // The next row never starts out true.
  function nudge() {for (let i = 0; i < mill.stones.length; i++) for (const f of live(i)) {const t = [...turn]; t[i] = f; if (!truth(rowOf(mill, t))) {turn = t; pos[i] = live(i).indexOf(f); return;}}}
  function bad() {
    const now = row(), auto = st.auto; phase = 'jam'; slips++; st.slip(); sound.tone(120, .5, 'sawtooth', .05, 60); st.run(.6, u => {jam = 1 - u;}); st.shake = st.reduced ? 0 : .8; card = {row:now, hops:hops(now), u:0}; st.run(1.3, u => {card && (card.u = u);}, null, .25); api.miss('Clunk! '+wrong(now), tip(mill, SACKS - index));
    st.later(.25, () => {const L = leo(); sound.pop(); sound.whoosh(); flour = 1; st.pose('hurt', .8); st.drops(L.x + L.h * .2, L.y - L.h * .7, 26, '#fffaf0', {wide:70, up:150, g:140, q:6}); st.run(1.5, u => {flour = 1 - ease(u);}, null, .7);}); st.later(1.2, () => {phase = 'play'; sync(); if (auto) autoPlay();});
  }
  function finish() {
    phase = 'over'; st.limit = 0; sync(); st.finish(level.index === 0, api.tries() === 0 && !api.showed()); st.cheer = 1; st.pose('cheer', 1.3);
    const win = () => api.win({stat:api.tries(), label:api.tries() === 1 ? 'Jam' : 'Jams', note:'The mill never jammed.', again:'Can you fill all four sacks with no jams?', title:last ? 'A clue!' : undefined, praise:last ? 'A sack of corn is gone, and there are more acorns. Somebody is hungry… but who?' : 'Four sacks of flour, ready to bake!', delay:last ? 2200 : 900});
    if (!last) {win(); return;} api.say('Wait, what’s that behind the sacks?'); prize.rise({x:sackAt(3).x, y:P.floor - 20 * st.k}, {x:(P.x0 + P.x1) / 2, y:P.y}, win);
  }

  // ---------- Every frame ----------
  const leo = () => st.wide ? {x:Math.max(P.x0 - 92 * st.k, 66 * st.k), y:P.floor, h:138 * st.k} : {x:st.W * .13, y:P.floor + 4, h:78 * st.k}, sackAt = i => {const w = st.wide ? 50 * st.k : 33; return {x:st.wide ? st.W * .795 + i * w * .98 : st.W * .54 + i * w, y:P.floor, w};};
  function step(dt) {sails += dt * (.35 + spin * 5); }
  function drum(c, i) {
    const {k} = st, p = P.at[i], {w, h} = P, s = mill.stones[i], shift = stones[i]?.shift || 0, list = live(i), n = list.length, at = list.indexOf(turn[i]), shake = jam && !st.reduced ? Math.sin(jam * 60 + i) * jam * 4 * k : 0, x = p.x + shake, y = P.y, hot = stones[i]?.matches(':focus-within,:hover') && phase === 'play'; if (hot) glow(c, x, y, h * .8, '#ffe27a', .5);
    c.save(); rr(c, x - w / 2, y - h / 2, w, h, w * .2); const g = c.createLinearGradient(0, y - h / 2, 0, y + h / 2); (s.sign ? ['#5d3a78', '#a878d6', '#c9a2f0', '#9565c4', '#4a2c66'] : ['#6b625c', '#c9bda8', '#efe6d2', '#bfb29b', '#5b524d']).forEach((q, n2) => g.addColorStop([0, .24, .48, .76, 1][n2], q)); paint(c, g, (hot ? 3.4 : 2.6) * k); c.clip();
    // Chiselled grooves roll past as it turns.
    c.strokeStyle = 'rgba(60,45,40,.22)'; c.lineWidth = 1.6 * k; const whirl = spin * st.now * 9; for (let q = 0; q < 9; q++) {const a = ((q / 9 + (shift * .16) + whirl) % 1 + 1) % 1 * Math.PI - Math.PI / 2, yy = y + Math.sin(a) * h * .5; c.beginPath(); c.moveTo(x - w / 2, yy); c.lineTo(x + w / 2, yy); c.stroke();}
    c.beginPath(); c.moveTo(x - w * .5, y - h * .19); c.lineTo(x + w * .5, y - h * .19); c.moveTo(x - w * .5, y + h * .19); c.lineTo(x + w * .5, y + h * .19); c.strokeStyle = '#c81e3c66'; c.lineWidth = 2 * k; c.stroke();
    const widest = Math.max(...s.faces.map(f => String(f).length)), size = Math.min(h * .33, w / (widest * .56 + .42)); if (spin < .12) for (let j = 0; j < n; j++) {let d = j - at - shift; while (d > n / 2) d -= n; while (d <= -n / 2) d += n; if (n === 2 && Math.abs(d) >= 1) d = 1; const a = d * .92, cos = Math.cos(a); if (cos < .18 || Math.abs(d) > 1.7) continue; c.save(); c.translate(x, y + Math.sin(a) * h * .43); c.scale(1, cos); c.globalAlpha = (Math.abs(d) < .5 ? 1 : .42) * chalk; text(c, String(s.faces[list[j]]), 0, size * .04, size, s.sign ? '#fff' : '#3a2530', null); c.restore();}
    c.restore(); rr(c, x - w / 2, y - h / 2, w, h, w * .2); c.lineWidth = 2.6 * k; c.strokeStyle = INK; c.stroke();
  }
  function machine(c, t) {
    const {k, W, wide} = st, {x0, x1, y, h, btn, floor} = P, e = wide ? 16 * k : 6, top = y - h / 2 - Math.max(44, btn) - (wide ? 12 : 5) * k, low = y + h / 2 + Math.max(44, btn) + (wide ? 4 : 0) * k, bh = wide ? 20 * k : 9;
    if (wide) for (const x of [x0 - e + 12 * k, x1 + e - 12 * k]) {rr(c, x - 9 * k, top, 18 * k, floor - top + 4 * k, 3 * k); paint(c, vertical(c, top, floor, ['#a8703a', '#6a4028']), 2.4 * k);}
    rr(c, x0 - e, top + bh * .5, x1 - x0 + e * 2, low - top, 9 * k); c.fillStyle = '#4a2c2ac8'; c.fill(); c.lineWidth = 2 * k; c.strokeStyle = INK; c.stroke();
    for (const v of [top, low]) {rr(c, x0 - e - 5 * k, v, x1 - x0 + e * 2 + 10 * k, bh, 5 * k); paint(c, vertical(c, v, v + bh, ['#e8b566', '#a8703a']), 2.4 * k); for (const x of [x0 - e + 4 * k, x1 + e - 4 * k]) {ell(c, x, v + bh / 2, 3 * k, 3 * k); c.fillStyle = '#5f3a26'; c.fill();}}
    // The axle behind the stones.
    rr(c, x0 - e - 14 * k, y - 7 * k, x1 - x0 + e * 2 + 28 * k, 14 * k, 6 * k); paint(c, vertical(c, y - 7 * k, y + 7 * k, ['#c9bda8', '#7a6f66']), 2 * k); P.at.forEach((_, i) => drum(c, i));
    for (const p of P.plates) {const q = P.sw * (wide ? .46 : .48); if (wide) {rr(c, p.x - q, y - q, q * 2, q * 2, 8 * k); paint(c, vertical(c, y - q, y + q, ['#f6dca6', '#d9a860']), 2.2 * k);} text(c, p.p, p.x, y + 1, wide ? 40 * k : 27, wide ? '#5a2a30' : '#ffe9b0', null);}
    // The lever, the chute and the flour.
    const lx = x0 - e - 14 * k; if (wide) {c.save(); c.translate(lx, y); c.rotate(lerp(-.75, .55, lever)); line(c, 0, 0, 0, -78 * k, 11 * k, INK); line(c, 0, 0, 0, -78 * k, 7 * k, '#c9bda8'); ell(c, 0, -82 * k, 11 * k, 11 * k); paint(c, '#e2373f', 2.4 * k); c.restore(); ell(c, lx, y, 12 * k, 12 * k); paint(c, '#a8703a', 2.2 * k);}
    const to = sackAt(Math.min(index - (phase === 'done' || phase === 'over' ? 1 : 0), 3)), fx = wide ? x1 + e - 6 * k : to.x, fy = low + bh; if (wide) {const cx = to.x, cy = floor - 82 * k; c.beginPath(); c.moveTo(fx, y + 34 * k); c.quadraticCurveTo(cx - 6 * k, y + 40 * k, cx - 2 * k, cy); for (const [q, hue] of [[27 * k, INK], [21 * k, '#b98148'], [11 * k, '#e8b974']]) {c.lineWidth = q; c.lineCap = 'butt'; c.strokeStyle = hue; c.stroke();} if (stream) flow(c, cx - 2 * k, cy, floor - 40 * k, t);} else if (stream) flow(c, fx, fy, floor - 30, t);
  }
  function flow(c, x, a, b, t) {const {k} = st; c.fillStyle = '#fffaf0'; c.beginPath(); c.moveTo(x - 6 * k, a); c.lineTo(x + 6 * k, a); c.lineTo(x + 8 * k, b); c.lineTo(x - 8 * k, b); c.closePath(); c.fill(); if (!st.reduced) for (let i = 0; i < 7; i++) {const u = (t * 2.4 + i / 7) % 1; ell(c, x + Math.sin(i * 5) * 13 * k * u, lerp(a, b, u), 4 * k, 4 * k); c.fill();}}
  function sack(c, i) {
    const {k} = st, p = sackAt(i), w = p.w * .92, full = clamp(fill - i), h = w * lerp(.62, 1.22, full), x = p.x, y = p.y, e = 2 * k, now = i === index; c.beginPath(); c.moveTo(x - w * .3, y - h); c.bezierCurveTo(x - w * .56, y - h * .6, x - w * .56, y, x - w * .34, y); c.lineTo(x + w * .34, y); c.bezierCurveTo(x + w * .56, y, x + w * .56, y - h * .6, x + w * .3, y - h); c.closePath(); paint(c, vertical(c, y - h, y, ['#fff3d8', '#d9bb8a']), e);
    if (full >= 1) {poly(c, [[x - w * .28, y - h * 1.2], [x + w * .28, y - h * 1.2], [x + w * .14, y - h], [x - w * .14, y - h]]); paint(c, '#fff3d8', e); line(c, x - w * .2, y - h, x + w * .2, y - h, 5 * k, '#c81e3c');} else {ell(c, x, y - h, w * .31, w * .09); paint(c, full > .05 ? '#fffdf6' : '#8a6a48', e);} if (full > .3) crown(c, x, y - h * .42, w * .4, '#c81e3c', 1.2 * k); else if (now && phase === 'play') text(c, String(i + 1), x, y - h * .4, w * .4, '#a8703a', null);
  }
  // Where the sum really lands, on a number line.
  function numberLine(c) {
    const {W, k, wide} = st, w = wide ? Math.min(W * .52, 460 * k) : W - 20, h = wide ? 86 * k : 80, x = wide ? P.x0 + (P.x1 - P.x0) / 2 - w / 2 : 10, y = wide ? 44 * k : 46, {hops:list, row:now, u} = card, single = now.indexOf('=') === 1 ? now[0] : now.length === 5 ? now.at(-1) : null, all = list.flatMap(q => [q.from, q.to, ...(q.goal === undefined ? [] : [q.goal])]).concat(single === null ? [] : [single]), lo = Math.max(Math.min(...all), -99), hi = Math.max(...all), pad = Math.max(1, (hi - lo) * .06), X = v => x + 24 * k + (v - lo + pad) / (hi - lo + pad * 2) * (w - 48 * k), yy = y + h * (list.length > 1 ? .52 : .6), a = clamp(u * 6);
    c.save(); c.globalAlpha = a; rr(c, x, y, w, h, 10 * k); paint(c, '#fff8e4', 2.4 * k); line(c, x + 12 * k, yy, x + w - 12 * k, yy, 3 * k, '#3a2540'); const size = wide ? 17 * k : 15; let marks = [];
    list.forEach((q, side) => {const up = side ? -1 : 1, n = Math.max(1, q.times), color = side ? '#2f74d0' : '#c81e3c'; for (let i = 0; i < n; i++) {const v = clamp(u * n * 1.15 - i), s0 = q.from + q.by * i, s1 = q.from + q.by * (i + 1); if (v <= 0) continue; const p0 = X(s0), p1 = lerp(p0, X(s1), v), tall = Math.min(h * .32, Math.abs(X(s1) - p0) * .6 + 8 * k); c.beginPath(); c.moveTo(p0, yy); c.quadraticCurveTo((p0 + p1) / 2, yy - tall * 1.7 * up, p1, yy); c.lineWidth = 3 * k; c.strokeStyle = color; c.lineCap = 'round'; c.stroke(); if (v === 1 && n < 7) {const words = (q.by < 0 ? '−' : '+')+Math.abs(q.by); if (Math.abs(p1 - p0) > size * 1.2) text(c, words, (p0 + p1) / 2, yy - (tall * .85 + size * .55) * up, size * .82, color, null);}} marks.push([q.from, '#3a2540', up], [q.to, color, up, true]); if (q.goal !== undefined && q.goal !== q.to) marks.push([q.goal, '#7a6a80', up]);});
    if (single !== null) marks.push([single, '#7a6a80', 1]); const seen = []; for (const [v, color, up, big] of marks) {if (seen.some(o => o[0] === v && o[1] === up)) continue; if (big && u < .9) continue; const px = X(v), crowd = seen.some(o => o[1] === up && Math.abs(X(o[0]) - px) < size * 1.5); seen.push([v, up]); ell(c, px, yy, (big ? 6 : 4) * k, (big ? 6 : 4) * k); paint(c, big ? color : '#fff', 1.8 * k); text(c, String(v), px, yy + (list.length > 1 ? (up > 0 ? -1 : 1) * -size * .9 : size * (crowd ? 1.85 : 1)), size * (big ? 1.1 : .92), color, null);} c.restore();
  }
  function draw(c) {
    if (!P || !mill) return; const {W, H, k, now:t, wide} = st, quiet = st.reduced, L = leo(), pose = st.ship(), ground = wide ? P.floor - 74 * k : P.floor - 58; drawFarm(c, st.art, {W, H, k, t, quiet, ground, trees:wide ? 3 : 2, castleAt:.1});
    const mx = W * (wide ? .885 : .82), mh = wide ? H * .82 : 200; windmill(c, mx, ground + 16 * k, mh, quiet ? .4 : sails); if (wide) {const face = folk('baker-rosa'), dw = mh * .2, dy = ground + 16 * k; if (face) {c.save(); c.beginPath(); c.rect(mx - dw * .6, dy - mh * .28, dw * 1.2, mh * .28 - mh * .07); c.clip(); c.drawImage(face, mx - dw * .56, dy - mh * .27 + (quiet ? 0 : Math.sin(t * 1.8) * 1.5 * k), dw * 1.12, dw * 1.12); c.restore();} rr(c, mx - dw * .5, dy - mh * .085, dw, mh * .085, 2 * k); paint(c, '#a8703a', 2 * k);}
    machine(c, t); for (let i = 0; i < SACKS; i++) sack(c, i);
    drawDot(c, phase === 'wet' || jam > .1 ? 'scared' : st.cheer > 0 ? 'cheer' : 'stand', wide ? W * .755 : W * .36, P.floor + 4, (wide ? 74 : 60) * k, {t, quiet, face:-1}); drawLeo(c, L.x, L.y, L.h, {t, quiet, cheer:st.cheer, move:pose.move, moveK:pose.moveK, sad:flour > .2});
    if (flour > 0) {c.save(); c.globalAlpha = clamp(flour * 1.6) * .94; c.fillStyle = '#fffdf6'; for (const [dx, dy, q] of [[.05, -.78, .12], [.15, -.72, .09], [-.04, -.7, .09], [.1, -.64, .09], [.0, -.87, .07]]) {ell(c, L.x + dx * L.h, L.y + dy * L.h, q * L.h * lerp(.7, 1.1, flour), q * L.h * lerp(.6, 1, flour)); c.fill();} c.restore(); for (const dx of [.03, .13]) {ell(c, L.x + dx * L.h, L.y - .74 * L.h, 3.4 * k, 4 * k); c.fillStyle = '#2a1626'; c.globalAlpha = clamp(flour * 2); c.fill(); c.globalAlpha = 1;}}
    if (wide) tally(c, L.x - L.h * .1, L.y - L.h * 1.32 + (quiet ? 0 : Math.sin(t * 2.2) * 4 * k), 54 * k, t, false, {quiet, fly:true, happy:st.cheer > 0, face:1}); driftLeaves(c, {W, H, k, t, quiet}, 6); if (card) numberLine(c); prize.draw(c);
  }

  // ---------- Start ----------
  st.box.addEventListener('click', event => {const e = event.target.closest('.gm-stone'); if (!e || !clear()) return; const i = Number(e.dataset.stone), up = event.target.closest('.gm-up'), down = event.target.closest('.gm-down'); if (up || down) roll(i, up ? 1 : -1); else {roll(i, 1); e.querySelector('.gm-face').focus({preventScroll:true});}}, {signal:st.signal});
  // A stone also rolls with a swipe up or down.
  let drag = null; st.box.addEventListener('pointerdown', event => {const e = event.target.closest('.gm-face'); if (e) drag = {i:Number(e.parentNode.dataset.stone), y:event.clientY};}, {signal:st.signal}); addEventListener('pointerup', event => {if (!drag) return; const d = event.clientY - drag.y, i = drag.i; drag = null; if (Math.abs(d) > 18 && clear()) {roll(i, d < 0 ? 1 : -1); stones[i].dataset.swiped = '1'; setTimeout(() => stones[i] && delete stones[i].dataset.swiped, 60);}}, {signal:st.signal});
  st.box.addEventListener('click', event => {if (event.target.closest('.gm-stone')?.dataset.swiped) event.stopImmediatePropagation();}, {signal:st.signal, capture:true});
  go.addEventListener('click', () => {if (clear()) pull();}, {signal:st.signal});
  // Show me turns one stone at a time to a row that works.
  function autoPlay() {
    if (st.dead || !st.auto) return; if (phase !== 'play') {if (phase !== 'done') st.later(.3, autoPlay); return;} const want = aim(mill, SACKS - index), i = turn.findIndex((f, n) => f !== want[n]); if (i < 0) {st.later(.6, () => {if (st.auto) pull();}); return;} const list = live(i), a = list.indexOf(turn[i]), b = list.indexOf(want[i]), d = b - a, n = list.length; roll(i, (d + n) % n <= n / 2 ? 1 : -1); st.later(.42, autoPlay);
  }
  loadFolk('baker-rosa').catch(() => {}); chalkUp(); st.start(); lay(); st.calm(patience(api.option(), mill)); st.lamps(0); show(); sync();
  return {
    guide:'Keys: left and right pick a stone, up and down turn it, and Enter pulls the lever.',
    shown:'',
    show() {st.auto = true; card = null; sync(); st.later(.02, () => api.say('Watch Leo find one. '+tip(mill, SACKS - index)+' (No crown for this one.)')); autoPlay();},
    key(event) {
      if (!clear()) return false; const at = stones.findIndex(e => e.contains(document.activeElement)), pick = n => {picked = (n + stones.length) % stones.length; stones[picked].querySelector('.gm-face').focus({preventScroll:true});};
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {pick(at < 0 ? (event.key === 'ArrowRight' ? 0 : -1) : at + (event.key === 'ArrowRight' ? 1 : -1)); return true;} if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {if (at < 0) pick(picked); roll(at < 0 ? picked : at, event.key === 'ArrowUp' ? 1 : -1); return true;}
      const n = Number(event.key); if (n >= 1 && n <= stones.length) {pick(n - 1); return true;} if (event.key === 'Enter' && (at >= 0 || document.activeElement === document.body)) {pull(); return true;} return false;
    },
    lock(on) {const opening = st.locked && !on; st.locked = on; sync(); if (opening && phase === 'play') st.calm(patience(api.option(), mill), st.front);},
    destroy:st.destroy
  };
}
const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 16.5 12 7l8 9.5z"/></svg>';
