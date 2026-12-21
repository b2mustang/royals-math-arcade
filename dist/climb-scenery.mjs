// The names correspond to P3 in docs/art-brief/art-manifest.json.
import {loadPainting, painting} from './painted-art.mjs';

const folders = [
  '1-training-tower', '2-sunset-spires', '3-dragon-keep', '4-crystal-mines',
  '5-mossy-temple', '6-frozen-crypt', '7-sunken-library', '8-clockwork-tower'
];
const extras = {
  4: {vines:'vines'},
  5: {coffin:'coffin', icicles:'icicles', ice:'ice-floor'},
  6: {closed:'book-closed', open:'book-open', stack:'book-stack'},
  7: {big:'gear-big', small:'gear-small'}
};

const folder = castle => 'climb/castles/' + folders[castle] + '/';
export const castleThumbnail = castle => folder(castle) + 'thumb.jpg';

export function sceneryFiles(castle) {
  const base = folder(castle);
  const files = {backdrop:base + 'backdrop.jpg'};
  const pieces = {floor:'floor', wall:'wall', pillar:'pillar', lamp:'lamp', banner:'banner', ...extras[castle]};
  for (const [key, name] of Object.entries(pieces)) files[key] = base + name + '.png';
  return files;
}

// A new map can use cached art synchronously. Group the remaining decodes so the expensive
// isometric map is redrawn only once, even when the player opens a castle for the first time.
export function prepareScenery(castle) {
  const {backdrop, ...files} = sceneryFiles(castle);
  const art = {}, missing = [];
  for (const [key, path] of Object.entries(files)) {
    const img = painting(path);
    if (img) art[key] = img;
    else missing.push(loadPainting(path).then(image => [key, image]));
  }
  return {backdrop, art, pending:missing.length ? Promise.all(missing) : null};
}

// Keep the contact point at the foot of the post. Sprites have a small transparent margin.
export function drawPost(c, art, x, y, h, P, torch, fog = 0) {
  const image = torch ? art.lamp : art.pillar;
  if (!image) return false;
  const height = torch ? h + P * .31 : h;
  const width = torch ? P * .36 : P * .37;
  c.save();
  c.globalAlpha *= 1 - fog * .88;
  c.drawImage(image, x - width / 2, y - height * .955, width, height);
  c.restore();
  return true;
}

// Colored light uses a single soft sprite per tower. Only intensity and radius change per frame.
export function lampGlow(lay) {
  const img = document.createElement('canvas');
  img.width = img.height = 128;
  const c = img.getContext('2d');
  const tint = lay.lamps ? '#62ffef' : lay.frost ? '#99dbff' : '#ffc260';
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, '#fff7d0bb');
  g.addColorStop(.13, tint + '80');
  g.addColorStop(.4, tint + '38');
  g.addColorStop(1, tint + '00');
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
  return img;
}

export function drawCog(c, img, x, y, radius, turn) {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  const r = radius / .94;
  c.drawImage(img, -r, -r, r * 2, r * 2);
  c.restore();
}

// Both halves hinge at the central binding. Their outer edges rise together, then
// flatten as the book glides. The two source rectangles share a pixel at the fold.
export function drawFlyingBook(c, img, x, y, span, flap, roll) {
  const half = img.naturalWidth / 2;
  c.save();
  c.translate(x, y);
  c.rotate(roll);
  for (const side of [-1, 1]) {
    c.save();
    c.transform(1, -side * flap * .29, 0, 1, 0, 0);
    const left = side < 0;
    c.drawImage(img, left ? 0 : half - 1, 0, half + 1, img.naturalHeight,
      left ? -span : -.5, -span, span + .5, span * 2);
    c.restore();
  }
  c.restore();
}
