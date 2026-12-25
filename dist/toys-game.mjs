// Toymaker's Row: a shelf of wind-up toys follows a pattern, and one toy is missing. Choose its parts and wind it up. If
// a part is wrong the toy springs apart, and the shelf shows how each toy changes into the next.
import {SHELVES, TOYS, makeShelf, wrongParts, wrong, tip, solved, ask, change, colorName, patience, fmt} from './toys-engine.mjs';
import {HOURS, clamp, lerp, drawParty, townsfolk, makeCityArt, drawSandfall, glow, text, surface} from './city-art.mjs';
import {plan, bakeShop, drawToy, drawHead, drawPlace, drawChange, drawRound, gem, PAINT} from './toys-art.mjs';
import {prizeKey} from './city-kit.mjs';
import {createScene, pickKeys, ease} from './isles-kit.mjs';

const STRONGER = ['', 'Bigger numbers on the toys now!', 'New kinds of patterns! Look for the change.', 'Trickier rules now. Check two toys, not just one.', 'Long shelves and big jumps. You can do it!', 'The toymaker’s hardest patterns!'];
const WORD = {head:'Head', color:'Color', n:'Number'};

export function mountToys(host, level, api) {
  const {shelf:kind, rng:r, index:stage} = level, sound = api.sound, last = stage === SHELVES.length - 1;
  let q = null, shelves = [], index = 0, given = {}, tried = new Set(), phase = 'choose', slips = 0, P = null, baked = null, buttons = [], chips = [], list = [], gap = 0, pop = 0, hint = 0, dance = 0, wound = 0, hop = 0;
  const st = createScene(host, api, {
    key:'kh-royals-sleeping-city-toys-v1', parts:TOYS, part:'toys', meter:'Spring', stronger:STRONGER, eased:'Simpler patterns now. Look for what changes.', picks:'The shelf',
    log:'<div class="rv-frame"><p class="wp-sum sd-sum" aria-live="polite"></p><button type="button" class="button gold sd-go">Wind it up</button></div><div class="st-rows"></div>',
    size(W, wide) {const H = wide ? Math.round(clamp(W * .44, 340, 430)) : Math.round(clamp(innerHeight * .46, 350, 410)), k = wide ? clamp(W / 900, .74, 1.08) : .8; return {H, k, s:k};},
    art:() => makeCityArt(HOURS[stage], st.k, st.dpr), step, draw, idle:() => phase === 'choose', storm:sandIn, front:(c, u) => drawSandfall(c, {W:st.W, H:st.H, k:st.k, t:st.now, quiet:st.reduced}, u),
    hoot() {api.say('Hoot! Sand is trickling in. '+ask(q));}, resized() {if (q) lay();}
  });
  const {$} = st, go = $('.sd-go'), rows = $('.st-rows'), prize = prizeKey(st, sound, 'violet'); $('.wp-log').classList.add('rv-log', 'sd-log', 'st-log');
  function lay() {P = plan(st, list.length, gap); baked = bakeShop(P, st.art, st.dpr, stage > 2 ? 1 : 0);}
  const full = () => q.parts.every(p => given[p] !== undefined), clear = () => phase === 'choose' && !st.locked && !st.auto, show = v => typeof v === 'number' ? fmt(v) : v;

  // ---------- The panel ----------
  function icon(part, v) {
    const s = 40, canvas = surface(s * 2, s * 2), c = canvas.getContext('2d'); c.scale(2, 2); if (part === 'head') drawHead(c, v, 20, 22, 13.5); else {swatch(c, v); gem(c, v, 20, 20, 7);} canvas.className = 'st-icon'; canvas.setAttribute('aria-hidden', 'true'); return canvas;
  }
  function swatch(c, v) {const g = c.createLinearGradient(0, 4, 0, 36); PAINT[v].forEach((p, i) => g.addColorStop(i / 2, p)); c.beginPath(); c.arc(20, 20, 16, 0, Math.PI * 2); c.fillStyle = g; c.fill(); c.lineWidth = 2; c.strokeStyle = '#1b1733'; c.stroke();}
  function build() {
    rows.replaceChildren(); buttons = []; chips = [];
    for (const part of q.parts) {
      const row = document.createElement('div'); row.className = 'st-row'; row.setAttribute('role', 'group'); row.setAttribute('aria-label', WORD[part]); row.innerHTML = '<small>'+WORD[part]+'</small>';
      for (const v of q.options[part]) {const b = document.createElement('button'); b.type = 'button'; b.className = 'sd-chip st-chip '+part; b.dataset.chip = buttons.length; b.dataset.key = buttons.length + 1; if (part === 'n') b.textContent = fmt(v); else {b.append(icon(part, v)); const words = document.createElement('span'); words.textContent = part === 'color' ? colorName(v) : v; b.append(words);} row.append(b); buttons.push(b); chips.push({part, v});}
      rows.append(row);
    }
  }
  function showSum() {
    const a = given, said = q.parts.map(p => a[p] === undefined ? '<i class="wp-slot"></i>' : '<b>'+(p === 'color' ? colorName(a[p]) : show(a[p]))+'</b>'); $('.sd-sum').innerHTML = '<span class="st-toy">Toy '+q.place+'</span> '+said.join(' '); $('.sd-sum').classList.toggle('done', phase === 'done');
  }
  function sync() {
    const free = clear(), held = document.activeElement?.dataset?.chip; buttons.forEach((b, i) => {const {part, v} = chips[i], on = given[part] === v, out = tried.has(part+v); b.disabled = !free || out; b.classList.toggle('picked', on); b.classList.toggle('tried', out); b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', (part === 'color' ? colorName(v) : part === 'n' ? 'number '+fmt(v).replace('−', 'negative ') : v+' head'));});
    go.disabled = !free || !full(); if (held !== undefined && free && buttons[held]?.disabled) buttons.find(b => !b.disabled)?.focus({preventScroll:true});
  }
  function nextToy(first) {
    q = makeShelf(r, kind, st.coach.step, shelves); shelves.push(q); given = {}; tried = new Set(); slips = 0; pop = hint = dance = wound = hop = 0; phase = 'choose'; api.fresh?.(); st.calm(patience(api.option(), q, st.coach.step), 0);
    list = [...q.shown, {place:q.place, missing:true}].sort((a, b) => a.place - b.place); gap = list.findIndex((t, i) => i && t.place - list[i - 1].place > 1); if (gap < 0) gap = 0; st.box.setAttribute('aria-label', 'The shelf: '+list.map(t => 'toy '+t.place+', '+(t.missing ? 'missing' : colorName(t.color)+' '+t.head+(t.n === null ? '' : ', number '+fmt(t.n).replace('−', 'negative ')))).join('; ')); build(); if (st.W) lay(); st.lamps(index); showSum(); sync(); if (!first) api.say(ask(q)+(api.tries() >= 2 && !st.auto ? ' '+tip(q) : ''));
  }

  // ---------- Building ----------
  function press(i) {if (phase !== 'choose' || st.locked || tried.has(chips[i].part+chips[i].v)) return; api.touch(); const {part, v} = chips[i]; if (given[part] === v) {delete given[part]; sound.tone(520, .2, 'sine', .04, 260);} else {given[part] = v; sound.place(); hop = .6;} showSum(); sync();}
  function wind() {
    if (phase !== 'choose' || !full()) return; api.touch(); phase = 'wind'; sync(); let clicks = 0; sound.play('gear-snap', {volume:.5}); st.run(1, u => {wound = u * 9; if (u * 7 > clicks) {clicks++; sound.tone(300 + clicks * 40, .05, 'square', .02, 240);}}, judge);
  }
  function judge() {
    const bad = wrongParts(q, given), at = P.at(list.findIndex(t => t.missing));
    if (!bad.length) {
      const clean = !slips && !st.auto; phase = 'done'; index++; st.lamps(index); showSum(); st.auto = false; sound.yes(); st.cheer = 1; st.pose('cheer', 1.2); st.sparkle(at.x, at.y - P.h * .5, 22, {speed:150}); st.pass(clean); st.run(1.6, u => {dance = Math.sin(u * Math.PI);}); if (!hint) st.run(.6, u => {hint = u;}, null, .3); const back = st.front; st.run(.6, u => {st.front = back * (1 - u);});
      api.say(solved(q)+' '+['Off it goes!', 'Tick, tick, whirr!', 'What a dancer!', 'The whole shelf is marching!', 'Good as new!'][index - 1], 'right'); sync(); st.later(2.7, () => index >= TOYS ? finish() : nextToy()); return;
    }
    phase = 'miss'; slips++; st.slip(); sound.play('land'); sound.tone(180, .5, 'triangle', .08, 700); st.pose('hurt', .8); st.shake = st.reduced ? 0 : .6; st.drops(at.x, at.y - P.h * .5, 12, '#ffd97a', {wide:40, up:240}); const words = 'Boing! '+wrong(q, given), help = tip(q); st.later(.1, () => api.miss(words, help)); for (const p of bad) tried.add(p+given[p]);
    st.run(.9, u => {pop = u;}, () => {st.run(.35, u => {pop = 1 - u;});}); st.run(.8, u => {hint = Math.max(hint, u);}, null, .5); st.later(1.9, () => {for (const p of bad) delete given[p]; phase = 'choose'; showSum(); sync(); if (st.auto) autoPlay();});
  }
  function sandIn() {
    st.slip(); slips++; phase = 'miss'; sync(); sound.clunk(); st.shake = st.reduced ? 0 : .8; st.pose('hurt', .9); api.miss('Whoosh! Sand all over the shop. The crew sweeps up.', tip(q)); const from = st.front; st.run(1.1, u => {st.front = lerp(from, st.limit * .2, ease(u));}, () => {st.calm(st.limit, st.front); phase = 'choose'; sync();}, .3);
  }
  function finish() {
    phase = 'over'; st.limit = 0; st.finish(stage === 0, api.tries() === 0 && !api.showed()); st.run(4, u => {dance = Math.min(1, u * 5) * (1 - Math.max(0, u - .8) * 5);});
    const win = () => api.win({stat:api.tries(), label:'Toys sprung', note:'Not one toy sprang apart.', again:'Can you finish the shelf with no toys springing apart?', title:last ? 'The row is awake!' : undefined, praise:last ? 'You found the violet winding key!' : 'The whole shelf is dancing. On to the next one!', delay:last ? 1500 : 900});
    if (!last) {win(); return;} api.say('The toymaker wakes up with a yawn, and something to say thank you…'); prize.rise({x:st.W * .9, y:P.floor - 40 * st.k}, {x:st.W * (st.wide ? .5 : .74), y:P.floor - (st.wide ? 120 : 92) * st.k}, win);
  }

  // ---------- Every frame ----------
  function step(dt) {hop = Math.max(0, hop - dt * 2.4);}
  function draw(c) {
    if (!q || !P || !baked) return; const {k, now, W} = st, quiet = st.reduced, pose = st.ship(), awake = index > 0 || phase === 'done' ? 1 : 0; c.drawImage(baked, 0, 0, W, st.H);
    const miss = list.findIndex(t => t.missing), spot = P.at(miss); glow(c, spot.x, spot.y - P.h * .45, P.h * .95, '#ffe27a', phase === 'choose' ? .4 : .7);
    list.forEach((t, i) => {const p = P.at(i), me = t.missing, up = dance > 0 && !quiet ? Math.abs(Math.sin(now * 7 + i)) * P.h * .12 * dance : 0; drawPlace(c, P, i, t.place, me);
      if (!me) drawToy(c, p.x, p.y - 2 * k, P.h, {head:t.head, color:t.color, n:t.n === null ? null : fmt(t.n), t:quiet ? 0 : now * (dance ? 2 : .25) + i, hop:up, awake:awake || dance > 0 ? 1 : 0, quiet});
      else {const a = q.kind === 'cycle' ? given : {...given, head:q.answer.head}, set = phase !== 'choose' || full(); drawToy(c, p.x, p.y - 2 * k, P.h, {head:a.head, color:a.color, n:q.kind === 'cycle' ? null : a.n === undefined ? '?' : fmt(a.n), t:quiet ? 0 : now, spin:wound, hop:(phase === 'done' || phase === 'over' ? up : 0) + (quiet ? 0 : Math.sin(hop / .6 * Math.PI) * P.h * .07), pop, ghost:!a.head || !a.color, quiet, awake:set ? 1 : 0});}
    });
    if (P.gapAt) text(c, '…', P.gapAt, P.shelf(0) - P.h * .36, 54 * k, '#fff');
    if (hint > 0) {
      const over = P.h * (dance > 0 ? 1.12 : 1.02);
      if (q.rule) list.forEach((t, i) => {const o = list[i + 1]; if (!o || o.place - t.place > 1 || P.at(i).r !== P.at(i + 1).r || ((t.missing || o.missing) && phase !== 'done')) return; drawChange(c, P.at(i), P.at(i + 1), P.at(i).y - over, k, change(q.rule), hint);});
      else {const n = q.colors.length, half = P.cell * .42; for (let s = 1; s <= q.shown.length; s += n) {const from = list.findIndex(t => t.place === s), to = list.findIndex(t => t.place === Math.min(s + n - 1, q.shown.at(-1).place)); if (from < 0 || to < 0 || to - from !== n - 1) continue; for (let row = P.at(from).r; row <= P.at(to).r; row++) {const a = list.findIndex((t, i) => i >= from && P.at(i).r === row), b = list.findLastIndex((t, i) => i <= to && P.at(i).r === row); drawRound(c, P.at(a).x - half, P.at(b).x + half, P.at(a).y - over - 2 * k, k, row === P.at(from).r ? 'colors 1 to '+n : '', hint, (s - 1) / n % 2 ? '#8ff0dd' : '#ffe27a');}}}
    }
    const h = (st.wide ? 96 : 70) * k; drawParty(c, W * (st.wide ? .2 : .3), P.floor, h, {t:now, quiet, cheer:st.cheer, move:pose.move, moveK:pose.moveK, sad:phase === 'miss'}); townsfolk(c, W * .9, P.floor, (st.wide ? 88 : 62) * k, now, {awake:phase === 'over' ? 1 : 0, color:3, quiet, face:-1}); if (st.wide) townsfolk(c, W * .8, P.floor - 4 * k, 58 * k, now + 2, {awake:index > 2 ? 1 : 0, color:1, quiet, face:-1});
    prize.draw(c);
  }

  // ---------- Start ----------
  rows.addEventListener('click', event => {const b = event.target.closest('[data-chip]'); if (b && clear()) press(Number(b.dataset.chip));}, {signal:st.signal});
  go.addEventListener('click', () => {if (clear()) wind();}, {signal:st.signal});
  function autoPlay() {
    if (st.dead || !st.auto) return; if (phase !== 'choose') {if (phase !== 'done' && phase !== 'over') st.later(.3, autoPlay); return;}
    given = {}; showSum(); q.parts.forEach((p, n) => st.later(.7 + n * .7, () => {given[p] = q.answer[p]; sound.place(); hop = .6; showSum(); sync();})); st.later(1.4 + q.parts.length * .7, () => {if (st.auto && phase === 'choose') wind();});
  }
  nextToy(true); st.start(); lay(); st.lamps(0); sync();
  return {
    guide:'Keys: number keys choose parts, Enter winds the toy. Press the same number again to take it back.',
    shown:'',
    show() {st.auto = true; tried.clear(); sync(); st.later(.02, () => api.say('Watch Leo do it. '+tip(q)+' (No crown for this one.)')); autoPlay();},
    key(event) {if (!clear()) return false; if (pickKeys(event, host, buttons, press)) return true; if (event.key === 'Enter' && full() && event.target !== go) {wind(); return true;} return false;},
    lock(on) {const opening = st.locked && !on; st.locked = on; sync(); if (opening && phase === 'choose') st.calm(patience(api.option(), q, st.coach.step), st.front);},
    destroy:st.destroy
  };
}
