// Equation Forge, played inside the quest shell. A brass balance scale in Leo's forge is the equation: sealed
// crates are x, iron ingots are 1 and lifting charms are −1. Every tool works on both pans, so the scale stays
// level while the written equation under it changes step by step. When one crate stands alone, the hammer cracks
// it open, and its ingots are melted and poured into a mold to forge a piece of Leo's armor.
import {svg, plural, launchShell} from './quest-shell.mjs';
import {CHAPTERS, RANGE, check, solve, solved, describe, eqText, sideText, stepSymbol, options} from './forge-engine.mjs';
import {loadHero, drawHero, contact} from './climb-hero.mjs';
import {loadPainting, painting, frameMeter} from './painted-art.mjs';

const armor = ['helm', 'gauntlets', 'breastplate', 'shield', 'crest'];
const forgePieces = ['furnace', 'scale-base', 'scale-column', 'scale-head', 'scale-beam', 'pan-back', 'pan-front',
  'crate', 'ingot', 'ingot-hot', 'charm', 'anvil', 'hammer', 'hook', 'mold', 'crucible', 'bellows',
  ...armor, ...armor.map(k => k + '-hot')];
const path = name => 'forge/' + name + '.png';
function stamp(c, name, x, y, w, h) {
  const img = painting(path(name));
  if (!img) return false;
  c.drawImage(img, x, y, w, h);
  return true;
}

const ICON = {
  take:'<path d="M10 3.5H7.5L11 12l-3.5 9M14 3.5h2.5L13 12l3.5 9"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/>',
  scale:'<path d="M12 4v16M7 20h10M4 7h16M4 7l-2.5 6h5zM20 7l-2.5 6h5z"/>',
  hammer:'<path d="M3 5.5h10v6H3zM13 8.5h7.5M8 11.5V21"/>',
  hook:'<path d="M8 3h8M12 3v8.5M12 11.5a4.5 4.5 0 1 1-4.5 4.5l2-1.5"/>',
  bellows:'<path d="M3 9.5C6 5 12 5 15 9.5l6 2.5-6 2.5C12 19 6 19 3 14.5zM3 9.5v5M7.5 7.6l1.2 8.8"/>',
  anvil:'<path d="M3 6h12c0 3 2.5 4.5 6 4.5V12h-6l2 4H7.5l2-4H7c-2.5 0-4-2-4-6zM6 20h12"/>',
  crate:'<path d="M4 5h16v14H4zM4 5l16 14M20 5 4 19"/>',
  ingot:'<path d="M6 8h12l3 9H3z"/>',
  charm:'<circle cx="12" cy="13" r="5"/><path d="M9.5 13h5M7 10 3 7M17 10l4-3"/>'
};
const NAME = {take:'Tongs', hammer:'Hammer', hook:'Hook', bellows:'Bellows'};
const DOES = {take:'subtract', hammer:'divide', hook:'subtract x', bellows:'add'};
const ASK = {
  take:'take how many ingots off <b>each</b> pan?',
  hammer:'split <b>each</b> pan into how many equal piles?',
  hook:'lift how many crates off <b>each</b> pan?',
  bellows:'blow how many ingots onto <b>each</b> pan?'
};
const KEYS = {t:'take', h:'hammer', k:'hook', b:'bellows'};
const PIECES = [{name:'a helm', draw:helm}, {name:'gauntlets', draw:gauntlets}, {name:'a breastplate', draw:breastplate},
  {name:'a shield', draw:shield}, {name:'the royal crest', draw:crest, gold:true}];
// Leo's outfit before each crate, and after it is forged.
const RANK = {before:[0, 0, 1, 1, 2], after:[0, 1, 1, 2, 3]};
const OUTFIT = ['linen tunic', 'leather vest', 'steel armor', 'royal armor'];
const SIDES = ['L', 'R'];
const CRATE = {w:50, h:46}, INGOT = {w:30, h:12};

const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
const lerp = (a, b, t) => a + (b - a) * t;
const ramp = (t, a, b) => clamp((t - a) / (b - a));
const ease = t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
const clone = s => ({L:{...s.L}, R:{...s.R}});
const mathX = text => text.replace(/\b(\d*)x\b/g, '$1<i>x</i>');
function rr(c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function mix(a, b, t) {
  const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b);
  return 'rgb('+A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')+')';
}
// "3x + 2 = x + 10" with both sides showing the step: "3x + 2 − 3 = x + 10 − 3".
function bothSides(s, m) {
  const op = stepSymbol(m), side = p => {
    const t = sideText(p, true);
    return (m.tool === 'hammer' && p.x && p.n ? '('+t+')' : t)+' <b>'+mathX(op)+'</b>';
  };
  return side(s.L)+' = '+side(s.R);
}
// "3 × 4 + 2": a side with the crate value put in.
function substituted(p, v) {
  const bits = [];
  if (p.x) bits.push(p.x === 1 ? String(v) : p.x+' × '+v);
  if (p.n) bits.push(bits.length ? (p.n > 0 ? '+ ' : '− ')+Math.abs(p.n) : String(p.n));
  return bits.join(' ');
}

// ---------- Scene layout ----------
// The scene is drawn in a space 1000 units wide. Narrow screens get a closer, taller scene 700 units wide, with Leo under the left pan.
function geometry(width) {
  const tall = width < 600, VW = tall ? 700 : 1000;
  const g = tall
    ? {VH:640, pivot:{x:350, y:160}, arm:188, chain:150, PW:226, floor:610, leo:{x:96, h:208}, bellows:{x:600}, stands:{x:12, y:6, scale:.72}, furnace:{x:466, w:198, top:322}}
    : {VH:560, pivot:{x:625, y:142}, arm:232, chain:170, PW:252, floor:528, leo:{x:118, h:246}, bellows:{x:930}, stands:{x:20, y:17, scale:1}, furnace:{x:453, w:212, top:282}};
  // The face of the hammer reaches 132 units ahead of Leo at contact.
  const anvil = {x:g.leo.x + 132 * g.leo.h / 256 + 4, scale:g.leo.h / 246};
  return {tall, VW, s:width / VW, anvil, ...g};
}
// Where each item sits on its pan: crates on the left of the pan, ingots stacked like bricks beside them,
// and charms floating above on their threads. y is the bottom of a crate or ingot, or the middle of a charm.
export function layout(items, PW) {
  const crates = items.filter(i => i.type === 'crate'), bars = items.filter(i => i.type === 'ingot'), charms = items.filter(i => i.type === 'charm');
  const at = new Map(), gap = 4;
  const space = crates.length && bars.length ? 12 : 0, blockOf = r => crates.length ? r[0] * CRATE.w + (r[0] - 1) * gap : 0;
  const columns = r => Math.floor((PW - 26 - blockOf(r) - space + 2) / (INGOT.w + 2));
  // Crates stand in one row, or stack two high when the ingots beside them need the room.
  let rows = crates.length <= 3 ? [crates.length] : crates.length === 4 ? [2, 2] : [3, crates.length - 3];
  if (crates.length > 1 && bars.length && (columns(rows) < 3 || bars.length > 3 * columns(rows))) rows = [Math.ceil(crates.length / 2), Math.floor(crates.length / 2)];
  const cw = blockOf(rows), per = Math.max(2, columns(rows));
  const bw = bars.length ? Math.min(per, bars.length) * (INGOT.w + 2) - 2 : 0;
  const x0 = -(cw + space + bw) / 2;
  let k = 0;
  rows.forEach((n, r) => {
    const sx = x0 + (cw - (n * CRATE.w + (n - 1) * gap)) / 2;
    for (let j = 0; j < n; j++) at.set(crates[k++].id, {x:sx + j * (CRATE.w + gap) + CRATE.w / 2, y:-r * CRATE.h});
  });
  const bx = x0 + cw + space;
  bars.forEach((it, i) => {
    const r = Math.floor(i / per), inRow = Math.min(per, bars.length - r * per), j = i - r * per;
    const sx = bx + (bw - (inRow * (INGOT.w + 2) - 2)) / 2;
    at.set(it.id, {x:sx + j * (INGOT.w + 2) + INGOT.w / 2, y:-r * (INGOT.h + 1)});
  });
  const top = Math.max(crates.length ? rows.length * CRATE.h : 0, bars.length ? Math.ceil(bars.length / per) * (INGOT.h + 1) : 0);
  charms.forEach((it, i) => {
    const r = Math.floor(i / 8), inRow = Math.min(8, charms.length - r * 8), j = i - r * 8;
    at.set(it.id, {x:(j - (inRow - 1) / 2) * 32, y:-top - 32 - r * 30});
  });
  return at;
}

// ---------- Drawing the pieces ----------
function drawCrate(c, x, y, glow = 0) {
  const {w, h} = CRATE;
  c.save(); c.translate(x, y - h);
  if (glow) {c.shadowColor = '#ffc24a'; c.shadowBlur = 24 * glow;}
  if (stamp(c, 'crate', -w / 2, 0, w, h)) {
    c.shadowBlur = 0;
    c.fillStyle = '#291932cc'; rr(c, -13, h / 2 - 13, 26, 26, 7); c.fill();
  } else {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#b47a40'); g.addColorStop(1, '#7c4d26');
    c.fillStyle = g; rr(c, -w / 2, 0, w, h, 4); c.fill();
    c.shadowBlur = 0;
    c.strokeStyle = '#4e2e16'; c.lineWidth = 2; c.stroke();
    c.beginPath(); c.moveTo(-w / 2 + 2, h / 3); c.lineTo(w / 2 - 2, h / 3); c.moveTo(-w / 2 + 2, 2 * h / 3); c.lineTo(w / 2 - 2, 2 * h / 3);
    c.strokeStyle = '#5e381b88'; c.lineWidth = 1.5; c.stroke();
    c.fillStyle = '#3a3f4b';
    for (const [sx, sy] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) {c.fillRect(sx < 0 ? -w / 2 : w / 2 - 9, sy ? h - 9 : 0, 9, 9);}
  }
  c.fillStyle = '#fff6d6'; c.font = 'italic 700 30px Georgia, "Times New Roman", serif';
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('x', 0, h / 2 + 1);
  c.restore();
}
function drawIngot(c, x, y, heat = 0, alpha = 1) {
  const {w, h} = INGOT;
  c.save(); c.globalAlpha *= alpha; c.translate(x, y);
  if (stamp(c, 'ingot', -w / 2, -h, w, h)) {
    if (heat) {c.globalAlpha *= heat; stamp(c, 'ingot-hot', -w / 2, -h, w, h);}
    c.restore(); return;
  }
  c.beginPath(); c.moveTo(-w / 2, 0); c.lineTo(w / 2, 0); c.lineTo(w / 2 - 5, -h); c.lineTo(-w / 2 + 5, -h); c.closePath();
  const g = c.createLinearGradient(0, -h, 0, 0);
  g.addColorStop(0, heat ? mix('#c9d3df', '#ffd27a', heat) : '#c9d3df'); g.addColorStop(1, heat ? mix('#5f6b80', '#ff6a1f', heat) : '#5f6b80');
  if (heat) {c.shadowColor = '#ff8a2a'; c.shadowBlur = 14 * heat;}
  c.fillStyle = g; c.fill(); c.shadowBlur = 0;
  c.strokeStyle = '#262c38'; c.lineWidth = 1.5; c.stroke();
  c.fillStyle = '#ffffff66'; c.fillRect(-w / 2 + 6, -h + 2, w - 12, 2);
  c.restore();
}
function drawCharm(c, x, y, t, alpha = 1) {
  c.save(); c.globalAlpha *= alpha; c.translate(x, y);
  if (!stamp(c, 'charm', -25, -16, 50, 32)) {
    const flap = Math.sin(t * 9) * .35;
    c.fillStyle = '#f2ecff';
    for (const dir of [-1, 1]) {
      c.save(); c.scale(dir, 1); c.rotate(-.5 + flap);
      c.beginPath(); c.ellipse(16, -4, 10, 5, -.3, 0, 7); c.fill(); c.restore();
    }
    const g = c.createRadialGradient(-4, -4, 2, 0, 0, 13);
    g.addColorStop(0, '#f1e8ff'); g.addColorStop(.45, '#a57bff'); g.addColorStop(1, '#4b2aa8');
    c.shadowColor = '#b48cff'; c.shadowBlur = 14;
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, 12, 0, 7); c.fill();
    c.shadowBlur = 0;
  }
  c.strokeStyle = '#39124b'; c.lineWidth = 6; c.beginPath(); c.moveTo(-6, 0); c.lineTo(6, 0); c.stroke();
  c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.beginPath(); c.moveTo(-5, 0); c.lineTo(5, 0); c.stroke();
  c.restore();
}
function drawItem(c, type, x, y, now, alpha = 1, heat = 0) {
  if (type === 'crate') {c.save(); c.globalAlpha *= alpha; drawCrate(c, x, y); c.restore();}
  else if (type === 'ingot') drawIngot(c, x, y, heat, alpha);
  else drawCharm(c, x, y, now, alpha);
}
function drawTongs(c, x, y, open) {
  c.save(); c.translate(x, y); c.lineCap = 'round'; c.lineJoin = 'round';
  // Draw the jaws around a shared brass hinge to keep both tips on the load.
  for (const [w, color] of [[7, '#1f232b'], [3.5, '#8e97a8']]) {
    c.lineWidth = w; c.strokeStyle = color;
    c.beginPath(); c.moveTo(-4 - 8 * open, 0); c.lineTo(5, -42); c.lineTo(-12, -104); c.stroke();
    c.beginPath(); c.moveTo(4 + 8 * open, 0); c.lineTo(-5, -42); c.lineTo(12, -104); c.stroke();
  }
  c.fillStyle = '#c9a54a'; c.beginPath(); c.arc(0, -42, 4, 0, 7); c.fill();
  stamp(c, 'scale-head', -7, -49, 14, 14);
  c.restore();
}
function drawHook(c, x, y) {
  c.save(); c.lineCap = 'round';
  c.setLineDash([8, 4]); c.lineWidth = 5; c.strokeStyle = '#2a2e38'; c.beginPath(); c.moveTo(x, -10); c.lineTo(x, y - 26); c.stroke();
  c.lineWidth = 2.5; c.strokeStyle = '#9aa3b4'; c.stroke(); c.setLineDash([]);
  if (stamp(c, 'hook', x - 14, y - 32, 22, 32)) {c.restore(); return;}
  c.translate(x, y - 26);
  c.lineWidth = 7; c.strokeStyle = '#2a2e38'; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 10); c.arc(-9, 10, 9, 0, Math.PI * .95); c.stroke();
  c.lineWidth = 3.5; c.strokeStyle = '#b9c2d2'; c.stroke();
  c.restore();
}
// Local origin is the center of Leo's fist. The painted handle is just left of center.
function smithHammer(c) {
  if (stamp(c, 'hammer', -32, -76, 71, 99)) return;
  c.strokeStyle = '#30172a'; c.lineWidth = 3;
  rr(c, -5, -62, 10, 82, 4); c.fillStyle = '#9e5931'; c.fill(); c.stroke();
  const metal = c.createLinearGradient(0, -74, 0, -46);
  metal.addColorStop(0, '#fff1ae'); metal.addColorStop(.26, '#c98937'); metal.addColorStop(.32, '#734580'); metal.addColorStop(1, '#342048');
  rr(c, -30, -74, 64, 28, 6); c.fillStyle = metal; c.fill(); c.stroke();
  c.fillStyle = '#ffdb76'; c.fillRect(-4, -71, 8, 23);
}
// Armor pieces, drawn in a 1 × 1 box around (0, 0).
function helm(c) {
  c.beginPath(); c.moveTo(-.4, .42); c.lineTo(-.4, -.02); c.bezierCurveTo(-.4, -.5, .4, -.5, .4, -.02); c.lineTo(.4, .42);
  c.lineTo(.13, .42); c.lineTo(.13, .1); c.lineTo(-.13, .1); c.lineTo(-.13, .42); c.closePath();
}
function gauntlets(c) {
  c.beginPath(); c.moveTo(-.3, .46); c.lineTo(-.3, .14); c.lineTo(-.34, -.22); c.quadraticCurveTo(-.34, -.46, -.08, -.46);
  c.lineTo(.14, -.46); c.quadraticCurveTo(.3, -.46, .3, -.24); c.lineTo(.3, -.08); c.lineTo(.42, -.16); c.quadraticCurveTo(.5, -.1, .44, .02);
  c.lineTo(.28, .16); c.lineTo(.28, .46); c.closePath();
}
function breastplate(c) {
  c.beginPath(); c.moveTo(-.42, -.4); c.quadraticCurveTo(0, -.22, .42, -.4); c.lineTo(.36, .08);
  c.quadraticCurveTo(.3, .42, 0, .47); c.quadraticCurveTo(-.3, .42, -.36, .08); c.closePath();
}
function shield(c) {
  c.beginPath(); c.moveTo(-.38, -.42); c.lineTo(.38, -.42); c.lineTo(.38, 0); c.quadraticCurveTo(.36, .34, 0, .49);
  c.quadraticCurveTo(-.36, .34, -.38, 0); c.closePath();
}
function crest(c) {
  c.beginPath(); c.moveTo(-.44, .32); c.lineTo(-.44, -.22); c.lineTo(-.22, .02); c.lineTo(0, -.4); c.lineTo(.22, .02);
  c.lineTo(.44, -.22); c.lineTo(.44, .32); c.closePath();
}
// A piece at (x, y), size units across. heat 1 is glowing orange, 0 is cooled steel (or gold).
function drawPiece(c, index, x, y, size, heat = 0, alpha = 1, ghost = false) {
  const piece = PIECES[index];
  c.save(); c.globalAlpha *= alpha; c.translate(x, y); c.scale(size, size);
  const finished = painting(path(armor[index]));
  if (finished && !ghost) {
    if (heat > .05) {c.shadowBlur = 25 * heat; c.shadowColor = '#ff7321';}
    c.drawImage(finished, -.5, -.5, 1, 1);
    if (heat > .05) {
      c.globalAlpha *= heat;
      stamp(c, armor[index] + '-hot', -.5, -.5, 1, 1);
    }
    c.restore(); return;
  }
  piece.draw(c);
  if (ghost) {
    c.setLineDash([.08, .06]); c.lineWidth = .04; c.strokeStyle = '#ffd9a688'; c.stroke();
    c.restore(); return;
  }
  const [hi, lo] = piece.gold ? ['#fff0a8', '#c98a1a'] : ['#eef3f9', '#7d889b'];
  const g = c.createLinearGradient(0, -.5, 0, .5);
  g.addColorStop(0, heat ? mix(hi, '#fff1a0', heat) : hi); g.addColorStop(1, heat ? mix(lo, '#ff5a14', heat) : lo);
  if (heat > .05) {c.shadowColor = '#ff8a2a'; c.shadowBlur = 30 * heat;}
  c.fillStyle = g; c.fill(); c.shadowBlur = 0;
  c.lineWidth = .045; c.strokeStyle = heat > .5 ? '#a8380c' : '#262c38'; c.stroke();
  // A shine line and a rivet or two, so it reads as metal.
  c.strokeStyle = '#ffffff99'; c.lineWidth = .035; c.beginPath(); c.moveTo(-.2, -.22); c.lineTo(-.05, -.3); c.stroke();
  c.restore();
}
function archPath(c, cx, top, R, bottom) {
  c.beginPath(); c.moveTo(cx - R, bottom); c.lineTo(cx - R, top + R); c.arc(cx, top + R, R, Math.PI, 0); c.lineTo(cx + R, bottom); c.closePath();
}
function drawAnvil(g, x, floor) {
  g.fillStyle = '#5a3b26'; rr(g, x - 42, floor - 48, 84, 50, 8); g.fill();
  g.fillStyle = '#7a5434'; g.beginPath(); g.ellipse(x, floor - 48, 42, 8, 0, 0, 7); g.fill();
  g.strokeStyle = '#3b2616'; g.lineWidth = 2; for (const dx of [-20, 6, 26]) {g.beginPath(); g.moveTo(x + dx, floor - 38); g.lineTo(x + dx + 2, floor); g.stroke();}
  if (stamp(g, 'anvil', x - 64, floor - 98, 148, 56)) return;
  const grad = g.createLinearGradient(0, floor - 96, 0, floor - 48);
  grad.addColorStop(0, '#727a8b'); grad.addColorStop(1, '#2a2e38');
  g.fillStyle = grad; g.beginPath();
  g.moveTo(x - 54, floor - 92); g.lineTo(x + 40, floor - 92); g.quadraticCurveTo(x + 78, floor - 90, x + 88, floor - 80);
  g.quadraticCurveTo(x + 62, floor - 77, x + 34, floor - 76); g.lineTo(x + 22, floor - 66); g.lineTo(x + 32, floor - 50);
  g.lineTo(x - 32, floor - 50); g.lineTo(x - 22, floor - 66); g.lineTo(x - 54, floor - 77); g.closePath(); g.fill();
  g.strokeStyle = '#16181e'; g.lineWidth = 2.5; g.stroke();
  g.fillStyle = '#b3bccb'; g.fillRect(x - 52, floor - 92, 90, 4);
}
// Everything that never moves, painted once for each scene size.
function paintBackground(g, G, room) {
  const {VW, VH, floor} = G, F = G.furnace;
  let seed = 11;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const wall = g.createLinearGradient(0, 0, 0, floor);
  wall.addColorStop(0, '#150e1b'); wall.addColorStop(1, '#2f1b1c');
  g.fillStyle = wall; g.fillRect(0, 0, VW, floor);
  for (let y = 0, row = 0; y < floor; y += 36, row++) for (let x = row % 2 ? -40 : 0; x < VW; x += 80) {
    g.fillStyle = 'rgba(255,196,150,'+(.035 + rand() * .055).toFixed(3)+')';
    rr(g, x + 3, y + 3, 74, 30, 6); g.fill();
  }
  const fl = g.createLinearGradient(0, floor, 0, VH);
  fl.addColorStop(0, '#3a2823'); fl.addColorStop(1, '#170f13');
  g.fillStyle = fl; g.fillRect(0, floor, VW, VH - floor);
  g.strokeStyle = '#00000059'; g.lineWidth = 2;
  for (let x = 40; x < VW; x += 130) {g.beginPath(); g.moveTo(x, floor); g.lineTo(x + (x - VW / 2) * .16, VH); g.stroke();}
  g.fillStyle = '#ffb27a26'; g.fillRect(0, floor, VW, 3);
  if (room) {
    g.drawImage(room, 0, 0, VW, VH);
    const shade = g.createLinearGradient(0, 0, 0, floor);
    shade.addColorStop(0, '#100b23ba'); shade.addColorStop(.63, '#1e102576'); shade.addColorStop(1, '#1c0c1866');
    g.fillStyle = shade; g.fillRect(0, 0, VW, VH);
  }
  // The furnace: a hood, then a stone arch with a hearth.
  const R = F.w / 2, cx = F.x, top = F.top;
  if (!stamp(g, 'furnace', cx-R-30, top-62, 2*R+60, floor-top+68)) {
    const hood = g.createLinearGradient(0, 0, 0, top);
    hood.addColorStop(0, '#1d1820'); hood.addColorStop(1, '#3a2e34');
    g.fillStyle = hood; g.beginPath(); g.moveTo(cx - R - 34, top + 12); g.lineTo(cx - R * .5, 0); g.lineTo(cx + R * .5, 0); g.lineTo(cx + R + 34, top + 12); g.closePath(); g.fill();
    g.strokeStyle = '#54444c'; g.lineWidth = 3; g.stroke();
    g.fillStyle = '#7a666e';
    for (let i = 0; i < 8; i++) {g.beginPath(); g.arc(cx - R - 16 + i * (2 * R + 32) / 7, top + 3, 3.5, 0, 7); g.fill();}
    archPath(g, cx, top, R, floor); g.fillStyle = '#4a393b'; g.fill(); g.strokeStyle = '#231a1e'; g.lineWidth = 3; g.stroke();
    for (let i = 0; i <= 10; i++) {
      const a = Math.PI + i * Math.PI / 10;
      g.beginPath(); g.moveTo(cx + Math.cos(a) * (R - 30), top + R + Math.sin(a) * (R - 30)); g.lineTo(cx + Math.cos(a) * R, top + R + Math.sin(a) * R); g.stroke();
    }
    for (let y = top + R + 30; y < floor - 20; y += 40) for (const side of [-1, 1]) {g.beginPath(); g.moveTo(cx + side * (R - 30), y); g.lineTo(cx + side * R, y); g.stroke();}
    g.fillStyle = '#35282a'; g.fillRect(cx - R - 16, floor - 26, 2 * R + 32, 26);
    g.fillStyle = '#5d494b'; g.fillRect(cx - R - 16, floor - 26, 2 * R + 32, 5);
  }
  g.save(); g.translate(G.anvil.x, floor); g.scale(1, G.anvil.scale);
  drawAnvil(g, 0, 0); g.restore();
  drawStands(g, G.stands);
}

// Two wall niches. All sockets, including flight destinations, use the same local coordinates.
const sockets = [[72, 43, 54], [72, 119, 39], [72, 98, 90], [202, 104, 91], [202, 43, 49]];
function standSpot(G, i) {
  const [x, y, size] = sockets[i], s = G.stands;
  return {x:s.x + x * s.scale, y:s.y + y * s.scale, size:size * s.scale};
}
// The gauntlet painting supplies both hands. They separate as they approach the stand.
function displayPiece(c, i, x, y, size, heat, scale, ghost = false) {
  const gap = i === 1 ? 49 * scale : 0;
  c.save(); c.translate(x - gap, y);
  drawPiece(c, i, 0, 0, size, heat, ghost ? .85 : 1, ghost);
  if (gap) {
    c.translate(2 * gap, 0); c.scale(-1, 1);
    drawPiece(c, i, 0, 0, size, heat, ghost ? .85 : 1, ghost);
  }
  c.restore();
}
function drawStands(c, {x, y, scale}) {
  c.save(); c.translate(x, y); c.scale(scale, scale);
  c.lineCap = c.lineJoin = 'round';
  const brass = c.createLinearGradient(0, 0, 0, 179);
  brass.addColorStop(0, '#ffdf8c'); brass.addColorStop(.36, '#995335'); brass.addColorStop(.85, '#be7142'); brass.addColorStop(1, '#ffe487');
  for (const [cx, radius] of [[72, 69], [202, 56]]) {
    c.save(); c.translate(cx, 0);
    const velvet = c.createRadialGradient(0, 85, 4, 0, 85, 100);
    velvet.addColorStop(0, '#713457'); velvet.addColorStop(1, '#190f27');
    archPath(c, 0, 2, radius, 171); c.fillStyle = velvet; c.fill();
    c.strokeStyle = '#1d1021'; c.lineWidth = 8; c.stroke();
    c.strokeStyle = brass; c.lineWidth = 3; c.stroke();
    archPath(c, 0, 9, radius - 7, 168); c.strokeStyle = '#e497585e'; c.lineWidth = 1.5; c.stroke();
    const bar = (x, y, w, h, color) => {
      rr(c, x, y, w, h, Math.min(4, h / 2)); c.fillStyle = color; c.fill();
      c.lineWidth = 2; c.strokeStyle = '#281524'; c.stroke();
    };
    bar(-7, 38, 14, 126, '#935136');
    c.fillStyle = '#e5a75e'; c.fillRect(-5, 42, 3, 113);
    bar(-16, 34, 32, 11, brass);
    bar(-11, 149, 22, 9, brass);
    const arm = radius - 20;
    c.beginPath(); c.moveTo(-arm, 89); c.quadraticCurveTo(0, 53, arm, 89);
    for (const [w, color] of [[16,'#26101f'], [12,'#985132'], [5,brass]]) {
      c.lineWidth = w; c.strokeStyle = color; c.stroke();
    }
    for (const side of [-1, 1]) bar(arm * side - 5, 81, 10, 20, brass);
    bar(-31, 157, 62, 10, '#a5633c');
    bar(-radius, 164, 2 * radius, 13, '#6d362a');
    bar(-radius - 2, 163, 2 * radius + 4, 6, brass);
    c.restore();
  }
  c.restore();
}

// ---------- One crate: a level ----------
function mountForge(host, level, api) {
  const chapter = CHAPTERS[level.chapter], tools = chapter.tools, steps = chapter.mode === 'steps', v = level.value;
  const {sound, reduced} = api, index = level.index ?? 0;
  const best = solve(level.start, tools).length;
  let state = clone(level.start), moves = 0, trail = [], tool = tools[0], busy = false, locked = false, phase = 'play', showing = false;
  let opts = [], checks = [], dead = false, plaques = true, forged = false, rank = RANK.before[index] ?? 0, glint = 0, flash = 0;
  const events = new AbortController(), listen = {signal:events.signal};
  host.innerHTML = `
    <div class="fg">
      <div class="fg-scene"><canvas></canvas></div>
      <div class="fg-desk">
        <div class="fg-eq"><ol class="fg-trail" data-trail aria-label="Steps so far"></ol><p class="fg-now" data-eq aria-live="polite"></p></div>
        <div class="fg-controls" data-controls></div>
        <div class="fg-foot"><span data-moves></span>${steps ? '' : '<button type="button" class="qs-secondary fg-reset" data-reset>Start over</button>'}</div>
      </div>
    </div>`;
  const el = s => host.querySelector(s);
  const canvas = el('canvas'), ctx = canvas.getContext('2d'), sceneBox = el('.fg-scene');
  canvas.setAttribute('role', 'img');
  const meter = frameMeter(canvas);
  let room;
  let G = geometry(600), dpr = 1, bg = null, now = performance.now() / 1000, last = 0, frame = 0;
  const queue = [], flyers = [], props = [], bits = [], labels = [];
  const beam = {a:0, v:0}, sway = {L:{a:0, v:0}, R:{a:0, v:0}};
  const bellows = {t0:-9};
  let leo = {move:'idle', t0:0, dur:1}, forge = null, uid = 0;
  const later = (sec, fn) => queue.push({at:now + sec, fn});
  const fast = sec => reduced ? Math.min(sec, .12) : sec;

  // ---------- Items on the pans ----------
  const pans = {L:{items:[], slots:new Map()}, R:{items:[], slots:new Map()}};
  function fill(dropIn) {
    for (const s of SIDES) {
      const p = state[s], items = [];
      for (let i = 0; i < p.x; i++) items.push({id:++uid, type:'crate'});
      for (let i = 0; i < Math.abs(p.n); i++) items.push({id:++uid, type:p.n > 0 ? 'ingot' : 'charm'});
      pans[s].items = items;
      pans[s].slots = layout(items, G.PW);
      items.forEach((it, i) => {
        const slot = pans[s].slots.get(it.id);
        it.pos = {x:slot.x, y:slot.y - (dropIn && !reduced ? 160 + i * 14 : 0)};
        it.alpha = dropIn ? 0 : 1;
      });
    }
  }
  const weightOf = it => it.type === 'crate' ? v : it.type === 'ingot' ? 1 : -1;
  const panWeight = s => pans[s].items.reduce((sum, it) => sum + (it.flying || it.ghost ? 0 : weightOf(it)), 0);
  function panAt(s) {
    const dir = s === 'L' ? -1 : 1, ca = Math.cos(beam.a), sa = Math.sin(beam.a);
    const ex = G.pivot.x + ca * dir * G.arm - sa * 8, ey = G.pivot.y + sa * dir * G.arm + ca * 8, w = sway[s].a;
    return {ex, ey, x:ex + Math.sin(w) * G.chain, y:ey + Math.cos(w) * G.chain};
  }
  // An item's resting point in the scene: the bottom middle of a crate or ingot, the middle of a charm.
  function spot(s, it) {
    const P = panAt(s), slot = pans[s].slots.get(it.id) || it.pos;
    return {x:P.x + slot.x, y:P.y + 4 + slot.y};
  }
  function where(s, it) {const P = panAt(s); return {x:P.x + it.pos.x, y:P.y + 4 + it.pos.y};}
  function lift(s, list) {
    pans[s].items = pans[s].items.filter(it => !list.includes(it));
    pans[s].slots = layout(pans[s].items, G.PW);
  }
  function fly(it, from, to, dur, {arc = 60, fade = '', spin = 0, delay = 0, heat = 0, onLand} = {}) {
    const f = {it, from, to:typeof to === 'function' ? to : () => to, t0:now + delay, dur:reduced ? .01 : dur, arc, fade, spin, heat, onLand};
    flyers.push(f);
    return f;
  }
  function nudge(s, amount) {if (!reduced) sway[s].v += amount;}

  // ---------- Particles ----------
  function sparks(x, y, n = 14, color = '#ffd36a') {
    if (reduced) return;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (Math.random() - .5) * 2.6, sp = 160 + Math.random() * 260;
      bits.push({kind:'spark', x, y, vx:Math.cos(a) * sp, vy:Math.sin(a) * sp, life:0, max:.35 + Math.random() * .3, color});
    }
  }
  function puff(x, y, n = 6, color = '#f3e6d8') {
    if (reduced) return;
    for (let i = 0; i < n; i++) bits.push({kind:'puff', x, y, vx:(Math.random() - .5) * 60, vy:-30 - Math.random() * 50, life:0, max:.6 + Math.random() * .4, size:8 + Math.random() * 10, color});
  }
  function ring(x, y, color = '#ff5a54', size = 70) {bits.push({kind:'ring', x, y, life:0, max:.5, size, color});}
  function stars(x, y, n = 8) {
    if (reduced) return;
    for (let i = 0; i < n; i++) {
      const a = i * 2 * Math.PI / n, sp = 90 + Math.random() * 70;
      bits.push({kind:'star', x, y, vx:Math.cos(a) * sp, vy:Math.sin(a) * sp - 40, life:0, max:.7, size:7});
    }
  }

  // ---------- Sounds ----------
  const clink = (delay = 0) => setTimeout(() => !dead && sound.tone(2100 + Math.random() * 500, .07, 'triangle', .045, 2400), delay * 1000);
  const rattle = () => sound.tone(140, .12, 'square', .035, 110);
  const clank = () => sound.clunk();
  const strike = () => {sound.tone(1250, .12, 'square', .045, 900); sound.spark();};

  // ---------- Leo ----------
  function pose(move, dur) {leo = {move, t0:now, dur:reduced ? Math.min(dur, .6) : dur};}

  // ---------- The equation and the controls ----------
  function showEquation(html, solvedNow = false) {
    const box = el('[data-eq]');
    box.innerHTML = html;
    box.classList.toggle('fg-solved', solvedNow);
    el('[data-trail]').innerHTML = trail.map((t, i) => '<li>'+t.eq+'</li><li class="fg-op" aria-label="then '+t.op+' on both sides">'+mathX(t.op)+'</li>').join('');
    const target = steps ? '' : ' · <span class="fg-goal">crown in '+plural(best, 'move')+'</span>';
    el('[data-moves]').innerHTML = (steps ? 'Steps ' : 'Moves ')+'<b>'+moves+'</b>'+target;
    canvas.setAttribute('aria-label', 'The forge scale. Left pan: '+describe(state.L)+'. Right pan: '+describe(state.R)+'. The scale is level.');
  }
  function renderControls() {
    const box = el('[data-controls]');
    if (phase === 'check') {
      box.innerHTML = '<p class="fg-ask">Check it: put <i>x</i> = '+v+' back into '+eqText(level.start, true)+'. What does each side come to?</p>'+
        '<div class="fg-chips fg-checks" role="group" aria-label="Each side comes to">'+checks.map((n, i) => '<button type="button" data-check="'+i+'">'+n+'</button>').join('')+'</div>';
    } else if (steps) {
      opts = phase === 'play' ? options(state, tools) : opts;
      box.innerHTML = '<p class="fg-ask">Which step comes next? It has to keep the scale level.</p>'+
        '<div class="fg-steps" role="group" aria-label="Next step">'+opts.map((o, i) => '<button type="button" data-opt="'+i+'"><span>'+(i + 1)+'</span>'+mathX(o.text)+'</button>').join('')+'</div>';
    } else {
      const rack = tools.length > 1 ? '<div class="fg-tools" role="group" aria-label="Forge tools">'+tools.map(t =>
        '<button type="button" class="fg-tool" data-tool="'+t+'" aria-pressed="'+(t === tool)+'">'+svg(ICON[t])+'<b>'+NAME[t]+'</b><small>'+DOES[t]+'</small></button>').join('')+'</div>' : '';
      const [a, b] = RANGE[tool];
      box.innerHTML = rack+'<p class="fg-ask">'+svg(ICON[tool])+'<span><b>'+NAME[tool]+':</b> '+ASK[tool]+'</span></p>'+
        '<div class="fg-chips" role="group" aria-label="How many">'+Array.from({length:b - a + 1}, (_, i) => '<button type="button" data-k="'+(a + i)+'">'+(a + i)+'</button>').join('')+'</div>';
    }
    syncDisabled();
  }
  function syncDisabled() {
    const off = busy || locked || showing || phase === 'payoff';
    host.querySelectorAll('.fg-desk button').forEach(b => {b.disabled = off || (b.hasAttribute('data-reset') && !moves);});
    host.querySelector('.fg').classList.toggle('fg-busy', off);
  }
  const blocked = () => busy || locked || showing || api.busy() || dead;

  // ---------- Moves ----------
  const toolPoint = s => {const P = panAt(s); return {x:P.x, y:P.y - 40};};
  function doMove(m, then) {
    const c = check(state, m);
    if (!c.ok) {refuse(m, c); return;}
    busy = true; moves++; api.touch(); syncDisabled();
    showEquation(bothSides(state, m));
    const before = state, dur = animate(m);
    later(dur, () => {
      state = c.next;
      trail.push({eq:eqText(before, true), op:stepSymbol(m)});
      const x = solved(state);
      showEquation(eqText(state, true), x !== null);
      busy = false;
      if (x !== null) {payoff(); return;}
      api.say(moveWords(m, before)+' Still level: '+eqText(state, true)+'.');
      renderControls();
      syncDisabled();
      then?.();
    });
  }
  function moveWords(m, before) {
    if (m.tool === 'take') return 'Took '+plural(m.k, 'ingot')+' off each pan.';
    if (m.tool === 'hook') return 'Lifted '+plural(m.k, 'crate')+' off each pan.';
    if (m.tool === 'hammer') return 'Split each pan into '+m.k+' equal piles and kept one.';
    const cancelled = before.L.n < 0 || before.R.n < 0;
    return 'Blew '+plural(m.k, 'ingot')+' onto each pan.'+(cancelled ? ' Each ingot that landed on a charm cancelled it out.' : '');
  }
  // Plays a move on the pans and returns how long it takes, in seconds.
  function animate(m) {
    const {tool:t, k} = m;
    if (t === 'take' || t === 'hook') {
      const type = t === 'take' ? 'ingot' : 'crate';
      SIDES.forEach((s, si) => {
        const delay = si * .08, list = pans[s].items.filter(it => it.type === type).slice(-k), dir = s === 'L' ? -1 : 1;
        const lead = list.at(-1);
        props.push({t0:now + delay, dur:fast(1.05), draw(c, u) {
          const head = lead ? where(s, lead) : toolPoint(s), grab = ramp(u, 0, .3);
          if (u < .3) {
            const y = lerp(-30, head.y - (type === 'crate' ? CRATE.h : INGOT.h * 2), ease(grab));
            t === 'take' ? drawTongs(c, head.x + dir * 8, y, 1) : drawHook(c, head.x, y + 4);
          } else {
            const f = flyers.find(f => f.it === lead), p = f ? flyPos(f) : null;
            if (!p) return;
            const top = p.y - (type === 'crate' ? CRATE.h : INGOT.h);
            t === 'take' ? drawTongs(c, p.x + dir * 8, top - 2, .35) : drawHook(c, p.x, top + 4);
          }
        }});
        later(delay + fast(.3), () => {
          const from = list.map(it => where(s, it));
          lift(s, list);
          list.forEach((it, j) => fly(it, from[j], {x:from[j].x + dir * 120, y:-70 - j * 4}, .75, {arc:-30, fade:'out', spin:dir * .4}));
          nudge(s, .25);
          t === 'take' ? clink() : rattle();
          if (t === 'take') clink(.06);
        });
      });
      return fast(1.15);
    }
    if (t === 'hammer') {
      const at = {x:G.pivot.x, y:G.pivot.y - 18};
      pose('forge', .36 / contact);
      later(fast(.36), () => {
        strike(); ring(at.x, at.y, '#ffdb76'); sparks(at.x, at.y + 10, 18); beam.v += reduced ? 0 : .05;
        for (const s of SIDES) {
          const items = pans[s].items, keep = [];
          for (const type of ['crate', 'ingot', 'charm']) {
            const all = items.filter(it => it.type === type);
            keep.push(...all.slice(0, all.length / k));
          }
          const gone = items.filter(it => !keep.includes(it)), P = panAt(s);
          const xs = items.map(it => it.pos.x), lo = Math.min(...xs) - 30, hi = Math.max(...xs) + 30;
          for (let j = 1; j < k; j++) bits.push({kind:'slash', x:P.x + lo + (hi - lo) * j / k, y:P.y - 20, life:0, max:.45, size:90});
          later(fast(.18), () => {
            const from = gone.map(it => where(s, it)), dir = s === 'L' ? -1 : 1;
            lift(s, gone);
            gone.forEach((it, j) => fly(it, from[j], {x:from[j].x + dir * (140 + (j % 4) * 30), y:from[j].y - 160 - (j % 3) * 30}, .7, {arc:40, fade:'out', spin:dir, delay:j * .015}));
            nudge(s, .3);
            clink(); clink(.07);
          });
        }
      });
      return fast(1.25);
    }
    // Bellows: ingots fly in from the nozzle. One that lands on a charm cancels it.
    bellows.t0 = now; sound.whoosh();
    const nozzle = {x:G.bellows.x - 88, y:G.floor - 36};
    puff(nozzle.x, nozzle.y, 8);
    SIDES.forEach((s, si) => {
      const charms = pans[s].items.filter(it => it.type === 'charm').reverse();
      for (let j = 0; j < k; j++) {
        const it = {id:++uid, type:'ingot', pos:{x:0, y:0}, alpha:1};
        const target = charms[j], delay = si * .12 + j * .07;
        if (target) {
          target.doomed = true;
          fly(it, nozzle, () => where(s, target), .8, {arc:150 + si * 40, delay, onLand() {
            const p = where(s, target);
            lift(s, [target]); puff(p.x, p.y, 5, '#d9c8ff'); stars(p.x, p.y, 6); sound.pop(); nudge(s, .12);
          }});
        } else {
          it.flying = true;
          pans[s].items.push(it);
          pans[s].slots = layout(pans[s].items, G.PW);
          fly(it, nozzle, () => spot(s, it), .8, {arc:150 + si * 40, delay, onLand() {
            it.flying = false; it.pos = {...pans[s].slots.get(it.id)}; clink(); nudge(s, .1);
          }});
        }
      }
    });
    return fast(.95 + k * .07 + .25);
  }
  // A tool that can't do what was asked: it clanks, the pan in the way flashes, and Leo shakes his head.
  function refuse(m, c) {
    busy = true; syncDisabled();
    const s = c.pan || 'L';
    if (m.only) {tipOneSide(m, c); return;}
    const P = toolPoint(s);
    if (m.tool === 'hammer') {
      later(fast(.32), () => {clank(); sparks(P.x, P.y, 8, '#ff9a5a'); ring(P.x, P.y + 20); beam.v += reduced ? 0 : (s === 'L' ? -.4 : .4); nudge(s, .5);});
    } else if (m.tool === 'bellows') {
      bellows.t0 = now; sound.whoosh(); puff(G.bellows.x - 88, G.floor - 36, 10);
      later(fast(.3), () => {ring(panAt('L').x, panAt('L').y + 10, '#ffb36a'); ring(panAt('R').x, panAt('R').y + 10, '#ffb36a');});
    } else {
      const dir = s === 'L' ? -1 : 1;
      props.push({t0:now, dur:fast(.75), draw(cx, u) {
        const y = P.y - 10 - Math.abs(Math.sin(u * Math.PI)) * 60 + (u > .4 ? Math.sin(u * 40) * 3 : 0);
        m.tool === 'take' ? drawTongs(cx, P.x + dir * 8, y, u > .35 ? .1 : 1) : drawHook(cx, P.x, y);
      }});
      later(fast(.3), () => {clank(); ring(P.x, P.y + 20); nudge(s, .4);});
    }
    pose('no', 1);
    later(fast(.85), () => {busy = false; api.miss(c.why, c.hint); syncDisabled();});
  }
  // The same step on one pan only: that pan's load changes, so the scale really tips, then it is put back.
  function tipOneSide(m, c) {
    const s = m.only, {tool:t, k} = m, items = pans[s].items;
    let changed = [];
    if (t === 'bellows') {
      for (let j = 0; j < k; j++) {
        const it = {id:++uid, type:'ingot', pos:{x:0, y:0}, alpha:1, flying:true};
        items.push(it); changed.push(it);
        fly(it, {x:G.bellows.x - 88, y:G.floor - 36}, () => spot(s, it), .7, {arc:140, delay:j * .06, onLand() {it.flying = false; it.pos = {...pans[s].slots.get(it.id)};}});
      }
      pans[s].slots = layout(items, G.PW);
      bellows.t0 = now; sound.whoosh();
    } else {
      if (t === 'take') changed = items.filter(it => it.type === 'ingot').slice(-k);
      else if (t === 'hook') changed = items.filter(it => it.type === 'crate').slice(-k);
      else for (const type of ['crate', 'ingot', 'charm']) {const all = items.filter(it => it.type === type); changed.push(...all.slice(all.length / k));}
      later(fast(.2), () => {changed.forEach(it => {it.ghost = true;}); clink(); const P = panAt(s); ring(P.x, P.y + 10);});
    }
    showEquation(bothSidesOne(m));
    pose('no', 1.1);
    later(fast(.5), () => clank());
    later(fast(1.7), () => {
      if (t === 'bellows') {
        const from = changed.map(it => where(s, it));
        lift(s, changed);
        changed.forEach((it, j) => fly(it, from[j], {x:from[j].x, y:-60}, .5, {arc:20, fade:'out'}));
      } else changed.forEach(it => {it.ghost = false;});
    });
    later(fast(2.3), () => {busy = false; showEquation(eqText(state, true)); api.miss(c.why, c.hint); syncDisabled();});
  }
  function bothSidesOne(m) {
    const op = '<b>'+mathX(stepSymbol(m))+'</b>', L = sideText(state.L, true), R = sideText(state.R, true);
    const wrap = p => m.tool === 'hammer' && p.x && p.n ? '('+sideText(p, true)+')' : sideText(p, true);
    return m.only === 'L' ? wrap(state.L)+' '+op+' <s>≠</s> '+R : L+' <s>≠</s> '+wrap(state.R)+' '+op;
  }

  // ---------- The payoff: crack the crate, then forge ----------
  function payoff() {
    phase = 'payoff'; syncDisabled();
    const s = state.L.x ? 'L' : 'R', crate = pans[s].items.find(it => it.type === 'crate');
    api.say('The crate stands alone! Leo’s hammer will crack it open…');
    pose('forge', .4 / contact);
    later(fast(.4), () => {
      const p = where(s, crate);
      // The hammer's clank, then the lid's creak and a shower of chimes; the drawn sounds if the recordings aren't ready.
      if (!sound.play('shield-block')) strike();
      if (!sound.play('treasure', {delay:.06})) clank();
      ring(p.x, p.y - CRATE.h, '#ffdb76', 46); sparks(p.x, p.y - CRATE.h, 20);
      if (!reduced) for (const dir of [-1, 1]) bits.push({kind:'half', x:p.x + dir * 12, y:p.y - CRATE.h / 2, vx:dir * (120 + Math.random() * 60), vy:-220, rot:0, vr:dir * 5, life:0, max:.9, dir});
      lift(s, [crate]);
      const fresh = [];
      for (let i = 0; i < v; i++) fresh.push({id:++uid, type:'ingot', pos:{x:crate.pos.x + (Math.random() - .5) * 20, y:crate.pos.y - 20 - Math.random() * 30}, alpha:1, hot:1});
      pans[s].items.push(...fresh);
      pans[s].slots = layout(pans[s].items, G.PW);
      state = {L:{x:0, n:s === 'L' ? v : state.L.n}, R:{x:0, n:s === 'R' ? v : state.R.n}};
      labels.push({text:'x = '+v, at:() => {const P = panAt(s); return {x:P.x, y:P.y - 150};}, t0:now, gold:true});
      showEquation('<i>x</i> = '+v, true);
      api.say('The crate held <b>'+plural(v, 'ingot')+'</b>, and the scale is still level. <b><i>x</i> = '+v+'</b>!', 'right');
    });
    later(fast(1.4), () => {
      if (steps && !showing) {startCheck(); return;}
      if (steps) api.say(checkWords()+' It balances!', 'right');
      melt();
    });
  }
  function checkWords() {
    const L = substituted(level.start.L, v), R = substituted(level.start.R, v), total = level.start.L.x * v + level.start.L.n;
    return L+' = '+total+(level.start.R.x ? ' and '+R+' = '+total : ', and the other side is '+total)+'.';
  }
  // Master Smith: put the answer back into the first equation to check it.
  function startCheck() {
    phase = 'check';
    const {L} = level.start, total = L.x * v + L.n, wrong = new Set();
    for (const n of [L.x + v + L.n, total + L.x, total - L.n, L.x * v, total + v, total - 1, total + 2]) if (n > 0 && n !== total && wrong.size < 2) wrong.add(n);
    checks = [total, ...wrong].sort(() => Math.random() - .5);
    renderControls();
    api.say('Master smiths check their work. Put <i>x</i> = '+v+' back into the first equation.');
  }
  function answerCheck(i) {
    const {L} = level.start, total = L.x * v + L.n;
    if (checks[i] === total) {
      phase = 'payoff'; sound.yes(); syncDisabled();
      api.say(checkWords()+' Both sides match, so <i>x</i> = '+v+' is right!', 'right');
      later(fast(.6), melt);
    } else api.miss('Not quite. Put '+v+' in place of each <i>x</i>: '+substituted(L, v)+'.', 'Tip: multiply the crates first, then add or take away the loose ingots.');
  }
  function melt() {
    plaques = false;
    forge = {t0:now};
    const C = crucible();
    let j = 0;
    for (const s of SIDES) for (const it of [...pans[s].items]) {
      const from = where(s, it);
      lift(s, [it]);
      fly(it, from, {x:C.x, y:C.y - 18}, .6, {arc:90, fade:'out', delay:fast(.1 + j++ * .03), heat:1});
    }
    labels.length = 0;
    api.say('Into the crucible! Leo is forging '+PIECES[index].name+'.');
    const T = reduced ? {pour:.1, strike:.2, fly:.3, done:.5} : {pour:1.15, strike:2.05, fly:3.0, done:3.6};
    later(T.pour, () => sound.tone(190, .7, 'sawtooth', .025, 140));
    later(T.strike, () => {pose('forge', .37 / contact);});
    later(T.strike + (reduced ? 0 : .37), () => {const m = mold(); if (!sound.play('shield-block')) strike(); sparks(m.x, m.y - 10, 22); puff(m.x, m.y - 10, 4, '#e9eef54d');});
    later(T.fly, () => sound.whoosh());
    later(T.done, () => {
      forged = true;
      const spot = standSpot(G, index);
      stars(spot.x, spot.y, 10);
      // The new piece's chime is this game's finishing sound, and Leo whoops when his outfit changes.
      const chimed = sound.play('armor-upgrade');
      if (!chimed) sound.spark();
      const next = RANK.after[index] ?? rank, upgrade = next > rank;
      if (upgrade) sound.play('leo-cheer', {delay:.55});
      rank = next; glint = 1; if (upgrade) flash = .7;
      pose(upgrade ? 'equip' : 'cheer', 1.5);
      later(fast(1.4), () => pose('cheer', 1.6));
      win(upgrade, chimed);
    });
  }
  function win(upgrade, chimed) {
    const crown = !api.tries() && moves <= best;
    const piece = PIECES[index].name, outfit = upgrade ? ' Leo’s new look: <b>'+OUTFIT[rank]+'</b>!' : '';
    api.win({
      stat:moves, label:steps ? 'Steps' : 'Moves', crown, delay:reduced ? 700 : 1700, fanfare:!chimed,
      praise:'<i>x</i> = '+v+'! Leo forged '+piece+'.'+outfit,
      note:steps ? 'Every step right, and checked.' : 'The fewest moves, with no mistakes.',
      again:moves > best ? 'It can be done in '+plural(best, 'move')+'. Can you match that with no mistakes?' : 'Can you solve it with no mistakes?'
    });
  }
  const mold = () => ({x:G.anvil.x - 4, y:G.floor - 92 * G.anvil.scale});
  const crucible = () => ({x:G.anvil.x + 12, y:G.floor - (G.tall ? 200 : 205)});

  // ---------- Input ----------
  function use(k) {
    if (blocked() || phase !== 'play') return;
    doMove({tool, k});
  }
  function pickTool(t) {
    if (blocked() || !tools.includes(t)) return;
    tool = t; sound.click(); renderControls();
    host.querySelector('[data-tool="'+t+'"]')?.focus({preventScroll:true});
  }
  function choose(i) {
    if (blocked() || phase !== 'play' || !opts[i]) return;
    const o = opts[i];
    if (o.ok) {doMove(o.move); return;}
    const c = check(state, o.move);
    refuse(o.move, c.ok ? {why:'That step doesn’t get a crate any closer to standing alone.', hint:'Tip: clear the loose ingots or charms first, then split by the number of crates.'} : c);
  }
  function reset() {
    if (blocked() || phase !== 'play' || (!moves && !trail.length)) return;
    state = clone(level.start); moves = 0; trail = [];
    flyers.length = 0; fill(true); sound.whoosh();
    showEquation(eqText(state, true)); renderControls();
    api.say('Back to the start: '+eqText(state, true)+'.');
  }
  host.addEventListener('click', event => {
    const b = event.target.closest('button');
    if (!b || b.disabled) return;
    if (b.dataset.tool) pickTool(b.dataset.tool);
    else if (b.dataset.k) use(Number(b.dataset.k));
    else if (b.dataset.opt) choose(Number(b.dataset.opt));
    else if (b.dataset.check !== undefined) {if (!blocked() && phase === 'check') answerCheck(Number(b.dataset.check));}
    else if (b.hasAttribute('data-reset')) reset();
  }, listen);

  // ---------- Animation ----------
  function flyPos(f) {
    const u = clamp((now - f.t0) / f.dur);
    if (now < f.t0) return null;
    const e = ease(u), to = f.to();
    return {x:lerp(f.from.x, to.x, e), y:lerp(f.from.y, to.y, e) - f.arc * 4 * e * (1 - e), u, e};
  }
  function step(dt) {
    for (const s of SIDES) {
      const P = pans[s];
      P.slots = layout(P.items, G.PW);
      for (const it of P.items) {
        if (it.flying) continue;
        const slot = P.slots.get(it.id), k = reduced ? 1 : Math.min(1, dt * 11);
        const rise = it.ghost ? -34 : 0;
        it.pos.x += (slot.x - it.pos.x) * k; it.pos.y += (slot.y + rise - it.pos.y) * k;
        it.alpha = Math.min(1, it.alpha + dt * 4);
        if (it.hot) it.hot = Math.max(0, it.hot - dt * .9);
      }
    }
    const target = clamp((panWeight('R') - panWeight('L')) * .04, -.26, .26);
    if (reduced) {beam.a += (target - beam.a) * Math.min(1, dt * 10); beam.v = 0;}
    else {
      const acc = -40 * (beam.a - target) - 6.2 * beam.v;
      beam.v += acc * dt; beam.a += beam.v * dt;
      for (const s of SIDES) {const w = sway[s]; w.v += (-22 * w.a - 1.6 * w.v - acc * .012) * dt; w.a = clamp(w.a + w.v * dt, -.22, .22);}
    }
    for (let i = flyers.length - 1; i >= 0; i--) {
      const f = flyers[i];
      if (now >= f.t0 + f.dur) {flyers.splice(i, 1); f.onLand?.();}
    }
    for (let i = props.length - 1; i >= 0; i--) if (now > props[i].t0 + props[i].dur) props.splice(i, 1);
    for (let i = bits.length - 1; i >= 0; i--) {
      const b = bits[i];
      b.life += dt;
      if (b.life > b.max) {bits.splice(i, 1); continue;}
      if (b.vx !== undefined) {b.x += b.vx * dt; b.y += b.vy * dt;}
      if (b.kind === 'spark' || b.kind === 'half') b.vy += 700 * dt;
      if (b.kind === 'ember') b.vx += Math.sin(now * 3 + b.y * .05) * 10 * dt;
      if (b.rot !== undefined) b.rot += b.vr * dt;
    }
    if (!reduced && Math.random() < dt * 5) {
      const F = G.furnace;
      bits.push({kind:'ember', x:F.x + (Math.random() - .5) * F.w * .6, y:G.floor - 60, vx:(Math.random() - .5) * 20, vy:-40 - Math.random() * 50, life:0, max:2 + Math.random() * 1.5, size:1.5 + Math.random() * 2});
    }
    glint = Math.max(0, glint - dt * .8); flash = Math.max(0, flash - dt * .9);
  }
  function drawFire(c) {
    const F = G.furnace, cx = F.x, t = reduced ? 1 : now, painted = painting(path('furnace'));
    const R = painted ? (F.w+60)*.105 : F.w/2-30;
    const top = painted ? F.top-62+(G.floor-F.top+68)*.68 : F.top+30;
    const bottom = painted ? G.floor-(G.floor-F.top+68)*.135 : G.floor-26;
    c.save(); archPath(c, cx, top, R, bottom); c.clip();
    const g = c.createLinearGradient(0, top, 0, bottom);
    g.addColorStop(0, '#120708'); g.addColorStop(.65, '#3a1008'); g.addColorStop(1, '#8a2a0c');
    c.fillStyle = g; c.fillRect(cx - R, top, 2 * R, bottom - top);
    c.globalCompositeOperation = 'lighter';
    if (painted) { c.translate(cx,bottom); c.scale(R/100,(bottom-top)/158); c.translate(-cx,-bottom); }
    for (let i = 0; i < 9; i++) {
      const x = cx + (i-4) * ((painted ? 100 : R)-16) / 4, h = 80 + 40 * Math.sin(t * 3.1 + i * 1.7) + 22 * Math.sin(t * 7.3 + i), lean = Math.sin(t * 2.3 + i) * 10;
      flame(c, x, bottom, 40, h, lean, i % 2 ? 'rgba(255,90,30,.55)' : 'rgba(255,140,40,.5)');
      flame(c, x + 4, bottom, 22, h * .6, lean * .6, 'rgba(255,215,110,.55)');
    }
    for (let i = 0; i < 12; i++) {
      c.fillStyle = 'rgba(255,'+(120 + (i * 37) % 80)+',40,'+(.5 + .3 * Math.sin(t * 4 + i))+')';
      c.beginPath(); c.ellipse(cx - R + 10 + i * (2 * R - 20) / 11, bottom - 4, 16, 7, 0, 0, 7); c.fill();
    }
    c.restore();
    c.save(); c.globalCompositeOperation = 'lighter';
    const flick = reduced ? .5 : .5 + .25 * Math.sin(now * 5.3) + .15 * Math.sin(now * 13.1);
    const glow = c.createRadialGradient(cx, bottom - 60, 20, cx, bottom - 60, 620);
    glow.addColorStop(0, 'rgba(255,120,40,'+(.2 + .06 * flick)+')'); glow.addColorStop(1, 'rgba(255,120,40,0)');
    c.fillStyle = glow; c.fillRect(0, 0, G.VW, G.VH);
    c.restore();
  }
  function flame(c, x, base, w, h, lean, color) {
    c.fillStyle = color; c.beginPath(); c.moveTo(x - w / 2, base);
    c.quadraticCurveTo(x - w / 2, base - h * .55, x + lean, base - h); c.quadraticCurveTo(x + w / 2, base - h * .55, x + w / 2, base); c.fill();
  }
  function displayArmor(c) {
    for (const i of [2, 0, 1, 3, 4]) {
      if (i > index) continue;
      const p = standSpot(G, i), next = i === index && !forged;
      if (next && forge) continue;
      displayPiece(c, i, p.x, p.y, p.size, 0, G.stands.scale, next);
    }
  }
  function drawScale(c) {
    const {pivot, floor} = G, brass = (x0, x1) => {
      const g = c.createLinearGradient(x0, 0, x1, 0);
      g.addColorStop(0, '#7a5016'); g.addColorStop(.45, '#f2c766'); g.addColorStop(1, '#7a5016'); return g;
    };
    if (!stamp(c,'scale-base',pivot.x-83,floor-45,166,50)) {
      c.fillStyle = '#2f2118'; rr(c, pivot.x - 78, floor - 22, 156, 24, 7); c.fill();
      c.fillStyle = brass(pivot.x - 50, pivot.x + 50); rr(c, pivot.x - 50, floor - 42, 100, 22, 7); c.fill();
    }
    if (!stamp(c, 'scale-column', pivot.x-16, pivot.y, 32, floor-36-pivot.y)) {
      c.fillStyle = brass(pivot.x - 13, pivot.x + 13); c.fillRect(pivot.x - 13, pivot.y, 26, floor - 42 - pivot.y);
      c.fillStyle = '#c9973a';
      for (let y = pivot.y + 90; y < floor - 70; y += 95) {rr(c, pivot.x - 18, y, 36, 10, 4); c.fill();}
    }
    // The dial: its needle hangs from the beam, and the middle mark glows green when the scale is level.
    const level = Math.abs(beam.a) < .012;
    c.fillStyle = '#24180f'; c.beginPath(); c.arc(pivot.x, pivot.y + 4, 58, 0, Math.PI); c.closePath(); c.fill();
    c.strokeStyle = '#d9a94a'; c.lineWidth = 3; c.stroke();
    c.lineWidth = 2;
    for (let i = -3; i <= 3; i++) {
      const a = Math.PI / 2 + i * .09;
      c.strokeStyle = i ? '#d9a94a' : level ? '#7cf08a' : '#ff8a6a'; c.lineWidth = i ? 2 : 5;
      c.beginPath(); c.moveTo(pivot.x + Math.cos(a) * 44, pivot.y + 4 + Math.sin(a) * 44); c.lineTo(pivot.x + Math.cos(a) * 54, pivot.y + 4 + Math.sin(a) * 54); c.stroke();
    }
    if (level) {c.save(); c.shadowColor = '#7cf08a'; c.shadowBlur = 14; c.fillStyle = '#7cf08a'; c.beginPath(); c.arc(pivot.x, pivot.y + 58, 4, 0, 7); c.fill(); c.restore();}
    c.strokeStyle = '#ffe9b0'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(pivot.x, pivot.y); c.lineTo(pivot.x - Math.sin(beam.a) * 46, pivot.y + Math.cos(beam.a) * 46); c.stroke();
    // The beam.
    c.save(); c.translate(pivot.x, pivot.y); c.rotate(beam.a);
    if (!stamp(c,'scale-beam',-G.arm-8,-10,2*G.arm+16,20)) {
      const bg2 = c.createLinearGradient(0, -9, 0, 9); bg2.addColorStop(0, '#ffe08a'); bg2.addColorStop(.5, '#d39a32'); bg2.addColorStop(1, '#6e4614');
      c.fillStyle = bg2; rr(c, -G.arm - 12, -8, 2 * G.arm + 24, 16, 8); c.fill();
      c.strokeStyle = '#4a2e0c'; c.lineWidth = 2; c.stroke();
    }
    for (const dir of [-1, 1]) {c.fillStyle = '#f2c766'; c.beginPath(); c.arc(dir * G.arm, 0, 12, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#4a2e0c'; c.beginPath(); c.arc(dir * G.arm, 0, 4, 0, 7); c.fill();}
    c.restore();
    c.fillStyle = '#f2c766'; c.beginPath(); c.arc(pivot.x, pivot.y, 20, 0, 7); c.fill(); c.strokeStyle = '#4a2e0c'; c.lineWidth = 2.5; c.stroke();
    c.fillStyle = '#ff9870'; c.beginPath(); c.arc(pivot.x, pivot.y, 8, 0, 7); c.fill();
    c.fillStyle = '#f2c766'; c.beginPath(); c.moveTo(pivot.x - 12, pivot.y - 18); c.lineTo(pivot.x, pivot.y - 44); c.lineTo(pivot.x + 12, pivot.y - 18); c.fill(); c.stroke();
    stamp(c,'scale-head',pivot.x-23,pivot.y-23,46,46);
    for (const s of SIDES) drawPan(c, s);
  }
  function drawPan(c, s) {
    const P = panAt(s), half = G.PW / 2;
    c.lineWidth = 4; c.strokeStyle = '#3a2810'; c.setLineDash([7, 3]);
    const rim = [[-half + 12, 0], [0, -7], [half - 12, 0]];
    for (const pass of [0, 1]) {
      c.lineWidth = pass ? 2 : 4.5; c.strokeStyle = pass ? '#e0b85e' : '#3a2810';
      for (const [dx, dy] of rim) {c.beginPath(); c.moveTo(P.ex, P.ey); c.lineTo(P.x + dx, P.y + dy); c.stroke();}
    }
    c.setLineDash([]);
    if (!stamp(c, 'pan-back', P.x-half, P.y-11, G.PW, 18)) {
        c.fillStyle = '#5a3c14'; c.beginPath(); c.ellipse(P.x, P.y, half, 10, 0, 0, 7); c.fill();
    }
    const items = pans[s].items.filter(it => !it.flying).sort((a, b) => (a.type === 'charm') - (b.type === 'charm') || b.pos.y - a.pos.y);
    for (const it of items) {
      const x = P.x + it.pos.x, y = P.y + 4 + it.pos.y, alpha = it.alpha * (it.ghost ? .4 : 1);
      if (it.type === 'charm') {
        const bob = reduced ? 0 : Math.sin(now * 2.2 + it.id) * 4;
        c.strokeStyle = '#e9dcff88'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y + bob + 12); c.lineTo(P.x + it.pos.x * .8, P.y - 4); c.stroke();
        drawCharm(c, x, y + bob, now, alpha);
      } else if (it.type === 'crate') {c.save(); c.globalAlpha *= alpha; drawCrate(c, x, y, phase === 'payoff' ? .8 + .2 * Math.sin(now * 8) : 0); c.restore();}
      else drawIngot(c, x, y, it.hot || 0, alpha);
    }
    if (!stamp(c,'pan-front',P.x-half,P.y+2,G.PW,25)) {
      const bowl = c.createLinearGradient(0, P.y, 0, P.y + 26);
      bowl.addColorStop(0, '#f6cf6e'); bowl.addColorStop(1, '#8a5a18');
      c.fillStyle = bowl; c.beginPath(); c.moveTo(P.x - half, P.y); c.quadraticCurveTo(P.x, P.y + 48, P.x + half, P.y); c.ellipse(P.x, P.y, half, 10, 0, 0, Math.PI); c.fill();
      c.strokeStyle = '#ffe9b0'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(P.x, P.y, half, 10, 0, 0, Math.PI); c.stroke();
    }
    if (plaques) {
      const text = sideText(state[s]), y = P.y + 44;
      c.font = 'italic 800 30px "Barlow Condensed", "Arial Narrow", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      const w = Math.max(64, c.measureText(text).width + 30);
      c.fillStyle = '#1d1414e6'; rr(c, P.x - w / 2, y - 18, w, 36, 9); c.fill();
      c.strokeStyle = '#c9973a'; c.lineWidth = 2; c.stroke();
      c.fillStyle = '#fff1d6'; c.fillText(text, P.x, y + 1);
    }
  }
  function drawFlyers(c) {
    for (const f of flyers) {
      const p = flyPos(f);
      if (!p) continue;
      const alpha = f.fade === 'out' ? 1 - ramp(p.u, .65, 1) : 1;
      c.save(); c.translate(p.x, p.y); c.rotate(f.spin * p.e);
      drawItem(c, f.it.type, 0, 0, now, alpha, f.heat ? ramp(p.u, .2, .8) : 0);
      c.restore();
    }
  }
  function drawForge(c) {
    const M = mold(), t = forge ? now - forge.t0 : -1, R = reduced;
    const fillLevel = forge ? (R ? 1 : ramp(t, 1.25, 1.95)) : 0;
    const heat = forge ? (R ? 1 - ramp(t, .15, .3) : 1 - ramp(t, 2.05, 2.95)) : 0;
    const flight = forge ? (R ? ramp(t, .3, .45) : ramp(t, 3.0, 3.6)) : 0;
    // The mold sits on the anvil, its cavity the shape of the next piece.
    c.save(); c.translate(M.x, M.y - 12);
    c.fillStyle = '#4a3a34'; rr(c, -50, 2, 100, 12, 4); c.fill();
    c.scale(1, .42);
    c.fillStyle = '#6b564c'; rr(c, -50, -46, 100, 92, 12); c.fill();
    c.strokeStyle = '#2a1e1a'; c.lineWidth = 3; c.stroke();
    stamp(c, 'mold', -50, -46, 100, 92);
    c.save(); c.scale(60, 60); PIECES[index].draw(c); c.restore();
    c.fillStyle = '#21161a'; c.fill();
    if (fillLevel > 0 && flight === 0) {
      c.save(); c.beginPath(); c.rect(-40, 30 - 60 * fillLevel, 80, 60 * fillLevel + 2); c.clip();
      drawPiece(c, index, 0, 0, 60, heat);
      c.restore();
    }
    c.restore();
    if (!forge) return;
    // The crucible: it fills with ingots, glows, tips and pours.
    const C = crucible(), show = R ? 0 : ramp(t, 0, .25) * (1 - ramp(t, 2.0, 2.3));
    if (show > 0) {
      const tilt = ease(ramp(t, 1.0, 1.3)) * (1 - ramp(t, 1.9, 2.2)) * 1.15, glow = ramp(t, .5, .95);
      c.save(); c.globalAlpha = show; c.translate(C.x, C.y); c.rotate(-tilt);
      c.fillStyle = '#2a2e38'; c.beginPath(); c.moveTo(-26, -22); c.lineTo(26, -22); c.lineTo(19, 20); c.lineTo(-19, 20); c.closePath(); c.fill();
      c.strokeStyle = '#626a7a'; c.lineWidth = 3; c.stroke();
      stamp(c, 'crucible', -34, -35, 68, 58);
      if (glow) {c.fillStyle = 'rgba(255,'+Math.round(lerp(90, 190, glow))+',40,'+glow+')'; c.beginPath(); c.ellipse(0, -20, 23, 6, 0, 0, 7); c.fill();}
      if (!painting(path('crucible'))) {
        c.strokeStyle = '#8a92a2'; c.lineWidth = 3; c.beginPath(); c.arc(0, -24, 30, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
      }
      c.restore();
      if (t > 1.2 && t < 1.95) {
        const lip = {x:C.x - Math.cos(tilt) * 26 - Math.sin(tilt) * 22 * -1, y:C.y + Math.sin(tilt) * 26 - Math.cos(tilt) * 22};
        c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = '#ff9a3c'; c.lineWidth = 7; c.lineCap = 'round';
        c.shadowColor = '#ff7a1a'; c.shadowBlur = 16;
        c.beginPath(); c.moveTo(lip.x, lip.y);
        c.quadraticCurveTo(lip.x - 8 + Math.sin(now * 30) * 2, (lip.y + M.y) / 2, M.x, M.y - 14); c.stroke();
        c.restore();
      }
    }
    if (t > 2.05 && t < 3.0 && !R && Math.random() < .18) puff(M.x + (Math.random() - .5) * 50, M.y - 20, 1, '#e9eef54d');
    if (flight > 0 && !forged) {
      const to = standSpot(G, index), e = ease(flight);
      const x = lerp(M.x, to.x, e), y = lerp(M.y - 12, to.y, e) - 100 * 4 * e * (1 - e);
      c.save(); c.translate(x, y); c.scale(1, lerp(.42, 1, ramp(flight, 0, .32)));
      displayPiece(c, index, 0, 0, lerp(60, to.size, e), heat, G.stands.scale * e);
      c.restore();
    }
  }
  function drawLeo(c) {
    const k = (now - leo.t0) / leo.dur, active = leo.move !== 'idle' && k < 1;
    const options = {face:1, weapon:smithHammer, rank, move:active ? leo.move : 'idle', k:active ? k : 0, time:now, quiet:reduced, glint, flash, tint:'#ffd36a'};
    if (drawHero(c, G.leo.x, G.floor + 4, G.leo.h, options)) return;
    // A simple stand-in until the paintings load.
    c.save(); c.translate(G.leo.x, G.floor);
    c.fillStyle = '#c98a3a'; rr(c, -30, -150, 60, 110, 20); c.fill();
    c.fillStyle = '#e0a85a'; c.beginPath(); c.arc(0, -180, 38, 0, 7); c.fill();
    c.translate(29, -91); c.rotate(.9); smithHammer(c);
    c.restore();
  }
  function drawBellows(c) {
    const u = (now - bellows.t0) / .55, sq = u >= 0 && u < 1 ? Math.sin(Math.PI * u) : 0;
    c.save(); c.translate(G.bellows.x, G.floor - 30);
    const leather = painting(path('bellows'));
    if (leather) {
      // Keep the nozzle on the pipe. Only the leather and its wooden handle compress.
      const h = 60 - 27 * sq, w = leather.width, H = leather.height;
      c.drawImage(leather, 0, 0, w*.56, H, -90, -42, 84, 60);
      c.drawImage(leather, w*.56, 0, w*.44, H, -6, 18-h, 66, h);
      if (sq > .05 && !reduced) {
        c.globalAlpha = sq * .7;
        c.strokeStyle = '#fff2c6'; c.lineWidth = 2;
        for (const a of [-1,0,1]) {
          c.beginPath(); c.moveTo(-88, -28);
          c.quadraticCurveTo(-100, -28 + a*4, -100 - 26*sq, -28 + a*10); c.stroke();
        }
      }
      c.restore(); return;
    }
    c.fillStyle = '#a8843e'; c.beginPath(); c.moveTo(-52, -6); c.lineTo(-90, -3); c.lineTo(-90, 3); c.lineTo(-52, 6); c.closePath(); c.fill();
    c.fillStyle = '#6a4526'; rr(c, -56, 8, 116, 13, 6); c.fill();
    const h = 40 - 26 * sq;
    c.fillStyle = '#8a3b2a'; c.beginPath(); c.moveTo(-54, 8); c.lineTo(52, 8); c.lineTo(56, 8 - h); c.lineTo(-50, 8 - h * .3); c.closePath(); c.fill();
    c.strokeStyle = '#5a2216'; c.lineWidth = 2;
    for (let i = 1; i < 4; i++) {c.beginPath(); c.moveTo(-50 + i * 26, 8); c.lineTo(-50 + i * 27, 8 - h * (.3 + .7 * i / 4)); c.stroke();}
    c.save(); c.translate(-52, 8 - h * .3); c.rotate(-Math.atan2(h * .7, 108));
    c.fillStyle = '#7a5434'; rr(c, 0, -11, 112, 12, 6); c.fill(); rr(c, 104, -15, 34, 9, 4); c.fill();
    c.restore(); c.restore();
  }
  function drawBits(c) {
    for (const b of bits) {
      const u = b.life / b.max;
      c.save();
      if (b.kind === 'spark') {
        c.globalCompositeOperation = 'lighter'; c.strokeStyle = b.color; c.globalAlpha = 1 - u; c.lineWidth = 2.5;
        c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(b.x - b.vx * .03, b.y - b.vy * .03); c.stroke();
      } else if (b.kind === 'ember') {
        c.globalCompositeOperation = 'lighter'; c.fillStyle = '#ffb04a'; c.globalAlpha = (1 - u) * .8;
        c.beginPath(); c.arc(b.x, b.y, b.size, 0, 7); c.fill();
      } else if (b.kind === 'puff') {
        c.fillStyle = b.color; c.globalAlpha = (1 - u) * .45; c.beginPath(); c.arc(b.x, b.y, b.size * (1 + u * 1.6), 0, 7); c.fill();
      } else if (b.kind === 'ring') {
        c.strokeStyle = b.color; c.globalAlpha = 1 - u; c.lineWidth = 5 * (1 - u) + 1;
        c.beginPath(); c.ellipse(b.x, b.y, b.size * (.4 + u), b.size * (.4 + u) * .45, 0, 0, 7); c.stroke();
      } else if (b.kind === 'star') {
        c.fillStyle = '#ffe58a'; c.globalAlpha = 1 - u; c.translate(b.x, b.y); c.rotate(u * 4);
        c.beginPath(); for (let i = 0; i < 8; i++) {const r = i % 2 ? b.size * .4 : b.size; c.lineTo(Math.cos(i * Math.PI / 4) * r, Math.sin(i * Math.PI / 4) * r);} c.fill();
      } else if (b.kind === 'slash') {
        c.globalCompositeOperation = 'lighter'; c.strokeStyle = '#ffe08a'; c.globalAlpha = Math.sin(Math.PI * u); c.lineWidth = 4;
        c.beginPath(); c.moveTo(b.x - 6, b.y - b.size / 2); c.lineTo(b.x + 6, b.y + b.size / 2); c.stroke();
      } else if (b.kind === 'half') {
        c.globalAlpha = 1 - ramp(u, .6, 1); c.translate(b.x, b.y); c.rotate(b.rot);
        c.beginPath(); c.rect(b.dir < 0 ? -CRATE.w / 2 : 0, -CRATE.h / 2, CRATE.w / 2, CRATE.h); c.clip();
        drawCrate(c, 0, CRATE.h / 2);
      }
      c.restore();
    }
  }
  function drawLabels(c) {
    for (const l of labels) {
      const p = l.at(), u = clamp((now - l.t0) / .4), size = 64 * (reduced ? 1 : .6 + .4 * ease(u));
      c.save(); c.font = 'italic 900 '+size+'px "Barlow Condensed", "Arial Narrow", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.shadowColor = '#ff9a3c'; c.shadowBlur = 24; c.lineWidth = 7; c.strokeStyle = '#3a1a08'; c.strokeText(l.text, p.x, p.y);
      c.fillStyle = '#ffd36a'; c.fillText(l.text, p.x, p.y);
      c.restore();
    }
  }
  function draw() {
    const c = ctx;
    c.setTransform(dpr * G.s, 0, 0, dpr * G.s, 0, 0);
    if (bg) c.drawImage(bg, 0, 0, G.VW, G.VH);
    drawFire(c);
    displayArmor(c);
    drawScale(c);
    drawForge(c);
    drawLeo(c);
    drawBellows(c);
    drawFlyers(c);
    for (const p of props) if (now >= p.t0) p.draw(c, clamp((now - p.t0) / p.dur));
    drawBits(c);
    drawLabels(c);
  }
  function tick(ms) {
    if (dead) return;
    const start = meter && performance.now();
    now = ms / 1000;
    const dt = last ? Math.min(.05, now - last) : 0;
    last = now;
    queue.sort((a, b) => a.at - b.at);
    while (queue.length && queue[0].at <= now) queue.shift().fn();
    step(dt); draw();
    meter?.(ms, start);
    frame = requestAnimationFrame(tick);
  }
  let fitted = 0;
  function fit() {
    const w = sceneBox.clientWidth;
    if (!w || (w === fitted && bg)) return;
    fitted = w;
    const g = geometry(w);
    dpr = Math.min(2, window.devicePixelRatio || 1);
    const h = Math.round(w * g.VH / g.VW);
    canvas.style.height = h+'px';
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    const changed = g.tall !== G.tall || !bg;
    G = g;
    bg = document.createElement('canvas'); bg.width = canvas.width; bg.height = canvas.height;
    const b = bg.getContext('2d'); b.setTransform(dpr * G.s, 0, 0, dpr * G.s, 0, 0); paintBackground(b, G, room);
    if (changed) for (const s of SIDES) for (const it of pans[s].items) {const slot = layout(pans[s].items, G.PW).get(it.id); if (slot) it.pos = {...slot};}
    draw();
  }

  // ---------- Start ----------
  const observer = new ResizeObserver(fit);
  observer.observe(sceneBox);
  fit();
  fill(true);
  showEquation(eqText(state, true));
  renderControls();
  loadHero().catch(() => {});
  Promise.all([loadPainting('forge/wall.jpg'), ...forgePieces.map(k => loadPainting(path(k)))]).then(([wall]) => {
    if (dead) return;
    room = wall; fitted = 0; fit();
  });
  document.fonts?.load('italic 900 40px "Barlow Condensed"').catch(() => {});
  frame = requestAnimationFrame(tick);

  const guide = steps ? 'Keys: 1, 2 or 3 picks a step.'
    : 'Keys: '+tools.map(t => Object.keys(KEYS).find(k => KEYS[k] === t).toUpperCase()+' '+NAME[t].toLowerCase()).join(' · ')+', then a number (0 is 10). R starts over.';
  return {
    guide,
    shown:steps ? 'Watch the forge master choose each step. (No crown for this one.)' : 'Watch the forge master: the fewest moves from here. (No crown for this one.)',
    show() {
      showing = true; syncDisabled();
      const go = () => {
        if (dead) return;
        if (busy) {later(.2, go); return;}
        if (phase === 'check') {answerCheck(checks.indexOf(level.start.L.x * v + level.start.L.n)); return;}
        if (phase !== 'play') return;
        const path = solve(state, tools);
        if (path?.length) doMove(path[0], () => later(.45, go));
      };
      go();
    },
    key(event) {
      if (blocked()) return false;
      const k = event.key.toLowerCase();
      if (phase === 'check') {if ('123'.includes(k) && k.length === 1 && checks[Number(k) - 1] !== undefined) {answerCheck(Number(k) - 1); return true;} return false;}
      if (phase !== 'play') return false;
      if (steps) {if (k.length === 1 && '123'.includes(k)) {choose(Number(k) - 1); return true;} return false;}
      if (KEYS[k] && tools.includes(KEYS[k])) {pickTool(KEYS[k]); return true;}
      if (k === 'r') {reset(); return true;}
      if (/^[0-9]$/.test(k)) {
        const n = k === '0' ? 10 : Number(k), [a, b] = RANGE[tool];
        if (n >= a && n <= b) {use(n); return true;}
      }
      return false;
    },
    lock(on) {locked = on; syncDisabled();},
    destroy() {dead = true; cancelAnimationFrame(frame); observer.disconnect(); events.abort();}
  };
}

const mini = (c, inner) => '<b class="qs-mini" style="--c:'+c+'">'+inner+'</b>';
export const GAME = {
  id:'equation-forge', title:'Equation Forge', accent:'#ff9870', hudImage:'assets/leo-champion.jpg', levelWord:'Crate',
  markIcon:svg(ICON.anvil), intro:{title:'The Royal Forge'}, winTitle:'Crate opened!',
  chapterDone:'Leo’s armor set is complete!',
  chapters:CHAPTERS.map((ch, ci) => ({...ch, make:r => ch.make(r).map((l, i) => ({...l, chapter:ci, index:i}))})),
  rules(ch) {
    const lines = [
      [mini('#ff9870', svg(ICON.crate)), 'The scale is an equation. Each crate hides the same number of iron ingots: that number is <i>x</i>.'],
      [mini('#59b0ff', svg(ICON.scale)), 'Every tool works on <b>both</b> pans at once, so the scale stays level. Get one crate standing alone to find <i>x</i>.']
    ];
    if (ch === 1) lines.push([mini('#ffd044', svg(ICON.hammer)), 'The hammer splits each pan into equal piles and keeps one. Every pile has to come out even.']);
    if (ch === 2) lines.push([mini('#ffd044', svg(ICON.hook)), 'The hook lifts the same number of crates off each pan, so all the crates end up on one side.']);
    if (ch === 3) lines.push([mini('#b08cff', svg(ICON.charm)), 'Lifting charms are worth −1. The bellows blow ingots onto both pans, and each ingot that lands on a charm cancels it.']);
    if (ch === 4) lines.push([mini('#b08cff', svg(ICON.anvil)), 'Pick each step as algebra and the scale acts it out. Then check your answer in the first equation.']);
    return lines;
  },
  crownRule:'Open the crate in the fewest moves, with no mistakes, to earn a crown and 10 XP.',
  mount:mountForge
};
export function launchQuest(container, quest, callbacks) {return launchShell(container, quest, callbacks, GAME);}
