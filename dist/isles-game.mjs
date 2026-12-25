// The Cloud Isles: Leo's airship voyage to the floating islands, played inside the quest shell. Each isle is its own
// game about one kind of math. Windrider Pass, about negative numbers, is the first.
import {svg, launchShell} from './quest-shell.mjs';
import {FLIGHTS} from './wind-engine.mjs';
import {mountWind} from './wind-game.mjs';

const ICON = {
  ship:'<path d="M3.5 9C5 4.5 17 3 20.5 8.5 17.5 13.5 6 13.5 3.5 9zM7 12.2l1 4.3M17 12.2l-1 4.3M5.5 16.5h13L16.5 21h-9z"/>',
  up:'<path d="M12 20V5M6 11l6-6 6 6"/>',
  down:'<path d="M12 4v15M6 13l6 6 6-6"/>',
  ring:'<ellipse cx="12" cy="12" rx="6" ry="9"/>',
  cut:'<circle cx="6" cy="7" r="2.6"/><circle cx="6" cy="17" r="2.6"/><path d="M8.2 8.6 20 17M8.2 15.4 20 7"/>'
};
const mini = (color, inner) => '<b class="qs-mini" style="--c:'+color+'">'+inner+'</b>';

export const GAME = {
  id:'cloud-isles', title:'The Cloud <span>Isles</span>', accent:'#8fd8ff', hudImage:'assets/leo-champion.jpg', levelWord:'Flight', placeWord:'Isle',
  markIcon:svg(ICON.ship), intro:{title:'Windrider Pass'}, winTitle:'Safe landing!',
  chapterDone:'The golden flame of Windrider Pass burns in the ship’s lantern.',
  option:{key:'kh-royals-cloud-isles-speed-v1', label:'Speed', start:'calm', values:[
    {id:'calm', name:'Calm', note:'Take your time'}, {id:'brisk', name:'Brisk', note:'A storm follows'}, {id:'storm', name:'Storm', note:'It’s right behind you!'}]},
  chapters:[
    {name:'Windrider Pass', skill:'Negative numbers', grades:'4–7',
      blurb:'A storm has blown out the Beacon of Kingdom Heights. Fly the royal airship through the rings to bring back the first flame.',
      make:rng => FLIGHTS.map((flight, index) => ({name:flight.name, intro:flight.intro, flight, index, rng}))}
  ],
  rules:() => [
    [mini('#ffd044', svg(ICON.ring)), 'Your height is a number, and the cloud tops are 0. Reach the ring’s number to fly through it.'],
    [mini('#ffc94a', svg(ICON.up))+mini('#7cc8ff', svg(ICON.down)), 'A <b>+6</b> gust lifts the ship 6. A <b>−8</b> gust drops it 8, even below zero.'],
    [mini('#c9a8ff', svg(ICON.cut)), 'Later, cut storm stones and balloons loose. Lose a <b>−4</b> stone and the ship rises 4!']
  ],
  crownRule:'Fly all five rings with no bounces to earn a crown and 10 XP.',
  mount:mountWind
};
export function launchQuest(container, quest, callbacks) {return launchShell(container, quest, callbacks, GAME);}
