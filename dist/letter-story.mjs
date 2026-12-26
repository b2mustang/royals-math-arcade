// The story of Leo's Letter Run, told in moving pictures: how the king's mail was gobbled up, and why. The map shows the
// beginning, and the last page of the Great Blot leads into the ending.
import {TAU, clamp, lerp, ell, rr, line, poly, paint, vertical, star, glow, createSprites, createBackdrop, loadNeighbors, loadPainting, painting, LANDS, countryside, drawBlot, inkWave, leo, friend, envelope, keycap, mailbox, stamp, crown, cottage, HOUSE, feather} from './letter-art.mjs';
import {drawParty} from './city-art.mjs';
import {NEIGHBORS} from './letter-words.mjs';
import {ease, out} from './letter-kit.mjs';
import {playStory} from './story-player.mjs';

const spot = (u, a, long = 1) => ease(clamp((u - a) / long)), rest = S => ({t:S.t, quiet:S.quiet});
const PLACES = {
  dawn:{path:'keys/ch1-farm-dawn.jpg', top:.1, wide:1.02, sky:['#8fd0ff', '#fff0c8']}, sunset:{path:'keys/ch1-farm-sunset.jpg', top:.1, wide:1.02, sky:['#ff9d86', '#ffd9a0']},
  library:{path:'climb/castles/7-sunken-library/backdrop.jpg', top:.55, wide:1.02, sky:['#17324f', '#2b6b7d'], shade:'rgba(12,8,44,.45)'}, post:{path:'climb/castles/7-sunken-library/backdrop.jpg', top:.5, wide:1.02, sky:['#c98a5a', '#7a4a3a'], shade:'rgba(150,84,30,.42)'}
};
const make = (name, S) => {const p = PLACES[name], back = createBackdrop(p.path, p); return {sprite:createSprites(S.dpr * Math.max(1, S.k)), back, land:name === 'sunset' ? LANDS.sunset : LANDS.morning, sky:(c, S) => back.draw(c, S.W, S.H, .5, S.dpr)};};
const grass = (c, S, y, colors = ['#93d667', '#4c9a4c', '#2c6a42']) => {c.beginPath(); c.moveTo(-5, S.H + 5); c.lineTo(-5, S.H * y); c.bezierCurveTo(S.W * .3, S.H * (y - .06), S.W * .65, S.H * (y + .05), S.W + 5, S.H * (y - .02)); c.lineTo(S.W + 5, S.H + 5); c.closePath(); c.fillStyle = vertical(c, S.H * (y - .05), S.H, colors); c.fill();};
const boards = (c, S, y, colors) => {c.fillStyle = vertical(c, S.H * y, S.H, colors); c.fillRect(-9, S.H * y, S.W + 18, S.H); for (let i = 0; i < 4; i++) line(c, -9, S.H * y + (i * i * 9 + 1) * S.k, S.W + 9, S.H * y + (i * i * 9 + 1) * S.k, 2 * S.k, '#1b173355');};
// A heap of mail, `n` letters wide at the bottom.
function heap(c, x, y, s, n, k = 1) {let i = 0; for (let row = 0; n - row * 2 > 0; row++) for (let j = 0; j < n - row * 2; j++) {i++; if (i / (n * n * .3) > k * 1.05) return; envelope(c, x + (j - (n - row * 2 - 1) / 2) * s * .72, y - s * .3 - row * s * .42, s, ((i * 37) % 11 - 5) * .05, {seal:i % 4 ? '#d8405a' : '#3f7fd8'});}}
const bunting = (c, S, y) => {const n = Math.round(S.W / (46 * S.k)), sag = u => S.H * y + Math.sin(Math.PI * (u * 3 % 1)) * 18 * S.k; c.beginPath(); for (let i = 0; i <= 60; i++) c.lineTo(i / 60 * S.W, sag(i / 60)); c.lineWidth = 2.4 * S.k; c.strokeStyle = '#1b1733'; c.stroke(); for (let i = 0; i < n; i++) {const u = (i + .5) / n, x = u * S.W, z = sag(u); poly(c, [[x - 13 * S.k, z], [x + 13 * S.k, z], [x, z + 25 * S.k]]); paint(c, ['#ff8fb0', '#ffd044', '#7fd0ff', '#81e6af', '#c8a4ff'][i % 5], 1.6 * S.k);}};
const person = (c, id, x, y, h, a = 0) => {const img = painting('architect/villagers/'+id+'.png'); if (!img) return; const w = h * img.naturalWidth / img.naturalHeight; c.save(); c.translate(x, y); c.rotate(a); c.drawImage(img, -w / 2, -h, w, h); c.restore();};

const INTRO = [
  {sky:'dawn', next:'That’s a lot of mail!', text:'Tomorrow is the Royal Jubilee! The king has written a letter to every single person in the kingdom, and Leo is the royal courier.',
    draw(c, S, art) {
      const {W, H, k} = S, y = H * .93, wide = S.wide; art.sky(c, S); grass(c, S, .77); bunting(c, S, .09);
      const u = spot(S.u, .2, 1.8); heap(c, W * (wide ? .69 : .73), y + 2 * k, (wide ? 58 : 44) * k, wide ? 9 : 7, u); mailbox(c, W * (wide ? .93 : .93), y, (wide ? 120 : 84) * k, 1); drawParty(c, W * (wide ? .27 : .3), y, (wide ? 172 : 132) * k, {...rest(S), cheer:S.u > 1.6 ? .5 : 0});
    }},
  {sky:'library', next:'What is that?!', text:'But late that night, something wobbled out of the biggest inkwell in the castle…', sounds:[[1.1, 'pop']],
    draw(c, S, art) {
      const {W, H, k} = S, y = H * .92, x = W * .53, q = (S.wide ? 104 : 80) * k, up = spot(S.u, .9, 1.6); art.sky(c, S); boards(c, S, .82, ['#4a4a80', '#1d1f48']); heap(c, W * (S.wide ? .16 : .15), y + 4 * k, (S.wide ? 50 : 34) * k, S.wide ? 6 : 5); glow(c, x, y - q, q * 2.6, '#a98aff', .5);
      c.save(); c.beginPath(); c.rect(0, 0, W, y - q * .84); c.clip(); drawBlot(c, x, y - q * .62 + (1 - up) * q * 1.7, q * .86, {...rest(S), mood:S.u > 3 ? 'grin' : 'curious', look:[Math.sin(S.t * .8) * .8, 0]}); c.restore();
      // The inkwell stands in front of him.
      c.beginPath(); c.moveTo(x - q * .92, y - q * .84); c.lineTo(x + q * .92, y - q * .84); c.bezierCurveTo(x + q * 1.5, y - q * .5, x + q * 1.34, y, x + q * 1.05, y); c.lineTo(x - q * 1.05, y); c.bezierCurveTo(x - q * 1.34, y, x - q * 1.5, y - q * .5, x - q * .92, y - q * .84); c.closePath(); paint(c, vertical(c, y - q * .84, y, ['#c9e2ff', '#7a9ad0', '#435a94']), 3.4 * k); ell(c, x - q * .82, y - q * .42, q * .1, q * .22, .3); c.fillStyle = '#ffffff90'; c.fill();
      rr(c, x - q * 1.04, y - q * .98, q * 2.08, q * .2, q * .1); paint(c, '#ffcf5a', 3 * k); rr(c, x - q * .46, y - q * .56, q * .92, q * .38, q * .05); paint(c, '#fff3d6', 2.4 * k); crown(c, x, y - q * .36, q * .3);
      if (!S.quiet) for (let i = 0; i < 5; i++) {const v = (S.t * .7 + i * .2) % 1; ell(c, x + (i - 2) * q * .4, y - q - Math.sin(v * Math.PI) * q * .5 * up, 5 * k * (1 - v), 6 * k * (1 - v)); c.fillStyle = '#4a2ea8'; c.fill();}
    }},
  {sky:'library', next:'Not the mail!', text:'The Great Blot gobbled up all the mail. Then he hiccuped, and letters flew to every corner of the kingdom!', sounds:[[.9, 'pop'], [1.9, 'pop'], [2.9, 'pop']],
    draw(c, S, art) {
      const {W, H, k} = S, y = H * .93, x = W * .5, q = (S.wide ? 132 : 98) * k, hic = S.quiet ? 0 : Math.max(0, Math.sin(S.u * TAU)) ** 6; art.sky(c, S); boards(c, S, .82, ['#4a4a80', '#1d1f48']); glow(c, x, y - q, q * 2.4, '#a98aff', .4);
      const flying = 'jubilee kingdom'.split('').filter(q => q !== ' '); drawBlot(c, x, y, q, {...rest(S), mood:'grin', mail:1, open:.4 + hic * .6, squash:hic * .12, look:[Math.sin(S.t) * .6, -.4]});
      flying.forEach((char, i) => {const v = S.quiet ? .7 : clamp(S.u * .45 - i * .06), a = -Math.PI * (.08 + .84 * ((i * 5) % 14) / 13), d = lerp(q * .5, W * (S.wide ? .43 : .42), out(v)), py = clamp(y - q * .8 + Math.sin(a) * Math.min(d, H * .56) + (S.quiet ? 0 : Math.sin(S.t * 2 + i) * 6 * k), (S.wide ? 56 : 44) * k, H * .84); if (v > 0) keycap(c, x + Math.cos(a) * d, py, (S.wide ? 44 : 32) * k * Math.min(1, v * 3), char, {alpha:Math.min(1, v * 4)});});
    }},
  {sky:'sunset', next:'Let’s run!', text:'Only a quick pair of paws can set the letters free again. Leo’s paws… and yours!',
    draw(c, S, art) {
      const {W, H, k} = S, run = S.quiet ? 0 : S.t * 330, y = H * .9; art.sky(c, S); countryside(c, art, {W, H, y:y - 46 * k, k, t:S.t, scroll:run, quiet:S.quiet});
      inkWave(c, W * (S.wide ? .27 : .3), y, H, k * (S.wide ? 1.25 : 1), S.t, S.quiet, .6); const s = (S.wide ? 158 : 118) * k, x = W * (S.wide ? .52 : .56); friend(c, {move:'run', scared:true}, x - s * .82, y + 2 * k, s * .56, {t:S.t, quiet:S.quiet, run:S.quiet ? 0 : 1, phase:S.t * 15 + 1}); leo(c, x, y, s, {...rest(S), run:S.quiet ? 0 : 1, phase:S.t * 15, mood:{feel:'whoa', much:.9}});
      ['r', 'u', 'n'].forEach((char, i) => keycap(c, W * (S.wide ? .7 : .74) + i * (S.wide ? 66 : 38) * k, H * .42 + (S.quiet ? 0 : Math.sin(S.t * 3 + i) * 7 * k), (S.wide ? 58 : 36) * k, char, {upper:true, hot:S.quiet ? .5 : Math.max(0, Math.sin(S.t * 3 - i))}));
    }}
];
const ENDING = [
  {sky:'library', next:'Not ever?', text:'Nobody had ever written to the Blot before. Not one letter, in his whole inky life. He only wanted some mail of his own.',
    draw(c, S, art) {
      const {W, H, k} = S, y = H * .92, q = (S.wide ? 112 : 84) * k, x = W * (S.wide ? .66 : .67), glad = spot(S.u, 1.8, 1.2); art.sky(c, S); boards(c, S, .82, ['#5b5290', '#262457']); glow(c, x, y - q, q * 2.4, '#ffd27a', .5);
      drawBlot(c, x, y, q, {...rest(S), mood:glad < .5 ? 'curious' : 'happy', blue:lerp(.55, .8, glad), tear:1 - glad, arms:.62, look:[-.2, .8]}); envelope(c, x, y - q * .3, q * .62, Math.sin(S.quiet ? 0 : S.t * 1.6) * .05, {seal:'#ff7fa8'}); drawParty(c, W * (S.wide ? .24 : .25), y, (S.wide ? 142 : 98) * k, {...rest(S), wide:S.wide ? 1 : .8});
    }},
  {sky:'library', next:'Every last one!', text:'So he gave it all back. Hic! Hic! HIC! Out came the king’s mail, right down to the very last stamp.', sounds:[[.4, 'pop'], [1, 'pop'], [1.6, 'pop'], [2.4, 'spark']],
    draw(c, S, art) {
      const {W, H, k} = S, y = H * .92, q = (S.wide ? 108 : 84) * k, x = W * .5, hic = S.quiet ? 0 : Math.max(0, Math.sin(S.u * TAU * 1.6)) ** 5; art.sky(c, S); boards(c, S, .82, ['#5b5290', '#262457']); heap(c, W * (S.wide ? .2 : .14), y + 4 * k, (S.wide ? 52 : 32) * k, S.wide ? 8 : 5, spot(S.u, .6, 3)); heap(c, W * (S.wide ? .82 : .87), y + 4 * k, (S.wide ? 52 : 32) * k, S.wide ? 8 : 5, spot(S.u, .9, 3));
      drawBlot(c, x, y, q, {...rest(S), mood:'happy', blue:1, open:.3 + hic * .7, squash:hic * .14, arms:1}); for (let i = 0; i < 16; i++) {const v = S.quiet ? (i + .5) / 16 : (S.t * .5 + i / 16) % 1, side = i % 2 ? 1 : -1, far = W * (.14 + (i * 7 % 10) / 10 * .28); envelope(c, x + side * far * v, y - q * .5 - Math.sin(Math.PI * v) * H * (.42 + (i % 4) * .06) + v * q * .3, 40 * k, v * 7 * side, {alpha:Math.min(1, v * 6, (1 - v) * 8)});}
    }},
  {sky:'post', next:'What about the party?', text:'And now the Royal Post Office has the best ink keeper in the land. He never, ever runs dry.',
    draw(c, S, art) {
      const {W, H, k} = S, y = H * .95, q = (S.wide ? 104 : 78) * k, x = W * (S.wide ? .64 : .62), desk = H * .74; art.sky(c, S); boards(c, S, .86, ['#9a6b48', '#5a3a32']);
      // Pigeonholes full of letters.
      const cols = S.wide ? 5 : 4, cw = (S.wide ? 74 : 50) * k; for (let i = 0; i < cols * 3; i++) {const px = W * .04 + (i % cols) * cw, py = H * .12 + Math.floor(i / cols) * cw * .82; rr(c, px, py, cw, cw * .82, 3 * k); paint(c, '#5a3526', 3 * k, '#c98a4f'); if (i % 4 !== 2) for (let n = 0; n < 2 + i % 2; n++) envelope(c, px + cw * (.4 + n * .1), py + cw * .5 - n * 4 * k, cw * .62, (n - .5) * .16);}
      for (let i = 0; i < 3; i++) stamp(c, W * (S.wide ? .87 : .9), H * (.17 + i * .19), (S.wide ? 58 : 38) * k, (S.wide ? 66 : 43) * k, g => {const w = (S.wide ? 58 : 38) * k, h = (S.wide ? 66 : 43) * k; g.fillStyle = ['#ffd98a', '#9fd8ff', '#ffb3cc'][i]; g.fillRect(0, 0, w, h); crown(g, w / 2, h / 2, w * .5);}, {a:(i - 1) * .08});
      drawBlot(c, x, desk + 14 * k, q, {...rest(S), mood:'happy', blue:1, hat:true, quill:false, arms:.8}); rr(c, -20, desk, W + 40, 15 * k, 3); paint(c, '#c9864a', 3 * k); c.fillStyle = vertical(c, desk + 15 * k, y, ['#8f5a34', '#64402a']); c.fillRect(-20, desk + 14 * k, W + 40, H); for (let i = 0; i < 7; i++) {rr(c, (i + .12) * W / 7, desk + 28 * k, W / 7 * .76, H * .3, 5 * k); paint(c, null, 2 * k, '#4a2f22');}
      heap(c, W * (S.wide ? .4 : .32), desk + 2 * k, 38 * k, 4); const w = (S.wide ? 1 : .8) * k; c.save(); c.translate(W * (S.wide ? .82 : .86), desk); rr(c, -15 * w, -26 * w, 30 * w, 26 * w, 6 * w); paint(c, '#2f6fe0', 2.4 * w); rr(c, -11 * w, -33 * w, 22 * w, 9 * w, 3 * w); paint(c, '#ffcf5a', 2 * w); c.translate(4 * w, -32 * w); c.rotate(.3); feather(c, 62 * w); c.restore();
    }},
  {sky:'sunset', next:'The end', text:'Everyone came to the Royal Jubilee, and the Blot had a seat right next to the cake. Guess who wrote all the thank-you letters?', sounds:[[.3, 'spark'], [1.5, 'spark']],
    draw(c, S, art) {
      const {W, H, k} = S, y = H * .95, wide = S.wide; art.sky(c, S); grass(c, S, .74, art.land.grass);
      if (!S.quiet) for (let i = 0; i < 5; i++) {const v = (S.t * .42 + i * .21) % 1, fx = W * (.12 + (i * .37) % .8), fy = H * (.18 + (i % 3) * .08); for (let n = 0; n < 14; n++) {const a = n / 14 * TAU; star(c, fx + Math.cos(a) * v * 62 * k, fy + Math.sin(a) * v * 62 * k + v * v * 20 * k, 7 * k * (1 - v), a, ['#ffd044', '#ff8fb0', '#8fe0ff', '#b8f59a', '#e0b8ff'][i]);}}
      bunting(c, S, .07); const houses = wide ? [.06, .94] : [.02, .98]; houses.forEach((u, i) => {const s = (wide ? .92 : .56) * k, a = cottage(art.sprite, i ? 4 : 1, true); c.drawImage(a.canvas, W * u - 105 * s, H * .8 - HOUSE.h * s, HOUSE.w * s, HOUSE.h * s);});
      const ids = NEIGHBORS.map(n => n.id), back = wide ? [.16, .25, .34, .43, .72, .81, .9] : [.12, .3, .48, .72, .9]; back.forEach((u, i) => person(c, ids[(i * 5) % 12], W * u, H * .87 - (S.quiet ? 0 : Math.abs(Math.sin(S.t * 4 + i * 1.7)) * 9 * k), (wide ? 108 : 70) * k));
      // They look over a hedge full of flowers.
      c.beginPath(); c.moveTo(-9, H * .93); c.lineTo(-9, H * .83); const puffs = Math.round(W / (44 * k)); for (let i = 0; i < puffs; i++) c.arc((i + .5) * W / puffs, H * .835, W / puffs * .56, Math.PI, 0); c.lineTo(W + 9, H * .93); c.closePath(); paint(c, vertical(c, H * .78, H * .93, ['#6cb35a', '#2f7050']), 2.6 * k); for (let i = 0; i < puffs * 2; i++) {ell(c, (i + .4) * W / puffs / 2, H * (.835 + (i * 7 % 5) * .012), 3.6 * k, 3.6 * k); c.fillStyle = ['#ff8fb0', '#ffd044', '#fff'][i % 3]; c.fill();}
      // The table, with a cake.
      const tx = W * (wide ? .57 : .56), tw = (wide ? 190 : 120) * k, ty = y - (wide ? 58 : 42) * k, s = tw / 190; const q = (wide ? 88 : 60) * k; drawBlot(c, W * (wide ? .77 : .81), y, q, {...rest(S), mood:'happy', blue:1, hat:true, quill:false, arms:1});
      rr(c, tx - tw / 2, ty, tw, y - ty, 6 * k); paint(c, vertical(c, ty, y, ['#fffaf0', '#e8d8ea']), 2.6 * k); for (let i = 0; i < 6; i++) {c.beginPath(); c.arc(tx - tw / 2 + (i + .5) * tw / 6, ty, tw / 12, 0, Math.PI); paint(c, i % 2 ? '#ff9bbd' : '#ffd98a', 1.8 * k);} for (const [w, h, up, color] of [[92, 32, 0, '#ffb3cc'], [66, 28, 32, '#fff3dc'], [40, 24, 60, '#ffb3cc']]) {rr(c, tx - w / 2 * s, ty - (up + h) * s, w * s, h * s, 6 * s); paint(c, color, 2.2 * k); rr(c, tx - w / 2 * s, ty - (up + h) * s, w * s, 8 * s, 4 * s); c.fillStyle = '#fff'; c.fill();} crown(c, tx, ty - 95 * s, 26 * s);
      drawParty(c, W * (wide ? .3 : .27), y, (wide ? 150 : 100) * k, {...rest(S), cheer:.5, wide:wide ? 1 : .84});
    }}
];
export const PAGES = {intro:INTRO, ending:ENDING, both:[...INTRO, ...ENDING]};
export function mountStory(host, {which, ...more}) {for (const p of Object.values(PLACES)) loadPainting(p.path); if (which !== 'intro') loadNeighbors(NEIGHBORS.map(n => n.id)); return playStory(host, {pages:PAGES[which], make, ...more});}
