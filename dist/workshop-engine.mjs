// The Clockwork Workshop: event rules ("When the bell rings, open the red gate") that steer a lamb along a track.
// The lamb steps one tile per tick. Closed gates, a raised bridge, a dark tunnel or a shut spring gate make it wait.
// A rule: {when:event, if?:'lit'|'dark', wait?:ticks, do:action}.
// Events: start, plate1, plate2, bell (one tick after "ring"), lit (the lamp lights up).
// Actions: open:<gate>, close:<gate>, lower, raise, ring, light, dark. Spring gates stay open for two ticks.
export const GATES = {red:'#e84a5f', blue:'#59b0ff', green:'#5ccf6a', gold:'#ffd044'};
export const EVENT = {start:'the workshop starts', plate1:'plate 1 is pressed', plate2:'plate 2 is pressed', bell:'the bell rings', lit:'the lamp lights up'};
export const CHECK = {lit:'the lamp is lit', dark:'the lamp is dark'};
export function actionText(a, items = []) {
  const [verb, id] = a.split(':');
  if (verb === 'open' || verb === 'close') return verb+' the '+id+(items.some(x => x.type === 'spring' && x.id === id) ? ' spring gate' : ' gate');
  return {lower:'lower the bridge', raise:'raise the bridge', ring:'ring the bell', light:'light the lamp', dark:'put out the lamp'}[a];
}
export const waitText = n => 'wait '+n+' tick'+(n === 1 ? '' : 's');

export function run(level, rules, T = 40) {
  const L = level.length, here = i => level.items.filter(x => x.at === i);
  const s = {t:0, p:0, gates:{}, until:{}, bridge:false, lamp:Boolean(level.lampLit)}, opened = {};
  level.items.forEach(x => {
    if (x.type === 'gate') s.gates[x.id] = Boolean(x.open);
    if (x.type === 'spring') s.until[x.id] = -1;
    if (x.type === 'bridge') s.bridge = Boolean(x.down);
  });
  const plan = [], frames = [];
  let fired = [], rang = false;
  const fire = (ev, t) => rules.forEach((r, i) => {
    if (r.when !== ev || (r.if === 'lit' && !s.lamp) || (r.if === 'dark' && s.lamp)) return;
    fired.push(i);
    plan.push({t:t + (r.wait || 0), act:r.do, rule:i});
  });
  const act = (a, t) => {
    const [verb, id] = a.split(':');
    if (verb === 'open') {opened[id] = true; if (id in s.gates) s.gates[id] = true; else if (id in s.until) s.until[id] = t + 1;}
    else if (verb === 'close') {if (id in s.gates) s.gates[id] = false;}
    else if (a === 'lower') s.bridge = true;
    else if (a === 'raise') s.bridge = false;
    else if (a === 'ring') plan.push({t:t + 1, event:'bell'});
    else if (a === 'light') {if (!s.lamp) {s.lamp = true; fire('lit', t);}}
    else if (a === 'dark') s.lamp = false;
  };
  // Do everything due by tick t, including whatever it sets off.
  const settle = t => {
    for (let guard = 0; guard < 300; guard++) {
      const k = plan.findIndex(x => x.t <= t);
      if (k < 0) return;
      const x = plan.splice(k, 1)[0];
      if (x.event) {rang = true; fire(x.event, t);} else act(x.act, t);
    }
  };
  const blocker = i => here(i).find(x => (x.type === 'gate' && !s.gates[x.id]) || (x.type === 'spring' && s.until[x.id] < s.t) || (x.type === 'bridge' && !s.bridge) || (x.type === 'tunnel' && !s.lamp));
  const snap = extra => frames.push({t:s.t, p:s.p, gates:{...s.gates, ...Object.fromEntries(Object.entries(s.until).map(([k, u]) => [k, u >= s.t]))}, bridge:s.bridge, lamp:s.lamp, rang, fired:fired.slice(), waits:plan.filter(x => x.rule !== undefined && x.t > s.t).map(x => ({rule:x.rule, left:x.t - s.t})), ...extra});
  fire('start', 0); settle(0); snap({});
  for (s.t = 1; s.t <= T; s.t++) {
    fired = []; rang = false;
    settle(s.t);
    let moved = false, pressed = null;
    if (!blocker(s.p + 1)) {
      s.p++; moved = true;
      const plate = here(s.p).find(x => x.type === 'plate');
      if (plate) {pressed = plate.id; fire('plate'+plate.id, s.t); settle(s.t);}
    }
    snap({moved, pressed});
    if (s.p === L - 1 || (!moved && !plan.length)) break;
  }
  if (s.p < L - 1) {const b = blocker(s.p + 1) || here(s.p + 1)[0]; return {ok:false, frames, stuck:{...b, opened:Boolean(opened[b?.id])}};}
  for (const id of level.goal?.closed || []) if (s.gates[id]) return {ok:false, frames, goal:'closed', id};
  if (level.goal?.bridgeUp && s.bridge) return {ok:false, frames, goal:'bridgeUp'};
  return {ok:true, frames};
}
// The rules a fill makes: the fixed rules, then each slot with its choices filled in.
export const PARTS = ['when', 'if', 'wait', 'do'];
export const chosen = part => part && typeof part === 'object' && Array.isArray(part.choose);
export function rulesFor(level, fill) {
  return [...level.fixed, ...level.slots.map((slot, i) => {
    const r = {};
    PARTS.forEach(k => {if (slot[k] === undefined) return; r[k] = chosen(slot[k]) ? fill[i]?.[k] : slot[k];});
    return r;
  })];
}
export const complete = (level, fill) => level.slots.every((slot, i) => PARTS.every(k => !chosen(slot[k]) || fill[i]?.[k] !== undefined));
// Every way to fill the slots, for checking puzzles.
export function allFills(level) {
  let out = [level.slots.map(() => ({}))];
  level.slots.forEach((slot, i) => PARTS.forEach(k => {
    if (!chosen(slot[k])) return;
    out = out.flatMap(f => slot[k].choose.map(v => f.map((x, j) => j === i ? {...x, [k]:v} : x)));
  }));
  return out;
}

// ---------- Chapters ----------
const plate = (at, id) => ({at, type:'plate', id});
const gate = (at, id, open = false) => ({at, type:'gate', id, open});
const spring = (at, id) => ({at, type:'spring', id});
const bridge = at => ({at, type:'bridge', id:'bridge'});
const tunnel = at => ({at, type:'tunnel', id:'tunnel'});
function machine(rnd, name, intro, length, items, slots, answer, extra = {}) {
  const shuffled = slots.map(s => Object.fromEntries(Object.entries(s).map(([k, v]) => [k, chosen(v) && k !== 'wait' ? {choose:rnd.shuffle(v.choose.slice())} : v])));
  return {kind:'machine', name, intro, length, items, fixed:extra.fixed || [], slots:shuffled, answer, goal:extra.goal || {}, lampLit:Boolean(extra.lampLit)};
}
const pick = (...choose) => ({choose});
const waits = n => ({choose:Array.from({length:n}, (_, i) => i + 1)});
// Smart Machines: plate 1 rings the bell; plate 2 changes the lamp, then rings the bell again.
const smart = flip => [{when:'plate1', do:'ring'}, {when:'plate2', do:flip ? 'dark' : 'light'}, {when:'plate2', do:'ring'}];
export const CHAPTERS = [
  {name:'One Rule', skill:'Events', grades:'2–3', blurb:'Every rule says: when something happens, do something. Fill in the rules, press Start, and get the lamb home to the barn.',
    make(rnd) {
      const [a, b] = rnd.shuffle(['red', 'blue']);
      return [
        machine(rnd, 'Open the Gate', 'The lamb steps on plate 1 on its way. What should happen then? Choose, then press Start.', 7, [plate(2, 1), gate(4, a)],
          [{when:'plate1', do:pick('open:'+a, 'ring', 'light')}], [{when:'plate1', do:'open:'+a}]),
        machine(rnd, 'Lower the Bridge', 'Choose when it happens, and what happens.', 7, [plate(1, 1), bridge(4)],
          [{when:pick('start', 'plate1'), do:pick('lower', 'raise', 'light')}], [{when:'plate1', do:'lower'}]),
        machine(rnd, 'Two Gates', 'Two plates, two gates, two rules.', 8, [plate(1, 1), gate(3, a), plate(4, 2), gate(6, b)],
          [{when:'plate1', do:pick('open:'+a, 'open:'+b)}, {when:'plate2', do:pick('open:'+a, 'open:'+b)}], [{when:'plate1', do:'open:'+a}, {when:'plate2', do:'open:'+b}]),
        machine(rnd, 'Close It Behind', 'The '+a+' gate is open, but a wolf is following the lamb! Close the gate behind it, not in front of it.', 8, [plate(2, 1), gate(3, a, true), plate(5, 2)],
          [{when:pick('plate1', 'plate2'), do:'close:'+a}], [{when:'plate2', do:'close:'+a}], {goal:{closed:[a]}}),
        machine(rnd, 'Light the Way', 'The lamb won’t walk into a dark tunnel. Light the lamp first!', 8, [plate(1, 1), tunnel(3), plate(5, 2), gate(6, a)],
          [{when:'plate1', do:pick('light', 'ring', 'open:'+a)}, {when:'plate2', do:pick('light', 'ring', 'open:'+a)}], [{when:'plate1', do:'light'}, {when:'plate2', do:'open:'+a}])
      ];
    }},
  {name:'Chain Reactions', skill:'Events that cause events', grades:'3–4', blurb:'Ringing the bell is an event too, and so is the lamp lighting up. One rule can set off the next, like dominoes.',
    make(rnd) {
      const [a, b] = rnd.shuffle(['red', 'blue']);
      return [
        machine(rnd, 'Ring the Bell', 'The plate can’t open the gate, but it can ring the bell. The bell rings one tick later.', 7, [plate(1, 1), gate(4, a)],
          [{when:'plate1', do:pick('ring', 'light', 'dark')}, {when:'bell', do:pick('open:'+a, 'light', 'close:'+a)}], [{when:'plate1', do:'ring'}, {when:'bell', do:'open:'+a}]),
        machine(rnd, 'Bell, Lamp, Gate', 'Three rules in a chain: each one sets off the next.', 8, [plate(1, 1), tunnel(4), gate(6, a)],
          [{when:'plate1', do:pick('ring', 'dark', 'open:'+a)}, {when:'bell', do:pick('light', 'open:'+a, 'dark')}, {when:'lit', do:pick('open:'+a, 'close:'+a, 'ring')}],
          [{when:'plate1', do:'ring'}, {when:'bell', do:'light'}, {when:'lit', do:'open:'+a}]),
        machine(rnd, 'Domino Workshop', 'No plates this time. Everything starts with Start.', 8, [tunnel(3), bridge(5)],
          [{when:'start', do:pick('ring', 'raise', 'dark')}, {when:'bell', do:pick('light', 'raise', 'dark')}, {when:'lit', do:pick('lower', 'ring', 'dark')}],
          [{when:'start', do:'ring'}, {when:'bell', do:'light'}, {when:'lit', do:'lower'}]),
        machine(rnd, 'Open, Then Close', 'Open the '+a+' gate for the lamb, then close it behind, before the wolf gets there.', 8, [plate(1, 1), gate(3, a), plate(5, 2)],
          [{when:'plate1', do:pick('ring', 'light')}, {when:'plate2', do:pick('ring', 'light')}, {when:'bell', do:pick('open:'+a, 'close:'+a)}, {when:'lit', do:pick('open:'+a, 'close:'+a)}],
          [{when:'plate1', do:'ring'}, {when:'plate2', do:'light'}, {when:'bell', do:'open:'+a}, {when:'lit', do:'close:'+a}], {goal:{closed:[a]}}),
        machine(rnd, 'The Great Machine', 'Four rules, a tunnel, a bridge and a gate. Plan the whole machine.', 9, [plate(1, 1), tunnel(3), plate(4, 2), bridge(6), gate(7, a)],
          [{when:'plate1', do:pick('ring', 'light', 'lower')}, {when:'bell', do:pick('light', 'open:'+a, 'lower')}, {when:'plate2', do:pick('ring', 'lower', 'open:'+a)}, {when:'lit', do:pick('open:'+a, 'lower', 'ring')}],
          [{when:'plate1', do:'ring'}, {when:'bell', do:'light'}, {when:'plate2', do:'lower'}, {when:'lit', do:'open:'+a}])
      ];
    }},
  {name:'Just in Time', skill:'Timing', grades:'3–5', blurb:'Spring gates snap shut two ticks after they open. Wait the right number of ticks, and make things happen at the same time.',
    make(rnd) {
      const [a] = rnd.shuffle(['red', 'blue']);
      return [
        machine(rnd, 'Spring Gate', 'The green spring gate stays open for just two ticks. Open it when the lamb is close!', 8, [plate(1, 1), plate(4, 2), spring(5, 'green')],
          [{when:pick('plate1', 'plate2'), do:'open:green'}], [{when:'plate2', do:'open:green'}]),
        machine(rnd, 'Wait for It', 'Only plate 1 can open the spring gate, and it’s far away. Count the ticks: the lamb takes one tick per tile.', 8, [plate(1, 1), spring(6, 'green')],
          [{when:'plate1', wait:waits(4), do:'open:green'}], [{when:'plate1', wait:4, do:'open:green'}]),
        machine(rnd, 'All at Once', 'Two rules can listen for the same event. Then both happen at once.', 8, [plate(1, 1), gate(3, a), bridge(5)],
          [{when:'plate1', do:pick('open:'+a, 'lower', 'ring')}, {when:'plate1', do:pick('open:'+a, 'lower', 'ring')}], [{when:'plate1', do:'open:'+a}, {when:'plate1', do:'lower'}]),
        machine(rnd, 'Count the Ticks', 'Two spring gates, one plate. Work out each wait.', 9, [plate(1, 1), spring(4, 'green'), spring(7, 'gold')],
          [{when:'plate1', wait:waits(6), do:'open:green'}, {when:'plate1', wait:waits(6), do:'open:gold'}], [{when:'plate1', wait:3, do:'open:green'}, {when:'plate1', wait:6, do:'open:gold'}]),
        machine(rnd, 'Clockwork Finale', 'A bridge, then a spring gate. Lower one, then time the other.', 9, [plate(1, 1), bridge(3), plate(4, 2), spring(7, 'green')],
          [{when:'plate1', do:pick('lower', 'ring', 'open:green')}, {when:'plate2', wait:waits(3), do:pick('open:green', 'lower', 'ring')}],
          [{when:'plate1', do:'lower'}, {when:'plate2', wait:2, do:'open:green'}])
      ];
    }},
  {name:'Smart Machines', skill:'Checks', grades:'4–5', blurb:'The bell rings twice. A rule with a check only works when its check is true, so the same bell can do different things.',
    make(rnd) {
      const [a] = rnd.shuffle(['red', 'blue']);
      const track = [plate(1, 1), gate(3, a), plate(5, 2)];
      return [
        machine(rnd, 'Dark or Lit', 'Plate 1 rings the bell while the lamp is dark. Plate 2 lights the lamp, then rings again. Open the gate on the first ring, close it on the second.', 8, track,
          [{when:'bell', if:'dark', do:pick('open:'+a, 'close:'+a)}, {when:'bell', if:'lit', do:pick('open:'+a, 'close:'+a)}],
          [{when:'bell', if:'dark', do:'open:'+a}, {when:'bell', if:'lit', do:'close:'+a}], {fixed:smart(false), goal:{closed:[a]}}),
        machine(rnd, 'Pick the Check', 'This time, choose the checks.', 8, track,
          [{when:'bell', if:pick('dark', 'lit'), do:'open:'+a}, {when:'bell', if:pick('dark', 'lit'), do:'close:'+a}],
          [{when:'bell', if:'dark', do:'open:'+a}, {when:'bell', if:'lit', do:'close:'+a}], {fixed:smart(false), goal:{closed:[a]}}),
        machine(rnd, 'Bridge Behind', 'Lower the bridge for the lamb, then raise it behind, before the wolf can cross.', 8, [plate(1, 1), bridge(3), plate(5, 2)],
          [{when:'bell', if:pick('dark', 'lit'), do:pick('lower', 'raise')}, {when:'bell', if:pick('dark', 'lit'), do:pick('lower', 'raise')}],
          [{when:'bell', if:'dark', do:'lower'}, {when:'bell', if:'lit', do:'raise'}], {fixed:smart(false), goal:{bridgeUp:true}}),
        machine(rnd, 'Lights Out', 'The lamp starts lit, and plate 2 puts it out. Think again about each check!', 8, track,
          [{when:'bell', if:pick('dark', 'lit'), do:pick('open:'+a, 'close:'+a)}, {when:'bell', if:pick('dark', 'lit'), do:pick('open:'+a, 'close:'+a)}],
          [{when:'bell', if:'lit', do:'open:'+a}, {when:'bell', if:'dark', do:'close:'+a}], {fixed:smart(true), goal:{closed:[a]}, lampLit:true}),
        machine(rnd, 'The Smart Workshop', 'Three rules, all listening for the bell. Open the gate, close it behind, and lower the bridge.', 9, [plate(1, 1), gate(3, a), plate(5, 2), bridge(7)],
          [{when:'bell', if:pick('dark', 'lit'), do:pick('open:'+a, 'close:'+a, 'lower')}, {when:'bell', if:pick('dark', 'lit'), do:pick('open:'+a, 'close:'+a, 'lower')}, {when:'bell', if:pick('dark', 'lit'), do:pick('open:'+a, 'close:'+a, 'lower')}],
          [{when:'bell', if:'dark', do:'open:'+a}, {when:'bell', if:'lit', do:'close:'+a}, {when:'bell', if:'lit', do:'lower'}], {fixed:smart(false), goal:{closed:[a]}})
      ];
    }}
];
