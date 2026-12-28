// Number Slasher rules: equations, tossed number medallions and blade hits.
// The field is always FIELD_HEIGHT units tall; its width follows the shape of the screen.
export const FIELD_HEIGHT = 540;
export const ROUND_LENGTH = 5;
export const START_LIVES = 3;
// Every solve scores BASE_POINTS plus a speed bonus that drains as the question clock runs down.
export const BASE_POINTS = 100;
export const MAX_BONUS = 100;
export const LEVELS = [
  {name:'Training Yard', skill:'Addition & subtraction', count:3, gap:.55, gravity:430, time:10},
  {name:'Castle Walls', skill:'Multiplication & division', count:4, gap:.42, gravity:490, time:10},
  {name:'Throne Room', skill:'Missing numbers', count:5, gap:.32, gravity:550, time:12}
];
const H = FIELD_HEIGHT;
const RIMS = ['gold','sapphire','ruby','emerald','amethyst'];
const pick = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
const between = (lo, hi) => lo + Math.random() * (hi - lo);
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
const around = (n, steps) => steps.flatMap(d => [n - d, n + d]);

function shuffle(items) {
  const order = [...items];
  for (let i = order.length - 1; i > 0; i--) {
    const j = pick(0, i);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}
// parts holds the equation left to right; null marks the number the player must slash.
function equation(parts, answer, hint, near) {
  const decoys = [...new Set(near)].filter(n => Number.isInteger(n) && n >= 0 && n !== answer);
  for (let d = 3; decoys.length < 4; d++) if (!decoys.includes(answer + d)) decoys.push(answer + d);
  return {parts, answer, hint, decoys};
}
function yard(i) {
  if (i % 2 === 0) {
    const a = pick(2, 12), b = pick(1, Math.min(9, 20 - a));
    return equation([a,'+',b,'=',null], a + b, 'Start at '+a+' and count on '+b+'.', [...around(a + b, [1, 2, 10]), Math.abs(a - b)]);
  }
  const a = pick(6, 20), b = pick(1, Math.min(9, a - 1));
  return equation([a,'−',b,'=',null], a - b, 'Start at '+a+' and count back '+b+'.', [...around(a - b, [1, 2, 10]), a + b]);
}
function walls(i) {
  const a = pick(2, 9), b = pick(2, 10), p = a * b;
  if (i % 2 === 0) return equation([a,'×',b,'=',null], p, 'Think of '+a+' groups of '+b+'. Skip count by '+b+'.', [...around(p, [1, a, b]), a + b]);
  return equation([p,'÷',a,'=',null], b, 'Ask yourself: '+a+' times what makes '+p+'?', [...around(b, [1, 2, 3]), a]);
}
// The Throne Room uses one of each kind, so every round mixes all four operations.
const throne = [
  () => {const a = pick(2, 12), b = pick(2, 9);
    return equation([null,'+',b,'=',a + b], a, 'Count up from '+b+' to '+(a + b)+'.', [...around(a, [1, 2]), a + b, b]);},
  () => {const a = pick(2, 9), b = pick(2, 9), p = a * b;
    return equation([a,'×',null,'=',p], b, 'Skip count by '+a+' until you reach '+p+'.', [...around(b, [1, 2]), p, a]);},
  () => {const b = pick(2, 9), d = pick(3, 11), c = b + d;
    return equation([c,'−',null,'=',d], b, 'Count up from '+d+' to '+c+'.', [...around(b, [1, 2]), c + d, d]);},
  () => {const a = pick(2, 6), b = pick(2, 9), p = a * b;
    return equation([null,'÷',a,'=',b], p, 'Undo the division: multiply '+a+' × '+b+'.', [...around(p, [1, a]), a + b, b]);},
  () => {const a = pick(2, 6), b = pick(2, 9), c = pick(2, 9);
    return equation([a,'×',b,'+',c,'=',null], a * b + c, 'Multiply '+a+' × '+b+' first, then add '+c+'.', [...around(a * b + c, [1, 2]), a * (b + c), a + b + c, a * b]);}
];
function makeQuestions(level) {
  const kinds = shuffle(throne), list = [], seen = new Set();
  for (let i = 0; i < ROUND_LENGTH; i++) {
    let q, tries = 0;
    do q = level === 1 ? yard(i) : level === 2 ? walls(i) : kinds[i]();
    while (seen.has(q.parts.join(' ')) && ++tries < 40);
    seen.add(q.parts.join(' '));
    list.push(q);
  }
  return list;
}
export function equationText(q, solved = false) {
  return q.parts.map(p => p === null ? (solved ? q.answer : '?') : p).join(' ');
}
export function currentQuestion(s) {
  return s.questions[Math.min(s.index, s.questions.length - 1)];
}
// Seconds left on the question clock. It starts with the first toss for a question,
// and holds the value from the moment of the slash until the next question begins.
export function timeLeft(s) {
  if (s.askedAt === null) return s.heldLeft ?? s.cfg.time;
  return Math.max(0, s.cfg.time - (s.clock - s.askedAt));
}
export function speedBonus(left, limit) {
  return Math.round(MAX_BONUS * Math.max(0, Math.min(1, left / limit)) / 5) * 5;
}
// The front wall's top edge is 40 units above the bottom (see slasher-art.mjs). A medallion can be
// hit once about two thirds of it shows above the wall, so nothing hidden can be slashed.
const WALL_TOP = H - 40;
export function inView(it) {
  return it.y + it.r * .35 < WALL_TOP;
}
export function itemRadius(width) {
  return clamp(width / 8.2, 36, 46);
}
export function itemTilt(item, clock) {
  return Math.sin(clock * item.wobble + item.phase) * .2;
}
export function notify(s, text, tone = '', time = 2.4) {
  s.message = text; s.tone = tone; s.messageTime = time;
}
export function createRound(level = 1) {
  const cfg = LEVELS[level - 1];
  if (!cfg) throw new RangeError('Number Slasher has levels 1 through 3.');
  return {
    level, cfg, questions:makeQuestions(level), index:0, solved:0, clean:0, lives:START_LIVES,
    retried:false, results:[], items:[], halves:[], sparks:[], splats:[], popups:[], queue:[],
    score:0, times:[], askedAt:null, heldLeft:null, timeUp:false,
    clock:0, width:960, nextVolley:.8, solvedTime:0, flash:0, shake:0,
    outcome:'', outcomeDelay:0, message:'', tone:'', messageTime:0, events:[], serial:0
  };
}

function launchVolley(s) {
  const q = currentQuestion(s), n = s.cfg.count;
  const values = shuffle([q.answer, ...shuffle(q.decoys).slice(0, n - 1)]);
  const lanes = shuffle(values.map((_, k) => k));
  if (s.askedAt === null) {s.askedAt = s.clock; s.heldLeft = null; s.timeUp = false;}
  values.forEach((value, k) => s.queue.push({at:s.clock + k * s.cfg.gap + Math.random() * .15, value, lane:lanes[k], lanes:n}));
  s.queue.sort((a, b) => a.at - b.at);
  s.events.push({type:'volley', values});
}
// Each medallion rises from below the rampart, peaks in the upper field and falls back out.
function toss(s, entry) {
  const width = s.width, r = itemRadius(width), g = s.cfg.gravity;
  const lane = (entry.lane + .5) / entry.lanes;
  const x = clamp(width * (.1 + .8 * lane) + between(-.04, .04) * width, r + 8, width - r - 8);
  const y = H + r + 6, peak = between(.14, .42) * H;
  const vy = -Math.sqrt(2 * g * (y - peak)), rise = -vy / g;
  // The fall mirrors the rise, so keep the landing spot on screen as well as the peak.
  const land = clamp(x + between(-.3, .3) * width, r + 12, width - r - 12), apexX = (x + land) / 2;
  s.items.push({
    id:++s.serial, value:entry.value, x, y, vx:(apexX - x) / rise, vy, r,
    rim:RIMS[pick(0, RIMS.length - 1)], phase:Math.random() * 6.3, wobble:between(1.4, 2.4),
    state:'fly', hurt:0, fade:1
  });
}
function burst(s, x, y, count, colors, speed) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2, v = between(.35, 1) * speed, life = between(.35, .75);
    s.sparks.push({x, y, vx:Math.cos(a) * v, vy:Math.sin(a) * v - 60, life, max:life, size:between(2.5, 5.5), color:colors[i % colors.length], spin:Math.random() * 3});
  }
}
function finish(s, outcome) {
  s.outcome = outcome;
  s.outcomeDelay = outcome === 'won' ? 1.4 : 1.1;
  s.queue = [];
  s.nextVolley = null;
  for (const it of s.items) it.state = 'fade';
  if (outcome === 'won') for (let i = 0; i < 46; i++) {
    const life = between(1.1, 1.9);
    s.sparks.push({x:between(0, s.width), y:between(-40, -5), vx:between(-40, 40), vy:between(40, 160), life, max:life, size:between(4, 7), color:['#ffd044','#fff4c2','#7bb7ff','#ff7a8a'][i % 4], spin:between(2, 6), confetti:true});
  }
  s.events.push({type:outcome});
}
function cut(s, it, angle) {
  const q = currentQuestion(s), first = !s.retried;
  const left = timeLeft(s), bonus = speedBonus(left, s.cfg.time), points = BASE_POINTS + bonus;
  const speed = bonus >= 70 ? 'Lightning' : bonus >= 40 ? 'Quick' : '';
  s.score += points;
  s.times.push(s.cfg.time - left);
  s.heldLeft = left; s.askedAt = null;
  const nx = -Math.sin(angle), ny = Math.cos(angle), tilt = itemTilt(it, s.clock);
  s.items = s.items.filter(i => i !== it);
  for (const side of [-1, 1]) s.halves.push({
    value:it.value, rim:it.rim, r:it.r, x:it.x, y:it.y, hitX:it.x, hitY:it.y, angle, tilt, side, rot:0, life:0,
    vx:it.vx * .4 + nx * side * 150, vy:Math.min(it.vy, 0) * .3 + ny * side * 150 - 140, spin:side * between(2, 4)
  });
  burst(s, it.x, it.y, 24, ['#ffd044','#fff4c2','#ffe27c','#ffffff'], 330);
  s.splats.push({x:it.x, y:it.y, r:it.r * 1.7, life:1.6, max:1.6, seed:Math.random() * 100});
  s.popups.push({x:it.x, y:it.y - it.r, text:'+'+points, sub:speed ? speed+'!' : first ? 'Clean!' : 'Solved!', life:1.2, max:1.2, tone:first ? 'gold' : 'cool'});
  s.results.push(first ? 'clean' : 'retry');
  s.solved++;
  if (first) s.clean++;
  const solved = equationText(q, true);
  const praise = speed ? speed+' slash! ' : first ? 'Clean slash! ' : 'Got it! ';
  notify(s, praise + solved + '. +' + points + ' points' + (bonus ? ' (' + bonus + ' speed bonus)' : '') + '.', 'correct', 2.4);
  s.events.push({type:'correct', first, equation:solved, points, bonus});
  for (const other of s.items) other.state = 'fade';
  s.queue = [];
  s.retried = false;
  s.solvedTime = 1.1;
  s.index++;
  if (s.solved >= ROUND_LENGTH) finish(s, 'won');
  else s.nextVolley = 1.05;
}
// A wrong medallion clangs off the blade. One swipe can only cost one crown.
function strike(s, it, push, stroke) {
  it.state = 'dud'; it.hurt = .6;
  it.vx += Math.sign(push || 1) * 90; it.vy -= 90;
  s.sparks.push({ring:true, x:it.x, y:it.y, r:it.r, life:.45, max:.45, color:'#ff7b72'});
  burst(s, it.x, it.y, 10, ['#ff8a80','#ffffff'], 220);
  if (stroke.penalized) return;
  stroke.penalized = true;
  s.lives--; s.retried = true; s.flash = .35; s.shake = .32;
  notify(s, it.value+' is not the answer. '+currentQuestion(s).hint, 'wrong', 3.6);
  s.events.push({type:'wrong', value:it.value, lives:s.lives});
  if (s.lives <= 0) finish(s, 'lost');
}
// Check one blade segment (a→b) against every medallion still in the air.
export function slash(s, ax, ay, bx, by, stroke) {
  if (s.outcome) return;
  const dx = bx - ax, dy = by - ay, len2 = dx * dx + dy * dy;
  if (len2 < 1) return;
  const answer = currentQuestion(s).answer, hits = [];
  for (const it of s.items) {
    if (it.state !== 'fly' || !inView(it)) continue;
    const t = clamp(((it.x - ax) * dx + (it.y - ay) * dy) / len2, 0, 1);
    const px = ax + dx * t - it.x, py = ay + dy * t - it.y;
    if (px * px + py * py <= (it.r * .95) ** 2) hits.push({it, t});
  }
  if (!hits.length) return;
  // Overlapping medallions are common, so touching the answer in the same stroke forgives a neighbour.
  const right = hits.find(h => h.it.value === answer);
  if (right) {cut(s, right.it, Math.atan2(dy, dx)); return;}
  hits.sort((a, b) => a.t - b.t);
  for (const {it} of hits) strike(s, it, dx, stroke);
}
// Keyboard players type a number; the highest medallion showing it is slashed.
export function slashValue(s, value) {
  if (s.outcome) return null;
  const it = s.items.filter(i => i.state === 'fly' && inView(i) && i.value === value).sort((a, b) => a.y - b.y)[0];
  if (!it) return null;
  const spot = {x:it.x, y:it.y, r:it.r, correct:value === currentQuestion(s).answer};
  if (spot.correct) cut(s, it, -.4);
  else strike(s, it, 1, {penalized:false});
  return spot;
}
function missed(s, it) {
  s.retried = true;
  notify(s, it.value+' got away! Watch for it in the next toss.', 'miss', 2.8);
  s.events.push({type:'miss', value:it.value});
}
function effects(s, dt) {
  const g = s.cfg.gravity;
  for (const h of s.halves) {h.vy += g * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.rot += h.spin * dt; h.life += dt;}
  s.halves = s.halves.filter(h => h.y - h.r < H + 30 && h.life < 4);
  for (const p of s.sparks) {
    p.life -= dt;
    if (p.ring) continue;
    p.vy += (p.confetti ? 60 : g * .7) * dt; p.x += p.vx * dt; p.y += p.vy * dt;
  }
  s.sparks = s.sparks.filter(p => p.life > 0).slice(-128);
  for (const p of s.splats) p.life -= dt;
  s.splats = s.splats.filter(p => p.life > 0);
  for (const p of s.popups) {p.life -= dt; p.y -= 42 * dt;}
  s.popups = s.popups.filter(p => p.life > 0);
}
function moveItems(s, dt) {
  const g = s.cfg.gravity, answer = currentQuestion(s).answer;
  for (const it of s.items) {
    it.vy += g * dt; it.x += it.vx * dt; it.y += it.vy * dt;
    it.hurt = Math.max(0, it.hurt - dt);
    if (it.state === 'fade') it.fade = Math.max(0, it.fade - dt * 2.6);
  }
  s.items = s.items.filter(it => {
    const gone = (it.vy > 0 && it.y - it.r > H + 4) || it.x < -it.r - 30 || it.x > s.width + it.r + 30 || it.fade <= 0;
    if (gone && it.state === 'fly' && it.value === answer && !s.outcome) missed(s, it);
    return !gone;
  });
}
export function update(s, dt, width) {
  s.width = width;
  s.clock += dt;
  for (const key of ['flash','shake','solvedTime','messageTime']) s[key] = Math.max(0, s[key] - dt);
  if (s.outcome) s.outcomeDelay = Math.max(0, s.outcomeDelay - dt);
  effects(s, dt);
  while (s.queue.length && s.queue[0].at <= s.clock) toss(s, s.queue.shift());
  moveItems(s, dt);
  if (s.outcome) return s;
  if (!s.timeUp && s.askedAt !== null && timeLeft(s) <= 0) {
    s.timeUp = true;
    if (s.messageTime <= 0) notify(s, 'The speed bonus ran out, but a slash still scores ' + BASE_POINTS + ' points.', 'time', 2.6);
    s.events.push({type:'timeup'});
  }
  // When the whole volley has landed without a correct slash, toss the same equation again.
  if (s.nextVolley === null && !s.queue.length && !s.items.length) s.nextVolley = .45;
  if (s.nextVolley !== null) {
    s.nextVolley -= dt;
    if (s.nextVolley <= 0) {s.nextVolley = null; launchVolley(s);}
  }
  return s;
}
