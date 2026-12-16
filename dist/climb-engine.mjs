// Castle Climb rules. Leo beats any monster whose number is lower than his power, and its number is added to his.
// Swords add to his power and potions multiply it. Each tower ends with a boss that guards a caged lamb.
// Towers are built by playing a winning order forward, then shuffling the rooms, so every tower can be won.
// The boss is set just below the power that order reaches, so Leo needs (nearly) every room to beat it.
export const TOWERS = 5;
export const CASTLES = [
  {name:'Training Tower', skill:'Compare and add', start:[4,9], rooms:[2,3,3,4,5],
    items:[[],['add'],['add'],['add'],['add','add']], facts:false, boss:'ogre'},
  {name:'Sunset Spires', skill:'Add and double', start:[8,15], rooms:[3,4,5,5,6],
    items:[['add'],['double'],['add','double'],['add','double'],['add','double']], facts:false, boss:'skeleton'},
  {name:'Dragon Keep', skill:'Multiply and divide', start:[10,20], rooms:[4,5,5,6,7],
    items:[['add'],['double'],['add','double'],['add','double'],['add','triple']], facts:true, boss:'dragon'}
];
const RANKS = ['slime','bat','goblin','skeleton','ogre'];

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
function monsterFor(r, power, facts) {
  const lo = Math.max(1, Math.ceil(power * .35)), hi = power - 1;
  const fact = facts && r() < .85 ? factFor(r, lo, hi) : null;
  if (fact) return fact;
  const value = between(r, lo, hi);
  return {value, label:String(value)};
}

export function makeTower(castle, index, seed) {
  const cfg = CASTLES[castle], r = random(seed * 31 + castle * 7919 + index * 104729 + 17);
  const count = cfg.rooms[index], plan = Array(count - cfg.items[index].length).fill('monster');
  // Swords never come first and potions wait until Leo has won at least one fight.
  for (const kind of cfg.items[index]) plan.splice(between(r, Math.min(1, plan.length), plan.length), 0, kind);
  let power = between(r, ...cfg.start);
  const start = power, rooms = [];
  for (const kind of plan) {
    if (kind === 'monster') {
      const m = monsterFor(r, power, cfg.facts);
      rooms.push({kind:'monster', value:m.value, label:m.label});
      power += m.value;
    } else if (kind === 'add') {
      const value = Math.max(2, Math.round(power * (.2 + r() * .25)));
      rooms.push({kind:'item', op:'add', value, label:'+'+value, item:'sword'});
      power += value;
    } else {
      const value = kind === 'triple' ? 3 : 2;
      rooms.push({kind:'item', op:'times', value, label:'×'+value, item:'potion'});
      power *= value;
    }
  }
  // Bigger numbers get bigger monsters.
  const monsters = rooms.filter(room => room.kind === 'monster').sort((a, b) => a.value - b.value);
  monsters.forEach((room, i) => {room.monster = RANKS[Math.min(RANKS.length - 1, Math.floor(i * RANKS.length / Math.max(monsters.length, 2)) + (monsters.length < 3 ? 1 : 0))];});
  // Shuffle the rooms into the tower: one column up to three rooms, two columns above that, so rooms stay big enough to read.
  const cols = count > 3 ? 2 : 1, floors = Math.ceil(count / cols);
  const slots = [];
  for (let f = 0; f < floors; f++) for (let c = 0; c < cols; c++) slots.push({floor:f, col:c});
  for (let i = slots.length - 1; i > 0; i--) {const j = Math.floor(r() * (i + 1)); [slots[i], slots[j]] = [slots[j], slots[i]];}
  // With an odd number of rooms in two columns, the spare slot is a plain wall, never on the ground floor.
  if (slots.length > count) {
    const spare = slots.findIndex(s => s.floor > 0);
    slots.push(slots.splice(spare, 1)[0]);
  }
  rooms.forEach((room, i) => Object.assign(room, slots[i]));
  // Number rooms bottom to top, so their order (and keyboard order) gives nothing away.
  rooms.sort((a, b) => a.floor - b.floor || a.col - b.col);
  const slack = Math.max(1, Math.round(power * .04));
  const boss = power - between(r, 1, slack);
  rooms.push({kind:'boss', value:boss, label:String(boss), monster:cfg.boss, floor:floors, col:0});
  rooms.forEach((room, id) => {room.id = id;});
  return {castle, index, seed, start, rooms, cols, floors, spare:slots.length > count ? slots[count] : null, best:power};
}

// The outcome of Leo going into a room with the power he has now.
export function strike(power, room) {
  if (room.kind === 'item') return {win:true, power:room.op === 'add' ? power + room.value : power * room.value};
  return room.value < power ? {win:true, power:power + room.value} : {win:false, power};
}
export function mathText(before, room, after) {
  if (room.kind === 'item' && room.op === 'times') return before+' × '+room.value+' = '+after;
  return before+' + '+room.value+' = '+after;
}
export const NAMES = {slime:'slime', bat:'bat', goblin:'goblin', skeleton:'skeleton', ogre:'ogre', dragon:'dragon'};
export function roomName(room) {
  if (room.kind === 'item') return room.op === 'add' ? 'sword' : 'potion';
  return (room.kind === 'boss' ? 'boss ' : '')+NAMES[room.monster];
}
