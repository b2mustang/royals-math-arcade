// Route 4, Market Street: names, numbers and marks. The ink has washed the addresses off, so each envelope has to be
// written again before Leo can post it. Then whoever lives there comes to the window to say thank you.
import {NEIGHBORS} from './letter-words.mjs';
import {clamp, lerp, line, ell, rr, paint, vertical, wrap, glow, createBackdrop, cottage, HOUSE, painting, loadNeighbors, leo, lamb, envelope, mineLamp, star, INK} from './letter-art.mjs';
import {createRun, controls, ease, out} from './letter-kit.mjs';

const APART = 345, SIZE = .9;
export function mountStreet(host, mile, api) {
  const doors = mile.doors.map((n, i) => ({who:NEIGHBORS[n], x:300 + i * APART, open:0, mail:0})), back = createBackdrop('keys/ch1-farm-dawn.jpg', {top:.05, sky:['#8fd0ff', '#ffe9c0']}); loadNeighbors(doors.map(d => d.who.id));
  let x = 30, v = 0, phase = 0, written = 0, house = 0, busy = false, over = null;
  const S = api.sound, foot = () => st.H - 26 * st.k, curb = () => st.H - 58 * st.k, screen = () => st.W * (st.wide ? .4 : .5), at = wx => screen() + (wx - x) * st.k, slot = d => ({x:at(d.x) + (HOUSE.door.x - 105) * SIZE * st.k, y:curb() - 42 * SIZE * st.k});
  function deliver() {
    const d = doors[house]; busy = true; d.mail = st.now || .001; st.pose('throw', .55); S.whoosh();
    st.later(.42, () => {
      if (st.dead) return; S.play('correct', {volume:.6}); d.open = st.now; const p = slot(d); st.sparkle(p.x, p.y, 14); st.mail(house + 1); api.say('<b>'+d.who.name+':</b> “'+d.who.thanks+'”', 'right');
      st.later(house === doors.length - 1 ? .9 : .5, () => {busy = false; house++; if (house === doors.length) {st.pose('cheer', 1.8); S.play('leo-cheer', {volume:.7}); over?.();}});
    });
  }
  const st = createRun(host, api, mile, {
    words:true, paper:'lr-envelope', art:() => {back.resize(); return {};}, ground:() => foot(), edge:gone => screen() - lerp(90, 400, gone) * st.k, delay:1200,
    hit(h) {if (h.last) written = h.item + 1;}, miss() {st.pose('no', .45);}, finish(done) {over = done;},
    step(dt) {
      const goal = doors[Math.min(house, doors.length - 1)].x - 96, left = goal - x; v += (Math.min((330 + (written - house) * 160) * (api.reduced ? 1.6 : 1), Math.max(0, left * 7)) - v) * Math.min(1, dt * 12); const dx = Math.min(Math.max(0, left), v * dt); x += dx; phase += dx / 17; st.slide(dx * st.k);
      if (!busy && house < written && left < 5) deliver();
    },
    draw(c) {
      const {W, H, k, now, dpr} = st, quiet = api.reduced, y = curb(); back.draw(c, W, H, x / (doors.length * APART), dpr);
      c.fillStyle = vertical(c, y - 40 * k, y, ['#8fcf70', '#5a9e55']); c.fillRect(-9, y - 26 * k, W + 18, 40 * k);
      // The street: a stone curb, then cobbles.
      c.fillStyle = vertical(c, y, H, ['#b9b0c9', '#8b82a5']); c.fillRect(-9, y, W + 18, H - y + 9); c.fillStyle = 'rgba(74,62,102,.34)'; for (let row = 0; row < 4; row++) for (let i = -1; i * 34 * k < W + 40 * k; i++) {rr(c, i * 34 * k - wrap(x * k + row * 17 * k, 34 * k) + 34 * k, y + (13 + row * 14) * k, 30 * k, 11 * k, 4 * k); c.fill();}
      rr(c, -9, y - 5 * k, W + 18, 13 * k, 2); paint(c, '#d8d0e4', 2 * k);
      const near = Math.floor((x - screen() / k) / APART) - 1; for (let i = Math.max(-2, near); at(300 + i * APART) < W + 200 * k; i++) {
        const d = doors[i], hx = at(300 + i * APART), s = SIZE * k, seed = ((i * 3 + 1) % 10 + 10) % 10, lit = Boolean(d?.open), art = cottage(st.sprite, seed, lit), left = hx - 105 * s, top = y - HOUSE.h * s;
        c.drawImage(art.canvas, left, top, HOUSE.w * s, HOUSE.h * s); mineLamp(c, hx + 172 * k, y + 2 * k, k * 1.15, i < house ? 1 : 0); if (!d) continue;
        const w = HOUSE.window, wx = left + w.x * s, wy = top + w.y * s;
        // The neighbor pops up at the window.
        if (lit) {
          const u = out(clamp((now - d.open) / .35)), img = painting('architect/villagers/'+d.who.id+'.png'), q = 86 * s, wave = quiet ? 0 : Math.sin(now * 5) * .04; c.save(); c.beginPath(); c.rect(wx - w.w / 2 * s, top, w.w * s, (w.y + w.h / 2) * s); c.clip(); c.translate(wx, wy + w.h / 2 * s + lerp(q, 0, u)); c.rotate(wave);
          if (img) {const h = q * img.naturalHeight / img.naturalWidth; c.drawImage(img, -q / 2, -h * .94, q, h);} c.restore();
          for (let n = 0; n < 7; n++) {ell(c, wx + (-32 + n * 11) * s, wy + (w.h / 2 + 3) * s, 5.5 * s, 5 * s); paint(c, ['#ff7a9a', '#ffd044', '#fff'][n % 3], 1.3 * s);} const t = clamp((now - d.open) / 1.6); if (t < 1 && !quiet) star(c, wx + 46 * s, wy - (30 + t * 34) * s, 9 * s * Math.sin(Math.PI * t), t * 3, '#ffd044');
        } else if (i === house) {const p = slot(d); glow(c, p.x, p.y + 4 * k, 58 * k, '#ffe27a', .5 + (quiet ? 0 : Math.sin(now * 4) * .25));}
      }
      const act = st.acting(), run = act.move === 'idle' ? clamp(v / 170) : 0; lamb(c, act.move === 'hurt' ? 'scared' : act.move === 'cheer' ? 'cheer' : 'stand', screen() - 74 * k, foot() + 2 * k - (quiet ? 0 : Math.abs(Math.sin(phase * 1.3)) * 7 * k * run), 50 * k);
      leo(c, screen(), foot(), 120 * k, {t:now, quiet, run, phase, ...act});
      const d = doors[house]; if (d?.mail) {const u = clamp((now - d.mail - .1) / .32), p = slot(d); if (u < 1) envelope(c, lerp(screen() + 26 * k, p.x, ease(u)), lerp(foot() - 82 * k, p.y, u) - Math.sin(Math.PI * u) * 34 * k, 36 * k * (1 - u * .3), u * 6);}
      if (!mile.numbers) return;
      // Leo's next door is marked, however far off it is.
      const p = d && slot(d); if (p && p.x > W - 20 * k) {c.save(); c.translate(W - 26 * k, foot() - 60 * k); c.beginPath(); c.moveTo(-9 * k, -13 * k); c.lineTo(11 * k, 0); c.lineTo(-9 * k, 13 * k); c.closePath(); paint(c, '#ffd044', 2.4 * k, INK); c.restore();}
    }
  });
  st.start(); return controls(st);
}
