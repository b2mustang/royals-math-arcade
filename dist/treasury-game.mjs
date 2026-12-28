import {dressBoard} from './board-art.mjs';
import {launchShell, svg, plural} from './quest-shell.mjs';
import {CHAPTERS, CHESTS, run, lineText, itemText, sameState} from './treasury-engine.mjs';

// Tally's Treasury: a coding game about variables. Chests hold numbers; orders like Gold = Gold + 2 change them.
// Trace puzzles ask what each chest holds; build puzzles ask for the orders that fill the chests just right.
const TALLY = 'assets/tally/portrait.webp';
const CHEST_ICON = '<svg class="tt-chest-art" viewBox="0 0 48 40" aria-hidden="true"><path d="M4 17C4 7 12 4 24 4s20 3 20 13z" fill="var(--c)" stroke="#1c1630" stroke-width="2.4"/>'+
  '<rect x="4" y="17" width="40" height="20" rx="3" fill="#8a5a2a" stroke="#1c1630" stroke-width="2.4"/><rect x="4" y="22" width="40" height="4" fill="var(--c)"/><rect x="20" y="14" width="8" height="9" rx="1.5" fill="#ffd044" stroke="#1c1630" stroke-width="2"/></svg>';
const COIN = '<circle cx="12" cy="12" r="8"/><path d="M12 8v8M9.5 10h4a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3h4"/>';
const LOOP = '<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>';
const pace = api => api.reduced ? 160 : 620;

// Silhouettes identify the chests even when their colors look alike.
const CLASP = {
  gold:'<circle cx="10" cy="10" r="8"/>',
  gems:'<path d="M2 7l4-5h8l4 5-8 11z"/>',
  keys:'<path d="M9 11a5 5 0 1 1 2-2l7 7-2 2-2-2-2 2-2-2 2-2z"/>',
  spare:'<rect x="3" y="3" width="14" height="14" rx="2"/>'
};
// ---------- Shared pieces ----------
function chestsHTML(ids, values = {}, wanted = null) {
  return '<div class="tt-chests">'+ids.map(id => '<div class="tt-chest" data-chest="'+id+'" style="--c:'+CHESTS[id].color+'">'+CHEST_ICON+'<img class="board-art chest-gold-art tt-chest-art" alt="" src="assets/treasury/chest-gold.png">'+
    '<svg class="tt-clasp" viewBox="0 0 20 20" aria-hidden="true">'+CLASP[id]+'</svg>'+
    '<span class="tt-chest-name">'+CHESTS[id].name+'</span><b class="tt-chest-val" data-val="'+id+'">'+(values[id] ?? '?')+'</b>'+
    (wanted ? '<span class="tt-want">'+(wanted[id] === undefined ? 'any' : 'wants <b>'+wanted[id]+'</b>')+'</span>' : '')+'</div>').join('')+'</div>';
}
function codeHTML(program) {
  return '<ol class="tt-code">'+program.map((item, i) => typeof item === 'string'
    ? '<li data-path="'+i+'">'+lineText(item)+'</li>'
    : '<li class="tt-rep"><span class="tt-rep-head">'+svg(LOOP)+'Repeat '+item.repeat+' times</span><ol>'+item.body.map((line, j) => '<li data-path="'+i+','+j+'">'+lineText(line)+'</li>').join('')+'</ol></li>').join('')+'</ol>';
}
// Plays steps one at a time: lights the line, updates the chest and floats the change. Returns a cancel function.
function animate(host, steps, api, done, before = {}) {
  let i = 0, timer = 0, shown = {...before};
  const tick = () => {
    host.querySelectorAll('.tt-on').forEach(e => e.classList.remove('tt-on'));
    if (i === steps.length) {done(); return;}
    const s = steps[i++], line = host.querySelector('[data-path="'+s.path.join(',')+'"]');
    line?.classList.add('tt-on');
    const box = host.querySelector('[data-val="'+s.chest+'"]'), chest = box?.closest('.tt-chest');
    const delay = api.reduced ? 0 : 170;
    chest?.classList.add('tt-receiving');
    timer = setTimeout(assign, delay);
    function assign() {
      chest?.classList.remove('tt-receiving');
      if (box) {
        const old = shown[s.chest], diff = old === undefined ? null : s.value - old;
        box.textContent = s.value; shown[s.chest] = s.value;
        chest.classList.remove('tt-bump'); void chest.offsetWidth; chest.classList.add('tt-bump');
        const fly = document.createElement('span');
        fly.className = 'tt-fly'+(diff !== null && diff < 0 ? ' tt-down' : '');
        fly.textContent = diff === null || diff === 0 ? '= '+s.value : (diff > 0 ? '+' : '−')+Math.abs(diff);
        chest.append(fly); setTimeout(() => fly.remove(), 900);
      }
      api.say((s.pass ? 'Pass '+s.pass+': ' : '')+lineText(s.line)+'. Now '+CHESTS[s.chest].name+' holds <b>'+s.value+'</b>.');
      stepSound(api, s); timer = setTimeout(tick, pace(api) - delay);
    }
  };
  tick();
  return () => {
    clearTimeout(timer);
    host.querySelector('.tt-receiving')?.classList.remove('tt-receiving');
  };
}
function stepSound(api, s) {s.value % 2 ? api.sound.tone(880 + s.value * 8, .08, 'triangle', .05) : api.sound.place();}
function numberPad(okLabel = 'OK') {
  return '<div class="tt-pad" role="group" aria-label="Number pad">'+[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => '<button type="button" data-num="'+n+'">'+n+'</button>').join('')+
    '<button type="button" data-num="back" aria-label="Delete">⌫</button><button type="button" data-num="0">0</button><button type="button" class="tt-ok-key" data-num="ok">'+okLabel+'</button></div>';
}

// ---------- Trace puzzles: what is in each chest? ----------
function mountTrace(host, level, api) {
  const result = run(level.program), chests = [...new Set(result.steps.map(s => s.chest))];
  const asks = level.ask === 'final'
    ? chests.map(c => ({label:'At the end', chest:c, answer:result.state[c], path:null}))
    : result.steps.map(s => ({label:s.pass ? 'Pass '+s.pass : 'Line '+(s.path[0] + 1), chest:s.chest, answer:s.value, path:s.path}));
  let typed = asks.map(() => ''), at = 0, bad = [], busy = false, done = false, stop = () => {};
  function draw() {
    host.innerHTML = '<div class="tt-trace'+(done ? ' tt-done' : '')+'"><div class="tt-scroll"><h3>Tally’s orders</h3>'+codeHTML(level.program)+'</div>'+
      '<div class="tt-side">'+chestsHTML(chests)+
      '<div class="tt-table" role="group" aria-label="'+(level.ask === 'final' ? 'What is in each chest at the end' : 'What is in the chest after each line')+'">'+rows().map(group =>
        '<div class="tt-row'+(group.includes(at) && !done ? ' tt-at' : '')+'"><span class="tt-row-label">'+asks[group[0]].label+'</span>'+group.map(i =>
          '<span class="tt-cell"><span class="tt-row-chest" style="--c:'+CHESTS[asks[i].chest].color+'">'+CHESTS[asks[i].chest].name+'</span>'+
          '<button type="button" class="tt-box'+(bad.includes(i) ? ' tt-bad' : '')+(i === at && !done ? ' tt-sel' : '')+'" data-box="'+i+'" aria-label="'+asks[i].label+', '+CHESTS[asks[i].chest].name+': '+(typed[i] || 'empty')+'">'+(typed[i] || '')+'</button></span>').join('')+'</div>').join('')+'</div>'+
      numberPad('Next')+'<div class="qs-go tt-go"><button type="button" class="button gold" data-tt="check">Check</button></div></div></div>';
    mark();
  }
  // Boxes that share a label (the same pass, or the end) sit on one row.
  function rows() {
    const out = [];
    asks.forEach((a, i) => {if (out.length && asks[out.at(-1)[0]].label === a.label) out.at(-1).push(i); else out.push([i]);});
    return out;
  }
  // Light the line that the chosen box is about.
  function mark() {
    host.querySelectorAll('.tt-code .tt-here').forEach(e => e.classList.remove('tt-here'));
    const p = asks[at]?.path;
    if (p && !done) host.querySelector('[data-path="'+p.join(',')+'"]')?.classList.add('tt-here');
  }
  function put(d) {
    if (busy || done) return;
    if (bad.includes(at)) {typed[at] = ''; bad = bad.filter(i => i !== at);}
    if (typed[at].length < 3) typed[at] += d;
    api.sound.click(); api.touch(); draw();
  }
  function back() {if (busy || done) return; typed[at] = typed[at].slice(0, -1); bad = bad.filter(i => i !== at); draw();}
  function move(n) {at = Math.max(0, Math.min(asks.length - 1, at + n)); api.sound.click(); draw();}
  function check() {
    if (busy || done) return;
    const empty = typed.findIndex(t => t === '');
    if (empty >= 0) {at = empty; draw(); api.say('Fill in every box first. '+plural(typed.filter(t => t === '').length, 'box')+(typed.filter(t => t === '').length === 1 ? ' is' : 'es are')+' still empty.'); api.sound.nope(); return;}
    bad = asks.map((a, i) => Number(typed[i]) === a.answer ? -1 : i).filter(i => i >= 0);
    if (bad.length) {
      at = bad[0]; draw();
      api.miss(plural(bad.length, 'box')+(bad.length === 1 ? ' isn’t' : 'es aren’t')+' right yet. '+(bad.length === 1 ? 'It’s' : 'They’re')+' marked in red.',
        level.tip || 'Tip: go one line at a time. Gold = Gold + 2 takes what is in Gold now and adds 2.');
      return;
    }
    busy = true; done = true; draw();
    host.querySelectorAll('.tt-box').forEach(b => b.classList.add('tt-good'));
    stop = animate(host, result.steps, api, () => {
      busy = false;
      api.sound.play('owl', {delay:1.2});
      api.win({stat:api.tries(), praise:level.praise || 'Every box is right! That’s just what the chests hold.', note:'Every box right first time.'});
    });
  }
  draw();
  host.addEventListener('click', e => {
    const box = e.target.closest('[data-box]'); if (box && !done) {at = Number(box.dataset.box); api.sound.click(); draw(); return;}
    const n = e.target.closest('[data-num]')?.dataset.num;
    if (n === 'back') back(); else if (n === 'ok') {if (at < asks.length - 1) move(1); else check();} else if (n) put(n);
    if (e.target.closest('[data-tt="check"]')) check();
  });
  return {
    key(e) {
      if (/^[0-9]$/.test(e.key)) {put(e.key); return true;}
      if (e.key === 'Backspace') {back(); return true;}
      if (e.key === 'Enter') {check(); return true;}
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === 'Tab' && !e.shiftKey) {move(1); return true;}
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === 'Tab' && e.shiftKey) {move(-1); return true;}
      return false;
    },
    show() {typed = asks.map(a => String(a.answer)); bad = []; draw();},
    shown:'The answers are filled in. Follow them line by line, then press Check to watch the orders run.',
    guide:'<span>Type a number · <kbd>↑</kbd><kbd>↓</kbd> move between boxes · <kbd>Enter</kbd> Check</span>',
    destroy() {stop();}
  };
}

// ---------- Build puzzles: write the orders ----------
const MOST = 8;
// The player's orders, each with a remove button. A Repeat card is one line holding its own lines.
function progHTML(items, locked) {
  return '<ol class="tt-code tt-mine">'+items.map((item, i) => '<li data-path="'+i+'"'+(typeof item === 'string' ? '' : ' class="tt-rep"')+'>'+
    '<button type="button" class="tt-x" data-drop="'+i+'" aria-label="Remove line '+(i + 1)+'"'+(locked ? ' disabled' : '')+'>×</button>'+
    (typeof item === 'string' ? '<span>'+lineText(item)+'</span>' : '<span class="tt-rep-head">'+svg(LOOP)+'Repeat '+item.repeat+' times</span><ol>'+item.body.map(l => '<li>'+lineText(l)+'</li>').join('')+'</ol>')+'</li>').join('')+'</ol>';
}
function mountBuild(host, level, api) {
  let prog = [], busy = false, done = false, stop = () => {}, last = null;
  const wanted = Object.fromEntries(level.checks.map(c => [c, level.target[c]]));
  function draw(values = level.start) {
    host.innerHTML = '<div class="tt-build"><div class="tt-top"><p class="tt-goal">'+svg(COIN)+'<span>Make the chests match Tally’s list. Crown: <b>'+plural(level.par, 'line')+'</b> or fewer.</span></p>'+
      chestsHTML(level.chests, values, wanted)+'</div>'+
      '<div class="tt-cards" role="group" aria-label="Line cards">'+level.cards.map((card, i) =>
        '<button type="button" class="tt-card'+(typeof card === 'string' ? '' : ' tt-loop')+'" data-card="'+i+'"'+(prog.length >= MOST || busy || done ? ' disabled' : '')+'><i>'+(i + 1)+'</i>'+(typeof card === 'string' ? lineText(card) : svg(LOOP)+itemText(card))+'</button>').join('')+'</div>'+
      '<div class="tt-prog"><div class="tt-prog-head"><h3>Your orders</h3><span class="tt-count'+(prog.length && prog.length <= level.par ? ' tt-par' : '')+'">'+plural(prog.length, 'line')+'</span></div>'+
      (prog.length ? progHTML(prog.map(i => level.cards[i]), busy || done) : '<p class="tt-empty">Tap a card above to add it here.</p>')+
      '<div class="qs-go"><button type="button" class="qs-btn" data-tt="clear"'+(prog.length && !busy && !done ? '' : ' disabled')+'>Clear</button><button type="button" class="button gold" data-tt="run"'+(prog.length && !busy && !done ? '' : ' disabled')+'>'+svg('<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>')+' Run</button></div></div></div>';
  }
  function add(i) {if (busy || done || prog.length >= MOST || !level.cards[i]) return; prog.push(i); api.sound.place(); api.touch(); last = null; draw();}
  function drop(i) {if (busy || done) return; prog.splice(i, 1); api.sound.pop(); draw();}
  function go() {
    if (busy || done || !prog.length) return;
    const cards = prog.map(i => level.cards[i]), r = run(cards, level.start);
    // The steps' paths point at whole lines here, so a repeat lights its block.
    const steps = r.steps.map(s => ({...s, path:[s.path[0]]}));
    busy = true; draw(level.start);
    stop = animate(host, steps, api, () => {
      busy = false;
      if (r.problem) {draw(steps.at(-1)?.state ? {...level.start, ...steps.at(-1).state} : level.start); api.miss(r.problem.kind === 'negative' ? CHESTS[r.problem.chest].name+' can’t go below 0, so the orders stopped at line '+(r.problem.path[0] + 1)+'.' : CHESTS[r.problem.chest].name+' is empty at line '+(r.problem.path[0] + 1)+'.', 'Tip: run the orders in your head first, one line at a time.'); return;}
      const off = level.checks.filter(c => r.state[c] !== level.target[c]);
      draw({...level.start, ...r.state});
      if (off.length) {
        const c = off[0];
        api.miss(CHESTS[c].name+' ended with '+r.state[c]+', but Tally wants '+level.target[c]+'.'+(off.length > 1 ? ' '+CHESTS[off[1]].name+' is off too.' : ''),
          level.checks.length > 1 ? 'Tip: the order of the lines matters. A copy takes the number that is in the chest right then.' : 'Tip: work backwards from Tally’s number. Which card could make it last?');
        return;
      }
      done = true; draw({...level.start, ...r.state});
      const lines = prog.length;
      api.sound.play('owl', {delay:1.2});
      api.win({stat:lines, label:'Lines', crown:lines <= level.par, praise:'The chests match Tally’s list! Hoo hoo!',
        note:lines <= level.par ? 'Done in '+plural(lines, 'line')+', the crown number.' : '',
        again:'Can you do it in '+plural(level.par, 'line')+'?'});
    }, level.start);
  }
  draw();
  host.addEventListener('click', e => {
    const c = e.target.closest('[data-card]'); if (c) {add(Number(c.dataset.card)); return;}
    const d = e.target.closest('[data-drop]'); if (d) {drop(Number(d.dataset.drop)); return;}
    const t = e.target.closest('[data-tt]')?.dataset.tt;
    if (t === 'clear' && !busy && !done) {prog = []; api.sound.pop(); draw();}
    if (t === 'run') go();
  });
  return {
    key(e) {
      if (/^[1-9]$/.test(e.key)) {add(Number(e.key) - 1); return true;}
      if (e.key === 'Backspace') {if (prog.length) drop(prog.length - 1); return true;}
      if (e.key === 'Enter') {go(); return true;}
      return false;
    },
    show() {prog = level.solution.slice(); draw(); },
    shown:'Here is a shortest set of orders. Press Run to watch them work.',
    guide:'<span><kbd>1</kbd>–<kbd>'+level.cards.length+'</kbd> add a card · <kbd>Backspace</kbd> remove the last · <kbd>Enter</kbd> Run</span>',
    destroy() {stop();}
  };
}

const mini = (c, inner) => '<b class="qs-mini" style="--c:'+c+'">'+inner+'</b>';
const GAME = {
  id:'tallys-treasury', title:'Tally’s <span>Treasury</span>', accent:'#ffcf49', levelWord:'Puzzle', hudImage:TALLY,
  intro:{title:'Count the royal treasure!'}, winTitle:'Hoo hoo!', chapterDone:'Tally’s treasure is all counted.', markIcon:svg(COIN),
  chapters:CHAPTERS,
  rules(ch) {
    return [
      [mini('#ffd044', svg(COIN)), 'Each chest is a variable: a name that holds one number. Gold = Gold + 2 means: take what is in Gold, add 2, and put it back in Gold.'],
      [[mini('#e84a5f', '='), 'Gold = 5 empties the chest and puts in exactly 5.'],
        [mini('#59b0ff', '='), 'Gems = Gold copies Gold’s number into Gems. Changing Gold later doesn’t change Gems.'],
        [mini('#5ccf6a', '+'), 'Tap line cards to write orders, then press Run. Match Tally’s list in the crown number of lines.'],
        [mini('#b08cff', svg(LOOP)), 'Repeat runs the lines inside it again and again. Each time round is called a pass.']][ch]
    ];
  },
  crownRule:'Get a puzzle right first time, or write orders in the crown number of lines, to earn a crown and 10 XP.',
  mount(host, level, api) {return level.kind === 'trace' ? mountTrace(host, level, api) : mountBuild(host, level, api);}
};
export function launchQuest(container, quest, callbacks) {
  dressBoard(container, ["treasury/chest-gold"]);
  return launchShell(container, quest, callbacks, GAME);
}
