// Leo's feelings. His head is painted without a face (docs/art-brief/LEO.md says how); the brows, eyes and mouth are drawn here
// from a few numbers, so one feeling always melts into the next. Coordinates are the painting's own pixels.
const mix = (a, b, k) => a + (b - a) * k, unit = n => Math.max(0, Math.min(1, n));
const ease = (k, a, b) => {const x = b > a ? unit((k - a) / (b - a)) : k >= b ? 1 : 0; return x * x * (3 - 2 * x);};
const ink = '#1d0f16', brown = '#33180f';

// ---------- Feelings ----------
//   brows   in mid out  how far each part of both brows moves (minus is up)    cock  lifts the near brow alone
//   eyes    open 0 to 1.5   under  the lower lid pushing up   slant  levels the eyes, 1 for round and open
//           big  size       lookX lookY  the gaze, -1 to 1    iris  size of the iris
//           glee  shut and smiling   wince  screwed shut
//   mouth   m  left corner, two points of the upper lip, right corner, two points of the lower lip
//           teeth  depth of the upper row   fang  their points   grit  both rows closed   tongue   cheek  crease of a smile
//   sweat, tear  0 to 1
const REST = {in:0, mid:0, out:0, cock:0, open:1, under:0, slant:0, big:1, lookX:0, lookY:0, iris:1, glee:0, wince:0, m:[639, 255, 662, 292, 712, 290, 757, 304, 742, 352, 664, 346], teeth:17, fang:10, grit:0, tongue:1, cheek:1, sweat:0, tear:0};
const shut = {teeth:0, fang:0, tongue:0};
export const FEELINGS = Object.fromEntries(Object.entries({
  grin:{},
  smile:{in:-10, mid:-9, out:-3, open:1.05, slant:.35, m:[634, 262, 664, 302, 716, 306, 757, 296, 716, 309, 664, 306], ...shut},
  friendly:{in:-22, mid:-20, out:-8, open:1.1, under:.35, slant:.5, m:[631, 250, 660, 290, 716, 292, 764, 298, 750, 366, 656, 360], teeth:18},
  laugh:{in:-32, mid:-28, out:-10, glee:1, m:[627, 246, 658, 284, 718, 286, 768, 296, 764, 388, 644, 380], teeth:17, fang:11},
  proud:{in:4, mid:-8, out:-12, cock:-10, open:.74, under:.25, m:[628, 248, 664, 304, 718, 308, 758, 292, 718, 314, 664, 312], ...shut},
  smirk:{in:7, mid:-4, out:-8, cock:-14, open:.78, under:.2, lookX:.35, m:[630, 246, 666, 300, 716, 306, 750, 300, 722, 318, 664, 322], teeth:12, fang:8, tongue:0},
  focus:{in:14, mid:8, out:-4, open:.74, under:.25, lookX:.5, m:[646, 280, 672, 292, 714, 296, 750, 302, 714, 300, 672, 296], cheek:.2, ...shut},
  dash:{in:12, mid:4, out:-8, open:.9, under:.15, lookX:.45, m:[634, 256, 660, 286, 714, 288, 760, 300, 746, 354, 658, 348], teeth:16},
  huff:{in:-10, mid:-6, out:2, open:.85, slant:.3, lookX:.2, m:[654, 282, 674, 274, 714, 280, 744, 302, 738, 342, 668, 338], teeth:6, fang:0, cheek:.2},
  grit:{in:21, mid:13, out:-4, open:.6, under:.5, lookX:.5, m:[632, 264, 660, 272, 718, 280, 768, 290, 756, 336, 660, 330], teeth:0, fang:0, grit:1, tongue:0, cheek:1},
  roar:{in:23, mid:11, out:-10, open:.84, under:.35, big:1.06, lookX:.6, iris:.86, m:[628, 258, 652, 258, 726, 262, 772, 290, 778, 398, 636, 402], teeth:17, fang:17},
  shout:{in:10, mid:-4, out:-10, open:1.05, lookX:.55, m:[644, 266, 664, 264, 722, 270, 760, 294, 758, 376, 652, 374], teeth:14, fang:11, cheek:.6},
  hope:{in:-38, mid:-28, out:-6, open:1.25, slant:.8, big:1.12, lookX:.7, lookY:-.5, m:[650, 270, 672, 288, 714, 292, 746, 298, 722, 328, 670, 326], teeth:9, fang:5, cheek:.5},
  wonder:{in:-40, mid:-34, out:-14, open:1.42, slant:1, big:1.2, lookX:.2, lookY:.15, iris:1.12, m:[660, 278, 680, 278, 720, 282, 738, 296, 732, 352, 670, 350], teeth:8, fang:0, cheek:.2},
  curious:{in:-8, mid:-6, out:-2, cock:-24, open:1.12, slant:.5, big:1.05, lookX:.7, lookY:.2, m:[660, 290, 684, 298, 714, 300, 744, 292, 714, 304, 684, 302], cheek:.2, ...shut},
  gasp:{in:-44, mid:-38, out:-14, open:1.5, slant:1, big:1.26, iris:.62, m:[660, 288, 662, 250, 736, 254, 742, 300, 744, 384, 662, 382], teeth:9, fang:0, tongue:.7, cheek:0, sweat:.7},
  whoa:{in:-40, mid:-24, out:2, open:1.36, slant:.9, big:1.16, iris:.74, lookX:.4, lookY:.5, m:[634, 292, 662, 270, 718, 274, 764, 302, 742, 336, 664, 338], teeth:0, fang:0, grit:1, tongue:0, cheek:0, sweat:1},
  worry:{in:-46, mid:-20, out:12, open:1.2, slant:1, big:1.1, iris:.84, lookY:.35, m:[650, 306, 676, 278, 712, 280, 744, 312, 716, 312, 674, 312], teeth:7, fang:0, tongue:0, cheek:0, sweat:1},
  ouch:{in:20, mid:12, out:6, wince:1, m:[630, 296, 658, 256, 722, 262, 768, 306, 730, 322, 668, 342], teeth:0, fang:0, grit:1, tongue:0, cheek:.4},
  dazed:{in:-34, mid:-10, out:12, cock:-8, open:.62, slant:.9, lookX:-.3, lookY:-.4, iris:.8, m:[652, 300, 674, 280, 708, 306, 742, 296, 712, 322, 676, 308], teeth:0, fang:0, tongue:.5, cheek:0},
  sad:{in:-50, mid:-18, out:20, open:.8, slant:1, big:1.05, lookX:.1, lookY:.9, iris:1.1, m:[648, 316, 676, 280, 712, 284, 744, 322, 712, 290, 676, 286], cheek:0, tear:1, ...shut},
  nope:{in:8, mid:0, out:-2, cock:-12, open:.5, under:.1, slant:.4, m:[658, 304, 682, 286, 714, 290, 746, 306, 714, 294, 682, 290], cheek:0, ...shut}
}).map(([name, f]) => [name, {...REST, ...f}]));

// ---------- What he feels, when ----------
// Each move is a line of feelings and the moment he has fully reached each one.
const STORY = {
  forge:[[0, 'focus'], [.26, 'focus'], [.41, 'grit'], [.52, 'grit'], [.68, 'huff'], [.84, 'smirk'], [1, 'grin']],
  attack:[[0, 'focus'], [.13, 'grit'], [.33, 'grit'], [.42, 'roar'], [.66, 'roar'], [.78, 'smirk'], [.92, 'smirk'], [1, 'grin']],
  guard:[[0, 'focus'], [.18, 'grit'], [.36, 'grit'], [.43, 'ouch'], [.54, 'ouch'], [.68, 'huff'], [.86, 'smirk'], [1, 'grin']],
  equip:[[0, 'curious'], [.24, 'wonder'], [.42, 'wonder'], [.58, 'friendly'], [.84, 'proud'], [1, 'grin']],
  recover:[[0, 'grit'], [.3, 'whoa'], [.62, 'whoa'], [.8, 'huff'], [1, 'smirk']],
  hurt:[[0, 'whoa'], [.12, 'ouch'], [.5, 'ouch'], [.63, 'dazed'], [.76, 'dazed'], [.88, 'focus'], [1, 'grin']],
  fall:[[0, 'ouch'], [.14, 'gasp'], [.56, 'gasp'], [.66, 'ouch'], [.8, 'ouch'], [.92, 'dazed'], [1, 'dazed']],
  rise:[[0, 'dazed'], [.14, 'dazed'], [.34, 'grit'], [.64, 'grit'], [.84, 'huff'], [1, 'grin']],
  throw:[[0, 'smirk'], [.14, 'focus'], [.27, 'shout'], [.4, 'shout'], [.54, 'hope'], [.82, 'hope'], [1, 'grin']],
  cheer:[[0, 'friendly'], [.1, 'smile'], [.22, 'laugh'], [.9, 'laugh'], [1, 'friendly']],
  victory:[[0, 'laugh']], shop:[[0, 'friendly']], watch:[[0, 'curious']], aim:[[0, 'focus']], ready:[[0, 'grit']], sad:[[0, 'sad']], slide:[[0, 'whoa']], run:[[0, 'dash']],
  jump:[[0, 'focus'], [.16, 'shout'], [.4, 'laugh'], [.7, 'laugh'], [.86, 'hope'], [.96, 'huff'], [1, 'dash']],
  open:[[0, 'focus'], [.32, 'grit'], [.76, 'grit'], [.9, 'huff'], [1, 'smirk']],
  arrive:[[0, 'dash'], [.24, 'huff'], [.6, 'smile'], [1, 'grin']],
  chest:[[0, 'curious'], [.2, 'curious'], [.32, 'grit'], [.4, 'grit'], [.5, 'wonder'], [.72, 'wonder'], [.86, 'laugh'], [1, 'friendly']],
  unlock:[[0, 'curious'], [.3, 'focus'], [.54, 'focus'], [.7, 'wonder'], [.88, 'friendly'], [1, 'grin']],
  collect:[[0, 'curious'], [.2, 'wonder'], [.32, 'wonder'], [.46, 'laugh'], [.8, 'laugh'], [1, 'friendly']],
  reveal:[[0, 'curious'], [.07, 'grit'], [.13, 'grit'], [.2, 'gasp'], [.36, 'gasp'], [.48, 'wonder'], [.8, 'wonder'], [1, 'grin']],
  tide:[[0, 'curious'], [.13, 'gasp'], [.32, 'gasp'], [.44, 'worry'], [.8, 'worry'], [1, 'focus']],
  bridge:[[0, 'curious'], [.12, 'whoa'], [.4, 'whoa'], [.52, 'worry'], [.76, 'whoa'], [1, 'huff']],
  curse:[[0, 'curious'], [.45, 'worry'], [.6, 'gasp'], [.69, 'ouch'], [.86, 'ouch'], [1, 'worry']],
  no:[[0, 'grin'], [.16, 'nope'], [.82, 'nope'], [1, 'smile']],
  defeat:[[0, 'smirk'], [.24, 'laugh'], [.5, 'laugh'], [.68, 'proud'], [1, 'grin']],
  cast:[[0, 'focus'], [.055, 'grit'], [.12, 'shout'], [.19, 'shout'], [.27, 'hope'], [.46, 'hope'], [.6, 'proud'], [1, 'grin']]
};
export function blendFace(a, b, k) {
  if (k <= 0) return a; if (k >= 1) return b; const out = {};
  for (const n in REST) out[n] = n === 'm' ? a.m.map((v, i) => mix(v, b.m[i], k)) : mix(a[n], b[n], k);
  return out;
}
// The face for one moment of a move. A game can colour how he feels while he runs or stands: mood = {feel:'worry', much:.5}.
export function feeling({move = 'idle', k = 0, time = 0, run = 0, phase = 0, quiet = false, mood}) {
  const F = FEELINGS, track = STORY[move], calm = !track || move === 'run'; let f;
  if (calm) {
    const moved = mood ? unit(mood.much) : 0; f = F.grin;
    // Standing about, the grin comes and goes, and something off to the side catches his eye.
    if (!quiet) {const t = time % 12.8; f = blendFace(f, F.smile, ease(t, 2.7, 3.2) * (1 - ease(t, 5.4, 5.9))); f = blendFace(f, F.curious, ease(t, 8, 8.4) * (1 - ease(t, 9.9, 10.4)));}
    const speed = move === 'run' && !quiet ? Math.max(run, .01) : run;
    if (speed > 0) {
      // He breathes with his stride: mouth wide as he springs, tighter as he lands.
      const stride = blendFace(F.dash, F.huff, quiet ? 0 : .5 - .5 * Math.cos(phase * 2 + .7)); f = blendFace(f, blendFace(F.dash, stride, .75), speed);
    }
    if (moved) f = blendFace(f, F[mood.feel], moved);
  } else {
    let i = 1; while (i < track.length - 1 && k > track[i][0]) i++;
    const a = track[i - 1], b = track[i];
    if (!b) f = F[a[1]];
    // A feeling flashes over his face in about a tenth of the move, just before its moment.
    else f = blendFace(F[a[1]], F[b[1]], ease(k, Math.max(a[0], b[0] - .11), b[0]));
    if ((move === 'victory' || move === 'shop') && !quiet) f = blendFace(f, move === 'shop' ? F.laugh : F.proud, ease(time % 4.2, 2.2, 2.6) * (1 - ease(time % 4.2, 3.6, 4.1)));
  }
  return f;
}

// ---------- Drawing ----------
export function drawFace(c, p) {
  const f = p.face, t = p.quiet ? .4 : p.time, line = (width, color = ink) => {c.lineWidth = width; c.strokeStyle = color; c.stroke();}, fill = color => {c.fillStyle = color; c.fill();};
  c.save(); c.lineCap = c.lineJoin = 'round';
  mouth(c, f, t, line, fill);
  const lid = 1 - unit(p.blink || 0);
  eye(c, f, lid, true, line, fill); eye(c, f, lid, false, line, fill);
  brow(c, f, true); brow(c, f, false);
  if (f.sweat > .04) for (const [x, y, s, o] of [[588, 150, 1, 0], [612, 118, .72, .45]]) {const d = p.quiet ? .3 : (t * 1.5 + o) % 1; drop(c, x - d * 10, y + d * 46, 19 * s * f.sweat * Math.sin(Math.PI * Math.min(1, d + .25)), line, fill);}
  if (f.tear > .04) {const d = p.quiet ? .4 : (t * .5) % 1; drop(c, 636 - d * 4, 226 + d * 74, 17 * f.tear * Math.sin(Math.PI * Math.min(1, d + .2)), line, fill);}
  c.restore();
}
function drop(c, x, y, s, line, fill) {
  if (s < 1) return; c.beginPath(); c.moveTo(x, y - s * 1.25); c.bezierCurveTo(x + s * .3, y - s * .5, x + s * .8, y, x + s * .62, y + s * .5); c.bezierCurveTo(x + s * .3, y + s, x - s * .3, y + s, x - s * .62, y + s * .5); c.bezierCurveTo(x - s * .8, y, x - s * .3, y - s * .5, x, y - s * 1.25); c.closePath(); line(7); fill('#8fdcff');
  c.beginPath(); c.ellipse(x - s * .2, y + s * .3, s * .16, s * .26, 0, 0, 7); fill('#fff');
}
function brow(c, f, near) {
  const lift = near ? f.cock : 0, k = near ? 1 : .72, [ox, oy, mx, my, ix, iy, w] = near ? [606, 163, 646, 148, 701, 188, 10] : [797, 203, 773, 194, 748, 206, 8];
  const o = oy + (f.out + lift) * k, m = my + (f.mid + lift) * k, i = iy + (f.in + lift * .6) * k, s = near ? 1 : -1;
  c.beginPath(); c.moveTo(ox, o); c.quadraticCurveTo(mx - 4 * s, m - w * 1.35, ix + 4 * s, i - w * .9); c.quadraticCurveTo(ix + 9 * s, i + w * .2, ix - 7 * s, i + w); c.quadraticCurveTo(mx - 2 * s, m + w * 1.1, ox, o); c.closePath();
  c.fillStyle = brown; c.fill(); c.lineWidth = 2.5; c.strokeStyle = brown; c.stroke();
}
function eye(c, f, lid, near, line, fill) {
  // Corners, then how high the lids stand, for the near eye and the smaller far one.
  const [ox, oy, ix, iy, up, low, r] = near ? [608, 187, 682, 220, 40, 17, 19] : [791, 231, 747, 222, 26, 12, 13], cx = (ox + ix) / 2, cy = (oy + iy) / 2, s = near ? 1 : .8;
  c.save(); c.translate(cx, cy); c.scale(near ? f.big : 1 + (f.big - 1) * .5, f.big);
  const O = {x:ox - cx, y:oy - cy + (near ? 9 : -2) * f.slant}, I = {x:ix - cx, y:iy - cy - (near ? 11 : 3) * f.slant};
  const glee = unit(f.glee * 2 - 1), wince = unit(f.wince * 2 - 1);
  if (glee > 0) {
    c.beginPath(); c.moveTo(O.x + 3, 13 * s); c.quadraticCurveTo(-1, (13 - 62 * glee) * s, I.x - 1, 15 * s); line(10 * s + 1);
  } else if (wince > 0) {
    // Screwed shut: two strokes that meet by his nose.
    const q = near ? 1 : -1; c.beginPath(); c.moveTo(-32 * q * s, -20 * wince * s); c.quadraticCurveTo(-4 * q * s, -8 * wince * s, 27 * q * s, 5 * s); c.quadraticCurveTo(0, 9 * wince * s, -28 * q * s, 22 * wince * s); line(10 * s + 1);
  } else {
    const open = f.open * lid * (1 - unit(f.glee * 2)) * (1 - unit(f.wince * 2)), my = (O.y + I.y) / 2, floor = my + low * (1 - f.under * 1.5), top = mix(floor - 2, my - up, open);
    const shape = () => {c.beginPath(); c.moveTo(O.x, O.y); c.quadraticCurveTo(0, top, I.x, I.y); c.quadraticCurveTo(0, floor, O.x, O.y); c.closePath();};
    if (open > .12) {
      c.save(); shape(); fill('#fbf8ff'); c.clip();
      const x = f.lookX * 11 * s + (near ? 1 : -1), y = my + (near ? -1 : 0) + f.lookY * 7 * s - 2, R = r * f.iris;
      c.beginPath(); c.arc(x, y, R, 0, 7); fill('#101c4c'); c.beginPath(); c.arc(x, y + R * .12, R * .8, 0, 7); fill('#2d56cf'); c.beginPath(); c.arc(x, y + R * .42, R * .46, 0, 7); fill('#5f8df2'); c.beginPath(); c.arc(x, y - R * .06, R * .47, 0, 7); fill('#0b0d22');
      // The upper lid shades the eye.
      c.beginPath(); c.moveTo(O.x, O.y); c.quadraticCurveTo(0, top, I.x, I.y); line(15 * s, '#2a1c4a55');
      c.beginPath(); c.arc(x + R * .34, y - R * .36, R * .3, 0, 7); fill('#fff'); c.restore();
      c.beginPath(); c.moveTo(O.x + 6 * (near ? 1 : -1), mix(O.y, floor, .3)); c.quadraticCurveTo(0, floor, I.x, I.y); line(3.4 * s, '#4a2413');
    }
    // The upper lid with its lashes, and a soft fold above it.
    const q = near ? -1 : 1; c.beginPath(); c.moveTo(O.x + 7 * q * s, O.y - 5 * s); c.lineTo(O.x, O.y); c.quadraticCurveTo(0, top, I.x, I.y + 1); line(8.4 * s + 1);
    if (open > .5) {c.beginPath(); c.moveTo(O.x * .8, mix(O.y, top, .3) - 9 * s); c.quadraticCurveTo(0, top - 12 * s, I.x * .7, mix(I.y, top, .3) - 9 * s); line(2.6, '#a8591c99');}
  }
  c.restore();
}
function mouth(c, f, t, line, fill) {
  const [lx, ly, ax, ay, bx, by, rx, ry, dx, dy, ex, ey] = f.m, at = (p0, p1, p2, p3, u) => (1 - u) ** 3 * p0 + 3 * u * (1 - u) ** 2 * p1 + 3 * u * u * (1 - u) * p2 + u ** 3 * p3;
  const top = u => ({x:at(lx, ax, bx, rx, u), y:at(ly, ay, by, ry, u)}), low = u => ({x:at(lx, ex, dx, rx, u), y:at(ly, ey, dy, ry, u)}), mid = top(.5), gap = low(.5).y - mid.y;
  // From his nose down to the upper lip.
  const under = top(.78); c.beginPath(); c.moveTo(746, 270); c.quadraticCurveTo(744, 281, under.x, Math.max(279, under.y)); line(5);
  const shape = () => {c.beginPath(); c.moveTo(lx, ly); c.bezierCurveTo(ax, ay, bx, by, rx, ry); c.bezierCurveTo(dx, dy, ex, ey, lx, ly); c.closePath();};
  if (gap > 5) {
    c.save(); shape(); fill('#2b0d1d'); c.clip();
    if (f.tongue > .05) {const q = low(.52), h = gap * .5 * f.tongue; c.beginPath(); c.ellipse(q.x + 4, q.y + h * .22, (rx - lx) * .3, h, .08, 0, 7); fill('#e2566d'); c.beginPath(); c.ellipse(q.x + 2, q.y + h * .1, (rx - lx) * .16, h * .55, .08, 0, 7); fill('#f58a97');}
    if (f.teeth > 1) {
      const w = Math.min(f.teeth, gap * .7); c.beginPath(); for (let i = 0; i <= 10; i++) {const q = top(i / 10); c.lineTo(q.x, q.y - 4);} for (let i = 10; i >= 0; i--) {const q = top(i / 10); c.lineTo(q.x, q.y + w * (.62 + .38 * Math.sin(Math.PI * i / 10)));} c.closePath(); fill('#fffdf8');
      for (const u of [.24, .8]) {const q = top(u), s = Math.min(f.fang, gap * .5); if (s > 1) {c.beginPath(); c.moveTo(q.x - 9, q.y + w * .6); c.lineTo(q.x + 1, q.y + w * .85 + s); c.lineTo(q.x + 11, q.y + w * .6); c.closePath(); fill('#fffdf8');}}
    }
    if (f.grit > .05) {
      // Two rows of teeth that close like a gate, so they part again without fading.
      const row = (edge, k) => {c.beginPath(); for (let i = 0; i <= 10; i++) {const q = edge(i / 10); c.lineTo(q.x, q.y);} for (let i = 10; i >= 0; i--) {const a = top(i / 10), b = low(i / 10), u = edge === top ? k : 1 - k; c.lineTo(mix(a.x, b.x, u), mix(a.y, b.y, u));} c.closePath(); fill('#fffdf8'); line(4, '#57324a');};
      const k = .5 * unit(f.grit); row(low, k); row(top, k);
      if (f.grit > .6) {c.beginPath(); for (let i = 1; i < 8; i++) {const a = top(i / 8), b = low(i / 8); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y);} line(3, '#8a6a86');}
    }
    c.restore();
  }
  shape(); line(7.4);
  if (f.cheek > .08) {c.beginPath(); c.moveTo(lx - 11 * f.cheek, ly + 3); c.quadraticCurveTo(lx - 1, ly - 9 * f.cheek, lx + 12 * f.cheek, ly - 1); line(6);}
  // A shadow under the lower lip lets the chin read when the mouth opens.
  if (gap > 26) {const a = low(.3), b = low(.7); c.beginPath(); c.moveTo(a.x + 6, a.y + 13); c.quadraticCurveTo((a.x + b.x) / 2, Math.max(a.y, b.y) + 21, b.x - 4, b.y + 13); line(4, '#d9a06a99');}
}
