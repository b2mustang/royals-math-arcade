// What the places in the Great Goose Chase share: the size of the scene, the clue each one gives up, getting caught in
// the rain.
import {clamp, lerp, glow, clue, CLUES, acorns, drawRain} from './goose-art.mjs';
import {ease, out} from './isles-kit.mjs';

export const CLUE_KINDS = ['blanket', 'corn', 'straw', 'lantern'];
export const sceneSize = (wide, tall) => (W, big) => {const H = big ? Math.round(clamp(W * wide[0], wide[1], wide[2])) : Math.round(clamp(innerHeight * tall[0], tall[1], tall[2])), k = big ? clamp(W / 900, .74, 1.08) : .78; return {H, k, s:k};};
export const rain = st => (c, u) => drawRain(c, {W:st.W, H:st.H, k:st.k, t:st.now, quiet:st.reduced}, u);

// The clue a place gives up when its last level is done: it floats out and lands beside Leo.
export function prizeClue(st, sound, kind) {
  let at = null;
  return {
    rise(from, to, done) {
      sound.whoosh(); st.run(st.reduced ? .8 : 1.8, u => {at = {x:lerp(from.x, to.x, ease(u)), y:lerp(from.y, to.y, ease(u)) - Math.sin(Math.PI * u) * 80 * st.k, q:lerp(8, 78, out(u)) * st.k, a:(1 - u) * 5};}, () => {sound.play('treasure', {volume:.7}); st.cheer = 1; st.pose('cheer', 1.4); st.sparkle(to.x, to.y, 26, {speed:190, colors:[CLUES[kind].color, '#fff'], q:7}); done();}, .4);
    },
    draw(c) {if (!at) return; glow(c, at.x, at.y, at.q * 1.5, '#ffe9a8', .85); clue(c, kind, at.x, at.y, at.q, at.a); if (at.a < .01) acorns(c, at.x + at.q * .82, at.y + at.q * .5, at.q * .22);}
  };
}
// The rain arrives: everyone gets wet, the clouds pull back, and the question stays.
export function soak(st, api, tip, after, words = 'Splash! The rain caught you. Shake it off and try again.') {
  st.slip(); st.wet = 1; st.shake = st.reduced ? 0 : .6; st.pose('hurt', .9); api.sound.whoosh(); st.drops(st.W * .3, st.H * .55, 22, '#bfe3ff', {wide:st.W * .7 / st.k, up:200}); api.miss(words, tip);
  const from = st.front; st.run(1.1, u => {st.front = lerp(from, st.limit * .15, ease(u));}, () => {st.calm(st.limit, st.front); after();}, .2);
}
export const plain = html => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
