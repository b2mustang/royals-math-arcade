// Serpent Bay: aim the pumpkin catapult along a number line that floats on the sea, and let go. The serpent stays under
// the water until the pumpkin lands, then comes up at the real answer. Near enough, and it's lunch.
import {THROWS, FED, COVES, makeShot, judge, patience, answer, near, tip, fed as fedWords, missed, between} from './serpent-engine.mjs';
import {SHIP, FLAMES, clamp, lerp, drawSky, drawShip, drawFlame} from './isles-art.mjs';
import {HIDES, makeBayArt, drawSea, drawBeach, drawLine, drawReach, drawAim, drawGap, drawPumpkin, drawCatapult, drawCrew, drawBoard, drawSerpent, cup, mouth} from './bay-art.mjs';
import {createScene, ease, out} from './isles-kit.mjs';

const STRONGER = ['', 'Bigger numbers! The serpents are a little smaller too.', 'Fewer hints on the shore now. Round and throw!', 'Only a few numbers left on the line.',
  'Tricky numbers and small serpents. Steady aim!', 'The wildest water in the isles!'];

export function mountBay(host, level, api) {
  const cove = level.cove, sound = api.sound, r = level.rng, last = cove === COVES.at(-1);
  let shot = null, shots = [], index = 0, eaten = [], phase = 'aim', aim = 0, aimed = false, drag = null, arm = 0, pumpkin = null, serpent = null, gap = null, reach = 0, flame = '', flying = null, glow = level.index / 5;
  const st = createScene(host, api, {
    key:'kh-royals-cloud-isles-bay-v1', parts:THROWS, part:'throws', meter:'Tide', stronger:STRONGER, eased:'The tide is calmer now. A little less to think about.', picks:'Aim',
    log:'<p class="wp-sum" aria-live="polite"></p><button type="button" class="button gold sb-go">Throw</button>',
    size(W, wide) {
      const H = wide ? Math.round(clamp(W * .54, 390, 540)) : Math.round(clamp(innerHeight * .54, 384, 470)), k = wide ? clamp(W / 900, .72, 1.08) : .78;
      return {H, k, s:(wide ? .5 : .42) * k};
    },
    art:() => makeBayArt(cove.sky, st.k, st.dpr), step, draw, idle:() => phase === 'aim', storm:stormHits, stormAt:() => layout().base.x,
    hoot() {api.say('Hoot! The storm is getting close. Aim and throw!');}, resized:place
  });
  const {$} = st, go = $('.sb-go');
  st.box.innerHTML = '<div class="sb-aim" role="slider" tabindex="0" aria-label="Aim along the shore" aria-valuemin="0" aria-valuemax="100"></div>';
  st.box.classList.add('sb-box'); st.scene.classList.add('sb-scene'); $('.wp-log').classList.add('sb-log');
  const knob = st.box.firstElementChild;

  const layout = () => {
    const {W, H, k, wide} = st, x0 = wide ? 52 * k : 27, x1 = W - (wide ? 58 * k : 31), y = H * (wide ? .53 : .56), beach = H * (wide ? .725 : .755), s = wide ? .98 * k : .8 * k;
    return {x0, x1, y, beach, horizon:H * .3, arc:H * (wide ? .3 : .26), base:{x:wide ? W * .24 : W * .3, y:H - (wide ? 30 : 23) * k, s}, at:n => x0 + (x1 - x0) * n / shot.span, value:x => clamp((x - x0) / (x1 - x0)) * shot.span};
  };
  const size = () => clamp((layout().x1 - layout().x0) * shot.reach / shot.span * .62, (st.wide ? 27 : 32) * st.k, 44 * st.k);

  // ---------- Rounds ----------
  function sum(done) {
    const said = answer(shot), exact = !said.startsWith('about ');
    $('.wp-sum').innerHTML = shot.text+' '+(done ? (exact ? '=' : '≈')+' <b>'+said.replace('about ', '')+'</b>' : '≈ <i class="wp-slot"></i>');
    $('.wp-sum').classList.toggle('done', Boolean(done) && phase === 'fed');
  }
  function lamps() {st.lamps(index); $('.wp-lamps').querySelectorAll('i').forEach((e, i) => e.classList.toggle('miss', eaten[i] === false)); $('.wp-lamps').setAttribute('aria-label', eaten.filter(Boolean).length+' serpents fed in '+index+' of '+THROWS+' throws');}
  const ask = () => shot.name+' is hungry! Where on the shore is <b>'+shot.text+'</b>?'+(api.tries() >= 2 && !st.auto ? ' '+tip(shot) : '');
  function nextShot() {
    shot = makeShot(r, cove, index, st.coach.step, shots); shots.push(shot);
    serpent = null; gap = null; reach = 0; pumpkin = null; aimed = false; aim = 0; phase = 'aim';
    st.calm(patience(api.option(), shot, st.coach.step), st.front);
    sum(); lamps(); place(); sync();
  }
  function sync() {
    const open = phase === 'aim' && !st.locked && !st.auto;
    go.textContent = phase === 'missed' ? 'Next pumpkin' : 'Throw'; go.disabled = phase === 'missed' ? st.locked : !open || !aimed;
    knob.setAttribute('aria-disabled', String(!open)); knob.tabIndex = open ? 0 : -1;
  }
  function place() {
    if (!shot || !st.W) return;
    const L = layout(); knob.style.transform = 'translate('+L.at(aim).toFixed(1)+'px,'+L.y.toFixed(1)+'px) translate(-50%,-50%)';
    knob.setAttribute('aria-valuenow', String(Math.round(aim / shot.span * 100))); knob.setAttribute('aria-valuetext', between(shot, aim));
  }
  function point(n) {if (phase !== 'aim') return; aim = clamp(n, 0, shot.span); aimed = true; api.touch(); place(); sync();}

  // ---------- Throwing ----------
  function launch() {
    if (phase !== 'aim') return;
    const L = layout(), at = aim, verdict = judge(shot, at), x = L.at(at), home = L.at(shot.value), q = size(), face = home > st.W / 2 ? -1 : 1, B = L.base;
    phase = 'fly'; sync(); api.touch(); st.pose('throw', .75); sound.whoosh();
    st.run(.2, u => {arm = ease(u);}, () => {
      const from = cup(B.x, B.y, B.s, 1), catches = verdict !== 'miss', goal = catches ? mouth(home, L.y, q, face) : {x, y:L.y}, top = Math.min(from.y, L.y) - L.arc, small = (st.wide ? 14 : 13) * st.k;
      sound.tone(420, .7, 'sine', .035, 900);
      if (catches) st.run(.42, u => {serpent = {x:home, q, face, rise:out(u), jaw:out(u), mood:'open', full:0};}, null, st.reduced ? .2 : .62);
      st.run(1.05, u => {pumpkin = {x:lerp(from.x, goal.x, u), y:(1 - u) ** 2 * from.y + 2 * u * (1 - u) * top + u * u * goal.y, q:lerp(15 * B.s, small, u), spin:u * 7};}, () => {pumpkin = null; catches ? chomp(verdict, at, home, q, face) : splash(at, x, home, q, face);});
      st.run(.5, u => {arm = 1 - ease(u);}, null, .55);
    });
  }
  function chomp(verdict, at, home, q, face) {
    const m = mouth(home, layout().y, q, face), clean = !st.auto;
    phase = 'fed'; eaten[index] = true; index++; serpent = {x:home, q, face, rise:1, jaw:1, mood:'happy', full:0};
    sound.yes(); if (verdict === 'big') sound.play('coin', {delay:.25, volume:.7}); st.cheer = 1; st.pose('cheer', 1.1);
    st.drops(m.x, m.y, verdict === 'big' ? 22 : 12, '#ff9a34', {wide:14, up:190}); st.sparkle(m.x, m.y, verdict === 'big' ? 26 : 14, {speed:verdict === 'big' ? 190 : 130});
    st.run(.16, u => {serpent.jaw = 1 - u; serpent.full = u;}, () => {st.run(.9, u => {serpent.full = 1 - u; serpent.jaw = Math.abs(Math.sin(u * 13)) * .22 * (1 - u);});});
    st.run(.3, u => {reach = u;}); sum(true);
    api.say(fedWords(shot, at)+' '+shot.name+(verdict === 'big' ? ' swallows it whole!' : ' says thank you!'), 'right');
    glow = Math.max(glow, (level.index + index / THROWS) / 5); lamps(); st.pass(clean); st.auto = false; sync();
    st.later(2, () => st.run(.5, u => {serpent.rise = 1 - ease(u); reach = 1 - u;}, onward));
  }
  function splash(at, x, home, q, face) {
    const L = layout(), k = st.k;
    phase = 'splash'; eaten[index] = false; index++; st.slip(); st.auto = false;
    st.drops(x, L.y, 26, '#e2f7ff', {wide:26, up:300}); sound.play('land'); sound.tone(200, .3, 'sine', .05, 90); st.pose('hurt', .7);
    st.run(.5, u => {serpent = {x:home, q, face:x > home ? 1 : -1, rise:out(u), jaw:0, mood:'sad', full:0}; reach = u;}, () => {
      const text = near(shot, Math.abs(at - shot.value))+' too '+(at > shot.value ? 'high' : 'low');
      st.run(.4, u => {gap = {from:x, to:lerp(x, home, u), text, alpha:u};}, () => {phase = 'missed'; sync(); go.focus({preventScroll:true});});
      sum(true); lamps(); api.miss(missed(shot, at)+' '+shot.name+' is still hungry.', tip(shot));
    }, .45);
  }
  function stormHits() {api.say('The storm let the pumpkin go!'); st.strike(layout().base.x, layout().base.y - 50 * st.k); st.limit = 0; launch();}
  function onward() {
    if (index >= THROWS) {finish(); return;}
    const from = st.front; st.run(.5, u => {st.front = from * (1 - u);}); st.front = 0;
    nextShot(); st.front = 0; api.say(ask()); if (document.activeElement === go || document.activeElement === document.body) knob.focus({preventScroll:true});
  }
  function proceed() {if (phase !== 'missed') return; phase = 'leave'; sync(); gap = null; st.run(.35, u => {serpent.rise = 1 - ease(u); reach = 1 - u;}, onward);}

  // ---------- The end of a cove ----------
  function finish() {
    const n = eaten.filter(Boolean).length, crown = n >= FED;
    phase = 'done'; sync(); st.front = 0; st.limit = 0; st.finish(level.index === 0, n === THROWS && !api.showed());
    const win = () => api.win({stat:n+' / '+THROWS, label:'Serpents fed', crown, note:n === THROWS ? 'Every serpent is full!' : 'Four full serpents!', again:'Can you feed four of the five?',
      title:last ? 'The blue flame!' : undefined, praise:last ? 'The blue flame of Serpent Bay is safe in the lantern!' : 'The serpents wave you on to the next cove.', delay:last ? 1500 : 700});
    if (!last) {win(); return;}
    // The oldest serpent brings the flame up from the bottom of the sea.
    const L = layout(), x = st.W * (st.wide ? .46 : .4), q = 42 * st.k, up = mouth(x, L.y, q, 1), at = shipAt(), lx = at.x + SHIP.lantern.x * st.s, ly = at.y + SHIP.lantern.y * st.s;
    api.say('Old Barnacle is bringing something up from the deep…'); sum(true);
    st.run(.9, u => {serpent = {x, q, face:1, rise:out(u), jaw:.75, mood:'open', full:0, hide:HIDES[4]}; flying = {x:up.x + 8 * st.k, y:up.y + (1 - out(u)) * q * 4, q:19 * st.k};}, () => {
      st.run(st.reduced ? 1 : 1.8, u => {flying = {x:lerp(up.x + 8 * st.k, lx, ease(u)), y:lerp(up.y, ly, ease(u)) - Math.sin(Math.PI * u) * 40 * st.k, q:lerp(19, 9, u) * st.k}; serpent.jaw = .75 * (1 - Math.min(1, u * 3)); if (u > .3) serpent.mood = 'happy';}, () => {
        flying = null; flame = 'blue'; glow = 1; sound.play('treasure'); st.cheer = 1; st.pose('cheer', 1.2); st.sparkle(lx, ly, 24, {speed:180, colors:[FLAMES.blue[1], FLAMES.blue[2]], q:7}); win();
      }, .5);
    }, .3);
  }

  // ---------- Every frame ----------
  const shipAt = () => ({x:st.W * (st.wide ? .8 : .76), y:st.H * (st.wide ? .185 : .235)});
  function step() {}
  function draw(c) {
    const {W, H, k, art} = st, L = layout(), v = {W, H, k, wide:st.wide, t:st.now, quiet:st.reduced, flash:0, y0:L.horizon + 260 * k, scroll:st.reduced ? 0 : st.now * 4 * k}, near1 = st.limit ? st.front / st.limit : 0, ship = shipAt();
    drawSky(c, {...art, isles:art.isles.map((i, n) => ({...i, img:art.far[n % 2], kind:''}))}, {...v, y0:H + 60 * k});
    drawSea(c, art, v, L);
    drawShip(c, art, ship.x, ship.y + (st.reduced ? 0 : Math.sin(st.now * 1.6) * 4 * k), st.s, {t:st.now, quiet:st.reduced, glow, flame, crew:false, cheer:0});
    if (serpent) drawSerpent(c, serpent.x, L.y + 3 * k, serpent.q, {...serpent, hide:serpent.hide || HIDES[(eaten.length - 1 + (phase === 'fly' ? 1 : 0)) % HIDES.length], t:st.now, quiet:st.reduced});
    drawLine(c, v, L, shot);
    if (reach > 0 && shot) drawReach(c, v, L, shot, reach, eaten[index - 1]);
    if (phase === 'aim') drawAim(c, v, L, L.at(aim), cup(L.base.x, L.base.y, L.base.s, .5), aimed, knob.matches(':hover,:focus-visible') || drag);
    if (gap) drawGap(c, v, L, gap.from, gap.to, gap.text, gap.alpha);
    drawBeach(c, v, L);
    const B = L.base, pull = drag && !st.reduced ? Math.sin(st.now * 30) * .012 : 0;
    for (let i = 0; i < THROWS - 1 - index + (phase === 'aim' ? 0 : phase === 'fly' ? 0 : 1); i++) drawPumpkin(c, W * (st.wide ? .52 : .6) + (i - 1.5) * 25 * k, H - (i % 2 ? 11 : 18) * k, 11 * k, i * .4);
    const pose = st.ship();
    drawCrew(c, B.x, B.y, B.s, {t:st.now, quiet:st.reduced, cheer:st.cheer, sad:phase === 'splash' || near1 > .72, alarm:near1 > .6, move:pose.move, moveK:pose.moveK});
    drawCatapult(c, B.x, B.y, B.s, clamp(arm + pull, 0, 1), phase === 'aim');
    drawBoard(c, W * (st.wide ? .72 : .73), H - (st.wide ? 66 : 62) * k, st.wide ? 270 * k : W * .48, k, shot.text, st.wide);
    if (pumpkin) drawPumpkin(c, pumpkin.x, pumpkin.y, pumpkin.q, pumpkin.spin);
    if (flying) drawFlame(c, flying.x, flying.y, flying.q, st.now, 'blue');
  }

  // ---------- Start ----------
  const spot = event => event.clientX - st.scene.getBoundingClientRect().left, able = () => phase === 'aim' && !st.locked && !st.auto, on = {signal:st.signal};
  st.scene.addEventListener('pointerdown', event => {if (!able() || event.button) return; drag = {x:spot(event), moved:false}; try {st.scene.setPointerCapture(event.pointerId);} catch {} point(layout().value(drag.x)); sound.tick();}, on);
  st.scene.addEventListener('pointermove', event => {if (!drag || !able()) return; const x = spot(event); if (Math.abs(x - drag.x) > 9) drag.moved = true; point(layout().value(x));}, on);
  st.scene.addEventListener('pointerup', () => {const moved = drag?.moved; drag = null; if (moved && able()) launch();}, on);
  st.scene.addEventListener('pointercancel', () => {drag = null;}, on);
  go.addEventListener('click', () => {if (phase === 'missed') proceed(); else if (able() && aimed) launch();}, on);
  nextShot(); st.start(); lamps(); sync();
  return {
    guide:'Keys: left and right arrows aim, Shift moves faster, Enter throws.',
    shown:'',
    show() {
      st.auto = true; sync(); st.later(.02, () => api.say('Watch Leo round it. '+tip(shot)+' (No crown for this cove.)'));
      const go2 = () => {if (st.dead) return; if (phase === 'missed') {st.auto = false; proceed(); st.auto = true; st.later(1, go2); return;} if (phase !== 'aim') {st.later(.3, go2); return;}
        api.say('Watch Leo round it. '+tip(shot)+' (No crown for this cove.)'); const from = aim; st.run(1.2, u => {aim = lerp(from, shot.guess, ease(u)); place();}, () => st.later(1.2, launch), .6);};
      go2();
    },
    key(event) {
      if (st.locked || st.auto) return false;
      const way = {ArrowLeft:-1, ArrowDown:-1, ArrowRight:1, ArrowUp:1, PageDown:-10, PageUp:10}[event.key];
      if (way && phase === 'aim') {point(aim + way * shot.span * (event.shiftKey ? .1 : .01)); return true;}
      if ((event.key === 'Home' || event.key === 'End') && phase === 'aim') {point(event.key === 'Home' ? 0 : shot.span); return true;}
      if ((event.key === 'Enter' || event.key === ' ') && event.target.tagName !== 'BUTTON') {if (phase === 'missed') proceed(); else if (aimed) launch(); return true;}
      return false;
    },
    lock(on2) {const opening = st.locked && !on2; st.locked = on2; sync(); if (opening && phase === 'aim') st.calm(patience(api.option(), shot, st.coach.step), st.front);},
    destroy:st.destroy
  };
}
