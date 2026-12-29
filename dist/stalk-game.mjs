import {leapWords} from './goose-voice.mjs';
// The Beanstalk: Leo climbs with a number on a sign, and at every turn there are three gaps in the leaves. The gap his
// number fits lets him through. The others snap shut, and a number line shows why. Dewdrops change his number.
import {LEAPS, VINES, makeLeap, fits, choices, spoken, ask, wrong, tip, solved, signed, fmt, lineFor, patience} from './stalk-engine.mjs';
import {HOURS, TAU, INK, clamp, lerp, wrap, ell, paint, line, vertical, rr, text, glow, makeFarm, drawFarm, drawAir, farCastle, beanstalk, bigLeaf, driftLeaves, loadFolk, drawLeo, tally, drawDot} from './goose-art.mjs';
import {sceneSize, rain, prizeClue, soak} from './goose-kit.mjs';
import {createScene, pickKeys, ease, out, PRAISE} from './isles-kit.mjs';

const STRONGER = ['', 'Up we go! Bigger numbers now.', 'Look how high you are! The gaps get smaller.', 'Hundreds! Keep on climbing.', 'Tight gaps, Leo! Look closely.', 'Thousands! You’re nearly in the clouds.'];
const LEAF = {hue:['#c4ee72', '#66b548', '#2f7a42']}, SHUT = {hue:['#b9b58a', '#8a8a58', '#5f6240']};

export function mountStalk(host, level, api) {
  const {vine, rng:r} = level, sound = api.sound, last = vine === VINES.at(-1), choosing = vine.kind === 'choose';
  let q = null, all = [], index = 0, phase = 'choose', slips = 0, buttons = [], P = null, climb = 0, open = [1, 1, 1], gate = 1, hero = null, perch = 0, card = null, number = 0, drop = null, enter = 1, bloom = 0, tried = new Set(), old = null, gone = null;
  const st = createScene(host, api, {
    key:'kh-royals-goose-chase-stalk-v1', parts:LEAPS, part:'leaps', meter:'Skill', stronger:STRONGER, eased:'Wider gaps for a bit. Easy does it.', picks:choosing ? 'Dewdrops' : 'Gaps',
    log:'<p class="wp-sum gc-sum gs-sum" aria-live="polite"></p>', size:sceneSize([.58, 430, 560], [.56, 410, 500]), art:() => makeFarm(HOURS[level.index], st.k, st.dpr), step() {place();}, draw,
    idle:() => phase === 'choose', storm() {phase = 'wet'; sync(); soak(st, api, tip(q), () => {phase = 'choose'; sync();});}, front:(c, u) => rain(st)(c, u), hoot() {api.say('Hoot! Rain is coming. '+ask(q));}, resized() {lay();}
  });
  const {$} = st, sum = $('.gc-sum'), prize = prizeClue(st, sound, 'straw'); $('.wp-log').classList.add('gc-log');
  const clear = () => phase === 'choose' && !st.locked && !st.auto;

  // ---------- Where things go ----------
  function lay() {
    if (!st.W) return; const {W, H, k, wide} = st, xs = wide ? [.2, .5, .8] : [.175, .5, .825]; P = {xs:xs.map(x => x * W), base:H - (wide ? 44 : 34) * k, mid:choosing ? H * (wide ? .48 : .5) : H * (wide ? .43 : .45), high:H * (wide ? .22 : .25), gw:wide ? Math.min(W * .25, 220 * k) : W * .315, gh:wide ? 104 * k : 88, h:(wide ? 118 : 96) * k, rise:H * .62}; if (!hero) perch = P.xs[1]; else perch = P.xs[old ?? 1]; place();
  }
  const slide = () => (1 - out(enter)) * -P?.rise;
  function place() {if (!P) return; const dy = slide(); buttons.forEach((b, i) => {b.style.width = P.gw+'px'; b.style.height = P.gh+'px'; b.style.transform = 'translate('+(P.xs[i] - P.gw / 2).toFixed(1)+'px,'+(P.mid + dy - P.gh / 2 + (st.reduced || !choosing ? 0 : Math.sin(st.now * 1.6 + i) * 3)).toFixed(1)+'px)';});}

  // ---------- Leaps ----------
  function nextLeap(first) {
    q = makeLeap(r, vine.kind, st.coach.step, all); all.push(q); api.question?.(leapWords(q)); slips = 0; tried = new Set(); open = [1, 1, 1]; gate = 1; card = null; drop = null; number = q.from ?? q.n; phase = first ? 'choose' : 'climb'; enter = first ? 1 : 0; api.fresh?.(); st.lamps(index); st.calm(patience(api.option(), q, st.coach.step));
    const names = choices(q); st.box.innerHTML = names.map((n, i) => '<button type="button" class="wp-pick gs-gate '+q.kind+(n.length > (st.wide ? 13 : 8) ? ' long' : '')+'" data-gate="'+i+'" data-key="'+(i + 1)+'" aria-label="'+spoken(q, i)+'"><span>'+n.replace('<', '&lt;').replace('▢', '<i class="wp-slot"></i>')+'</span></button>').join(''); buttons = [...st.box.children]; show(); place(); sync();
    if (first) begin(); else api.say(ask(q)+(api.tries() >= 2 ? ' '+tip(q) : ''));
  }
  function begin() {if (q.kind !== 'drop') {phase = 'choose'; sync(); return;} phase = 'drip'; sync(); splash(q.by, () => {phase = 'choose'; sync(); if (st.auto) autoPlay();});}
  function show(done) {
    const small = '<small>'+(done ? 'Up we go!' : 'Leap '+(Math.min(index, LEAPS - 1) + 1)+' of '+LEAPS)+'</small>'; let words;
    if (done) words = q.from !== undefined ? fmt(q.from)+(q.by < 0 ? ' − ' : ' + ')+fmt(Math.abs(q.by))+' = <b>'+fmt(q.n)+'</b>' : q.kind === 'signs' ? '<b>'+fmt(q.n)+'</b> '+(q.gates[q.answer].sign === '<' ? '&lt;' : '&gt;')+' '+fmt(q.gates[q.answer].v) : q.kind === 'round' ? fmt(q.n)+' → <b>'+fmt(q.gates[q.answer].v)+'</b>' : fmt(q.gates[q.answer].lo)+' &lt; <b>'+fmt(q.n)+'</b> &lt; '+fmt(q.gates[q.answer].hi);
    else words = q.kind === 'drop' ? '<b>'+fmt(q.from)+'</b>'+(q.by < 0 ? ' − ' : ' + ')+fmt(Math.abs(q.by))+' = <i class="wp-slot"></i>' : q.kind === 'choose' ? '<b>'+fmt(q.from)+'</b> + or − … into '+fmt(q.gate.lo)+' – '+fmt(q.gate.hi) : q.kind === 'round' ? 'Round <b>'+fmt(q.n)+'</b> to the nearest '+fmt(q.to) : q.kind === 'signs' ? 'Which is true for <b>'+fmt(q.n)+'</b>?' : 'Where does <b>'+fmt(q.n)+'</b> fit?';
    sum.innerHTML = small+words; sum.classList.toggle('done', Boolean(done)); sum.classList.toggle('gc-long', sum.textContent.length > 38);
  }
  function sync() {const free = clear(), held = document.activeElement?.dataset?.gate; buttons.forEach((b, i) => {b.disabled = !free || tried.has(i); b.classList.toggle('tried', tried.has(i));}); if (held !== undefined && free && buttons[held]?.disabled) buttons.find(b => !b.disabled)?.focus({preventScroll:true});}
  // A dewdrop falls on Leo's sign.
  function splash(by, done) {
    drop = {by, u:0, from:{x:perch + 8 * st.k, y:-30 * st.k}}; st.run(.75, u => {drop.u = u * u;}, () => {sound.play('jump', {volume:.35}); sound.tone(620, .18, 'sine', .06, 210); st.drops(perch, P.base - P.h * 1.25, 18, '#9fe3ff', {wide:50, up:170}); drop.stuck = true; st.pose('hurt', .45); done();}, .35);
  }
  function press(i) {
    if (phase !== 'choose' || tried.has(i)) return; api.touch(); phase = 'leap'; card = null; const ok = fits(q, i); sync();
    if (choosing) {
      const from = {x:P.xs[i], y:P.mid}; buttons[i].classList.add('used'); drop = {by:q.drops[i], u:0, from, flying:true}; st.run(.5, u => {drop.u = u * u;}, () => {sound.tone(620, .18, 'sine', .06, 210); st.drops(perch, P.base - P.h * 1.2, 18, '#9fe3ff', {wide:50, up:170}); drop = null; number = q.from + q.drops[i]; st.sparkle(perch, P.base - P.h * 1.3, 10, {speed:90}); st.later(.35, () => ok ? up(1, P.high, i) : bonk(1, P.high, i));}); return;
    }
    ok ? up(i, P.mid, i) : bonk(i, P.mid, i);
  }
  function up(col, gy, i) {
    const clean = !slips && !st.auto, from = perch, to = P.xs[col], round = q.kind === 'round', y1 = round ? gy - 10 * st.k : gy - 40 * st.k; st.auto = false; index++; number = q.n; if (drop?.stuck) drop = null; show(true); sound.play('jump', {volume:.5}); st.pose('jump', .62); hero = {x:from, y:P.base};
    st.run(.55, u => {hero = {x:lerp(from, to, ease(u)), y:lerp(P.base, y1, u) - Math.sin(u * Math.PI) * 54 * st.k, lean:(to - from) / st.W};}, () => {
      sound.yes(); st.cheer = 1; st.pose('cheer', .9); st.lamps(index); st.pass(clean); st.sparkle(to, y1 - P.h * .5, 24, {speed:170, colors:['#d8ff8a', '#fff3a0', '#fff']}); api.say(PRAISE[(index - 1) % PRAISE.length]+' '+solved(q), 'right'); buttons.forEach(b => b.classList.add('gone'));
    });
    // The view climbs after him, and his gap becomes the next leaf to stand on.
    const c0 = climb, was = q; st.run(.95, u => {const e = ease(u); climb = c0 + e; hero = {x:to, y:lerp(y1, P.base, e)}; gone = {q:was, dy:e * (P.base - y1), i:choosing ? 1 : i, open:[...open], gate}; if (index < LEAPS) enter = clamp((u - .25) / .75);}, () => {hero = {x:to, y:P.base}; perch = to; old = col; gone = null; enter = 1; if (index >= LEAPS) finish(); else begin();}, 1.5);
    if (index < LEAPS) st.later(1.5, () => nextLeap(false));
  }
  function bonk(col, gy, i) {
    const from = perch, to = P.xs[col], auto = st.auto, top = gy + (q.kind === 'round' ? 0 : 34 * st.k); slips++; st.slip(); sound.play('jump', {volume:.4}); st.pose('jump', .5);
    st.run(.42, u => {hero = {x:lerp(from, to, u), y:lerp(P.base, top + P.h * .8, out(u)), lean:(to - from) / st.W};}, () => {
      sound.clunk(); st.shake = st.reduced ? 0 : .7; st.pose('hurt', 1); st.drops(to, gy, 14, '#8fce5a', {wide:80, up:140, g:260, q:6}); const line = lineFor(q, i); card = {...line, u:0}; st.run(.9, u => {card && (card.u = u);}, null, .2); api.miss((q.kind === 'round' ? 'Boing! ' : 'Snap! ')+wrong(q, i), tip(q)); if (choosing) st.run(.18, u => {gate = 1 - u;}); else st.run(.18, u => {open[i] = 1 - u;});
      st.run(.65, u => {hero = {x:lerp(to, from, ease(u)), y:lerp(top + P.h * .8, P.base, u * u)};}, () => {hero = null; sound.play('land', {volume:.4}); tried.add(i); if (choosing) {st.run(.3, u => {gate = u;}, null, .5); number = q.from; buttons[i].classList.remove('used');} phase = 'choose'; show(); sync(); if (auto) autoPlay();}, .15);
    });
  }
  function finish() {
    phase = 'over'; sync(); st.limit = 0; st.box.innerHTML = ''; buttons = []; st.finish(level.index === 0, api.tries() === 0 && !api.showed()); st.cheer = 1; st.pose('victory', 1.4); if (last) st.run(1.4, u => {bloom = u;});
    const win = () => api.win({stat:api.tries(), label:api.tries() === 1 ? 'Slip' : 'Slips', note:'Not one leaf snapped shut.', again:'Can you climb it with no slips?', title:last ? 'A clue!' : undefined, praise:last ? 'The straw lion’s mane is gone, and there are acorns on his hat! Somebody is making something soft…' : 'What a view! Up, up, up!', delay:last ? 2300 : 900});
    if (!last) {win(); return;} st.later(.9, () => {api.say('You can see the whole farm! Wait, look at the fair’s straw lion…'); prize.rise({x:st.W * .86, y:st.H - 20 * st.k}, {x:st.W * (perch > st.W * .6 ? .24 : .74), y:st.H * .4}, win);});
  }

  // ---------- Every frame ----------
  function backdrop(c) {
    const {W, H, k, now:t} = st, q2 = st.reduced, high = level.index * LEAPS + climb, lift = climb * P.rise, ground = P.base - 26 * k + lift; if (level.index === 0) {const y = Math.max(ground, H * .7); drawAir(c, st.art, {W, H, k, t, quiet:q2, sink:lift * .35 + 1}, Math.min(y, H * 1.5)); if (ground < H + 190 * k) drawFarm(c, st.art, {W, H:Math.max(H, ground + 90 * k), k, t, quiet:q2, ground, trees:4, castleAt:.14, air:false});}
    else {
      drawAir(c, st.art, {W, H, k, t, quiet:q2, sink:lift * .35 + level.index * 57}, H * 1.05); const far = H * (.8 + level.index * .022) + climb * 7 * k, w = W * (1.2 - level.index * .06); if (level.index < 4) farCastle(c, W * .17, far + 6 * k, (.62 - level.index * .1) * k, st.art.sky);
      // The farm, a long way down: a quilt of little fields.
      c.save(); ell(c, W / 2, far + w * .9, w * 1.4, w * .95); c.fillStyle = st.art.sky.grass[1]; c.fill(); c.clip(); const cols = [st.art.sky.grass[0], st.art.sky.near[0], st.art.sky.grass[1], '#d9a24a', st.art.sky.far[0]], s = (74 - level.index * 9) * k; for (let y = 0; y < 5; y++) for (let x = -8; x < 9; x++) {const yy = far - 26 * k + y * y * s * .16 + y * s * .34, sx = s * (.8 + y * .24), tall = s * ((y * 2 + 1) * .16 + .34); c.beginPath(); c.moveTo(W / 2 + x * sx, yy); c.lineTo(W / 2 + (x + 1) * sx, yy); c.lineTo(W / 2 + (x + 1) * sx * 1.24, yy + tall); c.lineTo(W / 2 + x * sx * 1.24, yy + tall); c.closePath(); c.fillStyle = cols[((x * 3 + y * 5) % 5 + 5) % 5]; c.globalAlpha = .75; c.fill(); c.lineWidth = 1.4 * k; c.strokeStyle = st.art.sky.grass[2]+'88'; c.stroke();} c.restore();
      c.fillStyle = vertical(c, far - 30 * k, H, [st.art.sky.air[2]+'00', st.art.sky.air[2]+'70']); c.fillRect(0, far - 30 * k, W, H - far + 40 * k);
      if (level.index > 2) {c.globalAlpha = (level.index - 2) * .35; for (let i = 0; i < 16; i++) {const x = wrap(i * 137, W), y = wrap(i * 61 + lift * .1, H * .5), tw = q2 ? .7 : .5 + Math.sin(t * 2 + i) * .4; ell(c, x, y, 1.6 * k * tw + .6, 1.6 * k * tw + .6); c.fillStyle = '#fff'; c.fill();} c.globalAlpha = 1;}
    } return high;
  }
  function stem(c) {
    const {W, H, k, now:t} = st, lift = climb * P.rise, foot = level.index === 0 ? P.base - 6 * k + lift : H + 60 * k, top = last && index >= LEAPS && bloom ? P.base - P.rise * .9 : -30, phaseShift = level.index === 0 ? 0 : wrap(lift, 740 * k), at = beanstalk(c, W * .5, foot + phaseShift, top, (st.wide ? 26 : 20) * k, t, st.reduced, k);
    for (let i = 0; i < 40; i++) {const v = 60 * k + i * 118 * k, y = foot + phaseShift - v; if (y < top + 10) break; if (y > H + 60) continue; const side = i % 2 ? 1 : -1; bigLeaf(c, at(v), y, (34 + i % 3 * 7) * k, side > 0 ? -.4 + Math.sin(t + i) * (st.reduced ? 0 : .04) : Math.PI + .4 + Math.sin(t + i) * (st.reduced ? 0 : .04), {...LEAF, edge:1.8 * k});} return at;
  }
  // One pair of leaves with a gap between them. o is how far it is open.
  function pair(c, x, y, o, hot, i) {
    const {k, now:t} = st, w = P.gw, sway = st.reduced ? 0 : Math.sin(t * 1.3 + i * 2) * .04, look = o < .5 ? SHUT : LEAF, gap = lerp(-w * .04, w * .33, o), q2 = w * .245; if (o > .5) glow(c, x, y, w * (hot ? .95 : .62), hot ? '#fff6b0' : '#fffbe0', hot ? .95 : .5);
    for (const side of [-1, 1]) for (const [dy, tilt, s] of [[-.34, -.5, .84], [.32, .42, .92], [0, -.02, 1]]) {c.save(); c.translate(x + side * (gap + q2), y + dy * P.gh); c.scale(-side, 1); bigLeaf(c, 0, 0, q2 * s * 1.05, tilt + sway * side, {...look, edge:2 * k}); c.restore();}
  }
  function gates(c, set, dy) {
    const {k, now:t} = st, {q:w, open:o, gate:g} = set, hot = i => buttons[i]?.matches(':hover:not(:disabled),:focus-visible') && !set.past;
    if (w.kind === 'choose') {
      const y = P.high + dy; pair(c, P.xs[1], y, g, false, 1); if (g > .5) {const s = (st.wide ? 25 : 19) * (st.wide ? k : 1), words = fmt(w.gate.lo)+' – '+fmt(w.gate.hi), bw = words.length * s * .5 + 20 * k; rr(c, P.xs[1] - bw / 2, y - s * .85, bw, s * 1.7, 7 * k); paint(c, '#fff4da', 2.4 * k); text(c, words, P.xs[1], y + 1, s, '#3a2530', null);}
      if (!set.past) w.drops.forEach((d, i) => {if (tried.has(i) || buttons[i]?.classList.contains('used')) return; const bob = st.reduced ? 0 : Math.sin(t * 1.6 + i) * 3; bigLeaf(c, P.xs[i] - P.gw * .42, P.mid + dy - 36 * k, P.gw * .62, .1, {...LEAF, edge:2 * k}); dew(c, P.xs[i], P.mid + dy + bob, (st.wide ? 42 : 37) * k, hot(i));}); return;
    }
    if (w.kind === 'round') {w.gates.forEach((_, i) => {const x = P.xs[i], y = P.mid + dy, rad = P.gw * .43, sink = (1 - o[i]) * 12 * k; if (hot(i)) glow(c, x, y, rad * 1.7, '#fff6b0', .9); ell(c, x, y + 7 * k + sink, rad, rad * .42); paint(c, o[i] < .5 ? '#5f6240' : '#2f7a42', 2.4 * k); ell(c, x, y + sink, rad, rad * .42); const g2 = c.createRadialGradient(x - rad * .2, y - rad * .1 + sink, rad * .1, x, y + sink, rad); (o[i] < .5 ? SHUT : LEAF).hue.forEach((h, n) => g2.addColorStop(n / 2, h)); paint(c, g2, 2 * k); c.strokeStyle = '#2f7a4288'; c.lineWidth = 1.6 * k; for (let n = 0; n < 9; n++) {const a = n / 9 * TAU + .2; c.beginPath(); c.moveTo(x, y + sink); c.lineTo(x + Math.cos(a) * rad * .92, y + sink + Math.sin(a) * rad * .38); c.stroke();}}); return;}
    w.gates.forEach((_, i) => pair(c, P.xs[i], P.mid + dy, o[i], hot(i), i));
  }
  function dew(c, x, y, q2, hot) {const {k} = st; if (hot) glow(c, x, y, q2 * 1.9, '#d9f6ff', 1); c.beginPath(); c.moveTo(x, y - q2 * 1.18); c.bezierCurveTo(x + q2 * .3, y - q2 * .6, x + q2 * .92, y - q2 * .2, x + q2 * .86, y + q2 * .26); c.bezierCurveTo(x + q2 * .8, y + q2 * .98, x - q2 * .8, y + q2 * .98, x - q2 * .86, y + q2 * .26); c.bezierCurveTo(x - q2 * .92, y - q2 * .2, x - q2 * .3, y - q2 * .6, x, y - q2 * 1.18); c.closePath(); const g = c.createRadialGradient(x - q2 * .3, y - q2 * .1, q2 * .05, x, y + q2 * .1, q2); g.addColorStop(0, '#ffffff'); g.addColorStop(.35, '#a9ecff'); g.addColorStop(1, '#2f93d6'); paint(c, g, 2.2 * k); ell(c, x + q2 * .42, y + q2 * .4, q2 * .12, q2 * .2, -.6); c.fillStyle = '#ffffffb0'; c.fill();}
  // Leo's number, on a sign over his head.
  function badge(c, x, y) {
    const {k, wide} = st, s = (wide ? 30 : 27) * k, words = fmt(number), w = words.length * s * .56 + 24 * k; line(c, x, y + s * .6, x, y + s * 1.5, 4 * k, INK); rr(c, x - w / 2, y - s * .8, w, s * 1.6, 9 * k); paint(c, vertical(c, y - s * .8, y + s * .8, ['#ffe48a', '#f2a833']), 2.6 * k); text(c, words, x, y + 1.5 * k, s, '#3a1f2c', null);
    if (drop?.stuck) {const dx = x + w / 2 + 25 * k; dew(c, dx, y + 2 * k, 23 * k, false); text(c, signed(drop.by), dx, y + 8 * k, Math.min(19 * k, 60 * k / signed(drop.by).length), '#0f3f66', '#ffffffc0');}
  }
  // Where the number really is.
  function numberLine(c) {
    const {W, k, wide} = st, L = card, w = wide ? Math.min(W * .56, 470 * k) : W - 20, h = wide ? 84 * k : 70, x = W / 2 - w / 2, y = wide ? 46 * k : 44, X = v => x + 26 * k + (v - L.lo) / (L.hi - L.lo) * (w - 52 * k), yy = y + h * .56, size = (wide ? 18 : 17) * k, a = clamp(L.u * 6); c.save(); c.globalAlpha = a; rr(c, x, y, w, h, 10 * k); paint(c, '#fff8e4', 2.4 * k); line(c, x + 12 * k, yy, x + w - 12 * k, yy, 3 * k, '#3a2540');
    if (L.open) {const a0 = X(L.marks[0]), b0 = X(L.marks[1]); line(c, a0, yy, b0, yy, 8 * k, '#7cc04a');} for (const m of L.marks) {ell(c, X(m), yy, 6 * k, 6 * k); paint(c, L.open ? '#fff8e4' : '#7cc04a', 2.4 * k); text(c, fmt(m), X(m), yy + size * 1.05, size, '#2f7a42', null);}
    const n = L.from === undefined ? X(L.n) : lerp(X(L.from), X(L.n), ease(clamp(L.u * 1.4 - .2))), up = yy - 19 * k - (L.from === undefined ? 0 : Math.sin(clamp(L.u * 1.4 - .2) * Math.PI) * 12 * k); if (L.from !== undefined) {ell(c, X(L.from), yy, 4 * k, 4 * k); paint(c, '#c8b8c8', 1.6 * k);} line(c, n, yy, n, up, 3 * k, '#c81e3c'); ell(c, n, yy, 5 * k, 5 * k); paint(c, '#c81e3c', 1.6 * k); const tw = fmt(L.n).length * size * .56 + 12 * k; rr(c, clamp(n - tw / 2, x + 4 * k, x + w - tw - 4 * k), up - size * .8, tw, size * 1.3, 5 * k); paint(c, '#ffd044', 1.8 * k); text(c, fmt(L.u > .8 || L.from === undefined ? L.n : L.from), clamp(n, x + 4 * k + tw / 2, x + w - tw / 2 - 4 * k), up - size * .12, size, '#3a1f2c', null); c.restore();
  }
  function draw(c) {
    if (!P || !q) return; const {W, H, k, now:t} = st, still = st.reduced, pose = st.ship(); backdrop(c); const at = stem(c);
    if (last && bloom) {const y = P.base - P.rise * .9 + 6 * k, rad = 66 * k * out(bloom); glow(c, W / 2, y, rad * 2, '#ffe27a', bloom * .8); for (let i = 0; i < 14; i++) {const a = i / 14 * TAU + (still ? 0 : Math.sin(t * .6) * .05); c.save(); c.translate(W / 2, y); c.rotate(a); ell(c, rad * .72, 0, rad * .44, rad * .17); paint(c, i % 2 ? '#ffd23f' : '#ffb52e', 2 * k); c.restore();} ell(c, W / 2, y, rad * .44, rad * .44); paint(c, '#7a4226', 2.4 * k); for (let i = 0; i < 26; i++) {const a = i * 2.4, d = Math.sqrt(i / 26) * rad * .37; ell(c, W / 2 + Math.cos(a) * d, y + Math.sin(a) * d, 2.2 * k, 2.2 * k); c.fillStyle = '#c98a4a'; c.fill();}}
    // The leaf he stands on, from the stem to his feet. The one he left sinks away below.
    const ledge = (x, y) => {const dir = Math.abs(x - W / 2) < 20 ? 1 : Math.sign(x - W / 2), wide = P.gw * .5; c.save(); c.translate(x - dir * wide, y + 5 * k); c.scale(dir, .34); bigLeaf(c, 0, 0, wide * 1.9, .1, {...LEAF, edge:3 * k}); c.restore(); if (dir * (x - dir * wide - W / 2) > 10) line(c, W / 2, y + 34 * k, x - dir * wide, y + 8 * k, 6 * k, '#4f9a3f');};
    if (gone) {ledge(perch, P.base + gone.dy); gates(c, {...gone, past:true}, gone.dy); if (phase === 'climb') gates(c, {q, open, gate}, slide());} else {if (!(phase === 'over')) gates(c, {q, open, gate}, 0); ledge(perch, P.base);}
    const x = hero?.x ?? perch, y = hero?.y ?? P.base, face = 1; if (level.index === 0 && climb < 1) drawDot(c, st.cheer > 0 ? 'cheer' : 'stand', W * (st.wide ? .68 : .8), P.base + climb * P.rise + 6 * k, 74 * k, {t, quiet:still, face:-1});
    drawLeo(c, x, y, P.h, {t, quiet:still, face, cheer:st.cheer, move:pose.move, moveK:pose.moveK}); if (phase !== 'over') badge(c, x, y - P.h * 1.27 - (st.cheer > 0 ? 6 * k : 0)); tally(c, x + (x > W * .6 ? -1 : 1) * P.h * .85, y - P.h * (drop?.stuck ? .34 : .7) + (still ? 0 : Math.sin(t * 2.2) * 5 * k), 50 * k, t, false, {quiet:still, fly:true, happy:st.cheer > 0, face:x > W * .6 ? 1 : -1});
    if (drop && !drop.stuck) {const to = {x:perch + 8 * k, y:P.base - P.h * 1.3}, dx = lerp(drop.from.x, to.x, drop.u), dy = lerp(drop.from.y, to.y, drop.u); dew(c, dx, dy, 34 * k, false); text(c, signed(drop.by), dx, dy + 8 * k, 26 * k, '#0f3f66', '#ffffffc0');}
    driftLeaves(c, {W, H, k, t, quiet:still}, 5); if (card) numberLine(c); prize.draw(c);
  }

  // ---------- Start ----------
  st.box.addEventListener('click', event => {const b = event.target.closest('[data-gate]'); if (b && clear()) press(Number(b.dataset.gate));}, {signal:st.signal});
  function autoPlay() {if (st.dead || !st.auto) return; if (phase !== 'choose') {if (phase === 'leap') st.later(.3, autoPlay); return;} st.later(.9, () => {if (st.auto && phase === 'choose') press(q.answer);});}
  loadFolk().catch(() => {}); q = makeLeap(r, vine.kind, st.coach.step, []); st.start(); lay(); nextLeap(true);
  return {
    guide:choosing ? 'Keys: 1, 2 and 3 pick a dewdrop. Arrow keys choose one, and Enter sends it.' : 'Keys: 1, 2 and 3 leap to a gap. Arrow keys choose one, and Enter leaps.',
    shown:'',
    show() {st.auto = true; card = null; sync(); st.later(.02, () => api.say('Watch Leo climb. '+tip(q)+' (No crown for this one.)')); autoPlay();},
    key(event) {return clear() && pickKeys(event, host, buttons, press);},
    lock(on) {const opening = st.locked && !on; st.locked = on; sync(); if (opening && phase === 'choose') st.calm(patience(api.option(), q, st.coach.step), st.front);},
    destroy:st.destroy
  };
}
