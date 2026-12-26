// What the places in the Great Goose Chase share: the size of the scene, the clue each one gives up, getting caught in
// the rain, and reading aloud with the browser's own voice.
import {clamp, lerp, glow, clue, CLUES, acorns, drawRain} from './goose-art.mjs';
import {ease, out} from './isles-kit.mjs';
import {svg} from './quest-shell.mjs';
import {speaking} from './sound.mjs';

export const CLUE_KINDS = ['blanket', 'corn', 'straw', 'lantern'];
export const sceneSize = (wide, tall) => (W, big) => {const H = big ? Math.round(clamp(W * wide[0], wide[1], wide[2])) : Math.round(clamp(innerHeight * tall[0], tall[1], tall[2])), k = big ? clamp(W / 900, .74, 1.08) : .78; return {H, k, s:k};};
export const rain = st => (c, u) => drawRain(c, {W:st.W, H:st.H, k:st.k, t:st.now, quiet:st.reduced}, u);

// The clue a place gives up when its last level is done: it floats out and lands beside Leo.
export function prizeClue(st, sound, kind) {
  let at = null;
  return {
    rise(from, to, done) {
      sound.whoosh(); st.run(st.reduced ? .8 : 1.8, u => {at = {x:lerp(from.x, to.x, ease(u)), y:lerp(from.y, to.y, ease(u)) - Math.sin(Math.PI * u) * 80 * st.k, q:lerp(8, 78, out(u)) * st.k, a:(1 - u) * 5};}, () => {sound.play('treasure', {volume:.7}); st.cheer = 1; st.pose('cheer', 1.4); st.sparkle(to.x, to.y, 26, {speed:190, colors:[CLUES[kind].color, '#fff'], q:7}); done();}, .4);
    },
    draw(c) {if (!at) return; glow(c, at.x, at.y, at.q * 1.5, '#ffe9a8', .85); clue(c, kind, at.x, at.y, at.q, at.a); if (at.a < .01) acorns(c, at.x + at.q * .82, at.y + at.q * .5, at.q * .22);}
  };
}
// The rain arrives: everyone gets wet, the clouds pull back, and the question stays.
export function soak(st, api, tip, after, words = 'Splash! The rain caught you. Shake it off and try again.') {
  st.slip(); st.wet = 1; st.shake = st.reduced ? 0 : .6; st.pose('hurt', .9); api.sound.whoosh(); st.drops(st.W * .3, st.H * .55, 22, '#bfe3ff', {wide:st.W * .7 / st.k, up:200}); api.miss(words, tip);
  const from = st.front; st.run(1.1, u => {st.front = lerp(from, st.limit * .15, ease(u));}, () => {st.calm(st.limit, st.front); after();}, .2);
}
export const plain = html => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

// ---------- Read to me ----------
const VOICE = 'kh-royals-goose-chase-voice-v1';
// Signs a voice would skip or get wrong.
const said = text => text.replace(/(\d) ?– ?(\d)/g, '$1 to $2').replace(/−/g, ' minus ').replace(/×/g, ' times ').replace(/÷/g, ' divided by ').replace(/▢/g, ' blank ').replace(/</g, ' is less than ').replace(/>/g, ' is more than ').replace(/=/g, ' equals ').replace(/\+/g, ' plus ').replace(/(\d):00\b/g, '$1 o’clock').replace(/\bh\b/g, 'hours').replace(/\s+/g, ' ').trim();
// Adds a “Read to me” button to the game's top bar, and speaks each new message, story page and screen while it is on.
export function readAloud(container) {
  const synth = window.speechSynthesis, tools = container.querySelector('.qs-tools'); if (!synth || !window.SpeechSynthesisUtterance || !tools) return () => {};
  let on = false, voice = null, last = '', dead = false; try {on = localStorage.getItem(VOICE) === 'on';} catch {}
  const choose = () => {const en = synth.getVoices().filter(v => /^en(-|_|$)/i.test(v.lang)); voice = en.find(v => /samantha|google us english|aria|jenny/i.test(v.name)) || en.find(v => /en-US/i.test(v.lang) && v.localService) || en[0] || null;}; choose(); synth.addEventListener?.('voiceschanged', choose);
  const speak = text => {if (!on || dead || !text) return; synth.cancel(); const line = new SpeechSynthesisUtterance(said(text)); if (voice) line.voice = voice; line.rate = .92; line.pitch = 1.05; line.onstart = () => speaking(true); line.onend = line.onerror = () => speaking(false); synth.speak(line);};
  const now = () => {const story = [...container.querySelectorAll('.is-words')].find(e => e.offsetParent), panel = container.querySelector('.qs-overlay:not([hidden]) .qs-panel'); if (story) return story.textContent; if (panel) return [...panel.querySelectorAll('h2, .wm-lead, .qs-panel > p, .qs-rules li')].filter(e => e.offsetParent).map(e => e.textContent.trim().replace(/([^.!?])$/, '$1.')).join(' '); return container.querySelector('[data-message]')?.textContent || '';};
  // A new question on the log is read after the message, unless the message already says it. The mill's log is only the row the stones are on.
  const question = text => {const sum = container.querySelector('.gc-sum:not(.done)'); if (!sum || !sum.offsetParent || container.querySelector('.gm-stone') || container.querySelector('.qs-overlay:not([hidden])')) return ''; const copy = sum.cloneNode(true); copy.querySelectorAll('small').forEach(e => e.remove()); const words = copy.textContent.replace(/\s+/g, ' ').trim(); return text.includes(words) || /\d.*\?\s*$/.test(text) ? '' : ' '+words;};
  const button = document.createElement('button'); button.type = 'button'; button.className = 'qs-tool gc-voice'; const show = () => {button.innerHTML = svg('<path d="M4 5.5C7 4.5 10 5 12 7c2-2 5-2.5 8-1.5V18c-3-1-6-.5-8 1.5C10 17.5 7 17 4 18zM12 7v12.5"/>'); button.setAttribute('aria-pressed', String(on)); button.setAttribute('aria-label', 'Read to me: '+(on ? 'on' : 'off')); button.title = 'Read to me'; button.append(Object.assign(document.createElement('span'), {textContent:'Read to me'}));};
  show(); tools.prepend(button); button.addEventListener('click', () => {on = !on; try {localStorage.setItem(VOICE, on ? 'on' : 'off');} catch {} show(); if (on) {last = now(); speak(last+question(last));} else {synth.cancel(); speaking(false);}});
  // Several things change at once, so wait a moment and then read what is showing.
  let wait = 0; const watch = new MutationObserver(list => {if (!on || list.every(m => button.contains(m.target))) return; clearTimeout(wait); wait = setTimeout(() => {const text = now(); if (text && text !== last) {last = text; speak(text+question(text));}}, 90);}); watch.observe(container, {childList:true, subtree:true, characterData:true});
  return () => {dead = true; clearTimeout(wait); watch.disconnect(); synth.cancel(); speaking(false); synth.removeEventListener?.('voiceschanged', choose);};
}
