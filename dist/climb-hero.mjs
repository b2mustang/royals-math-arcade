// Castle Climb's articulated Leo. Coordinates are in a 256-unit skeleton, feet at y=0.
// The regular knight painting still serves Royal Architect and supplies Leo's face here.
import {loadPainting, painting} from './painted-art.mjs';
import {animate, release, impact} from './climb-motion.mjs';

export const outfits = ['Linen tunic', 'Leather vest', 'Steel armor', 'Royal armor'];
const suits = ['linen', 'leather', 'steel', 'royal'];
const blades = ['practice', 'dagger', 'blade', 'sword'];
const files = Object.fromEntries([...suits, 'steel-shoulder', 'royal-shoulder', 'crest', ...blades]
  .map(name => [name, 'climb/leo/' + name + '.png']));
files.face = 'climb/leo-knight-right.webp';
files.sword = 'climb/items/sword.png';
files.shield = 'climb/items/shield.png';
files.crystal = 'climb/items/crystal.png';
files.torch = 'climb/items/torch.png';
const part = name => painting(files[name]);
export const loadHero = () => Promise.all(Object.values(files).map(loadPainting));
export const loadKnight = () => Promise.all(['face', 'royal', 'royal-shoulder', 'crest', 'sword']
  .map(name => loadPainting(files[name])));

// Gear records actual upgrades, never current power. Curses and changing towers affect
// the math independently. A shield is a consumable and never changes armor rank.
export function upgraded(rank, op) {
  return op === 'add' || op === 'times' ? Math.min(rank + 1, outfits.length - 1) : rank;
}

const pi = Math.PI;
const clamp = n => Math.max(0, Math.min(1, n));
function ramp(t, a, b) {
  const k = clamp((t - a) / (b - a));
  return k * k * (3 - 2 * k);
}
const mix = (a, b, k) => a + (b - a) * k;
export const contact = .46;
export const shieldContact = .4;

// Distance drives the gait, including on the final steps after defeating a monster.
export function runCycle(distance, length, unit) {
  if (!length) return {phase:0, run:0};
  const steps = Math.max(1, Math.round(length / (unit * .48)));
  const travelled = distance / length * steps;
  return {phase:travelled * pi, run:ramp(Math.min(travelled, steps - travelled), 0, .38)};
}

// Action time is normalized by the game. Keep distinct silhouettes with reduced motion.
export function rig(options = {}) {
  let {move = 'idle', k = 0, time = 0, phase = 0, run = 0, quiet = false, rank = 0, target = 0} = options;
  if (quiet) {
    time = phase = run = 0;
    k = .5;
    if (move === 'attack') k = contact;
    if (move === 'guard') k = shieldContact;
    if (move === 'hurt') k = .55;
    if (move === 'fall') k = 1;
    if (move === 'rise') k = 1;
  }
  const breath = Math.sin(time * 2.9), step = Math.cos(phase) * run;
  const swing = move === 'attack' ? ramp(k, .18, contact) : 0;
  const wind = move === 'attack' ? ramp(k, 0, .2) * (1 - swing) : 0;
  const cut = swing * (1 - ramp(k, .63, 1));
  const follow = move === 'attack' ? ramp(k, contact, .64) * (1 - ramp(k, .64, 1)) : 0;
  const guard = move === 'guard' ? ramp(k, 0, .28) * (1 - ramp(k, .68, 1)) : 0;
  const block = move === 'guard' ? Math.sin(pi * clamp((k - .34) / .36)) : 0;
  const hurt = move === 'hurt' ? ramp(k, .12, .4) : move === 'fall' ? 1 - ramp(k, .47, .81) : 0;
  const sit = move === 'fall' ? ramp(k, .48, .8) : move === 'rise' ? 1-ramp(k,.12,.78) : 0;
  const land = move === 'fall' ? Math.sin(pi * clamp((k - .62) / .33)) : 0;
  const slide = move === 'slide' ? 1 : 0;
  const victory = move === 'cheer' ? Math.sin(pi * k) : 0;
  const throwArm = move === 'throw' ? Math.sin(pi * clamp(k / .37)) : 0;
  // In Royal Orders the board controls the jump arc. Bend the knees on takeoff
  // and landing, tuck the trailing boot and let the cape lift behind the jump.
  const jump = move === 'jump' && !quiet ? Math.sin(pi * k) : 0;
  const push = move === 'open' && !quiet ? Math.sin(pi * k) : 0;
  const load = move === 'jump' && !quiet ? Math.sin(pi * Math.min(1, Math.min(k, 1-k) / .18)) : 0;
  const lift = run * (Math.cos(phase) ** 2 * 10 - 4) - load * 13;
  const brace = move === 'recover' && !quiet ? Math.sin(k*pi) : 0;
  const hipY = -78 - lift + 11 * guard + 5 * wind + 6 * follow + 7 * block + 9 * slide + 54 * sit + 7 * land;
  const lean = .027 + .14 * run + .23 * cut - .11 * wind + .18 * guard - .15 * block - .48 * hurt + .19 * sit - .19 * slide + .16 * throwArm + .12*jump + .23*push;
  const tilt = .026 * breath - .09 * run - .15 * cut + .12 * guard - .28 * hurt + .34 * sit + .12 * land;
  // Both wrists are relative to the hip, before the torso's rotation. The sword is in
  // the near paw. Its hand crosses the chest during the strike and returns to guard.
  const hand = {
    x:-57 + 36 * step - 12 * wind + 92 * cut + 8 * follow - 12 * hurt + 10 * sit + 48 * throwArm,
    y:-14 - 19 * run - 19 * step - 40 * wind - 42 * cut + 32 * follow - 51 * hurt + 15 * sit - 77 * victory - 50 * throwArm - 46 * jump
  };
  const blade = -.63 + .04 * breath + .23 * step - .21 * run - .42 * wind +
    (1.99 + target) * cut + .54 * follow - .68 * hurt - 1.33 * sit + .48 * victory;
  const offhand = {
    x:48 - step * 18 + 15 * guard - 14 * block - 21 * cut + 19 * hurt + 26 * throwArm + 29 * push,
    y:-19 + step * 21 - 12 * run - 44 * guard + 8 * block + 10 * cut - 55 * hurt + 14 * sit - 53 * victory - 32 * throwArm - 26 * push - 18 * jump
  };
  const feet = [-1,1].map(side => {
    const forward = side * step, tucked = Math.max(0, -side * Math.sin(phase)) * run;
    return {
      x:side * (30 * (1 - run) + 8 * guard + 8 * cut + 7 * slide + 10 * brace) + 53 * forward + 53 * sit + 15 * hurt,
      y:-14 - 33 * tucked - 11 * hurt - (side===1 ? 5 : 0) * sit - (side===1 ? 14 : 6) * brace - (side===1 ? 27 : 36) * jump,
      tilt:.52 * tucked - .22 * forward - .54 * sit - .26 * hurt - side * .48 * jump,
      side
    };
  });
  const pose = {rank, time, move, k, quiet, hipY, lean, tilt, hand, offhand, blade, feet, hurt, sit, block, guard,
    cut, follow, run, breath, step, lift, victory, throwArm, jump};
  animate(pose, options);
  return pose;
}

const ink = '#20172e', fur = '#efa346', gold = '#ffc64f';
function finish(c, color, width = 0, edge = ink) {
  if (color) {c.fillStyle = color; c.fill();}
  if (width) {c.lineWidth = width; c.strokeStyle = edge; c.stroke();}
}
function oval(c, x, y, w, h, color, line = 0, angle = 0) {
  c.beginPath(); c.ellipse(x,y,w,h,angle,0,pi * 2); finish(c,color,line);
}
function stroke(c, x, y, u, v, w, color) {
  c.beginPath(); c.moveTo(x,y); c.lineTo(u,v); finish(c,null,w,color);
}
function segment(c, x, y, u, v, width, base, light) {
  stroke(c,x,y,u,v,width + 6,ink);
  stroke(c,x,y,u,v,width,base);
  stroke(c,x-2,y-2,mix(x,u,.78)-3,mix(y,v,.78)-2,width * .6,light);
}
function star(c, x, y, size, angle) {
  c.save(); c.translate(x,y); c.rotate(angle);
  c.beginPath();
  for (let i=0; i<10; i++) {
    const a = i * pi / 5, r = size * (i%2 ? .51 : 1);
    c.lineTo(Math.sin(a)*r,-Math.cos(a)*r);
  }
  c.closePath(); finish(c,'#ffdc54',1.8); c.restore();
}

// Mask only the mane and muzzle. Nothing from the original armor or shield is baked
// into the moving head, so the same lion can wear any of the four outfits.
let mane;
function head(c, p) {
  const face = part('face');
  mane ??= new Path2D('M97 133 L99 83 L132 59 L137 23 L181 30 L184 0 H339 L357 104 L365 140 L350 153 L322 171 L315 185 L311 175 L287 188 L293 174 L274 174 L254 166 L248 185 Q237 144 177 132 Q150 125 132 148 L116 139 L101 135 Z');
  c.save();
  c.translate(1 + 5*p.cut + p.headX, -73 + 1.9*p.breath + 8*p.sit + p.headY);
  c.rotate(p.tilt); c.scale(.52,.52); c.translate(-225,-183);
  // Fur overlaps both the painted jaw and the top of the tunic when the neck turns.
  c.beginPath(); c.moveTo(130,111); c.lineTo(280,111); c.lineTo(284,175);
  c.quadraticCurveTo(252,202,226,193); c.lineTo(234,207);
  c.quadraticCurveTo(197,197,179,170); c.lineTo(180,185);
  c.quadraticCurveTo(146,170,130,111); finish(c,'#873d1c',5);
  c.beginPath(); c.moveTo(145,116); c.quadraticCurveTo(172,152,173,166);
  c.lineTo(168,140); c.quadraticCurveTo(196,179,220,189);
  c.lineTo(211,160); c.lineTo(258,178); c.lineTo(228,123); finish(c,'#ce6b24');
  c.clip(mane);
  c.drawImage(face,0,0,483,440);
  if (p.blink || p.squint) {
    // Eyelids follow the angle of the two eyes in the source painting.
    const close = Math.max(p.blink, p.squint);
    c.save();
    c.beginPath(); c.moveTo(233,69); c.quadraticCurveTo(251,70,263,79);
    c.lineTo(262,79+9*close); c.quadraticCurveTo(248,72+11*close,233,69+4*close);
    c.closePath(); finish(c,'#e99b39');
    c.beginPath(); c.moveTo(235,69+4*close); c.quadraticCurveTo(250,70+13*close,261,79+7*close);
    finish(c,null,3,ink);
    oval(c,297,86+3*close,9,5*close,'#eeb456',0,.32);
    stroke(c,289,84+5*close,304,88+6*close,2.7,ink);
    c.restore();
  }
  if (p.hurt || p.sit) {
    // Lower the brows, close his eyes and replace the grin during an unblocked hit.
    c.globalAlpha *= clamp((p.hurt+p.sit)*2);
    oval(c,264,81,22,10,'#ed9e40',0,.27);
    oval(c,300,90,11,7,'#e9a04c',0,.25);
    stroke(c,250,77,274,86,5,ink); stroke(c,294,86,305,92,4,ink);
    oval(c,270,119,34,16,'#ffdc9c',0,.45);
    oval(c,273,120,11,7,'#472136',2,.42);
  }
  c.restore();
}
function cape(c,p) {
  const reach = 39 * p.run + 16 * p.cut + 44 * p.jump;
  const tip = -78 - reach + Math.sin(p.time * 4) * 5;
  const y = p.hipY + 46 - reach * .65 + 6 * p.step - p.capeLift;
  c.beginPath(); c.moveTo(-13,p.hipY-78);
  c.bezierCurveTo(-54,p.hipY-76,tip+34,y-49,tip-15,y-19);
  c.quadraticCurveTo(tip+10,y-12,tip+13,y+2);
  c.quadraticCurveTo(-18,y+3,25,p.hipY-20); c.lineTo(14,p.hipY-77); c.closePath();
  finish(c,'#152973',6); finish(c,null,2.5,gold);
  c.beginPath(); c.moveTo(-23,p.hipY-62); c.quadraticCurveTo(-45,p.hipY+3,tip+1,y-18);
  c.quadraticCurveTo(-37,y-19,-23,p.hipY-62); finish(c,'#315bc9');
}
function tail(c,p) {
  const x = -82 - 24*p.run - p.tailLift*.37, y = p.hipY + 7 + 12*Math.sin(p.time*3) - 19*p.run - p.tailLift;
  c.beginPath(); c.moveTo(-16,p.hipY+6);
  c.bezierCurveTo(-62,p.hipY+37,x+4,y+35,x,y);
  finish(c,null,16); finish(c,null,10,'#d88431'); finish(c,null,4,'#ffbb5e');
  c.beginPath(); c.moveTo(x+2,y+6); c.quadraticCurveTo(x-17,y,x-9,y-26);
  c.quadraticCurveTo(x+15,y-12,x+2,y+6); finish(c,'#823e24',3);
}
function leg(c,p,f) {
  const {x,y,side} = f, hx=side*14+p.hipX, hy=p.hipY;
  // Two-link solution. Flex the knees toward the direction of travel on recovery.
  const dx=x-hx, dy=y-hy, len=Math.hypot(dx,dy) || 1;
  const bend = Math.sqrt(Math.max(0, 35*35 - len*len/4));
  const kx=(x+hx)/2+dy/len*bend, ky=(y+hy)/2-dx/len*bend;
  const plate = p.rank>=2, trim = p.rank===3 ? gold : '#c5d8ef';
  segment(c,hx,hy,kx,ky,30,p.rank?'#1d2454':'#62382b',p.rank?'#334287':'#ad6742');
  segment(c,kx,ky,x,y,23,plate?'#545779':'#583127',plate?'#bec8e1':'#985532');
  if (plate) {
    oval(c,kx,ky,16,14,'#8995b1',3);
    oval(c,kx-3,ky-4,10,6,'#ecf4ff');
    stroke(c,kx-10,ky+6,kx+10,ky+6,3,trim);
  } else if (p.rank) stroke(c,kx-10,ky,kx+10,ky,4,'#dc9d56');
  c.save(); c.translate(x,y); c.rotate(f.tilt);
  const leather = p.rank===1;
  oval(c,6,3,22,11,leather?'#733e27':'#bf6422',3);
  oval(c,9,0,18,10,leather?'#b37339':'#ffc475');
  if (!leather) for (const n of [9,18]) stroke(c,n,1,n-1,8,2,'#783d27');
  if (plate) {
    c.beginPath(); c.moveTo(-13,5); c.lineTo(-15,-8); c.quadraticCurveTo(-1,-17,14,-10);
    c.lineTo(6,4); c.closePath(); finish(c,'#777b9d',3); stroke(c,-11,-7,9,-9,5,trim);
  }
  c.restore();
}
function arm(c,p,near) {
  const {x,y} = near ? p.hand : p.offhand;
  const sx = near ? -32 + 23*p.cut : 31, sy = -65;
  const dx = x-sx, dy = y-sy, len = Math.hypot(dx,dy) || 1;
  const bend = Math.sqrt(Math.max(0, 34*34 - len*len/4));
  const ex = (sx+x)/2 - dy/len*bend, ey = (sy+y)/2 + dx/len*bend;
  const steel = p.rank>=2;
  segment(c,sx,sy,ex,ey,23,p.rank?'#182753':'#995121',p.rank?'#354893':'#ffc362');
  segment(c,ex,ey,x,y,22,steel?'#5b6289':p.rank?'#703423':'#af5829',steel?'#c7d2ec':p.rank?'#ad6636':fur);
  if (steel) {
    const angle = Math.atan2(y-ey,x-ex);
    c.save(); c.translate(mix(ex,x,.7),mix(ey,y,.7)); c.rotate(angle);
    stroke(c,0,-12,0,12,7,ink); stroke(c,0,-12,0,12,4,p.rank===3?gold:'#fff');
    c.restore();
  }
  const cap = steel && part(suits[p.rank]+'-shoulder');
  if (cap) {
    c.save(); c.translate(sx,sy); c.scale(near?1:-1,1);
    c.rotate(near?p.cut*-.52: -p.guard*.22);
    c.drawImage(cap,-29,-26,54,52); c.restore();
  } else {
    oval(c,sx,sy,18,19,p.rank?'#603623':'#dbc5a0',3);
    oval(c,sx-3,sy-5,12,9,p.rank?'#a9683a':'#f8e6c0');
    if (p.rank) oval(c,sx,sy,4,4,'#ffce73',1.5);
  }
}
function sword(c,p) {
  const weapon = part(blades[p.rank]);
  c.save(); c.translate(p.hand.x,p.hand.y); c.rotate(p.blade);
  // The tip comes toward the camera on the return, clearing the eyes.
  if (p.move==='attack' && p.k>.64) c.scale(1,1-.45*Math.sin(pi*(p.k-.64)/.36)**2);
  if (weapon) {
    if (!p.rank) {
      c.drawImage(weapon,-32,-91,64,111);
      stroke(c,-2,-85,-2,-23,3,'#d49b57');
      stroke(c,-14,-18,14,-18,10,ink);
      stroke(c,-14,-18,14,-18,6,'#ba773d');
    }
    if (p.rank===1) {
      c.rotate(-.78); c.drawImage(weapon,-24,-87,111,111);
    }
    if (p.rank===2) c.drawImage(weapon,-32,-112,64,131);
    if (p.rank===3) c.drawImage(weapon,-78,-124,156,156);
  } else stroke(c,0,10,0,-85,12,'#d3ad75');
  c.restore();
}
function trail(c,p) {
  if (p.quiet || p.move!=='attack' || p.k<.32 || p.k>.64) return;
  // A tapered crescent follows the blade, anchored at the wrist.
  const r = [86,109,109,119][p.rank], extent = 1.25 * Math.sin(pi*(p.k-.32)/.32);
  c.save(); c.translate(p.hand.x,p.hand.y); c.rotate(p.blade - pi/2);
  c.globalAlpha *= .66 * Math.min(1,extent);
  c.beginPath(); c.arc(0,0,r,-extent,0);
  c.quadraticCurveTo(.92*r,-.54*r*extent,r*Math.cos(extent),-r*Math.sin(extent));
  c.closePath(); finish(c,p.rank===0?'#ffd571':'#9fe9ff');
  c.beginPath(); c.arc(0,0,r+3,-extent,0); finish(c,null,3,'#fff9dc');
  c.restore();
}
function paw(c,p,near) {
  const {x,y} = near?p.hand:p.offhand, steel=p.rank>=2;
  c.save(); c.translate(x,y); c.rotate(near?p.blade*.45:-.23);
  oval(c,0,0,16,15,steel?'#7e81a2':'#d37837',3);
  for(let j=-1; j<=1; j++) {
    const dx = 6 - j*j*2;
    oval(c,dx,j*7,10,5.8,steel?'#ccd3ef':'#ffbf67',1.9);
    oval(c,dx+2,j*7-1,5,2.1,steel?'#fff':'#ffe3a0');
  }
  oval(c,-8,-6,6.5,9,steel?'#acb5d3':'#f4a74c',2,.6);
  c.restore();
}
function shield(c,p) {
  const img = part(p.rank===3?'crest':'shield');
  if (!img) return;
  const broken = p.move==='guard' && !p.quiet ? ramp(p.k,.59,.98) : 0;
  const size = 81 + p.guard*34;
  c.save();
  c.translate(p.offhand.x + 1, p.offhand.y - 4);
  c.rotate(.15 - p.guard*.23 + p.block*.14);
  c.scale(.75 + p.guard*.21,1);
  if (!broken) c.drawImage(img,-size/2,-size/2,size,size);
  else {
    c.globalAlpha *= 1-broken;
    for (const side of [-1,1]) {
      c.save(); c.translate(side*broken*26,46*broken*broken); c.rotate(side*broken*.55);
      c.drawImage(img,side<0?0:img.naturalWidth/2,0,img.naturalWidth/2,img.naturalHeight,
        side<0?-size/2:0,-size/2,size/2,size);
      c.restore();
    }
  }
  if (p.block && !p.quiet) {
    c.globalAlpha *= p.block;
    oval(c,0,0,61+16*p.block,61+16*p.block,null,5);
    finish(c,null,4,'#99f3ff');
    star(c,26,-23,22*p.block,.4);
  }
  c.restore();
}

// Keep a thrown object at exactly the same scale and angle as the one in Leo's paw.
function heldOffset(tool) {return tool==='torch' ? -25 : -21;}
export function drawTool(c, tool, x, y, height, rotation = 0, time = 0) {
  const img = part(tool);
  if (!img) return;
  const s = height / 256, fire = tool==='torch';
  c.save(); c.translate(x,y); c.scale(s,s); c.rotate(rotation);
  const cy = fire ? -22 : 0;
  const glow=c.createRadialGradient(0,cy,1,0,cy,46+3*Math.sin(time*11));
  glow.addColorStop(0,fire?'#ffd75fbf':'#79fbffaf');
  glow.addColorStop(1,fire?'#ff951100':'#13caff00');
  c.fillStyle=glow; c.fillRect(-50,cy-50,100,100);
  const size=fire ? 84 : 62;
  c.drawImage(img,-size/2,-size/2,size,size);
  c.restore();
}
export function releasePoint(options, x, y, height) {
  const p=rig({...options,k:release,quiet:false}), s=height/256;
  const dx=p.offhand.x, dy=p.offhand.y+heldOffset(options.tool);
  return {x:x+(options.face||1)*s*(p.hipX+dx*Math.cos(p.lean)-dy*Math.sin(p.lean)),
    y:y+s*(p.hipY+dx*Math.sin(p.lean)+dy*Math.cos(p.lean)), angle:p.lean*(options.face||1)};
}

// Anchor the trajectory to the wrist at release, even while the arm follows through.
export function drawFlight(c, hero, x, y, height, duration, targetX, targetY, arc) {
  if (hero.quiet || hero.move !== 'cast' || hero.k < release || hero.k >= impact[hero.tool]) return;
  const elapsed = hero.k - release;
  const u = elapsed / (impact[hero.tool] - release);
  const start = releasePoint({...hero, time:(hero.time ?? 0) - elapsed*duration}, x,y,height);
  drawTool(c, hero.tool, mix(start.x,targetX,u), mix(start.y,targetY,u)-4*u*(1-u)*arc,
    height, start.angle + (hero.face || 1)*u*pi*2, hero.time);
}

export function drawHero(c, x, y, height, options = {}, p = rig(options)) {
  if (!part('face') || !part(suits[p.rank])) return false;
  const scale = height / 256;
  c.save();
  c.translate(x,y); c.scale((options.face || 1)*scale,scale);
  c.lineCap = c.lineJoin = 'round';
  if (!options.airborne) oval(c,0,0,78,13,'#120e2759');
  tail(c,p);
  if (p.rank===3) cape(c,p);
  leg(c,p,p.feet[1]); leg(c,p,p.feet[0]);
  c.save(); c.translate(p.hipX,p.hipY); c.rotate(p.lean);
  if (options.shield && p.hold) {
    // The sling is fixed to the back, independent of the throwing wrist.
    c.save(); c.globalAlpha*=p.hold; c.translate(-51,-48); c.rotate(-.48);
    shield(c,{...p,offhand:{x:0,y:0}}); c.restore();
  }
  arm(c,p,false);
  const armor=part(suits[p.rank]), width=[142,119,129,132][p.rank];
  const h=(p.rank===0 ? 115 : 104) - p.breath*2;
  c.drawImage(armor,-width/2,16-h,width,h);
  head(c,p);
  if (p.tool) drawTool(c,p.tool,p.offhand.x,p.offhand.y+heldOffset(p.tool),256,0,p.time);
  paw(c,p,false);
  // During a slash the leading arm passes in front of the carried shield.
  if (options.shield && p.move==='attack') shield(c,p);
  arm(c,p,true);
  if (!options.still) trail(c,p);
  sword(c,p); paw(c,p,true);
  if (options.shield && p.move!=='attack' && p.hold<1) {
    c.save(); c.globalAlpha*=1-p.hold; shield(c,p); c.restore();
  }
  c.restore();
  if (!p.quiet && options.glint>0) {
    const t=1-options.glint;
    for (let i=0; i<5; i++) {
      const a=i*2*pi/5 + t;
      star(c,Math.cos(a)*84,-84-t*104+Math.sin(a)*37,Math.sin(pi*t)*13,a);
    }
  }
  if (!p.quiet && options.flash) {
    c.save();
    c.globalAlpha *= options.flash;
    oval(c,0,p.hipY-40,61,71,options.tint || '#ff5954');
    c.restore();
  }
  if (!p.quiet && (p.sit || p.hurt)) {
    for(let i=0; i<3; i++) {
      const a=p.time*5+i*2*pi/3;
      star(c, -49*p.hurt+35*p.sit+Math.cos(a)*54,p.hipY-169+23*p.sit+Math.sin(a)*11,10*(p.sit+p.hurt),a);
    }
  }
  c.restore();
  return true;
}
