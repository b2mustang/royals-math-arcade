// The Sleeping City: Leo, Tally and Dot wake a golden city that has slept under the sand for a thousand years,
// played inside the quest shell. Each district is its own game about one kind of math, chosen from a map: the Scarab
// Falls are missing numbers, Lantern Lanes are factors, multiples and primes, the Gear Tower is ratios, and Toymaker's
// Row is patterns and rules. The Great Heart mixes all four, with the most of whatever this player missed most.
import {loadPainting} from './painted-art.mjs';
import {svg, launchShell} from './quest-shell.mjs';
import {CHANNELS} from './falls-engine.mjs';
import {mountFalls} from './falls-game.mjs';
import {LANES} from './lanes-engine.mjs';
import {mountLanes} from './lanes-game.mjs';
import {LANDINGS} from './gears-engine.mjs';
import {mountGears} from './gears-game.mjs';
import {SHELVES} from './toys-engine.mjs';
import {mountToys} from './toys-game.mjs';
import {planBeats} from './heart-engine.mjs';
import {mountHeart} from './heart-game.mjs';
import {createLog} from './isles-log.mjs';
import {mountMap} from './city-map.mjs';

export const {readLog, counting} = createLog('kh-royals-sleeping-city-misses-v1', 4);
const ICON = {
  moon:'<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/><path d="M15 4h4l-4 5h4"/>',
  gap:'<rect x="4" y="5" width="16" height="14" rx="3" stroke-dasharray="4 3"/>',
  spray:'<path d="M4 20c1-7 5-12 14-15M4 20h7M14 9l5-5M17 12l4-1M12 5l1-3"/>',
  scarab:'<ellipse cx="12" cy="13" rx="5.5" ry="7"/><path d="M12 6v14M6.5 11 3 9M6.5 15 3 17M17.5 11 21 9M17.5 15l3.5 2M9 5.5 7.5 3M15 5.5 16.5 3"/>',
  lamp:'<path d="M9 3h6M12 3v3M7 9l1.5-3h7L17 9v9H7zM6 21h12"/><path d="M12 15.5c-1.5-1-1.5-2.5 0-4.5 1.5 2 1.5 3.5 0 4.5z"/>',
  sleep:'<path d="M4 5h7l-7 8h7M14 12h6l-6 7h6"/>',
  sign:'<path d="M4 5h16v9H4zM12 14v7"/>',
  gear:'<circle cx="12" cy="12" r="5.5"/><path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4M5.3 5.3l2.8 2.8M15.9 15.9l2.8 2.8M18.7 5.3l-2.8 2.8M8.1 15.9l-2.8 2.8"/>',
  lift:'<path d="M6 21V8h12v13zM12 8V3M9 13l3-3 3 3M12 10v7"/>',
  turn:'<path d="M19 12a7 7 0 1 1-2.5-5.4M17 2.5v4.5h-4.5"/>',
  toy:'<rect x="6" y="10" width="12" height="10" rx="3"/><circle cx="12" cy="6" r="3.5"/><path d="M18 14h3M3 14h3"/>',
  spring:'<path d="M7 3h10L7 7.5h10L7 12h10L7 16.5h10L7 21"/>',
  next:'<path d="M3 17c2-9 7-9 9 0 2-9 7-9 9 0M18 14.5l3 2.5 1-3.5"/>',
  heart:'<path d="M12 20.5C3 14 3 5.5 8 5.5c2.3 0 4 2.5 4 2.5s1.7-2.5 4-2.5c5 0 5 8.5-4 15z"/>',
  mix:'<circle cx="8" cy="8" r="4.5"/><circle cx="16" cy="8" r="4.5"/><circle cx="8" cy="16" r="4.5"/><circle cx="16" cy="16" r="4.5"/>'
};
const mini = (color, name) => '<b class="qs-mini" style="--c:'+color+'">'+svg(ICON[name])+'</b>', rule = (marks, text) => [marks.join(''), text];
// District `i` counts its misses for the Great Heart.
const on = (i, mount) => (host, level, api) => mount(host, level, counting(api, i));
const DISTRICTS = [
  {name:'The Scarab Falls', skill:'Missing numbers', grades:'4–7', levelWord:'Channel', winTitle:'The water’s running!',
    blurb:'Wind-up scarabs are marching down the old fountain. Let the right number through, and wash the rest away!',
    chapterDone:'The falls are running, and the teal winding key is yours.',
    crownRule:'Finish all five waves with no wrong sprays to earn a crown and 10 XP.',
    make:rng => CHANNELS.map((channel, index) => ({name:channel.name, intro:channel.intro, channel, index, rng, mount:on(0, mountFalls)})),
    rules:[
      rule([mini('#ffd044', 'gap')], 'The machine is missing a number, like <b>7 × ▢ = 56</b>. Work out what fits.'),
      rule([mini('#7fd8ff', 'spray')], 'Tap a scarab with the <b>wrong</b> number to spray it back up the falls.'),
      rule([mini('#7ff5e6', 'scarab')], 'Leave the right one alone! When the others are gone, it marches in.')]},
  {name:'Lantern Lanes', skill:'Factors, multiples & primes', grades:'4–7', levelWord:'Lane', winTitle:'The lane is lit!',
    blurb:'It’s dark in the old quarter, and the sentries are sleepwalking. Light the lamps that fit the rule.',
    chapterDone:'The lanes are glowing, and the gold winding key is yours.',
    crownRule:'Light all five lamps with no wrong ones to earn a crown and 10 XP. Bumps don’t count.',
    make:rng => LANES.map((quarter, index) => ({name:quarter.name, intro:quarter.intro, quarter, index, rng, mount:on(1, mountLanes)})),
    rules:[
      rule([mini('#ffcf8a', 'sign')], 'The sign gives a rule, like <b>multiples of 6</b>. Five of the nine lamps fit it.'),
      rule([mini('#ffd044', 'lamp')], 'Tap a lamp and Leo walks over and lights it.'),
      rule([mini('#cbbcff', 'sleep')], 'Bump into a sentry and you’ll be walked back to the gate. In Calm, they only step when you do.')]},
  {name:'The Gear Tower', skill:'Ratios', grades:'5–7', levelWord:'Floor', winTitle:'Going up!',
    blurb:'Dot wants to ring the tower bells. Pick the gears that take the lift to just the right floor.',
    chapterDone:'The bells are ringing, and the ruby winding key is yours.',
    crownRule:'Stop at the right floor on all five rides to earn a crown and 10 XP.',
    make:rng => LANDINGS.map((landing, index) => ({name:landing.name, intro:landing.intro, landing, index, rng, mount:on(2, mountGears)})),
    rules:[
      rule([mini('#ffd044', 'gear')], 'Gears pass on their teeth. If <b>24 teeth</b> go round <b>3 times</b>, 72 teeth go by.'),
      rule([mini('#ff9aa6', 'turn')], 'So an <b>8-tooth</b> gear next to it turns 72 ÷ 8 = <b>9 times</b>.'),
      rule([mini('#7ff5e6', 'lift')], 'The lift climbs one floor for each turn of its red gear. Stop at the glowing floor!')]},
  {name:'Toymaker’s Row', skill:'Patterns & rules', grades:'4–7', levelWord:'Shelf', levelWords:'Shelves', winTitle:'Wind them up!',
    blurb:'The toymaker nodded off in the middle of a job. Find each pattern and build the missing toy.',
    chapterDone:'The toys are dancing, and the violet winding key is yours.',
    crownRule:'Build all five toys without one springing apart to earn a crown and 10 XP.',
    make:rng => SHELVES.map((shelf, index) => ({name:shelf.name, intro:shelf.intro, shelf, index, rng, mount:on(3, mountToys)})),
    rules:[
      rule([mini('#c9a8ff', 'next')], 'See how each toy changes into the next. Heads, colors and numbers all follow a rule.'),
      rule([mini('#ffd044', 'toy')], 'Choose the parts for the missing toy, then wind it up.'),
      rule([mini('#ff9fb0', 'spring')], 'If a part is wrong, the toy springs apart and the shelf shows you the pattern.')]},
  {name:'The Great Heart', skill:'All four districts together', grades:'4–7', levelWord:'Beat', winTitle:'It’s beating!',
    blurb:'All four keys are in place. Start the Great Heart, and find out why the city really disappeared.',
    chapterDone:'The golden city is home, right where it belongs.',
    crownRule:'Finish a beat with no misses to earn a crown and 10 XP.',
    make:rng => planBeats(readLog()).map((beat, index) => ({name:beat.name, intro:beat.intro, beat, index, rng, mount:mountHeart})),
    rules:[
      rule([mini('#ff9a7a', 'heart')], 'Every right answer sends a pulse into the Heart. Three pulses make one beat!'),
      rule([mini('#8fd8ff', 'mix')], 'Each beat comes from one of the districts: scarabs, lamps, gears or toys.'),
      rule([mini('#c9a8ff', 'sleep')], 'The last beat is the kind you’ve missed most. Then watch what wakes up…')]}
];
export const GAME = {
  id:'sleeping-city', title:'The Sleeping <span>City</span>', accent:'#f2c879', hudImage:'assets/leo-champion.jpg', placeWord:'District',
  markIcon:svg(ICON.moon), map:{mount:mountMap},
  option:{key:'kh-royals-sleeping-city-speed-v1', label:'Speed', start:'calm', values:[
    {id:'calm', name:'Calm', note:'Everything waits'}, {id:'brisk', name:'Brisk', note:'Things keep moving'}, {id:'storm', name:'Sandstorm', note:'Quick, the sand!'}]},
  chapters:DISTRICTS,
  rules:n => DISTRICTS[n].rules,
  mount:(host, level, api) => level.mount(host, level, api)
};
export function launchQuest(container, quest, callbacks) {
  for (const file of ["city/skyline-asleep","city/skyline-awake"]) loadPainting(file + '.png');
  return launchShell(container, quest, callbacks, GAME);
}
