// Keys of the Kingdom typing engine: keyboard layout, finger guide, line typing and scoring.
// No DOM use, so it can be tested in Node.

export const FINGERS = {
  lp:'left pinky', lr:'left ring finger', lm:'left middle finger', li:'left pointer finger',
  ri:'right pointer finger', rm:'right middle finger', rr:'right ring finger', rp:'right pinky', th:'thumb'
};
const FINGER_KEYS = {
  lp:'1qaz', lr:'2wsx', lm:'3edc', li:'45rtfgvb', ri:'67yuhjnm', rm:'8ik,', rr:'9ol.', rp:"0p;'/", th:' '
};
const FINGER_OF = {};
for (const [finger, keys] of Object.entries(FINGER_KEYS)) for (const k of keys) FINGER_OF[k] = finger;

// Characters typed with Shift, and the key they live on.
const SHIFTED = {'!':'1', '@':'2', '#':'3', '$':'4', '%':'5', '&':'7', '?':'/', '"':"'", ':':';', '<':',', '>':'.'};

// Keyboard guide layout in key units. x is the left edge; row 0 is the number row.
export const KEY_ROWS = [
  {row:0, x:.5, keys:'1234567890'},
  {row:1, x:1, keys:'qwertyuiop'},
  {row:2, x:1.25, keys:"asdfghjkl;'"},
  {row:3, x:1.75, keys:'zxcvbnm,./'}
];
export const SPECIAL_KEYS = [
  {id:'shift-left', label:'shift', row:3, x:0, w:1.65, finger:'lp'},
  {id:'shift-right', label:'shift', row:3, x:11.85, w:1.65, finger:'rp'},
  {id:' ', label:'space', row:4, x:3.75, w:5.5, finger:'th'}
];
export const KEYBOARD_WIDTH = 13.5;

const LEFT_HAND = new Set(['lp', 'lr', 'lm', 'li']);

// Which key, finger and Shift key make a character.
export function keyFor(char) {
  let base = char, shift = false;
  if (SHIFTED[char]) {base = SHIFTED[char]; shift = true;}
  else if (char !== char.toLowerCase()) {base = char.toLowerCase(); shift = true;}
  const finger = FINGER_OF[base];
  if (!finger) return null;
  // Capitals use the Shift key on the other hand.
  const shiftKey = shift ? (LEFT_HAND.has(finger) ? 'shift-right' : 'shift-left') : null;
  return {key:base, finger, shift:shiftKey};
}

export function fingerName(char) {
  const k = keyFor(char);
  return k ? FINGERS[k.finger] : '';
}

// True when every character of text can be typed with the unlocked keys.
export function usesOnly(text, unlocked, {shift = false} = {}) {
  const keys = new Set(unlocked);
  return [...text].every(c => {
    const k = keyFor(c);
    return k && keys.has(k.key) && (!k.shift || shift);
  });
}

// One line to type. strict lines need the exact case; others accept either case.
export function createLine(text, {strict = false} = {}) {
  return {text, strict, pos:0, missed:new Set(), done:text.length === 0};
}

export function nextChar(line) {
  return line.done ? '' : line.text[line.pos];
}

// Feed one KeyboardEvent.key. Returns what happened.
export function press(line, key) {
  if (line.done || typeof key !== 'string' || key.length !== 1) return {type:'ignored'};
  const want = line.text[line.pos];
  const ok = line.strict ? key === want : key.toLowerCase() === want.toLowerCase();
  if (!ok) {
    line.missed.add(line.pos);
    return {type:'wrong', key, want};
  }
  line.pos++;
  line.done = line.pos >= line.text.length;
  return {type:'correct', char:want, done:line.done, progress:line.pos / line.text.length};
}

// Chapter totals. Accuracy counts letters typed right on the first try.
// Speed only counts the gaps between keys inside a line, so story pauses don't slow it down.
const MAX_GAP = 2;
export function createTally() {
  return {chars:0, firstTry:0, wrong:0, spans:0, seconds:0, last:null};
}
export function startLine(tally) {
  tally.last = null;
}
export function record(tally, line, result, now) {
  if (result.type === 'ignored') return;
  if (tally.last !== null) {
    const gap = Math.min(MAX_GAP, Math.max(0, now - tally.last));
    tally.seconds += gap;
    if (result.type === 'correct') tally.spans++;
  }
  tally.last = now;
  if (result.type === 'wrong') {tally.wrong++; return;}
  tally.chars++;
  if (!line.missed.has(line.pos - 1)) tally.firstTry++;
}

export function accuracy(tally) {
  return tally.chars ? tally.firstTry / tally.chars : 1;
}

// Words per minute, where a word is five keys. Null until there is enough typing to judge.
export function wordsPerMinute(tally) {
  if (tally.seconds < 3 || tally.spans < 5) return null;
  return tally.spans / 5 / (tally.seconds / 60);
}

export function starsFor(acc) {
  return acc >= .95 ? 3 : acc >= .85 ? 2 : 1;
}

// The 0–5 score the arcade turns into XP.
export function arcadeScore(acc) {
  return acc >= .97 ? 5 : acc >= .92 ? 4 : acc >= .85 ? 3 : acc >= .75 ? 2 : 1;
}
