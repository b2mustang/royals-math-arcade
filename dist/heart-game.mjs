// The Great Heart: five beats, each made of three quick questions from one district. Every right answer sends a pulse
// into the Heart. Something enormous is sleeping behind it, and there is a little more of it to see after each beat.
import {HITS, KEYS, makeQuestion, correct, ask, board, wrong, tip, solved, patience, filled, fraction} from './heart-engine.mjs';
import {HOURS, KEYS as PAINTS, TAU, clamp, lerp, surface, ell, paint, line, vertical, rr, drawFace, drawParty, townsfolk, gear, glow, text, makeCityArt, drawSandfall, windingKey} from './city-art.mjs';
import {drawScarab} from './falls-art.mjs';
import {drawSentry, drawSign} from './lanes-art.mjs';
import {fitTrain, train, drawTrain} from './gears-art.mjs';
import {build, floors} from './gears-engine.mjs';
import {drawToy} from './toys-art.mjs';
import {fmt as toyNum} from './toys-engine.mjs';
import {heartShape, mountStory} from './city-story.mjs';
import {createScene, pickKeys, ease, out} from './isles-kit.mjs';

const STRONGER = ['', 'The Heart beats faster, and the numbers grow!', 'Bigger numbers now. Keep that beat!', 'Trickier numbers! The crew is ready.', 'These are hard ones. Steady, Leo!', 'The hardest numbers in the city!'];
const HIT = ['Thump!', 'Thump-thump!', 'Ba-bump, ba-bump, ba-bump!'];
// What the crew notices after each beat.
const SEEN = ['The floor is getting warm. And did something just go “mmmrrrr”?', 'Look at the walls! They’re gold, and they curve. Almost like ribs…', 'Is that… fur? Very big, very golden fur?', 'That isn’t a wall. It’s a NOSE. A really, really big nose!', 'The Great Heart is beating, and two enormous eyes are opening!'];
const LIGHT = [.05, .13, .28, .5, .78, 1], HUE = {falls:'teal', lanes:'gold', gears:'ruby', toys:'violet'};

export function mountHeart(host, level, api) {
  const {beat, index:stage, rng:r} = level, {kind} = beat, color = PAINTS[HUE[kind]], sound = api.sound, last = stage === 4;
  let s = null, all = [], hits = 0, phase = 'choose', picks = [], tried = new Set(), slips = 0, buttons = [], pulse = null, thump = 0, warm = LIGHT[stage], wide = 0, turned = 0, count = null, F = null, box = null, pop = 0, dance = 0, back = null, story = null, wet = 0;
  const st = createScene(host, api, {
    key:KEYS[kind], parts:HITS, part:'pulses', meter:'Beat', stronger:STRONGER, eased:'The Heart slows down a little. A bit less to think about.', picks:'Answers',
    log:'<div class="rv-frame"><p class="wp-sum sd-sum" aria-live="polite"></p></div><div class="sd-tray" role="group" aria-label="Answers"></div>',
    size(W, big) {const H = big ? Math.round(clamp(W * .5, 380, 500)) : Math.round(clamp(innerHeight * .47, 344, 420)), k = big ? clamp(W / 900, .72, 1.08) : .78; return {H, k, s:k};},
    art:() => makeCityArt(HOURS[Math.min(stage, 3)], st.k, .5), step(dt) {thump = Math.max(0, thump - dt * 1.7);}, draw, idle:() => phase === 'choose', storm:sandIn, front:(c, u) => drawSandfall(c, {W:st.W, H:st.H, k:st.k, t:st.now, quiet:st.reduced}, u),
    hoot() {api.say('Hoot! The sand is coming in. '+ask(s));}, resized() {back = null; place();}
  });
  const {$} = st, tray = $('.sd-tray'), sum = $('.sd-sum'); $('.wp-log').classList.add('rv-log', 'sd-log');
  const clear = () => phase === 'choose' && !st.locked && !st.auto;
  function place() {if (!st.W || !s) return; const {W, H, k} = st; box = st.wide ? {x:W * .025, y:58 * k, w:W * .33, h:H - 58 * k - 44 * k} : {x:6, y:50, w:W * .42, h:H * .5}; if (kind === 'gears') F = fitTrain(s.q, box, k);}
  const heart = () => ({x:st.W * (st.wide ? .52 : .6), y:st.H * (st.wide ? .6 : .56), q:(st.wide ? 82 : 60) * st.k});
  const source = () => kind === 'toys' ? {x:toyAt(row().findIndex(t => t.missing)).x, y:toyAt(0).y - 40 * st.k} : {x:box.x + box.w * .5, y:box.y + box.h * .5};

  // ---------- The question ----------
  const values = () => picks.map(i => s.items[i]);
  function showSum() {
    const slot = '<i class="wp-slot"></i>', v = values(), n = v.length; let words;
    if (kind === 'falls') words = filled(s.q, picks.map(i => s.q.items[i])).replace(/▢/g, slot)+(s.q.clue ? '<small class="sf-clue">'+s.q.clue.join(' ')+'</small>' : '');
    else if (kind === 'lanes') words = '<small>Which lamp fits?</small>'+(phase === 'hit' ? '<b>'+v[0].label+'</b> · ' : '')+board(s).replace(/\d+/g, '<b>$&</b>');
    else words = (kind === 'toys' ? '<small>What goes in place '+s.q.place+'?</small>' : '')+board(s).replace('▢', n ? '<b>'+String(v[0].label).replace(/ (teeth|turns?)$/, '')+'</b>' : slot)+(kind === 'gears' ? ' = <b>'+fraction(s.q.goal)+(s.q.goal === 1 ? ' turn' : ' turns')+'</b>' : '');
    sum.innerHTML = words; sum.classList.toggle('sh-long', sum.textContent.length > 26); sum.classList.toggle('done', phase === 'hit' || phase === 'done');
  }
  function sync() {
    const free = clear(), held = document.activeElement?.dataset?.chip; buttons.forEach((b, i) => {const used = picks.includes(i); b.disabled = !free || tried.has(i); b.classList.toggle('used', used); b.classList.toggle('tried', tried.has(i) && !used); b.setAttribute('aria-pressed', String(used)); b.setAttribute('aria-label', (used ? 'Take back: ' : '')+s.items[i].say);});
    if (held !== undefined && free && buttons[held]?.disabled) buttons.find(b => !b.disabled)?.focus({preventScroll:true});
  }
  function nextQuestion(first) {
    s = makeQuestion(r, kind, stage, st.coach.step, all); all.push(s); picks = []; tried = new Set(); slips = 0; turned = pop = dance = 0; count = null; phase = 'choose'; place(); st.calm(patience(api.option(), s, st.coach.step), 0); api.fresh?.();
    tray.innerHTML = s.items.map((it, i) => '<button type="button" class="sd-chip sh-chip '+kind+(it.label.length > 7 ? ' long' : '')+'" data-chip="'+i+'" data-key="'+(i + 1)+'">'+it.label+'</button>').join(''); buttons = [...tray.children]; showSum(); st.lamps(hits); sync(); if (!first) {api.say(ask(s)+(api.tries() >= 2 && !st.auto ? ' '+tip(s) : '')); if (document.activeElement === document.body) buttons[0].focus({preventScroll:true});}
  }

  // ---------- Answering ----------
  function press(i) {
    if (phase !== 'choose' || tried.has(i)) return; api.touch(); if (picks.includes(i)) {picks = picks.filter(n => n !== i); sound.tone(520, .2, 'sine', .04, 260); showSum(); sync(); return;}
    picks.push(i); sound.place(); showSum(); if (picks.length < s.need) {sync(); return;} phase = 'act'; sync(); st.pose('throw', .5);
    if (kind === 'gears') {const g = build(s.q, [s.items[i].n]), end = floors(g), n = g.turns, cut = Math.min(1, 14 / Math.max(end, 1)); st.run(clamp(.8 + n * .24, 1.1, 2.1), u => {turned = n * TAU * ease(u) * cut; count = u === 1 ? end : Math.floor(end * ease(u) + 1e-6);}, judge); return;}
    st.run(kind === 'toys' ? .7 : .45, u => {wet = u;}, judge);
  }
  function judge() {
    if (correct(s, picks)) {hit(); return;} const at = heart(); phase = 'miss'; slips++; st.slip(); st.pose('hurt', .9); st.shake = st.reduced ? 0 : .7; sound.play('land'); if (kind === 'toys') st.run(.8, u => {pop = u < .7 ? u / .7 : 1 - (u - .7) / .3;}); st.drops(at.x, at.y - at.q * .8, 12, '#b9b3d6', {wide:60, up:120, g:-30});
    const words = 'Pfft. '+wrong(s, picks), hint = tip(s), auto = st.auto; if (s.need === 1) tried.add(picks[0]); st.later(.1, () => api.miss(words, hint)); st.run(.7, u => {if (kind === 'gears') turned *= 1 - u;}, () => {picks = []; count = null; turned = 0; phase = 'choose'; showSum(); sync(); if (auto) autoPlay();}, 1.7);
  }
  function hit() {
    const clean = !slips && !st.auto, from = source(), to = heart(); phase = 'hit'; st.auto = false; hits++; showSum(); sync(); sound.yes(); st.cheer = 1; st.pose('cheer', 1.1); api.say(HIT[hits - 1]+' '+solved(s), 'right'); if (kind === 'toys') st.run(1.4, u => {dance = Math.sin(u * Math.PI);});
    st.run(.6, u => {pulse = {u:ease(u), from, to};}, () => {pulse = null; beatNow(hits); st.lamps(hits); st.sparkle(to.x, to.y, 24, {speed:190, colors:[color[1], color[0], '#fff']}); st.pass(clean);}, .15); const was = st.front; st.run(.6, u => {st.front = was * (1 - u);});
    st.later(2.3, () => hits >= HITS ? finish() : nextQuestion());
  }
  function beatNow(times) {for (let i = 0; i < times; i++) st.later(i * .34, () => {thump = 1; sound.tone(74, .22, 'sine', .16, 48); st.later(.13, () => sound.tone(58, .2, 'sine', .12, 40));});}
  function sandIn() {
    st.slip(); slips++; phase = 'miss'; sync(); sound.clunk(); st.shake = st.reduced ? 0 : .8; st.pose('hurt', .9); api.miss('Whoosh! Sand all over the Heart. The crew sweeps it off.', tip(s)); const from = st.front; st.run(1.1, u => {st.front = lerp(from, st.limit * .2, ease(u));}, () => {st.calm(st.limit, st.front); picks = []; phase = 'choose'; showSum(); sync();}, .3);
  }
  function finish() {
    phase = 'done'; sync(); st.limit = 0; st.finish(false, false); beatNow(4); st.cheer = 1; st.pose('cheer', 1.4); st.shake = st.reduced ? 0 : 1; sound.tone(52, 1.6, 'sawtooth', .05, 44);
    const was = warm; st.run(1.6, u => {warm = lerp(was, LIGHT[stage + 1], ease(u));}); if (last) st.run(.5, u => {wide = out(u);}, () => sound.play('owl'), 1.3);
    const more = {stat:api.tries(), label:api.tries() === 1 ? 'Miss' : 'Misses', note:'Not one beat was missed.', again:'Can you do it with no misses?'};
    if (!last) {api.win({...more, title:'It’s beating!', praise:SEEN[stage], delay:2400}); return;} st.later(.1, () => api.say(SEEN[4], 'right'));
    st.later(3.6, () => {
      host.querySelector('.wp').style.display = 'none'; const el = document.createElement('div'); el.className = 'is-story'; host.append(el);
      story = mountStory(el, {which:'ending', reduced:st.reduced, sound, done() {api.win({...more, title:'The city is awake!', praise:'The golden city is home again!', delay:300, fanfare:false});}});
    });
  }

  // ---------- Every frame ----------
  // The chamber around the Heart: golden beams that curve like something else entirely.
  function chamber() {
    const {W, H, k, dpr} = st, canvas = surface(W * dpr, H * dpr), c = canvas.getContext('2d'); c.scale(dpr, dpr); c.fillStyle = vertical(c, 0, H, ['#241a45', '#3a2150', '#4a2743']); c.fillRect(0, 0, W, H); c.lineCap = 'round';
    for (let i = 4; i >= 0; i--) for (const side of [-1, 1]) {const x = W / 2 + side * W * (.2 + i * .085), w = (17 - i) * k; for (const [size, hue] of [[w + 5, '#160f2c'], [w, i % 2 ? '#7d5427' : '#94652c'], [w * .3, '#d9a24a55']]) {c.beginPath(); c.moveTo(W / 2 + side * W * .05, -H * .06 - i * 4); c.bezierCurveTo(x + side * W * .13, H * .02, x + side * W * .12, H * .72, x - side * W * .05, H * .97); c.lineWidth = size; c.strokeStyle = hue; c.stroke();}}
    c.fillStyle = vertical(c, H * .88, H, ['#6b4a48', '#43293c']); c.fillRect(0, H - 34 * k, W, 34 * k); c.fillStyle = '#ffd97a55'; c.fillRect(0, H - 34 * k, W, 2 * k); return canvas;
  }
  const row = () => [...s.q.shown, {place:s.q.place, missing:true}].sort((a, b) => a.place - b.place);
  function toyAt(i) {const n = s.q.shown.length + 1, x0 = st.wide ? st.W * .03 : 4, w = st.W * (st.wide ? .7 : .77) / n; return {x:x0 + w * (i + .5), y:st.H - 14 * st.k, w};}
  function device(c, t, quiet) {
    const {W, H, k} = st, floor = H - 34 * k;
    if (kind === 'gears') {const g = build(s.q, [picks.length ? s.items[picks[0]].n : null]), list = train(s.q, F, g, turned); for (const q of list) if (q.id !== 'second') {c.fillStyle = '#160f2c'; c.fillRect(q.x - 5 * k, q.y, 10 * k, floor - q.y); c.fillStyle = '#6a5488'; c.fillRect(q.x - 3 * k, q.y, 6 * k, floor - q.y);} drawTrain(c, list, k, {t, quiet, counts:count === null ? null : {lift:'× '+(count === Math.floor(count) ? count : fraction(count))}}); return;}
    if (kind === 'toys') {row().forEach((o, i) => {const p = toyAt(i), h = Math.min((st.wide ? 118 : 84) * k, p.w * 1.55), up = dance && !quiet ? Math.abs(Math.sin(t * 8 + i)) * 12 * k * dance : 0, me = o.missing, v = me && picks.length ? s.items[picks[0]].label : null; drawToy(c, p.x, p.y, h, {head:me ? s.q.answer.head : o.head, color:me ? v ? s.q.answer.color : null : o.color, n:me ? v ?? '?' : toyNum(o.n), t:quiet ? 0 : t, hop:up, pop:me ? pop : 0, ghost:me && !v, quiet, awake:1}); rr(c, p.x - 13 * k, p.y + 1 * k, 26 * k, 14 * k, 4 * k); paint(c, me ? '#ffd044' : '#fff4da', 1.4 * k); text(c, String(o.place), p.x, p.y + 8.5 * k, 14 * k, '#1b1733', null);}); return;}
    const x = box.x + box.w * .5, y = box.y;
    if (kind === 'lanes') {
      if (st.wide) drawSign(c, x, y + box.h * .33, Math.min(box.w * .74, 190 * k), k, s.q.rule.sign, t, quiet); const base = floor + 12 * k, n = 3; for (let i = 0; i < n; i++) {const lx = box.x + box.w * (i + .5) / n, on = i < hits, ly = st.wide ? base - 46 * k : y + box.h * .45; if (st.wide) line(c, lx, base, lx, ly, 4 * k, '#160f2c'); else line(c, lx, 0, lx, ly - 14 * k, 2 * k, '#160f2c'); if (on) glow(c, lx, ly, 52 * k, '#ffc23a', 1); rr(c, lx - 11 * k, ly - 14 * k, 22 * k, 27 * k, 5 * k); paint(c, on ? '#ffe27a' : '#4a4478', 2 * k); rr(c, lx - 14 * k, ly - 19 * k, 28 * k, 7 * k, 3 * k); paint(c, '#d99a35', 2 * k);}
      const walk = quiet ? .5 : (Math.sin(t * .5) + 1) / 2; drawSentry(c, box.x + box.w * lerp(.12, .88, walk), base + 6 * k, (st.wide ? 72 : 62) * k, t, {face:Math.cos(t * .5) < 0 ? -1 : 1, quiet, awake:phase === 'done' ? 1 : 0}); return;
    }
    // A tank that fills with each pulse, and a scarab going for a swim.
    const w = Math.min(box.w * .66, 170 * k), h = box.h * (st.wide ? .86 : .8), top = floor - h, level = lerp(.18, .9, clamp((hits - (phase === 'hit' ? 1 - wet : 0)) / HITS)), wy = floor - h * level; rr(c, x - w / 2, top, w, h, 16 * k); c.fillStyle = '#bfe9ff1c'; c.fill(); c.save(); rr(c, x - w / 2, top, w, h, 16 * k); c.clip(); c.fillStyle = vertical(c, wy, floor, ['#7fe0f2', '#2f8fc9', '#1c5c94']); c.beginPath(); c.moveTo(x - w / 2, floor); for (let i = 0; i <= 12; i++) c.lineTo(x - w / 2 + w * i / 12, wy + (quiet ? 0 : Math.sin(t * 3 + i * .9) * 3 * k)); c.lineTo(x + w / 2, floor); c.closePath(); c.fill(); for (let i = 0; i < 6; i++) {const u = quiet ? i / 6 : (t * .25 + i / 6) % 1; ell(c, x + Math.sin(i * 9) * w * .36, lerp(floor, wy, u), 4 * k, 4 * k); c.fillStyle = '#ffffff70'; c.fill();}
    drawScarab(c, x + (quiet ? 0 : Math.sin(t * .8) * w * .2), Math.max(wy + 20 * k, floor - h * .3), 21 * k, {t, color:stage, walk:true, spin:quiet ? 0 : Math.sin(t * .8) * .5 + Math.PI, quiet}); c.restore(); rr(c, x - w / 2, top, w, h, 16 * k); c.lineWidth = 5 * k; c.strokeStyle = '#1b1733'; c.stroke(); c.lineWidth = 2.6 * k; c.strokeStyle = '#d9f4ff'; c.stroke(); for (const v of [top - 5 * k, floor - 6 * k]) {rr(c, x - w / 2 - 7 * k, v, w + 14 * k, 13 * k, 5 * k); paint(c, vertical(c, v, v + 13 * k, ['#ffe39a', '#c5852f']), 2 * k);}
  }
  function draw(c) {
    if (!s || !st.art || !box) return; const {W, H, k, now:t} = st, quiet = st.reduced, h = heart(), pose = st.ship(), beatUp = Math.sin(Math.min(1, thump) * Math.PI) * .13; back ||= chamber(); c.drawImage(back, 0, 0, W, H);
    // Whoever it is, behind the Heart.
    const fr = st.wide ? H * .4 : W * .36, fy = st.wide ? H * .37 : H * .34; c.save(); c.globalAlpha = warm; if (warm > .3) glow(c, h.x, fy, fr * 1.7, '#ffcf6a', warm * .5); drawFace(c, h.x, fy, fr, {t, quiet, open:wide, smile:wide, cap:warm > .7}); c.restore();
    const goldY = h.y; for (const side of [-1, 1]) {const g = ['#ffe39a', '#e5a63a', '#94591d']; gear(c, h.x + side * h.q * 1.28, goldY + h.q * .55, h.q * .4, 13, side * (quiet ? 0 : t * (.3 + hits * .25)) + (side > 0 ? .24 : 0), g, {plain:true, edge:2 * k});}
    // The pipe that carries each pulse.
    const from = source(); if (kind !== 'toys') for (const [size, hue] of [[17 * k, '#160f2c'], [11 * k, '#c5852f'], [3 * k, '#ffe9b0']]) {c.beginPath(); c.moveTo(from.x, from.y); c.quadraticCurveTo((from.x + h.x) / 2, from.y + 46 * k, h.x - h.q * .5, h.y); c.lineWidth = size; c.lineCap = 'round'; c.strokeStyle = hue; c.stroke();}
    const fill = clamp((stage * HITS + hits) / (5 * HITS)); glow(c, h.x, h.y, h.q * 2.5, '#ff8a4c', .25 + fill * .5 + beatUp * 2); c.save(); c.translate(h.x, h.y); c.scale(1 + beatUp, 1 + beatUp); heartShape(c, h.q); paint(c, vertical(c, -h.q, h.q, ['#6a5f96', '#4d4478', '#352f5c']), 4 * k); c.save(); heartShape(c, h.q); c.clip(); const top = lerp(h.q, -h.q * .9, fill); c.fillStyle = vertical(c, top, h.q, ['#ffb05c', '#ff5a4f', '#b3243f']); c.beginPath(); c.moveTo(-h.q * 1.4, h.q * 1.1); for (let i = 0; i <= 14; i++) c.lineTo(lerp(-1.4, 1.4, i / 14) * h.q, top + (quiet ? 0 : Math.sin(t * 4 + i) * 2.4 * k)); c.lineTo(h.q * 1.4, h.q * 1.1); c.closePath(); c.fill(); c.fillStyle = '#ffffff30'; ell(c, -h.q * .5, -h.q * .45, h.q * .26, h.q * .15, -.6); c.fill(); c.restore(); heartShape(c, h.q); c.lineWidth = 5 * k; c.strokeStyle = '#ffd97a'; c.stroke();
    ['teal', 'gold', 'ruby', 'violet'].forEach((n, i) => windingKey(c, (i - 1.5) * h.q * .42, h.q * (i % 3 ? .12 : -.14), h.q * .17, n, quiet ? 0 : Math.sin(t * 1.4 + i) * .3)); c.restore();
    device(c, t, quiet);
    if (pulse) {const {u, from:a, to:b} = pulse, x = lerp(a.x, b.x, u), y = lerp(a.y, b.y, u) + Math.sin(u * Math.PI) * 26 * k; glow(c, x, y, 40 * k, color[1], 1); ell(c, x, y, 11 * k, 11 * k); paint(c, color[0], 2 * k);}
    const x = W * (st.wide ? .85 : .87); if (st.wide) for (const [i, dx] of [[0, .09]]) townsfolk(c, x + W * dx, H - 12 * k, 62 * k, t, {awake:stage + hits / 3 > 2 ? 1 : 0, color:i, quiet, face:-1}); drawParty(c, x, H - 12 * k, (st.wide ? 104 : 72) * k, {t, quiet, face:-1, cheer:st.cheer, move:pose.move, moveK:pose.moveK, sad:phase === 'miss', wide:st.wide ? 1 : .8});
  }

  // ---------- Start ----------
  tray.addEventListener('click', event => {const b = event.target.closest('[data-chip]'); if (b && clear()) press(Number(b.dataset.chip));}, {signal:st.signal});
  function autoPlay() {
    if (st.dead || !st.auto) return; if (phase !== 'choose') {if (phase !== 'hit' && phase !== 'done') st.later(.3, autoPlay); return;}
    picks = []; showSum(); s.best.slice(0, s.need).forEach((i, n) => st.later(.7 + n * .7, () => {if (st.auto && phase === 'choose') press(i);}));
  }
  nextQuestion(true); st.start(); place(); st.lamps(0); sync();
  return {
    guide:'Keys: number keys answer. Arrow keys choose one, and Enter sends it.',
    shown:'',
    show() {st.auto = true; tried.clear(); sync(); st.later(.02, () => api.say('Watch Leo do it. '+tip(s)+' (No crown for this beat.)')); autoPlay();},
    key(event) {if (story || !clear()) return false; if (pickKeys(event, host, buttons, press)) return true; if (event.key === 'Backspace' && picks.length) {press(picks.at(-1)); return true;} return false;},
    lock(on) {const opening = st.locked && !on; st.locked = on; sync(); if (opening && phase === 'choose') st.calm(patience(api.option(), s, st.coach.step), st.front);},
    destroy() {story?.destroy(); st.destroy();}
  };
}
