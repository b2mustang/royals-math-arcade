// The story of the Sleeping City, told in moving pictures: how it vanished, and where it had been all along. The map
// shows the beginning, and the Great Heart's last beat leads into the ending.
import {painting} from './painted-art.mjs';
import {TAU, clamp, lerp, ell, paint, line, vertical, rr, poly, SKIES, ROOFS, makeCityArt, drawNight, makeCity, house, gear, glow, townsfolk, drawFace, drawLion, drawParty, drawLeo, windingKey, text} from './city-art.mjs';
import {ease, out} from './isles-kit.mjs';
import {playStory} from './story-player.mjs';

const night = (c, S, art, ground, more = {}) => drawNight(c, art, {W:S.W, H:S.H, k:S.k, t:S.t, quiet:S.quiet, ground:S.H * ground, ...more});
const spot = (u, a, long = 1) => ease(clamp((u - a) / long));
const cityOf = (S, name, stone, lit) => {
  const image = painting(lit ? 'city/skyline-awake.png' : 'city/skyline-asleep.png');
  if (image) return image;
  S.city ||= {};
  return S.city[name] ||= makeCity(420, 170, stone, lit, S.dpr);
};
// Light the skyline from the west while the lion rises. The masks share one baseline.
function wakeCity(c, S, x, y, w, h, rise) {
  const lit = cityOf(S, 'day', SKIES.dawn.stone, 1);
  if (S.quiet || rise >= 1) {c.drawImage(lit, x, y, w, h); return;}
  c.drawImage(cityOf(S, 'blue', SKIES.dawn.stone, 0), x, y, w, h);
  for (let i = 0; i < 6; i++) {
    c.save(); c.globalAlpha *= clamp(rise * 7 - i);
    c.beginPath(); c.rect(x + w*i/6, y, w/6 + .5, h); c.clip();
    c.drawImage(lit, x, y, w, h); c.restore();
  }
}
const put = (c, S, img, x, y, s) => c.drawImage(img, x - 210 * s, y - 170 * s, 420 * s, 170 * s);
// The castle of Kingdom Heights, on its own hill. (x, y) is its foot.
function castle(c, x, y, s, stone, lit = 1) {
  for (const [dx, w, h, top] of [[-46, 34, 78, 'spire'], [46, 34, 78, 'spire'], [0, 66, 58, 'flat'], [0, 36, 108, 'spire']]) house(c, x + dx * s, y, w * s, h * s, {stone, roof:3, top, lit, seed:dx + 60 + h, edge:2 * s});
  for (const dx of [-46, 46, 0]) {const up = dx ? 78 + 27 : 108 + 29; line(c, x + dx * s, y - up * s, x + dx * s, y - (up + 20) * s, 2 * s, '#1b1733'); poly(c, [[x + dx * s, y - (up + 20) * s], [x + (dx + 18) * s, y - (up + 14) * s], [x + dx * s, y - (up + 8) * s]]); paint(c, '#e2574c', 1.4 * s);}
}
// Hills of green around Kingdom Heights.
function meadow(c, S, y, dark = 0) {
  const g = dark ? ['#2d5a6b', '#1c3b52', '#14283f'] : ['#8fd46a', '#4fa552', '#2b6e45']; c.beginPath(); c.moveTo(-4, S.H + 4); c.lineTo(-4, S.H * y); c.bezierCurveTo(S.W * .3, S.H * (y - .08), S.W * .6, S.H * (y + .07), S.W + 4, S.H * (y - .03)); c.lineTo(S.W + 4, S.H + 4); c.closePath(); c.fillStyle = vertical(c, S.H * (y - .06), S.H, g); c.fill();
}
// One huge paw print pressed into the grass: a pad and four toes. The crowd only sees an enormous hole.
function hole(c, x, y, q) {
  for (const grow of [1.12, 1]) {c.fillStyle = grow > 1 ? '#c9925a' : '#3a2436'; ell(c, x, y, q * grow, q * .42 * grow); c.fill(); for (let i = 0; i < 4; i++) {ell(c, x + (i - 1.5) * q * .56, y - q * (.5 + (i === 1 || i === 2 ? .13 : 0)), q * .25 * grow, q * .15 * grow); c.fill();}}
}
const rest = S => ({t:S.t, quiet:S.quiet});

const INTRO = [
  {sky:'dawn', next:'What happened to it?', text:'Long ago, a golden city stood right beside Kingdom Heights. Then one night it vanished, and left four enormous holes behind.',
    draw(c, S, art) {
      const gone = spot(S.u, 2, 1.4), y = S.H * .74; night(c, S, art, .66); meadow(c, S, .7); castle(c, S.W * (S.wide ? .15 : .17), y, (S.wide ? 1.1 : .72) * S.k, SKIES.day.stone);
      const cx = S.W * (S.wide ? .62 : .64), s = (S.wide ? 1.05 : .62) * S.k; c.globalAlpha = clamp(gone * 2); for (const [dx, dy, q] of [[-.17, .13, 34], [.02, .11, 31], [-.08, .23, 40], [.15, .22, 38]]) hole(c, cx + dx * S.W, S.H * (.7 + dy), q * S.k * (S.wide ? 1.15 : .72)); c.globalAlpha = 1;
      if (gone < 1) {c.save(); c.globalAlpha = 1 - gone; glow(c, cx, y - 60 * s, 230 * s, '#ffe08a', .7 * (1 - gone)); put(c, S, cityOf(S, 'gold', SKIES.day.stone, 1), cx, y + 34 * S.k - gone * 26 * S.k, s); c.restore();}
      if (gone > .2 && !S.quiet) for (let i = 0; i < 9; i++) {const a = i / 9 * TAU; ell(c, cx + Math.cos(a) * (60 + gone * 90) * s, y - 30 * s + Math.sin(a) * 40 * s, 22 * s * (1 - gone), 18 * s * (1 - gone)); c.fillStyle = '#fff3cfaa'; c.fill();}
      if (gone === 1) text(c, '?', cx + S.W * .02, S.H * .5 + (S.quiet ? 0 : Math.sin(S.t * 2) * 6 * S.k), 92 * S.k, '#fff');
    }},
  {sky:'moonlit', next:'Where does it lead?', text:'Nobody could work out where it had gone. Then Tally found a very old map at the back of the royal library…',
    draw(c, S, art) {
      const {W, H, k} = S, floor = H * .94; c.fillStyle = vertical(c, 0, H, ['#4a2f54', '#33203f', '#22152d']); c.fillRect(-10, -10, W + 20, H + 20);
      for (let row = 0; row < 3; row++) {const y = H * (.26 + row * .24); for (let i = 0, x = -6 * k; x < W; i++) {const w = (13 + (i * 7 + row * 5) % 12) * k, h = (44 + (i * 13 + row * 9) % 20) * k; rr(c, x, y - h, w, h, 2 * k); paint(c, [...ROOFS.flat(), '#8a5a2a'][(i * 5 + row * 3) % 9], 1.4 * k); x += w + ((i * 3) % 7 === 0 ? 14 : 1) * k;} rr(c, -10, y, W + 20, 11 * k, 2); paint(c, '#8a5a34', 2 * k);}
      c.fillStyle = '#5d3a2c'; c.fillRect(-10, floor - 16 * k, W + 20, H); glow(c, W * .5, H * .5, W * .4, '#ffcf7a', .6);
      const u = spot(S.u, .3, 1.1), mw = (S.wide ? 300 : 206) * k, mh = mw * .62, mx = W * (S.wide ? .6 : .57), my = H * .44; c.save(); c.translate(mx, my); c.rotate(-.05); c.scale(lerp(.1, 1, u), 1); rr(c, -mw / 2, -mh / 2, mw, mh, 8 * k); paint(c, vertical(c, -mh / 2, mh / 2, ['#fff1c9', '#eecf8c']), 3 * k);
      c.strokeStyle = '#a5713a'; c.lineWidth = 2.4 * k; c.setLineDash([9 * k, 7 * k]); c.beginPath(); c.moveTo(-mw * .36, mh * .26); c.bezierCurveTo(-mw * .2, -mh * .34, mw * .04, mh * .42, mw * .2, -mh * .02); c.stroke(); c.setLineDash([]); for (let i = 0; i < 3; i++) {c.beginPath(); c.arc((-.24 + i * .16) * mw, mh * (.36 - (i % 2) * .58), mw * .07, Math.PI, 0); c.stroke();}
      castle(c, -mw * .36, mh * .3, .36 * mw / 210, ['#e6c890', '#d9b06a', '#b98a48'], 0); c.save(); c.translate(mw * .27, mh * .16); c.scale(mw / 1500, mw / 1500); drawLion(c, -40, 90, 1, {quiet:true}); c.restore(); c.fillStyle = '#eecf8ca8'; c.fillRect(mw * .06, -mh * .22, mw * .42, mh * .52); line(c, mw * .2, -mh * .1, mw * .3, mh * .14, 6 * k, '#c8344c'); line(c, mw * .3, -mh * .1, mw * .2, mh * .14, 6 * k, '#c8344c'); c.restore();
      drawParty(c, W * (S.wide ? .22 : .33), floor, (S.wide ? 168 : 128) * k, {...rest(S), cheer:S.u > 1.6 ? .5 : 0});
    }},
  {sky:'midnight', next:'Is anyone awake?', text:'Leo, Tally and Dot cross the great desert. And there it is, half buried in the sand, with everybody fast asleep!',
    draw(c, S, art) {
      night(c, S, art, .6, {slide:S.quiet ? 0 : S.t * 10}); const s = (S.wide ? 1.5 : .82) * S.k, x = S.W * (S.wide ? .62 : .6), y = S.H * .73, sand = art.sky.sand; put(c, S, cityOf(S, 'blue', art.sky.stone, 0), x, y + 12 * S.k, s);
      c.beginPath(); c.moveTo(-5, S.H + 5); c.lineTo(-5, S.H * .82); c.bezierCurveTo(S.W * .2, S.H * .8, S.W * .3, S.H * .63, S.W * .5, S.H * .69); c.bezierCurveTo(S.W * .7, S.H * .75, S.W * .8, S.H * .58, S.W + 5, S.H * .73); c.lineTo(S.W + 5, S.H + 5); c.closePath(); c.fillStyle = vertical(c, S.H * .6, S.H, sand); c.fill(); c.lineWidth = 2 * S.k; c.strokeStyle = sand[0]; c.stroke();
      for (const [i, u] of [[0, .57], [1, .7], [2, .84], [3, .95]]) townsfolk(c, S.W * u, S.H * (.86 + (i % 2) * .06), (S.wide ? 74 : 54) * S.k, S.t + i, {color:i, quiet:S.quiet, face:-1});
      const u = out(clamp(S.u / 2.2)); drawParty(c, lerp(-.2, S.wide ? .25 : .28, u) * S.W, S.H * .93, (S.wide ? 138 : 104) * S.k, {...rest(S), run:u < .97});
    }},
  {sky:'midnight', next:'Wake up, city!', text:'Every morning, four great machines wound up the city’s Great Heart. All four have stopped. Can you wake the Sleeping City?',
    draw(c, S, art) {
      const {W, H, k} = S, x = W * .5, y = H * .42, q = (S.wide ? 92 : 66) * k; night(c, S, art, .5); c.fillStyle = '#0c1030a8'; c.fillRect(0, 0, W, H); glow(c, x, y, q * 3, '#ff9a5c', .5 + (S.quiet ? 0 : Math.sin(S.t * 2) * .12));
      for (const [i, key] of ['teal', 'gold', 'ruby', 'violet'].entries()) {const side = i < 2 ? -1 : 1, far = i % 3 ? 1 : 2, gx = x + side * q * (far === 2 ? 2.62 : 1.5), gy = y + (far === 2 ? -.18 : .62) * q, u = spot(S.u, .4 + i * .35, .7); gear(c, gx, gy, q * .56, 14, i * .4, ['#a9a3c8', '#6d6899', '#403c6c']); windingKey(c, gx, gy - q * .1, q * .42 * u, key, 0, true);}
      c.save(); c.translate(x, y); heartShape(c, q); paint(c, vertical(c, -q, q, ['#8d86b8', '#5c5790', '#38345f']), 4 * k); c.restore(); gear(c, x, y, q * .4, 16, .2, ['#a9a3c8', '#6d6899', '#403c6c']);
      drawParty(c, x, H * .96, (S.wide ? 122 : 96) * k, rest(S));
    }}
];
export function heartShape(c, q) {c.beginPath(); c.moveTo(0, q); c.bezierCurveTo(-q * 1.5, -q * .05, -q * .95, -q * 1.15, 0, -q * .45); c.bezierCurveTo(q * .95, -q * 1.15, q * 1.5, -q * .05, 0, q); c.closePath();}

const ENDING = [
  {sky:'predawn', next:'It has eyes?!', text:'The Great Heart beats again. The ground shakes, the sand slides away, and two enormous eyes blink open.', sounds:[[1.2, 'owl']],
    draw(c, S, art) {
      const {W, H, k} = S, r = (S.wide ? 138 : 104) * k, rise = spot(S.u, .4, 1.6), open = S.quiet ? 1 : spot(S.u, 2.1, .5) * (S.t % 4.3 < .16 ? .1 : 1), x = W * .5, y = lerp(H * 1.05, H * .47, rise), shake = !S.quiet && S.u < 2.2 ? Math.sin(S.t * 60) * 3 * k : 0; c.save(); c.translate(shake, 0);
      night(c, S, art, .62); drawFace(c, x, y, r, {...rest(S), open, cap:true, yawn:S.quiet ? 0 : spot(S.u, 3.2, .5) * (1 - spot(S.u, 4.6, .5))}); const sand = art.sky.sand; c.beginPath(); c.moveTo(-9, H + 9); c.lineTo(-9, H * .8); c.quadraticCurveTo(W * .25, H * .7, W * .5, H * .8); c.quadraticCurveTo(W * .75, H * .9, W + 9, H * .76); c.lineTo(W + 9, H + 9); c.closePath(); c.fillStyle = vertical(c, H * .74, H, sand); c.fill();
      if (!S.quiet && S.u < 3) for (let i = 0; i < 26; i++) {const v = (S.t * .8 + i * .137) % 1, px = x + ((i * 53) % 100 / 50 - 1) * r * 1.4; ell(c, px, y - r * .9 + v * r * 2.3, 4 * k, 6 * k); c.fillStyle = sand[0]; c.fill();}
      drawParty(c, W * (S.wide ? .15 : .24), H * .95, (S.wide ? 104 : 80) * k, {...rest(S), sad:S.u > .6 && S.u < 3}); c.restore();
    }},
  {sky:'dawn', next:'So why did he leave?', text:'The city was never lost at all. It was built on the back of a giant golden lion, and those four holes were his paw prints!', sounds:[[.3, 'victory']],
    draw(c, S, art) {
      const rise = spot(S.u, .5, 2.2), s = (S.wide ? S.W / 1060 : S.W / 800), x = S.W * .46, y = S.H * .94; night(c, S, art, .7); const L = drawLion(c, x, y, s, {...rest(S), rise, open:1, smile:1, cap:rise < .7, wag:rise === 1}), w = (L.right - L.left), k2 = w / 420; wakeCity(c, S, L.left, L.back - 170 * k2 + 5 * s, w, 170 * k2, rise);
      if (!S.quiet && rise < 1 && rise > 0) for (let i = 0; i < 34; i++) {const v = (S.t * .9 + i * .173) % 1; ell(c, lerp(L.left - 60 * s, L.right + 130 * s, i * 37 % 100 / 100), L.back + v * 200 * s, 4 * S.k, 7 * S.k); c.fillStyle = '#ffe0a0'; c.fill();}
    }},
  {sky:'day', next:'Take us home!', text:'He only lay down for a little nap. That was a thousand years ago! Now it’s time to carry everyone home.',
    draw(c, S, art) {
      const s = S.wide ? S.W / 1050 : S.W / 840, walk = S.quiet ? 0 : S.u * 70, x = S.W * .46, y = S.H * .95; night(c, S, art, .74, {slide:walk * 3}); const L = drawLion(c, x, y, s, {...rest(S), rise:1, open:1, smile:1, walk}), w = L.right - L.left, k2 = w / 420; c.drawImage(cityOf(S, 'day', SKIES.dawn.stone, 1), L.left, L.back - 170 * k2 + 5 * s, w, 170 * k2);
      drawParty(c, L.head.x - 4 * s, L.head.y - 98 * s, (S.wide ? 74 : 54) * S.k, {...rest(S), cheer:.5});
    }},
  {sky:'day', next:'The end', text:'Kingdom Heights has its golden neighbor back. And at bedtime, the whole city gets a gentle, rumbling purr.',
    draw(c, S, art) {
      const {W, H, k} = S, floor = H * .95, s = S.wide ? W / 1500 : W / 1050; night(c, S, art, .6); meadow(c, S, .7); castle(c, W * (S.wide ? .13 : .14), H * .74, (S.wide ? 1.05 : .62) * k, SKIES.day.stone);
      const L = drawLion(c, W * (S.wide ? .63 : .58), H * .8, s, {...rest(S), open:S.quiet ? 0 : S.t % 5 < 3.4 ? 1 : 0, smile:1, wag:1}), w = L.right - L.left, k2 = w / 420; c.drawImage(cityOf(S, 'day', SKIES.dawn.stone, 1), L.left, L.back - 170 * k2 + 5 * s, w, 170 * k2);
      drawParty(c, W * (S.wide ? .34 : .3), floor, (S.wide ? 150 : 112) * k, {...rest(S), cheer:.5}); for (const [i, u] of [[0, .56], [1, .68], [2, .8], [3, .92]]) townsfolk(c, W * u, floor - (i % 2) * 14 * k, (S.wide ? 76 : 56) * k, S.t + i, {awake:1, color:i, quiet:S.quiet, face:i % 2 ? -1 : 1});
    }}
];
export const PAGES = {intro:INTRO, ending:ENDING, both:[...INTRO, ...ENDING]};
export function mountStory(host, {which, ...more}) {return playStory(host, {pages:PAGES[which], make:(name, S) => makeCityArt(name, S.k, S.dpr), ...more});}
