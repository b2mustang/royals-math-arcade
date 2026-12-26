// Route 5, The Great Blot: a bit of everything, with the most of whatever this player finds tricky. He spits ink, and each
// right key bats it back and makes him hiccup up some mail. On the last page nobody fights at all: Leo writes him a letter.
import {clamp, lerp, line, ell, rr, paint, vertical, createBackdrop, drawBlot, puddle, leo, lamb, keycap, envelope, feather, star, glow, INK} from './letter-art.mjs';
import {createRun, controls, ease, out} from './letter-kit.mjs';
import {mountStory} from './letter-story.mjs';

const PAGES = 5;
export function mountBlot(host, mile, api) {
  const page = mile.index, gentle = page === PAGES - 1, single = page === 0, total = mile.items.reduce((n, s) => n + s.length, 0), S = api.sound;
  const back = createBackdrop('climb/castles/7-sunken-library/backdrop.jpg', {top:.55, wide:1.02, sky:['#17324f', '#2b6b7d'], shade:gentle ? 'rgba(255,196,120,.12)' : 'rgba(20,10,50,.22)'});
  let shots = [], mail = [], hits = 0, item = 0, spat = 0, squash = 0, oops = -9, gulp = -9, over = null, wrong = -9, swings = 0, wins = -9, pile = 0;
  const foot = () => st.H - 40 * st.k, him = () => ({x:st.W * (st.wide ? .74 : .72), y:st.H - 34 * st.k, s:(st.wide ? 96 : 80) * st.k * (1 - (page + hits / total) / PAGES * .24)}), leoX = () => st.W * (st.wide ? .24 : .22), blob = () => ({x:leoX() + (st.wide ? 128 : 104) * st.k, y:foot() - 84 * st.k});
  const blue = () => gentle ? lerp(.36, 1, hits / total) : (page + hits / total) / PAGES * .4, full = () => 1 - (page + hits / total) / PAGES;
  // Leo bats the ink back; when it lands, some letters come out.
  function bat(big, at = blob()) {
    swings++; st.pose('attack', big ? .42 : .3); S.play('sword-swing', {volume:big ? .4 : .2}); const from = {...at}, turn = swings;
    st.run(big ? .34 : .26, u => {const to = him(); shots = shots.filter(s => s.id !== turn); if (u < 1) shots.push({id:turn, x:lerp(from.x, to.x - to.s * .5, u), y:lerp(from.y, to.y - to.s * .8, u) - Math.sin(Math.PI * u) * 46 * st.k, q:(big ? 17 : 10) * st.k});}, () => {
      const p = him(); oops = st.now; squash = big ? .24 : .11; S.pop(); if (big) S.play('coin', {volume:.4}); st.drops(p.x - p.s * .5, p.y - p.s * .8, big ? 12 : 5, '#5a3cc0', {up:220, q:5});
      for (let i = 0; i < (big && !single ? 3 : 1); i++) cough(i * .07);
    });
  }
  function cough(delay) {const n = pile++; mail.push({t0:st.now + delay, n, from:null});}
  const st = createRun(host, api, mile, {
    words:!single, paper:gentle ? 'lr-parchment' : '', delay:900, fanfare:gentle ? false : undefined, title:gentle ? 'Dear Blot…' : undefined, praise:gentle ? 'The mail is home, and so is the Blot!' : 'Hic! Out comes the mail!',
    art:() => {back.resize(); return {};}, ground:null, edge:null,
    hit(h) {
      hits++; st.mail(single ? hits : h.item + (h.last ? 1 : 0));
      if (gentle) {gulp = st.now; if (h.last) {item++; st.sparkle(leoX() + 60 * st.k, foot() - 74 * st.k, 10); wins = st.now; S.play('correct', {volume:.45});} return;}
      if (single) {bat(true); spat = st.now;} else if (h.last || h.char === ' ') {bat(true); spat = st.now;} else if (h.pos % 2) bat(false);
    },
    miss() {wrong = st.now; if (!gentle) st.pose('no', .4);},
    caught() {gulp = st.now;},
    finish(done) {over = done; if (gentle) {S.play('leo-cheer', {volume:.7}); st.pose('cheer', 1.6); st.later(1.7, ending);} else st.later(.9, () => {st.pose('cheer', 1.4); done();});},
    step(dt) {squash = Math.max(0, squash - dt * .9);},
    draw(c) {
      const {W, H, k, now, dpr} = st, quiet = api.reduced, y = foot(), p = him(), near = st.ink.share ? 1 - st.gap : 0; back.draw(c, W, H, .5, dpr);
      // The floor of the old library, with the ink spreading over it.
      c.fillStyle = vertical(c, y - 24 * k, H, gentle ? ['#9a7358', '#4d3547'] : ['#5b5f8e', '#262a55']); c.fillRect(-9, y - 24 * k, W + 18, H); for (let i = 0; i < 4; i++) line(c, -9, y - 24 * k + i * i * 7 * k + 2 * k, W + 9, y - 24 * k + i * i * 7 * k + 2 * k, 2 * k, '#1b173355');
      const reach = lerp(p.s * 1.5, p.x - leoX() - 34 * k, near); if (!gentle) {c.save(); c.translate(p.x - reach * .42, y + 6 * k); puddle(c, 0, 0, reach * 2, now, quiet); c.restore();}
      // The mail he has given back piles up behind Leo.
      const heap = Math.min(16, Math.round((page * 5 + hits / total * 5) * (gentle ? .8 : .7))); for (let i = 0; i < heap; i++) {const row = i < 7 ? 0 : i < 12 ? 1 : 2, n = i - [0, 7, 12][row]; envelope(c, (18 + n * 20 + row * 10) * k, y + (8 - row * 13) * k, 34 * k, ((i * 37) % 11 - 5) * .06);}
      const act = st.acting(), since = now - oops, sad = gentle && item < 2, love = gentle ? (over ? 'happy' : item < 1 ? 'sad' : item < 3 ? 'curious' : 'happy') : since < .55 ? 'oops' : 'grin';
      drawBlot(c, p.x, p.y, p.s, {t:now, quiet, mood:love, mail:gentle ? 0 : full(), blue:blue(), squash, open:gentle ? 0 : since < .5 ? .9 : single || now - spat < .3 ? .35 : near * .6, tear:sad ? 1 : 0, look:[-.8, gentle ? .1 : 0], arms:over && gentle ? 1 : 0});
      if (gentle) {
        // A little writing desk. Leo writes, and the Blot leans in to look.
        const dx = leoX() + 78 * k; lamb(c, over ? 'cheer' : 'stand', leoX() - 62 * k, y + 4 * k, 54 * k); leo(c, leoX(), y, 124 * k, {t:now, quiet, bag:false, ...(act.move === 'idle' && !over ? {move:'aim', k:.5} : act)});
        glow(c, dx, y - 70 * k, 90 * k, '#ffd27a', .45); rr(c, dx - 42 * k, y - 50 * k, 88 * k, 11 * k, 3 * k); paint(c, '#a5682f', 2.4 * k); for (const s of [-34, 36]) {rr(c, dx + s * k, y - 40 * k, 7 * k, 42 * k, 2 * k); paint(c, '#7a4a25', 2 * k);}
        c.save(); c.translate(dx - 2 * k, y - 53 * k); c.transform(1, 0, -.35, 1, 0, 0); rr(c, -26 * k, -20 * k, 52 * k, 22 * k, 2 * k); paint(c, '#fff6dc', 1.8 * k); for (let i = 0; i < mile.items.length; i++) if (i < item || (i === item && st.track.pos)) line(c, -20 * k, (-16 + i * 3.8) * k, lerp(-20, 20, i < item ? 1 : st.track.pos / mile.items[item].length) * k, (-16 + i * 3.8) * k, 1.6 * k, '#24358c'); c.restore();
        const jig = quiet ? 0 : clamp(1 - (now - gulp) * 7), q = {x:dx + (-16 + (st.track.done ? 40 : st.track.pos / Math.max(1, mile.items[Math.min(item, mile.items.length - 1)].length) * 36)) * k, y:y - 60 * k - jig * 4 * k}; c.save(); c.translate(q.x, q.y); c.rotate(.4 + jig * .14); feather(c, 58 * k); c.restore();
        if (now - wins < 1.1) {const u = (now - wins) / 1.1; for (let i = 0; i < 3; i++) heart(c, p.x + (i - 1) * 40 * k, p.y - p.s * 1.7 - u * 34 * k - (i % 2) * 12 * k, 11 * k * Math.sin(Math.PI * u), '#ff8fb8', k);}
      } else {
        lamb(c, act.move === 'hurt' ? 'scared' : act.move === 'cheer' ? 'cheer' : 'stand', leoX() - 78 * k, y + 2 * k, 50 * k); leo(c, leoX(), y, 128 * k, {t:now, quiet, ...(act.move === 'idle' ? {move:'guard', k:.5} : act)});
        // The next blob of ink floats in and waits to be hit.
        if (!st.track.done) {
          const u = quiet ? 1 : out(clamp((now - spat) / .3)), b = blob(), from = {x:p.x - p.s * .3, y:p.y - p.s * .6}, x = lerp(from.x, b.x, u), z = lerp(from.y, b.y, u) - Math.sin(Math.PI * u) * 40 * k + (quiet ? 0 : Math.sin(now * 3) * 5 * k), q = (single ? 40 : 26) * k * lerp(.4, 1, u);
          for (let i = 0; i < 9; i++) {const a = i / 9 * Math.PI * 2 + now * .6, d = q * (.94 + Math.sin(now * 5 + i * 2) * (quiet ? 0 : .07)); ell(c, x + Math.cos(a) * d * .8, z + Math.sin(a) * d * .8, q * .34, q * .34); c.fillStyle = INK; c.fill();} for (let i = 0; i < 9; i++) {const a = i / 9 * Math.PI * 2 + now * .6; ell(c, x + Math.cos(a) * q * .74, z + Math.sin(a) * q * .74, q * .3, q * .3); c.fillStyle = '#3f2791'; c.fill();}
          ell(c, x, z, q * .84, q * .84); c.fillStyle = '#4c30a6'; c.fill(); ell(c, x - q * .34, z - q * .5, q * .2, q * .13, -.6); c.fillStyle = '#ffffff80'; c.fill();
          if (single) keycap(c, x, z, (st.wide ? 47 : 50) * k * lerp(.5, 1, u), mile.items[st.track.item], {upper:true, hot:.7 + (quiet ? 0 : Math.sin(now * 5) * .3), shake:clamp(.5 - (now - wrong))});
        }
      }
      for (const s of shots) {ell(c, s.x, s.y, s.q, s.q); paint(c, '#5a3cc0', 2 * k); ell(c, s.x - s.q * .3, s.y - s.q * .3, s.q * .25, s.q * .25); c.fillStyle = '#ffffff80'; c.fill();}
      // Hiccuped mail flies over to the heap.
      mail = mail.filter(m => now - m.t0 < .95); for (const m of mail) {const u = clamp((now - m.t0) / .95); if (u <= 0) continue; const tx = (30 + (m.n * 29) % 90) * k; envelope(c, lerp(p.x - p.s * .1, tx, ease(u) * .3 + u * .7), lerp(p.y - p.s * .5, y - 6 * k, u) - Math.sin(Math.PI * u) * (120 + (m.n * 17) % 40) * k, 34 * k, u * 7 * (m.n % 2 ? -1 : 1));}
      if (since < .5 && !gentle) {const u = since / .5; for (let i = 0; i < 3; i++) star(c, p.x + (i - 1) * 34 * k, p.y - p.s * 1.55 - u * 26 * k, 8 * k * (1 - u), u * 4 + i, '#ffd044');}
    }
  });
  // Nothing creeps up while Leo writes the letter.
  if (gentle) st.ink.share = 0;
  let story = null;
  function ending() {
    if (st.dead) return; st.destroy(); host.className = 'qs-host is-story'; host.replaceChildren();
    story = mountStory(host, {which:'ending', reduced:api.reduced, sound:S, done() {story.destroy(); S.fanfare(); over();}});
  }
  st.start();
  return {...controls(st, gentle ? '<span>No rush on this one. Write it nicely!</span>' : undefined), destroy() {st.destroy(); story?.destroy();}, key:event => story ? false : st.key(event)};
}
export function heart(c, x, y, q, color, k = 1) {
  if (q <= 0) return; c.beginPath(); c.moveTo(x, y + q); c.bezierCurveTo(x - q * 1.5, y - q * .05, x - q * .95, y - q * 1.15, x, y - q * .45); c.bezierCurveTo(x + q * .95, y - q * 1.15, x + q * 1.5, y - q * .05, x, y + q); c.closePath(); paint(c, color, 1.8 * k);
}
