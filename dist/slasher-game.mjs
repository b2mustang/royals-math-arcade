import {feedback, stopNarration} from './narration.mjs';
import {FIELD_HEIGHT, LEVELS, ROUND_LENGTH, START_LIVES, BASE_POINTS, MAX_BONUS, createRound, update, slash, slashValue, currentQuestion, notify, timeLeft} from './slasher-engine.mjs';
import {paintStage, dropStage, drawField, TRAIL_LIFE} from './slasher-art.mjs';
import {frameMeter} from './painted-art.mjs';
import {cue, setGameSound} from './sound.mjs';

const CHECKPOINT = 'kh-royals-number-slasher-next-level-v1';
const SOUND_KEY = 'kh-royals-number-slasher-sound-v1';
const BEST_KEY = 'kh-royals-number-slasher-best-v1';
const TOP_SCORE = ROUND_LENGTH * (BASE_POINTS + MAX_BONUS);
const WIN_TITLES = ['Yard cleared!', 'Walls defended!', 'Throne room cleared!'];
const artwork = {
  pause:'<path d="M7 5h3v14H7zm7 0h3v14h-3z" fill="currentColor" stroke="none"/>',
  crown:'<path d="m3 7 5 4 4-7 4 7 5-4-3 11H6zm4 14h10"/>',
  sword:'<path d="M21 3l-1.2 4.6L10.5 17 7 13.5l9.4-9.3z"/><path d="m5 12 7 7M7.6 16.4 3.5 20.5"/>',
  clock:'<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.6 1.8M9.5 2.5h5M18.4 6.1l1.6-1.6"/>',
  sound:'<path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" stroke="none"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
  mute:'<path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" stroke="none"/><path d="m16.5 9.5 5 5m0-5-5 5"/>'
};
function icon(type, extra = '') {
  return '<svg viewBox="0 0 24 24" aria-hidden="true"'+extra+' fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">'+artwork[type]+'</svg>';
}
function savedLevel() {
  try {
    const n = Number(localStorage.getItem(CHECKPOINT));
    return Number.isInteger(n) && n >= 1 && n <= LEVELS.length ? n : 1;
  } catch {return 1;}
}
function rememberLevel(n) {
  try {localStorage.setItem(CHECKPOINT, String(n));} catch {}
}
// Best scores per level, only counted when the level is cleared.
function bestScores() {
  try {
    const saved = JSON.parse(localStorage.getItem(BEST_KEY)) || {};
    return Object.fromEntries(LEVELS.map((_, i) => {
      const n = saved[i + 1];
      return [i + 1, Number.isInteger(n) && n >= 0 && n <= TOP_SCORE ? n : 0];
    }));
  } catch {return {1:0, 2:0, 3:0};}
}
function rememberBest(level, score) {
  const best = bestScores();
  if (score <= best[level]) return false;
  best[level] = score;
  try {localStorage.setItem(BEST_KEY, JSON.stringify(best));} catch {}
  return true;
}

// Small synthesized sounds: a sword swish, a bright slice, a dull clang and short fanfares.
// Drawn sounds, with the arcade's recordings for swings, hits and wins once they are ready.
function createSound() {
  let on = true, audio = null, hiss = null;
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
  function noise(a, start, length, from, to, volume) {
    if (!hiss) {
      hiss = a.createBuffer(1, Math.ceil(a.sampleRate * .3), a.sampleRate);
      const data = hiss.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    const source = a.createBufferSource(), filter = a.createBiquadFilter(), gain = a.createGain();
    source.buffer = hiss;
    filter.type = 'bandpass'; filter.Q.value = 1.3;
    filter.frequency.setValueAtTime(from, start); filter.frequency.exponentialRampToValueAtTime(to, start + length);
    gain.gain.setValueAtTime(.0001, start); gain.gain.exponentialRampToValueAtTime(volume, start + .025);
    gain.gain.exponentialRampToValueAtTime(.0001, start + length);
    source.connect(filter).connect(gain).connect(a.destination);
    source.start(start); source.stop(start + length + .02);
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
    toggle() {
      on = !on;
      try {localStorage.setItem(SOUND_KEY, on ? 'on' : 'off');} catch {}
      if (on) context();
      setGameSound(on);
      return on;
    },
    unlock() {context();},
    swish() {if (!rec('sword-swing')) play((a, t) => noise(a, t, .16, 700, 3600, .13));},
    slice() {if (!rec('correct')) play((a, t) => {noise(a, t, .12, 2600, 6000, .16); tone(a, 880, t, .16, 'triangle', .1, 1320); tone(a, 1320, t + .07, .2, 'sine', .08, 1760);});},
    clang() {if (!rec('shield-block')) play((a, t) => {tone(a, 190, t, .26, 'square', .08, 120); tone(a, 133, t, .3, 'sawtooth', .05, 90);});},
    miss() {play((a, t) => tone(a, 330, t, .22, 'sine', .07, 247));},
    win() {if (!rec('victory')) play((a, t) => [523, 659, 784, 1047].forEach((f, i) => tone(a, f, t + i * .11, .28, 'triangle', .11)));},
    lose() {play((a, t) => [392, 330, 262].forEach((f, i) => tone(a, f, t + i * .16, .3, 'triangle', .09)));},
    close() {audio?.close?.().catch?.(() => {});}
  };
}

export function launchQuest(container, quest, {onComplete, onExit}) {
  let level = savedLevel(), s = createRound(level);
  let overlay = '', exitCallback = null, modeBeforeExit = '';
  let width = 960, scale = 1, layers = null, paintedFor = '';
  let lastFrame = 0, frameId = 0, strokeSerial = 0;
  let started = false, finished = false, disposed = false;
  let typed = '', typedLeft = 0, lastHud = '', shownLives = START_LIVES;
  let shownScore = 0, shownSeconds = '', newBest = false;
  let trail = [];
  const strokes = new Map();
  const sound = createSound();
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const events = new AbortController();
  const listen = {signal:events.signal};
  container.innerHTML = `
    <section class="ns" aria-labelledby="ns-title">
      <div class="ns-heading">
        <div><button type="button" class="ns-back" data-action="exit">Game library</button>
          <h1 id="ns-title">Number <span>Slasher</span></h1></div>
        <div class="ns-level"><span data-level></span><strong data-place></strong></div>
      </div>
      <div class="ns-cabinet">
        <div class="ns-hud">
          <div class="ns-formula"><img src="assets/leo-champion.jpg" alt="" width="54" height="54">
            <div><small data-prompt>Slash the answer</small><strong data-equation></strong></div></div>
          <div class="ns-score"><small>Score</small><strong data-score>0</strong></div>
          <div class="ns-meter"><div><small>Slashed</small><span data-count></span></div><div class="ns-slots" aria-hidden="true">${'<i></i>'.repeat(ROUND_LENGTH)}</div></div>
          <div class="ns-lives"><small>Crowns</small><div data-lives role="img">${icon('crown').repeat(START_LIVES)}</div></div>
          <div class="ns-tools">
            <button type="button" class="ns-tool" data-action="sound"></button>
            <button type="button" class="ns-tool" data-action="pause" aria-label="Pause game" title="Pause game (P)">${icon('pause')}</button>
          </div>
        </div>
        <div class="ns-stage"><div class="ns-clock" aria-hidden="true"><i></i><span>${icon('clock')}<b data-seconds></b></span></div>
          <canvas tabindex="0" aria-label="Number Slasher arena" aria-describedby="ns-key-guide ns-world">Play Number Slasher using a browser that supports canvas.</canvas>
          <div class="ns-typed" aria-hidden="true" hidden></div>
          <div class="ns-overlay" hidden><div class="ns-panel" role="group" aria-labelledby="ns-overlay-title"></div></div>
        </div>
        <div class="ns-comms"><span class="ns-comms-mark" aria-hidden="true">${icon('sword')}</span><p data-message role="status" aria-live="polite"></p></div>
      </div>
      <p id="ns-key-guide" class="ns-key-guide"><span>${icon('sword')} Swipe through the answer</span><span><kbd>0</kbd>–<kbd>9</kbd> then <kbd>Enter</kbd> Slash by typing</span><span><kbd>P</kbd> Pause</span></p>
      <p id="ns-world" class="ns-sr" aria-live="polite"></p>
    </section>`;
  const root = container.querySelector('.ns');
  const el = selector => root.querySelector(selector);
  const canvas = el('canvas'), ctx = canvas.getContext('2d');
  const report = frameMeter(canvas);
  const stage = el('.ns-stage'), cover = el('.ns-overlay'), panel = el('.ns-panel');
  const formula = el('.ns-formula'), equation = el('[data-equation]'), message = el('[data-message]');
  const lives = el('.ns-lives'), crowns = [...lives.querySelectorAll('svg')], slots = [...root.querySelectorAll('.ns-slots i')];
  const typedChip = el('.ns-typed'), world = el('#ns-world'), soundButton = el('[data-action="sound"]');
  const clock = el('.ns-clock'), clockFill = el('.ns-clock i'), seconds = el('[data-seconds]'), score = el('.ns-score');

  function showSound() {
    soundButton.innerHTML = icon(sound.on ? 'sound' : 'mute');
    soundButton.setAttribute('aria-label', sound.on ? 'Turn sound off' : 'Turn sound on');
    soundButton.title = sound.on ? 'Sound on' : 'Sound off';
    soundButton.setAttribute('aria-pressed', String(!sound.on));
  }
  function repaint() {
    const key = level+'|'+width.toFixed(1)+'|'+scale.toFixed(3);
    if (key === paintedFor) return;
    paintedFor = key;
    dropStage(layers);
    layers = paintStage(level, width, scale);
  }
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    width = FIELD_HEIGHT * w / h; scale = canvas.height / FIELD_HEIGHT;
    s.width = width;
    repaint();
    draw(performance.now() / 1000);
  }
  function equationHtml(q, solved) {
    return q.parts.map(p => p === null
      ? (solved ? '<span class="ns-answer">'+q.answer+'</span>' : '<span class="ns-blank">?</span>')
      : '<span>'+p+'</span>').join(' ');
  }
  function defaultMessage() {
    if (!started) return 'Pick a level, then press Start slashing.';
    return 'Swipe through the medallion that solves the equation. Faster slashes score more.';
  }
  // The clock bar drains every frame; colors step from gold to orange to red as time runs low.
  function syncClock() {
    const limit = s.cfg.time, left = timeLeft(s), part = left / limit;
    clockFill.style.transform = 'scaleX('+part.toFixed(4)+')';
    const text = String(Math.ceil(left - 1e-6));
    if (text !== shownSeconds) {
      shownSeconds = text;
      seconds.textContent = text;
      clock.classList.toggle('ns-hurry', part > 0 && part <= .5 && part > .25);
      clock.classList.toggle('ns-late', part > 0 && part <= .25);
      clock.classList.toggle('ns-out', part <= 0);
    }
  }
  function syncHud() {
    const solving = s.index > 0 && (s.solvedTime > 0 || s.index >= ROUND_LENGTH);
    const text = s.messageTime > 0 ? s.message : defaultMessage();
    const key = [level, s.index, solving, s.lives, s.results.join(), s.score, text, overlay, typed, started].join('|');
    if (key === lastHud) return;
    lastHud = key;
    el('[data-level]').textContent = 'Level '+level+' of '+LEVELS.length;
    el('[data-place]').textContent = LEVELS[level - 1].name;
    const q = solving ? s.questions[s.index - 1] : currentQuestion(s);
    equation.innerHTML = equationHtml(q, solving);
    el('[data-prompt]').textContent = solving ? 'Solved!' : 'Slash the answer';
    formula.classList.toggle('ns-solved', solving);
    el('[data-count]').textContent = s.solved+' / '+ROUND_LENGTH;
    el('[data-score]').textContent = s.score;
    if (s.score > shownScore) {score.classList.remove('ns-bump'); void score.offsetWidth; score.classList.add('ns-bump');}
    shownScore = s.score;
    slots.forEach((slot, i) => slot.className = s.results[i] || '');
    crowns.forEach((crown, i) => crown.classList.toggle('lost', i >= s.lives));
    el('[data-lives]').setAttribute('aria-label', s.lives+' of '+START_LIVES+' crowns left');
    if (s.lives < shownLives) {lives.classList.remove('ns-hit'); void lives.offsetWidth; lives.classList.add('ns-hit');}
    shownLives = s.lives;
    message.textContent = text;
    el('.ns-comms').classList.toggle('ns-correction', s.messageTime > 0 && ['wrong','miss'].includes(s.tone));
    el('.ns-comms').classList.toggle('ns-praise', s.messageTime > 0 && s.tone === 'correct');
    typedChip.hidden = !typed;
    typedChip.textContent = typed ? typed+' · Enter to slash' : '';
    el('[data-action="pause"]').disabled = Boolean(overlay) || !started;
  }
  function picker() {
    const best = bestScores();
    return '<div class="ns-picker" role="group" aria-label="Choose a level">'+LEVELS.map((item, i) =>
      '<button type="button" data-pick="'+(i + 1)+'" aria-pressed="'+(level === i + 1)+'"><small>Level '+(i + 1)+'</small><b>'+item.name+'</b><span>'+item.skill+'</span>'+
      (best[i + 1] ? '<em>Best '+best[i + 1]+'</em>' : '')+'</button>').join('')+'</div>';
  }
  function scoreCard() {
    const best = bestScores()[level], fastest = s.times.length ? Math.min(...s.times) : 0;
    const tag = s.outcome === 'won' && newBest ? '<em>New best!</em>' : best ? '<span>Best '+best+'</span>' : '';
    return '<div class="ns-final"><small>Score</small><b>'+s.score+'</b>'+tag+'</div>'+
      (s.times.length ? '<p class="ns-fastest">'+icon('clock')+' Fastest slash '+fastest.toFixed(1)+' seconds</p>' : '');
  }
  function changeOverlay(mode, focusSelector) {
    if (mode === 'exit' || mode === 'pause' || !mode) stopNarration();
    if (mode === 'lost') feedback('retry');
    strokes.clear();
    overlay = mode;
    cover.hidden = !mode;
    if (!mode) {
      panel.replaceChildren();
      canvas.focus({preventScroll:true});
      lastFrame = 0;
      syncHud();
      return;
    }
    let title, detail, actions, symbol = 'pause', extra = '';
    if (mode === 'intro') {
      symbol = 'sword';
      title = 'Ready, slasher?';
      detail = 'Swipe across the flying number that solves each equation. The faster you slash, the more points you score. A wrong number costs a crown.';
      extra = picker();
      actions = '<button class="button gold" data-action="start">'+icon('sword')+' Start slashing</button>';
    } else if (mode === 'pause') {
      title = 'Game paused';
      detail = 'Your equation, crowns and slashes are saved for this run.';
      actions = '<button class="button gold" data-action="resume">Resume game</button>';
    } else if (mode === 'exit') {
      title = 'Leave this level?';
      detail = 'Leaving restarts this level the next time you play.';
      actions = '<button class="button gold" data-action="stay">Keep playing</button><button class="ns-secondary" data-action="leave">Leave level</button>';
    } else if (mode === 'won') {
      symbol = 'crown';
      title = WIN_TITLES[level - 1];
      detail = s.clean+' of '+ROUND_LENGTH+' slashed on the first try · '+s.clean * 10+' XP';
      extra = scoreCard();
      const next = level === LEVELS.length ? 'Play again' : 'Enter '+LEVELS[level].name;
      actions = '<button class="button gold" data-action="advance">'+next+'</button><button class="ns-secondary" data-action="exit">Game library</button>';
    } else {
      symbol = 'crown';
      title = 'Out of crowns!';
      detail = 'You solved '+s.solved+' of '+ROUND_LENGTH+'. Read each equation before you swing, then try again.';
      extra = scoreCard();
      actions = '<button class="button gold" data-action="retry">Try again</button><button class="ns-secondary" data-action="exit">Game library</button>';
    }
    const body = mode === 'won' || mode === 'lost' ? extra+'<p>'+detail+'</p>' : '<p>'+detail+'</p>'+extra;
    panel.innerHTML = '<span class="ns-panel-icon">'+icon(symbol)+'</span><h2 id="ns-overlay-title">'+title+'</h2>'+body+'<div class="ns-panel-actions">'+actions+'</div>';
    panel.querySelector(focusSelector || '.ns-panel-actions button').focus({preventScroll:true});
    syncHud();
  }
  function newRound(next = level) {
    level = next;
    s = createRound(level);
    s.width = width;
    finished = false; typed = ''; trail = []; lastHud = ''; shownLives = START_LIVES;
    shownScore = 0; newBest = false;
    repaint();
  }
  function requestExit(callback = onExit) {
    if (finished || !started) {callback(); return;}
    if (overlay === 'exit') return;
    modeBeforeExit = overlay;
    exitCallback = callback;
    changeOverlay('exit');
  }
  root.addEventListener('click', event => {
    const choice = event.target.closest('[data-pick]');
    if (choice) {
      const n = Number(choice.dataset.pick);
      if (n !== level) {newRound(n); rememberLevel(n);}
      changeOverlay('intro', '[data-pick="'+n+'"]');
      return;
    }
    switch (event.target.closest('[data-action]')?.dataset.action) {
      case 'exit': requestExit(); break;
      case 'start': started = true; sound.unlock(); changeOverlay(''); break;
      case 'pause': if (started && !finished) changeOverlay('pause'); break;
      case 'resume': changeOverlay(''); break;
      case 'stay': exitCallback = null; changeOverlay(modeBeforeExit); break;
      case 'leave': {const leave = exitCallback; exitCallback = null; leave?.(); break;}
      case 'sound': sound.toggle(); showSound(); if (!overlay) canvas.focus({preventScroll:true}); break;
      case 'advance': newRound(level === LEVELS.length ? 1 : level + 1); started = false; changeOverlay('intro'); break;
      case 'retry': newRound(level); started = true; changeOverlay(''); break;
    }
  }, listen);

  function fieldPoint(event) {
    const box = canvas.getBoundingClientRect();
    return {x:(event.clientX - box.left) * width / box.width, y:(event.clientY - box.top) * FIELD_HEIGHT / box.height};
  }
  canvas.addEventListener('pointerdown', event => {
    if (overlay || !started || event.button > 0) return;
    event.preventDefault();
    canvas.focus({preventScroll:true});
    try {canvas.setPointerCapture(event.pointerId);} catch {}
    const p = fieldPoint(event), id = ++strokeSerial;
    strokes.set(event.pointerId, {...p, t:event.timeStamp, id, stroke:{penalized:false}, swished:-1e9});
    trail.push({...p, t:performance.now() / 1000, id});
  }, listen);
  canvas.addEventListener('pointermove', event => {
    const active = strokes.get(event.pointerId);
    if (!active || overlay) return;
    const samples = event.getCoalescedEvents?.() || [];
    for (const sample of samples.length ? samples : [event]) {
      const p = fieldPoint(sample), t = sample.timeStamp || event.timeStamp;
      slash(s, active.x, active.y, p.x, p.y, active.stroke);
      const speed = Math.hypot(p.x - active.x, p.y - active.y) / Math.max(1, t - active.t) * 1000;
      if (speed > 900 && t - active.swished > 240) {active.swished = t; sound.swish();}
      active.x = p.x; active.y = p.y; active.t = t;
      trail.push({...p, t:performance.now() / 1000, id:active.id});
    }
  }, listen);
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(type, event => strokes.delete(event.pointerId), listen);

  function typedSlash() {
    const value = Number(typed);
    typed = '';
    const spot = slashValue(s, value);
    if (!spot) {notify(s, 'No '+value+' in the air right now. Watch the next toss.', 'miss', 2.2); return;}
    const id = ++strokeSerial, now = performance.now() / 1000;
    for (let k = 0; k <= 6; k++) trail.push({x:spot.x - spot.r * 1.7 + k * spot.r * .57, y:spot.y + spot.r * .7 - k * spot.r * .23, t:now - (6 - k) * .012, id});
    sound.swish();
  }
  function keyDown(event) {
    if (event.altKey || event.metaKey || event.ctrlKey || document.querySelector('dialog[open]')) return;
    if (event.code === 'Escape' || event.code === 'KeyP') {
      if (!event.repeat && started && !finished && (!overlay || overlay === 'pause')) {
        event.preventDefault(); changeOverlay(overlay ? '' : 'pause');
      }
      return;
    }
    const focus = document.activeElement;
    if (overlay || !started || !(root.contains(focus) || focus === document.body)) return;
    if (/^\d$/.test(event.key)) {event.preventDefault(); typed = (typed + event.key).slice(-3); typedLeft = 3; return;}
    if (event.key === 'Backspace' && typed) {event.preventDefault(); typed = typed.slice(0, -1); typedLeft = 3; return;}
    if ((event.key === 'Enter' || event.key === ' ') && typed && !event.target.closest?.('button')) {
      event.preventDefault(); typedSlash();
    }
  }
  window.addEventListener('keydown', keyDown, listen);
  function onBlur() {strokes.clear(); if (started && !finished && !overlay) changeOverlay('pause');}
  window.addEventListener('blur', onBlur, listen);
  document.addEventListener('visibilitychange', () => {if (document.hidden) onBlur();}, listen);
  document.querySelector('#help')?.addEventListener('close', () => {if (!overlay) canvas.focus({preventScroll:true});}, listen);

  function handleEvents() {
    for (const e of s.events.splice(0)) {
      if (e.type === 'volley') world.textContent = 'Numbers in the air: '+e.values.join(', ')+'.';
      else if (e.type === 'correct') sound.slice();
      else if (e.type === 'miss') sound.miss();
      else if (e.type === 'wrong') {
        sound.clang();
        try {navigator.vibrate?.(60);} catch {}
      }
    }
    if (s.outcome && s.outcomeDelay <= 0 && !finished) {
      finished = true;
      if (s.outcome === 'won') {
        rememberLevel(level === LEVELS.length ? 1 : level + 1);
        newBest = rememberBest(level, s.score);
        onComplete(s.clean);
        sound.win();
      } else sound.lose();
      changeOverlay(s.outcome);
    }
  }
  function draw(now) {
    trail = trail.filter(p => now - p.t < TRAIL_LIFE);
    const jolt = reducedMotion.matches ? 0 : s.shake * 32;
    drawField(ctx, s, {scale, layers, trail, now, quiet:reducedMotion.matches, shake:{x:(Math.random() - .5) * jolt, y:(Math.random() - .5) * jolt}});
  }
  function tick(ms) {
    if (disposed) return;
    const start = report && performance.now();
    const now = ms / 1000, dt = lastFrame ? Math.min(.05, now - lastFrame) : 0;
    lastFrame = now;
    if (!overlay && started && !document.hidden && !document.querySelector('dialog[open]')) {
      update(s, dt, width);
      handleEvents();
    }
    if (typed && (typedLeft -= dt) <= 0) typed = '';
    syncHud();
    syncClock();
    draw(now);
    report?.(ms, start);
    frameId = requestAnimationFrame(tick);
  }
  const observer = new ResizeObserver(resize);
  observer.observe(stage);
  document.fonts?.load('italic 900 40px "Barlow Condensed"').then(() => {if (!disposed) draw(performance.now() / 1000);}).catch(() => {});
  showSound();
  resize();
  changeOverlay('intro');
  frameId = requestAnimationFrame(tick);
  return {requestExit, destroy() {
    disposed = true; cancelAnimationFrame(frameId); observer.disconnect(); events.abort(); sound.close();
    dropStage(layers);
  }};
}
