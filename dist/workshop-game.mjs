import {loadPainting} from './painted-art.mjs';
import {dressBoard} from './board-art.mjs';
import {launchShell, svg, plural} from './quest-shell.mjs';
import {drawDot, loadDot} from './companions.mjs';
import {CHAPTERS, GATES, EVENT, CHECK, PARTS, actionText, waitText, run, rulesFor, chosen} from './workshop-engine.mjs';

// The Clockwork Workshop: a coding game about events. Fill in rules like "When plate 1 is pressed → open the red
// gate", press Start, and watch Dot walk the track one tile per tick, setting off each rule on the way.
const GEAR = '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>';
const BELL = '<path d="M6 17h12l-1.5-2.2V10a4.5 4.5 0 0 0-9 0v4.8z"/><path d="M10.5 20a1.5 1.5 0 0 0 3 0"/>';
const LAMP = '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>';
const CLOCK = '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>';
const LOCK = '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>';
const pace = api => api.reduced ? 200 : 640;
const cap = t => t[0].toUpperCase()+t.slice(1);

// ---------- Art: each tile is an 80 x 80 box, ground at y = 66 ----------
const DOT = '<canvas class="ws-dot" width="240" height="240" aria-hidden="true"></canvas>';
const WOLF = '<svg viewBox="0 0 80 80" aria-hidden="true"><path d="M8 34c6 2 10 6 14 10" class="ws-tail"/><g class="ws-fur"><rect x="22" y="52" width="5" height="15" rx="2"/><rect x="31" y="54" width="5" height="13" rx="2"/><rect x="44" y="54" width="5" height="13" rx="2"/><rect x="52" y="52" width="5" height="15" rx="2"/>'+
  '<ellipse cx="39" cy="47" rx="20" ry="11"/><path d="M52 40l2-14 6 8h4l6-8 1 14 7 8-9 4H56z"/></g><circle cx="64" cy="40" r="1.8" fill="#ffd044"/></svg>';
function tileArt(item, i, last) {
  const ground = '<rect y="66" width="80" height="14" class="'+(item?.type === 'bridge' ? 'ws-water' : 'ws-ground')+'"/>';
  if (i === 0) return ground+'<path d="M12 66V14" class="ws-post"/><path d="M13 15l25 8-25 9z" class="ws-pennant"/>';
  if (i === last) return ground+'<image class="board-art house-art" href="assets/workshop/house.png" x="4" y="-3" width="72" height="72"/><g class="house-sketch"><path d="M56 24V8h9v23" class="ws-chimney"/><path d="M9 66V34h62v32z" class="ws-house"/><path d="M2 37 40 8l38 29-7 3-31-22L9 40z" class="ws-roof"/><path d="M28 66V44a12 11 0 0 1 24 0v22z" class="ws-door"/><circle cx="47" cy="54" r="1.8" class="ws-knob"/><path d="M13 44h10v10H13zM57 44h10v10H57z" class="ws-window"/></g>';
  if (!item) return ground;
  const c = GATES[item.id] || '#ffd044';
  if (item.type === 'plate') return ground+'<rect x="16" y="60" width="48" height="8" rx="4" class="ws-plate"/><circle cx="40" cy="30" r="12" class="ws-sign"/><path d="M40 42v18" class="ws-post"/><text x="40" y="35" class="ws-num">'+item.id+'</text>';
  if (item.type === 'gate' || item.type === 'spring') return ground+'<g class="ws-bars" style="--g:'+c+'"><path d="M24 20v46M34 20v46M46 20v46M56 20v46M20 34h40M20 52h40"/></g>'+
    '<path d="M14 66V12M66 66V12M10 12h60" class="ws-frame" style="--g:'+c+'"/>'+(item.type === 'spring' ? '<path d="M28 8l4-6 4 6 4-6 4 6 4-6 4 6" class="ws-coil" style="--g:'+c+'"/>' : '');
  if (item.type === 'bridge') return ground+'<path d="M2 66V56M78 66V56" class="ws-post"/><rect x="4" y="54" width="72" height="8" rx="2" class="ws-plank"/>';
  if (item.type === 'tunnel') return ground+'<path d="M4 66V34a36 28 0 0 1 72 0v32z" class="ws-stone"/><path d="M16 66V36a24 20 0 0 1 48 0v30z" class="ws-hole"/>';
  return ground;
}
function tileName(item, i, last) {
  if (i === 0) return 'Start';
  if (i === last) return 'Home';
  if (!item) return '';
  if (item.type === 'plate') return 'Plate '+item.id;
  if (item.type === 'gate' || item.type === 'spring') return cap(item.id)+' '+item.type;
  return cap(item.type);
}
const thing = item => item.type === 'gate' ? 'the '+item.id+' gate' : item.type === 'spring' ? 'the '+item.id+' spring gate' : 'the '+item.type;
const ticks = list => list.length === 1 ? 'tick '+list[0] : 'ticks '+list.slice(0, -1).join(', ')+' and '+list.at(-1);

function mountMachine(host, level, api) {
  const L = level.length, items = level.items, itemAt = i => items.find(x => x.at === i);
  const wolf = Boolean(level.goal.closed || level.goal.bridgeUp), hasBridge = items.some(x => x.type === 'bridge');
  // Every ? in the rules, in reading order: the number keys pick them.
  const blanks = [];
  level.slots.forEach((slot, s) => PARTS.forEach(k => {if (chosen(slot[k])) blanks.push({s, k, choose:slot[k].choose});}));
  let fill = level.slots.map(() => ({})), busy = false, done = false, timer = 0, stuckAt = -1;
  const answer = level.slots.map((slot, i) => Object.fromEntries(PARTS.filter(k => chosen(slot[k])).map(k => [k, level.answer[i][k]])));
  const start = () => ({t:0, p:0, gates:Object.fromEntries(items.filter(x => x.type === 'gate' || x.type === 'spring').map(x => [x.id, Boolean(x.open)])), bridge:Boolean(items.find(x => x.type === 'bridge')?.down), lamp:level.lampLit, rang:false, fired:[], waits:[]});
  let now = start();

  const words = (k, v) => k === 'when' ? EVENT[v] : k === 'if' ? CHECK[v] : k === 'wait' ? waitText(v) : actionText(v, items);
  const tint = (k, v) => k === 'do' && v.includes(':') ? ' style="--g:'+(GATES[v.split(':')[1]] || '#ffd044')+'"' : '';
  function part(k, v, b) {
    if (b === undefined) return '<b class="ws-part"'+tint(k, v)+'>'+words(k, v)+'</b>';
    const set = v !== undefined;
    return '<button type="button" class="ws-blank'+(set ? ' ws-set' : '')+'" data-blank="'+b+'"'+(set ? tint(k, v) : '')+(busy || done ? ' disabled' : '')+' aria-label="Blank '+(b + 1)+': '+(set ? words(k, v) : 'empty, tap to choose')+'"><i>'+(b + 1)+'</i>'+(set ? words(k, v) : '?')+'</button>';
  }
  function card(rule, i, fixed, s) {
    const get = k => {
      if (fixed) return rule[k] === undefined ? null : part(k, rule[k]);
      const slot = level.slots[s];
      if (slot[k] === undefined) return null;
      return chosen(slot[k]) ? part(k, fill[s][k], blanks.findIndex(b => b.s === s && b.k === k)) : part(k, slot[k]);
    };
    const w = get('wait'), c = get('if');
    return '<li class="ws-card'+(fixed ? ' ws-fixed' : '')+'" data-rule="'+i+'">'+(fixed ? '<span class="ws-lock" title="Already built">'+svg(LOCK)+'</span>' : '')+
      '<span class="ws-say"><span class="ws-w">When</span> '+get('when')+(c ? '<span class="ws-w">, if</span> '+c : '')+' <span class="ws-arrow">→</span> '+(w ? w+' <span class="ws-w">then</span> ' : '')+get('do')+'</span>'+
      '<span class="ws-timer" hidden></span></li>';
  }
  function drawRules(focus) {
    const fixed = level.fixed.map((r, i) => card(r, i, true));
    const mine = level.slots.map((r, s) => card(r, level.fixed.length + s, false, s));
    host.querySelector('.ws-rules').innerHTML = fixed.join('')+mine.join('');
    host.querySelector('[data-ws="start"]').disabled = busy || done;
    if (focus !== undefined) host.querySelector('[data-blank="'+focus+'"]')?.focus();
  }
  const goalText = 'Get Dot home'+(level.goal.closed ? ', and leave the '+level.goal.closed[0]+' gate shut behind' : level.goal.bridgeUp ? ', and raise the bridge behind' : '')+'.';
  host.innerHTML = '<div class="ws" style="--n:'+L+'">'+
    '<div class="ws-gadgets"><span class="ws-clock">'+svg(CLOCK)+'Tick <b data-tick>0</b></span><span class="ws-bell" data-bell>'+svg(BELL)+'Bell</span><span class="ws-lamp" data-lamp>'+svg(LAMP)+'<span data-lamp-word></span></span></div>'+
    '<p class="ws-goal">'+goalText+'</p>'+
    '<div class="ws-board" role="img" aria-label="'+items.map(x => tileName(x, x.at, L - 1)+' on tile '+(x.at + 1)).join(', ')+', Dot’s house on tile '+L+'">'+
      '<div class="ws-tiles">'+Array.from({length:L}, (_, i) => {const it = itemAt(i); return '<div class="ws-tile'+(it ? ' ws-'+it.type : '')+'" data-tile="'+i+'"><svg viewBox="0 0 80 80" aria-hidden="true">'+tileArt(it, i, L - 1)+'</svg><small>'+tileName(it, i, L - 1)+'</small></div>';}).join('')+'</div>'+
      (wolf ? '<div class="ws-mover ws-wolf" data-wolf>'+WOLF+'</div>' : '')+'<div class="ws-mover ws-walker" data-dot>'+DOT+'</div></div>'+
    '<ol class="ws-rules"></ol>'+
    '<div class="qs-go"><button type="button" class="button gold" data-ws="start">'+svg(GEAR)+' Start</button></div></div>';
  const dot = host.querySelector('[data-dot]'), wolfEl = host.querySelector('[data-wolf]');
  // Dot is drawn afresh each frame: feet on the ground at 66 of the tile's 80, walking while the tile slides by.
  const view = dot.querySelector('canvas'), pen = view.getContext('2d'), look = {mood:'stand', since:-9, side:0};
  loadDot().then(() => {
    let seen = false;
    const frame = now => {
      if (view.isConnected) seen = true; else if (seen) return;
      const t = now / 1000, walk = api.reduced ? 0 : Math.max(0, Math.min(1, (.52 - (t - look.since)) * 9)), paired = dot.classList.contains('ws-paired') ? 1 : 0;
      look.side += (paired - look.side) * (api.reduced ? 1 : .2); pen.clearRect(0, 0, 240, 240);
      drawDot(pen, look.mood, 120 + 44 * look.side, 200, 152 - 18 * look.side, {t, quiet:api.reduced, run:walk, phase:t * 13, face:1}); requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
  // Show the original SVG until the painting is decoded, including on a slow connection.
  function dress(actor, path) {
    if (!actor) return;
    loadPainting(path).then(image => {
      if (!image || !actor.isConnected) return;
      const sprite = image.cloneNode();
      sprite.alt = '';
      actor.replaceChildren(sprite);
    });
  }
  dress(wolfEl, 'climb/monsters/wolf.png');
  const restart = (el, cls) => {el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);};
  function paint(f, jump = false) {
    if (jump) {dot.classList.add('ws-jump'); wolfEl?.classList.add('ws-jump'); wolfEl?.classList.remove('ws-chase');}
    dot.style.setProperty('--p', f.p); look.mood = stuckAt >= 0 ? 'scared' : f.p === L - 1 ? 'cheer' : 'stand';
    dot.classList.toggle('ws-paired', Boolean(wolfEl) && f.p === 0);
    if (jump) {wolfEl?.style.setProperty('--p', 0); void dot.offsetWidth; dot.classList.remove('ws-jump'); wolfEl?.classList.remove('ws-jump');}
    host.querySelector('[data-tick]').textContent = f.t;
    items.forEach(x => {
      const t = host.querySelector('[data-tile="'+x.at+'"]');
      if (x.type === 'gate' || x.type === 'spring') t.classList.toggle('ws-open', f.gates[x.id]);
      if (x.type === 'bridge') t.classList.toggle('ws-down', f.bridge);
      if (x.type === 'tunnel') t.classList.toggle('ws-lit', f.lamp);
      if (x.type === 'plate') t.classList.toggle('ws-pressed', f.p === x.at);
    });
    host.querySelectorAll('.ws-tile').forEach((t, i) => t.classList.toggle('ws-stuck', i === stuckAt));
    host.querySelector('[data-lamp]').classList.toggle('ws-on', f.lamp);
    host.querySelector('[data-lamp-word]').textContent = f.lamp ? 'Lamp lit' : 'Lamp dark';
    if (f.rang) restart(host.querySelector('[data-bell]'), 'ws-ring'); else host.querySelector('[data-bell]').classList.remove('ws-ring');
    host.querySelectorAll('.ws-card').forEach(c => {
      const i = Number(c.dataset.rule), w = f.waits.filter(x => x.rule === i).map(x => x.left), timer = c.querySelector('.ws-timer');
      if (f.fired.includes(i)) restart(c, 'ws-fire'); else c.classList.remove('ws-fire');
      timer.hidden = !w.length; timer.innerHTML = w.length ? svg(CLOCK)+Math.min(...w) : '';
    });
    if (f.moved) look.since = performance.now() / 1000;
  }
  // What changed in one tick, in words.
  function news(f, before) {
    const out = [];
    if (f.pressed) out.push('Dot steps on plate '+f.pressed);
    if (f.rang) out.push('the bell rings');
    items.forEach(x => {
      if ((x.type === 'gate' || x.type === 'spring') && f.gates[x.id] !== before.gates[x.id]) out.push(thing(x)+(f.gates[x.id] ? ' opens' : x.type === 'spring' ? ' snaps shut' : ' closes'));
    });
    if (hasBridge && f.bridge !== before.bridge) out.push('the bridge '+(f.bridge ? 'comes down' : 'goes up'));
    if (f.lamp !== before.lamp) out.push('the lamp '+(f.lamp ? 'lights up' : 'goes out'));
    return out;
  }
  function sounds(f, before) {
    if (f.moved) api.sound.tick();
    if (f.pressed) api.sound.pop();
    if (f.rang) {api.sound.tone(1568, .5, 'sine', .06); api.sound.tone(2093, .35, 'sine', .03);}
    if (f.lamp && !before.lamp) api.sound.spark();
    if ((hasBridge && f.bridge !== before.bridge) || items.some(x => x.id in f.gates && f.gates[x.id] !== before.gates[x.id])) api.sound.clunk();
  }
  function reset() {stuckAt = -1; now = start(); paint(now, true);}
  function cycle(b, here) {
    if (busy || done || !blanks[b]) return;
    const {s, k, choose} = blanks[b];
    fill[s][k] = choose[(choose.indexOf(fill[s][k]) + 1) % choose.length];
    api.sound.place(); api.touch();
    if (now.t || stuckAt >= 0) reset();
    drawRules(here ? b : undefined);
  }
  // Where the wolf stops: in front of the first thing shut on the track, or the house if nothing is.
  function wolfStop(f) {
    for (let i = 1; i < L; i++) {
      const x = itemAt(i);
      if (x && ((x.id in f.gates && !f.gates[x.id]) || (x.type === 'bridge' && !f.bridge) || (x.type === 'tunnel' && !f.lamp))) return i - 1;
    }
    return L - 1;
  }
  function stuckText(r) {
    const b = items.find(x => x.at === r.stuck.at), fr = r.frames;
    const need = (fr.find(f => f.p === b.at - 1)?.t ?? 0) + 1;
    if (b.type === 'spring') {
      const open = fr.filter(f => f.gates[b.id]).map(f => f.t);
      return open.length ? cap(thing(b))+' was open on '+ticks(open)+', but Dot needed it on tick '+need+'.' : 'Nothing opened '+thing(b)+', so Dot is stuck.';
    }
    if (b.type === 'gate') return b.open || fr.some(f => f.gates[b.id]) ? cap(thing(b))+' shut before Dot got through.' : 'Nothing opened '+thing(b)+', so Dot is stuck.';
    if (b.type === 'bridge') return fr.some(f => f.bridge) ? 'The bridge went back up before Dot crossed.' : 'The bridge was still up, so Dot couldn’t cross the water.';
    return fr.some(f => f.lamp) ? 'The lamp went out before Dot got through the tunnel.' : 'The tunnel was dark, and Dot won’t walk into the dark.';
  }
  function tipFor(r) {
    if (level.fixed.length) return 'Tip: the bell rings twice. Was the lamp dark or lit each time? A rule’s check decides which ring it works on.';
    if (r.goal) return 'Tip: open things in front of Dot, then close them again once Dot has passed.';
    const b = items.find(x => x.at === r.stuck?.at);
    if (b?.type === 'spring') return 'Tip: Dot walks one tile each tick, and a spring gate stays open for two ticks. Count the tiles from the plate to the gate.';
    if (b?.type === 'tunnel') return 'Tip: something has to light the lamp before Dot reaches the tunnel.';
    return 'Tip: follow Dot one tick at a time. What happens on each plate, and what does that set off?';
  }
  function finish(r) {
    const last = r.frames.at(-1);
    if (r.stuck) {
      stuckAt = r.stuck.at; paint(last); busy = false; drawRules();
      api.miss(stuckText(r), tipFor(r)); return;
    }
    // Dot is home. If there is a wolf, it follows now and stops at the first shut thing.
    const go = () => {
      busy = false;
      if (!r.ok) {
        drawRules();
        look.mood = 'scared'; api.miss('Dot got home, but '+(r.goal === 'closed' ? 'the '+r.id+' gate was left open' : 'the bridge was left down')+', and the wolf got in too!', tipFor(r));
        return;
      }
      done = true; drawRules(); api.sound.yes();
      const shut = level.goal.closed ? 'the '+level.goal.closed[0]+' gate' : 'the raised bridge';
      api.win({stat:api.tries() + 1, label:'Starts', delay:900, praise:'Dot is home!'+(wolf ? ' And '+shut+' keeps the wolf out.' : ''), note:'It worked on the first Start.', again:'Can you make it work on the first Start?'});
    };
    if (!wolfEl) {go(); return;}
    api.sound.whoosh();
    restart(wolfEl, 'ws-chase');
    wolfEl.style.setProperty('--p', wolfStop(last));
    timer = setTimeout(go, api.reduced ? 150 : 900);
  }
  function begin() {
    if (busy || done) return;
    const empty = blanks.filter(b => fill[b.s][b.k] === undefined).length;
    if (empty) {api.say('Fill in every ? first. '+plural(empty, 'blank')+' still '+(empty === 1 ? 'needs' : 'need')+' a choice.'); api.sound.nope(); return;}
    busy = true; stuckAt = -1; drawRules();
    const r = run(level, rulesFor(level, fill));
    paint(start(), true);
    let k = 0, before = start();
    const step = () => {
      const f = r.frames[k];
      now = f; paint(f); sounds(f, before);
      const said = news(f, before);
      api.say(k === 0 ? 'Start!'+(said.length ? ' '+cap(said.join(', '))+'.' : '') : said.length ? 'Tick '+f.t+': '+said.join(', ')+'.' : 'Tick '+f.t+'.');
      before = f;
      if (k < r.frames.length - 1) {k++; timer = setTimeout(step, pace(api)); return;}
      timer = setTimeout(() => finish(r), pace(api));
    };
    step();
  }
  drawRules(); paint(now, true);
  host.addEventListener('click', e => {
    const b = e.target.closest('[data-blank]'); if (b) {cycle(Number(b.dataset.blank), true); return;}
    if (e.target.closest('[data-ws="start"]')) begin();
  });
  host.addEventListener('keydown', e => {const b = e.target.closest?.('[data-blank]'); if (b && (e.key === 'Enter' || e.key === ' ')) {e.preventDefault(); e.stopPropagation(); cycle(Number(b.dataset.blank), true);}});
  return {
    key(e) {if (/^[1-9]$/.test(e.key)) {cycle(Number(e.key) - 1); return true;} if (e.key === 'Enter') {begin(); return true;} return false;},
    show() {if (busy) return; fill = answer.map(f => ({...f})); reset(); drawRules();},
    shown:'The rules are filled in. Follow Dot one tick at a time in your head, then press Start.',
    guide:'<span>'+(blanks.length > 1 ? '<kbd>1</kbd>–<kbd>'+blanks.length+'</kbd> change a blank' : '<kbd>1</kbd> change the blank')+' · <kbd>Enter</kbd> Start</span>',
    destroy() {clearTimeout(timer);}
  };
}

const mini = (c, inner) => '<b class="qs-mini" style="--c:'+c+'">'+inner+'</b>';
const GAME = {
  id:'clockwork-workshop', title:'The Clockwork <span>Workshop</span>', accent:'#ffa94d', levelWord:'Machine',
  intro:{title:'Build the machine!'}, winTitle:'Home safe!', chapterDone:'The workshop hums along, and Dot is home safe.', markIcon:svg(GEAR),
  chapters:CHAPTERS,
  rules(ch) {
    return [
      [mini('#ffa94d', svg(GEAR)), 'Each rule says: when something happens, do something. Tap a ? to choose, then press Start.'],
      [[mini('#5ccf6a', '1'), 'Dot walks one tile every tick. Stepping on a plate is an event that can set off a rule.'],
        [mini('#ffd044', svg(BELL)), 'Ringing the bell and lighting the lamp are events too, so one rule can set off the next. The bell rings one tick after it’s told to.'],
        [mini('#59b0ff', svg(CLOCK)), 'Wait makes a rule hold off for some ticks. Spring gates snap shut two ticks after they open.'],
        [mini('#b08cff', svg(LAMP)), 'A rule with “if” only works when its check is true at that moment.']][ch]
    ];
  },
  crownRule:'Get Dot home on the first Start to earn a crown and 10 XP.',
  mount:mountMachine
};
export function launchQuest(container, quest, callbacks) {
  dressBoard(container, ["workshop/house"]);
  return launchShell(container, quest, callbacks, GAME);
}
