// The Cloud Isles' drawings: the royal airship and its crew, the sky above the cloud tops and the storm world under
// them, ring gates in walls of cloud, gusts, storm stones, lift balloons and the storm front. Everything is drawn in
// code. Leo and Dot use the arcade's paintings once they load.
import {painting} from './painted-art.mjs';
import {drawDot, drawTally, loadCompanions} from './companions.mjs';
import {loadKnight, drawHero} from './climb-hero.mjs';

export const TAU = Math.PI * 2, INK = '#1b1733';
export const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
export const lerp = (a, b, t) => a + (b - a) * t;
export const loadCrew = () => Promise.all([loadKnight(), loadCompanions()]);

// Sky colours from high up to the cloud tops, the clouds' light, middle and shade, and the storm world underneath.
export const SKIES = {
  dawn:{air:['#3a63c4', '#86aeea', '#ffdcae'], cloud:['#fffaf0', '#ffdcbc', '#c493ad'], under:['#46538c', '#141a3a'], sun:'#fff0c2', glow:'#ffc98a', mist:'#8fb0e6'},
  dusk:{air:['#2f3a8a', '#9468b6', '#ffb18c'], cloud:['#fff0e4', '#f7b6a4', '#8763a3'], under:['#3c4480', '#10152f'], sun:'#ffdca0', glow:'#ff9a78', mist:'#9a78bf'},
  noon:{air:['#1b73cf', '#66bdf1', '#e2f7ff'], cloud:['#ffffff', '#dfeeff', '#8fb0dd'], under:['#3a648f', '#10243f'], sun:'#fffbe0', glow:'#fff1b0', mist:'#86c6ee'},
  violet:{air:['#35246f', '#8656bd', '#f9acc9'], cloud:['#fdecff', '#d6a9e6', '#7150a0'], under:['#46357c', '#150f30'], sun:'#ffe0ec', glow:'#ff9fd0', mist:'#8f68c4'},
  storm:{air:['#161d40', '#3d4c84', '#93a5cf'], cloud:['#dbe4f8', '#8c9ac6', '#424b7a'], under:['#2b3564', '#080c1e'], sun:'#dfe9ff', glow:'#8fa8e8', mist:'#4c5c94'}
};

export function surface(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(w)); canvas.height = Math.max(1, Math.round(h));
  return canvas;
}
export function seeded(a) {
  return () => {a += 0x6D2B79F5; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296;};
}
export function ell(c, x, y, rx, ry, angle = 0) {c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), angle, 0, TAU);}
export function paint(c, fill, line = 0, edge = INK) {
  if (fill) {c.fillStyle = fill; c.fill();}
  if (line) {c.lineWidth = line; c.strokeStyle = edge; c.stroke();}
}
export function poly(c, points) {c.beginPath(); points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath();}
export function line(c, x, y, u, v, w, color) {c.beginPath(); c.moveTo(x, y); c.lineTo(u, v); c.lineWidth = w; c.strokeStyle = color; c.stroke();}
export function vertical(c, y0, y1, stops) {const g = c.createLinearGradient(0, y0, 0, y1); stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s)); return g;}
export function rr(c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
export function star(c, x, y, size, angle, color = '#ffe27a') {
  c.save(); c.translate(x, y); c.rotate(angle); c.beginPath();
  for (let i = 0; i < 8; i++) {const a = i * Math.PI / 4, q = size * (i % 2 ? .36 : 1); c.lineTo(Math.sin(a) * q, -Math.cos(a) * q);}
  c.closePath(); c.fillStyle = color; c.fill(); c.restore();
}

// ---------- Clouds ----------
// Each group of balls gets one coat of shade, then soft coats of colour and light, so they read as one billow.
export function balls(g, list, [light, mid, shade], groups = 1) {
  const size = Math.ceil(list.length / groups);
  const coat = (part, color, dx, dy, grow, hard) => {
    for (const [x, y, q] of part) {
      const cx = x + q * dx, cy = y + q * dy, s = g.createRadialGradient(cx, cy, q * grow * hard, cx, cy, q * grow);
      s.addColorStop(0, color); s.addColorStop(1, color+'00'); g.fillStyle = s; g.beginPath(); g.arc(cx, cy, q * grow, 0, TAU); g.fill();
    }
  };
  for (let i = 0; i < list.length; i += size) {
    const part = list.slice(i, i + size);
    for (const [x, y, q] of part) {g.fillStyle = shade; g.beginPath(); g.arc(x, y, q, 0, TAU); g.fill();}
    coat(part, mid, -.05, -.12, .99, .6); coat(part, light, -.16, -.3, .8, .12);
  }
}
// A long cloud with a soft underside.
function bank(w, h, seed, colors, dpr) {
  const canvas = surface(w * dpr, h * dpr), g = canvas.getContext('2d'), r = seeded(seed), list = [];
  g.scale(dpr, dpr);
  const n = Math.round(w / h * 6);
  for (let i = 0; i < n; i++) {
    const u = (i + .5) / n, hump = Math.sin(Math.PI * u) ** .55, q = h * (.13 + .17 * hump * (.6 + .4 * r()));
    list.push([w * (.1 + .8 * u) + (r() - .5) * h * .1, h * .66 - hump * h * .34 * r(), q]);
  }
  list.sort((a, b) => a[1] - b[1]);
  balls(g, list, colors, 3);
  g.globalCompositeOperation = 'destination-out';
  g.fillStyle = vertical(g, h * .6, h * .94, ['#0000', '#000']); g.fillRect(0, h * .6, w, h * .4);
  return canvas;
}
// A round puff, for cloud walls and the storm front.
function puff(size, seed, colors, dpr) {
  const canvas = surface(size * dpr, size * dpr), g = canvas.getContext('2d'), r = seeded(seed), list = [[size / 2, size / 2, size * .3]];
  g.scale(dpr, dpr);
  for (let i = 0; i < 9; i++) {const a = i / 9 * TAU + r() * .5, d = size * (.2 + r() * .06); list.push([size / 2 + Math.cos(a) * d, size / 2 + Math.sin(a) * d, size * (.15 + r() * .07)]);}
  list.sort((a, b) => a[1] - b[1]);
  balls(g, list, colors, 3);
  return canvas;
}

// ---------- Floating islands ----------
// What stands on each isle besides the mill and the keep: a stair of canal locks, a serpent's bay, and a rune temple.
const LANDMARKS = {
  locks(g, x, top, tree) {
    tree(40, .9); tree(222, .8);
    [[-62, 0], [-22, 22], [18, 44]].forEach(([dx, up], i) => {
      const y = top - 14 - up;
      rr(g, x + dx, y - 26, 44, 40 + up, 3); paint(g, vertical(g, y - 26, y + 30, ['#e9dcc6', '#a58f86']), 2.4);
      g.fillStyle = vertical(g, y - 20, y + 6, ['#c9ffe2', '#46d987', '#128a58']); g.fillRect(x + dx + 5, y - 19, 34, 24);
      if (i < 2) {g.fillStyle = '#d6fff0'; g.fillRect(x + dx + 40, y - 38, 6, 26);}
      g.fillStyle = '#8a552c'; g.fillRect(x + dx - 1, y - 32, 5, 38);
    });
    line(g, x + 44, top - 84, x + 44, top - 112, 2, INK); poly(g, [[x + 44, top - 112], [x + 63, top - 106], [x + 44, top - 99]]); paint(g, '#ffd044', 1.5);
  },
  bay(g, x, top, tree) {
    ell(g, x + 6, top - 8, 88, 17); paint(g, '#ffe3a8', 2.2, '#b98a50'); ell(g, x + 12, top - 9, 70, 12); paint(g, vertical(g, top - 21, top + 4, ['#bff1ff', '#3fa8e6', '#1f6fc0']), 1.6, '#ffffffb0');
    // The serpent's neck and two humps.
    g.lineCap = 'round';
    for (const [w, color] of [[19, INK], [14, '#38c7a4']]) {g.lineWidth = w; g.strokeStyle = color; g.beginPath(); g.moveTo(x - 8, top - 10); g.bezierCurveTo(x - 34, top - 60, x + 6, top - 96, x + 20, top - 66); g.stroke(); g.beginPath(); g.arc(x + 30, top - 8, 14, Math.PI, 0); g.stroke(); g.beginPath(); g.arc(x + 62, top - 8, 8, Math.PI, 0); g.stroke();}
    ell(g, x + 24, top - 68, 17, 12, .35); paint(g, '#38c7a4', 2.4); ell(g, x + 21, top - 74, 4, 5); paint(g, '#fff', 1.4); ell(g, x + 22.5, top - 74, 1.7, 2.6); g.fillStyle = INK; g.fill();
    g.strokeStyle = INK; g.lineWidth = 1.8; g.beginPath(); g.arc(x + 29, top - 68, 7, .3, 1.7); g.stroke();
    tree(36, 1); tree(226, .8);
  },
  vault(g, x, top, tree) {
    tree(34, .9); tree(230, .95);
    for (let i = 0; i < 3; i++) {rr(g, x - 66 + i * 9, top - 18 - i * 9, 132 - i * 18, 14, 2); paint(g, vertical(g, top - 40, top, ['#cfd3e6', '#8d92b4']), 2.2);}
    for (const dx of [-42, -21, 10, 31]) {rr(g, x + dx, top - 84, 11, 50, 2); paint(g, vertical(g, top - 84, top - 34, ['#e8ebf7', '#9ca2c4']), 2);}
    rr(g, x - 9, top - 72, 18, 38, 8); paint(g, vertical(g, top - 72, top - 34, ['#f8e6ff', '#a765ff', '#4a1f96']), 2);
    poly(g, [[x - 56, top - 84], [x, top - 118], [x + 56, top - 84]]); paint(g, vertical(g, top - 118, top - 84, ['#b7bddb', '#6f76a0']), 2.6);
    ell(g, x, top - 96, 7, 7); paint(g, '#c07bff', 2);
  }
};
export function island(kind, seed, mist, dpr) {
  const w = 260, h = 270, canvas = surface(w * dpr, h * dpr), g = canvas.getContext('2d'), r = seeded(seed), dark = kind === 'spire';
  g.scale(dpr, dpr); g.lineJoin = 'round';
  const top = 128, rock = [[14, top]];
  for (let i = 1; i < 8; i++) {const u = i / 8; rock.push([lerp(14, w / 2, u) + (r() - .5) * 13, top + (h - top - 8) * u ** 1.25 + (r() - .5) * 12]);}
  rock.push([w / 2 + 4, h - 4]);
  for (let i = 7; i > 0; i--) {const u = i / 8; rock.push([lerp(w - 14, w / 2, u) + (r() - .5) * 13, top + (h - top - 8) * u ** 1.25 + (r() - .5) * 12]);}
  rock.push([w - 14, top]);
  poly(g, rock); paint(g, vertical(g, top, h, dark ? ['#524a7c', '#1f1c3c'] : ['#a58d9d', '#5b4b70', '#332b4e']));
  g.save(); g.clip();
  // Facets catch the light on the left and fall into shade on the right.
  for (let i = 0; i < 11; i++) {
    const x = 20 + r() * (w - 40), y = top + r() * 90, s = 16 + r() * 26;
    poly(g, [[x, y], [x + s, y + s * .3], [x + s * .5, y + s * 1.7], [x - s * .2, y + s * .9]]);
    g.fillStyle = x < w * .52 ? 'rgba(255,226,214,.13)' : 'rgba(20,12,46,.2)'; g.fill();
  }
  g.fillStyle = 'rgba(18,10,44,.3)'; g.fillRect(w * .58, top, w, h);
  g.restore();
  if (dark) {
    for (let i = 0; i < 6; i++) {
      const x = 46 + i * 32 + r() * 10, tall = 26 + r() * 40, lean = (r() - .5) * 18, hue = i % 2 ? ['#b6f4ff', '#3fa8e0'] : ['#e5c6ff', '#8a57e0'];
      poly(g, [[x - 9, top + 6], [x - 6 + lean, top - tall * .7], [x + lean, top - tall], [x + 7 + lean, top - tall * .66], [x + 10, top + 6]]);
      paint(g, vertical(g, top - tall, top, hue), 2, '#1d1842');
      poly(g, [[x - 2, top + 5], [x - 2 + lean, top - tall * .74], [x + lean, top - tall], [x + 3, top + 5]]); g.fillStyle = 'rgba(255,255,255,.34)'; g.fill();
    }
    g.fillStyle = '#39335f'; ell(g, w / 2, top + 4, w * .46, 11); g.fill();
  } else {
    // A waterfall over the edge.
    const fx = kind === 'keep' || kind === 'bay' ? w * .22 : w * .8;
    g.fillStyle = vertical(g, top, h - 14, ['#f4fdff', '#bfe9ffcc', '#bfe9ff00']); g.fillRect(fx - 8, top, 16, h - top - 14);
    g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(fx - 5, top, 3, 92); g.fillRect(fx + 3, top + 8, 2, 76);
    // Grass, with a ragged fringe over the rock.
    g.beginPath(); g.moveTo(6, top + 2); g.bezierCurveTo(40, top - 30, w - 44, top - 34, w - 6, top + 2);
    for (let x = w - 6; x > 6; x -= 13) g.quadraticCurveTo(x - 6.5, top + 12 + r() * 12, x - 13, top + 4);
    g.closePath(); paint(g, vertical(g, top - 28, top + 16, ['#b9ee93', '#6cc072', '#3a8257']));
    const tree = (x, s) => {
      g.fillStyle = '#5b3f3a'; g.fillRect(x - 2.5 * s, top - 26 * s, 5 * s, 18 * s);
      balls(g, [[x, top - 46 * s, 14 * s], [x - 11 * s, top - 34 * s, 12 * s], [x + 11 * s, top - 34 * s, 12 * s]], ['#c4f3a0', '#5db26c', '#2b6b52']);
    };
    tree(52, 1); tree(76, .72); tree(w - 66, .9); if (kind === 'keep') tree(w - 40, .66);
    if (LANDMARKS[kind]) LANDMARKS[kind](g, w / 2, top, tree);
    else {
    const x = w / 2, body = kind === 'mill' ? ['#fff3dd', '#d9b894'] : ['#e8edf8', '#9fabc8'];
    poly(g, [[x - 21, top - 14], [x - 15, top - 78], [x + 15, top - 78], [x + 21, top - 14]]); paint(g, body[0], 2.5);
    poly(g, [[x + 3, top - 14], [x + 3, top - 78], [x + 15, top - 78], [x + 21, top - 14]]); g.fillStyle = body[1]; g.fill();
    poly(g, [[x - 21, top - 76], [x, top - 116], [x + 21, top - 76]]); paint(g, kind === 'mill' ? '#c8483f' : '#3a63c4', 2.5);
    poly(g, [[x, top - 116], [x + 21, top - 76], [x + 4, top - 76]]); g.fillStyle = 'rgba(20,10,50,.25)'; g.fill();
    g.fillStyle = '#4b3550'; rr(g, x - 6, top - 32, 12, 19, 5); g.fill();
    g.fillStyle = '#ffd98a'; rr(g, x - 5, top - 62, 9, 12, 4); g.fill();
    if (kind === 'keep') {line(g, x, top - 116, x, top - 132, 2, INK); poly(g, [[x, top - 132], [x + 17, top - 127], [x, top - 121]]); paint(g, '#ffd044', 1.5);}
    }
  }
  // Distance: a wash of the sky's own colour.
  g.globalCompositeOperation = 'source-atop'; g.globalAlpha = LANDMARKS[kind] ? .1 : dark ? .22 : .3; g.fillStyle = mist; g.fillRect(0, 0, w, h);
  return canvas;
}
export function blades(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.rotate(t * .9);
  for (let i = 0; i < 4; i++) {
    c.rotate(TAU / 4);
    line(c, 0, 0, 0, -46 * s, 3 * s, '#6f5564');
    c.beginPath(); c.moveTo(2 * s, -10 * s); c.lineTo(13 * s, -14 * s); c.lineTo(11 * s, -46 * s); c.lineTo(1 * s, -46 * s); c.closePath(); paint(c, '#fff4df', 1.4 * s, '#8d7484');
  }
  ell(c, 0, 0, 4 * s, 4 * s); paint(c, '#c8483f', 1.4 * s); c.restore();
}

// ---------- The airship ----------
// Drawn around its centre in a space about 250 wide and 200 tall. The height it flies at is the centre's.
export const SHIP = {left:-122, right:128, top:-112, bottom:92, half:100, lantern:{x:122, y:26}, deck:46};
function shipBody(dpr) {
  const w = 300, h = 240, canvas = surface(w * dpr, h * dpr), g = canvas.getContext('2d');
  g.scale(dpr, dpr); g.translate(150, 126); g.lineJoin = g.lineCap = 'round';
  // Tail fins.
  for (const [a, b, tall] of [[-74, -108, -48], [-74, -104, 42]]) {
    g.beginPath(); g.moveTo(a, -62); g.quadraticCurveTo(b + 4, -62 + tall * .5, b - 12, -62 + tall); g.quadraticCurveTo(b + 26, -62 + tall * 1.02, a + 20, -62 + tall * .62); g.closePath();
    paint(g, vertical(g, -110, -18, ['#f0525a', '#a81f3f']), 3);
    g.beginPath(); g.moveTo(a - 4, -62 + tall * .2); g.lineTo(b + 2, -62 + tall * .82); g.lineWidth = 2; g.strokeStyle = '#ffd98a'; g.stroke();
  }
  // The gasbag.
  const bag = () => {g.beginPath(); g.moveTo(-104, -62); g.bezierCurveTo(-84, -112, 40, -118, 84, -92); g.bezierCurveTo(108, -78, 108, -46, 84, -32); g.bezierCurveTo(40, -6, -84, -12, -104, -62); g.closePath();};
  bag(); paint(g, vertical(g, -112, -12, ['#6d9bff', '#335fd0', '#1c3283', '#141f58']), 3.5);
  g.save(); bag(); g.clip();
  // Gold and white panels follow the curve of the bag.
  for (const [x, color] of [[-60, '#ffffff22'], [-8, '#ffffff1a'], [44, '#ffffff22']]) {g.beginPath(); g.ellipse(x, -62, 17, 56, 0, 0, TAU); g.fillStyle = color; g.fill();}
  g.lineWidth = 3; g.strokeStyle = '#ffcf5a';
  for (const x of [-78, -43, -26, 9, 27, 62]) {g.beginPath(); g.ellipse(x * .55, -62, Math.abs(x) * .62 + 6, 55, 0, x < 0 ? Math.PI / 2 : -Math.PI / 2, x < 0 ? Math.PI * 1.5 : Math.PI / 2); g.globalAlpha = .55; g.stroke();}
  g.globalAlpha = 1;
  const shine = g.createRadialGradient(-10, -106, 4, -6, -94, 86); shine.addColorStop(0, '#ffffffb0'); shine.addColorStop(1, '#ffffff00'); g.fillStyle = shine; g.fillRect(-110, -116, 220, 60);
  g.fillStyle = '#ffd044'; g.beginPath(); g.moveTo(-110, -60); g.quadraticCurveTo(0, -46, 110, -62); g.lineTo(110, -55); g.quadraticCurveTo(0, -38, -110, -52); g.closePath(); g.fill();
  g.restore();
  // The crest: a gold crown on a crimson shield.
  g.beginPath(); g.moveTo(-6, -88); g.lineTo(34, -88); g.quadraticCurveTo(36, -52, 14, -38); g.quadraticCurveTo(-8, -52, -6, -88); g.closePath(); paint(g, vertical(g, -88, -38, ['#e0324c', '#8d1433']), 2.5, '#ffd98a');
  poly(g, [[1, -62], [-1, -78], [7, -70], [14, -81], [21, -70], [29, -78], [27, -62]]); paint(g, '#ffd044', 1.6);
  // Rigging down to the hull.
  for (const [a, b] of [[-76, -70], [-40, -44], [44, 52], [76, 82]]) line(g, a, a < 0 ? -22 : -26, b, 44, 1.8, '#5b4634');
  // The hull.
  g.beginPath(); g.moveTo(-88, 38); g.quadraticCurveTo(-92, 74, -58, 88); g.lineTo(52, 90); g.quadraticCurveTo(92, 82, 112, 30); g.quadraticCurveTo(92, 48, 64, 48); g.lineTo(-62, 48); g.quadraticCurveTo(-78, 48, -88, 38); g.closePath();
  paint(g, vertical(g, 36, 92, ['#c98549', '#8f5230', '#54301f']), 3.5);
  g.save(); g.clip(); g.strokeStyle = '#3b211a66'; g.lineWidth = 1.6;
  for (const y of [58, 68, 78]) {g.beginPath(); g.moveTo(-94, y); g.quadraticCurveTo(0, y + 5, 112, y - 14); g.stroke();}
  g.fillStyle = '#ffffff18'; g.fillRect(-94, 48, 210, 6); g.restore();
  g.beginPath(); g.moveTo(-88, 38); g.quadraticCurveTo(-78, 48, -62, 48); g.lineTo(64, 48); g.quadraticCurveTo(92, 48, 112, 30); g.lineWidth = 6.5; g.strokeStyle = INK; g.stroke(); g.lineWidth = 3.6; g.strokeStyle = '#ffcf5a'; g.stroke();
  for (const x of [-48, -20, 8, 36]) {ell(g, x, 68, 6.5, 6.5); paint(g, '#ffe9a8', 2.6, '#6b3f22'); g.beginPath(); g.arc(x - 1.6, 66.4, 2.2, 0, TAU); g.fillStyle = '#fff'; g.fill();}
  // The bowsprit that carries the lantern.
  line(g, 100, 40, 126, 12, 5.5, INK); line(g, 100, 40, 126, 12, 3, '#ffcf5a');
  return canvas;
}
export function tally(c, x, y, s, t, alarm, o) {
  if (drawTally(c, x, y, s, {t, alarm:!!alarm, ...o})) return;
  const bob = Math.sin(t * 2.4) * s * .02, blink = !alarm && t % 3.7 < .14, flap = alarm ? Math.sin(t * 22) * .5 : 0, w = Math.max(1.2, s * .05);
  c.save(); c.translate(x, y + bob);
  for (const side of [-1, 1]) {
    poly(c, [[side * s * .1, -s * .7], [side * s * .26, -s * .9], [side * s * .27, -s * .6]]); paint(c, '#8a5a33', w);
    c.save(); c.translate(side * s * .27, -s * .48); c.rotate(side * (-.15 - Math.abs(flap) * 1.4)); ell(c, side * s * .04, s * .14, s * .1, s * .24); paint(c, '#7c4f2c', w); c.restore();
  }
  ell(c, 0, -s * .38, s * .31, s * .4); paint(c, '#a5713f', w);
  ell(c, 0, -s * .26, s * .19, s * .22); c.fillStyle = '#efd3a4'; c.fill();
  for (const side of [-1, 1]) {
    ell(c, side * s * .12, -s * .52, s * .115, blink ? s * .02 : s * .115); paint(c, '#fff8df', w * .8);
    if (!blink) {ell(c, side * s * .12 + s * .02, -s * .52, s * (alarm ? .035 : .055), s * (alarm ? .035 : .055)); c.fillStyle = INK; c.fill();}
  }
  poly(c, [[-s * .05, -s * .44], [s * .05, -s * .44], [0, -s * .33]]); paint(c, '#ff9f2e', w * .7);
  rr(c, -s * .18, -s * .86, s * .36, s * .13, s * .05); paint(c, '#3fa66b', w * .8);
  c.restore();
}
// o goes to the jointed drawings in companions.mjs: {quiet, run, phase, lift, face} for Dot, {quiet, fly, happy, face} for Tally.
export {drawDot};
// Each isle's flame: the outside, the middle, the heart and the glow.
export const FLAMES = {gold:['#ff7a1e', '#ffb52e', '#fff3b0', '#ffb03a'], green:['#12a86b', '#4fe39a', '#e6ffd6', '#3fe08c'], blue:['#1f6fe0', '#56b8ff', '#e2f7ff', '#4aa8ff'], violet:['#7a2fd6', '#c07bff', '#f8e6ff', '#a765ff']};
// The lantern grows brighter with every flight, and holds the isle's flame at the end.
function lantern(c, glow, t, flame) {
  const hue = FLAMES[flame] || FLAMES.gold, {x, y} = SHIP.lantern, sway = Math.sin(t * 2.1) * .12;
  c.save(); c.translate(x, y - 14); c.rotate(sway);
  if (glow > 0) {
    const q = 26 + 34 * glow + Math.sin(t * 7) * 2, g = c.createRadialGradient(0, 17, 2, 0, 17, q);
    g.addColorStop(0, flame ? hue[2]+'e6' : '#ffe08aa0'); g.addColorStop(1, flame ? hue[3]+'00' : '#ffb03000'); c.fillStyle = g; c.fillRect(-q, 17 - q, q * 2, q * 2);
  }
  line(c, 0, 0, 0, 6, 2, INK); rr(c, -9, 6, 18, 23, 4); paint(c, glow ? '#ffe7a3' : '#53607f', 2.4);
  if (glow) {const f = (.45 + glow * .55) * (flame ? 1.25 : 1); c.beginPath(); c.moveTo(0, 27); c.bezierCurveTo(-8 * f, 25, -5 * f, 17, Math.sin(t * 9) * 1.5, 27 - 19 * f); c.bezierCurveTo(6 * f, 17, 8 * f, 25, 0, 27); c.fillStyle = flame ? (hue === FLAMES.gold ? '#ff8a1e' : hue[0]) : '#ff9f3a'; c.fill();}
  rr(c, -11, 3, 22, 5, 2); paint(c, '#ffcf5a', 1.8); rr(c, -11, 27, 22, 5, 2); paint(c, '#ffcf5a', 1.8);
  c.restore();
}

// All the pictures that only change with the sky or the screen, drawn once.
export function makeArt(name, k, dpr) {
  const sky = SKIES[name], D = Math.min(2, dpr), storm = ['#7785ad', '#3c4670', '#171d3a'], under = ['#8c98c8', '#525d92', '#262d58'];
  return {
    name, sky, k,
    banks:[1, 2, 3].map(i => bank(300 * k, 130 * k, i * 37, sky.cloud, D)),
    far:[4, 5].map(i => bank(240 * k, 90 * k, i * 53, [sky.cloud[1], sky.cloud[1], sky.mist], D)),
    walls:[1, 2, 3].map(i => puff(170 * k, i * 71, sky.cloud, D)),
    lowWalls:[1, 2, 3].map(i => puff(170 * k, i * 71, under, D)),
    front:[1, 2, 3].map(i => puff(210 * k, i * 29, storm, D)),
    isles:['mill', 'keep', 'mill'].map((kind, i) => ({kind, img:island(kind, 11 + i * 7, sky.mist, D * .8)})),
    spires:[1, 2].map(i => ({kind:'spire', img:island('spire', i * 19, sky.under[0], D * .8)})),
    body:shipBody(D * 1.1)
  };
}

// ---------- The world ----------
// v = {W, H, y0 (the cloud tops on screen), scroll, t, k, quiet, flash}
export const wrap = (x, span) => ((x % span) + span) % span;
export function drawSky(c, art, v) {
  const {W, H, y0, k, t} = v, {sky} = art, tops = Math.min(H, y0);
  if (tops > 0) {
    c.fillStyle = vertical(c, y0 - 760 * k, y0, [sky.air[0], sky.air[1], sky.air[2]]); c.fillRect(0, 0, W, tops);
    const drop = (y0 - H / 2), sx = W * .64, sy = H * .34 + drop * .3, q = 46 * k;
    const g = c.createRadialGradient(sx, sy, q * .5, sx, sy, q * 5.5); g.addColorStop(0, sky.sun+'d0'); g.addColorStop(.25, sky.glow+'66'); g.addColorStop(1, sky.glow+'00');
    c.fillStyle = g; c.fillRect(0, 0, W, tops); ell(c, sx, sy, q, q); c.fillStyle = sky.sun; c.fill();
    const span = W + 560 * k;
    [[.37, .1, .2, .5], [.69, .2, .3, .66], [.98, .06, .25, .56]].forEach(([fx, fy, par, size], i) => {
      const isle = art.isles[i], s = size * k, x = wrap(fx * span - v.scroll * par * .7, span) - 270 * k, y = H * fy + drop * par + Math.sin(t * .5 + i * 2) * 5 * k;
      if (y > H || y + 270 * s < 0) return;
      c.drawImage(isle.img, x, y, 260 * s, 270 * s);
      if (isle.kind === 'mill') blades(c, x + 130 * s, y + 50 * s, s, v.quiet ? 0 : t + i);
    });
    [[.1, .16, .3], [.5, .68, .42], [.86, .4, .36], [.3, .9, .5]].forEach(([fx, fy, par], i) => {
      const img = art.far[i % 2], x = wrap(fx * span - v.scroll * par - t * 7 * k, span) - 260 * k, y = H * fy + drop * par;
      c.globalAlpha = .85; c.drawImage(img, x, y - 50 * k, 240 * k, 90 * k); c.globalAlpha = 1;
    });
  }
  if (y0 < H) drawUnder(c, art, v);
}
function drawUnder(c, art, v) {
  const {W, H, y0, k, t} = v, {sky} = art, from = Math.max(0, y0);
  c.save(); c.beginPath(); c.rect(0, from, W, H - from); c.clip();
  c.fillStyle = vertical(c, y0, y0 + 620 * k, [sky.under[0], sky.under[1]]); c.fillRect(0, from, W, H - from);
  // Shafts of daylight through gaps in the clouds.
  for (let i = 0; i < 4; i++) {
    const x = wrap(i * W * .31 - v.scroll * .3, W * 1.3) - W * .15;
    poly(c, [[x, y0], [x + 46 * k, y0], [x - 60 * k, y0 + 430 * k], [x - 190 * k, y0 + 430 * k]]);
    c.fillStyle = vertical(c, y0, y0 + 430 * k, [sky.glow+'38', sky.glow+'00']); c.fill();
  }
  const span = W + 560 * k, drop = y0 - H / 2;
  [[.12, .72, .3, .62], [.62, .92, .38, .95]].forEach(([fx, fy, par, size], i) => {
    const s = size * k, x = wrap(fx * span - v.scroll * par, span) - 270 * k, y = H * fy + drop * par + 40 * k;
    c.drawImage(art.spires[i].img, x, y, 260 * s, 270 * s);
    const g = c.createRadialGradient(x + 130 * s, y + 100 * s, 4, x + 130 * s, y + 100 * s, 130 * s); g.addColorStop(0, '#9fd8ff4a'); g.addColorStop(1, '#9fd8ff00'); c.fillStyle = g; c.fillRect(x - 40 * s, y - 60 * s, 340 * s, 320 * s);
  });
  if (v.flash > 0) {c.fillStyle = 'rgba(214,226,255,'+.5 * v.flash+')'; c.fillRect(0, from, W, H - from);}
  // Rain, blown back by the ship's speed.
  c.strokeStyle = 'rgba(190,212,255,.3)'; c.lineWidth = 1.3; c.beginPath();
  const n = Math.round(W / 13);
  for (let i = 0; i < n; i++) {
    const q = (i * 97.31) % 1 + (i * .618) % 1, speed = 380 + (i % 5) * 70, x = wrap(i * 61.7 - v.scroll * 1.1 - (v.quiet ? 0 : t * 70), W + 40) - 20, y = from + wrap(i * 83.9 * (1 + q) + (v.quiet ? 0 : t * speed), Math.max(60, H - from + 40)) - 20;
    c.moveTo(x, y); c.lineTo(x - 5 * k, y + 17 * k);
  }
  c.stroke(); c.restore();
}
// The cloud tops: one row behind the ship, and a lighter one in front of it.
export function drawTops(c, art, v, front) {
  const {W, H, y0, k, t} = v;
  if (y0 < -130 * k || y0 > H + 130 * k) return;
  const step = 150 * k, move = v.scroll * (front ? 1.12 : .92) + (v.quiet ? 0 : t * (front ? 12 : 7)), first = Math.floor(move / step) - 1;
  c.save(); if (front) c.globalAlpha = .55;
  for (let i = first; i * step - move < W + 60 * k; i++) {
    const img = art.banks[wrap(i * 7 + (front ? 1 : 0), 3)], lift = Math.sin(i * 12.9) * 12 * k;
    c.drawImage(img, i * step - move - 60 * k, y0 - (front ? 14 : 84) * k + lift, 300 * k, 130 * k);
  }
  c.restore();
}
// Faint lines at every whole height give a sense of rising and falling.
export function drawHeights(c, v, yOf, low, high) {
  c.lineWidth = 1;
  for (let n = low; n <= high; n++) {
    const y = yOf(n * 10);
    if (y < 0 || y > v.H) continue;
    c.strokeStyle = n === 0 ? 'rgba(255,240,190,.75)' : n % 5 ? 'rgba(255,255,255,.12)' : 'rgba(255,255,255,.26)';
    c.setLineDash(n === 0 ? [] : [4, 8]); c.beginPath(); c.moveTo(0, y); c.lineTo(v.W, y); c.stroke();
  }
  c.setLineDash([]);
}

// ---------- Ring gates ----------
// A wall of cloud from top to bottom, with a gold ring as the only way through.
export function drawWall(c, art, v, x, ringY, ry) {
  const {H, k, y0} = v, step = 44 * k, size = 170 * k, hole = ry + 46 * k;
  const anchor = wrap(ringY, step);
  for (let y = anchor - step * 2, i = Math.round((y - ringY) / step); y < H + step * 2; y += step, i++) {
    if (Math.abs(y - ringY) < hole) continue;
    const img = (y > y0 + 20 * k ? art.lowWalls : art.walls)[wrap(i, 3)], side = Math.sin(i * 7.7) * 15 * k + (v.quiet ? 0 : Math.sin(v.t * .8 + i) * 3 * k);
    c.drawImage(img, x - size / 2 + side, y - size / 2, size, size);
  }
}
export function drawRing(c, x, y, rx, ry, k, half, lit) {
  const [from, to] = half === 'back' ? [-Math.PI / 2, Math.PI / 2] : [Math.PI / 2, Math.PI * 1.5];
  c.save(); c.lineCap = 'round';
  if (lit > 0) {c.shadowColor = '#fff0a0'; c.shadowBlur = 34 * k * lit;}
  const arc = (w, color, d = 0) => {c.beginPath(); c.ellipse(x - d, y, rx, ry, 0, from, to); c.lineWidth = w * k; c.strokeStyle = color; c.stroke();};
  arc(19, INK); c.shadowBlur = 0;
  arc(14, vertical(c, y - ry, y + ry, half === 'back' ? ['#d99a2e', '#8a5518', '#b87a24'] : ['#ffe89a', '#f0b030', '#a86a1c', '#ffd766']));
  arc(3.4, half === 'back' ? '#ffdf8c66' : '#fff6cf', 2.5 * k);
  if (half === 'front') for (const [a, color] of [[Math.PI * .72, '#4fd3ff'], [Math.PI, '#ff5a78'], [Math.PI * 1.28, '#4fd3ff']]) {
    const gx = x + Math.cos(a) * rx, gy = y + Math.sin(a) * ry;
    ell(c, gx, gy, 6.5 * k, 8.5 * k); paint(c, color, 2.4 * k); ell(c, gx - 1.6 * k, gy - 2.6 * k, 1.9 * k, 2.4 * k); c.fillStyle = '#fff'; c.fill();
  }
  c.restore();
}
// The ring's height on a hanging sign. Off the screen, the sign waits at the edge with an arrow.
// `low` is as far down as the sign may go. A ring above or below the view gets an arrow.
export function drawSign(c, x, ringY, ry, k, low, text) {
  const above = ringY - ry - 30 * k, h = 38 * k, topEdge = 40 + 40 * k, bottomEdge = low, y = clamp(above, topEdge, bottomEdge);
  const arrow = above > bottomEdge ? 1 : ringY + ry * .5 < topEdge ? -1 : 0;
  c.save(); c.font = 'italic 900 '+Math.round(29 * k)+'px "Barlow Condensed",Impact,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  const w = Math.max(56 * k, c.measureText(text).width + 28 * k);
  if (!arrow && y === above) for (const side of [-1, 1]) line(c, x + side * w * .3, y + h / 2, x + side * w * .16, ringY - ry, 2.4 * k, '#6b4a2a');
  rr(c, x - w / 2, y - h / 2, w, h, 9 * k); paint(c, vertical(c, y - h / 2, y + h / 2, ['#fff2c4', '#f5c653']), 3 * k);
  c.fillStyle = '#2a1c33'; c.fillText(text, x - 1 * k, y + 1.5 * k);
  if (arrow) {const ay = y + arrow * (h / 2 + 12 * k); poly(c, [[x - 12 * k, ay - arrow * 6 * k], [x + 12 * k, ay - arrow * 6 * k], [x, ay + arrow * 8 * k]]); paint(c, '#ffd044', 2.6 * k);}
  c.restore();
}

// ---------- The ship, its crew and its cargo ----------
export function drawShip(c, art, x, y, s, o) {
  const t = o.t;
  c.save(); c.translate(x, y); c.rotate(o.tilt || 0); c.scale(s * (1 + (o.squash || 0)), s * (1 - (o.squash || 0)));
  c.lineCap = c.lineJoin = 'round';
  // The propeller, behind the hull.
  c.save(); c.translate(-96, 60); line(c, 0, 0, 14, 0, 6, INK); const spin = o.quiet ? .6 : t * (10 + (o.speed || 0) * 22);
  for (let i = 0; i < 3; i++) {const a = Math.cos(spin + i * TAU / 3); ell(c, -2, a * 13, 5, Math.abs(a) * 13 + 2); paint(c, i ? '#e8b04a' : '#ffd77a', 2);}
  ell(c, 0, 0, 5, 5); paint(c, '#c8483f', 2); c.restore();
  // The pennant on top streams back in the wind.
  line(c, -34, -106, -34, -126, 2.6, INK);
  c.beginPath(); c.moveTo(-34, -126);
  for (let i = 1; i <= 6; i++) c.lineTo(-34 - i * 7, -126 + i * .9 + Math.sin((o.quiet ? 0 : t * 9) - i * .9) * i * .7);
  for (let i = 6; i >= 1; i--) c.lineTo(-34 - i * 7, -116 - i * 1.1 + Math.sin((o.quiet ? 0 : t * 9) - i * .9) * i * .7);
  c.lineTo(-34, -115); c.closePath(); paint(c, '#ff5a63', 1.8);
  c.drawImage(art.body, -150, -126, 300, 240);
  // The silk canopy banks a fraction behind the keel. All deck coordinates stay fixed.
  const silk = painting('isles/airship.png');
  if (silk) {
    c.save(); c.translate(0, -62);
    c.beginPath(); c.ellipse(-3, 0, 98, 42, 0, 0, TAU); c.clip();
    c.rotate(o.quiet ? 0 : -(o.tilt || 0) * .21 + .012 * Math.sin(t * 2));
    c.drawImage(silk, .17 * silk.width, 0, .79 * silk.width, .8 * silk.height, -108, -48, 216, 99);
    c.restore();
  }
  // The crew stand behind the gold rail.
  if (o.crew !== false) {c.save(); c.beginPath(); c.rect(-140, -130, 300, 130 + SHIP.deck + 1); c.clip();
  const hop = o.cheer > 0 && !o.quiet ? Math.abs(Math.sin(o.cheer * Math.PI * 2)) * 9 : 0;
  tally(c, -58, SHIP.deck + 3 - hop * .5, 40, t, o.alarm, {quiet:o.quiet, happy:o.cheer > 0});
  const shiver = o.wet > 0 && !o.quiet ? Math.sin(t * 46) * 1.3 * Math.min(1, o.wet * 2) : 0;
  drawDot(c, o.scared || o.wet > .3 ? 'scared' : o.cheer > 0 ? 'cheer' : 'stand', 50 + shiver, SHIP.deck + 5 - hop, 52, {t, quiet:o.quiet, lift:hop});
  if (o.wet > 0) for (let i = 0; i < 7; i++) {
    const u = (t * 1.5 + i * .37) % 1; c.globalAlpha = Math.min(1, o.wet * 1.6) * (1 - u); ell(c, 34 + (i * 5.3) % 34, SHIP.deck - 32 + u * 32, 1.9, 3.1); paint(c, '#bff0ff', 1, '#3a8fd0'); c.globalAlpha = 1;
  }
  const pose = {face:1, rank:3, airborne:true, time:t, quiet:o.quiet, still:true, move:o.move || 'idle', k:o.moveK || 0, flash:0};
  if (!drawHero(c, -10, SHIP.deck + 7, 82, pose)) {ell(c, -10, SHIP.deck - 32, 17, 17); paint(c, '#e9a24a', 2.4); rr(c, -23, SHIP.deck - 18, 26, 26, 7); paint(c, '#b52a45', 2.4);}
  c.restore();}
  // The ship's wheel.
  c.save(); c.translate(18, 30); c.rotate(o.quiet ? 0 : (o.tilt || 0) * 5); ell(c, 0, 0, 11, 11); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); c.lineWidth = 3.4; c.strokeStyle = '#d99a52'; c.stroke();
  for (let i = 0; i < 6; i++) {const a = i * TAU / 6; line(c, 0, 0, Math.cos(a) * 15, Math.sin(a) * 15, 2.4, '#8a5530');}
  c.restore();
  lantern(c, o.glow || 0, t, o.flame);
  c.restore();
}
export function drawStone(c, x, y, q, t, spin = 0) {
  c.save(); c.translate(x, y); c.rotate(spin); c.lineJoin = 'round';
  const g = c.createRadialGradient(0, 0, q * .5, 0, 0, q * 1.7); g.addColorStop(0, '#a57bff5a'); g.addColorStop(1, '#a57bff00'); c.fillStyle = g; c.fillRect(-q * 1.7, -q * 1.7, q * 3.4, q * 3.4);
  const rock = [[-.9, -.35], [-.45, -.92], [.35, -.95], [.92, -.4], [.98, .3], [.5, .9], [-.35, .96], [-.95, .4]].map(([a, b]) => [a * q, b * q]);
  poly(c, rock); paint(c, vertical(c, -q, q, ['#6f6796', '#3e3764', '#231e42']), Math.max(2, q * .11));
  poly(c, [[-.8, -.32], [-.42, -.8], [.3, -.84], [-.1, -.3]].map(([a, b]) => [a * q, b * q])); c.fillStyle = 'rgba(214,204,255,.3)'; c.fill();
  c.globalAlpha = .6 + Math.sin(t * 3 + x) * .25; c.strokeStyle = '#c9a8ff'; c.lineWidth = Math.max(1.3, q * .07);
  c.beginPath(); c.moveTo(-q * .8, q * .3); c.lineTo(-q * .5, q * .62); c.lineTo(-q * .3, q * .86); c.moveTo(q * .82, -q * .2); c.lineTo(q * .72, q * .2); c.lineTo(q * .86, q * .4); c.stroke();
  c.restore();
}
export function drawBalloon(c, x, y, q) {
  c.save(); c.lineJoin = 'round';
  const g = c.createRadialGradient(x - q * .35, y - q * .45, q * .1, x, y, q * 1.15); g.addColorStop(0, '#ffe3d4'); g.addColorStop(.35, '#ff8a5c'); g.addColorStop(1, '#c93a4a');
  c.beginPath(); c.moveTo(x, y + q * 1.16); c.bezierCurveTo(x - q * .5, y + q * .9, x - q, y + q * .5, x - q, y - q * .05); c.arc(x, y - q * .05, q, Math.PI, 0); c.bezierCurveTo(x + q, y + q * .5, x + q * .5, y + q * .9, x, y + q * 1.16); c.closePath();
  paint(c, g, Math.max(2, q * .1)); poly(c, [[x - q * .16, y + q * 1.32], [x + q * .16, y + q * 1.32], [x, y + q * 1.12]]); paint(c, '#c93a4a', Math.max(1.4, q * .07)); c.restore();
}
export function drawRope(c, x, y, u, v, k) {
  c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo((x + u) / 2 + 3 * k, (y + v) / 2, u, v); c.lineWidth = 3.4 * k; c.strokeStyle = INK; c.stroke(); c.lineWidth = 1.9 * k; c.strokeStyle = '#d8b57a'; c.stroke();
}
// A gust: a turning ball of wind. Rising air is gold and sinking air is blue.
export const WIND = {up:['#fff2b8', '#ffc94a', '#ff9d2e'], down:['#dff5ff', '#7cc8ff', '#4a7dff']};
export function drawGust(c, x, y, q, up, t, alpha = 1, hot = false) {
  const [light, mid, deep] = up ? WIND.up : WIND.down, way = up ? -1 : 1;
  c.save(); c.translate(x, y); c.globalAlpha = alpha; c.lineCap = 'round';
  // Streams of air above and below show which way it is moving.
  for (let i = 0; i < 7; i++) {
    const u = (t * .8 + i * .383) % 1, sx = ((i * .618) % 1 - .5) * q * 1.7, sy = way * lerp(-q * 2.1, q * 2.1, u), long = q * (.5 + (i % 3) * .16);
    const a = Math.sin(Math.PI * u); c.globalAlpha = alpha * a * .95; line(c, sx, sy, sx, sy - way * long, q * (i % 2 ? .085 : .055), i % 2 ? light : mid);
  }
  c.globalAlpha = alpha;
  const g = c.createRadialGradient(0, 0, q * .1, 0, 0, q * 1.42); g.addColorStop(0, '#111c44'); g.addColorStop(.5, '#16245a'); g.addColorStop(.7, deep); g.addColorStop(.76, deep+(hot ? 'cc' : '66')); g.addColorStop(1, deep+'00');
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, q * 1.42, 0, TAU); c.fill();
  // Three arms spiral out of the middle.
  for (let i = 0; i < 3; i++) {
    const spin = -way * t * 2.1 + i * TAU / 3;
    c.beginPath(); for (let n = 0; n <= 14; n++) {const u = n / 14, a = spin - way * u * 2.5, d = q * (.66 + u * .5); c.lineTo(Math.cos(a) * d, Math.sin(a) * d);}
    c.lineWidth = q * .15; c.strokeStyle = mid; c.stroke(); c.lineWidth = q * .06; c.strokeStyle = light; c.stroke();
  }
  ell(c, 0, 0, q * .68, q * .68); c.lineWidth = q * .05; c.strokeStyle = light+'aa'; c.stroke();
  c.restore();
}
// The storm that chases the ship. `x` is its leading edge.
export function drawStorm(c, art, x, v, near) {
  const {H, k, t} = v;
  if (x < -90 * k) return;
  const size = 210 * k;
  c.save();
  c.fillStyle = '#171d3a'; c.fillRect(-10, 0, Math.max(0, x - 60 * k) + 10, H);
  for (let row = 0; row * 78 * k < H + size; row++) for (const layer of [1, 0]) {
    const roll = v.quiet ? 0 : Math.sin(t * 1.3 + row * 1.9 + layer) * 10 * k;
    c.drawImage(art.front[(row + layer) % 3], x - size * .72 - layer * 52 * k + roll, row * 78 * k - size * .5 + layer * 30 * k, size, size);
  }
  // Someone is in there.
  if (near > .3) {
    const blink = t % 4.1 < .16 ? .12 : 1, ex = x - 88 * k, ey = H * .42 + Math.sin(t * .9) * 12 * k;
    c.globalAlpha = clamp((near - .3) * 2.4); c.shadowColor = '#ffd24a'; c.shadowBlur = 20 * k; c.fillStyle = '#ffe27a';
    for (const side of [-1, 1]) {ell(c, ex + side * 19 * k, ey, 8.5 * k, 11 * k * blink, side * .22); c.fill();}
    c.shadowBlur = 0; c.fillStyle = '#1a1430'; if (blink === 1) for (const side of [-1, 1]) {ell(c, ex + side * 19 * k + 2.5 * k, ey, 2.4 * k, 8 * k); c.fill();}
  }
  c.restore();
}
export function drawBolt(c, x, y, u, v, k, alpha, seed) {
  const r = seeded(seed); c.save(); c.globalAlpha = alpha; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x, y);
  for (let i = 1; i < 7; i++) c.lineTo(lerp(x, u, i / 7) + (r() - .5) * 44 * k, lerp(y, v, i / 7));
  c.lineTo(u, v); c.lineWidth = 9 * k; c.strokeStyle = '#8fb4ff80'; c.stroke(); c.lineWidth = 3.4 * k; c.strokeStyle = '#fffbe6'; c.stroke(); c.restore();
}
export function drawFlame(c, x, y, q, t, name = 'gold') {
  const hue = FLAMES[name];
  c.save(); c.translate(x, y);
  const g = c.createRadialGradient(0, 0, q * .2, 0, 0, q * 3); g.addColorStop(0, hue[2]+'d0'); g.addColorStop(.4, hue[3]+'66'); g.addColorStop(1, hue[0]+'00'); c.fillStyle = g; c.fillRect(-q * 3, -q * 3, q * 6, q * 6);
  for (const [f, color] of [[1, hue[0]], [.7, hue[1]], [.4, hue[2]]]) {
    const w = Math.sin(t * 9 + f * 5) * q * .14; c.beginPath(); c.moveTo(0, q * .9); c.bezierCurveTo(-q * f, q * .7, -q * .8 * f, -q * .1, w, q * .8 - q * 2.1 * f); c.bezierCurveTo(q * .8 * f, -q * .1, q * f, q * .7, 0, q * .9); c.fillStyle = color; c.fill();
  }
  c.restore();
}

// ---------- The height scale ----------
// A whole number line down the side. The arrows show each move, so a sum is a walk along the line.
export function drawScale(c, v, o) {
  const {H, k} = v, x = 6 * k, w = 42 * k, top = 46, bottom = H - 14 * k, mid = (top + bottom) / 2, per = (bottom - top - 24 * k) / 2 / o.span, at = n => mid - n * per;
  c.save(); rr(c, x, top, w, bottom - top, 12 * k); paint(c, 'rgba(14,20,44,.84)', 3 * k, '#e2ac45');
  c.save(); rr(c, x + 2 * k, top + 2 * k, w - 4 * k, bottom - top - 4 * k, 10 * k); c.clip();
  c.fillStyle = 'rgba(120,170,255,.16)'; c.fillRect(x, top, w, mid - top); c.fillStyle = 'rgba(120,80,220,.2)'; c.fillRect(x, mid, w, bottom - mid); c.restore();
  const max = o.max / 10, every = max > 10 ? 5 : max > 6 ? 5 : 2, minor = max > 15 ? 2 : 1, size = Math.max(10.5, 13 * k);
  c.font = '800 '+size+'px Inter,system-ui,sans-serif'; c.textAlign = 'right'; c.textBaseline = 'middle';
  // The ring's height is a gold tag on the scale. Numbers that would touch it step aside.
  const goal = o.fog || o.target === null ? null : at(o.target), clear = y => goal === null || Math.abs(y - goal) > size * 1.15;
  for (let n = -max; n <= max; n++) {
    const y = at(n * 10), big = n % every === 0;
    if (!big && n % minor) continue;
    if (o.fog && n) continue;
    c.strokeStyle = n === 0 ? '#ffe9a8' : big ? '#c9d6f2' : '#7485ad'; c.lineWidth = n === 0 ? 2.4 : big ? 1.7 : 1;
    c.beginPath(); c.moveTo(x + w - (n === 0 ? w - 3 * k : big ? 11 * k : 7 * k), y); c.lineTo(x + w - 3 * k, y); c.stroke();
    if (big && n && clear(y)) {c.fillStyle = '#dbe5fa'; c.fillText((n < 0 ? '−' : '')+Math.abs(n), x + w - 14 * k, y);}
  }
  if (clear(mid - size * .72)) {c.fillStyle = '#ffe9a8'; c.fillText('0', x + 15 * k, mid - size * .72);}
  if (o.fog) {c.textAlign = 'center'; c.fillStyle = 'rgba(210,222,250,.5)'; for (const f of [.25, .75]) c.fillText('?', x + w / 2, lerp(top, bottom, f));}
  // The moves so far, and the one happening now.
  const ax = x + w + 7 * k;
  (o.moves || []).forEach(([a, b], i) => {
    const y1 = at(a), y2 = at(b), up = b > a, px = ax + i * 9 * k;
    if (Math.abs(y1 - y2) < 2) return;
    const color = up ? WIND.up[1] : WIND.down[1]; line(c, px, y1, px, y2, 7 * k, INK); line(c, px, y1, px, y2, 4 * k, color);
    poly(c, [[px - 7 * k, y2 + (up ? 5 : -5) * k], [px + 7 * k, y2 + (up ? 5 : -5) * k], [px, y2 - (up ? 6 : -6) * k]]); paint(c, color, 1.8 * k);
  });
  if (goal !== null) {
    const text = (o.target < 0 ? '−' : '')+Math.abs(o.target) / 10, h = size * .72;
    poly(c, [[x + 2 * k, goal - h], [x + w - 9 * k, goal - h], [x + w + 1 * k, goal], [x + w - 9 * k, goal + h], [x + 2 * k, goal + h]]); paint(c, '#ffd044', 2 * k);
    c.fillStyle = '#2a1c33'; c.textAlign = 'center'; if (text.length > 4) c.font = '800 '+size * .82+'px Inter,system-ui,sans-serif'; c.fillText(text, x + w / 2 - 3 * k, goal + .5 * k);
  }
  const y = at(clamp(o.height, -o.span, o.span));
  poly(c, [[x + w + 13 * k, y - 8 * k], [x + w - 2 * k, y], [x + w + 13 * k, y + 8 * k]]); paint(c, '#fff', 2.2 * k);
  c.restore();
}
