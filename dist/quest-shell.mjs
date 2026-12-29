// The quest shell: the cabinet every coding puzzle game shares. It draws the heading, the top bar with five level
// marks, the play area, the message bar and the overlay screens (start with a chapter picker, level done, chapter
// done, leave), and keeps sounds, crowns and saved bests. A game supplies its chapters and a mount() for one level.
//
// game = {id, title, accent, hudImage, levelWord, intro:{title, symbol}, winTitle, chapters:[{name, skill, grades, blurb,
//   make(rng) -> five levels}], rules(chapter) -> [[iconHTML, text]], mount(stage, level, api) -> {destroy, show?, key?}}
// api = {say, sound, miss(text, tip), win({stat, label, note, crown, fanfare}), tries(), showed(), reduced}
// (win's fanfare:false is for a game that has just played its own finishing sound)
// Optional: placeWord, what a chapter is called; option = {key, label, start, values:[{id, name, note}]}, a choice on
// the opening screen that a level reads with api.option(); and api.fresh(), for a level with several parts: the tip
// and Show me start again for the next part. A chapter can have its own levelWord (levelWords if adding an s is wrong), winTitle, chapterDone and crownRule.
// map = {mount(panel, {chapter, best, chapters, reduced, sound, arrived}) -> {fly(n, done), destroy}} is a screen to choose
// chapters from, shown at the start and after each chapter in place of the chapter picker. Its buttons use data-pick.
// `arrived` is the chapter just finished for the first time, if there is one.
import {feedback, promptLine, placeIntro, readMath, stopNarration, welcome} from './narration.mjs';
import {cue, setGameSound} from './sound.mjs';
export const LEVELS = 5;
const ICONS = {
  crown:'<path d="m3 7 5 4 4-7 4 7 5-4-3 11H6zm4 14h10"/>',
  play:'<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>',
  sound:'<path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" stroke="none"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
  mute:'<path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" stroke="none"/><path d="m16.5 9.5 5 5m0-5-5 5"/>',
  star:'<path d="m12 3 2.6 5.6 6.1.7-4.5 4.1 1.2 6-5.4-3-5.4 3 1.2-6-4.5-4.1 6.1-.7z"/>'
};
export function svg(path, extra = '') {
  return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"'+extra+'>'+path+'</svg>';
}
const icon = name => svg(ICONS[name]);
export const plural = (n, word) => n+' '+word+(n === 1 ? '' : 's');
// A small seeded random number source, so a chapter's puzzles can be made fresh each run.
export function rng(seed = Date.now()) {
  let a = seed >>> 0;
  const next = () => {a += 0x6D2B79F5; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296;};
  next.int = (lo, hi) => lo + Math.floor(next() * (hi - lo + 1));
  next.pick = list => list[Math.floor(next() * list.length)];
  next.shuffle = list => {const out = list.slice(); for (let i = out.length - 1; i > 0; i--) {const j = Math.floor(next() * (i + 1)); [out[i], out[j]] = [out[j], out[i]];} return out;};
  return next;
}

// Synthesized sounds, shared by every shell game. Right and wrong answers, finished levels and finished chapters
// use the arcade's recordings when they are ready; play(name) plays any other recording, if the sound is on.
export function createSound(key) {
  let on = true, audio = null;
  try {on = localStorage.getItem(key) !== 'off';} catch {}
  setGameSound(on);
  function context() {
    if (!on) return null;
    try {audio ??= new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume();} catch {return null;}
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
  // A level often ends on a right answer: the fanfare then waits a beat so the two don't land together.
  let rightAt = -1e9;
  const recorded = (name, options) => on && cue(name, options);
  return {
    get on() {return on;},
    toggle() {on = !on; try {localStorage.setItem(key, on ? 'on' : 'off');} catch {} if (on) context(); setGameSound(on); return on;},
    unlock() {context();},
    play(name, options) {return on && cue(name, options);},
    tone(freq, length = .12, type = 'triangle', volume = .06, slide = freq) {play((a, t) => tone(a, freq, t, length, type, volume, slide));},
    click() {play((a, t) => tone(a, 1800, t, .03, 'square', .02, 1500));},
    place() {play((a, t) => {tone(a, 660, t, .06, 'square', .03, 880); tone(a, 990, t + .04, .07, 'triangle', .05);});},
    pop() {play((a, t) => tone(a, 520, t, .09, 'triangle', .06, 300));},
    tick() {play((a, t) => tone(a, 1320, t, .05, 'sine', .035, 1250));},
    yes() {if (recorded('correct')) rightAt = performance.now(); else play((a, t) => {tone(a, 880, t, .07, 'triangle', .05); tone(a, 1175, t + .06, .09, 'triangle', .05);});},
    nope() {if (!recorded('try-again')) play((a, t) => {tone(a, 260, t, .1, 'sine', .07, 230); tone(a, 200, t + .1, .14, 'sine', .07, 170);});},
    spark() {play((a, t) => [1047, 1319, 1568].forEach((f, i) => tone(a, f, t + i * .04, .14, 'sine', .04)));},
    whoosh() {play((a, t) => tone(a, 300, t, .25, 'sawtooth', .025, 900));},
    clunk() {play((a, t) => {tone(a, 160, t, .14, 'square', .08, 80); tone(a, 95, t + .06, .2, 'sine', .07, 60);});},
    win() {play((a, t) => [523, 659, 784, 1047].forEach((f, i) => tone(a, f, t + i * .08, .25, 'triangle', .1)));},
    fanfare() {if (!recorded('floor-clear', {delay:performance.now() - rightAt < 400 ? .35 : 0})) play((a, t) => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(a, f, t + i * .12, i > 3 ? .45 : .2, 'triangle', .11)));},
    victory() {if (!recorded('victory')) this.fanfare();},
    close() {audio?.close?.().catch?.(() => {});}
  };
}

function store(game) {
  const keys = {chapter:'kh-royals-'+game.id+'-chapter-v1', best:'kh-royals-'+game.id+'-best-v1'}, chapters = game.chapters;
  const bestScores = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(keys.best)) || {};
      return chapters.map((_, i) => {const n = saved[i]; return Number.isInteger(n) && n >= 0 && n <= LEVELS ? n : null;});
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

export function launchShell(container, quest, {onComplete, onExit}, game) {
  const keep = store(game), sound = createSound('kh-royals-'+game.id+'-sound-v1');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const events = new AbortController(), listen = {signal:events.signal};
  let chapter = keep.savedChapter(), levels = [], index = 0, results = [], misses = 0, showed = false, finished = false, started = false;
  let overlay = '', before = '', exitCallback = null, touched = false, controller = null, last = null, newBest = false, won = false;
  const place = game.placeWord || 'Chapter', choice = game.option;
  // What a chapter says about itself, or else what the game says.
  const own = key => game.chapters[chapter][key] ?? game[key], word = () => own('levelWord') || 'Puzzle', words = () => own('levelWords') || word()+'s';
  let mapView = null, arrived = null;
  // Misses and Show me for the part of the level being played now (the whole level, unless the game calls fresh).
  let stuck = 0, shownPart = false, option = choice?.start;
  if (choice) try {const saved = localStorage.getItem(choice.key); if (choice.values.some(v => v.id === saved)) option = saved;} catch {}
  container.innerHTML = `
    <section class="qs qs-${game.id}" style="--qs:${game.accent}" aria-labelledby="qs-title">
      <div class="qs-heading">
        <div><button type="button" class="qs-back" data-action="exit">Game library</button>
          <h1 id="qs-title">${game.title}</h1></div>
        <div class="qs-level"><span data-level></span><strong data-place></strong></div>
      </div>
      <div class="qs-cabinet">
        <div class="qs-hud">
          <div class="qs-job"><img src="${game.hudImage || 'assets/leo-knight.jpg'}" alt="" width="54" height="54">
            <div><small data-who></small><strong data-job></strong></div></div>
          <div class="qs-meter"><div><small data-word></small><span data-done></span></div><div class="qs-slots" aria-hidden="true">${'<i></i>'.repeat(LEVELS)}</div></div>
          <div class="qs-tools"><button type="button" class="qs-tool" data-action="sound"></button></div>
        </div>
        <div class="qs-play">
          <div class="qs-stage" data-stage tabindex="-1"></div>
          <div class="qs-overlay" hidden><div class="qs-panel" role="group" aria-labelledby="qs-overlay-title"></div></div>
        </div>
        <div class="qs-comms"><span class="qs-comms-mark" aria-hidden="true">${game.markIcon || icon('crown')}</span><p data-message role="status" aria-live="polite"></p>
          <button type="button" class="qs-secondary qs-show" data-action="show" hidden>Show me</button></div>
      </div>
      <p class="qs-key-guide" data-guide></p>
    </section>`;
  const root = container.querySelector('.qs'), el = s => root.querySelector(s);
  const stage = el('[data-stage]'), cover = el('.qs-overlay'), panel = el('.qs-panel'), message = el('[data-message]'), soundButton = el('[data-action="sound"]');
  const slots = [...root.querySelectorAll('.qs-slots i')];
  const chapterCfg = () => game.chapters[chapter];
  const bestThisVisit = keep.bestScores();

  function say(text, tone = '') {
    message.innerHTML = text;
    el('.qs-comms').classList.toggle('qs-correction', tone === 'wrong');
    el('.qs-comms').classList.toggle('qs-praise', tone === 'right');
  }
  function showSound() {
    soundButton.innerHTML = icon(sound.on ? 'sound' : 'mute');
    soundButton.setAttribute('aria-label', sound.on ? 'Turn sound off' : 'Turn sound on');
    soundButton.setAttribute('aria-pressed', String(!sound.on));
  }
  // ---------- Levels ----------
  let question = null;
  const api = {
    question(words) {
      if (question && !overlay && started) readMath(words);
      question = words;
    },
    say, sound, reduced,
    tries:() => misses,
    showed:() => showed,
    busy:() => Boolean(overlay) || !started,
    touch() {touched = true;},
    option:() => option,
    fresh() {stuck = 0; shownPart = false; el('[data-action="show"]').hidden = true;},
    // A wrong answer: say why; after two, add the tip; after three, offer Show me.
    miss(text, tip = '') {
      if (won) return;
      misses++; stuck++; touched = true; sound.nope();
      if (stuck === 1 && !game.ownFeedback && game.id !== 'word-winch') feedback('retry', question);
      say(text+(stuck >= 2 && tip && !shownPart ? ' '+tip : ''), 'wrong');
      el('[data-action="show"]').hidden = stuck < 3 || shownPart || !controller?.show;
    },
    win(result = {}) {
      if (won) return;
      won = true; touched = true;
      const crown = (result.crown ?? misses === 0) && !showed;
      results[index] = crown || results[index] === 'crown' ? 'crown' : 'done';
      last = {...result, crown};
      if (result.fanfare !== false) sound.fanfare();
      say(result.praise || 'Well done!', 'right');
      setTimeout(() => {if (!events.signal.aborted && !finished && overlay === '' && started) changeOverlay('level');}, result.delay ?? 700);
    }
  };
  function openLevel(i) {
    controller?.destroy?.();
    question = null;
    index = i; misses = 0; showed = false; stuck = 0; shownPart = false; last = null; won = false;
    el('[data-action="show"]').hidden = true;
    // Each level gets a fresh box, so its listeners go away with it when the next level opens.
    const host = document.createElement('div');
    host.className = 'qs-host';
    stage.replaceChildren(host);
    controller = game.mount(host, levels[index], api) || {};
    el('[data-guide]').innerHTML = controller.guide || game.guide || '';
    syncHud();
  }
  function beginLevel() {
    const intro = levels[index].intro || '';
    say(intro);
    placeIntro(intro, () => {if (question && !overlay && !won) readMath(question);});
  }
  function newRun(n = chapter) {
    chapter = n; results = []; finished = false; newBest = false; touched = false;
    levels = chapterCfg().make(rng(Date.now() + n * 7919));
    openLevel(0);
  }
  function syncHud() {
    el('[data-level]').textContent = place+' '+(chapter + 1)+' · '+chapterCfg().skill;
    el('[data-place]').textContent = chapterCfg().name;
    el('[data-word]').textContent = words();
    el('[data-who]').textContent = word()+' '+(index + 1)+' of '+LEVELS;
    el('[data-job]').textContent = levels[index]?.name || '';
    el('[data-done]').textContent = results.filter(Boolean).length+' / '+LEVELS;
    slots.forEach((s, i) => {s.className = results[i] === 'crown' ? 'crown' : results[i] ? 'done' : i === index && !finished ? 'now' : '';});
  }
  // ---------- Overlay screens ----------
  function picker() {
    if (game.chapters.length === 1 || game.map) return '';
    const best = keep.bestScores();
    return '<div class="qs-picker" role="group" aria-label="Choose a '+place.toLowerCase()+'">'+game.chapters.map((c, i) =>
      '<button type="button" data-pick="'+i+'" aria-pressed="'+(chapter === i)+'"><small>'+place+' '+(i + 1)+'</small><b>'+c.name+'</b><span>'+c.skill+' · grade'+(/[–-]/.test(c.grades) ? 's ' : ' ')+c.grades+'</span>'+
      (best[i] !== null ? '<em>Best '+best[i]+' / '+LEVELS+'</em>' : '')+'</button>').join('')+'</div>';
  }
  function options() {
    if (!choice) return '';
    return '<div class="qs-option" role="group" aria-label="'+choice.label+'"><small>'+choice.label+'</small>'+choice.values.map(v =>
      '<button type="button" data-option="'+v.id+'" aria-pressed="'+(v.id === option)+'"><b>'+v.name+'</b><span>'+v.note+'</span></button>').join('')+'</div>';
  }
  function rules() {
    return '<ul class="qs-rules">'+game.rules(chapter).map(([mark, text]) => '<li><span class="qs-rule-mark">'+mark+'</span><span>'+text+'</span></li>').join('')+
      '<li><span class="qs-rule-mark"><b class="qs-mini qs-crown">'+icon('crown')+'</b></span><span>'+(own('crownRule') || 'Solve a puzzle with no mistakes to earn a crown and 10 XP.')+'</span></li></ul>';
  }
  function changeOverlay(mode, focus) {
    if (mode === 'exit' || mode === 'map' || (!mode && (overlay !== 'intro' || game.map))) stopNarration();
    if (!mode && overlay === 'exit' && question) readMath(question);
    if (mode === 'level' && !game.ownFeedback && game.id !== 'word-winch') feedback(index % 2 ? 'next' : 'clear');
    overlay = mode;
    cover.hidden = !mode;
    controller?.lock?.(Boolean(mode));
    mapView?.destroy?.(); mapView = null; cover.classList.toggle('qs-mapped', mode === 'map');
    if (!mode) {panel.replaceChildren(); syncHud(); if (root.contains(document.activeElement) || document.activeElement === document.body) stage.focus({preventScroll:true}); return;}
    if (mode === 'map') {
      panel.replaceChildren();
      mapView = game.map.mount(panel, {chapter, best:bestThisVisit.slice(), chapters:game.chapters, reduced, sound, arrived});
      welcome();
      arrived = null;
      (panel.querySelector(focus || '[data-pick="'+chapter+'"]:not(:disabled)') || panel.querySelector('button:not(:disabled)'))?.focus({preventScroll:true});
      syncHud(); return;
    }
    let title, body, actions;
    const crowns = results.filter(r => r === 'crown').length;
    if (mode === 'intro') {
      if (game.map) promptLine('chapter'+chapter);
      placeIntro(chapterCfg().blurb);
      title = game.map ? chapterCfg().name : game.intro.title;
      body = '<p>'+chapterCfg().blurb+'</p>'+rules()+picker()+options();
      actions = '<button class="button gold" data-action="start">'+icon('play')+' Start</button>'+(game.map ? '<button class="qs-secondary" data-action="map">Back to the map</button>' : '');
    } else if (mode === 'level') {
      const l = levels[index], lastOne = index === LEVELS - 1, s = last;
      title = s.title || own('winTitle') || 'Solved!';
      body = '<div class="qs-final">'+(s.stat !== undefined ? '<small>'+(s.label || 'Mistakes')+'</small><b>'+s.stat+'</b>' : '')+(s.crown ? '<em>Crown!</em>' : '')+'</div>'+
        '<p>'+(s.crown ? (s.note || 'Not a single mistake.')+' +10 XP' : showed ? 'That was the Show me answer, so no crown this time.' : (s.again || 'Can you solve it with no mistakes?'))+'</p>';
      actions = '<button class="button gold" data-action="next">'+(lastOne ? icon('crown')+' Finish the '+place.toLowerCase() : icon('play')+' Next '+word().toLowerCase())+'</button>'+
        (s.crown || showed ? '' : '<button class="qs-secondary" data-action="again">Try for the crown</button>');
    } else if (mode === 'chapter') {
      title = chapterCfg().name+' done!';
      const best = bestThisVisit[chapter];
      body = '<div class="qs-final"><small>Crowns</small><b>'+crowns+' / '+LEVELS+'</b>'+(newBest ? '<em>New best!</em>' : best !== null ? '<span>Best '+best+' / '+LEVELS+'</span>' : '')+'</div>'+
        '<p>'+(own('chapterDone') || place+' complete.')+' '+crowns * 10+' XP</p>';
      const nextName = game.map ? 'Back to the map' : chapter === game.chapters.length - 1 ? 'Play again' : 'Go to '+game.chapters[chapter + 1].name;
      actions = '<button class="button gold" data-action="advance">'+nextName+'</button><button class="qs-secondary" data-action="exit">Game library</button>';
    } else if (mode === 'exit') {
      title = 'Leave the quest?';
      body = '<p>Leaving now won’t save XP for the '+words().toLowerCase()+' you have finished. Finish all '+LEVELS+' to save it.</p>';
      actions = '<button class="button gold" data-action="stay">Keep playing</button><button class="qs-secondary" data-action="leave">Leave</button>';
    }
    panel.innerHTML = '<span class="qs-panel-icon">'+(mode === 'intro' && game.markIcon ? game.markIcon : icon('crown'))+'</span><h2 id="qs-overlay-title">'+title+'</h2>'+body+'<div class="qs-panel-actions">'+actions+'</div>';
    panel.querySelector(focus || '.qs-panel-actions button').focus({preventScroll:true});
    syncHud();
  }
  function nextLevel() {
    if (index < LEVELS - 1) {changeOverlay(''); openLevel(index + 1); beginLevel(); fitPlay(); return;}
    const score = results.filter(r => r === 'crown').length;
    finished = true;
    if (game.map && keep.bestScores()[chapter] === null) arrived = chapter;
    bestThisVisit[chapter] = Math.max(bestThisVisit[chapter] ?? 0,score);
    newBest = keep.rememberBest(chapter, score);
    onComplete(score);
    sound.victory();
    changeOverlay('chapter');
  }
  function requestExit(callback = onExit) {
    if (finished || !started || (index === 0 && !touched && !results.length)) {callback(); return;}
    if (overlay === 'exit') return;
    before = won && !overlay ? 'level' : overlay; exitCallback = callback;
    changeOverlay('exit');
  }
  // On a phone, bring the play area and the message onto the screen together.
  function fitPlay() {
    setTimeout(() => {
      const top = stage.getBoundingClientRect().top + scrollY, bottom = el('.qs-comms').getBoundingClientRect().bottom + scrollY;
      const want = bottom - top <= innerHeight ? bottom - innerHeight + 6 : top - 4;
      if (Math.abs(want - scrollY) > 4 && (top < scrollY || bottom > scrollY + innerHeight)) scrollTo({top:want});
    }, 30);
  }
  // ---------- Input ----------
  root.addEventListener('click', event => {
    const t = event.target, pickButton = t.closest('[data-pick]');
    if (pickButton) {
      const n = Number(pickButton.dataset.pick);
      if (mapView) {
        const go = () => {if (overlay !== 'map') return; if (n !== chapter) {newRun(n); keep.rememberChapter(n);} changeOverlay('intro');};
        sound.unlock(); if (mapView.fly) mapView.fly(n, go); else go();
        return;
      }
      if (n !== chapter) {newRun(n); keep.rememberChapter(n);}
      changeOverlay('intro', '[data-pick="'+n+'"]');
      return;
    }
    const optionButton = t.closest('[data-option]');
    if (optionButton) {
      option = optionButton.dataset.option;
      try {localStorage.setItem(choice.key, option);} catch {}
      panel.querySelectorAll('[data-option]').forEach(b => b.setAttribute('aria-pressed', String(b === optionButton)));
      return;
    }
    switch (t.closest('[data-action]')?.dataset.action) {
      case 'exit': requestExit(); break;
      case 'start': started = true; sound.unlock(); changeOverlay(''); beginLevel(); fitPlay(); break;
      case 'show': if (!overlay && !won && controller?.show) {showed = shownPart = true; el('[data-action="show"]').hidden = true; controller.show(); say(controller.shown || 'Here is the answer. Look at how it works, then carry on. (No crown for this one.)');} break;
      case 'next': nextLevel(); break;
      case 'again': changeOverlay(''); levels[index] = chapterCfg().make(rng(Date.now() + 17))[index]; openLevel(index); beginLevel(); say('Here’s a fresh one. '+(levels[index].intro || '')); break;
      case 'map': changeOverlay('map'); break;
      case 'advance': if (game.map) {newRun(chapter); changeOverlay('map'); break;} {const n = chapter === game.chapters.length - 1 ? chapter : chapter + 1; keep.rememberChapter(n); newRun(n); changeOverlay('intro'); break;}
      case 'sound': sound.toggle(); showSound(); controller?.soundChanged?.(); break;
      case 'stay': changeOverlay(before); break;
      case 'leave': {const go = exitCallback; exitCallback = null; changeOverlay(''); go?.(); break;}
    }
  }, listen);
  // Typing works wherever focus is in the game, or when a redrawn button has dropped focus back to the page.
  document.addEventListener('keydown', event => {
    if (overlay || won || !started || event.ctrlKey || event.metaKey || event.altKey || !root.isConnected) return;
    const t = event.target;
    if (t !== document.body && !root.contains(t)) return;
    if (t.closest?.('input,textarea,select,[contenteditable]') || document.querySelector('dialog[open]')) return;
    if (controller?.key?.(event)) event.preventDefault();
  }, listen);
  showSound();
  newRun(chapter);
  changeOverlay(game.map ? 'map' : 'intro');
  return {requestExit, destroy() {events.abort(); mapView?.destroy?.(); controller?.destroy?.(); sound.close();}};
}
