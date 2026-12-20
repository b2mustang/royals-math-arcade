// Royal Orders: the rules. A room is a castle floor 8 squares wide and 6 deep. A program is a row of order cards, with
// Repeat blocks, If blocks and a spell, and the runner turns it into Leo's moves: one frame for every card it plays.
export const COLS = 8, ROWS = 6, MAX_ACTS = 150, MAX_FRAMES = 420;
// Facing: 0 right, 1 down, 2 left, 3 up. Turning right adds one.
export const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const FACING = {'>':0, 'v':1, '<':2, '^':3};
// Map letters for monsters: the drawing to use and how many sword swings send it running.
export const MONSTERS = {g:['goblin', 1], s:['slime', 1], b:['bat', 1], k:['skeleton', 1], w:['wolf', 1], f:['frog', 1], m:['mole', 1], p:['spider', 1],
  Y:['yeti', 2], G:['golem', 2], O:['ogre', 3]};
export const ORDERS = ['step', 'left', 'right', 'jump', 'swing', 'open'];
export const CONDS = ['monster', 'pit', 'wall', 'door'];

// Map rows use # wall, . floor, o pit, D door, C the lamb's cage, > v < ^ Leo's start and facing, and monster letters.
export function parseMap(rows) {
  const tiles = [], monsters = [];
  let start = null, goal = null;
  rows.forEach((row, y) => {
    tiles.push([...row].map((ch, x) => {
      if (ch in FACING) {start = {x, y, dir:FACING[ch]}; return '.';}
      if (ch === 'C') {goal = {x, y}; return 'C';}
      if (MONSTERS[ch]) {const [kind, hp] = MONSTERS[ch]; monsters.push({id:monsters.length, x, y, kind, hp}); return '.';}
      return ch;
    }));
  });
  return {w:rows[0].length, h:rows.length, tiles, start, goal, monsters};
}
export function freshState(lay) {return {x:lay.start.x, y:lay.start.y, dir:lay.start.dir, hp:lay.monsters.map(m => m.hp), open:[], free:false};}
export const snap = s => ({x:s.x, y:s.y, dir:s.dir, hp:s.hp.slice(), open:s.open.slice(), free:s.free});
export function tileAt(lay, s, x, y) {
  if (x < 0 || y < 0 || x >= lay.w || y >= lay.h) return {kind:'wall', x, y};
  const t = lay.tiles[y][x];
  if (t === '#') return {kind:'wall', x, y};
  if (t === 'o') return {kind:'pit', x, y};
  if (t === 'D' && !s.open.includes(x+','+y)) return {kind:'door', x, y};
  const m = lay.monsters.findIndex((m, i) => m.x === x && m.y === y && s.hp[i] > 0);
  if (m >= 0) return {kind:'monster', monster:m, x, y};
  return {kind:t === 'C' ? 'cage' : 'floor', x, y};
}
export function ahead(lay, s, k = 1) {const [dx, dy] = DIRS[s.dir]; return tileAt(lay, s, s.x + dx * k, s.y + dy * k);}
export const sense = (lay, s, cond) => ahead(lay, s).kind === cond;
const walkable = t => t.kind === 'floor' || t.kind === 'cage';

// One order. It changes the state and says what happened, or why Leo could not do it.
export function act(lay, s, order) {
  if (order === 'left') {s.dir = (s.dir + 3) % 4; return {};}
  if (order === 'right') {s.dir = (s.dir + 1) % 4; return {};}
  const [dx, dy] = DIRS[s.dir], t = ahead(lay, s);
  if (order === 'step') {
    if (!walkable(t)) return {fail:t.kind, monster:t.monster, at:[t.x, t.y]};
    s.x += dx; s.y += dy; s.free = t.kind === 'cage';
    return {moved:1};
  }
  if (order === 'jump') {
    if (t.kind !== 'pit') return {fail:'nojump', what:t.kind, monster:t.monster, at:[t.x, t.y]};
    const land = ahead(lay, s, 2);
    if (!walkable(land)) return {fail:'land', what:land.kind, monster:land.monster, at:[land.x, land.y]};
    s.x += dx * 2; s.y += dy * 2; s.free = land.kind === 'cage';
    return {moved:2};
  }
  if (order === 'swing') {
    if (t.kind !== 'monster') return {fail:'air', what:t.kind, at:[t.x, t.y]};
    s.hp[t.monster]--;
    return {hit:t.monster, left:s.hp[t.monster]};
  }
  if (order === 'open') {
    if (t.kind !== 'door') return {fail:'nodoor', what:t.kind, monster:t.monster, at:[t.x, t.y]};
    s.open.push(t.x+','+t.y);
    return {opened:[t.x, t.y]};
  }
  return {};
}

// Runs a program to the end. Frames: 'act' for an order, 'loop' as a Repeat starts a turn, 'check' for an If, 'cast' for
// a spell. Each frame carries the stack of cards that led to it, so the board and the cards can light up together.
export function run(lay, main, spell = []) {
  const s = freshState(lay), frames = [];
  let acts = 0, end = null;
  const push = f => {frames.push(f); if (frames.length >= MAX_FRAMES && !end) end = {why:'tired', frame:frames.length - 1};};
  const body = (list, stack, inSpell) => {for (const node of list) {if (end) return; exec(node, stack, inSpell);}};
  function exec(node, stack, inSpell) {
    const here = [...stack, {id:node.id}];
    if (node.t === 'repeat') {
      for (let i = 0; (!node.n || i < node.n) && !end; i++) {
        here[here.length - 1] = {id:node.id, i:i + 1, n:node.n};
        push({type:'loop', stack:here.slice(), state:snap(s)});
        body(node.body, here.slice(), inSpell);
      }
      return;
    }
    if (node.t === 'cast') {
      if (inSpell) return;
      push({type:'cast', stack:here, state:snap(s)});
      body(spell, here, true);
      return;
    }
    if (node.t === 'if') {
      const yes = sense(lay, s, node.cond);
      push({type:'check', stack:here, yes, state:snap(s)});
      body(yes ? node.then : node.else, here, inSpell);
      return;
    }
    const before = snap(s), r = act(lay, s, node.t);
    acts++;
    push({type:'act', order:node.t, stack:here, before, state:snap(s), ...r});
    if (r.fail) end = {why:r.fail, frame:frames.length - 1, ...r};
    else if (s.free) end = {win:true, frame:frames.length - 1};
    else if (acts >= MAX_ACTS) end = {why:'tired', frame:frames.length - 1};
  }
  body(main, [], false);
  if (!end) end = {why:'short', frame:frames.length - 1};
  return {frames, end, state:s};
}
// Cards in a program: every card counts once, and so does every card inside a block.
export function count(list = []) {
  return list.reduce((n, node) => n + 1 + (node.body ? count(node.body) : 0) + (node.then ? count(node.then) + count(node.else) : 0), 0);
}
export function walk(list, fn, parent = null) {
  for (const node of list) {
    fn(node, parent);
    if (node.body) walk(node.body, fn, node);
    if (node.then) {walk(node.then, fn, node); walk(node.else, fn, node);}
  }
}

// A short way to write programs: S step, L left, R right, J jump, A swing, O open, C cast the spell; 3[...] repeats
// three times, *[...] repeats until the lamb is free, ?m[...|...] is If (m monster, p pit, w wall, d door) with Otherwise.
const LETTER = {S:'step', L:'left', R:'right', J:'jump', A:'swing', O:'open', C:'cast'};
const COND = {m:'monster', p:'pit', w:'wall', d:'door'};
export function parse(text, ids = {n:0}) {
  let i = 0;
  const list = close => {
    const out = [];
    while (i < text.length) {
      const ch = text[i];
      if (ch === ' ') {i++; continue;}
      if (close.includes(ch)) return out;
      if (LETTER[ch]) {out.push({id:++ids.n, t:LETTER[ch]}); i++; continue;}
      if (/[2-9*]/.test(ch) && text[i + 1] === '[') {
        const node = {id:++ids.n, t:'repeat', n:ch === '*' ? 0 : +ch};
        i += 2; node.body = list(']'); i++;
        out.push(node); continue;
      }
      if (ch === '?' && COND[text[i + 1]] && text[i + 2] === '[') {
        const node = {id:++ids.n, t:'if', cond:COND[text[i + 1]]};
        i += 3; node.then = list('|]');
        if (text[i] === '|') {i++; node.else = list(']');} else node.else = [];
        i++; out.push(node); continue;
      }
      throw new Error('Bad program at '+i+': '+text);
    }
    return out;
  };
  return list('');
}
export function write(list = []) {
  const back = Object.fromEntries(Object.entries(LETTER).map(([k, v]) => [v, k])), cond = Object.fromEntries(Object.entries(COND).map(([k, v]) => [v, k]));
  return list.map(n => n.t === 'repeat' ? (n.n || '*')+'['+write(n.body)+']' : n.t === 'if' ? '?'+cond[n.cond]+'['+write(n.then)+(n.else.length ? '|'+write(n.else) : '')+']' : back[n.t]).join('');
}

// A room passes when its program frees the lamb in every version of the hall.
export function solves(room, main, spell = []) {return room.lays.every(lay => run(lay, main, spell).end.win);}

// Program tokens, for counting changes: every card, every block's start and end, and the line between do and otherwise.
export function tokens(list = []) {
  const back = Object.fromEntries(Object.entries(LETTER).map(([k, v]) => [v, k])), cond = Object.fromEntries(Object.entries(COND).map(([k, v]) => [v, k]));
  return list.flatMap(n => n.t === 'repeat' ? [(n.n || '*')+'[', ...tokens(n.body), ']'] : n.t === 'if' ? ['?'+cond[n.cond]+'[', ...tokens(n.then), '|', ...tokens(n.else), ']'] : [back[n.t]]);
}
// How many changes turn one row of tokens into another: a card added, taken away or swapped for another counts as one.
export function changes(a, b) {
  let row = Array.from({length:b.length + 1}, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

export const makeRoom = r => ({spellSlots:0, forever:false, conds:[], ...r, lays:(r.maps || [r.map]).map(parseMap)});
const room = makeRoom;
export const CHAPTERS = [
  {name:'First Orders', skill:'Sequences', grades:'1–2', blurb:'Line up Step, Turn, Jump, Swing and Open cards, press Run, and Leo follows them in order.',
    rooms:[
      room({name:'The Long Hall', cards:['step'], slots:8, par:5, show:'SSSSS',
        intro:'Tap Step to add a card. Leo needs five steps to reach the lamb. Then press Run.',
        map:['########', '########', '#>....C#', '########', '########', '########']}),
      room({name:'Round the Corner', cards:['step', 'left', 'right'], slots:12, par:10, show:'SSSRSSSLSS',
        intro:'Turn cards spin Leo where he stands. Watch his gold arrow: that is the way he will step.',
        map:['########', '#>...###', '####.###', '####.###', '####..C#', '########']}),
      room({name:'The Pit', cards:['step', 'left', 'right', 'jump'], slots:10, par:8, show:'SJSRSJLS',
        intro:'Jump hops over one pit. Leo must be right at the edge, facing the pit.',
        map:['########', '#>.o..##', '#####.##', '#####o##', '#####.C#', '########']}),
      room({name:'The Goblin Guard', cards:['step', 'left', 'right', 'swing'], slots:12, par:10, show:'SSRSASSLSS',
        intro:'A goblin blocks the hall. Swing your sword when it is right in front of Leo, then step on.',
        map:['########', '#>..####', '###.####', '###g####', '###..C##', '########']}),
      room({name:'The Gatehouse', cards:['step', 'left', 'right', 'jump', 'swing', 'open'], slots:16, par:14, show:'SOSSJRSSRSASSS',
        intro:'Open unlocks a door in front of Leo. Use every card you know to reach the lamb.',
        map:['########', '#>.D.o.#', '######.#', '##C.g..#', '########', '########']})
    ]},
  {name:'Again and Again', skill:'Loops', grades:'2–4', blurb:'Repeat plays the cards inside it over and over, so one block does the work of many cards.',
    rooms:[
      room({name:'The Longest Hall', cards:['step', 'repeat'], slots:3, par:2, show:'7[S]',
        intro:'Only 3 cards fit! Put Repeat down, put Step inside it, then set the number to 7.',
        map:['########', '########', '>......C', '########', '########', '########']}),
      room({name:'The Staircase', cards:['step', 'left', 'right', 'repeat'], slots:6, par:5, show:'6[SRSL]',
        intro:'Every stair is the same four moves. Put them inside one Repeat.',
        map:['>.######', '#..#####', '##..####', '###..###', '####..##', '#####.C#']}),
      room({name:'The Ogre', cards:['step', 'swing', 'repeat'], slots:7, par:6, show:'SS3[A]5[S]',
        intro:'An ogre takes three swings to scare away. You can use more than one Repeat.',
        map:['########', '########', '>..O...C', '########', '########', '########']}),
      room({name:'Around the Tower', cards:['step', 'left', 'right', 'repeat'], slots:6, par:4, show:'3[3[S]R]',
        intro:'Walk around the tower. For a crown, try putting a Repeat inside a Repeat.',
        map:['########', '##>...##', '#####.##', '#####.##', '##C...##', '########']}),
      room({name:'The Goblin Stair', cards:['step', 'left', 'right', 'swing', 'repeat'], slots:7, par:6, show:'5[ASLSR]',
        intro:'A monster guards every stair. Find the moves that repeat.',
        map:['#####C##', '####.w##', '###.k###', '##.b####', '#.s#####', '>g######']})
    ]},
  {name:'The Spellbook', skill:'Functions', grades:'3–5', blurb:'Write a spell once, then cast it whenever Leo needs those moves again.',
    rooms:[
      room({name:'The Stair Spell', cards:['step', 'left', 'right', 'jump', 'cast'], slots:3, spellSlots:4, par:7, show:{main:'CCC', spell:'JRSL'},
        intro:'Write the moves for one stair in the Spell row. Then Cast the spell once for every stair.',
        map:['########', '>o.#####', '##.o.###', '####.o.#', '######C#', '########']}),
      room({name:'Ogre Alley', cards:['step', 'left', 'right', 'swing', 'cast'], slots:7, spellSlots:5, par:11, show:{main:'CRCLCS', spell:'AAASS'},
        intro:'Three ogres, and every fight is the same. Put the fight in the spell, and the turns between casts.',
        map:['########', '#>O.####', '###O####', '###.O.C#', '########', '########']}),
      room({name:'The Pit Horseshoe', cards:['step', 'left', 'right', 'jump', 'cast'], slots:6, spellSlots:4, par:10, show:{main:'CCSCSS', spell:'SJSR'},
        intro:'A spell works whichever way Leo faces. Cast it, and the same moves carry him round the bend.',
        map:['##>.o..#', '######.#', '#C####o#', '#.####.#', '#..o...#', '########']}),
      room({name:'The Turning Stair', cards:['step', 'left', 'right', 'swing', 'cast'], slots:6, spellSlots:5, par:11, show:{main:'CCCRCC', spell:'ASRSL'},
        intro:'The stair turns halfway down, but each stair is still the same spell. Turn Leo between casts.',
        map:['##>g####', '###.s###', '####.b##', '#####.##', '####.k##', '###Cw###']}),
      room({name:'The Ogre Gauntlet', cards:['step', 'left', 'right', 'swing', 'repeat', 'cast'], slots:8, spellSlots:5, par:12, show:{main:'CLSCRCS', spell:'S3[A]SS'},
        intro:'Every ogre fight is the same: step, swing three times, step twice. Put a Repeat inside your spell.',
        map:['###..O.C', '###O####', '###.####', '###.####', '>.O.####', '########']})
    ]},
  {name:'The Watchful Knight', skill:'Conditions', grades:'4–5', blurb:'Use If so Leo decides what to do, in halls that change every time.',
    rooms:[
      room({name:'Guard Duty', cards:['step', 'swing', 'repeat', 'if'], conds:['monster'], forever:true, slots:5, par:4, show:'*[?m[A|S]]',
        intro:'The monster moves in every hall! Use If: if a monster is ahead, swing, otherwise step.',
        maps:[['########', '########', '>..g...C', '########', '########', '########'],
          ['########', '########', '>....k.C', '########', '########', '########'],
          ['########', '########', '>.Y....C', '########', '########', '########']]}),
      room({name:'Pit Patrol', cards:['step', 'jump', 'repeat', 'if'], conds:['monster', 'pit'], forever:true, slots:5, par:4, show:'*[?p[J|S]]',
        intro:'The pits are in different places in each hall. One If can handle them all.',
        maps:[['########', '########', '>..o...C', '########', '########', '########'],
          ['########', '########', '>.o..o.C', '########', '########', '########'],
          ['########', '########', '>...o.oC', '########', '########', '########']]}),
      room({name:'Monsters and Pits', cards:['step', 'jump', 'swing', 'repeat', 'if'], conds:['monster', 'pit'], forever:true, slots:7, par:6, show:'*[?m[A|?p[J|S]]]',
        intro:'Monsters and pits! Put an If inside the Otherwise of another If.',
        maps:[['########', '########', '>.g.o..C', '########', '########', '########'],
          ['########', '########', '>.o.k.oC', '########', '########', '########'],
          ['########', '########', '>..O.o.C', '########', '########', '########']]}),
      room({name:'The Winding Hall', cards:['step', 'left', 'right', 'repeat', 'if'], conds:['monster', 'pit', 'wall'], forever:true, slots:5, par:4, show:'*[?w[R|S]]',
        intro:'Every corner turns right. If a wall is ahead, turn; otherwise, step.',
        maps:[['>......#', '######.#', '.....#.#', '.###C#.#', '.#####.#', '.......#'],
          ['........', '.######.', '.#....#.', '.#.##C#.', '.#.####.', '^#......']]}),
      room({name:'The Great Hall', cards:['step', 'left', 'right', 'jump', 'swing', 'repeat', 'if'], conds:['monster', 'pit', 'wall'], forever:true, slots:9, par:8,
        show:'*[?m[A|?p[J|?w[R|S]]]]',
        intro:'Everything at once! Check for a monster, then a pit, then a wall. If none, step.',
        maps:[['>.g.o..#', '######.#', '..o..#o#', 's###C#.#', '.#####.#', '...O...#'],
          ['...o....', '.######.', 'b#....#g', '.#Y##C#.', '.#.####.', '^#..o...']]})
    ]}
];
