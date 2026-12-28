import {loadPainting, painting} from './painted-art.mjs';

const monsters = {
  slime:'slime', bat:'bat', goblin:'goblin', skeleton:'skeleton', ogre:'ogre',
  mole:'mole', golem:'golem', crystal:'crystal-golem', frog:'frog', monkey:'monkey', vine:'vine',
  ice:'ice-slime', wolf:'wolf', frost:'frost-skeleton', worm:'bookworm', paper:'paper-bat',
  jelly:'ink-jelly', mouse:'clock-mouse', spider:'gear-spider', knight:'windup-knight'
};
const bosses = {
  skeleton:'skeleton-king', ogre:'ogre-king', dragon:'dragon', golem:'golem-king',
  guardian:'guardian', yeti:'yeti-king', kraken:'kraken', clock:'clock-knight'
};
const colors = {
  sword:'#ffe489', shield:'#8dcaff', 'potion-double':'#bb83ff', 'potion-triple':'#ffae37',
  crystal:'#70fff2', torch:'#ff9530', relic:'#ffca36', idol:'#9de453'
};

function itemName(room) {
  return room.item === 'potion' ? (room.value === 3 ? 'potion-triple' : 'potion-double') : room.item;
}

export function spritePath(room, frost = false) {
  if (room.kind === 'chest') return 'climb/props/chest-' + (frost ? 'frosty' : 'closed') + '.png';
  if (room.kind === 'vendor') return 'climb/props/shop-stall.png';
  if (room.kind === 'item') {
    const name = itemName(room);
    if (colors[name]) return 'climb/items/' + name + '.png';
  }
  const name = room.kind === 'boss' ? bosses[room.monster] : room.kind === 'monster' && monsters[room.monster];
  return name ? 'climb/monsters/' + name + '.png' : null;
}

const roomArt = new WeakMap();
export function prepareSprites(tower) {
  if (tower.castle === 4) {
    for (const file of ['plate-up','plate-down','vine-seal']) loadPainting('climb/props/' + file + '.png');
  }
  if (tower.castle === 5) loadPainting('climb/props/ice-block.png');
  if (tower.castle === 7) {
    loadPainting('climb/props/gate-closed.png');
    loadPainting('climb/props/gate-open.png');
  }
  for (const room of tower.rooms) {
    const path = spritePath(room, tower.castle === 5);
    if (path) {
      roomArt.set(room, path);
      loadPainting(path);
      if (room.kind === 'chest') {
        loadPainting('climb/props/chest-open.png');
        loadPainting('climb/props/chest-empty.png');
      }
    }
  }
}

// Positions use continuous time, with a phase per platform so identical monsters don't move in sync.
// Each boss shifts its weight before a movement. The foot anchor and collision tile stay fixed.
// cadence, lean, compression and lift
const tells = {
  skeleton:[1.2,-.08,.04,0], ogre:[.7,.07,.075,0], dragon:[.83,-.052,.045,.064],
  golem:[.62,.023,.082,0], guardian:[.85,-.06,.024,0], yeti:[.75,-.048,.072,.034],
  kraken:[1,.081,.036,.027], clock:[1.45,-.043,.029,0]
};
// A planted monster breathes from its feet. A jumper loads its weight before a ballistic hop.
function pose(room, t, quiet) {
  const kind = room.monster, phase = quiet ? 0 : room.id * 2.39996;
  const beat = quiet ? 0 : t * (room.kind === 'boss' ? 2.35 : 3.25) + phase;
  let lift = 0, lean = 0, stretch = .022 * Math.sin(beat);
  if (kind === 'bat' || kind === 'paper' || kind === 'jelly') {
    const flap = quiet ? 0 : t * (kind === 'jelly' ? 3.7 : 10.6) + phase;
    lift = .145 + .052 * Math.sin(beat) + .024 * Math.sin(flap);
    lean = .054 * Math.sin(beat);
    stretch = .035 * Math.cos(flap);
  } else if (!quiet && (kind === 'slime' || kind === 'ice' || kind === 'frog' || kind === 'monkey')) {
    const cycle = (t * (kind === 'slime' ? .72 : .44) + phase) % 1;
    const u = (cycle - .12) / .24;
    if (u >= 0 && u < 1) {
      lift = .135 * 4 * u * (1 - u);
      stretch += .065 * Math.sin(Math.PI * u);
    } else if (cycle < .48) {
      stretch -= .09 * Math.sin(Math.PI * (cycle < .12 ? cycle : cycle - .36) / .12);
    }
  } else if (kind === 'yeti' && room.kind === 'monster' && !quiet) {
    // The smaller guard inhales before a little double roar. Keep both feet down.
    const roar = Math.max(0, Math.sin(beat * .68)) ** 4;
    lean = -.037 * roar;
    stretch += roar * (.06 + .023 * Math.sin(beat * 6));
  } else if (kind === 'mouse' || kind === 'spider' || kind === 'knight' || kind === 'clock') {
    lean = .034 * Math.sin(beat * 2);
    lift = .014 * (1 - Math.cos(beat * 4));
  } else if (kind === 'vine' || kind === 'worm' || kind === 'kraken') {
    lean = .065 * Math.sin(beat);
  }
  if (!quiet && room.kind === 'boss' && tells[kind]) {
    const [rate, turn, load, rise] = tells[kind], cycle = beat * rate;
    const wind = Math.max(0, Math.sin(cycle)) ** 5;
    const release = Math.max(0, Math.sin(cycle - .86)) ** 7;
    lean += turn * (wind - .45 * release);
    stretch += load * (.7 * release - wind);
    lift += rise * release;
  }
  return {lift, lean, stretch};
}

// Wing contours on the painted bat, in a 320-unit square. Pivot at the shoulders, with
// the head, torso and feet held in front. The wings overlap the torso at both extremes.
let batParts;
function flapBat(c, img, side, beat) {
  if (!batParts) {
    const left = new Path2D('M0 0 H72 L83 59 Q61 97 98 110 L94 116 L107 122 L120 159 L118 213 L91 272 H0 Z');
    const right = new Path2D('M238 0 H320 V270 H243 L205 203 L205 156 L214 124 Q245 97 230 51 Z');
    const body = new Path2D('M0 0 H320 V320 H0 Z');
    body.addPath(left); body.addPath(right);
    batParts = {left, right, body};
  }
  c.translate(-side / 2, -side * .977);
  c.scale(side / 320, side / 320);
  for (const sign of [-1, 1]) {
    const shoulder = sign < 0 ? 111 : 210;
    c.save();
    c.translate(shoulder - 6 * sign, 148);
    c.rotate(sign * (.08 + .15 * Math.sin(beat)));
    c.translate(-shoulder, -148);
    c.clip(sign < 0 ? batParts.left : batParts.right);
    c.drawImage(img, 0, 0, 320, 320);
    c.restore();
  }
  c.clip(batParts.body, 'evenodd');
  c.drawImage(img, 0, 0, 320, 320);
}

// Each PNG has a transparent safety margin and a baseline at 97.7% of the frame.
// The same painter is used for hit flashes and the tint inside ice blocks.
export function drawSprite(c, room, x, y, size, t, opts, clockwork) {
  const quiet = opts.quiet || opts.ice > 0;
  // Other games can reuse the painter without building a Castle Climb tower.
  let path = opts.spritePath ?? roomArt.get(room);
  if (room.kind === 'chest' && opts.open > .4) {
    path = opts.empty ? 'climb/props/chest-empty.png' : 'climb/props/chest-open.png';
  }
  const img = path && painting(path);
  if (!img) return false;
  c.save();
  if (room.kind === 'chest' || room.kind === 'vendor') {
    const opening = room.kind === 'chest' && opts.open && !opts.empty && !quiet;
    const lift = opening ? Math.sin(Math.PI * opts.open) : 0;
    c.translate(x, y - lift * size * .08);
    c.drawImage(img, -size * .54, -size * 1.055, size * 1.08, size * 1.08);
  } else if (room.kind === 'item') {
    const name = itemName(room);
    const beat = quiet ? 0 : t * 2.65 + room.id * 2.4;
    const cy = y - size * (.65 + .052 * Math.sin(beat));
    const glow = c.createRadialGradient(x, cy, 0, x, cy, size * .86);
    glow.addColorStop(0, colors[name] + 'aa');
    glow.addColorStop(1, colors[name] + '00');
    c.fillStyle = glow;
    c.fillRect(x - size, cy - size, size * 2, size * 2);
    c.translate(x, cy);
    c.rotate((name === 'sword' ? .45 : 0) + .048 * Math.sin(beat * .75));
    c.drawImage(img, -size * .56, -size * .56, size * 1.12, size * 1.12);
  } else {
    const {lift, lean, stretch} = pose(room, t, quiet);
    const side = size * (room.kind === 'boss' ? 1.01 : room.monster === 'bat' || room.monster === 'paper' ? .84 : .985);
    c.translate(x, y - lift * size);
    c.rotate(lean);
    c.scale(1 - stretch * .68, 1 + stretch);
    if (room.monster === 'bat' && !quiet) {
      flapBat(c, img, side, t * 10.6 + room.id * 2.39996);
    } else {
      const gear = room.monster === 'clock' || room.monster === 'knight' || room.monster === 'mouse';
      if (gear) clockwork(c, room.monster, side, quiet ? 0 : t, false);
      c.drawImage(img, -side / 2, -side * .977, side, side);
      if (room.monster === 'clock') clockwork(c, room.monster, side, quiet ? 0 : t, true);
    }
  }
  c.restore();
  return true;
}
