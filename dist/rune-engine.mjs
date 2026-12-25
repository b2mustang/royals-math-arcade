// The Rune Vault, the fourth of the Cloud Isles: the rooms and the math, with no drawing. Three heroes fetch number and
// sign stones, and a door opens when the stones in its frame come to its number, worked out in the right order.
export {coach, passed, bounced, landed} from './wind-engine.mjs';

export const STEPS = 6, W = 9, H = 7, LEO = 0, LAMB = 1, OWL = 2, HEROES = ['Leo', 'The lamb', 'Tally'], PENALTY = 5;
// Rooms are nine tiles by seven, with the door on the right. A phone turns them so the door is at the top.
//   #  wall               o  pit: only Tally flies over     g  low gap: only the lamb fits
//   H  heavy plate (Leo)  h  gate open while Leo is on it   p  light plate (anyone)   q  its gate
//   L  lever (Leo)        b  bridge the lever lowers        d  inner door             A B C  where Leo, the lamb and Tally start
//   1 to 6  places for stones
// `needs` lists which places can hold the stones the door needs, with the fewest steps that fetches them all.
// docs/cloud-isles/check-rune.mjs works every one out again.
export const ROOMS = [
  [{map:['..1#.2.#3', '...#...#.', 'A..#ooo#.', 'B......g.', 'C..#ooo#.', '...#...#.', '4.5#.6.#.'], needs:{123:24, 136:24, 346:24, 236:26}},
   {map:['1.#2.o.3.', '..#..o...', '..g..o.##', 'ABC###.#4', '.......g.', '###oo#.#.', '5..oo..#6'], needs:{145:19, 156:20, 245:24, 356:26}}],
  [{map:['1..#2.#.3', '.A.#..g..', '...##b###', '.B..Lb...', '.C.####oo', '...#4.#.5', '6..g..#..'], needs:{345:37, 135:29, 356:31, 136:22}},
   {map:['1.#..2#.3', '..#...#..', '..g...#oo', 'ABC####..', '...L.bb..', 'ooo#.###g', '4.5#...#6'], needs:{236:37, 136:31, 146:25, 356:29}}],
  [{map:['1..#2.#.3', '...#..#..', 'A..h..o..', 'B..######', 'C.H#4..#5', '...g...g.', '.6.#...#.'], needs:{345:29, 126:18, 136:22, 125:27}},
   {map:['1...2#3..', '.....#...', '#g####h##', '.........', 'ABC#H##o#', '...###...', '4..g.5#.6'], needs:{134:23, 136:27, 236:29, 345:22}}],
  [{map:['1..#H.#.2', '...#..#..', 'A..q..h..', 'B..####o#', 'Cp.#.3#.4', '...g..#..', '5..#.6#..'], needs:{123:30, 246:32, 236:28, 245:29}},
   {map:['1.oo.2#.3', '..##..#..', 'A.#p..h..', 'B.#####g#', 'C...H.#..', '..#####.4', '5.q.6.h..'], needs:{234:38, 346:36, 236:33, 135:25}}],
  [{map:['1..#2#.#3', '...g.#.g.', 'A..###.##', 'B....d...', 'C..###.##', '...o4#.h5', '.6H#.#.#.'], left:'1246', needs:{1465:25, 2465:30, 1245:32, 1265:26}},
   {map:['1.o2#..#3', '..o.#H.g.', 'A.###..##', 'B.L.d....', 'C.#b###h#', '..#b#4#..', '5.#6#.o..'], left:'1256', needs:{1264:38, 2563:29, 1263:25, 1563:24}}]
];
export const CHAMBERS = [
  {name:'The First Steps', signs:'+−', sky:'dawn', intro:'Tap a hero, then tap where to go. Fetch the stones this door needs. Each hero can go places the others can’t!'},
  {name:'The Times Gate', signs:'+−×÷', sky:'dusk', intro:'Multiply and divide come before plus and minus. 3 + 4 × 2 is 3 + 8. Leo can pull the lever to lower a bridge.'},
  {name:'Bracket Hall', signs:'+−×÷', sky:'noon', intro:'Brackets come first of all. Leo is heavy enough to hold down the big plate, and its gate stays open while he does.'},
  {name:'The Cold Cellar', signs:'+−×', sky:'violet', intro:'Some stones here are negative. Anyone can hold down the light plate.'},
  {name:'The Twin Doors', signs:'+−×÷', sky:'storm', intro:'Two doors share the same stones. When the first one opens, your stones come back for the second.'}
];
export const SPEEDS = {calm:0, brisk:130, storm:80};
export const patience = speed => SPEEDS[speed] || 0;

const pick = (r, list) => list[Math.floor(r() * list.length)], int = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
function shuffle(r, list) {const out = list.slice(); for (let i = out.length - 1; i > 0; i--) {const j = Math.floor(r() * (i + 1)); [out[i], out[j]] = [out[j], out[i]];} return out;}

// ---------- Walking ----------
export const spot = (x, y) => y * W + x;
// Reads a room's map into tiles, starting places, and what stands where.
export function readRoom(layout) {
  const tiles = layout.map.join('').split(''), start = ['A', 'B', 'C'].map(k => tiles.indexOf(k)), stones = {};
  tiles.forEach((t, i) => {if (/\d/.test(t)) stones[t] = i;});
  return {tiles:tiles.map(t => /[ABC\d]/.test(t) ? '.' : t), start, stones, heavy:tiles.indexOf('H'), light:tiles.indexOf('p')};
}
// s = {at:[tile of each hero], lever, inner (is the inner door open?)}
export function canEnter(room, s, hero, tile) {
  switch (room.tiles[tile]) {
    case '#': return false;
    case 'o': return hero === OWL;
    case 'b': return hero === OWL || s.lever;
    case 'g': return hero === LAMB;
    case 'h': return s.at[LEO] === room.heavy;
    case 'q': return s.at.includes(room.light);
    case 'd': return s.inner;
    default: return true;
  }
}
export const beside = tile => {const x = tile % W, y = Math.floor(tile / W); return [x < W - 1 ? tile + 1 : -1, y ? tile - W : -1, y < H - 1 ? tile + W : -1, x ? tile - 1 : -1].filter(n => n >= 0);};
// The shortest walk for one hero while the others stand still, or null. The first tile is the next step.
export function route(room, s, hero, goal) {
  const from = s.at[hero], back = new Map([[from, -1]]), queue = [from];
  for (const at of queue) {
    if (at === goal) {const path = []; for (let n = goal; n !== from; n = back.get(n)) path.unshift(n); return path;}
    // A plate only works while someone is on it, so walking off your own plate shuts its gate.
    const now = {...s, at:s.at.map((n, i) => i === hero ? at : n)};
    for (const n of beside(at)) if (!back.has(n) && canEnter(room, now, hero, n)) {back.set(n, at); queue.push(n);}
  }
  return null;
}
// Every tile a hero can walk to while the others stand still.
export function reach(room, s, hero) {
  const out = new Set([s.at[hero]]);
  for (const at of out) {const now = {...s, at:s.at.map((n, i) => i === hero ? at : n)}; for (const n of beside(at)) if (canEnter(room, now, hero, n)) out.add(n);}
  return out;
}
// Why can't this hero get there? Says who can, or what to look for.
export function blocked(room, s, hero, tile) {
  const who = [LEO, LAMB, OWL].filter(h => h !== hero && route(room, s, h, tile)), kind = room.tiles[tile];
  if (who.length) return HEROES[hero]+' can’t get there, but '+who.map(h => HEROES[h].replace('The', 'the')).join(' or ')+' can.';
  if (kind === 'h') return 'That gate opens while Leo stands on the big plate.';
  if (kind === 'q') return 'That gate opens while someone stands on the round plate.';
  if (kind === 'g') return 'Only the lamb can fit through a low gap.';
  if (kind === 'o') return 'Only Tally can fly over a pit.';
  if (kind === 'd') return 'This door needs its stones first.';
  if (kind === 'b') return 'The bridge is up. Leo can pull the lever.';
  return room.tiles.includes('b') && !s.lever ? 'Nobody can get there yet. Is there a lever to pull?' : room.tiles.includes('h') || room.tiles.includes('q') ? 'Nobody can get there yet. Who could hold down a plate?' : 'Nobody can get there yet.';
}
export const step = (room, s, hero, tile) => ({...s, at:s.at.map((n, i) => i === hero ? tile : n), lever:s.lever || (hero === LEO && room.tiles[tile] === 'L')});

// The fewest steps that fetch every tile in `goals`, from any state, as [[hero, tile], ...]. `first` are the goals that
// open the inner door once they are all fetched.
export function solve(room, s, goals, first = []) {
  const open = room.tiles.map((t, i) => t !== '#' ? i : -1).filter(i => i >= 0), n = open.length, index = new Int32Array(W * H).fill(-1); open.forEach((t, i) => {index[t] = i;});
  const need = goals.length, full = (1 << need) - 1, key = first.reduce((m, t) => m | 1 << goals.indexOf(t), 0), bit = new Int32Array(n);
  goals.forEach((t, i) => {bit[index[t]] |= 1 << i;});
  const next = open.map(t => beside(t).map(q => index[q]).filter(i => i >= 0)), type = open.map(t => room.tiles[t]), heavy = index[room.heavy] ?? -1, light = index[room.light] ?? -1;
  const size = n ** 3 * 2 << need, from = new Int32Array(size).fill(-1), pack = (a, b, c, l, m) => ((((a * n + b) * n + c) * 2 + l) << need) + m;
  const [a0, b0, c0] = s.at.map(t => index[t]), root = pack(a0, b0, c0, s.lever ? 1 : 0, bit[a0] | bit[b0] | bit[c0]), queue = new Int32Array(size); let head = 0, tail = 0;
  queue[tail++] = root; from[root] = root;
  while (head < tail) {
    const q = queue[head++], m = q & full; let v = q >> need; const l = v & 1; v >>= 1; const c = v % n, b = Math.floor(v / n) % n, a = Math.floor(v / n / n);
    if (m === full) {
      const path = []; for (let u = q; u !== root;) {const p = from[u], [x, y] = [u, p].map(z => {let w = z >> need + 1; return [Math.floor(w / n / n), Math.floor(w / n) % n, w % n];}), hero = x.findIndex((w, i) => w !== y[i]); path.unshift([hero, open[x[hero]]]); u = p;}
      return path;
    }
    const at = [a, b, c];
    for (let hero = 0; hero < 3; hero++) for (const t of next[at[hero]]) {
      const kind = type[t];
      if (kind === 'o' && hero !== OWL || kind === 'g' && hero !== LAMB || kind === 'b' && hero !== OWL && !l || kind === 'h' && a !== heavy || kind === 'q' && a !== light && b !== light && c !== light || kind === 'd' && !s.inner && (m & key) !== key) continue;
      const to = pack(hero === 0 ? t : a, hero === 1 ? t : b, hero === 2 ? t : c, l || (hero === LEO && kind === 'L') ? 1 : 0, m | bit[t]);
      if (from[to] < 0) {from[to] = q; queue[tail++] = to;}
    }
  }
  return null;
}

// ---------- Working out a sum ----------
// A sum is a list of numbers, signs and brackets. Each step says which part goes first and what is left after it.
export const OPS = {'+':(a, b) => a + b, '−':(a, b) => a - b, '×':(a, b) => a * b, '÷':(a, b) => a / b};
export function work(tokens) {
  const steps = []; let t = tokens.slice();
  while (t.length > 1) {
    // The innermost brackets first, then × and ÷ from the left, then + and − from the left.
    const close = t.indexOf(')'), start = close < 0 ? -1 : t.lastIndexOf('(', close), lo = start + 1, hi = close < 0 ? t.length : close;
    let i = -1;
    for (const set of ['×÷', '+−']) {if (i < 0) for (let j = lo; j < hi; j++) if (typeof t[j] === 'string' && set.includes(t[j])) {i = j; break;}}
    if (i < 0) {t = [...t.slice(0, start), t[lo], ...t.slice(close + 1)]; continue;}
    const raw = OPS[t[i]](t[i - 1], t[i + 1]), value = Math.abs(raw - Math.round(raw)) < 1e-9 ? Math.round(raw) : raw, why = start >= 0 ? 'brackets' : '×÷'.includes(t[i]) ? 'times' : 'left';
    steps.push({tokens:t, from:i - 1, to:i + 1, value, why});
    t = [...t.slice(0, i - 1), value, ...t.slice(i + 2)];
    // Brackets with one number left in them are done.
    if (start >= 0 && t[start + 2] === ')') t = [...t.slice(0, start), t[start + 1], ...t.slice(start + 3)];
  }
  return {value:t[0], steps};
}
// Would the sum come out differently with its brackets rubbed out?
export const bracketsMatter = tokens => work(tokens).value !== work(tokens.filter(t => t !== '(' && t !== ')')).value;
export const leftToRight = tokens => {const t = tokens.filter(x => x !== '(' && x !== ')'); let v = t[0]; for (let i = 1; i < t.length; i += 2) v = OPS[t[i]](v, t[i + 1]); return v;};

// ---------- Doors ----------
// A door's frame. N is an empty place for a number and S for a sign. G is a number carved into the door.
const FRAMES = [
  ['N S N', 'N S N', 'N S N + G', 'N S N − G', 'G S N − N', 'G S N + N'],
  ['G S N × N', 'G S N × N', 'N S N × G', 'N S N × G', 'G − N S N', 'N + G S N'],
  ['( N S N ) × G', '( N S N ) × G', 'G × ( N S N )', 'G − ( N S N )', '( N + N ) ÷ N', 'G − ( N − N ) × N'],
  ['N S N', 'N S N + G', 'N S N × G', 'G S N × N', '( N S N ) × G', 'G − ( N S N )'],
  ['N S N × G', 'N S N × G', 'N S N × G', 'G S N × N', 'G S N × N', 'N + G S N']
];
const SECOND = ['( N S N ) × G', '( N S N ) × G', 'G × ( N S N )', '( N S N ) × G', 'G − ( N S N )', '( N S N ) × G'];
const BIG = [[1, 6], [1, 9], [2, 9], [2, 10], [2, 12], [2, 12]];
export const isSign = v => typeof v === 'string';
export const fill = (door, stones) => {let i = 0; return door.frame.map(t => t === 'N' || t === 'S' ? stones[i++] : t);};
const slots = frame => frame.filter(t => t === 'N' || t === 'S');
// Every way to put some of these stones in the frame: [{stones:[places], value}].
function ways(frame, stones) {
  const need = slots(frame), out = [], used = [];
  const go = i => {
    if (i === need.length) {const v = work(fill({frame}, used.map(n => stones[n].v))).value; out.push({stones:used.slice(), value:v}); return;}
    stones.forEach((s, n) => {if (!used.includes(n) && isSign(s.v) === (need[i] === 'S')) {used.push(n); go(i + 1); used.pop();}});
  };
  go(0); return out;
}
const sameSet = (a, b, stones) => a.map(n => String(stones[n].v)).sort().join() === b.map(n => String(stones[n].v)).sort().join();
// Every way to open the door, if they all use the same stones.
function only(frame, target, stones, right) {const good = ways(frame, stones).filter(w => Math.abs(w.value - target) < 1e-9); return good.length && good.every(w => sameSet(w.stones, right, stones)) ? good : null;}
export const opens = (door, values) => Math.abs(work(fill(door, values)).value - door.target) < 1e-9;

export function makeRoom(r, chamber, c, stepNo, which = Math.floor(r() * 2)) {
  const layout = ROOMS[c][which], room = readRoom(layout), hi = BIG[stepNo][1], lo = Math.max(c ? 2 : 1, BIG[stepNo][0]), cold = c === 3;
  for (let tries = 0; tries < 60000; tries++) {
    const [need, par] = pick(r, Object.entries(layout.needs)), first = need.slice(0, 3), extra = need.slice(3), places = Object.keys(room.stones);
    const number = () => {const n = int(r, lo, hi); return cold && r() < .5 ? -n : n;}, sign = () => pick(r, chamber.signs.split(''));
    const build = text => text.split(' ').map(t => t === 'G' ? int(r, stepNo < 2 ? 2 : 3, stepNo < 2 ? 5 : 9) * (text.startsWith('G −') || text.startsWith('N + G') ? 2 : 1) : t);
    const frame = build(FRAMES[c][stepNo]), wants = slots(frame), stones = {};
    shuffle(r, first.split('')).forEach((p, i) => {stones[p] = wants[i] === 'S' ? sign() : number();});
    // The rest are stones the door has no use for. A door with a place for a sign gets other signs to choose from.
    const others = shuffle(r, places.filter(p => !stones[p])), signs = Math.min(chamber.signs.length - (wants.includes('S') ? 1 : 0), stepNo > 2 && others.length > 2 ? 2 : 1);
    others.forEach((p, i) => {stones[p] = i < signs && !extra.includes(p) ? sign() : number();});
    if (extra && r() < .4) stones[extra] = sign();
    const list = places.map(p => ({place:p, tile:room.stones[p], v:stones[p]}));
    const keys = new Set(list.map(s => String(s.v))); if (keys.size < list.length) continue;
    const near = list.filter(s => !layout.left || layout.left.includes(s.place)), right = near.map((s, i) => i).filter(i => first.includes(near[i].place));
    const mine = ways(frame, near).filter(w => sameSet(w.stones, right, near)), good = (v, own) => Number.isInteger(v) && Math.abs(v) <= 99 && (cold || v > 0) && !frame.includes(v) && !own.includes(v);
    const targets = [...new Set(mine.map(w => w.value))].filter(v => good(v, right.map(i => near[i].v))); if (!targets.length) continue;
    const target = pick(r, targets), open = only(frame, target, near, right); if (!open) continue;
    const at = w => fill({frame}, w.stones.map(n => near[n].v)), tidyWork = w => work(at(w)).steps.every(s => Number.isInteger(s.value) && (cold || s.value >= 0));
    if (!open.every(tidyWork)) continue;
    // Best of all is a door that opens for someone who works from left to right with the wrong stones. Look for a while.
    const lure = ways(frame, near).some(w => leftToRight(at(w)) === target && !sameSet(w.stones, right, near));
    if ((c === 1 || c === 4) && !lure && tries < 400) continue;
    if (cold && !right.some(i => near[i].v < 0)) continue;
    // In Bracket Hall the brackets have to matter.
    if (c === 2 && !open.every(w => bracketsMatter(at(w)))) continue;
    const doors = [{frame, target, need:right.map(i => near[i].place)}];
    if (extra) {
      // The second door needs the new stone and two of the first three.
      const frame2 = build(SECOND[stepNo]), right2 = ways(frame2, list).filter(w => w.stones.some(n => list[n].place === extra) && w.stones.every(n => need.includes(list[n].place)) && good(w.value, w.stones.map(n => list[n].v)) && w.value !== target && bracketsMatter(fill({frame:frame2}, w.stones.map(n => list[n].v))));
      const w = right2.length && pick(r, right2), open2 = w && only(frame2, w.value, list, w.stones);
      if (!open2 || !open2.every(q => work(fill({frame:frame2}, q.stones.map(n => list[n].v))).steps.every(s => Number.isInteger(s.value) && s.value >= 0))) continue;
      doors.push({frame:frame2, target:w.value, need:w.stones.map(n => list[n].place)});
    }
    return {layout, room, stones:list, doors, par, goal:goalFor(par), need, which};
  }
  throw new Error('No room fits');
}
// A crown allows some wandering, but not much.
export const goalFor = par => Math.ceil(par * 1.3) + 3;

// ---------- Words ----------
export const say = v => typeof v === 'string' ? v : (v < 0 ? '−' : '')+String(Math.abs(Math.round(v * 100) / 100));
// A negative number after a sign gets brackets, so 5 − −2 reads as 5 − (−2).
export const write = tokens => tokens.map((t, i) => typeof t === 'number' && t < 0 && i && !['(', undefined].includes(tokens[i - 1]) ? '('+say(t)+')' : say(t)).join(' ').replace(/\( /g, '(').replace(/ \)/g, ')');
export const spoken = v => ({'+':'plus', '−':'minus', '×':'times', '÷':'divided by'})[v] || (v < 0 ? 'negative '+Math.abs(v) : String(v));
const WHY = {brackets:'Brackets first', times:'× and ÷ first', left:'Left to right'};
export const reason = (s, i, all) => i && all[i - 1].why !== 'brackets' && s.why === 'left' ? 'Then' : i ? 'Next' : all.length === 1 ? '' : WHY[s.why];
export const wrong = (door, values) => {const tokens = fill(door, values), v = work(tokens).value; return write(tokens)+' = '+say(v)+', but the door needs '+say(door.target)+'.'+(leftToRight(tokens) === door.target ? ' It only makes '+say(door.target)+' if you go left to right!' : '');};
export function tip(door, stones, seen = 0) {
  const need = door.need.map(p => stones.find(s => s.place === p).v), order = door.frame.includes('(') ? 'Brackets first, then × and ÷, then + and −.' : /[×÷]/.test(door.frame.join('')+need.filter(isSign).join('')) ? 'Work out × and ÷ before + and −.' : 'Work from left to right.';
  return order+' This door needs the '+say(need[seen % need.length])+' stone.';
}
export const answer = (door, stones) => {
  const list = door.need.map(p => stones.find(s => s.place === p)), hit = ways(door.frame, list).find(w => Math.abs(w.value - door.target) < 1e-9);
  return hit.stones.map(n => list[n].place);
};
