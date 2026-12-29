import {feedback, stopNarration} from './narration.mjs';
import {TOWERS, CASTLES, START, makeTower, newSeed, strike, split, mathText, roomName, openGround, region, reachable, route, aboutRange, fits} from './climb-engine.mjs';
import {H, layout, edgeSpot, centerSpot, occupantSpot, cellSpot, leoHeight, monsterSize, reachOf, roomBox, badgeSize, paintBackdrop, dropBackdrop,
  drawOccupant, drawRing, drawWisp, drawLeo, drawCell, drawTorches, drawAmbient, drawVeil, badge, badgeFor, badgeWidth, highlight, reachGlow,
  clearedMark, drawEffects, aimGlow, drawVines, drawCurse, drawWater, drawBehind, drawBridge, preload} from './climb-art.mjs';

import {prepareSprites} from './climb-sprites.mjs';
import {castleThumbnail} from './climb-scenery.mjs';
import {frameMeter} from './painted-art.mjs';
import {contact, shieldContact, loadHero, drawHero, outfits, upgraded, runCycle, rig, drawFlight, headSpot} from './climb-hero.mjs';
import {action, approach, impact, travel, stanceTransitions} from './climb-motion.mjs';
import {cue, setGameSound} from './sound.mjs';

const CASTLE_KEY = 'kh-royals-castle-climb-castle-v1';
const BEST_KEY = 'kh-royals-castle-climb-best-v1';
const SOUND_KEY = 'kh-royals-castle-climb-sound-v1';
const artwork = {
  sword:'<path d="M21 3l-1.2 4.6L10.5 17 7 13.5l9.4-9.3z"/><path d="m5 12 7 7M7.6 16.4 3.5 20.5"/>',
  crown:'<path d="m3 7 5 4 4-7 4 7 5-4-3 11H6zm4 14h10"/>',
  tower:'<path d="M5 21V9h14v12M5 9V4h3v2h3V4h2v2h3V4h3v5M10 21v-5a2 2 0 0 1 4 0v5"/>',
  restart:'<path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 4v4.5h4.5"/>',
  sound:'<path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" stroke="none"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
  mute:'<path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" stroke="none"/><path d="m16.5 9.5 5 5m0-5-5 5"/>',
  up:'<path d="m6 15 6-6 6 6"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  coin:'<circle cx="12" cy="12" r="8.5" fill="#ffd044" stroke="#1c1630" stroke-width="2"/><circle cx="12" cy="12" r="4.6" stroke="#c99127" stroke-width="1.8"/>',
  shield:'<path d="M5 4h14v7.5c0 4.6-3.3 7.6-7 9.5-3.7-1.9-7-4.9-7-9.5z" fill="#4f8cff" stroke="#1c1630" stroke-width="2"/><path d="m12 8 1.2 2.6 2.8.3-2.1 1.9.6 2.8L12 14.2l-2.5 1.4.6-2.8L8 10.9l2.8-.3z" fill="#fff4c2" stroke="none"/>',
  shop:'<path d="M4 10h16l-1.5-5h-13zM5 10v9h14v-9M9 19v-5h6v5"/>',
  crystal:'<path d="M12 2.5 6.5 9 12 21.5 17.5 9z" fill="#7ff5ea" stroke="#1c1630" stroke-width="2"/><path d="M12 2.5 9.5 9 12 21.5M6.5 9h11" stroke="#1c1630" stroke-width="1.3" fill="none"/>',
  torch:'<path d="M10.2 13h3.6l-.9 8.5h-1.8z" fill="#8a5a32" stroke="#1c1630" stroke-width="1.6"/><path d="M8.6 10.6h6.8l-1.3 2.6H9.9z" fill="#5d6678" stroke="#1c1630" stroke-width="1.6"/><path d="M12 2c2.8 2.6 4.2 4.7 4.2 6.5 0 1.4-.6 2.1-1 2.1H8.8c-.4 0-1-.7-1-2.1 0-1.6 1-3 2-4 .2 1.3.8 2 1.6 2.2-.4-1.5-.2-3.1.6-4.7z" fill="#ff9f2e" stroke="#1c1630" stroke-width="1.6"/><path d="M12 6.6c1 1 1.6 2 1.6 2.9 0 .6-.3 1-.6 1h-2c-.3 0-.6-.4-.6-1 0-.9.6-1.9 1.6-2.9z" fill="#ffe680" stroke="none"/>',
  wave:'<path d="M2.5 9.5c2.4 0 2.4-2 4.8-2s2.4 2 4.7 2 2.4-2 4.7-2 2.4 2 4.8 2M2.5 15.5c2.4 0 2.4-2 4.8-2s2.4 2 4.7 2 2.4-2 4.7-2 2.4 2 4.8 2"/>',
  gear:'<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="6.6"/><path d="M12 2.6v2.8M12 18.6v2.8M2.6 12h2.8M18.6 12h2.8M5.4 5.4l2 2M16.6 16.6l2 2M5.4 18.6l2-2M16.6 7.4l2-2"/>'
};
function icon(type) {
  return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">'+artwork[type]+'</svg>';
}
function savedCastle() {
  try {const n = Number(localStorage.getItem(CASTLE_KEY)); return Number.isInteger(n) && n >= 0 && n < CASTLES.length ? n : 0;} catch {return 0;}
}
function rememberCastle(n) {try {localStorage.setItem(CASTLE_KEY, String(n));} catch {}}
// Best result per castle: towers cleared with no knock-backs, 0 to 5.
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
// Drawn sounds, with the arcade's recordings for Leo's big moments once they are ready.
function createSound() {
  let on = true, audio = null;
  try {on = localStorage.getItem(SOUND_KEY) !== 'off';} catch {}
  setGameSound(on);
  const rec = (name, options) => on && cue(name, options);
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
    hop() {if (!rec('jump')) play((a, t) => tone(a, 300, t, .18, 'sine', .08, 640));},
    swipe(steel = false) {if (!rec(steel ? 'steel-swing' : 'sword-swing')) play((a, t) => {tone(a, 1400, t, .09, 'sawtooth', .04, 500); tone(a, 900, t + .05, .1, 'triangle', .06, 1500);});},
    win() {if (!rec('correct')) play((a, t) => [523, 784, 1047].forEach((f, i) => tone(a, f, t + i * .07, .2, 'triangle', .1)));},
    power() {if (!rec('armor-upgrade')) play((a, t) => [659, 880, 1175, 1568].forEach((f, i) => tone(a, f, t + i * .06, .22, 'sine', .08)));},
    bonk() {if (rec('unshielded')) rec('leo-oof', {delay:.08}); else play((a, t) => {tone(a, 180, t, .3, 'square', .08, 90); tone(a, 120, t + .05, .35, 'sawtooth', .05, 70);});},
    nope() {if (!rec('try-again')) play((a, t) => {tone(a, 260, t, .1, 'sine', .07, 230); tone(a, 200, t + .1, .14, 'sine', .07, 170);});},
    fanfare() {if (!rec('victory')) play((a, t) => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(a, f, t + i * .12, i > 3 ? .45 : .2, 'triangle', .11)));},
    coins() {if (!rec('coin')) play((a, t) => [1319, 1568, 1976, 1568, 2093].forEach((f, i) => tone(a, f, t + i * .05, .12, 'square', .03)));},
    // A shield takes the blow; the last one breaks.
    clang(last = false) {if (!rec(last ? 'shield-break' : 'shield-block')) play((a, t) => {tone(a, 880, t, .25, 'triangle', .09, 660); tone(a, 1320, t, .2, 'sine', .05, 990);});},
    chime() {play((a, t) => [1568, 2093, 2637].forEach((f, i) => tone(a, f, t + i * .05, .3, 'sine', .06)));},
    crack() {play((a, t) => {tone(a, 2400, t, .12, 'square', .03, 900); [1760, 1319, 1047].forEach((f, i) => tone(a, f, t + .05 + i * .06, .18, 'triangle', .06));});},
    curse() {play((a, t) => {tone(a, 620, t, .55, 'sawtooth', .03, 140); tone(a, 466, t + .06, .5, 'sine', .07, 120); tone(a, 311, t + .2, .45, 'triangle', .05, 90);});},
    rumble() {play((a, t) => {tone(a, 70, t, .9, 'square', .05, 45); tone(a, 95, t + .1, .8, 'sawtooth', .03, 55);});},
    click() {play((a, t) => {tone(a, 1500, t, .05, 'square', .04, 700); tone(a, 220, t + .04, .18, 'triangle', .08, 160);});},
    sizzle() {play((a, t) => {tone(a, 3200, t, .5, 'sawtooth', .015, 1800); tone(a, 2400, t + .05, .55, 'square', .012, 1200); tone(a, 520, t, .3, 'triangle', .05, 900);});},
    shatter() {play((a, t) => [2637, 3520, 2093, 3136, 2794].forEach((f, i) => tone(a, f, t + i * .035, .16, 'triangle', .05, f * .8)));},
    whoosh() {play((a, t) => {tone(a, 900, t, .45, 'sawtooth', .02, 260); tone(a, 1400, t + .03, .4, 'sine', .04, 500);});},
    splash() {play((a, t) => {tone(a, 520, t, .35, 'sine', .06, 180); tone(a, 1300, t + .04, .25, 'triangle', .03, 600); tone(a, 260, t + .12, .5, 'sine', .05, 110);});},
    ratchet() {if (!rec('gear-snap')) play((a, t) => {[0, .06, .12, .18, .24].forEach((d, i) => tone(a, 1900 - i * 140, t + d, .04, 'square', .03, 900)); tone(a, 150, t + .3, .28, 'triangle', .09, 90);});},
    chest() {if (!rec('treasure')) this.coins();},
    close() {audio?.close?.().catch?.(() => {});}
  };
}

export function launchQuest(container, quest, {onComplete, onExit}) {
  let castle = savedCastle(), seed = newSeed(), towerIndex = 0;
  let tower, lay, layers, paintedFor = '', power = 0, shownPower = 0, pulse = 0;
  // The camera: (camX, camY) is the map point at the view's top left. It follows Leo unless the player looks around.
  let camX = 0, camY = 0, camTX = 0, camTY = 0, freeCam = false, drag = null, suppressUntil = 0, lastPose = null, shownShift = '';
  // `ground` is where Leo can walk: landings, the trader's platform and everything he has cleared. `reach` is the
  // part of it joined to his start. Gold and shields last for the whole castle; `entry` is what he had at the tower door.
  let leoNode = START, leoFace = 1, ground = new Set(), reach = new Set([START]), results = [], retried = false, nudge = null, touched = false;
  // Splitting crystals are kept by their divisor; `aiming` is the one Leo holds ready to throw.
  let gold = 0, shields = 0, crystals = [], aiming = null, entry, bought = new Set();
  let rank = 0, glint = 0, reaction = null, heroTime = 0;
  let settle;
  // A gesture never locks the board. Any new move takes priority.
  function react(type, dur, op) {reaction = {type, dur, op, t:0};}
  // Crypt torches, whether Leo holds one ready to throw, and the frozen monsters whose ice is gone.
  let torches = 0, lighting = false, melted = new Set();
  // The temple's pressure plates Leo has stepped on, so their secret rooms are open.
  let opened = new Set();
  // The library's tide: platforms Leo has taken this tower (each is a move), how many levels the water has risen (and
  // the height drawn, which catches up), the chests it carried off and when each started drifting away.
  let moves = 0, water = 0, shownWater = 0, washed = new Set(), drifts = [];
  // The clockwork tower's turning bridges: the arm each one points at, whether a turn is waiting for Leo to step off
  // it, and when it last swung. `net` is the castle's map with each bridge joined only to the arm it points at.
  let swings = [], net = null;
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
          <div class="cl-power"><canvas class="cl-portrait" width="162" height="162" role="img" aria-label="Leo"></canvas>
            <div><small>Leo’s power</small><strong data-power>0</strong></div></div>
          <div class="cl-math"><small>Last move</small><strong data-math></strong></div>
          <div class="cl-purse"><small>Pack</small><div><span class="cl-gold" title="Gold">${icon('coin')}<strong data-gold>0</strong><span class="cl-sr"> gold</span></span>
            <span class="cl-shields" title="Shields" hidden>${icon('shield')}<strong data-shields>0</strong><span class="cl-sr"> shields</span></span>
            <span class="cl-crystals" role="group" aria-label="Splitting crystals" hidden></span>
            <span class="cl-torches" role="group" aria-label="Torches" hidden></span>
            <span class="cl-tide" hidden>${icon('wave')}<strong data-tide>3</strong><span class="cl-sr" data-tide-words></span></span>
            <span class="cl-clock" hidden>${icon('gear')}<strong data-clock>3</strong><span class="cl-sr" data-clock-words></span></span></div></div>
          <div class="cl-meter"><div><small>Towers</small><span data-count></span></div><div class="cl-slots" aria-hidden="true">${'<i></i>'.repeat(TOWERS)}</div></div>
          <div class="cl-tools">
            <button type="button" class="cl-tool" data-action="restart" aria-label="Start this tower over" title="Start this tower over">${icon('restart')}</button>
            <button type="button" class="cl-tool" data-action="sound"></button>
          </div>
        </div>
        <div class="cl-stage">
          <canvas aria-hidden="true">Play Castle Climb using a browser that supports canvas.</canvas>
          <div class="cl-rooms" role="group" aria-label="Dungeon platforms" tabindex="-1"></div>
          <div class="cl-overlay" hidden><div class="cl-panel" role="group" aria-labelledby="cl-overlay-title"></div></div>
        </div>
        <div class="cl-comms">
          <span class="cl-comms-mark" aria-hidden="true">${icon('sword')}</span><p data-message role="status" aria-live="polite"></p>
          <button type="button" class="cl-peek cl-peek-up" data-action="peek-up" hidden>${icon('up')} See the boss</button>
          <button type="button" class="cl-peek cl-peek-down" data-action="peek-down" hidden>${icon('down')} Back to Leo</button>
        </div>
      </div>
      <p class="cl-key-guide"><span>${icon('tower')} Tap or click a platform to send Leo there. Drag to look around</span><span><kbd>Tab</kbd> then <kbd>Enter</kbd> Pick a platform with the keyboard</span></p>
    </section>`;
  const root = container.querySelector('.cl');
  const el = selector => root.querySelector(selector);
  const canvas = el('.cl-stage canvas'), ctx = canvas.getContext('2d');
  const portrait = el('.cl-portrait'), portraitCtx = portrait.getContext('2d');
  let showPortrait = true;
  const report = frameMeter(canvas);
  const stage = el('.cl-stage'), cover = el('.cl-overlay'), panel = el('.cl-panel'), roomLayer = el('.cl-rooms');
  const peekUp = el('.cl-peek-up'), peekDown = el('.cl-peek-down');
  let cssScale = 1;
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
  const mines = () => Boolean(CASTLES[castle].crystals);
  const temple = () => Boolean(CASTLES[castle].idols);
  const crypt = () => Boolean(CASTLES[castle].frost);
  const library = () => Boolean(CASTLES[castle].tide);
  const clockwork = () => Boolean(CASTLES[castle].turn);
  const startHint = () => towerIndex === 0 && castle === 0
    ? 'Tap a glowing platform next to Leo. He beats a monster only if its number is lower than his power. Chests hold gold for Tally’s shop.'
    : towerIndex === 0 && mines()
      ? 'Welcome to the Crystal Mines! Find a splitting crystal, tap it in Leo’s pack, then tap a big monster to split it into equal pieces.'
      : towerIndex === 0 && temple()
        ? 'Welcome to the Mossy Temple Ruins! Monsters show a subtraction: work it out, then pick one lower than Leo’s power. Cursed idols take power but guard golden relics.'
      : towerIndex === 0 && crypt()
        ? 'Welcome to the Frozen Crypt! Frozen monsters show only about how strong they are: about 40 means 35 to 44. Find a torch to melt the ice and see the real number.'
      : towerIndex === 0 && library()
        ? 'Welcome to the Sunken Library! Monsters show page puzzles: multiply before you add, so 2 + 3 × 4 = 14. The tide rises every few moves and carries off any chest it reaches.'
      : towerIndex === 0 && clockwork()
        ? 'Welcome to the Clockwork Tower! Some monsters show a count: 5, 10, 15, ? is 20. Number gates open only when Leo’s power fits, like Even or 5s, and the bridges turn every 3 moves.'
      : mines() ? 'Explore the mines: beat monsters with lower numbers, split big ones with crystals, and shop with Tally before the boss at the top.'
      : temple() ? 'Explore the temple: subtract to size up each monster, trade an idol’s curse for its relic, and find the sun plate that opens a secret room.'
      : crypt() ? 'Explore the crypt: fight a frozen monster only when even its biggest possible number is lower than Leo’s power, and look before you slide down a chute.'
      : library() ? 'Explore the library: solve each page puzzle in the right order, and open the low chests before the tide carries them off.'+(towerIndex === 3 ? ' The tide comes in faster now!' : '')
      : clockwork() ? 'Explore the tower: finish each count, change Leo’s power to fit the number gates, and time the turning bridges.'
        +(towerIndex === 2 ? ' Some counts go backwards now, and the bridges turn every 4 moves.' : towerIndex === 4 ? ' The bridges turn every 5 moves now.' : '')
      : 'Explore the castle: beat monsters with lower numbers, open chests and shop for upgrades before the boss at the top.';

  // ---------- Towers ----------
  // `again` rebuilds the same tower: Leo gets back the gold and shields he brought in, and the chests fill up again.
  function buildTower(index, keepRetry = false, again = false) {
    if (again) {({gold, shields, torches, rank} = entry); crystals = [...entry.crystals];}
    else entry = {gold, shields, crystals:[...crystals], torches, rank};
    glint = 0; reaction = null; settle = stanceTransitions(true);
    if (again) react('arrive',.46);
    aiming = null; opened = new Set(); lighting = false; melted = new Set();
    moves = 0; water = 0; shownWater = 0; washed = new Set(); drifts = [];
    towerIndex = index;
    tower = makeTower(castle, index, seed);
    prepareSprites(tower);
    swings = (tower.bridges || []).map(b => ({...b, at:0, from:0, due:false, since:-9}));
    rewire();
    power = shownPower = tower.start;
    leoNode = START; leoFace = 1; ground = openGround(tower); reach = region(net, ground); bought = new Set();
    anim = null; hover = null; nudge = null; lastMath = ''; touched = false;
    freeCam = false; lastPose = null;
    retried = keepRetry;
    fx.particles = []; fx.slashes = []; fx.texts = [];
    paintedFor = '';
    // Clear the last tower's buttons first: the new tower may have fewer rooms.
    roomLayer.replaceChildren();
    relayout();
    makeRoomButtons();
    lookAtBoss(true);
    syncHud();
    say(startHint());
  }
  function relayout() {
    if (!tower) return;
    lay = layout(tower, width);
    const key = castle+'|'+towerIndex+'|'+seed+'|'+width.toFixed(1)+'|'+scale.toFixed(3);
    if (key !== paintedFor) {paintedFor = key; dropBackdrop(layers); layers = paintBackdrop(tower, lay, castle, scale);}
    camX = clampX(camX); camY = clampY(camY); camTX = clampX(camTX); camTY = clampY(camTY);
    // Swipes over a castle bigger than the view move the camera; over a small one they scroll the page as usual.
    roomLayer.style.touchAction = scrolls() ? 'none' : '';
    placeRoomButtons();
  }
  const scrolls = () => lay && (lay.mapH > H + 1 || lay.mapW > lay.width + 1);
  const clampX = x => lay ? Math.max(0, Math.min(lay.mapW - lay.width, x)) : 0;
  const clampY = y => lay ? Math.max(0, Math.min(lay.mapH - H, y)) : 0;
  // Aims the camera so a map point sits in the middle, a little below centre so the way up shows.
  function aim(p, high = .62) {camTX = clampX(p.x - lay.width / 2); camTY = clampY(p.y - H * high);}
  // Each tower opens on the boss at the top, then the camera glides down to Leo.
  function lookAtBoss(jump) {
    if (!lay) return;
    aim(lay.spots[lay.boss], .45);
    if (jump) {camX = camTX; camY = camTY;}
  }
  const inView = (p, pad) => p.x > camX - pad && p.x < camX + lay.width + pad && p.y > camY - pad && p.y < camY + H + pad * 1.5;
  const cleared = id => ground.has(id) && !['empty', 'vendor', 'plate'].includes(tower.rooms[id].kind);
  // A temple platform still under vines, until Leo steps on the pressure plate that opens it.
  const shut = id => tower.rooms[id]?.sealed !== undefined && !opened.has(tower.rooms[id].sealed);
  // A crypt monster still in its ice shows only its rounded number.
  const frozen = room => room.frozen !== undefined && !melted.has(room.id) && !ground.has(room.id);
  const shownLabel = room => frozen(room) ? 'about '+room.frozen : room.label;
  const range = room => aboutRange(room.frozen);
  // The ice of a crypt chute: Leo can't stop on it. Knocked back onto it, he tumbles all the way to the top.
  const slick = id => Boolean(tower.rooms[id]?.slide);
  const offIce = id => slick(id) ? tower.rooms[id].slide[0] : id;
  // The library's tide rises a level every `tower.tide` moves, until it is a few levels short of the boss.
  const rising = () => Boolean(tower.tide) && water < tower.levels - 3;
  const tideLeft = () => tower.tide - moves % tower.tide;
  // A chest the tide will reach when it next rises.
  const soaked = room => rising() && room.kind === 'chest' && !ground.has(room.id) && room.level < water + 1;
  // Joins each turning bridge to the arm it points at, and only that one.
  function rewire() {
    if (!swings.length) {net = tower; return;}
    const adj = {...tower.adj};
    for (const b of swings) {
      const off = b.arms[1 - b.at][0];
      adj[b.pivot] = adj[b.pivot].filter(n => n !== off);
      adj[off] = adj[off].filter(n => n !== b.pivot);
    }
    net = {...tower, adj};
  }
  const clockLeft = () => tower.turn - moves % tower.turn;
  // A platform on the arm a turning bridge points away from.
  const away = id => swings.some(b => b.arms[1 - b.at].includes(id));
  // Where Leo stands, and anything he could walk to, fight or open from there.
  function refreshReach() {reach = region(net, ground);}
  const canWalk = id => ground.has(id) && reach.has(id) && id !== leoNode;
  const canTake = id => !shut(id) && reachable(net, ground, id, reach);
  // On a phone the whole cabinet may not fit under the page heading: bring it into view when play starts.
  function showCabinet() {
    const box = el('.cl-cabinet'), r = box.getBoundingClientRect();
    if (r.bottom > innerHeight + 2) box.scrollIntoView({block:r.height <= innerHeight ? 'end' : 'start', behavior:'smooth'});
  }
  function roomLabel(room) {
    const id = room.id, side = room.spot < 0 ? 'left' : room.spot > 0 ? 'right' : 'middle';
    const where = room.kind === 'boss' ? 'Top platform' : 'Level '+room.level+', '+side;
    if (id === leoNode) return where+': Leo is here';
    if (shut(id)) return where+': covered in thick vines. A pressure plate with a carved sun opens them';
    if (room.slide) return where+': icy chute. Leo slides down it to the bottom'+(reach.has(id) ? '' : '. Leo can’t get there yet');
    if (room.kind === 'plate') return where+': pressure plate'+(opened.has(room.opens) ? ', pressed' : reach.has(id) ? '. Step on it to open a secret room' : '. Leo can’t get there yet');
    if (room.pivot) return where+': turntable of a turning bridge'+(reach.has(id) ? '' : '. Leo can’t get there yet');
    if (room.kind === 'empty') return where+': empty landing'+(reach.has(id) ? '' : away(id) ? '. The turning bridge points the other way' : '. Leo can’t get there yet');
    if (room.kind === 'vendor') return where+': Tally the trader’s shop'+(reach.has(id) ? '' : '. No stairs reach it yet');
    if (washed.has(id)) return where+': empty platform. The tide carried its chest away';
    if (cleared(id)) return where+': '+(room.kind === 'chest' ? 'opened chest' : 'cleared');
    const what = room.kind === 'item' ? (room.op === 'minus' ? 'cursed idol, takes away '+room.value+' power' : room.item === 'relic' ? 'golden relic, adds '+room.value
        : room.op === 'add' ? 'sword, adds '+room.value : room.op === 'times' ? 'potion, multiplies by '+room.value
        : room.op === 'crystal' ? 'splitting crystal, splits a monster into '+room.value+' equal pieces'
        : room.op === 'torch' ? 'torch, melts the ice on one frozen monster' : 'shield, blocks one monster that is too strong')
      : room.kind === 'chest' ? 'treasure chest'+(soaked(room) ? ', the tide reaches it '+(tideLeft() === 1 ? 'after the next move' : 'in '+tideLeft()+' moves') : '')
      : frozen(room) ? 'frozen '+roomName(room)+', power about '+room.frozen+', so anywhere from '+range(room).join(' to ')
      : room.kind === 'lock' ? 'number gate, opens only when Leo’s power is '+ruleWords(room.rule)
      : room.step ? roomName(room)+', power is the next number in the count '+room.label.replace(/, \?$/, '')
      : roomName(room)+', power '+room.label;
    return where+': '+what+(canTake(id) ? '' : away(id) ? '. The turning bridge points the other way' : '. No stairs to it yet');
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
      const room = tower.rooms[Number(button.dataset.room)];
      if (!room) return;
      // Nearer platforms sit on top where tap areas touch.
      const r = roomBox(lay, room.id);
      Object.assign(button.style, {left:r.x * k+'px', top:r.y * k+'px', width:r.w * k+'px', height:r.h * k+'px', zIndex:String(100 - room.level)});
    });
  }
  function syncRoomButtons() {
    const busy = Boolean(anim) || Boolean(overlay) || !started;
    roomLayer.querySelectorAll('[data-room]').forEach(button => {
      const room = tower.rooms[Number(button.dataset.room)], id = room.id;
      button.disabled = busy || id === leoNode;
      button.setAttribute('aria-disabled', String(!button.disabled && !canWalk(id) && !canTake(id)));
      // Keyboard order skips empty landings and cleared platforms; the trader's shop stays in it.
      const quiet = (room.kind === 'empty' && !shut(id)) || (room.kind === 'plate' && opened.has(room.opens)) || (cleared(id) && room.kind !== 'vendor');
      button.tabIndex = quiet ? -1 : 0;
      button.setAttribute('aria-label', roomLabel(room));
    });
  }
  function dress(op) {
    const next = upgraded(rank, op);
    if (rank !== next) glint = 1;
    rank = next;
  }
  function syncPortrait() {
    const title = 'Leo · ' + outfits[rank] + (shields ? ' · Shield equipped' : '');
    if (portrait.title === title) return;
    portrait.title = title;
    portrait.setAttribute('aria-label', title);
  }
  function paintPortrait(hero, pose) {
    // Reuse this frame's skeleton. Keep the head in the portrait when Leo ducks.
    const spot = headSpot(pose), tall = 300, x = 81 - hero.face*spot.x*tall/256, y = 84 - spot.y*tall/256;
    portraitCtx.clearRect(0,0,portrait.width,portrait.height);
    drawHero(portraitCtx,x,y,tall,{...hero, airborne:true, still:true, flash:0},pose);
  }
  function syncHud() {
    syncPortrait();
    el('[data-level]').textContent = 'Castle '+(castle + 1)+' · Tower '+(towerIndex + 1)+' of '+TOWERS;
    el('[data-place]').textContent = CASTLES[castle].name;
    el('[data-power]').textContent = String(Math.round(shownPower));
    el('[data-math]').textContent = lastMath || '–';
    el('[data-count]').textContent = results.length+' / '+TOWERS;
    el('[data-gold]').textContent = String(gold);
    el('[data-shields]').textContent = String(shields);
    el('.cl-shields').hidden = !shields;
    el('.cl-shields .cl-sr').textContent = shields === 1 ? ' shield' : ' shields';
    el('.cl-hud').classList.toggle('cl-mines', mines() || crypt() || library() || clockwork());
    const gems = el('.cl-crystals'), off = !started || finished || Boolean(overlay) || Boolean(anim), key = crystals.join()+'|'+aiming+'|'+off;
    if (gems.dataset.key !== key) {
      const focused = document.activeElement?.closest?.('[data-crystal]')?.dataset.crystal;
      gems.dataset.key = key; gems.hidden = !crystals.length;
      gems.innerHTML = crystals.map((d, i) => '<button type="button" class="cl-crystal" data-crystal="'+i+'" aria-pressed="'+(aiming === i)+'"'+(off ? ' disabled' : '')+
        ' aria-label="Splitting crystal, splits into '+d+' equal pieces" title="Tap, then tap a monster to split it into '+d+' equal pieces">'+icon('crystal')+'÷'+d+'</button>').join('');
      if (focused !== undefined) gems.querySelector('[data-crystal="'+Math.min(Number(focused), crystals.length - 1)+'"]')?.focus({preventScroll:true});
    }
    const flames = el('.cl-torches'), lit = torches+'|'+lighting+'|'+off;
    if (flames.dataset.key !== lit) {
      const focused = document.activeElement?.closest?.('[data-torch]');
      flames.dataset.key = lit; flames.hidden = !torches;
      flames.innerHTML = torches ? '<button type="button" class="cl-crystal cl-torch" data-torch aria-pressed="'+lighting+'"'+(off ? ' disabled' : '')+
        ' aria-label="Torch, melts the ice on a frozen monster. Leo has '+torches+'" title="Tap, then tap a frozen monster to melt its ice">'+icon('torch')+'×'+torches+'</button>' : '';
      if (focused) flames.querySelector('[data-torch]')?.focus({preventScroll:true});
    }
    const tide = el('.cl-tide'), left = rising() ? tideLeft() : 0;
    tide.hidden = !left;
    if (left) {
      el('[data-tide]').textContent = String(left);
      tide.title = left === 1 ? 'The tide rises after the next move' : 'The tide rises in '+left+' moves';
      el('[data-tide-words]').textContent = left === 1 ? ' move until the tide rises' : ' moves until the tide rises';
      tide.toggleAttribute('data-soon', left === 1);
    }
    const clock = el('.cl-clock'), turnLeft = swings.length ? clockLeft() : 0;
    clock.hidden = !turnLeft;
    if (turnLeft) {
      el('[data-clock]').textContent = String(turnLeft);
      clock.title = turnLeft === 1 ? 'The bridges turn after the next move' : 'The bridges turn in '+turnLeft+' moves';
      el('[data-clock-words]').textContent = turnLeft === 1 ? ' move until the bridges turn' : ' moves until the bridges turn';
      clock.toggleAttribute('data-soon', turnLeft === 1);
    }
    slots.forEach((slot, i) => slot.className = results[i] || (i === towerIndex && started && !finished ? 'now' : ''));
    el('[data-action="restart"]').disabled = !started || finished || Boolean(overlay) || Boolean(anim) || !touched;
  }
  function bump() {powerBox.classList.remove('cl-bump'); void powerBox.offsetWidth; powerBox.classList.add('cl-bump');}

  // ---------- Turns ----------
  function choose(id) {
    if (anim || overlay || !started || id === leoNode) return;
    sound.unlock();
    reaction = null;
    // Tapping a chute's ice sends Leo to its far end: down to whatever waits at the bottom, or back up to the top.
    if (slick(id)) {
      const [top, bottom] = tower.rooms[id].slide, way = route(net, ground, leoNode, id);
      id = way && way.includes(bottom) ? top : bottom;
      if (id === leoNode) return;
    }
    const target = tower.rooms[id];
    if (shut(id)) {
      sound.nope();
      nudge = {id, until:performance.now() / 1000 + .8};
      say('Thick vines cover that platform. Find the pressure plate with a carved sun to pull them back.');
      return;
    }
    if (!canWalk(id) && !canTake(id)) {
      sound.nope();
      nudge = {id, until:performance.now() / 1000 + .8};
      if (away(id)) {say('The turning bridge points the other way. It turns '+(clockLeft() === 1 ? 'after the next move.' : 'in '+clockLeft()+' moves.')); return;}
      say(tower.rooms[id].kind === 'empty' || ground.has(id)
        ? 'Leo can’t get there yet. Clear the way to it first.'
        : 'No stairs reach that platform yet. Clear a platform joined to it by stairs first.');
      return;
    }
    // A cursed idol takes power away, so Leo needs more power than it takes.
    if (target.op === 'minus' && power <= target.value) {
      sound.nope();
      nudge = {id, until:performance.now() / 1000 + .8};
      say('The cursed idol takes '+target.value+' power, and Leo has only '+power+'. He needs more than '+target.value+' to break its curse. Grow stronger first.', 'wrong');
      return;
    }
    // A number gate opens only when Leo's power fits its rule.
    if (target.kind === 'lock' && !ground.has(id) && !fits(target.rule, power)) {
      sound.nope();
      nudge = {id, until:performance.now() / 1000 + .8};
      say(gateNote(target), 'wrong');
      return;
    }
    // With a torch held ready, tapping a frozen monster melts its ice; tapping anything but a monster puts it away.
    if (lighting) {
      if (target.kind === 'monster' && frozen(target)) {startMelt(id); return;}
      if (target.kind === 'monster' || target.kind === 'boss') {
        sound.nope();
        nudge = {id, until:performance.now() / 1000 + .8};
        say((target.kind === 'boss' ? 'The boss' : 'That '+roomName(target))+' isn’t frozen: its number is '+target.value+'. Tap a monster in ice, or tap the torch again to put it away.');
        return;
      }
      lighting = false;
    }
    // With a crystal held ready, tapping a monster throws it; tapping anything else puts it away.
    let cut = 0;
    if (aiming !== null) {
      const room = tower.rooms[id], d = crystals[aiming];
      if (room.kind === 'boss') {
        sound.nope(); aiming = null; syncHud();
        nudge = {id, until:performance.now() / 1000 + .8};
        say(room.value < power ? 'Crystals can’t split the boss, but Leo’s '+power+' is already more than its '+room.value+'. Tap the boss to fight!'
          : 'Crystals can’t split the boss. Beat the other monsters to grow strong enough for it.', room.value < power ? '' : 'wrong');
        return;
      }
      if (room.kind === 'monster' && !ground.has(id)) {
        const out = split(power, room, d);
        if (!out.even) {
          sound.nope();
          nudge = {id, until:performance.now() / 1000 + .8};
          say(room.value+' ÷ '+d+' = '+out.piece+' remainder '+out.rest+', so the ÷'+d+' crystal can’t split the '+roomName(room)+' into '+d+' equal pieces. Try another monster or crystal.', 'wrong');
          return;
        }
        cut = d; crystals.splice(aiming, 1);
      }
      aiming = null;
    }
    sound.hop();
    const path = route(net, ground, leoNode, id);
    anim = {type:'walk', t:0, path, to:id, from:path.at(-2), stroll:ground.has(id), cut};
    anim.dur = walkTime(anim);
    hover = null; nudge = null; freeCam = false; touched = true;
    syncRoomButtons(); syncHud();
  }
  // Leo walks up to a frozen monster (stopping at the top of a chute rather than sliding down it), then throws a torch.
  function startMelt(id) {
    torches--; lighting = false;
    const way = route(net, ground, leoNode, id);
    let stand = leoNode;
    for (let i = way.length - 2; i >= 0; i--) if (!slick(way[i])) {stand = way[i]; break;}
    hover = null; nudge = null; touched = true;
    if (stand === leoNode) throwTorch(id);
    else {
      sound.hop();
      const path = route(net, ground, leoNode, stand);
      anim = {type:'walk', t:0, path, to:stand, from:path.at(-2), stroll:true, cut:0, melt:id};
      anim.dur = walkTime(anim);
      freeCam = false;
      say('Leo carries the torch over to the frozen '+roomName(tower.rooms[id])+'…');
    }
    syncRoomButtons(); syncHud();
  }
  function throwTorch(id) {
    anim = {type:'melt', t:0, dur:1.7, to:id};
    sound.swipe();
    const leo = centerSpot(lay, leoNode), m = occupantSpot(lay, id);
    leoFace = Math.sign(m.x - leo.x) || leoFace;
    freeCam = true; aim({x:(leo.x + m.x) / 2, y:(leo.y + m.y) / 2}, .55);
    say('Leo throws a torch at the frozen '+roomName(tower.rooms[id])+'…');
  }
  // Leo's walk: across each platform, along each stair, and onto the platform he picked. He walks right onto open
  // ground or an item, and stops on the stair to face a monster or open a chest. Each point says how fast Leo moves
  // along the stretch that ends there: heading down a chute, he whooshes over the ice.
  const stops = a => !a.stroll && (tower.rooms[a.to].kind !== 'item' || tower.rooms[a.to].op === 'minus');
  const SLIDE = 3.2;
  function walkPoints(a) {
    const pts = [{...centerSpot(lay, a.path[0]), v:1}];
    for (let i = 1; i < a.path.length; i++) {
      const from = a.path[i - 1], to = a.path[i];
      const down = (tower.rooms[to]?.level ?? 0) < (tower.rooms[from]?.level ?? 0), fast = on => down && on ? SLIDE : 1;
      pts.push({...edgeSpot(lay, from, to), v:fast(slick(from))});
      if (i === a.path.length - 1 && stops(a)) pts.push({...landing(a), v:fast(slick(from) || slick(to))});
      else pts.push({...edgeSpot(lay, to, from), v:fast(slick(from) || slick(to))}, {...centerSpot(lay, to), v:fast(slick(to))});
    }
    return pts;
  }
  function pathCost(pts) {let n = 0; for (let i = 1; i < pts.length; i++) n += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y) / pts[i].v; return n;}
  const walkTime = a => Math.max(.5, Math.min(3.2, pathCost(walkPoints(a)) / (lay.P * 3)));
  // Where Leo is once `c` of a walk's cost is behind him: his spot, how far he has gone (for his bob) and whether he is sliding.
  function alongCost(pts, c) {
    let d = 0;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], len = Math.hypot(b.x - a.x, b.y - a.y), cost = len / b.v;
      if (c <= cost || i === pts.length - 1) {const k = cost ? Math.min(1, c / cost) : 1; return {x:a.x + (b.x - a.x) * k, y:a.y + (b.y - a.y) * k, dx:b.x - a.x, d:d + len * k, slide:b.v > 1};}
      c -= cost; d += len;
    }
    return {...pts[0], dx:0, d:0, slide:false};
  }
  // Leo faces a monster from partway down the stair, leaving it room in the middle of its platform.
  function landing(a) {
    const top = edgeSpot(lay, a.to, a.from), bottom = edgeSpot(lay, a.from, a.to);
    // Leo stops further down the stairs before throwing a crystal, to leave room for the pieces.
    // Leo also stands back from a cursed idol, so its curse has room to fly to him.
    const kind = tower.rooms[a.to].kind, f = kind === 'boss' ? .6 : kind === 'chest' ? .15 : a.cut || a.d ? .7 : kind === 'item' ? .62 : .38;
    return {x:top.x + (bottom.x - top.x) * f, y:top.y + (bottom.y - top.y) * f};
  }
  function pathLength(pts) {let n = 0; for (let i = 1; i < pts.length; i++) n += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); return n;}
  function burst(x, y, colors, n = 16, star = true) {
    if (reducedMotion.matches) n = Math.ceil(n / 3);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = 120 + Math.random() * 260;
      fx.particles.push({x, y, vx:Math.cos(a) * v, vy:Math.sin(a) * v - 120, age:0, life:.6 + Math.random() * .5, size:5 + Math.random() * 7, color:colors[i % colors.length], star});
    }
  }
  function floatText(text, x, y, color, size = 34) {fx.texts.push({text, x, y, color, size, age:0, life:1.2});}
  // A monster's number as its fact or puzzle worked out, with a page puzzle's middle step: 2 + 3 × 4 = 2 + 12 = 14.
  const worked = room => room.label === String(room.value) ? String(room.value) : room.label+' = '+(room.work ? room.work+' = ' : '')+room.value;
  // A clockwork count with its missing number filled in: 35, 40, 45, 50.
  const counted = room => room.label.replace('?', String(room.value));
  function factNote(room) {
    if (room.step) return 'Counting '+(room.down ? 'down ' : '')+'by '+room.step+'s: '+counted(room)+'. ';
    return room.label === String(room.value) ? '' : worked(room)+'. ';
  }
  const iceNote = room => 'Leo smashed the ice: about '+room.frozen+' was really '+room.value+'. ';
  const goldText = () => gold === 1 ? '1 gold' : gold+' gold';
  function finish(a) {
    const room = tower.rooms[a.to];
    if (a.type === 'walk') {
      if (a.stroll) {
        // A walk across open ground. Arriving at the trader's opens the shop.
        anim = null;
        leoNode = a.to;
        if (a.melt !== undefined) throwTorch(a.melt);
        else if (room?.kind === 'vendor') {
          leoFace = Math.sign(occupantSpot(lay, a.to).x - centerSpot(lay, a.to).x) || leoFace;
          sound.coins();
          say('Tally the owl hoots hello. Gold buys upgrades here.');
          changeOverlay('shop');
        } else if (room?.kind === 'plate' && !opened.has(room.opens)) startReveal(room);
      } else if (room.op === 'minus') {
        // A cursed idol: its curse flies into Leo and takes power away, then the idol crumbles.
        const before = power;
        power = strike(power, room).power; lastMath = mathText(before, room, power);
        anim = {type:'curse', t:0, dur:1.3, to:a.to, from:a.from};
        sound.curse();
        say('The cursed idol took '+room.value+' power: '+lastMath+'.'+(room.relic ? ' Now grab the golden relic behind it: +'+room.relic+'!' : ''));
      } else if (room.kind === 'item') {
        leoNode = a.to;
        const before = power, out = strike(power, room), p = centerSpot(lay, a.to);
        anim = {type:'collect', op:room.op, t:0, dur:.7, to:a.to, from:a.from};
        dress(room.op);
        sound.power();
        if (room.op === 'torch') {
          torches++;
          floatText('Torch', p.x, p.y - leoHeight(lay) - lay.P * .45, '#ffc46b');
          say('A torch! Tap it in Leo’s pack, then a frozen monster, to melt the ice and see its real number.', 'right');
        } else if (room.op === 'crystal') {
          crystals.push(room.value);
          floatText('÷'+room.value, p.x, p.y - leoHeight(lay) - lay.P * .45, '#9ff7ee');
          say('A splitting crystal! It breaks a monster into '+room.value+' equal pieces. Tap it in Leo’s pack, then tap a monster.', 'right');
        } else if (room.op === 'shield') {
          shields++;
          floatText('Shield', p.x, p.y - leoHeight(lay) - lay.P * .45, '#9fd0ff');
          say('A shield! It will block one monster that is too strong. Leo has '+shields+' shield'+(shields > 1 ? 's' : '')+'.', 'right');
        } else {
          power = out.power; lastMath = mathText(before, room, power);
          floatText(room.label, p.x, p.y - leoHeight(lay) - lay.P * .45, room.op === 'add' ? '#7ff0b8' : '#d7b8ff');
          // A golden relic says how much Leo gained overall from trading the idol's curse for it.
          const idol = room.item === 'relic' && tower.rooms.find(r => r.op === 'minus' && r.relic === room.value && ground.has(r.id));
          say(idol ? 'The golden relic! '+lastMath+'. It was worth the curse: Leo lost '+idol.value+' and gained '+room.value+', so he is '+(room.value - idol.value)+' stronger.'
            : (room.op === 'add' ? 'A sword! ' : room.value === 3 ? 'A tripling potion! ' : 'A doubling potion! ')+lastMath+'.', 'right');
        }
      } else if (room.kind === 'chest') {
        anim = {type:'open', t:0, dur:1.1, to:a.to, from:a.from};
        openChest(room);
      } else if (room.kind === 'lock') {
        // A number gate: its bars wind up out of the way.
        anim = {type:'unlock', t:0, dur:1.2, to:a.to, from:a.from};
        sound.ratchet();
        say(gateOpen(room), 'right');
      } else if (a.cut) {
        // Leo throws the crystal: the monster cracks into equal pieces.
        anim = {type:'split', t:0, dur:1.15, to:a.to, from:a.from, d:a.cut, piece:room.value / a.cut};
        sound.chime();
        say('The ÷'+a.cut+' crystal splits the '+roomName(room)+'’s '+room.value+' into '+a.cut+' equal pieces: '+room.value+' ÷ '+a.cut+' = '+room.value / a.cut+'.');
      } else {
        anim = {type:'clash', t:0, dur:.55, to:a.to, from:a.from, iced:frozen(room)};
      }
    } else if (a.type === 'split') {
      const before = power, cut = {d:a.d, piece:a.piece};
      if (a.piece < power) {
        anim = {type:'shard', t:0, dur:.5, to:a.to, from:a.from, ...cut, i:0, before};
        say('Each piece is '+a.piece+'. '+a.piece+' is less than '+before+', so Leo can beat them one by one!', 'right');
      } else {
        const blocked = shields > 0;
        if (blocked) shields--;
        anim = {type:'hit', t:0, dur:.5, to:a.to, from:a.from, before, blocked, ...cut};
      }
    } else if (a.type === 'shard') {
      // One piece beaten: its number joins Leo's power.
      power += a.piece;
      const p = landing(a);
      floatText('+'+a.piece, p.x, p.y - leoHeight(lay) - lay.P * .45, '#ffd044');
      const q = pieceAt(a, a.i);
      burst(q.x, q.y - lay.P * .3, ['#9ff7ee', '#ffffff', '#ffd044'], 10);
      if (a.i + 1 < a.d) anim = {...a, t:0, i:a.i + 1, struck:false};
      else {
        lastMath = mathText(a.before, room, power);
        anim = {type:'defeat', t:0, dur:.6, to:a.to, from:a.from, d:a.d, piece:a.piece};
        sound.win();
        say('Leo beat all '+a.d+' pieces! '+a.before+' + '+Array(a.d).fill(a.piece).join(' + ')+' = '+power+'.', 'right');
      }
    } else if (a.type === 'clash') {
      const before = power, out = strike(power, room);
      if (out.win) {
        power = out.power; lastMath = mathText(before, room, power);
        anim = {type:'defeat', t:0, dur:room.kind === 'boss' ? .9 : .75, to:a.to, from:a.from};
        sound.win();
        const p = occupantSpot(lay, a.to), s = monsterSize(lay, room);
        burst(p.x, p.y - s * .5, ['#ffd044', '#fff6c4', '#ff9bd2', '#81e6af']);
        const leo = landing(a);
        floatText('+'+room.value, leo.x, leo.y - leoHeight(lay) - lay.P * .45, '#ffd044');
        const note = a.iced ? iceNote(room) : factNote(room);
        say(room.kind === 'boss'
          ? note+room.value+' is less than '+before+'. Leo beat the boss! '+lastMath+'.'
          : note+room.value+' is less than '+before+', so Leo wins! '+lastMath+'.', 'right');
      } else {
        // A shield takes the blow instead of Leo, once.
        const blocked = shields > 0;
        if (blocked) shields--;
        anim = {type:'hit', t:0, dur:.5, to:a.to, from:a.from, before, blocked, iced:a.iced};
      }
    } else if (a.type === 'melt') {
      // The ice is gone: the real number shows, and how it rounds to the one the ice showed.
      anim = null; melted.add(a.to); freeCam = false;
      const v = room.value, f = room.frozen, how = v === f ? v+' needed no rounding' : v+' rounds '+(v > f ? 'down' : 'up')+' to '+f;
      say('The ice melted! About '+f+' was really '+v+': '+how+'. '+(v < power ? v+' is less than Leo’s '+power+', so he can beat it.'
        : v+' is not less than Leo’s '+power+' yet. Grow stronger before you fight it.'), v < power ? 'right' : '');
    } else if (a.type === 'reveal') {
      // The vines are gone: the secret room joins the temple.
      anim = null; opened.add(a.seal);
      for (const r of tower.rooms) if (r.sealed === a.seal && r.kind === 'empty') ground.add(r.id);
      refreshReach(); freeCam = false;
      sound.chime();
      say('The vines pulled back and opened a secret room! '+(canTake(a.at) || canWalk(a.at) ? 'Leo can climb to it now.' : 'Clear the way to it, then climb up.'), 'right');
    } else if (a.type === 'collect' || a.type === 'defeat' || a.type === 'open' || a.type === 'curse' || a.type === 'unlock') {
      ground.add(a.to); refreshReach();
      leoNode = a.to;
      if (room.kind !== 'boss') moveStep();
      if (room.kind === 'boss') {
        anim = {type:'free', t:0, dur:1.7, to:a.to};
        sound.fanfare();
        const p = cellSpot(lay);
        burst(p.x, p.y - lay.P * .35, ['#ffd044', '#fff', '#71dbff', '#ff9bd2'], 28);
      } else anim = null;
    } else if (a.type === 'hit') {
      // Knocked back onto a chute's ice, Leo tumbles all the way back up to its top.
      const back = offIce(a.from), far = back !== a.from;
      anim = {type:'knock', t:0, dur:a.blocked ? (far ? .9 : .55) : (far ? 1.35 : 1.05), from:a.from, to:a.to, before:a.before, blocked:a.blocked, d:a.d, piece:a.piece, iced:a.iced, back};
    } else if (a.type === 'knock') {
      anim = null;
      leoNode = a.back ?? a.from;
      if (a.blocked && a.d) say('Leo’s shield blocked a piece and broke. Each piece is '+a.piece+', and '+a.piece+' is not less than '+a.before+'. More pieces make smaller pieces.', 'wrong');
      else if (a.blocked) {
        const what = room.kind === 'boss' ? 'the boss' : 'the '+roomName(room);
        say('Leo’s shield blocked '+what+'’s '+room.value+' and broke. '+(a.iced ? 'About '+room.frozen+' was really '+room.value+', and ' : '')+room.value+' is not less than '+a.before+'. Grow stronger first.', 'wrong');
      } else lost(room, a.before, a.d ? {d:a.d, piece:a.piece} : null, a.iced);
    } else if (a.type === 'free') {
      anim = null;
      towerWon();
    }
    syncRoomButtons(); syncHud();
    // The room Leo just cleared is now disabled; keep focus inside the tower.
    if (!anim && !overlay && (!root.contains(document.activeElement) || document.activeElement.disabled)) focusTower();
  }
  function hitFx(a, blocked) {
    if (blocked) {
      sound.clang(shields === 0);
      const leo = landing(a);
      floatText('Blocked!', leo.x, leo.y - leoHeight(lay) - lay.P * .45, '#9fd0ff');
      burst(leo.x, leo.y - leoHeight(lay) * .5, ['#9fd0ff', '#ffffff', '#4f8cff'], 14);
    } else {
      sound.bonk();
      shake = reducedMotion.matches ? 0 : 1;
      try {navigator.vibrate?.(80);} catch {}
    }
  }
  // Each platform Leo takes is a move. Every few moves the library's tide rises, or the clockwork tower's bridges turn.
  function moveStep() {
    if (!tower.tide && !tower.turn) return;
    moves++;
    tideStep(); clockStep();
  }
  // The library's tide rises a level and carries off any chest it reaches; the chest's platform is left as open ground.
  function tideStep() {
    if (!rising() || moves % tower.tide) return;
    water++;
    react('tide',.96);
    sound.splash();
    const now = performance.now() / 1000, lost = tower.rooms.filter(r => r.kind === 'chest' && !ground.has(r.id) && r.level < water);
    for (const room of lost) {
      washed.add(room.id); ground.add(room.id); drifts.push({id:room.id, at:now});
      const p = occupantSpot(lay, room.id);
      burst(p.x, p.y - lay.P * .3, ['#d8fff8', '#9ff0e4', '#ffffff'], 14, false);
    }
    if (lost.length) {
      refreshReach();
      message.textContent += ' '+(lost.length === 1 ? 'Splash! The tide rose and carried off a treasure chest.' : 'Splash! The tide rose and carried off '+lost.length+' treasure chests.');
    }
  }
  // On every `tower.turn`th move the clockwork bridges turn to their other arm. A bridge Leo is standing on (one of its
  // arms) waits until he steps off it, then turns at the end of that move.
  function clockStep() {
    if (!swings.length) return;
    const strike = moves % tower.turn === 0, now = performance.now() / 1000;
    let turned = 0, waiting = 0;
    for (const b of swings) {
      if (strike) b.due = true;
      if (!b.due) continue;
      if (b.arms.flat().includes(leoNode)) {waiting++; continue;}
      b.due = false; b.from = b.at; b.at = 1 - b.at; b.since = now; turned++;
    }
    if (turned) {rewire(); refreshReach(); sound.ratchet(); react('bridge',1.3);}
    if (strike) {
      const k = tower.turn, count = [];
      for (let n = Math.max(k, moves - 2 * k); n <= Math.max(moves + k, 4 * k); n += k) count.push(n);
      message.textContent += ' Clank! Move '+moves+': the bridges turn every '+k+' moves, on '+count.join(', ')+'…'+(waiting ? ' The bridge Leo is on waits for him to step off.' : '');
    } else if (turned) message.textContent += ' Clank! The bridge Leo stepped off swings round.';
  }
  // A number gate's rule in words, why it won't open for Leo's power yet, and the cheer when it does.
  const ruleWords = rule => rule === 'even' || rule === 'odd' ? rule : 'in the '+rule+'s count ('+[1, 2, 3].map(n => n * rule).join(', ')+'…)';
  function gateNote(room) {
    const rule = room.rule, p = power;
    let why;
    if (rule === 'even' || rule === 'odd') why = 'This gate opens only when Leo’s power is '+rule+'. '+(rule === 'even' ? 'Even numbers end in 0, 2, 4, 6 or 8' : 'Odd numbers end in 1, 3, 5, 7 or 9')+', and Leo’s '+p+' ends in '+p % 10+'.';
    else {
      const k = Number(rule), below = Math.floor(p / k) * k, above = below + k;
      why = 'This gate opens only when Leo’s power is in the '+k+'s count: '+[k, 2 * k, 3 * k].join(', ')+'… Leo’s '+p+' is between '+below+' and '+above+', so he needs '+(above - p)+' more to reach '+above+'.';
    }
    const more = tower.rooms.some(r => !ground.has(r.id) && (r.kind === 'monster' || (r.kind === 'item' && ['add', 'times'].includes(r.op)) || (r.kind === 'chest' && ['add', 'times'].includes(r.loot.type))));
    return why+(more ? ' Beat a monster or grab an upgrade to change his power, then try again.' : ' Leo can’t change his power any more in this tower, so this gate stays shut. Head for the boss!');
  }
  function gateOpen(room) {
    const rule = room.rule, p = power;
    if (rule === 'even' || rule === 'odd') return 'Leo’s '+p+' is '+rule+': it ends in '+p % 10+'. The number gate winds open!';
    const k = Number(rule);
    return 'Leo’s '+p+' is in the '+k+'s count: '+[p - 2 * k, p - k, p].filter(n => n > 0).join(', ')+'. The number gate winds open!';
  }
  // The pieces of a split monster stand in a row across the platform's widest line (corner to corner), nudged away
  // from Leo so his body never hides one.
  const PIECES = {2:[[-.25, 0], [.25, 0]], 3:[[-.34, .04], [0, -.08], [.34, .04]], 4:[[-.39, .03], [-.13, -.07], [.13, -.07], [.39, .03]]};
  const pieceScale = d => ({2:.64, 3:.55, 4:.48})[d] || 1;
  function pieceAt(a, i) {
    const p = occupantSpot(lay, a.to), leo = landing(a), [ox, oy] = PIECES[a.d][i];
    const dx = (ox - Math.sign(leo.x - p.x) * .07) * lay.P, dy = (oy - .04) * lay.P;
    return {x:p.x + dx, y:p.y + dy, dx, dy};
  }
  // Fire sound, slash and ice particles on blade contact, once even on a slow frame.
  function strikeFx(a) {
    sound.swipe(rank >= 2);
    const q = a.d ? pieceAt(a, a.i) : occupantSpot(lay, a.to);
    const s = monsterSize(lay, tower.rooms[a.to]) * (a.d ? pieceScale(a.d) : 1);
    fx.slashes.push({x:q.x, y:q.y - s * .5, size:s * (a.d ? 1.5 : 1.3), angle:-leoFace*.4, age:0, life:.3});
    if (a.iced) {
      melted.add(a.to); sound.shatter();
      burst(q.x, q.y - s * .5, ['#ffffff', '#cfefff', '#8fd0f2'], 18, false);
    }
  }
  // How a split monster looks right now: null for the whole monster, or one entry per piece still standing.
  function pieceViews(room) {
    const a = anim;
    if (!a || a.to !== room.id || !a.d) return null;
    const k = Math.min(1, a.t / a.dur), sc = pieceScale(a.d), all = Array.from({length:a.d}, (_, i) => pieceAt(a, i));
    if (a.type === 'split') {
      if (k < .45) return null;
      const e = ease((k - .45) / .55);
      return all.map(q => ({dx:q.dx * e, dy:q.dy * e, scale:1 + (sc - 1) * e, flash:(1 - e) * .8, badge:e > .55}));
    }
    if (a.type === 'shard') return all.map((q, i) => i < a.i ? null : i > a.i || k < .5 ? {dx:q.dx, dy:q.dy, scale:sc, badge:true}
      : {dx:q.dx, dy:q.dy, scale:sc * (1 - (k - .5) * 1.6), alpha:1 - (k - .5) * 2, flash:1 - (k - .5) * 2});
    if (a.type === 'defeat') return [];
    if (a.type === 'hit') return all.map((q, i) => ({dx:q.dx + (i ? 0 : Math.sign(lastPose ? lastPose.x - q.x : -1) * Math.sin(k * Math.PI) * lay.P * .15), dy:q.dy, scale:sc, badge:true}));
    if (a.type === 'knock') {const e = ease(k); return all.map(q => ({dx:q.dx * (1 - e), dy:q.dy * (1 - e), scale:sc + (1 - sc) * e, badge:e < .5}));}
    return null;
  }
  // Stepping on a pressure plate: the camera turns to the secret room while its vines pull back into the floor.
  function startReveal(plate) {
    const seal = tower.rooms.find(r => r.sealed === plate.opens);
    if (!seal) return;
    anim = {type:'reveal', t:0, dur:3, to:plate.id, seal:plate.opens, at:seal.id};
    sound.click();
    freeCam = true; aim(lay.spots[seal.id], .6);
    say('Click! The pressure plate sinks into the floor. Something rumbles in the temple…');
  }
  // How far a secret room's vines have pulled back (0 to 1), or null once they are gone.
  function vinesOver(room) {
    if (room.sealed === undefined) return null;
    if (anim?.type === 'reveal' && anim.seal === room.sealed) return Math.max(0, Math.min(1, (anim.t - 1.3) / 1.2));
    return opened.has(room.sealed) ? null : 0;
  }
  // Holding a crystal ready, or putting it away.
  function toggleAim(i) {
    if (anim || overlay || !started || i >= crystals.length) return;
    reaction = nudge = null;
    sound.unlock();
    aiming = aiming === i ? null : i; lighting = false;
    if (aiming === null) say('Leo puts the crystal away.');
    else {
      sound.chime();
      say('Tap a monster to split it into '+crystals[i]+' equal pieces with the ÷'+crystals[i]+' crystal. Tap the crystal again to put it away.');
    }
    syncHud();
  }
  function toggleTorch() {
    if (anim || overlay || !started || !torches) return;
    reaction = nudge = null;
    sound.unlock();
    lighting = !lighting; aiming = null;
    if (!lighting) say('Leo puts the torch away.');
    else {
      sound.chime();
      say('Tap a frozen monster to melt its ice and see its real number. Tap the torch again to put it away.');
    }
    syncHud();
  }
  // What a chest holds goes to Leo as soon as the lid lifts.
  function openChest(room) {
    const loot = room.loot, p = occupantSpot(lay, room.id), top = p.y - lay.P * .7, before = power;
    dress(loot.type);
    sound.chest();
    burst(p.x, top, ['#ffd044', '#fff3a0', '#ffb020'], 18);
    if (loot.type === 'gold') {
      gold += loot.value;
      floatText('+'+loot.value+' gold', p.x, top - lay.P * .2, '#ffd044');
      say('Treasure! '+loot.value+' gold. Leo has '+goldText()+' to spend at Tally’s shop.', 'right');
    } else if (loot.type === 'shield') {
      shields++;
      floatText('Shield', p.x, top - lay.P * .2, '#9fd0ff');
      say('Treasure! A shield. It will block one monster that is too strong.', 'right');
    } else if (loot.type === 'torch') {
      torches++;
      floatText('Torch', p.x, top - lay.P * .2, '#ffc46b');
      say('Treasure! A torch. Tap it in Leo’s pack, then a frozen monster, to melt the ice and see its real number.', 'right');
    } else if (loot.type === 'crystal') {
      crystals.push(loot.value);
      floatText('÷'+loot.value, p.x, top - lay.P * .2, '#9ff7ee');
      say('Treasure! A ÷'+loot.value+' splitting crystal. It breaks a monster into '+loot.value+' equal pieces.', 'right');
    } else {
      power = loot.type === 'add' ? power + loot.value : power * loot.value;
      lastMath = loot.type === 'add' ? before+' + '+loot.value+' = '+power : before+' × '+loot.value+' = '+power;
      floatText(loot.type === 'add' ? '+'+loot.value : '×'+loot.value, p.x, top - lay.P * .2, loot.type === 'add' ? '#7ff0b8' : '#d7b8ff');
      say('Treasure! '+(loot.type === 'add' ? 'A sword! ' : 'A doubling potion! ')+lastMath+'.', 'right');
    }
  }
  // Buying from Tally: the price comes out of Leo's gold and the upgrade goes to work at once.
  function buy(index) {
    const offer = tower.rooms[leoNode]?.offers?.[index];
    if (!offer || bought.has(index) || gold < offer.cost) return;
    const before = gold, was = power;
    gold -= offer.cost; bought.add(index);
    dress(offer.type);
    react('collect',.75,offer.type);
    let effect;
    if (offer.type === 'shield') {shields++; effect = 'Leo has '+shields+' shield'+(shields > 1 ? 's' : '')+'.';}
    else if (offer.type === 'crystal') {crystals.push(offer.value); effect = 'Tap it in Leo’s pack, then a monster, to split it into '+offer.value+' equal pieces.';}
    else if (offer.type === 'torch') {torches++; effect = 'Tap it in Leo’s pack, then a frozen monster, to melt its ice.';}
    else {
      power = offer.type === 'add' ? power + offer.value : power * offer.value;
      lastMath = offer.type === 'add' ? was+' + '+offer.value+' = '+power : was+' × '+offer.value+' = '+power;
      effect = 'Power: '+lastMath+'.';
    }
    sound.power();
    const p = centerSpot(lay, leoNode);
    floatText(offer.label, p.x, p.y - leoHeight(lay) - lay.P * .45, offer.type === 'shield' ? '#9fd0ff' : offer.type === 'add' ? '#7ff0b8' : offer.type === 'crystal' ? '#9ff7ee' : offer.type === 'torch' ? '#ffc46b' : '#d7b8ff');
    say('Leo bought the '+offer.name.toLowerCase()+'. '+before+' − '+offer.cost+' = '+goldText()+' left. '+effect, 'right');
    const next = tower.rooms[leoNode].offers.findIndex((o, i) => !bought.has(i) && o.cost <= gold);
    changeOverlay('shop', next >= 0 ? '[data-buy="'+next+'"]' : '[data-action="close-shop"]');
  }
  // Keyboard players land on the first open room; after a tap, focus rests on the tower itself, so no room looks picked.
  function focusTower() {
    const first = usingKeys && roomLayer.querySelector('button:not(:disabled):not([aria-disabled="true"]):not([tabindex="-1"])');
    (first || roomLayer).focus({preventScroll:true});
  }
  function lost(room, before, cut, iced) {
    retried = true;
    const what = room.kind === 'boss' ? 'The boss' : 'The '+roomName(room);
    const compare = n => n === before ? 'is the same as' : 'is more than';
    const detail = cut
      ? room.value+' ÷ '+cut.d+' = '+cut.piece+'. Each piece '+compare(cut.piece)+' Leo’s '+before+'.'
      : iced ? 'About '+room.frozen+' was really '+room.value+', and '+room.value+' '+compare(room.value)+' Leo’s '+before+'.'
      : room.step ? what+'’s count '+counted(room)+' ends on '+room.value+', and '+room.value+' '+compare(room.value)+' Leo’s '+before+'.'
      : what+'’s '+worked(room)+' '+compare(room.value)+' Leo’s '+before+'.';
    const left = tower.rooms.filter(r => r.kind === 'monster' && !ground.has(r.id)).length;
    const tip = cut ? 'More pieces make smaller pieces. Try a crystal that splits into more pieces, or grow stronger first.'
      : iced ? 'About '+room.frozen+' means anything from '+range(room).join(' to ')+'. Fight a frozen monster only when '+range(room)[1]+' is lower than Leo’s power, or melt its ice with a torch first.'
      : room.guard && room.monster === 'crystal' ? 'Crystal golems are too big to beat whole. Tap a splitting crystal in Leo’s pack, then the golem, to break it into equal pieces.'
      : room.step ? 'Find the jump between the numbers, then take one more jump: '+(room.value + (room.down ? room.step : -room.step))+(room.down ? ' − ' : ' + ')+room.step+' = '+room.value+'.'
      : room.work ? puzzleTip(room)
      : room.label.includes('−') ? 'Work out each subtraction before you fight, and pick monsters whose answer is lower than Leo’s power.'
      : room.kind === 'boss' && left
      ? 'Beat the other monsters first to grow stronger.'
      : tower.rooms.some(r => r.op === 'times') && !left
        ? 'Tip: drink potions after Leo has grown, so they multiply more power.'
        : 'Leo needs a higher number than the monster. Try smaller monsters first, or find chests and upgrades.';
    say(detail+' '+tip, 'wrong');
    changeOverlay('lost', '', {detail, tip});
  }
  // What to remember about a page puzzle after losing to it. Skipping the brackets makes a monster look weaker than it
  // is, so that tip shows the puzzle without them next to the right working.
  function puzzleTip(room) {
    if (room.label.includes('(')) return 'Work out the brackets first: '+room.label+' is '+room.work+', not '+room.label.replace(/[()]/g, '')+'.';
    return 'Work out each page puzzle before you fight: multiply and divide first, then add and take away.';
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
      '<button type="button" data-pick="'+i+'" aria-pressed="'+(castle === i)+'">'+
      '<img alt="" width="512" height="320" decoding="async" src="assets/'+castleThumbnail(i)+'">'+
      '<small>Castle '+(i + 1)+'</small><b>'+item.name+'</b><span>'+item.skill+'</span>'+
      (best[i] !== null ? '<em>Best '+best[i]+' / '+TOWERS+'</em>' : '')+'</button>').join('')+'</div>';
  }
  function rules() {
    return '<ul class="cl-rules">'+
      '<li><b class="cl-chip cl-chip-leo">12</b><span>Leo beats any monster with a <strong>lower</strong> number, and adds its number to his power.</span></li>'+
      '<li><b class="cl-chip cl-chip-add">+5</b><b class="cl-chip cl-chip-times">×2</b><span>Swords add power. Potions multiply it.</span></li>'+
      '<li><b class="cl-chip cl-chip-gold">?</b><b class="cl-chip cl-chip-shield">'+icon('shield')+'</b><span>Open chests for gold to spend at Tally’s shop. A shield blocks one monster that is too strong.</span></li>'+
      (temple() ? '<li><b class="cl-chip cl-chip-monster">9 − 4</b><span>Temple monsters show a subtraction. Work it out first: 9 − 4 = 5, so Leo needs more than 5.</span></li>'+
        '<li><b class="cl-chip cl-chip-minus">−8</b><b class="cl-chip cl-chip-add">+20</b><span>Cursed idols take power away but guard golden relics worth more. A carved sun plate opens a secret room.</span></li>' : '')+
      (crypt() ? '<li><b class="cl-chip cl-chip-frozen">about 40</b><span>Frozen monsters show a rounded number. About 40 is anything from 35 to 44, and about 300 anything from 250 to 349. Fight one only when its biggest number is lower than Leo’s power.</span></li>'+
        '<li><b class="cl-chip cl-chip-torch">'+icon('torch')+'</b><span>A torch melts the ice to show the real number. Leo slides down icy chutes until something stops him, so look before he slides.</span></li>' : '')+
      (library() ? '<li><b class="cl-chip cl-chip-monster">2 + 3 × 4</b><span>Library monsters show a page puzzle. Do brackets first, then × and ÷, then + and −: 2 + 3 × 4 = 2 + 12 = 14.</span></li>'+
        '<li><b class="cl-chip cl-chip-tide">'+icon('wave')+'</b><span>The tide rises every few moves and carries off any chest it reaches. Open the low chests before the water gets there.</span></li>' : '')+
      (clockwork() ? '<li><b class="cl-chip cl-chip-monster">5, 10, 15, ?</b><span>Tower monsters show a count. Find the jump and take one more: 5, 10, 15, ? is 20.</span></li>'+
        '<li><b class="cl-chip cl-chip-lock">Even</b><b class="cl-chip cl-chip-lock">5s</b><span>Number gates open only when Leo’s power fits: even, odd, or in a count like 5, 10, 15. Treasure waits behind them.</span></li>'+
        '<li><b class="cl-chip cl-chip-clock">'+icon('gear')+'</b><span>Turning bridges swing to their other platform every few moves. The gear counter shows how many moves are left.</span></li>' : '')+
      (mines() ? '<li><b class="cl-chip cl-chip-crystal">÷3</b><span>A splitting crystal breaks a monster into equal pieces. Tap it in Leo’s pack, then a monster: if one piece is lower than his power, he beats them all.</span></li>' : '')+
      '<li><b class="cl-chip cl-chip-boss">'+icon('crown')+'</b><span>Climb the stairs to the boss at the top, then let Dot out.</span></li></ul>';
  }
  function changeOverlay(mode, focusSelector, info = {}) {
    if (mode === 'exit' || mode === 'pause' || !mode) stopNarration();
    if (mode === 'tower') feedback('clear');
    if (mode === 'lost') feedback('retry');
    if (!mode && (overlay==='tower' || overlay==='intro')) react('arrive',.46);
    overlay = mode;
    if (mode) {aiming = null; lighting = false;}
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
      body = '<p>'+info.detail+'</p><p class="cl-tip">'+info.tip+'</p><p class="cl-note">Leo keeps his power and the platforms he cleared, but this tower won’t earn XP now.</p>';
      actions = '<button class="button gold" data-action="continue">Keep climbing</button><button class="cl-secondary" data-action="retry">Start tower over</button>';
    } else if (mode === 'tower') {
      symbol = 'crown';
      title = 'Tower '+(towerIndex + 1)+' cleared!';
      body = '<p>Leo rescued Dot with '+power+' power. '+(retried ? 'Leo got knocked back, so no XP this time.' : 'No knock-backs! +10 XP')+'</p>';
      actions = '<button class="button gold" data-action="next">'+icon('tower')+' Climb tower '+(towerIndex + 2)+'</button>';
    } else if (mode === 'castle') {
      symbol = 'crown';
      title = CASTLES[castle].name+' conquered!';
      const best = bestScores()[castle];
      body = '<div class="cl-final"><small>Towers with no knock-backs</small><b>'+clean+' / '+TOWERS+'</b>'+(newBest ? '<em>New best!</em>' : best !== null ? '<span>Best '+best+' / '+TOWERS+'</span>' : '')+'</div>'+
        '<p>Leo rescued Dot from all five towers · '+clean * 10+' XP</p>';
      const next = castle === CASTLES.length - 1 ? 'Play again' : 'Go to '+CASTLES[castle + 1].name;
      actions = '<button class="button gold" data-action="advance">'+next+'</button><button class="cl-secondary" data-action="exit">Game library</button>';
    } else if (mode === 'shop') {
      symbol = 'shop';
      title = 'Tally’s shop';
      const offers = tower.rooms[leoNode].offers;
      body = '<p class="cl-purse-line">Leo has '+icon('coin')+' <b>'+goldText()+'</b> and '+power+' power.</p><ul class="cl-shop">'+offers.map((o, i) => {
        const sold = bought.has(i), short = o.cost - gold;
        const what = o.type === 'add' ? 'Adds '+o.value+' to Leo’s power' : o.type === 'times' ? 'Doubles Leo’s power'
          : o.type === 'crystal' ? 'Splits a monster into '+o.value+' equal pieces' : o.type === 'torch' ? 'Melts the ice on a frozen monster' : 'Blocks one monster that is too strong';
        const chip = o.type === 'add' ? 'add' : o.type === 'times' ? 'times' : o.type;
        const action = sold ? '<em>Sold</em>'
          : '<button type="button" class="cl-buy" data-buy="'+i+'"'+(short > 0 ? ' disabled' : '')+' aria-label="'+(short > 0 ? o.name+' costs '+o.cost+' gold. Leo needs '+short+' more' : 'Buy the '+o.name.toLowerCase()+' for '+o.cost+' gold')+'">'+icon('coin')+o.cost+'</button>';
        return '<li><b class="cl-chip cl-chip-'+chip+'">'+(o.type === 'shield' || o.type === 'torch' ? icon(o.type) : o.label)+'</b><span><strong>'+o.name+'</strong><small>'+what+(sold || short <= 0 ? '' : ' · need '+short+' more gold')+'</small></span>'+action+'</li>';
      }).join('')+'</ul>';
      actions = '<button class="button gold" data-action="close-shop">Back to climbing</button>';
    } else if (mode === 'exit') {
      title = 'Leave this castle?';
      body = '<p>Leaving now won’t save XP for the towers you have climbed. Finish all five to save it.</p>';
      actions = '<button class="button gold" data-action="stay">Keep playing</button><button class="cl-secondary" data-action="leave">Leave castle</button>';
    }
    const content = '<span class="cl-panel-icon">'+icon(symbol)+'</span><h2 id="cl-overlay-title">'+title+'</h2>'+body;
    const scroll = panel.querySelector('.cl-intro-scroll')?.scrollTop || 0;
    panel.innerHTML = (mode === 'intro' ? '<div class="cl-intro-scroll">'+content+'</div>' : content)
      + '<div class="cl-panel-actions">'+actions+'</div>';
    const target = panel.querySelector(focusSelector || '.cl-panel-actions button');
    target.focus({preventScroll:true});
    if (mode === 'intro' && focusSelector) {
      const pane = panel.querySelector('.cl-intro-scroll');
      pane.scrollTop = scroll;
      if (pane.scrollHeight > pane.clientHeight) {
        const bounds = pane.getBoundingClientRect(), button = target.getBoundingClientRect();
        if (button.bottom > bounds.bottom) pane.scrollTop += button.bottom - bounds.bottom;
        if (button.top < bounds.top) pane.scrollTop += button.top - bounds.top;
      }
    }
    syncRoomButtons(); syncHud();
  }
  function newRun(next = castle) {
    rank = 0;
    castle = next; seed = newSeed(); results = []; finished = false; newBest = false; gold = 0; shields = 0; crystals = []; torches = 0;
    buildTower(0);
  }
  function requestExit(callback = onExit) {
    if (finished || !started || (towerIndex === 0 && !touched && !results.length)) {callback(); return;}
    if (overlay === 'exit') return;
    modeBeforeExit = overlay;
    exitCallback = callback;
    changeOverlay('exit');
  }
  root.addEventListener('click', event => {
    const room = event.target.closest('[data-room]');
    if (room) {choose(Number(room.dataset.room)); return;}
    const gem = event.target.closest('[data-crystal]');
    if (gem) {toggleAim(Number(gem.dataset.crystal)); return;}
    if (event.target.closest('[data-torch]')) {toggleTorch(); return;}
    const offer = event.target.closest('[data-buy]');
    if (offer) {buy(Number(offer.dataset.buy)); return;}
    const pick = event.target.closest('[data-pick]');
    if (pick) {
      const n = Number(pick.dataset.pick);
      if (n !== castle) {newRun(n); rememberCastle(n);}
      changeOverlay('intro', '[data-pick="'+n+'"]');
      return;
    }
    switch (event.target.closest('[data-action]')?.dataset.action) {
      case 'exit': requestExit(); break;
      case 'start': started = true; sound.unlock(); lookAtBoss(true); freeCam = false; changeOverlay(''); say(startHint()); showCabinet(); break;
      case 'continue': react('rise',.58); changeOverlay(''); say('Leo is back on his feet with '+power+' power. Pick a monster with a lower number.'); break;
      case 'close-shop': changeOverlay(''); say('Leo has '+goldText()+' and '+power+' power. Back to the climb!'); break;
      case 'peek-up': freeCam = true; lookAtBoss(false); break;
      case 'peek-down': freeCam = false; break;
      case 'retry': buildTower(towerIndex, true, true); changeOverlay(''); break;
      case 'restart':
        if (anim || overlay) break;
        buildTower(towerIndex, retried || touched, true);
        say('Tower '+(towerIndex + 1)+' starts over. '+startHint());
        changeOverlay('');
        break;
      case 'next': buildTower(towerIndex + 1); changeOverlay(''); showCabinet(); break;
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
    if (!b || !b.matches(':focus-visible')) return;
    if (!b.disabled) hover = Number(b.dataset.room);
    // Keyboard players see the platform they are on, wherever it is in the castle.
    freeCam = true; aim(lay.spots[Number(b.dataset.room)], .55);
  }, listen);
  // Drag (or swipe) the dungeon to look around the castle; a drag never counts as a tap on a platform.
  roomLayer.addEventListener('pointerdown', event => {
    if (overlay || event.button > 0 || !scrolls()) return;
    drag = {id:event.pointerId, x:event.clientX, y:event.clientY, cx:camX, cy:camY, moved:false};
  }, listen);
  window.addEventListener('pointermove', event => {
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y, k = H / stage.clientHeight;
    if (!drag.moved && Math.hypot(dx, dy) < 10) return;
    drag.moved = true; freeCam = true; hover = null;
    camTX = camX = clampX(drag.cx - dx * k); camTY = camY = clampY(drag.cy - dy * k);
  }, listen);
  window.addEventListener('pointerup', event => {
    if (drag && event.pointerId === drag.id) {if (drag.moved) suppressUntil = performance.now() + 350; drag = null;}
  }, listen);
  window.addEventListener('pointercancel', () => {drag = null;}, listen);
  root.addEventListener('click', event => {
    if (performance.now() < suppressUntil && event.target.closest('[data-room]')) {event.stopPropagation(); event.preventDefault();}
    suppressUntil = 0;
  }, {...listen, capture:true});
  stage.addEventListener('wheel', event => {
    if (overlay || !lay) return;
    const k = H / stage.clientHeight, sideways = event.shiftKey && !event.deltaX;
    const x = clampX(camTX + (sideways ? event.deltaY : event.deltaX) * k), y = clampY(camTY + (sideways ? 0 : event.deltaY) * k);
    if (x === camTX && y === camTY) return;
    event.preventDefault(); freeCam = true; camTX = x; camTY = y;
  }, {...listen, passive:false});
  for (const type of ['pointerout', 'focusout']) roomLayer.addEventListener(type, () => {hover = null;}, listen);
  document.querySelector('#help')?.addEventListener('close', () => {if (!overlay) focusTower();}, listen);
  window.addEventListener('keydown', event => {if (event.key === 'Tab' || event.key === 'Enter' || event.key === ' ') usingKeys = true;}, {...listen, capture:true});
  window.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || overlay || (aiming === null && !lighting)) return;
    say('Leo puts the '+(lighting ? 'torch' : 'crystal')+' away.'); aiming = null; lighting = false; syncHud();
  }, listen);
  window.addEventListener('pointerdown', () => {usingKeys = false;}, {...listen, capture:true});

  // ---------- Drawing ----------
  const ease = k => k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
  function along(pts, d) {
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], len = Math.hypot(b.x - a.x, b.y - a.y);
      if (d <= len || i === pts.length - 1) {const k = len ? Math.min(1, d / len) : 1; return {x:a.x + (b.x - a.x) * k, y:a.y + (b.y - a.y) * k, dx:b.x - a.x};}
      d -= len;
    }
    return {...pts[0], dx:0};
  }
  // Choose a whole number of strides for the path. Leo lands on the destination
  // instead of losing a fraction of a step when the game switches animation.
  function stride(p, distance, length) {
    return {x:p.x, y:p.y, ...runCycle(distance, length, lay.P)};
  }
  // The encounter and the path own Leo's world position. The armory uses the
  // same action() sampler for his joints, including the approach after a win.
  function leoPose(now) {
    const P = lay.P, quiet = reducedMotion.matches;
    const stand = centerSpot(lay, leoNode);
    if (!anim) {
      const pose = {...stand, ring:1};
      const mode = overlay === 'exit' ? modeBeforeExit : overlay;
      if (mode === 'lost') return {...pose, ...action('lost'), ring:0};
      if (reaction) return {...pose, ...action(reaction.type, reaction.t / reaction.dur, reaction)};
      if (mode) return {...pose, ...action(mode)};
      const selected = lighting ? 'torch' : aiming !== null ? 'crystal' : null;
      const blocked = nudge && now < nudge.until;
      const id = blocked ? nudge.id : hover;
      if (id != null && id !== leoNode && lay.spots[id]) {
        const target = centerSpot(lay,id);
        if (Math.abs(target.x-stand.x) > P*.1) leoFace = Math.sign(target.x-stand.x);
        pose.gaze = Math.max(-.26,Math.min(.18,(target.y-stand.y)/P*.11));
      }
      if (blocked) return {...pose, ...action('no', 1 - (nudge.until-now)/.8), tool:selected};
      if (selected) return {...pose, ...action('aim',0,{tool:selected})};
      return {...pose, ...action(id != null && id !== leoNode ? 'watch' : 'wait')};
    }
    const k = Math.min(1, anim.t / anim.dur);
    const pose = {ring:1, ...action(anim.type,k,anim)};
    if (anim.type === 'walk') {
      const pts = walkPoints(anim), p = alongCost(pts, travel(k) * pathCost(pts));
      if (Math.abs(p.dx) > 1) leoFace = Math.sign(p.dx);
      pose.tool = anim.melt !== undefined ? 'torch' : anim.cut ? 'crystal' : null;
      if (p.slide) return {...pose, x:p.x, y:p.y, move:'slide', slide:true};
      return {...pose, ...stride(p, p.d, pathLength(pts))};
    }
    if (anim.type === 'melt' || anim.type === 'reveal') {
      const target = occupantSpot(lay, anim.at ?? anim.to);
      leoFace = Math.sign(target.x - stand.x) || leoFace;
      return {...pose, ...stand};
    }
    if (anim.type === 'collect') return {...pose, ...stand};
    if (anim.type === 'free') {
      const hop = quiet ? 0 : Math.abs(Math.sin(k * Math.PI * 3)) * P * .16;
      return {...pose, ...stand, y:stand.y-hop, floor:stand.y};
    }
    const p = landing(anim), m = occupantSpot(lay, anim.to);
    leoFace = Math.sign(m.x - p.x) || leoFace;
    if (anim.type === 'split') return {...pose, ...p};
    if (anim.type === 'shard' || anim.type === 'clash') {
      const q = anim.d ? pieceAt(anim, anim.i) : m;
      const s = monsterSize(lay, tower.rooms[anim.to]) * (anim.d ? pieceScale(anim.d) : 1);
      leoFace = Math.sign(q.x-p.x) || leoFace;
      const dx = Math.abs(q.x - p.x), dy = q.y - s * .5 - (p.y - P * .48);
      const target = Math.max(-.85, Math.min(.75, Math.atan2(dy, dx)));
      const j = quiet ? 0 : Math.sin(k * Math.PI) * (anim.d ? .3 : .25);
      return {...pose, target, x:p.x + (q.x - p.x) * j, y:p.y + (q.y - p.y) * j};
    }
    if (anim.type === 'hit') {
      const recoil = quiet ? 0 : Math.sin(Math.PI * Math.max(0, (k - .32) / .68));
      return {...pose, x:p.x - leoFace * P * recoil * (anim.blocked ? .08 : .14),
        y:p.y, flash:anim.blocked ? 0 : recoil * .48};
    }
    if (anim.type === 'knock') {
      const b = centerSpot(lay, anim.back ?? anim.from);
      const u = anim.blocked ? k : Math.min(1, k / .73);
      const lift = quiet ? 0 : 4 * u * (1 - u) * P * (anim.blocked ? .13 : .48);
      const floor = p.y + (b.y - p.y) * ease(u);
      return {...pose, x:p.x + (b.x - p.x) * ease(u), y:floor-lift, floor, ring:anim.blocked ? 1 : 1-k};
    }
    if (anim.type === 'curse' && k < approach) {
      return {...pose, ...p, flash:k > .26 ? .75 * Math.sin((k - .26) / .19 * Math.PI) : 0, tint:'#b6ff5a'};
    }
    // The last steps from the lip of a stair to the center of a cleared platform.
    if (anim.type === 'open') leoFace = Math.sign(m.x - centerSpot(lay, anim.to).x) || leoFace;
    if (k < approach) return {...pose, ...p};
    const pts = [p, edgeSpot(lay, anim.to, anim.from), centerSpot(lay, anim.to)];
    const length = pathLength(pts), d = travel(pose.k) * length;
    const q = along(pts, d);
    if (Math.abs(q.dx) > 1) leoFace = Math.sign(q.dx);
    return {...pose, ...stride(q,d,length)};
  }
  function occupantOpts(room, leo, now) {
    const opts = {quiet:reducedMotion.matches}, p = occupantSpot(lay, room.id);
    // A chest the tide reaches next starts to bob, more and more as the water nears it.
    if (soaked(room)) opts.dy = -Math.abs(Math.sin(now * 3.4)) * lay.P * (tideLeft() === 1 ? .07 : .025);
    // Monsters turn to face Leo once he is clearly on their right.
    opts.mirror = (room.kind === 'monster' || room.kind === 'boss') && !frozen(room) && leo.x > p.x + lay.P * .3;
    if (room.kind === 'lock') opts.open = ground.has(room.id) ? 1 : 0;
    if (room.frozen !== undefined) opts.ice = frozen(room) ? 1 : 0;
    if (room.kind === 'plate') opts.pressed = opened.has(room.opens) || (anim?.type === 'reveal' && anim.to === room.id);
    if (room.kind === 'chest') {
      opts.empty = ground.has(room.id);
      opts.open = opts.empty ? 1 : anim?.type === 'open' && anim.to === room.id ? Math.min(1, anim.t / .5) : 0;
    }
    if (anim && anim.to === room.id) {
      const k = Math.min(1, anim.t / anim.dur);
      if (anim.type === 'clash' && anim.struck && !reducedMotion.matches) opts.dx = Math.sin((k - contact) * Math.PI * 6) * lay.P * .03;
      if (anim.type === 'defeat') {opts.flash = 1 - k; opts.scale = 1 - k; opts.alpha = 1 - k;}
      if (anim.type === 'hit') opts.dx = Math.sign(leo.x - p.x) * Math.sin(k * Math.PI) * lay.P * .2;
      if (anim.type === 'collect') {opts.dx = (leo.x - p.x) * ease(k); opts.dy = -leoHeight(lay) * .3 * ease(k); opts.scale = 1 - k * .7; opts.alpha = 1 - k;}
      if (anim.type === 'melt') opts.ice = Math.max(0, Math.min(1, 1 - (k - impact.torch) / .45));
      if (anim.type === 'unlock') opts.open = ease(Math.min(1, k * 1.4));
      if (anim.type === 'curse') {const e = Math.max(0, Math.min(1, (k - .36) / .4)); opts.flash = k < .36 ? k / .36 * .7 : .7 * (1 - e); opts.scale = 1 - e * .5; opts.alpha = 1 - e; opts.dy = e * lay.P * .08;}
      // The crystal lands: the monster flashes and shudders before it cracks apart.
      if (anim.type === 'split' && k > .38) {opts.flash = Math.min(1, (k - .38) / .07); opts.dx = Math.sin(k * 90) * lay.P * .025;}
    }
    return opts;
  }
  function draw(now) {
    if (!lay || !layers) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const jolt = shake * 10, jx = (Math.random() - .5) * jolt * scale, jy = (Math.random() - .5) * jolt * scale;
    ctx.setTransform(scale, 0, 0, scale, jx, jy);
    // The far dark drifts a quarter as fast as the map, so the castle has depth.
    const spanX = lay.mapW - lay.width, spanY = lay.mapH - H;
    const fx0 = spanX > 0 ? camX / spanX * (layers.farW - lay.width) : 0, fy0 = spanY > 0 ? camY / spanY * (layers.farH - H) : 0;
    ctx.drawImage(layers.far, -fx0, -fy0, layers.far.width / layers.scale, layers.far.height / layers.scale);
    const sceneryTime = reducedMotion.matches ? 0 : now;
    drawBehind(ctx, lay, castle, sceneryTime, layers.art);
    ctx.setTransform(scale, 0, 0, scale, jx - camX * scale, jy - camY * scale);
    ctx.drawImage(layers.map, 0, 0, layers.map.width / layers.mapScale, layers.map.height / layers.mapScale);
    drawTorches(ctx, lay, sceneryTime, inView, layers);
    const P = lay.P, seen = room => inView(lay.spots[room.id], P * 2);
    // On the floor: gold seals on cleared platforms, a soft glow on the ones Leo can go to.
    const calm = started && !overlay && !anim;
    for (const room of tower.rooms) {
      if (!seen(room)) continue;
      if (cleared(room.id) && room.kind !== 'chest' && room.kind !== 'lock') clearedMark(ctx, lay, room.id);
      else if (calm && (canTake(room.id) || ((room.kind === 'vendor' || (room.kind === 'plate' && !opened.has(room.opens))) && canWalk(room.id)))) reachGlow(ctx, lay, room.id, now);
    }
    if (calm && aiming !== null) for (const room of tower.rooms) if (room.kind === 'monster' && seen(room) && canTake(room.id)) aimGlow(ctx, lay, room.id, now);
    if (calm && lighting) for (const room of tower.rooms) if (room.kind === 'monster' && frozen(room) && seen(room) && canTake(room.id)) aimGlow(ctx, lay, room.id, now, true);
    if (calm && hover !== null && hover !== leoNode && !cleared(hover)) highlight(ctx, lay, hover, now, canWalk(hover) || canTake(hover));
    if (nudge && now < nudge.until) highlight(ctx, lay, nudge.id, now, false);
    // Turning bridges lie on the floor under everyone, swinging round when they turn.
    for (const b of swings) {
      if (!inView(lay.spots[b.pivot], P * 3)) continue;
      const k = Math.min(1, (now - b.since) / 1.3);
      drawBridge(ctx, lay, {pivot:b.pivot, root:b.root, from:b.arms[k < 1 ? b.from : b.at][0], to:b.arms[b.at][0]}, k, now);
    }
    // Monsters, chests, the stall, Dot's tower room and Leo, back to front.
    const pose = leoPose(now), actors = [];
    for (const room of tower.rooms) {
      if (!seen(room)) continue;
      // A secret room's vines hide whatever is on it until they are mostly gone.
      const veil = vinesOver(room);
      if (veil !== null) {
        actors.push({y:lay.spots[room.id].y + 1, draw:() => drawVines(ctx, lay, room.id, reducedMotion.matches ? 0 : now, veil)});
        if (veil < .6) continue;
      }
      if (room.kind === 'empty') continue;
      // A chest the tide carried off floats up, drifts away and fades.
      if (washed.has(room.id)) {
        const drift = drifts.find(d => d.id === room.id), k = drift ? (now - drift.at) / 2.4 : 1;
        if (k < 1) {
          const e = ease(k), side = room.spot >= 0 ? 1 : -1;
          actors.push({y:occupantSpot(lay, room.id).y, draw:() => drawOccupant(ctx, lay, room, now, {dx:side * e * lay.P * .9 + Math.sin(now * 3) * lay.P * .04, dy:-e * lay.P * .55, alpha:1 - k, scale:1 - e * .2})});
        }
        continue;
      }
      if (room.kind === 'boss') {
        const open = cleared(room.id) ? 1 : anim?.type === 'free' && anim.to === room.id ? Math.min(1, anim.t / .6) : 0;
        actors.push({y:cellSpot(lay).y, draw:() => drawCell(ctx, lay, now, open, anim?.type === 'free' || cleared(room.id))});
      }
      // An opened chest stays, empty, and an opened number gate stays with its bars wound up.
      if (cleared(room.id) && room.kind !== 'chest' && room.kind !== 'lock') continue;
      const pieces = pieceViews(room), base = occupantSpot(lay, room.id);
      if (pieces) pieces.forEach(v => v && actors.push({y:base.y + v.dy, draw:() => drawOccupant(ctx, lay, room, now, {...v, quiet:reducedMotion.matches, mirror:pose.x > base.x + v.dx + lay.P * .3})}));
      else actors.push({y:base.y, draw:() => drawOccupant(ctx, lay, room, now, occupantOpts(room, pose, now))});
    }
    // Keep Leo's shadow and ring on the ground during a jump or knockback.
    const floor = pose.floor ?? pose.y;
    const shield = pose.move === 'guard' || shields > 0;
    const hero = {...pose, face:leoFace, rank, shield, glint, airborne:floor !== pose.y,
      time:heroTime, quiet:reducedMotion.matches};
    const skeleton = settle(rig(hero));
    actors.push({y:floor + .5, draw:() => {
      if (pose.ring > 0) drawRing(ctx, lay, pose.x, floor, hero.quiet ? 0 : heroTime, pose.ring);
      if (!drawHero(ctx, pose.x, pose.y, leoHeight(lay), hero, skeleton)) {
        drawLeo(ctx, lay, pose.x, pose.y, {...pose, face:leoFace});
      }
      drawWisp(ctx, lay, pose.x, pose.y, hero.quiet ? 0 : heroTime, leoFace);
    }});
    if (showPortrait) paintPortrait(hero, skeleton);
    actors.sort((a, b) => a.y - b.y).forEach(actor => actor.draw());
    lastPose = pose;
    // The library's water covers everything below its surface, but never the number badges.
    if (tower.tide) drawWater(ctx, lay, shownWater, sceneryTime, layers.art);
    // Number badges float above everyone. The shop's sign stays up; a chest's goes once it is opened.
    const size = badgeSize(lay), shown = [];
    for (const room of tower.rooms) {
      if (room.kind === 'empty' || room.kind === 'plate' || shut(room.id) || !seen(room) || (cleared(room.id) && room.kind !== 'vendor')) continue;
      if (anim && anim.to === room.id && ['defeat', 'collect', 'open', 'curse', 'unlock'].includes(anim.type)) continue;
      const pieces = pieceViews(room);
      if (pieces) {
        const p = occupantSpot(lay, room.id), reach = reachOf(lay, room);
        // The pieces' numbers sit in one tidy row above them, a slot per piece, so none covers another.
        const s = size * .7, label = String(anim.piece), w = badgeWidth(ctx, label, s), d = anim.d;
        const cx = p.x + Array.from({length:d}, (_, i) => pieceAt(anim, i).dx).reduce((a, b) => a + b, 0) / d;
        const top = Math.min(...pieces.filter(v => v?.badge).map(v => p.y + v.dy - reach * v.scale - 3));
        pieces.forEach((v, i) => {
          if (v?.badge) shown.push({room:{...room, label}, x:cx + (i - (d - 1) / 2) * (w + 4), y:Math.max(s * 1.15, top), s, w});
        });
        continue;
      }
      const label = shownLabel(room), p = occupantSpot(lay, room.id), s = room.kind === 'boss' ? size * 1.12 : size * (label.length > 6 ? .9 : 1);
      const y = Math.max(s * 1.15, p.y - reachOf(lay, room) - 3);
      shown.push({room:{...room, label}, kind:frozen(room) ? 'frozen' : badgeFor(room), x:p.x, y, s, w:badgeWidth(ctx, label, s)});
    }
    shown.forEach(b => badge(ctx, b.x, b.y, b.room.label, b.s, b.kind || badgeFor(b.room), 0, b.w));
    // Leo's badge steps aside if it would cover the badge of the monster he is facing.
    let lx = pose.x;
    const ly = Math.max(size * 1.15, pose.y - leoHeight(lay) - 3), lw = badgeWidth(ctx, String(Math.round(shownPower)), size);
    const foes = shown.filter(b => (anim && b.room.id === anim.to) || (b.room.id === leoNode));
    if (foes.length) {
      // A split monster has several badges: step past the whole row, on Leo's side of it.
      const mid = foes.reduce((sum, b) => sum + b.x, 0) / foes.length, side = Math.sign(lx - mid) || -leoFace;
      for (const foe of foes.sort((a, b) => side * (a.x - b.x))) {
        const gap = (foe.w + lw) / 2 + 4;
        if (Math.abs(foe.y - ly) < (foe.s + size) * .58 && Math.abs(lx - foe.x) < gap) lx = foe.x + side * gap;
      }
    }
    badge(ctx, lx, ly, String(Math.round(shownPower)), size, 'leo', pulse, lw);
    // Start each throw at the wrist, then follow an arc to the monster.
    if (pose.move === 'cast') {
      const m = occupantSpot(lay,anim.to), s = monsterSize(lay,tower.rooms[anim.to]);
      const y = m.y - s*(pose.tool==='torch' ? .55 : .5);
      drawFlight(ctx, hero, pose.x, pose.y, leoHeight(lay), anim.dur, m.x, y, lay.P*.6);
    }
    // The idol's curse drifts from the idol to Leo in three wisps.
    if (anim?.type === 'curse' && anim.t / anim.dur < .36) {
      const k = anim.t / anim.dur / .36, m = occupantSpot(lay, anim.to), s = monsterSize(lay, tower.rooms[anim.to]);
      const x0 = m.x, y0 = m.y - s * .7, x1 = pose.x, y1 = pose.y - leoHeight(lay) * .55;
      for (let i = 0; i < 3; i++) {
        const q = Math.max(0, Math.min(1, k * 1.25 - i * .12));
        drawCurse(ctx, lay, x0 + (x1 - x0) * q + Math.sin(q * 9 + i * 2) * lay.P * .07, y0 + (y1 - y0) * q - Math.sin(q * Math.PI) * lay.P * .35, now);
      }
    }
    drawEffects(ctx, fx, now);
    // Back to the view itself: drifting motes and a darker bottom edge.
    ctx.setTransform(scale, 0, 0, scale, jx, jy);
    drawAmbient(ctx, lay, castle, sceneryTime);
    drawVeil(ctx, lay, castle);
    const shift = 'translate('+(-camX * cssScale).toFixed(1)+'px,'+(-camY * cssScale).toFixed(1)+'px)';
    if (shift !== shownShift) {shownShift = shift; roomLayer.style.transform = shift;}
  }
  // The camera keeps Leo a little below the middle, so the way up shows. Buttons offer a look at the boss and a way back.
  function moveCamera(dt) {
    if (!lay) return;
    const leo = lastPose || centerSpot(lay, leoNode);
    if (!freeCam) aim(leo);
    const k = 1 - Math.exp(-dt * 2.6);
    camX += (camTX - camX) * k; camY += (camTY - camY) * k;
    if (Math.abs(camTX - camX) < .3) camX = camTX;
    if (Math.abs(camTY - camY) < .3) camY = camTY;
    const calm = started && !overlay, boss = lay.spots[lay.boss], P = lay.P;
    const bossHidden = boss.y - P * 1.2 < camY || boss.x < camX + P * .5 || boss.x > camX + lay.width - P * .5;
    const leoHidden = leo.y > camY + H - 20 || leo.y - P < camY || leo.x < camX + 10 || leo.x > camX + lay.width - 10;
    setHidden(peekUp, !(calm && bossHidden));
    setHidden(peekDown, !(calm && freeCam && leoHidden));
  }
  function setHidden(node, hidden) {if (node.hidden !== hidden) node.hidden = hidden;}
  function step(dt) {
    heroTime += dt;
    if (anim) reaction = null;
    if (reaction) {
      reaction.t += dt;
      if (reaction.t >= reaction.dur) reaction = null;
    }
    moveCamera(dt);
    if (!overlay) glint = Math.max(0, glint - dt * 1.35);
    if (anim) {
      anim.t += dt;
      if (!anim.struck && (anim.type === 'clash' || anim.type === 'shard') && anim.t >= anim.dur * contact) {
        anim.struck = true; strikeFx(anim);
      }
      if (!anim.struck && anim.type === 'hit' && anim.t >= anim.dur * shieldContact) {
        anim.struck = true; hitFx(anim, anim.blocked);
      }
      if (anim.type === 'split' && !anim.cracked && anim.t / anim.dur >= impact.crystal) {
        anim.cracked = true;
        sound.crack();
        const m = occupantSpot(lay, anim.to), s = monsterSize(lay, tower.rooms[anim.to]);
        burst(m.x, m.y - s * .5, ['#9ff7ee', '#ffffff', '#2fe0c8', '#d7b8ff'], 22);
      }
      if (anim.type === 'curse' && !anim.cracked && anim.t / anim.dur >= .36) {
        anim.cracked = true;
        const leo = landing(anim), m = occupantSpot(lay, anim.to);
        floatText('−'+tower.rooms[anim.to].value, leo.x, leo.y - leoHeight(lay) - lay.P * .45, '#d4ff7a');
        burst(leo.x, leo.y - leoHeight(lay) * .5, ['#d4ff7a', '#b6ff5a', '#c7a6ff'], 14, false);
        burst(m.x, m.y - lay.P * .3, ['#a3a184', '#8e8c72', '#5f913b', '#d4ff7a'], 16, false);
      }
      if (anim.type === 'melt') {
        const m = occupantSpot(lay, anim.to), s = monsterSize(lay, tower.rooms[anim.to]), k = anim.t / anim.dur;
        if (!anim.hit && k >= impact.torch) {
          anim.hit = true; sound.sizzle();
          burst(m.x, m.y - s * .6, ['#ffd36a', '#ff8a2e', '#fff1b0'], 12);
          burst(m.x, m.y - s * .5, ['#ffffff', '#e6f6ff', '#cfe9f7'], 18, false);
        }
        if (!anim.shown && k >= .62) {anim.shown = true; melted.add(anim.to);}
        // Meltwater drips off the shrinking block.
        if (anim.hit && k < .8 && !reducedMotion.matches && Math.random() < dt * 24) {
          fx.particles.push({x:m.x + (Math.random() - .5) * s * 1.1, y:m.y - Math.random() * s * .4, vx:0, vy:40, age:0, life:.45, size:2.5 + Math.random() * 2, color:'#9fdcff', star:false});
        }
      }
      if (anim.type === 'reveal') {
        const sp = lay.spots[anim.at], leaves = ['#5f913b', '#7fb04b', '#46762f', '#c9e07a'];
        if (!anim.rumbled && anim.t >= 1.25) {anim.rumbled = true; sound.rumble(); shake = reducedMotion.matches ? 0 : .5; burst(sp.x, sp.y - lay.P * .35, leaves, 24, false);}
        if (!anim.rustled && anim.t >= 1.95) {anim.rustled = true; burst(sp.x, sp.y - lay.P * .2, leaves, 18, false);}
      }
      if (anim.t >= anim.dur) finish(anim);
    }
    // A whoosh and a spray of ice crystals as Leo slides down a chute.
    if (anim?.type === 'walk' && lastPose?.slide) {
      if (!anim.whooshed) {anim.whooshed = true; sound.whoosh();}
      if (!reducedMotion.matches && Math.random() < dt * 40) {
        fx.particles.push({x:lastPose.x + (Math.random() - .5) * lay.P * .3, y:lastPose.y - Math.random() * lay.P * .05, vx:-leoFace * (40 + Math.random() * 60), vy:-60 - Math.random() * 80,
          age:0, life:.4 + Math.random() * .25, size:2 + Math.random() * 3, color:Math.random() < .5 ? '#ffffff' : '#bfe9ff', star:false});
      }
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
    // The water rises smoothly to its new level.
    if (shownWater !== water) shownWater = Math.abs(water - shownWater) < .005 ? water : shownWater + (water - shownWater) * Math.min(1, dt * 1.4);
    drifts = drifts.filter(d => performance.now() / 1000 - d.at < 2.6);
    for (const p of fx.particles) {p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt;}
    for (const s of fx.slashes) s.age += dt;
    for (const f of fx.texts) f.age += dt;
    fx.particles = fx.particles.filter(p => p.age < p.life);
    fx.slashes = fx.slashes.filter(s => s.age < s.life);
    fx.texts = fx.texts.filter(f => f.age < f.life);
  }
  function tick(ms) {
    if (disposed) return;
    const start = report && performance.now();
    // Turn-based, so a slow device can take big steps: animations keep their real length.
    const now = ms / 1000, dt = lastFrame ? Math.min(.25, now - lastFrame) : 0;
    lastFrame = now;
    if (!document.querySelector('dialog[open]') && !(overlay === 'exit')) step(dt);
    draw(now);
    report?.(ms, start);
    frameId = requestAnimationFrame(tick);
  }
  function resize() {
    showPortrait = portrait.clientWidth > 0;
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(2, Math.max(window.devicePixelRatio || 1, w < 1100 ? 1.5 : 1));
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    width = H * w / h; scale = canvas.height / H; cssScale = h / H;
    relayout();
    draw(performance.now() / 1000);
  }
  const observer = new ResizeObserver(resize);
  observer.observe(stage);
  Promise.all([preload(), loadHero()]).then(() => {
    if (!disposed) {syncPortrait(); draw(performance.now() / 1000);}
  });
  document.fonts?.load('italic 900 40px "Barlow Condensed"').then(() => {if (!disposed) draw(performance.now() / 1000);}).catch(() => {});
  showSound();
  buildTower(0);
  resize();
  changeOverlay('intro');
  frameId = requestAnimationFrame(tick);
  return {requestExit, destroy() {
    disposed = true; cancelAnimationFrame(frameId); observer.disconnect(); events.abort(); sound.close();
    dropBackdrop(layers);
  }};
}
