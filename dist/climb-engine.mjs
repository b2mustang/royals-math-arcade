// Castle Climb rules. Leo beats any monster whose number is lower than his power, and its number is added to his.
// Swords add to his power and potions multiply it. Each tower is a long climb of platforms and stairs that ends
// with a boss guarding the room where Dot is locked in. Towers are built by playing a winning order forward along the stairs, then
// spread over a bigger map with landings, side paths, treasure chests, upgrades and a trader who sells upgrades.
export const TOWERS = 5;
// Per tower: platforms, swords, doubling and tripling potions, and big "gate" monsters. `small` is the size of the
// other monsters as a share of Leo's power when he meets them, which keeps numbers sensible over a long climb.
export const CASTLES = [
  {name:'Training Tower', skill:'Compare and add', start:[3, 6], rooms:[10, 11, 12, 14, 15], small:[.15, .32],
    swords:[1, 2, 2, 2, 3], doubles:[0, 0, 0, 0, 0], triples:[0, 0, 0, 0, 0], gates:[1, 1, 2, 2, 2], facts:false, boss:'ogre'},
  {name:'Sunset Spires', skill:'Add and double', start:[6, 10], rooms:[12, 13, 14, 16, 17], small:[.12, .26],
    swords:[1, 1, 2, 2, 2], doubles:[1, 1, 1, 2, 2], triples:[0, 0, 0, 0, 0], gates:[1, 1, 1, 1, 1], facts:false, boss:'skeleton'},
  {name:'Dragon Keep', skill:'Multiply and divide', start:[8, 14], rooms:[14, 15, 16, 18, 20], small:[.08, .2],
    swords:[1, 1, 2, 2, 2], doubles:[1, 1, 1, 1, 1], triples:[0, 0, 0, 1, 1], gates:[1, 1, 1, 1, 1], facts:true, boss:'dragon'},
  // Splitting crystals break a monster into equal pieces, and crystal golems guard the mine's side tunnels.
  {name:'Crystal Mines', skill:'Divide into equal pieces', start:[10, 16], rooms:[14, 15, 16, 17, 18], small:[.1, .22],
    swords:[1, 1, 2, 2, 2], doubles:[0, 0, 1, 1, 1], triples:[0, 0, 0, 0, 0], gates:[1, 1, 1, 2, 2], facts:false, boss:'golem',
    ranks:['slime', 'bat', 'mole', 'golem'], crystals:true},
  // Temple monsters show subtraction facts. Cursed idols take power away but guard golden relics worth more, and a
  // pressure plate pulls back the vines over a secret room.
  {name:'Mossy Temple Ruins', skill:'Subtract and plan ahead', start:[12, 18], rooms:[14, 15, 16, 17, 18], small:[.1, .22],
    swords:[1, 1, 2, 2, 2], doubles:[0, 0, 1, 1, 1], triples:[0, 0, 0, 0, 0], gates:[1, 1, 1, 2, 2], facts:'minus', boss:'guardian',
    ranks:['frog', 'monkey', 'vine'], idols:true},
  // Frozen Crypt monsters frozen in ice show only a rounded number until a torch melts the ice, and icy chutes send
  // Leo sliding down to whatever waits at the bottom.
  {name:'Frozen Crypt', skill:'Round and estimate', start:[14, 20], rooms:[14, 15, 16, 17, 18], small:[.1, .22],
    swords:[1, 1, 2, 2, 2], doubles:[0, 0, 1, 1, 1], triples:[0, 0, 0, 0, 0], gates:[1, 1, 1, 2, 2], facts:false, boss:'yeti',
    ranks:['ice', 'wolf', 'frost'], frost:true},
  // Sunken Library monsters show two-step page puzzles, and the tide rises one level every few moves (`tide`, per
  // tower), carrying off any treasure chest it reaches.
  {name:'Sunken Library', skill:'Two-step problems', start:[12, 18], rooms:[14, 15, 16, 17, 18], small:[.1, .22],
    swords:[1, 1, 2, 2, 2], doubles:[0, 0, 1, 1, 1], triples:[0, 0, 0, 0, 0], gates:[1, 1, 1, 2, 2], facts:'steps', boss:'kraken',
    ranks:['worm', 'paper', 'jelly'], tide:[3, 3, 3, 2, 2]},
  // Clockwork Tower monsters show a count to finish, like 5, 10, 15, ?. Number gates guard treasure and open only when
  // Leo's power fits their rule (even, odd, or in the 3s, 4s, 5s or 10s count), and turning bridges swing between two
  // treasure platforms every few moves (`turn`, per tower).
  {name:'Clockwork Tower', skill:'Skip count and multiples', start:[12, 18], rooms:[14, 15, 16, 17, 18], small:[.1, .22],
    swords:[1, 1, 2, 2, 2], doubles:[0, 0, 1, 1, 1], triples:[0, 0, 0, 0, 0], gates:[1, 1, 1, 2, 2], facts:'skip', boss:'clock',
    ranks:['mouse', 'spider', 'knight'], turn:[3, 3, 4, 4, 5]}
];
const RANKS = ['slime', 'bat', 'goblin', 'skeleton', 'ogre'];

// A small seeded random generator, so "Try again" rebuilds the same tower.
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
export const newSeed = () => Math.floor(Math.random() * 1e9);

// In Dragon Keep most monsters show a multiplication or division fact instead of a plain number.
function factFor(r, lo, hi) {
  if (r() < .35) {
    for (let tries = 0; tries < 6; tries++) {
      const q = between(r, lo, hi), d = between(r, 2, 9);
      if (q * d <= 600 && q >= 2) return {value:q, label:(q * d)+' ÷ '+d};
    }
  }
  const options = [];
  for (let a = 2; a <= 12; a++) for (let b = a; b <= 12; b++) options.push([a, b]);
  for (let a = 2; a <= 9; a++) for (let b = 20; b <= 90; b += 10) options.push([a, b]);
  const fits = options.filter(([a, b]) => a * b >= lo && a * b <= hi);
  if (!fits.length) return null;
  const [a, b] = fits[Math.floor(r() * fits.length)];
  return r() < .5 ? {value:a * b, label:a+' × '+b} : {value:a * b, label:b+' × '+a};
}
// In the Mossy Temple a monster's number is the answer to a subtraction: a friendly amount taken away from a bigger
// number, now and then a round ten when the numbers are big.
function minusFor(r, value) {
  let b = between(r, 3, Math.max(4, Math.min(value < 40 ? 19 : 89, Math.round(value * .6))));
  if (value >= 60 && r() < .35) b = Math.max(10, Math.round(b / 10) * 10);
  return {value, label:(value + b)+' − '+b};
}
// In the Frozen Crypt a frozen monster shows only its number rounded: to the nearest ten below 150 and the nearest
// hundred from there, so "about 40" is anything from 35 to 44 and "about 300" anything from 250 to 349.
export const about = n => n < 150 ? Math.round(n / 10) * 10 : Math.round(n / 100) * 100;
export const aboutRange = a => a <= 150 ? [a - 5, a + 4] : [a - 50, a + 49];
// In the Sunken Library a monster's number is the answer to a two-step page puzzle. Multiplying and dividing come
// before adding and subtracting unless brackets say otherwise, so 2 + 3 × 4 is 14. The first tower sticks to × with
// + or −; division joins in the second and brackets in the third. Each puzzle keeps its middle step (`work`) for the
// message after the fight: 2 + 3 × 4 = 2 + 12 = 14.
const PUZZLES = [
  ['times-plus', 'times-minus', 'plus-times', 'plus-times'],
  ['times-plus', 'times-minus', 'plus-times', 'plus-times', 'minus-times', 'divide-plus'],
  ['times-plus', 'times-minus', 'plus-times', 'plus-times', 'minus-times', 'divide-plus', 'brackets-plus', 'brackets-minus']
];
const FACTORS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 20, 30, 40, 50, 60, 70, 80, 90, 100, 200, 300, 400, 500, 600, 700, 800, 900];
// How big the added or taken-away part of a puzzle may be, so the multiplying does most of the work.
const leeway = v => v < 20 ? 9 : v < 100 ? 19 : v < 400 ? 49 : 99;
const choose = (r, list) => list[Math.floor(r() * list.length)];
function puzzle(r, v, form) {
  const facts = (lo, hi) => {
    const out = [];
    for (let a = 2; a <= 9; a++) for (const b of FACTORS) if (a * b >= lo && a * b <= hi) out.push([a, b]);
    return out;
  };
  const times = ([a, b]) => r() < .5 ? a+' × '+b : b+' × '+a;
  if (form === 'times-plus' || form === 'plus-times') {
    const fits = facts(v - leeway(v), v - 1);
    if (!fits.length) return null;
    const ab = choose(r, fits), p = ab[0] * ab[1], c = v - p;
    return form === 'times-plus' ? {label:times(ab)+' + '+c, work:p+' + '+c} : {label:c+' + '+times(ab), work:c+' + '+p};
  }
  if (form === 'times-minus') {
    const fits = facts(v + 1, v + leeway(v));
    if (!fits.length) return null;
    const ab = choose(r, fits), p = ab[0] * ab[1];
    return {label:times(ab)+' − '+(p - v), work:p+' − '+(p - v)};
  }
  if (form === 'minus-times') {
    // A small times fact taken from a round number when one works: 370 − 5 × 5.
    const fits = facts(4, Math.max(12, Math.min(81, v))).filter(([, b]) => b <= 9), round = fits.filter(([a, b]) => (v + a * b) % (v < 40 ? 5 : 10) === 0);
    const ab = choose(r, round.length && r() < .8 ? round : fits), p = ab[0] * ab[1];
    return {label:(v + p)+' − '+ab[0]+' × '+ab[1], work:(v + p)+' − '+p};
  }
  if (form === 'divide-plus') {
    const fits = [];
    for (const q of FACTORS.slice(0, 19)) for (let b = 2; b <= 9; b++) if (v - q >= 1 && v - q <= leeway(v) && q * b <= (q <= 12 ? 100 : 900)) fits.push([q, b]);
    if (!fits.length) return null;
    const [q, b] = choose(r, fits);
    return {label:(q * b)+' ÷ '+b+' + '+(v - q), work:q+' + '+(v - q)};
  }
  // Brackets: a sum or difference, then times a small number.
  const fits = [];
  for (let k = 2; k <= 9; k++) if (v % k === 0 && v / k >= (form === 'brackets-plus' ? 5 : 3) && v / k <= 60) fits.push(k);
  if (!fits.length) return null;
  const k = choose(r, fits), s = v / k;
  let a, b;
  if (form === 'brackets-plus') {
    if (s >= 20 && s % 10) {a = s - s % 10; b = s % 10;}
    else {a = 2 + Math.floor(r() * (s - 3)); b = s - a;}
  } else {b = 2 + Math.floor(r() * 8); a = s + b;}
  const inside = '('+a+(form === 'brackets-plus' ? ' + ' : ' − ')+b+')';
  return {label:r() < .7 ? inside+' × '+k : k+' × '+inside, work:s+' × '+k};
}
// In the Clockwork Tower a monster's number is the next one in a count: 35, 40, 45, ? is 50. The first tower counts by
// 2s, 5s and 10s; 3s and 4s join in the second, and from the third some counts go backwards (50, 45, 40, ? is 35).
// Big numbers count by tens and hundreds and show two numbers instead of three. Most counts land on a multiple of
// their step, nudging the monster's number a little to get there.
const SKIPS = [[2, 5, 10], [2, 3, 4, 5, 10], [2, 3, 4, 5, 6, 10, 25]];
function skipFor(r, value, power, index) {
  const big = value >= 100, shown = big ? 2 : 3, down = index >= 2 && r() < .3;
  const steps = (big ? [10, 20, 25, 50, 100] : SKIPS[Math.min(index, 2)]).filter(k => value >= (shown + 1) * k && (!big || value <= k * 40));
  if (!steps.length) return null;
  const k = choose(r, steps), round = Math.round(value / k) * k;
  let v = value;
  if (r() < .8 && round >= (shown + 1) * k && round < power) v = round;
  const terms = Array.from({length:shown}, (_, i) => down ? v + (shown - i) * k : v - (shown - i) * k);
  return {value:v, label:terms.join(', ')+', ?', step:k, ...(down ? {down:true} : {})};
}
function stepsFor(r, value, index) {
  const forms = PUZZLES[Math.min(index, PUZZLES.length - 1)];
  for (let tries = 0; tries < 8; tries++) {
    const p = puzzle(r, value, choose(r, forms));
    if (p) return {value, ...p};
  }
  return null;
}
// A monster worth about `value`, always below Leo's power. In Dragon Keep, the temple and the library most show a fact
// or puzzle instead.
function monsterFor(r, value, power, facts, index) {
  if (facts === 'skip') return (r() < .65 && skipFor(r, value, power, index)) || {value, label:String(value)};
  if (facts === 'steps') return (r() < .85 && stepsFor(r, value, index)) || {value, label:String(value)};
  if (facts === 'minus') return r() < .7 ? minusFor(r, value) : {value, label:String(value)};
  if (facts && r() < .85) {
    const fact = factFor(r, Math.max(1, Math.round(value * .8)), Math.min(power - 1, Math.max(value, Math.round(value * 1.2))));
    if (fact) return fact;
  }
  return {value, label:String(value)};
}

// Each tower is a map of stone platforms joined by stairs, climbing from Leo's start (level 0) to the boss (top level).
// Platforms sit on a diamond lattice: on level d a platform's spot has the same parity as d and is between -2 and 2.
// Stairs join platforms on neighboring levels whose spots differ by 1, so every stair runs along one of the two
// isometric axes. Leo can walk to a platform once a platform next to it (or his start) has been cleared.
export const START = -1;
const SPOTS = level => level % 2 ? [-1, 1] : [-2, 0, 2];
const joined = (a, b) => Math.abs(a.level - b.level) === 1 && Math.abs(a.spot - b.spot) === 1;
function pick(r, list, n) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {const j = Math.floor(r() * (i + 1)); [copy[i], copy[j]] = [copy[j], copy[i]];}
  return copy.slice(0, n);
}
// Platform spots, level by level, so that every platform has a stair down to the level below it.
// Odd levels hold one or two platforms, even levels up to three; the first level always offers two.
function plan(r, count) {
  for (let tries = 0; tries < 500; tries++) {
    const shape = [];
    for (let level = 1, sum = 0; sum < count; level++) {
      const x = r();
      let size = level === 1 ? 2 : level % 2 ? (x < .25 ? 1 : 2) : (x < .15 ? 1 : x < .6 ? 2 : 3);
      size = Math.min(size, count - sum);
      shape.push(size); sum += size;
    }
    let below = [{level:0, spot:0}], spots = [], ok = true;
    shape.forEach((size, i) => {
      if (!ok) return;
      const level = i + 1, row = pick(r, SPOTS(level), size).map(spot => ({level, spot}));
      if (!row.every(p => below.some(q => joined(p, q)))) {ok = false; return;}
      spots.push(...row); below = row;
    });
    if (!ok) continue;
    // The boss stands on the top level, as near the middle as a stair allows.
    const level = shape.length + 1;
    const top = SPOTS(level).filter(spot => below.some(q => joined({level, spot}, q))).sort((a, b) => Math.abs(a) - Math.abs(b) || r() - .5);
    if (top.length) return {spots, boss:{level, spot:top[0]}};
  }
  throw new Error('No map for '+count+' platforms');
}
// Moves every potion as early as Leo could first reach it. Numbers are set along this order, so drinking a
// potion later (when it multiplies more) only ever leaves Leo stronger than the numbers expect.
function potionsEarly(order, home) {
  const rest = order.filter(p => p.plan !== 'double' && p.plan !== 'triple'), potions = order.filter(p => !rest.includes(p));
  for (const potion of potions) {
    let at = rest.length;
    if (joined(potion, home)) at = 0;
    else for (let i = 0; i < rest.length; i++) if (joined(potion, rest[i])) {at = i + 1; break;}
    rest.splice(at, 0, potion);
  }
  return rest;
}

// Tries every order the stairs allow, keeping the least power Leo can have for each set of cleared platforms
// (potions drunk at the worst moments). Returns the least power after clearing everything, and every set where
// Leo would have no fight he can win. A `careful` player only fights a frozen monster when even the biggest number
// its rounding allows is lower than Leo's power.
function weakestFinish(places, home, start, careful = false) {
  const n = places.length, near = places.map(p => places.reduce((m, q, j) => joined(p, q) ? m | (1 << j) : m, 0));
  const first = places.reduce((m, q, j) => joined(home, q) ? m | (1 << j) : m, 0);
  let layer = new Map([[0, start]]);
  const stuck = [];
  for (let k = 0; k < n; k++) {
    const next = new Map();
    for (const [S, p] of layer) {
      let open = first, moved = false;
      for (let i = 0; i < n; i++) if (S & (1 << i)) open |= near[i];
      open &= ~S;
      for (let i = 0; i < n; i++) if (open & (1 << i)) {
        if (careful && places[i].frozen !== undefined && aboutRange(places[i].frozen)[1] >= p) continue;
        const o = strike(p, places[i]);
        if (!o.win) continue;
        moved = true;
        const T = S | (1 << i), had = next.get(T);
        if (had === undefined || o.power < had) next.set(T, o.power);
      }
      if (!moved) stuck.push([S, p]);
    }
    layer = next;
  }
  return {low:layer.get((1 << n) - 1), stuck};
}

export function makeTower(castle, index, seed) {
  const r = random(seed * 31 + castle * 7919 + index * 104729 + 17);
  // Rare towers would let a player who drinks potions at the worst moments get stuck: build those again.
  for (let attempt = 0; attempt < 30; attempt++) {
    const tower = build(r, castle, index, seed);
    if (tower) return tower;
  }
  throw new Error('No fair tower');
}
function build(r, castle, index, seed) {
  const cfg = CASTLES[castle];
  const count = cfg.rooms[index];
  const map = plan(r, count);
  const places = map.spots.map(p => ({...p}));
  const home = {id:START, level:0, spot:0};
  // A winning order: Leo always takes a platform joined to one he has cleared.
  const cleared = [home], order = [];
  while (order.length < count) {
    const open = places.filter(p => !cleared.includes(p) && cleared.some(q => joined(p, q)));
    const next = open[Math.floor(r() * open.length)];
    cleared.push(next); order.push(next);
  }
  // Swords and potions spread through the climb (never in the first two platforms). A few monsters past the
  // first three platforms are big "gate" monsters worth most of Leo's power at the time.
  const items = [...Array(cfg.swords[index]).fill('add'), ...Array(cfg.doubles[index]).fill('double'), ...Array(cfg.triples[index]).fill('triple')];
  const kinds = Array(count - items.length).fill('monster');
  for (const kind of items) kinds.splice(between(r, Math.min(2, kinds.length), kinds.length), 0, kind);
  const late = kinds.map((k, i) => k === 'monster' && i >= 3 ? i : -1).filter(i => i >= 0);
  pick(r, late, cfg.gates[index]).forEach(i => {kinds[i] = 'gate';});
  order.forEach((p, i) => {p.plan = kinds[i];});
  const steps = potionsEarly(order, home);
  let power = between(r, ...cfg.start);
  const start = power, after = new Map();
  let fights = 0;
  for (const room of steps) {
    const kind = room.plan;
    if (kind === 'monster' || kind === 'gate') {
      // The first few fights are close ones, while the numbers are still small.
      const f = kind === 'gate' ? .58 + r() * .3 : fights++ < 3 ? .3 + r() * .35 : cfg.small[0] + r() * (cfg.small[1] - cfg.small[0]);
      const value = Math.max(1, Math.min(power - 1, Math.round(power * f)));
      const m = monsterFor(r, value, power, cfg.facts, index);
      Object.assign(room, {kind:'monster', value:m.value, label:m.label});
      if (m.work) room.work = m.work;
      if (m.step) Object.assign(room, {step:m.step, ...(m.down ? {down:true} : {})});
      // In the crypt many monsters past the first few are frozen, and most gate monsters.
      if (cfg.frost && m.value >= 15 && r() < (kind === 'gate' ? .8 : index ? .55 : .45)) room.frozen = about(m.value);
      power += m.value;
    } else if (kind === 'add') {
      const value = Math.max(2, Math.round(power * (.18 + r() * .18)));
      Object.assign(room, {kind:'item', op:'add', value, label:'+'+value, item:'sword'});
      power += value;
    } else {
      const value = kind === 'triple' ? 3 : 2;
      Object.assign(room, {kind:'item', op:'times', value, label:'×'+value, item:'potion'});
      power *= value;
    }
    delete room.plan;
    after.set(room, power);
  }
  // Bigger numbers get bigger monsters, so the climb gets scarier toward the top.
  const monsters = places.filter(room => room.kind === 'monster').sort((a, b) => a.value - b.value);
  const ranks = cfg.ranks || RANKS;
  monsters.forEach((room, i) => {room.monster = ranks[Math.min(ranks.length - 1, Math.floor(i * ranks.length / monsters.length))];});
  // Number platforms bottom to top and left to right, so their order (and keyboard order) gives nothing away.
  const rooms = places.sort((a, b) => a.level - b.level || a.spot - b.spot);
  const {low, stuck} = weakestFinish(places, home, start), slack = Math.max(1, Math.round(low * .03));
  const boss = low - between(r, 1, slack);
  const bossNear = places.reduce((m, q, j) => joined(map.boss, q) ? m | (1 << j) : m, 0);
  if (stuck.some(([S, p]) => !((S & bossNear) && boss < p))) return null;
  // Frozen monsters must never force a guess: a careful player always has a sure fight left, or can beat the boss.
  if (cfg.frost && weakestFinish(places, home, start, true).stuck.some(([S, p]) => !((S & bossNear) && boss < p))) return null;
  const bossRoom = {kind:'boss', value:boss, label:String(boss), monster:cfg.boss, ...map.boss};
  const spread = sprawl(r, castle, index, home, rooms, bossRoom, start, after);
  if (!spread) return null;
  return {castle, index, seed, start, ...spread, best:power, ...(cfg.tide ? {tide:cfg.tide[index]} : {}), ...(cfg.turn ? {turn:cfg.turn[index]} : {})};
}

// ---------- Spreading the tower out ----------
// The planned platforms move to a lattice twice as wide and tall, and each stair between two of them gets an empty
// landing halfway. Side paths branch off to treasure chests, upgrades and the trader. Every side path is a dead end,
// so none opens a way past a monster: the checks on the planned platforms above still hold for the whole map.
const WIDE = 5;
// A splitting crystal breaks a monster into 2, 3 or 4 equal pieces.
const crystalItem = d => ({kind:'item', op:'crystal', value:d, label:'÷'+d, item:'crystal'});
// A torch melts the ice on one frozen monster, showing its real number.
const torchItem = () => ({kind:'item', op:'torch', value:1, label:'Torch', item:'torch'});
// A number gate's rule: 'even', 'odd', or a step whose count Leo's power must be in ('5' opens for 5, 10, 15, …).
const LOCKS = [['even', '5'], ['even', 'odd', '5', '10'], ['even', 'odd', '3', '5', '10'], ['even', 'odd', '3', '4', '5', '10']];
export const fits = (rule, n) => rule === 'even' ? n % 2 === 0 : rule === 'odd' ? n % 2 === 1 : n % Number(rule) === 0;
export const ruleLabel = rule => rule === 'even' ? 'Even' : rule === 'odd' ? 'Odd' : rule+'s';
// A crystal golem guarding a side tunnel: a multiple of 12 (so every crystal splits it evenly) that is too strong
// for Leo to beat whole when he gets there, but whose quarters he can beat. Null if Leo is already too strong.
function guardValue(r, power) {
  const lo = Math.ceil(power / 12), hi = Math.min(12, Math.floor((power - 1) / 3));
  if (lo > hi) return null;
  return 12 * Math.max(lo, Math.min(hi, Math.round(power * (1.3 + r() * .9) / 12)));
}
// Round numbers are easier to take away: to the nearest 5 past 20, and the nearest 10 past 100.
const friendly = n => n < 20 ? Math.round(n) : n < 100 ? Math.round(n / 5) * 5 : Math.round(n / 10) * 10;
const spotKey = p => p.level+','+p.spot;
const around = p => [[1, -1], [1, 1], [-1, -1], [-1, 1]].map(([a, b]) => ({level:p.level + a, spot:p.spot + b}));
function sprawl(r, castle, index, home, core, bossRoom, start, after) {
  const cfg = CASTLES[castle], potions = cfg.doubles[index] + cfg.triples[index] > 0, mines = Boolean(cfg.crystals), frost = Boolean(cfg.frost);
  const divisor = () => [2, 3, 3, 4, 4][Math.floor(r() * 5)];
  // `closed` platforms (a turntable, its arms, a number gate's path) never grow side paths of their own.
  const nodes = [], links = [], taken = new Map(), est = new Map(), closed = new Set();
  const place = node => {nodes.push(node); taken.set(spotKey(node), node); return node;};
  const base = {level:0, spot:0, home:true};
  taken.set(spotKey(base), base); est.set(base, start);
  const big = new Map([[home, base]]);
  for (const p of [...core, bossRoom]) {
    const node = place({...p, level:p.level * 2, spot:p.spot * 2});
    big.set(p, node);
    if (after.has(p)) est.set(node, after.get(p));
  }
  // A landing halfway along every stair. It opens once either end is cleared, so plan with the weaker end.
  const all = [home, ...core, bossRoom];
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
    if (!joined(all[i], all[j])) continue;
    const a = big.get(all[i]), b = big.get(all[j]);
    const mid = place({kind:'empty', level:(a.level + b.level) / 2, spot:(a.spot + b.spot) / 2});
    est.set(mid, Math.min(...[a, b].filter(n => est.has(n)).map(n => est.get(n))));
    links.push([a, mid], [mid, b]);
  }
  const top = big.get(bossRoom).level;
  const open = p => p.level >= 1 && p.level < top - 1 && Math.abs(p.spot) <= WIDE && !taken.has(spotKey(p));
  // A side path only touches the platform it grows from, so no stair could ever be missing beside it.
  const alone = (p, from) => around(p).every(q => {const n = taken.get(spotKey(q)); return !n || n === from;});
  // The spots a side path from `from` would take, up to `length` of them.
  function sidePath(from, length) {
    const spots = [], mine = new Set();
    let tip = from;
    for (let i = 0; i < length; i++) {
      const options = around(tip).filter(p => open(p) && !mine.has(spotKey(p)) && alone(p, tip));
      if (!options.length) break;
      // Heading away from the middle spreads the castle sideways.
      options.sort((a, b) => Math.abs(b.spot) - Math.abs(a.spot) + (r() - .5) * 3);
      spots.push(options[0]); mine.add(spotKey(options[0])); tip = options[0];
    }
    return spots;
  }
  // Lays a side path along `spots`, each joined to the one before it, starting from `root`.
  function pave(root, spots) {
    let tip = root;
    return spots.map(p => {
      const node = place({kind:'empty', level:p.level, spot:p.spot, side:true});
      est.set(node, est.get(tip)); links.push([tip, node]);
      return tip = node;
    });
  }
  // Where a side path may start: any platform but the boss's (or a crypt chute's ice), spread from the bottom of the
  // tower to the top. The nearest root with room for at least `least` platforms gets the path.
  function grow(share, length, least = 1) {
    const roots = [base, ...nodes].filter(n => n.kind !== 'boss' && !n.ice && !closed.has(n) && around(n).some(p => open(p) && alone(p, n)));
    if (!roots.length) return null;
    roots.sort((a, b) => Math.abs(a.level - share * top) - Math.abs(b.level - share * top) + (r() - .5) * 4);
    for (const root of roots) {
      const spots = sidePath(root, length);
      if (spots.length < least) continue;
      return pave(root, spots);
    }
    return null;
  }
  // A crypt chute: two spots of ice and the spot Leo slides down to, in a straight run down the tower from a platform
  // on the main climb. A guarded chute has one more spot past the bottom for the chest; chutes with room for it
  // come first.
  function chute(share, guarded) {
    const roots = [...nodes].filter(n => !n.side && n.kind !== 'boss');
    roots.sort((a, b) => Math.abs(a.level - share * top) - Math.abs(b.level - share * top) + (r() - .5) * 4);
    let fallback = null;
    for (const root of roots) {
      for (const way of r() < .5 ? [-1, 1] : [1, -1]) {
        const spots = [];
        let tip = root;
        while (spots.length < 3) {
          const p = {level:tip.level - 1, spot:tip.spot + way};
          if (!open(p) || !alone(p, tip)) break;
          spots.push(p); tip = p;
        }
        if (spots.length < 3) continue;
        // Room past the bottom: the chest must touch nothing but the bottom spot.
        const beyond = around(tip).find(p => open(p) && !spots.some(q => spotKey(q) === spotKey(p)) && around(p).every(q => spotKey(q) === spotKey(tip) || !taken.has(spotKey(q))));
        if (!guarded || beyond) {
          const path = pave(root, spots);
          return {root, path:guarded ? [...path, ...pave(path[2], [beyond])] : path};
        }
        fallback ??= {root, spots};
      }
    }
    return fallback && {root:fallback.root, path:pave(fallback.root, fallback.spots)};
  }
  // A clockwork turntable: a side path from the climb ends on a turntable with room around it for two arms. The arms
  // only touch the turntable, so whichever way the bridge points, each one is a dead end.
  function turntable(share) {
    const roots = [base, ...nodes].filter(n => n.kind !== 'boss' && !n.ice && !closed.has(n) && around(n).some(p => open(p) && alone(p, n)));
    roots.sort((a, b) => Math.abs(a.level - share * top) - Math.abs(b.level - share * top) + (r() - .5) * 4);
    for (const root of roots) {
      const spots = sidePath(root, 1 + (r() < .4 ? 1 : 0));
      if (!spots.length) continue;
      const hub = spots.at(-1), path = new Set(spots.map(spotKey));
      // An arm's first spot touches nothing but the turntable (and no spot of the path that leads to it).
      const free = p => open(p) && !path.has(spotKey(p)) && around(p).every(q => spotKey(q) === spotKey(hub) || (!taken.has(spotKey(q)) && !path.has(spotKey(q))));
      if (around(hub).filter(free).length < 2) continue;
      const way = [root, ...pave(root, spots)], pivot = way.at(-1), arms = [];
      for (const p of pick(r, around(pivot), 4)) if (arms.length < 2 && open(p) && alone(p, pivot)) arms.push(pave(pivot, [p]));
      if (arms.length < 2) {
        // No room after all: the turntable stays a plain landing at the end of a side path, filled in later.
        leftovers.push(arms[0] || [pivot]);
        continue;
      }
      // Now and then an arm runs one platform further.
      for (const arm of arms) if (r() < .4) arm.push(...pave(arm[0], sidePath(arm[0], 1)));
      pivot.pivot = true;
      closed.add(pivot); arms.flat().forEach(n => closed.add(n));
      // `root` is the platform the turntable's own stair comes from, so the bridge never swings across it.
      return {root:way.at(-2), pivot, arms};
    }
    return null;
  }
  const lengths = () => [1, 2, 2, 3][Math.floor(r() * 4)];
  // The crypt's icy chutes claim their room first: each needs a straight run down the tower. Two spots of ice, then
  // a frozen guard and the chest behind it, or just a chest.
  const runs = [];
  if (frost) {
    for (let i = 0, n = 1 + (index >= 1 ? 1 : 0); i < n; i++) {
      const found = chute(.3 + (i + r()) * .55 / n, i === 0 || r() < .5);
      // Marked at once, so no later side path branches off the ice.
      if (found) {found.path[0].ice = found.path[1].ice = true; runs.push(found);}
    }
    // Every crypt tower has a chute: build the tower again if none fits.
    if (!runs.length) return null;
  }
  // Clockwork turning bridges claim their room next: a side path to a turntable, and two short arms off it that the
  // bridge swings between. Each arm is a dead end with treasure at its tip.
  const bridges = [], leftovers = [];
  if (cfg.turn) {
    for (let i = 0, n = index >= 2 ? 2 : 1; i < n; i++) {
      const found = turntable(.2 + (i + r()) * .6 / n);
      if (found) bridges.push(found);
    }
    // Every clockwork tower has a bridge: build the tower again if none fits.
    if (!bridges.length) return null;
  }
  // The trader sets up partway up the tower, so Leo has found some gold by then.
  const trader = grow(.35 + r() * .25, lengths())?.at(-1);
  if (!trader) return null;
  const traderPower = est.get(trader);
  const sword = Math.max(3, Math.round(traderPower * (.35 + r() * .15)));
  const offers = [
    {type:'add', value:sword, cost:between(r, 6, 9), name:'Sharp sword', label:'+'+sword},
    {type:'shield', value:1, cost:between(r, 5, 7), name:'Shield', label:'Shield'},
    mines
      ? (d => ({type:'crystal', value:d, cost:between(r, 8, 11), name:'Splitting crystal', label:'÷'+d}))(divisor())
      : frost ? {type:'torch', value:1, cost:between(r, 6, 9), name:'Torch', label:'Torch'}
      : potions
        ? {type:'times', value:2, cost:between(r, 13, 16), name:'Doubling potion', label:'×2'}
        : (v => ({type:'add', value:v, cost:between(r, 12, 15), name:'Giant sword', label:'+'+v}))(Math.max(6, Math.round(traderPower * (.75 + r() * .2))))
  ].sort((a, b) => a.cost - b.cost);
  Object.assign(trader, {kind:'vendor', label:'Shop', offers});
  // Treasure chests hold gold or, now and then, an upgrade. Upgrades also lie in the open at the ends of side paths.
  const upgrade = power => mines && r() < .3 ? {type:'crystal', value:divisor()}
    : frost && r() < .3 ? {type:'torch', value:1}
    : potions && r() < .2 ? {type:'times', value:2}
    : r() < .65 ? {type:'add', value:Math.max(2, Math.round(power * (.2 + r() * .15)))} : {type:'shield', value:1};
  const setUpgrade = (spot, u) => Object.assign(spot, u.type === 'add' ? {kind:'item', op:'add', value:u.value, label:'+'+u.value, item:'sword'}
    : u.type === 'times' ? {kind:'item', op:'times', value:2, label:'×2', item:'potion'}
    : u.type === 'crystal' ? crystalItem(u.value)
    : u.type === 'torch' ? torchItem()
    : {kind:'item', op:'shield', value:1, label:'Shield', item:'shield'});
  // A turning bridge's arms each end in treasure: a chest on one, a chest or an upgrade on the other. Number gates stand
  // at the mouths of other side paths with a chest behind them, placed before the other finds so they get the room. Each gate's rule is one Leo's power meets at least
  // three times on a winning climb from there, so a player who plans can open it.
  if (cfg.turn) {
    for (const {arms} of bridges) arms.forEach((arm, i) => {
      const tip = arm.at(-1), power = est.get(tip);
      if (i === 0 || r() < .5) Object.assign(tip, {kind:'chest', label:'?', loot:r() < .5 ? {type:'gold', value:between(r, 10, 18)} : upgrade(power)});
      else setUpgrade(tip, upgrade(power));
    });
    for (const arm of leftovers) setUpgrade(arm.at(-1), upgrade(est.get(arm.at(-1))));
    const rules = LOCKS[Math.min(index, LOCKS.length - 1)], seq = [...after.values()], used = [], want = index >= 2 ? 3 : 2;
    for (let i = 0; i < want + 3 && used.length < want; i++) {
      const path = grow(.1 + ((i % want) + r()) * .55 / want, 2 + Math.floor(r() * 2), 2);
      if (!path) continue;
      const later = seq.filter(v => v >= est.get(path[0]));
      const good = rules.filter(rule => later.filter(v => fits(rule, v)).length >= 3), fresh = good.filter(rule => !used.includes(rule));
      // Too high up for any rule to come round often enough: a plain chest at the end of the path instead.
      if (!good.length) {Object.assign(path.at(-1), {kind:'chest', label:'?', loot:{type:'gold', value:between(r, 6, 12)}}); continue;}
      const rule = choose(r, fresh.length ? fresh : good);
      used.push(rule);
      Object.assign(path[0], {kind:'lock', rule, label:ruleLabel(rule)});
      path.forEach(n => closed.add(n));
      const prize = path.at(-1);
      Object.assign(prize, {kind:'chest', label:'?', loot:r() < .45 ? {type:'gold', value:between(r, 14, 22)} : upgrade(est.get(prize))});
    }
  }
  // In the mines, a first crystal lies low down, and crystal golems block side tunnels with treasure at the far end.
  if (mines) {
    const early = grow(.06 + r() * .14, lengths());
    if (early) Object.assign(early.at(-1), crystalItem(divisor()));
    const guards = 2 + (index >= 2 ? 1 : 0);
    for (let i = 0; i < guards; i++) {
      const path = grow(.22 + (i + r()) * .4 / guards, 2 + Math.floor(r() * 2));
      if (!path) continue;
      const value = guardValue(r, est.get(path[0]));
      const prize = path.at(-1), power = est.get(prize);
      const loot = r() < .5 ? {type:'gold', value:between(r, 12, 20)} : upgrade(power);
      if (value) Object.assign(path[0], {kind:'monster', monster:'crystal', value, label:String(value), guard:true});
      if (!value || path.length > 1) Object.assign(prize, {kind:'chest', label:'?', loot});
    }
  }
  const chests = 3 + Math.floor(index / 2), upgrades = 2 + (index >= 3 ? 1 : 0), finds = [];
  for (let i = 0; i < chests + upgrades; i++) finds.push(i < chests ? 'chest' : 'upgrade');
  pick(r, finds, finds.length).forEach((what, i, list) => {
    const spot = grow((i + .3 + r() * .4) / list.length, lengths())?.at(-1);
    if (!spot) return;
    const power = est.get(spot), x = r();
    if (what === 'chest') Object.assign(spot, {kind:'chest', label:'?', loot:x < .6 ? {type:'gold', value:between(r, 6, 12)} : upgrade(power)});
    // In the library every find is packed in a chest, for the tide to carry off if Leo is too slow.
    else if (cfg.tide) Object.assign(spot, {kind:'chest', label:'?', loot:upgrade(power)});
    else setUpgrade(spot, upgrade(power));
  });
  // In the temple, cursed idols stand at the mouths of side paths with a golden relic at the far end, worth more than
  // the curse takes. A pressure plate at the end of one side path pulls back the vines over a secret room on another.
  if (cfg.idols) {
    const idols = 2 + (index >= 2 ? 1 : 0);
    for (let i = 0; i < idols; i++) {
      const path = grow(.15 + (i + r()) * .6 / idols, 2 + Math.floor(r() * 2), 2);
      if (!path) continue;
      const power = est.get(path[0]);
      const curse = friendly(Math.max(3, power * (.15 + r() * .1))), relic = Math.max(curse + 5, friendly(power * (.42 + r() * .18)));
      Object.assign(path[0], {kind:'item', op:'minus', value:curse, label:'−'+curse, item:'idol', relic});
      Object.assign(path.at(-1), {kind:'item', op:'add', value:relic, label:'+'+relic, item:'relic'});
    }
    const plate = grow(.15 + r() * .3, lengths())?.at(-1);
    const secret = plate && grow(.45 + r() * .4, 1 + Math.floor(r() * 2));
    if (secret) {
      Object.assign(plate, {kind:'plate', label:'', opens:0});
      secret[0].sealed = 0;
      const prize = secret.at(-1);
      Object.assign(prize, {kind:'chest', label:'?', loot:r() < .45 ? {type:'gold', value:between(r, 14, 22)} : upgrade(est.get(prize))});
    } else if (plate) setUpgrade(plate, upgrade(est.get(plate)));
  }
  // In the crypt, icy chutes run straight down from the main climb. Leo slides to the bottom, where a chest waits,
  // often behind a frozen guard he fights as soon as he lands. Torches lie about for melting the ice on frozen monsters.
  const slides = [];
  if (frost) {
    for (const {root, path} of runs) {
      const prize = path.at(-1);
      if (path.length === 4) {
        // A guard close to Leo's power, so its rounded number is worth a careful look (or a torch) before he slides.
        const value = Math.max(15, Math.round(est.get(root) * (.75 + r() * .45)));
        Object.assign(path[2], {kind:'monster', monster:r() < .5 ? 'wolf' : 'frost', value, label:String(value), frozen:about(value), guard:true});
      }
      Object.assign(prize, {kind:'chest', label:'?', loot:r() < .45 ? {type:'gold', value:between(r, 14, 22)} : upgrade(est.get(prize))});
      slides.push({root, tiles:path.slice(0, 2), end:path[2]});
    }
    if (index === 0) {
      const early = grow(.06 + r() * .14, lengths());
      if (early) Object.assign(early.at(-1), torchItem());
    }
    const spare = grow(.25 + r() * .45, lengths())?.at(-1);
    if (spare) Object.assign(spare, torchItem());
  }
  // A side path that ran out of room may end in an empty platform: those stay as quiet dead ends.
  // Number platforms bottom to top and left to right (the boss is alone on the top level, so it comes last).
  nodes.sort((a, b) => a.level - b.level || a.spot - b.spot);
  nodes.forEach((node, id) => {node.id = id;});
  base.id = START;
  // Each chute's ice knows the platform at its top and the one Leo slides down to.
  for (const {root, tiles, end} of slides) for (const tile of tiles) tile.slide = [root.id, end.id];
  const adj = {[START]:[]};
  for (const node of nodes) adj[node.id] = [];
  const pairs = links.map(([a, b]) => [a.id, b.id]);
  for (const [a, b] of pairs) {adj[a].push(b); adj[b].push(a);}
  const rooms = nodes.map(({home: _, ...node}) => node);
  // Each turning bridge by id: the platform its side path starts from, the turntable, and the platforms of each arm.
  const turns = bridges.map(({root, pivot, arms}) => ({root:root.id, pivot:pivot.id, arms:arms.map(arm => arm.map(n => n.id))}));
  return {rooms, adj, links:pairs, levels:top, ...(turns.length ? {bridges:turns} : {})};
}

// Landings, pressure plates and the trader's platform are open ground from the start (but not a landing still under
// the temple's vines); cleared platforms join them.
export function openGround(tower) {
  return new Set(tower.rooms.filter(room => ['empty', 'vendor', 'plate'].includes(room.kind) && room.sealed === undefined).map(room => room.id));
}
// The part of the map Leo can walk around: his start and the open ground joined to it.
export function region(tower, passable) {
  const seen = new Set([START]), queue = [START];
  while (queue.length) {
    const at = queue.shift();
    for (const n of tower.adj[at]) if (!seen.has(n) && passable.has(n)) {seen.add(n); queue.push(n);}
  }
  return seen;
}
// Leo can go to a platform joined by a stair to the part of the map he can walk around.
export function reachable(tower, passable, id, reach = region(tower, passable)) {
  return !passable.has(id) && tower.adj[id].some(n => reach.has(n));
}
// The platforms Leo walks across, from where he stands to the one he picked, over open ground only.
export function route(tower, passable, from, to) {
  if (from === to) return [from];
  const back = new Map([[from, null]]), queue = [from];
  while (queue.length) {
    const at = queue.shift();
    if (tower.adj[at].includes(to)) {
      const path = [to];
      for (let p = at; p !== null; p = back.get(p)) path.unshift(p);
      return path;
    }
    for (const n of tower.adj[at]) if (!back.has(n) && (n === START || passable.has(n))) {back.set(n, at); queue.push(n);}
  }
  return null;
}

// The outcome of Leo going into a room with the power he has now.
export function strike(power, room) {
  // A cursed idol takes power away, and Leo needs more power than it takes.
  if (room.kind === 'item' && room.op === 'minus') return power > room.value ? {win:true, power:power - room.value} : {win:false, power};
  if (room.kind === 'item') return {win:true, power:room.op === 'add' ? power + room.value : room.op === 'times' ? power * room.value : power};
  return room.value < power ? {win:true, power:power + room.value} : {win:false, power};
}
// A splitting crystal breaks a monster into `d` equal pieces. It only works if the number divides evenly, and Leo
// then fights the pieces one by one: he wins (and gains the whole number) if one piece is lower than his power.
export function split(power, room, d) {
  const piece = Math.floor(room.value / d), rest = room.value - piece * d, win = !rest && piece < power;
  return {even:!rest, piece, rest, win, power:win ? power + room.value : power};
}
export function mathText(before, room, after) {
  if (room.kind === 'item' && room.op === 'times') return before+' × '+room.value+' = '+after;
  if (room.kind === 'item' && room.op === 'minus') return before+' − '+room.value+' = '+after;
  return before+' + '+room.value+' = '+after;
}
export const NAMES = {slime:'slime', bat:'bat', goblin:'goblin', skeleton:'skeleton', ogre:'ogre', dragon:'dragon', mole:'mole miner', golem:'rock golem', crystal:'crystal golem',
  frog:'stone frog', monkey:'temple monkey', vine:'snapping vine', guardian:'stone guardian', ice:'ice slime', wolf:'snow wolf', frost:'frost skeleton', yeti:'Yeti King',
  worm:'bookworm', paper:'paper bat', jelly:'ink jellyfish', kraken:'Ink Kraken', mouse:'clockwork mouse', spider:'gear spider', knight:'wind-up knight',
  clock:'Great Clock Knight'};
const ITEMS = {crystal:'splitting crystal', idol:'cursed idol', relic:'golden relic', torch:'torch'};
export function roomName(room) {
  if (room.kind === 'item') return ITEMS[room.item] || room.item;
  if (room.kind === 'plate') return 'pressure plate';
  if (room.kind === 'lock') return 'number gate';
  if (room.kind === 'boss' && room.monster === 'golem') return 'boss golem king';
  if (room.kind === 'chest') return 'treasure chest';
  if (room.kind === 'vendor') return 'Tally the trader';
  if (room.kind === 'empty') return 'landing';
  return (room.kind === 'boss' ? 'boss ' : '')+NAMES[room.monster];
}
