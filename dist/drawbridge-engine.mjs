// Drawbridge Logic: circuits of levers, gates (AND, OR, NOT) and outputs (the drawbridge, lamps, the alarm bell).
// A circuit is {inputs:[{id, sensor}], gates:[{id, type | socket:1|2, in:[ids]}], outputs:[{id, kind, in, want}]}.
// Gates are listed so that each one only reads earlier ones. This file evaluates, lays out and makes the chapters.
export const SENSORS = {
  bell:{name:'Bell', on:'the bell rings', off:'the bell is silent'},
  torch:{name:'Torch', on:'the torch is lit', off:'the torch is out'},
  guard:{name:'Guard', on:'the guard is awake', off:'the guard is asleep'},
  horn:{name:'Horn', on:'the horn blows', off:'the horn is quiet'},
  flag:{name:'Flag', on:'the flag is up', off:'the flag is down'},
  moon:{name:'Moon', on:'the moon is out', off:'the moon is hidden'}
};
export const OUTPUTS = {
  bridge:{name:'Drawbridge', short:['Up', 'Down'], did:['stayed up', 'came down']},
  lamp:{name:'Lamp', short:['Dark', 'Lit'], did:['stayed dark', 'lit up']},
  alarm:{name:'Alarm', short:['Quiet', 'Ring'], did:['stayed quiet', 'rang']}
};
export const CHOICES = {2:['AND', 'OR'], 1:['NOT', 'WIRE']};
const apply = (type, v) => type === 'AND' ? v.every(Boolean) : type === 'OR' ? v.some(Boolean) : type === 'NOT' ? !v[0] : Boolean(v[0]);
// Values of every node for one lever setting. `fill` gives a type to each socket. A socket left empty gives null.
export function evaluate(c, setting, fill = {}) {
  const val = {};
  c.inputs.forEach((n, i) => {val[n.id] = Boolean(setting[i]);});
  for (const g of c.gates) {
    const type = g.type || fill[g.id];
    if (!type || g.in.some(i => val[i] === null)) {val[g.id] = null; continue;}
    val[g.id] = apply(type, g.in.map(i => val[i]));
  }
  c.outputs.forEach(o => {val[o.id] = val[o.in];});
  return val;
}
// Every lever setting, in counting order: 00, 01, 10, 11 (the first lever is the left digit).
export const settings = n => Array.from({length:2 ** n}, (_, k) => Array.from({length:n}, (_, i) => (k >> (n - 1 - i)) & 1));
export const truth = (c, fill = {}, out = c.outputs[0].id) => settings(c.inputs.length).map(s => evaluate(c, s, fill)[out] ? 1 : 0);
export const sockets = c => c.gates.filter(g => g.socket);
// Every way to fill the sockets, for checking how many answers a puzzle has.
export function fills(c) {
  let out = [{}];
  for (const g of sockets(c)) out = out.flatMap(f => CHOICES[g.socket].map(t => ({...f, [g.id]:t})));
  return out;
}
export const meets = (c, setting, fill = {}) => c.outputs.every(o => evaluate(c, setting, fill)[o.id] === Boolean(o.want));

// ---------- Layout ----------
// Power flows across (levers on the left) on wide screens, or down (levers on top) on phones. Nodes sit in columns
// by depth: levers, gates, then signs. A node sits level with the wires coming into it. A wire that skips a column
// gets its own slot there (a relay), so it bends around gates instead of running behind them.
// Sizes: `len` runs along the flow of power, `wid` across it.
export const SIZE = {
  across:{lever:{len:164, wid:66}, gate:{len:92, wid:62}, out:{len:150, wid:96}, lane:116, gap:40, pad:20, space:30, room:14},
  down:{lever:{len:72, wid:104}, gate:{len:62, wid:74}, out:{len:110, wid:96}, lane:70, gap:32, pad:12, space:12, room:10}
};
const RELAY = 12;
export function layout(c, dir = 'across') {
  const S = SIZE[dir], depth = {}, at = {};
  c.inputs.forEach(n => {depth[n.id] = 0;});
  c.gates.forEach(g => {depth[g.id] = 1 + Math.max(...g.in.map(i => depth[i]));});
  const last = Math.max(0, ...c.gates.map(g => depth[g.id])) + 1;
  c.outputs.forEach(o => {depth[o.id] = last;});
  const start = d => d === 0 ? S.pad : S.pad + S.lever.len + S.gap + (d - 1) * (S.lane + S.gap);
  const edges = [];
  c.gates.forEach(g => g.in.forEach(i => edges.push({from:i, to:g.id})));
  c.outputs.forEach(o => edges.push({from:o.in, to:o.id}));
  edges.forEach((e, k) => {e.relays = []; for (let d = depth[e.from] + 1; d < depth[e.to]; d++) e.relays.push('~'+k+'~'+d);});
  c.inputs.forEach((n, i) => {at[n.id] = {m:S.pad, k:S.pad + i * (S.lever.wid + S.space), ...S.lever};});
  const mid = id => at[id].k + at[id].wid / 2;
  // Where an edge enters column d: at its source, or at its relay in the column before.
  const before = (e, d) => mid(d - 1 === depth[e.from] ? e.from : e.relays[d - 1 - depth[e.from] - 1]);
  for (let d = 1; d <= last; d++) {
    const items = [], size = d === last ? S.out : S.gate;
    (d === last ? c.outputs : c.gates.filter(g => depth[g.id] === d)).forEach(n => {
      const ins = edges.filter(e => e.to === n.id);
      items.push({id:n.id, want:ins.reduce((t, e) => t + before(e, d), 0) / ins.length, ...size});
    });
    edges.forEach(e => {const k = d - depth[e.from] - 1; if (k >= 0 && k < e.relays.length) items.push({id:e.relays[k], want:before(e, d), len:S.gate.len, wid:RELAY, relay:true});});
    items.sort((a, b) => a.want - b.want);
    let floor = S.pad;
    items.forEach(it => {
      const k = Math.max(floor, it.want - it.wid / 2);
      at[it.id] = {m:d === last ? start(d) + 4 : start(d) + (S.lane - it.len) / 2, k, len:it.len, wid:it.wid, relay:Boolean(it.relay)};
      floor = k + it.wid + S.room;
    });
  }
  // Each wire's points: out of its source, straight through its relays, into its port. A gate's ports go in the
  // order its wires arrive, so the two wires into a gate never cross.
  const into = {};
  edges.forEach(e => {(into[e.to] ||= []).push(e);});
  Object.values(into).forEach(list => list.sort((a, b) => before(a, depth[a.to]) - before(b, depth[b.to])).forEach((e, k) => {e.port = k; e.ports = list.length;}));
  const pt = (m, k) => dir === 'across' ? [m, k] : [k, m];
  edges.forEach(e => {
    const a = at[e.from], t = at[e.to], gate = depth[e.to] < last;
    e.points = [pt(a.m + a.len, a.k + a.wid / 2)];
    e.relays.forEach(r => {const p = at[r]; e.points.push(pt(p.m, p.k + p.wid / 2), pt(p.m + p.len, p.k + p.wid / 2));});
    e.points.push(pt(t.m + (gate ? 4 : 0), gate ? t.k + t.wid * (e.port + 1) / (e.ports + 1) : t.k + t.wid / 2));
  });
  const pos = {};
  Object.entries(at).forEach(([id, a]) => {const [x, y] = pt(a.m, a.k), [w, h] = dir === 'across' ? [a.len, a.wid] : [a.wid, a.len]; pos[id] = {x, y, w, h, relay:Boolean(a.relay)};});
  const boxes = Object.values(pos);
  return {dir, pos, depth, last, edges, W:Math.max(...boxes.map(p => p.x + p.w)) + S.pad, H:Math.max(...boxes.map(p => p.y + p.h)) + S.pad};
}

// ---------- Chapters ----------
const I = (...ids) => ids.map(id => ({id}));
const G = (id, type, ...ins) => typeof type === 'number' ? {id, socket:type, in:ins} : {id, type, in:ins};
const O = (id, kind, from) => ({id, kind, in:from});
// Give the levers sensor names, picked fresh each time.
function name(rnd, c) {
  const pool = rnd.shuffle(Object.keys(SENSORS));
  return {...c, inputs:c.inputs.map((n, i) => ({...n, sensor:pool[i]}))};
}
// A lever puzzle: a hidden setting decides what each output wants. Rerolls until all-off isn't already right.
function levers(rnd, name_, intro, c, {live = false, secret = null} = {}) {
  for (let t = 0; t < 50; t++) {
    const s = secret || c.inputs.map(() => rnd.int(0, 1));
    const v = evaluate(c, s), out = {...c, outputs:c.outputs.map(o => ({...o, want:v[o.id] ? 1 : 0}))};
    if (meets(out, c.inputs.map(() => 0))) continue;
    return {kind:'levers', name:name_, intro, circuit:out, live, secret:s};
  }
  throw new Error('No lever puzzle for '+name_);
}
const say = (c, i, on = true) => SENSORS[c.inputs[i].sensor][on ? 'on' : 'off'];
// A socket puzzle: the rule's table is made from the answer, so the answer always fits.
const socketsLevel = (name_, intro, c, answer, rule) => ({kind:'sockets', name:name_, intro, circuit:c, answer, want:truth(c, answer), rule});
export const CHAPTERS = [
  {name:'Levers and Lamps', skill:'Wires & NOT', grades:'3', blurb:'Flip the levers to send power along the wires. A NOT gate turns power upside down: power in, none out.',
    make(rnd) {
      return [
        levers(rnd, 'Light the Lamps', 'Each lever powers a lamp. Flip the levers so every lamp matches the sign beside it, then press Test.', name(rnd, {inputs:I('a', 'b', 'c'), gates:[], outputs:[O('l1', 'lamp', 'a'), O('l2', 'lamp', 'b'), O('l3', 'lamp', 'c')]}), {live:true}),
        levers(rnd, 'The Upside-down Gate', 'A NOT gate gives power out only when no power comes in. Work out the levers first, then press Test.', name(rnd, {inputs:I('a', 'b'), gates:[G('n1', 'NOT', 'a')], outputs:[O('l1', 'lamp', 'n1'), O('l2', 'lamp', 'b')]})),
        levers(rnd, 'Two NOTs', 'Two NOT gates in a row: what comes out the end?', name(rnd, {inputs:I('a', 'b'), gates:[G('n1', 'NOT', 'a'), G('n2', 'NOT', 'n1'), G('n3', 'NOT', 'b')], outputs:[O('l1', 'lamp', 'n2'), O('l2', 'lamp', 'n3')]})),
        levers(rnd, 'Split Wires', 'One lever can power two things. Follow each wire from the lever to its lamp.', name(rnd, {inputs:I('a', 'b'), gates:[G('n1', 'NOT', 'a'), G('n2', 'NOT', 'b')], outputs:[O('l1', 'lamp', 'a'), O('l2', 'alarm', 'n1'), O('l3', 'lamp', 'n2')]})),
        levers(rnd, 'Light the Way', 'Three levers and four signs. Plan it all, then Test once.', name(rnd, {inputs:I('a', 'b', 'c'), gates:[G('n1', 'NOT', 'a'), G('n2', 'NOT', 'b'), G('n3', 'NOT', 'c'), G('n4', 'NOT', 'n3')], outputs:[O('l1', 'lamp', 'n1'), O('l2', 'lamp', 'b'), O('l3', 'lamp', 'n2'), O('l4', 'lamp', 'n4')]}))
      ];
    }},
  {name:'Gate Keepers', skill:'AND & OR', grades:'3–4', blurb:'An AND gate needs power on both wires. An OR gate needs power on at least one. Set the levers to lower the drawbridge.',
    make(rnd) {
      return [
        levers(rnd, 'Both Levers', 'An AND gate only gives power when both of its wires have power. Lower the drawbridge!', name(rnd, {inputs:I('a', 'b'), gates:[G('g1', 'AND', 'a', 'b')], outputs:[O('br', 'bridge', 'g1')]}), {live:true, secret:[1, 1]}),
        levers(rnd, 'Either Lever', 'An OR gate gives power when either wire has power, or both. Lower the bridge, but keep the alarm quiet.', name(rnd, {inputs:I('a', 'b'), gates:[G('g1', 'OR', 'a', 'b')], outputs:[O('br', 'bridge', 'g1'), O('al', 'alarm', 'b')]}), {secret:[1, 0]}),
        levers(rnd, 'Not the Guard', 'AND with a NOT on one wire. Which way must each lever go?', name(rnd, {inputs:I('a', 'b'), gates:[G('n1', 'NOT', 'b'), G('g1', 'AND', 'a', 'n1')], outputs:[O('br', 'bridge', 'g1')]}), {secret:[1, 0]}),
        levers(rnd, 'Three Levers', 'Lower the bridge, and keep the alarm quiet.', name(rnd, {inputs:I('a', 'b', 'c'), gates:[G('g1', 'OR', 'a', 'b'), G('g2', 'AND', 'a', 'b'), G('g3', 'AND', 'g1', 'c')], outputs:[O('al', 'alarm', 'g2'), O('br', 'bridge', 'g3')]}), {secret:rnd.pick([[1, 0, 1], [0, 1, 1]])}),
        levers(rnd, 'The Castle Gate', 'Lower the bridge and light the lamp. Every gate counts!', name(rnd, {inputs:I('a', 'b', 'c'), gates:[G('g1', 'AND', 'a', 'b'), G('n1', 'NOT', 'c'), G('g2', 'OR', 'g1', 'n1')], outputs:[O('br', 'bridge', 'g2'), O('lp', 'lamp', 'c')]}), {secret:[1, 1, 1]})
      ];
    }},
  {name:'Fill the Sockets', skill:'Logic rules', grades:'4–5', blurb:'The gates are missing! Tap each empty socket to choose a gate, so the drawbridge follows the rule every time.',
    make(rnd) {
      const first = rnd.pick(['AND', 'OR']), second = first === 'AND' ? 'OR' : 'AND';
      const two = (type, nm, intro) => {const c = name(rnd, {inputs:I('a', 'b'), gates:[G('s1', 2, 'a', 'b')], outputs:[O('br', 'bridge', 's1')]});
        return socketsLevel(nm, intro, c, {s1:type}, type === 'AND' ? 'Lower the bridge only when '+say(c, 0)+' and '+say(c, 1)+'.' : 'Lower the bridge when '+say(c, 0)+' or '+say(c, 1)+', or both.');};
      const c3 = name(rnd, {inputs:I('a', 'b'), gates:[G('s1', 1, 'b'), G('s2', 2, 'a', 's1')], outputs:[O('br', 'bridge', 's2')]}), v3 = rnd.int(0, 1);
      const c4 = name(rnd, {inputs:I('a', 'b', 'c'), gates:[G('s1', 2, 'a', 'b'), G('s2', 1, 'c'), G('s3', 2, 's1', 's2')], outputs:[O('br', 'bridge', 's3')]}), v4 = rnd.int(0, 2);
      const c5 = name(rnd, {inputs:I('a', 'b', 'c'), gates:[G('s1', 1, 'a'), G('s2', 2, 'b', 'c'), G('s3', 2, 's1', 's2')], outputs:[O('br', 'bridge', 's3')]}), v5 = rnd.int(0, 1);
      return [
        two(first, 'Pick the Gate', 'Tap the empty socket to choose AND or OR, then press Test. The test tries every way the levers can go.'),
        two(second, 'The Other Gate', 'A new rule. Which gate makes the bridge follow it?'),
        v3 ? socketsLevel('But Not When', 'Some sockets take one wire: choose NOT, or a plain WIRE that passes power straight through.', c3, {s1:'NOT', s2:'AND'}, 'Lower the bridge when '+say(c3, 0)+', but not when '+say(c3, 1)+'.')
          : socketsLevel('Or Any Time', 'Some sockets take one wire: choose NOT, or a plain WIRE that passes power straight through.', c3, {s1:'NOT', s2:'OR'}, 'Lower the bridge when '+say(c3, 0)+', or any time '+say(c3, 1, false)+'.'),
        [socketsLevel('Two and One', 'Three sockets this time. Read the rule in pieces.', c4, {s1:'OR', s2:'NOT', s3:'AND'}, 'Lower the bridge when '+say(c4, 0)+' or '+say(c4, 1)+', but never when '+say(c4, 2)+'.'),
          socketsLevel('Two and One', 'Three sockets this time. Read the rule in pieces.', c4, {s1:'AND', s2:'NOT', s3:'OR'}, 'Lower the bridge when '+say(c4, 0)+' and '+say(c4, 1)+', or any time '+say(c4, 2, false)+'.'),
          socketsLevel('Two and One', 'Three sockets this time. Read the rule in pieces.', c4, {s1:'AND', s2:'NOT', s3:'AND'}, 'Lower the bridge only when '+say(c4, 0)+' and '+say(c4, 1)+', and '+say(c4, 2, false)+'.')][v4],
        v5 ? socketsLevel('The Night Watch', 'The last rule of the chapter. Check it against every row of the test.', c5, {s1:'NOT', s2:'OR', s3:'AND'}, 'Lower the bridge when '+say(c5, 0, false)+' and either '+say(c5, 1)+' or '+say(c5, 2)+'.')
          : socketsLevel('The Night Watch', 'The last rule of the chapter. Check it against every row of the test.', c5, {s1:'WIRE', s2:'AND', s3:'OR'}, 'Lower the bridge when '+say(c5, 0)+', or when both '+say(c5, 1)+' and '+say(c5, 2)+'.')
      ];
    }},
  {name:'Every Way', skill:'Truth tables', grades:'5–6', blurb:'A truth table lists every way the levers can go, and what the bridge does each time. Fill tables in, then build circuits to match them.',
    make(rnd) {
      const g1 = rnd.pick(['AND', 'OR']);
      const t1 = name(rnd, {inputs:I('a', 'b'), gates:[G('g1', g1, 'a', 'b')], outputs:[O('br', 'bridge', 'g1')]});
      const v2 = rnd.int(0, 1), t2 = name(rnd, {inputs:I('a', 'b'), gates:[G('n1', 'NOT', 'b'), G('g1', v2 ? 'OR' : 'AND', 'a', 'n1')], outputs:[O('br', 'bridge', 'g1')]});
      const v3 = rnd.int(0, 1), t3 = name(rnd, {inputs:I('a', 'b', 'c'), gates:[G('g1', v3 ? 'OR' : 'AND', 'a', 'b'), G('g2', v3 ? 'AND' : 'OR', 'g1', 'c')], outputs:[O('br', 'bridge', 'g2')]});
      const m4 = name(rnd, {inputs:I('a', 'b'), gates:[G('s1', 1, 'a'), G('s2', 2, 's1', 'b')], outputs:[O('br', 'bridge', 's2')]}), a4 = rnd.pick([{s1:'NOT', s2:'AND'}, {s1:'NOT', s2:'OR'}]);
      const x5 = name(rnd, {inputs:I('a', 'b'), gates:[G('s1', 2, 'a', 'b'), G('s2', 2, 'a', 'b'), G('s3', 1, 's2'), G('s4', 2, 's1', 's3')], outputs:[O('br', 'bridge', 's4')]});
      return [
        {kind:'table', name:'Fill the Table', intro:'Each row is one way the levers can go. Tap the bridge cell in every row to show what the drawbridge does, then press Check.', circuit:t1},
        {kind:'table', name:'A NOT in the Mix', intro:'Follow the NOT gate carefully in every row.', circuit:t2},
        {kind:'table', name:'Eight Ways', intro:'Three levers make eight rows. Work down the table, one row at a time.', circuit:t3},
        {...socketsLevel('Match the Table', 'No rule this time, just the table. Fill the sockets so the circuit matches every row.', m4, a4, null)},
        {...socketsLevel('The Odd One Out', 'Lower the bridge when exactly one lever is up, never both. It takes four gates!', x5, {s1:'OR', s2:'AND', s3:'NOT', s4:'AND'}, null)}
      ];
    }}
];
