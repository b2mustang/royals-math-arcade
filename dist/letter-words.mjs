// Everything there is to type in Leo's Letter Run. Each list only uses the keys its mile has taught, which
// docs/letter-run/check-letters.mjs makes sure of.
const list = text => text.trim().split(/\s+/);
const lines = text => text.trim().split('\n').map(s => s.trim());

// The Rooftops: words. Home row, then the top row too, then every letter, then capitals, then long ones.
export const WORDS = [
  list(`ask all add dad sad had lad gas fall hall half glad glass flag flask flash dash salad shall slash alfalfa salsa
    saga flags halls falls lads`),
  list(`apple tiger tree water street house paper pirate letter write post party quiet jelly kettle puppy guitar feather
    yellow treat sister father forest little whale tower royal hero poet story quilt taste light tulip juggle whistle
    eagle great happy pretty people jewel gate road parade`),
  list(`lamb lion castle dragon ribbon button candle bridge blanket pumpkin acorn wizard puzzle zebra cabbage velvet
    backpack banjo mailbox kingdom muffin rocket window garden monkey pencil basket jacket village dolphin mango
    number animal helmet lantern chicken jumbo oxen fizzy cozy moon barn`),
  list(`Leo Tally Rosa Bramble Finn Ivy Nell Hal Pip Tom June Quill Mabel Monday Tuesday Friday Sunday January
    April July August October Texas London Paris Egypt Rome Africa Asia Canada Mexico Japan Kenya Brazil Earth Mars`),
  list(`adventure butterfly umbrella messenger delivery friendly beautiful because favorite different yesterday
    wonderful chocolate envelope postcard invisible important celebrate dinosaur telescope vegetable breakfast
    neighbor knowledge snowflake lighthouse marvelous courageous thunderstorm jellyfish`)
];

// The Crystal Mine: phrases, then sentences.
export const SENTENCES = [
  lines(`a lad had a flag
    ask a glad dad
    dad had a salad
    a sad lad shall ask
    all lads had salsa
    a flash; a glass falls
    half a flask; half a glass
    a glad lass had a flask
    dash; add a flag
    dad has a gala hall`),
  lines(`the tired tiger slept
    pour the hot water
    a purple tiger told a joke
    write to your sister today
    hop up the stairs together
    a pirate lost his yellow hat
    the little puppy likes jelly
    the quiet owl flies at dusk
    tell your father a story
    the royal letter is here at last
    we ate apple pie outside
    put the letter there`),
  lines(`the lamb naps on the mailbag.
    six foxes jump over a log.
    bring bread, milk, and jam.
    a cozy cat can knit six vests.
    the dragon mixed a cup of cocoa.
    zip up your coat, it is cold.
    my boat has a very big blue sail.
    five wizards baked a dozen buns.
    calm waves carry the boat home.
    a brave knight can also be kind.`),
  lines(`Owls can see well in the dark.
    An octopus has three hearts.
    A group of lions is called a pride.
    A baby goat is called a kid.
    The Nile flows north through Egypt.
    Jupiter is the largest planet.
    Honey bees dance to show the way to flowers.
    Bats are the only mammals that truly fly.
    Antarctica is the coldest continent.
    Penguins cannot fly, but they swim very well.
    Camels once carried mail across the desert.
    The first postage stamp cost one penny.
    A pigeon can find its way home from far away.
    Sound travels faster in water than in air.
    The Moon has no wind to blow away footprints.`),
  lines(`What has hands but can't clap? A clock!
    What gets wetter as it dries? A towel!
    What has a neck but no head? A bottle!
    What has words but never speaks? A book!
    What goes up but never comes down? Your age!
    What has one eye but can't see? A needle!
    What has keys but can't open a door? A piano!
    What building has the most stories? The library!
    What sees the world from one corner? A stamp!
    "Who goes there?" asked Tally.
    "All aboard!" said Leo. "Hold on tight!"
    "Is it my birthday?" asked Little Pip.
    Don't forget the stamp!`)
];

// Market Street: who lives there, what they say when their mail comes, and the streets.
export const NEIGHBORS = [
  {id:'baker-rosa', name:'Baker Rosa', thanks:'My new recipe! Come back for a bun.'},
  {id:'captain-rook', name:'Captain Rook', thanks:'Right on time, courier!'},
  {id:'farmer-bramble', name:'Farmer Bramble', thanks:'My seeds! I can start planting.'},
  {id:'fishmonger-finn', name:'Pondkeeper Finn', thanks:'A postcard from the sea!'},
  {id:'gardener-ivy', name:'Gardener Ivy', thanks:'An invitation! How lovely.'},
  {id:'goatherd-nell', name:'Hopperherd Nell', thanks:'Quick, before a Leekhopper lands on it!'},
  {id:'grocer-hal', name:'Grocer Hal', thanks:'You are faster than a hedgehog!'},
  {id:'little-pip', name:'Little Pip', thanks:'It’s for me? It’s really for me!'},
  {id:'old-tom', name:'Old Tom', thanks:'Slow down and have some tea!'},
  {id:'potter-june', name:'Potter June', thanks:'I’ll make you a mug to say thanks.'},
  {id:'stablemaster-quill', name:'Stablemaster Quill', thanks:'You outran all my Gourdhorns!'},
  {id:'tailor-mabel', name:'Tailor Mabel', thanks:'My ribbon samples. Splendid!'}
];
export const STREETS = ['Mill Lane', 'Well Road', 'Plum Row', 'Duck Street', 'Oak Hill', 'Castle Gate', 'Bell Court', 'Pond Walk', 'Fern Way', 'Lamb Lane', 'Jubilee Road', 'Maple Row'];
// Shops and signs, with a mark or two each. {n} becomes a number. The last word is the neighbor who answers the door.
export const SHOPS = [
  ['Rosa & Sons, Bread $2', 0], ['Pig & Goose Inn, Room #{n}', 4], ['Finn & Pip, Pickles $3', 3], ["Hal's Fruit, 5 for $1", 6],
  ["Mabel's Hats, Shop #{n}", 11], ["June's Pots, Box #{n}", 9], ['Needle & Thread, Shop #{n}', 11], ["Tom's Clocks, 1/2 off!", 8],
  ["Nell's Leeks, Barn #{n}", 5], ['Quill & Co., Stable #{n}', 10], ["Ivy's Roses, $4 a dozen", 4], ['Guard Tower #{n}, Knock!', 1]
];
export const POSTCARDS = [
  ['{who}, {n} {street}. Wish you were here!', null], ['To {who}: See you at 7 o\'clock!', null], ['{who}, {n} {street}. Happy birthday!', null],
  ['For {who}: 12 buns & 1 pie. Yum!', null], ['{who}, please save me {n} pears!', null], ['Hello {who}! Is it sunny at {n} {street}?', null]
];

// The last page: a letter for somebody who has never had one.
export const LETTER = [
  'Dear Blot,',
  'I think you are the best ink in the kingdom.',
  'Please come to the party tonight.',
  'We saved you a seat next to the cake.',
  'Your friend, Leo'
];
