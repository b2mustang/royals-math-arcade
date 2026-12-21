// Castle Climb's gameplay clock owns progress. These poses only move the rig.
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
    case 'hit': return {move:details.blocked ? 'guard' : 'hurt', k};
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

// Ease into a new stance from the last frame the player actually saw, even
// when they change their selection mid-gesture. Timed blows and throws keep
// their own contact keys. Only interpolate joint targets, never map positions.
const stances = new Set(['wait','watch','aim','shop','victory','run','slide']);
const joints = ['hipX','hipY','lean','tilt','headX','headY','blade','capeLift','tailLift','hold'];
export function stanceTransitions() {
  let last, from, start;
  function blend(a,b,keys,t) {
    for (const key of keys) b[key]=mix(a[key],b[key],t);
  }
  return pose => {
    if (!last || pose.quiet || last.quiet || last.move !== pose.move) {
      from = !pose.quiet && !last?.quiet && stances.has(pose.move) ? last : null;
      start = pose.time;
    }
    if (from) {
      const u = ease(pose.time-start,0,pose.move==='run' || pose.move==='slide' ? .085 : .16);
      if (u===1) from=null;
      else {
        blend(from,pose,joints,u);
        for (const arm of ['hand','offhand']) blend(from[arm],pose[arm],['x','y'],u);
        for (let i=0;i<2;i++) blend(from.feet[i],pose.feet[i],['x','y','tilt'],u);
      }
    }
    last=pose;
    return pose;
  };
}

// Add the secondary movement of the spine, wrists and gaze to the shared
// knight skeleton before the elbows and knees are solved. Units are 1/256 height.
export function animate(p, options) {
  const {move, quiet, hand, offhand, feet, run, step, guard, block, cut, sit} = p;
  const k = quiet ? .5 : p.k, t = p.time;
  const wave = (speed,offset=0) => quiet ? 0 : Math.sin(t*speed+offset);
  const breath = wave(2.85);
  const cycle = t % 6.4;
  const glance = quiet ? 0 : pulse(cycle,1.6,2.2,3.05,3.55);
  const waiting = ['wait','watch','shop','victory','aim'].includes(move);
  const blink = quiet || cut || p.hurt || sit ? 0 :
    pulse(cycle,.85,.925,.95,1.025) + pulse(cycle,4.25,4.32,4.37,4.45);
  const tilt = (vertical, horizontal=0) => {p.tilt+=vertical; p.headX+=horizontal;};
  const wrist = (point,x,y) => {point.x+=x; point.y+=y;};
  p.blink = blink;
  p.headX = p.headY = p.hipX = p.tailLift = p.capeLift = 0;
  p.squint = 0;
  p.tool = options.tool;
  p.hold = 0;

  if (waiting) {
    // Leo rocks over planted feet, lifts the sword to check the next stair,
    // then settles. The smaller movements deliberately run on different beats.
    p.hipX = 4*wave(1.5);
    p.hipY += 3.5*breath;
    p.lean += .04*wave(1.5,.5) + .035*glance;
    tilt(-.14*glance + .04*wave(2.85,.8), 3*glance);
    p.headY += 2.7*wave(2.85,.3);
    wrist(hand, 4*wave(1.5,1), 5*wave(2.85,.4)-17*glance);
    wrist(offhand, 4*wave(1.5), 4*breath-7*glance);
    p.blade += .09*wave(1.5,.45) + .28*glance;
    p.tailLift = 19*wave(2.1,.6) + 15*glance;
    p.capeLift = 6*wave(2.1,.3);
  }
  if (move === 'watch' || move === 'aim') {
    const focus = quiet ? 1 : unit(options.focus ?? 1);
    p.lean += .13*focus;
    tilt((options.gaze ?? -.1)*focus, 4*focus);
    wrist(hand, -3*focus,-16*focus);
    p.blade += .16*focus;
    wrist(offhand, 9*focus,-14*focus);
  }
  if (move === 'shop' || move === 'victory') {
    const greet = move === 'shop' ? .56+.35*wave(4.4) : .9+.08*breath;
    wrist(offhand,8*greet,-54*greet);
    wrist(hand,0,-(move==='shop'?8:55)*greet);
    p.blade += .26*greet;
    tilt(.11*wave(4.4)*greet);
  }
  if (run) {
    // Opposite arm and leg travel together. Lightly roll the shoulders as
    // each paw comes forward and let the head lag behind the foot strike.
    p.lean += .06*step;
    tilt(-.048*step, -3*step);
    p.headY += 3.4*run*Math.sin(2*(options.phase || 0));
    wrist(hand,2*step,-9*step);
    wrist(offhand,-10*step,9*step);
    p.capeLift += run*(10+8*Math.sin((options.phase || 0)*2-.8));
    p.tailLift += run*(9+7*Math.sin((options.phase || 0)-.6));
  }
  if (move==='slide') {
    const skid=wave(9);
    p.hipY+=15+3*skid;
    p.lean-=.08;
    tilt(.16-.045*skid);
    feet[1].x+=15; feet[1].tilt=-.34;
    feet[0].x+=14;
    wrist(hand,-22,-28+6*skid);
    wrist(offhand,24,-33-5*skid);
    p.blade-=.37;
    p.tailLift=26; p.capeLift=32+6*skid;
  }
  if (move==='attack') {
    p.hipX += 12*cut;
    p.tailLift = 22*cut;
    p.capeLift = 14*p.follow;
    if (!quiet) p.squint = .55*pulse(k,.18,.32,.48,.6);
  }
  if (move==='guard' || move==='equip') {
    const brace = move==='guard' ? guard : pulse(k,0,.26,.6,1);
    p.hipX += 7*brace-13*block;
    p.hipY += 8*brace;
    p.lean -= .11*block;
    wrist(hand,-14*brace, -17*brace);
    wrist(offhand,14*brace,-4*brace);
    p.squint=block;
    if (move==='equip') {
      wrist(offhand,0,-38*brace);
      p.guard=.63*brace;
      tilt(.16*brace);
    }
  }
  if (move==='rise') {
    const push = quiet ? 0 : pulse(k,0,.32,.42,.85);
    p.lean += .36*push;
    p.hipX += 10*push;
    wrist(hand, -8*push,29*push);
    wrist(offhand,18*push,-29*push);
    p.blade -= .48*push;
    tilt(.12*push);
  }
  if (move==='recover' || move==='arrive') {
    const bend = move==='recover' ? pulse(k,.51,.79,.8,1) : pulse(k,0,.24,.28,1);
    p.hipY+=18*bend;
    p.lean+=.21*bend;
    wrist(hand,-13*bend,8*bend);
    wrist(offhand,15*bend,5*bend);
    tilt(.14*bend);
    p.capeLift=19*bend;
  }
  if (move==='chest' || move==='unlock' || move==='collect') {
    const reach = move==='collect' ? pulse(k,0,.22,.23,.56) : pulse(k,0,.32,.55,1);
    const raise = move==='collect' ? pulse(k,.26,.53,.68,1) : 0;
    const gate = move==='unlock';
    p.hipY += (gate?6:22)*reach-7*raise;
    p.hipX += 9*reach;
    p.lean += (gate?.13:.34)*reach-.09*raise;
    tilt((gate?-.32:.14)*reach-.12*raise);
    wrist(offhand, 30*reach+7*raise, (gate?-51:17)*reach-49*raise);
    wrist(hand,-10*reach,-19*reach-64*raise);
    p.blade += .29*raise-.25*reach;
    p.tailLift=17*reach;
  }
  if (move==='reveal') {
    const stamp = pulse(k,0,.07,.09,.16), brace = pulse(k,.12,.17,.2,.28);
    const look = pulse(k,.19,.33,.8,1), rumble = pulse(k,.37,.45,.54,.67);
    feet[1].y-=31*stamp; feet[1].x+=13*stamp;
    p.hipX-=10*stamp; p.hipY+=18*brace+6*rumble;
    p.lean+=.18*brace+.08*look;
    tilt(.23*stamp-.31*look);
    wrist(offhand,14*look,-35*look);
    wrist(hand,0,-29*stamp-12*rumble);
  }
  if (move==='tide' || move==='bridge') {
    // Look down at the rising water, or shift weight to balance as the gears turn.
    const splash=move==='tide', brace=pulse(k,0,.16,.29,.64), look=pulse(k,.06,.33,.7,1);
    const sway=quiet ? 0 : Math.sin(k*pi*3)*look;
    p.hipY+=13*brace;
    p.hipX+=splash ? -9*brace : 13*sway;
    p.lean+=splash ? .21*look-.32*brace : -.16*sway;
    tilt(splash ? .32*look : -.2*look+.1*sway);
    wrist(offhand,19*look,-41*brace-12*look);
    wrist(hand,-12*look,-23*brace+(splash ? 0 : 16*sway));
    p.tailLift=24*brace;
  }
  if (move==='curse' || move==='no') {
    const curse=move==='curse';
    const recoil = curse ? pulse(k,.59,.78,.82,1) : pulse(k,0,.21,.53,1);
    const shake = quiet ? 0 : recoil*Math.sin(k*pi*(curse?15:5));
    p.lean -= .24*recoil;
    p.hipY += 9*recoil;
    tilt(.15*recoil+.09*shake, 12*shake);
    wrist(hand,-9*recoil,-21*recoil);
    wrist(offhand,3*recoil,-40*recoil);
    p.squint = curse ? recoil : 0;
  }
  if (move==='defeat' || move==='cheer') {
    const lift = move==='defeat' ? pulse(k,0,.3,.44,1) : Math.sin(pi*k);
    const beat = move==='cheer' && !quiet ? Math.sin(k*6*pi)*lift : 0;
    p.lean -= .12*lift;
    tilt(-.12*lift+.05*beat);
    wrist(hand,-6*lift,move==='defeat'?-47*lift:10*beat);
    wrist(offhand,11*lift,-10*beat);
    p.blade+=.24*lift+.12*beat;
    p.tailLift=23*lift;
    p.capeLift=12*lift;
    if (move==='cheer') for (const f of feet) f.y-=Math.abs(beat)*16;
  }
  if (p.tool) {
    // Carry the selected tool through the approach and throw from the free paw.
    const casting = move==='cast';
    const wind = casting ? pulse(k,0,.056,.065,release) : 0;
    const fire = casting ? pulse(k,.057,release,.16,.35) : 0;
    const ready = casting ? 1-ease(k,.16,.37) : 1;
    const track = casting ? pulse(k,release,impact[p.tool],.65,1) : 0;
    p.hold = ready;
    p.lean += .18*fire-.14*wind+.085*track;
    tilt(-.17*track,4*track);
    offhand.x = mix(offhand.x,78-18*wind+18*fire,ready);
    offhand.y = mix(offhand.y,-58-34*wind-5*fire+3*breath,ready);
    wrist(hand,-11*fire,-18*fire-12*track);
    if (casting && k>=release) p.tool=null;
  }
}
