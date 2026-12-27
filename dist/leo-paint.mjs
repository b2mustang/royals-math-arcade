// Paints Leo. Every piece of him is a picture on a net of small cells, and each point of the net follows the bones it
// belongs to (leo-skin.mjs, made in Blender). The graphics card draws all of him in one go. Where that is not available,
// the same cells are drawn one by one on the game's own canvas.
import {PIECES, SHEETS, LION} from './leo-skin.mjs';
import {ID} from './skeleton.mjs';
import {drawFace} from './leo-face.mjs';
const SHADE = [20, 15, 44], FACE = {w:480, h:540, x:540, y:90, k:1.5, small:.5};   // the part of his painting his face covers

// ---------- One net for each outfit, made the first time he wears it ----------
const nets = [];
function net(rank) {
  if (nets[rank]) return nets[rank];
  const pieces = PIECES.filter(p => p.on >> rank & 1), count = pieces.reduce((n, p) => n + p.v.length / 4, 0), sheet = SHEETS[rank];
  const rest = new Float32Array(count * 2), look = new Float32Array(count * 4), first = new Uint32Array(count + 1), bone = [], share = [], index = [], parts = []; let at = 0;
  for (const p of pieces) {
    const face = p.pic === 'expression', head = p.pic === 'head', [ox, oy, k] = face ? [0, 0, 1] : head ? LION.head : sheet[p.pic], [W, H] = face ? [FACE.w, FACE.h] : head ? LION.size : sheet.size, from = at, start = index.length;
    for (let i = 0, j = 0; i < p.v.length; i += 4, at++) {
      rest[at * 2] = p.v[i + 2] / 20; rest[at * 2 + 1] = p.v[i + 3] / 20; look.set([(ox + p.v[i] * k) / W, (oy + p.v[i + 1] * k) / H, face ? 2 : head ? 1 : 0, p.tint], at * 4);
      const n = p.w[j++]; first[at] = bone.length; for (let q = 0; q < n; q++) {bone.push(p.w[j++]); share.push(p.w[j++] / 255);}
    }
    for (let i = 0; i < p.f.length; i += 4) {const [a, b, c, d] = p.f.slice(i, i + 4).map(n => n + from); index.push(a, b, c, a, c, d);}
    parts.push({name:p.name, pic:p.pic, tint:p.tint, start, end:index.length});
  }
  first[at] = bone.length;
  return nets[rank] = {count, rest, look, first, bone:Uint8Array.from(bone), share:Float32Array.from(share), index:Uint16Array.from(index), parts, now:new Float32Array(count * 2), size:sheet.size};
}
// Bend the net: every point goes where its bones take it, each by its share.
export function bend(rank, M) {
  const n = net(rank), {rest, first, bone, share, now} = n;
  for (let i = 0; i < n.count; i++) {
    const x = rest[i * 2], y = rest[i * 2 + 1]; let u = 0, v = 0;
    for (let j = first[i]; j < first[i + 1]; j++) {const m = M[bone[j]], s = share[j]; u += s * (m[0] * x + m[2] * y + m[4]); v += s * (m[1] * x + m[3] * y + m[5]);}
    now[i * 2] = u; now[i * 2 + 1] = v;
  }
  return n;
}

// ---------- The graphics card ----------
let card;   // undefined: not tried yet. null: not to be had.
const VERTEX = `#version 300 es
in vec2 at; in vec4 look; uniform vec3 X, Y; out vec2 uv; flat out vec2 kind;
void main() {gl_Position = vec4(dot(X, vec3(at, 1.)), dot(Y, vec3(at, 1.)), 0., 1.); uv = look.xy; kind = look.zw;}`;
const FRAGMENT = `#version 300 es
precision highp float; in vec2 uv; flat in vec2 kind; uniform sampler2D suit, lion, face; uniform vec3 shade; uniform vec4 flash; out vec4 color;
void main() {
  vec4 a = texture(suit, uv, -.5), b = texture(lion, uv, -.5), c = texture(face, uv, -.5); color = kind.x < .5 ? a : kind.x < 1.5 ? b : c;
  color.rgb = mix(color.rgb, shade * color.a, kind.y); color.rgb = mix(color.rgb, flash.rgb * color.a, flash.a);
}`;
function start() {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 64;
  const gl = canvas.getContext('webgl2', {alpha:true, premultipliedAlpha:true, antialias:false, depth:false, stencil:false}); if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, text] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(program, s);}
  gl.bindAttribLocation(program, 0, 'at'); gl.bindAttribLocation(program, 1, 'look'); gl.linkProgram(program); if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program); const u = Object.fromEntries(['X', 'Y', 'suit', 'lion', 'face', 'shade', 'flash'].map(n => [n, gl.getUniformLocation(program, n)]));
  gl.uniform1i(u.suit, 0); gl.uniform1i(u.lion, 1); gl.uniform1i(u.face, 2); gl.uniform3fv(u.shade, SHADE.map(n => n / 255));
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.SCISSOR_TEST); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const small = document.createElement('canvas'); small.width = FACE.w * FACE.small; small.height = FACE.h * FACE.small;
  const made = {gl, canvas, u, small, pen:small.getContext('2d', {willReadFrequently:true}), pictures:new Map(), nets:[]};
  // If the card is taken away, he is drawn cell by cell until it comes back.
  canvas.addEventListener('webglcontextlost', e => {e.preventDefault(); if (card === made) card = null;}); canvas.addEventListener('webglcontextrestored', () => {if (!card) card = undefined;});
  return made;
}
function picture(g, unit, image) {
  const {gl} = g; gl.activeTexture(gl.TEXTURE0 + unit); let t = g.pictures.get(image); const old = t, live = image === g.small;
  if (!t) {
    g.pictures.set(image, t = gl.createTexture()); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL, 3);
  } else gl.bindTexture(gl.TEXTURE_2D, t);
  if (!old || live) {gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image); gl.generateMipmap(gl.TEXTURE_2D);}
}
function load(g, rank, n) {
  const {gl} = g, old = g.nets[rank]; if (old) {gl.bindVertexArray(old.shape); gl.bindBuffer(gl.ARRAY_BUFFER, old.points); return;}
  const shape = gl.createVertexArray(), points = gl.createBuffer(); gl.bindVertexArray(shape);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, n.look, gl.STATIC_DRAW); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, n.index, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, points); gl.bufferData(gl.ARRAY_BUFFER, n.now.byteLength, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  g.nets[rank] = {shape, points};
}
// Draw the layers side by side on a canvas of their own, then lay them on the game one after another, pixel for pixel.
function byCard(g, c, p, n, layers, images, flash) {
  const {gl, u} = g, m = c.getTransform(), {now} = n; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let i = 0; i < now.length; i += 2) {const x = m.a * now[i] + m.c * now[i + 1] + m.e, y = m.b * now[i] + m.d * now[i + 1] + m.f; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;}
  x0 = Math.max(0, Math.floor(x0) - 2); y0 = Math.max(0, Math.floor(y0) - 2); x1 = Math.min(c.canvas.width, Math.ceil(x1) + 2); y1 = Math.min(c.canvas.height, Math.ceil(y1) + 2);
  const W = x1 - x0, H = y1 - y0; if (!(W > 0 && H > 0)) {for (const l of layers) l.then?.(); return true;}
  const k = Math.min(1, 1600 / Math.max(W, H)), w = Math.ceil(W * k), h = Math.ceil(H * k), room = w * layers.length, {canvas} = g;
  if (canvas.width < room || canvas.height < h) {canvas.width = Math.max(canvas.width, Math.ceil(room / 128) * 128); canvas.height = Math.max(canvas.height, Math.ceil(h / 128) * 128);}
  g.pen.setTransform(1, 0, 0, 1, 0, 0); g.pen.clearRect(0, 0, g.small.width, g.small.height); g.pen.scale(FACE.k * FACE.small, FACE.k * FACE.small); g.pen.translate(-FACE.x, -FACE.y); drawFace(g.pen, p);
  picture(g, 0, images[0]); picture(g, 1, images[1]); picture(g, 2, g.small); load(g, p.rank, n); gl.bufferSubData(gl.ARRAY_BUFFER, 0, now);
  gl.uniform3f(u.X, 2 * m.a * k / w, 2 * m.c * k / w, 2 * (m.e - x0) * k / w - 1); gl.uniform3f(u.Y, -2 * m.b * k / h, -2 * m.d * k / h, 1 - 2 * (m.f - y0) * k / h); gl.uniform4fv(u.flash, flash);
  layers.forEach((l, i) => {gl.viewport(i * w, canvas.height - h, w, h); gl.scissor(i * w, canvas.height - h, w, h); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawElements(gl.TRIANGLES, l.end - l.start, gl.UNSIGNED_SHORT, l.start * 2);});
  if (gl.isContextLost()) return false;
  layers.forEach((l, i) => {c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(canvas, i * w, 0, w, h, x0, y0, W, H); c.restore(); l.then?.();});
  return true;
}

// ---------- Cell by cell ----------
// Copies of a sheet in shade or in one flat color, made once and kept: his far side, and the flash of a blow.
const copies = new WeakMap();
function copy(img, color, strength) {
  if (!strength || typeof document === 'undefined') return img;
  let made = copies.get(img); if (!made) copies.set(img, made = {});
  const key = color + strength.toFixed(1 + (strength < .5)); if (made[key]) return made[key];
  const v = document.createElement('canvas'); v.width = img.naturalWidth; v.height = img.naturalHeight; const g = v.getContext('2d');
  g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = strength; g.fillStyle = color; g.fillRect(0, 0, v.width, v.height);
  return made[key] = v;
}
function byCells(c, p, n, M, layers, images, flash) {
  const {now, look, index, parts} = n, [W, H] = n.size, tint = 'rgb(' + flash.slice(0, 3).map(v => Math.round(v * 255)) + ')', strong = Math.round(flash[3] * 10) / 10;
  for (const l of layers) {
    for (const part of parts) {
      if (part.start < l.start || part.start >= l.end) continue;
      if (part.pic === 'expression') {c.save(); c.transform(...M[ID.face]); c.translate(6, -160); c.scale(.165, .165); c.translate(-694, -432); drawFace(c, p); c.restore(); continue;}
      const head = part.pic === 'head', [w, h] = head ? LION.size : [W, H], sheet = copy(copy(images[head ? 1 : 0], 'rgb(' + SHADE + ')', part.tint), tint, strong), one = part.end - part.start === 6;
      for (let i = part.start; i < part.end; i += 6) {
        // The four corners: top left, bottom left, bottom right, top right.
        const q = [index[i], index[i + 1], index[i + 2], index[i + 5]], X = q.map(j => now[j * 2]), Y = q.map(j => now[j * 2 + 1]), x = look[q[0] * 4] * w, y = look[q[0] * 4 + 1] * h, dx = look[q[2] * 4] * w - x, dy = look[q[2] * 4 + 1] * h - y;
        const a = (X[3] - X[0] + X[2] - X[1]) / 2 / dx, b = (Y[3] - Y[0] + Y[2] - Y[1]) / 2 / dx, u = (X[1] - X[0] + X[2] - X[3]) / 2 / dy, v = (Y[1] - Y[0] + Y[2] - Y[3]) / 2 / dy, mx = (X[0] + X[1] + X[2] + X[3]) / 4, my = (Y[0] + Y[1] + Y[2] + Y[3]) / 4;
        // Neighbors overlap a little, so no gaps show between them.
        const o = one ? 0 : .8, l0 = Math.max(0, x - o), t0 = Math.max(0, y - o), r0 = Math.min(w, x + dx + o), b0 = Math.min(h, y + dy + o);
        c.save(); c.transform(a, b, u, v, mx - a * (x + dx / 2) - u * (y + dy / 2), my - b * (x + dx / 2) - v * (y + dy / 2)); c.drawImage(sheet, l0, t0, r0 - l0, b0 - t0, l0, t0, r0 - l0, b0 - t0); c.restore();
      }
    }
    l.then?.();
  }
  return true;
}

// Paint the whole lion. `stops` are things the game draws between his pieces: [{before: a piece, draw}], from back to front.
// images: his outfit's sheet and the sheet with his head. flash: [red, green, blue, strength], each 0 to 1.
export let plain = false;
export const usePlain = on => {plain = on;};   // for checking the second way of drawing
export function paint(c, p, M, images, stops = [], flash = [0, 0, 0, 0]) {
  const n = bend(p.rank, M), layers = []; let from = 0;
  for (const s of stops) {const part = n.parts.find(q => q.name === s.before) || {start:n.index.length}; layers.push({start:from, end:part.start, then:s.draw}); from = part.start;}
  layers.push({start:from, end:n.index.length});
  if (!plain && c.getTransform && c.canvas) {if (card === undefined) card = start(); if (card && byCard(card, c, p, n, layers, images, flash)) return true;}
  return byCells(c, p, n, M, layers, images, flash);
}
