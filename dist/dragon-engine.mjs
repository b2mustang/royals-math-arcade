// The Storm Dragon, the last of the Cloud Isles: which storm walls stand in the way, and the math behind each one, with
// no drawing. Every wall is a short round from one isle, at the step that isle remembers. The last wall comes from the
// isle that gave this player the most trouble.
import {FLIGHTS, STEPS, makeGate, land, solutions as routes, missed as bounced, tip as windTip, patience as windTime} from './wind-engine.mjs';
import {CANALS, makeLock, level, solutions as fills, spilled, short as under, tip as potionTip, patience as potionTime} from './potion-engine.mjs';
import {COVES, makeShot, judge, missed as splashed, tip as bayTip, patience as bayTime} from './serpent-engine.mjs';
import {CHAMBERS, makeRoom, opens, answer, wrong, tip as runeTip, patience as runeTime, write, fill, say} from './rune-engine.mjs';

export const HITS = 3, KINDS = ['wind', 'potion', 'bay', 'vault'];
export const KEYS = {wind:'kh-royals-cloud-isles-wind-v1', potion:'kh-royals-cloud-isles-potion-v1', bay:'kh-royals-cloud-isles-bay-v1', vault:'kh-royals-cloud-isles-vault-v1'};
export const WALLS = {
  wind:{name:'The Wall of Wind', flame:'gold', intro:'A wall of wind! Which gust takes the ship to the gap? The gap’s height is marked.'},
  potion:{name:'The Wall of Rain', flame:'green', intro:'A wall of rain! Fill the crystal exactly to the gold line, and its light will shine right through.'},
  bay:{name:'The Wall of Waves', flame:'blue', intro:'A wall of waves! Its weak spot is hiding at the answer. Estimate, then throw a light there.'},
  vault:{name:'The Wall of Runes', flame:'violet', intro:'A wall of runes! Set the stones so the sum makes its number. Think about what comes first!'}
};
export const HEART = 'The Heart of the Storm';

// ---------- What each player finds hard ----------
// `log` is [{misses, rounds}] for the four isles. The walls run from the isle with the fewest misses to the one with
// the most, and that last isle gets a second wall.
// A round of the vault has two doors, and a round of the other isles has five parts.
const PARTS = [5, 5, 5, 2];
export const trouble = (q, i) => Math.max(0, Number(q?.misses) || 0) / (Math.max(1, Number(q?.rounds) || 0) * PARTS[i]);
export function planWalls(log = []) {
  const order = KINDS.map((kind, i) => ({kind, i, t:trouble(log[i], i)})).sort((a, b) => a.t - b.t || a.i - b.i).map(q => q.kind);
  return [...order, order.at(-1)].map((kind, i) => ({kind, name:i === 4 ? HEART : WALLS[kind].name, intro:(i === 4 ? 'The last wall, and the thickest! ' : '')+WALLS[kind].intro}));
}

// ---------- One strike at a wall ----------
const pick = (r, list) => list[Math.floor(r() * list.length)];
export function makeStrike(r, kind, index, step, before = []) {
  if (kind === 'wind') {const from = before.at(-1)?.gate.target ?? Math.round((r() * 2 - 1) * STEPS[step].max * .8 / 10) * 10, gate = makeGate(r, FLIGHTS[step < 2 ? index % 2 : index % 3], index, from, step); return {kind, gate};}
  // The Grand Lock sometimes wants two ways to fill it, which is too long for a wall.
  if (kind === 'potion') {const canal = pick(r, step ? CANALS : [CANALS[0], CANALS[2], CANALS[3]]); return {kind, lock:makeLock(r, canal, pick(r, [0, 1, 3]), step)};}
  if (kind === 'bay') return {kind, shot:makeShot(r, pick(r, COVES.slice(0, step ? 5 : 3)), index, step, before.map(b => b.shot))};
  const c = Math.min(3, index + (step > 1 ? 1 : 0)), q = makeRoom(r, CHAMBERS[c], c, step); return {kind, door:q.doors[0], stones:q.stones};
}
// `given` is what the player chose: the gusts or flasks picked, where the light landed, or the stones' places in order.
export function strikes(s, given) {
  if (s.kind === 'wind') return given.length === s.gate.need && land(s.gate, given) === s.gate.target;
  if (s.kind === 'potion') return level(s.lock, given) === s.lock.target.v;
  if (s.kind === 'bay') return judge(s.shot, given) !== 'miss';
  return opens(s.door, given.map(p => s.stones.find(z => z.place === p).v));
}
export const solve = s => s.kind === 'wind' ? routes(s.gate)[0] : s.kind === 'potion' ? fills(s.lock)[0] : s.kind === 'bay' ? s.shot.guess : answer(s.door, s.stones);
export const tip = (s, seen = 0) => s.kind === 'wind' ? windTip(s.gate) : s.kind === 'potion' ? potionTip(s.lock).replace(/\bthe lock\b/gi, m => m[0] === 'T' ? 'The crystal' : 'the crystal') : s.kind === 'bay' ? bayTip(s.shot) : runeTip(s.door, s.stones, seen).replace('This door', 'This wall');
export function missed(s, given) {
  if (s.kind === 'wind') return bounced(s.gate, given).replace('The ring', 'The gap');
  if (s.kind === 'potion') return spilled(s.lock, given);
  if (s.kind === 'bay') return splashed(s.shot, given).replace('The pumpkin', 'The light');
  return wrong(s.door, given.map(p => s.stones.find(z => z.place === p).v)).replace('the door needs', 'the wall needs');
}
// The crystal isn't full yet, but every flask it needs has been used. This is not a miss.
export const short = (s, given) => under(s.lock, given).replace(/\bthe lock\b/gi, m => m[0] === 'T' ? 'The crystal' : 'the crystal');
export const patience = (speed, s, step) => s.kind === 'wind' ? windTime(speed, s.gate, step) : s.kind === 'potion' ? potionTime(speed, s.lock, step) : s.kind === 'bay' ? bayTime(speed, s.shot, step) : Math.round(runeTime(speed) * .45);
export const solved = (s, given) => write(fill(s.door, given.map(p => s.stones.find(z => z.place === p).v)))+' = '+say(s.door.target);
