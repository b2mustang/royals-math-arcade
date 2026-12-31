import {grades,schoolLevels} from './school-levels.mjs';
import {openNarration, welcome, feedback, narrationEnabled, setNarration} from './narration.mjs';
import {setTheme, setGameSound, musicEnabled, setMusic} from './sound.mjs';
const paths = {
  gamepad: '<path d="M7.5 6h9c2.4 0 3.7 1.4 4.4 4.1l1 5.3c.7 3.8-2.5 4.6-4.5 2.5l-1.8-2h-7l-1.9 2c-2.1 2.1-5.2 1.3-4.5-2.5l1-5.3C3.9 7.4 5.1 6 7.5 6Z"/><path d="M6 10.8h4m-2-2v4"/><circle cx="16.5" cy="10" r=".7"/><circle cx="18.6" cy="12" r=".7"/>',
  bars: '<path d="M4 20V13h3v7zm6.5 0V8h3v12zm6.5 0V3h3v17z"/>',
  bolt: '<path d="m14 2-10 12h7l-1 8 10-13h-7z" fill="currentColor" stroke="none"/>',
  star: '<path d="m12 2 2.8 6.4 7 .6-5.3 4.6 1.6 6.9-6.1-3.7-6.1 3.7 1.6-6.9L2.2 9l7-.6Z" fill="currentColor" stroke="none"/>',
  crown: '<path d="m3 7 5 4 4-7 4 7 5-4-3 11H6Zm4 14h10"/>',
  pause: '<path d="M8 5v14M16 5v14" stroke-width="4"/>',
  play: '<path d="M7 3.5 21 12 7 20.5z" fill="currentColor" stroke="none"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9a2.5 2.5 0 1 1 4 2c-1.2.7-1.6 1.3-1.6 2.7"/><path d="M12 16.7h.01"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  flag: '<path d="M4 21V4c5-4 11 4 16 0v10c-5 4-11-4-16 0"/>',
  trophy: '<path d="M8 3h8v7a4 4 0 0 1-8 0zM8 5H4v3a4 4 0 0 0 4 4m8-7h4v3a4 4 0 0 1-4 4m-4 2v5m-4 2h8"/>',
  book: '<path d="M12 6C9 4 6 4 3 5v13c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1Zm0 0v13"/>',
  math: '<path d="M7.5 4v7M4 7.5h7M14 7.5h6.5M4.5 15l5 5m0-5-5 5M14 15.5h6.5M14 19.5h6.5"/>',
  quill: '<path d="M3 21h8"/><path d="M14.5 4.5 19.5 9.5 9 20H4v-5Z"/><path d="m12.5 6.5 5 5"/>',
  column: '<path d="M3 9 12 4l9 5Z"/><path d="M5.5 9v9M9.8 9v9M14.2 9v9M18.5 9v9M4 18h16M3 21h18"/>',
  hourglass: '<path d="M6 3h12M6 21h12"/><path d="M8 3v3.5L12 12l4-5.5V3M8 21v-3.5L12 12l4 5.5V21"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3Z"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  code: '<path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>',
  keyboard: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M6 10h.01M9.5 10h.01M13 10h.01M16.5 10h.01M7.5 14h9"/>',
  music: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
  musicOff: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/><path d="M3 3l18 18"/>'
};
function icon(name) {
  return '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">'+paths[name]+'</svg>';
}
document.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));
// Each subject is a library tab. Subjects without games yet show their planned topics as coming-soon cards.
const subjects = [
  {id:'math',name:'Math',icon:'math',color:'#ffd044'},
  {id:'reading',name:'Reading',icon:'book',color:'#6ae5d1'},
  {id:'typing',name:'Typing',icon:'keyboard',color:'#ff9bd2'},
  {id:'coding',name:'Coding',icon:'code',color:'#9be36b'},
  {id:'grammar',name:'Grammar',icon:'quill',color:'#81e6af'},
  {id:'latin',name:'Latin',icon:'column',color:'#c8a4ff'},
  {id:'history',name:'History',icon:'hourglass',color:'#ff9870'},
  {id:'geography',name:'Geography',icon:'globe',color:'#71dbff'}
];
const quests = [
  {id:'crown-count',area:'Arithmetic',subject:'math',title:'Crown Count',topic:'Addition & subtraction',grades:'K–2',level:'Elementary',mascot:'assets/leo-royal.jpg',color:'#71dbff',hero:'Jump for the number that solves each equation. Collect five crown upgrades to blast through the castle gate.'},
  {id:'number-slasher',area:'Mental math',subject:'math',title:'Number Slasher',topic:'Speed math, all four operations',grades:'1–5',level:'Elementary',mascot:'assets/leo-champion.jpg',color:'#ff7a8a',hero:'Equations flash and numbers fly. Swing Leo’s sword through the right answer before it drops!'},
  {id:'castle-climb',area:'Arithmetic',subject:'math',title:'Castle Climb',topic:'Compare, add, multiply & divide',grades:'2–5',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#ffcf65',hero:'Explore a big dungeon of stairs and stone platforms. Leo beats any monster with a lower number than his. Open chests, shop for upgrades and grab swords and potions to grow stronger, then beat the boss and rescue Dot.'},
  {id:'royal-architect',area:'Geometry',subject:'math',title:'Royal Architect',topic:'Perimeter, area & angles',grades:'3–5',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#7fe3c4',hero:'Build pens, market floors and gardens that fit each villager’s order, then turn the ballista to the right angle to guard the village at night.'},
  {id:'royal-orders',area:'Programming',subject:'coding',title:'Royal Orders',topic:'Sequences, loops, functions & conditions',grades:'1–5',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#9be36b',hero:'Line up order cards, press Run and watch Leo follow them through the castle to rescue Dot, his page. Then learn Repeat, spells and If as the rooms get trickier.'},
  {id:'jesters-mixup',area:'Debugging',subject:'coding',title:'The Jester’s Mix-up',topic:'Find and fix mistakes in code',grades:'2–5',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#ff7ad9',hero:'The court jester has played tricks on Leo’s orders! Run them, spot where Leo goes wrong, and fix each trick with as few changes as you can.'},
  {id:'royal-codebreaker',area:'Data encoding',subject:'coding',title:'Royal Codebreaker',topic:'Codes & secret messages',grades:'1–5',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#71dbff',hero:'Paint banners from picture codes, signal numbers with castle lanterns, crack Roman spy scrolls and catch the jester’s flipped tile.'},
  {id:'tallys-treasury',area:'Variables',subject:'coding',title:'Tally’s Treasury',topic:'Track changing values in code',grades:'3–5',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#ffcf49',hero:'Tally the owl keeps the kingdom’s riches in labelled chests. Follow the orders to count what each chest holds, then write your own orders to fill them just right.'},
  {id:'drawbridge-logic',area:'Boolean logic',subject:'coding',title:'Drawbridge Logic',topic:'AND, OR & NOT',grades:'3–6',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#ffd044',hero:'Levers, gates and glowing wires decide when the drawbridge drops. Set the levers, fill the empty gate sockets and complete truth tables to keep the castle safe.'},
  {id:'royal-parade',area:'Algorithms',subject:'coding',title:'The Royal Parade',topic:'Sorting & searching',grades:'3–6',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#ff7ab6',hero:'Line up the knights for the king’s parade! Sort them in the fewest swaps, find hidden numbers by halving, and merge lines into one perfect parade.'},
  {id:'clockwork-workshop',area:'Event handling',subject:'coding',title:'The Clockwork Workshop',topic:'Events & timing',grades:'2–5',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#ffa94d',hero:'Plates, bells, lamps and gates! Write “when this happens, do that” rules, press Start, and watch Dot walk safely home through your machine.'},
  {id:'equation-forge',area:'Algebra',subject:'math',title:'Equation Forge',topic:'Equations on a balance scale',grades:'2–8',level:'Middle school',mascot:'assets/leo-champion.jpg',color:'#ff9870',hero:'Leo’s forge scale is an equation. Keep it level as you open the crates, find x and forge Leo a full set of armor.'},
  // The Great Goose Chase, the next two, and Leo's Letter Run have no songs of their own yet, so they play the arcade's theme.
  {id:'goose-chase',full:true,area:'Early math',theme:'royals-arcade',subject:'math',title:'The Great Goose Chase',topic:'Place value, equations, comparing & time',grades:'1–4',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#ffb84a',hero:'It’s the morning before the Harvest Fair, and Marigold, who runs it, is missing! Pop balloons, mill flour, climb the beanstalk and shoot the clock bridges to find four clues. Then it’s after that fox!'},
  {id:'cloud-isles',full:true,area:'Number sense',theme:'royals-arcade',subject:'math',title:'The Cloud Isles',topic:'Negatives, fractions, estimating & order',grades:'4–7',level:'Middle school',mascot:'assets/leo-champion.jpg',color:'#8fd8ff',hero:'A great storm blew out the Beacon of Kingdom Heights. Fly the royal airship to four floating isles, win back the colored flames, then face the storm itself.'},
  {id:'sleeping-city',full:true,area:'Pre-algebra',theme:'royals-arcade',subject:'math',title:'The Sleeping City',topic:'Missing numbers, factors, ratios & patterns',grades:'4–7',level:'Middle school',mascot:'assets/leo-champion.jpg',color:'#f2c879',hero:'A golden city vanished one night and left four enormous holes behind. Cross the desert, wake its four sleeping machines, and find out where it has been all along.'},
  {id:'treasure-trail',area:'Fractions',subject:'math',title:'Treasure Trail',hero:'Restore fraction wheels and use a golden key to unlock the hidden caches.',topic:'Equivalent fractions, sums & differences',grades:'3–5',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#81e6af'},
  {id:'ratio-rush',area:'Ratios',subject:'math',title:'Ratio Rush',hero:'Adjust the river markers and launch a raft across five measured courses.',topic:'Unit rates, proportions & map scales',grades:'6–8',level:'Middle school',mascot:'assets/leo-champion.jpg',color:'#7bb7ff'},
  {id:'word-winch',area:'Word building',theme:'royals-arcade',subject:'reading',title:'Word Winch',topic:'Phonics & short sentences',grades:'K–2',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#6ae5d1',hero:'One letter can turn a mat into a map! Help Leo wind the cable, send Dot across the valley and light all five lanterns.'},
  {id:'sound-garden',area:'Listening',theme:'royals-arcade',subject:'reading',title:'Sound Garden',topic:'Beginning sounds',grades:'Pre-K–K',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#6ae5d1',hero:'Listen for two words that start alike. Water the pair and watch your meadow fill with flowers!'},
  {id:'lantern-line',full:true,area:'Phonics',theme:'royals-arcade',subject:'reading',title:'Dot and the Lantern Line',topic:'Short vowels, digraphs & directions',grades:'K–1',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#6ae5d1',hero:'Help Dot bring the Harvest Fair lanterns home. Read parcel labels, repair words and send the cable car across the mountains.'},
  {id:'two-true-clues',area:'Inference',theme:'royals-arcade',subject:'reading',title:'Two True Clues',topic:'Evidence & deduction',grades:'1–3',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#6ae5d1',hero:'Pin the clues that tell you who sent each parcel.'},
  {id:'bell-mystery',full:true,area:'Comprehension',theme:'royals-arcade',subject:'reading',title:'The Bell That Rang Twice',topic:'Sequence & inference',grades:'1–3',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#6ae5d1',hero:'Two witnesses heard two rings. Why did the keeper pull just once?'},
  {id:'pause-for-applause',area:'Punctuation',theme:'royals-arcade',subject:'grammar',title:'Pause for Applause',topic:'End marks & expression',grades:'1–3',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#81e6af',hero:'Give each line the right voice before the curtain falls.'},
  {id:'runaway-stage',full:true,area:'Sentences',theme:'royals-arcade',subject:'grammar',title:'The Runaway Stage',topic:'Subjects, verbs & description',grades:'2–4',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#81e6af',hero:'Direct a traveling theater that follows your sentences word for word.'},
  {id:'cropling-crates',area:'Patterns',theme:'royals-arcade',subject:'math',title:'Cropling Crates',topic:'Sorting, counting & patterns',grades:'Pre-K–1',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#ffd044',hero:'Pack the harvest by matching friends and finding the pattern.'},
  {id:'royal-atlas',area:'Map skills',theme:'royals-arcade',subject:'geography',title:'Royal Atlas',topic:'Compass directions & map keys',grades:'1–3',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#71dbff',hero:'Turn the map and sail supplies to the docks of the Royal Isles.'},
  {id:'keys-of-the-kingdom',full:true,area:'Typing',subject:'typing',title:'Keys of the Kingdom',topic:'Type the story of Leo’s rise',grades:'2–5',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#ff9bd2',hero:'Type to tell Leo’s story, from farm cub to Kingdom Heights knight. Every correct key moves the adventure forward.'},
  {id:'letter-run',full:true,area:'Touch typing',theme:'royals-arcade',subject:'typing',title:'Leo’s Letter Run',topic:'From individual keys to sentences',grades:'1–6',level:'Elementary',mascot:'assets/leo-champion.jpg',color:'#c3a5ff',hero:'The Great Blot has gobbled up the king’s mail! Your typing makes Leo run, leap and slash his way through four delivery routes. Then find out what the Blot really wants.'},
  {id:'salve-market',area:'Vocabulary',theme:'royals-arcade',subject:'latin',title:'Salvē, Market Day!',topic:'Market vocabulary and numbers',grades:'2–5',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#c8a4ff',hero:'Roll a loaded cart through the market and fill Dot’s orders in Latin.'},
  {id:'archive-midnight',area:'Timelines',theme:'royals-arcade',subject:'history',title:'The Archive After Midnight',topic:'Chronology and timelines',grades:'2–5',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#ff9870',hero:'Wind the clock to see how towns grow and when history happened.'},
  {id:'who-chased-whom',area:'Noun cases',theme:'royals-arcade',subject:'latin',title:'Who Chased Whom?',topic:'Subjects and direct objects',grades:'4–7',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#c8a4ff',hero:'Direct a garden chase by changing Latin name endings.'},
  {id:'museum-mystery',area:'Artifacts',theme:'royals-arcade',subject:'history',title:'Mystery at the Museum',topic:'Artifacts and inference',grades:'2–5',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#ff9870',hero:'Roll a replica seal through clay to reconstruct a damaged impression.'},
  {id:'one-and-many',area:'Word endings',theme:'royals-arcade',subject:'latin',title:'The Gate of One and Many',topic:'Singular and plural nouns',grades:'3–5',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#c8a4ff',hero:'Split a festival convoy and fit each gate with the right Latin label.'},
  {id:'invention-relay',area:'Clockmaking',theme:'royals-arcade',subject:'history',title:'The Invention Relay',topic:'Innovation over time',grades:'3–6',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#ff9870',hero:'Fit working gears and build a clock with a swinging pendulum.'},
  {id:'mosaic-colors',area:'Adjectives',theme:'royals-arcade',subject:'latin',title:'The Mosaic of Many Colors',topic:'Adjective agreement',grades:'3–6',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#c8a4ff',hero:'Turn the sun and carve Latin color words to restore a broken mosaic.'},
  {id:'map-beneath',area:'Historical maps',theme:'royals-arcade',subject:'history',title:'The Map Beneath the Map',topic:'Change over time',grades:'4–8',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#ff9870',hero:'Match old surveys, trace a lost road and see Boston’s Back Bay change.'},
  {id:'courier-cases',area:'Latin cases',theme:'royals-arcade',subject:'latin',title:'The Courier’s Cases',topic:'Possession and recipients',grades:'4–7',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#c8a4ff',hero:'Route parcels by reading the owner and recipient on a Latin tag.'},
  {id:'whose-footsteps',area:'Biography',theme:'royals-arcade',subject:'history',title:'Whose Footsteps?',topic:'Historical biography',grades:'3–6',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#ff9870',hero:'Unpack a traveling trunk and follow the Wright brothers from gliders to powered flight.'},
  {id:'forum-echoes',area:'Verb endings',theme:'royals-arcade',subject:'latin',title:'Echoes in the Forum',topic:'Verb person and number',grades:'4–7',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#c8a4ff',hero:'Sweep a baton across the cast and change the Latin verb as the speaker changes.'},
  {id:'two-diaries',area:'Historical evidence',theme:'royals-arcade',subject:'history',title:'Same Day, Different Diaries',topic:'Perspective and sources',grades:'4–7',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#ff9870',hero:'Turn two parade clocks and discover what each diary writer could see.'},
  {id:'timekeeper-sundial',area:'Verb tenses',theme:'royals-arcade',subject:'latin',title:'The Timekeeper’s Sundial',topic:'Present, imperfect and future',grades:'5–8',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#c8a4ff',hero:'Turn the sundial and stretch ribbons of light to stage a Latin shadow play.'},
  {id:'before-headlines',area:'Cause and effect',theme:'royals-arcade',subject:'history',title:'Before the Headlines',topic:'Causes and consequences',grades:'4–7',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#ff9870',hero:'Trace the Great Fire of London through a moving wall of evidence.'},
  {id:'root-raiders',area:'Word origins',theme:'royals-arcade',subject:'latin',title:'Root Raiders',topic:'Latin roots in English',grades:'4–8',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#c8a4ff',hero:'Help the bees reopen a garden vault by tracing English words back to Latin roots.'},
  {id:'one-year',area:'World history',theme:'royals-arcade',subject:'history',title:'Two Places, One Year',topic:'World history and simultaneity',grades:'4–8',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#ff9870',hero:'Wind a shared clock to photograph famous landmarks under construction across the world.'},
  {id:'ninth-banner',full:true,area:'Latin messages',theme:'royals-arcade',subject:'latin',title:'The Missing Ninth Banner',topic:'Reading short Latin messages',grades:'4–7',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#c8a4ff',hero:'Restage the witnesses’ notes and lead Leo through four districts to recover the ninth festival banner.'},
  {id:'great-exhibition',full:true,area:'Museum history',theme:'royals-arcade',subject:'history',title:'The Great Exhibition',topic:'People, events and historical context',grades:'3–6',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#ff9870',hero:'Build a walkable museum, match working models to records, and guide a visitor through the galleries.'},
  {id:'living-latin',full:true,area:'Latin stories',theme:'royals-arcade',subject:'latin',title:'The Library of Living Latin',topic:'Connected reading and translation',grades:'5–8',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#c8a4ff',hero:'Tie ribbons to actors, turn the Latin endings and set a pop-up story in motion.'},
  {id:'lost-front-page',full:true,area:'History newsroom',theme:'royals-arcade',subject:'history',title:'The Lost Front Page',topic:'Historical investigation',grades:'5–8',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#ff9870',hero:'Run the letterpress and uncover a reporting error in the story of the first Wright flights.'},
  {id:'coastline-carousel',area:'World geography',theme:'royals-arcade',subject:'geography',title:'Coastline Carousel',topic:'Continents and oceans',grades:'1–4',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#71dbff',hero:'Turn a globe beneath the lighthouse beam and navigate five coastlines by sailboat.'},
  {id:'sand-table',area:'Physical geography',theme:'royals-arcade',subject:'geography',title:'Sand Table Kingdoms',topic:'Landforms and bodies of water',grades:'2–5',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#71dbff',hero:'Raise islands, carve valleys and flood a miniature world to test your landforms.'},
  {id:'capital-express',area:'World geography',theme:'royals-arcade',subject:'geography',title:'Capital Express',topic:'Countries and capitals',grades:'3–6',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#ffab79',hero:'Fly a mail plane across South America and deliver letters to five capital cities.'},
  {id:'grid-glider',area:'Map skills',theme:'royals-arcade',subject:'geography',title:'The Grid Glider',topic:'Coordinates and map grids',grades:'3–6',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#81ead5',hero:'Slide the guide rails and glide down to an island landing pad.'},
  {id:'river-road',area:'Geography',theme:'royals-arcade',subject:'geography',title:'The River That Chose Its Road',topic:'Watersheds and elevation',grades:'3–6',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#84e7bd',hero:'Shape a divide, predict the stream and follow a leaf down the mountainside.'},
  {id:'pack-planet',area:'Geography',theme:'royals-arcade',subject:'geography',title:'Pack for the Planet',topic:'Weather and climate',grades:'3–6',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#ffba67',hero:'Outfit two expedition sleds and adjust your gear when the daily forecast changes.'},
  {id:'midnight-mailboat',area:'Geography',theme:'royals-arcade',subject:'geography',title:'The Midnight Mailboat',topic:'Time zones and dates',grades:'5–8',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#9db3ff',hero:'Turn a globe clock to carry letters through three ports across midnight.'},
  {id:'beyond-atlas',full:true,area:'Geography',theme:'royals-arcade',subject:'geography',title:'Beyond the Atlas',topic:'Regional geography and map layers',grades:'3–6',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#84e7bd',hero:'Chart four regions and leave field notes for a second crew facing new conditions.'},
  {id:'where-build',full:true,area:'Geography',theme:'royals-arcade',subject:'geography',title:'Where Should We Build?',topic:'Settlement and trade-offs',grades:'5–8',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#ffba67',hero:'Plan a riverside town and test the water supply, market walk and seasonal flood.'},
  {id:'apostrophe-heist',area:'Grammar',theme:'royals-arcade',subject:'grammar',title:'The Apostrophe Heist',topic:'Contractions and possessives',grades:'2–5',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#84e7bd',hero:'Catch a runaway apostrophe and work the palace printing press.'},
  {id:'many-crowns',area:'Grammar',theme:'royals-arcade',subject:'grammar',title:'One Crown, Many Crowns',topic:'Subject–verb agreement',grades:'1–4',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#ffba67',hero:'Lead the royal parade and tune the verb to match the performers.'},
  {id:'pronoun-hide',area:'Grammar',theme:'royals-arcade',subject:'grammar',title:'Pronoun Hide-and-Seek',topic:'Pronoun reference',grades:'2–5',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#9db3ff',hero:'Steer the spotlight and untangle unclear cues at the Moonlight Theatre.'},
  {id:'tense-tracks',area:'Grammar',theme:'royals-arcade',subject:'grammar',title:'Tense Tracks',topic:'Verb tense and irregular forms',grades:'2–5',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#84e7bd',hero:'Drive a diary train through time and repair the verbs on its cars.'},
  {id:'comma-cafe',area:'Grammar',theme:'royals-arcade',subject:'grammar',title:'The Comma Café',topic:'Lists and direct address',grades:'2–5',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#ffba67',hero:'Place pauses in a spoken order and send the right plates to the right table.'},
  {id:'conjunction-crossing',area:'Grammar',theme:'royals-arcade',subject:'grammar',title:'The Conjunction Crossing',topic:'Causes, results and contrasts',grades:'3–6',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#9db3ff',hero:'Swing two islands into place and build a bridge for the apple cart.'},
  {id:'royal-rewrite',full:true,area:'Grammar',theme:'royals-arcade',subject:'grammar',title:'The Royal Rewrite',topic:'Sentence revision',grades:'3–6',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#84e7bd',hero:'Repair the festival guide and lead Dot through a maze of fairground stalls.'},
  {id:'quill-crown',full:true,area:'Grammar',theme:'royals-arcade',subject:'grammar',title:'The Quill and the Crown',topic:'Dialogue, paragraphs and voice',grades:'5–8',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#ffba67',hero:'Direct a puppet mystery, interview four witnesses and stage the finished play.'},
  {id:'rhyme-harbor',area:'Reading',theme:'royals-arcade',subject:'reading',title:'Rhyme Harbor',topic:'Rhyming and word endings',grades:'Pre-K–1',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#84e7bd',hero:'Listen to the harbor calls and reel each boat to its rhyming dock.'},
  {id:'syllable-springs',area:'Reading',theme:'royals-arcade',subject:'reading',title:'Syllable Springs',topic:'Syllable segmentation',grades:'K–3',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#ffba67',hero:'Raise one stepping-stone for each syllable and help Dot cross the spring.'},
  {id:'meaning-mirror',area:'Reading',theme:'royals-arcade',subject:'reading',title:'The Many-Meaning Mirror',topic:'Vocabulary in context',grades:'2–5',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#9db3ff',hero:'Find both meanings of a word and use the story to turn the mirror.'},
  {id:'headline-hunt',area:'Reading',theme:'royals-arcade',subject:'reading',title:'Headline Hunt',topic:'Main idea and details',grades:'3–6',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#84e7bd',hero:'Frame the news, capture two supporting details and print a festival front page.'},
  {id:'unfinished-guide',full:true,area:'Reading',theme:'royals-arcade',subject:'reading',title:'The Unfinished Field Guide',topic:'Nonfiction and synthesis',grades:'4–7',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#ffba67',hero:'Layer maps, letters and readings to finish a field guide for the next expedition.'},
  {id:'firefly-fingers',area:'Typing',theme:'royals-arcade',subject:'typing',title:'Firefly Fingers',topic:'Home keys and finger positions',grades:'K–2',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#84e7bd',hero:'Light the lantern garden by guiding each firefly home.'},
  {id:'shift-lift',area:'Typing',theme:'royals-arcade',subject:'typing',title:'The Shift Lift',topic:'Opposite-hand Shift',grades:'2–5',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#ffba67',hero:'Operate the freight lift with both hands to stamp the royal parcels.'},
  {id:'spacebar-skaters',area:'Typing',theme:'royals-arcade',subject:'typing',title:'Spacebar Skaters',topic:'Spaces and word boundaries',grades:'1–4',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#9db3ff',hero:'Cut lanes across a frozen pond for Leo and Dot.'},
  {id:'backspace-smith',area:'Typing',theme:'royals-arcade',subject:'typing',title:'Backspace Blacksmith',topic:'Deletion and insertion',grades:'2–5',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#84e7bd',hero:'Move a hammer along metal type to mend the royal signs.'},
  {id:'storm-signal',area:'Typing',theme:'royals-arcade',subject:'typing',title:'Storm Signal Station',topic:'Numbers and symbols',grades:'3–6',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#ffba67',hero:'Steer a beam of light through the storm and hoist signal flags.'},
  {id:'ribbon-loom',area:'Typing',theme:'royals-arcade',subject:'typing',title:'The Ribbon Loom',topic:'Typing rhythm and accuracy',grades:'2–6',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#9db3ff',hero:'Weave a festival ribbon with a steady hand.'},
  {id:'echo-telegraph',area:'Typing',theme:'royals-arcade',subject:'typing',title:'The Echo Telegraph',topic:'Listening and transcription',grades:'3–7',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#84e7bd',hero:'Turn a spoken message into a tape for the royal telegraph.'},
  {id:'printing-house',full:true,area:'Typing',theme:'royals-arcade',subject:'typing',title:'The Royal Printing House',topic:'Document editing and keyboard fluency',grades:'4–8',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#ffba67',hero:'Take the festival edition from the first headline to the hands of a reader.'},
  {id:'cropling-conveyor',area:'Coding',theme:'royals-arcade',subject:'coding',title:'The Cropling Conveyor',topic:'Lists and indexing',grades:'3–6',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#84e7bd',hero:'Program a mechanical grabber to pack the royal greenhouse orders.'},
  {id:'wind-tunnel',area:'Coding',theme:'royals-arcade',subject:'coding',title:'Toby’s Wind Tunnel',topic:'Simulation and testing',grades:'4–7',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#ffba67',hero:'Program the glider to clear every gate in changing winds.'},
  {id:'automaton-apprentice',full:true,area:'Coding',theme:'royals-arcade',subject:'coding',title:'The Automaton’s Apprentice',topic:'States and transitions',grades:'4–8',level:'Elementary',mascot:'assets/leo-knight.jpg',color:'#9db3ff',hero:'Wire a clockwork helper and bring the festival delivery workshop to life.'},
  {id:'function-summit',area:'Algebra',subject:'math',title:'Function Summit',hero:'Move the climbing anchor along lines and parabolas to guide Leo up the mountain.',topic:'Functions & quadratics',grades:'9–12',level:'High school',mascot:'assets/leo-champion.jpg',color:'#c8a4ff'}
];
const fullGame = {id:'full-games', name:'Full Game', icon:'crown'};
const miniGame = {id:'mini-games', name:'Mini Game', icon:'bolt'};
const gameType = q => q.full ? fullGame : miniGame;
const gameTypes = [fullGame, miniGame];

// Keep each subject's choices while the player switches tabs or plays a game.
const filters = new Map(subjects.map(s=>[s.id,{type:'all', grade:'all'}]));
function matchingGames() {
  const {type,grade}=filters.get(subject.id);
  return quests.filter(q=>q.subject===subject.id &&
    (type==='all'||gameType(q).id===type) && (grade==='all'||schoolLevels(q).includes(grade)));
}
const main = document.querySelector('main');
const modal = document.querySelector('#help');
const key = 'kh-royals-arcade-progress-v1';
let subject = subjects[0];
const rotationDelay = 5000;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let rotationPaused;
let stopCarousel;
let activeQuest = null;
let player = null;
let visit = '';
let routeVersion=0;
let progress = readProgress();

function readProgress() {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    return Object.fromEntries(quests.flatMap(q => {
      const row = data?.[q.id];
      return row && [row.rounds,row.correct,row.best].every(n => Number.isSafeInteger(n) && n >= 0) && row.best <= 5 && row.correct <= row.rounds * 5 ? [[q.id,row]] : [];
    }));
  } catch { return {}; }
}
function totals() {
  return Object.values(progress).reduce((s,p) => ({rounds:s.rounds+p.rounds,xp:s.xp+p.correct*10}),{rounds:0,xp:0});
}
function updateXP() {
  document.querySelector('#xp-value').textContent = totals().xp.toLocaleString()+' XP';
}
function saveScore(id,score) {
  let disk;
  try { disk = localStorage.getItem(key); } catch {}
  if (disk) progress = readProgress();
  const old = progress[id] || {rounds:0,correct:0,best:0};
  progress[id] = {rounds:old.rounds+1, correct:old.correct+score, best:Math.max(score,old.best)};
  try { localStorage.setItem(key,JSON.stringify(progress)); } catch {}
  updateXP();
}
// One painting per game, shared by the library, featured banner and progress list.
// The adjacent title already names the game for screen readers.
function coverArt(q, featured = false) {
  return '<img class="cover-art" src="assets/covers/'+q.id+'.webp" alt="" '+
    (featured ? 'fetchpriority="high"' : 'loading="lazy"')+'>';
}
// The subject controls the library tab. The area names what a particular game teaches.
function areaLabel(area) {
  return '<span class="game-area">'+area+'</span>';
}
function featureSlide(q,i) {
  // Break at the space nearest the middle so long titles fit in two lines.
  const words=q.title.split(' ');
  const distance=n=>Math.abs(words.slice(0,n).join(' ').length-q.title.length/2);
  let split=1;
  for(let i=2;i<words.length;i++) if(distance(i)<distance(split)) split=i;
  const type=gameType(q);
  return `<div class="feature-slide"${i?' inert':''}>
    <div class="feature-image feature-art">${coverArt(q,i===0)}</div>
    <div class="feature-shade"></div><div class="halftone"></div><div class="speed speed-one"></div><div class="speed speed-two"></div>
    <div class="feature-copy">
      <div class="feature-label">${icon(type.icon)}${type.name} · ${q.area}</div>
      <h1>${words.slice(0,split).join(' ')} <span>${words.slice(split).join(' ')}</span></h1>
      <p>${q.hero||q.topic}</p>
      <div class="feature-actions"><a class="button gold" href="#play/${q.id}">${icon('play')}Play quest</a>
        <span class="feature-grade">${icon('book')}Grades ${q.grades}</span></div>
    </div>
  </div>`;
}
function renderFeature(games) {
  stopCarousel?.();
  const feature=main.querySelector('.feature');
  feature.hidden=!games.length;
  if (!games.length) {feature.replaceChildren();return;}
  const stories=games.filter(q=>q.hero);
  const list=stories.length?stories:games;
  const pager=list.length>1?`<div class="pager" role="group" aria-label="Featured quests">
    <button type="button" data-rotate></button>
    ${list.map((q,i)=>`<button type="button" aria-label="Feature ${q.title}" aria-pressed="${i===0}" data-slide="${i}"><span></span></button>`).join('')}
  </div>`:'';
  feature.innerHTML=pager+list.map(featureSlide).join('');
  if (list.length>1) stopCarousel=startCarousel(feature);
}
function startCarousel(feature) {
  const slides=feature.querySelectorAll('.feature-slide'), dots=feature.querySelectorAll('[data-slide]');
  const toggle=feature.querySelector('[data-rotate]');
  const events=new AbortController(), options={signal:events.signal};
  let current=0, timer;
  function schedule() {
    clearTimeout(timer);
    if (paused() || document.hidden || modal?.open || feature.querySelector('.feature-actions a:is(:hover,:focus)')) return;
    timer=setTimeout(()=>{
      if (!modal?.open) show((current+1)%slides.length);
    },rotationDelay);
  }
  function show(index) {
    slides[current].inert=true;
    dots[current].setAttribute('aria-pressed','false');
    current=index;
    slides[current].inert=false;
    dots[current].setAttribute('aria-pressed','true');
    schedule();
  }
  // Respect reduced motion by default, with an explicit play or pause choice for this visit.
  function paused() {return rotationPaused ?? reducedMotion.matches;}
  function updateToggle() {
    toggle.innerHTML=icon(paused()?'play':'pause');
    toggle.title=paused()?'Resume featured quests':'Pause featured quests';
    toggle.setAttribute('aria-label',toggle.title);
    schedule();
  }
  toggle.addEventListener('click',()=>{rotationPaused=!paused();updateToggle();},options);
  dots.forEach((dot,i)=>dot.addEventListener('click',()=>show(i),options));
  // Never swap the destination under someone about to play.
  for (const link of feature.querySelectorAll('.feature-actions a')) {
    for (const event of ['pointerenter','pointerleave','focus','blur']) link.addEventListener(event,schedule,options);
  }
  document.addEventListener('visibilitychange',schedule,options);
  reducedMotion.addEventListener('change',()=>{rotationPaused=undefined;updateToggle();},options);
  modal?.addEventListener('close',schedule,options);
  updateToggle();
  return ()=>{clearTimeout(timer);events.abort();stopCarousel=null;};
}
function renderSoonFeature() {
  stopCarousel?.();
  const s=subject;
  main.querySelector('.feature').innerHTML = '<div class="feature-image" style="background-image:url('+s.mascot+')"></div><div class="feature-shade"></div><div class="halftone"></div><div class="speed speed-one"></div><div class="speed speed-two"></div><div class="feature-copy"><div class="feature-label">'+icon('lock')+' Coming soon</div><h1>'+s.name+' <span>Quests</span></h1><p>'+s.blurb+'</p><div class="feature-actions"><span class="feature-grade">'+icon(s.icon)+s.soon.length+' quests in the works</span></div></div>';
}
function drawSoonCards(grid) {
  grid.innerHTML=subject.soon.map(([title,topic])=>'<div class="game-card soon-card" style="--color:'+subject.color+'" role="group" aria-label="'+title+', '+subject.name+', '+topic+', coming soon"><div class="game-cover soon-cover"><span class="grade-chip"><i></i>Coming soon</span><span class="soon-mark">'+icon(subject.icon)+'</span></div><div class="card-info"><div>'+areaLabel(subject.name)+'<h3>'+title+'</h3><p>'+topic+'</p></div><span class="card-lock">'+icon('lock')+'</span></div></div>').join('');
  main.querySelector('.result-count').textContent=subject.soon.length+' coming soon';
}
function gameCard(q) {
  return `<a class="game-card" href="#play/${q.id}" style="--color:${q.color}" aria-label="Play ${q.title}, ${gameType(q).name}, ${q.area}, ${q.topic}, grades ${q.grades}">
    <div class="game-cover">${coverArt(q)}<span class="grade-chip"><i></i>Grades ${q.grades}</span></div>
    <div class="card-info"><div>${areaLabel(q.area)}<h4>${q.title}</h4><p>${q.topic}</p></div><span class="card-play">${icon('play')}</span></div>
  </a>`;
}
function gameSection(type, games) {
  if (!games.length) return '';
  return `<section class="game-section" aria-labelledby="${type.id}">
    <div class="section-heading"><h3 id="${type.id}">${icon(type.icon)}${type.name}s</h3><span>${games.length}</span></div>
    <div class="game-grid">${games.map(gameCard).join('')}</div>
  </section>`;
}
function drawCards() {
  const results=main.querySelector('.library-results');
  if(subject.soon) {drawSoonCards(results);return;}
  const filtered=matchingGames();
  renderFeature(filtered);
  const selection=filters.get(subject.id);
  results.innerHTML=filtered.length
    ? gameTypes.map(type=>gameSection(type,filtered.filter(q=>gameType(q)===type))).join('')
    : `<div class="filter-empty"><p>No ${selection.type===fullGame.id?'Full Games':'Mini Games'} match these filters in ${subject.name}.</p>
         <button class="button gold" data-clear-filters>Clear filters</button></div>`;
  main.querySelector('.result-count').textContent=filtered.length+(filtered.length===1?' game':' games');
  main.querySelectorAll('[data-filter]').forEach(button=>{
    const {filter,value}=button.dataset;
    button.setAttribute('aria-pressed',String(selection[filter]===value));
  });
}
function filterGroup(key,label,options) {
  return `<div class="filters" role="group" aria-label="${label}">${options.map(([value,text,mark])=>
    `<button type="button" data-filter="${key}" data-value="${value}">${mark?icon(mark):''}${text}</button>`
  ).join('')}</div>`;
}
function libraryFilters() {
  if (subject.soon) return '';
  const levels=new Set(quests.filter(q=>q.subject===subject.id).flatMap(schoolLevels));
  const types=filterGroup('type','Game type',[
    ['all','All Games','grid'], ...gameTypes.map(t=>[t.id,t.name+'s',t.icon])
  ]);
  const grade=levels.size<2?'':filterGroup('grade','School level',[
    ['all','All grades'], ...grades.filter(g=>levels.has(g)).map(g=>[g,g])
  ]);
  return `<div class="library-filters">${types}${grade}</div>`;
}
function subjectTabs() {
  return '<nav class="subjects" aria-label="Subjects">'+subjects.map(s=>'<a href="#library/'+s.id+'" style="--color:'+s.color+'"'+(s===subject?' aria-current="page"':'')+'>'+icon(s.icon)+'<span>'+s.name+'</span></a>').join('')+'</nav>';
}
function library() {
  main.innerHTML=subjectTabs()+'<div class="subject-page" style="--accent:'+subject.color+'"><section class="feature" aria-label="'+(subject.soon?subject.name+' coming soon':'Featured quest')+'"></section><section class="library" aria-labelledby="library-title"><div class="library-heading"><div class="heading-group"><i class="gold-slash"></i><h2 id="library-title">'+subject.name+' games</h2><span class="result-count" aria-live="polite"></span></div>'+libraryFilters()+'</div><div class="library-results'+(subject.soon?' game-grid':'')+'"></div></section></div>';
  if(subject.soon) renderSoonFeature();
  drawCards();
}
function progressView() {
  const t=totals();
  const mastered=quests.filter(q=>progress[q.id]?.best===5).length;
  const stats=[['bolt','Total XP',t.xp],['flag','Quests completed',t.rounds],['trophy','Perfect scores',mastered+' / '+quests.length]];
  main.innerHTML='<section class="progress-view"><div class="heading-group"><i class="gold-slash"></i><h1>My progress</h1></div><p class="progress-note">Your quest scores on this device.</p><div class="stats">'+stats.map(([i,label,v])=>'<div class="stat">'+icon(i)+'<strong>'+v+'</strong><span>'+label+'</span></div>').join('')+'</div><h2>Quest records</h2><div class="records">'+quests.map(q=>{const r=progress[q.id];return '<div class="record"><div class="record-art">'+coverArt(q)+'</div><div class="record-name"><h3>'+q.title+'</h3><small>'+q.area+' · Grades '+q.grades+'</small></div><span class="record-score">'+(r?'Best <b>'+r.best+' / 5</b>':'Unplayed')+'</span><a class="record-play" href="#play/'+q.id+'" aria-label="Play '+q.title+'">'+icon('play')+'</a></div>';}).join('')+'</div></section>';
}
const gameModules = {
  'coastline-carousel':()=>import('./coast-game.mjs'),
  'capital-express':()=>import('./capital-game.mjs'),
  'grid-glider':()=>import('./glider-game.mjs'),
  'river-road':()=>import('./watershed-game.mjs'),
  'pack-planet':()=>import('./pack-game.mjs'),
  'midnight-mailboat':()=>import('./mailboat-game.mjs'),
  'beyond-atlas':()=>import('./expedition-game.mjs'),
  'where-build':()=>import('./town-game.mjs'),
  'apostrophe-heist':()=>import('./heist-game.mjs'),
  'many-crowns':()=>import('./march-game.mjs'),
  'pronoun-hide':()=>import('./spotlight-game.mjs'),
  'tense-tracks':()=>import('./tense-game.mjs'),
  'comma-cafe':()=>import('./cafe-game.mjs'),
  'conjunction-crossing':()=>import('./hinge-game.mjs'),
  'royal-rewrite':()=>import('./rewrite-game.mjs'),
  'quill-crown':()=>import('./quill-game.mjs'),
  'rhyme-harbor':()=>import('./rhyme-game.mjs'),
  'syllable-springs':()=>import('./syllable-game.mjs'),
  'meaning-mirror':()=>import('./meaning-game.mjs'),
  'headline-hunt':()=>import('./reporter-game.mjs'),
  'unfinished-guide':()=>import('./field-guide-game.mjs'),
  'firefly-fingers':()=>import('./perch-game.mjs'),
  'shift-lift':()=>import('./perch-game.mjs'),
  'spacebar-skaters':()=>import('./type-scenes-game.mjs'),
  'backspace-smith':()=>import('./type-scenes-game.mjs'),
  'storm-signal':()=>import('./type-scenes-game.mjs'),
  'ribbon-loom':()=>import('./type-scenes-game.mjs'),
  'echo-telegraph':()=>import('./type-scenes-game.mjs'),
  'printing-house':()=>import('./printing-game.mjs'),
  'cropling-conveyor':()=>import('./conveyor-game.mjs'),
  'wind-tunnel':()=>import('./tunnel-game.mjs'),
  'automaton-apprentice':()=>import('./automaton-game.mjs'),
  'sand-table':()=>import('./sand-game.mjs'),
  'living-latin':()=>import('./living-game.mjs'),
  'lost-front-page':()=>import('./front-game.mjs'),
  'ninth-banner':()=>import('./banner-game.mjs'),
  'great-exhibition':()=>import('./exhibition-game.mjs'),
  'root-raiders':()=>import('./roots-game.mjs'),
  'one-year':()=>import('./gallery-game.mjs'),
  'timekeeper-sundial':()=>import('./sundial-game.mjs'),
  'before-headlines':()=>import('./headlines-game.mjs'),
  'forum-echoes':()=>import('./forum-game.mjs'),
  'two-diaries':()=>import('./diaries-game.mjs'),
  'courier-cases':()=>import('./courier-game.mjs'),
  'whose-footsteps':()=>import('./footsteps-game.mjs'),
  'mosaic-colors':()=>import('./mosaic-game.mjs'),
  'map-beneath':()=>import('./map-beneath-game.mjs'),
  'one-and-many':()=>import('./gate-game.mjs'),
  'invention-relay':()=>import('./invention-game.mjs'),
  'who-chased-whom':()=>import('./chase-latin-game.mjs'),
  'museum-mystery':()=>import('./museum-game.mjs'),
  'salve-market':()=>import('./market-game.mjs'),
  'archive-midnight':()=>import('./archive-game.mjs'),
  'treasure-trail':()=>import('./math-trips-game.mjs'),
  'ratio-rush':()=>import('./math-trips-game.mjs'),
  'function-summit':()=>import('./math-trips-game.mjs'),
  'royal-atlas':()=>import('./atlas-game.mjs'),
  'cropling-crates':()=>import('./crates-game.mjs'),
  'runaway-stage':()=>import('./stage-game.mjs'),
  'pause-for-applause':()=>import('./applause-game.mjs'),
  'bell-mystery':()=>import('./bell-game.mjs'),
  'two-true-clues':()=>import('./clues-game.mjs'),
  'lantern-line':()=>import('./lantern-game.mjs'),
  'sound-garden':()=>import('./garden-game.mjs'),
  'crown-count':()=>import('./crown-game.mjs'),
  'number-slasher':()=>import('./slasher-game.mjs'),
  'keys-of-the-kingdom':()=>import('./keys-game.mjs'),
  'castle-climb':()=>import('./climb-game.mjs'),
  'royal-architect':()=>import('./architect-game.mjs'),
  'royal-orders':()=>import('./orders-game.mjs'),
  'jesters-mixup':()=>import('./jester-game.mjs'),
  'royal-codebreaker':()=>import('./codebreaker-game.mjs'),
  'tallys-treasury':()=>import('./treasury-game.mjs'),
  'drawbridge-logic':()=>import('./drawbridge-game.mjs'),
  'royal-parade':()=>import('./parade-game.mjs'),
  'clockwork-workshop':()=>import('./workshop-game.mjs'),
  'equation-forge':()=>import('./forge-game.mjs'),
  'cloud-isles':()=>import('./isles-game.mjs'),
  'sleeping-city':()=>import('./city-game.mjs'),
  'word-winch':()=>import('./winch-game.mjs'),
  'letter-run':()=>import('./letter-game.mjs'),
  'goose-chase':()=>import('./goose-game.mjs')
};
async function route() {
  const hash=location.hash.slice(1)||'library';
  if(hash===visit) return;
  const version=++routeVersion;
  const q=quests.find(item=>hash==='play/'+item.id);
  const page=q?'play':hash==='progress'?'progress':'library';
  // #library/<subject> picks a tab and remembers it; plain #library reopens the last tab.
  const tab=hash.startsWith('library/')&&subjects.find(s=>'library/'+s.id===hash);
  if(tab) subject=tab;
  else if(page==='library'&&hash!=='library') subject=subjects[0];
  stopCarousel?.();
  musicButton.before(narratorButton);
  player?.destroy?.();
  narratorButton.hidden = !openNarration(q?.id);
  // Each game has its own theme; the library and progress pages share the arcade's.
  setGameSound(true);
  setTheme(q?null:'royals-arcade');
  activeQuest=q;
  player=null;
  visit=hash;
  document.querySelectorAll('[data-page]').forEach(link=>{
    if(link.dataset.page===page) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  });
  document.querySelector('.foot').hidden=page==='play';
  document.title=(q?q.title+' · '+q.area+' · ':page==='progress'?'My progress · ':subject.name+' · ')+'Royals Arcade';
  if(q) {
    main.innerHTML='<p role="status">Opening quest…</p>';
    const { launchQuest } = await (gameModules[q.id] || (()=>import('./play.mjs')))();
    if(version!==routeVersion) return;
    player=launchQuest(main,q,{
      onExit:()=>{location.hash='library/'+q.subject;},
      onComplete:score=>{saveScore(q.id,score); feedback('victory');}
    });
    // Game headings share a back button followed by the title.
    if (gameModules[q.id]) {
      const label=document.createElement('span');
      label.className='game-area';
      label.textContent=q.area;
      label.style.setProperty('--color',q.color);
      main.querySelector('h1')?.before(label);
    }
    // After launch, so a game whose own sound is off never starts its theme.
    positionNarrator();
    setTheme(q.theme||q.id);
    welcome();
  }
  else if(page==='library') library();
  else progressView();
  window.scrollTo(0,0);
}
// The music button in the top bar turns every theme on or off, and stays as it was set on this device.
const narratorButton=document.querySelector('[data-narrator]');
function showNarration() {
  const on=narrationEnabled();
  narratorButton.innerHTML=icon('book');
  narratorButton.setAttribute('aria-pressed',String(on));
  narratorButton.title=on?'Narrator on':'Narrator off';
}
narratorButton.addEventListener('click',()=>{setNarration(!narrationEnabled());showNarration();});
showNarration();
const musicButton=document.querySelector('[data-music]');
// On short screens some games hide the arcade header. Keep the same
// toggle and keyboard focus order by placing it beside the game controls.
function positionNarrator() {
  if (narratorButton.hidden) return;
  const control = main.querySelector('[data-action="sound"], .cc-pause');
  const target = control && !musicButton.closest('.mast').offsetHeight ? control : musicButton;
  if (narratorButton.nextElementSibling !== target) target.before(narratorButton);
}
window.addEventListener('resize',positionNarrator);
function showMusic() {
  const on=musicEnabled();
  musicButton.innerHTML=icon(on?'music':'musicOff');
  musicButton.setAttribute('aria-pressed',String(on));
  musicButton.title=on?'Music on':'Music off';
}
musicButton.addEventListener('click',()=>{setMusic(!musicEnabled());showMusic();});
showMusic();
document.querySelector('.skip').addEventListener('click',event=>{
  event.preventDefault();
  main.focus();
});
document.querySelector('.mast').addEventListener('click',event=>{
  const link=event.target.closest('a[href^="#"]');
  if(!link || !player || !player.requestExit || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  event.preventDefault();
  player.requestExit(()=>{location.hash=link.hash;});
});
main.addEventListener('click',event=>{
  const choice=event.target.closest('[data-filter]');
  const clear=event.target.closest('[data-clear-filters]');
  if(choice||clear){
    const selection=filters.get(subject.id);
    if(clear) {selection.type='all';selection.grade='all';}
    else selection[choice.dataset.filter]=choice.dataset.value;
    drawCards();
    if(clear) main.querySelector('[data-filter="type"]').focus();
  }
});
const generalHelp = modal.querySelector('ol').innerHTML;
const crownHelp = [
  'Read the equation. Move Leo left or right with the arrow keys or the movement buttons.',
  'Jump with Space or the Jump button. Land on ledges to climb higher, then jump into the matching number. A wrong number returns you to your takeoff spot.',
  'Fill all five power slots, approach the gate, then press X or tap Blast. Each first-try match earns 10 XP when the gate breaks.'
];
const slasherHelp = [
  'Read the equation at the top. Number medallions are tossed up into the arena.',
  'Swipe across the medallion with the answer using your finger or mouse. You can also type the number and press Enter.',
  'Each answer scores 100 points, plus up to 100 more the faster you slash it before the clock runs down.',
  'A wrong slash costs one of your three crowns. Solve five equations to clear the level. Each first-try slash earns 10 XP.'
];
const keysHelp = [
  'Choose Page for grades 2–3 or Knight for grades 4–5, then begin a chapter.',
  'Rest your fingers on the home row. Type the glowing letter; the keyboard below shows which finger to use.',
  'Every correct key moves Leo’s story forward. A wrong key just flashes red, so slow down and try again.',
  'Finish a chapter to earn up to three stars. Stars and XP come from keys typed right on the first try.'
];
const climbHelp = [
  'Each tower is a big dungeon of stone platforms joined by stairs, with monsters, swords, potions and treasure chests. Leo’s power is the blue number above him.',
  'Tap a platform to send Leo there. He beats a monster only if its number is lower than his power, and then its number is added to his.',
  'Swords add to Leo’s power and potions multiply it. In Dragon Keep, work out each monster’s multiplication or division fact first.',
  'Open chests for gold, then spend it at Tally the owl’s shop on swords, potions and shields. A shield blocks one monster that is too strong.',
  'In the Crystal Mines, splitting crystals break a monster into equal pieces. Tap a crystal in Leo’s pack, then a monster: if one piece is lower than Leo’s power, he beats every piece and gains the whole number.',
  'In the Mossy Temple Ruins, monsters show a subtraction: work it out before you pick a fight. Cursed idols take power away but guard golden relics worth more, and stepping on a carved sun plate opens a secret room.',
  'In the Frozen Crypt, frozen monsters show only a rounded number: about 40 is anything from 35 to 44. Fight one only when its biggest number is lower than Leo’s power, or melt the ice with a torch to see the real number. Leo slides down icy chutes until something stops him.',
  'In the Sunken Library, monsters show page puzzles like 2 + 3 × 4. Work out brackets first, then multiply and divide, then add and subtract: 2 + 3 × 4 = 2 + 12 = 14. The tide rises every few moves and carries off any treasure chest it reaches, so open the low chests early.',
  'In the Clockwork Tower, some monsters show a count like 5, 10, 15, ?. Find the jump between the numbers and take one more: the answer is 20. Number gates open only when Leo’s power fits their sign: Even, Odd, or a count like 5s (5, 10, 15…). The turning bridges swing to their other platform every few moves; the gear counter shows how many are left.',
  'Leo can only walk past monsters he has beaten. Drag the dungeon, or use the mouse wheel, to look around the castle.',
  'Beat the boss at the top to rescue Dot. A monster with a bigger number knocks Leo back down the stairs: he keeps his progress, but only towers cleared without a knock-back earn 10 XP.'
];
const architectHelp = [
  'Each day, villagers ask Leo to build something on the village plot. Drag across the squares to mark out a rectangle, or use the Across and Down buttons, then press Build.',
  'Farm Fields is about perimeter: a pen takes one fence piece for every square along its edge, so add up all four sides. A pen 3 across and 4 down takes 3 + 4 + 3 + 4 = 14 pieces.',
  'Market Square is about area: a floor takes one tile for every square inside. Rows × tiles in each row: 3 rows of 4 make 12 tiles.',
  'Castle Courtyard mixes both: the same area can need more or less wall, and squarer shapes need the least wall and hold the most room.',
  'Each night, Tally the owl calls out where a monster is. Drag on the field or use the arrow buttons to turn the ballista to that angle on the protractor, then press Fire. Acute angles are less than 90°, a right angle is 90° and obtuse angles are more.',
  'Leo counts every tile and fence piece as he builds, so you can check the sum. A wrong build comes down and you can try again, with a tip after two tries. Finish a day with no mistakes for 10 XP.'
];
const ordersHelp = [
  'Tap order cards to line them up in the Orders row, then press Run. Leo plays the cards in order, and each card lights up as he does it.',
  'Step moves Leo one square the way his gold arrow points. Left and Right turn him on the spot, as if you were walking in his boots. Jump hops over a pit, Swing scares off a monster and Open opens a door: Leo must be facing it.',
  'The gold marker shows where your next card goes. Tap a card to put the marker after it, press Remove to take away the card before the marker, or use the arrow buttons to move the marker.',
  'Repeat plays the cards inside it again and again: tap its number to change how many times. A spell is a row of cards with one name: each Cast card plays the whole spell. If checks the square in front of Leo and runs “do” or “otherwise”.',
  'If something goes wrong, the card that caused it turns red. Press One order to play your cards one at a time and find the mistake. After three tries, Show me can fill in an answer.',
  'Rescue Dot with the crown number of cards or fewer to earn a crown and 10 XP. Each chapter has 5 rooms.'
];
const jesterHelp = [
  'Each room starts with the jester’s orders, and he has played a trick on them. Press Run to watch Leo try: the card where he goes wrong turns red.',
  'Fix the trick: tap a card to put the gold marker after it, then press Remove to take it away, or tap a card below to add it at the marker. Tap a Repeat number or an If check to change it.',
  'The Changes counter shows how many cards you have changed from the jester’s. Fix a room with the crown number of changes or fewer to earn a crown and 10 XP. Start over brings back the jester’s cards.',
  'Press One order to play the cards one at a time and find the mistake. After three tries, Show me can fill in the fix.',
  'The four chapters match Royal Orders: moves, Repeat, spells and If. Each chapter has 5 rooms.'
];
const codebreakerHelp = [
  'Each chapter is a different kind of code, with 5 puzzles. Pick a chapter on the start screen.',
  'Picture Codes: a code like 2 red, 3 gold means two red squares, then three gold ones, from left to right. Pick a colour and tap or drag across the squares to paint them, then press Hang it.',
  'Lantern Numbers: each lantern is worth the number under it. A signal is the lit lanterns added up. Light the biggest lantern that fits first. For words, A is 1, B is 2, up to Z is 26.',
  'Roman Scrolls: every letter moved the same number of places along the alphabet. Turn the code wheel to that shift. To decode, find the scroll letter on the inside ring and read the letter outside it.',
  'The Spy’s Grid: check tiles make every row and column hold an even number of gold tiles. If one tile flips, its row and its column turn odd, and they cross at the flipped tile.',
  'Solve a puzzle with no mistakes to earn a crown and 10 XP. After two misses you get a tip, and after three, Show me can show the answer.'
];
const treasuryHelp = [
  'Each chest is a variable: a name that holds one number. An order like Gold = Gold + 2 takes what is in Gold, adds 2 and puts the answer back in Gold. Gold = 5 empties the chest and puts in exactly 5.',
  'In trace puzzles, tap a box and type what is in the chest after that line, or at the end. Press Check, and watch the orders run.',
  'Gems = Gold puts a copy of Gold’s number into Gems. Changing Gold later doesn’t change Gems. To swap two chests, use the Spare chest to hold one number.',
  'In build puzzles, tap line cards to write orders, then press Run. Tap × to take a line away. Match Tally’s list in the crown number of lines for a crown.',
  'Repeat runs its lines again and again. Each time round is called a pass.',
  'Get a trace puzzle right first time for a crown and 10 XP. After two misses you get a tip, and after three, Show me can show the answer.'
];
const drawbridgeHelp = [
  'Power flows from the levers along the wires, through gates, to the drawbridge, lamps and the alarm. Gold wires have power.',
  'NOT flips power: no power in gives power out. AND gives power only when both wires have power. OR gives power when either wire does, or both.',
  'Lever puzzles: tap levers to flip them so every sign matches, then press Test. Work it out before you test!',
  'Socket puzzles: tap each empty socket to choose a gate. Test every way tries every lever setting against the rule, row by row.',
  'Truth tables: tap the bridge cell in each row to show Down or Up, then press Check.',
  'Get a puzzle right on the first test for a crown and 10 XP. After two misses you get a tip, and after three, Show me can show the answer.'
];
const paradeHelp = [
  'Line Up: tap ⇄ between two knights to swap them, until they stand from shortest to tallest.',
  'The crown number for Line Up is how many pairs are out of order. Only swap when the left knight is taller.',
  'Hidden Heights: tap ? to peek at two neighbours. If the left one is taller, they swap. When every pair shows <, the line is sorted.',
  'Find the Crown: chest numbers go up from left to right. Open the middle chest of the ones still lit, and half of them fade away.',
  'Two Lines Meet: each line is already sorted. Tap the line whose front knight is shortest to send that knight into the parade.',
  'Finish within the crown number for a crown and 10 XP. After two misses you get a tip, and after three, Show me can show the answer.'
];
const workshopHelp = [
  'Each rule says: when something happens, do something. Tap a ? to choose what goes there, then press Start.',
  'Dot walks one tile every tick. Stepping on a plate is an event, and so are the bell ringing and the lamp lighting up.',
  'The bell rings one tick after a rule rings it, so one rule can set off another, like dominoes.',
  'Wait holds a rule back for some ticks. Spring gates snap shut two ticks after they open, so count the tiles!',
  'A rule with “if” only works when its check is true. The same bell can do different things when the lamp is dark or lit.',
  'Get Dot home on the first Start for a crown and 10 XP. After two misses you get a tip, and after three, Show me can fill in the rules.'
];
const forgeHelp = [
  'The forge scale is an equation. Each sealed crate holds the same number of iron ingots, and that number is x.',
  'Every tool works on both pans at once, so the scale stays level. Pick a tool, then a number.',
  'The tongs take ingots off and the bellows blow them on (subtract and add). The hammer splits each pan into equal piles (divide), and the hook lifts crates off both pans.',
  'Lifting charms are worth −1. An ingot that lands on a charm cancels it out.',
  'Get one crate standing alone to crack it open and forge a piece of Leo’s armor. In Master Smith, choose each step as algebra, then check your answer.',
  'Open the crate in the fewest moves with no mistakes for a crown and 10 XP. After two misses you get a tip, and after three, Show me can show the moves.'
];
const islesHelp = [
  'Pick any isle on the map. Finish its five parts to win its flame, and light all four flames to open the storm.',
  'Windrider Pass: the ship’s height is a number, with the cloud tops at 0. Pick the gust that carries it to the gold sign. To cross zero, count to 0 first, then keep going. Cutting a −4 stone loose lifts the ship 4: that is why 3 − (−4) = 7.',
  'Potion Locks: pour flasks until the water meets the gold line exactly. To add fractions, make the bottoms match first: 1/2 + 1/4 = 2/4 + 1/4 = 3/4. Tap a flask you have poured to take it back.',
  'Serpent Bay: the shore is a number line. Round the numbers, work out about how much, then throw to that spot. Close counts!',
  'Rune Vault: set the stones so the sum makes the door’s number. Work out ( ) first, then × and ÷, then + and −, from left to right.',
  'The storm has five walls, with a round from each isle. The last one is from the isle that gave you the most trouble.',
  'Calm waits for you. In Brisk and Storm, a storm front follows you, so answer before it catches up.',
  'Three clean answers in a row make the numbers harder, and two misses make them easier. Each isle remembers its own step.',
  'Finish a part with no misses for a crown and 10 XP. After two misses you get a tip, and after three, Show me can do it for you.'
];
const gooseHelp = [
  'Pick any place on the map. Finish its five parts to find its clue. All four clues start the chase.',
  'Balloon Fair: pop balloons to load the cart. In 47 the 4 means 4 tens and the 7 means 7 ones. Ten ones tie up into a ten by themselves. Tap a pile to take one back, then ring the bell.',
  'Sum Mill: turn the stones until the row is true, then pull the lever. The = sign means both sides are the same amount, so 12 = 7 + 5 is fine too.',
  'Beanstalk: leap through the gap where Leo’s number belongs. The open side of &lt; and &gt; faces the bigger number. When a number is right in the middle, round up.',
  'Tick-Tock River: the short hand is the hour. The long hand counts minutes by fives, so on the 3 it means 15. Bumping a log only gets you wet.',
  'After That Fox: each right answer is a leap. The last dash is from the place that gave you the most trouble.',
  'In Stroll, everything waits for you. In Trot and Downpour a rain cloud comes while you think.',
  'Use the book button to turn narration on or off. Press “Read to me” to replay a story page or question.',
  'Keys: number keys answer, or use the arrow keys and Enter. Each place lists its own keys under the game.'
];
const cityHelp = [
  'Pick any district on the map. Finish its five parts to win its winding key. All four keys open the Great Heart.',
  'Scarab Falls: work out the missing number, then spray every scarab that doesn’t have it. For ▢ × 7 = 56, ask what 56 ÷ 7 is. Leave the right one alone and it marches in.',
  'Lantern Lanes: a multiple of 6 is a number you say when you count by 6. A factor of 24 divides it evenly. A prime has exactly two factors, 1 and itself. Tap a lamp that fits and Leo walks over to light it.',
  'Bumping into a sleepwalking sentry sends Leo back to the gate, but it never costs you the crown.',
  'Gear Tower: gears pass on their teeth. 24 teeth × 3 turns = 72 teeth, so an 8-tooth gear turns 72 ÷ 8 = 9 times, and the lift climbs 9 floors.',
  'Toymaker’s Row: find what changes from one toy to the next, then build the missing one. To jump far ahead, count the steps: toy 10 is 9 steps after toy 1.',
  'The Great Heart takes a round from each district. The last one is from the district that gave you the most trouble.',
  'In Calm, everything waits for you. In Brisk and Sandstorm the scarabs and sentries keep moving, and sand pours in while you think.',
  'Three clean answers in a row make the numbers harder, and two misses make them easier. Each district remembers its own step.',
  'Finish a part with no misses for a crown and 10 XP. After two misses you get a tip, and after three, Show me can do it for you.'
];
const letterHelp = [
  'Pick a route on the map. Finish its five miles to win its postmark, and four postmarks open the last route: the Great Blot.',
  'Rest your fingers on A S D F and J K L ; and feel for the bumps on F and J. After every key, your finger goes back home.',
  'Leo’s paws show which finger to use. Things on the ground are for your left hand, and things in the air are for your right.',
  'Just keep typing! Leo waits for the right key, so you never need Backspace. If you type ahead, he runs faster.',
  'For a capital or a mark like ? or &amp;, hold Shift with the hand that isn’t pressing the key.',
  'In Stroll, nothing chases you. In Trot and Gallop the ink follows at a speed that suits yours. A splash only costs you your streak.',
  'Get 95% of the keys right first time for a crown and 10 XP. Go slowly to begin with. Speed comes by itself!',
  'The Post Book on the map keeps your best for every mile, and shows which keys to practice. Those keys turn up more often.',
  'No keyboard? Tap the keys on the screen.'
];
const winchHelp = [
  'Help Dot cross the valley. At each stop, make two words and follow one short direction.',
  'Look at the picture or press Hear word. Change the outlined letter by picking a tile, then press Lift. Press the same tile again to undo.',
  'Read the ticket and choose the picture it asks for. Read to me will say the ticket aloud.',
  'Try again as often as you like. Hints, a missed answer or hearing the ticket make this a practice stop. Hearing a target word is always free.',
  'Earn a crown and 10 XP for each stop you solve on your own. Finish all five to save your score.'
];
const questHelp = {
  'coastline-carousel':["Match the globe to the gold chart and launch from the coast.","Move one square at a time. Follow the buoys in order, then dock in the ocean."],
  'capital-express':["Drag the ring to the country and fly across the border.","Land at the capital. Collect a dropped bag to fly again."],
  'grid-glider':["Drag the two rails until their shadow reaches the landing pad.","Launch your glider. Adjust either rail and try again."],
  'river-road':["Trace the lowest neighboring heights from the spring.","Release the leaf to compare paths. Change a ridge to redirect the water."],
  'pack-planet':["Read the temperature and rainfall for the highlighted month.","Drag clothing and kit onto each sled. Check the forecast for a change."],
  'midnight-mailboat':["Turn the clock to set the Tuesday departure in UTC.","Check travel times, local offsets and dates. Send mail when all three ports will open."],
  'beyond-atlas':["Switch map layers. Trace a trail from camp through the diamonds to the flag.","Choose a safe crossing and travel. Tap any earlier square to revise your trail."],
  'where-build':["Place the home on a numbered plot. Add a garden or connect the water and road.","Test the town. Move buildings or change the route if the flood reaches them."],
  'apostrophe-heist':["Tap a metal letter to eject it or slide an s into place.","Tap a brass letter to stamp after it. Print and check the result."],
  'many-crowns':["Move performers into line by dragging or tapping.","Turn the crank to change the verb, then watch the parade march."],
  'pronoun-hide':["Drag a ribbon to an actor or prop. Tap to switch a light on or off.","If two actors hear the same cue, replace the pronoun with a name."],
  'tense-tracks':["Drag the engine to a day or tap a station. Tap a car to repair its verb.","Turn the wheel or change the helping word. Read the diary before departing."],
  'comma-cafe':["Drag a pause onto a word or tap it to mark the gap after it.","Separate the list items and set off a name when you speak to someone."],
  'conjunction-crossing':["Swap the banks to change which event comes first.","Turn the hinge to connect the events and send the cart across."],
  'royal-rewrite':["Tap a word patch and the gap it belongs in. Swap lines with the numbered handles.","Send Dot on her way. Keep the working directions and repair the line where she stops."],
  'quill-crown':["Frame spoken words with quotation marks and attach the script to its speakers.","Start a new paragraph when the speaker changes. Listen, punctuate and perform."],
  'rhyme-harbor':["Tap the boat and docks to hear their words. Drag the boat or steer with arrows.","Cast a line, listen to the endings, and reel in the boat."],
  'syllable-springs':["Listen to the word. Raise one stone with each beat.","Hear the word in parts or remove the last stone. Test the path with Dot."],
  'meaning-mirror':["Move both pictures to their frames and turn the mirror toward the story.","Mark the clue by tapping its first and last words."],
  'headline-hunt':["Pan the camera and capture the main story.","Place two details and give the unrelated picture its own sidebar."],
  'unfinished-guide':["Pin the sources that support this journey. Check when each one was made.","Trace the route from Dot to the flag. Revisit a square to repair the trail."],
  'firefly-fingers':["Follow the letter trail on the glowing keys.","Return each finger to the home perch shown above the keyboard."],
  'shift-lift':["Hold the opposite Shift to stamp a capital. On screen, tap L Shift or R Shift first.","Release Shift before stamping a lowercase letter."],
  'spacebar-skaters':["Use spaces to divide the words into lanes.","Move the cursor to repair cracks in the ice, then glide."],
  'backspace-smith':["Move with the arrows. Delete lifts the next tile.","Use Backspace to lift the previous tile. Type the replacement."],
  'storm-signal':["Match every digit and symbol in the signal.","Move the cursor to redirect the beam with one correction."],
  'ribbon-loom':["Type each pattern at a comfortable pace.","Look for loose loops and return to the first tangled stitch."],
  'echo-telegraph':["Type in lowercase. Use the reels to hear individual words.","Tap Transcript to read the message. Fix any slips before sending."],
  'printing-house':["Compare each proof with the copy. Find slip moves to the first error.","Reorder lines at the layout desk and widen the final edition to fit."],
  'cropling-conveyor':["Start counting at zero. Choose an operation and tap a tray to program it.","Step through the commands to see how the tray numbers change."],
  'wind-tunnel':["Adjust the wing and thrust rules for each gust.","Follow the ghost trail to fix a missed gate. Reuse your program in a new wind."],
  'automaton-apprentice':["Select a sensor, then connect it to a station on the diagram.","Step through your connections and repair any loops. Run to resume."],
  'sand-table':["Raise or dig one layer with a tap. Drag to rake a path.","Flood the tray to see where the tide reaches. Use Undo to change your last stroke."],
  'living-latin':["Move each word to the actor it names. Use the endings and the time wheel to stage the action.","Preview the story, then play all the pages. You can reopen a page and repair one link."],
  'lost-front-page':["Mount a picture and read the dated records. Use the flag, date wheel or evidence reel for each block.","Pull a proof, then repair the blank blocks. The printed lines keep their source links."],
  'ninth-banner':["Visit all four districts. Use the words on each note to stage the scene.","Select a route marker to revisit a witness. Send Leo when the whole trail is ready."],
  'great-exhibition':["Move a replica onto an open tile. Attach the dated record that explains it.","Plan a walk with room to pass every case. Start the tour to see the models work."],
  'root-raiders':["Clear the soil, then drag a branch to a trunk or tap each in turn.","Tap a graft to prune it. Pump water through the tree to test your work."],
  'one-year':["Adjust the two construction timelines using the dates on each exhibit.","Turn the year drum and take a picture. Look for a gap when the dates do not overlap."],
  'timekeeper-sundial':["Turn the shadow or use the arrows to change the Latin tense.","Drag the ends of the ribbon across the numbered beats. Rehearse the scene, then play it."],
  'before-headlines':["Drag a cord from a cause to its effect or tap the two pictures in order.","Lift a cord to change it. Mark uncertain evidence with a dotted cord, then pull the press handle."],
  'forum-echoes':["Tap or sweep across the singers.","Set the verb from the speaker’s point of view, then conduct."],
  'two-diaries':["Match clocks on both sides of the square.","Frame the cart in both windows, even when an obstacle hides its cargo."],
  'courier-cases':["Slide the wax seal to the owner and the chute to the recipient.","Read the endings even when the names switch places."],
  'whose-footsteps':["Drag exhibits to the event map in date order.","One trail runs backward. Play the tour to see events in order."],
  'mosaic-colors':["Line the marked gap up with the top arrow.","Carve a matching adjective ending and slide in the tile."],
  'map-beneath':["Match the star, tower and house on two surveys.","Trace the old road and stamp dated evidence in Boston."],
  'one-and-many':["Turn a brass wheel to change a label from one to many.","Slide the divider to share the wagons between two gates."],
  'invention-relay':["Slide the axles to close each gap and turn the crank.","Fit new parts and watch the blue wheel change direction and speed."],
  'who-chased-whom':["Turn the name rings. Give one actor –a and the other –am.","Swap their words and watch who follows whom."],
  'museum-mystery':["Turn the cylinder and set the height of the stamp.","Roll it across the clay. Match every surviving mark."],
  'salve-market':["Drag or tap a stall to load the cart.","Read each order and count baskets. Tap a different cart to change customers."],
  'archive-midnight':["Move the markers to put each event in its year.","Use View to rewind. Play the timeline and restore the records."],
  'treasure-trail':["Study the inner ring. Split it if the map calls for smaller pieces.","Light or erase outer slices and unlock the cache."],
  'ratio-rush':["Drag the handle to change your measurement. Watch the groups change.","Launch the raft. If you miss the flag, adjust your setting and try again."],
  'function-summit':["Drag the gold anchor or move it with the arrows.","Set both coordinates and climb. The green dot marks the function at your x."],
  'royal-atlas':["Rotate north to the top and place the four dock symbols.","Draw the course from port or use the arrow keys. Undo retraces one leg."],

  'cropling-crates':["Drag or tap each matching friend into a crate. Tap a packed friend to return it.","Look at the shapes to find what comes next."],

  'runaway-stage':["Try Free rehearsal to experiment.","Load the actor, action and motion into the marked slots. Rehearse and set each cue."],

  'pause-for-applause':["Swap words to match the script. Tap or drag a mark and hear the line.","Set the last beat to level, rising or strong. Perform when it matches."],

  'bell-mystery':["Pin a phrase from the witness or workshop notes.","Move the slider to the event. Arrange cards and test the echo on the last night."],

  'two-true-clues':["Pin each useful note to both matching neighbors.","Leave the general note blank. Repeat a link to remove it, then press Solve."],

  'lantern-line':["Choose a station. Light all four to open Last Light.","Build the whole label or load the pictures in order. Tap a tile to unload it.","Complete five deliveries at each stop. Help still lights a station."],
  'sound-garden':["Listen to all three picture names. Tap an ear to hear just one.","Drag the matching pictures into the pots or tap them to plant. Tap Water.","Grow five flowers. Use Hint or turn off sound to practice with pictures."],
  'word-winch':winchHelp,'goose-chase':gooseHelp,'letter-run':letterHelp,'sleeping-city':cityHelp,'cloud-isles':islesHelp,'crown-count':crownHelp,'number-slasher':slasherHelp,'keys-of-the-kingdom':keysHelp,'castle-climb':climbHelp,'royal-architect':architectHelp,'royal-orders':ordersHelp,'jesters-mixup':jesterHelp,'royal-codebreaker':codebreakerHelp,'tallys-treasury':treasuryHelp,'drawbridge-logic':drawbridgeHelp,'royal-parade':paradeHelp,'clockwork-workshop':workshopHelp,'equation-forge':forgeHelp};
document.querySelectorAll('.help-icon,.help-link').forEach(button=>button.addEventListener('click',()=>{
  const lines = questHelp[activeQuest?.id];
  modal.querySelector('ol').innerHTML = lines ? lines.map(line=>'<li>'+line+'</li>').join('') : generalHelp;
  modal.showModal();
}));
modal.addEventListener('click',event=>{if(event.target===modal && !event.target.closest('button')){const b=modal.getBoundingClientRect();if(event.clientX<b.left||event.clientX>b.right||event.clientY<b.top||event.clientY>b.bottom)modal.close();}});
window.addEventListener('hashchange',event=>{
  const fromLibrary=/#library(\/|$)/.test(new URL(event.oldURL).hash||'#library');
  route();
  // Switching subject tabs keeps focus on the tab bar; other page changes move focus to the page.
  const tab=fromLibrary&&visit.startsWith('library')&&main.querySelector('.subjects [aria-current]');
  if(tab) tab.focus({preventScroll:true});
  else if(!activeQuest) main.focus({preventScroll:true});
});
window.addEventListener('storage',e=>{if(e.key===key){progress=readProgress();updateXP();if(visit==='progress')progressView();}});
updateXP();
route();
