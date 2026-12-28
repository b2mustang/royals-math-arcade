// The Cloud Isles: Leo's airship voyage to the floating islands, played inside the quest shell. Each isle is its own
// game about one kind of math, chosen from a map: Windrider Pass is negative numbers, the Potion Locks are fractions,
// decimals and percents, Serpent Bay is estimating, and the Rune Vault is the order of operations. The Storm Dragon
// mixes all four, with the most of whatever this player missed most.
import {loadPainting} from './painted-art.mjs';
import {svg, launchShell} from './quest-shell.mjs';
import {FLIGHTS} from './wind-engine.mjs';
import {mountWind} from './wind-game.mjs';
import {CANALS} from './potion-engine.mjs';
import {mountLocks} from './potion-game.mjs';
import {COVES} from './serpent-engine.mjs';
import {mountBay} from './serpent-game.mjs';
import {CHAMBERS} from './rune-engine.mjs';
import {mountVault} from './rune-game.mjs';
import {planWalls} from './dragon-engine.mjs';
import {mountDragon} from './dragon-game.mjs';
import {readLog, counting} from './isles-log.mjs';
import {mountMap} from './isles-map.mjs';

const ICON = {
  ship:'<path d="M3.5 9C5 4.5 17 3 20.5 8.5 17.5 13.5 6 13.5 3.5 9zM7 12.2l1 4.3M17 12.2l-1 4.3M5.5 16.5h13L16.5 21h-9z"/>',
  up:'<path d="M12 20V5M6 11l6-6 6 6"/>',
  down:'<path d="M12 4v15M6 13l6 6 6-6"/>',
  ring:'<ellipse cx="12" cy="12" rx="6" ry="9"/>',
  line:'<path d="M3 8h18"/><path d="M6 13v7M12 11v9M18 13v7"/>',
  flask:'<path d="M9.5 3h5M10.5 3v6L5 18a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5.5-9V3"/><path d="M8 15h8"/>',
  aim:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3"/>',
  about:'<path d="M4 9c3-3.5 5.5-3.5 8 0s5 3.5 8 0M4 16c3-3.5 5.5-3.5 8 0s5 3.5 8 0"/>',
  serpent:'<path d="M4 20c0-5 5-4 5-9S4 6 7 3.5s8-.5 11 2.5c-2 2-5 2-7 1.5M13 20c0-3 5-3 5 0"/>',
  stone:'<path d="M8 4h8l4 4v8l-4 4H8l-4-4V8z"/><path d="M12 8.5v7M8.5 12h7"/>',
  team:'<circle cx="6" cy="8" r="3"/><circle cx="18" cy="8" r="3"/><circle cx="12" cy="15.5" r="3.5"/>',
  door:'<path d="M5 21V10a7 7 0 0 1 14 0v11zM12 3v18"/>',
  lamp:'<path d="M9 3h6M12 3v3M7 9l1.5-3h7L17 9v9H7zM6 21h12"/><path d="M12 15.5c-1.5-1-1.5-2.5 0-4.5 1.5 2 1.5 3.5 0 4.5z"/>',
  undo:'<path d="M5 9h9a5 5 0 0 1 0 10H8"/><path d="M9 4 4 9l5 5"/>',
  cut:'<circle cx="6" cy="7" r="2.6"/><circle cx="6" cy="17" r="2.6"/><path d="M8.2 8.6 20 17M8.2 15.4 20 7"/>'
};
const mini = (color, inner) => '<b class="qs-mini" style="--c:'+color+'">'+inner+'</b>';

const rule = (marks, text) => [marks.join(''), text];
// Isle `i` counts its misses for the dragon.
const on = (i, mount) => (host, level, api) => mount(host, level, counting(api, i));
const ISLES = [
  {name:'Windrider Pass', skill:'Negative numbers', grades:'4–7', levelWord:'Flight', winTitle:'Safe landing!',
    blurb:'Fly the royal airship through the rings of Windrider Pass to bring back the golden flame.',
    chapterDone:'The golden flame of Windrider Pass is on its way to the Beacon.',
    crownRule:'Fly all five rings with no bounces to earn a crown and 10 XP.',
    make:rng => FLIGHTS.map((flight, index) => ({name:flight.name, intro:flight.intro, flight, index, rng, mount:on(0, mountWind)})),
    rules:[
      rule([mini('#ffd044', svg(ICON.ring))], 'Your height is a number, and the cloud tops are 0. Reach the ring’s number to fly through it.'),
      rule([mini('#ffc94a', svg(ICON.up)), mini('#7cc8ff', svg(ICON.down))], 'A <b>+6</b> gust lifts the ship 6. A <b>−8</b> gust drops it 8, even below zero.'),
      rule([mini('#c9a8ff', svg(ICON.cut))], 'Later, cut storm stones and balloons loose. Lose a <b>−4</b> stone and the ship rises 4!')]},
  {name:'The Potion Locks', skill:'Fractions, decimals & percents', grades:'4–7', levelWord:'Canal', winTitle:'Gates open!',
    blurb:'The ship floats up a stair of canal locks. Pour glowing potions to reach the green flame at the top.',
    chapterDone:'The green flame of the Potion Locks is on its way to the Beacon.',
    crownRule:'Fill all five locks without a spill to earn a crown and 10 XP.',
    make:rng => CANALS.map((canal, index) => ({name:canal.name, intro:canal.intro, canal, index, rng, mount:on(1, mountLocks)})),
    rules:[
      rule([mini('#ff8fc4', svg(ICON.flask))], 'A flask raises the water by exactly the amount on its label, like <b>1/2</b>, <b>0.25</b> or <b>10%</b>.'),
      rule([mini('#ffd044', svg(ICON.line))], 'Fill the lock exactly to the gold line. Go over, and Dot gets soaked!'),
      rule([mini('#9fe0ff', svg(ICON.undo))], 'Not sure? Tap a poured flask to take it back. That’s free.')]},
  {name:'Serpent Bay', skill:'Estimating', grades:'4–7', levelWord:'Cove', winTitle:'Happy serpents!',
    blurb:'The sea serpents guard the blue flame, and they’re hungry. Leo has a catapult full of pumpkins.',
    chapterDone:'The blue flame of Serpent Bay is on its way to the Beacon.',
    crownRule:'Feed four of the five serpents to earn a crown and 10 XP.',
    make:rng => COVES.map((cove, index) => ({name:cove.name, intro:cove.intro, cove, index, rng, mount:on(2, mountBay)})),
    rules:[
      rule([mini('#ffd044', svg(ICON.about))], 'No need to be exact! <b>4.9 × 6</b> is close to 5 × 6, so it’s about 30.'),
      rule([mini('#ff8a5c', svg(ICON.aim))], 'Drag along the shore to aim, then let go. Only a few numbers are marked.'),
      rule([mini('#6fe3c4', svg(ICON.serpent))], 'A serpent hides at the real answer. Land close and it eats the pumpkin!')]},
  {name:'The Rune Vault', skill:'Order of operations', grades:'5–7', levelWord:'Chamber', winTitle:'The door opens!',
    blurb:'A temple of puzzle rooms guards the violet flame. Only three heroes working together can open its doors.',
    chapterDone:'The violet flame of the Rune Vault is on its way to the Beacon.',
    crownRule:'Finish within the step goal to earn a crown and 10 XP. A wrong try costs five steps.',
    make:rng => CHAMBERS.map((chamber, index) => ({name:chamber.name, intro:chamber.intro, chamber, index, rng, mount:on(3, mountVault)})),
    rules:[
      rule([mini('#ffd044', svg(ICON.team))], 'Leo is heavy and strong, Dot fits through low gaps, and Tally flies over pits. Tap a hero, then tap where to go.'),
      rule([mini('#c9a8ff', svg(ICON.stone))], 'Fetch number and sign stones, then set them in the door’s frame.'),
      rule([mini('#7fd0ff', svg(ICON.door))], 'The door works in order: brackets, then <b>×</b> and <b>÷</b>, then <b>+</b> and <b>−</b>. So 3 + 4 × 2 is 11!')]},
  {name:'The Storm Dragon', skill:'All four isles together', grades:'4–7', levelWord:'Wall', winTitle:'The wall is down!',
    blurb:'Four flames burn in the lantern. Break through the storm’s five walls and find out what’s hiding inside.',
    chapterDone:'The Beacon of Kingdom Heights burns again, and a young dragon is home.',
    crownRule:'Break a wall with no misses to earn a crown and 10 XP.',
    make:rng => planWalls(readLog()).map((wall, index) => ({name:wall.name, intro:wall.intro, wall, index, rng, mount:mountDragon})),
    rules:[
      rule([mini('#ffd044', svg(ICON.lamp))], 'Every right answer sends a beam of light into the wall. Three beams break it!'),
      rule([mini('#8fd8ff', svg(ICON.about)), mini('#c9a8ff', svg(ICON.stone))], 'Each wall is a short round from one of the isles: gusts, flasks, estimates or rune stones.'),
      rule([mini('#ff9fb0', svg(ICON.serpent))], 'The last wall is the kind you’ve missed most. Practice makes it fall!')]}
];

export const GAME = {
  id:'cloud-isles', title:'The Cloud <span>Isles</span>', accent:'#8fd8ff', hudImage:'assets/leo-champion.jpg', placeWord:'Isle',
  markIcon:svg(ICON.ship), map:{mount:mountMap},
  option:{key:'kh-royals-cloud-isles-speed-v1', label:'Speed', start:'calm', values:[
    {id:'calm', name:'Calm', note:'Take your time'}, {id:'brisk', name:'Brisk', note:'A storm follows'}, {id:'storm', name:'Storm', note:'It’s right behind you!'}]},
  chapters:ISLES,
  rules:n => ISLES[n].rules,
  mount:(host, level, api) => level.mount(host, level, api)
};
export function launchQuest(container, quest, callbacks) {
  loadPainting('isles/airship.png');
  return launchShell(container, quest, callbacks, GAME);
}
