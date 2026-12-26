// Leo's Letter Run: what there is to type, how typing is scored, how fast the ink follows, and which keys a player
// needs to practice. No page and no drawing here, so it can be tested in Node.
//
// There are five routes of five miles. A mile is a list of items: single keys, words, sentences or addresses. Every
// right key moves Leo on, and a wrong one waits for the right one, so Backspace is never needed.
import {keyFor} from './keys-engine.mjs';
import {WORDS, SENTENCES, NEIGHBORS, STREETS, SHOPS, POSTCARDS, LETTER} from './letter-words.mjs';

// ---------- Keys ----------
export const HOME = 'asdfghjkl;', TOP = 'qwertyuiop', BOTTOM = 'zxcvbnm,.', LETTERS = 'abcdefghijklmnopqrstuvwxyz', DIGITS = '1234567890';
// New keys come one paw at a time, starting from the home keys.
const FIRST = {home:'fjdksla;gh', top:'ruieowpqty', bottom:'vmc,x.zbn', digits:'4738291056'};
const LEFT = new Set(['lp', 'lr', 'lm', 'li']);
export const isLeft = char => LEFT.has(keyFor(char)?.finger);

// ---------- The routes ----------
// keys: what the on-screen keyboard lights up. strict: capitals count. rows: 5 shows the number row.
const mile = (name, keys, intro, more = {}) => ({name, keys, intro, strict:false, numbers:false, ...more});
export const ROUTES = [
  {id:'road', miles:[
    mile('The home row', HOME, 'Rest your fingers on <b>A S D F</b> and <b>J K L ;</b>. Can you feel the bumps on F and J?'),
    mile('The top row', HOME+TOP, 'Now reach up! After each key, your finger goes back home.'),
    mile('The bottom row', HOME+TOP+BOTTOM, 'Reach down this time, then back home again.'),
    mile('Capital letters', LETTERS+'?', 'Hold <b>Shift</b> with one paw, and press the letter with the other.', {strict:true}),
    mile('The number row', LETTERS+DIGITS, 'The biggest reach of all. Stretch up to the numbers!', {numbers:true})
  ]},
  {id:'roofs', miles:[
    mile('Home row words', HOME+' ', 'Type the word to cross the roof, then press <b>space</b> to jump!'),
    mile('Top row words', HOME+TOP+' ', 'Longer roofs up here. Remember: <b>space</b> is jump!'),
    mile('Every letter', LETTERS+' ', 'Now any letter at all could come along.'),
    mile('Names', LETTERS+' ', 'Names start with a capital. Hold <b>Shift</b> for the first letter.', {strict:true}),
    mile('Long words', LETTERS+' ', 'Big words, long roofs. Take them one letter at a time.')
  ]},
  {id:'mine', miles:[
    mile('First phrases', HOME+' ', 'Every key you press pushes the cart. All aboard!'),
    mile('Longer phrases', HOME+TOP+' ', 'Keep a steady beat, and the cart will roll smoothly.'),
    mile('Periods and commas', LETTERS+',. ', 'Watch for commas and periods. They count too!'),
    mile('True facts', LETTERS+',. ', 'Real sentences, with a capital at the start and a period at the end.', {strict:true}),
    mile('Riddles', LETTERS+'\'"?!,. ', 'Can you guess the answer before you type it?', {strict:true, numbers:true})
  ]},
  {id:'street', miles:[
    mile('Names', LETTERS+' ', 'Write each neighbor’s name on the envelope. Both names need a capital.', {strict:true}),
    mile('House numbers', LETTERS+DIGITS+' ', 'A number, then the street. Leo will find the door!', {strict:true, numbers:true}),
    mile('Full addresses', LETTERS+DIGITS+', ', 'The name, a comma, the number, and the street.', {strict:true, numbers:true}),
    mile('Shops and signs', LETTERS+DIGITS+',.\'/!&#$ ', 'Look up at the number keys. Shift turns them into <b>#</b>, <b>$</b> and <b>&amp;</b>.', {strict:true, numbers:true}),
    mile('Postcards', LETTERS+DIGITS+',.\'?!&: ', 'A whole postcard! Every mark matters.', {strict:true, numbers:true})
  ]},
  {id:'blot', miles:[
    mile('Hiccup!', LETTERS+',.; ', 'He’s full of stolen letters! Bat his ink back to make him hiccup them up.'),
    mile('A mouthful', LETTERS+' ', 'Now he’s spitting out whole words. Type each one, then press <b>space</b> to swing!'),
    mile('The long story', LETTERS+',. ', 'Whole sentences this time. He’s nearly out of mail!', {strict:true}),
    mile('Lost and found', LETTERS+DIGITS+', ', 'These are the last addresses in there. Get them all back!', {strict:true, numbers:true}),
    mile('The letter', LETTERS+',. ', 'He looks so sad. Wait… has anyone ever written to <i>him</i>?', {strict:true})
  ]}
];
export const MILES = 5;

// ---------- What to type ----------
const pick = (rng, options) => options[Math.floor(rng() * options.length)];
function shuffled(rng, options) {
  const out = options.slice();
  for (let i = out.length - 1; i > 0; i--) {const j = Math.floor(rng() * (i + 1)); [out[i], out[j]] = [out[j], out[i]];}
  return out;
}
// Trickier things are likelier to be picked, but never certain. trouble(key) runs from 0 (easy) to 1 (always missed).
function choose(rng, options, trouble) {
  const weight = options.map(o => {let w = 1; for (const c of new Set(o)) w += 3 * trouble(keyFor(c)?.key); return w;});
  let at = rng() * weight.reduce((a, b) => a + b, 0);
  return options.findIndex((_, i) => (at -= weight[i]) < 0);
}
// Different options until about `total` keys are used up.
function fill(rng, options, total, trouble) {
  const left = options.slice(), out = []; let keys = 0;
  while (left.length && (keys < total || out.length < 3)) {const i = Math.max(0, choose(rng, left, trouble)); out.push(left[i]); keys += left[i].length; left.splice(i, 1);}
  return out;
}
// Each new key once in teaching order, then a shuffled bag with no key twice running.
function keyDrill(rng, intro, bag) {
  const out = [...intro]; let left = shuffled(rng, bag);
  while (left.length) {
    let i = left.findIndex(k => k !== out.at(-1) && k !== out.at(-2));
    if (i < 0) i = left.findIndex(k => k !== out.at(-1));
    if (i < 0) {const at = out.findIndex((k, n) => n > 0 && k !== left[0] && out[n - 1] !== left[0]); if (at < 0) break; out.splice(at, 0, left[0]); i = 0;}
    else out.push(left[i]);
    left.splice(i, 1);
  }
  return out;
}
const times = (keys, n) => [...keys].flatMap(k => Array(n).fill(k));
const extra = (rng, keys, n, trouble) => Array.from({length:n}, () => keys[Math.max(0, choose(rng, [...keys], trouble))]);
const number = rng => 1 + Math.floor(rng() * 98);

export function makeMile(rng, route, at, trouble = () => 0) {
  const kind = ROUTES[route].id, m = ROUTES[route].miles[at];
  let items = [], doors = null;
  if (kind === 'road') {
    const upper = shuffled(rng, [...LETTERS.toUpperCase()]);
    items = [
      () => keyDrill(rng, FIRST.home, [...times(HOME, 2), ...extra(rng, HOME, 4, trouble)]),
      () => keyDrill(rng, FIRST.top, [...times(TOP, 2), ...extra(rng, HOME+TOP, 8, trouble)]),
      () => keyDrill(rng, FIRST.bottom, [...times(BOTTOM, 2), ...extra(rng, HOME+TOP+BOTTOM, 10, trouble)]),
      () => keyDrill(rng, ['F', 'J', 'd', 'K'], [...upper.slice(0, 20), ...extra(rng, LETTERS, 8, trouble), '?', '?']),
      () => keyDrill(rng, FIRST.digits, [...times(DIGITS, 2), ...extra(rng, LETTERS, 6, trouble)])
    ][at]();
  } else if (kind === 'roofs') items = fill(rng, WORDS[at], [52, 62, 68, 68, 84][at], trouble).map(w => w+' ');
  else if (kind === 'mine') items = fill(rng, SENTENCES[at], [84, 112, 124, 136, 150][at], trouble);
  else if (kind === 'street') {
    doors = shuffled(rng, NEIGHBORS.map((_, i) => i)).slice(0, [7, 6, 5, 5, 4][at]);
    const streets = shuffled(rng, STREETS), shops = shuffled(rng, SHOPS), cards = shuffled(rng, POSTCARDS);
    if (at === 3) doors = shops.slice(0, 5).map(s => s[1]);
    // Two shops can share a neighbor, but one door is enough for a mile.
    if (at === 3) {const seen = new Set(), some = shops.filter(s => !seen.has(s[1]) && seen.add(s[1])).slice(0, 5); doors = some.map(s => s[1]); items = some.map(s => s[0].replace('{n}', number(rng)));}
    else items = doors.map((d, i) => {
      const who = NEIGHBORS[d].name, n = number(rng), street = streets[i];
      return at === 0 ? who : at === 1 ? n+' '+street : at === 2 ? who+', '+n+' '+street : cards[i][0].replace('{who}', who).replace('{n}', n).replace('{street}', street);
    });
  } else items = [
    () => keyDrill(rng, shuffled(rng, [...LETTERS]).slice(0, 12), extra(rng, LETTERS+',.;', 20, k => Math.min(1, trouble(k) * 3))),
    () => fill(rng, [...WORDS[1], ...WORDS[2], ...WORDS[4]], 66, k => Math.min(1, trouble(k) * 2)).map(w => w+' '),
    () => fill(rng, SENTENCES[3], 100, k => Math.min(1, trouble(k) * 2)),
    () => {doors = shuffled(rng, NEIGHBORS.map((_, i) => i)).slice(0, 4); const streets = shuffled(rng, STREETS); return doors.map((d, i) => NEIGHBORS[d].name+', '+number(rng)+' '+streets[i]);},
    () => LETTER.slice()
  ][at]();
  return {route, index:at, name:m.name, intro:m.intro, keys:m.keys, strict:m.strict, numbers:m.numbers, items, doors};
}
export const lengthOf = items => items.reduce((n, s) => n + s.length, 0);

// ---------- Typing ----------
// A longer pause than this is a rest, not slow typing.
const REST = 4;
export function createTrack(items, {strict = false} = {}) {
  return {items, strict, item:0, pos:0, done:!items.length, fumbled:false, keys:0, clean:0, wrong:0, streak:0, best:0, spans:0, seconds:0, last:null, log:{}};
}
export const wanted = t => t.done ? '' : t.items[t.item][t.pos];
// Feeds in one character. `now` is in seconds. hit: {item, pos, char, last (the item's last key), done (the mile's)}
export function type(t, key, now) {
  if (t.done || typeof key !== 'string' || key.length !== 1) return {type:'none'};
  const char = wanted(t), right = t.strict ? key === char : key.toLowerCase() === char.toLowerCase(), at = keyFor(char).key, row = t.log[at] ??= [0, 0];
  if (t.last !== null) {t.seconds += Math.min(REST, Math.max(0, now - t.last)); if (right) t.spans++;}
  t.last = now;
  if (!right) {
    t.wrong++; t.streak = 0;
    if (!t.fumbled) {t.fumbled = true; row[1]++;}
    return {type:'miss', item:t.item, pos:t.pos, char, key};
  }
  const hit = {type:'hit', item:t.item, pos:t.pos, char, clean:!t.fumbled, last:false, done:false};
  row[0]++; t.keys++;
  if (t.fumbled) t.fumbled = false; else {t.clean++; t.streak++; t.best = Math.max(t.best, t.streak);}
  if (++t.pos >= t.items[t.item].length) {hit.last = true; t.item++; t.pos = 0; if (t.item >= t.items.length) {t.done = hit.done = true; t.item = t.items.length - 1; t.pos = t.items[t.item].length;}}
  return hit;
}
export const accuracy = t => t.keys ? t.clean / t.keys : 1;
// Words a minute, where a word is five keys. Null until there is enough to judge.
export function speed(t) {return t.spans < 8 || t.seconds < 2 ? null : t.spans / 5 / (t.seconds / 60);}
export const CROWN = .95;
export const crowned = t => accuracy(t) >= CROWN;
export const percent = n => Math.floor(n * 100 + 1e-9);
// How well a mile went, in words.
export function report(t) {
  const wpm = speed(t), slips = t.keys - t.clean;
  return {accuracy:accuracy(t), percent:percent(accuracy(t)), wpm:wpm === null ? null : Math.round(wpm), crown:crowned(t), slips, best:t.best,
    missed:Object.entries(t.log).filter(([, [, m]]) => m > 0).sort((a, b) => b[1][1] - a[1][1]).slice(0, 3).map(([k]) => k)};
}

// ---------- The ink behind ----------
// It keeps to a share of the player's own speed, so it is a chase for a beginner and for a quick typist too. Stroll has
// no chase. `usual` is how many keys a second this player typed on earlier miles. gap runs from 1 (far) to 0 (caught).
export const PACES = {stroll:0, trot:.62, gallop:.84};
export const PUSH = .07, AFTER = .75;
export const createChase = (pace, usual = null) => ({share:PACES[pace] ?? 0, usual:usual || .9, gap:1, caught:0});
export function chasePace(ch, t) {
  const live = t.seconds > 1 ? t.spans / t.seconds : ch.usual;
  return Math.max(.3, ch.usual + (live - ch.usual) * Math.min(1, t.keys / 20)) * ch.share;
}
// Returns true at the moment the ink catches up.
export function chase(ch, t, dt) {
  if (!ch.share || !t.keys || t.done) return false;
  ch.gap -= dt * PUSH * chasePace(ch, t);
  if (ch.gap > 0) return false;
  ch.gap = AFTER; ch.caught++; t.streak = 0;
  return true;
}
export const outrun = ch => {ch.gap = Math.min(1, ch.gap + PUSH);};

// ---------- What this player finds tricky ----------
// {key: [times typed, times missed]}. Old numbers fade, so this follows how things are going now.
export function cleanLog(saved) {
  const out = {};
  for (const [k, row] of Object.entries(saved && typeof saved === 'object' ? saved : {})) if (k.length === 1 && Array.isArray(row) && row.every(n => Number.isFinite(n) && n >= 0)) out[k] = [row[0], Math.min(row[0] + 1, row[1])];
  return out;
}
export function addLog(log, more) {
  const out = {...log};
  for (const [k, [typed, missed]] of Object.entries(more)) {
    let [a, b] = out[k] || [0, 0]; a += typed; b += missed;
    if (a > 40) {b *= 40 / a; a = 40;}
    out[k] = [a, b];
  }
  return out;
}
// From 0 (easy, or not tried yet) to 1. A single slip on a new key doesn't count for much.
export const troubleWith = log => k => {const row = log[k]; return row ? Math.min(1, 2.5 * row[1] / (row[0] + 4)) : 0;};
export const trickiest = (log, n = 5) => Object.entries(log).filter(([k, [typed, missed]]) => k !== ' ' && missed >= 1.5 && missed / Math.max(1, typed) >= .08)
  .sort((a, b) => b[1][1] / (b[1][0] + 4) - a[1][1] / (a[1][0] + 4)).slice(0, n).map(([k]) => k);

// ---------- Saying it aloud ----------
const SPOKEN = {' ':'space', ';':'semicolon', ',':'comma', '.':'period', '?':'question mark', '!':'exclamation point', "'":'apostrophe', '"':'quotation mark', '&':'and sign', '#':'number sign', '$':'dollar sign', '/':'slash', ':':'colon'};
export const spoken = char => SPOKEN[char] || (/[A-Z]/.test(char) ? 'capital '+char : char);
