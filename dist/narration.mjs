// One active game owns narration. Only fetch the clips it actually needs.
import {recordedVoice} from './sound.mjs';
import {recordings} from './narration-lines.mjs';

const stories = {
  'cloud-isles':'isles', 'sleeping-city':'city', 'letter-run':'letter', 'goose-chase':'goose'
};
const preference = 'kh-royals-narration-v1';
let enabled = true, game, current, playing;
const banks = new Map();
try {
  const saved = localStorage.getItem(preference) ?? localStorage.getItem('kh-royals-goose-chase-voice-v1');
  enabled = saved !== 'off';
} catch {}

export function narrationEnabled() {return enabled;}
export function setNarration(on) {
  enabled = on;
  try {localStorage.setItem(preference, on ? 'on' : 'off');} catch {}
  if (enabled) replayNarration();
  else playing?.stop();
}
export function stopNarration() {
  playing?.stop();
  current = playing = null;
}
export function openNarration(id) {
  stopNarration();
  banks.clear();
  // These games have their own listening and replay controls.
  game = id === 'word-winch' || id === 'keys-of-the-kingdom' ? null : id;
  return Boolean(game);
}
export function replayNarration() {
  if (current) play(current);
  else if (game) welcome();
}
function play(line) {
  const {bank, keys, ended} = line;
  if (!banks.has(bank)) banks.set(bank, recordedVoice('voices/'+bank+'.mp3', recordings[bank]));
  playing = banks.get(bank);
  playing.play(keys, () => {}, {gap:bank === 'math' ? .018 : .32, ended});
}
function read(bank, keys, ended) {
  if (!game || !recordings[bank] || !keys.length || !keys.every(k => Object.hasOwn(recordings[bank], k))) return;
  stopNarration();
  current = {bank, keys, ended};
  if (enabled) play(current);
}
export function welcome() {
  if (game && !current) read(game, [game]);
}
export function promptLine(key, ended, bank = game) {
  read(bank, [key], ended);
}
export function storyPage(text) {
  read(stories[game], [text]);
}
export function feedback(key, question) {
  if (game) read('praise', [key], question ? () => readMath(question) : undefined);
}
export function placeIntro(text, ended) {
  if (game !== 'goose-chase') return;
  const last = 'There’s a light in the old barn. One more dash!';
  read('places', text.startsWith(last+' ') ? [last, text.slice(last.length+1)] : [text], ended);
}
export function readMath(words) {
  if (game === 'goose-chase') read('math', words);
}
