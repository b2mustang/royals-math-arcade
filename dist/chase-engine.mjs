// After That Fox!, the last part of the Great Goose Chase: which dashes it has, and the math behind each question, with
// no drawing. Every dash is three quick questions from one place, at the step that place remembers. The last dash
// comes from the place that gave this player the most trouble.
import {makeTicket, say as sayLoad, split, fmt as num, tip as fairTip, solved as fairDone} from './fair-engine.mjs';
import {makeStones, sides, spoken as sayRow, wrong as wrongRow} from './mill-engine.mjs';
import {VINES, makeLeap, choices, spoken as sayGap, ask as askLeap, wrong as wrongGap, tip as gapTip, solved as gapDone} from './stalk-engine.mjs';
import {BENDS, makeBridge, digital, lasting, short, hands, ask as askTime, wrong as wrongTime, tip as timeTip, solved as timeDone} from './river-engine.mjs';

export const LEAPS = 3, KINDS = ['fair', 'mill', 'stalk', 'river'];
export const KEYS = {fair:'kh-royals-goose-chase-fair-v1', mill:'kh-royals-goose-chase-mill-v1', stalk:'kh-royals-goose-chase-stalk-v1', river:'kh-royals-goose-chase-river-v1'};
export const DASHES = {
  fair:{name:'Past the Fair', intro:'Count the apples to jump the hay. Big baskets are 10!'},
  mill:{name:'Round the Mill', intro:'Which number makes it true? Quick, that fox is getting away!'},
  stalk:{name:'Over the Garden', intro:'Find where the number belongs, and leap!'},
  river:{name:'Along the River', intro:'What time is it? Tell it right and over you go!'}
};
export const LAST = 'To the Old Barn';
export const trouble = q => Math.max(0, Number(q?.misses) || 0) / Math.max(1, Number(q?.rounds) || 0);
export function planDashes(log = []) {
  const order = KINDS.map((kind, i) => ({kind, i, t:trouble(log[i])})).sort((a, b) => a.t - b.t || a.i - b.i).map(q => q.kind);
  return [...order, order.at(-1)].map((kind, i) => ({kind, name:i === 4 ? LAST : DASHES[kind].name, intro:(i === 4 ? 'There’s a light in the old barn. One more dash! ' : '')+DASHES[kind].intro}));
}

const int = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1)), pick = (r, list) => list[Math.floor(r() * list.length)];
function shuffle(r, list) {const out = [...list]; for (let i = out.length - 1; i > 0; i--) {const j = Math.floor(r() * (i + 1)); [out[i], out[j]] = [out[j], out[i]];} return out;}
// Three wrong numbers near n that a child might really pick.
function near(r, n, slips) {const out = []; for (const v of [...slips, ...shuffle(r, n < 16 ? [n + 1, n - 1, n + 2, n - 2, n + 3] : [n + 1, n - 1, n + 10, n - 10, n + 2, n + 20])]) if (Number.isInteger(v) && v > 0 && v !== n && !out.includes(v) && out.length < 3) out.push(v); return out;}

// {kind, items: [{label, say}], best (which one is right), q (the place's own problem)}
export function makeQuestion(r, kind, index, step, before = []) {
  const same = before.filter(b => b.kind === kind);
  if (kind === 'fair') {
    const picture = same.length % 2 === 0, t = makeTicket(r, picture ? 'digits' : pick(r, ['words', 'more']), step, same.map(b => b.q)), n = t.goal, d = split(n), turned = Number(String(n).split('').reverse().join('')), all = d[1000] + d[100] + d[10] + d[1];
    const items = shuffle(r, [n, ...near(r, n, [turned > 9 ? turned : n + 9, n > 99 ? n - 90 : all, ...(t.from ? [t.from - t.by] : [n + 10])])]);
    return {kind, picture, q:t, items:items.map(v => ({v, label:num(v), say:num(v)})), best:items.indexOf(n)};
  }
  if (kind === 'mill') {
    const mill = makeStones(r, pick(r, ['plus', 'minus', 'both', 'groups'].slice(0, step ? 4 : 3)), step), rows = mill.rows.filter(w => !same.some(b => b.row.join() === w.join())), row = pick(r, rows.length ? rows : mill.rows), holes = row.map((p, i) => typeof p === 'number' ? i : -1).filter(i => i >= 0), at = pick(r, holes), n = row[at], known = row.filter((p, i) => typeof p === 'number' && i !== at);
    const items = shuffle(r, [n, ...near(r, n, [known[0] + known[1], Math.abs(known[0] - known[1])])]); return {kind, q:mill, row, at, items:items.map(v => ({v, label:String(v), say:String(v)})), best:items.indexOf(n)};
  }
  if (kind === 'stalk') {const q = makeLeap(r, pick(r, VINES.filter(v => v.kind !== 'choose' || step > 1)).kind, step, same.map(b => b.q)); return {kind, q, items:choices(q).map((label, i) => ({label, say:sayGap(q, i)})), best:q.answer};}
  const q = makeBridge(r, pick(r, BENDS.slice(0, step < 2 ? 4 : 5)).kind, step, same.map(b => b.q)); return {kind, q, items:q.items.map(v => ({v, label:q.kind === 'long' ? short(v) : digital(v), say:q.kind === 'long' ? lasting(v) : digital(v)})), best:q.answer};
}
const hole = s => s.row.map((p, i) => i === s.at ? '▢' : p);
export function ask(s) {
  if (s.kind === 'fair') return s.picture ? 'How many apples are there?' : s.q.ask.replace('Load ', 'Which number is ').replace(/^<b>(.*)<\/b>$/, 'Which number is <b>$1</b>').replace(/\??$/, '?');
  if (s.kind === 'mill') return 'Which number makes <b>'+hole(s).join(' ')+'</b> true?'; if (s.kind === 'stalk') return askLeap(s.q);
  return ['later', 'long'].includes(s.q.kind) ? askTime(s.q) : 'What time is it?';
}
// The words on the board. A picture question has none.
export function board(s) {if (s.kind === 'fair') return s.picture ? '' : s.q.ask.replace(/<\/?b>|Load /g, ''); if (s.kind === 'mill') return hole(s).join(' '); return '';}
export function wrong(s, i) {
  if (s.kind === 'fair') return num(s.items[i].v)+' is '+sayLoad(split(s.items[i].v))+'.';
  if (s.kind === 'mill') {const row = [...s.row]; row[s.at] = s.items[i].v; return wrongRow(row);}
  return s.kind === 'stalk' ? wrongGap(s.q, i) : ['later', 'long'].includes(s.q.kind) ? wrongTime(s.q, i) : 'Not '+digital(s.items[i].v)+'. '+hands(s.q.t).replace('Clock with the', 'The').replace(' and the long hand', ', and the long hand is').replace('short hand', 'short hand is')+'.';
}
export function tip(s) {
  if (s.kind === 'fair') return s.picture ? 'Count the biggest baskets first, then the small ones.' : fairTip(s.q); if (s.kind === 'stalk') return gapTip(s.q);
  if (s.kind === 'mill') {const at = s.row.indexOf('='), here = s.at < at ? [0, at] : [at + 1, s.row.length], other = s.row.filter((_, i) => i < here[0] - 1 || i > here[1]), alone = here[1] - here[0] === 1, side = s.at < at ? s.row.slice(at + 1) : s.row.slice(0, at); return alone ? 'Work out '+side.join(' ')+'.' : side.length > 1 ? 'One side is '+side.join(' ')+' = '+sides(s.row)[0]+'. The other side has to match.' : 'Both sides must be '+other.concat(side).at(-1)+'. What’s missing?';}
  return timeTip({...s.q, show:'digits'});
}
export function solved(s) {return s.kind === 'fair' ? fairDone(s.q) : s.kind === 'mill' ? s.row.join(' ')+'.' : s.kind === 'stalk' ? gapDone(s.q) : timeDone(s.q);}
export const spoken = s => s.kind === 'mill' ? 'Which number is missing? '+sayRow(hole(s)).replace('▢', 'what')+'.' : ask(s).replace(/<\/?b>/g, '');
// What a picture on the board shows, in words, for anyone who can't see it. It gives no more away than the picture does.
export function shows(s) {
  if (s.kind === 'fair') return s.picture ? 'The sign shows '+sayLoad(split(s.q.goal))+'.' : ''; if (s.kind === 'mill') return hole(s).join(' ')+'.'; if (s.kind !== 'river' || s.q.kind === 'later' || s.q.kind === 'long') return '';
  return hands(s.q.t)+'.';
}
export const SPEEDS = {calm:0, brisk:26, storm:15};
export const patience = (speed, s, step) => {const base = SPEEDS[speed] || 0; return base && base * (step >= 3 ? 1.3 : 1);};
