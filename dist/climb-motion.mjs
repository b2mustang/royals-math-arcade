// How Leo moves, in every game. The game's own clock owns progress; these poses only move his joints.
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
//   ax ay  sword hand, from the hips           bl  sword (0 points up)    ox oy  free hand
//   nx ny nt / fx fy ft  near and far foot: along the ground, height (minus is up) and toe-down turn
//   tw  shoulders turning toward the front     el  -1 swings the raised sword elbow outward
//   cp  wind under the cape                    tl  lift of the tail
export const STAND = {hx:0, hy:0, ln:.03, hd:0, ax:-43, ay:-3, bl:-.52, ox:45, oy:-5, nx:-24, ny:0, nt:0, fx:25, fy:0, ft:0, tw:0, el:1, cp:0, tl:0};
const names = Object.keys(STAND);
const curves = {
  io:x => x * x * (3 - 2 * x), out:x => 1 - (1 - x) ** 3, in:x => x * x * x, line:x => x,
  // Goes a little past the mark and settles back.
  back:x => 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2
};
const at = (k, curve, pose = {}) => ({k, curve, pose:{...STAND, ...pose}});
const reel = {hx:-19, hy:8, ln:-.36, hd:-.16, ax:-62, ay:-32, bl:-1.42, ox:60, oy:-46, nx:-35, fx:40, fy:-9, ft:-.32, cp:.5, tl:14};
const seat = {hx:-10, hy:63, ln:.04, hd:.24, ax:-45, ay:22, bl:-1.66, ox:36, oy:23, nx:66, nt:-.55, fx:78, ft:-.62, tl:-4};
const aimed = {hy:2, ln:.13, hd:-.04, ax:-49, ay:-16, bl:-.72, ox:74, oy:-55, fx:32, nx:-28};
const reached = {hx:18, hy:12, ln:.34, hd:-.12, ox:76, oy:-46, ax:-46, ay:0, bl:-1.05, nx:-46, ny:-3, nt:.34, fx:36};
const MOVES = {
  // Sword up and back, a breath, then a lunge that lands on the blow. The blade comes home under his arm.
  attack:[at(0), at(.17, 'out', {hx:-9, hy:8, ln:-.17, hd:.12, ax:-37, ay:-87, bl:-1.05, ox:54, oy:-34, nx:-31, fx:29, fy:-9, ft:-.24, tw:-.25, tl:10}),
    at(.31, 'io', {hx:-13, hy:10, ln:-.23, hd:.15, ax:-41, ay:-92, bl:-1.38, ox:58, oy:-40, nx:-31, fx:35, fy:-13, ft:-.3, tw:-.35, tl:16}),
    at(.46, 'in', {hx:21, hy:13, ln:.29, hd:-.13, ax:63, ay:-47, bl:1.62, ox:8, oy:-14, nx:-41, ny:-3, nt:.38, fx:60, tw:.85, cp:.75, tl:26}),
    at(.57, 'out', {hx:25, hy:17, ln:.36, hd:-.13, ax:53, ay:-13, bl:2.2, ox:0, oy:-9, nx:-41, ny:-4, nt:.46, fx:60, tw:.8, cp:.5, tl:18}),
    at(.68, 'line', {hx:24, hy:16, ln:.34, hd:-.09, ax:50, ay:-14, bl:2.3, ox:3, oy:-7, nx:-41, ny:-4, nt:.42, fx:60, tw:.7, cp:.22, tl:8}),
    at(.78, 'io', {hx:16, hy:9, ln:.2, hd:-.04, ax:20, ay:-20, bl:3.35, ox:20, oy:-5, nx:-34, ny:-2, nt:.2, fx:50, fy:-3, tw:.45, cp:.15, tl:6}),
    at(.89, 'io', {hx:5, hy:4, ln:.07, hd:.02, ax:-28, ay:-5, bl:4.75, ox:37, oy:-3, nx:-26, fx:33, fy:-4, ft:-.05, tw:.1, cp:.08}), at(1, 'io', {bl:-.52 + Math.PI * 2})],
  guard:[at(0), at(.2, 'back', {hx:6, hy:12, ln:.15, hd:.05, ax:-52, ay:-12, bl:-1.02, ox:42, oy:-44, nx:-34, fx:36}), at(.36, 'line', {hx:8, hy:13, ln:.17, hd:.06, ax:-52, ay:-12, bl:-1.04, ox:43, oy:-45, nx:-34, fx:36}),
    at(.43, 'out', {hx:-11, hy:16, ln:-.1, hd:.17, ax:-59, ay:-20, bl:-1.2, ox:33, oy:-43, nx:-42, fx:27, cp:.35}), at(.66, 'io', {hx:-7, hy:11, ln:.03, hd:.08, ax:-53, ay:-12, bl:-1, ox:39, oy:-41, nx:-40, fx:28}), at(1, 'io')],
  equip:[at(0), at(.26, 'back', {hy:5, ln:-.05, hd:.09, ox:42, oy:-66, ax:-48, ay:-8, bl:-.8}), at(.62, 'line', {hy:3, ln:-.05, hd:.09, ox:42, oy:-64, ax:-48, ay:-8, bl:-.8}), at(1, 'io')],
  recover:[at(0, '', {hx:-9, hy:12, ln:-.09, hd:.12, ax:-56, ay:-18, bl:-1.12, ox:35, oy:-43, nx:-40, fx:28}), at(.34, 'out', {hy:-4, ln:-.12, ax:-55, ay:-30, bl:-1.05, ox:52, oy:-46, nx:-20, ny:-15, nt:.4, fx:26, fy:-20, ft:.15, cp:.4}),
    at(.68, 'in', {hy:4, ln:.02, nx:-24, fx:28, ax:-55, ay:-26, ox:54, oy:-32, cp:.7}), at(.8, 'out', {hy:20, ln:.2, hd:.12, ax:-51, ay:5, bl:-.85, ox:45, oy:3, nx:-26, fx:30, cp:.2}), at(1, 'io')],
  // Knocked back on one heel, then he staggers forward and shakes it off.
  hurt:[at(0), at(.1, 'io', {hx:2, ln:.05}), at(.21, 'out', {hx:-15, hy:4, ln:-.43, hd:-.3, ax:-60, ay:-50, bl:-1.2, ox:55, oy:-62, nx:-32, fx:45, fy:-23, ft:-.5, cp:.8, tl:22}), at(.4, 'io', reel),
    at(.62, 'io', {hx:-3, hy:15, ln:.2, hd:.27, ax:-41, ay:9, bl:-.86, ox:33, oy:9, nx:-33, fx:24, cp:.1}), at(.8, 'io', {hx:-2, hy:4, ln:.03, hd:.05, ax:-43, ay:0, bl:-.6, ox:42, oy:-2, nx:-28}), at(1, 'io')],
  fall:[at(0, '', reel), at(.22, 'out', {hx:-15, hy:-8, ln:-.78, hd:-.16, ax:-55, ay:-60, bl:-1.75, ox:48, oy:-68, nx:22, ny:-36, nt:-.55, fx:54, fy:-56, ft:-.95, cp:.9, tl:20}),
    at(.48, 'io', {hx:-13, hy:26, ln:-.55, hd:-.05, ax:-58, ay:-52, bl:-1.7, ox:52, oy:-60, nx:42, ny:-36, nt:-.6, fx:66, fy:-44, ft:-.85, cp:1.3, tl:26}),
    at(.64, 'in', {...seat, hy:68, ln:-.3, hd:.3, ax:-52, ay:14, ox:42, oy:12, ny:-20, fy:-28, cp:.8, tl:18}), at(.74, 'out', {...seat, hy:52, ln:.12, hd:.02, ax:-47, ay:20, oy:18, ny:-6, fy:-9, cp:.3, tl:6}), at(.84, 'in', {...seat, hd:.36}), at(1, 'io', seat)],
  rise:[at(0, '', seat), at(.1, 'io', {...seat, hy:66, hd:.3}), at(.36, 'io', {hx:6, hy:48, ln:.46, hd:-.06, ax:-34, ay:24, bl:-1.62, ox:32, oy:26, nx:-12, ny:-3, nt:.3, fx:34, tl:6}),
    at(.62, 'io', {hx:5, hy:24, ln:.38, hd:-.05, ax:-42, ay:3, bl:-1.2, ox:36, oy:4, nx:-24, fx:28, cp:.1}), at(.84, 'out', {hy:-5, ln:-.07, hd:-.1, ax:-46, ay:-14, bl:-.42, ox:48, oy:-14, tl:14}), at(1, 'io')],
  // A big underhand toss with the free paw. The thing leaves his paw at about .3.
  throw:[at(0), at(.15, 'out', {hx:-11, hy:10, ln:-.05, hd:.06, ax:-52, ay:-16, bl:-.85, ox:5, oy:9, nx:-31, fx:30, fy:-7, ft:-.2, tw:.2}), at(.3, 'in', {hx:15, hy:2, ln:.24, hd:-.1, ax:-58, ay:2, bl:-1.12, ox:80, oy:-60, nx:-38, ny:-4, nt:.42, fx:44, tw:-.3, cp:.5, tl:16}),
    at(.44, 'out', {hx:17, hy:-1, ln:.23, hd:-.16, ax:-60, ay:4, bl:-1.18, ox:69, oy:-88, nx:-38, ny:-5, nt:.5, fx:44, tw:-.35, cp:.3, tl:20}), at(.62, 'line', {hx:15, hy:0, ln:.2, hd:-.16, ax:-58, ay:3, bl:-1.1, ox:68, oy:-84, nx:-38, ny:-4, nt:.42, fx:44, tw:-.3, cp:.15, tl:14}), at(1, 'io')],
  // Two jumps with the sword held high: a big one, then a small one.
  cheer:[at(0), at(.1, 'out', {hy:16, ln:.12, hd:.12, ax:-49, ay:8, bl:-.95, ox:41, oy:8, nx:-26, fx:27}), at(.25, 'out', {hy:-17, ln:-.09, hd:-.15, ax:-43, ay:-114, bl:-.14, ox:55, oy:-104, el:-1, nx:-20, ny:-25, nt:.62, fx:27, fy:-33, ft:.3, cp:.1, tl:24}),
    at(.4, 'in', {hy:4, ln:-.06, hd:-.12, ax:-45, ay:-110, bl:-.24, ox:57, oy:-98, el:-1, nx:-25, fx:28, cp:.7, tl:20}), at(.48, 'out', {hy:12, ln:-.02, hd:-.04, ax:-46, ay:-104, bl:-.3, ox:57, oy:-91, el:-1, nx:-26, fx:29, cp:.3, tl:12}),
    at(.6, 'out', {hy:-11, ln:.02, hd:-.13, ax:-40, ay:-116, bl:.1, ox:53, oy:-106, el:-1, nx:-22, ny:-16, nt:.5, fx:24, fy:-15, ft:.4, cp:.1, tl:22}), at(.73, 'in', {hy:9, ln:-.02, hd:-.06, ax:-44, ay:-106, bl:-.12, ox:56, oy:-94, el:-1, cp:.5, tl:14}),
    at(.82, 'io', {ln:-.04, hd:-.1, ax:-44, ay:-104, bl:-.14, ox:54, oy:-88, el:-1, tl:12}), at(1, 'io')],
  victory:[at(0, '', {hy:-2, ln:-.05, hd:-.09, ax:-43, ay:-107, bl:-.1, el:-1, ox:36, oy:-1, nx:-27, fx:29, tl:10})],
  shop:[at(0, '', {ln:.01, hd:-.03, ox:60, oy:-70, ax:-44, ay:-3})],
  watch:[at(0, '', {hx:3, ln:.09, ax:-47, ay:-16, bl:-.4, ox:49, oy:-22, fx:29})],
  aim:[at(0, '', aimed)],
  // Knees bent and sword cocked, waiting for something to bat away.
  ready:[at(0, '', {hx:-5, hy:9, ln:.06, hd:.02, ax:-45, ay:-60, bl:-.62, ox:50, oy:-34, nx:-33, fx:35, tl:14})],
  sad:[at(0, '', {hy:9, ln:.13, hd:.33, ax:-35, ay:13, bl:-2.5, ox:33, oy:15, nx:-18, fx:19, tl:-12})],
  slide:[at(0, '', {hx:-3, hy:25, ln:-.27, hd:.2, ax:-59, ay:-46, bl:-1.12, ox:59, oy:-52, nx:6, nt:-.06, fx:58, ft:-.26, cp:1, tl:26})],
  // The game moves him along the arc. Here he springs, tucks, reaches for the ground and lands on bent knees.
  jump:[at(0, '', {hy:11, ln:.17, hd:.04, ax:-51, ay:4, bl:-1, ox:39, oy:4, nx:-30, nt:.2, fx:20}), at(.12, 'out', {hx:3, hy:-9, ln:.17, hd:-.14, ax:-45, ay:-52, bl:-.86, ox:55, oy:-70, nx:-38, ny:-5, nt:.95, fx:-7, fy:-12, ft:.75, tl:-6}),
    at(.42, 'io', {hy:-5, ln:.12, hd:-.05, ax:-55, ay:-58, bl:-1.02, ox:60, oy:-62, nx:-25, ny:-38, nt:.85, fx:34, fy:-45, ft:.12, cp:.6, tl:12}), at(.74, 'io', {hy:-3, ln:.02, hd:.08, ax:-59, ay:-62, bl:-1.12, ox:61, oy:-66, nx:-2, ny:-14, nt:.05, fx:38, fy:-15, ft:-.24, cp:1.25, tl:28}),
    at(.91, 'in', {hy:3, ln:.05, hd:.1, ax:-56, ay:-44, bl:-1, ox:57, oy:-46, nx:-15, fx:34, ft:-.06, cp:.9, tl:20}), at(1, 'out', {hy:15, ln:.18, hd:.12, ax:-51, ay:3, bl:-.8, ox:43, oy:4, nx:-22, fx:30, cp:.3})],
  open:[at(0), at(.2, 'out', {hx:-7, hy:8, ln:.02, ox:39, oy:-46, ax:-48, ay:-8, bl:-.8, fx:31, fy:-6}), at(.36, 'in', reached), at(.74, 'line', {...reached, hx:26, ln:.4, ox:80, nx:-49}), at(1, 'io')],
  arrive:[at(0, '', {hy:3}), at(.24, 'out', {hy:18, ln:.18, hd:.12, ax:-50, ay:6, bl:-.8, ox:44, oy:6, cp:.4}), at(.7, 'io', {hy:-3, ln:-.03, hd:-.06}), at(1, 'io')],
  chest:[at(0), at(.32, 'io', {hx:11, hy:27, ln:.42, hd:.02, ox:67, oy:5, ax:-44, ay:-22, bl:-1.2, nx:-29, fx:35, tl:14}), at(.42, 'out', {hx:9, hy:25, ln:.36, hd:.02, ox:66, oy:-8, ax:-44, ay:-20, bl:-1.15, nx:-29, fx:35, tl:18}), at(.58, 'back', {hx:3, hy:6, ln:.02, hd:.05, ox:58, oy:-38, ax:-47, ay:-15, bl:-.9, fx:31, tl:22}), at(1, 'io')],
  unlock:[at(0), at(.3, 'io', {hx:9, hy:3, ln:.14, hd:-.2, ox:63, oy:-66, ax:-46, ay:-10, bl:-.8, fx:33}), at(.52, 'io', {hx:11, hy:7, ln:.18, hd:-.15, ox:67, oy:-50, ax:-46, ay:-10, bl:-.8, fx:33}), at(1, 'io')],
  collect:[at(0), at(.22, 'io', {hx:9, hy:23, ln:.38, hd:.02, ox:62, oy:5, ax:-46, ay:-18, bl:-1.1, fx:33}), at(.5, 'back', {hy:-5, ln:-.09, hd:-.17, ox:51, oy:-100, ax:-47, ay:-10, bl:-.72, tl:20}), at(.72, 'line', {hy:-4, ln:-.08, hd:-.16, ox:51, oy:-98, ax:-47, ay:-10, bl:-.72, tl:18}), at(1, 'io')],
  reveal:[at(0), at(.075, 'out', {hx:-9, hy:3, ln:.02, hd:.18, fx:35, fy:-34, ft:-.2, ax:-47, ay:-26, bl:-.75, ox:52, oy:-28}), at(.115, 'in', {hy:20, ln:.2, hd:.12, fx:33, ax:-49, ay:5, ox:46, oy:4}), at(.2, 'io', {hy:7, ln:.08, fx:33}), at(.34, 'io', {ln:.06, hd:-.24, ox:55, oy:-40, ax:-47, ay:-10, fx:31, tl:14}), at(.8, 'line', {ln:.06, hd:-.24, ox:55, oy:-40, ax:-47, ay:-10, fx:31, tl:14}), at(1, 'io')],
  tide:[at(0), at(.15, 'out', {hx:-9, hy:13, ln:-.15, hd:.12, ox:59, oy:-52, ax:-56, ay:-28, bl:-1.05, nx:-30, tl:20}), at(.34, 'io', {hx:-3, hy:5, ln:.09, hd:.27, ox:61, oy:-39, ax:-54, ay:-20, bl:-.95, nx:-28}), at(.7, 'line', {hx:-3, hy:5, ln:.09, hd:.27, ox:61, oy:-39, ax:-54, ay:-20, bl:-.95, nx:-28}), at(1, 'io')],
  curse:[at(0), at(.58, 'io', {ln:.05}), at(.7, 'out', {hx:-12, hy:12, ln:-.24, hd:.16, ax:-57, ay:-25, bl:-1.2, ox:36, oy:-62, nx:-34, fx:24, cp:.4}), at(.84, 'io', {hx:-10, hy:11, ln:-.18, hd:.16, ax:-55, ay:-20, bl:-1.1, ox:36, oy:-60, nx:-34, fx:24}), at(1, 'io')],
  no:[at(0), at(.2, 'back', {hx:-5, hy:4, ln:-.1, hd:.04, ox:47, oy:-62, ax:-47, ay:-8, bl:-.7}), at(.66, 'line', {hx:-5, hy:4, ln:-.1, hd:.04, ox:47, oy:-62, ax:-47, ay:-8, bl:-.7}), at(1, 'io')],
  defeat:[at(0), at(.3, 'back', {hy:-3, ln:-.09, hd:-.13, ax:-43, ay:-108, bl:-.12, el:-1, ox:39, oy:-4, tl:20}), at(.5, 'line', {hy:-2, ln:-.08, hd:-.12, ax:-43, ay:-106, bl:-.14, el:-1, ox:39, oy:-4, tl:16}), at(1, 'io')],
  cast:[at(0, '', aimed), at(.06, 'out', {...aimed, hx:-9, hy:7, ln:-.13, hd:.06, ox:49, oy:-88, fx:35, fy:-9, ft:-.2}), at(release, 'in', {...aimed, hx:15, hy:4, ln:.32, hd:-.1, ox:82, oy:-60, nx:-38, ny:-4, nt:.4, fx:46, cp:.5}),
    at(.2, 'out', {...aimed, hx:17, hy:7, ln:.36, hd:-.16, ox:66, oy:-12, nx:-38, ny:-4, nt:.42, fx:46, cp:.3}), at(.42, 'io', {...aimed, hx:8, ln:.14, hd:-.12, ox:52, oy:-14, fx:40}), at(.68, 'line', {...aimed, hx:6, ln:.1, hd:-.1, ox:49, oy:-12, fx:38}), at(1, 'io')]
};
MOVES.bridge = MOVES.tide;
function keyed(move, k) {
  const keys = MOVES[move]; if (!keys) return {...STAND};
  let i = 1; while (i < keys.length - 1 && k > keys[i].k) i++;
  const a = keys[i - 1], b = keys[i]; if (!b || k <= a.k) return {...a.pose};
  const u = curves[b.curve](unit((k - a.k) / (b.k - a.k))), out = {}; for (const n of names) out[n] = mix(a.pose[n], b.pose[n], u); return out;
}

// ---------- Running ----------
// One foot's path over a full stride (two steps), from the moment it lands: it rides back with the ground, pushes off
// the toe, folds up behind him, swings through under the hips and reaches out again.
const STRIDE = [[0, 47, 0, -.2], [.09, 31, 0, 0], [.27, -13, 0, .04], [.38, -41, -2, .52], [.48, -58, -19, 1.05], [.6, -42, -39, 1.2], [.74, 6, -41, .72], [.87, 46, -26, .02], [.95, 54, -9, -.24], [1, 47, 0, -.2]];
function stride(u) {
  u -= Math.floor(u); let i = 1; while (i < STRIDE.length - 1 && u > STRIDE[i][0]) i++;
  // Catmull-Rom through the loop keeps every change of direction round.
  const n = STRIDE.length - 1, pick = j => j < 0 ? [STRIDE[j + n][0] - 1, ...STRIDE[j + n].slice(1)] : j > n ? [STRIDE[j - n][0] + 1, ...STRIDE[j - n].slice(1)] : STRIDE[j];
  const p0 = pick(i - 2), p1 = pick(i - 1), p2 = pick(i), p3 = pick(i + 1), d = p2[0] - p1[0], t = (u - p1[0]) / d;
  return [1, 2, 3].map(c => {const m1 = (p2[c] - p0[c]) / (p2[0] - p0[0]) * d, m2 = (p3[c] - p1[c]) / (p3[0] - p1[0]) * d; return (2 * t ** 3 - 3 * t * t + 1) * p1[c] + (t ** 3 - 2 * t * t + t) * m1 + (3 * t * t - 2 * t ** 3) * p2[c] + (t ** 3 - t * t) * m2;});
}
function running(phase) {
  const u = phase / (pi * 2), far = stride(u), near = stride(u + .5), swing = Math.cos(phase - .25);
  // He is lowest just after a foot lands and highest while both are off the ground.
  const bounce = Math.cos(phase * 2 + .7);
  return {hx:4, hy:4 - 9 * bounce, ln:.21 + .03 * Math.cos(phase * 2 - .6), hd:-.13 - .045 * Math.cos(phase * 2 - .9),
    ax:-37 + 22 * swing, ay:-13 - 13 * swing - 3 * bounce, bl:-1.12 + .22 * swing - .07 * bounce, ox:38 - 21 * swing, oy:-23 + 17 * swing - 3 * bounce,
    nx:near[0], ny:near[1], nt:near[2], fx:far[0], fy:Math.min(0, far[1]), ft:far[2], tw:.22 * swing, el:1, cp:.95 + .1 * bounce, tl:22 + 6 * Math.sin(phase * 2 - 1)};
}

// The whole pose at one moment, before the living touches. Used for Leo himself and to look back along a swing.
const upper = ['ln','hd','ax','ay','bl','ox','oy','tw','el'];
export function sample({move = 'idle', k = 0, run = 0, phase = 0, target = 0, stun = false}) {
  if (stun && move === 'hurt') k = Math.min(k, .4);
  const p = keyed(move, k);
  if (run > 0) {
    const r = running(phase), acting = MOVES[move] && move !== 'run';
    // Mid-run, a swing or a throw belongs to the arms and back while the legs keep going.
    if (acting) {const own = Math.min(1, Math.min(k, 1 - k) / .1); for (const n of names) p[n] = upper.includes(n) ? mix(mix(STAND[n], r[n], run), p[n], own) : mix(p[n], r[n], run);}
    else for (const n of names) p[n] = mix(p[n], r[n], run);
  }
  if (target && move === 'attack') {const c = pulse(k, .3, .46, .66, .9); p.bl += target * c; p.ay += target * 34 * c;}
  if (p.bl > pi) p.bl -= pi * 2;
  return p;
}

// Ease into a new move from the last frame the player actually saw, even when it is
// interrupted. Only the joints are blended, never Leo's place on the map.
const stances = new Set(['wait','watch','aim','ready','shop','victory','run','slide']);
const joints = ['hipX','hipY','lean','tilt','headX','headY','capeLift','tailLift','hold','twist','elbow'];
const near = (from, to) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from));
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
        const blade = mix(from.blade, near(from.blade, pose.blade), u);
        for (const key of joints) pose[key] = mix(from[key], pose[key], u);
        pose.blade = blade;
        for (const arm of ['hand','offhand']) for (const q of ['x','y']) pose[arm][q] = mix(from[arm][q], pose[arm][q], u);
        for (let i = 0; i < 2; i++) for (const q of ['x','y','tilt']) pose.feet[i][q] = mix(from.feet[i][q], pose.feet[i][q], u);
      }
    }
    last = pose;
    return pose;
  };
}

// The touches that keep him alive: breath, weight, glances, blinks, a head shake, and the tools he carries.
export function animate(p, options) {
  const {move, quiet, hand, offhand} = p, k = p.k, t = p.time, run = p.run;
  const wave = (speed, offset = 0) => quiet ? 0 : Math.sin(t * speed + offset);
  const still = 1 - run, standing = ['idle','wait','watch','shop','victory','aim','sad','ready'].includes(move) ? still : 0;
  const breath = wave(2.6), cycle = t % 6.4, glance = quiet ? 0 : pulse(cycle, 1.6, 2.1, 3.05, 3.6) * standing, shift = quiet ? 0 : (pulse(cycle, 3.4, 4.1, 5.6, 6.3) * 2 - 1) * standing;
  p.breath = breath;
  p.blink = quiet || p.hurt || p.sit ? 0 : pulse(cycle, .85, .925, .95, 1.025) + pulse(cycle, 4.25, 4.32, 4.37, 4.45);
  p.squint = 0; p.face = 'grin'; p.eyes = 'open'; p.tool = options.tool; p.hold = 0;
  // Breath lifts the chest first, then the paws, then the head.
  const air = .35 + .65 * standing;
  p.hipY += 1.7 * breath * air * still; hand.y += -2.6 * wave(2.6, -.5) * air * still; offhand.y += -2 * wave(2.6, -.6) * air * still; p.headY += -1.6 * wave(2.6, -.8) * air * still; p.tilt += .012 * wave(2.6, -1.1) * still;
  p.tailLift += (12 * wave(1.9, .6) + 9 * glance) * still; p.capeLift += .04 * wave(1.3) * still;
  if (standing) {
    p.hipX += 2.6 * shift; p.lean += .018 * shift; p.tilt += -.05 * shift * (move === 'sad' ? 0 : 1);
    if (move === 'idle' || move === 'wait') {p.tilt -= .1 * glance; p.headX += 2.5 * glance; p.lean += .03 * glance; hand.x -= 3 * glance; hand.y -= 10 * glance; p.blade += .2 * glance + .03 * wave(1.3, .4); offhand.x += 2 * glance;}
  }
  if (move === 'watch' || move === 'aim') {
    const focus = quiet ? 1 : unit(options.focus ?? 1); p.tilt += ((options.gaze ?? -.1)) * focus; p.headX += 3 * focus;
  }
  if (move === 'shop') {const w = wave(6.5) * unit(wave(1.1, .8) * 3 + 1); offhand.x += 7 * w; offhand.y -= 2 * Math.abs(w); p.tilt += .05 * wave(3.2);}
  if (move === 'ready') {const b = wave(5.2); p.hipY += 2.4 * b; p.blade += .09 * wave(2.6, 1); hand.y += 3 * wave(5.2, -.8); offhand.y += 2 * wave(5.2, -1);}
  if (move === 'victory') {hand.y -= 3 * wave(2.6, -.5); p.blade += .07 * wave(1.8);}
  if (move === 'sad') {p.tilt += .05 * wave(1.1); p.headX += 2 * wave(1.1);}
  if (move === 'slide') {const skid = wave(11); p.hipY += 2 * skid; p.tilt -= .04 * skid; hand.y += 5 * skid; offhand.y -= 5 * skid;}
  if (move === 'chest' && !quiet) offhand.y += 2.5 * Math.sin(k * 90) * pulse(k, .3, .34, .38, .42);
  if (move === 'open' && !quiet) {const push = pulse(k, .3, .38, .66, .78) * Math.sin(k * 95); p.hipX += push; hand.y += push;}
  if (move === 'bridge') {const sway = quiet ? 0 : Math.sin(k * pi * 5) * pulse(k, .05, .2, .75, 1); p.lean += .13 * sway; p.hipX += 8 * sway; hand.y += 14 * sway; offhand.y -= 14 * sway;}
  if (move === 'reveal' && !quiet) {const r = pulse(k, .37, .45, .54, .67) * Math.sin(k * 150); p.hipY += 2 * r; p.headX += 1.5 * r;}
  if (move === 'no' || move === 'curse') {
    const a = move === 'no' ? pulse(k, .1, .22, .62, .85) : pulse(k, .6, .7, .84, 1), shake = quiet ? 0 : a * Math.sin(k * pi * (move === 'no' ? 9 : 22));
    p.headX += 6 * shake; p.tilt += .05 * shake; if (move === 'no') offhand.x += 7 * shake;
  }
  if (p.sit && !quiet) {p.tilt += .07 * p.sit * wave(2.4); p.headX += 3 * p.sit * wave(2.4, .9);}
  // Faces.
  if (move === 'attack' && !quiet) p.squint = .5 * pulse(k, .14, .28, .6, .78);
  if (p.block > .2) p.squint = Math.max(p.squint, .7 * p.block);
  if (move === 'curse') p.squint = pulse(k, .59, .7, .84, 1);
  if (p.hurt > .3) {p.eyes = 'wince'; p.face = 'ouch';} else if (move === 'hurt' && k > .5 && k < .8) p.squint = .6;
  if (p.sit > .5) {p.eyes = 'wince'; p.face = 'ouch';}
  if (move === 'sad') {p.face = 'frown'; p.squint = .55; p.blink = 0;}
  if ((move === 'cheer' && k > .16 && k < .9) || (move === 'collect' && k > .36 && k < .8) || (move === 'defeat' && k > .14 && k < .7)) p.eyes = 'happy';
  if (move === 'tide' && k > .06 && k < .3 || move === 'reveal' && k > .12 && k < .5 || move === 'fall' && k > .04 && k < .62) p.face = 'gasp';
  if (p.tool) {
    // He carries the chosen tool in his free paw, up to the throw.
    const casting = move === 'cast', ready = casting ? 1 - ease(k, .16, .37) : 1; p.hold = ready;
    if (!casting && move !== 'aim') {offhand.x = mix(offhand.x, 70, .9); offhand.y = mix(offhand.y, -52 + 3 * breath, .9);}
    if (casting && k >= release) p.tool = null;
  }
}
