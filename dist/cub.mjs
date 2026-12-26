// Leo as a cub, for Keys of the Kingdom. He is the arcade's one painting of young Leo (keys/leo-cub-idle.png), cut at the
// joints so he can run, wave, reach, carry the lamb and look up in wonder. All places below are pixels in that painting.
import {loadPainting, painting} from './painted-art.mjs';
import {drawLamb} from './companions.mjs';

const FILE = 'keys/leo-cub-idle.png', TALL = 598, FLOOR = 601, MID = 172, EDGE = '#3a1d12', TAU = Math.PI * 2;
export const loadCub = () => loadPainting(FILE);
const CUTS = {
  head:[[-5, -5], [326, -5], [326, 150], [284, 186], [268, 202], [254, 214], [244, 223], [224, 227], [204, 222], [184, 214], [160, 208], [142, 204], [126, 198], [104, 182], [60, 150], [-5, 150]],
  torso:[[122, 240], [128, 226], [137, 220], [136, 208], [146, 204], [160, 206], [184, 212], [204, 220], [224, 224], [244, 220], [252, 217], [262, 236], [264, 262], [264, 300], [267, 326], [274, 346], [272, 374], [281, 416], [276, 430], [273, 441], [262, 441], [261, 433], [255, 436], [257, 456], [250, 460], [241, 455], [242, 437], [222, 441], [188, 438], [183, 425], [178, 437], [145, 428], [142, 394], [133, 412], [124, 396], [128, 383], [136, 368], [137, 358], [139, 340], [144, 312], [150, 298], [150, 282], [145, 262], [136, 246]],
  sleeve:[[66, 356], [64, 336], [72, 306], [84, 290], [98, 262], [110, 243], [124, 234], [136, 237], [146, 252], [153, 280], [152, 300], [146, 314], [141, 342], [138, 364], [126, 364], [124, 356], [104, 346], [80, 343], [78, 354]],
  paw:[[74, 346], [82, 344], [104, 347], [124, 357], [127, 362], [120, 388], [124, 398], [134, 414], [138, 426], [130, 435], [123, 434], [126, 448], [114, 458], [90, 452], [76, 432]],
  farSleeve:[[258, 240], [268, 246], [284, 284], [292, 306], [298, 312], [306, 334], [298, 346], [286, 354], [270, 357], [272, 346], [266, 326], [262, 300]],
  farPaw:[[270, 358], [286, 355], [299, 347], [307, 362], [318, 408], [316, 434], [302, 447], [288, 447], [274, 436], [281, 418], [274, 392]],
  thigh:[[120, 436], [132, 436], [138, 426], [135, 412], [142, 396], [145, 428], [178, 437], [184, 426], [188, 438], [224, 441], [208, 456], [202, 470], [192, 497], [188, 512], [150, 519], [106, 512], [108, 503], [116, 488], [118, 468]],
  shin:[[116, 486], [194, 486], [189, 526], [173, 540], [171, 550], [170, 562], [184, 580], [180, 602], [110, 602], [107, 584], [119, 556], [116, 530], [105, 514]],
  farThigh:[[224, 443], [241, 440], [240, 456], [250, 462], [258, 457], [258, 441], [277, 441], [277, 482], [273, 498], [274, 508], [238, 515], [199, 510], [206, 494], [201, 472], [208, 456]],
  farShin:[[203, 484], [276, 484], [274, 516], [262, 530], [262, 548], [286, 552], [302, 568], [300, 582], [280, 589], [258, 589], [230, 580], [208, 572], [210, 540], [207, 526], [198, 514]],
  tail:[[0, 444], [16, 444], [60, 488], [98, 480], [112, 455], [123, 455], [122, 482], [108, 494], [70, 516], [20, 520], [0, 502]]
};
const POSES = {
  //       near arm, elbow, far arm, elbow, head, lean, lie
  idle:[.02, -.05, -.02, -.05, 0, 0, 0], wave:[.1, -.3, -2.3, -.3, -.06, -.03, 0], carry:[-.36, -1.18, .2, -1.55, .05, -.05, 0], awe:[-.5, -1.75, -1.75, -.25, -.17, -.05, 0], reach:[-2.72, -.12, -2.5, -.3, -.95, 0, 1]
};
let cuts = null;
function pieces(img) {
  if (cuts) return cuts; cuts = {};
  for (const [name, pts] of Object.entries(CUTS)) {
    const s = document.createElement('canvas'); s.width = img.naturalWidth; s.height = img.naturalHeight; const g = s.getContext('2d'); g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.clip(); g.drawImage(img, 0, 0); cuts[name] = s;
  }
  return cuts;
}
const mix = (a, b, k) => a + (b - a) * k, calm = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : {matches:false};
const now = {pose:null, run:0, t:0};

// Draws him h tall with his feet at the origin, facing right. mood is one of POSES or 'run'; moving sets his legs going.
export function drawCub(c, mood, h, {t = 0, moving = false, quiet = calm.matches} = {}) {
  const img = painting(FILE); if (!img) return false;
  const P = pieces(img), goal = POSES[mood] || POSES.idle, dt = Math.abs(t - now.t), k = !now.pose || quiet || dt > .5 ? 1 : 1 - Math.exp(-dt * 13); now.t = t;
  now.pose = now.pose ? now.pose.map((n, i) => mix(n, goal[i], k)) : [...goal]; now.run = mix(now.run, moving ? 1 : 0, k);
  let [near, nearFold, far, farFold, nod, lean, lie] = now.pose; const run = quiet ? 0 : now.run * (1 - lie), wave = (speed, off = 0) => quiet ? 0 : Math.sin(t * speed + off), phase = t * 12.5, busy = mood === 'carry' ? 1 : 0;
  const u = h / TALL, part = name => c.drawImage(P[name], 0, 0), ball = (x, y, rx, ry, fill) => {c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fillStyle = fill; c.fill();};
  const turn = (x, y, a, draw) => {c.save(); c.translate(x, y); c.rotate(a); c.translate(-x, -y); draw(); c.restore();};
  // Each leg swings from the hip and folds at the knee as it comes forward. The lower foot always meets the ground.
  const leg = beat => {const s = Math.sin(phase + beat), up = Math.max(0, Math.cos(phase + beat)); return {hip:run * (-.12 - .72 * s) + lie * .06 * wave(7, beat), knee:run * (.3 + 1.05 * up) + lie * (.12 + .1 * wave(7, beat)), foot:run * (.1 * s - .25 * up)};};
  const legs = [leg(0), leg(Math.PI)], low = legs.map(l => 50 * Math.cos(l.hip) + 111 * Math.cos(l.hip + l.knee)), drop = run ? 161 - Math.max(...low) : 0, hop = run * Math.abs(Math.sin(phase + .6)) * 16;
  const swing = run * Math.sin(phase) * (1 - busy); near = mix(near, -.05 + .95 * swing, run * (1 - busy)); nearFold = mix(nearFold, -1.25 - .25 * swing, run * (1 - busy)); far = mix(far, -.15 - .95 * swing, run * (1 - busy)); farFold = mix(farFold, -1.2 + .25 * swing, run * (1 - busy));
  if (mood === 'wave' && !run) farFold += .42 * wave(9); if (mood === 'awe' && !run) far += .05 * wave(2.4); if (mood === 'reach') {near += .12 * wave(5); far -= .12 * wave(5);}
  if (mood === 'idle' || mood === 'run') {near += .035 * wave(2.1) * (1 - run); far -= .035 * wave(2.1) * (1 - run);}
  c.save(); c.scale(u, u); c.lineCap = c.lineJoin = 'round'; c.imageSmoothingQuality = 'high';
  if (lie) {c.translate(-285 * lie, -132 * lie); c.rotate(1.46 * lie);}
  c.translate(-MID, -FLOOR + drop - hop); if (run) turnBody();
  function turnBody() {c.translate(190, 440); c.rotate(run * (.13 + .03 * Math.sin(phase * 2))); c.translate(-190, -440);}
  const lower = (which, l, hx, hy, kx, ky, top, bottom, cloth, dx) => {c.save(); c.translate(dx * run, 0); turn(hx, hy, l.hip, () => {
    turn(kx, ky, l.knee, () => {ball(kx, ky, 35, 27, cloth); part(bottom);}); ball(hx, hy + 4, 37, 26, cloth); part(top);
  }); c.restore();};
  turn(120, 466, .07 * wave(2.2) + run * .22 * Math.sin(phase * 2) - run * .1, () => part('tail'));
  const arm = (x, y, ex, ey, a, fold, upper, hand, r) => turn(x, y, a, () => {turn(ex, ey, fold, () => {ball(ex, ey + 3, r, r * .8, EDGE); ball(ex, ey + 3, r - 3, r * .8 - 3, '#d98a3c'); part(hand);}); part(upper);});
  // Only a sliver of his far arm shows in the painting, so once it moves it borrows the near arm.
  const other = () => {
    if (Math.abs(far) < .12 && Math.abs(farFold) < .3) return arm(272, 268, 286, 346, far, farFold, 'farSleeve', 'farPaw', 15);
    c.save(); c.translate(262, 268); c.scale(.93, .93); c.translate(-128, -266); arm(128, 266, 104, 346, far, farFold, 'sleeve', 'paw', 23); c.restore();
  };
  if (!lie) other();
  lower('far', legs[1], 238, 446, 238, 492, 'farThigh', 'farShin', '#6a4936', -26); lower('near', legs[0], 156, 446, 148, 494, 'thigh', 'shin', '#6f4c38', 18);
  // The body leans from the hips, breathes, and carries the head and arms with it.
  const breath = .008 * wave(2.3); c.translate(190, 440); c.rotate(lean); c.scale(1 - breath * .6, 1 + breath); c.translate(-190, -440);
  ball(200, 432, 74, 16, '#5e3f30'); if (lie) {arm(128, 266, 104, 346, near, nearFold, 'sleeve', 'paw', 23); other();}
  part('torso'); c.beginPath(); c.moveTo(144, 258); c.quadraticCurveTo(153, 292, 144, 314); c.lineTo(138, 358); c.lineWidth = 3; c.strokeStyle = '#6b4a35'; c.stroke();
  ball(196, 210, 52, 17, '#b96a2f');
  turn(198, 214, nod + .02 * wave(1.4, .7) - run * (.1 + .035 * Math.sin(phase * 2 + .8)), () => {
    part('head');
    if (!quiet && (t % 3.9 < .13)) for (const [x, y, rx, ry] of [[182, 131, 22, 19], [257, 132, 14.5, 16]]) {ball(x, y, rx, ry, '#f0a64c'); c.beginPath(); c.arc(x, y - 5, rx * .85, .25, Math.PI - .25); c.lineWidth = 4.5; c.strokeStyle = EDGE; c.stroke();}
    if (mood === 'wave' || mood === 'awe') {c.beginPath(); if (mood === 'awe') c.ellipse(236, 196, 10, 12, 0, 0, TAU); else {c.moveTo(214, 186); c.quadraticCurveTo(234, 193, 252, 184); c.quadraticCurveTo(247, 211, 231, 211); c.quadraticCurveTo(217, 208, 214, 186);} c.closePath(); c.fillStyle = '#8c2f3a'; c.fill(); c.lineWidth = 3.5; c.strokeStyle = EDGE; c.stroke();}
  });
  if (busy) drawLamb(c, 'cheer', 266, 418 + 3 * wave(2.3), 205, {t, quiet, face:1});
  if (!lie) arm(128, 266, 104, 346, near, nearFold, 'sleeve', 'paw', 23);
  c.restore(); return true;
}
