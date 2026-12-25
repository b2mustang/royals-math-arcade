// The Rune Vault: move Leo, the lamb and Tally around a temple room to fetch number and sign stones, then set them in
// the door's frame. The door works the sum out one part at a time, in the right order, and opens for its own number.
import {W as COLS, H as ROWS, LEO, HEROES, PENALTY, CHAMBERS, makeRoom, patience, beside, canEnter, route, reach, step as walk, solve, blocked, work, fill, opens, isSign, answer, tip, wrong, write, say, spoken, reason} from './rune-engine.mjs';
import {FLAMES, clamp, lerp, drawSky} from './isles-art.mjs';
import {makeVaultArt, bakeRoom, drawPlate, drawBars, drawLever, drawPlanks, drawTablet, drawInner, drawDoor, doorway, drawHeroes, drawPath} from './vault-art.mjs';
import {createScene, ease} from './isles-kit.mjs';

const STRONGER = ['', 'Bigger stones! You’re opening doors like a pro.', 'Trickier doors now. Think about what comes first!', 'More signs to choose from. Pick carefully!',
  'Big numbers and sneaky signs. Steady now!', 'The deepest doors in the vault!'];
const NAMES = ['Leo', 'Lamb', 'Tally'], STEP = .15;

export function mountVault(host, level, api) {
  const chamber = level.chamber, c = level.index, sound = api.sound, r = level.rng, last = chamber === CHAMBERS.at(-1), rooms = last ? 1 : 2, order = r() < .5 ? [0, 1] : [1, 0];
  let q = null, roomNo = -1, doorNo = 0, done = 0, s = null, got = [], set = [], hero = LEO, goal = null, turn = 0, moving = null, phase = 'play', script = null, saved = null;
  let steps = 0, extra = 0, target = 0, slips = 0, misses = 0, hover = -1, baked = null, can = new Set(), faces = [1, 1, 1], openH = 0, openQ = 0, openB = 0, openD = 0, openGate = 0, rattle = 0, flame = 0, veil = 1, flying = [];
  const st = createScene(host, api, {
    key:'kh-royals-cloud-isles-vault-v1', parts:2, part:'doors', carry:true, meter:'Runes', stronger:STRONGER, eased:'Simpler stones for a while.', picks:'Heroes',
    log:'<div class="rv-frame"><p class="wp-sum rv-eq" role="group" aria-label="The door’s sum"></p><button type="button" class="button gold rv-try">Try the door</button></div><div class="rv-tray"><div class="rv-stones" role="group" aria-label="Stones you carry"></div><p class="rv-why" aria-hidden="true"></p></div>',
    size(W, wide) {
      const T = wide ? Math.floor(Math.min((W - 24) * .635 / COLS, clamp(innerHeight * .078, 44, 66))) : Math.floor(Math.min((W - 68) / ROWS, clamp(innerHeight * .05, 34, 46)));
      return {T, H:wide ? ROWS * T + Math.round(T * .75) : COLS * T + 64 + Math.round(T * .62), k:wide ? clamp(W / 900, .72, 1.08) : .78, s:.5};
    },
    art:() => makeVaultArt(chamber.sky, st.k, st.dpr), step, draw, idle:() => phase === 'play' && !moving && !goal && !script, storm:stormHits, stormAt:() => -34 * st.k,
    hoot() {api.say('Hoot! The storm is getting close to the temple!');}, resized() {baked = null; place();}
  });
  const {$} = st, eq = $('.rv-eq'), tray = $('.rv-stones'), why = $('.rv-why'), go = $('.rv-try');
  st.scene.classList.add('rv-scene'); $('.wp-log').classList.add('rv-log');
  st.box.innerHTML = NAMES.map((n, i) => '<button type="button" class="rv-hero" data-hero="'+i+'" data-key="'+(i + 1)+'" aria-pressed="false" aria-label="'+(i ? HEROES[i] : 'Leo')+'"><span>'+n+'</span></button>').join('')+'<p class="rv-steps"></p><button type="button" class="rv-again" aria-label="Start this door over"><i aria-hidden="true">↺</i><span>Start over</span></button>';
  const chips = [...st.box.querySelectorAll('.rv-hero')], count = $('.rv-steps'), again = $('.rv-again');

  // ---------- Where things are on the screen ----------
  // On a phone the room is turned so the door is at the top.
  const layout = () => {
    const {W, H, T, wide} = st, gx = wide ? 12 : 5, gy = wide ? Math.round(T * .46) : 64 + Math.round(T * .4), right = gx + COLS * T + 14;
    return {gx, gy, right, side:W - right - 8, at:i => {const x = i % COLS, y = Math.floor(i / COLS); return wide ? {x:gx + x * T, y:gy + y * T} : {x:gx + y * T, y:gy + (COLS - 1 - x) * T};},
      tile(px, py) {const a = Math.floor((px - gx) / T), b = Math.floor((py - gy) / T), x = wide ? a : COLS - 1 - b, y = wide ? b : a; return x >= 0 && x < COLS && y >= 0 && y < ROWS ? y * COLS + x : -1;}};
  };
  const near = i => {const x = i % COLS, y = Math.floor(i / COLS), t = (a, b) => a >= 0 && a < COLS && b >= 0 && b < ROWS ? b * COLS + a : -1; return st.wide ? [t(x, y - 1), t(x + 1, y), t(x, y + 1), t(x - 1, y)] : [t(x + 1, y), t(x, y + 1), t(x - 1, y), t(x, y - 1)];};
  const door = () => q.doors[doorNo], foot = i => {const p = layout().at(i); return {x:p.x + st.T * .5, y:p.y + st.T * .74};};
  const region = () => {const L = layout(), {W, H, wide, k} = st; return wide ? {x:L.right, y:46, w:L.side, h:H - 46 - 148 * Math.min(1, k * 1.05), cx:L.right + L.side / 2, wide} : {x:0, y:0, w:W, h:62, cx:L.gx + ROWS * st.T / 2, wide};};
  const face = i => {const b = chips[i]; return {x:b.offsetLeft + b.offsetWidth / 2, y:b.offsetTop, w:b.offsetWidth, h:b.offsetHeight};};
  function place() {
    if (!st.W) return;
    const L = layout(), {W, H, wide} = st; $('.wp-top').style.left = wide ? L.right+'px' : '';
    const w = wide ? Math.min(96, Math.floor((L.side - 12) / 3)) : 52, h = wide ? 82 : 58, x0 = wide ? L.right + (L.side - w * 3 - 12) / 2 : W - 57, y0 = wide ? H - h - 54 : 72;
    chips.forEach((b, i) => {b.style.cssText = 'left:'+(wide ? x0 + i * (w + 6) : x0)+'px;top:'+(wide ? y0 : y0 + i * 63)+'px;width:'+w+'px;height:'+h+'px';});
    count.style.cssText = wide ? 'left:'+L.right+'px;top:'+(H - 47)+'px;width:'+(L.side - 118)+'px;height:38px' : 'left:'+x0+'px;top:'+(y0 + 191)+'px;width:52px;height:54px';
    again.style.cssText = wide ? 'left:'+(W - 122)+'px;top:'+(H - 48)+'px;width:112px;height:40px' : 'left:'+x0+'px;top:'+(y0 + 251)+'px;width:52px;height:46px';
  }

  // ---------- Rooms and doors ----------
  function enter() {
    roomNo++; doorNo = 0; q = makeRoom(r, chamber, c, st.coach.step, last ? undefined : order[roomNo]); target += q.goal;
    s = {at:q.room.start.slice(), lever:false, inner:false}; got = []; hero = LEO; openH = openQ = openB = openD = openGate = 0; baked = null; hover = -1; faces = [1, 1, 1];
    st.run(.45, u => {veil = 1 - u;}); ready();
  }
  function ready() {
    set = door().need.map(() => null); goal = null; turn = 0; phase = 'play'; misses = 0; slips = 0;
    saved = {s:{...s, at:s.at.slice()}, got:got.slice(), steps, hero};
    st.calm(patience(api.option()), st.front); st.lamps(done); look(); sync();
  }
  const look = () => {can = reach(q.room, s, hero);};
  const ask = () => {const d = door(), n = done === 0 ? '' : last ? 'The first door is open, and your stones are back! ' : 'Another room! '; return n+'This door needs <b>'+say(d.target)+'</b>. Fetch the stones and set them in its frame.';};
  const stone = p => q.stones.find(z => z.place === p), kind = i => door().frame.filter(t => t === 'N' || t === 'S')[i];

  // ---------- The frame and the stones ----------
  function sync() {
    if (!q) return;
    const open = phase === 'play' && !st.locked && !st.auto, had = document.activeElement?.dataset?.slot ?? null, held = document.activeElement?.dataset?.stone ?? null;
    if (phase !== 'work') {
      let i = 0; const f = door().frame, two = q.doors.length > 1 ? '<small>Door '+(doorNo + 1)+' of 2</small>' : '';
      eq.innerHTML = two+'<span class="rv-row">'+f.map((t, n) => {
        if (t !== 'N' && t !== 'S') return '<span'+(t === '(' ? ' class="open"' : t === ')' ? ' class="close"' : '')+'>'+say(t)+'</span>';
        const at = i++, v = set[at] ? stone(set[at]).v : null, name = t === 'S' ? 'sign' : 'number';
        return '<button type="button" class="rv-slot'+(t === 'S' ? ' sign' : '')+(v === null ? '' : ' full'+(v < 0 ? ' cold' : ''))+'" data-slot="'+at+'"'+(open && v !== null ? '' : ' disabled')+' aria-label="'+(v === null ? 'Empty '+name+' place' : spoken(v)+', take it back')+'">'+(v === null ? '' : say(v))+'</button>';
      }).join('')+'<span>= <b>'+say(door().target)+'</b></span></span>';
    }
    tray.innerHTML = q.stones.map((z, n) => {
      const have = got.includes(z.place), used = set.includes(z.place);
      return have ? '<button type="button" class="rv-stone'+(isSign(z.v) ? ' sign' : z.v < 0 ? ' cold' : '')+(used ? ' used' : '')+'" data-stone="'+z.place+'" data-key="'+(n + 4)+'"'+(open && !used ? '' : ' disabled')+' aria-label="'+spoken(z.v)+(used ? ', in the frame' : '')+'">'+say(z.v)+'</button>' : '<i class="rv-gap" aria-hidden="true"></i>';
    }).join('');
    if (had !== null || held !== null) (eq.querySelector('[data-slot="'+had+'"]:not(:disabled)') || tray.querySelector('.rv-stone:not(:disabled)') || (go.disabled ? null : go))?.focus({preventScroll:true});
    go.disabled = !open || set.includes(null) || Boolean(moving);
    chips.forEach((b, i) => {b.setAttribute('aria-pressed', String(i === hero)); b.classList.toggle('on', i === hero); b.disabled = !open;});
    const all = steps + extra; count.innerHTML = '<span>Steps</span> <b>'+all+'</b> <span>/ '+target+'</span>'; count.classList.toggle('over', all > target); count.setAttribute('aria-label', all+' steps. A crown needs '+target+' or fewer.');
    again.disabled = !open || Boolean(moving) || steps === saved.steps && !set.some(Boolean);
  }
  function put(place) {
    if (phase !== 'play' || set.includes(place) || !got.includes(place)) return false;
    const want = isSign(stone(place).v) ? 'S' : 'N', spots = set.map((v, i) => i).filter(i => kind(i) === want), at = spots.find(i => !set[i]) ?? (spots.length === 1 ? spots[0] : -1);
    if (at < 0) {api.say(spots.length ? 'The number places are full. Tap one to take its stone back.' : 'This door has no place for a sign.'); return false;}
    set[at] = place; sound.place(); api.touch(); sync(); return true;
  }
  function take(i) {if (phase !== 'play' || !set[i]) return false; set[i] = null; sound.pop(); sync(); return true;}

  // ---------- Walking ----------
  function choose(h) {
    if (h === hero || phase !== 'play') return;
    hero = h; goal = null; turn = 0; hover = -1; sound.tick(); look(); sync();
  }
  function head(tile) {
    if (tile < 0 || q.room.tiles[tile] === '#') return;
    const other = s.at.findIndex((t, i) => t === tile && i !== hero);
    if (s.at[hero] !== tile && other >= 0) {choose(other); return;}
    if (s.at[hero] === tile && !moving) {const under = s.at.findIndex((t, i) => t === tile && i !== hero); if (under >= 0) choose(under); return;}
    if (!moving && !can.has(tile)) {api.say(blocked(q.room, s, hero, tile)); sound.tone(180, .16, 'triangle', .05, 140); return;}
    goal = tile; turn = 0; api.touch(); if (!moving) stride();
  }
  function nudge(d) {
    const to = s.at[hero] + d;
    if (moving) {turn = d; goal = null; return;}
    if (!beside(s.at[hero]).includes(to)) return;
    if (!canEnter(q.room, s, hero, to)) {if (q.room.tiles[to] !== '#') api.say(blocked(q.room, s, hero, to)); sound.tone(180, .1, 'triangle', .04, 150); return;}
    goal = null; api.touch(); go1(to);
  }
  function stride() {
    if (st.dead || phase === 'work' || phase === 'open') return;
    if (script) {const n = script.path.shift(); if (!n) {const end = script.end; script = null; look(); sync(); end(); return;} hero = n[0]; go1(n[1]); return;}
    if (turn) {const d = turn; turn = 0; if (beside(s.at[hero]).includes(s.at[hero] + d) && canEnter(q.room, s, hero, s.at[hero] + d)) {go1(s.at[hero] + d); return;}}
    if (goal === null) {look(); sync(); return;}
    const path = route(q.room, s, hero, goal); if (!path || !path.length) {goal = null; look(); sync(); return;}
    go1(path[0]);
  }
  function go1(to) {
    const h = hero, from = foot(s.at[h]), at = foot(to), before = s; if (Math.abs(at.x - from.x) > 1) faces[h] = at.x > from.x ? 1 : -1;
    moving = {hero:h, from:s.at[h], to, u:0}; if (steps % 2 === 0) sound.tone(h === 0 ? 150 : h === 1 ? 240 : 420, .05, 'sine', .035, h === 2 ? 520 : 110);
    st.run(script ? STEP * 1.25 : STEP, u => {moving.u = u;}, () => {
      moving = null; steps++; s = walk(q.room, s, h, to); arrive(h, to, before); if (!goal && !turn && !script) sync(); else count.querySelector('b').textContent = steps + extra; stride();
    });
  }
  function arrive(h, tile, before) {
    const {room} = q, p = foot(tile);
    for (const z of q.stones) if (z.tile === tile && !got.includes(z.place)) {got.push(z.place); sound.pop(); sound.tone(620, .16, 'sine', .06, 930); st.sparkle(p.x, p.y - st.T * .3, 12, {speed:90, q:4}); flying.push({v:z.v, x:p.x, y:p.y - st.T * .4, t0:st.now}); sync();}
    if (s.lever && !before.lever) {sound.clunk(); sound.play('gear-snap', {delay:.1}); api.say('The bridge comes down!');}
    const held = (tileNo, a) => tileNo >= 0 && a.at.includes(tileNo), H1 = s.at[LEO] === room.heavy, H0 = before.at[LEO] === room.heavy, Q1 = held(room.light, s), Q0 = held(room.light, before);
    if (H1 !== H0 || Q1 !== Q0) {(H1 && !H0) || (Q1 && !Q0) ? sound.play('key-turn', {volume:.7}) : sound.tone(200, .18, 'triangle', .05, 120); if (H1 && !H0) api.say('The big plate sinks, and a gate opens!'); else if (Q1 && !Q0) api.say('The round plate clicks, and a gate opens!');}
    else if (tile === room.heavy && h !== LEO && before.at[h] !== tile) api.say((h === 1 ? 'The lamb is' : 'Tally is')+' too light for the big plate. It needs Leo!');
  }
  function restart() {
    if (phase !== 'play' || moving || st.auto) return;
    s = {...saved.s, at:saved.s.at.slice()}; got = saved.got.slice(); steps = saved.steps; hero = saved.hero; set = set.map(() => null); goal = null; turn = 0; sound.whoosh(); look(); sync(); api.say(extra ? 'Back to the start. Steps for wrong tries still count.' : 'Back to the start. Plan your path!');
  }

  // ---------- Trying the door ----------
  function piece(t, i, all) {return typeof t === 'number' && t < 0 && i && all[i - 1] !== '(' ? '('+say(t)+')' : say(t);}
  function show(tokens, from = -1, to = -1, tail = '') {
    eq.innerHTML = '<span class="rv-row">'+tokens.map((t, i) => (i === from ? '<b class="hot">' : '')+'<span'+(t === '(' ? ' class="open"' : t === ')' ? ' class="close"' : '')+'>'+piece(t, i, tokens)+'</span>'+(i === to ? '</b>' : '')).join('')+tail+'</span>';
  }
  function test() {
    if (phase !== 'play' || set.includes(null) || moving) return;
    const values = set.map(p => stone(p).v), tokens = fill(door(), values), {steps:parts, value} = work(tokens), right = opens(door(), values), pace = right ? .75 : 1.35;
    phase = 'work'; goal = null; api.touch(); sync(); sound.clunk(); tray.classList.add('off'); why.classList.add('on'); show(tokens);
    let at = .35;
    parts.forEach((p, i) => {
      st.later(at, () => {show(p.tokens, p.from, p.to); why.textContent = reason(p, i, parts); sound.tone(360 + i * 90, .12, 'sine', .06); rattle = .25;}); at += pace;
      st.later(at, () => {show(parts[i + 1]?.tokens || [value]); sound.pop();}); at += pace * .45;
    });
    const say1 = write(tokens)+' = '+say(value);
    st.later(at, () => {
      show(tokens, -1, -1, '<span class="'+(right ? 'yes' : 'no')+'">= '+say(value)+'</span>'); why.textContent = right ? 'It opens!' : '';
      if (right) opened(say1); else refused(values);
    });
  }
  function refused(values) {
    rattle = 1; st.run(.8, u => {rattle = 1 - u;}); st.shake = api.reduced ? 0 : .5; extra += PENALTY; misses++; slips++; st.slip(); st.pose('hurt', .7);
    api.miss(wrong(door(), values), tip(door(), q.stones, slips));
    st.later(1.7, () => {if (st.dead) return; phase = 'play'; tray.classList.remove('off'); why.classList.remove('on'); why.textContent = ''; set = set.map(() => null); sync(); st.banner('+'+PENALTY+' steps');});
  }
  function opened(line) {
    const inner = q.doors.length > 1 && doorNo === 0, a = doorway(region()), clean = !st.auto && !misses, end = !inner && last;
    phase = 'open'; done++; sound.yes(); sound.play('armor-upgrade', {delay:.15, volume:.6}); st.cheer = 1; st.pose('cheer', 1.2);
    api.say(line+'. '+(inner ? 'The first door rumbles open!' : end ? 'The great door opens…' : 'The door slides open!'), 'right'); st.pass(clean); st.lamps(done); st.front = 0;
    if (inner) {
      const p = layout().at(q.room.tiles.indexOf('d')); st.sparkle(p.x + st.T / 2, p.y + st.T / 2, 24, {speed:150});
      st.run(.9, u => {openD = ease(u);}, () => {s.inner = true; doorNo = 1; tray.classList.remove('off'); why.classList.remove('on'); st.auto = false; api.fresh(); ready(); api.say(ask());}, .2); return;
    }
    st.sparkle(a.x + a.w / 2, a.y + a.h * .55, 26, {rx:a.w * .3, ry:a.h * .25, speed:170});
    st.run(1.1, u => {openGate = ease(u); if (end) flame = clamp(u * 1.6 - .6);}, () => {
      if (end) {sound.play('treasure'); st.sparkle(a.x + a.w / 2, a.y + a.h * .5, 30, {speed:200, colors:[FLAMES.violet[1], FLAMES.violet[2]], q:7}); st.later(1.1, finish); return;}
      if (roomNo + 1 >= rooms) {st.later(.6, finish); return;}
      st.run(.5, u => {veil = u;}, () => {tray.classList.remove('off'); why.classList.remove('on'); st.auto = false; api.fresh(); enter(); api.say(ask());}, .7);
    }, .2);
  }
  function finish() {
    const all = steps + extra, crown = all <= target; phase = 'done'; st.limit = 0; st.finish(level.index === 0, crown && !extra && !api.showed());
    api.win({stat:all+' / '+target, label:'Steps', crown, note:'Every step counted!', again:'Can you do it in '+target+' steps or fewer?', title:last ? 'The violet flame!' : undefined,
      praise:last ? 'The violet flame of the Rune Vault is yours!' : 'The way to the next chamber is open.', delay:last ? 1100 : 600});
  }
  function stormHits() {
    const p = foot(s.at[hero]); st.strike(p.x, p.y); extra += PENALTY; st.front = 0; st.calm(patience(api.option()), 0); st.pose('hurt', .8); api.touch(); sync();
    api.say('Lightning! The storm cost you '+PENALTY+' steps. Here it comes again!');
  }

  // ---------- Every frame ----------
  function step(dt) {
    if (!q) return;
    const move = (now, to) => Math.abs(to - now) < .004 ? to : lerp(now, to, api.reduced ? 1 : Math.min(1, dt * 9));
    openH = move(openH, s.at[LEO] === q.room.heavy ? 1 : 0); openQ = move(openQ, s.at.includes(q.room.light) ? 1 : 0); openB = move(openB, s.lever ? 1 : 0);
    flying = flying.filter(f => st.now - f.t0 < .55); if (phase !== 'work' && rattle < .02) rattle = 0; else if (phase === 'work' && rattle < .5) rattle = Math.max(0, rattle - dt);
  }
  function draw(c2) {
    const {W, H, k, art, T} = st, L = layout(), t = st.now, quiet = st.reduced;
    drawSky(c2, art, {W, H, k, t, quiet, flash:0, y0:H + 40 * k, scroll:quiet ? 0 : t * 5 * k});
    if (!q) return;
    const D = region(), G = {T, W, H, at:L.at, near};
    drawDoor(c2, art, D, k, {open:openGate, text:say(q.doors.at(-1).target), live:doorNo === q.doors.length - 1, rattle:doorNo === q.doors.length - 1 ? rattle : 0, flame, t, quiet});
    if (!baked || baked.width !== Math.round(W * st.dpr)) baked = bakeRoom(art, q.room, G, st.dpr);
    c2.drawImage(baked, 0, 0, W, H);
    const tiles = q.room.tiles, active = phase === 'play' && !st.auto && !st.locked;
    if (active && !moving) for (const i of can) {const p = L.at(i); c2.fillStyle = 'rgba(255,255,255,.85)'; c2.strokeStyle = art.stone.rune; c2.lineWidth = T * .035; c2.beginPath(); c2.arc(p.x + T / 2, p.y + T / 2, T * .075, 0, Math.PI * 2); c2.fill(); c2.stroke();}
    tiles.forEach((kind2, i) => {
      const p = L.at(i);
      if (kind2 === 'H') drawPlate(c2, p.x, p.y, T, true, s.at[LEO] === i, t); else if (kind2 === 'p') drawPlate(c2, p.x, p.y, T, false, s.at.includes(i), t);
      else if (kind2 === 'b') drawPlanks(c2, p.x, p.y, T, openB, across(i)); else if (kind2 === 'L') drawLever(c2, p.x, p.y, T, openB, quiet ? 0 : t);
    });
    // Gates, doors, stones and heroes overlap, so they are drawn from the back to the front.
    const things = []; const lead = hover >= 0 && active && !moving && can.has(hover) && hover !== s.at[hero] ? route(q.room, s, hero, hover) : null;
    if (lead?.length) drawPath(c2, lead.map(i => {const p = L.at(i); return [p.x + T / 2, p.y + T / 2];}), T, t, quiet);
    tiles.forEach((kind2, i) => {const p = L.at(i); if (kind2 === 'h') things.push([p.y + T * .8, () => drawBars(c2, p.x, p.y, T, true, openH)]); else if (kind2 === 'q') things.push([p.y + T * .8, () => drawBars(c2, p.x, p.y, T, false, openQ)]); else if (kind2 === 'd') things.push([p.y + T * .8, () => drawInner(c2, p.x, p.y, T, openD, say(q.doors[0].target), t, art.stone.rune)]);});
    for (const z of q.stones) if (!got.includes(z.place)) {const p = L.at(z.tile), bob = quiet ? 0 : Math.sin(t * 2.2 + z.tile) * T * .04; things.push([p.y + T * .5, () => {c2.fillStyle = 'rgba(20,16,50,.25)'; c2.beginPath(); c2.ellipse(p.x + T / 2, p.y + T * .84, T * .24, T * .07, 0, 0, Math.PI * 2); c2.fill(); drawTablet(c2, p.x + T / 2, p.y + T * .46 + bob, T * .29, z.v, t, .55);}]);}
    const pose = st.ship(), spread = [[0, 0], [T * .2, T * .06], [-T * .2, -T * .06]];
    s.at.forEach((tile, i) => {
      const run = moving?.hero === i, a = foot(tile), b = run ? foot(moving.to) : a, share = !run && s.at.filter(n => n === tile).length > 1 ? spread[i] : [0, 0], gap = tiles[tile] === 'g' || run && tiles[moving.to] === 'g' ? T * .1 : 0;
      things.push([lerp(a.y, b.y, run ? moving.u : 0) + .1 + share[1], () => drawHeroes(c2, [{hero:i, x:lerp(a.x, b.x, run ? moving.u : 0) + share[0], y:lerp(a.y, b.y, run ? moving.u : 0) + share[1] + gap, face:faces[i], run, on:i === hero && phase !== 'done'}], T, {t, quiet, cheer:st.cheer, move:pose.move, moveK:pose.moveK, sad:rattle > .5 || st.limit && st.front / st.limit > .72})]);
    });
    things.sort((a, b) => a[0] - b[0]).forEach(z => z[1]());
    for (const f of flying) {const u = (t - f.t0) / .55; c2.globalAlpha = 1 - u * u; drawTablet(c2, lerp(f.x, W * .5, u * u), lerp(f.y, H + 20, u * u) - Math.sin(u * Math.PI) * 50 * k, T * .3, f.v, t, .6); c2.globalAlpha = 1;}
    // The three heroes' faces on their buttons.
    chips.forEach((b, i) => {const f = face(i), top = st.wide ? 7 : 5; c2.save(); c2.globalAlpha = i === hero ? 1 : .82; drawHeroes(c2, [{hero:i, x:f.x, y:f.y + f.h - (st.wide ? 25 : 8), face:1, run:false, on:false}], (f.h - top - (st.wide ? 21 : 3)) / (i === 0 ? 1.34 : i === 1 ? .84 : .98), {t:i === hero ? t : 0, quiet:quiet || i !== hero, cheer:0}); c2.restore();});
    if (veil > 0) {c2.fillStyle = 'rgba(16,14,40,'+veil+')'; c2.fillRect(-10, -10, W + 20, H + 20);}
  }
  const across = i => {const [up, right, down, left] = near(i), solid = n => n < 0 || '#g'.includes(q.room.tiles[n]); return !solid(left) || !solid(right) ? !(solid(left) && solid(right)) && (solid(up) || solid(down) || !solid(left) && !solid(right)) : false;};

  // ---------- Start ----------
  const spot = event => {const b = st.scene.getBoundingClientRect(); return layout().tile(event.clientX - b.left - st.scene.clientLeft, event.clientY - b.top - st.scene.clientTop);}, able = () => phase === 'play' && !st.locked && !st.auto, on = {signal:st.signal};
  st.scene.addEventListener('click', event => {if (!able() || event.target.closest('button')) return; head(spot(event));}, on);
  st.scene.addEventListener('pointermove', event => {hover = event.pointerType === 'mouse' && !event.target.closest('button') ? spot(event) : -1; st.scene.style.cursor = hover >= 0 && able() && (can.has(hover) || s.at.includes(hover)) ? 'pointer' : '';}, on);
  st.scene.addEventListener('pointerleave', () => {hover = -1;}, on);
  chips.forEach((b, i) => b.addEventListener('click', () => {if (able()) choose(i);}, on));
  eq.addEventListener('click', event => {const b = event.target.closest('[data-slot]'); if (b && able()) take(Number(b.dataset.slot));}, on);
  tray.addEventListener('click', event => {const b = event.target.closest('[data-stone]'); if (b && able()) put(b.dataset.stone);}, on);
  go.addEventListener('click', () => {if (able()) test();}, on); again.addEventListener('click', () => {if (able()) restart();}, on);
  enter(); st.start(); place(); sync();
  return {
    guide:'Keys: 1, 2 and 3 pick a hero, arrows walk, 4 to 9 set a stone, Enter tries the door.',
    shown:'',
    show() {
      st.auto = true; goal = null; turn = 0; sync(); st.later(.02, () => api.say('Watch how Leo’s crew does it. (No crown for this chamber.)'));
      const run = () => {
        if (st.dead) return; if (phase !== 'play' || moving) {st.later(.3, run); return;}
        set = set.map(() => null); sync(); const need = door().need.filter(p => !got.includes(p)), path = solve(q.room, s, need.map(p => stone(p).tile));
        script = {path, end() {
          const list = answer(door(), q.stones); list.forEach((p, i) => st.later(.4 + i * .5, () => {set[i] = p; sound.place(); sync();}));
          st.later(.7 + list.length * .5, () => {const v = fill(door(), list.map(p => stone(p).v)); api.say(write(v)+' makes '+say(door().target)+'. Watch the order!'); test();});
        }};
        stride();
      };
      run();
    },
    key(event) {
      if (st.locked || st.auto) return false;
      if (/^(Arrow|[1-9]$|Tab)/.test(event.key)) host.classList.add('wp-keys');
      const n = Number(event.key), way = {ArrowRight:st.wide ? 1 : COLS, ArrowLeft:st.wide ? -1 : -COLS, ArrowUp:st.wide ? -COLS : 1, ArrowDown:st.wide ? COLS : -1}[event.key];
      if (way && phase === 'play') {nudge(way); return true;}
      if (event.key !== ' ' && n >= 1 && n <= 3) {choose(n - 1); return true;}
      if (n >= 4 && n <= 9) {const z = q.stones[n - 4]; if (z) set.includes(z.place) ? take(set.indexOf(z.place)) : put(z.place); return true;}
      if (event.key === 'Backspace') {for (let i = set.length - 1; i >= 0; i--) if (set[i]) {take(i); break;} return true;}
      if ((event.key === 'Enter' || event.key === ' ') && event.target.tagName !== 'BUTTON') {if (!go.disabled) test(); return true;}
      return false;
    },
    lock(on2) {const opening = st.locked && !on2; st.locked = on2; sync(); if (opening && phase === 'play') st.calm(patience(api.option()), st.front);},
    destroy:st.destroy
  };
}
