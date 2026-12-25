// Counts the misses on each of the four isles, so the Storm Dragon knows what to practice. Kept in this browser only.
const KEY = 'kh-royals-cloud-isles-misses-v1', ISLES = 4;
export function readLog() {
  try {const saved = JSON.parse(localStorage.getItem(KEY)); return Array.from({length:ISLES}, (_, i) => ({misses:Math.max(0, Number(saved?.[i]?.misses) || 0), rounds:Math.max(0, Number(saved?.[i]?.rounds) || 0)}));}
  catch {return Array.from({length:ISLES}, () => ({misses:0, rounds:0}));}
}
function add(i, what) {
  const log = readLog(); if (!log[i]) return; log[i][what]++;
  // Old misses fade, so this follows how things are going now.
  if (log[i].rounds > 24) {log[i].rounds /= 2; log[i].misses /= 2;}
  try {localStorage.setItem(KEY, JSON.stringify(log));} catch {}
}
// The same api the shell gives a level, but it also counts for isle `i`.
export function counting(api, i) {
  return {...api, miss(text, tip) {add(i, 'misses'); api.miss(text, tip);}, win(result) {add(i, 'rounds'); api.win(result);}};
}
