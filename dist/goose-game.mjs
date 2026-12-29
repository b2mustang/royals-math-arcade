// The Great Goose Chase: Marigold, who runs the Harvest Fair, has gone missing on the morning before it, and Leo,
// Tally and Dot are after Fennel the fox. Played inside the quest shell. Each place on the map is its own game about one
// kind of math: the Balloon Fair is place value, the Sum Mill is true equations, the Beanstalk is comparing and
// rounding, and Tick-Tock River is telling time. The chase mixes all four, with the most of what this player misses.
import {loadPainting} from './painted-art.mjs';
import {svg, launchShell} from './quest-shell.mjs';
import {STALLS} from './fair-engine.mjs';
import {mountFair} from './fair-game.mjs';
import {GRINDS} from './mill-engine.mjs';
import {mountMill} from './mill-game.mjs';
import {VINES} from './stalk-engine.mjs';
import {mountStalk} from './stalk-game.mjs';
import {BENDS} from './river-engine.mjs';
import {mountRiver} from './river-game.mjs';
import {planDashes} from './chase-engine.mjs';
import {mountChase} from './chase-game.mjs';
import {createLog} from './isles-log.mjs';
import {replayNarration} from './narration.mjs';
import {mountMap} from './goose-map.mjs';

export const {readLog, counting} = createLog('kh-royals-goose-chase-misses-v1', 4);
const ICON = {
  paw:'<path d="M12 12c-3 0-5.5 2.8-5.5 5.2 0 1.7 1.3 2.3 2.6 2.3 1.2 0 1.8-.6 2.9-.6s1.7.6 2.9.6c1.3 0 2.6-.6 2.6-2.3C17.5 14.8 15 12 12 12z"/><ellipse cx="5" cy="10.5" rx="1.7" ry="2.3"/><ellipse cx="9.3" cy="6.5" rx="1.7" ry="2.5"/><ellipse cx="14.7" cy="6.5" rx="1.7" ry="2.5"/><ellipse cx="19" cy="10.5" rx="1.7" ry="2.3"/>',
  balloon:'<path d="M12 14.5c-3.5 0-5.5-3-5.5-6.2A5.5 5.5 0 0 1 12 2.8a5.5 5.5 0 0 1 5.5 5.5c0 3.2-2 6.2-5.5 6.2zM12 14.5V18M8.5 18h7l-1 3.5h-5z"/>',
  apples:'<path d="M12 8c-3-2.5-7-.5-7 4 0 4.5 3 8.5 5.5 8.5.6 0 1-.4 1.5-.4s.9.4 1.5.4C16 20.5 19 16.5 19 12c0-4.5-4-6.5-7-4zM12 8c0-2.5 1-4 3-5"/>',
  bell:'<path d="M5 17c2-2 2-4 2-7a5 5 0 0 1 10 0c0 3 0 5 2 7zM10 20h4M12 5V3"/>',
  stone:'<rect x="5" y="7" width="14" height="10" rx="3"/><path d="m8.5 4 3.5-2.5L15.5 4M8.5 20l3.5 2.5 3.5-2.5M10 10.5h4M10 13.5h4"/>',
  lever:'<path d="M6 20h12M12 20l5-13M17 7a2.2 2.2 0 1 0 1.5-4.2A2.2 2.2 0 0 0 17 7z"/>',
  equals:'<path d="M5 9h14M5 15h14"/>',
  leaf:'<path d="M4 20C4 10 10 4 20 4c0 10-6 16-16 16zM4 20 14 10"/>',
  drop:'<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>',
  hop:'<path d="M4 18c2-10 14-10 16 0M16 15l4 3 2-4.5"/>',
  clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>',
  raft:'<path d="M3 16h18l-2 4H5zM12 16V4l6 8h-6"/>',
  feather:'<path d="M5 20C5 11 10 4 19 4c1 8-5 13-12 13M5 20l8-10"/>',
  run:'<circle cx="14" cy="4.5" r="2"/><path d="m8 21 3-6-3-3 3-5 4 1 2 4h3M11 15l4 2v4M8 12l-4 1"/>',
  mix:'<circle cx="8" cy="8" r="4.5"/><circle cx="16" cy="8" r="4.5"/><circle cx="8" cy="16" r="4.5"/><circle cx="16" cy="16" r="4.5"/>',
  barn:'<path d="M4 21V10l8-6 8 6v11zM9 21v-7h6v7M9 14l6 7M15 14l-6 7"/>'
};
const mini = (color, name) => '<b class="qs-mini" style="--c:'+color+'">'+svg(ICON[name])+'</b>', rule = (color, name, text) => [mini(color, name), text];
// Place `i` counts its misses for the chase.
const on = (i, mount) => (host, level, api) => mount(host, level, counting(api, i));
const PLACES = [
  {name:'The Balloon Fair', skill:'Tens and ones', grades:'1–4', levelWord:'Stall', winTitle:'All loaded up!',
    blurb:'The fair’s apples are floating away! Pop the right balloons to fill each ticket.',
    chapterDone:'A red blanket is missing from the fair, and there’s a pile of acorns where it was. Pin it to the board!',
    crownRule:'Fill all four tickets with no wrong loads to earn a crown and 10 XP.',
    make:rng => STALLS.map((stall, index) => ({name:stall.name, intro:stall.intro, stall, index, rng, mount:on(0, mountFair)})),
    rules:[
      rule('#ff8a94', 'balloon', 'The ticket says how many apples. Tap a balloon to pop it, and its basket drops into the cart.'),
      rule('#ffd044', 'apples', 'Baskets hold <b>1</b>, <b>10</b> or <b>100</b>. For <b>47</b>, load 4 tens and 7 ones.'),
      rule('#8fd8ff', 'bell', 'Too many? Tap a pile to take one back. Then ring the bell!')]},
  {name:'The Sum Mill', skill:'True equations', grades:'1–4', levelWord:'Grind', winTitle:'What lovely flour!',
    blurb:'The old mill only turns when its stones tell the truth. Make every row true to fill the sacks.',
    chapterDone:'A sack of corn is gone from the mill, and somebody left acorns. Pin it to the board!',
    crownRule:'Fill all four sacks without jamming the mill to earn a crown and 10 XP.',
    make:rng => GRINDS.map((grind, index) => ({name:grind.name, intro:grind.intro, grind, index, rng, mount:on(1, mountMill)})),
    rules:[
      rule('#ffd97a', 'stone', 'Turn each stone with its arrows until the row is true, like <b>7 + 5 = 12</b>.'),
      rule('#ff9a7a', 'equals', 'The <b>=</b> sign means both sides are the same amount.'),
      rule('#8fd8ff', 'lever', 'Pull the lever to grind. Those numbers are used up, so find a new row!')]},
  {name:'The Beanstalk', skill:'Comparing and rounding', grades:'1–4', levelWord:'Vine', winTitle:'Up you go!',
    blurb:'Leo has a number on his back. Leap through the leaves where it belongs, all the way to the clouds.',
    chapterDone:'The fair’s straw lion has lost his mane! And here are more acorns. Pin the straw to the board!',
    crownRule:'Make all five leaps without a slip to earn a crown and 10 XP.',
    make:rng => VINES.map((vine, index) => ({name:vine.name, intro:vine.intro, vine, index, rng, mount:on(2, mountStalk)})),
    rules:[
      rule('#a9e06a', 'leaf', 'Each gap sits between two numbers. <b>47</b> fits between <b>40</b> and <b>50</b>.'),
      rule('#ffd044', 'hop', 'Tap the gap where Leo’s number belongs, and he leaps through.'),
      rule('#8fd8ff', 'drop', 'Later on, dewdrops change his number. Work out the new one first!')]},
  {name:'Tick-Tock River', skill:'Telling time', grades:'1–4', levelWord:'Bend', winTitle:'Smooth sailing!',
    blurb:'Five clock bridges cross the river. Steer the raft through the arch that shows the right time.',
    chapterDone:'A lantern is gone from the boathouse, and here are the acorns. Pin it to the board!',
    crownRule:'Pass all five bridges with no wrong arches to earn a crown and 10 XP. Bumps don’t count.',
    make:rng => BENDS.map((bend, index) => ({name:bend.name, intro:bend.intro, bend, index, rng, mount:on(3, mountRiver)})),
    rules:[
      rule('#ffd97a', 'clock', 'The <b>short</b> hand is the hour. The <b>long</b> hand is the minutes, counted by fives.'),
      rule('#8fd8ff', 'raft', 'Tap the arch whose clock matches the sign, and the raft sails through.'),
      rule('#ffd044', 'feather', 'Between bridges, steer around the logs and scoop up golden feathers.')]},
  {name:'After That Fox!', skill:'All four places together', grades:'1–4', levelWord:'Dash', levelWords:'Dashes', winTitle:'Nearly there!',
    blurb:'All the clues are up, and there goes Fennel with a lantern. Catch up with him and find Marigold!',
    chapterDone:'The mystery is solved, and Leo has five new children.',
    crownRule:'Finish a dash with no tumbles to earn a crown and 10 XP.',
    make:rng => planDashes(readLog()).map((dash, index) => ({name:dash.name, intro:dash.intro, dash, index, rng, mount:mountChase})),
    rules:[
      rule('#ffb84a', 'run', 'Every right answer is a leap that brings Leo closer to Fennel. Three leaps make a dash!'),
      rule('#8fd8ff', 'mix', 'Each dash comes from one of the places: apples, sums, numbers or clocks.'),
      rule('#ff9a7a', 'barn', 'The last dash is the kind you’ve missed most. Then see what’s inside the old barn…')]}
];
export const GAME = {
  id:'goose-chase', title:'The Great <span>Goose Chase</span>', accent:'#ffb84a', hudImage:'assets/leo-knight.jpg', placeWord:'Place',
  markIcon:svg(ICON.paw), map:{mount:mountMap},
  option:{key:'kh-royals-goose-chase-speed-v1', label:'Speed', start:'calm', values:[
    {id:'calm', name:'Stroll', note:'Everything waits'}, {id:'brisk', name:'Trot', note:'Rain is on the way'}, {id:'storm', name:'Downpour', note:'Hurry, it’s nearly here!'}]},
  chapters:PLACES,
  rules:n => PLACES[n].rules,
  mount:(host, level, api) => level.mount(host, level, api)
};
export function launchQuest(container, quest, callbacks) {
  for (const file of ["goose/blanket","goose/corn","goose/straw","goose/lantern","goose/acorns","goose/feather"]) loadPainting(file + '.png');
  const shell = launchShell(container, quest, callbacks, GAME);
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'qs-tool gc-voice';
  button.innerHTML = svg('<path d="M4 5.5C7 4.5 10 5 12 7c2-2 5-2.5 8-1.5V18c-3-1-6-.5-8 1.5-2-2-5-2.5-8-1.5zM12 7v12.5"/>')+'<span>Read to me</span>';
  button.setAttribute('aria-label','Read to me');
  button.addEventListener('click', replayNarration);
  container.querySelector('.qs-tools').prepend(button);
  return shell;
}
