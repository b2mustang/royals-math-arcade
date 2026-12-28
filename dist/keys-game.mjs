import {KEY_ROWS, SPECIAL_KEYS, KEYBOARD_WIDTH, keyFor, fingerName, createLine, nextChar, press, createTally, startLine, record,
  accuracy, wordsPerMinute, starsFor, arcadeScore} from './keys-engine.mjs';
import {CHAPTERS, typeFor} from './keys-story.mjs';
import {createScene, beginBeat, playFilm, setProgress, keyEffects, finishBeat, showTitle, updateScene, drawScene, clipTimeLeft} from './keys-scene.mjs';
import {createArtStore} from './keys-art.mjs';
import {cue, setGameSound, speaking} from './sound.mjs';

const RECORDS_KEY = 'kh-royals-keys-records-v1';
const SETTINGS_KEY = 'kh-royals-keys-settings-v1';
const SOUND_KEY = 'kh-royals-keys-sound-v1';
const TITLE_TIME = 3;
const LEVELS = {
  page:{name:'Page', grades:'Grades 2–3', detail:'Shorter lines. The story is read aloud.'},
  knight:{name:'Knight', grades:'Grades 4–5', detail:'Longer lines and extra practice.'}
};
const artwork = {
  pause:'<path d="M7 5h3v14H7zm7 0h3v14h-3z" fill="currentColor" stroke="none"/>',
  sound:'<path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" stroke="none"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
  mute:'<path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" stroke="none"/><path d="m16.5 9.5 5 5m0-5-5 5"/>',
  voice:'<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12.5h5"/>',
  voiceOff:'<path d="M4 5h16v11H9l-5 4z"/><path d="m3 3 18 18"/>',
  replay:'<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4.5h4.5"/>',
  keys:'<rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M6 10h.01M9.5 10h.01M13 10h.01M16.5 10h.01M7.5 14h9"/>',
  star:'<path d="m12 2.5 2.9 6 6.6.8-4.9 4.6 1.3 6.6L12 17.2l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8Z"/>',
  lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  crown:'<path d="m3 7 5 4 4-7 4 7 5-4-3 11H6zm4 14h10"/>'
};
function icon(type, extra = '') {
  return '<svg viewBox="0 0 24 24" aria-hidden="true"' + extra + ' fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + artwork[type] + '</svg>';
}
function escapeHtml(text) {
  return text.replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'})[c]);
}
function readJson(key) {
  try {return JSON.parse(localStorage.getItem(key)) || {};} catch {return {};}
}
function writeJson(key, value) {
  try {localStorage.setItem(key, JSON.stringify(value));} catch {}
}
function records() {
  const saved = readJson(RECORDS_KEY), out = {};
  for (const c of CHAPTERS) {
    const r = saved[c.id];
    if (r && [1, 2, 3].includes(r.stars) && r.accuracy >= 0 && r.accuracy <= 1) out[c.id] = {stars:r.stars, accuracy:r.accuracy, wpm:Number.isFinite(r.wpm) ? r.wpm : null};
  }
  return out;
}

// Soft synthesized sounds for typing and story moments.
// Drawn sounds; a finished line, a story fanfare and an earned chapter use the arcade's recordings once they are ready.
const RECORDED = {chime:'correct', fanfare:'floor-clear', unlock:'key-turn'};
function createSound() {
  let on = true, audio = null, hiss = null;
  try {on = localStorage.getItem(SOUND_KEY) !== 'off';} catch {}
  setGameSound(on);
  function context() {
    if (!on) return null;
    try {
      audio ??= new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
    } catch {return null;}
    return audio;
  }
  function tone(a, freq, start, length, type = 'triangle', volume = .1, slide = freq) {
    const osc = a.createOscillator(), gain = a.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start); osc.frequency.exponentialRampToValueAtTime(slide, start + length);
    gain.gain.setValueAtTime(.0001, start); gain.gain.exponentialRampToValueAtTime(volume, start + .012);
    gain.gain.exponentialRampToValueAtTime(.0001, start + length);
    osc.connect(gain).connect(a.destination);
    osc.start(start); osc.stop(start + length + .02);
  }
  function noise(a, start, length, freq, volume, type = 'lowpass') {
    if (!hiss) {
      hiss = a.createBuffer(1, Math.ceil(a.sampleRate * 2), a.sampleRate);
      const data = hiss.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    const source = a.createBufferSource(), filter = a.createBiquadFilter(), gain = a.createGain();
    source.buffer = hiss; filter.type = type; filter.frequency.value = freq;
    gain.gain.setValueAtTime(.0001, start); gain.gain.exponentialRampToValueAtTime(volume, start + .04);
    gain.gain.exponentialRampToValueAtTime(.0001, start + length);
    source.connect(filter).connect(gain).connect(a.destination);
    source.start(start); source.stop(start + length + .05);
  }
  const play = draw => {const a = context(); if (a) draw(a, a.currentTime);};
  const sounds = {
    tick:(a, t) => tone(a, 1250 + Math.random() * 150, t, .045, 'triangle', .035),
    wrong:(a, t) => tone(a, 180, t, .16, 'sine', .07, 120),
    chime:(a, t) => {tone(a, 880, t, .18, 'triangle', .07); tone(a, 1320, t + .08, .26, 'sine', .06);},
    pop:(a, t) => {noise(a, t, .18, 2400, .05, 'bandpass'); tone(a, 520, t, .16, 'triangle', .06, 1040);},
    fanfare:(a, t) => [523, 659, 784, 1047].forEach((f, i) => tone(a, f, t + i * .11, .3, 'triangle', .08)),
    trumpet:(a, t) => [392, 523, 659, 784].forEach((f, i) => {tone(a, f, t + i * .14, .22, 'sawtooth', .035); tone(a, f / 2, t + i * .14, .22, 'square', .02);}),
    thunder:(a, t) => {noise(a, t, 1.6, 300, .32); noise(a, t + .1, 1.2, 120, .25);},
    rumble:(a, t) => noise(a, t, 1.2, 160, .09),
    star:(a, t) => tone(a, 1175, t, .3, 'sine', .07, 1568)
  };
  return {
    get on() {return on;},
    toggle() {on = !on; try {localStorage.setItem(SOUND_KEY, on ? 'on' : 'off');} catch {} if (on) context(); setGameSound(on); return on;},
    unlock() {context();},
    play(name) {if (on && RECORDED[name] && cue(RECORDED[name])) return; if (sounds[name]) play(sounds[name]);},
    close() {audio?.close?.().catch?.(() => {});}
  };
}

// Reads narration aloud with the browser's built-in voice.
function createVoice() {
  const synth = window.speechSynthesis;
  let voice = null;
  function pick() {
    const voices = synth?.getVoices?.() || [];
    const english = voices.filter(v => /^en(-|_|$)/i.test(v.lang));
    voice = english.find(v => /samantha|google us english|aria|jenny/i.test(v.name)) || english.find(v => /en-US/i.test(v.lang) && v.localService) || english[0] || null;
  }
  pick();
  synth?.addEventListener?.('voiceschanged', pick);
  return {
    supported:Boolean(synth && window.SpeechSynthesisUtterance),
    speak(text) {
      if (!synth) return;
      synth.cancel();
      const line = new SpeechSynthesisUtterance(text.replace(/[“”]/g, '"'));
      if (voice) line.voice = voice;
      line.rate = .95; line.pitch = 1.05;
      // The music dips while the line is read.
      line.onstart = () => speaking(true);
      line.onend = line.onerror = () => speaking(false);
      synth.speak(line);
    },
    stop() {synth?.cancel(); speaking(false);},
    close() {synth?.cancel(); speaking(false); synth?.removeEventListener?.('voiceschanged', pick);}
  };
}

export function launchQuest(container, quest, {onComplete, onExit}) {
  const settings = readJson(SETTINGS_KEY);
  let level = settings.level === 'knight' ? 'knight' : 'page';
  let voiceOn = typeof settings.voice === 'boolean' ? settings.voice : level === 'page';
  let chapter = CHAPTERS[0];
  let mode = 'intro', overlay = '', modeBeforeOverlay = '', exitCallback = null;
  let scene = createScene(), beatIndex = 0, filmAt = 0, line = null, tally = createTally();
  let timer = 0, lastFrame = 0, frameId = 0, disposed = false, finished = false, lastResult = null;
  let width = 960, height = 400;
  const art = createArtStore();
  const sound = createSound();
  const voice = createVoice();
  const labels = new URLSearchParams(location.search).has('art-labels');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const events = new AbortController();
  const listen = {signal:events.signal};
  container.innerHTML = `
    <section class="kk" aria-labelledby="kk-title">
      <div class="kk-heading">
        <div><button type="button" class="kk-back" data-action="exit">Game library</button>
          <h1 id="kk-title">Keys of the <span>Kingdom</span></h1></div>
        <div class="kk-chapter"><span data-chapter-number></span><strong data-chapter-title></strong></div>
      </div>
      <div class="kk-cabinet">
        <div class="kk-stage" tabindex="-1">
          <canvas aria-hidden="true"></canvas>
          <div class="kk-progress" aria-hidden="true"><i></i></div>
          <div class="kk-tools">
            <button type="button" class="kk-tool" data-action="voice"></button>
            <button type="button" class="kk-tool" data-action="sound"></button>
            <button type="button" class="kk-tool" data-action="pause" aria-label="Pause (Esc)" title="Pause (Esc)">${icon('pause')}</button>
          </div>
        </div>
        <div class="kk-console">
          <div class="kk-story">
            <div class="kk-say-row"><p class="kk-say" data-say></p>
              <button type="button" class="kk-replay" data-action="replay" aria-label="Read this part again" title="Read again">${icon('replay')}</button></div>
            <div class="kk-prompt" data-prompt aria-hidden="true"></div>
          </div>
          <div class="kk-keys">
            <p class="kk-finger" data-finger aria-hidden="true"></p>
            <div class="kk-board" data-board aria-hidden="true"></div>
          </div>
        </div>
        <p class="kk-sr" data-live aria-live="polite"></p>
        <div class="kk-overlay" hidden><div class="kk-panel" role="group" aria-labelledby="kk-overlay-title"></div></div>
      </div>
      <p class="kk-key-guide">${icon('keys')} Type the glowing key. Mistakes never end the story, so take your time. <span><kbd>Esc</kbd> Pause</span></p>
    </section>`;
  const root = container.querySelector('.kk');
  const el = selector => root.querySelector(selector);
  const canvas = el('canvas'), ctx = canvas.getContext('2d'), stage = el('.kk-stage');
  const cover = el('.kk-overlay'), panel = el('.kk-panel'), say = el('[data-say]'), prompt = el('[data-prompt]');
  const board = el('[data-board]'), finger = el('[data-finger]'), live = el('[data-live]'), bar = el('.kk-progress i');
  const voiceButton = el('[data-action="voice"]'), soundButton = el('[data-action="sound"]'), replay = el('[data-action="replay"]');
  replay.hidden = !voice.supported;
  voiceButton.hidden = !voice.supported;

  function saveSettings() {writeJson(SETTINGS_KEY, {level, voice:voiceOn});}
  function showTools() {
    soundButton.innerHTML = icon(sound.on ? 'sound' : 'mute');
    soundButton.setAttribute('aria-label', sound.on ? 'Turn sound off' : 'Turn sound on');
    soundButton.title = sound.on ? 'Sound on' : 'Sound off';
    voiceButton.innerHTML = icon(voiceOn ? 'voice' : 'voiceOff');
    voiceButton.setAttribute('aria-label', voiceOn ? 'Stop reading the story aloud' : 'Read the story aloud');
    voiceButton.title = voiceOn ? 'Read aloud on' : 'Read aloud off';
    voiceButton.setAttribute('aria-pressed', String(voiceOn));
  }
  function showChapter() {
    el('[data-chapter-number]').textContent = 'Chapter ' + chapter.id;
    el('[data-chapter-title]').textContent = chapter.title;
  }

  // ---------- Keyboard guide ----------
  function buildBoard() {
    const unlocked = new Set(chapter.keys);
    const numbers = [...chapter.keys].some(k => /\d/.test(k));
    const top = numbers ? 0 : 1;
    const cap = (id, label, x, y, w, fingerId, open) =>
      '<span class="kk-key f-' + fingerId + (open ? '' : ' locked') + (id === 'f' || id === 'j' ? ' bump' : '') + '" data-key="' + escapeHtml(id) + '" style="--x:' + x + ';--y:' + y + ';--w:' + w + '">' + escapeHtml(label) + '</span>';
    let html = '';
    for (const row of KEY_ROWS) {
      if (row.row < top) continue;
      [...row.keys].forEach((k, i) => {html += cap(k, k.toUpperCase(), row.x + i, row.row - top, 1, keyFor(k).finger, unlocked.has(k));});
    }
    for (const s of SPECIAL_KEYS) html += cap(s.id, s.label, s.x, s.row - top, s.w, s.finger, s.id === ' ' ? unlocked.has(' ') : Boolean(chapter.shift));
    board.style.setProperty('--rows', String(5 - top));
    board.style.setProperty('--cols', String(KEYBOARD_WIDTH));
    board.innerHTML = html;
  }
  function markKeys() {
    board.querySelectorAll('.next').forEach(k => k.classList.remove('next'));
    const want = line && mode === 'typing' ? nextChar(line) : '';
    const k = want ? keyFor(want) : null;
    if (!k) {finger.innerHTML = '&nbsp;'; return;}
    board.querySelector('[data-key="' + CSS.escape(k.key) + '"]')?.classList.add('next');
    if (k.shift) board.querySelector('[data-key="' + k.shift + '"]')?.classList.add('next');
    const label = want === ' ' ? 'Space bar' : want.toUpperCase() === want.toLowerCase() ? want : want.toUpperCase();
    finger.innerHTML = '<i class="f-' + k.finger + '"></i><b>' + escapeHtml(label) + '</b> ' + fingerName(want) + (k.shift ? ' + shift' : '');
  }
  function flashWrong(key) {
    const k = keyFor(key) || keyFor(key.toLowerCase());
    const cap = k && board.querySelector('[data-key="' + CSS.escape(k.key) + '"]');
    if (!cap) return;
    cap.classList.remove('oops'); void cap.offsetWidth; cap.classList.add('oops');
  }

  // ---------- Story text ----------
  function showPrompt() {
    if (mode === 'film') {prompt.innerHTML = '<span class="kk-continue">Press <b>space</b> to skip</span>'; return;}
    if (!line) {prompt.innerHTML = ''; return;}
    const text = line.text;
    if (text === ' ') {
      prompt.innerHTML = '<span class="kk-continue' + (line.done ? ' kk-done' : '') + '">Press <b>space</b> to go on</span>';
      return;
    }
    let html = '<span class="kk-word">';
    [...text].forEach((c, i) => {
      const state = i < line.pos ? (line.missed.has(i) ? 'typed fixed' : 'typed') : i === line.pos && !line.done ? 'now' : 'todo';
      if (c === ' ') html += '</span><span class="kk-gap ' + state + '"></span><span class="kk-word">';
      else html += '<span class="kk-char ' + state + '">' + escapeHtml(c) + '</span>';
    });
    prompt.innerHTML = html + '</span>' + (line.done ? '<span class="kk-check">' + icon('star') + '</span>' : '');
    prompt.classList.toggle('kk-long', text.length > 18);
  }
  function showProgress() {
    const total = chapter.beats?.length || 1;
    const done = beatIndex + (line?.done ? 1 : 0);
    bar.style.transform = 'scaleX(' + (done / total).toFixed(3) + ')';
  }
  function narrate(beat) {
    say.textContent = beat.say;
    const text = typeFor(beat, level);
    live.textContent = beat.say + ' ' + (text === ' ' ? 'Press the space bar to go on.' : 'Type: ' + text.split('').map(c => c === ' ' ? 'space' : c === ';' ? 'semicolon' : c).join(' '));
    if (voiceOn) voice.speak(beat.say);
  }

  // ---------- Flow ----------
  function startChapter() {
    finished = false; lastResult = null;
    scene = createScene();
    tally = createTally();
    beatIndex = 0; filmAt = 0;
    art.load(chapter.art);
    wantClips(0);
    buildBoard();
    showChapter();
    beginBeat(scene, chapter.beats[0]);
    // The title shows over the opening film's first picture, when the chapter has a film.
    if (chapter.film?.length) playFilm(scene, chapter.film[0]);
    line = createLine(typeFor(chapter.beats[0], level), {strict:Boolean(chapter.shift)});
    say.textContent = '';
    prompt.innerHTML = '';
    showTitle(scene, 'Chapter ' + chapter.id, chapter.title);
    mode = 'title'; timer = reducedMotion.matches ? 1.2 : TITLE_TIME;
    showProgress();
    markKeys();
  }
  // Story clips load a few beats ahead; clips already played are freed. Until the opening
  // film is over, its clips come right after the first beat's (the menu shows that one).
  function wantClips(from) {
    const beats = chapter.beats.slice(from, from + 4).map(b => b.clip).filter(Boolean);
    const film = from === 0 ? (chapter.film || []).slice(filmAt) : [];
    art.keepClips([...beats.slice(0, 1), ...film, ...beats.slice(1)]);
  }
  // The opening film: each clip plays through once it has loaded. Space skips the rest,
  // and a clip that fails to load ends the film.
  function startFilm() {
    mode = 'film';
    live.textContent = 'The story begins. Press the space bar to skip.';
    showPrompt();
  }
  function runFilm() {
    const c = scene.clip, rec = c && art.clip(c.name);
    if (!c || rec?.failed) {endFilm(); return;}
    if (rec?.ready) c.target = 1;
    if (c.pos < 1) return;
    if (++filmAt < chapter.film.length) {playFilm(scene, chapter.film[filmAt]); wantClips(0);}
    else if (chapter.id === 1 && !reducedMotion.matches) {
      // Bridge the last surviving film into the live classroom cast. Space still skips.
      beginBeat(scene, chapter.beats[0]);
      scene.cam.x = 500;
      scene.cam.zoom = 1.36;
      scene.goal.x = 720;
      scene.goal.zoom = 1;
      mode = 'arrival'; timer = 1.25;
      wantClips(0);
    } else endFilm();
  }
  function endFilm() {
    filmAt = chapter.film?.length || 0;
    beginBeat(scene, chapter.beats[0]);
    startBeat(0);
  }
  function startBeat(index) {
    beatIndex = index;
    const beat = chapter.beats[index];
    wantClips(index);
    if (index > 0) beginBeat(scene, beat);
    line = createLine(typeFor(beat, level), {strict:Boolean(chapter.shift)});
    startLine(tally);
    mode = 'typing';
    narrate(beat);
    showPrompt();
    showProgress();
    markKeys();
  }
  function completeBeat() {
    const beat = chapter.beats[beatIndex];
    finishBeat(scene, reducedMotion.matches);
    sound.play('chime');
    // A beat with a clip waits for the clip to finish playing.
    mode = 'hold'; timer = Math.max(beat.hold ?? 1, clipTimeLeft(scene) + .25);
    showPrompt();
    showProgress();
    markKeys();
  }
  function nextBeat() {
    if (beatIndex + 1 < chapter.beats.length) startBeat(beatIndex + 1);
    else endChapter();
  }
  function endChapter() {
    mode = 'done';
    finished = true;
    voice.stop();
    const acc = accuracy(tally), wpm = wordsPerMinute(tally), stars = starsFor(acc), score = arcadeScore(acc);
    const all = readJson(RECORDS_KEY), old = records()[chapter.id];
    const better = !old || stars > old.stars || (stars === old.stars && acc > old.accuracy);
    const best = {
      stars:Math.max(stars, old?.stars || 0),
      accuracy:Math.max(acc, old?.accuracy || 0),
      wpm:Math.max(wpm || 0, old?.wpm || 0) || null
    };
    all[chapter.id] = best;
    writeJson(RECORDS_KEY, all);
    lastResult = {acc, wpm, stars, score, better: better && Boolean(old)};
    onComplete(score);
    changeOverlay('results');
  }

  function typeKey(key) {
    if (mode === 'arrival') {if (key === ' ' || key === 'Enter') startBeat(0); return;}
    if (mode === 'film') {if (key === ' ' || key === 'Enter') endFilm(); return;}
    if (mode !== 'typing' || !line) return;
    if (key === 'Enter' && line.text === ' ') key = ' ';
    const result = press(line, key);
    if (result.type === 'ignored') return;
    const now = performance.now() / 1000;
    if (line.text !== ' ') record(tally, line, result, now);
    if (result.type === 'wrong') {
      sound.play('wrong');
      flashWrong(key);
      const leo = scene.actors.get('leo');
      if (leo) leo.wobble = .8;
      prompt.classList.remove('kk-shake'); void prompt.offsetWidth; prompt.classList.add('kk-shake');
      showPrompt();
      return;
    }
    sound.play('tick');
    setProgress(scene, result.progress);
    keyEffects(scene);
    if (result.done) completeBeat();
    else {showPrompt(); markKeys();}
  }

  // ---------- Overlays ----------
  function starRow(n, animate) {
    return '<div class="kk-stars' + (animate ? ' kk-stars-in' : '') + '" role="img" aria-label="' + n + ' of 3 stars">' +
      [1, 2, 3].map(i => '<span class="' + (i <= n ? 'won' : '') + '" style="--i:' + i + '">' + icon('star') + '</span>').join('') + '</div>';
  }
  function introPanel() {
    const saved = records();
    const levels = Object.entries(LEVELS).map(([id, l]) =>
      '<button type="button" data-level="' + id + '" aria-pressed="' + (level === id) + '"><b>' + l.name + '</b><small>' + l.grades + '</small><span>' + l.detail + '</span></button>').join('');
    const chapters = CHAPTERS.map(c => {
      const r = saved[c.id];
      const end = c.soon ? '<em>' + icon('lock') + 'Coming soon</em>' : r ? starRow(r.stars) : '<em class="kk-new">New</em>';
      return '<li class="' + (c.soon ? 'soon' : '') + '"><span class="kk-num">' + c.id + '</span><span class="kk-ch"><b>' + escapeHtml(c.title) + '</b><small>' + escapeHtml(c.teaches) + '</small></span>' + end + '</li>';
    }).join('');
    const touchOnly = window.matchMedia('(pointer: coarse)').matches && !window.matchMedia('(any-pointer: fine)').matches;
    return {
      title:'Keys of the Kingdom',
      body:'<p>Type to tell Leo’s story, from farm cub to knight of Kingdom Heights. Every correct key moves the story forward.</p>' +
        '<div class="kk-levels" role="group" aria-label="Choose a difficulty">' + levels + '</div>' +
        '<ol class="kk-chapters" aria-label="Chapters">' + chapters + '</ol>' +
        (voice.supported ? '<label class="kk-check-row"><input type="checkbox" data-voice-check' + (voiceOn ? ' checked' : '') + '> Read the story aloud</label>' : '') +
        (touchOnly ? '<p class="kk-warn">This game needs a physical keyboard. Connect one to play.</p>' : ''),
      actions:'<button class="button gold" data-action="begin">' + icon('keys') + (saved[1] ? ' Play Chapter 1 again' : ' Begin Chapter 1') + '</button>'
    };
  }
  function resultsPanel() {
    const r = lastResult, pct = Math.round(r.acc * 100);
    const next = CHAPTERS.find(c => c.id === chapter.id + 1);
    return {
      title:'Chapter ' + chapter.id + ' complete!',
      body:starRow(r.stars, !reducedMotion.matches) + (r.better ? '<p class="kk-best">New best!</p>' : '') +
        '<dl class="kk-results"><div><dt>Accuracy</dt><dd>' + pct + '%</dd></div><div><dt>Speed</dt><dd>' + (r.wpm ? Math.round(r.wpm) : '–') + '<small> words a minute</small></dd></div><div><dt>Earned</dt><dd>' + r.score * 10 + '<small> XP</small></dd></div></dl>' +
        '<p>' + (r.stars === 3 ? 'Wonderful typing! Leo is proud of you.' : r.stars === 2 ? 'Great work! Get 95% of keys right on the first try for three stars.' : 'You finished the chapter! Slow down a little and aim for the right key the first time.') + '</p>' +
        (next ? '<p class="kk-next">Coming next: Chapter ' + next.id + ', ' + escapeHtml(next.title) + (next.soon ? ' (coming soon)' : '') + '</p>' : ''),
      actions:'<button class="button gold" data-action="again">Play again</button><button class="kk-secondary" data-action="menu">Chapters</button><button class="kk-secondary" data-action="exit">Game library</button>'
    };
  }
  function changeOverlay(name, focusSelector) {
    overlay = name;
    cover.hidden = !name;
    if (!name) {panel.replaceChildren(); stage.focus({preventScroll:true}); return;}
    let content;
    if (name === 'intro') content = introPanel();
    else if (name === 'results') content = resultsPanel();
    else if (name === 'pause') content = {title:'Paused', body:'<p>Leo is waiting for you. Rest your fingers on the home row when you are ready.</p>',
      actions:'<button class="button gold" data-action="resume">Keep typing</button><button class="kk-secondary" data-action="restart">Restart chapter</button><button class="kk-secondary" data-action="menu">Chapters</button>'};
    else content = {title:'Leave the story?', body:'<p>Your place in this chapter is not saved. Next time it starts from the beginning.</p>',
      actions:'<button class="button gold" data-action="stay">Keep playing</button><button class="kk-secondary" data-action="leave">Leave</button>'};
    panel.className = 'kk-panel kk-panel-' + name;
    panel.innerHTML = '<h2 id="kk-overlay-title">' + content.title + '</h2>' + content.body + '<div class="kk-panel-actions">' + content.actions + '</div>';
    if (name === 'results' && lastResult.stars) sound.play('unlock');
    if (name === 'results' && !reducedMotion.matches) [1, 2, 3].slice(0, lastResult.stars).forEach(i => setTimeout(() => {if (!disposed) sound.play('star');}, 350 + i * 280));
    panel.querySelector(focusSelector || '.kk-panel-actions button').focus({preventScroll:true});
  }
  function pause() {
    if (overlay || mode === 'intro' || mode === 'done') return;
    modeBeforeOverlay = mode;
    voice.stop();
    changeOverlay('pause');
  }
  function requestExit(callback = onExit) {
    if (mode === 'intro' || finished) {callback(); return;}
    if (overlay === 'exit') return;
    modeBeforeOverlay = overlay;
    exitCallback = callback;
    voice.stop();
    changeOverlay('exit');
  }

  root.addEventListener('click', event => {
    const pick = event.target.closest('[data-level]');
    if (pick) {
      level = pick.dataset.level;
      voiceOn = level === 'page';
      saveSettings(); showTools();
      changeOverlay('intro', '[data-level="' + level + '"]');
      return;
    }
    const action = event.target.closest('[data-action]')?.dataset.action;
    switch (action) {
      case 'exit': requestExit(); break;
      case 'begin': case 'again': case 'restart': sound.unlock(); changeOverlay(''); startChapter(); break;
      case 'resume': changeOverlay(''); break;
      case 'menu': mode = 'intro'; voice.stop(); changeOverlay('intro'); break;
      case 'stay': {exitCallback = null; const back = modeBeforeOverlay; changeOverlay(back === 'pause' ? 'pause' : back === 'intro' ? 'intro' : ''); break;}
      case 'leave': {const leave = exitCallback; exitCallback = null; leave?.(); break;}
      case 'pause': pause(); break;
      case 'sound': sound.toggle(); showTools(); stage.focus({preventScroll:true}); break;
      case 'voice':
        voiceOn = !voiceOn; saveSettings(); showTools();
        if (!voiceOn) voice.stop(); else if (mode === 'typing') voice.speak(chapter.beats[beatIndex].say);
        stage.focus({preventScroll:true});
        break;
      case 'replay': if (chapter.beats?.[beatIndex]) voice.speak(chapter.beats[beatIndex].say); stage.focus({preventScroll:true}); break;
    }
  }, listen);
  root.addEventListener('change', event => {
    if (event.target.matches('[data-voice-check]')) {voiceOn = event.target.checked; saveSettings(); showTools();}
  }, listen);

  function keyDown(event) {
    if (event.altKey || event.metaKey || event.ctrlKey || document.querySelector('dialog[open]')) return;
    if (event.key === 'Escape') {
      if (overlay === 'pause') {event.preventDefault(); changeOverlay('');}
      else if (!overlay && mode !== 'intro' && mode !== 'done') {event.preventDefault(); pause();}
      return;
    }
    if (overlay || mode === 'intro' || mode === 'done') return;
    const focus = document.activeElement;
    if (!(root.contains(focus) || focus === document.body || focus === container)) return;
    // While the story runs, typing keys never scroll the page, open find, or press a focused button.
    if (event.key.length === 1 || event.key === 'Enter') {
      event.preventDefault();
      if (focus !== stage) stage.focus({preventScroll:true});
      if (!event.repeat) typeKey(event.key);
    }
  }
  window.addEventListener('keydown', keyDown, listen);
  function onBlur() {if (!overlay && (mode === 'typing' || mode === 'hold' || mode === 'title' || mode === 'film' || mode === 'arrival')) pause();}
  window.addEventListener('blur', onBlur, listen);
  document.addEventListener('visibilitychange', () => {if (document.hidden) onBlur();}, listen);
  document.querySelector('#help')?.addEventListener('close', () => {if (!overlay) stage.focus({preventScroll:true});}, listen);

  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    width = Math.round(w * dpr); height = Math.round(h * dpr);
    canvas.width = width; canvas.height = height;
    draw();
  }
  function draw() {
    drawScene(ctx, scene, art, {w:width, h:height, labels, reduced:reducedMotion.matches});
  }
  function tick(ms) {
    if (disposed) return;
    const now = ms / 1000, dt = lastFrame ? Math.min(.05, now - lastFrame) : 0;
    lastFrame = now;
    const running = !overlay && !document.hidden && !document.querySelector('dialog[open]');
    if (running || mode === 'intro') updateScene(scene, dt);
    if (running && (mode === 'title' || mode === 'hold') && (timer -= dt) <= 0) {
      if (mode === 'title') chapter.film?.length ? startFilm() : startBeat(0);
      else nextBeat();
    }
    if (running && mode === 'film') runFilm();
    if (running && mode === 'arrival' && (timer -= dt) <= 0) startBeat(0);
    for (const e of scene.events.splice(0)) if (e.type === 'sound') sound.play(e.name);
    draw();
    frameId = requestAnimationFrame(tick);
  }

  // The menu shows the farm at dawn behind it.
  beginBeat(scene, chapter.beats[0]);
  art.load(chapter.art);
  wantClips(0);
  buildBoard();
  showChapter();
  showTools();
  const observer = new ResizeObserver(resize);
  observer.observe(stage);
  document.fonts?.load('italic 900 40px "Barlow Condensed"').catch(() => {});
  resize();
  changeOverlay('intro');
  frameId = requestAnimationFrame(tick);
  return {requestExit, destroy() {
    disposed = true; cancelAnimationFrame(frameId); observer.disconnect(); events.abort(); sound.close(); voice.close();
  }};
}
