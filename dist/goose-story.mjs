// The story of the Great Goose Chase, told in moving pictures: an empty cottage and a trail of paw prints, and what Fennel
// was really up to. The map shows the beginning, and the last dash of the chase leads into the ending.
import {TAU, INK, clamp, lerp, ell, paint, line, vertical, rr, poly, text, glow, makeFarm, drawFarm, driftLeaves, drawParty, feather, drawDot, tally, fennel, marigold, gosling, pawprint, egg, nest, clue, CLUES, acorns, barn, cottage, stall, bunting, basket, autumnTree, folk, loadFolk} from './goose-art.mjs';
import {painting} from './painted-art.mjs';
import {leo} from './letter-art.mjs';
import {ease, out} from './isles-kit.mjs';
import {playStory} from './story-player.mjs';

const KINDS = Object.keys(CLUES), rest = S => ({t:S.t, quiet:S.quiet}), spot = (u, a, long = 1) => ease(clamp((u - a) / long)), size = (S, wide, tall) => (S.wide ? wide : tall) * S.k;
const land = (c, S, art, ground, more = {}) => drawFarm(c, art, {W:S.W, H:S.H, k:S.k, t:S.t, quiet:S.quiet, ground:S.H * ground, scroll:0, trees:3, castle:true, ...more});
// A white picket fence from x to v, with its feet at y. `gap` leaves the garden gate open.
function fence(c, x, v, y, h, gap = null) {
  if (gap) {fence(c, x, gap[0], y, h); fence(c, gap[1], v, y, h); return;} const w = h * .24, n = Math.floor((v - x) / (w * 1.6)); for (const u of [.66, .3]) {rr(c, x, y - h * u, v - x, h * .12, 2); paint(c, '#f0dfc0', h * .03);}
  for (let i = 0; i <= n; i++) {const px = x + i * w * 1.6; poly(c, [[px, y], [px, y - h * .84], [px + w / 2, y - h], [px + w, y - h * .84], [px + w, y]]); paint(c, '#fffaf0', h * .03);}
}
// The villagers are painted from the waist up, so each stands behind something. `low` is where the something starts.
function neighbor(c, S, name, x, low, h, i = 0, happy = false) {
  const face = folk(name), hop = S.quiet || !happy ? 0 : Math.abs(Math.sin(S.t * 5 + i * 1.7)) * h * .07; if (!face) return; const w = h * face.width / face.height; c.save(); c.beginPath(); c.rect(x - w, low - h * 2, w * 2, h * 2); c.clip(); c.drawImage(face, x - w / 2, low - h * .9 - hop, w, h); c.restore();
}
// Inside the old barn, lit by one lantern.
function hayloft(c, S, warm = 1) {
  const {W, H, k} = S, floor = H * .78; c.fillStyle = vertical(c, 0, floor, ['#3a2030', '#6a3a34', '#8a5038']); c.fillRect(-10, -10, W + 20, H + 20); c.strokeStyle = '#2a162640'; c.lineWidth = 3 * k; for (let x = 0; x < W; x += 34 * k) {c.beginPath(); c.moveTo(x, 0); c.lineTo(x, floor); c.stroke();}
  for (const u of [.08, .92]) {rr(c, W * u - 13 * k, -10, 26 * k, floor + 12 * k, 3 * k); paint(c, '#5a3428', 2.4 * k);} rr(c, -10, H * .13, W + 20, 20 * k, 3 * k); paint(c, '#5a3428', 2.4 * k); c.fillStyle = vertical(c, floor, H, ['#c9943f', '#8a5a2c']); c.fillRect(-10, floor, W + 20, H - floor + 10); line(c, -10, floor, W + 10, floor, 2.4 * k, INK);
  for (let i = 0; i < 70; i++) {const x = i * 137 % 1000 / 1000 * W, y = floor + (i * 71 % 100) / 100 * (H - floor); line(c, x, y, x + (10 + i % 7 * 2) * k, y + (i % 5 - 2) * 2 * k, 1.8 * k, ['#ffe08a', '#e0ab4a', '#7a4a22'][i % 3]);}
  // A little window with the evening sky in it.
  const wx = W * (S.wide ? .2 : .24), wy = H * .34, q = size(S, 38, 26); rr(c, wx - q, wy - q, q * 2, q * 2, 4 * k); paint(c, vertical(c, wy - q, wy + q, ['#1c2458', '#7a5a8c']), 4 * k); for (const [dx, dy] of [[-.5, -.4], [.4, -.6], [.6, .3], [-.2, .2]]) {ell(c, wx + dx * q, wy + dy * q, 1.8 * k, 1.8 * k); c.fillStyle = '#fff'; c.fill();} line(c, wx - q, wy, wx + q, wy, 5 * k, '#5a3428'); line(c, wx, wy - q, wx, wy + q, 5 * k, '#5a3428'); if (warm) glow(c, W * .55, H * .55, W * .5, '#ffb84a', .5 * warm);
}
// The nest with everything Fennel fetched. `eggs` draws the five eggs, or the goslings once they hatch.
function bed(c, S, x, y, w, eggs) {
  const {k} = S; for (const [dx, a] of [[-.52, -.2], [.5, .3]]) clue(c, 'straw', x + dx * w, y + w * .02, w * .3, a); marigold(c, x - w * .02, y - w * .06, w * 1.3, {...rest(S), waist:true, mood:'hug', face:-1}); nest(c, x, y, w); eggs(); nest(c, x, y + w * .02, w, true); clue(c, 'blanket', x + w * .36, y - w * .02, w * .27, .16); clue(c, 'corn', x - w * .66, y + w * .1, w * .28); clue(c, 'lantern', x + w * .72, y + w * .06, w * .28 + (S.quiet ? 0 : Math.sin(S.t * 7) * .4 * k));
}

const INTRO = [
  {sky:'dawn', next:'Who took her?', text:'It’s the morning before the Harvest Fair, and Marigold, who runs it, is gone! Her front door is wide open, and there’s nothing on the path but one golden feather.',
    draw(c, S, art) {
      const {W, H, k} = S, y = H * .8; land(c, S, art, .56); autumnTree(c, art, W * .93, H * .66, 1.5 * k, 1, 'red'); cottage(c, W * (S.wide ? .66 : .67), y - 6 * k, size(S, 250, 172), {...rest(S), open:1}); for (let i = 0; i < 4; i++) {const u = i / 4, q = size(S, 34, 24) * (.7 + u * .4); ell(c, W * (S.wide ? .66 : .67) - u * W * .1, y + 6 * k + u * (H * .95 - y), q, q * .28); paint(c, '#d9c3a0', 1.6 * k, '#8a6a4a');} const f = spot(S.u, .5, 1.6), x = W * (S.wide ? .5 : .46); glow(c, x, y + 8 * k, 52 * k, '#ffe27a', .9); c.save(); c.translate(x + (S.quiet ? 0 : Math.sin(S.u * 3) * 26 * k * (1 - f)), lerp(H * .2, y + 20 * k, f)); c.rotate(.5 + (S.quiet ? 0 : Math.sin(S.u * 3) * .5 * (1 - f))); const plume = painting('goose/feather.png'), h = size(S, 54, 40);
      if (plume) c.drawImage(plume, -h*.23, -h, h*.46, h);
      else feather(c, h, ['#fff0a0', '#f0a82c', '#c47a14']); c.restore();
      fence(c, W * (S.wide ? .34 : .3), W * 1.02, H * .97, size(S, 50, 36), [W * (S.wide ? .44 : .4), W * (S.wide ? .62 : .68)]); drawParty(c, W * (S.wide ? .2 : .25), H * .95, size(S, 148, 106), {...rest(S), sad:true});
    }},
  {sky:'morning', next:'After that fox!', text:'There are paw prints by the gate, too. Everybody knows those paws. They belong to Fennel, the shy fox from the edge of the woods!', sounds:[[.5, 'tick'], [.75, 'tick'], [1, 'tick'], [1.25, 'tick']],
    draw(c, S, art) {
      const {W, H, k} = S; land(c, S, art, .54); const at = u => ({x:lerp(W * .34, W * .82, u), y:lerp(H * .93, H * .6, u) + Math.sin(u * 5) * 14 * k}); for (let i = 0; i < 9; i++) {if (S.u < .4 + i * .16) break; const u = i / 9, p = at(u), q = at(u + .05), a = Math.atan2(q.y - p.y, q.x - p.x) + Math.PI / 2; pawprint(c, p.x + Math.cos(a) * (i % 2 ? 9 : -9) * k * (1.2 - u * .7), p.y, size(S, 24, 18) * (1 - u * .55), a);}
      autumnTree(c, art, W * .86, H * .63, 1.7 * k, 2, 'orange'); const go = spot(S.u, 1.9, 1.1), fx = lerp(W * .93, W * 1.06, S.quiet ? .1 : go); fennel(c, fx, H * .68, size(S, 118, 80), {...rest(S), run:S.quiet ? 0 : 1, phase:S.t * 11, mood:'worried', look:S.u < 2.1 ? -1 : 0}); drawParty(c, W * (S.wide ? .22 : .28), H * .96, size(S, 150, 106), {...rest(S), move:'watch', moveK:.5});
    }},
  {sky:'gold', next:'Acorns?', text:'Now other things are going missing, all over the farm. And each time, there’s a neat little pile of acorns in their place. How odd!',
    draw(c, S, art) {
      const {W, H, k} = S, y = H * .8; land(c, S, art, .5); const list = [['grocer-hal', .3], ['baker-rosa', .53], ['fishmonger-finn', .76]]; list.forEach(([name, u], i) => {const x = W * (S.wide ? u + .02 : u - .1), w = size(S, 150, 84), h = size(S, 158, 122); stall(c, x, y, w, h, [['#e2574c', '#fff4da'], ['#3f8fe0', '#fff4da'], ['#7ab84e', '#fff4da']][i], {goods() {neighbor(c, S, name, x, y - h * .3, h * .5, i);}}); const s = spot(S.u, .5 + i * .45, .4); if (s) acorns(c, x + w * .3, y - h * .325 - (1 - s) * 24 * k, size(S, 15, 11) * s);});
      drawParty(c, W * (S.wide ? .13 : .52), H * .97, size(S, 132, 92), {...rest(S), move:'no', moveK:S.quiet ? .4 : S.t * .4 % 1});
    }},
  {sky:'noon', next:'Let’s go!', text:'Search all four places and pin up the clues. What is Fennel doing with all this stuff? And can you find Marigold before the fair?',
    draw(c, S, art) {
      const {W, H, k} = S; land(c, S, art, .58); const bw = Math.min(W * .86, 620 * k), bh = size(S, 176, 132), x = W / 2 - bw / 2, y = H * .1; for (const u of [.14, .86]) {rr(c, x + bw * u - 8 * k, y + bh - 6 * k, 16 * k, H * .72 - y - bh + 30 * k, 3 * k); paint(c, '#7a4a2f', 2.4 * k);} rr(c, x, y, bw, bh, 12 * k); paint(c, vertical(c, y, y + bh, ['#c98a4a', '#8a5530']), 3 * k); rr(c, x + 9 * k, y + 9 * k, bw - 18 * k, bh - 18 * k, 7 * k); paint(c, '#e8c691', 2 * k);
      text(c, 'WHERE IS MARIGOLD?', W / 2, y + 28 * k, size(S, 26, 20), '#c81e3c', '#fff4da'); const pts = []; KINDS.forEach((kind, i) => {const q = Math.min(bw * .17, bh * .5), cx = x + bw * (.15 + i * .2333), cy = y + bh * .6, s = spot(S.u, .4 + i * .3, .4); pts.push([cx, cy]); if (s) clue(c, kind, cx, cy, q * s, 0, true);});
      drawParty(c, W / 2, H * .97, size(S, 138, 100), {...rest(S), cheer:S.u > 1.7 ? .5 : 0}); driftLeaves(c, {W, H, k, t:S.t, quiet:S.quiet});
    }}
];

const ENDING = [
  {sky:'dusk', next:'Tiptoe inside', text:'Leo throws open the barn door. “We’ve got you now, Fennel! Where is Marigold?” But Fennel just whispers, “Shhh!”', sounds:[[.4, 'clunk']],
    draw(c, S, art) {
      const {W, H, k} = S, y = H * .82, x = W * (S.wide ? .64 : .62), s = size(S, 300, 208); land(c, S, art, .58, {trees:2, castle:false}); barn(c, x, y, s, {lit:1, open:spot(S.u, .4, .7)}); glow(c, x, y - 30 * k, s * .5, '#ffcf7a', .8); c.save(); c.globalAlpha = S.quiet ? 1 : clamp((S.u - .6) / .25); fennel(c, x, y + 6 * k, size(S, 138, 94), {...rest(S), face:-1, mood:S.u < 1.4 && !S.quiet ? 'worried' : 'shh'}); c.restore(); drawParty(c, W * (S.wide ? .27 : .28), H * .95, size(S, 148, 104), {...rest(S), move:S.u < 1.6 && !S.quiet ? 'attack' : 'idle', moveK:clamp(S.u / 1.6)});
    }},
  {sky:'dusk', next:'He was helping her!', text:'Nobody took Marigold! She was fetching the fair flags when her eggs began to wobble, and she couldn’t leave them. So Fennel brought her a bed, some supper, a blanket and a light.', sounds:[[.6, 'spark']],
    draw(c, S) {
      const {W, H, k} = S, w = size(S, 236, 150), x = W * (S.wide ? .56 : .52), y = H * .82; hayloft(c, S); bed(c, S, x, y, w, () => {for (let i = 0; i < 5; i++) egg(c, x + (i - 2) * w * .13 + w * .08, y - w * .02 + (i % 2) * w * .02, w * .17, 0, S.quiet ? 0 : Math.sin(S.t * 9 + i) * .04);});
      fennel(c, W * (S.wide ? .87 : .89), H * .95, size(S, 176, 104), {...rest(S), face:-1, mood:'shy'}); bunting(c, W * (S.wide ? .3 : .3), H * .2, W * .8, H * .17, k, S.t, S.quiet, 26); if (S.wide) drawParty(c, W * .14, H * .96, 142 * k, {...rest(S), wide:.8, move:S.u > .8 ? 'cheer' : 'idle', moveK:S.quiet ? .5 : S.t * .7 % 1}); else leo(c, W * .15, H * .96, 100 * k, {...rest(S), bag:false, mood:{feel:'laugh', much:1}});
    }},
  {sky:'dusk', next:'Uh-oh…', text:'Tap. Tap. Crack! Out pop five golden goslings. And the very first face they see is… Leo’s.', sounds:[[.5, 'tick'], [.8, 'tick'], [1.1, 'tick'], [1.7, 'pop'], [1.9, 'pop'], [2.1, 'pop'], [2.3, 'pop'], [2.5, 'pop'], [3, 'yes']],
    draw(c, S) {
      const {W, H, k} = S, floor = H * .92, q = size(S, 82, 56), x0 = W * (S.wide ? .4 : .42), gap = size(S, 88, 45); hayloft(c, S); clue(c, 'lantern', W * .93, H * .74, size(S, 60, 42)); marigold(c, W * .84, H * .85, size(S, 200, 134), {...rest(S), face:-1, mood:S.u > 2.7 ? 'cheer' : 'worried'});
      for (let i = 0; i < 5; i++) {const x = x0 + i * gap, born = 1.7 + i * .2, y = floor + (i % 2 ? -12 : 4) * k; if (S.u < born) egg(c, x, y, q * .86, clamp((S.u - .5 - i * .08) / 1), S.quiet ? 0 : Math.sin(S.t * 30 + i) * .05 * clamp(S.u - .4)); else {const hop = S.quiet ? 0 : Math.abs(Math.sin(clamp((S.u - born) / .5) * Math.PI)) * 30 * k; gosling(c, x, y, q, {...rest(S), face:-1, shell:S.u < born + 1.1 && !S.quiet ? 1 : i === 2 ? 2 : 0, lift:hop, happy:S.u > born + 1.4, bib:i});}}
      leo(c, W * (S.wide ? .16 : .16), H * .96, size(S, 178, 116), {...rest(S), bag:false, mood:{feel:S.u > 2.8 ? 'gasp' : 'whoa', much:1}}); if (S.u > 3) for (let i = 0; i < 3; i++) {const v = S.quiet ? .4 + i * .2 : (S.t * .4 + i / 3) % 1; c.globalAlpha = Math.sin(v * Math.PI); text(c, '♥', W * .3 + i * 40 * k, H * (.62 - v * .3), 26 * k, '#ff6a7a', '#fff', .14); c.globalAlpha = 1;}
    }},
  {sky:'noon', next:'Keep up, Mama Leo!', text:'They have made up their minds. Leo is their mother! They follow him everywhere, all the way through the Harvest Fair.', sounds:[[.2, 'fanfare']],
    draw(c, S, art) {
      const {W, H, k} = S, go = S.quiet ? 0 : S.t, y = H * .93; land(c, S, art, .52, {scroll:go * 60 * k}); const span = W + 380 * k, names = ['farmer-bramble', 'gardener-ivy', 'old-tom', 'goatherd-nell'], sw = size(S, 134, 92), sh = size(S, 150, 122); for (let i = 0; i < 4; i++) {const x = (((i * span / 4 - go * 60 * k) % span) + span) % span - 120 * k, h = sh; stall(c, x, H * .74, sw, h, [['#e2574c', '#fff4da'], ['#ffb43a', '#fff4da'], ['#3f8fe0', '#fff4da'], ['#7ab84e', '#fff4da']][i], {goods() {neighbor(c, S, names[i], x, H * .74 - h * .3, h * .5, i, true); basket(c, 10, x + sw * .34, H * .74 - h * .3, h * .17, {tag:false});}});}
      for (let i = 0; i < 3; i++) bunting(c, i * W / 3, H * .1, (i + 1) * W / 3, H * .1, k, S.t, S.quiet, 24); const run = S.quiet ? 0 : .7, lx = W * (S.wide ? .74 : .78), h = size(S, 158, 108); drawDot(c, 'stand', lx + h * .62, y, h * .6, {...rest(S), run, phase:S.t * 7, face:1}); leo(c, lx, y, h, {...rest(S), run, phase:S.t * 7, bag:false, mood:{feel:'proud', much:1}}); tally(c, lx + h * .45, y - h * 1.06 + (S.quiet ? 0 : Math.sin(S.t * 2) * 5 * k), h * .4, S.t, false, {quiet:S.quiet, fly:true, happy:true, face:-1});
      for (let i = 0; i < 5; i++) gosling(c, lx - h * .62 - i * size(S, 68, 41), y + (i % 2) * 4 * k, size(S, 64, 43), {...rest(S), run:S.quiet ? 0 : 1, phase:S.t * 13 + i * 1.3, happy:i % 2 === 0, bib:i});
    }},
  {sky:'gold', next:'The end', text:'Fennel gets a medal for being the kindest neighbor in the kingdom. And next time he needs something, he only has to ask!', sounds:[[.3, 'victory']],
    draw(c, S, art) {
      const {W, H, k} = S, y = H * .9; land(c, S, art, .54); for (let i = 0; i < 3; i++) bunting(c, i * W / 3, H * .08, (i + 1) * W / 3, H * .08, k, S.t, S.quiet, 24); const x = W * .52, pw = size(S, 170, 118), ph = size(S, 54, 40); glow(c, x, y - ph - 50 * k, 150 * k, '#ffe27a', .7); rr(c, x - pw / 2, y - ph, pw, ph, 6 * k); paint(c, vertical(c, y - ph, y, ['#e2574c', '#a82a3e']), 2.6 * k); rr(c, x - pw * .56, y - ph - 9 * k, pw * 1.12, 14 * k, 5 * k); paint(c, '#ffd97a', 2.2 * k);
      fennel(c, x, y - ph - 6 * k, size(S, 172, 118), {...rest(S), mood:'happy', medal:true}); marigold(c, W * (S.wide ? .76 : .83), H * .95, size(S, 196, 128), {...rest(S), face:-1, mood:'cheer'}); for (let i = 0; i < 5; i++) gosling(c, W * (S.wide ? .3 : .26) + i * size(S, 42, 25) - size(S, 60, 40), H * .975 - (i % 2) * 9 * k, size(S, 52, 36), {...rest(S), happy:true, bib:i, lift:S.quiet ? 0 : Math.abs(Math.sin(S.t * 6 + i)) * 7 * k}); if (S.wide) drawParty(c, W * .17, H * .95, 148 * k, {...rest(S), cheer:1}); else leo(c, W * .12, H * .93, 96 * k, {...rest(S), bag:false, move:'cheer', k:S.quiet ? .5 : S.t * .8 % 1});
      if (!S.quiet) for (let i = 0; i < 34; i++) {const v = (S.t * .16 + i * .137) % 1; c.save(); c.translate((i * 79 % 100) / 100 * W + Math.sin(S.t * 2 + i) * 9 * k, v * H); c.rotate(S.t * 3 + i); c.fillStyle = ['#ffd044', '#e2574c', '#3f8fe0', '#7ab84e', '#fff'][i % 5]; c.fillRect(-4 * k, -2.5 * k, 8 * k, 5 * k); c.restore();}
    }}
];
// A short window gets a short picture, so every page is drawn to fit its height as well as its width.
const fit = page => ({...page, draw:(c, S, art) => page.draw(c, {...S, k:Math.min(S.k, S.H / (S.wide ? 450 : 400))}, art)}), intro = INTRO.map(fit), ending = ENDING.map(fit);
export const PAGES = {intro, ending, both:[...intro, ...ending]};
export function mountStory(host, {which, ...more}) {
  loadFolk('grocer-hal', 'baker-rosa', 'fishmonger-finn', 'farmer-bramble', 'gardener-ivy', 'old-tom', 'goatherd-nell').catch(() => {}); return playStory(host, {pages:PAGES[which], make:(name, S) => makeFarm(name, S.k, S.dpr), ...more});
}
