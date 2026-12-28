import {FIELD_HEIGHT, itemTilt} from './slasher-engine.mjs';
import {cover, loadPainting, painting} from './painted-art.mjs';

const H = FIELD_HEIGHT;
const FONT = '"Barlow Condensed", Impact, "Arial Narrow", sans-serif';
export const TRAIL_LIFE = .17;
const RIMS = {
  gold:{light:'#fff1a8', base:'#ffd044', dark:'#a8741c'},
  sapphire:{light:'#c3d6ff', base:'#5b8cff', dark:'#223f9a'},
  ruby:{light:'#ffc6cc', base:'#ff5d73', dark:'#97203a'},
  emerald:{light:'#c8f8e0', base:'#3fcf91', dark:'#17704c'},
  amethyst:{light:'#e8d6ff', base:'#a77bff', dark:'#5530a6'}
};
// One palette per level: training yard at dusk, sunset on the walls, night in the throne room.
const THEMES = [
  {sky:['#16204a','#1f3063','#264c82','#2f7bb8'], glow:'120,180,255', dots:'99,135,206', streak:'108,145,222', far:'#14204a', windows:'#ffd98a', wall:'#0f1733', wallTop:'#2c3e6e', banner:'#2f56a0', bannerDark:'#1d3670'},
  {sky:['#241a4a','#57285f','#a9466a','#f08d4f'], glow:'255,200,120', dots:'255,178,122', streak:'255,190,140', far:'#2e1b45', windows:'#ffe0a0', wall:'#1a1030', wallTop:'#3f2856', banner:'#c23b55', bannerDark:'#7e1f37'},
  {sky:['#0f0b2a','#22164d','#3c1f72','#61309c'], glow:'190,150,255', dots:'169,139,255', streak:'190,160,255', far:'#170f36', windows:'#d9c2ff', wall:'#0c0920', wallTop:'#2c2154', banner:'#7a3fd0', bannerDark:'#4b2388', stars:true}
];
const CREST = new Path2D('M25 1 47 8v20c0 12-13 21-22 25C16 49 3 40 3 28V8Z');
const CREST_CROWN = new Path2D('m13 20 7 4 5-10 5 10 7-4-3 12H16Zm4 15h16v3H17Z');
const wave = n => Math.sin(n * 37.31 + 18) * .5 + .5;

function disc(c, x, y, r) {c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();}
function layer(width, scale, height = H) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(width * scale); canvas.height = Math.ceil(height * scale);
  const c = canvas.getContext('2d');
  c.scale(scale, scale);
  return [canvas, c];
}
function sky(c, t, w) {
  const g = c.createLinearGradient(0, 0, w * .55, H);
  t.sky.forEach((color, i) => g.addColorStop(i / (t.sky.length - 1), color));
  c.fillStyle = g; c.fillRect(0, 0, w, H);
  const glow = c.createRadialGradient(w * .5, H * .38, 10, w * .5, H * .38, Math.max(w, H) * .6);
  glow.addColorStop(0, 'rgba('+t.glow+',.24)'); glow.addColorStop(1, 'rgba('+t.glow+',0)');
  c.fillStyle = glow; c.fillRect(0, 0, w, H);
}
// Comic halftone dots gather in the corners, like the arcade's featured banner.
function halftone(c, t, w) {
  const reach = Math.max(w, H) * .5;
  for (let y = 4; y < H; y += 7) for (let x = (y / 7) % 2 ? 3.5 : 0; x < w; x += 7) {
    const fade = Math.max(0, 1 - Math.hypot(x, H - y) / reach) + Math.max(0, 1 - Math.hypot(w - x, y) / (reach * .85));
    if (fade < .03) continue;
    c.fillStyle = 'rgba('+t.dots+','+Math.min(.42, fade * .42).toFixed(3)+')';
    disc(c, x, y, 1.25);
  }
}
function streaks(c, t, w) {
  for (const [at, size, strength] of [[.3, 70, 1], [.39, 13, .7], [.74, 46, .8], [.82, 9, .6]]) {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, 'rgba('+t.streak+','+.03 * strength+')'); g.addColorStop(1, 'rgba('+t.streak+','+.15 * strength+')');
    c.save(); c.translate(w * at + H * .3, 0); c.transform(1, 0, -.62, 1, 0, 0);
    c.fillStyle = g; c.fillRect(0, 0, size, H); c.restore();
  }
}
function stars(c, w) {
  for (let n = 0; n < 90; n++) {
    const x = wave(n) * w, y = wave(n * 7 + 3) * H * .6, big = n % 9 === 0;
    c.fillStyle = 'rgba(255,248,220,'+(.35 + wave(n * 3) * .5).toFixed(2)+')';
    c.fillRect(x, y, big ? 2.5 : 1.5, big ? 2.5 : 1.5);
  }
}
function watermark(c, w) {
  const k = H * .56 / 54;
  c.save(); c.translate(w / 2 - 25 * k, H * .42 - 27 * k); c.scale(k, k);
  c.fillStyle = 'rgba(255,255,255,.035)'; c.fill(CREST);
  c.fillStyle = 'rgba(255,208,68,.06)'; c.fill(CREST_CROWN);
  c.restore();
}
// Distant castle towers sit between the sky and the front rampart.
function skyline(c, t, w) {
  const base = H - 40;
  c.fillStyle = t.far;
  c.fillRect(0, base - 28, w, 68);
  for (let x = 0; x < w; x += 22) c.fillRect(x, base - 38, 12, 10);
  let x = -10, n = 0;
  while (x < w + 40) {
    const k = wave(n), tw = 26 + k * 26, th = 70 + wave(n * 5 + 1) * 95, top = base - 28 - th;
    c.fillStyle = t.far;
    c.fillRect(x, top, tw, th + 30);
    c.beginPath(); c.moveTo(x - 5, top); c.lineTo(x + tw / 2, top - tw * 1.15); c.lineTo(x + tw + 5, top); c.fill();
    c.fillStyle = t.banner;
    c.beginPath(); c.moveTo(x + tw / 2, top - tw * 1.15 - 12); c.lineTo(x + tw / 2 + 14, top - tw * 1.15 - 8); c.lineTo(x + tw / 2, top - tw * 1.15 - 4); c.fill();
    c.fillRect(x + tw / 2 - .75, top - tw * 1.15 - 12, 1.5, 12);
    c.fillStyle = t.windows; c.globalAlpha = .55;
    for (let wy = top + 14; wy < base - 40; wy += 26) c.fillRect(x + tw / 2 - 2, wy, 4, 7);
    c.globalAlpha = 1;
    x += tw + 46 + wave(n * 3 + 2) * 90; n++;
  }
}
// The rampart is drawn over the medallions so they appear to fly up from behind the wall.
function rampart(c, t, w) {
  const top = H - 40;
  c.fillStyle = t.wall;
  c.fillRect(0, top, w, 40);
  for (let x = 6; x < w; x += 46) c.fillRect(x, top - 15, 27, 16);
  c.fillStyle = t.wallTop;
  c.fillRect(0, top, w, 3);
  for (let x = 6; x < w; x += 46) c.fillRect(x, top - 15, 27, 3);
  c.fillStyle = 'rgba(0,0,0,.28)';
  for (let row = 0; row < 3; row++) {
    const y = top + 10 + row * 11;
    c.fillRect(0, y, w, 1.5);
    for (let x = row % 2 ? 18 : 0; x < w; x += 36) c.fillRect(x, y - 10, 1.5, 10);
  }
  c.fillStyle = 'rgba(255,208,68,.4)';
  c.fillRect(0, top + 3, w, 1);
  banners(c, t, w);
}
function banners(c, t, w) {
  const top = H - 40;
  for (let x = w * .14; x < w; x += Math.max(260, w * .32)) {
    c.fillStyle = t.bannerDark;
    c.beginPath(); c.moveTo(x - 15, top - 2); c.lineTo(x + 15, top - 2); c.lineTo(x + 15, H - 2); c.lineTo(x, H - 10); c.lineTo(x - 15, H - 2); c.fill();
    c.fillStyle = t.banner;
    c.beginPath(); c.moveTo(x - 12, top - 2); c.lineTo(x + 12, top - 2); c.lineTo(x + 12, H - 6); c.lineTo(x, H - 13); c.lineTo(x - 12, H - 6); c.fill();
    c.fillStyle = '#ffd044';
    c.fillRect(x - 15, top - 4, 30, 3);
    c.beginPath();
    c.moveTo(x - 7, top + 17); c.lineTo(x - 7, top + 8); c.lineTo(x - 3.5, top + 12); c.lineTo(x, top + 6);
    c.lineTo(x + 3.5, top + 12); c.lineTo(x + 7, top + 8); c.lineTo(x + 7, top + 17); c.fill();
  }
}
// Paint the three planes just once per level/size. Overscan lets the camera drift continuously
// without seams. Only the bottom strip of each masonry layer ever contains visible pixels.
const skies = ['1-training-yard', '2-castle-walls', '3-throne-room'];
const overscan = 64;
const rimPath = rim => 'slasher/medallion-' + rim + '.png';
export function paintStage(level, width, scale) {
  for (const rim of Object.keys(RIMS)) loadPainting(rimPath(rim));
  const t = THEMES[level - 1];
  const [back, b] = layer(width, scale);
  sky(b, t, width);
  if (t.stars) stars(b, width);
  halftone(b, t, width);
  streaks(b, t, width);
  watermark(b, width);
  const folder = 'slasher/' + skies[level - 1] + '/';
  loadPainting(folder + 'sky.jpg').then(img => {
    if (!img || !back.width) return;
    b.save();
    b.globalAlpha = .84;
    cover(b, img, width, H);
    const vignette = b.createLinearGradient(0, 0, 0, H);
    vignette.addColorStop(0, '#070c1ce0');
    vignette.addColorStop(.6, '#10133342');
    vignette.addColorStop(1, '#10133318');
    b.fillStyle = vignette; b.fillRect(0, 0, width, H);
    b.restore();
  });
  const strip = (draw, height, file) => {
    const w = width + 2 * overscan;
    const [canvas, ctx] = layer(w, scale, height);
    ctx.translate(0, height - H);
    draw(ctx, t, w);
    loadPainting(folder + file).then(img => {
      if (!img || !canvas.width) return;
      // Keep the middle distance muted behind the number faces. The foreground wall
      // occludes the start of a toss and carries the original level's crown banners.
      const front = draw === rampart;
      const span = Math.max(front ? 600 : 1000, w);
      ctx.clearRect(0, H - height, w, height);
      ctx.save();
      ctx.drawImage(img, (w - span) / 2, H - height, span, height);
      ctx.globalCompositeOperation = 'source-atop';
      ctx.globalAlpha = front ? .62 : .78;
      ctx.fillStyle = front ? t.wall : t.far;
      ctx.fillRect(0, H - height, w, height);
      ctx.restore();
      if (front) banners(ctx, t, w);
    });
    return canvas;
  };
  return {back, middle:strip(skyline, 320, 'skyline.png'), front:strip(rampart, 58, 'rampart.png')};
}

export function dropStage(layers) {
  if (layers) for (const canvas of Object.values(layers)) canvas.width = canvas.height = 0;
}

function crownNub(c, r, k) {
  c.fillStyle = k.dark;
  c.beginPath();
  for (const [x, y] of [[-.4,-.7],[-.42,-1.13],[-.2,-.93],[0,-1.2],[.2,-.93],[.42,-1.13],[.4,-.7]]) c.lineTo(x * r, y * r);
  c.fill();
  c.fillStyle = '#ffd044';
  c.beginPath();
  for (const [x, y] of [[-.33,-.72],[-.35,-1.02],[-.18,-.86],[0,-1.09],[.18,-.86],[.35,-1.02],[.33,-.72]]) c.lineTo(x * r, y * r);
  c.fill();
}
// A royal number medallion: jewel rim, navy face, cream numeral. Drawn around the origin.
function medallion(c, value, r, rim) {
  const k = RIMS[rim];
  c.fillStyle = 'rgba(4,8,20,.38)'; disc(c, 3, 6, r);
  crownNub(c, r, k);
  const g = c.createLinearGradient(-r, -r, r, r);
  g.addColorStop(0, k.light); g.addColorStop(.45, k.base); g.addColorStop(1, k.dark);
  c.fillStyle = g; disc(c, 0, 0, r);
  const ring = painting(rimPath(rim));
  if (ring) {
    const half = r * 1.017;
    c.drawImage(ring, -half, -half, half * 2, half * 2);
  }
  const face = c.createRadialGradient(-r * .25, -r * .3, r * .05, 0, 0, r * .78);
  face.addColorStop(0, '#34528f'); face.addColorStop(.55, '#1b2a52'); face.addColorStop(1, '#0f1830');
  c.fillStyle = face; disc(c, 0, 0, r * .76);
  c.lineWidth = Math.max(1.5, r * .045); c.strokeStyle = k.light;
  c.beginPath(); c.arc(0, 0, r * .76, 0, Math.PI * 2); c.stroke();
  c.fillStyle = k.light;
  for (let i = 0; i < 8; i++) {const a = i * Math.PI / 4 + Math.PI / 8; disc(c, Math.cos(a) * r * .88, Math.sin(a) * r * .88, r * (ring ? .025 : .045));}
  const text = String(value), size = r * (text.length > 2 ? .8 : text.length > 1 ? 1.06 : 1.18);
  c.font = 'italic 900 '+size.toFixed(1)+'px '+FONT;
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#070b18'; c.fillText(text, r * .02 + 2, size * .05 + 3);
  c.fillStyle = '#fff6d2'; c.fillText(text, r * .02, size * .05);
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = r * .07; c.lineCap = 'round';
  c.beginPath(); c.arc(0, 0, r * .9, -2.55, -1.85); c.stroke();
}
function drawItems(c, s) {
  for (const it of s.items) {
    c.save();
    c.translate(it.x, it.y); c.rotate(itemTilt(it, s.clock));
    if (it.state === 'fade') {const k = 1 + (1 - it.fade) * .35; c.scale(k, k); c.globalAlpha = it.fade;}
    if (it.state === 'dud') c.globalAlpha = .62;
    medallion(c, it.value, it.r, it.rim);
    if (it.state === 'dud') {
      c.globalAlpha = .3 + it.hurt;
      c.fillStyle = '#ff4d5e'; disc(c, 0, 0, it.r * .76);
      c.globalAlpha = .9; c.strokeStyle = '#ffe1e1'; c.lineWidth = it.r * .12; c.lineCap = 'round';
      const d = it.r * .42;
      c.beginPath(); c.moveTo(-d, -d); c.lineTo(d, d); c.moveTo(d, -d); c.lineTo(-d, d); c.stroke();
    }
    c.restore();
  }
}
// Each half keeps the medallion art, clipped along the line of the cut.
function drawHalves(c, s) {
  for (const h of s.halves) {
    c.save();
    c.translate(h.x, h.y); c.rotate(h.rot + h.angle);
    c.beginPath(); c.rect(-h.r * 1.5, h.side < 0 ? -h.r * 1.5 : 0, h.r * 3, h.r * 1.5); c.clip();
    c.save(); c.rotate(h.tilt - h.angle); medallion(c, h.value, h.r, h.rim); c.restore();
    c.fillStyle = '#fff3b0';
    c.fillRect(-h.r * .97, h.side < 0 ? -2.5 : 0, h.r * 1.94, 2.5);
    c.restore();
  }
}
function drawSplats(c, s) {
  for (const p of s.splats) {
    c.save(); c.translate(p.x, p.y);
    c.globalAlpha = .4 * p.life / p.max;
    c.fillStyle = '#ffd044';
    c.beginPath();
    for (let i = 0; i < 24; i++) {
      const a = i / 24 * Math.PI * 2, reach = p.r * (i % 2 ? .45 + wave(p.seed + i) * .2 : .75 + wave(p.seed + i * 3) * .5);
      c.lineTo(Math.cos(a) * reach, Math.sin(a) * reach);
    }
    c.fill();
    for (let i = 0; i < 6; i++) {
      const a = wave(p.seed * 2 + i) * Math.PI * 2, d = p.r * (1.1 + wave(p.seed + i * 5) * .5);
      disc(c, Math.cos(a) * d, Math.sin(a) * d, 2.5 + wave(i + p.seed) * 4);
    }
    c.restore();
  }
}
function drawSparks(c, s) {
  for (const p of s.sparks) {
    const k = Math.max(0, p.life / p.max);
    if (p.ring) {
      c.globalAlpha = k; c.strokeStyle = p.color; c.lineWidth = 4 * k + 1;
      c.beginPath(); c.arc(p.x, p.y, p.r * (1.05 + (1 - k) * .8), 0, Math.PI * 2); c.stroke();
      continue;
    }
    c.globalAlpha = p.confetti ? Math.min(1, k * 2) : k;
    c.save(); c.translate(p.x, p.y); c.rotate(p.spin * p.life * 4);
    c.fillStyle = p.color;
    if (p.confetti) c.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
    else {c.beginPath(); c.moveTo(0, -p.size); c.lineTo(p.size * .5, 0); c.lineTo(0, p.size); c.lineTo(-p.size * .5, 0); c.fill();}
    c.restore();
  }
  c.globalAlpha = 1;
}
function drawPopups(c, s) {
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  for (const p of s.popups) {
    const k = p.life / p.max, grow = Math.min(1, (1 - k) * 6);
    c.globalAlpha = Math.min(1, k * 2.5);
    const fill = p.tone === 'gold' ? '#ffd044' : '#bfe0ff';
    c.font = 'italic 900 '+(24 + grow * 12).toFixed(1)+'px '+FONT;
    c.lineWidth = 6; c.strokeStyle = '#0b1022'; c.strokeText(p.text, p.x, p.y);
    c.fillStyle = fill; c.fillText(p.text, p.x, p.y);
    if (p.sub) {
      const y = p.y + 20 + grow * 6;
      c.font = 'italic 900 '+(14 + grow * 5).toFixed(1)+'px '+FONT;
      c.lineWidth = 5; c.strokeText(p.sub.toUpperCase(), p.x, y);
      c.fillStyle = '#fff4c2'; c.fillText(p.sub.toUpperCase(), p.x, y);
    }
  }
  c.globalAlpha = 1;
}
// The sword trail tapers from the newest point back to the tail, with a gold glow under a white edge.
function drawTrail(c, trail, now) {
  c.lineCap = 'round'; c.lineJoin = 'round';
  for (const pass of [0, 1]) for (let i = 1; i < trail.length; i++) {
    const a = trail[i - 1], b = trail[i];
    if (a.id !== b.id) continue;
    const life = 1 - (now - b.t) / TRAIL_LIFE;
    if (life <= 0) continue;
    const w = 1.5 + life * 8;
    c.strokeStyle = pass ? 'rgba(255,255,255,'+(.95 * life).toFixed(3)+')' : 'rgba(255,208,68,'+(.38 * life).toFixed(3)+')';
    c.lineWidth = pass ? w : w * 2.6;
    c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
  }
}
export function drawField(c, s, {scale, layers, trail, now, shake, quiet}) {
  const canvas = c.canvas;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, canvas.width, canvas.height);
  const pan = quiet ? 0 : Math.sin(s.clock * .32) * overscan * .94;
  if (layers) {
    c.drawImage(layers.back, 0, 0);
    c.drawImage(layers.middle, (pan * .38 - overscan) * scale, canvas.height - layers.middle.height);
  }
  c.setTransform(scale, 0, 0, scale, shake.x * scale, shake.y * scale);
  drawSplats(c, s);
  drawItems(c, s);
  drawHalves(c, s);
  // Only the first half owns the flash. Keep it on the cut, even as the pieces fall.
  if (!quiet) for (const half of s.halves) {
    if (half.side < 0 || half.life >= .16) continue;
    const f = half.life / .16, radius = half.r * 1.34;
    c.save(); c.translate(half.hitX, half.hitY); c.rotate(half.angle);
    c.globalAlpha = 1 - f*f;
    c.beginPath(); c.moveTo(-radius + f * radius, 0);
    c.lineTo(0, -4 * (1 - f)); c.lineTo(radius * (1 + .28*f), 0);
    c.lineTo(0, 4 * (1 - f)); c.closePath();
    c.fillStyle = '#fff8d0'; c.fill(); c.restore();
  }
  c.setTransform(1, 0, 0, 1, 0, 0);
  if (layers) c.drawImage(layers.front, (pan - overscan) * scale, canvas.height - layers.front.height);
  c.setTransform(scale, 0, 0, scale, shake.x * scale, shake.y * scale);
  drawSparks(c, s);
  drawPopups(c, s);
  c.setTransform(scale, 0, 0, scale, 0, 0);
  drawTrail(c, trail, now);
  if (s.flash > 0) {
    c.setTransform(1, 0, 0, 1, 0, 0);
    const w = canvas.width, h = canvas.height, edge = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .35, w / 2, h / 2, Math.max(w, h) * .75);
    edge.addColorStop(0, 'rgba(255,64,88,0)'); edge.addColorStop(1, 'rgba(255,64,88,'+(s.flash / .35 * .5).toFixed(3)+')');
    c.fillStyle = edge; c.fillRect(0, 0, w, h);
  }
}
