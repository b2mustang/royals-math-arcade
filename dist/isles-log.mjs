// Counts the misses in each part of an adventure, so its last part knows what to practice. Kept in this browser only.
// `key` is where the counts are kept and `parts` is how many there are.
export function createLog(key, parts) {
  const blank = () => Array.from({length:parts}, () => ({misses:0, rounds:0}));
  function readLog() {
    try {const saved = JSON.parse(localStorage.getItem(key)); return blank().map((_, i) => ({misses:Math.max(0, Number(saved?.[i]?.misses) || 0), rounds:Math.max(0, Number(saved?.[i]?.rounds) || 0)}));}
    catch {return blank();}
  }
  function add(i, what) {
    const log = readLog(); if (!log[i]) return; log[i][what]++;
    // Old misses fade, so this follows how things are going now.
    if (log[i].rounds > 24) {log[i].rounds /= 2; log[i].misses /= 2;}
    try {localStorage.setItem(key, JSON.stringify(log));} catch {}
  }
  // The same api the shell gives a level, but it also counts for part `i`.
  const counting = (api, i) => ({...api, miss(text, tip) {add(i, 'misses'); api.miss(text, tip);}, win(result) {add(i, 'rounds'); api.win(result);}});
  return {readLog, counting};
}
// The four Cloud Isles, for the Storm Dragon.
export const {readLog, counting} = createLog('kh-royals-cloud-isles-misses-v1', 4);
