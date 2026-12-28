import {launchShell, svg, plural} from './quest-shell.mjs';
import {loadPainting} from './painted-art.mjs';
import {CHAPTERS, COLORS, ABC, runs, codeText, sameCode, lanternValues, lanternsFor, lanternSum, shift, withChecks, oddRows, oddCols} from './codebreaker-engine.mjs';

// Royal Codebreaker: a coding game about how information is written down and sent. Picture codes, lantern numbers,
// shift ciphers and the spy's grid, each played in the shared quest shell.
const KEY = '<path d="M14.5 9.5a4.5 4.5 0 1 1-8.2 2.6L3 15.4V19h3.6l.9-.9V16h2.1l1-1v-2.1l.6-.6A4.5 4.5 0 0 1 14.5 9.5z"/><circle cx="17.5" cy="6.5" r="1.4"/>';
const LANTERN = '<path d="M9 4h6M10 4V2.5h4V4M7 7h10l-1 11H8z"/><path d="M8 18h8v2.5H8zM12 10v4"/>';
const SCROLL = '<path d="M6 4h11a2 2 0 0 1 0 4H8m-2-4a2 2 0 0 0 0 4h1v10a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-1H10v1a2 2 0 0 1-2 2"/>';
const GRID = '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/>';
const BRUSH = '<path d="M18.5 3.5 9 13l2 2 9.5-9.5a1.4 1.4 0 0 0-2-2zM9 13c-2.5 0-4 1.6-4 4 0 1.2-.7 2.1-2 2.5 4 1.3 8-.2 8-4.5"/>';
const esc = s => String(s).replace(/[&<>"]/g, ch => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[ch]));
const ink = c => c === 'black' || c === 'purple' || c === 'blue' || c === 'red' ? '#fff' : '#1c1630';
const chip = ([n, c]) => '<span class="cb-chip" style="--c:'+COLORS[c]+';--t:'+ink(c)+'" title="'+n+' '+c+'"><b>'+n+'</b><i>'+c+'</i></span>';
const chips = code => '<span class="cb-chips" aria-label="'+codeText(code)+'">'+code.map(chip).join('')+'</span>';

// ---------- Picture codes ----------
function bannerHTML(rows, paintable) {
  const w = rows[0].length;
  return '<div class="cb-banner" style="--w:'+w+'">'+rows.map((row, y) => row.map((c, x) =>
    paintable ? '<button type="button" class="cb-cell" data-cell="'+x+','+y+'" aria-label="Row '+(y + 1)+', square '+(x + 1)+', '+(c || 'blank')+'"'+(c ? ' style="--c:'+COLORS[c]+'"' : '')+'></button>'
      : '<span class="cb-cell" style="--c:'+COLORS[c]+'"></span>').join('')).join('')+'</div>';
}
function mountPaint(stage, level, api) {
  const w = level.rows[0].length, h = level.rows.length;
  let paint = level.rows.map(r => r.map(() => '')), brush = level.colors[0], down = null, done = false;
  stage.innerHTML = '<div class="cb-paint"><div class="cb-codes"><h3>The code</h3>'+level.codes.map((code, y) =>
    '<div class="cb-code" data-row="'+y+'"><span class="cb-rn">'+(y + 1)+'</span>'+chips(code)+'</div>').join('')+'</div>'+
    '<div class="cb-pole-wrap"><div class="cb-pole"></div><div data-banner></div></div>'+
    '<div class="cb-tools"><div class="cb-palette" role="group" aria-label="Paint colours">'+level.colors.map(c =>
      '<button type="button" class="cb-swatch" data-color="'+c+'" style="--c:'+COLORS[c]+'" aria-pressed="'+(c === brush)+'">'+svg(BRUSH)+'<span>'+c+'</span></button>').join('')+'</div>'+
    '<div class="cb-go"><button type="button" class="qs-btn" data-cb="wipe">Clear</button><button type="button" class="button gold" data-cb="check">Hang it</button></div></div></div>';
  const box = stage.querySelector('[data-banner]');
  const draw = () => {box.innerHTML = bannerHTML(paint, !done);};
  // Paint one square in place, so a drag keeps going and keyboard focus stays put.
  const setCell = (x, y) => {
    if (done || paint[y][x] === brush) return;
    paint[y][x] = brush; api.sound.place(); api.touch();
    const b = box.querySelector('[data-cell="'+x+','+y+'"]');
    b.style.setProperty('--c', COLORS[brush]);
    b.setAttribute('aria-label', 'Row '+(y + 1)+', square '+(x + 1)+', '+brush);
  };
  draw();
  const cellAt = e => {const t = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('[data-cell]'); return t && box.contains(t) ? t.dataset.cell.split(',').map(Number) : null;};
  box.addEventListener('pointerdown', e => {const at = cellAt(e); if (!at) return; down = at; e.preventDefault(); setCell(...at);});
  // A quick swipe can skip squares between two pointer moves, so paint every square on the line between them.
  box.addEventListener('pointermove', e => {
    if (!down) return;
    const at = cellAt(e);
    if (!at) return;
    const steps = Math.max(Math.abs(at[0] - down[0]), Math.abs(at[1] - down[1]));
    for (let i = 1; i <= steps; i++) setCell(Math.round(down[0] + (at[0] - down[0]) * i / steps), Math.round(down[1] + (at[1] - down[1]) * i / steps));
    down = at;
  });
  const up = () => {down = null;};
  window.addEventListener('pointerup', up);
  box.addEventListener('keydown', e => {if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset.cell) {e.preventDefault(); setCell(...e.target.dataset.cell.split(',').map(Number));}});
  stage.addEventListener('click', e => {
    const sw = e.target.closest('[data-color]');
    if (sw) {brush = sw.dataset.color; api.sound.click(); stage.querySelectorAll('[data-color]').forEach(b => b.setAttribute('aria-pressed', String(b === sw))); return;}
    const act = e.target.closest('[data-cb]')?.dataset.cb;
    if (act === 'wipe' && !done) {paint = level.rows.map(r => r.map(() => '')); api.sound.pop(); draw(); stage.querySelectorAll('.cb-code').forEach(r => r.classList.remove('cb-off', 'cb-ok'));}
    if (act === 'check' && !done) check();
  });
  function check() {
    if (paint.some(r => r.includes(''))) {api.say('Paint every square first. '+plural(paint.flat().filter(c => !c).length, 'square')+' still blank.'); api.sound.nope(); return;}
    const wrong = level.codes.map((code, y) => sameCode(runs(paint[y]), code) ? -1 : y).filter(y => y >= 0);
    stage.querySelectorAll('.cb-code').forEach((r, y) => {r.classList.toggle('cb-off', wrong.includes(y)); r.classList.toggle('cb-ok', !wrong.includes(y));});
    if (wrong.length) {api.miss(wrong.length === 1 ? 'Row '+(wrong[0] + 1)+' doesn’t match its code yet.' : 'Rows '+wrong.map(y => y + 1).join(' and ')+' don’t match their codes yet.', 'Tip: read the code from left to right. The first number is how many squares of the first colour.'); return;}
    done = true; draw(); box.querySelector('.cb-banner').classList.add('cb-hung');
    api.win({stat:api.tries(), praise:level.picture ? 'It’s a '+level.picture+'! You cracked the picture code.' : 'The banner matches the code!', note:'Every square in the right place.'});
  }
  return {destroy() {window.removeEventListener('pointerup', up);}, show() {paint = level.rows.map(r => r.slice()); draw(); stage.querySelectorAll('.cb-code').forEach(r => r.classList.add('cb-ok'));},
    shown:'Here is the painted banner. Check each row against its code, then press Hang it.'};
}
function mountPick(stage, level, api) {
  let left = level.rows.length;
  stage.innerHTML = '<div class="cb-pick"><div class="cb-pole-wrap"><div class="cb-pole"></div>'+bannerHTML(level.rows, false)+'</div><div class="cb-choices">'+level.rows.map((row, y) =>
    '<div class="cb-choice-row" data-row="'+y+'"><span class="cb-rn">'+(y + 1)+'</span><div class="cb-options">'+level.options[y].map((o, i) =>
      '<button type="button" class="cb-option" data-opt="'+y+','+i+'">'+chips(o)+'</button>').join('')+'</div></div>').join('')+'</div></div>';
  stage.addEventListener('click', e => {
    const b = e.target.closest('[data-opt]');
    if (!b || b.disabled) return;
    const [y, i] = b.dataset.opt.split(',').map(Number);
    if (sameCode(level.options[y][i], runs(level.rows[y]))) {
      api.sound.yes(); api.touch();
      stage.querySelectorAll('[data-opt^="'+y+',"]').forEach(x => {x.disabled = true; if (x !== b) x.classList.add('cb-faded');});
      b.classList.add('cb-right'); left--;
      if (!left) api.win({stat:api.tries(), praise:'Every row has its code. The message is ready to send!', note:'Every code matched.'});
      else api.say('Row '+(y + 1)+' is right!', 'right');
    } else {
      b.disabled = true; b.classList.add('cb-wrong');
      api.miss('Not that one for row '+(y + 1)+'. Count the squares of each colour again.', 'Tip: count from the left. The first number is how many squares of the first colour.');
    }
  });
  return {show() {level.rows.forEach((row, y) => {const i = level.options[y].findIndex(o => sameCode(o, runs(row))); stage.querySelector('[data-opt="'+y+','+i+'"]')?.classList.add('cb-hint');});},
    shown:'The right code for each row is marked. Tap them to finish.'};
}
function mountSpot(stage, level, api) {
  stage.innerHTML = '<div class="cb-pick"><div class="cb-pole-wrap"><div class="cb-pole"></div>'+bannerHTML(level.rows, false)+'</div><div class="cb-choices">'+level.codes.map((code, y) =>
    '<button type="button" class="cb-spot" data-spot="'+y+'"><span class="cb-rn">'+(y + 1)+'</span>'+chips(code)+'</button>').join('')+'</div></div>';
  stage.addEventListener('click', e => {
    const b = e.target.closest('[data-spot]');
    if (!b || b.disabled) return;
    const y = Number(b.dataset.spot);
    if (y === level.bad) {b.classList.add('cb-right'); stage.querySelectorAll('[data-spot]').forEach(x => {x.disabled = true;}); api.win({stat:api.tries(), praise:'Found it! Row '+(y + 1)+'’s code was muddled. The real code is '+codeText(runs(level.rows[y]))+'.', note:'You checked every row.', delay:1400});}
    else {b.disabled = true; b.classList.add('cb-ok'); api.miss('Row '+(y + 1)+' matches its code. Keep checking.', 'Tip: count each colour block in the banner row and compare it with the code.');}
  });
  return {show() {stage.querySelector('[data-spot="'+level.bad+'"]')?.classList.add('cb-hint');}, shown:'The muddled row is marked. Compare it with the banner, then tap it.'};
}

// ---------- Lantern numbers ----------
function lightLanterns(stage) {
  // Keep the SVG for both states until the matched pair is ready.
  Promise.all(['dark','lit'].map(state => loadPainting('codebreaker/lantern-'+state+'.png')))
    .then(images => {if (images.every(Boolean)) stage.classList.add('cb-brass');});
}
function lanternsHTML(lit, locked, small = false) {
  return '<div class="cb-lanterns'+(small ? ' cb-small' : '')+'">'+lit.map((on, i) => {const v = 2 ** (lit.length - 1 - i);
    return locked ? '<span class="cb-lantern'+(on ? ' cb-lit' : '')+'"><span class="cb-glass">'+svg(LANTERN)+'</span><b>'+v+'</b></span>'
      : '<button type="button" class="cb-lantern'+(on ? ' cb-lit' : '')+'" data-lamp="'+i+'" aria-pressed="'+Boolean(on)+'" aria-label="Lantern worth '+v+'"><span class="cb-glass">'+svg(LANTERN)+'</span><b>'+v+'</b></button>';}).join('')+'</div>';
}
const sumText = lit => {const parts = lit.map((on, i) => on ? 2 ** (lit.length - 1 - i) : 0).filter(Boolean); return parts.length ? parts.join(' + ')+' = '+lanternSum(lit) : 'No lanterns lit';};
const alphabetKey = () => '<div class="cb-key" aria-label="Letter key">'+[...ABC].map((ch, i) => '<span><b>'+ch+'</b>'+(i + 1)+'</span>').join('')+'</div>';
function mountLight(stage, level, api) {
  const spell = level.kind === 'spell-send', items = spell ? [...level.word].map(ch => ABC.indexOf(ch) + 1) : level.targets;
  let k = 0, lit = Array(level.count).fill(0), done = false;
  function draw() {
    const target = items[k], sent = done ? items.length : k;
    stage.innerHTML = '<div class="cb-light"><div class="cb-target">'+(spell ? '<small>Send the word</small><div class="cb-word">'+[...level.word].map((ch, i) => '<span class="'+(i < sent ? 'cb-sent' : i === k ? 'cb-now' : '')+'">'+ch+'</span>').join('')+'</div>'
        : '<small>Signal '+(k + 1)+' of '+items.length+'</small><b>'+target+'</b>')+'</div>'+
      lanternsHTML(lit, false)+(level.help || spell ? '<p class="cb-sum" aria-live="polite">'+sumText(lit)+'</p>' : '')+(spell ? alphabetKey() : '')+
      '<div class="cb-go"><button type="button" class="qs-btn" data-cb="dark">All off</button><button type="button" class="button gold" data-cb="send">'+(spell ? 'Send '+level.word[k] : 'Send')+'</button></div></div>';
  }
  draw();
  // Keep focus and the previous glass in place through the lighting transition.
  function updateLights() {
    for (const lamp of stage.querySelectorAll('[data-lamp]')) {
      const on = Boolean(lit[Number(lamp.dataset.lamp)]);
      if (!api.reduced && lamp.classList.contains('cb-lit') !== on) {
        lamp.animate?.([{filter:'brightness(1.65)'},{filter:'brightness(1)'}], {duration:250});
      }
      lamp.classList.toggle('cb-lit', on);
      lamp.setAttribute('aria-pressed', String(on));
    }
    const sum = stage.querySelector('.cb-sum');
    if (sum) sum.textContent = sumText(lit);
  }
  stage.addEventListener('click', e => {
    if (done) return;
    const lamp = e.target.closest('[data-lamp]');
    if (lamp) {const i = Number(lamp.dataset.lamp); lit[i] ^= 1; lit[i] ? api.sound.spark() : api.sound.click(); api.touch(); updateLights(); return;}
    const act = e.target.closest('[data-cb]')?.dataset.cb;
    if (act === 'dark') {lit = lit.map(() => 0); api.sound.pop(); updateLights();}
    if (act === 'send') {
      const want = items[k], got = lanternSum(lit);
      if (got !== want) {api.miss((spell ? level.word[k]+' is '+want+', but your lanterns say ' : 'Your lanterns say ')+got+(spell ? '.' : ', not '+want+'.'), 'Tip: light the biggest lantern that fits, take it away from the number, and carry on with what is left.'); return;}
      api.sound.yes(); k++; lit = lit.map(() => 0);
      if (k === items.length) {done = true; k--; lit = lanternsFor(items[k], level.count); draw(); api.win({stat:api.tries(), praise:spell ? 'The tower across the valley reads '+level.word+'!' : 'All '+items.length+' signals sent!', note:'Every signal was right.'});}
      else {draw(); api.say((spell ? 'Sent! Now '+level.word[k]+'.' : 'Signal sent! Now '+items[k]+'.'), 'right');}
    }
  });
  return {show() {lit = lanternsFor(items[k], level.count); draw();}, shown:'The lanterns for this one are lit. Press Send, then carry on.'};
}
function numberPad() {
  return '<div class="cb-pad" role="group" aria-label="Number pad">'+[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => '<button type="button" data-num="'+n+'">'+n+'</button>').join('')+
    '<button type="button" data-num="back" aria-label="Delete">⌫</button><button type="button" data-num="0">0</button><button type="button" class="cb-ok-key" data-num="ok">OK</button></div>';
}
function mountRead(stage, level, api) {
  let k = 0, typed = '', done = false;
  function draw() {
    stage.innerHTML = '<div class="cb-light"><div class="cb-target"><small>Signal '+(k + 1)+' of '+level.targets.length+'</small><span>What number is it?</span></div>'+
      lanternsHTML(lanternsFor(level.targets[k], level.count), true)+'<output class="cb-answer" aria-live="polite">'+(typed || '?')+'</output>'+numberPad()+'</div>';
  }
  function press(n) {
    if (done) return;
    if (n === 'back') typed = typed.slice(0, -1);
    else if (n === 'ok') return submit();
    else if (typed.length < 2) typed += n;
    api.sound.click(); draw();
  }
  function submit() {
    if (!typed) {api.say('Type the number first.'); return;}
    const want = level.targets[k];
    if (Number(typed) !== want) {typed = ''; draw(); api.miss('Not quite. Add the numbers under the lit lanterns.', 'Tip: only count the lanterns that are glowing.'); return;}
    api.sound.yes(); k++; typed = '';
    if (k === level.targets.length) {done = true; k--; typed = String(want); draw();}
    if (done) api.win({stat:api.tries(), praise:'You read every signal!', note:'Every number was right.'});
    else {draw(); api.say('Yes, '+want+'! Here comes the next signal.', 'right');}
  }
  draw();
  stage.addEventListener('click', e => {const b = e.target.closest('[data-num]'); if (b) press(b.dataset.num);});
  return {key(e) {if (/^[0-9]$/.test(e.key)) {press(e.key); return true;} if (e.key === 'Backspace') {press('back'); return true;} if (e.key === 'Enter') {press('ok'); return true;} return false;},
    show() {typed = String(level.targets[k]); draw();}, shown:'The number is filled in. Press OK, then carry on.', guide:'<span>Type the number · <kbd>Enter</kbd> OK</span>'};
}
function mountSpellRead(stage, level, api) {
  const nums = [...level.word].map(ch => ABC.indexOf(ch) + 1);
  let typed = nums.map(() => ''), at = 0, done = false;
  function draw() {
    stage.innerHTML = '<div class="cb-spell"><div class="cb-signals">'+nums.map((n, i) =>
      '<div class="cb-signal">'+lanternsHTML(lanternsFor(n, level.count), true, true)+'<button type="button" class="cb-letter'+(i === at && !done ? ' cb-at' : '')+'" data-slot="'+i+'" aria-label="Letter '+(i + 1)+(typed[i] ? ', '+typed[i] : ', empty')+'">'+(typed[i] || '')+'</button></div>').join('')+'</div>'+
      alphabetKey()+letterPad()+'<div class="cb-go"><button type="button" class="button gold" data-cb="read">Read it</button></div></div>';
  }
  function put(ch) {if (done) return; typed[at] = ch; at = Math.min(nums.length - 1, at + 1); api.sound.click(); api.touch(); draw();}
  function check() {
    if (typed.includes('')) {api.say('Fill in every letter first.'); api.sound.nope(); return;}
    const wrong = typed.map((ch, i) => ch === level.word[i] ? -1 : i).filter(i => i >= 0);
    if (wrong.length) {wrong.forEach(i => {typed[i] = '';}); at = wrong[0]; draw(); api.miss(plural(wrong.length, 'letter')+' didn’t match. Read those signals again.', 'Tip: add up the lit lanterns, then find that number in the letter key.'); return;}
    done = true; draw(); api.win({stat:api.tries(), praise:'The word is '+level.word+'!', note:'Every letter was right.'});
  }
  draw();
  stage.addEventListener('click', e => {
    const s = e.target.closest('[data-slot]'); if (s) {at = Number(s.dataset.slot); api.sound.click(); draw(); return;}
    const l = e.target.closest('[data-letter]'); if (l) {l.dataset.letter === 'back' ? (typed[at] = '', draw()) : put(l.dataset.letter); return;}
    if (e.target.closest('[data-cb="read"]')) check();
  });
  return {key(e) {const k = e.key.toUpperCase(); if (/^[A-Z]$/.test(k)) {put(k); return true;} if (e.key === 'Backspace') {typed[at] = ''; draw(); return true;} if (e.key === 'Enter') {check(); return true;} return false;},
    show() {typed = [...level.word]; draw();}, shown:'The letters are filled in. Press Read it.', guide:'<span>Type the letters · <kbd>Enter</kbd> Read it</span>'};
}
function letterPad() {
  return '<div class="cb-letters" role="group" aria-label="Letters">'+[...ABC].map(ch => '<button type="button" data-letter="'+ch+'">'+ch+'</button>').join('')+'<button type="button" data-letter="back" aria-label="Delete">⌫</button></div>';
}

// ---------- Roman scrolls ----------
function wheelSVG(k) {
  const R = 130, step = 360 / 26, out = [...ABC].map((ch, i) => {const a = (i * step - 90) * Math.PI / 180; return '<text x="'+(R + Math.cos(a) * 112).toFixed(1)+'" y="'+(R + Math.sin(a) * 112).toFixed(1)+'">'+ch+'</text>';}).join('');
  const inner = [...ABC].map((ch, i) => {const a = (i * step - 90) * Math.PI / 180; return '<text x="'+(R + Math.cos(a) * 76).toFixed(1)+'" y="'+(R + Math.sin(a) * 76).toFixed(1)+'">'+ch+'</text>';}).join('');
  return '<svg class="cb-wheel" viewBox="0 0 260 260" role="img" aria-label="Code wheel set to a shift of '+k+'"><circle cx="130" cy="130" r="128" class="cb-w-out"/><g class="cb-w-letters">'+out+'</g>'+
    '<g class="cb-w-inner" style="transform:rotate('+(-k * step)+'deg)"><circle cx="130" cy="130" r="94" class="cb-w-in"/><g class="cb-w-letters cb-w-code">'+inner+'</g></g>'+
    '<rect x="115" y="3" width="30" height="88" rx="10" class="cb-w-window"/><circle cx="130" cy="130" r="44" class="cb-w-hub"/><text x="130" y="124" class="cb-w-k">'+k+'</text><text x="130" y="146" class="cb-w-kl">shift</text></svg>';
}
function mountScroll(stage, level, api) {
  const encode = level.kind === 'encode', plain = level.word, coded = shift(plain, level.shift);
  const given = encode ? plain : coded, answer = encode ? coded : plain, slots = [...answer].map((ch, i) => ch === ' ' ? -1 : i).filter(i => i >= 0);
  let k = 0, typed = [...answer].map(ch => ch === ' ' ? ' ' : ''), at = slots[0], done = false, wrongAt = [];
  function draw() {
    stage.innerHTML = '<div class="cb-scroll"><div class="cb-wheel-box">'+wheelSVG(k)+'<div class="cb-turn"><button type="button" class="qs-btn" data-turn="-1" aria-label="Turn the wheel back">◀</button><span>Shift <b>'+k+'</b></span><button type="button" class="qs-btn" data-turn="1" aria-label="Turn the wheel on">▶</button></div><p class="cb-pair">A becomes <b>'+ABC[k]+'</b></p></div>'+
      '<div class="cb-parch"><small>'+(encode ? 'Write this in code' : 'The scroll says')+(level.hideShift ? '' : ' · shift '+level.shift)+'</small><div class="cb-given">'+esc(given)+'</div>'+
      (level.clue ? '<div class="cb-clue"><small>Clue</small><b>'+level.clue[0]+'</b> becomes <b>'+level.clue[1]+'</b></div>' : '')+
      '<small>'+(encode ? 'Your code' : 'It means')+'</small><div class="cb-boxes">'+[...answer].map((ch, i) => ch === ' ' ? '<span class="cb-gap"></span>'
        : '<button type="button" class="cb-box'+(i === at && !done ? ' cb-at' : '')+(wrongAt.includes(i) ? ' cb-bad' : '')+'" data-slot="'+i+'" aria-label="Letter '+(slots.indexOf(i) + 1)+(typed[i] ? ', '+typed[i] : ', empty')+'">'+typed[i]+'</button>').join('')+'</div></div>'+
      letterPad()+'<div class="cb-go"><button type="button" class="button gold" data-cb="seal">'+(encode ? 'Seal the scroll' : 'Read it')+'</button></div></div>';
  }
  function put(ch) {if (done) return; typed[at] = ch; wrongAt = wrongAt.filter(i => i !== at); const n = slots.indexOf(at); at = slots[Math.min(slots.length - 1, n + 1)]; api.sound.click(); api.touch(); draw();}
  function back() {if (done) return; if (!typed[at] && slots.indexOf(at) > 0) at = slots[slots.indexOf(at) - 1]; typed[at] = ''; draw();}
  function check() {
    if (slots.some(i => !typed[i])) {api.say('Fill in every letter first.'); api.sound.nope(); return;}
    wrongAt = slots.filter(i => typed[i] !== answer[i]);
    if (wrongAt.length) {at = wrongAt[0]; draw(); api.miss(plural(wrongAt.length, 'letter')+' '+(wrongAt.length === 1 ? 'is' : 'are')+' not right yet. They’re marked in red.',
      k !== level.shift ? 'Tip: check the wheel is turned to the right shift'+(level.hideShift ? ': the clue’s first letter should sit outside its coded letter.' : ' of '+level.shift+'.') : 'Tip: '+(encode ? 'find the letter on the outside, and write the one inside it.' : 'find the scroll letter on the inside, and read the one outside it.')); return;}
    done = true; draw(); api.win({stat:api.tries(), praise:encode ? 'Sealed! Only someone with a shift of '+level.shift+' can read '+coded+'.' : 'It says '+plain+'!', note:'Every letter was right.'});
  }
  draw();
  stage.addEventListener('click', e => {
    const t = e.target.closest('[data-turn]'); if (t) {
      const turn = Number(t.dataset.turn);
      k = (k + turn + 26) % 26; api.sound.tick(); draw();
      const ring = stage.querySelector('.cb-w-inner');
      if (!api.reduced) ring.animate?.([k-turn,k+.06*turn,k].map(i => ({transform:'rotate('+(-i*360/26)+'deg)'})),
        {duration:160, easing:'ease-out'});
      stage.querySelector('[data-turn="'+turn+'"]')?.focus({preventScroll:true});
      return;
    }
    const s = e.target.closest('[data-slot]'); if (s) {at = Number(s.dataset.slot); api.sound.click(); draw(); return;}
    const l = e.target.closest('[data-letter]'); if (l) {l.dataset.letter === 'back' ? back() : put(l.dataset.letter); return;}
    if (e.target.closest('[data-cb="seal"]')) check();
  });
  return {key(e) {const ch = e.key.toUpperCase(); if (/^[A-Z]$/.test(ch)) {put(ch); return true;} if (e.key === 'Backspace') {back(); return true;} if (e.key === 'Enter') {check(); return true;}
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {k = (k + (e.key === 'ArrowLeft' ? -1 : 1) + 26) % 26; api.sound.tick(); draw(); return true;} return false;},
    show() {k = level.shift; typed = [...answer]; wrongAt = []; draw();}, shown:'The wheel is set and the letters are filled in. Check a few on the wheel, then press the gold button.',
    guide:'<span>Type the letters · <kbd>←</kbd><kbd>→</kbd> turn the wheel · <kbd>Enter</kbd> check</span>'};
}

// ---------- The spy's grid ----------
function mountGrid(stage, level, api) {
  const fill = level.kind === 'fill', n = level.size;
  let grid = fill ? withChecks(level.data).map((r, y) => r.map((v, x) => (x === n || y === n) ? 0 : v)) : level.grid.map(r => r.slice()), done = false, hint = null;
  const missed = new Set();
  const count = (list) => list.reduce((s, v) => s + v, 0);
  function draw() {
    const odd = oddRows(grid), oddC = oddCols(grid), cells = [];
    grid.forEach((row, y) => {
      row.forEach((v, x) => {
        const check = x === n || y === n, active = fill ? check && !done : !done;
        const cls = 'cb-tile'+(v ? ' cb-gold' : '')+(check ? ' cb-check' : '')+(missed.has(x+','+y) ? ' cb-miss' : '')+(hint && hint[0] === x && hint[1] === y ? ' cb-hint' : '')+(done && !fill && level.at[0] === x && level.at[1] === y ? ' cb-found' : '');
        cells.push(active ? '<button type="button" class="'+cls+'" data-tile="'+x+','+y+'" aria-label="'+(check ? 'Check tile' : 'Tile')+', row '+(y + 1)+', column '+(x + 1)+', '+(v ? 'gold' : 'dark')+'"></button>' : '<span class="'+cls+'"></span>');
      });
      if (level.counts) cells.push('<span class="cb-count'+(odd.includes(y) ? ' cb-odd' : '')+'">'+count(row)+'</span>');
    });
    if (level.counts) grid[0].forEach((_, x) => cells.push('<span class="cb-count'+(oddC.includes(x) ? ' cb-odd' : '')+'">'+count(grid.map(r => r[x]))+'</span>'));
    stage.innerHTML = '<div class="cb-grid-wrap"><div class="cb-grid" style="--n:'+(n + 1 + (level.counts ? 1 : 0))+'">'+cells.join('')+'</div>'+
      '<p class="cb-legend"><span class="cb-tile cb-gold"></span> gold <span class="cb-tile"></span> dark <span class="cb-tile cb-check"></span> check tile</p>'+
      (fill ? '<div class="cb-go"><button type="button" class="button gold" data-cb="sendgrid">Send the grid</button></div>' : '')+'</div>';
  }
  draw();
  stage.addEventListener('click', e => {
    const t = e.target.closest('[data-tile]');
    if (t && !done) {
      const [x, y] = t.dataset.tile.split(',').map(Number);
      if (fill) {grid[y][x] ^= 1; api.sound.click(); api.touch(); draw(); stage.querySelector('[data-tile="'+x+','+y+'"]')?.focus(); return;}
      if (x === level.at[0] && y === level.at[1]) {done = true; grid[y][x] ^= 1; draw(); api.sound.spark(); api.win({stat:api.tries(), praise:'Found the flipped tile! Flipping it back makes every row and column even again.', note:'You found it first time.', delay:1100});}
      else {missed.add(x+','+y); draw(); api.miss('That tile isn’t the flipped one. Its row or its column is already even.', 'Tip: find the one row with an odd number of gold tiles, then the one odd column.');}
      return;
    }
    if (e.target.closest('[data-cb="sendgrid"]') && !done) {
      const rows = oddRows(grid), cols = oddCols(grid);
      if (rows.length || cols.length) {api.miss((rows.length ? plural(rows.length, 'row')+' ' : '')+(rows.length && cols.length ? 'and ' : '')+(cols.length ? plural(cols.length, 'column')+' ' : '')+'still '+((rows.length + cols.length) === 1 ? 'has' : 'have')+' an odd number of gold tiles.', 'Tip: count the gold tiles in a row. If it is odd, flip that row’s check tile.'); return;}
      done = true; draw(); api.win({stat:api.tries(), praise:'Every row and column is even. The spies can check it!', note:'Every check tile was right.'});
    }
  });
  return {show() {if (fill) grid = withChecks(level.data); else hint = level.at; draw();}, shown:fill ? 'The check tiles are set. Count a row to see why, then press Send the grid.' : 'The flipped tile is circled. See how its row and column are the odd ones, then tap it.'};
}

const MOUNT = {paint:mountPaint, pick:mountPick, spot:mountSpot, light:mountLight, 'spell-send':mountLight, read:mountRead, 'spell-read':mountSpellRead, decode:mountScroll, encode:mountScroll, fill:mountGrid, find:mountGrid};
const mini = (c, inner) => '<b class="qs-mini" style="--c:'+c+'">'+inner+'</b>';
const GAME = {
  id:'royal-codebreaker', title:'Royal <span>Codebreaker</span>', accent:'#71dbff', levelWord:'Puzzle',
  intro:{title:'Crack the royal codes!'}, winTitle:'Code cracked!', chapterDone:'Every message got through.', markIcon:svg(KEY),
  crownRule:'Crack a puzzle with no mistakes to earn a crown and 10 XP.',
  chapters:CHAPTERS,
  rules(ch) {
    return [
      [[[mini('#e84a5f', '2'), mini('#ffd044', '3')].join(''), 'A picture code says how many squares of each colour, row by row: 2 red, then 3 gold.'],
        [mini('#ffd044', svg(LANTERN)), 'Each lantern is worth a number: 16, 8, 4, 2, 1. A signal is the lit lanterns added up.'],
        [mini('#f3e2b8', svg(SCROLL)), 'A shift code moves every letter along the alphabet. Turn the code wheel to the shift to read it.'],
        [mini('#ffd044', svg(GRID)), 'Check tiles make every row and column hold an even number of gold tiles, so a flipped tile shows up.']][ch],
      [mini('#59b0ff', '?'), 'Two misses bring a tip. After three, Show me can show you the answer.']
    ];
  },
  mount(stage, level, api) {
    if (['light','read','spell-send','spell-read'].includes(level.kind)) lightLanterns(stage);
    return MOUNT[level.kind](stage, level, api);
  }
};
export function launchQuest(container, quest, callbacks) {return launchShell(container, quest, callbacks, GAME);}
