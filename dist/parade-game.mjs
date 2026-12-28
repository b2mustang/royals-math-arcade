import {dressBoard} from './board-art.mjs';
import {launchShell, svg, plural} from './quest-shell.mjs';
import {CHAPTERS, inversions, isSorted, bubbleSwaps, learn, knows, stillPossible, nextLine} from './parade-engine.mjs';

// The Royal Parade: a coding game about algorithms. Sort knights by swapping neighbours, sort them while their
// heights are hidden, find a number in rising chests by halving, and merge sorted lines into one parade.
const COLORS = ['#e84a5f', '#59b0ff', '#5ccf6a', '#ffb020', '#b08cff', '#ff7ab6', '#40c9c0', '#f28c38', '#8a9bff'];
const SWAP = '<path d="M7 7h11l-3-3M17 17H6l3 3"/>';
const EYE = '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>';
const pace = api => api.reduced ? 90 : 420;
const crownLine = (word, par) => 'Crown: '+plural(par, word.toLowerCase())+' or fewer';

// A knight, standing on the ground of a 48 x 124 box. `size` runs from 1 (short) to 9 (tall).
function knight(size, color) {
  const fh = 44 + size * 8, legs = Math.round(fh * .3), body = Math.round(fh * .4), top = 124 - legs - body;
  return '<svg class="pd-knight" viewBox="0 0 48 124" aria-hidden="true">'+
    '<rect x="15" y="'+(124 - legs)+'" width="7" height="'+legs+'" rx="2" class="pd-metal"/><rect x="26" y="'+(124 - legs)+'" width="7" height="'+legs+'" rx="2" class="pd-metal"/>'+
    '<rect x="6" y="'+(top + 4)+'" width="7" height="'+Math.round(body * .7)+'" rx="3" class="pd-metal"/><rect x="35" y="'+(top + 4)+'" width="7" height="'+Math.round(body * .7)+'" rx="3" class="pd-metal"/>'+
    '<rect x="11" y="'+top+'" width="26" height="'+(body + 2)+'" rx="6" fill="'+color+'" class="pd-tabard"/><path d="M11 '+(top + body * .62)+'h26" class="pd-belt"/>'+
    '<path d="M24 '+(top + 6)+'l5 6-5 6-5-6z" class="pd-crest"/>'+
    '<circle cx="24" cy="'+(top - 10)+'" r="11" class="pd-metal"/><rect x="16" y="'+(top - 12)+'" width="16" height="4" rx="2" class="pd-visor"/>'+
    '<path d="M24 '+(top - 21)+'c2-7 8-9 12-8-4 2-6 5-7 9" fill="'+color+'" class="pd-plume"/></svg>';
}
// A banner hiding a knight.
const banner = (i, color) => '<svg class="pd-knight" viewBox="0 0 48 124" aria-hidden="true"><path d="M8 18h32v92l-16-12-16 12z" fill="'+color+'" class="pd-flag"/><path d="M4 18h40" class="pd-pole"/><text x="24" y="70" class="pd-q">?</text></svg>';
const sizeOf = (v, lo, hi) => hi === lo ? 5 : 1 + Math.round((v - lo) * 8 / (hi - lo));

// ---------- Line Up and Hidden Heights ----------
function mountLine(host, level, api) {
  const hidden = level.kind === 'hidden', n = level.heights.length, color = Object.fromEntries(level.heights.map((h, i) => [h, COLORS[i % COLORS.length]]));
  let line = level.heights.slice(), count = 0, busy = false, done = false, overPar = false, moved = [], peek = null, timer = 0;
  const shorter = Object.fromEntries(line.map(h => [h, new Set()]));
  const known = k => knows(shorter, line[k], line[k + 1]);
  const reversed = k => knows(shorter, line[k + 1], line[k]);
  const word = hidden ? 'Peeks' : 'Swaps';
  function gapButton(k) {
    if (!hidden) return '<button type="button" class="pd-gap" data-gap="'+k+'" style="grid-column:'+(k + 1)+' / span 2" aria-label="Swap knights '+(k + 1)+' and '+(k + 2)+'"'+(busy || done ? ' disabled' : '')+'>'+svg(SWAP)+'</button>';
    if (known(k)) return '<span class="pd-gap pd-known" style="grid-column:'+(k + 1)+' / span 2" title="In order">&lt;</span>';
    return '<button type="button" class="pd-gap'+(reversed(k) ? ' pd-flip' : '')+'" data-gap="'+k+'" style="grid-column:'+(k + 1)+' / span 2" aria-label="'+(reversed(k) ? 'Swap' : 'Peek at')+' banners '+(k + 1)+' and '+(k + 2)+'"'+(busy || done ? ' disabled' : '')+'>'+(reversed(k) ? svg(SWAP) : '?')+'</button>';
  }
  function draw() {
    const open = !hidden || done;
    host.innerHTML = '<div class="pd"><p class="pd-rule"><span>'+(hidden ? 'Sort the banners from shortest to tallest knight.' : 'Line up the knights from shortest to tallest.')+'</span><b>'+word+' '+count+'</b><small>'+crownLine(word.slice(0, -1), level.par)+'</small></p>'+
      '<div class="pd-field"><div class="pd-line" style="--n:'+n+'">'+line.map((h, i) =>
        '<div class="pd-slot'+(moved[0] === i ? ' pd-from-r' : moved[1] === i ? ' pd-from-l' : '')+(peek && peek.taller === i ? ' pd-tall' : peek && peek.shorter === i ? ' pd-short' : '')+(done ? ' pd-done' : '')+'" style="--d:'+i+'">'+
        (open ? knight(h, color[h]) : banner(i, color[h]))+'<b class="pd-plate">'+(open ? h : i + 1)+'</b>'+
        (peek && (peek.taller === i || peek.shorter === i) ? '<em class="pd-tag">'+(peek.taller === i ? 'Taller' : 'Shorter')+'</em>' : '')+'</div>').join('')+'</div>'+
      '<div class="pd-gaps" style="--n:'+n+'">'+Array.from({length:n - 1}, (_, k) => gapButton(k)).join('')+'</div></div></div>';
    moved = [];
  }
  function swap(k) {[line[k], line[k + 1]] = [line[k + 1], line[k]]; moved = [k, k + 1]; api.sound.place();}
  function finish() {
    done = true; draw(); api.sound.whoosh();
    api.win({stat:count, label:word, crown:count <= level.par && !overPar, delay:api.reduced ? 500 : 1100,
      praise:hidden ? 'Every pair is checked, so the line must be sorted. Forward, march!' : 'Shortest to tallest. Forward, march!',
      note:hidden ? 'Sorted in the fewest peeks.' : 'Sorted in the fewest swaps.', again:'Can you do it in '+plural(level.par, word.slice(0, -1).toLowerCase())+'?'});
  }
  function counted() {
    count++;
    if (count > level.par && !overPar) {
      overPar = true;
      api.miss('That’s more '+word.toLowerCase()+' than the crown allows. You can still finish the parade!',
        hidden ? 'Tip: work from the left. Sort the first two, then slide each new knight left until it meets a shorter one.' : 'Tip: count the pairs that are out of order. Each good swap fixes exactly one.');
    }
  }
  function act(k) {
    if (busy || done || k < 0 || k >= n - 1) return;
    api.touch();
    if (!hidden) {
      const worse = line[k] < line[k + 1];
      swap(k); counted(); draw();
      if (worse && !overPar) api.miss('Those two were already in order, so that swap made the line less sorted.', 'Tip: only swap when the left knight is taller. Each good swap fixes exactly one pair.');
      else if (isSorted(line)) finish();
      return;
    }
    if (known(k)) return;
    if (reversed(k)) {swap(k); draw(); if (line.every((_, i) => i === n - 1 || known(i))) finish(); return;}
    // A peek: show who is taller, then swap if the left one is.
    busy = true; counted();
    const left = line[k], right = line[k + 1], swapIt = left > right;
    peek = {taller:swapIt ? k : k + 1, shorter:swapIt ? k + 1 : k};
    api.sound.tick(); draw();
    learn(shorter, Math.min(left, right), Math.max(left, right));
    timer = setTimeout(() => {
      peek = null; busy = false;
      if (swapIt) swap(k);
      draw();
      if (line.every((_, i) => i === n - 1 || known(i))) finish();
    }, api.reduced ? 250 : 750);
  }
  draw();
  host.addEventListener('click', e => {const b = e.target.closest('[data-gap]'); if (b) act(Number(b.dataset.gap));});
  return {
    key(e) {if (/^[1-9]$/.test(e.key)) {act(Number(e.key) - 1); return true;} return false;},
    show() {
      // Sort the rest step by step, then march.
      clearTimeout(timer); peek = null; busy = true;
      const steps = bubbleSwaps(line);
      const step = () => {
        if (!steps.length) {busy = false; finish(); return;}
        swap(steps.shift()); draw(); timer = setTimeout(step, pace(api));
      };
      step();
    },
    shown:'Watch: each swap puts a taller knight to the right of a shorter one.',
    guide:'<span><kbd>1</kbd>–<kbd>'+(n - 1)+'</kbd> '+(hidden ? 'peek between two banners' : 'swap two knights')+'</span>',
    destroy() {clearTimeout(timer);}
  };
}

// ---------- Find the Crown ----------
const CHEST = '<svg class="pd-chest-art" viewBox="0 0 48 40" aria-hidden="true"><path d="M4 18h40v18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" class="pd-chest-box"/><path d="M4 18c0-9 6-14 20-14s20 5 20 14z" class="pd-chest-lid"/><rect x="20" y="15" width="8" height="9" rx="2" class="pd-chest-lock"/></svg>';
function mountFind(host, level, api) {
  const v = level.values, n = v.length;
  let opened = [], cursor = Math.floor((n - 1) / 2), done = false, overPar = false;
  const range = () => stillPossible(v, opened, level.target);
  function draw(focus) {
    const [lo, hi] = range();
    host.innerHTML = '<div class="pd"><p class="pd-rule"><span>Find the chest holding <b class="pd-goal">'+level.target+'</b>. The numbers go up from left to right.</span><b>Peeks '+opened.length+'</b><small>'+crownLine('peek', level.par)+'</small></p>'+
      '<div class="pd-chests" style="--cols:'+(n <= 10 ? n : Math.ceil(n / 2))+'">'+v.map((x, i) => {
        const isOpen = opened.includes(i), out = !isOpen && (i < lo || i > hi);
        return '<button type="button" class="pd-chest'+(isOpen ? ' pd-open' + (opened.at(-1) === i ? ' pd-peek' : '') : '')+(out ? ' pd-out' : '')+(isOpen && x === level.target ? ' pd-found' : '')+(i === cursor && !done ? ' pd-cur' : '')+'" data-chest="'+i+'"'+(done || isOpen ? ' disabled' : '')+' aria-label="Chest '+(i + 1)+(isOpen ? ', holds '+x : out ? ', ruled out' : ', closed')+'">'+
          (isOpen ? '<b class="pd-num">'+x+'</b>' : CHEST+'<img class="board-art chest-closed-art pd-chest-art" src="assets/parade/chest-closed.png" alt="">')+'<small>'+(i + 1)+'</small></button>';
      }).join('')+'</div>'+
      (level.absentButton ? '<div class="qs-go"><button type="button" class="qs-secondary" data-pd="absent"'+(done ? ' disabled' : '')+'>Not in any chest</button></div>' : '')+'</div>';
    if (focus !== undefined) host.querySelector('[data-chest="'+focus+'"]')?.focus();
  }
  function win(found) {
    done = true; draw(); api.sound.spark();
    api.win({stat:opened.length, label:'Peeks', crown:opened.length <= level.par && !overPar && api.tries() === 0,
      praise:found ? 'Found it: '+level.target+' was in chest '+(opened.at(-1) + 1)+'!' : 'Right: '+level.target+' isn’t in any chest. Your peeks proved it.',
      title:found ? 'Found it!' : 'Not here!', note:'Halving works: each peek ruled out half the chests.',
      again:api.tries() && opened.length <= level.par ? 'Can you find it without opening a faded chest?' : 'Can you do it in '+plural(level.par, 'peek')+'?'});
  }
  function open(i, focus) {
    if (done || i < 0 || i >= n || opened.includes(i)) return;
    const [lo, hi] = range();
    api.touch();
    opened.push(i); cursor = i; api.sound.pop();
    if (v[i] === level.target) {win(true); return;}
    draw(focus ? i : undefined);
    if (i < lo || i > hi) {
      const side = i < lo ? lo - 1 : hi + 1;
      api.miss('Chest '+(i + 1)+' couldn’t hold '+level.target+': chest '+(side + 1)+' holds '+v[side]+', and the numbers only go up.', 'Tip: open the middle chest of the ones still lit. Each peek then rules out half of them.');
    } else if (opened.length > level.par && !overPar && !api.showed()) {
      overPar = true;
      api.miss('That’s more peeks than the crown allows. Keep going!', 'Tip: open the middle chest of the ones still lit. Each peek then rules out half of them.');
    } else {
      const [a, b] = range();
      api.say((v[i] < level.target ? v[i]+' is smaller than '+level.target+', so look to the right.' : v[i]+' is bigger than '+level.target+', so look to the left.')+(a > b ? ' No chests are left to try.' : ''));
    }
  }
  function absent() {
    if (done) return;
    const [lo, hi] = range();
    if (lo > hi) {win(false); return;}
    api.miss(plural(hi - lo + 1, 'chest')+' could still hold '+level.target+'. Keep looking!', 'Tip: you can only be sure it isn’t there when the chests on each side of where it would go are open.');
  }
  draw();
  host.addEventListener('click', e => {
    const c = e.target.closest('[data-chest]'); if (c) {open(Number(c.dataset.chest), true); return;}
    if (e.target.closest('[data-pd="absent"]')) absent();
  });
  return {
    key(e) {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {cursor = Math.max(0, Math.min(n - 1, cursor + (e.key === 'ArrowLeft' ? -1 : 1))); draw(); return true;}
      if (e.key === 'Enter' || e.key === ' ') {open(cursor); return true;}
      if ((e.key === 'n' || e.key === 'N') && level.absentButton) {absent(); return true;}
      return false;
    },
    show() {
      // Open the middle chest of what is left until the answer is clear.
      const step = () => {
        if (done) return;
        const [lo, hi] = range();
        if (lo > hi) {absent(); return;}
        open(Math.floor((lo + hi) / 2));
        if (!done) setTimeout(step, pace(api) + 200);
      };
      step();
    },
    shown:'Watch: open the middle chest of the ones still lit, every time.',
    guide:'<span><kbd>←</kbd> <kbd>→</kbd> pick a chest · <kbd>Enter</kbd> open it'+(level.absentButton ? ' · <kbd>N</kbd> Not in any chest' : '')+'</span>',
    destroy() {}
  };
}

// ---------- Two Lines Meet ----------
function mountMerge(host, level, api) {
  const lines = level.lines.map(l => l.slice()), all = level.lines.flat(), lo = Math.min(...all), hi = Math.max(...all), total = all.length;
  const color = Object.fromEntries(all.map((h, i) => [h, COLORS[i % COLORS.length]]));
  let parade = [], busy = false, done = false, timer = 0, bad = -1;
  const NAMES = ['A', 'B', 'C'];
  function draw() {
    host.innerHTML = '<div class="pd"><p class="pd-rule"><span>Send the shortest front knight into the parade.</span><b>Parade '+parade.length+' / '+total+'</b><small>Crown: no mistakes</small></p>'+
      '<div class="pd-merge">'+lines.map((l, i) =>
        '<button type="button" class="pd-row'+(bad === i ? ' pd-bad' : '')+'" data-line="'+i+'"'+(busy || done || !l.length ? ' disabled' : '')+' aria-label="Line '+NAMES[i]+(l.length ? ', front knight '+l[0] : ', empty')+'"><span class="pd-row-label">Line '+NAMES[i]+'</span><span class="pd-row-knights">'+
        (l.length ? l.map((h, k) => '<span class="pd-mini'+(k === 0 ? ' pd-front' : '')+'">'+knight(sizeOf(h, lo, hi), color[h])+'<b class="pd-plate">'+h+'</b></span>').join('') : '<em class="pd-empty">Empty</em>')+'</span></button>').join('')+
      '<div class="pd-row pd-parade"><span class="pd-row-label">Parade</span><span class="pd-row-knights">'+parade.map((h, k) => '<span class="pd-mini'+(k === parade.length - 1 ? ' pd-pop' : '')+'">'+knight(sizeOf(h, lo, hi), color[h])+'<b class="pd-plate">'+h+'</b></span>').join('')+'</span></div></div></div>';
    bad = -1;
  }
  function take(i, auto) {
    if (done || (busy && !auto) || !lines[i]?.length) return;
    api.touch();
    const best = nextLine(lines);
    if (lines[i][0] !== lines[best][0]) {
      bad = i; draw();
      api.miss(lines[i][0]+' at the front of Line '+NAMES[i]+' is taller than '+lines[best][0]+' at the front of Line '+NAMES[best]+'. The parade must go shortest to tallest.', 'Tip: only the front knights matter. Compare the fronts and send the shortest.');
      return;
    }
    parade.push(lines[i].shift()); api.sound.place(); draw();
    if (parade.length === total) {
      done = true; draw(); api.sound.whoosh();
      api.win({stat:api.tries(), praise:'One sorted parade from '+lines.length+' sorted lines. Forward, march!', note:'Every knight in the right place.'});
    }
  }
  draw();
  host.addEventListener('click', e => {const b = e.target.closest('[data-line]'); if (b) take(Number(b.dataset.line));});
  return {
    key(e) {if (/^[1-3]$/.test(e.key)) {take(Number(e.key) - 1); return true;} return false;},
    show() {
      busy = true;
      const step = () => {if (done) return; take(nextLine(lines), true); if (!done) timer = setTimeout(step, pace(api));};
      step();
    },
    shown:'Watch: each time, the shortest front knight marches.',
    guide:'<span><kbd>1</kbd>–<kbd>'+lines.length+'</kbd> send the front knight of Line A'+(lines.length > 2 ? ', B or C' : ' or B')+'</span>',
    destroy() {clearTimeout(timer);}
  };
}

const mini = (c, inner) => '<b class="qs-mini" style="--c:'+c+'">'+inner+'</b>';
const GAME = {
  id:'royal-parade', title:'The Royal <span>Parade</span>', accent:'#ff7ab6', levelWord:'Puzzle',
  intro:{title:'Line up the parade!'}, winTitle:'Forward, march!', chapterDone:'The parade is ready for the king.', markIcon:svg(SWAP),
  chapters:CHAPTERS,
  rules(ch) {
    return [
      [[mini('#ff7ab6', svg(SWAP)), 'Tap ⇄ to swap two neighbours. The crown number is how many pairs are out of order: each good swap fixes one.'],
        [mini('#b08cff', '?'), 'Tap ? to peek at two neighbours. If the left one is taller, they swap. A < sign means that pair is already in order.'],
        [mini('#ffd044', svg(EYE)), 'Open a chest to see its number. Chests that can’t hold the number fade away. The middle chest is the best guess.'],
        [mini('#5ccf6a', '1'), 'Each line is already sorted, so only the front knights matter. Send the shortest one.']][ch],
      [mini('#71dbff', '?'), 'Two misses bring a tip. After three, Show me can show the answer.']
    ];
  },
  crownRule:'Finish within the crown number to earn a crown and 10 XP.',
  mount(host, level, api) {return (level.kind === 'find' ? mountFind : level.kind === 'merge' ? mountMerge : mountLine)(host, level, api);}
};
export function launchQuest(container, quest, callbacks) {
  dressBoard(container, ["parade/chest-closed"]);
  return launchShell(container, quest, callbacks, GAME);
}
