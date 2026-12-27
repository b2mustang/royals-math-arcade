// Makes thousands of miles of Leo's Letter Run, types every one, and checks the scoring, the chase and the practice
// keys. Run: node docs/letter-run/check-letters.mjs [runs]
import assert from 'node:assert/strict';
import {keyFor} from '../../dist/keys-engine.mjs';
import {ROUTES, MILES, HOME, TOP, BOTTOM, DIGITS, PACES, PUSH, AFTER, CROWN, isLeft, makeMile, lengthOf, createTrack, wanted, type, accuracy, speed, crowned, report, percent, createChase, chase, chasePace, outrun, cleanLog, addLog, troubleWith, trickiest, spoken} from '../../dist/letter-engine.mjs';
import {WORDS, SENTENCES, NEIGHBORS, STREETS, SHOPS, POSTCARDS, LETTER} from '../../dist/letter-words.mjs';

const runs = Number(process.argv[2]) || 200;
function rng(a) {return () => {a += 0x6D2B79F5; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296;};}
// The keys each mile has taught, written out again here so a wrong list in the game can't hide.
const abc = 'abcdefghijklmnopqrstuvwxyz', ABC = abc.toUpperCase(), home = 'asdfghjkl;', top = home+'qwertyuiop';
const ALLOWED = {
  road:[home, top, top+'zxcvbnm,.', abc+ABC+'?', abc+'0123456789'],
  roofs:[home+' ', top+' ', abc+' ', abc+ABC+' ', abc+' '],
  mine:[home+' ', top+' ', abc+',. ', abc+ABC+',. ', abc+ABC+'\'"?!,. '],
  street:[abc+ABC+' ', abc+ABC+'0123456789 ', abc+ABC+'0123456789, ', abc+ABC+'0123456789,.\'/!&#$ ', abc+ABC+'0123456789,.\'?!&: '],
  blot:[abc+',.;', abc+' ', abc+ABC+',. ', abc+ABC+'0123456789, ', abc+ABC+',. ']
};
// Nothing a child shouldn't have to type, even by accident in a list.
const RUDE = /\b(ass|damn|hell|fag|hag|gash|crap|kill|die|dead|gun|hate|stupid|dumb|idiot|fat|ugly)\b/i;
// Animals are folk here, so nobody is ridden, hunted, kept or sold (docs/lore/LORE.md).
const LORE = /\b(rode|ride|riding|hunts?|hunting|pets?|leash|herd|fish \$|fishmonger|goatherd|humans?|man|men|woman|women)\b|\bmy (ponies|goats|sheep|cows|pigs|hens)\b/i;
for (const s of [...WORDS.flat(), ...SENTENCES.flat(), ...NEIGHBORS.flatMap(n => [n.name, n.thanks]), ...STREETS, ...SHOPS.map(s => s[0]), ...POSTCARDS.map(s => s[0]), ...LETTER]) assert.ok(!LORE.test(s), 'not in this kingdom: '+s);
let miles = 0, keys = 0; const spread = [];

assert.equal(ROUTES.length, 5); for (const r of ROUTES) {assert.equal(r.miles.length, MILES); assert.ok(ALLOWED[r.id]);}
for (const [set, name] of [[WORDS, 'words'], [SENTENCES, 'sentences']]) set.forEach((l, i) => {assert.equal(new Set(l).size, l.length, name+' '+(i + 1)+' repeats something'); assert.ok(l.length >= 10, name+' '+(i + 1)+' '+l.length);});
for (const s of [...WORDS.flat(), ...SENTENCES.flat(), ...NEIGHBORS.map(n => n.name), ...STREETS, ...SHOPS.map(s => s[0]), ...POSTCARDS.map(s => s[0]), ...LETTER]) {assert.ok(!RUDE.test(s), 'rude: '+s); assert.ok(!/\s\s|^\s|\s$/.test(s), 'spaces: "'+s+'"');}
SENTENCES[3].forEach(s => assert.ok(/^[A-Z].*\.$/.test(s), s)); SENTENCES[4].forEach(s => assert.ok(/^["A-Z].*[!?."]$/.test(s), s)); SENTENCES[2].forEach(s => assert.ok(/\.$/.test(s), s));
WORDS[3].forEach(w => assert.ok(/^[A-Z][a-z]+$/.test(w), w)); SHOPS.forEach(([, d]) => assert.ok(NEIGHBORS[d]));
for (const s of SENTENCES[2]) assert.ok(s.length <= 46, s); for (const s of [...SENTENCES[3], ...SENTENCES[4], ...LETTER]) assert.ok(s.length <= 52, s.length+' '+s);
// Things on the road are for the left paw and things in the air for the right one.
assert.ok([...'qwertasdfgzxcvb12345'].every(isLeft)); assert.ok(![...'yuiophjkl;nm,.67890?'].some(isLeft)); assert.ok(isLeft('A') && !isLeft('P') && isLeft('!') && !isLeft('&'));

for (const [r, route] of ROUTES.entries()) for (let m = 0; m < MILES; m++) {
  const allowed = new Set(ALLOWED[route.id][m]), seen = new Set(), sizes = [];
  for (let run = 0; run < runs; run++) {
    const trouble = run % 3 ? () => 0 : k => k === 'e' || k === 'k' ? .8 : 0, q = makeMile(rng(run * 7919 + r * 131 + m * 17), r, m, trouble), where = route.id+' mile '+(m + 1);
    assert.ok(q.items.length >= 3 && q.items.every(s => typeof s === 'string' && s.length), where); assert.ok(!/undefined|NaN|\{|\}/.test(q.items.join('|')), where+' '+q.items);
    for (const c of q.items.join('')) {
      assert.ok(allowed.has(c), where+' uses "'+c+'" before it is taught: '+q.items.join(' | '));
      const k = keyFor(c); assert.ok(k, where+' cannot type '+c); assert.ok(q.keys.includes(c) || q.keys.includes(k.key) || q.keys.toLowerCase().includes(c.toLowerCase()), where+' keyboard does not light '+c);
      if (/\d/.test(k.key)) assert.ok(q.numbers, where+' needs the number row for '+c); if (k.shift && c !== '"' || /[A-Z]/.test(c)) assert.ok(q.strict, where+' needs strict for '+c); assert.ok(!/undefined/.test(spoken(c)));
    }
    if (route.id === 'road' || (route.id === 'blot' && m === 0)) {
      assert.ok(q.items.every(s => s.length === 1), where); q.items.forEach((c, i) => assert.ok(!i || c !== q.items[i - 1], where+' repeats '+c+' in '+q.items.join('')));
      const count = {}; for (const c of q.items) count[c] = (count[c] || 0) + 1; assert.ok(Math.max(...Object.values(count)) <= 9, where+' '+JSON.stringify(count));
      if (route.id === 'road') {const fresh = [HOME, TOP, BOTTOM, null, DIGITS][m]; if (fresh) for (const c of fresh) assert.ok(count[c] >= 3, where+' only '+count[c]+' of '+c);}
    } else assert.equal(new Set(q.items).size, q.items.length, where+' repeats '+q.items);
    if (route.id === 'roofs' || (route.id === 'blot' && m === 1)) assert.ok(q.items.every(s => /^\S+ $/.test(s)), where);
    if (q.doors) {assert.equal(q.doors.length, q.items.length); assert.equal(new Set(q.doors).size, q.doors.length, where+' visits a door twice'); if (route.id === 'street' && (m === 0 || m === 2 || m === 4)) q.items.forEach((s, i) => assert.ok(s.includes(NEIGHBORS[q.doors[i]].name), s));}
    // Type it perfectly, then with some slips, and count again separately.
    const size = lengthOf(q.items); sizes.push(size); seen.add(q.items.join('|'));
    const t = createTrack(q.items, q); let now = 5, n = 0; while (!t.done) {const c = wanted(t), h = type(t, c, now); assert.equal(h.type, 'hit'); assert.equal(h.char, c); n++; now += .3; assert.ok(n <= size);}
    assert.equal(n, size); assert.equal(accuracy(t), 1); assert.equal(t.best, size); assert.ok(crowned(t)); assert.ok(Math.abs(speed(t) - 40) < .01, 'five keys in 1.5 s is 40 words a minute, not '+speed(t)); assert.equal(type(t, 'a', now).type, 'none'); assert.equal(wanted(t), '');
    const s = createTrack(q.items, q), dice = rng(run + 99); let slips = 0; now = 0;
    while (!s.done) {if (dice() < .1) {slips++; for (let i = dice() < .4 ? 2 : 1; i > 0; i--) {const h = type(s, wanted(s) === 'x' ? 'q' : 'x', now += .2); assert.equal(h.type, 'miss'); assert.equal(s.streak, 0);}} type(s, wanted(s), now += .3);}
    assert.equal(s.keys, size); assert.equal(s.clean, size - slips); assert.equal(crowned(s), (size - slips) / size >= CROWN); const rep = report(s); assert.equal(rep.slips, slips); assert.ok(rep.percent <= 100 && (rep.percent === 100) === (slips === 0), rep.percent+' '+slips);
    assert.equal(Object.values(s.log).reduce((a, [, b]) => a + b, 0), slips); miles++; keys += size;
  }
  if (route.id !== 'blot' || m !== 4) assert.ok(seen.size > runs * .6, route.id+' '+(m + 1)+' only '+seen.size+' kinds');
  spread.push(route.id+' '+(m + 1)+': '+Math.min(...sizes)+'–'+Math.max(...sizes)+' keys');
}
// Capitals matter only where they are being taught.
{const a = createTrack(['Leo'], {strict:true}); assert.equal(type(a, 'l', 0).type, 'miss'); assert.equal(type(a, 'L', 1).type, 'hit'); const b = createTrack(['leo']); assert.equal(type(b, 'L', 0).type, 'hit'); for (const k of ['Shift', 'Enter', 'Backspace', '', undefined, null]) assert.equal(type(b, k, 0).type, 'none');}
// Leaving for a snack doesn't ruin the speed.
{const t = createTrack(['aaaaaaaaaaaaaaaaaaaaa']); let now = 0; while (!t.done) {type(t, 'a', now); now += t.keys === 10 ? 600 : .5;} assert.ok(speed(t) > 14, String(speed(t)));}
assert.equal(percent(.95), 95); assert.equal(percent(.9499), 94); assert.equal(percent(1), 100);

// The chase, for typists from very slow to very quick, each with an uneven rhythm. Nobody who keeps to their own pace
// should be caught more than now and then, and anybody who stops should be.
const caught = {};
for (const pace of Object.keys(PACES)) for (const kps of [.35, .6, 1, 2, 3.5, 6]) for (const known of [true, false]) {
  let total = 0; const N = 60;
  for (let run = 0; run < N; run++) {
    const dice = rng(run * 31 + kps * 1000), t = createTrack(['a'.repeat(100)]), ch = createChase(pace, known ? kps : null); let now = 0, next = 1;
    while (!t.done && now < 900) {now += 1 / 30; if (chase(ch, t, 1 / 30)) total++; if (now >= next) {type(t, 'a', now); outrun(ch); next = now + (.4 + 1.2 * dice()) / kps * (dice() < .06 ? 3 : 1);}}
    assert.ok(t.done, pace+' '+kps);
  }
  const rate = total / N; caught[pace+' '+kps+(known ? '' : ' new')] = +rate.toFixed(2);
  if (pace === 'stroll') assert.equal(rate, 0); else assert.ok(rate < (known ? pace === 'trot' ? .15 : .7 : 3.2), pace+' '+kps+' '+known+' caught '+rate);
}
for (const pace of ['trot', 'gallop']) {const t = createTrack(['a'.repeat(50)]), ch = createChase(pace, 2); for (let i = 0; i < 20; i++) {type(t, 'a', i * .5); outrun(ch);} let s = 0; while (!chase(ch, t, .1) && s < 200) s += .1; assert.ok(s > 5 && s < 25, pace+' catches a rester after '+s.toFixed(1)+' s'); assert.equal(ch.gap, AFTER); assert.equal(t.streak, 0); assert.ok(chasePace(ch, t) > 0 && PUSH > 0);}
{const t = createTrack(['ab']), ch = createChase('gallop', 9); assert.equal(chase(ch, t, 999), false, 'nothing moves before the first key');}

// Tricky keys turn up more often, and old trouble fades.
{let log = {}; for (let i = 0; i < 6; i++) log = addLog(log, {k:[5, 2], a:[5, 0], ' ':[9, 5]}); assert.deepEqual(trickiest(log), ['k']); const k = troubleWith(log)('k'); assert.ok(k > .5 && troubleWith(log)('a') === 0 && troubleWith(log)('z') === 0); for (let i = 0; i < 12; i++) log = addLog(log, {k:[10, 0]}); assert.ok(troubleWith(log)('k') < k / 4); assert.deepEqual(trickiest(log), []);
  const count = t => {let n = 0; for (let i = 0; i < 300; i++) n += [...makeMile(rng(i), 1, 2, t).items.join('')].filter(c => c === 'k').length; return n;}; const plain = count(() => 0), hard = count(q => q === 'k' ? 1 : 0); assert.ok(hard > plain * 1.3, plain+' '+hard);
  assert.deepEqual(cleanLog({a:[1, 0], bad:[1, 1], b:'x', c:[1, -1], d:[2, 9]}), {a:[1, 0], d:[2, 3]}); assert.deepEqual(cleanLog(null), {}); assert.deepEqual(cleanLog('no'), {});}
console.log(miles+' miles and '+keys+' keys checked.\n'+spread.join('\n')+'\nTimes caught in a 100-key mile: '+JSON.stringify(caught));
