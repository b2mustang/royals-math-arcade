import {board,launchAdventure,picture} from './adventure.mjs';
import {scene} from './winch-scene.mjs';
import {promptLine,stopNarration,narrationEnabled} from './narration.mjs';
const chapters=[
  ['Meadowbrook Depot','Change a sound','Change the missing letter to load the right parcel.'],
  ['Tin Roof Crossing','Short vowels','Listen for the middle sound and find its word.'],
  ['Misty Cut','Two letters, one sound','Some sounds take two letters. Send the right pair through the fog.'],
  ['Lamplighter’s Bend','Follow directions','Choose two pictures in the order Dot needs them.'],
  ['Last Light','Delivery notes','Read the last orders to bring the lantern home.']
];
const deliveries=[
  ['map','ma','', 't','It shows the way.'],['cat','','at','h','It says meow.'],['bag','ba','','t','It holds your things.'],
  ['pen','pe','','t','You write with it.'],['pig','pi','','n','It says oink.']
];
const vowels=[['pin','pan','It has a sharp point.'],['cap','cup','Wear this on your head.'],['bed','bad','Sleep on this.'],['pig','peg','It has a curly tail.'],['hat','hot','It keeps your head warm.']];
const chunks=[['ship','','ip','ch','It sails.'],['chick','','ick','sh','A baby hen.'],['bath','ba','','sh','Wash in it.'],['chin','','in','th','Just below your mouth.'],['dish','di','','th','Put food on it.']];
const signals=[
  ['map','bag','hat','Get the map. Then pack the bag.'],['hen','pig','cat','Feed the hen before the pig.'],
  ['bed','cat','pen','Pet the cat after you make the bed.'],['pin','cap','fan','Get the pin first. Then find the cap.'],
  ['bat','net','hat','Get the net after the bat.']
];
const finish=[
  ['pan','pin','Cook an egg in it.'],['pen','pin','Write a note.'],
  ['fish','fi','','th','It swims.'],['hat','bag','map','Pack the bag after you get the hat.'],
  ['map','cap','mat','Tap the map. Then get the cap.']
];
export function round(ch,rng) {
  const tasks=[deliveries,vowels,chunks,signals,finish][ch];
  return tasks.map(row=>{
    const [word,a,b,c,d]=row;
    const sequence=row.length===4, whole=row.length===3;
    const right=sequence?[word,a]:[whole?word:word.slice(a.length,b?-b.length:undefined)];
    const options=rng.shuffle(sequence?[word,a,b]:[right[0],whole?a:c]);
    const base=whole?'':a+'___'+b;
    return {word,sequence,whole,base,name:sequence?'Signal the cars':whole?'Cargo check':'Repair the label',
      options,answer:right.map(w=>options.indexOf(w)),ask:sequence?c:(whole?b:d),
      hint:sequence?'Start with the '+word+'.':whole?'The middle letter is '+word[1]+'.':'Look for “'+right[0]+'” in '+word+'.',
      miss:sequence?'The cargo arrived in the wrong order. Read the note again.':'Check the sound in '+(whole?'the middle.':base+'.'),
      reward:sequence?'Delivered the '+word+' and the '+a+'!':'Dot’s label reads '+word+'.',
      intro:sequence?'Choose both pictures in order.':'Read the clue or listen. Then send the parcel.'};
  });
}
function mount(host,l,api) {
  const hear=()=>{if(!l.sequence&&api.sound.on)promptLine(l.word);};
  let ride;
  const cargo=l.word;
  const log=round(l.chapter,{shuffle:x=>x}).slice(0,l.index).map(t=>t.word);
  const controls=board(host,l,api,{
    scene:'<div class="ww-world"><canvas aria-hidden="true"></canvas></div><div class="ad-log">Dot’s log · '+(log.join(' · ')||'First parcel')+'</div>',
    tile:l.sequence?picture:null,
    preview:values=>l.sequence?values.join(' → ')||'1 → 2':l.whole?values[0]||'…':l.base.replace('___',values[0]||'___'),
    tools:l.sequence?'':'<button data-do="listen">Listen</button>',
    confirm:'Send',title:'Lantern lit!',delay:300,
    action:name=>{if(name==='listen')hear();},
    lock:on=>{ride?.lock(on);if(on)stopNarration();},
    begin:()=>{if(narrationEnabled())hear();},
    miss:()=>{ride.miss();return l.miss;},
    win:done=>{api.sound.play('gear-snap');ride.move(3,cargo,done,!l.sequence&&l.chapter>=2&&l.word!=='pen');},
    destroy:()=>ride.destroy()
  });
  ride=scene(host.querySelector('canvas'),api,l.index);
  ride.lock(api.busy());
  return controls;
}
export function launchQuest(container,quest,callbacks) {
  return launchAdventure(container,quest,callbacks,{
    chapters,round,mount,unit:'Parcel',goal:'Light four stations to reach Last Light.',endTitle:'The valley shines!',
    completed:['The route map lights up.','The tin roofs glow gold.','The fog lifts from the pass.','Both signals are shining.'],
    log:'<div class="ad-journal"><strong>Dot’s travel log</strong>'+[
      ['map','We read the map.'],['bag','I got my bag.'],['hat','I put on my hat.'],['pen','I wrote with my pen.']
    ].map(([word,text])=>'<span>'+picture(word)+text+'</span>').join('')+'</div>',
    ending:'Dot’s log is full. A line of lanterns lights the way home!',
    rules:n=>[[0,2].includes(n)?'Fit the missing sound into the label.':'Read Dot’s note and choose the right cargo.', 'Press Send to wind the cable. Undo changes your last choice.']
  });
}
