// Leo's Letter Run: a typing game played inside the quest shell. The Great Blot has gobbled up the king's mail, and Leo
// runs four routes to win it back: single keys on Meadow Road, words over the Rooftops, sentences down the Crystal Mine
// and addresses along Market Street. Then he faces the Blot himself, who only ever wanted a letter of his own.
import {loadPainting} from './painted-art.mjs';
import {svg, launchShell} from './quest-shell.mjs';
import {ROUTES, makeMile, troubleWith} from './letter-engine.mjs';
import {readLog} from './letter-kit.mjs';
import {mountRoad} from './letter-road.mjs';
import {mountRoofs} from './letter-roofs.mjs';
import {mountMine} from './letter-mine.mjs';
import {mountStreet} from './letter-street.mjs';
import {mountBlot} from './letter-blot.mjs';
import {mountMap} from './letter-map.mjs';

const ICON = {
  mail:'<path d="M3 6h18v12H3zM3 7l9 7 9-7"/>', key:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M9 16V8h6M9 12h4"/>', dash:'<path d="M3 8h9M5 12h11M3 16h9M15 6l6 6-6 6"/>', paw:'<ellipse cx="12" cy="16" rx="5" ry="4"/><circle cx="5.5" cy="11" r="1.9"/><circle cx="9.5" cy="6.8" r="1.9"/><circle cx="14.5" cy="6.8" r="1.9"/><circle cx="18.5" cy="11" r="1.9"/>',
  space:'<path d="M4 10v5h16v-5"/>', jump:'<path d="M3 18c3-12 15-12 18 0M17 15l4 3 1-5"/>', drop:'<path d="M12 3c4 5.5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-5.5 6-11z"/>', lamp:'<path d="M9 3h6M12 3v3M7 9l1.5-3h7L17 9v9H7zM6 21h12"/>', cart:'<path d="M4 7h16l-2 9H6z"/><circle cx="8" cy="19" r="1.8"/><circle cx="16" cy="19" r="1.8"/>',
  shift:'<path d="m12 4 7 8h-4v7H9v-7H5z"/>', house:'<path d="m3 12 9-8 9 8M6 10v10h12V10M10 20v-6h4v6"/>', hash:'<path d="M9 4 7 20M17 4l-2 16M4 9h16M4 15h16"/>', book:'<path d="M5 4h14v16H7a2 2 0 0 1-2-2zM9 8h6M9 12h6"/>'
};
const mini = (color, name) => '<b class="qs-mini" style="--c:'+color+'">'+svg(ICON[name])+'</b>', rule = (marks, text) => [marks.join(''), text];
const INK = rule([mini('#b79bff', 'drop')], 'In <b>Trot</b> and <b>Gallop</b> the ink comes after you, at a speed that suits yours. A splash only costs you your streak.');
const CROWN = 'Get 95% of the keys right first time to earn a crown and 10 XP. Going slowly is fine!';
const MOUNTS = [mountRoad, mountRoofs, mountMine, mountStreet, mountBlot];
const WORDS = [
  {name:'Meadow Road', skill:'Single keys', grades:'1–6', levelWord:'Mile', winTitle:'Delivered!', blurb:'The Blot’s letters are all over the road! Press each key to clear the way to the mailbox.', chapterDone:'Meadow Road has its mail, and you know your way round the keyboard.',
    rules:[rule([mini('#ffd044', 'key')], 'Press the key you see. Leo slashes, leaps and grabs his way through.'), rule([mini('#ffb36b', 'paw')], 'Things on the <b>ground</b> are for your <b>left</b> hand. Things in the <b>air</b> are for your <b>right</b>. The paws show which finger.'), INK]},
  {name:'The Rooftops', skill:'Words', grades:'2–6', levelWord:'Mile', winTitle:'What a jump!', blurb:'The streets are full of ink, so Leo is taking the high road. There’s a word over every roof.', chapterDone:'The Rooftops have their mail, and not one tile was broken.',
    rules:[rule([mini('#ffd044', 'key')], 'Type the word that hangs over the roof, one letter at a time.'), rule([mini('#81e6af', 'space'), mini('#81e6af', 'jump')], 'Then press the <b>space bar</b> to jump to the next roof!'), INK]},
  {name:'The Crystal Mine', skill:'Sentences', grades:'2–6', levelWord:'Mile', winTitle:'What a ride!', blurb:'The quickest way through the mountain is straight down. Hold on tight, Dot!', chapterDone:'The miners have their mail. “Again! Again!” says Dot.',
    rules:[rule([mini('#7ff5e6', 'cart')], 'Every key you press pushes the cart. A steady beat makes a smooth ride.'), rule([mini('#ffd044', 'lamp')], 'Each word lights a lamp, and each sentence ends with a hop over a gap.'), INK]},
  {name:'Market Street', skill:'Names, numbers & marks', grades:'3–6', levelWord:'Mile', winTitle:'Special delivery!', blurb:'The ink has washed every address away. Write them again, and Leo will find the right door.', chapterDone:'Everyone on Market Street has their mail. Even Little Pip!',
    rules:[rule([mini('#ff9bd2', 'house')], 'Write each envelope just as you see it, and Leo posts it through the door.'), rule([mini('#c8a4ff', 'shift')], 'For a capital or a mark, hold <b>Shift</b> with the hand that isn’t busy.'), INK]},
  {name:'The Great Blot', skill:'A bit of everything', grades:'3–6', levelWord:'Page', winTitle:'Hic!', blurb:'There he is, hiding in the old library with a tummy full of mail. Let’s get it back… and find out why he took it.', chapterDone:'The mail is home, the Jubilee is on, and the Blot has a friend.',
    rules:[rule([mini('#b79bff', 'drop')], 'Type to bat his ink back. Every hit makes him hiccup up some mail!'), rule([mini('#ffb36b', 'paw')], 'He picks the keys you find trickiest, so your Post Book is worth a look.'), rule([mini('#ff9bd2', 'mail')], 'Nobody fights on the last page. You’ll see why.')]}
];
export const GAME = {
  id:'letter-run', title:'Leo’s Letter <span>Run</span>', accent:'#c3a5ff', hudImage:'assets/leo-champion.jpg', placeWord:'Route', markIcon:svg(ICON.mail), map:{mount:mountMap}, crownRule:CROWN,
  option:{key:'kh-royals-letter-run-pace-v1', label:'Pace', start:'stroll', values:[{id:'stroll', name:'Stroll', note:'No chasing'}, {id:'trot', name:'Trot', note:'The ink follows'}, {id:'gallop', name:'Gallop', note:'The ink is quick!'}]},
  chapters:WORDS.map((w, i) => ({...w, make:rng => {const trouble = troubleWith(readLog()); return ROUTES[i].miles.map((_, n) => makeMile(rng, i, n, trouble));}})),
  rules:n => WORDS[n].rules,
  mount:(host, mile, api) => MOUNTS[mile.route](host, mile, api)
};
export function launchQuest(container, quest, callbacks) {
  loadPainting('letter/ink-wave.png');
  return launchShell(container, quest, callbacks, GAME);
}
