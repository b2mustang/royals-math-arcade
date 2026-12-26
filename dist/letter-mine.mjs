// Route 3, the Crystal Mine: phrases and sentences. Leo and Dot ride in two carts, and every right key gives them a
// push, so a steady beat makes a smooth ride. Each word lights a lamp and each sentence ends with a hop over a gap.
import {clamp, lerp, seeded, line, ell, poly, rr, paint, vertical, createBackdrop, crystal, mineLamp, cart, leo, drawDot, mailbox} from './letter-art.mjs';
import {createRun, controls, poster} from './letter-kit.mjs';

// LAND is the room after a gap for both carts to touch down.
const PUSH = 42, GAP = 128, LAND = 172, HUES = [['#8ffff0', '#1f8fa8'], ['#e5c6ff', '#8a57e0'], ['#ffc7e2', '#d8457f'], ['#fff0a0', '#e59a2c']];
export function mountMine(host, mile, api) {
  const runs = [], lamps = []; let edge = 0; const r = seeded(mile.items.length * 71 + mile.items[0].length);
  mile.items.forEach((text, i) => {const a = edge, b = a + LAND + text.length * PUSH + 24; runs.push({a, b}); [...text].forEach((ch, p) => {if (ch === ' ' || p === text.length - 1) lamps.push({x:a + LAND + (p + 1) * PUSH - (p === text.length - 1 ? 34 : 0), item:i, pos:p + 1, lit:0});}); edge = b + GAP;});
  const stop = edge + LAND + 20, box = stop + 165, gems = Array.from({length:Math.ceil((box + 900) / 150)}, (_, i) => ({x:i * 150 - 300 + r() * 90, s:44 + r() * 46, hue:HUES[Math.floor(r() * 4)], front:r() > .72}));
  const back = createBackdrop('climb/castles/4-crystal-mines/backdrop.jpg', {top:.4, sky:['#123247', '#1d5a6b'], shade:'rgba(10,16,44,.28)'});
  let x = LAND, v = 0, item = 0, pos = 0, over = null, hop = -1;
  const S = api.sound, screen = () => st.W * (st.wide ? .37 : .42), at = wx => screen() + (wx - x) * st.k, rail = wx => st.H - 66 * st.k - (Math.sin(wx / 230) * 11 + Math.sin(wx / 97 + 1) * 5) * st.k;
  // How high a cart at wx is in the middle of its hop.
  const lift = wx => {for (const q of runs) {const u = (wx - q.b + 10) / (GAP + 20); if (u > 0 && u < 1) return Math.sin(Math.PI * u) * 44 * st.k;} return 0;}, tilt = wx => lift(wx) ? -(lift(wx + 6) - lift(wx - 6)) / 12 / st.k * .3 : (rail(wx + 14) - rail(wx - 14)) / 28 / st.k;
  const st = createRun(host, api, mile, {
    words:true, art:() => {back.resize(); return {};}, ground:() => st.H - 46 * st.k, edge:gone => screen() - lerp(196, 420, gone) * st.k,
    hit(h) {
      if (h.last) {item = h.item + 1; pos = 0; st.mail(item);} else {item = h.item; pos = h.pos + 1;}
      const lamp = lamps.find(l => l.item === h.item && l.pos === h.pos + 1); if (lamp) lamp.typed = true;
    },
    miss() {st.pose('no', .45);}, finish(done) {over = done;},
    step(dt) {
      const goal = item >= mile.items.length ? stop : runs[item].a + LAND + pos * PUSH, left = goal - x; v += (Math.max(0, Math.min(left * 3.4, 1500)) * (api.reduced ? 1.5 : 1) - v) * Math.min(1, dt * 6); if (lift(x)) v = Math.max(v, 380); const dx = Math.min(Math.max(0, left), v * dt); x += dx; st.slide(dx * st.k);
      for (const l of lamps) if (l.typed && !l.lit && x > l.x - 60) {l.lit = st.now || .001; S.tick(); st.sparkle(at(l.x), rail(l.x) - 74 * st.k, 7, {speed:70, q:3, colors:['#ffe27a', '#ffb84a']});}
      runs.forEach((q, i) => {if (i > hop && x > q.b - 6) {hop = i; S.whoosh(); st.later(.32, () => {S.play('land', {volume:.35}); if (!st.reduced) st.drops(screen(), rail(x), 9, '#ffd36a', {up:170, wide:90, q:3});});}});
      if (v > 300 && Math.random() < dt * 9) st.drops(screen() - 20 * st.k, rail(x) - 3 * st.k, 1, '#ffd36a', {up:120, q:3});
      if (over && left < 4 && !post.sent) post.send(door, over);
    },
    draw(c) {
      const {W, H, k, now, dpr} = st, quiet = api.reduced; back.draw(c, W, H, x / box, dpr);
      for (const g of gems) if (!g.front) {const px = screen() + (g.x - x * .62) * k; if (px > -90 * k && px < W + 90 * k) crystal(c, px, H - 34 * k, g.s * k, g.hue, .35);}
      c.fillStyle = vertical(c, H - 60 * k, H, ['#1a2540', '#0b1024']); c.beginPath(); c.moveTo(-5, H + 5); for (let i = 0; i <= 24; i++) {const px = i / 24 * (W + 10) - 5, wx = px / k + x * .8; c.lineTo(px, H - (36 + Math.sin(wx / 60) * 5 + Math.sin(wx / 23) * 3) * k);} c.lineTo(W + 5, H + 5); c.closePath(); c.fill();
      const from = x - screen() / k - 60, to = from + W / k + 120, solid = wx => !runs.some(q => wx > q.b + 6 && wx < q.b + GAP - 6);
      // The trestle: posts and braces, sleepers, then the rails.
      for (let i = Math.floor(from / 88); i * 88 < to; i++) {const wx = i * 88; if (!solid(wx) || wx > stop + 90) continue; const px = at(wx), y = rail(wx) + 6 * k; for (const [w, color] of [[9, '#120c22'], [5.6, '#7a4d2c']]) {line(c, px, y, px, H + 9, w * k, color); if (solid(wx + 88) && wx + 88 < stop + 90) line(c, px, y + 14 * k, px + 88 * k, H - 6 * k, w * .6 * k, color);}}
      for (let i = Math.floor(from / 24); i * 24 < to; i++) {const wx = i * 24; if (!solid(wx) || wx > stop + 90) continue; rr(c, at(wx) - 5 * k, rail(wx) + 1 * k, 10 * k, 9 * k, 2 * k); paint(c, '#8f5f38', 1.4 * k);}
      const ends = [-900, ...runs.flatMap(q => [q.b + 6, q.b + GAP - 6]), stop + 90]; for (let i = 0; i < ends.length; i += 2) {const a = Math.max(from, ends[i]), b = Math.min(to, ends[i + 1]); if (b <= a) continue; for (const [w, color] of [[7, '#1b1733'], [3.6, '#cdd8ee']]) {c.beginPath(); for (let wx = a; wx < b; wx += 12) c.lineTo(at(wx), rail(wx)); c.lineTo(at(b), rail(b)); c.lineWidth = w * k; c.strokeStyle = color; c.stroke();}}
      // A crystal glows at the bottom of each gap.
      runs.forEach((q, i) => {const px = at(q.b + GAP / 2); if (px > -90 * k && px < W + 90 * k) crystal(c, px, H + 4 * k, 58 * k, HUES[i % 4], .8);});
      for (const l of lamps) {const px = at(l.x); if (px > -90 * k && px < W + 90 * k) mineLamp(c, px, rail(l.x) + 3 * k, k, l.lit ? clamp((now - l.lit) * 5) * (quiet ? 1 : .92 + Math.sin(now * 7 + l.x) * .08) : 0);}
      // The station, with a buffer and a mailbox.
      const sx = at(stop + 96); if (sx < W + 120 * k) {const y = rail(stop + 96); rr(c, sx, y - 22 * k, 260 * k, H, 5 * k); paint(c, vertical(c, y - 22 * k, H, ['#8a6a55', '#4a3548']), 3 * k); rr(c, sx - 14 * k, y - 46 * k, 15 * k, 50 * k, 4 * k); paint(c, '#d8405a', 2.4 * k); mailbox(c, at(box), y - 21 * k, 100 * k, post.flag, post.flag);}
      const act = st.acting(), turn = x / 13, dog = x - 126, cheer = act.move === 'cheer'; line(c, at(x - 58), rail(x) - lift(x) - 24 * k, at(dog + 58), rail(dog) - lift(dog) - 24 * k, 4 * k, '#2a2140');
      cart(c, at(dog), rail(dog) - lift(dog), k * .92, tilt(dog), turn, g => drawDot(g, act.move === 'hurt' ? 'scared' : v > 200 || lift(dog) || cheer ? 'cheer' : 'stand', 0, -34, 80, {t:now, quiet, face:1}), ['#c9854a', '#7d4a26']);
      cart(c, at(x), rail(x) - lift(x), k * .92, tilt(x), turn, g => leo(g, 0, -28, 116, {t:now, quiet, shadow:false, bag:false, ...(act.move === 'idle' ? {move:lift(x) ? 'cheer' : 'idle', k:.4} : act)}));
      for (const g of gems) if (g.front) {const px = screen() + (g.x - x * 1.25) * k, span = W + 400 * k, qx = ((px % span) + span) % span - 200 * k; crystal(c, qx, H + 12 * k, g.s * .8 * k, g.hue, .2);}
      if (v > 420 && !quiet) for (let i = 0; i < 6; i++) {const u = (now * 2.6 + i * .37) % 1; line(c, W * (1 - u), H - (90 + i * 22) * k, W * (1 - u) + 80 * k, H - (90 + i * 22) * k, 2.4 * k, '#bff6ff55');}
      post.draw(c, {x:screen() + 20 * k, y:rail(x) - 100 * k}, door());
    }
  });
  const post = poster(st, S), door = () => ({x:at(box) - 18 * st.k, y:rail(stop + 96) - 100 * st.k});
  st.start(); return controls(st, '<span>Try to keep an even beat. A steady typist gets a smooth ride!</span>');
}
