import {TOWERS, CASTLES, makeTower, newSeed, strike, mathText, roomName} from './climb-engine.mjs';
import {H, layout, leoSpot, occupantSpot, cageSpot, leoHeight, monsterSize, paintBackdrop, drawOccupant, drawLeo, drawCage, drawTorches,
  badge, badgeFor, highlight, drawEffects, preload} from './climb-art.mjs';

const CASTLE_KEY = 'kh-royals-castle-climb-castle-v1';
const BEST_KEY = 'kh-royals-castle-climb-best-v1';
const SOUND_KEY = 'kh-royals-castle-climb-sound-v1';
const artwork = {
  sword:'<path d="M21 3l-1.2 4.6L10.5 17 7 13.5l9.4-9.3z"/><path d="m5 12 7 7M7.6 16.4 3.5 20.5"/>',
  crown:'<path d="m3 7 5 4 4-7 4 7 5-4-3 11H6zm4 14h10"/>',
  tower:'<path d="M5 21V9h14v12M5 9V4h3v2h3V4h2v2h3V4h3v5M10 21v-5a2 2 0 0 1 4 0v5"/>',
  restart:'<path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 4v4.5h4.5"/>',
  sound:'<path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" stroke="none"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
  mute:'<path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" stroke="none"/><path d="m16.5 9.5 5 5m0-5-5 5"/>'
};
function icon(type) {
  return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">'+artwork[type]+'</svg>';
}
function savedCastle() {
  try {const n = Number(localStorage.getItem(CASTLE_KEY)); return Number.isInteger(n) && n >= 0 && n < CASTLES.length ? n : 0;} catch {return 0;}
}
function rememberCastle(n) {try {localStorage.setItem(CASTLE_KEY, String(n));} catch {}}
// Best result per castle: towers cleared on the first try, 0 to 5.
function bestScores() {
  try {
    const saved = JSON.parse(localStorage.getItem(BEST_KEY)) || {};
    return CASTLES.map((_, i) => {const n = saved[i]; return Number.isInteger(n) && n >= 0 && n <= TOWERS ? n : null;});
  } catch {return CASTLES.map(() => null);}
}
function rememberBest(castle, score) {
  const best = bestScores();
  if (best[castle] !== null && score <= best[castle]) return false;
  best[castle] = score;
  try {localStorage.setItem(BEST_KEY, JSON.stringify(Object.fromEntries(best.map((n, i) => [i, n]))));} catch {}
  return true;
}

// Small synthesized sounds: a hop, a sword swipe, a power-up chime, a bonk and short fanfares.
function createSound() {
  let on = true, audio = null;
  try {on = localStorage.getItem(SOUND_KEY) !== 'off';} catch {}
  function context() {
    if (!on) return null;
    try {
      audio ??= new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
    } catch {return null;}
    return audio;
  }
  function tone(a, freq, start, length, type = 'triangle', volume = .12, slide = freq) {
    const osc = a.createOscillator(), gain = a.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start); osc.frequency.exponentialRampToValueAtTime(slide, start + length);
    gain.gain.setValueAtTime(.0001, start); gain.gain.exponentialRampToValueAtTime(volume, start + .015);
    gain.gain.exponentialRampToValueAtTime(.0001, start + length);
    osc.connect(gain).connect(a.destination);
    osc.start(start); osc.stop(start + length + .02);
  }
  const play = draw => {const a = context(); if (a) draw(a, a.currentTime);};
  return {
    get on() {return on;},
    toggle() {on = !on; try {localStorage.setItem(SOUND_KEY, on ? 'on' : 'off');} catch {} if (on) context(); return on;},
    unlock() {context();},
    hop() {play((a, t) => tone(a, 300, t, .18, 'sine', .08, 640));},
    swipe() {play((a, t) => {tone(a, 1400, t, .09, 'sawtooth', .04, 500); tone(a, 900, t + .05, .1, 'triangle', .06, 1500);});},
    win() {play((a, t) => [523, 784, 1047].forEach((f, i) => tone(a, f, t + i * .07, .2, 'triangle', .1)));},
    power() {play((a, t) => [659, 880, 1175, 1568].forEach((f, i) => tone(a, f, t + i * .06, .22, 'sine', .08)));},
    bonk() {play((a, t) => {tone(a, 180, t, .3, 'square', .08, 90); tone(a, 120, t + .05, .35, 'sawtooth', .05, 70);});},
    fanfare() {play((a, t) => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(a, f, t + i * .12, i > 3 ? .45 : .2, 'triangle', .11)));},
    close() {audio?.close?.().catch?.(() => {});}
  };
}

export function launchQuest(container, quest, {onComplete, onExit}) {
  let castle = savedCastle(), seed = newSeed(), towerIndex = 0;
  let tower, lay, layer, paintedFor = '', power = 0, shownPower = 0, pulse = 0;
  let leoRoom = null, done = new Set(), results = [], retried = false;
  let anim = null, hover = null, overlay = '', exitCallback = null, modeBeforeExit = '';
  let started = false, finished = false, disposed = false, newBest = false;
  let width = 960, scale = 1, lastFrame = 0, frameId = 0, shake = 0, lastMath = '', usingKeys = false;
  const fx = {particles:[], slashes:[], texts:[]};
  const sound = createSound();
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const events = new AbortController();
  const listen = {signal:events.signal};
  container.innerHTML = `
    <section class="cl" aria-labelledby="cl-title">
      <div class="cl-heading">
        <div><button type="button" class="cl-back" data-action="exit">Game library</button>
          <h1 id="cl-title">Castle <span>Climb</span></h1></div>
        <div class="cl-level"><span data-level></span><strong data-place></strong></div>
      </div>
      <div class="cl-cabinet">
        <div class="cl-hud">
          <div class="cl-power"><img src="assets/leo-knight.jpg" alt="" width="54" height="54">
            <div><small>Leo’s power</small><strong data-power>0</strong></div></div>
          <div class="cl-math"><small>Last move</small><strong data-math></strong></div>
          <div class="cl-meter"><div><small>Towers</small><span data-count></span></div><div class="cl-slots" aria-hidden="true">${'<i></i>'.repeat(TOWERS)}</div></div>
          <div class="cl-tools">
            <button type="button" class="cl-tool" data-action="restart" aria-label="Start this tower over" title="Start this tower over">${icon('restart')}</button>
            <button type="button" class="cl-tool" data-action="sound"></button>
          </div>
        </div>
        <div class="cl-stage">
          <canvas aria-hidden="true">Play Castle Climb using a browser that supports canvas.</canvas>
          <div class="cl-rooms" role="group" aria-label="Tower rooms" tabindex="-1"></div>
          <div class="cl-overlay" hidden><div class="cl-panel" role="group" aria-labelledby="cl-overlay-title"></div></div>
        </div>
        <div class="cl-comms"><span class="cl-comms-mark" aria-hidden="true">${icon('sword')}</span><p data-message role="status" aria-live="polite"></p></div>
      </div>
      <p class="cl-key-guide"><span>${icon('tower')} Tap or click a room to send Leo in</span><span><kbd>Tab</kbd> then <kbd>Enter</kbd> Pick a room with the keyboard</span></p>
    </section>`;
  const root = container.querySelector('.cl');
  const el = selector => root.querySelector(selector);
  const canvas = el('canvas'), ctx = canvas.getContext('2d');
  const stage = el('.cl-stage'), cover = el('.cl-overlay'), panel = el('.cl-panel'), roomLayer = el('.cl-rooms');
  const message = el('[data-message]'), soundButton = el('[data-action="sound"]'), powerBox = el('.cl-power');
  const slots = [...root.querySelectorAll('.cl-slots i')];

  function showSound() {
    soundButton.innerHTML = icon(sound.on ? 'sound' : 'mute');
    soundButton.setAttribute('aria-label', sound.on ? 'Turn sound off' : 'Turn sound on');
    soundButton.title = sound.on ? 'Sound on' : 'Sound off';
    soundButton.setAttribute('aria-pressed', String(!sound.on));
  }
  function say(text, tone = '') {
    message.textContent = text;
    el('.cl-comms').classList.toggle('cl-correction', tone === 'wrong');
    el('.cl-comms').classList.toggle('cl-praise', tone === 'right');
  }
  const startHint = () => towerIndex === 0 && castle === 0
    ? 'Tap a room. Leo beats a monster only if its number is lower than his power.'
    : 'Pick a room Leo can beat. Grow stronger before you face the boss at the top.';

  // ---------- Towers ----------
  function buildTower(index, keepRetry = false) {
    towerIndex = index;
    tower = makeTower(castle, index, seed);
    power = shownPower = tower.start;
    leoRoom = null; done = new Set(); anim = null; hover = null; lastMath = '';
    retried = keepRetry;
    fx.particles = []; fx.slashes = []; fx.texts = [];
    paintedFor = '';
    // Clear the last tower's buttons first: the new tower may have fewer rooms.
    roomLayer.replaceChildren();
    relayout();
    makeRoomButtons();
    syncHud();
    say(startHint());
  }
  function relayout() {
    if (!tower) return;
    lay = layout(tower, width);
    const key = castle+'|'+towerIndex+'|'+seed+'|'+width.toFixed(1)+'|'+scale.toFixed(3);
    if (key !== paintedFor) {paintedFor = key; layer = paintBackdrop(tower, lay, castle, scale);}
    placeRoomButtons();
  }
  function roomLabel(room) {
    const floor = room.kind === 'boss' ? 'Top of the tower' : 'Floor '+(room.floor + 1)+(tower.cols > 1 ? (room.col ? ', right' : ', left') : '');
    if (done.has(room.id)) return floor+': empty';
    if (room.kind === 'item') return floor+': '+(room.op === 'add' ? 'sword, adds '+room.value : 'potion, multiplies by '+room.value);
    return floor+': '+roomName(room)+', power '+room.label;
  }
  function makeRoomButtons() {
    roomLayer.innerHTML = tower.rooms.map(room => '<button type="button" class="cl-room" data-room="'+room.id+'"></button>').join('');
    placeRoomButtons();
    syncRoomButtons();
  }
  function placeRoomButtons() {
    if (!lay) return;
    const k = stage.clientHeight / H;
    roomLayer.querySelectorAll('[data-room]').forEach(button => {
      const r = lay.rooms[Number(button.dataset.room)];
      if (!r) return;
      Object.assign(button.style, {left:r.x * k+'px', top:r.y * k+'px', width:r.w * k+'px', height:r.h * k+'px'});
    });
  }
  function syncRoomButtons() {
    const busy = Boolean(anim) || Boolean(overlay) || !started;
    roomLayer.querySelectorAll('[data-room]').forEach(button => {
      const room = tower.rooms[Number(button.dataset.room)];
      button.disabled = busy || done.has(room.id) || leoRoom === room.id;
      button.setAttribute('aria-label', roomLabel(room));
    });
  }
  function syncHud() {
    el('[data-level]').textContent = 'Castle '+(castle + 1)+' · Tower '+(towerIndex + 1)+' of '+TOWERS;
    el('[data-place]').textContent = CASTLES[castle].name;
    el('[data-power]').textContent = String(Math.round(shownPower));
    el('[data-math]').textContent = lastMath || '–';
    el('[data-count]').textContent = results.length+' / '+TOWERS;
    slots.forEach((slot, i) => slot.className = results[i] || (i === towerIndex && started && !finished ? 'now' : ''));
    el('[data-action="restart"]').disabled = !started || finished || Boolean(overlay) || Boolean(anim) || (!done.size && leoRoom === null);
  }
  function bump() {powerBox.classList.remove('cl-bump'); void powerBox.offsetWidth; powerBox.classList.add('cl-bump');}

  // ---------- Turns ----------
  function choose(id) {
    if (anim || overlay || !started || done.has(id) || leoRoom === id) return;
    sound.unlock(); sound.hop();
    anim = {type:'jump', t:0, dur:.55, from:leoRoom, to:id};
    hover = null;
    syncRoomButtons(); syncHud();
  }
  function burst(x, y, colors, n = 16, star = true) {
    if (reducedMotion.matches) n = Math.ceil(n / 3);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = 120 + Math.random() * 260;
      fx.particles.push({x, y, vx:Math.cos(a) * v, vy:Math.sin(a) * v - 120, age:0, life:.6 + Math.random() * .5, size:5 + Math.random() * 7, color:colors[i % colors.length], star});
    }
  }
  function floatText(text, x, y, color, size = 34) {fx.texts.push({text, x, y, color, size, age:0, life:1.2});}
  function factNote(room) {return room.label === String(room.value) ? '' : room.label+' = '+room.value+'. ';}
  function finish(a) {
    const room = tower.rooms[a.to];
    if (a.type === 'jump') {
      leoRoom = a.to;
      if (room.kind === 'item') {
        const before = power, out = strike(power, room);
        power = out.power; lastMath = mathText(before, room, power);
        anim = {type:'collect', t:0, dur:.7, to:a.to};
        sound.power();
        const p = leoSpot(lay, a.to);
        floatText(room.label, p.x, p.y - leoHeight(lay) - 40, room.op === 'add' ? '#7ff0b8' : '#d7b8ff');
        say((room.op === 'add' ? 'A sword! ' : room.value === 3 ? 'A tripling potion! ' : 'A doubling potion! ')+lastMath+'.', 'right');
      } else {
        anim = {type:'clash', t:0, dur:.4, to:a.to};
        sound.swipe();
        const p = occupantSpot(lay, a.to), s = monsterSize(lay, room);
        fx.slashes.push({x:p.x, y:p.y - s * .5, size:s * 1.3, angle:-.4, age:0, life:.3});
      }
    } else if (a.type === 'clash') {
      const before = power, out = strike(power, room);
      if (out.win) {
        power = out.power; lastMath = mathText(before, room, power);
        anim = {type:'defeat', t:0, dur:room.kind === 'boss' ? .9 : .7, to:a.to};
        sound.win();
        const p = occupantSpot(lay, a.to), s = monsterSize(lay, room);
        burst(p.x, p.y - s * .5, ['#ffd044', '#fff6c4', '#ff9bd2', '#81e6af']);
        const leo = leoSpot(lay, a.to);
        floatText('+'+room.value, leo.x, leo.y - leoHeight(lay) - 40, '#ffd044');
        say(room.kind === 'boss'
          ? factNote(room)+room.value+' is less than '+before+'. Leo beat the boss! '+lastMath+'.'
          : factNote(room)+room.value+' is less than '+before+', so Leo wins! '+lastMath+'.', 'right');
      } else {
        anim = {type:'hit', t:0, dur:.5, to:a.to, before};
        sound.bonk();
        shake = reducedMotion.matches ? 0 : 1;
        try {navigator.vibrate?.(80);} catch {}
      }
    } else if (a.type === 'collect' || a.type === 'defeat') {
      done.add(a.to);
      if (room.kind === 'boss') {
        anim = {type:'free', t:0, dur:1.7, to:a.to};
        sound.fanfare();
        const p = cageSpot(lay);
        burst(p.x, p.y - lay.roomH * .4, ['#ffd044', '#fff', '#71dbff', '#ff9bd2'], 28);
      } else anim = null;
    } else if (a.type === 'hit') {
      anim = {type:'knock', t:0, dur:.75, from:a.to, to:a.to, before:a.before};
    } else if (a.type === 'knock') {
      anim = null;
      leoRoom = null;
      lost(room, a.before);
    } else if (a.type === 'free') {
      anim = null;
      towerWon();
    }
    syncRoomButtons(); syncHud();
    // The room Leo just cleared is now disabled; keep focus inside the tower.
    if (!anim && !overlay && (!root.contains(document.activeElement) || document.activeElement.disabled)) focusTower();
  }
  // Keyboard players land on the first open room; after a tap, focus rests on the tower itself, so no room looks picked.
  function focusTower() {
    const first = usingKeys && roomLayer.querySelector('button:not(:disabled)');
    (first || roomLayer).focus({preventScroll:true});
  }
  function lost(room, before) {
    retried = true;
    const what = room.kind === 'boss' ? 'The boss' : 'The '+roomName(room);
    const compare = room.value === before ? 'is the same as' : 'is more than';
    const detail = what+'’s '+(room.label === String(room.value) ? room.value : room.label+' = '+room.value)+' '+compare+' Leo’s '+before+'.';
    const tip = room.kind === 'boss' && done.size < tower.rooms.length - 1
      ? 'Beat the other rooms first to grow stronger.'
      : tower.rooms.some(r => r.op === 'times') && done.size === tower.rooms.length - 1
        ? 'Tip: drink potions after Leo has grown, so they multiply more power.'
        : 'Leo needs a higher number than the monster. Try smaller monsters first.';
    say(detail+' '+tip, 'wrong');
    changeOverlay('lost', '', {detail, tip});
  }
  function towerWon() {
    results[towerIndex] = retried ? 'retry' : 'clean';
    if (towerIndex === TOWERS - 1) {
      finished = true;
      const clean = results.filter(r => r === 'clean').length;
      newBest = rememberBest(castle, clean);
      onComplete(clean);
      rememberCastle(castle === CASTLES.length - 1 ? castle : castle + 1);
      changeOverlay('castle');
    } else changeOverlay('tower');
  }

  // ---------- Overlay screens ----------
  function picker() {
    const best = bestScores();
    return '<div class="cl-picker" role="group" aria-label="Choose a castle">'+CASTLES.map((item, i) =>
      '<button type="button" data-pick="'+i+'" aria-pressed="'+(castle === i)+'"><small>Castle '+(i + 1)+'</small><b>'+item.name+'</b><span>'+item.skill+'</span>'+
      (best[i] !== null ? '<em>Best '+best[i]+' / '+TOWERS+'</em>' : '')+'</button>').join('')+'</div>';
  }
  function rules() {
    return '<ul class="cl-rules">'+
      '<li><b class="cl-chip cl-chip-leo">12</b><span>Leo beats any monster with a <strong>lower</strong> number, and adds its number to his power.</span></li>'+
      '<li><b class="cl-chip cl-chip-add">+5</b><b class="cl-chip cl-chip-times">×2</b><span>Swords add power. Potions multiply it.</span></li>'+
      '<li><b class="cl-chip cl-chip-boss">'+icon('crown')+'</b><span>Beat the boss at the top to free the lamb.</span></li></ul>';
  }
  function changeOverlay(mode, focusSelector, info = {}) {
    overlay = mode;
    cover.hidden = !mode;
    if (!mode) {
      panel.replaceChildren();
      syncRoomButtons(); syncHud();
      focusTower();
      return;
    }
    let title, body, actions, symbol = 'tower';
    const clean = results.filter(r => r === 'clean').length;
    if (mode === 'intro') {
      title = 'Climb the castle!';
      body = rules()+picker();
      actions = '<button class="button gold" data-action="start">'+icon('sword')+' Start climbing</button>';
    } else if (mode === 'lost') {
      symbol = 'sword';
      title = 'Too strong!';
      body = '<p>'+info.detail+'</p><p class="cl-tip">'+info.tip+'</p>';
      actions = '<button class="button gold" data-action="retry">Try this tower again</button><button class="cl-secondary" data-action="exit">Game library</button>';
    } else if (mode === 'tower') {
      symbol = 'crown';
      title = 'Tower '+(towerIndex + 1)+' cleared!';
      body = '<p>Leo freed a lamb with '+power+' power. '+(retried ? 'Cleared after a retry.' : 'First try! +10 XP')+'</p>';
      actions = '<button class="button gold" data-action="next">'+icon('tower')+' Climb tower '+(towerIndex + 2)+'</button>';
    } else if (mode === 'castle') {
      symbol = 'crown';
      title = CASTLES[castle].name+' conquered!';
      const best = bestScores()[castle];
      body = '<div class="cl-final"><small>First-try towers</small><b>'+clean+' / '+TOWERS+'</b>'+(newBest ? '<em>New best!</em>' : best !== null ? '<span>Best '+best+' / '+TOWERS+'</span>' : '')+'</div>'+
        '<p>Leo freed all five lambs · '+clean * 10+' XP</p>';
      const next = castle === CASTLES.length - 1 ? 'Play again' : 'Go to '+CASTLES[castle + 1].name;
      actions = '<button class="button gold" data-action="advance">'+next+'</button><button class="cl-secondary" data-action="exit">Game library</button>';
    } else if (mode === 'exit') {
      title = 'Leave this castle?';
      body = '<p>Leaving now won’t save XP for the towers you have climbed. Finish all five to save it.</p>';
      actions = '<button class="button gold" data-action="stay">Keep playing</button><button class="cl-secondary" data-action="leave">Leave castle</button>';
    }
    panel.innerHTML = '<span class="cl-panel-icon">'+icon(symbol)+'</span><h2 id="cl-overlay-title">'+title+'</h2>'+body+'<div class="cl-panel-actions">'+actions+'</div>';
    panel.querySelector(focusSelector || '.cl-panel-actions button').focus({preventScroll:true});
    syncRoomButtons(); syncHud();
  }
  function newRun(next = castle) {
    castle = next; seed = newSeed(); results = []; finished = false; newBest = false;
    buildTower(0);
  }
  function requestExit(callback = onExit) {
    if (finished || !started || (towerIndex === 0 && !done.size && leoRoom === null && !results.length)) {callback(); return;}
    if (overlay === 'exit') return;
    modeBeforeExit = overlay;
    exitCallback = callback;
    changeOverlay('exit');
  }
  root.addEventListener('click', event => {
    const room = event.target.closest('[data-room]');
    if (room) {choose(Number(room.dataset.room)); return;}
    const pick = event.target.closest('[data-pick]');
    if (pick) {
      const n = Number(pick.dataset.pick);
      if (n !== castle) {newRun(n); rememberCastle(n);}
      changeOverlay('intro', '[data-pick="'+n+'"]');
      return;
    }
    switch (event.target.closest('[data-action]')?.dataset.action) {
      case 'exit': requestExit(); break;
      case 'start': started = true; sound.unlock(); changeOverlay(''); say(startHint()); break;
      case 'retry': buildTower(towerIndex, true); changeOverlay(''); break;
      case 'restart':
        if (anim || overlay) break;
        buildTower(towerIndex, retried || done.size > 0);
        say('Tower '+(towerIndex + 1)+' starts over. '+startHint());
        changeOverlay('');
        break;
      case 'next': buildTower(towerIndex + 1); changeOverlay(''); break;
      case 'advance': newRun(castle === CASTLES.length - 1 ? 0 : castle + 1); started = false; changeOverlay('intro'); break;
      case 'stay': exitCallback = null; changeOverlay(modeBeforeExit); break;
      case 'leave': {const leave = exitCallback; exitCallback = null; leave?.(); break;}
      case 'sound': sound.toggle(); showSound(); break;
    }
  }, listen);
  roomLayer.addEventListener('pointerover', event => {
    const b = event.target.closest('[data-room]'); hover = b && !b.disabled ? Number(b.dataset.room) : null;
  }, listen);
  // Keyboard focus lights a room too, but focus moved by the game itself after a tap does not.
  roomLayer.addEventListener('focusin', event => {
    const b = event.target.closest('[data-room]');
    if (b && !b.disabled && b.matches(':focus-visible')) hover = Number(b.dataset.room);
  }, listen);
  for (const type of ['pointerout', 'focusout']) roomLayer.addEventListener(type, () => {hover = null;}, listen);
  document.querySelector('#help')?.addEventListener('close', () => {if (!overlay) focusTower();}, listen);
  window.addEventListener('keydown', event => {if (event.key === 'Tab' || event.key === 'Enter' || event.key === ' ') usingKeys = true;}, {...listen, capture:true});
  window.addEventListener('pointerdown', () => {usingKeys = false;}, {...listen, capture:true});

  // ---------- Drawing ----------
  const ease = k => k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
  function leoPose() {
    const pose = {rot:0, squash:0, flash:0};
    if (anim?.type === 'jump') {
      const k = ease(Math.min(1, anim.t / anim.dur)), a = leoSpot(lay, anim.from), b = leoSpot(lay, anim.to);
      const lift = 70 + Math.abs(a.y - b.y) * .25;
      return {...pose, x:a.x + (b.x - a.x) * k, y:a.y + (b.y - a.y) * k - Math.sin(Math.PI * k) * lift, squash:-.06 * Math.sin(Math.PI * k)};
    }
    if (anim?.type === 'knock') {
      const k = Math.min(1, anim.t / anim.dur), a = leoSpot(lay, anim.from), b = lay.start;
      return {...pose, x:a.x + (b.x - a.x) * k, y:a.y + (b.y - a.y) * k - Math.sin(Math.PI * k) * 110, rot:-k * Math.PI * 2, flash:.4 * (1 - k)};
    }
    const p = leoSpot(lay, leoRoom);
    if (anim?.type === 'clash') return {...pose, ...p, x:p.x + Math.sin(Math.min(1, anim.t / anim.dur) * Math.PI) * lay.roomW * .12};
    if (anim?.type === 'hit') {const k = anim.t / anim.dur; return {...pose, ...p, x:p.x - Math.sin(k * Math.PI) * 12, flash:.6 * Math.sin(k * Math.PI)};}
    if (anim?.type === 'free') return {...pose, ...p, y:p.y - Math.abs(Math.sin(anim.t * 9)) * 16};
    const land = anim?.type === 'collect' || anim?.type === 'defeat' ? Math.max(0, .1 - anim.t) : 0;
    return {...pose, ...p, squash:land};
  }
  function drawRooms(now) {
    for (const room of tower.rooms) {
      const r = lay.rooms[room.id], isBoss = room.kind === 'boss';
      if (isBoss) {
        const open = done.has(room.id) ? 1 : anim?.type === 'free' && anim.to === room.id ? Math.min(1, anim.t / .6) : 0;
        drawCage(ctx, lay, now, open, anim?.type === 'free' || done.has(room.id));
      }
      if (done.has(room.id)) continue;
      const opts = {};
      if (anim && anim.to === room.id) {
        const k = Math.min(1, anim.t / anim.dur);
        if (anim.type === 'clash') opts.dx = Math.sin(k * Math.PI * 6) * 4;
        if (anim.type === 'defeat') {opts.flash = 1 - k; opts.scale = 1 - k; opts.alpha = 1 - k;}
        if (anim.type === 'hit') opts.dx = -Math.sin(k * Math.PI) * lay.roomW * .18;
        if (anim.type === 'collect') {
          const a = occupantSpot(lay, room.id), b = leoSpot(lay, room.id);
          opts.dx = (b.x - a.x) * ease(k); opts.dy = -leoHeight(lay) * .3 * ease(k); opts.scale = 1 - k * .7; opts.alpha = 1 - k;
        }
      }
      drawOccupant(ctx, lay, room, now, opts);
      if (!(anim && anim.to === room.id && (anim.type === 'defeat' || anim.type === 'collect'))) {
        const p = occupantSpot(lay, room.id), s = monsterSize(lay, room);
        const top = p.y - s * (room.kind === 'item' ? 1.32 : room.kind === 'boss' ? 1.1 : 1);
        const size = Math.max(23, Math.min(36, lay.roomH * (isBoss ? .25 : .23))) * (room.label.length > 6 ? .9 : 1);
        badge(ctx, p.x, Math.max(r.y + size * 1.25, top), room.label, size, badgeFor(room));
      }
    }
  }
  function draw(now) {
    if (!lay || !layer) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const jolt = shake * 10;
    ctx.setTransform(scale, 0, 0, scale, (Math.random() - .5) * jolt * scale, (Math.random() - .5) * jolt * scale);
    ctx.drawImage(layer, 0, 0, layer.width / scale, layer.height / scale);
    drawTorches(ctx, lay, now);
    if (hover !== null && !anim && !overlay && started && !done.has(hover)) highlight(ctx, lay.rooms[hover], now);
    drawRooms(now);
    const pose = leoPose();
    const h = drawLeo(ctx, lay, pose.x, pose.y, pose);
    const size = Math.max(24, Math.min(36, lay.roomH * .24));
    badge(ctx, pose.x, Math.max(size * 1.2, pose.y - h - 6), String(Math.round(shownPower)), size, 'leo', pulse);
    drawEffects(ctx, fx, now);
  }
  function step(dt) {
    if (anim) {
      anim.t += dt;
      if (anim.t >= anim.dur) finish(anim);
    }
    // Leo's power counts up to its new value, never past it.
    if (shownPower !== power) {
      const diff = power - shownPower, move = Math.abs(diff) * Math.min(1, dt * 7) + dt * 4;
      if (Math.abs(diff) <= move) {shownPower = power; pulse = 1; bump();}
      else shownPower += Math.sign(diff) * move;
      el('[data-power]').textContent = String(Math.round(shownPower));
    }
    pulse = Math.max(0, pulse - dt * 3);
    shake = Math.max(0, shake - dt * 3);
    for (const p of fx.particles) {p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt;}
    for (const s of fx.slashes) s.age += dt;
    for (const f of fx.texts) f.age += dt;
    fx.particles = fx.particles.filter(p => p.age < p.life);
    fx.slashes = fx.slashes.filter(s => s.age < s.life);
    fx.texts = fx.texts.filter(f => f.age < f.life);
  }
  function tick(ms) {
    if (disposed) return;
    // Turn-based, so a slow device can take big steps: animations keep their real length.
    const now = ms / 1000, dt = lastFrame ? Math.min(.25, now - lastFrame) : 0;
    lastFrame = now;
    if (!document.querySelector('dialog[open]') && !(overlay === 'exit')) step(dt);
    draw(now);
    frameId = requestAnimationFrame(tick);
  }
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    width = H * w / h; scale = canvas.height / H;
    relayout();
    draw(performance.now() / 1000);
  }
  const observer = new ResizeObserver(resize);
  observer.observe(stage);
  preload().then(() => {if (!disposed) draw(performance.now() / 1000);});
  document.fonts?.load('italic 900 40px "Barlow Condensed"').then(() => {if (!disposed) draw(performance.now() / 1000);}).catch(() => {});
  showSound();
  buildTower(0);
  resize();
  changeOverlay('intro');
  frameId = requestAnimationFrame(tick);
  return {requestExit, destroy() {
    disposed = true; cancelAnimationFrame(frameId); observer.disconnect(); events.abort(); sound.close();
  }};
}
