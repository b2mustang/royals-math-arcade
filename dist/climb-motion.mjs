// How Leo moves, in every game. The game's own clock owns progress; these poses only turn the joints of skeleton.mjs.
import {bones} from './skeleton.mjs';
import {feeling, blendFace} from './leo-face.mjs';
// Durations for multi-stage encounters stay on the encounter, including long knockbacks.
export const release = .12;
export const impact = {crystal:.42, torch:.30};
export const approach = .45;
// Accelerate and brake over the outer fifths. Keeping a steady middle pace
// prevents the feet from racing on long flights of stairs.
export function travel(k) {
  const a=.2, speed=1/(1-a);
  if (k<a) return speed*k*k/(2*a);
  if (k>1-a) return 1-speed*(1-k)*(1-k)/(2*a);
  return speed*(k-a/2);
}
const mix = (a,b,k) => a + (b-a)*k;
const pi = Math.PI;
const unit = n => Math.max(0, Math.min(1, n));
function ease(k, start, end) {
  const x = unit((k-start)/(end-start));
  return x*x*(3-2*x);
}
function pulse(k, a, b, c, d) {
  return ease(k,a,b) * (1-ease(k,c,d));
}

// Convert a game event to the same action that the armory previews. The second
// half of the interaction at a stair belongs to the walk onto the platform.
export function action(type, k = 0, details = {}) {
  switch (type) {
    case 'walk': return {move:details.slide ? 'slide' : 'run', k, tool:details.tool};
    case 'clash': case 'shard': return {move:'attack', k};
    case 'hit': return {move:details.blocked ? 'guard' : 'hurt', k, stun:!details.blocked};
    case 'knock': return {move:details.blocked ? 'recover' : 'fall', k};
    case 'lost': return {move:'fall', k:1};
    case 'free': return {move:'cheer', k};
    case 'tower': case 'castle': return {move:'victory', k};
    case 'split': case 'melt': return {move:'cast', tool:type === 'split' ? 'crystal' : 'torch', k};
    case 'aim': return {move:'aim', tool:details.tool, k};
    case 'collect': return {move:details.op === 'shield' ? 'equip' : 'collect', k};
    case 'open': case 'curse': case 'defeat': case 'unlock':
      // The shared rig reserves 'open' for pushing the door in Royal Orders.
      return k < approach ? {move:type==='open' ? 'chest' : type, k:k/approach} :
        {move:'run', k:(k-approach)/(1-approach)};
    case 'tide': case 'bridge': case 'reveal': case 'rise': case 'no': case 'shop': case 'watch': case 'arrive':
      return {move:type, k};
    default: return {move:'wait', k};
  }
}


// ---------- Poses ----------
// A pose lists only what differs from the ready stance. Lengths are 1/256 of Leo's height.
//   hx hy  hips, from their resting place      ln  lean of the back       hd  turn of the head
//   nx ny nt / fx fy ft  near and far foot: along the ground, height (minus is up) and toe-down turn
//   tw  shoulders turning toward the front     cp  wind under the cape    tl  lift of the tail
//   bd  his back bending on past the lean      hp  hips tipping           sh  shoulders lifting
// His arms are joint angles in degrees, so his paws always swing round his shoulders and elbows:
//   fa fe  shoulder and elbow of the free arm: 0 hangs down, 90 ahead, 180 up, -90 out behind
//   sa se sw  the sword arm: shoulder, elbow, and the blade on from the forearm. Write it as arm(shoulder, elbow, blade).
// The blade of arm() points 90 for straight ahead and 180 for straight up. Leo keeps it ahead of him, and raises it no
// further than straight up. His feet stand flat: a toe only tips up when he is knocked off them.
const arm = (sa, se, blade) => ({sa, se, sw:blade - sa - se});
export const STAND = {hx:0, hy:0, ln:.03, hd:0, ...arm(20, 48, 126), fa:16, fe:20, nx:-24, ny:0, nt:0, fx:25, fy:0, ft:0, tw:0, cp:0, tl:0, bd:.015, hp:0, sh:0};
const names = Object.keys(STAND), swings = new Set(['sa','se','sw','fa','fe']);
const curves = {
  io:x => x * x * (3 - 2 * x), out:x => 1 - (1 - x) ** 3, in:x => x * x * x, line:x => x,
  // Goes a little past the mark and settles back.
  back:x => 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2
};
// A curve like 'out/io' gives his body the first timing and his arms the second, so they follow through.
// Unless a pose says otherwise, his back bends the way it leans and his hips tip against his shoulders.
const at = (k, curve, pose = {}) => {const p = {...STAND, ...pose}; return {k, curve, pose:{...p, bd:pose.bd ?? Math.max(-.15, Math.min(.2, p.ln * .5)), hp:pose.hp ?? -.08 * p.tw}};};
const reel = {hx:-19, hy:8, ln:-.36, hd:-.16, nx:-35, fx:40, fy:-9, ft:-.1, cp:.5, tl:14, ...arm(56, 34, 116), fa:58, fe:52};
const seat = {hx:-10, hy:70, ln:.04, hd:.24, nx:66, nt:-.5, fx:78, ft:-.55, tl:-4, ...arm(8, 50, 98), fa:14, fe:40};
const aimed = {hy:2, ln:.13, hd:-.04, fx:32, nx:-28, ...arm(-6, 54, 102), fa:52, fe:99};
const reached = {hx:18, hy:12, ln:.34, hd:-.12, nx:-46, ny:-3, nt:.34, fx:36, ...arm(-14, 66, 112), fa:34, fe:106};
const MOVES = {
  // Keep both boots planted. Lift the hammer, drive its flat face into the mold, then catch the rebound.
  forge:[at(0), at(.20, 'out/io', {hx:-4, ln:-.09, hd:.14, tw:.12, tl:9, ...arm(78, 46, 164), fa:-12, fe:44}),
    at(.25, 'io', {hx:-4, ln:-.09, hd:.14, tw:.14, tl:12, ...arm(81, 48, 168), fa:-14, fe:48}),
    at(.46, 'io', {hx:9, hy:7, ln:.18, hd:.08, tw:.58, cp:.25, tl:16, ...arm(79, 31, 104), fa:-30, fe:56}),
    at(.51, 'out', {hx:9, hy:7, ln:.18, hd:.1, tw:.58, cp:.26, tl:14, ...arm(79, 31, 104), fa:-30, fe:56}),
    at(.63, 'out', {hx:5, hy:3, ln:.12, hd:.08, tw:.32, tl:8, ...arm(62, 44, 124), fa:-14, fe:48}),
    at(1, 'io')],

  // Sword straight up, a breath, then a lunge that lands on the blow.
  attack:[at(0), at(.17, 'out/io', {hx:-9, hy:8, ln:-.17, hd:.12, nx:-31, fx:29, fy:-9, tw:-.25, tl:10, bd:-.18, ...arm(146, 36, 158), fa:62, fe:40}),
    at(.31, 'io', {hx:-13, hy:10, ln:-.23, hd:.15, nx:-31, fx:35, fy:-13, tw:-.35, tl:16, bd:-.18, ...arm(178, 26, 156), fa:68, fe:38}),
    at(.46, 'in', {hx:21, hy:13, ln:.29, hd:-.13, nx:-41, ny:-3, nt:.38, fx:60, tw:.85, cp:.75, tl:26, bd:.22, ...arm(62, 12, 96), fa:-66, fe:122}),
    at(.57, 'out', {hx:25, hy:17, ln:.36, hd:-.13, nx:-41, ny:-4, nt:.46, fx:60, tw:.8, cp:.5, tl:18, bd:.22, ...arm(52, 12, 100), fa:-72, fe:126}),
    at(.68, 'line', {hx:24, hy:16, ln:.34, hd:-.09, nx:-41, ny:-4, nt:.42, fx:60, tw:.7, cp:.22, tl:8, bd:.22, ...arm(50, 14, 100), fa:-68, fe:124}),
    at(.78, 'io', {hx:16, hy:9, ln:.2, hd:-.04, nx:-34, ny:-2, nt:.2, fx:50, fy:-3, tw:.45, cp:.15, tl:6, ...arm(30, 36, 98), fa:-34, fe:98}),
    at(.89, 'io', {hx:5, hy:4, ln:.07, hd:.02, nx:-26, fx:33, fy:-4, tw:.1, cp:.08, ...arm(18, 50, 118), fa:0, fe:52}), at(1, 'io')],
  // The shield takes the blow while the sword waits, level, below it.
  guard:[at(0), at(.2, 'back', {hx:6, hy:12, ln:.15, hd:.05, nx:-34, fx:36, ...arm(-14, 60, 104), fa:-8, fe:120}), at(.36, 'line', {hx:8, hy:13, ln:.17, hd:.06, nx:-34, fx:36, ...arm(-14, 60, 104), fa:-8, fe:121}),
    at(.43, 'out', {hx:-11, hy:16, ln:-.1, hd:.17, nx:-42, fx:27, cp:.35, ...arm(-20, 64, 92), fa:-26, fe:130}), at(.66, 'io', {hx:-7, hy:11, ln:.03, hd:.08, nx:-40, fx:28, ...arm(-12, 60, 100), fa:-14, fe:122}), at(1, 'io')],
  equip:[at(0), at(.26, 'back', {hy:5, ln:-.05, hd:.09, ...arm(6, 56, 118), fa:45, fe:100}), at(.62, 'line', {hy:3, ln:-.05, hd:.09, ...arm(6, 56, 118), fa:46, fe:98}), at(1, 'io')],
  recover:[at(0, '', {hx:-9, hy:12, ln:-.09, hd:.12, nx:-40, fx:28, ...arm(-10, 62, 106), fa:-8, fe:116}), at(.34, 'out', {hy:-4, ln:-.12, nx:-20, ny:-15, nt:.4, fx:26, fy:-20, ft:.15, cp:.4, ...arm(26, 56, 128), fa:52, fe:66}),
    at(.68, 'in', {hy:4, ln:.02, nx:-24, fx:28, cp:.7, ...arm(30, 50, 130), fa:60, fe:48}), at(.8, 'out', {hy:20, ln:.2, hd:.12, nx:-26, fx:30, cp:.2, ...arm(6, 62, 122), fa:8, fe:46}), at(1, 'io')],
  // Knocked back on one heel, then he staggers forward and shakes it off.
  hurt:[at(0), at(.1, 'io', {hx:2, ln:.05}), at(.21, 'out', {hx:-15, hy:4, ln:-.43, hd:-.3, nx:-32, fx:45, fy:-23, ft:-.12, cp:.8, tl:22, ...arm(66, 28, 112), fa:84, fe:48}), at(.4, 'io', reel),
    at(.62, 'io', {hx:-3, hy:15, ln:.2, hd:.27, nx:-33, fx:24, cp:.1, ...arm(6, 50, 116), fa:0, fe:46}), at(.8, 'io', {hx:-2, hy:4, ln:.03, hd:.05, nx:-28, ...arm(16, 50, 122), fa:12, fe:34}), at(1, 'io')],
  fall:[at(0, '', reel), at(.22, 'out', {hx:-15, hy:-1, ln:-.78, hd:-.16, nx:22, ny:-36, nt:-.55, fx:54, fy:-56, ft:-.95, cp:.9, tl:20, ...arm(72, 26, 104), fa:108, fe:38}),
    at(.48, 'io', {hx:-13, hy:33, ln:-.55, hd:-.05, nx:42, ny:-36, nt:-.6, fx:66, fy:-44, ft:-.85, cp:1.3, tl:26, ...arm(66, 26, 108), fa:100, fe:40}),
    at(.64, 'in', {...seat, hy:75, ln:-.3, hd:.3, ny:-20, fy:-28, cp:.8, tl:18, ...arm(40, 38, 104), fa:50, fe:40}), at(.74, 'out', {...seat, hy:59, ln:.12, hd:.02, ny:-6, fy:-9, cp:.3, tl:6, ...arm(16, 46, 98), fa:22, fe:40}), at(.84, 'in', {...seat, hd:.36}), at(1, 'io', seat)],
  rise:[at(0, '', seat), at(.1, 'io', {...seat, hy:73, hd:.3}), at(.36, 'io', {hx:4, hy:45, ln:.46, hd:-.06, nx:-26, ny:-8, nt:.62, fx:38, tl:6, ...arm(8, 54, 134), fa:36, fe:46}),
    at(.62, 'io', {hx:5, hy:27, ln:.38, hd:-.05, nx:-24, fx:28, cp:.1, ...arm(8, 54, 132), fa:26, fe:44}), at(.84, 'out', {hy:-5, ln:-.07, hd:-.1, tl:14, ...arm(32, 48, 140), fa:22, fe:36}), at(1, 'io')],
  // A big underhand toss with the free paw. The thing leaves his paw at about .3.
  throw:[at(0), at(.15, 'out/io', {hx:-11, hy:10, ln:-.05, hd:.06, nx:-31, fx:30, fy:-7, tw:.2, ...arm(24, 54, 128), fa:-54, fe:20}), at(.3, 'in/io', {hx:15, hy:2, ln:.24, hd:-.1, nx:-38, ny:-4, nt:.42, fx:44, tw:-.3, cp:.5, tl:16, ...arm(-16, 72, 118), fa:66, fe:64}),
    at(.44, 'out', {hx:17, hy:-1, ln:.23, hd:-.16, nx:-38, ny:-5, nt:.5, fx:44, tw:-.35, cp:.3, tl:20, ...arm(-20, 74, 118), fa:118, fe:32}), at(.62, 'line', {hx:15, hy:0, ln:.2, hd:-.16, nx:-38, ny:-4, nt:.42, fx:44, tw:-.3, cp:.15, tl:14, ...arm(-18, 72, 118), fa:112, fe:38}), at(1, 'io')],
  // Two jumps with the sword held high: a big one, then a small one.
  cheer:[at(0), at(.1, 'out', {hy:16, ln:.12, hd:.12, nx:-26, fx:27, ...arm(-4, 80, 118), fa:-4, fe:44}), at(.25, 'out/io', {hy:-17, ln:-.09, hd:-.15, nx:-20, ny:-25, nt:.62, fx:27, fy:-33, ft:.3, cp:.1, tl:24, bd:-.13, sh:3, ...arm(186, 10, 164), fa:120, fe:40}),
    at(.4, 'in', {hy:4, ln:-.06, hd:-.12, nx:-25, fx:28, cp:.7, tl:20, bd:-.13, sh:3, ...arm(182, 20, 168), fa:112, fe:50}), at(.48, 'out', {hy:12, ln:-.02, hd:-.04, nx:-26, fx:29, cp:.3, tl:12, bd:-.13, sh:3, ...arm(178, 28, 170), fa:106, fe:58}),
    at(.6, 'out/io', {hy:-11, ln:.02, hd:-.13, nx:-22, ny:-16, nt:.5, fx:24, fy:-15, ft:.4, cp:.1, tl:22, bd:-.13, sh:3, ...arm(186, 8, 168), fa:122, fe:38}), at(.73, 'in', {hy:9, ln:-.02, hd:-.06, cp:.5, tl:14, bd:-.13, sh:3, ...arm(184, 18, 170), fa:108, fe:54}),
    at(.82, 'io', {ln:-.04, hd:-.1, tl:12, bd:-.13, sh:3, ...arm(182, 20, 169), fa:104, fe:58}), at(1, 'io')],
  victory:[at(0, '', {hy:-2, ln:-.05, hd:-.09, nx:-27, fx:29, tl:10, bd:-.1, sh:2, ...arm(184, 16, 168), fa:14, fe:100})],
  shop:[at(0, '', {ln:.01, hd:-.03, ...arm(12, 48, 118), fa:81, fe:93})],
  watch:[at(0, '', {hx:3, ln:.09, fx:29, ...arm(22, 48, 130), fa:22, fe:30})],
  aim:[at(0, '', aimed)],
  // Knees bent and sword up, waiting for something to bat away.
  ready:[at(0, '', {hx:-5, hy:9, ln:.06, hd:.02, nx:-33, fx:35, tl:14, ...arm(34, 66, 152), fa:30, fe:54})],
  sad:[at(0, '', {hy:9, ln:.13, hd:.33, nx:-18, fx:19, tl:-12, ...arm(4, 18, 76), fa:4, fe:12})],
  slide:[at(0, '', {hx:-3, hy:25, ln:-.27, hd:.2, nx:6, fx:58, cp:1, tl:26, ...arm(40, 46, 114), fa:86, fe:26})],
  // The game moves him along the arc. Here he pushes off one foot, tucks both, and lands with the other foot in front.
  jump:[at(0, '', {hy:11, ln:.17, hd:.04, nx:-30, nt:.2, fx:20, bd:.15, ...arm(6, 64, 120), fa:-24, fe:34}), at(.12, 'out/io', {hx:3, hy:-9, ln:.17, hd:-.14, nx:12, ny:-36, nt:.35, fx:-32, fy:-17, ft:.95, tl:-6, bd:-.14, ...arm(30, 60, 142), fa:-34, fe:62}),
    at(.42, 'io', {hy:-5, ln:.12, hd:-.05, nx:-4, ny:-42, nt:.6, fx:14, fy:-36, ft:.5, cp:.6, tl:12, bd:.12, ...arm(62, 38, 144), fa:50, fe:55}), at(.74, 'io', {hy:-3, ln:.02, hd:.08, nx:-14, ny:-15, nt:.25, fx:34, fy:-13, cp:1.25, tl:28, bd:-.06, ...arm(50, 45, 136), fa:46, fe:50}),
    at(.91, 'in', {hy:3, ln:.05, hd:.1, nx:-15, fx:34, cp:.9, tl:20, bd:.05, ...arm(30, 50, 126), fa:26, fe:42}), at(1, 'out/io', {hy:15, ln:.18, hd:.12, nx:-22, fx:30, cp:.3, bd:.2, ...arm(8, 64, 118), fa:6, fe:40})],
  open:[at(0), at(.2, 'out', {hx:-7, hy:8, ln:.02, fx:31, fy:-6, ...arm(6, 56, 118), fa:12, fe:122}), at(.36, 'in', reached), at(.74, 'line', {...reached, hx:26, ln:.4, nx:-49, fa:38, fe:98}), at(1, 'io')],
  arrive:[at(0, '', {hy:3}), at(.24, 'out', {hy:18, ln:.18, hd:.12, cp:.4, ...arm(8, 60, 124), fa:6, fe:40}), at(.7, 'io', {hy:-3, ln:-.03, hd:-.06}), at(1, 'io')],
  chest:[at(0), at(.32, 'io', {hx:11, hy:24, ln:.42, hd:.02, nx:-32, ny:-5, nt:.42, fx:35, tl:14, ...arm(-10, 66, 130), fa:1, fe:64}), at(.42, 'out', {hx:9, hy:22, ln:.36, hd:.02, nx:-32, ny:-5, nt:.4, fx:35, tl:18, ...arm(-10, 66, 130), fa:-6, fe:91}), at(.58, 'back', {hx:3, hy:6, ln:.02, hd:.05, fx:31, tl:22, ...arm(8, 56, 120), fa:12, fe:116}), at(1, 'io')],
  unlock:[at(0), at(.3, 'io', {hx:9, hy:3, ln:.14, hd:-.2, fx:33, ...arm(4, 58, 118), fa:59, fe:119}), at(.52, 'io', {hx:11, hy:7, ln:.18, hd:-.15, fx:33, ...arm(4, 58, 118), fa:31, fe:122}), at(1, 'io')],
  collect:[at(0), at(.22, 'io', {hx:9, hy:21, ln:.38, hd:.02, nx:-29, ny:-4, nt:.36, fx:33, ...arm(-10, 66, 128), fa:-7, fe:72}), at(.5, 'back', {hy:-5, ln:-.09, hd:-.17, tl:20, ...arm(16, 50, 122), fa:117, fe:58}), at(.72, 'line', {hy:-4, ln:-.08, hd:-.16, tl:18, ...arm(16, 50, 122), fa:115, fe:60}), at(1, 'io')],
  reveal:[at(0), at(.075, 'out/io', {hx:-9, hy:3, ln:.02, hd:.18, fx:35, fy:-34, ...arm(24, 54, 130), fa:20, fe:84}), at(.115, 'in', {hy:20, ln:.2, hd:.12, fx:33, ...arm(6, 58, 124), fa:0, fe:50}), at(.2, 'io', {hy:7, ln:.08, fx:33}), at(.34, 'io', {ln:.06, hd:-.24, ...arm(14, 50, 122), fa:30, fe:50, fx:31, tl:14}), at(.8, 'line', {ln:.06, hd:-.24, ...arm(14, 50, 122), fa:30, fe:50, fx:31, tl:14}), at(1, 'io')],
  tide:[at(0), at(.15, 'out', {hx:-9, hy:13, ln:-.15, hd:.12, nx:-30, tl:20, ...arm(32, 52, 126), fa:48, fe:66}), at(.34, 'io', {hx:-3, hy:5, ln:.09, hd:.27, ...arm(26, 54, 134), fa:38, fe:74, nx:-28}), at(.7, 'line', {hx:-3, hy:5, ln:.09, hd:.27, ...arm(26, 54, 134), fa:38, fe:74, nx:-28}), at(1, 'io')],
  curse:[at(0), at(.58, 'io', {ln:.05}), at(.7, 'out/io', {hx:-12, hy:12, ln:-.24, hd:.16, nx:-34, fx:24, cp:.4, ...arm(30, 54, 112), fa:34, fe:120}), at(.84, 'io', {hx:-10, hy:11, ln:-.18, hd:.16, nx:-34, fx:24, ...arm(28, 54, 114), fa:34, fe:118}), at(1, 'io')],
  no:[at(0), at(.2, 'back', {hx:-5, hy:4, ln:-.1, hd:.04, ...arm(8, 54, 114), fa:46, fe:98}), at(.66, 'line', {hx:-5, hy:4, ln:-.1, hd:.04, ...arm(8, 54, 114), fa:46, fe:98}), at(1, 'io')],
  defeat:[at(0), at(.3, 'back/io', {hy:-3, ln:-.09, hd:-.13, tl:20, bd:-.1, sh:2, ...arm(184, 16, 166), fa:8, fe:96}), at(.5, 'line', {hy:-2, ln:-.08, hd:-.12, tl:16, bd:-.1, sh:2, ...arm(182, 18, 167), fa:8, fe:96}), at(1, 'io')],
  cast:[at(0, '', aimed), at(.06, 'out/io', {...aimed, hx:-9, hy:7, ln:-.13, hd:.06, fx:35, fy:-9, fa:104, fe:88}), at(release, 'in', {...aimed, hx:15, hy:4, ln:.32, hd:-.1, nx:-38, ny:-4, nt:.4, fx:46, cp:.5, ...arm(-14, 66, 114), fa:76, fe:48}),
    at(.2, 'out', {...aimed, hx:17, hy:7, ln:.36, hd:-.16, nx:-38, ny:-4, nt:.42, fx:46, cp:.3, ...arm(-16, 68, 116), fa:36, fe:40}), at(.42, 'io', {...aimed, hx:8, ln:.14, hd:-.12, fx:40, fa:10, fe:50}), at(.68, 'line', {...aimed, hx:6, ln:.1, hd:-.1, fx:38, fa:12, fe:44}), at(1, 'io')]
};
MOVES.bridge = MOVES.tide;
function keyed(move, k) {
  const keys = MOVES[move]; if (!keys) return {...STAND};
  let i = 1; while (i < keys.length - 1 && k > keys[i].k) i++;
  const a = keys[i - 1], b = keys[i]; if (!b || k <= a.k) return {...a.pose};
  const t = unit((k - a.k) / (b.k - a.k)), [body, arms = body] = b.curve.split('/'), u = curves[body](t), v = curves[arms](t), out = {}; for (const n of names) out[n] = mix(a.pose[n], b.pose[n], swings.has(n) ? v : u); return out;
}

// ---------- Running ----------
// One foot's path over a full stride (two steps), from the moment it lands: it rides back with the ground, rolls up
// over its ball and pushes off, folds behind him, swings through under the hips and reaches out again.
// While it is down, the ball of the foot moves exactly as fast as the ground does in the games: 232 for each full stride.
function planted(u) {
  const ball = 51.2 - 232 * u, t = u < .05 ? -.07 * (1 - u / .05) : .95 * ease(u, .2, .42) ** 1.2, c = Math.cos(Math.max(0, t)), s = Math.sin(Math.max(0, t));
  return [u, ball - (15.2 * c - 7.8 * s), 13 - (5.2 + 15.2 * s + 7.8 * c), t];
}
const STRIDE = [...[0, .03, .06, .1, .14, .18, .22, .26, .3, .34, .38, .42].map(planted), [.5, -50, -27, 1.12], [.62, -33, -36, 1], [.76, 10, -34, .5], [.88, 37, -20, 0], [.95, 43, -7, -.06]];
STRIDE.push([1, ...STRIDE[0].slice(1)]);
function stride(u) {
  u -= Math.floor(u); let i = 1; while (i < STRIDE.length - 1 && u > STRIDE[i][0]) i++;
  // Catmull-Rom through the loop keeps every change of direction round.
  const n = STRIDE.length - 1, pick = j => j < 0 ? [STRIDE[j + n][0] - 1, ...STRIDE[j + n].slice(1)] : j > n ? [STRIDE[j - n][0] + 1, ...STRIDE[j - n].slice(1)] : STRIDE[j];
  const p0 = pick(i - 2), p1 = pick(i - 1), p2 = pick(i), p3 = pick(i + 1), d = p2[0] - p1[0], t = (u - p1[0]) / d;
  return [1, 2, 3].map(c => {const m1 = (p2[c] - p0[c]) / (p2[0] - p0[0]) * d, m2 = (p3[c] - p1[c]) / (p3[0] - p1[0]) * d; return (2 * t ** 3 - 3 * t * t + 1) * p1[c] + (t ** 3 - 2 * t * t + t) * m1 + (3 * t * t - 2 * t ** 3) * p2[c] + (t ** 3 - t * t) * m2;});
}
function running(phase) {
  const u = phase / (pi * 2), far = stride(u), near = stride(u + .5), {cos} = Math, swing = cos(phase - .25);
  // He is lowest just after a foot lands and highest while both are off the ground.
  const bounce = cos(phase * 2 + .7);
  // Each arm swings against the leg on its own side. The free arm pumps from the shoulder; the sword arm swings less, so the blade stays up in front of him.
  return {hx:4, hy:14 - 9 * bounce, ln:.27 + .04 * cos(phase * 2 - .6), hd:-.2 - .05 * cos(phase * 2 - 1.1),
    ...arm(4 + 20 * swing, 66 - 9 * cos(phase - .8), 126 + 5 * cos(phase * 2 - .9)), fa:6 - 62 * swing, fe:94 - 18 * cos(phase - .8),
    nx:near[0] - 8, ny:Math.min(0, near[1]), nt:near[2], fx:far[0] + 4, fy:Math.min(0, far[1]), ft:far[2], tw:.42 * swing, cp:.95 + .1 * bounce, tl:0,
    bd:.05 * cos(phase * 2 - 1.5), hp:.07 * swing, sh:2.2 * cos(phase * 2 + .2)};
}

// The whole pose at one moment, before the living touches. Used for Leo himself and to look back along a swing.
const upper = ['ln','hd','sa','se','sw','fa','fe','tw','bd','hp','sh'];
export function sample({move = 'idle', k = 0, run = 0, phase = 0, target = 0, stun = false}) {
  if (stun && move === 'hurt') k = Math.min(k, .4);
  const p = keyed(move, k);
  if (run > 0) {
    const r = running(phase), acting = MOVES[move] && move !== 'run';
    // Mid-run, a swing or a throw belongs to the arms and back while the legs keep going.
    if (acting) {const own = Math.min(1, Math.min(k, 1 - k) / .1); for (const n of names) p[n] = upper.includes(n) ? mix(mix(STAND[n], r[n], run), p[n], own) : mix(p[n], r[n], run);}
    else for (const n of names) p[n] = mix(p[n], r[n], run);
  }
  // Follow-through on the shoulders and head. Leave the weapon's contact frame and feet intact.
  if (move === 'attack') {
    const follow = pulse(k,.52,.62,.68,.9);
    p.hd += .065 * follow; p.cp += .12 * follow;
  } else if (move === 'guard' || move === 'hurt') {
    const brace = move === 'guard' ? pulse(k,.26,.36,.42,.68) : pulse(k,.13,.23,.34,.59);
    p.hy += 3 * brace; p.hd -= .045 * brace;
  } else if (move === 'rise' || move === 'recover') {
    p.hy += 3 * pulse(k,.68,.78,.82,1);
  }
  if (target && move === 'attack') {const c = pulse(k, .36, .46, .66, .9); p.sa -= target * 28 * c; p.sw -= target * 16 * c; p.se += Math.abs(target) * 16 * c;}
  return p;
}

// Ease into a new move from the last frame the player actually saw, even when it is
// interrupted. Only the joints turn, so his paws swing across. Leo's place on the map is never blended.
const stances = new Set(['wait','watch','aim','ready','shop','victory','run','slide']);
// Arms turn through the front, never round behind him.
const joints = ['hipX','hipY','lean','tilt','headX','headY','capeLift','tailLift','hold','twist','bend','hip','shrug','turn','sit','sa','se','sw','fa','fe'];
export function stanceTransitions(every = false) {
  let last, from, start, span;
  return pose => {
    const jumped = last && (pose.time < last.time || pose.time - last.time > .3);
    if (!last || jumped || pose.quiet || last.quiet || last.move !== pose.move) {
      from = !jumped && !pose.quiet && last && !last.quiet && (every || stances.has(pose.move)) ? last : null;
      start = pose.time; span = pose.move === 'run' || pose.move === 'slide' ? .085 : every && !stances.has(pose.move) && pose.move !== 'idle' ? .07 : .16;
    }
    if (from) {
      const u = ease(pose.time - start, 0, span);
      if (u === 1) from = null;
      else {
        for (const key of joints) pose[key] = mix(from[key], pose[key], u);
        for (let i = 0; i < 2; i++) for (const q of ['x','y','tilt']) pose.feet[i][q] = mix(from.feet[i][q], pose.feet[i][q], u);
        pose.face = blendFace(from.face, pose.face, u);
        bones(pose);
      }
    }
    last = pose;
    return pose;
  };
}

// The touches that keep him alive: breath, weight, glances, blinks, a head shake, and the tools he carries.
export function animate(p, options) {
  const {move, quiet} = p, k = p.k, t = p.time, run = p.run;
  const wave = (speed, offset = 0) => quiet ? 0 : Math.sin(t * speed + offset);
  const still = 1 - run, standing = ['idle','wait','watch','shop','victory','aim','sad','ready'].includes(move) ? still : 0;
  const breath = wave(2.6), cycle = t % 6.4, glance = quiet ? 0 : pulse(cycle, 1.6, 2.1, 3.05, 3.6) * standing, shift = quiet ? 0 : (pulse(cycle, 3.4, 4.1, 5.6, 6.3) * 2 - 1) * standing;
  p.breath = breath; p.turn = 0;
  p.face = feeling({move, k, time:t, run, phase:p.phase, quiet, mood:options.mood});
  p.blink = quiet || p.hurt || p.sit || move === 'sad' ? 0 : pulse(cycle, .85, .925, .95, 1.025) + pulse(cycle, 4.25, 4.32, 4.37, 4.45);
  p.tool = options.tool; p.hold = 0;
  // Breath lifts the chest first, then the arms, then the head.
  const air = .35 + .65 * standing;
  p.hipY += 1.7 * breath * air * still; p.sa -= 2.2 * wave(2.6, -.5) * air * still; p.fa += 2.2 * wave(2.6, -.6) * air * still; p.fe += 2 * wave(2.6, -.9) * air * still; p.headY += -1.6 * wave(2.6, -.8) * air * still; p.tilt += .012 * wave(2.6, -1.1) * still;
  p.tailLift += (12 * wave(1.9, .6) + 9 * glance) * still; p.capeLift += .04 * wave(1.3) * still;
  if (standing) {
    p.hipX += 2.6 * shift; p.lean += .018 * shift; p.tilt += -.05 * shift * (move === 'sad' ? 0 : 1);
    if (move === 'idle' || move === 'wait') {p.tilt -= .1 * glance; p.headX += 2.5 * glance; p.lean += .03 * glance; p.sa += 5 * glance; p.sw += 2 * wave(1.3, .4); p.fa += 4 * glance; p.turn += glance; p.bend += .04 * glance;}
  }
  if (move === 'watch' || move === 'aim') {
    const focus = quiet ? 1 : unit(options.focus ?? 1); p.tilt += ((options.gaze ?? -.1)) * focus; p.headX += 3 * focus;
  }
  if (move === 'shop') {const w = wave(6.5) * unit(wave(1.1, .8) * 3 + 1); p.fe += 17 * w; p.fa -= 3 * w; p.tilt += .05 * wave(3.2);}
  if (move === 'ready') {const b = wave(5.2); p.hipY += 2.4 * b; p.sw -= 5 * wave(2.6, 1); p.sa += 3 * wave(5.2, -.8); p.fa -= 2 * wave(5.2, -1);}
  if (move === 'victory') {p.sa -= 3 * wave(2.6, -.5); p.sw -= 4 * wave(1.8);}
  if (move === 'sad') {p.tilt += .05 * wave(1.1); p.headX += 2 * wave(1.1);}
  if (move === 'slide') {const skid = wave(11); p.hipY += 2 * skid; p.tilt -= .04 * skid; p.sa += 6 * skid; p.fa += 6 * skid;}
  if (move === 'chest' && !quiet) p.fa += 2.5 * Math.sin(k * 90) * pulse(k, .3, .34, .38, .42);
  if (move === 'open' && !quiet) {const push = pulse(k, .3, .38, .66, .78) * Math.sin(k * 95); p.hipX += push; p.sa += push;}
  if (move === 'bridge') {const sway = quiet ? 0 : Math.sin(k * pi * 5) * pulse(k, .05, .2, .75, 1); p.lean += .13 * sway; p.hipX += 8 * sway; p.sa += 18 * sway; p.fa += 18 * sway;}
  if (move === 'reveal' && !quiet) {const r = pulse(k, .37, .45, .54, .67) * Math.sin(k * 150); p.hipY += 2 * r; p.headX += 1.5 * r;}
  if (move === 'no' || move === 'curse') {
    const a = move === 'no' ? pulse(k, .1, .22, .62, .85) : pulse(k, .6, .7, .84, 1), shake = quiet ? 0 : a * Math.sin(k * pi * (move === 'no' ? 9 : 22));
    p.headX += 6 * shake; p.tilt += .05 * shake; if (move === 'no') p.fe += 13 * shake;
  }
  if (p.sit && !quiet) {p.tilt += .07 * p.sit * wave(2.4); p.headX += 3 * p.sit * wave(2.4, .9);}
  if (p.tool) {
    // He carries the chosen tool in his free paw, up to the throw.
    const casting = move === 'cast', ready = casting ? 1 - ease(k, .16, .37) : 1; p.hold = ready;
    if (!casting && move !== 'aim') {p.fa = mix(p.fa, 40 - 2 * breath, .9); p.fe = mix(p.fe, 109, .9);}
    if (casting && k >= release) p.tool = null;
  }
}
