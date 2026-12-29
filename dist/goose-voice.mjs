// Read only information the child can see. In particular, never read the
// hidden time on a clock face or the hidden number in the mill.
import {inWords} from './fair-engine.mjs';
import {hourOf, minuteOf} from './river-engine.mjs';
import {NEAREST} from './stalk-engine.mjs';

const number = n => inWords(n).split(/[ -]/);
const operators = {'+':'plus', '−':'minus', '-':'minus', '×':'times', '÷':'divided by', '=':'equals'};

export function ticketWords(q, chase = false) {
  // Preserve expanded form and regrouped baskets, even when the total is known.
  const parts = q.ask.toLowerCase().replace(/<\/?b>|,|^load |\?/g,'')
    .replace(/(more|less) than/g,'$1_than').split(/[ -]+/).filter(Boolean);
  const words = parts.flatMap(p => /^\d+$/.test(p) ? number(+p) : (operators[p] || p.replace('_',' ')));
  return [chase ? 'which number is' : 'load', ...words];
}
export function leapWords(q) {
  const start = ['leo’s number is', ...number(q.from ?? q.n)];
  switch (q.kind) {
    case 'round': return ['round', ...number(q.n), 'to the nearest', NEAREST[q.to]];
    case 'choose': return [...start, 'which drop gets him between', ...number(q.gate.lo), 'and', ...number(q.gate.hi)];
    case 'drop': return [...start, q.by < 0 ? 'and a dewdrop takes away' : 'and a dewdrop adds',
      ...number(Math.abs(q.by)), 'which gap fits now?'];
    default: return [...start, q.kind === 'signs' ? 'which sign is true?' : 'which gap does it fit?'];
  }
}
function time(t) {
  const m = minuteOf(t);
  return [...number(hourOf(t)), ...(!m ? ['o’clock'] : m < 10 ? ['oh', ...number(m)] : number(m))];
}
export function bridgeWords(q, chase = false) {
  if (q.kind === 'long') return ['from', ...time(q.from), 'to', ...time(q.to), 'how long is that?'];
  if (q.kind === 'later') {
    const h = Math.floor(Math.abs(q.by)/60), m = Math.abs(q.by)%60;
    return ['it’s', ...time(q.from), 'what time is it?',
      ...(h ? [...number(h), h === 1 ? 'hour' : 'hours'] : []),
      ...(m ? [...number(m), m === 1 ? 'minute' : 'minutes'] : []), q.by > 0 ? 'later' : 'earlier'];
  }
  if (chase) return ['what time is it?'];
  if (q.show === 'digits') return ['what time is on the sign?'];
  const phrase = {15:'quarter past', 30:'half past', 45:'quarter to'}[minuteOf(q.t)];
  const hour = hourOf(q.t + (minuteOf(q.t) === 45 ? 60 : 0));
  return ['find', ...(phrase ? [phrase, ...number(hour)] : time(q.t))];
}
export function chaseWords(s) {
  switch (s.kind) {
    case 'fair': return s.picture ? ['how many apples are there?'] : ticketWords(s.q,true);
    case 'mill': return ['which number makes this true?', ...s.row.flatMap((p,i) =>
      i === s.at ? 'blank' : (operators[p] || number(+p)))];
    case 'stalk': return leapWords(s.q);
    case 'river': return bridgeWords(s.q,true);
  }
}
