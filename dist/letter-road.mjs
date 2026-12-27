// Route 1, Meadow Road: single keys. Everything on the ground belongs to the left paw and everything in the air to the
// right one. Leo runs to the next thing and waits there; each right key clears the way, and typing ahead makes him dash.
import {isLeft} from './letter-engine.mjs';
import {clamp, lerp, seeded, line, LANDS, countryside, createBackdrop, loadFarm, leo, crate, plank, blotling, puddle, balloon, parcel, kite, hangingSign, mailbox, keycap, envelope, star} from './letter-art.mjs';
import {createRun, controls, poster, ease} from './letter-kit.mjs';

// He waits REACH short of a crate. His blade lands when it is BLOW ahead of him, WINDUP seconds after he starts to swing.
const GAP = 205, REACH = 84, BLOW = 64, WINDUP = .15, GROUND = ['crate', 'blotling', 'puddle'], AIR = ['balloon', 'kite', 'sign'];
const COLORS = [['#ff8fb0', '#d43d63'], ['#7fd0ff', '#2f7fd8'], ['#ffd76a', '#ee9a2c'], ['#a5e88a', '#42a35c'], ['#c9a6ff', '#7b4bd0']];
export function mountRoad(host, mile, api) {
  const r = seeded(mile.items.length * 31 + mile.items.join('').charCodeAt(3)), things = []; let ground = Math.floor(r() * 3), air = Math.floor(r() * 3);
  mile.items.forEach((char, i) => {const low = isLeft(char); things.push({char, low, kind:low ? GROUND[ground++ % 3] : AIR[air++ % 3], x:320 + i * GAP, color:COLORS[i % 5], typed:0, broke:0, wrong:-9});});
  const box = things.at(-1).x + 250, back = createBackdrop(mile.index > 2 ? 'keys/ch1-farm-sunset.jpg' : 'keys/ch1-farm-dawn.jpg', {top:.1, sky:mile.index > 2 ? ['#ff9d86', '#ffd9a0'] : ['#8fd0ff', '#fff0c8']});
  let x = 0, v = 0, phase = 0, up = false, typed = 0, over = null, freed = 0; loadFarm();
  const S = api.sound, foot = () => st.H - 34 * st.k, screen = () => st.W * (st.wide ? .3 : .27), at = wx => screen() + (wx - x) * st.k, high = () => foot() - 132 * st.k;
  const jumping = o => o.kind !== 'crate' && o.kind !== 'blotling';
  // Leo leaves the ground for puddles and for anything in the air, and lands on the far side.
  const lift = () => {for (const o of things) if (o.typed && jumping(o)) {const u = (x - o.x + 88) / 176; if (u > 0 && u < 1) return Math.sin(Math.PI * u) * (o.low ? 62 : 74) * st.k;} return 0;};
  const airborne = () => {const o = things.find(o => o.typed && jumping(o) && x > o.x - 88 && x < o.x + 88); return o ? (x - o.x + 88) / 176 : null;};
  function clear(o) {
    o.broke = st.now; freed++; st.mail(freed); const sx = at(o.x), y = foot();
    if (o.kind === 'crate') {st.burst(sx - 14 * st.k, y - 46 * st.k); S.clunk(); S.play('steel-swing', {volume:.35}); st.drops(sx, y - 40 * st.k, 8, '#c9864a', {up:230, wide:50});}
    else if (o.kind === 'blotling') {st.burst(sx - 10 * st.k, y - 42 * st.k); S.pop(); st.drops(sx, y - 30 * st.k, 12, '#5a3cc0', {up:240, q:6});}
    else if (o.kind === 'puddle') S.whoosh();
    else {S.play(o.kind === 'sign' ? 'shield-block' : 'coin', {volume:.4}); st.sparkle(sx, high(), 10);}
  }
  const st = createRun(host, api, mile, {
    art:() => {back.resize(); return {land:mile.index > 2 ? LANDS.sunset : LANDS.morning, sprite:st.sprite};},
    ground:() => foot(), edge:gap => screen() - lerp(66, 330, gap) * st.k,
    hit(h) {things[h.item].typed = st.now || .001; typed = h.item + 1;},
    miss(h) {things[h.item].wrong = st.now; if (st.leo.move !== 'attack') st.pose('no', .45);},
    finish(done) {over = done;},
    step(dt) {
      const goal = typed < things.length ? things[typed].x - REACH - (jumping(things[typed]) ? 16 : 8) : box - 92, behind = things.filter(o => o.typed && !o.broke).length, top = (300 + behind * 250) * (api.reduced ? 1.6 : 1), left = goal - x;
      v += (Math.min(top, Math.max(0, left * 7)) - v) * Math.min(1, dt * 12); const dx = Math.min(Math.max(0, left), v * dt); x += dx; phase += dx / 17; st.slide(dx * st.k);
      const sky = airborne() !== null; if (sky !== up) {up = sky; st.puff(screen(), foot() + 2 * st.k, 7, {wide:56, color:'#f2dcae'});} else if (!sky && v > 60) st.stepped(phase, screen() - 14 * st.k, foot() + 2 * st.k);
      for (const o of things) {
        if (!o.typed || o.broke) continue; const d = o.x - x;
        if (!jumping(o)) {if (!o.swung && d < Math.max(REACH + 9, BLOW + v * WINDUP)) {o.swung = st.now; st.pose('attack', .36); S.play('sword-swing', {volume:.3});} if (o.swung && (d < BLOW - 14 || d < BLOW + 4 && st.now - o.swung >= WINDUP)) clear(o);} else if (d < (o.low ? 60 : 24)) clear(o);
      }
      if (over && left < 3 && !post.sent) post.send(door, over);
    },
    draw(c) {
      const {W, H, k, now, dpr} = st, y = foot(), quiet = api.reduced; back.draw(c, W, H, x / box, dpr); countryside(c, st.art, {W, H, y:y - 46 * k, k, t:now, scroll:x * k, quiet});
      if (v > 520 && !quiet) for (let i = 0; i < 7; i++) {const u = (now * 2.4 + i * .37) % 1; line(c, W * (1 - u), y - (24 + i * 23) * k, W * (1 - u) + 90 * k, y - (24 + i * 23) * k, 2.6 * k, '#ffffff66');}
      mailbox(c, at(box), y, 104 * k, post.flag, post.flag);
      for (const [i, o] of things.entries()) {
        const sx = at(o.x), gone = o.broke ? (now - o.broke) / .6 : 0; if (sx < -140 * k || sx > W + 140 * k || gone > 1.6) continue; const next = i === typed, hot = next ? .65 + (quiet ? 0 : Math.sin(now * 5) * .35) : 0, shake = clamp(.5 - (now - o.wrong)), cap = (st.wide ? 47 : 54) * k, bob = quiet ? 0 : Math.sin(now * 2 + i) * 4 * k, show = {hot, shake, upper:!mile.strict};
        if (o.low) {
          if (o.kind === 'crate') {if (!gone) {crate(c, sx, y, 62 * k); keycap(c, sx, y - 31 * k, cap, o.char, show);} else for (let n = 0; n < 4; n++) {const g = Math.min(1, gone); c.globalAlpha = 1 - g; plank(c, sx + (n - 1) * 56 * k * g + 20 * k, y - (24 + n * 9) * k - Math.sin(g * 2.6) * 76 * k, 46 * k, g * (3 + n) * (n % 2 ? -1 : 1)); c.globalAlpha = 1;}}
          else if (o.kind === 'blotling') {if (gone < 1) blotling(c, sx, y, 60 * k, now + i, quiet, clamp(gone * 2)); if (!gone) keycap(c, sx, y - 92 * k + bob * .4, cap, o.char, show);}
          else {puddle(c, sx, y - 1 * k, 122 * k, now + i, quiet); if (!gone) keycap(c, sx, y - 50 * k + bob, cap, o.char, show);}
        } else {
          const up = high() + bob;
          if (o.kind === 'balloon') {if (!gone) {line(c, sx, up - 66 * k, sx, up - 18 * k, 1.6 * k, '#ffffffc0'); balloon(c, sx, up - 88 * k, 50 * k, o.color, now, quiet); parcel(c, sx, up, 64 * k); keycap(c, sx, up + 3 * k, cap, o.char, show);} else {const g = Math.min(1, gone * 1.4); c.globalAlpha = 1 - g; balloon(c, sx + g * 30 * k, up - 88 * k - g * 130 * k, 50 * k, o.color, now, quiet); c.globalAlpha = 1;}}
          else if (o.kind === 'kite') {const g = Math.min(1, gone); c.globalAlpha = 1 - g; if (!gone) {c.beginPath(); c.moveTo(sx, up); c.quadraticCurveTo(sx + 24 * k, up + 70 * k, sx + 66 * k, y - 24 * k); c.lineWidth = 1.6 * k; c.strokeStyle = '#ffffffb0'; c.stroke();} kite(c, sx + g * 120 * k, up - g * 120 * k, 78 * k, o.color, now, quiet); c.globalAlpha = 1; if (!gone) keycap(c, sx, up - 4 * k, cap, o.char, show);}
          else {hangingSign(c, sx, y, 138 * k, k, gone && gone < 1 ? gone * 16 : 0); if (!gone) keycap(c, sx, y - 138 * k + 33 * k, cap, o.char, show); else star(c, sx, y - 105 * k, 14 * k, 0, '#ffd044');}
        }
        // The freed letter hops into the bag.
        if (gone && gone < .75) {const u = gone / .75; envelope(c, lerp(sx, screen(), ease(u)), lerp(o.low ? y - 60 * k : high(), y - 40 * k, u) - Math.sin(Math.PI * u) * 60 * k, 30 * k * (1 - u * .4), u * 5);}
      }
      const act = st.acting(), sky = airborne(), run = clamp(v / 170); leo(c, screen(), y, 118 * k, {t:now, quiet, run:sky === null ? run : 0, phase, lift:lift(), mood:st.mood(), ...(sky !== null && act.move === 'idle' ? {move:'jump', k:sky} : act)});
      post.draw(c, {x:screen() + 24 * k, y:y - 80 * k}, door());
    }
  });
  const post = poster(st, S), door = () => ({x:at(box) - 18 * st.k, y:foot() - 82 * st.k});
  st.start(); return controls(st);
}
