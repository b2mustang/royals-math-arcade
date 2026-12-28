// Paints everyone who has a skeleton. Each piece of a character is a picture on a net of small cells, and every point of the
// net follows the bones it belongs to (the *-skin.mjs files, made in Blender). The graphics card draws the whole character
// in one go. Where that is not available, the same cells are drawn one by one on the game's own canvas.
const SHADE = [20, 15, 44];

// ---------- The graphics card, shared by all of them ----------
let card;   // undefined: not tried yet. null: not to be had.
const VERTEX = `#version 300 es
in vec2 at; in vec4 look; uniform vec3 X, Y; out vec2 uv; flat out vec2 kind;
void main() {gl_Position = vec4(dot(X, vec3(at, 1.)), dot(Y, vec3(at, 1.)), 0., 1.); uv = look.xy; kind = look.zw;}`;
const FRAGMENT = `#version 300 es
precision highp float; in vec2 uv; flat in vec2 kind; uniform sampler2D first, second, face; uniform vec3 shade; uniform vec4 flash; out vec4 color;
void main() {
  vec4 a = texture(first, uv, -.5), b = texture(second, uv, -.5), c = texture(face, uv, -.5); color = kind.x < .5 ? a : kind.x < 1.5 ? b : c;
  color.rgb = mix(color.rgb, shade * color.a, kind.y); color.rgb = mix(color.rgb, flash.rgb * color.a, flash.a);
}`;
function start() {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 64;
  const gl = canvas.getContext('webgl2', {alpha:true, premultipliedAlpha:true, antialias:false, depth:false, stencil:false}); if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, text] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(program, s);}
  gl.bindAttribLocation(program, 0, 'at'); gl.bindAttribLocation(program, 1, 'look'); gl.linkProgram(program); if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program); const u = Object.fromEntries(['X', 'Y', 'first', 'second', 'face', 'shade', 'flash'].map(n => [n, gl.getUniformLocation(program, n)]));
  gl.uniform1i(u.first, 0); gl.uniform1i(u.second, 1); gl.uniform1i(u.face, 2); gl.uniform3fv(u.shade, SHADE.map(n => n / 255));
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.SCISSOR_TEST); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const made = {gl, canvas, u, pictures:new Map(), nets:new Map(), faces:new Map()};
  // If the card is taken away, everyone is drawn cell by cell until it comes back.
  canvas.addEventListener('webglcontextlost', e => {e.preventDefault(); if (card === made) card = null;}); canvas.addEventListener('webglcontextrestored', () => {if (!card) card = undefined;});
  return made;
}
function picture(g, unit, image, kept = g.pictures, name = image, fresh = false) {
  const {gl} = g; gl.activeTexture(gl.TEXTURE0 + unit); let t = kept.get(name); const old = t;
  if (!t) {
    kept.set(name, t = gl.createTexture()); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL, 3);
  } else gl.bindTexture(gl.TEXTURE_2D, t);
  if (!old || fresh) {gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, typeof image === 'function' ? image() : image); gl.generateMipmap(gl.TEXTURE_2D);}
}
// A face is drawn on a small canvas of its own and laid on the head. `key` names a face, so the same one is drawn only once.
function showFace(g, face, p) {
  let f = g.faces.get(face);
  if (!f) {const canvas = document.createElement('canvas'); canvas.width = face.w * face.small; canvas.height = face.h * face.small; g.faces.set(face, f = {canvas, pen:canvas.getContext('2d', {willReadFrequently:true}), made:new Map()});}
  const key = face.key ? face.key(p) : 0, {pen, canvas} = f;
  if (f.made.size > 40 && !f.made.has(key)) {for (const t of f.made.values()) g.gl.deleteTexture(t); f.made.clear();}
  picture(g, 2, () => {pen.setTransform(1, 0, 0, 1, 0, 0); pen.clearRect(0, 0, canvas.width, canvas.height); pen.scale(face.k * face.small, face.k * face.small); pen.translate(-face.x, -face.y); face.draw(pen, p); return canvas;}, f.made, key, !face.key);
}
function load(g, n) {
  const {gl} = g, old = g.nets.get(n); if (old) {gl.bindVertexArray(old.shape); gl.bindBuffer(gl.ARRAY_BUFFER, old.points); return;}
  const shape = gl.createVertexArray(), points = gl.createBuffer(); gl.bindVertexArray(shape);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, n.look, gl.STATIC_DRAW); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, n.index, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, points); gl.bufferData(gl.ARRAY_BUFFER, n.now.byteLength, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  g.nets.set(n, {shape, points});
}
// Draw the layers side by side on a canvas of their own, then lay them on the game one after another, pixel for pixel.
function byCard(g, c, p, n, face, layers, images, flash) {
  const {gl, u} = g, m = c.getTransform(), {now} = n; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let i = 0; i < now.length; i += 2) {const x = m.a * now[i] + m.c * now[i + 1] + m.e, y = m.b * now[i] + m.d * now[i + 1] + m.f; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;}
  x0 = Math.max(0, Math.floor(x0) - 2); y0 = Math.max(0, Math.floor(y0) - 2); x1 = Math.min(c.canvas.width, Math.ceil(x1) + 2); y1 = Math.min(c.canvas.height, Math.ceil(y1) + 2);
  const W = x1 - x0, H = y1 - y0; if (!(W > 0 && H > 0)) {for (const l of layers) l.then?.(); return true;}
  const k = Math.min(1, 1600 / Math.max(W, H)), w = Math.ceil(W * k), h = Math.ceil(H * k), room = w * layers.length, {canvas} = g;
  if (canvas.width < room || canvas.height < h) {canvas.width = Math.max(canvas.width, Math.ceil(room / 128) * 128); canvas.height = Math.max(canvas.height, Math.ceil(h / 128) * 128);}
  picture(g, 0, images[0]); picture(g, 1, images[1] || images[0]); if (face) showFace(g, face, p); load(g, n); gl.bufferSubData(gl.ARRAY_BUFFER, 0, now);
  gl.uniform3f(u.X, 2 * m.a * k / w, 2 * m.c * k / w, 2 * (m.e - x0) * k / w - 1); gl.uniform3f(u.Y, -2 * m.b * k / h, -2 * m.d * k / h, 1 - 2 * (m.f - y0) * k / h); gl.uniform4fv(u.flash, flash);
  layers.forEach((l, i) => {gl.viewport(i * w, canvas.height - h, w, h); gl.scissor(i * w, canvas.height - h, w, h); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawElements(gl.TRIANGLES, l.end - l.start, gl.UNSIGNED_SHORT, l.start * 2);});
  if (gl.isContextLost()) return false;
  layers.forEach((l, i) => {c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(canvas, i * w, 0, w, h, x0, y0, W, H); c.restore(); l.then?.();});
  return true;
}

// ---------- Cell by cell ----------
// Copies of a sheet in shade or in one flat color, made once and kept: the far side of a body, and the flash of a blow.
const copies = new WeakMap();
function copy(img, color, strength) {
  if (!strength || typeof document === 'undefined') return img;
  let made = copies.get(img); if (!made) copies.set(img, made = {});
  const key = color + strength.toFixed(1 + (strength < .5)); if (made[key]) return made[key];
  const v = document.createElement('canvas'); v.width = img.naturalWidth || img.width; v.height = img.naturalHeight || img.height; const g = v.getContext('2d');
  g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = strength; g.fillStyle = color; g.fillRect(0, 0, v.width, v.height);
  return made[key] = v;
}
function byCells(c, p, n, face, M, layers, images, flash) {
  const {now, look, index, parts} = n, tint = 'rgb(' + flash.slice(0, 3).map(v => Math.round(v * 255)) + ')', strong = Math.round(flash[3] * 10) / 10;
  for (const l of layers) {
    for (const part of parts) {
      if (part.start < l.start || part.start >= l.end) continue;
      if (part.unit === 2) {c.save(); face.place(c, M); face.draw(c, p); c.restore(); continue;}
      const [w, h] = part.size, sheet = copy(copy(images[part.unit], 'rgb(' + SHADE + ')', part.tint), tint, strong), one = part.end - part.start === 6;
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

// ---------- One character ----------
let plain = false;
export const usePlain = on => {plain = on;};   // for checking the second way of drawing
// wear(look) lists the pieces to show, from back to front. fine: how many steps the numbers in a piece take for one unit.
// where(pic, look) says where a picture lies: {unit (0 or 1: which sheet, 2: the face), x, y, k (its scale there), size (of the sheet)}.
// face: {x, y, w, h, k, small, draw(c, p), place(c, M), key(p)}, the part of the painting that the face covers and how it is drawn.
export function character({wear, where, fine = 20, face = null}) {
  const nets = new Map();
  function net(look) {
    let n = nets.get(look); if (n) return n;
    const pieces = wear(look), count = pieces.reduce((n, p) => n + p.v.length / 4, 0);
    const rest = new Float32Array(count * 2), at4 = new Float32Array(count * 4), first = new Uint32Array(count + 1), bone = [], share = [], index = [], parts = []; let at = 0;
    for (const p of pieces) {
      const {unit, x, y, k, size} = where(p.pic, look), from = at, start = index.length;
      for (let i = 0, j = 0; i < p.v.length; i += 4, at++) {
        rest[at * 2] = p.v[i + 2] / fine; rest[at * 2 + 1] = p.v[i + 3] / fine; at4.set([(x + p.v[i] * k) / size[0], (y + p.v[i + 1] * k) / size[1], unit, p.tint], at * 4);
        const n = p.w[j++]; first[at] = bone.length; for (let q = 0; q < n; q++) {bone.push(p.w[j++]); share.push(p.w[j++] / 255);}
      }
      for (let i = 0; i < p.f.length; i += 4) {const [a, b, c, d] = p.f.slice(i, i + 4).map(n => n + from); index.push(a, b, c, a, c, d);}
      parts.push({name:p.name, pic:p.pic, tint:p.tint, unit, size, start, end:index.length});
    }
    first[at] = bone.length;
    nets.set(look, n = {count, rest, look:at4, first, bone:Uint8Array.from(bone), share:Float32Array.from(share), index:Uint16Array.from(index), parts, now:new Float32Array(count * 2)}); return n;
  }
  // Bend the net: every point goes where its bones take it, each by its share.
  function bend(look, M) {
    const n = net(look), {rest, first, bone, share, now} = n;
    for (let i = 0; i < n.count; i++) {
      const x = rest[i * 2], y = rest[i * 2 + 1]; let u = 0, v = 0;
      for (let j = first[i]; j < first[i + 1]; j++) {const m = M[bone[j]], s = share[j]; u += s * (m[0] * x + m[2] * y + m[4]); v += s * (m[1] * x + m[3] * y + m[5]);}
      now[i * 2] = u; now[i * 2 + 1] = v;
    }
    return n;
  }
  // Paint the whole character. `stops` are things the game draws between the pieces: [{before: a piece, draw}], from back to
  // front. Set replace to skip the named piece after drawing its substitute. images: one or two sheets. flash: [red, green, blue, strength], each 0 to 1.
  function paint(c, look, p, M, images, stops = [], flash = [0, 0, 0, 0]) {
    const n = bend(look, M), layers = []; let from = 0;
    for (const s of stops) {
      const part = n.parts.find(q => q.name === s.before);
      const start = part?.start ?? n.index.length;
      layers.push({start:from, end:start, then:s.draw});
      from = s.replace && part ? part.end : start;
    }
    layers.push({start:from, end:n.index.length});
    if (!plain && c.getTransform && c.canvas) {if (card === undefined) card = start(); if (card && byCard(card, c, p, n, face, layers, images, flash)) return true;}
    return byCells(c, p, n, face, M, layers, images, flash);
  }
  return {bend, paint};
}
