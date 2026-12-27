// Royal Codebreaker: the puzzles. Picture codes (run-length), lantern numbers (binary), Roman scrolls (shift codes)
// and the spy's grid (even checks). Every puzzle is made fresh from a seeded random source and knows its own answer.
export const COLORS = {red:'#e84a5f', gold:'#ffd044', blue:'#59b0ff', green:'#5ccf6a', white:'#f4efe2', purple:'#b08cff', black:'#3a3150'};
export const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

// ---------- Picture codes ----------
// A row's code: how many squares of each colour, left to right. ['red','red','gold'] -> [[2,'red'],[1,'gold']].
export function runs(row) {
  const out = [];
  for (const c of row) {if (out.length && out.at(-1)[1] === c) out.at(-1)[0]++; else out.push([1, c]);}
  return out;
}
export const codeText = code => code.map(([n, c]) => n+' '+c).join(', ');
export const sameCode = (a, b) => a.length === b.length && a.every(([n, c], i) => b[i][0] === n && b[i][1] === c);
const PICTURES = {
  crown:{colors:{g:'gold', b:'blue', r:'red'}, rows:['bgbgbgb', 'bgggggb', 'bgrgrgb', 'bgggggb', 'bbbbbbb']},
  heart:{colors:{b:'blue', r:'red'}, rows:['brrbrrb', 'rrrrrrr', 'rrrrrrr', 'brrrrrb', 'bbrrrbb', 'bbbrbbb']},
  tower:{colors:{w:'white', b:'blue', k:'black'}, rows:['wbwbwbw', 'wwwwwww', 'wwwkwww', 'wwkkkww', 'wwkkkww']},
  tree:{colors:{b:'blue', g:'green', k:'black'}, rows:['bbbgbbb', 'bbgggbb', 'bgggggb', 'ggggggg', 'bbbkbbb']},
  sword:{colors:{b:'purple', w:'white', g:'gold'}, rows:['bbbwbbb', 'bbbwbbb', 'bbbwbbb', 'bgggggb', 'bbbgbbb', 'bbbgbbb']}
};
const picture = name => PICTURES[name].rows.map(r => [...r].map(ch => PICTURES[name].colors[ch]));
// A random banner: each row splits into a few blocks of colour.
function banner(rnd, w, h, colors, maxRuns) {
  return Array.from({length:h}, () => {
    const parts = rnd.int(1, maxRuns), cuts = rnd.shuffle(Array.from({length:w - 1}, (_, i) => i + 1)).slice(0, parts - 1).sort((a, b) => a - b);
    const row = [];
    let c = rnd.pick(colors);
    [0, ...cuts, w].forEach((cut, i, all) => {
      if (i === all.length - 1) return;
      if (i) c = rnd.pick(colors.filter(x => x !== c));
      for (let k = cut; k < all[i + 1]; k++) row.push(c);
    });
    return row;
  });
}
// Wrong codes that look right: one count off by one, or two colours swapped.
function nearMisses(rnd, code, colors, w) {
  const out = [];
  const key = c => codeText(c);
  const seen = new Set([key(code)]);
  const add = c => {if (c.reduce((s, [n]) => s + n, 0) > 0 && c.every(([n]) => n > 0) && !seen.has(key(c))) {seen.add(key(c)); out.push(c);}};
  for (let tries = 0; tries < 40 && out.length < 2; tries++) {
    const c = code.map(([n, col]) => [n, col]), i = rnd.int(0, c.length - 1), kind = rnd.int(0, 2);
    if (kind === 0 && c.length > 1) {const j = (i + 1) % c.length; c[i][0]++; c[j][0]--;}
    else if (kind === 1) c[i][1] = rnd.pick(colors.filter(x => x !== c[i][1] && (!c[i - 1] || c[i - 1][1] !== x) && (!c[i + 1] || c[i + 1][1] !== x)));
    else if (c.length > 1) {const j = (i + 1) % c.length; [c[i][1], c[j][1]] = [c[j][1], c[i][1]];}
    else {
      const other = rnd.pick(colors.filter(x => x !== c[0][1]));
      add(rnd() < .5 ? [[w - 1, c[0][1]], [1, other]] : [[1, other], [w - 1, c[0][1]]]);
      continue;
    }
    add(c);
  }
  return out;
}

// ---------- Lantern numbers ----------
export const lanternValues = n => Array.from({length:n}, (_, i) => 2 ** (n - 1 - i));
export const lanternsFor = (value, n) => lanternValues(n).map(v => (value & v) ? 1 : 0);
export const lanternSum = lit => lit.reduce((s, on, i) => s + (on ? 2 ** (lit.length - 1 - i) : 0), 0);

// ---------- Roman scrolls ----------
export const shift = (word, k) => [...word].map(ch => ABC.includes(ch) ? ABC[(ABC.indexOf(ch) + k + 26) % 26] : ch).join('');
const WORDS = {
  3:['LEO', 'OWL', 'KEY', 'MAP', 'SUN', 'HAT', 'CUP', 'FOX'],
  4:['PAGE', 'KING', 'GOLD', 'GATE', 'MOAT', 'FLAG', 'BELL', 'HERO', 'RUBY', 'HORN', 'BOAT', 'CAKE'],
  5:['CROWN', 'SWORD', 'TOWER', 'QUEEN', 'ROYAL', 'BRAVE', 'TALLY', 'ARMOR', 'TORCH', 'MAGIC', 'FEAST', 'JEWEL'],
  6:['CASTLE', 'KNIGHT', 'SHIELD', 'DRAGON', 'BANNER', 'TURRET', 'GOBLIN', 'PALACE']
};
const MESSAGES = ['DOT HAS A PLAN', 'OPEN THE GATE', 'RING THE BELL', 'FIND THE KEY', 'GUARD THE MOAT', 'RAISE THE FLAG', 'MEET THE OWL', 'LEO IS BRAVE'];

// ---------- The spy's grid ----------
// Data squares plus a check column and a check row, so every row and every column has an even number of gold squares.
export function withChecks(data) {
  const rows = data.map(r => [...r, r.reduce((s, v) => s + v, 0) % 2]);
  const last = rows[0].map((_, x) => rows.reduce((s, r) => s + r[x], 0) % 2);
  return [...rows, last];
}
export const oddRows = g => g.map((r, y) => r.reduce((s, v) => s + v, 0) % 2 ? y : -1).filter(y => y >= 0);
export const oddCols = g => g[0].map((_, x) => g.reduce((s, r) => s + r[x], 0) % 2 ? x : -1).filter(x => x >= 0);
const randomData = (rnd, n) => Array.from({length:n}, () => Array.from({length:n}, () => rnd() < .45 ? 1 : 0));

// ---------- Chapters ----------
const paint = (name, rows, colors, intro, extra = {}) => ({kind:'paint', name, rows, colors, codes:rows.map(runs), intro, ...extra});
export const CHAPTERS = [
  {name:'Picture Codes', skill:'Patterns', grades:'1–2', blurb:'Messengers send pictures as codes: how many squares of each colour, row by row. Paint from a code, or find the code for a banner.',
    make(rnd) {
      const two = rnd.shuffle(['red', 'gold', 'blue', 'green']).slice(0, 2), three = rnd.shuffle(['red', 'gold', 'blue', 'green', 'purple']).slice(0, 3);
      const pick = banner(rnd, 5, 3, three, 3), pics = rnd.shuffle(['crown', 'heart', 'tower', 'tree', 'sword']);
      const wrong = banner(rnd, 6, 4, three, 3), bad = rnd.int(0, 3);
      const fakes = nearMisses(rnd, runs(wrong[bad]), three, 6);
      if (!fakes.length) {const c = wrong[bad][0]; fakes.push([[5, c], [1, three.find(x => x !== c)]]);}
      return [
        paint('The First Banner', banner(rnd, 4, 3, two, 2), two, 'Each row’s code says how many squares of each colour, from left to right. Pick a colour, tap the squares, then press Hang it.'),
        paint('Three Colours', banner(rnd, 5, 4, three, 3), three, 'Three colours this time. Paint each row from left to right.'),
        {kind:'pick', name:'Write the Code', rows:pick, colors:three, options:pick.map(r => rnd.shuffle([runs(r), ...nearMisses(rnd, runs(r), three, 5)])),
          intro:'Now you’re the messenger! For each row, tap the code that matches the banner.'},
        paint('A Secret Picture', picture(pics[0]), [...new Set(picture(pics[0]).flat())], 'Paint the code to find the secret picture!', {picture:pics[0]}),
        {kind:'spot', name:'The Muddled Message', rows:wrong, colors:three, codes:wrong.map((r, y) => y === bad ? fakes[0] : runs(r)), bad,
          intro:'The messenger muddled one row’s code. Check each row and tap the one whose code doesn’t match.'}
      ];
    }},
  {name:'Lantern Numbers', skill:'Binary', grades:'2–4', blurb:'Castle lanterns send numbers across the valley. Each lantern is worth a number; add up the lit ones.',
    make(rnd) {
      const pickN = (lo, hi, k) => rnd.shuffle(Array.from({length:hi - lo + 1}, (_, i) => lo + i)).slice(0, k);
      const w3 = rnd.pick(WORDS[3]), w4 = rnd.pick(WORDS[4].filter(w => w.length === 4));
      return [
        {kind:'light', name:'Light the Lanterns', count:4, targets:pickN(3, 15, 3), help:true, intro:'Each lantern is worth the number under it. Light lanterns that add up to the number, then press Send.'},
        {kind:'read', name:'Read the Signal', count:4, targets:pickN(3, 15, 3), intro:'A tower is signalling! Add up the lit lanterns and type the number.'},
        {kind:'light', name:'Five Lanterns', count:5, targets:[rnd.int(16, 31), ...pickN(9, 15, 1), rnd.int(17, 30)], help:true, intro:'A fifth lantern worth 16! Start with the biggest lantern that fits.'},
        {kind:'spell-read', name:'A Word in Lights', count:5, word:w3, intro:'Each signal is a letter: A is 1, B is 2, all the way to Z is 26. Read each number, then tap its letter.'},
        {kind:'spell-send', name:'Send a Word', count:5, word:w4, intro:'Send the word letter by letter. Find each letter’s number, then light the lanterns.'}
      ];
    }},
  {name:'Roman Scrolls', skill:'Ciphers', grades:'3–5', blurb:'Roman spies hid messages by shifting every letter along the alphabet. Turn the code wheel to read and write them.',
    make(rnd) {
      const k1 = rnd.int(1, 3), k2 = rnd.int(4, 8), k3 = rnd.int(2, 6), k4 = rnd.int(3, 9), k5 = rnd.int(2, 10);
      const [a, b] = rnd.shuffle(WORDS[3]);
      return [
        {kind:'decode', name:'The First Scroll', shift:k1, word:rnd.pick(WORDS[4]), intro:'Every letter moved '+k1+' along the alphabet. Turn the wheel to '+k1+', then find each scroll letter on the inside and read the letter outside it.'},
        {kind:'decode', name:'A Bigger Shift', shift:k2, word:rnd.pick(WORDS[5]), intro:'This scroll used a shift of '+k2+'. Set the wheel, then decode each letter.'},
        {kind:'encode', name:'Write a Scroll', shift:k3, word:rnd.pick(WORDS[5]), intro:'Your turn to write in code! Shift each letter '+k3+' along: find it outside the wheel and write the letter inside it.'},
        {kind:'decode', name:'The Missing Key', shift:k4, word:rnd.pick(WORDS[6]), clue:[a, shift(a, k4)], hideShift:true,
          intro:'Nobody wrote down the shift! The clue shows a word and its code. Turn the wheel until they match, then decode the scroll.'},
        {kind:'decode', name:'The Secret Message', shift:k5, word:rnd.pick(MESSAGES), clue:[b, shift(b, k5)], hideShift:true,
          intro:'A whole message from the spies. Use the clue to find the shift, then decode every word.'}
      ];
    }},
  {name:'The Spy’s Grid', skill:'Error checks', grades:'4–5', blurb:'Spies send grids of gold and dark tiles, with check tiles that make every row and column hold an even number of gold.',
    make(rnd) {
      const flip = (n, edges) => {const g = withChecks(randomData(rnd, n)), y = rnd.int(0, edges ? n : n - 1), x = rnd.int(0, edges ? n : n - 1); g[y][x] ^= 1; return {grid:g, at:[x, y]};};
      return [
        {kind:'fill', name:'Make It Even', size:3, data:randomData(rnd, 3), counts:true, intro:'Tap the check tiles with dashed edges so every row and every column has an even number of gold tiles: 0, 2, 4…'},
        {kind:'find', name:'The Flipped Tile', size:4, ...flip(4, false), counts:true, intro:'The jester flipped one tile on the way! Find the row and the column that are odd, and tap the tile where they cross.'},
        {kind:'fill', name:'A Bigger Grid', size:4, data:randomData(rnd, 4), counts:false, intro:'No counters this time. Count the gold in each row and column, then set the check tiles.'},
        {kind:'find', name:'Without Counters', size:5, ...flip(5, false), counts:false, intro:'One tile is flipped. Count carefully: which row and which column are odd?'},
        {kind:'find', name:'Even the Checks', size:5, ...flip(5, true), counts:false, intro:'This time the flipped tile might even be a check tile. The odd row and odd column still cross at it.'}
      ];
    }}
];
