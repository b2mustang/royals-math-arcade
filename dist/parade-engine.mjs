// The Royal Parade: algorithms for sorting and searching, played with knights and chests.
// Line Up: sort by swapping neighbours (fewest swaps = the number of pairs out of order).
// Hidden Heights: sort when heights are hidden, by comparing neighbours (fewest peeks).
// Find the Crown: find a number in chests that go up in order (halving: fewest peeks).
// Two Lines Meet: merge sorted lines by always taking the shortest front knight.

// How many pairs are out of order. Each swap of neighbours fixes exactly one, so this is the fewest swaps.
export function inversions(a) {
  let n = 0;
  for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (a[i] > a[j]) n++;
  return n;
}
export const isSorted = a => a.every((v, i) => !i || a[i - 1] <= v);
// The swaps a bubble sort makes, as gap numbers (gap k is between places k and k+1).
export function bubbleSwaps(a) {
  a = a.slice();
  const out = [];
  for (let end = a.length - 1; end > 0; end--) for (let k = 0; k < end; k++) if (a[k] > a[k + 1]) {[a[k], a[k + 1]] = [a[k + 1], a[k]]; out.push(k);}
  return out;
}
// Peeks used by insertion sort with neighbour compare-and-swap: the crown number for Hidden Heights.
export function insertionPeeks(a) {
  a = a.slice();
  let peeks = 0;
  for (let i = 1; i < a.length; i++) for (let j = i; j > 0; j--) {
    peeks++;
    if (a[j - 1] > a[j]) [a[j - 1], a[j]] = [a[j], a[j - 1]]; else break;
  }
  return peeks;
}
// What we know from peeks: shorter[x] is the set of knights known to be shorter than knight x.
// Learning "x is shorter than y" also teaches everything that follows from it.
export function learn(shorter, x, y) {
  const below = new Set([x, ...shorter[x]]), above = Object.keys(shorter).map(Number).filter(k => k === y || shorter[k].has(y));
  above.forEach(b => below.forEach(a => {if (a !== b) shorter[b].add(a);}));
}
export const knows = (shorter, x, y) => shorter[y].has(x);

// The fewest peeks that always find a chest by halving: 1 → 1, 3 → 2, 7 → 3, 15 → 4, 31 → 5.
export const searchPar = n => Math.ceil(Math.log2(n + 1));
// Which chests could still hold the target, from the chests opened so far: [lo, hi] (empty when lo > hi).
export function stillPossible(values, opened, target) {
  let lo = 0, hi = values.length - 1;
  for (const i of opened) {
    if (values[i] === target) return [i, i];
    if (values[i] < target) lo = Math.max(lo, i + 1); else hi = Math.min(hi, i - 1);
  }
  return [lo, hi];
}

// Merging: the line whose front knight is shortest (the first such line if two tie).
export function nextLine(lines) {
  let best = -1;
  lines.forEach((l, i) => {if (l.length && (best < 0 || l[0] < lines[best][0])) best = i;});
  return best;
}
// How often a merge switches lines: more switches make a better puzzle.
export function switches(lines) {
  lines = lines.map(l => l.slice());
  let last = -1, n = 0;
  for (let i = nextLine(lines); i >= 0; i = nextLine(lines)) {if (last >= 0 && i !== last) n++; last = i; lines[i].shift();}
  return n;
}

// ---------- Making puzzles ----------
const distinct = (rnd, n, lo, hi) => rnd.shuffle(Array.from({length:hi - lo + 1}, (_, i) => lo + i)).slice(0, n);
function lineUp(rnd, name, intro, n, lo, hi, kind = 'swap') {
  for (let t = 0; t < 400; t++) {
    const heights = distinct(rnd, n, 1, 9), inv = inversions(heights);
    if (inv >= lo && inv <= hi) return kind === 'swap'
      ? {kind, name, intro, heights, par:inv}
      : {kind, name, intro, heights, par:insertionPeeks(heights)};
  }
  throw new Error('No line for '+name);
}
function chests(rnd, name, intro, n, present) {
  const values = [];
  let v = rnd.int(2, 9);
  for (let i = 0; i < n; i++) {values.push(v); v += rnd.int(2, 7);}
  let target;
  if (present) target = values[rnd.int(0, n - 1)];
  else {
    // A number that falls between two chests, or just past either end.
    const gaps = [];
    values.forEach((x, i) => {if (i && x - values[i - 1] > 1) gaps.push(values[i - 1] + 1);});
    target = rnd.int(0, 4) ? rnd.pick(gaps) : rnd.pick([Math.max(1, values[0] - 1), values.at(-1) + 1]);
    if (values.includes(target)) target = values.at(-1) + 1;
  }
  return {kind:'find', name, intro, values, target, present:values.includes(target), par:searchPar(n), absentButton:!present || name === 'Twenty Chests'};
}
function merge(rnd, name, intro, sizes) {
  const total = sizes.reduce((a, b) => a + b, 0);
  for (let t = 0; t < 400; t++) {
    const pool = distinct(rnd, total, 1, total <= 9 ? 12 : 24);
    let k = 0;
    const lines = sizes.map(s => pool.slice(k, k += s).sort((a, b) => a - b));
    if (switches(lines) >= Math.min(total - 2, sizes.length === 2 ? 3 : 4)) return {kind:'merge', name, intro, lines};
  }
  throw new Error('No merge for '+name);
}
export const CHAPTERS = [
  {name:'Line Up', skill:'Sorting', grades:'3–4', blurb:'Sort the knights from shortest to tallest by swapping neighbours. The crown goes to the fewest swaps.',
    make(rnd) {
      return [
        lineUp(rnd, 'Shortest First', 'Tap ⇄ between two knights to swap them. Line them up from shortest to tallest.', 4, 2, 4),
        lineUp(rnd, 'Five Knights', 'Only swap when the left knight is taller. Every good swap fixes one pair.', 5, 4, 6),
        lineUp(rnd, 'Almost Ready', 'This line is nearly sorted. Find the pairs out of order, and leave the rest alone.', 6, 2, 3),
        (heights => ({kind:'swap', name:'Back to Front', intro:'The line is backwards! How many swaps will it take?', heights, par:inversions(heights)}))(distinct(rnd, 5, 1, 9).sort((a, b) => b - a)),
        lineUp(rnd, 'The Grand Parade', 'Seven knights for the grand parade. Count the pairs out of order to know your crown number.', 7, 9, 13)
      ];
    }},
  {name:'Hidden Heights', skill:'Comparing', grades:'4–5', blurb:'The knights hide behind banners. Peek at two neighbours to see who is taller; if the left one is, they swap. Sort with the fewest peeks.',
    make(rnd) {
      return [
        lineUp(rnd, 'Behind the Banners', 'Tap ? between two banners to peek. The taller knight goes right. When every pair is checked, the parade can start.', 4, 2, 4, 'hidden'),
        lineUp(rnd, 'Five Banners', 'Work from the left: sort the first two, then slide each new knight into place.', 5, 3, 6, 'hidden'),
        lineUp(rnd, 'Already Sorted?', 'This line might already be in order. How many peeks does it take to be sure?', 5, 0, 1, 'hidden'),
        lineUp(rnd, 'Six Banners', 'Remember what you have learned: if A is shorter than B, and B is shorter than C, then A is shorter than C.', 6, 5, 9, 'hidden'),
        lineUp(rnd, 'Banners at Dusk', 'The last line of the chapter. Plan your peeks!', 6, 8, 11, 'hidden')
      ];
    }},
  {name:'Find the Crown', skill:'Searching', grades:'4–6', blurb:'The chests hold numbers that go up from left to right. Find the right one in the fewest peeks by opening the middle chest each time.',
    make(rnd) {
      return [
        chests(rnd, 'Seven Chests', 'Tap a chest to open it. Numbers go up from left to right, so each peek tells you which side to look on.', 7, true),
        chests(rnd, 'Ten Chests', 'Open the middle chest of the ones that are left. Half of them fade away each time.', 10, true),
        chests(rnd, 'Fifteen Chests', 'Fifteen chests, and only four peeks for the crown.', 15, true),
        chests(rnd, 'Not Here?', 'This number might not be in any chest. Find it, or prove it isn’t there and press Not in any chest.', 15, false),
        chests(rnd, 'Twenty Chests', 'Twenty chests. The number may or may not be here.', 20, rnd.int(0, 1) === 1)
      ];
    }},
  {name:'Two Lines Meet', skill:'Merging', grades:'5–6', blurb:'Two sorted lines join into one parade. Always send the shorter of the front knights, and the parade stays sorted.',
    make(rnd) {
      return [
        merge(rnd, 'Two Short Lines', 'Each line is already sorted. Tap the front knight that should march next.', [3, 3]),
        merge(rnd, 'Four and Four', 'Only the two front knights matter. Send the shorter one.', [4, 4]),
        merge(rnd, 'Uneven Lines', 'When one line runs out, the rest of the other line marches on.', [5, 2]),
        merge(rnd, 'Three Lines', 'Three lines now: compare all three fronts.', [3, 3, 3]),
        merge(rnd, 'The Royal Merge', 'The grand finale: eleven knights, three lines, one perfect parade.', [4, 4, 3])
      ];
    }}
];
