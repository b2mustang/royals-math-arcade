// Recorded music and sound effects for the whole arcade, from assets/audio (see docs/audio/README.md).
// One audio context serves the page. The arcade picks the theme for each page with setTheme(); a game
// keeps its own synthesized sounds and calls cue() for a recorded moment. cue() returns false until the
// recording is ready, so the game can play its own sound instead.
const BASE = new URL('./assets/audio/', import.meta.url).href;
const MUSIC_KEY = 'kh-royals-music-v1';
const EFFECTS = ['correct', 'try-again', 'coin', 'treasure', 'menu-select', 'armor-upgrade', 'leo-cheer', 'leo-oof',
  'jump', 'land', 'run', 'sword-swing', 'steel-swing', 'shield-block', 'shield-break', 'unshielded', 'key-turn', 'gear-snap', 'owl'];
const FANFARES = ['floor-clear', 'victory'];
// The copies in assets/audio are already level-matched; these set the mix. Music sits well under the effects,
// and lower still during narration.
const MIX = {music:.3, effects:.55, duck:.3, speech:.35};
const THEME_LEVEL = {'keys-of-the-kingdom':.6};
const KIND = Object.fromEntries([...EFFECTS.map(n => [n, 'effects']), ...FANFARES.map(n => [n, 'fanfares'])]);
// Small AAC copies where the browser plays them; the Listening Room's WAVs otherwise.
const EXT = (() => {try {return document.createElement('audio').canPlayType('audio/mp4; codecs="mp4a.40.2"') ? '.m4a' : '.wav';} catch {return '.wav';}})();

let ctx = null, musicBus = null, speechDip = null, effectsBus = null, preloaded = false, unlocked = false, talking = false;
let musicOn = true, gameSound = true, wanted = null, current = null;
try {musicOn = localStorage.getItem(MUSIC_KEY) !== 'off';} catch {}
const ready = new Map(), loading = new Map(), themes = [];

function context() {
  if (ctx) return ctx;
  if (typeof window === 'undefined') return null;
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) return null;
  try {ctx = new Context();} catch {return null;}
  // Music runs through two stages: the bus (lowered for fanfares) and the speech dip (lowered while a story is read aloud).
  speechDip = ctx.createGain(); speechDip.gain.value = talking ? MIX.speech : 1; speechDip.connect(ctx.destination);
  musicBus = ctx.createGain(); musicBus.gain.value = MIX.music; musicBus.connect(speechDip);
  effectsBus = ctx.createGain(); effectsBus.gain.value = MIX.effects; effectsBus.connect(ctx.destination);
  // Once sound has started, a hidden tab only pauses it: the theme carries on from the same spot.
  ctx.onstatechange = () => {if (ctx.state === 'running') unlocked = true; sync();};
  return ctx;
}
const running = () => ctx?.state === 'running';

function decode(data) {
  return new Promise((ok, fail) => {const p = ctx.decodeAudioData(data, ok, fail); p?.catch?.(fail);});
}
async function fetchBuffer(path) {
  const get = async ext => {
    const response = await fetch(BASE + path + ext);
    if (!response.ok) throw new Error(path + ext + ' ' + response.status);
    return decode(await response.arrayBuffer());
  };
  try {return await get(EXT);} catch (error) {if (EXT === '.wav') throw error; return get('.wav');}
}
// Effects stay decoded once loaded; they are small.
function load(name) {
  const path = KIND[name] + '/' + name;
  if (!loading.has(path) && ctx) loading.set(path, fetchBuffer(path).then(b => {ready.set(name, b); return b;}, () => null));
  return loading.get(path);
}
// Only the last two themes stay decoded, so going back to the library doesn't fetch its theme again.
function theme(id) {
  let entry = themes.find(t => t.id === id);
  if (!entry) {
    entry = {id, buffer:fetchBuffer('music/' + id).catch(() => null)};
    themes.unshift(entry); themes.length = Math.min(themes.length, 2);
  }
  return entry.buffer;
}

// Called on every tap, click and key press: browsers only start sound after the player does something.
export function unlock() {
  const a = context();
  if (!a) return;
  if (a.state === 'running') unlocked = true;
  else if (!document.hidden) a.resume?.().then?.(() => {unlocked = true; sync();}, () => {});
  if (!preloaded) {preloaded = true; [...FANFARES, ...EFFECTS].forEach(load);}
  sync();
}
// (Only in a page: the arcade's checks also load the games in Node.)
if (typeof document !== 'undefined') {
  for (const type of ['pointerdown', 'touchend', 'keydown', 'click']) addEventListener(type, unlock, {capture:true, passive:true});
  // Hidden tabs go quiet and pick up where they left off.
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend?.().catch?.(() => {});
    else ctx.resume?.().catch?.(() => {});
  });
}

// Plays a recorded effect or fanfare now (or `delay` seconds from now). Fanfares lower the music while they play.
export function cue(name, {delay = 0, volume = 1} = {}) {
  if (!KIND[name] || !ctx) return false;
  const buffer = ready.get(name);
  if (!buffer || !running()) {load(name); return false;}
  const source = ctx.createBufferSource(), gain = ctx.createGain(), start = ctx.currentTime + delay;
  source.buffer = buffer; gain.gain.value = volume;
  source.connect(gain).connect(effectsBus);
  source.start(start);
  if (KIND[name] === 'fanfares') duck(start, buffer.duration);
  return true;
}
function duck(start, length) {
  const g = musicBus.gain, now = ctx.currentTime;
  g.cancelScheduledValues(now); g.setValueAtTime(g.value, now);
  g.linearRampToValueAtTime(MIX.music * MIX.duck, start + .12);
  g.setValueAtTime(MIX.music * MIX.duck, start + Math.max(.2, length - .5));
  g.linearRampToValueAtTime(MIX.music, start + length + .8);
}

// A single recording contains short lines and isolated words. Schedule them
// on the arcade clock so music ducking, tab suspension and mute stay in sync.
let stopVoice;
export function recordedVoice(path, lines) {
  let load, active;
  function stop() {
    if (!active) return;
    if (stopVoice === stop) stopVoice = null;
    const {sources, gain} = active;
    active = null;
    if (!gain) return;
    const t = ctx.currentTime;
    gain.gain.setTargetAtTime(0,t,.005);
    for (const source of sources) source.stop(t+.025);
    speaking(false);
  }
  function preload() {
    if (!context()) return;
    load ??= fetch(BASE + path)
      .then(response => response.ok ? response.arrayBuffer() : Promise.reject())
      .then(decode).catch(() => null);
    return load;
  }
  function play(keys, unavailable = () => {}, {gap = .55, ended} = {}) {
    if (!gameSound || !context() || !keys.length || !keys.every(key=>Object.hasOwn(lines,key))) return false;
    stopVoice?.();
    stopVoice = stop;
    const request = active = {sources:[]};
    preload().then(buffer => {
      if (request !== active || !gameSound) return;
      if (!buffer) {
        load = active = stopVoice = null;
        unavailable();
        return;
      }
      const gain = request.gain = ctx.createGain();
      gain.connect(ctx.destination);
      speaking(true);
      let when = ctx.currentTime+.07;
      for (const key of keys) {
        const [offset,duration] = lines[key];
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(gain);
        source.start(when,offset,duration);
        request.sources.push(source);
        when += duration+gap;
      }
      request.sources.at(-1).onended = () => {
        gain.disconnect();
        if (request === active) {active = stopVoice = null; speaking(false); ended?.();}
      };
    });
    return true;
  }
  return {preload,play,stop};
}

// Lower the music under recorded speech.
function speaking(on) {
  talking = Boolean(on);
  if (!speechDip) return;
  const g = speechDip.gain, now = ctx.currentTime;
  g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(talking ? MIX.speech : 1, now + (talking ? .2 : .6));
}

// The theme for the page: a game's id, 'royals-arcade' for the library, or null for none.
export function setTheme(id) {wanted = id || null; sync();}
// A game's own sound button: off silences its theme too.
export function setGameSound(on) {
  gameSound = on !== false;
  if (!gameSound) stopVoice?.();
  sync();
}
export function musicEnabled() {return musicOn;}
export function setMusic(on) {
  musicOn = Boolean(on);
  try {localStorage.setItem(MUSIC_KEY, musicOn ? 'on' : 'off');} catch {}
  if (musicOn) unlock(); else sync();
}

function sync() {
  if (!ctx) return;
  const id = musicOn && gameSound && unlocked ? wanted : null;
  if (current?.id === id) return;
  if (current) fadeOut(current);
  current = id ? {id, source:null, gain:null} : null;
  if (!id) return;
  const playing = current;
  theme(id).then(buffer => {
    if (current !== playing || !buffer) {if (current === playing) current = null; return;}
    const source = ctx.createBufferSource(), gain = ctx.createGain(), now = ctx.currentTime;
    source.buffer = buffer; source.loop = true;
    gain.gain.setValueAtTime(.0001, now); gain.gain.linearRampToValueAtTime(THEME_LEVEL[id] ?? 1, now + 1.2);
    source.connect(gain).connect(musicBus);
    source.start(now);
    playing.source = source; playing.gain = gain;
  });
}
function fadeOut(track) {
  if (!track.source) return;
  const g = track.gain.gain, now = ctx.currentTime;
  g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(.0001, now + .45);
  track.source.stop(now + .5);
}

// What is playing, for checks and debugging.
export function soundState() {
  return {context:ctx?.state ?? 'none', unlocked, music:musicOn, gameSound, theme:wanted, playing:current?.source ? current.id : null,
    ready:[...ready.keys()].sort(), format:EXT, musicLevel:musicBus ? +musicBus.gain.value.toFixed(3) : null,
    speechLevel:speechDip ? +speechDip.gain.value.toFixed(3) : null};
}
