// Tick-Tock River, a place in the Great Goose Chase: the math, with no drawing. Every bridge has three arches with a
// clock over each. The sign gives a time, and only the arch that shows it is safe. Times are minutes after 12:00.
export const BRIDGES = 5, STEPS = 6, DAY = 720;
export const BENDS = [
  {name:'On the Hour', kind:'hour', intro:'Steer through the arch whose clock shows the time on the sign. The short hand is the hour!'},
  {name:'Quarters', kind:'quarter', intro:'Quarter past is 15 minutes after. Quarter to is 15 minutes before.'},
  {name:'Five by Five', kind:'five', intro:'The long hand counts by fives: the 1 is 5 minutes, the 2 is 10, the 3 is 15…'},
  {name:'Later and Earlier', kind:'later', intro:'What time will it be? Move the clock on in your head, or turn it back.'},
  {name:'How Long?', kind:'long', intro:'Two times now. How long is it from the first to the second?'}
];
const int = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1)), pick = (r, list) => list[Math.floor(r() * list.length)];
export function shuffle(r, list) {const out = [...list]; for (let i = out.length - 1; i > 0; i--) {const j = Math.floor(r() * (i + 1)); [out[i], out[j]] = [out[j], out[i]];} return out;}
export const wrapTime = t => ((t % DAY) + DAY) % DAY;
export const hourOf = t => Math.floor(wrapTime(t) / 60) || 12, minuteOf = t => wrapTime(t) % 60;
export const digital = t => hourOf(t)+':'+String(minuteOf(t)).padStart(2, '0');
export function inWords(t) {
  const h = hourOf(t), m = minuteOf(t), next = hourOf(t + 60);
  return m === 0 ? h+' o’clock' : m === 30 ? 'half past '+h : m === 15 ? 'quarter past '+h : m === 45 ? 'quarter to '+next : digital(t);
}
export const plenty = (n, word) => n+' '+word+(n === 1 ? '' : 's');
export const lasting = d => [Math.floor(d / 60) ? plenty(Math.floor(d / 60), 'hour') : '', d % 60 ? plenty(d % 60, 'minute') : ''].filter(Boolean).join(' ');
export const short = d => [Math.floor(d / 60) ? Math.floor(d / 60)+' h' : '', d % 60 ? d % 60+' min' : ''].filter(Boolean).join(' ');

// The time you get by mixing up the two hands.
export const swapped = t => {const h = hourOf(t) % 12, m = minuteOf(t); return wrapTime(Math.floor(m / 5) % 12 * 60 + h * 5);};
const EVERY = {hour:[60, 30, 30, 30, 30, 30], quarter:[15, 15, 15, 15, 15, 15], five:[5, 5, 5, 1, 1, 1]};
const LATER = [[60], [60, 30], [30, 15, 60], [30, 45, 15], [20, 25, 40, 90], [75, 50, 100, 35]];
const LONG = [[60, 120, 180], [30, 60, 90], [15, 45, 30, 75], [10, 20, 25, 35, 40], [50, 65, 80, 95], [55, 85, 110, 135]];

// {kind, t (the right time) or d (how long), items, answer, show: 'clock' or 'digits' on the arches, from, by, to}
export function makeBridge(r, kind, step, before = []) {
  for (let tries = 0; tries < 4000; tries++) {
    let q;
    if (kind === 'long') {
      const d = pick(r, LONG[step]), grid = step < 1 ? 60 : step < 3 ? 15 : 5, from = int(r, 0, DAY / grid - 1) * grid; if (step < 4 && from + d >= DAY + 60) continue; if (step === 3 && Math.floor(from / 60) !== Math.floor((from + d) / 60) && tries < 200) continue;
      const near = step < 1 ? 60 : step < 3 ? 15 : 5, m2 = minuteOf(from + d), slips = [Math.abs(m2 - minuteOf(from)), d + 60, d - 60, d + 2 * near, d - near, d + near, d + 30, d - 30].filter(v => v > 0 && v % near === 0 && v < 300);
      if (before.some(b => b.d === d && b.from === from) || (before.at(-1)?.d === d && tries < 200)) continue; q = {d, from, to:wrapTime(from + d), slips, show:'long'};
    } else {
      const every = kind === 'later' ? (step < 2 ? 30 : step < 4 ? 15 : 5) : EVERY[kind][step]; let t = int(r, 0, DAY / every - 1) * every; const m = minuteOf(t);
      if (kind === 'hour' && step > 0 && m === 0 && r() < .5) continue; if (kind === 'quarter' && (m === 0 || m === 30) && r() < .75) continue; if (kind === 'five' && m % 15 === 0 && r() < .8) continue; if (kind === 'five' && step > 2 && m % 5 === 0) continue;
      const s = swapped(t), slips = [s, t + 60, t - 60, t + 30, minuteOf(t) ? t - 2 * minuteOf(t) : t + 120, kind === 'five' ? t + 5 : t + 90, kind === 'five' ? t - 10 : t - 120, kind === 'five' && step > 2 ? t + 10 : t - 30, kind === 'quarter' ? t + 15 : t + 180];
      q = {t, slips, show:'clock'};
      if (kind === 'later') {const by = pick(r, LATER[step]) * (r() < .62 ? 1 : -1), from = wrapTime(t - by); Object.assign(q, {from, by, slips:[t - 2 * by, from, ...slips]}); if (before.some(b => b.from === from) || (before.at(-1)?.by === by && tries < 200)) continue;}
      // Turned around now and then: the sign has hands, and the arches have numbers.
      else if (step >= 2 && before.length % 2 === 1) q.show = 'digits';
      if (before.some(b => b.t === t)) continue;
    }
    q.kind = kind; const key = v => kind === 'long' ? v : wrapTime(v), best = kind === 'long' ? q.d : q.t, unit = kind === 'long' ? 1 : kind === 'five' && step > 2 ? 1 : 5, list = [best];
    // A tempting mix-up comes first, then near misses in any order.
    for (const v of [...(tries < 2000 ? q.slips.slice(0, 1) : []), ...shuffle(r, q.slips)]) {if (list.length === 3) break; const x = key(v); if (list.includes(x) || x % unit || (kind !== 'long' && list.some(o => Math.min(Math.abs(o - x), DAY - Math.abs(o - x)) < 5))) continue; list.push(x);}
    if (list.length < 3) continue; delete q.slips; q.items = shuffle(r, list); q.answer = q.items.indexOf(best); return q;
  }
}
export const label = (q, i) => q.show === 'long' ? short(q.items[i]) : digital(q.items[i]);
export const spoken = (q, i) => q.show === 'long' ? lasting(q.items[i]) : q.show === 'digits' ? digital(q.items[i]) : hands(q.items[i]);
// Says where the hands are without naming the time, so a screen reader asks the same question as the picture.
export function hands(t) {
  const h = hourOf(t), m = minuteOf(t), next = hourOf(t + 60), at = m % 5 ? 'just past the '+(Math.floor(m / 5) || 12) : 'on the '+(m / 5 || 12);
  return 'Clock with the short hand '+(m === 0 ? 'on the '+h : m < 25 ? 'a little past the '+h : m <= 35 ? 'halfway between the '+h+' and the '+next : 'almost at the '+next)+' and the long hand '+at;
}
// What the sign says. `show` is the clock to draw on it, if there is one.
export function ask(q) {
  if (q.kind === 'long') return 'From <b>'+digital(q.from)+'</b> to <b>'+digital(q.to)+'</b>. How long is that?';
  if (q.kind === 'later') return 'It’s <b>'+digital(q.from)+'</b>. What time is it <b>'+lasting(Math.abs(q.by))+' '+(q.by > 0 ? 'later' : 'earlier')+'</b>?';
  return q.show === 'digits' ? 'What time is on the sign?' : 'Find <b>'+inWords(q.t)+'</b>.';
}
export const sign = q => q.kind === 'long' ? digital(q.from)+' → '+digital(q.to) : q.kind === 'later' ? digital(q.from)+' '+(q.by > 0 ? '+' : '−')+' '+short(Math.abs(q.by)) : q.show === 'digits' ? '' : inWords(q.t);
export function wrong(q, i) {
  const v = q.items[i]; if (q.kind === 'long') return lasting(v)+' after '+digital(q.from)+' is '+digital(q.from + v)+'.';
  const says = q.show === 'digits' ? 'That arch says '+digital(v)+'.' : 'That clock says '+digital(v)+'.'; if (q.kind === 'later') return says+(v === q.from ? ' That’s where you started.' : v === wrapTime(q.from - q.by) ? ' That’s '+(q.by > 0 ? 'earlier' : 'later')+', not '+(q.by > 0 ? 'later' : 'earlier')+'.' : '');
  return says+(v === swapped(q.t) ? ' The hands got mixed up! The short one is the hour.' : hourOf(v) === hourOf(q.t) ? ' Look at the long hand again.' : minuteOf(v) === minuteOf(q.t) ? ' Look at the short hand again.' : q.show === 'clock' ? ' You want '+digital(q.t)+'.' : '');
}
const long = m => 'the long hand '+(m % 5 ? 'is just past the '+(Math.floor(m / 5) || 12) : 'points to the '+(m / 5 || 12));
export function tip(q) {
  if (q.kind === 'long') {const up = (60 - minuteOf(q.from)) % 60, d = q.d; return up && d > up ? 'Go to the next hour first. '+digital(q.from)+' to '+digital(q.from + up)+' is '+lasting(up)+'. Then '+lasting(d - up)+' more.' : 'Count on from '+digital(q.from)+' until you get to '+digital(q.to)+'.';}
  if (q.kind === 'later') {const a = Math.abs(q.by), m = minuteOf(q.from), edge = q.by > 0 ? (60 - m) % 60 : m; return a % 60 === 0 ? 'A whole hour moves only the hour. The minutes stay the same.' : edge && a > edge ? (q.by > 0 ? 'Go up' : 'Go back')+' to '+digital(q.from + Math.sign(q.by) * edge)+' first. That’s '+lasting(edge)+', with '+lasting(a - edge)+' to go.' : 'Count by fives from '+digital(q.from)+(q.by > 0 ? '.' : ', going back.');}
  const h = hourOf(q.t), m = minuteOf(q.t), next = hourOf(q.t + 60); if (q.show === 'digits') return 'The short hand is '+(m === 0 ? 'right on the '+h : 'between the '+h+' and the '+next)+', and '+long(m)+(m ? ', which is '+m+' minutes' : '')+'.';
  return 'At '+digital(q.t)+', '+long(m)+', and the short hand is '+(m === 0 ? 'right on the '+h : 'between the '+h+' and the '+next)+'.';
}
export function solved(q) {
  if (q.kind === 'long') return 'It’s '+lasting(q.d)+' from '+digital(q.from)+' to '+digital(q.to)+'.'; if (q.kind === 'later') return lasting(Math.abs(q.by)).replace(/^./, c => c.toUpperCase())+' '+(q.by > 0 ? 'after' : 'before')+' '+digital(q.from)+' is '+digital(q.t)+'.';
  const w = inWords(q.t), d = digital(q.t); return 'It’s '+(w === d ? d : w+', or '+d)+'.';
}
// What floats down the river before a bridge: rows of three, and at least one lane is always clear.
export function makeRows(r, n) {
  return Array.from({length:n}, () => {const open = int(r, 0, 2), row = [0, 1, 2].map(i => i === open ? (r() < .7 ? 'feather' : '') : r() < .62 ? pick(r, ['log', 'rock', 'log']) : ''); return row;});
}
export const SPEEDS = {calm:0, brisk:24, storm:14};
export const patience = (speed, q, step) => {const base = SPEEDS[speed] || 0; return base && base * (q.kind === 'later' || q.kind === 'long' ? 1.6 : 1) * (step >= 3 ? 1.2 : 1);};
