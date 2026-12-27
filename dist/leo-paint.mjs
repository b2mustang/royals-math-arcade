// Paints Leo: his pieces and where they lie on his sheets (leo-skin.mjs, made in Blender), for net-paint.mjs to bend and draw.
import {PIECES, SHEETS, LION} from './leo-skin.mjs';
import {ID} from './skeleton.mjs';
import {drawFace} from './leo-face.mjs';
import {character} from './net-paint.mjs';
const FACE = {w:480, h:540, x:540, y:90, k:1.5, small:.5, draw:drawFace,   // the part of his painting his face covers
  place:(c, M) => {c.transform(...M[ID.face]); c.translate(6, -160); c.scale(.165, .165); c.translate(-694, -432);}};
const leo = character({face:FACE, wear:rank => PIECES.filter(p => p.on >> rank & 1), where:(pic, rank) => {
  if (pic === 'expression') return {unit:2, x:0, y:0, k:1, size:[FACE.w, FACE.h]};
  const head = pic === 'head', sheet = SHEETS[rank], [x, y, k] = head ? LION.head : sheet[pic]; return {unit:head ? 1 : 0, x, y, k, size:head ? LION.size : sheet.size};
}});
export {usePlain} from './net-paint.mjs';
export const bend = leo.bend;
// images: his outfit's sheet and the sheet with his head.
export const paint = (c, p, M, images, stops, flash) => leo.paint(c, p.rank, p, M, images, stops, flash);
