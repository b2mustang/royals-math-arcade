// The Scarab Falls: scarabs march down a fountain with numbers on their shells, and the machine at the bottom needs one
// of them for its equation. Spray the wrong ones back up. In Calm they wait on the last step. In Brisk and Sandstorm
// they keep coming, and a wrong one can get in.
import {CHANNELS, WAVES, HOLE, makeWave, right, wrong, tip, solved, filled, march, fmt, spoken, shuffle} from './falls-engine.mjs';
import {HOURS, clamp, lerp, drawParty, townsfolk, glow, makeCityArt} from './city-art.mjs';
import {prizeKey} from './city-kit.mjs';
import {plan, bakeFalls, drawChannels, drawTrough, drawScarab, drawCannon, drawJet} from './falls-art.mjs';
import {createScene, pickKeys, ease} from './isles-kit.mjs';

const STRONGER = ['', 'Bigger numbers on the shells now!', 'The scarabs are getting clever. So are you!', 'Hundreds and tens! Keep that cannon ready.', 'Tricky numbers coming down. Steady, Leo!', 'The toughest scarabs in the city!'];

export function mountFalls(host, level, api) {
  const channel = level.channel, sound = api.sound, r = level.rng, last = channel === CHANNELS.at(-1), lit = level.index > 2;
  let wave = null, waves = [], index = 0, bugs = [], buttons = [], phase = 'enter', slips = 0, jet = null, aim = -1.2, pump = 0, spin = 0, power = level.index / 5, mouths = [], P = null, baked = null;
  const st = createScene(host, api, {
    key:'kh-royals-sleeping-city-falls-v1', parts:WAVES, part:'waves', meter:'Flow', stronger:STRONGER, eased:'The water runs slower. A little less to think about.', picks:'Scarabs',
    size(W, wide) {const H = wide ? Math.round(clamp(W * .55, 400, 545)) : Math.round(clamp(innerHeight * .55, 392, 480)), k = wide ? clamp(W / 900, .74, 1.08) : .8; return {H, k, s:k};},
    art:() => makeCityArt(HOURS[level.index], st.k, st.dpr), step, draw, idle:() => false, storm() {}, hoot() {}, resized() {lay();}
  });
  const {$} = st, prize = prizeKey(st, sound, 'teal');
  const lay = () => {if (!wave || !st.W) return; P = plan(st, wave.items.length); baked = bakeFalls(st.art, P, st.dpr, lit); place();};
  const size = () => clamp(P.w * .4, 23, 38 * st.k), cannon = () => ({x:st.W * (st.wide ? .5 : .56), y:P.floor, s:(st.wide ? 1.15 : .92) * st.k});
  const posOf = b => ({x:P.x(b.lane), y:lerp(P.top + 4 * st.k, P.lip, b.at) + (b.dive || 0) * 52 * st.k - (b.fly || 0) * (P.lip - P.top + 130 * st.k)});

  // ---------- Waves ----------
  function sum(done) {
    const words = wave.words.map(w => w.replace(HOLE, () => '\u0000')).join(' ').replace(/\( /g, '(').replace(/ \)/g, ')'), inside = bugs.filter(b => b.state === 'in').map(b => b.v); let n = 0;
    $('.wp-sum').innerHTML = words.replace(/\u0000/g, () => {const v = done ? wave.answer[n] : inside[n]; n++; return v === undefined ? '<i class="wp-slot"></i>' : '<b>'+(v < 0 ? '('+fmt(v)+')' : fmt(v))+'</b>';})+(wave.clue ? '<small class="sf-clue">'+wave.clue.join(' ')+'</small>' : '');
    $('.wp-sum').classList.toggle('done', Boolean(done));
  }
  const ask = () => (wave.need > 1 ? 'Which <b>two</b> scarabs fill the gaps'+(wave.clue ? ', '+wave.clue.join(' ') : '')+'? ' : '')+(wave.need > 1 ? 'Spray the other three!' : 'Which scarab fills the gap in <b>'+wave.text+'</b>? Spray the rest!')+(api.tries() >= 2 && !st.auto ? ' '+tip(wave) : '');
  function nextWave(first) {
    wave = makeWave(r, channel, st.coach.step, waves); waves.push(wave); slips = 0; mouths = wave.items.map(() => 0); jet = null; api.fresh?.();
    const order = shuffle(r, wave.items.map((_, i) => i)), time = march(api.option(), wave, st.coach.step);
    bugs = wave.items.map((v, i) => ({v, i, lane:i, color:(i + index) % 4, state:'walk', at:-.22 - order.indexOf(i) * (time ? .2 : .1), speed:time ? 1 / time : .55, stop:time ? 0 : .8 + (i % 2) * .06, spin:0}));
    st.box.innerHTML = bugs.map((b, i) => '<button type="button" class="wp-pick sf-bug'+(fmt(b.v).length > 3 ? ' long' : '')+'" data-key="'+(i + 1)+'">'+fmt(b.v)+'</button>').join(''); buttons = [...st.box.children];
    phase = 'play'; lay(); st.lamps(index); sum(); sync(); if (!first) api.say(ask());
  }
  function sync() {
    const free = phase === 'play' && !st.locked && !st.auto, at = buttons.indexOf(document.activeElement);
    buttons.forEach((b, i) => {const q = bugs[i], on = free && q.state === 'walk' && q.at > .02; b.disabled = !on; b.style.opacity = q.state === 'walk' && q.at > .02 ? 1 : 0; b.setAttribute('aria-label', 'Spray '+spoken(fmt(q.v)));});
    if (free && at >= 0 && buttons[at].disabled) buttons.find(b => !b.disabled)?.focus({preventScroll:true});
  }
  function place() {if (P) buttons.forEach((b, i) => {const p = posOf(bugs[i]); b.style.transform = 'translate('+p.x.toFixed(1)+'px,'+p.y.toFixed(1)+'px) translate(-50%,-50%)';});}

  // ---------- Spraying ----------
  function spray(i, shown = false) {
    const b = bugs[i]; if (phase !== 'play' || b.state !== 'walk' || b.at <= .02) return;
    const good = right(wave, i); api.touch(); b.state = 'hit'; sync(); jet = {b, u:0}; const C = cannon(), to = posOf(b); aim = Math.atan2(to.y - (C.y - 32 * C.s), to.x - C.x - (st.wide ? 58 : 40) * st.k); sound.whoosh(); st.pose('throw', .5);
    st.run(.5, u => {if (jet?.b === b) jet.u = u; pump = Math.sin(u * Math.PI);}, () => {if (jet?.b === b) jet = null;});
    st.later(.16, () => {
      const p = posOf(b); st.drops(p.x, p.y, 16, '#cdf3ff', {wide:40, up:230}); sound.play('land', {volume:.5});
      st.run(.75, u => {b.fly = ease(u); b.spin = u * 9 * (i % 2 ? 1 : -1);}, () => {if (good) {Object.assign(b, {state:'walk', at:-.2, fly:0, spin:0}); sync();} else {b.state = 'gone'; check();}});
      if (good) {slips++; st.slip(); api.miss('Wait, that one fits! '+(wave.need > 1 ? fmt(b.v)+' is part of the pair.' : solved(wave)+'.')+' Here it comes again.', tip(wave)); st.pose('hurt', .6);}
      else {sound.pop(); if (!shown) api.say('Splash! '+wrong(wave, b.v));}
    });
  }
  // Once every wrong scarab is gone, the rest hurry in.
  function check() {if (phase === 'play' && !bugs.some(b => !right(wave, b.i) && ['walk', 'hit'].includes(b.state))) bugs.forEach(b => {if (b.state === 'walk') b.rush = true;});}
  function enter(b) {
    const good = right(wave, b.i); b.state = good ? 'in' : 'spat'; sync();
    st.run(.35, u => {b.dive = u; b.dim = clamp(u * 1.6 - .6);}, () => {b.hide = true;});
    if (good) {st.run(.5, u => {mouths[b.lane] = u;}); sound.place(); st.sparkle(P.x(b.lane), P.base, 14, {speed:130, colors:['#7ff5e6', '#fff']}); sum(); if (bugs.filter(q => q.state === 'in').length === wave.need) complete(); return;}
    slips++; st.slip(); st.shake = st.reduced ? 0 : .6; sound.clunk(); st.pose('hurt', .6); api.miss('Clank! '+wrong(wave, b.v), tip(wave));
    st.later(.6, () => {b.state = 'gone'; check();});
  }
  function complete() {
    phase = 'done'; sync(); index++; st.lamps(index); sum(true); sound.yes(); st.cheer = 1; st.pose('cheer', 1.1); st.pass(slips === 0 && !st.auto); st.auto = false;
    st.run(1.4, u => {spin += .16 * (1 - u); power = Math.max(power, lerp(level.index / 5, (level.index + 1) / 5, (index - 1 + u) / WAVES));});
    bugs.forEach(b => {if (b.state === 'walk') st.run(.5, u => {b.fly = ease(u);}, () => {b.state = 'gone';});});
    api.say(solved(wave)+'! '+['The machine is turning.', 'Clickety-clack!', 'The water runs faster.', 'Down the hatch!', 'Perfect fit!'][index - 1], 'right');
    st.later(1.9, () => index >= WAVES ? finish() : nextWave());
  }
  function finish() {
    phase = 'over'; st.finish(level.index === 0, api.tries() === 0 && !api.showed());
    const win = () => api.win({stat:api.tries(), label:'Wrong sprays', note:'Not one wrong spray.', again:'Can you get through with no wrong sprays?', title:last ? 'The falls are awake!' : undefined, praise:last ? 'You found the teal winding key!' : 'The water is running. On to the next channel!', delay:last ? 1500 : 700});
    if (!last) {win(); return;}
    // The machine gives up its winding key.
    const C = cannon(), from = {x:st.W * .5, y:P.base}, to = {x:C.x - (st.wide ? 150 : 96) * st.k, y:P.floor - (st.wide ? 138 : 112) * st.k}; api.say('The machine is opening…');
    prize.rise(from, to, win, () => {power = 1; spin += .1;});
  }

  // ---------- Every frame ----------
  function step(dt) {
    if (phase === 'play' && !st.locked && !document.querySelector('dialog[open]')) {
      let moved = false;
      for (const b of bugs) if (b.state === 'walk') {
        const before = b.at; if (st.auto && !b.rush) {if (b.at < .8) b.at = Math.min(.8, b.at + dt * .6);} else b.at = b.rush ? b.at + dt * 1.1 : b.stop ? Math.min(b.stop, b.at + dt * b.speed) : b.at + dt * b.speed;
        b.moving = b.at !== before; if (before <= .02 && b.at > .02) moved = true;
        if (b.at >= 1.06) enter(b);
      }
      if (moved) sync();
    }
    place();
  }
  function draw(c) {
    if (!P || !baked) return; const {W, H, k, now} = st, quiet = st.reduced, C = cannon(), pose = st.ship(); c.drawImage(baked, 0, 0, W, H);
    drawChannels(c, P, now, quiet, .75 + power * .25); if (power > .2) glow(c, W / 2, P.base, W * .4, '#ffd56a', power * .3);
    for (const b of bugs) if (b.state !== 'gone' && !b.hide && b.at > -.02) {const p = posOf(b); drawScarab(c, p.x, p.y, size(), {t:now + b.i, color:b.color, walk:b.moving && b.state === 'walk', spin:b.spin, dim:b.dim || 0, quiet});}
    drawTrough(c, P, mouths, spin, power);
    const h = (st.wide ? 104 : 84) * k; if (st.wide) for (const [i, u] of [[0, .06], [1, .125], [2, .9], [3, .955]].entries()) townsfolk(c, W * u[1], P.floor - (i % 2) * 7 * k, 54 * k, now, {awake:power > .2 + i * .19 ? 1 : 0, color:i, quiet, face:u[1] > .5 ? -1 : 1});
    drawParty(c, C.x - (st.wide ? 62 : 50) * k, P.floor, h, {t:now, quiet, cheer:st.cheer, move:pose.move, moveK:pose.moveK, wide:st.wide ? 1.15 : .95}); const nozzle = drawCannon(c, C.x + (st.wide ? 58 : 40) * k, C.y, C.s, aim, pump);
    if (jet) {const p = posOf(jet.b); jet.to ||= p; drawJet(c, nozzle, jet.to, k, jet.u, now);}
    prize.draw(c);
  }

  // ---------- Start ----------
  st.box.addEventListener('click', event => {const i = buttons.indexOf(event.target.closest('.sf-bug')); if (i >= 0 && !st.auto) spray(i);}, {signal:st.signal});
  st.scene.classList.add('sf-scene'); nextWave(true); st.start(); lay(); sync();
  return {
    guide:'Keys: number keys spray a scarab. Arrow keys choose one, and Enter sprays it.',
    shown:'',
    show() {
      st.auto = true; sync(); st.later(.02, () => api.say('Watch Leo work it out. '+tip(wave)+' (No crown for this one.)'));
      const next = () => {if (st.dead || phase !== 'play') return; const b = bugs.find(q => q.state === 'walk' && !right(wave, q.i)); if (!b) {check(); return;} if (b.at < .25) {st.later(.2, next); return;} spray(b.i, true); st.later(1.1, next);};
      st.later(st.reduced ? .6 : 1.6, next);
    },
    key(event) {if (st.locked || st.auto || phase !== 'play') return false; return pickKeys(event, host, buttons, i => spray(i));},
    lock(on) {st.locked = on; sync();},
    destroy:st.destroy
  };
}
