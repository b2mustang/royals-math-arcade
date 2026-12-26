// Lantern Lanes: a sign gives a rule, and five of the nine lamps fit it. Leo walks the lanes to light them while the
// sentries walk in their sleep. In Calm a sentry only steps when Leo does. In Brisk and Sandstorm they keep their own
// time. Bumping into one sends Leo back to the gate, and that never costs the crown.
import {LANES, LAMPS, SPEEDS, makeLane, next, open, xy, spot, caught, way, wrong, praise, spoken} from './lanes-engine.mjs';
import {clamp, lerp, drawLeo, drawDot, tally, makeCityArt, HOURS} from './city-art.mjs';
import {plan, bakeLanes, drawHouse, drawLamp, drawSentry, drawNext, makeDark, drawSign} from './lanes-art.mjs';
import {prizeKey} from './city-kit.mjs';
import {createScene, ease} from './isles-kit.mjs';

const STRONGER = ['', 'Bigger numbers on the lamps now!', 'Longer lists to check. You can do it!', 'These lamps are getting sneaky. Look closely!', 'Big numbers now. Take your time!', 'The trickiest lamps in the city!'];
const BUMP = ['Bonk! “Mmf… five more minutes,” mumbles the sentry, and walks you back to the gate.', 'Oops! The sentry hums a lullaby and leads you back to the gate.', 'Bump! Still snoring, the sentry steers you back to the gate.'];

export function mountLanes(host, level, api) {
  const {index, rng:r} = level, sound = api.sound, last = index === LANES.length - 1, pace = () => SPEEDS[api.option()] || 0, dark = makeDark();
  let lane = null, P = null, baked = null, buttons = [], phase = 'walk', count = 0, slips = 0, bumps = 0, t = 0, p = 0, path = [], goal = null, moving = false, ahead = 0, safe = 0, dawn = 0, me = {at:0, x:0, y:0, face:1};
  const st = createScene(host, api, {
    key:'kh-royals-sleeping-city-lanes-v1', parts:LAMPS, part:'lamps', meter:'Glow', stronger:STRONGER, eased:'Easier numbers on the lamps now.', picks:'Lamps', carry:true,
    size(W, wide) {const H = wide ? Math.round(clamp(W * .56, 400, 545)) : Math.round((W - 8) / 6 * 5 + 56), k = wide ? clamp(W / 900, .74, 1.08) : .8; return {H, k, s:k};},
    art:() => makeCityArt(HOURS[index], st.k, .5), step, draw, idle:() => false, storm() {}, hoot() {}, resized() {if (lane) lay();}
  });
  const {$} = st, prize = prizeKey(st, sound, 'gold');
  function lay() {
    P = plan(st); baked = bakeLanes(P, lane, st.dpr);
    buttons.forEach((b, i) => {const m = P.mid(...xy(lane.lamps[i].place)); b.style.width = b.style.height = P.T+'px'; b.style.transform = 'translate('+m.x+'px,'+m.y+'px) translate(-50%,-50%)'; const text = lane.lamps[i].text, size = Math.min(P.T * .36, P.T * 1.95 / Math.max(3, text.length)); b.firstElementChild.style.fontSize = size.toFixed(1)+'px';});
  }
  const lampAt = i => lane.lamps.findIndex(l => l.place === i), live = () => pace() > 0, clear = () => phase === 'walk' && !st.locked && !st.auto;
  function sync() {
    const free = clear(); buttons.forEach((b, i) => {const l = lane.lamps[i]; b.disabled = !free || l.lit || l.out; b.classList.toggle('lit', Boolean(l.lit)); b.classList.toggle('tried', Boolean(l.out)); b.setAttribute('aria-label', spoken(l.text)+(l.lit ? ', lit' : l.out ? ', does not fit' : ''));});
  }

  // ---------- Walking ----------
  // One step to the next square, or a wait if it is the same one. In Calm this moves the sentries too.
  function stepTo(to) {
    const from = me.at, a = xy(from), b = xy(to), hit = !live() && caught(lane, from, to, t); moving = true; ahead = to; if (b[0] !== a[0]) me.face = b[0] < a[0] ? -1 : 1; if (to !== from) sound.tick();
    st.run(hit ? .16 : .23, u => {if (phase === 'bump') return; const v = hit ? u * .5 : u; me.x = lerp(a[0], b[0], v); me.y = lerp(a[1], b[1], v); if (!live()) p = v;}, () => {
      if (phase === 'bump') return; if (hit) {bump(); return;} me.at = to; me.x = b[0]; me.y = b[1]; moving = false; if (!live()) {t++; p = 0;} go();
    });
  }
  function go() {
    if (moving || phase !== 'walk') return; if (path.length) {stepTo(path.shift()); return;}
    if (goal !== null) {const i = goal; goal = null; if (lane.lamps[i].place === me.at) light(i);}
  }
  function walkTo(place, lamp = null) {
    if (!open(lane, place)) return false; api.touch(); goal = lamp;
    // Mid-step, the walk carries on from the square ahead.
    const from = moving ? ahead : me.at, clock = live() ? null : moving ? t + 1 : t; path = way(lane, from, place, clock) || way(lane, from, place) || []; if (!moving && place === me.at && lamp === null && !live()) path = [me.at]; go(); return true;
  }
  function bump() {
    phase = 'bump'; path = []; goal = null; moving = false; bumps++; api.touch(); const from = {x:me.x, y:me.y}, home = xy(lane.start); sound.play('land'); sound.clunk(); st.shake = st.reduced ? 0 : .7; st.pose('hurt', .7); const m = P.mid(me.x, me.y); st.sparkle(m.x, m.y - P.T * .3, 9, {speed:90, colors:['#fff', '#cbbcff'], q:4});
    if (!live()) {t++; p = 0;} api.say(BUMP[(bumps - 1) % 3]); sync();
    st.run(.8, u => {const v = ease(u); me.x = lerp(from.x, home[0], v); me.y = lerp(from.y, home[1], v) - Math.sin(Math.PI * u) * .8;}, () => {me = {...me, at:lane.start, x:home[0], y:home[1], face:1}; phase = 'walk'; safe = st.now + .5; sync(); if (st.auto) st.later(.3, autoPlay);}, .35);
  }

  // ---------- Lighting ----------
  function light(i) {
    const l = lane.lamps[i]; if (phase !== 'walk' || l.lit || l.out) return; const m = P.mid(...xy(l.place)); api.touch(); st.pose('throw', .6);
    if (!l.fits) {l.out = true; slips++; st.slip(); sound.tone(300, .3, 'sawtooth', .03, 90); st.drops(m.x, m.y - P.T * .2, 9, '#a9a4bd', {wide:16, up:110, g:-40}); st.pose('hurt', .6); api.miss('Fzzt! '+wrong(lane, l), lane.rule.hint); sync(); return;}
    l.lit = .01; count++; st.lamps(count); st.run(.5, u => {l.lit = Math.max(.01, u);}); sound.yes(); sound.spark(); st.sparkle(m.x, m.y - P.T * .2, 16, {speed:120, colors:['#ffd56a', '#fff']}); st.cheer = .6; st.pose('cheer', .8); api.fresh(); sync(); showRule();
    api.say(praise(lane, l)+' '+(count === LAMPS ? 'Every lamp is lit!' : count === LAMPS - 1 ? 'One more to go!' : LAMPS - count+' to go.'), 'right'); if (count === LAMPS) wake(); else st.auto = false, sync();
  }
  function wake() {
    phase = 'done'; const helped = st.auto; st.auto = false; sync(); st.run(1.6, u => {dawn = ease(u);}); sound.play('owl', {volume:.4}); st.pass(slips === 0 && !helped); st.pass(slips === 0 && !helped); st.finish(index === 0, api.tries() === 0 && !api.showed()); st.cheer = 1; $('.wp-sum').classList.add('done');
    const win = () => api.win({stat:api.tries(), label:'Wrong lamps', note:'Not one wrong lamp.', again:'Can you light all five with no wrong lamps?', title:last ? 'The lanes are awake!' : undefined, praise:last ? 'You found the gold winding key!' : 'Good morning! The sentries are awake, and very embarrassed.', delay:last ? 1500 : 1600});
    if (!last) {win(); return;} const m = P.mid(...xy(me.at)); api.say('The sentries have been guarding something…'); prize.rise({x:P.x + P.T * 3, y:P.y + P.T * 2}, {x:clamp(m.x, 60, st.W - 60), y:Math.max(76, m.y - P.T * 1.35)}, win);
  }
  const lead = () => (lane.kind === 'between' ? 'numbers ' : '')+lane.rule.sign;
  function showRule() {$('.wp-sum').innerHTML = '<small>Light the</small><span class="sl-rule'+(lead().length > 24 ? ' long' : '')+'">'+lead().replace(/\d+/g, '<b>$&</b>')+'</span>';}

  // ---------- Every frame ----------
  const sentry = b => {const a = xy(spot(b, t)), z = xy(spot(b, t + 1)), e = live() ? ease(clamp((p - .3) / .7)) : p; return {x:lerp(a[0], z[0], e), y:lerp(a[1], z[1], e), dx:z[0] - a[0], dy:z[1] - a[1], moving:live() ? p > .3 : p > 0};};
  function step(dt) {
    if (!lane || phase === 'done' || !live() || st.locked || st.auto && phase === 'bump' || document.querySelector('dialog[open]')) return; p += dt / pace(); while (p >= 1) {p -= 1; t++;}
    if (phase === 'walk' && st.now > safe && !st.auto && me.at !== lane.start && lane.beats.some(b => {const s = sentry(b); return Math.hypot(s.x - me.x, s.y - me.y) < .52;})) bump();
  }
  function draw(c) {
    if (!lane || !P) return; const {k, now} = st, quiet = st.reduced, T = P.T, pose = st.ship(); c.drawImage(baked, 0, 0, st.W, st.H);
    const things = lane.houses.map(i => ({y:xy(i)[1] + .1, go:() => drawHouse(c, P, i, dawn)}));
    lane.lamps.forEach((l, i) => things.push({y:xy(l.place)[1] - .2, go:() => drawLamp(c, P, l.place, {lit:l.lit || 0, out:l.out, hot:!buttons[i].disabled && (buttons[i].matches(':hover,:focus-visible') || l.place === me.at), t:now, quiet})}));
    lane.beats.forEach(b => {const s = sentry(b), m = P.mid(s.x, s.y); things.push({y:s.y + .22, go() {if (phase !== 'done') drawNext(c, m.x, m.y + T * .1, s.dx, s.dy, T * .24); drawSentry(c, m.x, m.y + T * .32, T * .92, now, {face:s.dx < 0 ? -1 : 1, awake:phase === 'done' ? 1 : 0, quiet, walk:s.moving});}});});
    const m = P.mid(me.x, me.y); things.push({y:me.y + .26, go:() => drawLeo(c, m.x, m.y + T * .36, T * 1.12, {t:now, quiet, face:me.face, run:moving, cheer:st.cheer, move:pose.move, moveK:pose.moveK})});
    things.sort((a, b) => a.y - b.y).forEach(q => q.go());
    const lights = [{x:m.x, y:m.y, q:T * 1.5}, ...lane.lamps.filter(l => l.lit).map(l => {const q = P.mid(...xy(l.place)); return {x:q.x, y:q.y, q:T * 2 * l.lit};}), ...lane.lamps.filter(l => !l.lit).map(l => {const q = P.mid(...xy(l.place)); return {x:q.x, y:q.y, q:T * .7};})]; if (P.wide) lights.push({x:P.x / 2 - 6, y:st.H * .4, q:T * 2.2}, {x:P.x / 2, y:st.H * .84, q:T * 1.3});
    dark(c, P, lights, .56 * (1 - dawn));
    if (P.wide) {drawSign(c, P.x / 2 - 4 * k, st.H * .4, Math.min(P.x - 30 * k, 180 * k), k, lead(), now, quiet); const x = P.x / 2, y = st.H - 22 * k, hop = st.cheer > 0 && !quiet ? Math.abs(Math.sin(now * 8)) * 7 * k : 0; drawDot(c, st.cheer > 0 ? 'cheer' : 'stand', x - 24 * k, y - hop, 66 * k, {t:now, quiet, lift:hop, face:1}); tally(c, x + 34 * k, y - 28 * k - hop, 50 * k, now, false, {quiet, fly:true, happy:st.cheer > 0});}
    prize.draw(c);
  }

  // ---------- Start ----------
  lane = makeLane(r, index, st.coach.step); lane.lamps.sort((a, b) => a.place - b.place); const [sx, sy] = xy(lane.start); me = {at:lane.start, x:sx, y:sy, face:1};
  st.box.innerHTML = lane.lamps.map(l => '<button type="button" class="wp-pick sl-lamp"><span>'+l.text+'</span></button>').join(''); buttons = [...st.box.children];
  st.scene.addEventListener('click', event => {
    if (!clear()) return; const b = buttons.indexOf(event.target.closest('.sl-lamp')); if (b >= 0) {walkTo(lane.lamps[b].place, b); return;}
    const box = st.scene.getBoundingClientRect(), i = P.cell(event.clientX - box.left, event.clientY - box.top); if (i >= 0) {const l = lampAt(i); walkTo(i, l >= 0 && !lane.lamps[l].lit && !lane.lamps[l].out ? l : null);}
  }, {signal:st.signal});
  st.scene.classList.add('sl-scene'); showRule(); st.start(); lay(); st.lamps(0); sync();
  // Show me lights one lamp, then hands the lanes back. Nobody is in the way while Leo shows how.
  function autoPlay() {
    if (st.dead || !st.auto) return; if (phase === 'bump' || moving) {st.later(.3, autoPlay); return;}
    const list = lane.lamps.map((l, i) => ({l, i, d:(way(lane, me.at, l.place, live() ? null : t) || {length:99}).length})).filter(q => q.l.fits && !q.l.lit).sort((a, b) => a.d - b.d)[0]; if (!list) return;
    goal = list.i; path = way(lane, me.at, list.l.place, live() ? null : t) || way(lane, me.at, list.l.place) || []; go();
  }
  return {
    guide:'Keys: arrows walk, Enter lights a lamp, Space waits. Or click a lamp to walk there.',
    shown:'',
    show() {path = []; goal = null; st.auto = true; sync(); st.later(.02, () => api.say('Watch Leo light one. '+lane.rule.hint+' (No crown for this lane.)')); st.later(.9, autoPlay);},
    key(event) {
      if (!clear()) return false; const d = {ArrowUp:0, ArrowRight:1, ArrowDown:2, ArrowLeft:3}[event.key];
      if (d !== undefined) {goal = null; const to = next(lane, moving ? ahead : me.at, d); if (moving) {if (to >= 0) path = [to];} else {path = []; if (d === 1 || d === 3) me.face = d === 1 ? 1 : -1; if (to >= 0) {api.touch(); stepTo(to);} else sound.click();} return true;}
      if (event.key === ' ') {if (event.target.closest?.('.sl-lamp')) return false; if (!moving && !live()) stepTo(me.at); return true;}
      if (event.key === 'Enter' && !event.target.closest?.('button')) {const i = lampAt(me.at); if (i >= 0 && !moving) light(i); return true;}
      return false;
    },
    lock(on) {st.locked = on; if (on) {path = []; goal = null;} sync();},
    destroy:st.destroy
  };
}
