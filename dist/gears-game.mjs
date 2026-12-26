// The Gear Tower: the lamb's lift climbs one floor for every turn of its gear. Pick the gears, or how many times to turn
// the crank, then pull. The teeth really mesh, so a wrong gear takes the lamb to the floor it really leads to. In Brisk
// and Sandstorm, sand pours into the tower while you think.
import {LANDINGS, RIDES, TOP, SPEEDS, makeRide, build, stops, works, ways, floors, fraction, ask, story, wrong, tip, label, patience} from './gears-engine.mjs';
import {HOURS, TAU, clamp, lerp, drawLeo, tally, townsfolk, makeCityArt, drawSandfall} from './city-art.mjs';
import {plan, fitTrain, train, drawTrain, bakeTower, drawLift} from './gears-art.mjs';
import {prizeKey} from './city-kit.mjs';
import {createScene, pickKeys, ease} from './isles-kit.mjs';

const STRONGER = ['', 'Bigger gears now! The tower can take it.', 'Trickier gears. 24 teeth and 16 teeth don’t go evenly!', 'More gears to choose from. Count those teeth!', 'Huge gears now. Steady, Leo!', 'Half floors! These are the hardest gears in the tower.'];
const COG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l1.4 2.7 2.9-.9.4 3 3 .4-.9 2.9L21.5 12l-2.7 1.4.9 2.9-3 .4-.4 3-2.9-.9L12 21.5l-1.4-2.7-2.9.9-.4-3-3-.4.9-2.9L2.5 12l2.7-1.4-.9-2.9 3-.4.4-3 2.9.9z" fill="currentColor"/></svg>';

export function mountGears(host, level, api) {
  const {landing, rng:r, index:stage} = level, sound = api.sound, last = stage === LANDINGS.length - 1;
  let ride = null, rides = [], index = 0, picks = [], tried = new Set(), phase = 'choose', slips = 0, P = null, F = null, baked = null, shape = null, shown = null, buttons = [], turned = 0, at = 0, mood = 'stand', reached = 0, home = false;
  const st = createScene(host, api, {
    key:'kh-royals-sleeping-city-gears-v1', parts:RIDES, part:'rides', meter:'Power', stronger:STRONGER, eased:'Simpler gears now. The numbers get easier.', picks:'Gears',
    log:'<div class="rv-frame"><p class="wp-sum sd-sum" aria-live="polite"></p><button type="button" class="button gold sd-go">Turn the crank</button></div><div class="sd-tray" role="group" aria-label="Choices"></div>',
    size(W, wide) {const H = wide ? Math.round(clamp(W * .52, 390, 510)) : Math.round(clamp(innerHeight * .5, 372, 450)), k = wide ? clamp(W / 900, .74, 1.08) : .8; return {H, k, s:k};},
    art:() => makeCityArt(HOURS[stage], st.k, st.dpr), step, draw, idle:() => phase === 'choose', storm:sandIn, front:(c, u) => drawSandfall(c, {W:st.W, H:st.H, k:st.k, t:st.now, quiet:st.reduced}, u),
    hoot() {api.say('Hoot! The sand is piling up. '+ask(ride));}, resized() {if (ride) lay();}
  });
  const {$} = st, go = $('.sd-go'), tray = $('.sd-tray'), prize = prizeKey(st, sound, 'ruby'); $('.wp-log').classList.add('rv-log', 'sd-log');
  function lay() {P = plan(st); F = fitTrain(ride, P.box, st.k); baked = bakeTower(P, st.art, st.dpr, stage > 2 ? 1 : 0);}
  const values = () => picks.map(i => ride.items[i]), full = () => picks.length === ride.slots.length, clear = () => phase === 'choose' && !st.locked && !st.auto;
  // The gears as they stand, with gaps where nothing has been picked.
  function now() {const v = values(), g = build(ride, ride.slots.map((_, i) => v[i] ?? null)); return g;}

  // ---------- The panel ----------
  const cog = (n, kind) => '<span class="sg-cog '+kind+'">'+COG+'<b>'+n+'</b></span>', hole = kind => '<span class="sg-cog '+kind+' none"><b>?</b></span>';
  function showSum(end = null) {
    const g = now(), one = (n, kind) => n ? cog(n, kind) : hole(kind), turns = g.turns ? '<b class="sg-turns">'+g.turns+(g.turns === 1 ? ' turn' : ' turns')+'</b>' : '<b class="sg-turns none">? turns</b>', arrow = '<i class="sg-to">→</i>';
    $('.sd-sum').innerHTML = '<span class="rv-row">'+turns+one(g.crank, 'crank')+arrow+(ride.middle ? cog(ride.middle, 'middle')+arrow : '')+(ride.axle ? '<span class="sg-axle">'+cog(ride.axle[0], 'axle')+one(g.axle[1], 'axle')+'</span>'+arrow : '')+one(g.lift, 'lift')+arrow+'<b class="sg-floor'+(end === null || end === ride.goal ? '' : ' off')+'">floor '+fraction(end ?? ride.goal)+'</b></span>'; $('.sd-sum').classList.toggle('done', phase === 'done');
  }
  function chips() {
    tray.innerHTML = ride.items.map((n, i) => '<button type="button" class="sd-chip sg-chip'+(ride.kind === 'turns' ? ' turns' : '')+'" data-chip="'+i+'" data-key="'+(i + 1)+'">'+(ride.kind === 'turns' ? '' : COG)+'<span>'+n+'</span></button>').join(''); buttons = [...tray.children];
  }
  function sync() {
    const free = clear(), held = document.activeElement?.dataset?.chip;
    buttons.forEach((b, i) => {const n = picks.indexOf(i), used = n >= 0; b.disabled = !free || (!used && tried.has(i)) || (!used && ride.slots.length > 1 && full()); b.classList.toggle('picked', used); b.classList.toggle('tried', tried.has(i) && !used); b.setAttribute('aria-pressed', String(used)); b.setAttribute('aria-label', (used ? 'Take back: ' : '')+label(ride, ride.items[i])+(used && ride.kind === 'pair' ? (n ? ' on the lift' : ' on the crank') : '')); b.dataset.role = used && ride.kind === 'pair' ? (n ? 'lift' : 'crank') : '';});
    go.disabled = !free || !full(); if (held !== undefined && free && buttons[held]?.disabled) (full() ? go : buttons.find(b => !b.disabled))?.focus({preventScroll:true});
  }
  function nextRide(first) {
    ride = makeRide(r, landing, st.coach.step, rides); rides.push(ride); picks = []; tried = new Set(); slips = 0; phase = 'choose'; mood = 'stand'; reached = 0; shape = null; api.fresh?.(); turned = 0; at = 0; st.calm(patience(api.option(), ride, st.coach.step), 0);
    chips(); if (st.W) lay(); st.lamps(index); showSum(); sync(); if (!first) api.say(ask(ride)+(api.tries() >= 2 && !st.auto ? ' '+tip(ride) : ''));
  }

  // ---------- Choosing ----------
  function press(i) {
    if (phase !== 'choose' || st.locked) return; api.touch(); const n = picks.indexOf(i);
    if (n >= 0) {picks = picks.filter(q => q !== i); sound.tone(520, .2, 'sine', .04, 260);} else {if (tried.has(i)) return; if (ride.slots.length === 1) picks = [i]; else if (full()) return; else picks.push(i); sound.place(); sound.click();}
    showSum(); sync();
  }
  function crank() {
    if (phase !== 'choose' || !full()) return; api.touch(); phase = 'turn'; home = false; sync(); const g = now(), end = floors(g), roof = TOP + .35, cut = end > roof ? roof / end : 1, total = g.turns * TAU, dur = clamp(1.1 + g.turns * .42, 1.7, 3.9); let clicks = 0; sound.play('gear-snap', {volume:.6});
    st.run(dur, u => {
      const v = Math.min(cut, u < .12 ? u * u / .24 / .94 : (u - .06) / .94); turned = total * v; at = end * v; const n = Math.floor(turned / TAU * 4); if (n > clicks) {clicks = n; sound.tone(210 + n * 9, .05, 'square', .02, 160);}
    }, () => {at = end * cut; turned = total * cut; judge(g, end, cut < 1);});
  }
  function judge(g, end, roof) {
    if (Math.abs(end - ride.goal) < 1e-9) {
      const clean = !slips && !st.auto; phase = 'done'; index++; st.lamps(index); showSum(); st.auto = false; sound.yes(); sound.tone(1568, .5, 'sine', .05); mood = 'cheer'; st.cheer = 1; st.pose('cheer', 1.2); st.run(.6, u => {reached = u;}); st.sparkle(P.lift, P.y(end) - P.step / 2, 20, {speed:150}); st.pass(clean); const back = st.front; st.run(.6, u => {st.front = back * (1 - u);});
      api.say('Ding! '+story(ride, values())+' '+['The lamb hops out to ring the bell.', 'Everyone off!', 'Right on the floor!', 'The gears are humming.', 'What a ride!'][index - 1], 'right'); sync(); st.later(2.6, () => index >= RIDES ? finish() : nextRide()); return;
    }
    phase = 'miss'; slips++; st.slip(); showSum(roof ? null : end); st.pose('hurt', .8); mood = 'scared'; if (roof) {st.shake = st.reduced ? 0 : 1; sound.clunk(); st.drops(P.lift, P.y(TOP) - P.step, 14, '#e9c98f', {wide:50, up:90});} else sound.play('land');
    const words = (roof ? 'Bump! The lift hit the roof. ' : '')+wrong(ride, values()), hint = tip(ride); st.later(.1, () => api.miss(words, hint)); const from = {at, turned}; if (ride.slots.length === 1) tried.add(picks[0]);
    st.run(1.1, u => {const v = 1 - ease(u); home = true; at = from.at * v; turned = from.turned * v;}, () => {picks = []; phase = 'choose'; mood = 'stand'; showSum(); sync(); if (st.auto) autoPlay();}, 1.7);
  }
  function sandIn() {
    st.slip(); slips++; phase = 'miss'; sync(); sound.clunk(); st.shake = st.reduced ? 0 : .8; st.pose('hurt', .9); home = true; api.miss('Whoosh! Sand got into the gears. Leo sweeps it out.', tip(ride)); const from = st.front;
    st.run(1.1, u => {st.front = lerp(from, st.limit * .2, ease(u));}, () => {st.calm(st.limit, st.front); phase = 'choose'; sync();}, .3);
  }
  function finish() {
    phase = 'over'; st.limit = 0; st.finish(stage === 0, api.tries() === 0 && !api.showed());
    const win = () => api.win({stat:api.tries(), label:'Wrong stops', note:'Every ride stopped at the right floor.', again:'Can you get every ride right the first time?', title:last ? 'The tower is awake!' : undefined, praise:last ? 'You found the ruby winding key!' : 'The bells are ringing. Up to the next floor!', delay:last ? 1500 : 700});
    if (!last) {win(); return;} api.say('Something is coming down from the bell room…'); prize.rise({x:P.lift, y:P.y(TOP)}, {x:P.leo.x - 6 * st.k, y:P.floor - (st.wide ? 150 : 122) * st.k}, win);
  }

  // ---------- Every frame ----------
  function step(dt) {
    if (!ride || !F) return; const want = train(ride, F, now(), 0), keep = 1 - Math.exp(-dt * 14); if (!shape || shape.length !== want.length) shape = want.map(q => ({x:q.x, y:q.y})); want.forEach((q, i) => {const v = st.reduced ? 1 : keep; shape[i].x = lerp(shape[i].x, q.x, v); shape[i].y = lerp(shape[i].y, q.y, v);});
  }
  function draw(c) {
    if (!ride || !P || !baked) return; const {k, now:t, W} = st, quiet = st.reduced, g = now(), list = train(ride, F, g, turned), pose = st.ship(); c.drawImage(baked, 0, 0, W, st.H); if (shape) list.forEach((q, i) => {const s = shape[i]; if (s) {q.x = s.x; q.y = s.y;}});
    const by = Object.fromEntries(list.map(q => [q.id, q])), busy = phase === 'turn' || phase === 'miss' || phase === 'done', spun = turned / TAU, liftTurns = at;
    drawLift(c, P, at, ride.goal, {t, quiet, mood, reached, hub:by.lift});
    // Every gear stands on a post.
    for (const q of list) {if (q.id === 'second') continue; c.lineCap = 'butt'; c.fillStyle = '#0f0e29'; c.fillRect(q.x - 5 * k, q.y, 10 * k, P.floor - q.y); c.fillStyle = '#5a5488'; c.fillRect(q.x - 3 * k, q.y, 6 * k, P.floor - q.y);}
    const times = v => {const w = fraction(v); return w.startsWith('about') ? w : '× '+w;}, tenth = Math.floor(spun * 10 + 1e-6) / 10;
    drawTrain(c, list, k, {t, quiet, handle:g.crank ? by.crank : null, counts:busy && !home ? phase === 'turn' ? {crank:'× '+Math.floor(tenth), lift:'× '+Math.floor(liftTurns + 1e-6)} : {crank:times(spun), lift:times(liftTurns)} : null});
    const h = (st.wide ? 112 : 84) * k, push = phase === 'turn' ? {move:'throw', moveK:quiet ? .4 : turned / TAU % 1} : pose; if (st.wide) {townsfolk(c, P.leo.x - 74 * k, P.floor + 6 * k, 52 * k, t, {awake:index > 2 || phase === 'over' ? 1 : 0, color:stage, quiet});} drawLeo(c, P.leo.x, P.floor + 8 * k, h, {t, quiet, face:-1, cheer:st.cheer, ...push}); tally(c, P.leo.x - (st.wide ? 46 : 38) * k, P.floor - h * .62 + (quiet ? 0 : Math.sin(t * 2) * 3 * k), h * .44, t, false, {quiet, fly:true, happy:st.cheer > 0, face:-1});
    prize.draw(c);
  }

  // ---------- Start ----------
  tray.addEventListener('click', event => {const b = event.target.closest('[data-chip]'); if (b && clear()) press(Number(b.dataset.chip));}, {signal:st.signal});
  go.addEventListener('click', () => {if (clear()) crank();}, {signal:st.signal});
  function autoPlay() {
    if (st.dead || !st.auto) return; if (phase !== 'choose') {if (phase !== 'done' && phase !== 'over') st.later(.3, autoPlay); return;}
    picks = []; showSum(); const best = ways(ride)[0]; best.forEach((i, n) => st.later(.6 + n * .6, () => {picks.push(i); sound.place(); showSum(); sync();})); st.later(1.2 + best.length * .6, () => {if (st.auto && phase === 'choose') crank();});
  }
  nextRide(true); st.start(); lay(); st.lamps(0); sync();
  return {
    guide:'Keys: number keys pick, Enter turns the crank. Press the same number again to take it back.',
    shown:'',
    show() {st.auto = true; tried.clear(); sync(); st.later(.02, () => api.say('Watch Leo do it. '+tip(ride)+' (No crown for this one.)')); autoPlay();},
    key(event) {
      if (!clear()) return false; if (pickKeys(event, host, buttons, press)) return true;
      if (event.key === 'Backspace' && picks.length) {press(picks.at(-1)); return true;}
      if (event.key === 'Enter' && full() && (event.target.tagName !== 'BUTTON' || event.target.dataset.chip !== undefined)) {crank(); return true;} return false;
    },
    lock(on) {const opening = st.locked && !on; st.locked = on; sync(); if (opening && phase === 'choose') st.calm(patience(api.option(), ride, st.coach.step), st.front);},
    destroy:st.destroy
  };
}
