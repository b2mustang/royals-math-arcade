import {dressBoard} from './board-art.mjs';
import {launchShell, svg, plural} from './quest-shell.mjs';
import {CHAPTERS, SENSORS, OUTPUTS, CHOICES, evaluate, settings, truth, sockets, meets, layout} from './drawbridge-engine.mjs';

// Drawbridge Logic: a coding game about AND, OR and NOT. Levers send power along wires through gates to the
// drawbridge, lamps and the alarm. Kids set levers, fill empty gate sockets and complete truth tables.
const ICON = {
  bell:'<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0"/>',
  torch:'<path d="M9 10h6l-1.5 11h-3zM12 2c2.5 2 3 4 0 7-3-3-2.5-5 0-7z"/>',
  guard:'<path d="M4 15a8 8 0 0 1 16 0v3H4zM12 7V4M9 15v3M15 15v3"/>',
  horn:'<path d="M3 10v4h3l9 5V5L6 10zM18 9a4 4 0 0 1 0 6"/>',
  flag:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  moon:'<path d="M20 14A8 8 0 1 1 10 4a6.5 6.5 0 0 0 10 10z"/>'
};
const BOLT = '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>';
// Phones get a circuit that runs top to bottom; wider screens get one that runs left to right.
const NARROW = '(max-width: 600px)';
const dirNow = () => matchMedia(NARROW).matches ? 'down' : 'across';
// Redraw when the screen crosses that width. Returns the function that stops watching.
function watchSize(draw) {const m = matchMedia(NARROW), on = () => draw(); m.addEventListener('change', on); return () => m.removeEventListener('change', on);}
// Signs in the order they appear: top to bottom, or left to right.
const ranks = new WeakMap();
function ranked(c) {
  const dir = dirNow(), seen = ranks.get(c) || {};
  if (!seen[dir]) {const {pos} = layout(c, dir), k = dir === 'down' ? 'x' : 'y'; seen[dir] = c.outputs.slice().sort((a, b) => pos[a.id][k] - pos[b.id][k]); ranks.set(c, seen);}
  return seen[dir];
}
// A sign's name: "Lamp 2" when there are several lamps. `who` is for sentences: "Lamp 2" or "The drawbridge".
const label = (c, o) => {const same = ranked(c).filter(x => x.kind === o.kind); return OUTPUTS[o.kind].name+(same.length > 1 ? ' '+(same.indexOf(o) + 1) : '');};
const who = (c, o) => c.outputs.filter(x => x.kind === o.kind).length > 1 ? label(c, o) : 'The '+OUTPUTS[o.kind].name.toLowerCase();
const pace = api => api.reduced ? 180 : 560;
const word = (kind, on) => OUTPUTS[kind].short[on ? 1 : 0];
// The goal in a few words, e.g. "Drawbridge down · Alarm quiet" or "Lamp 1 lit · Lamp 2 dark".
const goal = c => ranked(c).map(o => '<b>'+label(c, o)+'</b> '+word(o.kind, o.want).toLowerCase()).join(' · ');

// ---------- The circuit picture ----------
// A gate's outline, centred on 0,0 and pointing along +x: `len` long and `wid` wide.
function gateShape(type, len, wid) {
  const a = -len / 2 + 2, b = len / 2;
  if (type === 'AND') {const r = wid / 2, x0 = b - 2 - r; return '<path class="db-gate-shape" d="M'+a+' '+(-r)+'H'+x0+'A'+r+' '+r+' 0 0 1 '+x0+' '+r+'H'+a+'z"/>';}
  if (type === 'OR') return '<path class="db-gate-shape" d="M'+a+' '+(-wid / 2)+'Q'+(a + len * .28)+' 0 '+a+' '+(wid / 2)+'Q'+(a + len * .7)+' '+(wid / 2)+' '+(b - 4)+' 0Q'+(a + len * .7)+' '+(-wid / 2)+' '+a+' '+(-wid / 2)+'z"/>';
  if (type === 'NOT') return '<path class="db-gate-shape" d="M'+(a + 4)+' '+(-wid / 2 + 4)+'L'+(b - 20)+' 0L'+(a + 4)+' '+(wid / 2 - 4)+'z"/><circle class="db-gate-shape" cx="'+(b - 12)+'" cy="0" r="7"/>';
  if (type === 'WIRE') return '<path class="db-gate-shape db-thru" d="M'+(a + 2)+' 0H'+(b - 4)+'"/>';
  return '';
}
// A sign's picture in its own 96 x 64 box. The lamp and bell are centred at x 44.
function signArt(kind, on) {
  if (kind === 'lamp') return '<circle cx="44" cy="26" r="21" class="db-lamp"/><path d="M35 49h18v9h-18z" class="db-base"/>';
  if (kind === 'alarm') return '<g class="db-bell"><image class="board-art alarm-art" href="assets/drawbridge/alarm.png" x="16" y="0" width="56" height="58"/><g class="alarm-sketch"><path class="db-bell-body" d="M26 44v-16a18 18 0 0 1 36 0v16l6 6H20z"/><circle class="db-base" cx="44" cy="54" r="5"/></g></g>';
  return '<rect class="db-moat" x="40" y="58" width="52" height="8" rx="3"/><image class="board-art gatehouse-art" href="assets/drawbridge/gatehouse.png" x="0" y="6" width="43" height="58" preserveAspectRatio="none"/><g class="gatehouse-sketch"><path class="db-tower" d="M8 64V6h7v-6h7v6h6v-6h7v6h6V64z"/><path class="db-arch" d="M16 64V34a8 8 0 0 1 16 0V64z"/></g>'+
    '<path class="db-chain" d="M38 12L'+(on ? '86 60' : '46 10')+'"/><rect class="db-plank" x="40" y="56" width="50" height="7" rx="2"/>';
}
// view = {setting, fill, power (show power?), depthShown (columns lit so far), levers/sockets (can tap?), wants, check}
function circuitSVG(c, view) {
  const dir = dirNow(), down = dir === 'down', {pos, depth, last, edges, W, H} = layout(c, dir), val = evaluate(c, view.setting, view.fill);
  const shown = id => view.power && (view.depthShown ?? 99) >= depth[id];
  const lit = id => shown(id) && val[id] === true;
  // A wire: curves between columns, straight through each relay slot.
  const wires = edges.map(e => {
    let d = 'M'+e.points[0].join(' ');
    for (let k = 1; k < e.points.length; k++) {
      const [x0, y0] = e.points[k - 1], [x1, y1] = e.points[k];
      if (down ? x0 === x1 : y0 === y1) d += 'L'+x1+' '+y1;
      else d += down ? 'C'+x0+' '+(y0 + y1) / 2+' '+x1+' '+(y0 + y1) / 2+' '+x1+' '+y1 : 'C'+(x0 + x1) / 2+' '+y0+' '+(x0 + x1) / 2+' '+y1+' '+x1+' '+y1;
    }
    return '<path class="db-wire'+(lit(e.from) && shown(e.to) ? ' db-on' : shown(e.to) ? ' db-off' : '')+'" d="'+d+'"/>';
  });
  const nodes = [];
  c.inputs.forEach((n, i) => {
    const {x, y, w, h} = pos[n.id], on = Boolean(view.setting[i]), s = SENSORS[n.sensor], live = view.levers;
    const face = down
      ? '<text x="'+(x + w / 2)+'" y="'+(y + 25)+'" class="db-name db-mid">'+s.name+'</text><g transform="translate('+(x + 10)+' '+(y + 38)+') scale(1.1)" class="db-icon">'+ICON[n.sensor]+'</g>'+
        '<rect x="'+(x + w - 52)+'" y="'+(y + 38)+'" width="40" height="24" rx="12" class="db-track"/><circle cx="'+(x + w - (on ? 24 : 40))+'" cy="'+(y + 50)+'" r="9" class="db-knob"/>'
      : '<g transform="translate('+(x + 10)+' '+(y + 18)+') scale(1.25)" class="db-icon">'+ICON[n.sensor]+'</g><text x="'+(x + 46)+'" y="'+(y + 30)+'" class="db-name">'+s.name+'</text>'+
        '<text x="'+(x + 46)+'" y="'+(y + 50)+'" class="db-state">'+(on ? 'ON' : 'OFF')+'</text><rect x="'+(x + w - 52)+'" y="'+(y + 21)+'" width="40" height="24" rx="12" class="db-track"/><circle cx="'+(x + w - (on ? 24 : 40))+'" cy="'+(y + 33)+'" r="9" class="db-knob"/>';
    nodes.push('<g class="db-lever'+(on ? ' db-up' : '')+(live ? ' db-click' : '')+'"'+(live ? ' data-lever="'+i+'" role="button" tabindex="0" aria-pressed="'+on+'" aria-label="'+s.name+' lever, '+(on ? 'on' : 'off')+'"' : '')+'>'+
      '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="12" class="db-box"/>'+face+'</g>');
  });
  c.gates.forEach(g => {
    const {x, y, w, h} = pos[g.id], type = g.type || view.fill[g.id], cx = x + w / 2, cy = y + h / 2, len = down ? h : w;
    const off = type === 'NOT' ? -len * .16 : type === 'AND' ? -len * .08 : -len * .02;
    const tag = type === 'WIRE' ? '' : '<text x="'+(down ? cx : cx + off)+'" y="'+((down ? cy + off : cy) + 6)+'" class="db-gate-text'+(down && type === 'NOT' ? ' db-small' : '')+'">'+(type || '?')+'</text>';
    const socket = g.socket ? '<rect x="'+(x - 4)+'" y="'+(y - 6)+'" width="'+(w + 8)+'" height="'+(h + 12)+'" rx="12" class="db-socket'+(type ? ' db-filled' : '')+'"/>' : '';
    const n = sockets(c).indexOf(g), live = g.socket && view.sockets;
    nodes.push('<g class="db-gate'+(lit(g.id) ? ' db-on' : '')+(live ? ' db-click' : '')+'"'+(live ? ' data-socket="'+g.id+'" role="button" tabindex="0" aria-label="Socket '+(n + 1)+', '+(g.socket === 2 ? 'two wires' : 'one wire')+': '+(type || 'empty')+'"' : '')+'>'+socket+
      '<g transform="translate('+cx+' '+cy+')'+(down ? ' rotate(90)' : '')+'">'+gateShape(type, len, down ? w : h)+'</g>'+tag+
      (g.socket ? '<text x="'+(x + w - 2)+'" y="'+(y - 10)+'" class="db-socket-n">'+(n + 1)+'</text>' : '')+'</g>');
  });
  c.outputs.forEach(o => {
    const {x, y, w, h} = pos[o.id], on = lit(o.id), info = OUTPUTS[o.kind], state = info.short[o.want ? 1 : 0];
    // Across: name on top, picture on the left, the wanted state on the right. Down: name, picture, wanted state.
    const art = '<g transform="translate('+(down ? x + w / 2 - 44 * .82 : x)+' '+(y + (down ? 22 : 26))+')'+(down ? ' scale(.82)' : '')+'">'+signArt(o.kind, on)+'</g>';
    const want = !view.wants ? '' : down
      ? '<g class="db-want'+(o.want ? ' db-want-on' : '')+'"><rect x="'+(x + w / 2 - 28)+'" y="'+(y + h - 30)+'" width="56" height="24" rx="12"/><text x="'+(x + w / 2)+'" y="'+(y + h - 13)+'">'+state+'</text></g>'
      : '<g class="db-want'+(o.want ? ' db-want-on' : '')+'"><text x="'+(x + w - 30)+'" y="'+(y + 38)+'" class="db-want-head">Want</text><rect x="'+(x + w - 56)+'" y="'+(y + 46)+'" width="52" height="24" rx="12"/><text x="'+(x + w - 30)+'" y="'+(y + 62)+'">'+state+'</text></g>';
    const mark = view.check ? (val[o.id] === Boolean(o.want) ? ' db-right' : ' db-wrong') : '';
    nodes.push('<g class="db-out db-o-'+o.kind+(on ? ' db-on' : '')+mark+'"><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="12" class="db-out-box"/><text x="'+(x + w / 2)+'" y="'+(y + 17)+'" class="db-out-name">'+label(c, o)+'</text>'+art+want+'</g>');
  });
  return '<svg class="db-circuit db-'+dir+'" viewBox="0 0 '+W+' '+H+'" style="--w:'+W+'" role="img" aria-label="Circuit">'+wires.join('')+nodes.join('')+'</svg>';
}
// One row's lever states, as chips.
const cellsFor = setting => setting.map(v => '<td><span class="db-chip'+(v ? ' db-chip-on' : '')+'">'+(v ? 'On' : 'Off')+'</span></td>').join('');
const headFor = c => c.inputs.map(n => '<th>'+SENSORS[n.sensor].name+'</th>').join('');

// ---------- Lever puzzles ----------
function mountLevers(host, level, api) {
  const c = level.circuit;
  let setting = c.inputs.map(() => 0), power = level.live, depthShown = null, busy = false, done = false, check = false, timer = 0;
  function draw(focus) {
    host.innerHTML = '<div class="db"><p class="db-rule">'+svg(BOLT)+'<span>Goal: '+goal(c)+'</span></p>'+
      '<div class="db-board">'+circuitSVG(c, {setting, fill:{}, power, depthShown, levers:!busy && !done, wants:true, check})+'</div>'+
      '<div class="qs-go"><button type="button" class="button gold" data-db="test"'+(busy || done ? ' disabled' : '')+'>'+svg(BOLT)+' Test</button></div></div>';
    if (focus !== undefined) host.querySelector('[data-lever="'+focus+'"]')?.focus();
  }
  function flip(i, here) {
    if (busy || done || i >= setting.length) return;
    setting[i] ^= 1; power = level.live; depthShown = null; check = false; api.touch();
    setting[i] ? api.sound.tone(660, .08, 'square', .03, 990) : api.sound.tone(520, .08, 'square', .03, 330);
    draw(here ? i : undefined);
  }
  function test() {
    if (busy || done) return;
    busy = true; power = true; depthShown = 0; api.sound.whoosh();
    const {last} = layout(c);
    const step = () => {
      draw();
      if (depthShown < last) {depthShown++; timer = setTimeout(step, api.reduced ? 60 : 230); return;}
      busy = false; depthShown = null; check = true;
      if (meets(c, setting)) {done = true; draw(); api.sound.clunk(); api.win({stat:api.tries(), praise:'Clunk! Every sign matches. The power went just where you planned.', note:'Right on the first test.'}); return;}
      draw();
      const v = evaluate(c, setting), wrong = ranked(c).filter(o => v[o.id] !== Boolean(o.want));
      api.miss(who(c, wrong[0])+' '+OUTPUTS[wrong[0].kind].did[v[wrong[0].id] ? 1 : 0]+'.'+(wrong.length > 1 ? ' '+plural(wrong.length - 1, 'other sign')+' didn’t match either.' : '')+' Signs in red are wrong: follow their wires back to the levers.',
        'Tip: start at the sign and work backwards. A NOT gate needs no power in to give power out; AND needs both wires, OR needs one.');
    };
    step();
  }
  draw();
  const unwatch = watchSize(() => draw());
  host.addEventListener('click', e => {
    const l = e.target.closest('[data-lever]'); if (l) {flip(Number(l.dataset.lever), true); return;}
    if (e.target.closest('[data-db="test"]')) test();
  });
  host.addEventListener('keydown', e => {const l = e.target.closest?.('[data-lever]'); if (l && (e.key === 'Enter' || e.key === ' ')) {e.preventDefault(); e.stopPropagation(); flip(Number(l.dataset.lever), true);}});
  return {
    key(e) {if (/^[1-9]$/.test(e.key)) {flip(Number(e.key) - 1); return true;} if (e.key === 'Enter') {test(); return true;} return false;},
    show() {setting = level.secret.slice(); power = level.live; check = false; draw();},
    shown:'The levers are set. Follow the power along each wire, then press Test.',
    guide:'<span><kbd>1</kbd>–<kbd>'+c.inputs.length+'</kbd> flip a lever · <kbd>Enter</kbd> Test</span>',
    destroy() {clearTimeout(timer); unwatch();}
  };
}

// ---------- Socket puzzles: every row of the table must match ----------
function mountSockets(host, level, api) {
  const c = level.circuit, rows = settings(c.inputs.length), slots = sockets(c);
  let fill = {}, gets = rows.map(() => null), row = -1, busy = false, done = false, timer = 0;
  function draw(focus) {
    const setting = row >= 0 ? rows[row] : c.inputs.map(() => 0);
    host.innerHTML = '<div class="db db-wide"><p class="db-rule">'+svg(BOLT)+'<span>'+(level.rule ? '<b>Rule:</b> '+level.rule : '<b>Match the table:</b> the bridge must do what the Wants column says in every row.')+'</span></p>'+
      '<div class="db-main'+(layout(c).W > 760 ? ' db-stack' : '')+'"><div class="db-board">'+circuitSVG(c, {setting, fill, power:row >= 0, sockets:!busy && !done})+'</div>'+
      '<table class="db-table"><thead><tr>'+headFor(c)+'<th>Wants</th><th>Gets</th></tr></thead><tbody>'+rows.map((s, r) =>
        '<tr class="'+(r === row ? 'db-now' : '')+(gets[r] !== null && gets[r] !== level.want[r] ? ' db-miss' : '')+'">'+cellsFor(s)+
        '<td class="db-w">'+word('bridge', level.want[r])+'</td><td class="db-g">'+(gets[r] === null ? '' : word('bridge', gets[r])+(gets[r] === level.want[r] ? ' ✓' : ' ✗'))+'</td></tr>').join('')+'</tbody></table></div>'+
      '<div class="qs-go"><button type="button" class="button gold" data-db="test"'+(busy || done ? ' disabled' : '')+'>'+svg(BOLT)+' Test every way</button></div></div>';
    if (focus) host.querySelector('[data-socket="'+focus+'"]')?.focus();
  }
  function cycle(id, here) {
    if (busy || done) return;
    const g = slots.find(s => s.id === id), opts = CHOICES[g.socket];
    fill[id] = opts[(opts.indexOf(fill[id]) + 1) % opts.length];
    gets = rows.map(() => null); row = -1; api.sound.place(); api.touch(); draw(here ? id : undefined);
  }
  function test() {
    if (busy || done) return;
    const empty = slots.filter(s => !fill[s.id]);
    if (empty.length) {api.say('Choose a gate for every socket first. '+plural(empty.length, 'socket')+' still empty.'); api.sound.nope(); return;}
    busy = true; gets = rows.map(() => null); row = 0; api.sound.whoosh();
    const step = () => {
      gets[row] = truth(c, fill)[row];
      draw();
      const ok = gets[row] === level.want[row];
      ok ? api.sound.tick() : api.sound.nope();
      if (!ok) {
        busy = false; draw();
        const s = rows[row], what = c.inputs.map((n, i) => SENSORS[n.sensor][s[i] ? 'on' : 'off']).join(' and ');
        api.miss('When '+what+', the bridge should be '+word('bridge', level.want[row]).toLowerCase()+', but it '+OUTPUTS.bridge.did[gets[row]]+'.',
          level.rule ? 'Tip: read the rule in pieces. “And” needs both parts; “or” needs one; “not” or “never” flips a part.' : 'Tip: look at the rows where the bridge comes down. What do their levers have in common? Then pick gates that make just those rows work.');
        return;
      }
      if (row === rows.length - 1) {busy = false; done = true; draw(); api.sound.clunk(); api.win({stat:api.tries(), praise:'Every row matches! The drawbridge follows the rule.', note:'Right on the first test.'}); return;}
      row++; timer = setTimeout(step, pace(api));
    };
    step();
  }
  draw();
  const unwatch = watchSize(() => draw());
  host.addEventListener('click', e => {
    const s = e.target.closest('[data-socket]'); if (s) {cycle(s.dataset.socket, true); return;}
    if (e.target.closest('[data-db="test"]')) test();
  });
  host.addEventListener('keydown', e => {const s = e.target.closest?.('[data-socket]'); if (s && (e.key === 'Enter' || e.key === ' ')) {e.preventDefault(); e.stopPropagation(); cycle(s.dataset.socket, true);}});
  return {
    key(e) {if (/^[1-9]$/.test(e.key)) {const s = slots[Number(e.key) - 1]; if (s) cycle(s.id); return true;} if (e.key === 'Enter') {test(); return true;} return false;},
    show() {fill = {...level.answer}; gets = rows.map(() => null); row = -1; draw();},
    shown:'The gates are in their sockets. Check a row or two against the '+(level.rule ? 'rule' : 'table')+', then press Test every way.',
    guide:'<span>'+(slots.length > 1 ? '<kbd>1</kbd>–<kbd>'+slots.length+'</kbd> change a socket' : '<kbd>1</kbd> change the socket')+' · <kbd>Enter</kbd> Test every way</span>',
    destroy() {clearTimeout(timer); unwatch();}
  };
}

// ---------- Table puzzles: fill in what the bridge does ----------
function mountTable(host, level, api) {
  const c = level.circuit, rows = settings(c.inputs.length), answer = truth(c);
  let marks = rows.map(() => null), bad = [], row = -1, busy = false, done = false, timer = 0;
  function draw(focus) {
    host.innerHTML = '<div class="db db-wide"><p class="db-rule">'+svg(BOLT)+'<span>Fill in what the drawbridge does for every way the levers can go.</span></p>'+
      '<div class="db-main'+(layout(c).W > 760 ? ' db-stack' : '')+'"><div class="db-board">'+circuitSVG(c, {setting:row >= 0 ? rows[row] : c.inputs.map(() => 0), fill:{}, power:row >= 0})+'</div>'+
      '<table class="db-table"><thead><tr>'+headFor(c)+'<th>Bridge</th></tr></thead><tbody>'+rows.map((s, r) =>
        '<tr class="'+(r === row ? 'db-now' : '')+'">'+cellsFor(s)+'<td><button type="button" class="db-cell'+(bad.includes(r) ? ' db-bad' : '')+(marks[r] === null ? '' : marks[r] ? ' db-cell-on' : ' db-cell-off')+'" data-row="'+r+'"'+(busy || done ? ' disabled' : '')+' aria-label="Row '+(r + 1)+': '+(marks[r] === null ? 'not set' : word('bridge', marks[r]))+'">'+(marks[r] === null ? '?' : word('bridge', marks[r]))+'</button></td></tr>').join('')+'</tbody></table></div>'+
      '<div class="qs-go"><button type="button" class="button gold" data-db="check"'+(busy || done ? ' disabled' : '')+'>Check</button></div></div>';
    if (focus !== undefined) host.querySelector('[data-row="'+focus+'"]')?.focus();
  }
  function toggle(r, here) {if (busy || done || r >= rows.length) return; marks[r] = marks[r] === null ? 1 : marks[r] ? 0 : 1; bad = bad.filter(x => x !== r); api.sound.click(); api.touch(); draw(here ? r : undefined);}
  function check() {
    if (busy || done) return;
    if (marks.includes(null)) {api.say('Fill in every row first. '+plural(marks.filter(m => m === null).length, 'row')+' still show ?.'); api.sound.nope(); return;}
    bad = marks.map((m, r) => m === answer[r] ? -1 : r).filter(r => r >= 0);
    if (bad.length) {draw(); api.miss(plural(bad.length, 'row')+' '+(bad.length === 1 ? 'is' : 'are')+' not right yet. '+(bad.length === 1 ? 'It’s' : 'They’re')+' marked in red.', 'Tip: for each row, set the levers in your head and follow the power through each gate.'); return;}
    busy = true; row = 0;
    const step = () => {draw(); api.sound.tick(); if (row === rows.length - 1) {busy = false; done = true; draw(); api.sound.clunk(); api.win({stat:api.tries(), praise:'The whole table is right! That’s every way the levers can go.', note:'Every row right first time.'}); return;} row++; timer = setTimeout(step, api.reduced ? 120 : 380);};
    step();
  }
  draw();
  const unwatch = watchSize(() => draw());
  host.addEventListener('click', e => {
    const b = e.target.closest('[data-row]'); if (b) {toggle(Number(b.dataset.row), true); return;}
    if (e.target.closest('[data-db="check"]')) check();
  });
  return {
    key(e) {if (/^[1-8]$/.test(e.key)) {toggle(Number(e.key) - 1); return true;} if (e.key === 'Enter') {check(); return true;} return false;},
    show() {marks = answer.slice(); bad = []; draw();},
    shown:'The table is filled in. Pick a row, follow the power through the circuit, then press Check.',
    guide:'<span><kbd>1</kbd>–<kbd>'+rows.length+'</kbd> change a row · <kbd>Enter</kbd> Check</span>',
    destroy() {clearTimeout(timer); unwatch();}
  };
}

const mini = (c, inner) => '<b class="qs-mini" style="--c:'+c+'">'+inner+'</b>';
const GAME = {
  id:'drawbridge-logic', title:'Drawbridge <span>Logic</span>', accent:'#ffd044', levelWord:'Puzzle',
  intro:{title:'Power the drawbridge!'}, winTitle:'Clunk!', chapterDone:'The drawbridge is in good hands.', markIcon:svg(BOLT),
  chapters:CHAPTERS,
  rules(ch) {
    return [
      [mini('#ffd044', svg(BOLT)), 'Power flows from the levers along the wires. Gold wires have power; dark ones don’t.'],
      [[mini('#e84a5f', 'NOT'), 'NOT flips power: power in gives none out, and no power in gives power out.'],
        [mini('#59b0ff', 'AND'), 'AND gives power only when both wires have power. OR gives power when either one does, or both.'],
        [mini('#b08cff', '?'), 'Tap an empty socket to choose a gate. Test every way tries all the lever settings against the rule.'],
        [mini('#5ccf6a', '✓'), 'A truth table has one row for every way the levers can go, and says what the bridge does in each.']][ch]
    ];
  },
  crownRule:'Get a puzzle right on the first test to earn a crown and 10 XP.',
  mount(host, level, api) {return (level.kind === 'levers' ? mountLevers : level.kind === 'sockets' ? mountSockets : mountTable)(host, level, api);}
};
export function launchQuest(container, quest, callbacks) {
  dressBoard(container, ["drawbridge/gatehouse","drawbridge/alarm"]);
  return launchShell(container, quest, callbacks, GAME);
}
