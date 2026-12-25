// The Storm Dragon: five walls of storm, each a short round from one of the isles. Every right answer sends a beam from
// the ship's lantern into the wall. Three beams break it, and behind each wall there is a little more dragon to see.
import {HITS, WALLS, HEART, KEYS, makeStrike, strikes, solve, tip, missed, short, patience, solved} from './dragon-engine.mjs';
import {sum as windSum, num, signed, label as gustName} from './wind-engine.mjs';
import {html, plain, tell, spoken as amount, label as flaskName, level as filled} from './potion-engine.mjs';
import {answer as realAnswer, near, between, fed} from './serpent-engine.mjs';
import {say as rune, spoken as runeName, isSign} from './rune-engine.mjs';
import {SHIP, FLAMES, clamp, lerp, makeArt, drawSky, drawTops, drawShip, drawScale} from './isles-art.mjs';
import {drawLine, drawReach, drawAim, drawGap} from './bay-art.mjs';
import {drawDragon, makeWall, drawCloudWall, drawCracks, drawBeam, drawHole, drawTag, drawCrystal, drawSeal, drawRain, flaskColor} from './dragon-art.mjs';
import {createScene, pickKeys, ease, out} from './isles-kit.mjs';
import {mountStory} from './isles-story.mjs';

const STRONGER = ['', 'The numbers grow, and so does the light!', 'Bigger numbers now. The lantern can take it!', 'Trickier numbers! The crew is ready.', 'These are hard ones. Steady, Leo!', 'The hardest numbers in the isles!'];
const HIT = ['The wall is cracking!', 'One more beam will do it!', 'The wall is breaking!'];
// What the crew sees when each wall comes down.
const SEEN = ['Two golden eyes blink in the fog. Did the storm just… sniffle?', 'Look, a tail! Storms don’t have tails.', 'It has wings and little horns. The storm is a dragon!', 'It’s only a young one, and it’s shaking. It isn’t angry. It’s scared!', 'The last wall is down! The little dragon peeks out at the light.'];
const FOG = [.97, .88, .74, .5, .26, 0], SKY = ['storm', 'storm', 'dusk', 'violet', 'storm'];
const ARROW = {up:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21V4M5 11l7-7 7 7"/></svg>', down:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v17M5 13l7 7 7-7"/></svg>'};

export function mountDragon(host, level, api) {
  const {wall, index:stage, rng:r} = level, {kind} = wall, hue = WALLS[kind].flame, sound = api.sound, bay = kind === 'bay', wind = kind === 'wind', potion = kind === 'potion', vault = kind === 'vault', last = stage === 4;
  let s = null, all = [], hits = 0, phase = 'choose', picks = [], tried = new Set(), slips = 0, buttons = [], aim = 0, aimed = false, drag = null, story = null;
  let height = 0, moves = [], layers = [], cracks = [], beam = null, burst = 0, open = 0, fog = FOG[stage], lit = 0, gap = null, reach = 0, jolt = 0;
  const clouds = makeWall(bay, 3 + stage * 7);
  const st = createScene(host, api, {
    key:KEYS[kind], eyes:false, parts:HITS, part:'beams', meter:'Light', stronger:STRONGER, eased:'The storm quiets a little. A bit less to think about.', picks:'Aim',
    log:'<div class="rv-frame"><p class="wp-sum sd-sum" aria-live="polite"></p><button type="button" class="button gold sd-go"></button></div><div class="sd-tray" role="group" aria-label="Choices"></div>',
    size(W, wide) {
      const H = wide ? Math.round(clamp(W * .5, 380, 500)) : Math.round(clamp(innerHeight * .46, 330, 420)), k = wide ? clamp(W / 900, .72, 1.08) : .78;
      return {H, k, s:(wide ? .64 : .46) * k};
    },
    art() {const art = makeArt(SKY[stage], st.k, st.dpr); art.isles = art.isles.map((q, i) => ({...q, img:art.far[i % 2], kind:''})); return art;},
    step(dt) {lit = Math.max(0, lit - dt * .5); jolt = Math.max(0, jolt - dt * 1.6);}, draw, idle:() => phase === 'choose', storm:stormHits, stormAt:() => place().ship.x + SHIP.left * st.s * .7,
    hoot() {api.say('Hoot! The storm is closing in. '+ask());}, resized:placeAim
  });
  const {$} = st, go = $('.sd-go'), tray = $('.sd-tray'), text = $('.sd-sum');
  $('.wp-log').classList.add('rv-log', 'sd-log'); go.hidden = !(bay || vault); tray.hidden = bay;
  let knob = null;
  if (bay) {st.box.innerHTML = '<div class="sb-aim" role="slider" tabindex="0" aria-label="Aim along the wall" aria-valuemin="0" aria-valuemax="100"></div>'; st.scene.classList.add('sb-scene'); knob = st.box.firstElementChild;}

  // ---------- Where things are ----------
  // Heights use the same places as the number line down the side.
  const yAt = h => {const top = 46, bottom = st.H - 14 * st.k, span = s.gate.max * 1.35; return (top + bottom) / 2 - h * (bottom - top - 24 * st.k) / 2 / span;};
  function place() {
    const {W, H, k, wide} = st, bob = st.reduced ? 0 : Math.sin(st.now * 1.7) * 4 * k;
    if (bay) {
      const x0 = wide ? 52 * k : 27, x1 = W - (wide ? 58 * k : 31), y = H * (wide ? .52 : .5);
      return {ship:{x:W * (wide ? .2 : .23), y:H * .825 + bob * .5}, wall:{x:W / 2, y:y - 8 * k}, dragon:{x:W * .74, y:y - 22 * k, s:(wide ? .92 : .84) * k}, line:{x0, x1, y, arc:H * .1, at:n => x0 + (x1 - x0) * n / s.shot.span, value:x => clamp((x - x0) / (x1 - x0)) * s.shot.span}};
    }
    const x = W * (wide ? .58 : .57);
    return {ship:{x:W * ((wide ? .23 : wind ? .29 : .22) + burst * .09), y:wind ? yAt(height) + bob * .3 : H * .5 + bob}, wall:{x, y:wind ? yAt(s.gate.target) : H * .47}, dragon:{x:W * (wide ? .84 : .87), y:H * .95, s:(wide ? 1.12 : .92) * k}};
  }
  const lamp = () => {const p = place().ship; return {x:p.x + SHIP.lantern.x * st.s, y:p.y + SHIP.lantern.y * st.s};};
  // Each beam leaves its mark in a different part of the wall.
  const mark = () => {const p = place(); return wind ? p.wall : bay ? {x:p.line.at(aim), y:p.line.y} : {x:p.wall.x + [-34, 40, 0][hits % 3] * st.k, y:st.H * [.2, .74, .47][hits % 3]};};
  function placeAim() {
    if (!knob || !s || !st.W) return;
    const L = place().line; knob.style.transform = 'translate('+L.at(aim).toFixed(1)+'px,'+L.y.toFixed(1)+'px) translate(-50%,-50%)';
    knob.setAttribute('aria-valuenow', String(Math.round(aim / s.shot.span * 100))); knob.setAttribute('aria-valuetext', between(s.shot, aim));
  }

  // ---------- The question ----------
  const need = () => wind ? s.gate.need : potion ? s.lock.need : 3, count = ['', 'one', 'two', 'three'];
  const signOf = i => isSign(s.stones[i].v), frame = () => s.door.frame.filter(t => t === 'N' || t === 'S').map(t => t === 'S');
  // The stones in the frame, in order. Signs and numbers each go to the next place of their own kind.
  const setStones = () => {const left = [...picks]; return frame().map(sign => {const n = left.findIndex(i => signOf(i) === sign); return n < 0 ? null : left.splice(n, 1)[0];});};
  const given = () => bay ? aim : vault ? setStones().map(i => s.stones[i].place) : picks;
  const full = () => vault ? !setStones().includes(null) : picks.length >= need();
  function ask() {
    if (wind) return 'The ship is at <b>'+num(s.gate.start)+'</b> and the gap is at <b>'+num(s.gate.target)+'</b>. '+(s.gate.need === 1 ? 'Which gust gets there?' : 'Which two gusts get there?');
    if (potion) return (s.lock.start.v ? 'The crystal holds <b>'+plain(s.lock.start)+'</b>' : 'The crystal is empty')+' and the line is at <b>'+plain(s.lock.target)+'</b>. '+(need() === 1 ? 'Which flask fills it exactly?' : 'Which '+count[need()]+' flasks fill it exactly?');
    if (bay) return 'The weak spot is at <b>'+s.shot.text+'</b>. About where is that?';
    return 'This seal needs <b>'+rune(s.door.target)+'</b>. Set the stones to make it.';
  }
  function showSum(result = null) {
    const slot = '<i class="wp-slot"></i>', good = phase === 'hit' || phase === 'done';
    if (wind) text.innerHTML = '<span class="rv-row">'+windSum(s.gate, picks)+(picks.length < s.gate.need ? ' + '+slot.repeat(1)+(s.gate.need - picks.length > 1 ? ' + '+slot : '') : '')+' = '+(result === null ? '<b>'+num(s.gate.target)+'</b>' : '<b'+(result === s.gate.target ? '' : ' class="off"')+'>'+num(result)+'</b>')+'</span>';
    else if (potion) {
      const goal = s.lock.target.v, words = [...(s.lock.start.v ? [html(s.lock.start)] : []), ...picks.map(i => '<span style="color:'+flaskColor(i)[0]+'">'+html(s.lock.items[i])+'</span>')];
      if (result === null || result < goal) for (let i = picks.length; i < need(); i++) words.push(slot);
      text.innerHTML = '<span class="rv-row">'+words.join('<span>+</span>')+'<span>=</span><b'+(result === null || result === goal ? '' : ' class="'+(result > goal ? 'off' : 'live')+'"')+'>'+(result === null || result === goal ? html(s.lock.target) : tell(s.lock, result))+'</b></span>';
    } else if (bay) {const said = realAnswer(s.shot), exact = !said.startsWith('about '); text.innerHTML = s.shot.text+' '+(phase === 'choose' || phase === 'act' ? '≈ '+slot : (exact ? '=' : '≈')+' <b>'+said.replace('about ', '')+'</b>');}
    else {
      let i = 0; const set = setStones();
      text.innerHTML = '<span class="rv-row">'+s.door.frame.map(t => {
        if (t !== 'N' && t !== 'S') return '<span'+(t === '(' ? ' class="open"' : t === ')' ? ' class="close"' : '')+'>'+rune(t)+'</span>';
        const n = set[i++], v = n === null ? null : s.stones[n].v; return '<span class="rv-slot'+(t === 'S' ? ' sign' : '')+(v === null ? '' : ' full'+(v < 0 ? ' cold' : ''))+'">'+(v === null ? '' : rune(v))+'</span>';
      }).join('')+'<span>= <b>'+rune(s.door.target)+'</b></span></span>';
    }
    text.classList.toggle('done', good);
  }
  function build() {
    if (bay) return;
    tray.innerHTML = (wind ? s.gate.items : potion ? s.lock.items : s.stones).map((it, i) => wind ? '<button type="button" class="sd-chip '+(it.move > 0 ? 'up' : 'down')+'" data-chip="'+i+'" data-key="'+(i + 1)+'">'+ARROW[it.move > 0 ? 'up' : 'down']+'<span>'+signed(it.value)+'</span></button>' :
      potion ? '<button type="button" class="sd-chip flask" style="--c:'+flaskColor(i)[1]+';--d:'+flaskColor(i)[2]+'" data-chip="'+i+'" data-key="'+(i + 1)+'">'+html(it)+'</button>' :
      '<button type="button" class="sd-chip rock'+(isSign(it.v) ? ' sign' : it.v < 0 ? ' cold' : '')+'" data-chip="'+i+'" data-key="'+(i + 1)+'">'+rune(it.v)+'</button>').join('');
    buttons = [...tray.children];
  }
  const nameOf = i => wind ? gustName(s.gate.items[i]) : potion ? flaskName(s.lock.items[i]) : (isSign(s.stones[i].v) ? 'Set the '+runeName(s.stones[i].v)+' stone' : 'Set the '+runeName(s.stones[i].v)+' stone');
  const roomFor = i => !vault || setStones().some((n, at) => n === null && frame()[at] === signOf(i));
  function sync() {
    const free = phase === 'choose' && !st.locked && !st.auto, held = document.activeElement?.dataset?.chip;
    buttons.forEach((b, i) => {const used = picks.includes(i); b.disabled = !free || (!used && (tried.has(i) || !roomFor(i) || (!vault && full()))); b.classList.toggle('used', used); b.classList.toggle('tried', tried.has(i) && !used); b.setAttribute('aria-pressed', String(used)); b.setAttribute('aria-label', (used ? 'Take back: ' : '')+nameOf(i));});
    go.textContent = bay ? (phase === 'missed' ? 'Try another' : 'Throw a light') : 'Light the runes'; go.disabled = phase === 'missed' ? st.locked : !free || (bay ? !aimed : !full());
    if (knob) {knob.setAttribute('aria-disabled', String(!free)); knob.tabIndex = free ? 0 : -1;}
    // Keep the keyboard's place when a button switches off under it.
    if (held !== undefined && free && buttons[held]?.disabled) (vault && full() ? go : buttons.find(b => !b.disabled))?.focus({preventScroll:true});
  }
  function nextStrike(first) {
    s = makeStrike(r, kind, hits, st.coach.step, all); all.push(s); picks = []; tried = new Set(); slips = 0; aim = 0; aimed = false; gap = null; reach = 0; moves = [];
    const from = height; if (wind) {if (first) height = s.gate.start; else st.run(.5, u => {height = lerp(from, s.gate.start, ease(u));});}
    layers = potion && s.lock.start.v ? [{v:s.lock.start.v, h:1, it:s.lock.start, color:['#d5f4ff', '#4fb6f2', '#1c66b4']}] : [];
    phase = 'choose'; st.calm(patience(api.option(), s, st.coach.step), first ? 0 : st.front); build(); showSum(); st.lamps(hits); placeAim(); sync();
  }
  // Back to choosing, with everything put away.
  function reset() {picks = []; phase = 'choose'; showSum(); sync();}

  // ---------- Choosing ----------
  function press(i) {
    if (phase !== 'choose' || tried.has(i)) return;
    api.touch();
    if (picks.includes(i)) {takeBack(i); return;}
    if (!roomFor(i) || (!vault && full())) return;
    picks.push(i);
    if (vault) {sound.place(); showSum(); sync(); return;}
    phase = 'act'; showSum(); sync(); st.pose('throw', .5);
    if (wind) {
      const from = height, to = from + s.gate.items[i].move; sound.whoosh(); moves.push([from, from]);
      st.run(.95, u => {height = lerp(from, to, ease(u)); moves[moves.length - 1] = [from, height];}, () => {height = to; full() ? judge() : again('The ship is at <b>'+num(to)+'</b> now. One more gust.');});
    } else {
      const it = s.lock.items[i], layer = {v:it.v, h:0, it, i, color:flaskColor(i)}; layers.push(layer); sound.whoosh(); let glug = 0;
      st.run(.75, u => {layer.h = ease(u); if (u * 6 > glug) {glug++; sound.tone(260 + 60 * glug, .07, 'sine', .03, 340 + 60 * glug);}}, () => {
        const v = filled(s.lock, picks), goal = s.lock.target.v;
        if (v >= goal) judge(); else if (full()) {slips += .5; sound.tone(300, .16, 'sine', .05, 220); again(short(s, picks)+' Tap a flask below to take it back.', v);} else again('The crystal holds <b>'+tell(s.lock, v)+'</b>. '+(need() - picks.length === 1 ? 'One more flask.' : 'Two more flasks.'), v);
      });
    }
  }
  function again(words, result = null) {phase = 'choose'; showSum(potion && full() ? result : null); sync(); if (st.auto) autoPlay(); else api.say(words);}
  function takeBack(i) {
    sound.tone(520, .2, 'sine', .04, 260);
    if (vault) {picks = picks.filter(n => n !== i); showSum(); sync(); return;}
    phase = 'act'; picks = picks.filter(n => n !== i); showSum(); sync();
    if (wind) {const from = height; st.run(.5, u => {height = lerp(from, s.gate.start, ease(u)); if (moves[0]) moves[0] = [s.gate.start, height];}, () => {moves = []; again('Back at <b>'+num(s.gate.start)+'</b>. Pick again.');}); return;}
    const layer = layers.find(l => l.i === i); st.run(.4, u => {layer.h = 1 - ease(u);}, () => {layers = layers.filter(l => l !== layer); again('The crystal holds <b>'+tell(s.lock, filled(s.lock, picks))+'</b> again.');});
  }
  function point(n) {if (phase !== 'choose') return; aim = clamp(n, 0, s.shot.span); aimed = true; api.touch(); placeAim(); sync();}
  function act() {
    if (phase === 'missed') {proceed(); return;}
    if (phase !== 'choose' || (bay ? !aimed : !full())) return;
    api.touch(); phase = 'act'; sync(); judge();
  }

  // ---------- Right or wrong ----------
  function judge() {
    if (strikes(s, given())) {hit(); return;}
    phase = 'miss'; slips++; st.slip(); jolt = 1; showSum(wind ? height : potion ? filled(s.lock, picks) : null); sync(); st.pose('hurt', .9); st.shake = st.reduced ? 0 : .8; sound.play('land');
    const words = missed(s, given()), hint = tip(s, slips); st.auto = false;
    if (bay) {
      const at = aim, L = place().line, from = lamp(); st.run(.35, u => {beam = {x:from.x, y:from.y, u:L.at(at), v:L.y, grow:u, fade:1};}, () => {
        st.run(.4, u => {beam.fade = 1 - u;}, () => {beam = null;}); const label = near(s.shot, Math.abs(at - s.shot.value))+' too '+(at > s.shot.value ? 'high' : 'low');
        st.run(.5, u => {reach = u; gap = {to:lerp(at, s.shot.value, u), from:at, text:label, alpha:u};}, () => {phase = 'missed'; showSum(); sync(); go.focus({preventScroll:true});}); api.miss(words, hint);
      }); return;
    }
    if (wind) {if (s.gate.need === 1) tried.add(picks[0]); const from = height; st.later(.1, () => api.miss(words, hint)); st.run(.8, u => {height = lerp(from, s.gate.start, ease(u)); moves = moves.map(([a, b]) => [a, lerp(b, a, u * u)]);}, () => {moves = []; reset();}, 1.5); return;}
    if (potion) {
      const i = picks.at(-1), layer = layers.at(-1); if (filled(s.lock, [i]) > s.lock.target.v) tried.add(i); st.wet = 1; const p = place().wall; st.drops(p.x, st.H * .14, 24, '#bfeaff', {wide:90, up:260}); st.later(.1, () => api.miss(words, hint));
      st.run(.5, u => {layer.h = 1 - ease(u);}, () => {layers.pop(); picks.pop(); phase = 'choose'; showSum(); sync();}, 1.3); return;
    }
    st.later(.1, () => api.miss(words, hint)); st.later(1.7, reset);
  }
  function hit() {
    const clean = !slips && !st.auto, to = mark(), from = lamp(), was = open;
    phase = 'hit'; st.auto = false; showSum(wind ? height : potion ? s.lock.target.v : null); sync(); sound.yes(); st.pose('cheer', 1.1); st.cheer = 1; lit = 1;
    api.say((wind ? windSum(s.gate, picks)+' = '+num(s.gate.target)+'. Straight at the gap!' : potion ? 'Filled exactly to '+plain(s.lock.target)+'!' : bay ? fed(s.shot, aim) : solved(s, given())+'. The runes light up!')+' '+HIT[Math.min(hits, 2)], 'right');
    if (bay) st.run(.4, u => {reach = u;});
    st.run(.32, u => {beam = {x:from.x, y:from.y, u:to.x, v:to.y, grow:out(u), fade:1};}, () => {
      const crack = {fx:to.x / st.W, fy:to.y / st.H, u:0, seed:stage * 10 + hits + 1}; cracks.push(crack); hits++; st.lamps(hits); sound.play('shield-break', {volume:.45}); st.shake = st.reduced ? 0 : .6; st.sparkle(to.x, to.y, 26, {speed:190, colors:[FLAMES[hue][1], FLAMES[hue][2], '#fff']});
      st.run(.7, u => {crack.u = out(u); open = lerp(was, hits / HITS, u);}); st.run(.6, u => {if (beam) beam.fade = 1 - u;}, () => {beam = null;}, .35); st.pass(clean); api.fresh();
    }, .15);
    const back = st.front; st.run(.6, u => {st.front = back * (1 - u);}); st.later(2.1, () => {if (hits >= HITS) breakWall(); else {st.front = 0; nextStrike(false); api.say(ask()); settle();}});
  }
  const settle = () => {if (document.activeElement === go || document.activeElement === document.body) (bay ? knob : buttons.find(b => !b.disabled))?.focus({preventScroll:true});};
  function proceed() {if (phase !== 'missed') return; nextStrike(false); st.front = 0; api.say(ask()+(api.tries() >= 2 && !st.auto ? ' '+tip(s) : '')); settle();}
  function stormHits() {
    const p = place().ship; st.slip(); slips++; phase = 'miss'; sync(); st.strike(p.x, p.y - 60 * st.s); st.pose('hurt', .9);
    st.later(.25, () => api.miss('Thunder! The storm pushed the ship back.', tip(s, slips))); const from = st.front, h = height; st.run(1, u => {st.front = lerp(from, st.limit * .25, out(u)); if (wind) height = lerp(h, s.gate.start, ease(u));}, () => {
      st.calm(st.limit, st.front); moves = []; if (potion) layers = layers.filter(l => l.i === undefined); reset();
    }, .3);
  }

  // ---------- The wall comes down ----------
  function breakWall() {
    phase = 'done'; sync(); st.front = 0; st.limit = 0; st.finish(false, false); sound.play('shield-break'); sound.tone(90, .9, 'sine', .08, 50); st.shake = st.reduced ? 0 : 1.2; st.cheer = 1; st.pose('cheer', 1.4);
    const p = place(), was = fog; for (const f of [.25, .5, .75]) st.sparkle(bay ? st.W * f : p.wall.x, bay ? p.wall.y : st.H * f, 14, {speed:240, colors:[FLAMES[hue][1], '#fff']});
    st.run(1.5, u => {burst = out(u); fog = lerp(was, last ? 0 : FOG[stage + 1], ease(clamp(u * 1.6 - .6)));}, () => {
      const more = {stat:api.tries(), label:api.tries() === 1 ? 'Miss' : 'Misses', note:'Not one beam went astray.', again:'Can you break it with no misses?'};
      if (!last) {api.win({...more, praise:SEEN[stage], delay:2000}); return;}
      api.say(SEEN[4], 'right');
      st.later(2.6, () => {
        host.querySelector('.wp').style.display = 'none'; const box = document.createElement('div'); box.className = 'is-story'; host.append(box);
        story = mountStory(box, {which:'ending', reduced:st.reduced, sound, done() {api.win({...more, title:'The Beacon burns again!', praise:'The Beacon of Kingdom Heights burns again!', delay:300, fanfare:false});}});
      });
    });
  }

  // ---------- Every frame ----------
  function draw(c) {
    if (!s) return;
    const {W, H, k, art} = st, P = place(), t = st.now, quiet = st.reduced, feature = 1 - burst, v = {W, H, k, wide:st.wide, t, quiet, flash:0, y0:wind ? yAt(0) : H * (bay ? 1.1 : .93), scroll:quiet ? 0 : t * 14 * k};
    drawSky(c, art, v); if (wind) drawTops(c, art, v, false);
    drawDragon(c, P.dragon.x, P.dragon.y + (quiet ? 0 : Math.sin(t * 1.2) * 3 * k), P.dragon.s, {t, quiet, face:-1, mood:stage < 2 ? 'curious' : last && phase === 'done' ? 'sad' : 'scared', look:.4 + jolt * .4, shade:fog, fog:art.sky.under[0]});
    if (!wind && !bay) drawTops(c, art, {...v, y0:H * 1.02}, false);
    drawCloudWall(c, art, v, clouds, {x:P.wall.x + (wind || bay ? 0 : 6 * k), y:P.wall.y, open, burst});
    if (potion) drawRain(c, v, feature);
    const marks = cracks.map(q => ({...q, x:q.fx * W, y:q.fy * H})); if (feature > .02) drawCracks(c, marks, k, t, hue, feature);
    c.save(); c.globalAlpha = feature;
    if (wind && feature > .02) {const {y} = P.wall, low = y < H * .36; drawHole(c, P.wall.x, y, 27 * k, quiet ? 0 : t, k, phase === 'hit'); drawTag(c, P.wall.x, y + (low ? 58 : -58) * k, k, num(s.gate.target), true);}
    if (potion && feature > .02) {const top = H * .16, bottom = H * .86, zero = bottom - 12 * k, cap = Math.max(s.lock.target.v * 1.22, s.lock.start.v); drawCrystal(c, v, {x:P.wall.x, top, bottom, w:(st.wide ? 98 : 88) * k, zero, cap, per:(zero - top - 16 * k) / cap}, s.lock, layers, lit);}
    if (vault && feature > .02) drawSeal(c, P.wall.x, P.wall.y, (st.wide ? 74 : 70) * k, quiet ? 0 : t, rune(s.door.target), lit > 0 && phase === 'hit');
    if (bay && feature > .02) {if (reach > 0) drawReach(c, v, P.line, s.shot, reach * feature, phase === 'hit' || phase === 'done'); drawLine(c, v, P.line, s.shot); if (phase === 'choose') drawAim(c, v, P.line, P.line.at(aim), lamp(), aimed, knob.matches(':hover,:focus-visible') || drag); if (gap) drawGap(c, v, P.line, P.line.at(gap.from), P.line.at(gap.to), gap.text, gap.alpha);}
    c.restore();
    const danger = st.limit ? st.front / st.limit : 0;
    drawShip(c, art, P.ship.x, P.ship.y, st.s, st.ship({glow:clamp(.4 + stage * .12 + lit * .3), flame:hue, alarm:danger > .6, scared:danger > .72, tilt:quiet ? 0 : jolt * Math.sin(t * 16) * .1}));
    if (beam) drawBeam(c, beam.x, beam.y, beam.u, beam.v, k, hue, beam.grow, beam.fade);
    if (wind) {const low = P.ship.y + 92 * st.s + 22 * k > H - 8; drawTops(c, art, v, true); if (feature > .02) {c.globalAlpha = feature; drawTag(c, P.ship.x, low ? P.ship.y - 122 * st.s - 8 * k : P.ship.y + 92 * st.s + 20 * k, k * .92, num(Math.round(height / s.gate.unit) * s.gate.unit), false); c.globalAlpha = 1;} drawScale(c, v, {max:s.gate.max, span:s.gate.max * 1.35, height, target:phase === 'done' ? null : s.gate.target, moves});}
  }

  // ---------- Start ----------
  const on = {signal:st.signal}, able = () => phase === 'choose' && !st.locked && !st.auto;
  tray.addEventListener('click', event => {const b = event.target.closest('[data-chip]'); if (b && able()) press(Number(b.dataset.chip));}, on);
  go.addEventListener('click', act, on);
  if (bay) {
    const spot = event => event.clientX - st.scene.getBoundingClientRect().left;
    st.scene.addEventListener('pointerdown', event => {if (!able() || event.button) return; drag = {x:spot(event), moved:false}; try {st.scene.setPointerCapture(event.pointerId);} catch {} point(place().line.value(drag.x)); sound.tick();}, on);
    st.scene.addEventListener('pointermove', event => {if (!drag || !able()) return; const x = spot(event); if (Math.abs(x - drag.x) > 9) drag.moved = true; point(place().line.value(x));}, on);
    st.scene.addEventListener('pointerup', () => {const moved = drag?.moved; drag = null; if (moved && able()) act();}, on);
    st.scene.addEventListener('pointercancel', () => {drag = null;}, on);
  }
  // Show me: put away what doesn't belong, then choose the answer one piece at a time.
  function autoPlay() {
    if (st.dead || !st.auto) return;
    if (phase === 'missed') {st.auto = false; proceed(); st.auto = true; sync(); st.later(.8, autoPlay); return;}
    if (phase !== 'choose') {if (phase !== 'hit' && phase !== 'done') st.later(.3, autoPlay); return;}
    const best = solve(s);
    if (bay) {const from = aim; st.run(1.2, u => {aim = lerp(from, best, ease(u)); placeAim();}, () => st.later(.9, () => {phase = 'act'; sync(); judge();}), .5); return;}
    const want = vault ? best.map(p => s.stones.findIndex(z => z.place === p)) : best, extra = picks.find(i => !want.includes(i));
    if (vault && picks.some((n, i) => n !== want[i])) {picks = []; showSum(); st.later(.5, autoPlay); return;}
    if (extra !== undefined) {takeBack(extra); if (vault) st.later(.5, autoPlay); return;}
    const more = want.find(i => !picks.includes(i));
    st.later(.6, () => {if (st.dead || !st.auto || phase !== 'choose') return; if (more === undefined) {phase = 'act'; sync(); judge();} else {press(more); if (vault) autoPlay();}});
  }
  nextStrike(true); st.start(); st.lamps(0); placeAim(); sync();
  return {
    guide:bay ? 'Keys: left and right arrows aim, Shift moves faster, Enter throws.' : vault ? 'Keys: 1 to '+(s.stones.length)+' set or take back a stone, Enter lights the runes.' : 'Keys: number keys choose. Press the same number again to take it back.',
    shown:'',
    show() {st.auto = true; tried.clear(); sync(); st.later(.02, () => api.say('Watch Leo do it. '+tip(s, slips)+' (No crown for this wall.)')); autoPlay();},
    key(event) {
      if (st.locked || st.auto || story) return false;
      if (bay) {
        const way = {ArrowLeft:-1, ArrowDown:-1, ArrowRight:1, ArrowUp:1, PageDown:-10, PageUp:10}[event.key];
        if (way && phase === 'choose') {point(aim + way * s.shot.span * (event.shiftKey ? .1 : .01)); return true;}
        if ((event.key === 'Home' || event.key === 'End') && phase === 'choose') {point(event.key === 'Home' ? 0 : s.shot.span); return true;}
      } else if (phase === 'choose' && pickKeys(event, host, buttons, press)) return true;
      if (event.key === 'Backspace' && !bay && phase === 'choose' && picks.length) {takeBack(picks.at(-1)); return true;}
      if ((event.key === 'Enter' || event.key === ' ') && event.target.tagName !== 'BUTTON' && (bay || vault)) {act(); return true;}
      return false;
    },
    lock(on2) {const opening = st.locked && !on2; st.locked = on2; sync(); if (opening && phase === 'choose') st.calm(patience(api.option(), s, st.coach.step), st.front);},
    destroy() {story?.destroy(); st.destroy();}
  };
}
export {HEART};
