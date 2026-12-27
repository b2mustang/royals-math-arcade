// Royal Architect rules: the village plot, the build orders Leo gets each day and the ballista shots each night.
// Plots are COLS × ROWS squares (a landscape grid; the game turns it on its side for tall screens). A building is a
// rectangle {x, y, w, h} in plot squares. Angles are protractor degrees: 0° along the wall to the right, 90° straight
// out from the wall, 180° along the wall to the left.

export const DAYS = 5;
export const COLS = 12, ROWS = 8;
export const SHOTS = 3;

export const CHAPTERS = [
  {name:'Farm Fields', skill:'Perimeter', blurb:'Fence pens for the croplings, the crops that walk about until they’re ripe.', night:{step:'bench', tol:8, readout:true},
    monsters:['slime', 'bat', 'goblin']},
  {name:'Market Square', skill:'Area', blurb:'Tile floors for the market stalls.', night:{step:10, tol:5, readout:false},
    monsters:['goblin', 'bat', 'skeleton']},
  {name:'Castle Courtyard', skill:'Area and perimeter', blurb:'Plan gardens, paddocks and yards for the castle.', night:{step:5, tol:4, readout:false, turns:true},
    monsters:['skeleton', 'ogre', 'wolf']}
];

// A small seeded random generator, so "Start the day over" rebuilds the same day.
function random(seed) {
  let a = seed >>> 0;
  return () => {
    a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const between = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
const pick = (r, list) => list[Math.floor(r() * list.length)];
export const newSeed = () => Math.floor(Math.random() * 1e9);

export const area = b => b.w * b.h;
export const perimeter = b => 2 * (b.w + b.h);
// Every rectangle that fits on the plot, as width × height pairs (both ways round).
const SHAPES = [];
for (let w = 1; w <= COLS; w++) for (let h = 1; h <= ROWS; h++) SHAPES.push({w, h});
const fitsPlot = (w, h) => (w <= COLS && h <= ROWS) || (h <= COLS && w <= ROWS);
// The smallest wall around a given area, and the most room inside a given fence.
export function leastWall(a) {
  let best = null;
  for (const s of SHAPES) if (s.w * s.h === a && (!best || perimeter(s) < best)) best = perimeter(s);
  return best;
}
export function mostRoom(p) {
  let best = null;
  for (const s of SHAPES) if (perimeter(s) === p && (!best || area(s) > best)) best = area(s);
  return best;
}
// A shape that answers an order, squarest first: the game's hint when Leo is stuck.
export function answerFor(order) {
  const ok = SHAPES.filter(s => check(order, s).ok);
  ok.sort((a, b) => Math.abs(a.w - a.h) - Math.abs(b.w - b.h) || b.w - a.w);
  return ok[0] || null;
}

// The villagers and what each kind of order asks for.
const FARM = [['Farmer Bramble', 'cottonmoth'], ['Hopperherd Nell', 'leekhopper'], ['Old Tom', 'rollymelon'], ['Farmer Bramble', 'cottonmoth'], ['Little Pip', 'eggplant-ant']];
const MARKET = [['Baker Rosa', 'bakery'], ['Pondkeeper Finn', 'cucumber stall'], ['Tailor Mabel', 'cloth stall'], ['Grocer Hal', 'fruit stall'], ['Potter June', 'pottery stall']];

// The day's orders for each chapter. `day` is 0 to 4: the numbers grow through the week.
function ordersFor(chapter, day, r) {
  const count = day === 0 ? 2 : 3, orders = [];
  const used = new Set();
  const fresh = make => {for (let i = 0; i < 20; i++) {const o = make(); const k = JSON.stringify(o); if (!used.has(k)) {used.add(k); return o;}} return make();};
  for (let i = 0; i < count; i++) {
    if (chapter === 0) {
      const [who, crop] = FARM[(day + i) % FARM.length];
      // A missing side from day 3 on: the last order of the day gives one side of the pen.
      if (day >= 2 && i === count - 1) orders.push(fresh(() => {
        const s = between(r, 2, 4), o = between(r, 2, day >= 3 ? 5 : 4);
        return {kind:'penSide', who, crop, perimeter:2 * (s + o), side:s};
      }));
      else orders.push(fresh(() => {
        const half = between(r, [3, 4, 5, 5, 6][day], [5, 6, 7, 8, 8][day]);
        return {kind:'pen', who, crop, perimeter:2 * half};
      }));
    } else if (chapter === 1) {
      const [who, shop] = MARKET[(day + i) % MARKET.length];
      if (day >= 2 && i === count - 1) orders.push(fresh(() => {
        let s, o;
        do {s = between(r, 2, 5); o = between(r, 2, 6);} while (s * o > [9, 12, 16, 20, 24][day]);
        return {kind:'floorSide', who, shop, area:s * o, side:s};
      }));
      else orders.push(fresh(() => {
        let w, h;
        do {w = between(r, 2, 6); h = between(r, [1, 2, 2, 3, 3][day], 6);} while (w * h > [9, 12, 16, 20, 24][day]);
        return {kind:'floor', who, shop, area:w * h};
      }));
    } else {
      const which = ['garden', 'paddock', 'both'][(day + i) % 3];
      if (which === 'garden') orders.push(fresh(() => {
        const a = pick(r, day < 2 ? [6, 8, 9, 10, 12] : [12, 15, 16, 18, 20]);
        return {kind:'garden', who:'Gardener Ivy', area:a};
      }));
      else if (which === 'paddock') orders.push(fresh(() => {
        const p = pick(r, day < 2 ? [8, 10, 12] : [12, 14, 16, 18]);
        return {kind:'paddock', who:'Stablemaster Quill', perimeter:p};
      }));
      else orders.push(fresh(() => {
        let w, h;
        do {w = between(r, 2, day < 2 ? 4 : 5); h = between(r, w + 1, day < 2 ? 5 : 7);} while (!fitsPlot(w, h) || w * h > (day < 2 ? 16 : 24));
        return {kind:'both', who:'Captain Rook', area:w * h, perimeter:2 * (w + h)};
      }));
    }
  }
  return orders;
}

// Does a rectangle answer an order? Returns what it measures and, if it is wrong, why.
export function check(order, b) {
  const a = area(b), p = perimeter(b), out = {area:a, perimeter:p, ok:false, why:''};
  const sides = [b.w, b.h];
  switch (order.kind) {
    case 'pen': out.ok = p === order.perimeter; out.why = p > order.perimeter ? 'more' : 'less'; break;
    case 'penSide':
      if (!sides.includes(order.side)) {out.why = 'side'; break;}
      out.ok = p === order.perimeter; out.why = p > order.perimeter ? 'more' : 'less'; break;
    case 'floor': out.ok = a === order.area; out.why = a > order.area ? 'more' : 'less'; break;
    case 'floorSide':
      if (!sides.includes(order.side)) {out.why = 'side'; break;}
      out.ok = a === order.area; out.why = a > order.area ? 'more' : 'less'; break;
    case 'garden':
      if (a !== order.area) {out.why = a > order.area ? 'more' : 'less'; break;}
      out.ok = p === leastWall(order.area); out.why = 'wall'; break;
    case 'paddock':
      if (p !== order.perimeter) {out.why = p > order.perimeter ? 'more-fence' : 'less-fence'; break;}
      out.ok = a === mostRoom(order.perimeter); out.why = 'room'; break;
    case 'both':
      out.ok = a === order.area && p === order.perimeter;
      out.why = a !== order.area ? (a > order.area ? 'more' : 'less') : (p > order.perimeter ? 'more-fence' : 'less-fence');
      break;
  }
  if (out.ok) out.why = '';
  return out;
}
// What the order counts: fence pieces round the edge, tiles inside, or both.
export const counts = order => order.kind === 'pen' || order.kind === 'penSide' ? ['fence']
  : order.kind === 'floor' || order.kind === 'floorSide' ? ['tiles'] : ['tiles', 'fence'];

// ---------- The plot ----------
// Trees and rocks dot the plot. Each order's squarest answer must still fit, one after another, so the day can be done.
function placeFirst(blocked, w, h) {
  for (const [bw, bh] of w === h ? [[w, h]] : [[w, h], [h, w]]) {
    if (bw > COLS || bh > ROWS) continue;
    for (let y = 0; y + bh <= ROWS; y++) for (let x = 0; x + bw <= COLS; x++) {
      if (free(blocked, {x, y, w:bw, h:bh})) return {x, y, w:bw, h:bh};
    }
  }
  return null;
}
export function free(blocked, b) {
  if (b.x < 0 || b.y < 0 || b.x + b.w > COLS || b.y + b.h > ROWS) return false;
  for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) if (blocked.has(x + y * COLS)) return false;
  return true;
}
export const cellsOf = b => {const out = []; for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) out.push(x + y * COLS); return out;};
// Is there still room anywhere for some answer to this order?
export function roomFor(order, blocked) {
  for (const s of SHAPES) {
    if (!check(order, s).ok) continue;
    for (let y = 0; y + s.h <= ROWS; y++) for (let x = 0; x + s.w <= COLS; x++) if (free(blocked, {x, y, w:s.w, h:s.h})) return {x, y, w:s.w, h:s.h};
  }
  return null;
}
function scenery(r, orders) {
  for (let tries = 0; tries < 40; tries++) {
    const props = [], blocked = new Set();
    const n = between(r, 4, 7);
    for (let i = 0; i < n; i++) {
      const x = between(r, 0, COLS - 1), y = between(r, 0, ROWS - 1), id = x + y * COLS;
      if (blocked.has(id)) continue;
      blocked.add(id); props.push({x, y, kind:r() < .7 ? 'tree' : 'rock'});
    }
    const test = new Set(blocked);
    let ok = true;
    for (const o of orders) {
      const s = answerFor(o), spot = s && placeFirst(test, s.w, s.h);
      if (!spot) {ok = false; break;}
      for (const c of cellsOf(spot)) test.add(c);
    }
    if (ok) return props;
  }
  return [];
}

// ---------- The night ----------
// Three shots a night. 'exact': Tally hears a monster at an angle. 'pick': three monsters, hit the one at the named
// kind of angle. 'turn': the ballista points somewhere and the monster is some degrees more or less than that.
export const kindOf = a => a < 90 ? 'acute' : a === 90 ? 'right' : a < 180 ? 'obtuse' : 'straight';
function angleFor(r, step, avoid) {
  for (let i = 0; i < 30; i++) {
    const a = step === 'bench' ? pick(r, [30, 45, 60, 90, 120, 135, 150]) : step * between(r, Math.ceil(15 / step), Math.floor(165 / step));
    if (!avoid.some(b => Math.abs(a - b) < 12)) return a;
  }
  return 90;
}
function nightFor(chapter, day, r) {
  const cfg = CHAPTERS[chapter].night, shots = [], used = [];
  const plan = chapter === 0 ? (day === 0 ? ['pick', 'exact', 'exact'] : ['exact', 'pick', 'exact'])
    : cfg.turns && day >= 1 ? ['exact', 'turn', 'pick'] : ['exact', 'pick', 'exact'];
  for (const kind of plan) {
    const monster = pick(r, CHAPTERS[chapter].monsters);
    if (kind === 'pick') {
      const acute = 5 * between(r, 5, 14), obtuse = 5 * between(r, 22, 31);
      const want = pick(r, ['acute', 'right', 'obtuse']);
      const herd = [{angle:acute, monster:pick(r, CHAPTERS[chapter].monsters)}, {angle:90, monster:pick(r, CHAPTERS[chapter].monsters)},
        {angle:obtuse, monster:pick(r, CHAPTERS[chapter].monsters)}];
      shots.push({kind, want, herd, angle:want === 'acute' ? acute : want === 'right' ? 90 : obtuse});
    } else if (kind === 'turn') {
      const from = 5 * between(r, 4, 32);
      let by = 5 * between(r, 3, 10), more = r() < .55;
      if (more && from + by > 165) more = false;
      if (!more && from - by < 15) more = true;
      const angle = more ? from + by : from - by;
      shots.push({kind, monster, from, by, more, angle});
      used.push(angle);
    } else {
      const angle = angleFor(r, cfg.step, used);
      used.push(angle);
      shots.push({kind, monster, angle});
    }
  }
  return shots;
}
// Where a shot lands: on the target, on the wrong monster (in a 'pick'), or in the empty field.
export function aimResult(shot, aim, tol) {
  if (Math.abs(aim - shot.angle) <= tol) return {hit:true};
  if (shot.kind === 'pick') {
    const other = shot.herd.find(m => m.angle !== shot.angle && Math.abs(aim - m.angle) <= tol);
    if (other) return {hit:false, wrong:other};
  }
  return {hit:false, off:aim - shot.angle};
}

export function makeDay(chapter, day, seed) {
  const r = random(seed * 31 + day * 977 + chapter * 7919);
  const orders = ordersFor(chapter, day, r);
  return {chapter, day, orders, props:scenery(r, orders), shots:nightFor(chapter, day, r)};
}
