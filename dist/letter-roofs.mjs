// Route 2, The Rooftops: words. Each word hangs over a roof, one letter on each hook. A right key moves Leo along to the
// next letter, and the space bar makes him jump to the next roof.
import {clamp, lerp, seeded, line, poly, paint, createBackdrop, rooftop, chimney, leo, mailbox, keycap, envelope, fingerColor} from './letter-art.mjs';
import {createRun, controls, poster, ease} from './letter-kit.mjs';

const PITCH = 52, PAD = 40, SPACE = 104, START = 300, END = 430;
export function mountRoofs(host, mile, api) {
  const r = seeded(mile.items.length * 57 + mile.items[0].charCodeAt(0)), roofs = [{x:-START, w:START, up:0, seed:1, word:''}]; let edge = 0;
  mile.items.forEach((item, i) => {const word = item.trim(), w = word.length * PITCH + PAD * 2, x = edge + SPACE; roofs.push({x, w, up:Math.round(r() * 34), seed:i + 2, word, typed:[], wrong:-9, chimney:r() > .45}); edge = x + w;});
  roofs.push({x:edge + SPACE, w:END, up:10, seed:roofs.length + 1, word:''}); const box = edge + SPACE + 225, back = createBackdrop('climb/castles/2-sunset-spires/backdrop.jpg', {top:.35, sky:['#6b3f8f', '#ff9a7a']});
  const hook = (i, p) => roofs[i + 1].x + PAD + (p + .5) * PITCH, off = i => roofs[i].x + roofs[i].w - 26;
  let x = -110, v = 0, phase = 0, item = 0, pos = 0, over = null, landed = 0;
  const S = api.sound, screen = () => st.W * (st.wide ? .3 : .26), at = wx => screen() + (wx - x) * st.k, base = () => st.H - 74 * st.k, top = i => base() - roofs[i].up * st.k;
  // Which gap Leo is over, if he is over one: {i (the roof he left), u (how far across)}
  const gap = () => {for (let i = 0; i < roofs.length - 1; i++) {const a = off(i), b = roofs[i + 1].x + 26; if (x > a && x < b) return {i, u:(x - a) / (b - a)};} return null;};
  const under = () => {let i = 0; while (i < roofs.length - 1 && x >= roofs[i + 1].x + 26) i++; return i;}, foot = () => {const g = gap(); return g ? lerp(top(g.i), top(g.i + 1), g.u) : top(under());};
  const st = createRun(host, api, mile, {
    art:() => {back.resize(); return {};}, ground:() => base() + 4 * st.k, edge:gone => screen() - lerp(66, 330, gone) * st.k,
    hit(h) {
      if (h.last) {item = h.item + 1; pos = 0; S.play('jump', {volume:.35}); st.mail(item);} else {roofs[h.item + 1].typed[h.pos] = st.now || .001; pos = h.pos + 1;}
    },
    miss(h) {roofs[h.item + 1].wrong = st.now; st.pose('no', .45);},
    finish(done) {over = done;},
    step(dt) {
      const word = item < mile.items.length ? mile.items[item].trim() : '', goal = !word ? box - 92 : pos < word.length ? item === 0 && pos === 0 && !st.track.keys ? -66 : hook(item, pos) - 6 : off(item + 1);
      const left = goal - x, fast = gap() ? 460 : 0; v += (Math.min((260 + left * 1.7) * (api.reduced ? 1.6 : 1), Math.max(fast, left * 9)) - v) * Math.min(1, dt * 14); const dx = Math.min(Math.max(0, left), v * dt), before = under(); x += dx; phase += dx / 17; st.slide(dx * st.k);
      if (under() > before) {landed = st.now; S.play('land', {volume:.3}); st.drops(screen(), foot(), 5, '#ffe9d0', {up:90, wide:50, q:5});}
      if (over && left < 3 && !post.sent) post.send(door, over);
    },
    draw(c) {
      const {W, H, k, now, dpr} = st, quiet = api.reduced; back.draw(c, W, H, x / box, dpr);
      // A far-off row of roofs, dark against the sky.
      c.fillStyle = '#6b2a72'; for (let i = 0; i < 14; i++) {const w = (90 + (i * 47) % 60) * k, span = 14 * 118 * k, px = ((i * 118 * k - x * .3 * k) % span + span) % span - 130 * k, y = H - (96 + (i * 31) % 46) * k; poly(c, [[px, H], [px, y], [px + w * .5, y - 40 * k], [px + w, y], [px + w, H]]); c.fill();}
      roofs.forEach((roof, i) => {
        const px = at(roof.x), w = roof.w * k, y = top(i); if (px > W + 150 * k || px + w < -150 * k) return;
        if (roof.chimney) chimney(c, px + w * .34, y + 5 * k, k, now + i, quiet);
        const s = rooftop(st.sprite, roof.seed, roof.w, 190), dip = !quiet && i === under() && now - landed < .22 ? Math.sin((now - landed) / .22 * Math.PI) * 3 * k : 0; c.drawImage(s.canvas, px - 12 * k, y - 5 * k + dip, s.w * k, s.h * k);
        if (!roof.word) return;
        const high = y - 158 * k, sag = u => high + Math.sin(Math.PI * u) * 9 * k; for (const side of [14, roof.w - 14]) {line(c, at(roof.x + side), y + 2 * k, at(roof.x + side), high - 8 * k, 6.5 * k, '#1b1733'); line(c, at(roof.x + side), y + 2 * k, at(roof.x + side), high - 8 * k, 3.4 * k, '#c98a4f');}
        c.beginPath(); for (let n = 0; n <= 12; n++) {const u = n / 12; c.lineTo(lerp(at(roof.x + 14), at(roof.x + roof.w - 14), u), sag(u));} c.lineWidth = 2.2 * k; c.strokeStyle = '#1b1733'; c.stroke();
        [...roof.word].forEach((char, p) => {
          const hx = at(hook(i - 1, p)), hy = sag((hook(i - 1, p) - roof.x) / roof.w), done = roof.typed[p], next = item === i - 1 && pos === p, sway = quiet ? 0 : Math.sin(now * 2.2 + p + i) * .05;
          if (done) {poly(c, [[hx - 15 * k, hy], [hx + 15 * k, hy], [hx + Math.sin(sway * 3) * 9 * k, hy + 27 * k]]); paint(c, fingerColor(char), 1.8 * k); const u = (now - done) / .4; if (u < 1) envelope(c, lerp(hx, screen(), ease(u)), lerp(hy + 28 * k, y - 38 * k, u), 28 * k * (1 - u * .4), u * 5);}
          else keycap(c, hx + sway * 40 * k, hy + 25 * k, (st.wide ? 44 : 47) * k, char, {hot:next ? .65 + (quiet ? 0 : Math.sin(now * 5) * .35) : 0, shake:next ? clamp(.5 - (now - roof.wrong)) : 0});
        });
        // The space bar, waiting over the gap.
        const next = item === i - 1 && pos === roof.word.length; if (item <= i - 1) keycap(c, at(roof.x + roof.w + SPACE / 2), y - (62 + (quiet ? 0 : Math.sin(now * 3) * 4)) * k, 34 * k, ' ', {word:'space', hot:next ? .8 : 0, shake:next ? clamp(.5 - (now - roof.wrong)) : 0, alpha:next ? 1 : .75});
      });
      const last = roofs.length - 1; mailbox(c, at(box), top(last) + 3 * k, 104 * k, post.flag, post.flag);
      const g = gap(), act = st.acting(), jump = g && act.move !== 'hurt', y = foot() + 3 * k; leo(c, screen(), y, 106 * k, {t:now, quiet, run:!g && act.move === 'idle' ? clamp(v / 170) : 0, phase, lift:g ? Math.sin(Math.PI * g.u) * 52 * k : 0, shadow:!g, ...(jump ? {move:'jump', k:g.u} : act)});
      post.draw(c, {x:screen() + 24 * k, y:y - 72 * k}, door());
    }
  });
  const post = poster(st, S), door = () => ({x:at(box) - 18 * st.k, y:top(roofs.length - 1) - 80 * st.k});
  st.start(); return controls(st);
}
