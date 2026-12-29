import {bridgeWords} from './goose-voice.mjs';
// Tick-Tock River: a raft ride. Every bridge has three arches with a clock over each, and only the one that shows the
// time on the sign is open. On the way there are logs to dodge and feathers to catch, just for fun.
import {BRIDGES, BENDS, makeBridge, makeRows, digital, label, spoken, ask, sign, wrong, tip, solved, patience} from './river-engine.mjs';
import {HOURS, TAU, INK, clamp, lerp, wrap, ell, paint, line, vertical, rr, poly, text, glow, makeFarm, drawFarm, autumnTree, driftLeaves, bunting, clock, feather, cukeskater, folk, loadFolk, drawLeo, tally, drawDot} from './goose-art.mjs';
import {sceneSize, rain, prizeClue, soak} from './goose-kit.mjs';
import {createScene, pickKeys, ease, out, PRAISE} from './isles-kit.mjs';

const STRONGER = ['', 'Half hours too! Keep paddling.', 'Quarter hours now. Look at the long hand!', 'Every five minutes counts!', 'Tricky times, Leo! Look closely.', 'The trickiest times on the river!'];
const PACE = {calm:.6, brisk:.74, storm:.9}, HOLD = .017, size = z => 1 / (1 + 6 * z);

export function mountRiver(host, level, api) {
  const {bend, rng:r} = level, sound = api.sound, last = bend === BENDS.at(-1);
  let q = null, all = [], index = 0, phase = 'drift', slips = 0, buttons = [], P = null, lane = 0, x = 0, cam = 0, dist = 0, rows = [], z = 1, shut = [0, 0, 0], tried = new Set(), caught = 0, bump = 0, spin = 0, kick = 0, skater = {t0:1.2, z:.24, way:1};
  const st = createScene(host, api, {
    key:'kh-royals-goose-chase-river-v1', parts:BRIDGES, part:'bridges', meter:'Skill', stronger:STRONGER, eased:'Easier times for a bit. Nice and slow.', picks:'Arches',
    log:'<p class="wp-sum gc-sum" aria-live="polite"></p>', size:sceneSize([.58, 430, 560], [.56, 416, 500]), art:() => makeFarm(HOURS[level.index], st.k, st.dpr), step, draw,
    idle:() => phase === 'choose', storm() {phase = 'wet'; sync(); soak(st, api, tip(q), () => {phase = 'choose'; sync();});}, front:(c, u) => rain(st)(c, u), hoot() {api.say('Hoot! Rain is coming. '+ask(q));}, resized() {lay();}
  });
  const {$} = st, sum = $('.gc-sum'), prize = prizeClue(st, sound, 'lantern'); $('.wp-log').classList.add('gc-log');
  const clear = () => phase === 'choose' && !st.locked && !st.auto, sailing = () => phase === 'drift' && !st.locked;

  // ---------- Where things go ----------
  // Everything is measured where the bridge waits, then shrinks toward the horizon.
  function lay() {
    if (!st.W) return; const {W, H, k, wide} = st, far = q?.show === 'digits', sky = H * .33, raft = H - (wide ? 58 : 46) * k, foot = sky + (raft - sky) * size(HOLD), rad = wide ? 57 * k : Math.min(45, W * .135);
    P = {sky, raft, foot, rad, step:wide ? W * .235 : W * .315, bank:wide ? W * .42 : W * .53, top:far ? (wide ? 172 * k : 146) : (wide ? 116 * k : 102), sign:far ? (wide ? 106 * k : 96) : (wide ? 78 * k : 76), h:(wide ? 112 : 88) * k}; P.dial = P.top + (far ? (wide ? 40 * k : 32) : rad * 1.1 + 5 * k); P.arch = P.dial + (far ? (wide ? 32 * k : 26) : rad * 1.1 + 6 * k); P.half = P.step * .39; place();
  }
  const at = (l, zz) => {const s = size(zz); return {x:st.W / 2 + (l - cam) * P.step * s, y:P.sky + (P.raft - P.sky) * s, s};};
  function place() {
    if (!P) return; const s = size(z) / size(HOLD); buttons.forEach((b, i) => {const w = P.step * .96, top = P.top + 4, h = P.foot - top; Object.assign(b.style, {width:w+'px', height:h+'px', transform:'translate('+(st.W / 2 + (i - 1 - cam) * P.step * s - w / 2).toFixed(1)+'px,'+top+'px)'}); b.hidden = !['choose', 'go', 'wet'].includes(phase);});
  }

  // ---------- Bridges ----------
  function nextBridge(first) {
    q = makeBridge(r, bend.kind, st.coach.step, all); all.push(q); api.question?.(bridgeWords(q)); slips = 0; tried = new Set(); shut = [0, 0, 0]; phase = 'drift'; api.fresh?.(); st.lamps(index); st.calm(0); lay();
    rows = st.reduced ? [] : makeRows(r, first ? 1 : 2).map((row, i) => ({row, z:.82 + i * .62, done:false})); z = st.reduced ? HOLD : (rows.at(-1).z + .62); st.box.innerHTML = q.items.map((_, i) => '<button type="button" class="gr-arch" data-arch="'+i+'" data-key="'+(i + 1)+'" aria-label="'+spoken(q, i)+'"></button>').join(''); buttons = [...st.box.children]; show(); place(); sync(); if (!first) api.say(ask(q)+(api.tries() >= 2 ? ' '+tip(q) : '')); if (st.reduced) arrive();
  }
  function arrive() {z = HOLD; phase = 'choose'; st.calm(patience(api.option(), q, st.coach.step)); place(); sync(); if (st.auto) autoPlay(); else if (host.classList.contains('wp-keys')) buttons[lane + 1].focus({preventScroll:true});}
  function show(done) {
    const words = done ? solved(q) : q.kind === 'long' ? '<b>'+digital(q.from)+'</b> to <b>'+digital(q.to)+'</b>. How long?' : q.kind === 'later' ? '<b>'+digital(q.from)+'</b> and '+ask(q).match(/<b>([^<]*)<\/b>\?$/)[1]+'. What time?' : q.show === 'digits' ? 'What time is on the sign?' : ask(q); sum.innerHTML = '<small>'+(done ? 'Through we go!' : 'Bridge '+(Math.min(index, BRIDGES - 1) + 1)+' of '+BRIDGES)+'</small>'+words; sum.classList.toggle('done', Boolean(done)); sum.classList.toggle('gc-long', sum.textContent.length > 38);
  }
  function sync() {const free = clear(), held = document.activeElement?.dataset?.arch; buttons.forEach((b, i) => {b.disabled = !free || tried.has(i); b.classList.toggle('tried', tried.has(i));}); if (held !== undefined && free && buttons[held]?.disabled) buttons.find(b => !b.disabled)?.focus({preventScroll:true});}
  function steer(to) {to = clamp(to, -1, 1); if (to === lane) return; lane = to; sound.tone(300, .14, 'sine', .04, 220);}
  function press(i) {
    if (phase !== 'choose' || tried.has(i)) return; api.touch(); phase = 'go'; sync(); steer(i - 1); st.later(st.reduced ? .1 : .45, () => i === q.answer ? through() : bonk(i));
  }
  function through() {
    const clean = !slips && !st.auto; st.auto = false; index++; phase = 'pass'; show(true); sound.whoosh(); st.pose('cheer', 1.3); st.cheer = 1; const c0 = cam;
    st.run(st.reduced ? .5 : 1.15, u => {z = lerp(HOLD, -.142, ease(u)); cam = lerp(c0, lane, ease(clamp(u * 1.7)));}, () => {z = -1; const c1 = cam; st.run(.8, u => {cam = lerp(c1, 0, ease(u));});});
    st.later(.5, () => {sound.yes(); st.lamps(index); st.pass(clean); st.sparkle(st.W / 2, P.raft - P.h * .6, 24, {speed:180, colors:['#ffe27a', '#bfe9ff', '#fff']}); api.say(PRAISE[(index - 1) % PRAISE.length]+' '+solved(q), 'right');}); st.later(2.5, () => {if (index >= BRIDGES) finish(); else nextBridge();});
  }
  function bonk(i) {
    const auto = st.auto; slips++; st.slip(); tried.add(i); sound.clunk(); st.run(.16, u => {shut[i] = u;}); st.shake = st.reduced ? 0 : .8; st.pose('hurt', 1); st.run(1, u => {kick = Math.sin(u * Math.PI) * (1 - u * .5); spin = Math.sin(u * TAU) * (1 - u) * .3;}, () => {kick = spin = 0;}); st.drops(at(lane, 0).x, P.raft, 24, '#cdefff', {wide:90, up:240}); api.miss('Bonk! '+wrong(q, i), tip(q)); st.later(1.15, () => {phase = 'choose'; sync(); if (auto) autoPlay();});
  }
  function finish() {
    phase = 'over'; sync(); st.limit = 0; st.finish(level.index === 0, api.tries() === 0 && !api.showed()); st.cheer = 1; st.pose('victory', 1.3); const feathers = caught ? ' You caught '+caught+(caught === 1 ? ' feather' : ' feathers')+' on the way!' : '';
    const win = () => api.win({stat:api.tries(), label:api.tries() === 1 ? 'Bonk' : 'Bonks', note:'Every bridge was open.', again:'Can you ride it with no bonks?', title:last ? 'A clue!' : undefined, praise:last ? 'The boathouse lantern is gone, and here are more acorns. A blanket, corn, straw and a light… what for?' : 'What a ride!'+feathers, delay:last ? 2200 : 900});
    if (!last) {win(); return;} api.say('Wait, what’s that by the boathouse?'); prize.rise({x:st.W * .88, y:P.sky + 30 * st.k}, {x:st.W * (st.wide ? .72 : .7), y:st.H * .5}, win);
  }

  // ---------- Every frame ----------
  function step(dt) {
    bump = Math.max(0, bump - dt * 2); x += (lane - x) * Math.min(1, dt * (phase === 'go' ? 9 : 7)); if (phase === 'drift') cam += (x * .22 - cam) * Math.min(1, dt * 3); else if (phase === 'choose' || phase === 'go') cam += (0 - cam) * Math.min(1, dt * 6);
    if (st.locked || st.reduced) {place(); return;} const go = phase === 'drift' ? PACE[api.option()] || PACE.calm : phase === 'pass' || phase === 'over' ? .3 : .07; dist += dt * go;
    if (phase === 'drift') {
      for (const o of rows) {const was = o.z; o.z -= dt * go * .5; if (!o.done && was > 0 && o.z <= 0) {o.done = true; const here = Math.round(clamp(x, -1, 1)), what = o.row[here + 1]; if (what === 'feather') {caught++; o.row[here + 1] = ''; sound.spark(); const p = at(here, 0); st.sparkle(p.x, p.y - P.h * .5, 14, {speed:140, colors:['#ffe27a', '#fff']});} else if (what) {bump = 1; sound.play('land', {volume:.4}); sound.whoosh(); st.shake = .5; st.pose('hurt', .6); st.drops(at(here, 0).x, P.raft, 26, '#d8f3ff', {wide:100, up:260});}}}
      z -= dt * go * .5; if (z <= HOLD) arrive();
    } else for (const o of rows) o.z -= dt * go * .5;
    if (st.now > skater.t0 + 4.2) skater = {t0:st.now + 1.5 + (Math.sin(st.now * 7) + 1) * 2, z:.24 + Math.sin(st.now * 13) * .06, way:-skater.way}; if (host.classList.contains('wp-keys') && phase === 'choose') {const i = buttons.indexOf(document.activeElement); if (i >= 0) lane = i - 1;} place();
  }
  function water(c, t) {
    const {W, H, k} = st, s1 = (H + 10 - P.sky) / (P.raft - P.sky), cx = s => W / 2 - cam * P.step * s; for (let i = 0; i < 14; i++) {const a = wrap(i / 14 * 1.6 - dist * .5 % 1.6, 1.6), b = a - .057, sa = size(a), sb = size(Math.max(b, -.09)), ya = P.sky + (P.raft - P.sky) * sa, yb = P.sky + (P.raft - P.sky) * sb; c.fillStyle = 'rgba(30,50,20,.1)'; c.fillRect(0, ya, W, yb - ya);}
    poly(c, [[cx(.05) - P.bank * .05, P.sky], [cx(.05) + P.bank * .05, P.sky], [cx(s1) + P.bank * s1 * 1.04, H + 10], [cx(s1) - P.bank * s1 * 1.04, H + 10]]); paint(c, st.art.sky.path[1], 3 * k, st.art.sky.grass[2]); poly(c, [[cx(.05) - P.bank * .045, P.sky], [cx(.05) + P.bank * .045, P.sky], [cx(s1) + P.bank * s1 * .985, H + 10], [cx(s1) - P.bank * s1 * .985, H + 10]]); c.fillStyle = vertical(c, P.sky, H, level.index > 3 ? ['#f2a08a', '#5f77b8', '#2f4a86'] : ['#bfe6f2', '#55b0d8', '#2673ae']); c.fill();
    c.lineCap = 'round'; for (let i = 0; i < 34; i++) {const zz = wrap(i * .0471 - dist * .5, 1.6), s = size(zz), l = Math.sin(i * 12.9) * 1.25, p = {x:W / 2 + (l - cam) * P.step * s + (st.reduced ? 0 : Math.sin(t * 1.5 + i) * 5 * s * k), y:P.sky + (P.raft - P.sky) * s}, w = 34 * k * s; if (Math.abs(l * P.step) > P.bank * .92) continue; c.beginPath(); c.moveTo(p.x - w, p.y); c.quadraticCurveTo(p.x - w / 2, p.y - 7 * s * k, p.x, p.y); c.quadraticCurveTo(p.x + w / 2, p.y + 6 * s * k, p.x + w, p.y); c.lineWidth = Math.max(.8, 3.4 * s * k); c.strokeStyle = i % 3 ? '#ffffff60' : '#17508a50'; c.stroke();}
  }
  function trees(c, t) {
    const list = []; for (let i = 0; i < 16; i++) {const zz = wrap(i * .1 - dist * .5, 1.6), s = size(zz), side = i % 2 ? 1 : -1; list.push({s, side, i});} list.sort((a, b) => a.s - b.s); for (const {s, side, i} of list) {if (s > .93) continue; const px = st.W / 2 + (side * (P.bank * 1.24 + i * 37 % 60 * st.k) - cam * P.step) * s, py = P.sky + (P.raft - P.sky) * s; if (i % 4 === 3) {for (let n = 0; n < 5; n++) line(c, px + (n - 2) * 8 * s * st.k, py, px + (n - 2) * 11 * s * st.k, py - 58 * s * st.k, 3 * s * st.k, '#6f8a3a'); for (const n of [-1, 1]) {ell(c, px + n * 11 * s * st.k, py - 60 * s * st.k, 5 * s * st.k, 13 * s * st.k); c.fillStyle = '#8a4a2a'; c.fill();}} else autumnTree(c, st.art, px, py, 1.9 * s * st.k, i % 3, ['orange', 'gold', 'red', 'green'][i * 3 % 4], st.reduced ? 0 : Math.sin(t + i) * .015);}
  }
  function thing(c, what, l, zz, t) {
    const {k} = st, p = at(l, zz), s = p.s * k, bob = st.reduced ? 0 : Math.sin(t * 2.6 + l * 3) * 3 * s; if (zz > 1 || zz < -.1) return; c.save(); c.translate(p.x, p.y + bob); c.globalAlpha = clamp((1 - zz) * 7);
    if (what === 'log') {ell(c, 0, 4 * s, 58 * s, 11 * s); c.fillStyle = '#ffffff70'; c.fill(); rr(c, -52 * s, -20 * s, 104 * s, 25 * s, 12 * s); paint(c, vertical(c, -20 * s, 5 * s, ['#b07a48', '#6f4428']), 2.4 * s); ell(c, 44 * s, -7.5 * s, 9 * s, 12 * s); paint(c, '#e8c08a', 2 * s); ell(c, 44 * s, -7.5 * s, 4 * s, 6 * s); c.lineWidth = 1.5 * s; c.strokeStyle = '#a06a3a'; c.stroke();}
    else if (what === 'rock') {ell(c, 0, 3 * s, 48 * s, 11 * s); c.fillStyle = '#ffffff80'; c.fill(); c.beginPath(); c.moveTo(-40 * s, 2 * s); c.lineTo(-30 * s, -26 * s); c.lineTo(-6 * s, -42 * s); c.lineTo(22 * s, -32 * s); c.lineTo(40 * s, 2 * s); c.closePath(); paint(c, vertical(c, -42 * s, 2 * s, ['#c3bccb', '#756d8a']), 2.4 * s); poly(c, [[-22 * s, -24 * s], [-5 * s, -37 * s], [4 * s, -28 * s], [-12 * s, -18 * s]]); c.fillStyle = '#ffffff50'; c.fill();}
    else {glow(c, 0, -34 * s, 56 * s, '#ffe27a', .9); ell(c, 0, 3 * s, 16 * s, 4 * s); c.fillStyle = '#17508a40'; c.fill(); c.translate(0, -8 * s); c.rotate(.24 + (st.reduced ? 0 : Math.sin(t * 2) * .16)); feather(c, 58 * s, ['#fff0a0', '#f0a82c', '#c47a14']);}
    c.restore();
  }
  function bridge(c, t) {
    const {W, k, wide} = st, far = q.show === 'digits', u = size(z) / size(HOLD); if (z > 1 || z < -.145) return; c.save(); c.translate(W / 2 - cam * P.step * u, P.sky); c.scale(u, u); c.translate(0, -P.sky); c.globalAlpha = clamp((1 - z) * 6) * clamp((z + .145) * 26); const {top, foot, arch, half, step:gap} = P, L = Math.max(W * 1.4, W * .85 / u), e = 2.6 * k;
    // The wall, with three arches cut out of it.
    const shape = () => {c.beginPath(); c.rect(-L, top, L * 2, foot - top + 8 * k); for (const i of [-1, 0, 1]) {const cx = i * gap, r0 = Math.min(half, (foot - arch) * .62); c.moveTo(cx - half, foot + 8 * k); c.lineTo(cx - half, arch + r0); c.bezierCurveTo(cx - half, arch - r0 * .16, cx + half, arch - r0 * .16, cx + half, arch + r0); c.lineTo(cx + half, foot + 8 * k); c.closePath();}}; shape(); c.fillStyle = vertical(c, top, foot, ['#dcc7a8', '#b99a7c', '#86695c']); c.fill('evenodd'); c.save(); shape(); c.clip('evenodd'); c.strokeStyle = '#7a5a4a55'; c.lineWidth = 1.6 * k; for (let n = 0, y = top + 20 * k; y < foot; n++, y += 22 * k) {c.beginPath(); c.moveTo(-L, y); c.lineTo(L, y); c.stroke(); for (let bx = -Math.ceil(gap * 1.6 / (46 * k)) * 46 * k + (n % 2) * 23 * k; bx < gap * 1.7; bx += 46 * k) {c.beginPath(); c.moveTo(bx, y); c.lineTo(bx, y + 22 * k); c.stroke();}} c.restore(); shape(); c.lineWidth = e; c.strokeStyle = INK; c.stroke();
    for (const i of [-1, 0, 1]) {const cx = i * gap, r0 = Math.min(half, (foot - arch) * .62), s = shut[i + 1]; c.beginPath(); c.moveTo(cx - half, foot + 6 * k); c.lineTo(cx - half, arch + r0); c.bezierCurveTo(cx - half, arch - r0 * .16, cx + half, arch - r0 * .16, cx + half, arch + r0); c.lineTo(cx + half, foot + 6 * k); c.lineWidth = 9 * k; c.strokeStyle = '#8a6a58'; c.stroke(); c.lineWidth = 4 * k; c.strokeStyle = '#f0ddc0'; c.stroke(); if (s) {c.save(); c.clip(); const yy = lerp(arch - (foot - arch), arch, s); for (let n = -4; n < 5; n++) line(c, cx + n * half * .26, yy, cx + n * half * .26, yy + (foot - arch) * .96, 5 * k, '#4a3a4a'); for (let n = 0; n < 5; n++) line(c, cx - half, yy + n * (foot - arch) * .22 + 8 * k, cx + half, yy + n * (foot - arch) * .22 + 8 * k, 5 * k, '#5f4c5c'); c.restore();}}
    rr(c, -L, top - 12 * k, L * 2, 16 * k, 3 * k); paint(c, '#f0ddc0', e); if (wide && z < .3) {bunting(c, -gap * 1.95, top - 14 * k, -gap * .62, top - 6 * k, k, t, st.reduced, 12); bunting(c, gap * .62, top - 6 * k, gap * 1.95, top - 14 * k, k, t, st.reduced, 12);} const face = folk('fishmonger-finn'); if (face && wide) {const fx = gap * 1.42, s = 82 * k; c.save(); c.beginPath(); c.rect(fx - s, top - s, s * 2, s - 11 * k); c.clip(); c.drawImage(face, fx - s / 2, top - s * .86 + (st.reduced ? 0 : Math.sin(t * 2) * 2 * k), s, s); c.restore();}
    // The sign on top.
    if (far) {for (const s of [-1, 1]) line(c, s * 22 * k, P.sign + P.rad * .8, s * 28 * k, top - 8 * k, 6 * k, '#6a4028'); clock(c, 0, P.sign, P.rad * 1.02, q.t, {rim:['#e8b566', '#8a5a34']});}
    else {const words = sign(q), s = wide ? 30 * k : Math.min(24, W * .8 / (words.length * .52)), w = Math.max(90 * k, words.length * s * .52 + 30 * k); for (const v of [-1, 1]) line(c, v * w * .3, P.sign, v * w * .3, top - 8 * k, 6 * k, '#6a4028'); rr(c, -w / 2, P.sign - s * .82, w, s * 1.64, 8 * k); paint(c, vertical(c, P.sign - s, P.sign + s, ['#fff4da', '#eccb94']), 2.8 * k); text(c, words, 0, P.sign + 1, s, '#5a1f35', null);}
    q.items.forEach((v, i) => {
      const cx = (i - 1) * gap, hot = phase === 'choose' && buttons[i]?.matches(':hover:not(:disabled),:focus-visible') ? 1 : 0, done = tried.has(i), good = phase === 'pass' && i === q.answer; if (q.show === 'clock') {clock(c, cx, P.dial, P.rad, v, {hot:hot || good, wrong:done, rim:done ? ['#b8a8a0', '#7a6a70'] : undefined}); if (done || good) {const s = wide ? 24 * k : 20, w = digital(v).length * s * .52 + 14 * k; rr(c, cx - w / 2, P.dial + P.rad * .82, w, s * 1.3, 5 * k); paint(c, good ? '#ffd044' : '#ffe0da', 2 * k); text(c, digital(v), cx, P.dial + P.rad * .82 + s * .68, s, good ? '#231a35' : '#a02438', null);}}
      else {const words = label(q, i), s = Math.min(wide ? 33 * k : 27, gap * .9 / (words.length * .52 + .5)), w = Math.min(gap * .95, words.length * s * .52 + 26 * k); if (hot || good) glow(c, cx, P.dial, w * .8, '#ffe27a', 1); rr(c, cx - w / 2, P.dial - s * .84, w, s * 1.68, 8 * k); paint(c, done ? '#cfc7c0' : good ? '#ffd044' : '#fffaf0', 2.8 * k); text(c, words, cx, P.dial + 1, s, done ? '#8a7a80' : '#2b2145', null); if (done) line(c, cx - w * .42, P.dial, cx + w * .42, P.dial, 3 * k, '#a02438');}
    }); c.restore();
  }
  function raft(c, t, pose) {
    const {k} = st, still = st.reduced, p = at(x, 0), y = P.raft + (still ? 0 : Math.sin(t * 2.3) * 3 * k) + kick * 46 * k, h = P.h, lean = clamp((lane - x) * .16, -.2, .2) + spin + (still ? 0 : Math.sin(t * 1.7) * .02 + bump * Math.sin(t * 24) * .06), w = h * .74; c.save(); c.translate(p.x, y); c.rotate(lean); ell(c, 0, 12 * k, w * 1.18, 15 * k); c.fillStyle = '#ffffff66'; c.fill(); if (!still) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {const u = (t * 1.1 + i / 3) % 1; c.globalAlpha = 1 - u; ell(c, s * w * (.95 + u * .4), (14 + u * 22) * k, (6 + u * 9) * k, (3 + u * 3) * k); c.fillStyle = '#fff'; c.fill(); c.globalAlpha = 1;}
    for (let i = 0; i < 6; i++) {const a = (i - 3) * w * .34, b = (i - 2) * w * .34; poly(c, [[a * .82, -13 * k], [b * .82, -13 * k], [b, 13 * k], [a, 13 * k]]); paint(c, i % 2 ? '#c98a4a' : '#b87a40', 2.2 * k); ell(c, (a + b) / 2, 13 * k, w * .165, 7 * k); paint(c, '#e8c08a', 2 * k);} for (const v of [-7, 6]) line(c, -w * .92, v * k, w * .92, v * k, 4 * k, '#f3d79f');
    line(c, -w * .72, -8 * k, -w * .72, -h * 1.24, 5 * k, INK); line(c, -w * .72, -8 * k, -w * .72, -h * 1.24, 3 * k, '#a8703a'); const f = still ? 0 : Math.sin(t * 4) * 4 * k; c.beginPath(); c.moveTo(-w * .7, -h * 1.24); c.quadraticCurveTo(-w * .4, -h * 1.27 + f, -w * .12, -h * 1.15 + f); c.quadraticCurveTo(-w * .4, -h * 1.03 - f * .4, -w * .7, -h * .98); c.closePath(); paint(c, '#c81e3c', 2.2 * k);
    drawDot(c, bump > .2 || phase === 'wet' || kick > .1 ? 'scared' : st.cheer > 0 ? 'cheer' : 'stand', w * .62, 2 * k, h * .6, {t, quiet:still, face:-1}); drawLeo(c, -w * .12, 4 * k, h, {t, quiet:still, cheer:st.cheer, move:pose.move, moveK:pose.moveK}); tally(c, w * .7, -h * .92 + (still ? 0 : Math.sin(t * 2.2) * 4 * k), h * .42, t, false, {quiet:still, fly:true, happy:st.cheer > 0, face:-1}); c.restore();
  }
  // One of Finn's Cukeskaters crosses the river far ahead, one long push at a time.
  function glide(c, s) {
    const {k} = st, u = clamp(s / 4.2), n = 5, i = Math.floor(u * n), v = u * n - i, far = (i + 1 - (1 - v) ** 2) / n, side = skater.way * lerp(-1.35, 1.35, far), {x, y, s:q} = at(side, skater.z), m = q * 2.1 * k; c.save(); c.globalAlpha = clamp(Math.min(u, 1 - u) * 12);
    if (v < .8) for (let r = 1; r < 3; r++) {ell(c, x - skater.way * (v * 46 + r * 9) * m, y + 2 * m, (6 + v * 13 + r * 4) * m, (2 + v * 3) * m); c.lineWidth = 1.3 * k; c.strokeStyle = 'rgba(255,255,255,'+(1 - v) * .7+')'; c.stroke();} cukeskater(c, x, y, 62 * m, v, skater.way); c.restore();
  }
  function draw(c) {
    if (!P || !q) return; const {W, H, k, now:t} = st, still = st.reduced; drawFarm(c, st.art, {W, H, k, t, quiet:still, ground:P.sky, trees:0, castleAt:.14, tufts:false, scroll:cam * 14 * k}); water(c, t); trees(c, t);
    const list = rows.flatMap(o => o.row.map((what, i) => what && {z:o.z, go:() => thing(c, what, i - 1, o.z, t)}).filter(Boolean)); if (z > -.145) list.push({z, go:() => bridge(c, t)}); list.push({z:0, go:() => raft(c, t, st.ship())}); if (!still && t > skater.t0) list.push({z:skater.z, go:() => glide(c, t - skater.t0)}); list.sort((a, b) => b.z - a.z).forEach(o => o.go());
    if (caught) {const fx = W - 66 * k, fy = (st.wide ? 72 : 76) * k; c.save(); c.translate(fx, fy + 6 * k); c.rotate(.3); feather(c, 30 * k, ['#fff0a0', '#f0a82c', '#c47a14']); c.restore(); text(c, '× '+caught, fx + 28 * k, fy - 6 * k, 22 * k, '#fff', '#17304f');} driftLeaves(c, {W, H:H * .8, k, t, quiet:still}, 5); prize.draw(c);
  }

  // ---------- Start ----------
  st.box.addEventListener('click', event => {const b = event.target.closest('[data-arch]'); if (b && clear()) press(Number(b.dataset.arch));}, {signal:st.signal});
  st.scene.addEventListener('pointerdown', event => {if (!sailing()) return; const box = st.scene.getBoundingClientRect(), u = (event.clientX - box.left) / box.width; steer(u < .36 ? -1 : u > .64 ? 1 : 0);}, {signal:st.signal});
  function autoPlay() {if (st.dead || !st.auto || phase !== 'choose') return; st.later(.9, () => {if (st.auto && phase === 'choose') press(q.answer);});}
  loadFolk('fishmonger-finn').catch(() => {}); q = makeBridge(r, bend.kind, st.coach.step, []); st.start(); nextBridge(true);
  return {
    guide:'Keys: left and right steer. At a bridge, 1, 2 and 3 pick an arch, or choose with the arrows and press Enter.',
    shown:'',
    show() {st.auto = true; sync(); st.later(.02, () => api.say('Watch Leo steer. '+tip(q)+' (No crown for this one.)')); autoPlay();},
    key(event) {
      if (st.locked) return false; if (phase === 'drift') {const d = {ArrowLeft:-1, a:-1, A:-1, ArrowRight:1, d:1, D:1}[event.key], n = Number(event.key); if (d) {host.classList.add('wp-keys'); steer(lane + d); return true;} if (n >= 1 && n <= 3) {steer(n - 2); return true;} return false;} return clear() && pickKeys(event, host, buttons, press);
    },
    lock(on) {const opening = st.locked && !on; st.locked = on; sync(); if (opening && phase === 'choose') st.calm(patience(api.option(), q, st.coach.step), st.front);},
    destroy:st.destroy
  };
}
