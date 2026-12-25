// The winding key each district gives up when its last level is done: it rises out of the machine, spinning, and lands
// beside Leo. prizeKey(st, sound, color) returns {rise(from, to, done, tick), draw(c)}.
import {KEYS, lerp, glow, windingKey} from './city-art.mjs';
import {ease, out} from './isles-kit.mjs';

export function prizeKey(st, sound, color) {
  let at = null;
  return {
    rise(from, to, done, tick) {
      sound.whoosh();
      st.run(st.reduced ? .8 : 1.7, u => {at = {x:lerp(from.x, to.x, ease(u)), y:lerp(from.y, to.y, ease(u)) - Math.sin(Math.PI * u) * 90 * st.k, q:lerp(4, 25, out(u)) * st.k, a:(1 - u) * 6}; tick?.(u);}, () => {
        sound.play('key-turn'); sound.play('treasure', {volume:.7}); st.cheer = 1; st.pose('cheer', 1.3); st.sparkle(to.x, to.y, 26, {speed:190, colors:[KEYS[color][1], '#fff'], q:7}); done();
      }, .4);
    },
    draw(c) {if (at) {glow(c, at.x, at.y, at.q * 3, KEYS[color][1], .8); windingKey(c, at.x, at.y, at.q, color, at.a);}}
  };
}
