import {feedback, stopNarration} from './narration.mjs';
import {CHAPTERS, COLS, ROWS, DIRS, run, count, parse, freshState, snap, walk, tokens, changes} from './orders-engine.mjs';
import {preload, boardView, paintRoom, dropRoom, torchesOf, drawRoom, drawEffects, feet, facingAngle} from './orders-art.mjs';

import {frameMeter} from './painted-art.mjs';
import {contact} from './climb-hero.mjs';
import {cue, setGameSound} from './sound.mjs';

// Royal Orders: a coding game. The player lines up order cards (step, turn, jump, swing, open, then Repeat, a spell and
// If), presses Run, and Leo follows them across the castle floor to rescue Dot. Each card lights up as it runs.
// The Jester's Mix-up plays on the same board in "debug" mode: each room starts with the jester's buggy program.
const ORDERS = {chapters:CHAPTERS, title:'Royal <span>Orders</span>', debug:false,
  keys:{chapter:'kh-royals-royal-orders-chapter-v1', best:'kh-royals-royal-orders-best-v1'}};
const SOUND_KEY = 'kh-royals-royal-orders-sound-v1';
const SPEED_KEY = 'kh-royals-royal-orders-speed-v1';
const ROOMS = 5;
const artwork = {
  step:'<path d="M12 20V5M6 11l6-6 6 6"/>',
  left:'<path d="M17 20v-6a5 5 0 0 0-5-5H5"/><path d="m9 5-4 4 4 4"/>',
  right:'<path d="M7 20v-6a5 5 0 0 1 5-5h7"/><path d="m15 5 4 4-4 4"/>',
  jump:'<path d="M3 17c2.5-9 13.5-9 16-1"/><path d="m15 15 4 1.5 1-4.5"/><path d="M9 21h5"/>',
  swing:'<path d="M20 4 9.5 14.5M20 4h-4.5M20 4v4.5M7 12l5 5M5.5 18.5 3 21"/>',
  open:'<circle cx="8" cy="15" r="4"/><path d="m11 12 8.5-8.5M16 7l2.5 2.5M13.5 9.5 16 12"/>',
  repeat:'<path d="m17 2 3 3-3 3"/><path d="M4 11V9a4 4 0 0 1 4-4h12"/><path d="m7 22-3-3 3-3"/><path d="M20 13v2a4 4 0 0 1-4 4H4"/>',
  cast:'<path d="m12 3 2.6 5.6 6.1.7-4.5 4.1 1.2 6-5.4-3-5.4 3 1.2-6-4.5-4.1 6.1-.7z"/>',
  if:'<path d="M12 2.5 21.5 12 12 21.5 2.5 12z"/><path d="M9.9 9.6a2.2 2.2 0 1 1 3.2 2c-.7.4-1.1.9-1.1 1.7M12 16.3v.01"/>',
  monster:'<path d="M5 20v-8a7 7 0 0 1 14 0v8l-2.3-1.7-2.4 1.7-2.3-1.7-2.3 1.7-2.4-1.7z"/><path d="M9.5 11h.01M14.5 11h.01"/>',
  pit:'<ellipse cx="12" cy="13" rx="9" ry="4.5"/><path d="M7 14.5c1.6.8 8.4.8 10 0"/>',
  wall:'<path d="M3 5h18v14H3zM3 9.7h18M3 14.3h18M9 5v4.7M15 9.7v4.6M9 14.3V19"/>',
  door:'<path d="M6 21V6a6 6 0 0 1 12 0v15zM4 21h16M14.5 13.5h.01"/>',
  run:'<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>',
  stop:'<rect x="6" y="6" width="12" height="12" rx="1.5" fill="currentColor"/>',
  next:'<path d="M5 5v14l9-7zM18 5v14"/>',
  reset:'<path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 4v4.5h4.5"/>',
  back:'<path d="M20 12H9M13 6l-6 6 6 6"/><path d="M4 6v12"/>',
  prev:'<path d="m15 6-6 6 6 6"/>',
  fwd:'<path d="m9 6 6 6-6 6"/>',
  clear:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  crown:'<path d="m3 7 5 4 4-7 4 7 5-4-3 11H6zm4 14h10"/>',
  bolt:'<path d="m13 2-9 12h7l-1 8 9-12h-7z"/>',
  sound:'<path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" stroke="none"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
  mute:'<path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" stroke="none"/><path d="m16.5 9.5 5 5m0-5-5 5"/>',
  help:'<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.6 2.3c-.8.4-1.2 1-1.2 1.8M12 16.8v.01"/>',
  jester:'<path d="M4 20h16M5.5 20c0-5-1.5-8.5-3-10.5 4 .2 6.8 2.6 8.3 6.3M18.5 20c0-5 1.5-8.5 3-10.5-4 .2-6.8 2.6-8.3 6.3M8.6 17c.2-5.6 1.5-9.6 3.4-12 1.9 2.4 3.2 6.4 3.4 12"/><circle cx="2.6" cy="8" r="1.3"/><circle cx="21.4" cy="8" r="1.3"/><circle cx="12" cy="3.4" r="1.3"/>'
};
function icon(type) {
  return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">'+artwork[type]+'</svg>';
}
// The order cards: their names on the card, what a screen reader hears, and the key that adds one.
const CARD = {
  step:{name:'Step', long:'Step forward', key:'s'},
  left:{name:'Left', long:'Turn left', key:'l'},
  right:{name:'Right', long:'Turn right', key:'r'},
  jump:{name:'Jump', long:'Jump over a pit', key:'j'},
  swing:{name:'Swing', long:'Swing the sword', key:'a'},
  open:{name:'Open', long:'Open a door', key:'o'},
  repeat:{name:'Repeat', long:'Repeat block', key:'p'},
  cast:{name:'Cast', long:'Cast the spell', key:'c'},
  if:{name:'If', long:'If block', key:'i'}
};
const COND_WORD = {monster:'monster', pit:'pit', wall:'wall', door:'door'};
const aWord = cond => (cond === 'monster' ? 'a monster' : 'a '+cond);
const plural = (n, word) => n+' '+word+(n === 1 ? '' : 's');
const MONSTER_WORD = {goblin:'goblin', slime:'slime', bat:'bat', skeleton:'skeleton', wolf:'wolf', frog:'frog', mole:'mole', spider:'spider', yeti:'yeti', golem:'golem', ogre:'ogre'};

// The last chapter played, and the best result per chapter: rooms won with a crown, 0 to 5.
function store({chapters, keys}) {
  const bestScores = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(keys.best)) || {};
      return chapters.map((_, i) => {const n = saved[i]; return Number.isInteger(n) && n >= 0 && n <= ROOMS ? n : null;});
    } catch {return chapters.map(() => null);}
  };
  return {
    savedChapter() {try {const n = Number(localStorage.getItem(keys.chapter)); return Number.isInteger(n) && n >= 0 && n < chapters.length ? n : 0;} catch {return 0;}},
    rememberChapter(n) {try {localStorage.setItem(keys.chapter, String(n));} catch {}},
    bestScores,
    rememberBest(chapter, score) {
      const best = bestScores();
      if (best[chapter] !== null && score <= best[chapter]) return false;
      best[chapter] = score;
      try {localStorage.setItem(keys.best, JSON.stringify(Object.fromEntries(best.map((n, i) => [i, n]))));} catch {}
      return true;
    }
  };
}

// Small synthesized sounds.
// Drawn sounds, with the arcade's recordings for Leo's jumps, swings, doors and bumps, Dot's rescue and the
// end of each room and chapter once they are ready.
function createSound() {
  let on = true, audio = null;
  try {on = localStorage.getItem(SOUND_KEY) !== 'off';} catch {}
  setGameSound(on);
  const rec = name => on && cue(name);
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
    toggle() {on = !on; try {localStorage.setItem(SOUND_KEY, on ? 'on' : 'off');} catch {} if (on) context(); setGameSound(on); return on;},
    unlock() {context();},
    place() {play((a, t) => {tone(a, 660, t, .06, 'square', .03, 880); tone(a, 990, t + .04, .07, 'triangle', .05);});},
    pop() {play((a, t) => tone(a, 520, t, .09, 'triangle', .06, 300));},
    click() {play((a, t) => tone(a, 1800, t, .03, 'square', .02, 1500));},
    step() {play((a, t) => tone(a, 240, t, .07, 'triangle', .07, 180));},
    turn() {play((a, t) => tone(a, 700, t, .12, 'sine', .04, 980));},
    jump() {if (!rec('jump')) play((a, t) => tone(a, 300, t, .3, 'square', .04, 900));},
    swing() {if (!rec('sword-swing')) play((a, t) => {tone(a, 1200, t, .14, 'sawtooth', .025, 380); tone(a, 160, t + .08, .12, 'square', .08, 90);});},
    poof() {play((a, t) => {tone(a, 500, t, .22, 'triangle', .07, 1300); tone(a, 1500, t + .06, .12, 'sine', .04, 2200);});},
    door() {if (!rec('key-turn')) play((a, t) => {tone(a, 180, t, .32, 'sawtooth', .035, 260); tone(a, 330, t + .2, .1, 'triangle', .05, 220);});},
    tick() {play((a, t) => tone(a, 1320, t, .05, 'sine', .035, 1250));},
    yes() {play((a, t) => {tone(a, 880, t, .07, 'triangle', .05); tone(a, 1175, t + .06, .09, 'triangle', .05);});},
    no() {play((a, t) => {tone(a, 520, t, .07, 'triangle', .05); tone(a, 440, t + .06, .09, 'triangle', .05);});},
    spell() {play((a, t) => [1047, 1319, 1568].forEach((f, i) => tone(a, f, t + i * .04, .14, 'sine', .04)));},
    bonk() {if (!rec('leo-oof')) play((a, t) => {tone(a, 160, t, .14, 'square', .1, 80); tone(a, 95, t + .06, .2, 'sine', .08, 60);});},
    nope() {if (!rec('try-again')) play((a, t) => {tone(a, 260, t, .1, 'sine', .07, 230); tone(a, 200, t + .1, .14, 'sine', .07, 170);});},
    free() {if (!rec('leo-cheer')) play((a, t) => [523, 659, 784, 1047].forEach((f, i) => tone(a, f, t + i * .08, .25, 'triangle', .1)));},
    fanfare() {if (!rec('floor-clear')) play((a, t) => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(a, f, t + i * .12, i > 3 ? .45 : .2, 'triangle', .11)));},
    victory() {if (!rec('victory')) this.fanfare();},
    close() {audio?.close?.().catch?.(() => {});}
  };
}

// How long each frame of a run takes at normal speed, in seconds.
const DUR = {step:.42, jump:.62, left:.3, right:.3, swing:.44, open:.46, loop:.1, cast:.24, yes:.34, no:.2, fail:.62};
export const durOf = f => f.type === 'check' ? DUR[f.yes ? 'yes' : 'no'] : f.type !== 'act' ? DUR[f.type] : f.fail ? DUR.fail : DUR[f.order];
// Long runs speed up bit by bit, so kids see the start clearly but never wait too long for the end.
const rampAt = i => 1 + Math.min(1.5, Math.max(0, i - 16) / 36);
const ease = k => k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;

// Sample a card at normalized time k. The review player uses this same function
// to pause or scrub the animation without writing to a player's save.
export function roomPose(lay, s, f, k, t, {leoFace = 1, gone = [], freedAt = 0, trail = [], failAt = null, quiet = false} = {}) {
  let x = s.x, y = s.y, angle = facingAngle(s.dir), hop = 0, squash = 0, flash = 0;
  const active = f?.type === 'act' && k < 1;
  if (active) {
    const b = f.before, a = f.state, e = ease(k), [dx, dy] = DIRS[b.dir];
    if (f.fail) {
      const reach = f.fail === 'air' || f.fail === 'nodoor' ? .14 : f.fail === 'nojump' ? .05 : .3;
      const bump = Math.sin(Math.min(1, k * 1.6) * Math.PI) * reach;
      x = b.x + dx * bump; y = b.y + dy * bump;
      if (f.order === 'jump' && !quiet) hop = Math.sin(Math.min(1, k * 1.6) * Math.PI) * .25;
      flash = k > .4 && f.fail !== 'air' ? (1 - k) * .9 : 0;
    } else if (f.order === 'step' || f.order === 'jump') {
      x = b.x + (a.x - b.x) * e; y = b.y + (a.y - b.y) * e;
      if (!quiet && f.order === 'jump') {
        const u = Math.min(1, Math.max(0, (k - .09) / .82));
        hop = 4 * u * (1 - u) * .68;
      }
    } else if (f.order === 'left' || f.order === 'right') {
      const from = facingAngle(b.dir), by = f.order === 'left' ? -Math.PI / 2 : Math.PI / 2;
      angle = from + by * e; squash = Math.sin(k * Math.PI) * .06;
    } else if (f.order === 'swing' || f.order === 'open') {
      const lunge = Math.sin(k * Math.PI) * .16;
      x = b.x + dx * lunge; y = b.y + dy * lunge;
    }
  }
  const c = Math.cos(angle);
  const face = c > .3 ? 1 : c < -.3 ? -1 : leoFace;
  const monsters = lay.monsters.map((m, i) => {
    const hp = s.hp[i];
    let alpha = 1, dx = 0, dy = 0, mflash = 0, scale = 1;
    if (hp <= 0) {
      const since = quiet || !gone[i] ? 10 : Math.max(0, t - gone[i]);
      alpha = Math.max(0, 1 - since / .5); dx = (m.x >= s.x ? 1 : -1) * since * .9; scale = 1 + since * .3;
    }
    if (active && f.hit === i && k >= contact && !quiet) {
      const hit = (k - contact) / (1 - contact);
      mflash = .86 * Math.max(0, 1 - 2 * hit);
      dx = DIRS[f.before.dir][0] * Math.sin(Math.PI * hit) * .14;
      dy = DIRS[f.before.dir][1] * Math.sin(Math.PI * hit) * .14;
      scale -= .09 * Math.sin(Math.PI * hit);
    }
    return {alpha, dx, dy, flash:mflash, hp, scale};
  });
  const doors = {};
  for (const key of s.open) doors[key] = 1;
  const fid = active && f.opened?.join(',');
  if (fid) doors[fid] = quiet ? Number(k >= .5) : ease(Math.min(1, k * 1.2));
  const freed = freedAt ? Math.max(0,t - freedAt) : 0;
  const pose = active ? {order:f.order, fail:f.fail, distance:ease(k), k}
    : freed > 0 && freed < 1.1 && !quiet ? {order:'cheer', k:freed / 1.1} : {};
  return {quiet, leo:{x, y, angle, face, hop, squash, flash, tint:'#ff5d6c', ...pose}, monsters, doors, cell:Math.min(1, freed / .5), freed,
    trail, fail:failAt, arrow:freedAt ? 0 : 1};
}

export function launchQuest(container, quest, callbacks) {return launchOrders(container, quest, callbacks, ORDERS);}
export function launchOrders(container, quest, {onComplete, onExit}, setup) {
  const CH = setup.chapters, keep = store(setup), debug = Boolean(setup.debug);
  let chapter = keep.savedChapter(), roomIndex = 0, results = [], fails = 0, showed = false, lastSolve = null;
  // In debug mode: the jester's program as tokens, to count the player's changes from it.
  let original = {main:[], spell:[]};
  // The program: the main orders, the spell, the cursor (which list and where in it the next card goes) and any open picker.
  let main = [], spell = [], uid = 0, cursor = {ref:'main', index:0}, popover = null, clearArmed = 0;
  // The board: which hall is shown, the settled state, and the run being played.
  let hall = 0, shown = null, play = null, passed = [], trail = [], failAt = null, badId = null, gone = [], freedAt = 0, leoFace = 1;
  let overlay = '', exitCallback = null, modeBeforeExit = '', started = false, finished = false, disposed = false, newBest = false, touched = false;
  let W = 960, H = 540, dpr = 1, lastFrame = 0, frameId = 0, layer = null, layerKey = '', torches = [], fast = false;
  try {fast = localStorage.getItem(SPEED_KEY) === 'fast';} catch {}
  const fx = {particles:[], slashes:[], texts:[]};
  const sound = createSound();
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const events = new AbortController();
  const listen = {signal:events.signal};
  container.innerHTML = `
    <section class="ro${debug ? ' ro-jester' : ''}" aria-labelledby="ro-title">
      <div class="ro-heading">
        <div><button type="button" class="ro-back" data-action="exit">Game library</button>
          <h1 id="ro-title">${setup.title}</h1></div>
        <div class="ro-level"><span data-level></span><strong data-place></strong></div>
      </div>
      <div class="ro-cabinet">
        <div class="ro-hud">
          <div class="ro-job"><img src="assets/leo-knight.jpg" alt="" width="54" height="54">
            <div><small data-who></small><strong data-job></strong></div></div>
          <div class="ro-meter"><div><small>Rooms</small><span data-count></span></div><div class="ro-slots" aria-hidden="true">${'<i></i>'.repeat(ROOMS)}</div></div>
          <div class="ro-tools">
            <button type="button" class="ro-tool ro-speed" data-action="speed"></button>
            <button type="button" class="ro-tool" data-action="sound"></button>
          </div>
        </div>
        <div class="ro-play">
          <div class="ro-stage" tabindex="0" aria-label="Castle floor">
            <canvas aria-hidden="true">Play Royal Orders using a browser that supports canvas.</canvas>
            <div class="ro-halls" data-halls hidden></div>
          </div>
          <div class="ro-desk">
            <div class="ro-program" data-program></div>
            <div class="ro-palette" role="group" aria-label="Order cards" data-palette></div>
            <div class="ro-bar">
              <div class="ro-edit" role="group" aria-label="Edit">
                <button type="button" class="ro-step" data-action="prev" aria-label="Move the gold marker back" title="Move the marker back">${icon('prev')}</button>
                <button type="button" class="ro-step" data-action="fwd" aria-label="Move the gold marker forward" title="Move the marker forward">${icon('fwd')}</button>
                <button type="button" class="ro-step ro-wide" data-action="remove" title="Remove the card before the gold marker">${icon('back')}<span>Remove</span></button>
                <button type="button" class="ro-step ro-wide" data-action="clear">${icon(debug ? 'jester' : 'clear')}<span>${debug ? 'Start over' : 'Clear'}</span></button>
              </div>
              <div class="ro-go" role="group" aria-label="Run">
                <button type="button" class="ro-step ro-wide" data-action="reset" title="Put Leo back at the start">${icon('reset')}<span>Reset</span></button>
                <button type="button" class="ro-step ro-wide" data-action="once" title="Play one order at a time">${icon('next')}<span>One order</span></button>
                <button type="button" class="button gold ro-run" data-action="run"></button>
              </div>
            </div>
          </div>
          <div class="ro-overlay" hidden><div class="ro-panel" role="group" aria-labelledby="ro-overlay-title"></div></div>
        </div>
        <div class="ro-comms"><span class="ro-comms-mark" aria-hidden="true">${icon(debug ? 'jester' : 'crown')}</span><p data-message role="status" aria-live="polite"></p>
          <button type="button" class="ro-secondary ro-show" data-action="show" hidden>Show me</button></div>
        <p class="ro-sr" data-sr aria-live="polite"></p>
      </div>
      <p class="ro-key-guide" data-guide></p>
    </section>`;
  const root = container.querySelector('.ro');
  const el = selector => root.querySelector(selector);
  const canvas = el('canvas'), ctx = canvas.getContext('2d');
  const measure = frameMeter(canvas);
  if (debug) {
    const portrait = el('.ro-job img');
    portrait.addEventListener('error', () => {portrait.src = 'assets/leo-knight.jpg';}, {once:true, signal:events.signal});
    portrait.src = 'assets/jester/jester.png';
  }
  const stage = el('.ro-stage'), cover = el('.ro-overlay'), panel = el('.ro-panel'), program = el('[data-program]');
  const message = el('[data-message]'), soundButton = el('[data-action="sound"]'), speedButton = el('[data-action="speed"]');
  const slots = [...root.querySelectorAll('.ro-slots i')];
  const chapterCfg = () => CH[chapter];
  const room = () => chapterCfg().rooms[roomIndex];
  const lay = () => room().lays[hall];
  const busy = () => Boolean(play && !play.over) || Boolean(overlay) || !started;

  function showSound() {
    soundButton.innerHTML = icon(sound.on ? 'sound' : 'mute');
    soundButton.setAttribute('aria-label', sound.on ? 'Turn sound off' : 'Turn sound on');
    soundButton.title = sound.on ? 'Sound on' : 'Sound off';
    soundButton.setAttribute('aria-pressed', String(!sound.on));
  }
  function showSpeed() {
    speedButton.innerHTML = icon('bolt')+'<span>'+(fast ? 'Fast' : 'Slow')+'</span>';
    speedButton.setAttribute('aria-label', fast ? 'Leo moves fast. Make him slower' : 'Leo moves slowly. Make him faster');
    speedButton.setAttribute('aria-pressed', String(fast));
    speedButton.title = fast ? 'Fast runs' : 'Slow runs';
  }
  function say(text, tone = '') {
    message.textContent = text;
    el('.ro-comms').classList.toggle('ro-correction', tone === 'wrong');
    el('.ro-comms').classList.toggle('ro-praise', tone === 'right');
  }
  function sayQuietly(text) {el('[data-sr]').textContent = text;}

  // ---------- The program ----------
  const trees = () => [['main', main], ['spell', spell]];
  const changesNow = () => changes(original.main, tokens(main)) + changes(original.spell, tokens(spell));
  // Debug mode: put the jester's program on the desk.
  function loadBug() {
    const r = room(), ids = {n:uid};
    main = parse(r.bug.main, ids); spell = parse(r.bug.spell, ids); uid = ids.n;
    original = {main:tokens(main), spell:tokens(spell)};
    cursor = {ref:'main', index:main.length}; popover = null; clearArmed = 0;
  }
  function nodeById(id) {let found = null; for (const [, list] of trees()) walk(list, n => {if (n.id === id) found = n;}); return found;}
  // Where a card sits: the list it is in (as a ref) and its place in that list.
  function placeOf(id) {
    const search = (list, ref) => {
      for (let i = 0; i < list.length; i++) {
        const n = list[i];
        if (n.id === id) return {ref, index:i};
        for (const part of ['body', 'then', 'else']) if (n[part]) {const r = search(n[part], n.id+'.'+part); if (r) return r;}
      }
      return null;
    };
    for (const [ref, list] of trees()) {const r = search(list, ref); if (r) return r;}
    return null;
  }
  function listOf(ref) {
    if (ref === 'main') return main;
    if (ref === 'spell') return spell;
    const [id, part] = ref.split('.'), n = nodeById(Number(id));
    return n ? n[part] : null;
  }
  function treeOf(ref) {
    while (ref !== 'main' && ref !== 'spell') {const p = placeOf(Number(ref.split('.')[0])); if (!p) return 'main'; ref = p.ref;}
    return ref;
  }
  function depthOf(ref) {
    let d = 0;
    while (ref !== 'main' && ref !== 'spell') {const p = placeOf(Number(ref.split('.')[0])); if (!p) break; d++; ref = p.ref;}
    return d;
  }
  // Every place the cursor can stand, in reading order.
  function positions() {
    const out = [];
    const visit = (list, ref) => {
      list.forEach((n, i) => {
        out.push({ref, index:i});
        for (const part of ['body', 'then', 'else']) if (n[part]) visit(n[part], n.id+'.'+part);
      });
      out.push({ref, index:list.length});
    };
    visit(main, 'main');
    if (room().cards.includes('cast')) visit(spell, 'spell');
    return out;
  }
  function moveCursor(by) {
    if (busy()) return;
    const all = positions(), i = all.findIndex(p => p.ref === cursor.ref && p.index === cursor.index);
    const next = all[Math.max(0, Math.min(all.length - 1, (i < 0 ? all.length - 1 : i) + by))];
    cursor = next; popover = null; sound.click(); renderProgram(true);
  }
  function edited() {
    touched = true; popover = null; clearArmed = 0;
    if (play || failAt || badId) resetBoard(hall);
    renderProgram(true); syncTools();
  }
  function addCard(t) {
    if (busy()) return;
    const r = room();
    if (!r.cards.includes(t)) return;
    if (!listOf(cursor.ref)) cursor = {ref:'main', index:main.length};
    const tree = treeOf(cursor.ref), list = listOf(cursor.ref);
    if (t === 'cast' && tree === 'spell') {say('A spell can’t cast itself. Put Cast cards in your orders, and the moves in the spell.', 'wrong'); sound.nope(); return;}
    const limit = tree === 'spell' ? r.spellSlots : r.slots, used = count(tree === 'spell' ? spell : main);
    if (used >= limit) {
      say((tree === 'spell' ? 'The spell is full: it holds '+limit+' cards.' : 'Only '+limit+' cards fit in your orders.')+
        (r.cards.includes('repeat') && tree === 'main' ? ' Can a Repeat do the work of many cards?' : r.cards.includes('cast') && tree === 'main' ? ' Put the moves that repeat into the spell.' : ' Remove a card first.'), 'wrong');
      sound.nope(); return;
    }
    if ((t === 'repeat' || t === 'if') && depthOf(cursor.ref) >= 4) {say('That’s too many blocks inside blocks! Put this one somewhere else.', 'wrong'); sound.nope(); return;}
    const node = {id:++uid, t};
    if (t === 'repeat') {node.n = 2; node.body = [];}
    if (t === 'if') {node.cond = r.conds[0]; node.then = []; node.else = [];}
    list.splice(cursor.index, 0, node);
    cursor = node.body ? {ref:node.id+'.body', index:0} : node.then ? {ref:node.id+'.then', index:0} : {ref:cursor.ref, index:cursor.index + 1};
    sound.place();
    sayQuietly(CARD[t].long+' added. '+count(tree === 'spell' ? spell : main)+' of '+limit+' cards.');
    if (t === 'repeat') say('Repeat added. Put cards inside it, and tap the number to choose how many times.');
    else if (t === 'if') say('If added. Tap the gold words to pick what Leo checks for. Cards in “do” run if it’s there; cards in “otherwise” run if not.');
    else if (t === 'cast' && !spell.length) say('Cast plays every card in the Spell row. Tap the Spell row to fill it in.');
    edited();
  }
  function removeCard() {
    if (busy()) return;
    const list = listOf(cursor.ref);
    if (!list) {cursor = {ref:'main', index:main.length}; renderProgram(true); return;}
    if (cursor.index > 0) {
      const [gone] = list.splice(cursor.index - 1, 1);
      cursor = {ref:cursor.ref, index:cursor.index - 1};
      sound.pop(); sayQuietly(CARD[gone.t].long+' removed.');
      edited(); return;
    }
    // At the start of a block's inside: pick the block itself, so the next Remove takes it away.
    if (cursor.ref !== 'main' && cursor.ref !== 'spell') {
      const p = placeOf(Number(cursor.ref.split('.')[0]));
      if (p) {cursor = {ref:p.ref, index:p.index + 1}; sound.click(); renderProgram(true); say('The whole block is picked. Press Remove again to take it away.');}
      return;
    }
    say('Tap the card you want to take away, then press Remove.');
  }
  function clearAll() {
    if (busy()) return;
    if (debug ? !changesNow() : !count(main) && !count(spell)) return;
    if (!clearArmed) {clearArmed = performance.now(); syncTools(); say(debug ? 'Press Start over again to bring back the jester’s cards.' : 'Press Clear again to take away every card.'); return;}
    if (debug) {loadBug(); sound.pop(); say('The jester’s cards are back. Press Run to watch them again.'); edited(); return;}
    main = []; spell = []; cursor = {ref:'main', index:0};
    sound.pop(); say('All clear. Start again with the first card.');
    edited();
  }
  function pick(id) {
    if (busy()) return;
    const p = placeOf(id);
    if (!p) return;
    cursor = {ref:p.ref, index:p.index + 1}; popover = null; sound.click();
    renderProgram(true);
  }
  function setCount(id, n) {
    const node = nodeById(id);
    if (!node || busy()) return;
    node.n = n; popover = null; sound.click();
    say(n ? 'Repeat '+n+' times.' : 'Repeat until Dot is free.');
    edited();
  }
  function setCond(id, cond) {
    const node = nodeById(id);
    if (!node || busy()) return;
    node.cond = cond; popover = null; sound.click();
    say('If '+aWord(cond)+' is in front of Leo…');
    edited();
  }
  const countText = n => n.n ? '×'+n.n : 'until free';
  function renderNode(n, ref, i) {
    const sel = cursor.ref === ref && cursor.index === i + 1, bad = badId === n.id ? ' ro-bad' : '';
    if (n.t === 'repeat' || n.t === 'if') {
      const isIf = n.t === 'if';
      let head = '<button type="button" class="ro-card ro-c-'+n.t+bad+'" data-node="'+n.id+'" aria-label="'+(isIf ? 'If block' : 'Repeat block')+'">'+icon(n.t)+'<span>'+(isIf ? 'If' : 'Repeat')+'</span></button>';
      if (isIf) head += '<button type="button" class="ro-chip" data-cond="'+n.id+'" aria-label="Checks for '+aWord(n.cond)+' ahead. Change it" aria-expanded="'+(popover?.id === n.id)+'">'+icon(n.cond)+'<span>'+COND_WORD[n.cond]+' ahead</span></button>';
      else head += '<button type="button" class="ro-chip" data-times="'+n.id+'" aria-label="'+(n.n ? 'Repeats '+n.n+' times' : 'Repeats until Dot is free')+'. Change it" aria-expanded="'+(popover?.id === n.id)+'">'+countText(n)+'</button>';
      let pop = '';
      if (popover?.id === n.id) {
        pop = '<div class="ro-pop" role="group" aria-label="'+(isIf ? 'What to check for' : 'How many times')+'">'+(isIf
          ? room().conds.map(c => '<button type="button" data-set-cond="'+n.id+','+c+'" aria-pressed="'+(n.cond === c)+'">'+icon(c)+'<span>'+COND_WORD[c]+'</span></button>').join('')
          : [2, 3, 4, 5, 6, 7, 8, 9, ...(room().forever ? [0] : [])].map(k => '<button type="button" data-set-times="'+n.id+','+k+'" aria-pressed="'+(n.n === k)+'">'+(k || 'until free')+'</button>').join(''))+'</div>';
      }
      const parts = isIf ? '<div class="ro-part"><small>do</small>'+renderList(n.then, n.id+'.then')+'</div><div class="ro-part"><small>otherwise</small>'+renderList(n.else, n.id+'.else')+'</div>'
        : '<div class="ro-part">'+renderList(n.body, n.id+'.body')+'</div>';
      return '<div class="ro-block ro-b-'+n.t+(sel ? ' ro-sel' : '')+'" data-block="'+n.id+'"><div class="ro-head">'+head+'</div>'+pop+parts+'</div>';
    }
    return '<button type="button" class="ro-card ro-c-'+n.t+(sel ? ' ro-sel' : '')+bad+'" data-node="'+n.id+'" aria-label="'+CARD[n.t].long+(sel ? ', picked' : '')+'">'+icon(n.t)+'<span>'+CARD[n.t].name+'</span></button>';
  }
  function renderList(list, ref) {
    let html = '';
    list.forEach((n, i) => {
      if (cursor.ref === ref && cursor.index === i) html += '<span class="ro-caret" aria-hidden="true"></span>';
      html += renderNode(n, ref, i);
    });
    const here = cursor.ref === ref && cursor.index === list.length;
    html += '<button type="button" class="ro-slot'+(here ? ' ro-here' : '')+(list.length ? '' : ' ro-empty')+'" data-slot="'+ref+'" aria-label="Put the next card '+(list.length ? 'at the end' : 'here')+(here ? ', marker is here' : '')+'">+</button>';
    return '<div class="ro-list">'+html+'</div>';
  }
  function meter(used, limit) {
    let pips = '';
    for (let i = 0; i < limit; i++) pips += '<i'+(i < used ? ' class="on"' : '')+'></i>';
    return '<span class="ro-pips" aria-hidden="true">'+pips+'</span><b>'+used+' / '+limit+'</b>';
  }
  function renderProgram(keepFocus = false) {
    const r = room();
    const active = keepFocus ? document.activeElement : null;
    const focusKey = active && program.contains(active) ? ['data-node', 'data-slot', 'data-times', 'data-cond', 'data-set-times', 'data-set-cond'].map(a => active.hasAttribute(a) ? '['+a+'="'+active.getAttribute(a)+'"]' : '').find(Boolean) : '';
    const usedMain = count(main), usedSpell = count(spell);
    let html = '<div class="ro-row'+(treeOf(cursor.ref) === 'main' ? ' ro-row-on' : '')+'"><div class="ro-row-head"><button type="button" class="ro-row-name" data-start="main">'+icon('run')+'Orders</button>'+
      '<span class="ro-used" aria-label="'+usedMain+' of '+r.slots+' cards used">'+meter(usedMain, r.slots)+'</span>'+
      (debug ? '<span class="ro-changes" aria-label="'+plural(changesNow(), 'change')+' made">Changes <b>'+changesNow()+'</b></span>'+
        '<span class="ro-par" title="Fix it with this many changes or fewer for a crown" aria-label="Crown for '+plural(r.fixes, 'change')+' or fewer">'+icon('crown')+'<b>'+r.fixes+'</b></span>'
        : '<span class="ro-par" title="Rescue Dot with this many cards or fewer for a crown">'+icon('crown')+'<b>'+r.par+'</b></span>')+'</div>'+renderList(main, 'main')+'</div>';
    if (r.cards.includes('cast')) {
      html += '<div class="ro-row ro-spell'+(treeOf(cursor.ref) === 'spell' ? ' ro-row-on' : '')+'" data-spell-row><div class="ro-row-head"><button type="button" class="ro-row-name" data-start="spell">'+icon('cast')+'Spell</button>'+
        '<span class="ro-used" aria-label="'+usedSpell+' of '+r.spellSlots+' spell cards used">'+meter(usedSpell, r.spellSlots)+'</span></div>'+renderList(spell, 'spell')+'</div>';
    }
    program.innerHTML = html;
    if (focusKey) program.querySelector(focusKey)?.focus({preventScroll:true});
  }
  function renderPalette() {
    const r = room();
    el('[data-palette]').innerHTML = r.cards.map(t =>
      '<button type="button" class="ro-card ro-c-'+t+'" data-add="'+t+'" aria-label="Add '+CARD[t].long+'" title="'+CARD[t].long+' ('+CARD[t].key.toUpperCase()+')">'+icon(t)+'<span>'+CARD[t].name+'</span></button>').join('');
  }

  // ---------- The board ----------
  function resetBoard(h = hall) {
    hall = h; play = null; shown = freshState(lay()); trail = [[shown.x, shown.y]]; failAt = null; badId = null;
    gone = lay().monsters.map(() => 0); freedAt = 0; leoFace = DIRS[shown.dir][0] < 0 ? -1 : 1;
    markRun(null); syncHalls(); syncTools();
    if (program.querySelector('.ro-bad')) renderProgram(true);
  }
  function syncHalls() {
    const r = room(), box = el('[data-halls]');
    box.hidden = r.lays.length < 2;
    if (box.hidden) {box.innerHTML = ''; return;}
    box.innerHTML = r.lays.map((_, i) => '<button type="button" data-hall="'+i+'" aria-pressed="'+(i === hall)+'"'+(passed[i] ? ' class="ro-passed"' : '')+'>Hall '+(i + 1)+(passed[i] ? ' ✓' : '')+'</button>').join('');
  }
  // ---------- Running ----------
  function startRun(once = false) {
    if (overlay || !started) return;
    if (play && !play.over) {
      // Run during a step-by-step run carries on at full speed; Run during a full run stops it.
      if (!once && play.once) {play.once = false; if (play.paused) {play.paused = false; next();} syncTools(); say('Running the rest of your orders…'); return;}
      if (!once) stopRun();
      return;
    }
    if (!count(main)) {say('Add some order cards first. Tap '+CARD[room().cards[0]].name+' to begin.', 'wrong'); sound.nope(); return;}
    sound.unlock(); popover = null; clearArmed = 0;
    const r = room(), halls = once ? [hall] : r.lays.map((_, i) => i);
    passed = [];
    resetBoard(halls[0]);
    play = {halls, hi:0, res:run(lay(), main, spell), fi:-1, t:0, k:0, once, paused:false, over:false, wait:0};
    renderProgram(); syncTools();
    say(once ? 'One order at a time: press One order again for the next card.' : r.lays.length > 1 ? 'Running hall 1 of '+r.lays.length+'…' : 'Running your orders…');
    fitPlay();
    next();
  }
  function stopRun() {
    if (!play) return;
    resetBoard(hall); renderProgram(); syncTools();
    say('Stopped. Leo is back at the start.');
  }
  const frame = () => play && play.fi >= 0 ? play.res.frames[play.fi] : null;
  function next() {
    play.fi++; play.t = 0; play.k = 0;
    const f = frame();
    if (!f) {endHall(); return;}
    begin(f);
  }
  // A frame starts: sounds, sparks and the cards lighting up.
  function begin(f) {
    markRun(f);
    if (f.type === 'loop') sound.tick();
    else if (f.type === 'cast') sound.spell();
    else if (f.type === 'check') f.yes ? sound.yes() : sound.no();
    else if (f.fail) {
      if (f.fail === 'air') sound.swing();
      else if (f.order === 'jump' && f.fail === 'nojump') sound.jump();
    } else if (f.order === 'step') sound.step();
    else if (f.order === 'jump') sound.jump();
    else if (f.order === 'left' || f.order === 'right') sound.turn();
    else if (f.order === 'swing') sound.swing();
    else if (f.order === 'open') sound.door();
  }
  // A frame ends: the board takes its new state.
  function settle(f) {
    const now = performance.now() / 1000, v = view(), l = lay();
    if (f.type !== 'act') return;
    if (f.fail) return;
    const before = shown;
    shown = {...f.state, hp:f.state.hp.slice(), open:f.state.open.slice()};
    if (f.moved) trail.push([shown.x, shown.y]);
    if (f.order === 'swing') {
      const m = l.monsters[f.hit], p = feet(v, m.x, m.y);
      if (f.left === 0) {gone[f.hit] = now; sound.poof(); burst(p.x, p.y - v.T * .4, ['#fff4c2', '#d8d2ff', '#ffffff'], 16, false);}
      else fx.texts.push({x:p.x, y:p.y - v.T * 1.15, text:plural(f.left, 'more'), color:'#ffd044', size:Math.max(14, v.T * .28), age:0, life:.9});
    }
    if (before.dir !== shown.dir && DIRS[shown.dir][0]) leoFace = DIRS[shown.dir][0];
  }
  function endHall() {
    const res = play.res, r = room(), now = performance.now() / 1000;
    if (res.end.win) {
      passed[hall] = true; syncHalls();
      freedAt = now; sound.free();
      const p = feet(view(), lay().goal.x, lay().goal.y);
      burst(p.x, p.y - view().T * .5, ['#ffd044', '#fff4c2', '#7cf0a8'], 24, true);
      const more = play.hi < play.halls.length - 1;
      say(more ? 'Hall '+(hall + 1)+': Dot is free! Now hall '+(hall + 2)+'…' : 'Dot is free!', 'right');
      play.wait = more ? 1.3 : 1.5; play.after = more ? 'hall' : play.once && r.lays.length > 1 ? 'onehall' : 'solved';
      markRun(null);
      return;
    }
    play.over = true;
    const untouched = debug && !changesNow();
    if (!untouched) fails++;
    const why = res.end.why, f = res.frames[res.end.frame];
    failAt = res.end.at || null;
    badId = f && why !== 'short' && why !== 'tired' ? f.stack.at(-1).id : null;
    if (why === 'wall' || why === 'door' || why === 'monster' || why === 'land') sound.bonk(); else sound.nope();
    markRun(null); renderProgram(); syncTools();
    say((r.lays.length > 1 ? 'Hall '+(hall + 1)+': ' : '')+failText(res.end)+(untouched ? ' That’s the jester’s trick! Fix the cards, then Run again.' : fails >= 2 && !showed ? ' '+tipFor(res.end) : ''), 'wrong');
    el('[data-action="show"]').hidden = fails < 3 || showed;
  }
  function failText(end) {
    const l = lay(), name = end.monster !== undefined ? MONSTER_WORD[l.monsters[end.monster].kind] : 'monster';
    switch (end.why) {
      case 'wall': return 'Bonk! Leo walked into a wall'+(debug ? ' at the red card.' : '. The red card is where it went wrong.');
      case 'pit': return 'Whoa! There’s a pit in front of Leo. He needs to Jump over it.';
      case 'door': return 'The door is shut. Leo needs to Open it before he steps through.';
      case 'monster': {const left = shown.hp[end.monster]; return 'The '+name+' is in the way! '+(l.monsters[end.monster].hp > 1 ? 'It needs '+plural(left, 'more swing')+'.' : 'Swing at it first.');}
      case 'nojump': return end.what === 'wall' ? 'Leo can’t jump into a wall! Jump only works at the edge of a pit.' : 'Leo jumped, but there’s no pit in front of him. Jump only at the edge of a pit.';
      case 'land': return 'Leo can’t jump there: '+(end.what === 'monster' ? 'the '+name+' is on the other side.' : end.what === 'pit' ? 'there’s another pit on the other side.' : 'there’s a wall on the other side.');
      case 'air': return 'Leo swung at nothing! Swing only when a monster is right in front of him.';
      case 'nodoor': return 'There’s no door in front of Leo to open.';
      case 'tired': return 'Leo is going round and round! Your Repeat never gets him to Dot.';
      default: {
        let casts = false;
        walk(main, n => {if (n.t === 'cast') casts = true;});
        return casts && !spell.length ? 'Your spell is empty, so Cast does nothing yet. Fill in the Spell row.' : 'Leo ran out of orders before he reached Dot. Add more cards.';
      }
    }
  }
  function tipFor(end) {
    const r = room();
    switch (end.why) {
      case 'pit': return 'Tip: walk right up to the edge of the pit, then Jump.';
      case 'monster': return 'Tip: Swing while the monster is right in front of Leo, then Step.';
      case 'door': return 'Tip: walk up to the door, Open it, then Step through.';
      case 'tired': return 'Tip: make sure each turn of your Repeat moves Leo closer to Dot.';
      case 'short': if (r.cards.includes('repeat')) return 'Tip: check the numbers on your Repeat blocks.'; break;
      case 'wall': if (r.cards.includes('left')) return 'Tip: watch Leo’s gold arrow. Turns are from Leo’s side, as if you were walking in his boots.'; break;
    }
    if (r.cards.includes('if')) return 'Tip: press One order and watch which part of the If runs.';
    return 'Tip: press One order to play your cards one at a time and find the mistake.';
  }
  function markRun(f) {
    program.querySelectorAll('.ro-on,.ro-in,.ro-yes,.ro-no').forEach(e => e.classList.remove('ro-on', 'ro-in', 'ro-yes', 'ro-no'));
    program.querySelector('[data-spell-row]')?.classList.remove('ro-casting');
    for (const chip of program.querySelectorAll('[data-times]')) {const n = nodeById(Number(chip.dataset.times)); if (n) chip.textContent = countText(n);}
    if (!f) return;
    f.stack.forEach((s, i) => {
      const card = program.querySelector('[data-node="'+s.id+'"]'), block = program.querySelector('[data-block="'+s.id+'"]');
      if (i === f.stack.length - 1) card?.classList.add('ro-on'); else (block || card)?.classList.add('ro-in');
      if (s.i) {const chip = program.querySelector('[data-times="'+s.id+'"]'); if (chip) chip.textContent = s.i+' of '+(s.n || '∞');}
      if (nodeById(s.id)?.t === 'cast') program.querySelector('[data-spell-row]')?.classList.add('ro-casting');
    });
    if (f.type === 'check') program.querySelector('[data-block="'+f.stack.at(-1).id+'"]')?.classList.add(f.yes ? 'ro-yes' : 'ro-no');
  }
  function crownHint(r) {
    if (debug) return 'Press Start over and change only the cards the jester tricked.';
    if (r.cards.includes('if')) return 'Look for checks your If blocks don’t need.';
    if (r.cards.includes('cast')) return 'Look for moves your spell could do.';
    if (r.cards.includes('repeat')) return 'Look for cards that repeat.';
    return 'Look for extra turns.';
  }
  function solved() {
    const r = room(), cards = count(main) + count(spell), made = changesNow(), crown = (debug ? made <= r.fixes : cards <= r.par) && !showed;
    results[roomIndex] = crown || results[roomIndex] === 'crown' ? 'crown' : 'done';
    lastSolve = {cards, made, crown};
    sound.fanfare();
    changeOverlay('room');
  }

  // On a phone, bring the board, the cards, Run and the message onto the screen together.
  function fitPlay() {
    setTimeout(() => {
      const top = el('.ro-stage').getBoundingClientRect().top + scrollY, bottom = el('.ro-comms').getBoundingClientRect().bottom + scrollY;
      const want = bottom - top <= innerHeight ? bottom - innerHeight + 6 : top - 4;
      if (Math.abs(want - scrollY) > 4 && (top < scrollY || bottom > scrollY + innerHeight)) scrollTo({top:want});
    }, 30);
  }
  // ---------- Rooms and chapters ----------
  function openRoom(i) {
    roomIndex = i; main = []; spell = []; cursor = {ref:'main', index:0}; popover = null; clearArmed = 0;
    if (debug) loadBug();
    fails = 0; showed = false; passed = []; lastSolve = null;
    el('[data-action="show"]').hidden = true;
    resetBoard(0); renderPalette(); renderProgram(); syncHud(); syncTools();
  }
  function beginRoom(extra = '') {
    const r = room();
    say(extra + r.intro + (r.lays.length > 1 ? ' Your orders must rescue Dot in all '+r.lays.length+' halls.' : ''));
  }
  function showAnswer() {
    if (busy()) return;
    const r = room(), ids = {n:uid}, show = typeof r.show === 'string' ? {main:r.show, spell:''} : r.show;
    main = parse(show.main, ids); spell = parse(show.spell || '', ids); uid = ids.n;
    cursor = {ref:'main', index:main.length}; showed = true;
    el('[data-action="show"]').hidden = true;
    edited(); resetBoard(0);
    say('Here is one way to do it. Press Run to watch it work. (No crown for this room, but the next room is a fresh start!)');
  }
  function newRun(next = chapter) {
    chapter = next; results = []; finished = false; newBest = false; touched = false;
    openRoom(0);
  }
  function requestExit(callback = onExit) {
    if (finished || !started || (roomIndex === 0 && !touched && !results.length)) {callback(); return;}
    if (overlay === 'exit') return;
    modeBeforeExit = overlay;
    exitCallback = callback;
    changeOverlay('exit');
  }
  function syncHud() {
    el('[data-level]').textContent = 'Chapter '+(chapter + 1)+' · '+chapterCfg().skill;
    el('[data-place]').textContent = chapterCfg().name;
    el('[data-who]').textContent = 'Room '+(roomIndex + 1)+' of '+ROOMS;
    el('[data-job]').textContent = room().name;
    const done = results.filter(Boolean).length;
    el('[data-count]').textContent = done+' / '+ROOMS;
    slots.forEach((s, i) => {s.className = results[i] === 'crown' ? 'crown' : results[i] ? 'done' : i === roomIndex && !finished ? 'now' : '';});
  }
  function syncTools() {
    const running = Boolean(play && !play.over), locked = Boolean(overlay) || !started;
    const runButton = el('[data-action="run"]');
    runButton.innerHTML = running && !play.once ? icon('stop')+' Stop' : icon('run')+' Run';
    runButton.disabled = locked;
    el('[data-action="once"]').disabled = locked || (running && !play.once);
    el('[data-action="reset"]').disabled = locked || (!play && !failAt);
    for (const b of root.querySelectorAll('.ro-edit button, [data-palette] button')) b.disabled = locked || running;
    const clear = el('[data-action="clear"]');
    clear.querySelector('span').textContent = clearArmed ? 'Sure?' : debug ? 'Start over' : 'Clear';
    clear.title = debug ? 'Bring back the jester’s cards' : 'Take away every card';
    clear.classList.toggle('ro-armed', Boolean(clearArmed));
    program.classList.toggle('ro-running', running);
    const r = room(), keys = r.cards.map(t => '<kbd>'+CARD[t].key.toUpperCase()+'</kbd> '+CARD[t].name).join(' · ');
    el('[data-guide]').innerHTML = '<span>'+keys+'</span><span><kbd>←</kbd><kbd>→</kbd> move the marker · <kbd>⌫</kbd> remove · <kbd>G</kbd> Run · <kbd>N</kbd> One order</span>';
  }

  // ---------- Overlay screens ----------
  function picker() {
    const best = keep.bestScores();
    return '<div class="ro-picker" role="group" aria-label="Choose a chapter">'+CH.map((c, i) =>
      '<button type="button" data-pick="'+i+'" aria-pressed="'+(chapter === i)+'"><small>Chapter '+(i + 1)+'</small><b>'+c.name+'</b><span>'+c.skill+' · grades '+c.grades+'</span>'+
      (best[i] !== null ? '<em>Best '+best[i]+' / '+ROOMS+'</em>' : '')+'</button>').join('')+'</div>';
  }
  function rules() {
    const line = (cards, text) => '<li><span class="ro-rule-cards">'+cards.map(t => '<b class="ro-mini ro-c-'+t+'">'+icon(t)+'</b>').join('')+'</span><span>'+text+'</span></li>';
    if (debug) return '<ul class="ro-rules">'+
      line(['run'], 'Each room starts with the jester’s orders. Press <strong>Run</strong> and watch where Leo goes wrong: that card turns red.')+
      (chapter === 0 ? line(['step', 'left', 'right'], 'Tap a card to pick it, then <strong>Remove</strong> it or add a new card after it. Turns are from Leo’s side.') : '')+
      (chapter === 1 ? line(['repeat'], 'Check the cards inside each <strong>Repeat</strong>, and tap its number to change how many times it runs.') : '')+
      (chapter === 2 ? line(['cast'], 'Check the <strong>Spell</strong> row and every <strong>Cast</strong> card. One mistake in a spell happens every time it is cast.') : '')+
      (chapter === 3 ? line(['if'], 'Check what each <strong>If</strong> looks for, and which cards sit in “do” and “otherwise”. The halls change every time.') : '')+
      '<li><span class="ro-rule-cards"><b class="ro-mini ro-c-crown">'+icon('crown')+'</b></span><span>Fix it with the crown number of changes or fewer for a crown and 10 XP. <strong>Start over</strong> brings back the jester’s cards.</span></li></ul>';
    return '<ul class="ro-rules">'+
      line(['step', 'left', 'right'], '<strong>Step</strong> moves Leo one square the way his gold arrow points. <strong>Left</strong> and <strong>Right</strong> turn him on the spot.')+
      (chapter === 0 ? line(['jump', 'swing', 'open'], '<strong>Jump</strong> hops a pit, <strong>Swing</strong> scares off a monster, <strong>Open</strong> opens a door. Leo must be facing it.') : '')+
      (chapter === 1 ? line(['repeat'], '<strong>Repeat</strong> plays the cards inside it again and again.') : '')+
      (chapter === 2 ? line(['cast'], 'Write moves in the <strong>Spell</strong> row once. Each <strong>Cast</strong> card plays the whole spell.') : '')+
      (chapter === 3 ? line(['if'], '<strong>If</strong> checks the square in front of Leo, then runs “do” or “otherwise”. The halls change, so one plan must fit them all.') : '')+
      '<li><span class="ro-rule-cards"><b class="ro-mini ro-c-crown">'+icon('crown')+'</b></span><span>Rescue Dot using the crown number of cards or fewer to earn a crown and 10 XP.</span></li></ul>';
  }
  function changeOverlay(mode, focusSelector) {
    if (mode === 'exit' || mode === 'pause' || !mode) stopNarration();
    if (mode === 'room') feedback('clear');
    overlay = mode;
    cover.hidden = !mode;
    syncTools();
    if (!mode) {panel.replaceChildren(); syncHud(); return;}
    let title, body, actions, symbol = 'crown';
    const crowns = results.filter(r => r === 'crown').length;
    if (mode === 'intro') {
      title = debug ? 'Fix the jester’s tricks!' : 'Give Leo his orders!';
      body = '<p>'+chapterCfg().blurb+(debug ? ' Rescue Dot in every room.' : ' Dot is locked in a tower room at the end of each hall.')+'</p>'+rules()+picker();
      if (debug) symbol = 'jester';
      actions = '<button class="button gold" data-action="start">'+icon('run')+' Start</button>';
    } else if (mode === 'room') {
      const r = room(), s = lastSolve, last = roomIndex === ROOMS - 1;
      title = debug ? 'Trick fixed!' : 'Dot is free!';
      const used = debug ? s.made : s.cards, par = debug ? r.fixes : r.par;
      body = '<div class="ro-final"><small>'+(debug ? 'Changes made' : 'Cards used')+'</small><b>'+used+'</b>'+(s.crown ? '<em>Crown!</em>' : '<span>Crown at '+par+' or fewer</span>')+'</div>'+
        '<p>'+(s.crown ? (used < par ? 'Even fewer than the crown number. Brilliant! +10 XP' : debug ? 'Just the jester’s '+(par === 1 ? 'trick' : 'tricks')+', fixed. +10 XP' : 'That’s the crown number! +10 XP')
          : showed ? 'That was the Show me answer, so no crown this time.' : (debug ? 'Can you fix it with fewer changes? ' : 'Can you do it with fewer cards? ')+crownHint(r))+'</p>';
      actions = '<button class="button gold" data-action="next">'+(last ? icon('crown')+' Finish the chapter' : icon('run')+' Next room')+'</button>'+
        (s.crown || showed ? '' : '<button class="ro-secondary" data-action="again">Try for the crown</button>');
    } else if (mode === 'chapter') {
      title = chapterCfg().name+' done!';
      const best = keep.bestScores()[chapter];
      body = '<div class="ro-final"><small>Crowns</small><b>'+crowns+' / '+ROOMS+'</b>'+(newBest ? '<em>New best!</em>' : best !== null ? '<span>Best '+best+' / '+ROOMS+'</span>' : '')+'</div>'+
        '<p>Dot is safe and sound. '+crowns * 10+' XP</p>';
      const nextName = chapter === CH.length - 1 ? 'Play again' : 'Go to '+CH[chapter + 1].name;
      actions = '<button class="button gold" data-action="advance">'+nextName+'</button><button class="ro-secondary" data-action="exit">Game library</button>';
    } else if (mode === 'exit') {
      title = 'Leave the castle?';
      body = '<p>Leaving now won’t save XP for the rooms you have finished. Finish all '+ROOMS+' to save it.</p>';
      actions = '<button class="button gold" data-action="stay">Keep playing</button><button class="ro-secondary" data-action="leave">Leave</button>';
    }
    panel.innerHTML = '<span class="ro-panel-icon">'+icon(symbol)+'</span><h2 id="ro-overlay-title">'+title+'</h2>'+body+'<div class="ro-panel-actions">'+actions+'</div>';
    panel.querySelector(focusSelector || '.ro-panel-actions button').focus({preventScroll:true});
    syncHud();
  }
  function nextRoom() {
    if (roomIndex < ROOMS - 1) {changeOverlay(''); openRoom(roomIndex + 1); beginRoom(); return;}
    const score = results.filter(r => r === 'crown').length;
    finished = true;
    newBest = keep.rememberBest(chapter, score);
    onComplete(score);
    sound.victory();
    changeOverlay('chapter');
  }

  // ---------- Input ----------
  root.addEventListener('click', event => {
    const t = event.target;
    const pickButton = t.closest('[data-pick]');
    if (pickButton) {
      const n = Number(pickButton.dataset.pick);
      if (n !== chapter) {newRun(n); keep.rememberChapter(n);}
      changeOverlay('intro', '[data-pick="'+n+'"]');
      return;
    }
    const add = t.closest('[data-add]');
    if (add) {addCard(add.dataset.add); return;}
    if (busy() && !t.closest('[data-action]') && !t.closest('[data-hall]')) return;
    const node = t.closest('[data-node]');
    if (node) {pick(Number(node.dataset.node)); return;}
    const slot = t.closest('[data-slot]');
    if (slot) {const list = listOf(slot.dataset.slot); cursor = {ref:slot.dataset.slot, index:list ? list.length : 0}; popover = null; sound.click(); renderProgram(true); return;}
    const start = t.closest('[data-start]');
    if (start) {cursor = {ref:start.dataset.start, index:0}; popover = null; sound.click(); renderProgram(true); return;}
    const chip = t.closest('[data-times],[data-cond]');
    if (chip) {const id = Number(chip.dataset.times || chip.dataset.cond); popover = popover?.id === id ? null : {id}; sound.click(); renderProgram(); program.querySelector('.ro-pop button[aria-pressed="true"], .ro-pop button')?.focus({preventScroll:true}); return;}
    const setN = t.closest('[data-set-times]');
    if (setN) {const [id, n] = setN.dataset.setTimes.split(',').map(Number); setCount(id, n); program.querySelector('[data-times="'+id+'"]')?.focus({preventScroll:true}); return;}
    const setC = t.closest('[data-set-cond]');
    if (setC) {const [id, c] = setC.dataset.setCond.split(','); setCond(Number(id), c); program.querySelector('[data-cond="'+id+'"]')?.focus({preventScroll:true}); return;}
    const hallButton = t.closest('[data-hall]');
    if (hallButton) {if (!play || play.over) {resetBoard(Number(hallButton.dataset.hall)); sound.click();} return;}
    switch (t.closest('[data-action]')?.dataset.action) {
      case 'exit': requestExit(); break;
      case 'start': started = true; sound.unlock(); changeOverlay(''); beginRoom(); fitPlay(); break;
      case 'run': startRun(false); break;
      case 'once': startRun(true); break;
      case 'reset': if (!overlay) {resetBoard(hall); renderProgram(); say('Leo is back at the start.');} break;
      case 'prev': moveCursor(-1); break;
      case 'fwd': moveCursor(1); break;
      case 'remove': removeCard(); break;
      case 'clear': clearAll(); break;
      case 'show': showAnswer(); break;
      case 'next': nextRoom(); break;
      case 'again':
        changeOverlay('');
        if (debug) {loadBug(); edited(); say('The jester’s cards are back. Can you fix them with '+plural(room().fixes, 'change')+' or fewer?');}
        else say('Can you rescue Dot with '+room().par+' cards or fewer? '+crownHint(room()));
        resetBoard(0); break;
      case 'advance': {const n = chapter === CH.length - 1 ? chapter : chapter + 1; keep.rememberChapter(n); newRun(n); changeOverlay('intro'); break;}
      case 'speed': fast = !fast; try {localStorage.setItem(SPEED_KEY, fast ? 'fast' : 'slow');} catch {} showSpeed(); break;
      case 'sound': sound.toggle(); showSound(); break;
      case 'stay': changeOverlay(modeBeforeExit); break;
      case 'leave': {const go = exitCallback; exitCallback = null; changeOverlay(''); go?.(); break;}
    }
  }, listen);
  root.addEventListener('keydown', event => {
    if (overlay || !started || event.ctrlKey || event.metaKey || event.altKey) return;
    const k = event.key.toLowerCase();
    if (k === 'escape') {if (popover) {popover = null; renderProgram();} else if (play && !play.over) stopRun(); else return;}
    else if (k === 'g') startRun(false);
    else if (k === 'n') startRun(true);
    else if (k === 'backspace' || k === 'delete') removeCard();
    else if ((k === 'arrowleft' || k === 'arrowright') && !event.target.closest('.ro-pop')) moveCursor(k === 'arrowleft' ? -1 : 1);
    else if (k === 'enter' && event.target === stage) startRun(false);
    else {
      const t = room().cards.find(c => CARD[c].key === k);
      if (!t || event.target.closest('input, textarea')) return;
      addCard(t);
    }
    event.preventDefault();
  }, listen);

  // ---------- Effects ----------
  function burst(x, y, colors, n, stars) {
    if (reducedMotion.matches) n = Math.min(n, 8);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = 80 + Math.random() * 180;
      fx.particles.push({x, y, vx:Math.cos(a) * v, vy:Math.sin(a) * v - 110, age:0, life:.55 + Math.random() * .45, size:3 + Math.random() * 4,
        color:colors[i % colors.length], star:stars && i % 3 === 0});
    }
  }

  // ---------- Animation ----------
  const view = () => boardView(W, H, lay());
  function step(dt) {
    if (clearArmed && performance.now() - clearArmed > 2500) {clearArmed = 0; syncTools();}
    if (play) {
      if (play.wait > 0) {
        play.wait -= dt;
        if (play.wait <= 0) {
          if (play.after === 'hall') {
            const old = play, nextHall = old.halls[old.hi + 1];
            resetBoard(nextHall);
            play = {...old, hi:old.hi + 1, res:run(lay(), main, spell), fi:-1, t:0, k:0, wait:0, after:null, paused:false};
            syncTools(); say('Running hall '+(hall + 1)+' of '+room().lays.length+'…');
            next();
          } else if (play.after === 'solved') {play.over = true; syncTools(); solved();}
          else {play.over = true; syncTools(); say('Hall '+(hall + 1)+' works! Press Run to try every hall.', 'right');}
        }
      } else if (!play.over && !play.paused) {
        const f = frame();
        if (f) {
          const speed = (fast ? 2.6 : 1) * (play.once ? 1.2 : rampAt(play.fi));
          play.t += dt * speed;
          const d = durOf(f);
          const previous = play.k;
          play.k = Math.min(1, play.t / d);
          if (f.type === 'act' && f.hit != null && previous < contact && play.k >= contact && !reducedMotion.matches) {
            const v = view(), m = lay().monsters[f.hit], p = feet(v, m.x, m.y);
            fx.slashes.push({x:p.x, y:p.y - v.T * .4, angle:f.before.dir * Math.PI / 2 - .6, size:v.T * 1.1, age:0, life:.22});
          }
          if (play.t >= d) {
            settle(f);
            if (f.type === 'act' && f.fail) {play.fi = play.res.frames.length; endHall();}
            else {
              const upcoming = play.res.frames[play.fi + 1];
              if (play.once && (f.type === 'act' || f.type === 'check') && upcoming) {play.paused = true; play.k = 1; play.t = d; markRun(upcoming); sayQuietly('Next: '+describe(upcoming));}
              else next();
            }
          }
        }
      }
    }
    for (const p of fx.particles) {p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 480 * dt;}
    for (const s of fx.slashes) s.age += dt;
    for (const f of fx.texts) f.age += dt;
    fx.particles = fx.particles.filter(p => p.age < p.life);
    fx.slashes = fx.slashes.filter(s => s.age < s.life);
    fx.texts = fx.texts.filter(f => f.age < f.life);
  }
  const describe = f => f.type === 'act' ? CARD[f.order].long : f.type === 'check' ? 'check the If' : f.type === 'loop' ? 'repeat' : 'cast the spell';
  // One order at a time: each press plays the next card.
  function onceMore() {
    if (!play || play.over || !play.paused) return false;
    play.paused = false;
    next();
    return true;
  }
  function look(t) {
    const k = play && !play.paused && !play.over ? play.k : 1;
    return roomPose(lay(), shown, frame(), k, t, {
      leoFace, gone, freedAt, quiet:reducedMotion.matches, trail:play ? trail : [], failAt:play?.over ? failAt : null
    });
  }
  function draw(now) {
    const c = ctx;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, W, H);
    if (!shown) return;
    const v = view(), key = chapter+':'+roomIndex+':'+hall+':'+W+'x'+H+':'+dpr;
    if (key !== layerKey) {dropRoom(layer); layer = paintRoom(v, lay(), roomIndex * 7 + chapter * 31, dpr); layerKey = key; torches = torchesOf(lay(), roomIndex + chapter * 3);}
    drawRoom(c, v, lay(), look(now), layer, torches, now);
    drawEffects(c, fx, now);
  }
  function tick(ms) {
    if (disposed) return;
    const start = measure && performance.now();
    const now = ms / 1000, dt = lastFrame ? Math.min(.1, now - lastFrame) : 0;
    lastFrame = now;
    if (!document.querySelector('dialog[open]') && overlay !== 'exit') step(dt);
    draw(now);
    measure?.(ms, start);
    frameId = requestAnimationFrame(tick);
  }
  function fit() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    W = w; H = h;
    draw(performance.now() / 1000);
  }
  // One order: the first press starts a step-by-step run; later presses play the next card.
  el('[data-action="once"]').addEventListener('click', event => {if (onceMore()) event.stopImmediatePropagation();}, {capture:true, signal:events.signal});
  root.addEventListener('keydown', event => {if (event.key.toLowerCase() === 'n' && !overlay && started && !event.ctrlKey && !event.metaKey && onceMore()) {event.preventDefault(); event.stopImmediatePropagation();}}, {capture:true, signal:events.signal});
  const observer = new ResizeObserver(fit);
  observer.observe(stage);
  preload().then(() => {if (!disposed) {layerKey = ''; draw(performance.now() / 1000);}});
  document.fonts?.load('italic 900 40px "Barlow Condensed"').then(() => {if (!disposed) draw(performance.now() / 1000);}).catch(() => {});
  showSound(); showSpeed();
  openRoom(0);
  fit();
  changeOverlay('intro');
  frameId = requestAnimationFrame(tick);
  return {requestExit, destroy() {
    disposed = true; cancelAnimationFrame(frameId); observer.disconnect(); events.abort(); sound.close(); dropRoom(layer);
  }};
}
