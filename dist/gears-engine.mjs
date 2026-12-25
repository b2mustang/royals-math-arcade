// The Gear Tower, a district of the Sleeping City: the math, with no drawing. Leo turns the crank gear, the gears pass
// their teeth along, and the lift climbs one floor for every full turn of its own gear. If 24 teeth go round 3 times,
// 72 teeth go by, so an 8-tooth gear turns 9 times.
export {coach, passed, bounced, landed} from './wind-engine.mjs';

export const RIDES = 5, STEPS = 6, TOP = 12;
export const LANDINGS = [
  {name:'The Lift Gear', kind:'lift', intro:'Leo’s gear passes its teeth to the lift’s gear. Which gear turns the right number of times?'},
  {name:'Round the Crank', kind:'turns', intro:'Both gears are bolted on. How many times should Leo turn the crank?'},
  {name:'The Middle Wheel', kind:'idle', intro:'A third wheel sits in the middle. Does it change anything? Watch the teeth go by.'},
  {name:'A Matching Pair', kind:'pair', intro:'Choose both gears this time: one for the crank and one for the lift.'},
  {name:'Two on One Axle', kind:'axle', intro:'The two middle gears share an axle, so they always turn together. Take it one step at a time.'}
];
export const SPEEDS = {calm:0, brisk:40, storm:22};
export function patience(speed, ride, step) {const base = SPEEDS[speed] || 0; return base && base * ({pair:1.3, axle:1.5}[ride.kind] || 1) * (step >= 3 ? 1.2 : 1);}

const int = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1)), pick = (r, list) => list[Math.floor(r() * list.length)];
function shuffle(r, list) {const out = [...list]; for (let i = out.length - 1; i > 0; i--) {const j = Math.floor(r() * (i + 1)); [out[i], out[j]] = [out[j], out[i]];} return out;}
// Teeth a gear can have, by step. Whole-number ratios come first, then 3 to 2 and 4 to 3, then half floors.
const TEETH = [[8, 9, 10, 12, 16, 18, 20, 24, 30], [8, 9, 10, 12, 15, 16, 18, 20, 24, 30], [8, 10, 12, 15, 16, 18, 20, 24, 30, 32, 36], [10, 12, 14, 15, 16, 18, 20, 21, 24, 28, 30, 32, 35, 36, 40], [12, 14, 15, 16, 18, 20, 21, 24, 25, 27, 28, 30, 32, 36, 40, 42, 45, 48], [8, 12, 14, 16, 18, 20, 24, 28, 30, 32, 36, 40, 48]];
export const BIGGEST = 48;
const whole = n => Math.abs(n - Math.round(n)) < 1e-9;
// Where the lift stops: one floor for each turn of the last gear.
export const floors = ({crank, axle, lift, turns}) => crank * turns / (axle ? axle[0] : lift) * (axle ? axle[1] / lift : 1);
const halves = n => whole(n * 2);
export function fraction(n) {
  if (whole(n)) return String(Math.round(n));
  const base = Math.floor(n + 1e-9), rest = n - base;
  for (const [t, u, g] of [[1, 2, '½'], [1, 3, '⅓'], [2, 3, '⅔'], [1, 4, '¼'], [3, 4, '¾']]) if (Math.abs(rest - t / u) < 1e-9) return (base || '')+g;
  return whole(n * 10) ? String(Math.round(n * 10) / 10) : 'about '+(Math.round(n * 10) / 10);
}
const plural = (n, word) => n+' '+word+(n === '1' || n === 1 ? '' : 's');

// A ride: the gears already bolted on, what is missing, and the tray. `slots` names the empty places in order.
export function makeRide(r, landing, step, before = []) {
  const list = TEETH[step], kind = landing.kind, half = step === 5;
  for (let tries = 0; tries < 20000; tries++) {
    const g = {crank:pick(r, list), middle:null, axle:null, lift:pick(r, list), turns:int(r, step ? 2 : 1, 6)};
    if (kind === 'idle') g.middle = pick(r, list.filter(n => n >= 10));
    if (kind === 'axle') {g.axle = [pick(r, list), pick(r, list)]; if (g.axle[0] === g.axle[1] || g.axle[1] === g.lift || g.axle[0] === g.crank) continue;}
    const goal = floors(g);
    if (goal < 1 || goal > TOP || g.crank === g.lift || goal === g.turns || (half ? !halves(goal) : !whole(goal))) continue;
    if (half && kind === 'axle' && !whole(g.crank * g.turns / g.axle[0] * 2)) continue;
    if (!half && kind === 'axle' && !whole(g.crank * g.turns / g.axle[0])) continue;
    const ratio = Math.max(g.crank / g.lift, g.lift / g.crank);
    if (step < 2 && kind !== 'axle' && !whole(ratio)) continue;
    if (step >= 2 && step < 5 && kind !== 'axle' && whole(ratio) && r() < .75) continue;
    if (kind === 'axle' && step < 2 && Math.max(goal, g.turns) > 8) continue;
    const slots = kind === 'turns' ? ['turns'] : kind === 'pair' ? ['crank', 'lift'] : kind === 'axle' ? [step < 3 || r() < .5 ? 'lift' : 'second'] : ['lift'];
    const ride = {...g, kind, goal, slots}, answer = slots.map(s => part(ride, s));
    if (before.some(b => b.goal === goal && b.turns === g.turns && b.crank === g.crank) || (tries < 400 && before.some(b => b.goal === goal))) continue;
    // Wrong choices: the ratio upside down, adding instead of multiplying, the crank's own gear, and near misses.
    let pool;
    if (kind === 'turns') pool = [goal, goal + g.turns, Math.round(goal * g.crank / g.lift), Math.abs(goal - g.turns), g.turns + 1, g.turns - 1, g.turns + 2, g.turns * 2].filter(n => n >= 1 && n <= TOP && whole(n));
    else {const a = answer.at(-1); pool = shuffle(r, [g.crank, ...list.filter(n => Math.abs(n - a) <= 12), ...list]); if (kind !== 'pair') pool = [Math.round(a * goal / g.turns), Math.round(a * g.turns / goal), ...pool].filter(n => list.includes(n));}
    const items = [...answer], size = kind === 'pair' ? 5 : 4;
    if (new Set(items).size !== items.length) continue;
    for (const n of pool) {
      if (items.length === size) break;
      if (items.includes(n)) continue;
      const test = [...items, n];
      if (ways({...ride, items:test}).length > (kind === 'pair' ? 2 : 1)) continue;
      items.push(n);
    }
    if (items.length < size) continue;
    return {...ride, items:kind === 'turns' ? items.sort((a, b) => a - b) : items.sort((a, b) => a - b)};
  }
  throw new Error('No ride fits');
}
const part = (g, slot) => slot === 'second' ? g.axle[1] : g[slot];
// The train with these choices in its empty places.
export function build(ride, values) {
  const g = {crank:ride.crank, middle:ride.middle, axle:ride.axle && [...ride.axle], lift:ride.lift, turns:ride.turns};
  ride.slots.forEach((s, i) => {if (s === 'second') g.axle[1] = values[i]; else g[s] = values[i];});
  return g;
}
export const stops = (ride, values) => floors(build(ride, values));
export const works = (ride, values) => values.length === ride.slots.length && Math.abs(stops(ride, values) - ride.goal) < 1e-9;
// Every way to fill the empty places from the tray. Each gear can only be used once. A pair may have a second way, such
// as 8 and 16 as well as 12 and 24, and either one is right.
export function ways(ride) {
  const out = [], n = ride.items.length;
  if (ride.slots.length === 1) for (let i = 0; i < n; i++) {if (works(ride, [ride.items[i]])) out.push([i]);}
  else for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j && works(ride, [ride.items[i], ride.items[j]])) out.push([i, j]);
  return out;
}

// ---------- Words ----------
const turnsWord = n => plural(fraction(n), 'time');
export function ask(ride) {
  const goal = 'floor <b>'+fraction(ride.goal)+'</b>';
  if (ride.kind === 'turns') return 'The lamb wants '+goal+'. How many times should Leo turn the <b>'+ride.crank+'-tooth</b> gear?';
  if (ride.kind === 'pair') return 'Leo will turn the crank <b>'+plural(ride.turns, 'time')+'</b>. Which two gears take the lamb to '+goal+'?';
  return 'Leo turns the <b>'+ride.crank+'-tooth</b> gear <b>'+plural(ride.turns, 'time')+'</b>. Which gear takes the lamb to '+goal+'?';
}
// What happened, one gear at a time.
export function story(ride, values) {
  const g = build(ride, values), end = floors(g), passed = g.crank * g.turns;
  if (g.axle) {const mid = passed / g.axle[0]; return passed+' teeth turn the '+g.axle[0]+'-tooth gear '+turnsWord(mid)+'. Its partner turns with it, so '+(whole(mid * g.axle[1]) ? Math.round(mid * g.axle[1]) : fraction(mid)+' × '+g.axle[1])+' teeth turn the lift gear '+turnsWord(end)+'.';}
  return g.crank+' teeth × '+plural(g.turns, 'turn')+' = '+passed+' teeth, and '+passed+' ÷ '+g.lift+' = '+fraction(end)+'.';
}
export function wrong(ride, values) {
  const end = stops(ride, values);
  return story(ride, values)+' That’s '+(end > ride.goal ? 'past' : 'short of')+' floor '+fraction(ride.goal)+'.';
}
export function tip(ride) {
  const {crank, turns, lift, axle, goal, middle} = ride, passed = crank * turns, need = fraction(goal);
  if (ride.kind === 'turns') return 'To reach floor '+need+', the lift gear needs '+need+' × '+lift+' = '+Math.round(goal * lift)+' teeth to go by. Each turn of the crank gives '+crank+'.';
  if (ride.kind === 'pair') return 'The lift gear has to turn '+turnsWord(goal)+' while the crank turns '+plural(turns, 'time')+'. '+(goal > turns ? 'Faster means fewer teeth, so the lift gear is the smaller one.' : 'Slower means more teeth, so the lift gear is the bigger one.');
  if (ride.kind === 'axle') {const mid = passed / axle[0]; return 'The first '+passed+' teeth turn the axle '+turnsWord(mid)+'. '+(ride.slots[0] === 'lift' ? 'Then '+Math.round(mid * axle[1])+' teeth go by, and the lift gear must turn '+turnsWord(goal)+'.' : 'The lift needs '+Math.round(goal * lift)+' teeth to go by in those turns.');}
  return (middle ? 'The middle wheel passes on every tooth it gets, so it changes nothing. ' : '')+crank+' × '+turns+' = '+passed+' teeth go by. How many teeth does a gear need to go round '+turnsWord(goal)+'?';
}
export const label = (ride, v) => ride.kind === 'turns' ? plural(v, 'turn') : v+' teeth';
