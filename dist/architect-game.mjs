import {feedback, stopNarration} from './narration.mjs';
import {DAYS, SHOTS, COLS, ROWS, CHAPTERS, makeDay, newSeed, check, counts, area, perimeter, answerFor, free, cellsOf, roomFor, kindOf, aimResult} from './architect-engine.mjs';
import {preload, plotView, screenRect, cellAt, spanOf, shown, drawGround, drawProp, lookOf, drawBuilding, drawSelection, drawTotal, drawArchitect,
  edgesOf, tilesOf, nightLayout, reach, toward, angleAt, drawNight, drawDusk, drawEffects, angleWord} from './architect-art.mjs';
import {frameMeter} from './painted-art.mjs';
import {cue, setGameSound} from './sound.mjs';

// Royal Architect: by day Leo marks out pens, market floors and gardens on the village plot to match each villager's
// order (perimeter and area); by night he turns the ballista to the angle Tally the owl calls out.
const CHAPTER_KEY = 'kh-royals-royal-architect-chapter-v1';
const BEST_KEY = 'kh-royals-royal-architect-best-v1';
const SOUND_KEY = 'kh-royals-royal-architect-sound-v1';
const artwork = {
  hammer:'<path d="M14 4.5 19.5 10M11.5 7l5.5 5.5M4 20l9-9M12.6 5.9l2.7-2.7 5.5 5.5-2.7 2.7"/>',
  crown:'<path d="m3 7 5 4 4-7 4 7 5-4-3 11H6zm4 14h10"/>',
  moon:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
  restart:'<path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 4v4.5h4.5"/>',
  sound:'<path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" stroke="none"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
  mute:'<path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" stroke="none"/><path d="m16.5 9.5 5 5m0-5-5 5"/>',
  left:'<path d="m15 6-6 6 6 6"/>',
  right:'<path d="m9 6 6 6-6 6"/>',
  grid:'<rect x="3.5" y="3.5" width="17" height="17" rx="1.5"/><path d="M9.2 3.5v17M14.8 3.5v17M3.5 9.2h17M3.5 14.8h17"/>',
  bolt:'<path d="M4 20 18 6M13 5.5h5.5V11"/>'
};
function icon(type) {
  return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">'+artwork[type]+'</svg>';
}
function savedChapter() {
  try {const n = Number(localStorage.getItem(CHAPTER_KEY)); return Number.isInteger(n) && n >= 0 && n < CHAPTERS.length ? n : 0;} catch {return 0;}
}
function rememberChapter(n) {try {localStorage.setItem(CHAPTER_KEY, String(n));} catch {}}
// Best result per chapter: days finished with no mistakes, 0 to 5.
function bestScores() {
  try {
    const saved = JSON.parse(localStorage.getItem(BEST_KEY)) || {};
    return CHAPTERS.map((_, i) => {const n = saved[i]; return Number.isInteger(n) && n >= 0 && n <= DAYS ? n : null;});
  } catch {return CHAPTERS.map(() => null);}
}
function rememberBest(chapter, score) {
  const best = bestScores();
  if (best[chapter] !== null && score <= best[chapter]) return false;
  best[chapter] = score;
  try {localStorage.setItem(BEST_KEY, JSON.stringify(Object.fromEntries(best.map((n, i) => [i, n]))));} catch {}
  return true;
}

// Small synthesized sounds: a tick for each piece counted, a build chime, a ballista twang and a few fanfares.
// Drawn sounds, with the arcade's recordings for right and wrong builds, Tally's hoot and the end of each day.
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
    tick(k) {play((a, t) => tone(a, 520 + k * 38, t, .07, 'square', .035, 700 + k * 38));},
    knock() {play((a, t) => {tone(a, 180, t, .08, 'triangle', .1, 120); tone(a, 900, t, .04, 'square', .02, 600);});},
    build() {if (!rec('correct')) play((a, t) => [523, 659, 784, 1047].forEach((f, i) => tone(a, f, t + i * .07, .22, 'triangle', .1)));},
    nope() {if (!rec('try-again')) play((a, t) => {tone(a, 260, t, .1, 'sine', .07, 230); tone(a, 200, t + .1, .14, 'sine', .07, 170);});},
    crumble() {play((a, t) => {tone(a, 150, t, .35, 'sawtooth', .04, 70); tone(a, 95, t + .08, .4, 'square', .03, 55);});},
    click() {play((a, t) => tone(a, 1800, t, .03, 'square', .02, 1500));},
    twang() {play((a, t) => {tone(a, 180, t, .25, 'sawtooth', .06, 90); tone(a, 1100, t, .12, 'triangle', .05, 400);});},
    thunk() {play((a, t) => {tone(a, 140, t, .18, 'square', .08, 70); [784, 1047, 1319].forEach((f, i) => tone(a, f, t + .08 + i * .06, .2, 'triangle', .08));});},
    whoosh() {play((a, t) => {tone(a, 900, t, .4, 'sawtooth', .02, 260); tone(a, 1400, t + .03, .35, 'sine', .04, 500);});},
    hoot() {if (!rec('owl')) play((a, t) => {tone(a, 420, t, .22, 'sine', .09, 380); tone(a, 400, t + .3, .3, 'sine', .09, 340);});},
    dusk() {play((a, t) => [784, 659, 523, 392].forEach((f, i) => tone(a, f, t + i * .14, .35, 'sine', .06)));},
    fanfare(last = false) {if (!rec(last ? 'victory' : 'floor-clear')) play((a, t) => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(a, f, t + i * .12, i > 3 ? .45 : .2, 'triangle', .11)));},
    close() {audio?.close?.().catch?.(() => {});}
  };
}

// The order giver's name is already visible beside the decorative portrait.
const leoPortrait = 'assets/leo-knight.jpg';
export function showOrderPortrait(img, who = '') {
  if (img.dataset.villager === who) return;
  img.dataset.villager = who;
  img.onerror = who ? () => {
    img.onerror = null;
    img.src = leoPortrait;
  } : null;
  img.src = who ? 'assets/architect/villagers/' + (PORTRAIT[who] || who.toLowerCase().replaceAll(' ', '-')) + '.png' : leoPortrait;
}

// What each villager says about their order.
function jobText(o) {
  switch (o.kind) {
    case 'pen': return CROP[o.crop]+' pen · '+o.perimeter+' fence pieces';
    case 'penSide': return CROP[o.crop]+' pen · one side '+o.side+' · '+o.perimeter+' fence pieces';
    case 'floor': return cap(o.shop)+' floor · '+o.area+' tiles';
    case 'floorSide': return cap(o.shop)+' floor · one side '+o.side+' · '+o.area+' tiles';
    case 'garden': return 'Flower garden · '+o.area+' beds · shortest wall';
    case 'paddock': return 'Gourdhorn paddock · '+o.perimeter+' fence pieces · most room';
    default: return 'Training yard · '+o.area+' tiles · '+o.perimeter+' wall pieces';
  }
}
function askText(o) {
  switch (o.kind) {
    case 'pen': return o.who+' has '+o.perimeter+' pieces of fence for the '+CROP[o.crop]+'s. Mark out a pen that uses all '+o.perimeter+'.';
    case 'penSide': return o.who+'’s '+CROP[o.crop]+' pen must be '+o.side+' squares along one side and use '+o.perimeter+' fence pieces. How long is the other side?';
    case 'floor': return o.who+' needs a '+o.shop+' floor of exactly '+o.area+' square tiles.';
    case 'floorSide': return o.who+'’s '+o.shop+' must be '+o.side+' tiles along one side and '+o.area+' tiles in all. How long is the other side?';
    case 'garden': return o.who+' wants '+o.area+' flower beds with the shortest wall round them. Stone walls are costly!';
    case 'paddock': return o.who+' has '+o.perimeter+' fence pieces. Give the Gourdhorn as much room inside as you can.';
    default: return o.who+' wants a training yard with '+o.area+' tiles inside and '+o.perimeter+' wall pieces round it.';
  }
}
const cap = s => s[0].toUpperCase() + s.slice(1);
const CROP = {cottonmoth:'Cottonmoth', leekhopper:'Leekhopper', rollymelon:'Rollymelon', 'eggplant-ant':'Eggplant Ant'};
// Two villagers have a new job, but their portraits keep their old file names.
const PORTRAIT = {'Hopperherd Nell':'goatherd-nell', 'Pondkeeper Finn':'fishmonger-finn'};
const tileWord = o => o.kind === 'garden' ? 'beds' : o.kind === 'paddock' ? 'squares of room' : 'tiles';
const nounOf = o => ({pen:'pen', penSide:'pen', floor:'floor', floorSide:'floor', garden:'garden', paddock:'paddock'})[o.kind] || 'yard';
const plural = (n, word) => n+' '+word+(n === 1 ? '' : 's');

export function launchQuest(container, quest, {onComplete, onExit}) {
  let chapter = savedChapter(), seed = newSeed(), dayIndex = 0, day = null, results = [], mistakes = 0, retried = false;
  // The day: the plot's trees and rocks, what is built, the order being worked on and the rectangle marked out.
  let props = [], built = [], blocked = new Set(), orderIndex = 0, sel = null, dragFrom = null, tries = 0, ghost = null;
  // The night: which shot, where the ballista points and what the field shows.
  let phase = 'day', shotIndex = 0, aim = 90, night = null, shotTries = 0;
  let anim = null, overlay = '', exitCallback = null, modeBeforeExit = '', started = false, finished = false, disposed = false, newBest = false, touched = false;
  let W = 960, H = 540, dpr = 1, lastFrame = 0, frameId = 0, holdTimer = 0, holdRepeat = 0;
  const fx = {particles:[], slashes:[], texts:[]};
  const sound = createSound();
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const events = new AbortController();
  const listen = {signal:events.signal};
  container.innerHTML = `
    <section class="ra" aria-labelledby="ra-title">
      <div class="ra-heading">
        <div><button type="button" class="ra-back" data-action="exit">Game library</button>
          <h1 id="ra-title">Royal <span>Architect</span></h1></div>
        <div class="ra-level"><span data-level></span><strong data-place></strong></div>
      </div>
      <div class="ra-cabinet">
        <div class="ra-hud">
          <div class="ra-job"><img src="${leoPortrait}" alt="" width="54" height="54" data-villager="">
            <div><small data-who>Today’s job</small><strong data-job></strong></div></div>
          <div class="ra-meter"><div><small>Days</small><span data-count></span></div><div class="ra-slots" aria-hidden="true">${'<i></i>'.repeat(DAYS)}</div></div>
          <div class="ra-tools">
            <button type="button" class="ra-tool" data-action="restart" aria-label="Start this day over" title="Start this day over">${icon('restart')}</button>
            <button type="button" class="ra-tool" data-action="sound"></button>
          </div>
        </div>
        <div class="ra-stage" tabindex="0" aria-label="Village plot">
          <canvas aria-hidden="true">Play Royal Architect using a browser that supports canvas.</canvas>
          <div class="ra-overlay" hidden><div class="ra-panel" role="group" aria-labelledby="ra-overlay-title"></div></div>
        </div>
        <div class="ra-controls">
          <div class="ra-build">
            <div class="ra-size" role="group" aria-label="Size of the building">
              <span class="ra-size-name">Across</span>
              <button type="button" class="ra-step" data-size="across,-1" aria-label="One square narrower">−</button><output data-across>–</output>
              <button type="button" class="ra-step" data-size="across,1" aria-label="One square wider">+</button>
              <span class="ra-size-name">Down</span>
              <button type="button" class="ra-step" data-size="down,-1" aria-label="One square shorter">−</button><output data-down>–</output>
              <button type="button" class="ra-step" data-size="down,1" aria-label="One square longer">+</button>
            </div>
            <button type="button" class="button gold ra-go" data-action="build">${icon('hammer')} Build</button>
          </div>
          <div class="ra-aim" hidden>
            <button type="button" class="ra-step ra-turn" data-turn="1" aria-label="Turn the ballista left one degree">${icon('left')}</button>
            <div class="ra-dial" role="slider" tabindex="0" aria-label="Ballista angle" aria-valuemin="0" aria-valuemax="180" aria-valuenow="90" aria-valuetext="90 degrees"></div>
            <button type="button" class="ra-step ra-turn" data-turn="-1" aria-label="Turn the ballista right one degree">${icon('right')}</button>
            <button type="button" class="button gold ra-go" data-action="fire">${icon('bolt')} Fire</button>
          </div>
        </div>
        <div class="ra-comms"><span class="ra-comms-mark" aria-hidden="true">${icon('hammer')}</span><p data-message role="status" aria-live="polite"></p></div>
        <p class="ra-sr" data-sel-sr aria-live="polite"></p>
      </div>
      <p class="ra-key-guide" data-guide></p>
    </section>`;
  const root = container.querySelector('.ra');
  const el = selector => root.querySelector(selector);
  const canvas = el('canvas'), ctx = canvas.getContext('2d');
  const meter = frameMeter(canvas);
  let ground;
  const stage = el('.ra-stage'), cover = el('.ra-overlay'), panel = el('.ra-panel');
  const message = el('[data-message]'), soundButton = el('[data-action="sound"]'), dial = el('.ra-dial');
  const slots = [...root.querySelectorAll('.ra-slots i')];
  const portrait = el('[data-villager]');
  const chapterCfg = () => CHAPTERS[chapter];
  const order = () => day.orders[orderIndex];

  function showSound() {
    soundButton.innerHTML = icon(sound.on ? 'sound' : 'mute');
    soundButton.setAttribute('aria-label', sound.on ? 'Turn sound off' : 'Turn sound on');
    soundButton.title = sound.on ? 'Sound on' : 'Sound off';
    soundButton.setAttribute('aria-pressed', String(!sound.on));
  }
  function say(text, tone = '') {
    message.textContent = text;
    el('.ra-comms').classList.toggle('ra-correction', tone === 'wrong');
    el('.ra-comms').classList.toggle('ra-praise', tone === 'right');
  }
  function sayQuietly(text) {el('[data-sel-sr]').textContent = text;}

  // ---------- The day ----------
  function newDay(index, again = false) {
    dayIndex = index; day = makeDay(chapter, index, seed);
    props = day.props.map(p => ({...p})); built = []; orderIndex = 0; sel = null; dragFrom = null; tries = 0; ghost = null;
    phase = 'day'; anim = null; night = null; shotIndex = 0;
    if (!again) {mistakes = 0; retried = false;}
    rebuildBlocked();
    syncHud();
  }
  function rebuildBlocked() {
    blocked = new Set(props.map(p => p.x + p.y * COLS));
    for (const b of built) for (const id of cellsOf(b.b)) blocked.add(id);
  }
  // Each new order: make sure some answer still fits, clearing trees or opening a fresh field if not.
  function beginOrder(extra = '') {
    tries = 0; ghost = null; sel = null;
    let note = '';
    if (!roomFor(order(), blocked)) {
      if (props.length) {props = []; rebuildBlocked(); note = 'The woodcutter cleared the trees and rocks to make room. ';}
      if (!roomFor(order(), blocked)) {built = []; rebuildBlocked(); note = 'This field is full, so the builders opened a fresh field next door. ';}
    }
    say(extra + note + askText(order()) + (orderIndex === 0 && dayIndex === 0 ? ' Drag across the squares to mark it out, then press Build.' : ''));
    syncHud();
  }
  // Text for a rectangle's sides as Leo sees them on screen.
  const dims = b => shown(view(), b);
  const sideSum = b => {const {across, down} = dims(b); return across+' + '+down+' + '+across+' + '+down+' = '+perimeter(b);};
  const rowsOf = b => {const {across, down} = dims(b); return plural(down, 'row')+' of '+across+' = '+area(b);};
  function setSel(b, quiet = false) {
    sel = b;
    touched = true;
    syncControls();
    if (b && !quiet) {const {across, down} = dims(b); sayQuietly('Marked out '+across+' across and '+down+' down'+(free(blocked, b) ? '.' : ', but something is in the way.'));}
  }
  // The steppers and arrow keys change the size as seen on screen; a turned plot swaps across and down.
  function resize(dAcross, dDown) {
    if (phase !== 'day' || anim || overlay) return;
    const v = view();
    let b = sel ? {...sel} : startSpot();
    if (!sel) {setSel(b); return;}
    const [dw, dh] = v.turned ? [dDown, dAcross] : [dAcross, dDown];
    b.w = Math.max(1, Math.min(COLS, b.w + dw)); b.h = Math.max(1, Math.min(ROWS, b.h + dh));
    if (b.x + b.w > COLS) b.x = Math.max(0, COLS - b.w);
    if (b.y + b.h > ROWS) b.y = Math.max(0, ROWS - b.h);
    sound.click(); setSel(b);
  }
  function move(dAcross, dDown) {
    if (phase !== 'day' || anim || overlay) return;
    if (!sel) {setSel(startSpot()); return;}
    const v = view(), [dx, dy] = v.turned ? [dDown, dAcross] : [dAcross, dDown];
    const b = {...sel, x:Math.max(0, Math.min(COLS - sel.w, sel.x + dx)), y:Math.max(0, Math.min(ROWS - sel.h, sel.y + dy))};
    sound.click(); setSel(b);
  }
  // Where a fresh rectangle starts: the first free 2 × 2 (or single square) on the plot.
  function startSpot() {
    for (const [w, h] of [[2, 2], [1, 1]]) for (let y = 0; y + h <= ROWS; y++) for (let x = 0; x + w <= COLS; x++) if (free(blocked, {x, y, w, h})) return {x, y, w, h};
    return {x:0, y:0, w:1, h:1};
  }
  function build() {
    if (phase !== 'day' || anim || overlay || !started) return;
    if (!sel) {say('Mark out the '+nounOf(order())+' first: drag across the squares on the plot.', 'wrong'); sound.nope(); return;}
    if (!free(blocked, sel)) {say('Something is in the way there. Pick a spot with nothing on it.', 'wrong'); sound.nope(); return;}
    const o = order(), b = {...sel}, look = lookOf(o), v = view(), r = screenRect(v, b);
    const steps = [];
    for (const what of counts(o)) {
      const n = what === 'tiles' ? tilesOf(r, v.cell).length : edgesOf(r, v.cell).length;
      steps.push({what, n, each:reducedMotion.matches ? 0 : Math.min(.2, 2.3 / n)});
    }
    anim = {type:'count', t:0, b, o, look, steps, stage:0, shownCount:0, total:0};
    sel = null; ghost = null; syncControls();
    say('Counting…');
  }
  // After the count: does it answer the order?
  function judge(a) {
    const o = a.o, result = check(o, a.b);
    if (result.ok) {
      built.push({b:a.b, order:o, look:a.look, at:performance.now() / 1000});
      for (const id of cellsOf(a.b)) blocked.add(id);
      const r = screenRect(view(), a.b);
      burst(r.x + r.w / 2, r.y + r.h / 2, ['#ffd044', '#fff4c2', '#7cf0a8'], 26, true);
      sound.build();
      const math = counts(o).map(w => w === 'tiles' ? rowsOf(a.b)+' '+tileWord(o) : sideSum(a.b)+(o.kind === 'garden' || o.kind === 'both' ? ' wall pieces' : ' fence pieces')).join(', and ');
      const praise = o.kind === 'garden' ? ' That’s the shortest wall for '+o.area+' beds!' : o.kind === 'paddock' ? ' That’s the most room '+o.perimeter+' fence pieces can make!' : '';
      orderIndex++;
      const done = orderIndex >= day.orders.length;
      say(math+'. '+o.who+' is delighted!'+praise+(done ? '' : ' Next job…'), 'right');
      anim = {type:'pause', t:0, dur:done ? 1.6 : 1.9, then:done ? 'dusk' : 'order'};
    } else {
      mistakes++; tries++;
      sound.nope();
      anim = {type:'crumble', t:0, dur:.7, b:a.b, look:a.look};
      say(wrongText(o, a.b, result) + (tries >= 2 ? ' '+tipText(o) : ''), 'wrong');
      if (tries >= 3) {
        const s = answerFor(o), spot = s && findSpot(s);
        if (spot) {ghost = spot; say(wrongText(o, a.b, result)+' Here’s one that works, outlined in blue: '+(view().turned ? s.h+' across and '+s.w : s.w+' across and '+s.h)+' down.', 'wrong');}
      }
    }
    syncHud();
  }
  function findSpot(s) {
    for (const [w, h] of [[s.w, s.h], [s.h, s.w]]) for (let y = 0; y + h <= ROWS; y++) for (let x = 0; x + w <= COLS; x++) if (free(blocked, {x, y, w, h})) return {x, y, w, h};
    return null;
  }
  function wrongText(o, b, res) {
    const fence = o.kind === 'garden' || o.kind === 'both' ? 'wall pieces' : 'fence pieces', {across, down} = dims(b);
    switch (res.why) {
      case 'side': return 'One side must be '+o.side+' squares long, and this one is '+across+' by '+down+'.';
      case 'wall': return area(b)+' beds is right, but that wall takes '+perimeter(b)+' pieces: '+sideSum(b)+'. A squarer garden needs less wall.';
      case 'room': return perimeter(b)+' fence pieces is right, but the Gourdhorn only gets '+area(b)+' squares. A squarer paddock gives more room.';
      case 'more-fence': case 'less-fence': return 'That takes '+perimeter(b)+' '+fence+': '+sideSum(b)+'. '+o.who+' has '+o.perimeter+'.';
    }
    if (o.kind === 'pen' || o.kind === 'penSide') return 'That pen takes '+perimeter(b)+' fence pieces: '+sideSum(b)+'. '+o.who+' has '+o.perimeter+(res.why === 'more' ? ', so try a smaller pen.' : ' to use up, so try a bigger pen.');
    return 'That has '+area(b)+' '+(area(b) === 1 ? tileWord(o).replace(/s\b/, '') : tileWord(o))+': '+rowsOf(b)+'. '+o.who+' needs '+o.area+(res.why === 'more' ? ', so try a smaller one.' : ', so try a bigger one.');
  }
  function tipText(o) {
    const half = o.perimeter / 2;
    switch (o.kind) {
      case 'pen': return 'Tip: one side across plus one side down must make '+half+' (half of '+o.perimeter+'), like '+Math.floor(half / 2)+' and '+Math.ceil(half / 2)+'.';
      case 'penSide': return 'Tip: the two sides of '+o.side+' use '+o.side * 2+' pieces. The other '+(o.perimeter - o.side * 2)+' make two sides of '+(half - o.side)+'.';
      case 'floor': {const s = answerFor(o); return 'Tip: rows × tiles in each row = all the tiles. '+plural(s.h, 'row')+' of '+s.w+' make '+o.area+'.';}
      case 'floorSide': return 'Tip: '+o.side+' × ? = '+o.area+'. Count by '+o.side+'s until you reach '+o.area+'.';
      case 'garden': {const pairs = []; for (let w = 1; w * w <= o.area; w++) if (o.area % w === 0) pairs.push(w+' by '+o.area / w); return 'Tip: '+o.area+' beds can be '+pairs.join(', ')+'. The squarest one needs the least wall.';}
      case 'paddock': return 'Tip: one side across plus one down makes '+half+'. Sides that are close together, like '+Math.floor(half / 2)+' and '+Math.ceil(half / 2)+', give the most room.';
      default: return 'Tip: one side across plus one down makes '+half+', and across × down makes '+o.area+'.';
    }
  }

  // ---------- The night ----------
  function startNight() {
    phase = 'night'; shotIndex = 0;
    sound.hoot();
    beginShot('Night falls, and Tally the owl keeps watch from the wall. ');
  }
  function beginShot(lead = '') {
    const s = day.shots[shotIndex];
    shotTries = 0; aim = s.kind === 'turn' ? s.from : 90;
    night = {shot:s, target:s.kind === 'pick' ? null : {angle:s.angle, monster:s.monster, shown:false}, herd:s.kind === 'pick' ? s.herd.map(m => ({...m})) : null,
      eyes:chapter === 0 && dayIndex === 0, miss:null, guide:null, bolt:null, recoil:0};
    say(lead + callText(s));
    syncHud();
  }
  function callText(s) {
    if (s.kind === 'pick') {
      const what = s.want === 'acute' ? 'at an acute angle (less than 90°)' : s.want === 'right' ? 'at a right angle (90°)' : 'at an obtuse angle (more than 90°)';
      return 'Hoo! Three monsters in the field. Hit the one '+what+'.';
    }
    if (s.kind === 'turn') return 'The ballista points at '+s.from+'°. Tally hears '+aName(s.monster)+' '+s.by+'° '+(s.more ? 'more' : 'less')+' than that. Turn to it and fire!';
    return 'Hoo! Tally hears '+aName(s.monster)+' at '+s.angle+'°. Turn the ballista to '+s.angle+'° and fire!';
  }
  const aName = m => (/^[aeiou]/.test(monsterName(m)) ? 'an ' : 'a ')+monsterName(m);
  const monsterName = m => ({slime:'slime', bat:'bat', goblin:'goblin', skeleton:'skeleton', ogre:'ogre', wolf:'snow wolf'})[m] || m;
  function turn(by) {
    if (phase !== 'night' || anim || overlay || !night) return;
    const next = Math.max(0, Math.min(180, aim + by));
    if (next !== aim) {aim = next; touched = true; sound.click(); syncControls();}
  }
  function fire() {
    if (phase !== 'night' || anim || overlay || !night || !started) return;
    sound.twang();
    night.miss = null;
    anim = {type:'bolt', t:0, dur:reducedMotion.matches ? .05 : .5, angle:aim};
    night.recoil = 1;
  }
  function land(a) {
    const s = night.shot, n = nightLayout(W, H), res = aimResult(s, a.angle, chapterCfg().night.tol);
    const target = s.kind === 'pick' ? night.herd.find(m => m.angle === s.angle) : night.target;
    if (res.hit) {
      target.shown = true; target.flash = 1;
      const p = toward(n, s.angle, reach(n, s.angle));
      burst(p.x, p.y - n.R * .1, ['#ffd044', '#fff4c2', '#ff9f2e'], 30, true);
      sound.thunk();
      const size = Math.max(22, n.R * .11);
      fx.texts.push({text:'Bullseye!', x:p.x, y:Math.max(size * 1.2, p.y - n.R * .3), size, color:'#ffd044', age:0, life:1.2});
      const name = monsterName(target.monster);
      const why = s.kind === 'pick' ? ' It was at '+s.angle+'°, '+(s.want === 'right' ? 'a right angle.' : 'an '+s.want+' angle.') : s.kind === 'turn' ? ' '+s.from+'° '+(s.more ? '+ ' : '− ')+s.by+'° = '+s.angle+'°.' : ' It was at '+s.angle+'°.';
      say('Bullseye! The '+name+' runs off into the woods.'+why, 'right');
      anim = {type:'flee', t:0, dur:1.3, target};
    } else {
      mistakes++; shotTries++;
      sound.whoosh();
      const name = monsterName(target.monster);
      if (res.wrong) {
        const shown = night.herd.find(m => m.angle === res.wrong.angle);
        if (shown) shown.flash = .8;
        say('That '+monsterName(res.wrong.monster)+' is at '+res.wrong.angle+'°, '+(res.wrong.angle === 90 ? 'a right angle' : 'an '+kindOf(res.wrong.angle)+' angle')+'. '+
          (s.want === 'acute' ? 'Acute angles are less than 90°.' : s.want === 'right' ? 'A right angle is exactly 90°, like the corner of a square.' : 'Obtuse angles are more than 90°.')+' Try again!', 'wrong');
      } else {
        night.miss = {aim:a.angle, angle:s.angle};
        if (target) target.shown = true;
        const gap = Math.abs(a.angle - s.angle);
        say('Missed! The bolt flew out at '+a.angle+'°, but the '+name+' is at '+s.angle+'°: '+gap+'° '+(a.angle > s.angle ? 'too far left' : 'too far right')+'. Try again!', 'wrong');
      }
      if (shotTries >= 2) night.guide = s.angle;
    }
    syncHud();
  }
  function nextShot() {
    shotIndex++;
    if (shotIndex >= SHOTS) endDay();
    else beginShot();
  }
  function endDay() {
    const perfect = mistakes === 0 && !retried;
    results.push(perfect ? 'perfect' : 'done');
    sound.fanfare(dayIndex === DAYS - 1);
    if (dayIndex === DAYS - 1) {
      finished = true;
      const score = results.filter(r => r === 'perfect').length;
      newBest = rememberBest(chapter, score);
      onComplete(score);
      changeOverlay('chapter');
    } else changeOverlay('day');
    syncHud();
  }

  // ---------- Effects ----------
  function burst(x, y, colors, n, stars) {
    if (reducedMotion.matches) n = Math.min(n, 8);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = 90 + Math.random() * 200;
      fx.particles.push({x, y, vx:Math.cos(a) * v, vy:Math.sin(a) * v - 120, age:0, life:.6 + Math.random() * .5, size:3 + Math.random() * 5,
        color:colors[i % colors.length], star:stars && i % 3 === 0});
    }
  }

  // ---------- Screen ----------
  const view = () => plotView(W, H);
  function syncHud() {
    el('[data-level]').textContent = 'Chapter '+(chapter + 1)+' · Day '+(dayIndex + 1)+' of '+DAYS;
    el('[data-place]').textContent = chapterCfg().name;
    const done = results.length;
    el('[data-count]').textContent = done+' / '+DAYS;
    slots.forEach((s, i) => {s.className = results[i] === 'perfect' ? 'perfect' : results[i] ? 'done' : i === dayIndex && !finished ? 'now' : '';});
    if (!day) return;
    showOrderPortrait(portrait, phase === 'day' ? day.orders[orderIndex]?.who : undefined);
    if (phase === 'night' && night) {
      el('[data-who]').textContent = 'Night watch · shot '+Math.min(SHOTS, shotIndex + 1)+' of '+SHOTS;
      const s = night.shot;
      el('[data-job]').textContent = s.kind === 'pick' ? 'Hit the '+(s.want === 'right' ? 'right angle' : s.want+' angle') : s.kind === 'turn' ? s.from+'° '+(s.more ? '+ ' : '− ')+s.by+'°' : 'Monster at '+s.angle+'°';
    } else if (orderIndex < day.orders.length) {
      el('[data-who]').textContent = day.orders[orderIndex].who+' · job '+(orderIndex + 1)+' of '+day.orders.length;
      el('[data-job]').textContent = jobText(day.orders[orderIndex]);
    } else {
      el('[data-who]').textContent = 'Day '+(dayIndex + 1);
      el('[data-job]').textContent = 'All jobs done!';
    }
    syncControls();
  }
  function syncControls() {
    const isNight = phase === 'night';
    el('.ra-build').hidden = isNight; el('.ra-aim').hidden = !isNight;
    const busy = Boolean(anim) || Boolean(overlay) || !started;
    if (!isNight) {
      const d = sel ? dims(sel) : null;
      el('[data-across]').textContent = d ? d.across : '–'; el('[data-down]').textContent = d ? d.down : '–';
      root.querySelectorAll('.ra-build button').forEach(b => {b.disabled = busy;});
    } else {
      const readout = chapterCfg().night.readout;
      dial.textContent = readout ? aim+'°' : angleWord(aim);
      dial.setAttribute('aria-valuenow', String(aim)); dial.setAttribute('aria-valuetext', aim+' degrees, '+angleWord(aim));
      root.querySelectorAll('.ra-aim button').forEach(b => {b.disabled = busy;});
    }
    el('[data-action="restart"]').disabled = Boolean(overlay) || !started || finished;
    el('[data-guide]').innerHTML = isNight
      ? '<span>'+icon('left')+icon('right')+' Drag on the field, or use the arrow keys, to turn the ballista</span><span><kbd>Shift</kbd> + arrows turn 10° · <kbd>Enter</kbd> Fire</span>'
      : '<span>'+icon('grid')+' Drag across the squares to mark out a building</span><span><kbd>Arrows</kbd> move it · <kbd>Shift</kbd> + arrows resize · <kbd>Enter</kbd> Build</span>';
  }

  // ---------- Overlay screens ----------
  function picker() {
    const best = bestScores();
    return '<div class="ra-picker" role="group" aria-label="Choose a chapter">'+CHAPTERS.map((c, i) =>
      '<button type="button" data-pick="'+i+'" aria-pressed="'+(chapter === i)+'"><small>Chapter '+(i + 1)+'</small><b>'+c.name+'</b><span>'+c.skill+'</span>'+
      (best[i] !== null ? '<em>Best '+best[i]+' / '+DAYS+'</em>' : '')+'</button>').join('')+'</div>';
  }
  function rules() {
    const line = (chip, cls, text) => '<li><b class="ra-chip ra-chip-'+cls+'">'+chip+'</b><span>'+text+'</span></li>';
    return '<ul class="ra-rules">'+
      (chapter === 0 ? line('3+4+3+4', 'fence', '<strong>Perimeter</strong> is the fence all the way round. Add up every side: a pen 3 across and 4 down takes 14 pieces.') : '')+
      (chapter === 1 ? line('3 × 4', 'tiles', '<strong>Area</strong> is the tiles inside. Rows × tiles in each row: 3 rows of 4 make 12 tiles.') : '')+
      (chapter === 2 ? line('3 × 4', 'tiles', 'The same <strong>area</strong> can need more or less wall: 2 by 6 and 3 by 4 both hold 12 beds, but squarer shapes need less wall.')+
        line('4+4+4+4', 'fence', 'The same fence can hold more or less room: squarer shapes hold the most.') : '')+
      line('90°', 'angle', 'At night, turn the ballista to the angle Tally calls. <strong>Acute</strong> is less than 90°, a <strong>right angle</strong> is 90°, <strong>obtuse</strong> is more.')+
      line(icon('crown'), 'crown', 'Finish a day with no mistakes for 10 XP. There are '+DAYS+' days in each chapter.')+'</ul>';
  }
  function changeOverlay(mode, focusSelector, info = {}) {
    if (mode === 'exit' || mode === 'pause' || !mode) stopNarration();
    if (mode === 'day') feedback('clear');
    overlay = mode;
    cover.hidden = !mode;
    if (!mode) {panel.replaceChildren(); syncHud(); stage.focus({preventScroll:true}); return;}
    let title, body, actions, symbol = 'hammer';
    const perfect = results.filter(r => r === 'perfect').length;
    if (mode === 'intro') {
      title = 'Build the kingdom!';
      body = '<p>'+chapterCfg().blurb+' By day, build what the villagers ask for. By night, guard the village with the ballista.</p>'+rules()+picker();
      actions = '<button class="button gold" data-action="start">'+icon('hammer')+' Start building</button>';
    } else if (mode === 'day') {
      symbol = 'sun';
      const last = results.at(-1);
      title = 'Day '+(dayIndex + 1)+' done!';
      body = '<p>The sun comes up on a safe village. '+(last === 'perfect' ? 'No mistakes all day! +10 XP' : retried ? 'This day was started over, so no XP this time.' : plural(mistakes, 'mistake')+' today, so no XP this time. Every day is a fresh start!')+'</p>';
      actions = '<button class="button gold" data-action="next">'+icon('sun')+' Start day '+(dayIndex + 2)+'</button>';
    } else if (mode === 'chapter') {
      symbol = 'crown';
      title = chapterCfg().name+' finished!';
      const best = bestScores()[chapter];
      body = '<div class="ra-final"><small>Days with no mistakes</small><b>'+perfect+' / '+DAYS+'</b>'+(newBest ? '<em>New best!</em>' : best !== null ? '<span>Best '+best+' / '+DAYS+'</span>' : '')+'</div>'+
        '<p>The king loves Leo’s work · '+perfect * 10+' XP</p>';
      const next = chapter === CHAPTERS.length - 1 ? 'Play again' : 'Go to '+CHAPTERS[chapter + 1].name;
      actions = '<button class="button gold" data-action="advance">'+next+'</button><button class="ra-secondary" data-action="exit">Game library</button>';
    } else if (mode === 'exit') {
      title = 'Leave the kingdom?';
      body = '<p>Leaving now won’t save XP for the days you have finished. Finish all '+DAYS+' to save it.</p>';
      actions = '<button class="button gold" data-action="stay">Keep playing</button><button class="ra-secondary" data-action="leave">Leave</button>';
    }
    panel.innerHTML = '<span class="ra-panel-icon">'+icon(symbol)+'</span><h2 id="ra-overlay-title">'+title+'</h2>'+body+'<div class="ra-panel-actions">'+actions+'</div>';
    panel.querySelector(focusSelector || '.ra-panel-actions button').focus({preventScroll:true});
    syncHud();
  }
  function newRun(next = chapter) {
    chapter = next; seed = newSeed(); results = []; finished = false; newBest = false; touched = false;
    newDay(0);
  }
  function requestExit(callback = onExit) {
    if (finished || !started || (dayIndex === 0 && !touched && !results.length)) {callback(); return;}
    if (overlay === 'exit') return;
    modeBeforeExit = overlay;
    exitCallback = callback;
    changeOverlay('exit');
  }
  function restartDay() {
    if (overlay || !started || finished) return;
    retried = retried || mistakes > 0;
    newDay(dayIndex, true);
    mistakes = 0;
    beginOrder('Day '+(dayIndex + 1)+' starts over. ');
  }

  // ---------- Input ----------
  root.addEventListener('click', event => {
    const pick = event.target.closest('[data-pick]');
    if (pick) {
      const n = Number(pick.dataset.pick);
      if (n !== chapter) {newRun(n); rememberChapter(n);}
      changeOverlay('intro', '[data-pick="'+n+'"]');
      return;
    }
    const size = event.target.closest('[data-size]');
    if (size) {const [which, by] = size.dataset.size.split(','); which === 'across' ? resize(Number(by), 0) : resize(0, Number(by)); return;}
    switch (event.target.closest('[data-action]')?.dataset.action) {
      case 'exit': requestExit(); break;
      case 'start': started = true; sound.unlock(); changeOverlay(''); beginOrder(); break;
      case 'build': build(); break;
      case 'fire': fire(); break;
      case 'next': changeOverlay(''); newDay(dayIndex + 1); beginOrder('A new day! '); break;
      case 'advance': {const n = chapter === CHAPTERS.length - 1 ? chapter : chapter + 1; rememberChapter(n); newRun(n); changeOverlay('intro'); break;}
      case 'restart': restartDay(); break;
      case 'sound': sound.toggle(); showSound(); break;
      case 'stay': changeOverlay(modeBeforeExit); break;
      case 'leave': {const go = exitCallback; exitCallback = null; changeOverlay(''); go?.(); break;}
    }
  }, listen);
  // Turn buttons repeat while held.
  root.addEventListener('pointerdown', event => {
    const b = event.target.closest('[data-turn]');
    if (!b || b.disabled) return;
    event.preventDefault();
    const by = Number(b.dataset.turn);
    turn(by);
    clearTimeout(holdTimer); clearInterval(holdRepeat);
    holdTimer = setTimeout(() => {holdRepeat = setInterval(() => turn(by), 55);}, 350);
  }, listen);
  const stopHold = () => {clearTimeout(holdTimer); clearInterval(holdRepeat);};
  window.addEventListener('pointerup', stopHold, listen);
  window.addEventListener('pointercancel', stopHold, listen);
  root.addEventListener('keydown', event => {
    if (event.target.closest('[data-turn]') && (event.key === 'Enter' || event.key === ' ')) {event.preventDefault(); turn(Number(event.target.closest('[data-turn]').dataset.turn)); return;}
  }, listen);
  // Keyboard play on the stage (and the ballista dial).
  function onKey(event) {
    if (overlay || !started) return;
    const k = event.key, big = event.shiftKey;
    if (phase === 'night') {
      if (k === 'ArrowLeft' || k === 'ArrowUp') turn(big ? 10 : 1);
      else if (k === 'ArrowRight' || k === 'ArrowDown') turn(big ? -10 : -1);
      else if (k === 'Home') turn(180 - aim);
      else if (k === 'End') turn(-aim);
      else if (k === 'Enter' || k === ' ') fire();
      else return;
    } else {
      const d = {ArrowLeft:[-1, 0], ArrowRight:[1, 0], ArrowUp:[0, -1], ArrowDown:[0, 1]}[k];
      if (d) big ? resize(d[0], d[1]) : move(d[0], d[1]);
      else if (k === 'Enter' || k === ' ') build();
      else return;
    }
    event.preventDefault();
  }
  stage.addEventListener('keydown', onKey, listen);
  dial.addEventListener('keydown', onKey, listen);
  // Dragging: on the plot it marks out a rectangle; at night it turns the ballista.
  canvas.addEventListener('pointerdown', event => {
    if (overlay || !started || anim) return;
    const p = point(event);
    if (phase === 'night') {
      aim = angleAt(nightLayout(W, H), p.x, p.y); touched = true; syncControls();
      canvas.setPointerCapture(event.pointerId); dragFrom = {night:true};
      return;
    }
    const v = view(), c = cellAt(v, p.x, p.y);
    if (!c) return;
    canvas.setPointerCapture(event.pointerId);
    dragFrom = c; setSel(spanOf(c, c), true);
  }, listen);
  canvas.addEventListener('pointermove', event => {
    if (!dragFrom || anim || overlay) return;
    const p = point(event);
    if (dragFrom.night) {const a = angleAt(nightLayout(W, H), p.x, p.y); if (a !== aim) {aim = a; syncControls();} return;}
    const v = view();
    const col = Math.max(0, Math.min(v.cols - 1, Math.floor((p.x - v.ox) / v.cell))), row = Math.max(0, Math.min(v.rows - 1, Math.floor((p.y - v.oy) / v.cell)));
    const c = v.turned ? {x:row, y:col} : {x:col, y:row};
    const b = spanOf(dragFrom, c);
    if (!sel || b.x !== sel.x || b.y !== sel.y || b.w !== sel.w || b.h !== sel.h) setSel(b, true);
  }, listen);
  canvas.addEventListener('pointerup', () => {
    if (dragFrom && !dragFrom.night && sel) setSel(sel);
    dragFrom = null;
  }, listen);
  canvas.addEventListener('pointercancel', () => {dragFrom = null;}, listen);
  function point(event) {const r = canvas.getBoundingClientRect(); return {x:event.clientX - r.left, y:event.clientY - r.top};}

  // ---------- Animation ----------
  function step(dt) {
    if (anim) {
      anim.t += dt;
      if (anim.type === 'count') {
        const st = anim.steps[anim.stage];
        const want = st.each ? Math.min(st.n, Math.floor(anim.t / st.each) + 1) : st.n;
        while (anim.shownCount < want) {anim.shownCount++; if (st.each) sound[st.what === 'tiles' ? 'tick' : 'knock'](Math.min(24, anim.shownCount));}
        const doneAt = st.each * st.n + .7;
        if (anim.t >= doneAt) {
          if (anim.stage < anim.steps.length - 1) {anim.stage++; anim.t = 0; anim.shownCount = 0;}
          else {const a = anim; anim = null; judge(a);}
        }
      } else if (anim.dur && anim.t >= anim.dur) {
        const a = anim; anim = null;
        if (a.type === 'pause') {
          if (a.then === 'dusk') {anim = {type:'dusk', t:0, dur:reducedMotion.matches ? .1 : 1.6}; sound.dusk(); say('The sun goes down over the village…');}
          else beginOrder();
        } else if (a.type === 'dusk') startNight();
        else if (a.type === 'bolt') land(a);
        else if (a.type === 'flee') {night.recoil = 0; nextShot();}
        syncControls();
      }
      if (anim?.type === 'flee') {anim.target.alpha = Math.max(0, 1 - anim.t / anim.dur); anim.target.flash = Math.max(0, 1 - anim.t * 3);}
    }
    if (night) {night.recoil = Math.max(0, night.recoil - dt * 3); for (const m of night.herd || []) m.flash = Math.max(0, (m.flash || 0) - dt * 2);}
    for (const p of fx.particles) {p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt;}
    for (const f of fx.texts) f.age += dt;
    fx.particles = fx.particles.filter(p => p.age < p.life);
    fx.texts = fx.texts.filter(f => f.age < f.life);
  }
  function draw(now) {
    const c = ctx;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, W, H);
    if (!day) return;
    if (phase === 'night' && night) drawNightScene(c, now);
    else drawDayScene(c, now);
    drawEffects(c, fx, now);
  }
  function drawDayScene(c, t) {
    const v = view();
    // Cache the fixed grid at the game's pixel density. Trees and all moving pieces stay live.
    if (!ground) {
      ground = document.createElement('canvas');
      ground.width = canvas.width; ground.height = canvas.height;
      const g = ground.getContext('2d');
      g.scale(dpr, dpr);
      drawGround(g, v, t);
    }
    c.drawImage(ground, 0, 0, ground.width / dpr, ground.height / dpr);
    for (const p of props) drawProp(c, v, p, t);
    for (const b of built) {
      const age = t - b.at, pop = age < .35 ? 1 - age / .35 : 0;
      drawBuilding(c, v, b.b, b.look, t, {done:true, alpha:1});
      if (pop) {const r = screenRect(v, b.b); c.save(); c.globalAlpha = pop * .6; c.fillStyle = '#fff'; c.fillRect(r.x, r.y, r.w, r.h); c.restore();}
    }
    if (anim?.type === 'count') {
      const a = anim, st = a.steps[a.stage], earlier = a.steps.slice(0, a.stage).map(s => s.what);
      const tiles = st.what === 'tiles' ? a.shownCount : earlier.includes('tiles') ? Infinity : 0;
      const edges = st.what === 'fence' ? a.shownCount : 0;
      const pop = st.each ? Math.max(0, 1 - (a.t - (a.shownCount - 1) * st.each) / Math.max(.08, st.each)) : 0;
      drawBuilding(c, v, a.b, a.look, t, {tiles, edges, numbers:st.what === 'tiles' ? 'tiles' : 'edges', popTile:st.what === 'tiles' ? a.shownCount - 1 : -1,
        popEdge:st.what === 'fence' ? a.shownCount - 1 : -1, pop});
      if (a.shownCount >= st.n) {
        const k = Math.min(1, (a.t - st.each * st.n) / .4);
        const word = st.what === 'tiles' ? (a.o.kind === 'paddock' ? 'squares' : tileWord(a.o)) : a.o.kind === 'garden' || a.o.kind === 'both' ? 'wall' : 'fence';
        drawTotal(c, v, a.b, st.n+' '+word, Math.max(.05, k));
      }
    } else if (anim?.type === 'crumble') {
      drawBuilding(c, v, anim.b, anim.look, t, {alpha:Math.max(0, 1 - anim.t / anim.dur), shake:1 - anim.t / anim.dur});
    }
    if (ghost && !anim) drawSelection(c, v, ghost, true, t, true);
    if (sel && phase === 'day' && !(anim && anim.type === 'count')) drawSelection(c, v, sel, free(blocked, sel), t);
    // He cheers a building that fits, worries when one tumbles down and points the way when dusk falls.
    const a = anim && anim.type, k = a ? Math.min(1, anim.t / (anim.dur || 1)) : 0;
    drawArchitect(c, v, t, a === 'pause' ? {move:'cheer', k} : a === 'crumble' ? {move:'sad', k} : a === 'count' ? {move:'watch', k:.5} : {});
    if (anim?.type === 'dusk') drawDusk(c, W, H, Math.min(1, anim.t / anim.dur));
  }
  function drawNightScene(c, t) {
    const n = nightLayout(W, H), a = anim?.type === 'bolt' ? anim : null;
    const bolt = a ? {angle:a.angle, d:n.R * .16 + (reach(n, a.angle) - n.R * .16) * Math.min(1, a.t / a.dur)} : null;
    drawNight(c, n, {aim, readout:chapterCfg().night.readout, target:night.target, herd:night.herd, eyes:night.eyes, miss:night.miss, guide:night.guide,
      bolt, recoil:night.recoil, cheer:anim?.type === 'flee'}, t);
    if (night.guide !== null && night.guide !== undefined) {
      const p = toward(n, night.guide, n.pr), q = toward(n, night.guide, n.pr * 1.12);
      c.save(); c.strokeStyle = '#7cf0a8'; c.lineWidth = 5; c.shadowColor = '#7cf0a8'; c.shadowBlur = 10;
      c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(q.x, q.y); c.stroke(); c.restore();
    }
  }
  function tick(ms) {
    if (disposed) return;
    const start = meter && performance.now();
    const now = ms / 1000, dt = lastFrame ? Math.min(.1, now - lastFrame) : 0;
    lastFrame = now;
    if (!document.querySelector('dialog[open]') && overlay !== 'exit') step(dt);
    draw(now);
    meter?.(ms, start);
    frameId = requestAnimationFrame(tick);
  }
  function fit() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    W = w; H = h; ground = null;
    syncControls();
    draw(performance.now() / 1000);
  }
  const observer = new ResizeObserver(fit);
  observer.observe(stage);
  preload().then(() => {if (!disposed) {ground = null; draw(performance.now() / 1000);}});
  document.fonts?.load('italic 900 40px "Barlow Condensed"').then(() => {if (!disposed) draw(performance.now() / 1000);}).catch(() => {});
  showSound();
  newDay(0);
  fit();
  changeOverlay('intro');
  frameId = requestAnimationFrame(tick);
  return {requestExit, destroy() {
    disposed = true; cancelAnimationFrame(frameId); observer.disconnect(); events.abort(); stopHold(); sound.close();
  }};
}
