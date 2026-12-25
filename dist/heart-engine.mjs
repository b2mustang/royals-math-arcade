// The Great Heart, the last part of the Sleeping City: which beats it needs, and the math behind each one, with no
// drawing. Every beat is three quick questions from one district, at the step that district remembers. The last beat
// comes from the district that gave this player the most trouble.
import {CHANNELS, makeWave, right as fitsGap, fits as fitsGaps, filled, solved as wholeSum, wrong as wrongGap, tip as gapTip, fmt as num, spoken as sayGap} from './falls-engine.mjs';
import {LANES, makeRule, wrong as wrongLamp, praise as lampFits, spoken as sayLamp} from './lanes-engine.mjs';
import {LANDINGS, makeRide, works, wrong as wrongGear, tip as gearTip, story, label as gearLabel, ask as askGear, fraction} from './gears-engine.mjs';
import {SHELVES, makeShelf, wrong as wrongToy, tip as toyTip, solved as toyDone, fmt as toyNum} from './toys-engine.mjs';

export const HITS = 3, KINDS = ['falls', 'lanes', 'gears', 'toys'];
export const KEYS = {falls:'kh-royals-sleeping-city-falls-v1', lanes:'kh-royals-sleeping-city-lanes-v1', gears:'kh-royals-sleeping-city-gears-v1', toys:'kh-royals-sleeping-city-toys-v1'};
export const BEATS = {
  falls:{name:'The Water Beat', intro:'Which number fills the gap? Send it up to the Heart!'},
  lanes:{name:'The Lantern Beat', intro:'Only one lamp fits the rule. Which one?'},
  gears:{name:'The Gear Beat', intro:'The Heart runs on gears. Choose the one that makes it turn just right.'},
  toys:{name:'The Pattern Beat', intro:'Find the pattern. Which number comes at the marked place?'}
};
export const LAST = 'The Waking Beat';

// `log` is [{misses, rounds}] for the four districts. A lane counts as one round, and the others have five parts.
const PARTS = [5, 1, 5, 5];
export const trouble = (q, i) => Math.max(0, Number(q?.misses) || 0) / (Math.max(1, Number(q?.rounds) || 0) * PARTS[i]);
export function planBeats(log = []) {
  const order = KINDS.map((kind, i) => ({kind, i, t:trouble(log[i], i)})).sort((a, b) => a.t - b.t || a.i - b.i).map(q => q.kind);
  return [...order, order.at(-1)].map((kind, i) => ({kind, name:i === 4 ? LAST : BEATS[kind].name, intro:(i === 4 ? 'One more beat will wake it! ' : '')+BEATS[kind].intro}));
}

// ---------- One question ----------
const pick = (r, list) => list[Math.floor(r() * list.length)];
// {kind, q (the district's own problem), items: [{label, say}], best: the right ones, need}
export function makeQuestion(r, kind, index, step, before = []) {
  const same = before.filter(b => b.kind === kind);
  if (kind === 'falls') {const q = makeWave(r, pick(r, CHANNELS.filter((c, i) => i < 4 || index === 2)), step, same.map(b => b.q)); return {kind, q, need:q.need, items:q.items.map(v => ({label:num(v), say:sayGap(num(v))})), best:q.items.flatMap((v, i) => fitsGap(q, i) ? [i] : [])};}
  if (kind === 'lanes') {
    for (;;) {
      const quarter = pick(r, LANES), rule = makeRule(r, quarter.kind, step), yes = rule.lamps.find(l => rule.test(l.n)), no = rule.lamps.filter(l => !rule.test(l.n)).slice(0, 3); if (same.some(b => b.q.rule.sign === rule.sign)) continue;
      const lamps = [yes, ...no], at = Math.floor(r() * 4); [lamps[0], lamps[at]] = [lamps[at], lamps[0]];
      return {kind, q:{kind:quarter.kind, rule}, need:1, items:lamps.map(l => ({label:l.text, say:sayLamp(l.text), lamp:l})), best:[at]};
    }
  }
  if (kind === 'gears') {const q = makeRide(r, pick(r, LANDINGS.filter(l => l.kind !== 'pair')), step, same.map(b => b.q)); return {kind, q, need:1, items:q.items.map(v => ({label:gearLabel(q, v), say:gearLabel(q, v), n:v})), best:q.items.flatMap((v, i) => works(q, [v]) ? [i] : [])};}
  const q = makeShelf(r, pick(r, SHELVES.slice(1)), step, same.map(b => b.q)); return {kind, q, need:1, items:q.options.n.map(n => ({label:toyNum(n), say:toyNum(n).replace('−', 'negative '), n})), best:[q.options.n.indexOf(q.answer.n)]};
}
export function correct(s, picks) {
  if (picks.length !== s.need) return false;
  return s.kind === 'falls' ? fitsGaps(s.q, picks.map(i => s.q.items[i])) : s.best.includes(picks[0]);
}
// Numbers in a list go without their thousands comma: “375, 1,875” is hard to read.
const row = q => {const all = [...q.shown.map(t => [t.place, toyNum(t.n).replace(/,/g, '')]), [q.place, '▢']].sort((a, b) => a[0] - b[0]); return all.map(([p, n], i) => (i && p - all[i - 1][0] > 1 ? '… ' : '')+(n === '▢' ? '▢' : n)).join(', ').replace('…,', '…');};
export function ask(s) {
  if (s.kind === 'falls') return s.need > 1 ? 'Which <b>two</b> numbers fill the gaps'+(s.q.clue ? ' '+s.q.clue.join(' ') : '')+'?' : 'Which number fills the gap?';
  if (s.kind === 'lanes') return 'Which lamp fits? The rule is <b>'+s.q.rule.sign+'</b>.';
  if (s.kind === 'gears') return askGear(s.q).replace(/the lamb wants/i, 'The Heart has to reach').replace('takes the lamb to', 'gets the Heart to').replace(/floor <b>(.+?)<\/b>/, (_, n) => '<b>'+n+'</b> turn'+(n === '1' ? '' : 's')).replace('reach <b>', 'make <b>');
  return 'What number goes in place <b>'+s.q.place+'</b>?';
}
// The line of math on the panel.
export function board(s) {
  if (s.kind === 'falls') return s.q.text+(s.q.clue ? ' · '+s.q.clue.join(' ') : '');
  if (s.kind === 'lanes') return s.q.rule.sign;
  if (s.kind === 'gears') {const q = s.q, slot = '▢', teeth = n => n+' teeth'; return (q.kind === 'turns' ? '▢ turns' : q.turns+' turn'+(q.turns === 1 ? '' : 's'))+' of '+teeth(q.crank)+(q.middle ? ' → '+q.middle : '')+(q.axle ? ' → '+q.axle[0]+' + '+(q.slots[0] === 'second' ? slot : q.axle[1]) : '')+' → '+(q.slots[0] === 'lift' ? slot : q.lift);}
  return row(s.q);
}
const tidyGear = t => t.replace(/That’s (past|short of) floor (\S+)\./, (_, w, n) => 'The Heart needs '+n+'.').replace(/To reach floor (\S+), the lift gear/, 'For $1 turns, the last gear').replace(/the lift gear/g, 'the last gear').replace(/The lift gear/g, 'The last gear').replace(/The lift needs/g, 'The last gear needs').replace(/^For 1 turns/, 'For 1 turn');
export function wrong(s, picks) {
  if (s.kind === 'falls') {if (s.need === 1) return wrongGap(s.q, s.q.items[picks[0]]); const v = picks.map(i => s.q.items[i]); return wrongGap(s.q, v.find(x => !s.q.answer.includes(x)));}
  if (s.kind === 'lanes') return wrongLamp({rule:s.q.rule}, s.items[picks[0]].lamp);
  if (s.kind === 'gears') return tidyGear(wrongGear(s.q, [s.items[picks[0]].n]));
  return wrongToy(s.q, {...s.q.answer, n:s.items[picks[0]].n});
}
export const tip = s => s.kind === 'falls' ? gapTip(s.q).replace('Pick a scarab', 'Pick a number') : s.kind === 'lanes' ? s.q.rule.hint : s.kind === 'gears' ? tidyGear(gearTip(s.q)) : toyTip(s.q).replace(/\b(T|t)oy (\d+)/g, (_, t, n) => (t === 'T' ? 'Place ' : 'place ')+n);
export function solved(s) {
  if (s.kind === 'falls') return wholeSum(s.q)+'.';
  if (s.kind === 'lanes') return lampFits({kind:s.q.kind, rule:s.q.rule}, s.items[s.best[0]].lamp);
  if (s.kind === 'gears') return tidyGear(story(s.q, [s.items[s.best[0]].n]));
  return 'Place '+s.q.place+' is '+toyNum(s.q.answer.n)+'.';
}
export const SPEEDS = {calm:0, brisk:34, storm:19};
export const patience = (speed, s, step) => {const base = SPEEDS[speed] || 0; return base && base * (s.kind === 'gears' ? 1.4 : s.need > 1 ? 1.3 : 1) * (step >= 3 ? 1.2 : 1);};
export {filled, fraction};
