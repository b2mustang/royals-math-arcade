import {field} from './field-kit.mjs';
import {rack} from './piece-rack.mjs';
import {launchAdventure,picture} from './adventure.mjs';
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
export function cargoPlan(l){
  if(l.sequence)return {items:l.options,answer:l.answer};
  const middle=l.options[l.answer[0]],right=l.whole?[...middle]:l.base.split('___').flatMap((word,i)=>i?[middle,...word]:[...word]);
  const decoy=l.options[1-l.answer[0]];
  const items=right.slice().reverse();
  items.splice((l.word.charCodeAt(0)+right.length)%(right.length+1),0,l.whole?decoy[1]:decoy);
  const used=new Set();
  const answer=right.map(v=>{const i=items.findIndex((s,j)=>!used.has(j)&&s===v);used.add(i);return i});
  return {items,answer};
}
function mount(host,l,api){
  return field(host,{...l,chapterGuide:true,title:'Lantern lit!'},api,ctx=>{
    const {controls,$,finish}=ctx;
    const {items,answer}=cargoPlan(l),right=answer.map(i=>items[i]);
    const log=round(l.chapter,{shuffle:x=>x}).slice(0,l.index).map(t=>t.word);
    host.innerHTML='<div class="ln-valley"><div class="ww-world"><canvas aria-hidden="true"></canvas></div>'+
      '<div class="mt-goal">'+l.ask+'<b>'+(l.sequence?'Load two cars in order.':l.whole?'Build the label.':l.base)+'</b></div>'+
      '<div class="rk-slots"></div><div class="rk-pool"></div><div class="gm-note" role="status"></div>'+
      '<div class="ad-log">Dot’s log · '+(log.join(' · ')||'First parcel')+'</div></div>'+
      controls('Send','<button data-fk="undo">Undo</button>');
    const ride=scene($('canvas'),api,l.index);
    ride.lock(true);
    let sent=false;
    const cargo=rack(ctx,{items,size:answer.length,tile:l.sequence?picture:v=>'<b>'+v+'</b>',
      changed(v){$('.gm-note').textContent=v.map(s=>s||'＿').join(l.sequence?' → ':' ')}});
    function hear(){
      if(!l.sequence&&api.sound.on&&narrationEnabled())promptLine(l.word);
      else api.say(l.ask);
    }
    return {
      begin(){ride.lock(false);hear()},
      resume(){ride.lock(false)},
      stop(){ride.lock(true);cargo.stop();stopNarration()},
      destroy(){ride.destroy()},
      replay:hear,
      action(a,b){if(!sent)cargo.action(a,b)},
      check(){
        if(sent)return;
        const i=cargo.values().findIndex((v,j)=>v!==right[j]);
        if(i!==-1){
          ride.miss();cargo.error(i,'Check slot '+(i+1)+'. '+l.miss,l.hint);return;
        }
        sent=true;
        api.sound.play('gear-snap');
        const leg=(stop,word,ms,next,labelOnly=false)=>{
          ride.lock(false);
          ride.move(stop,word,null,labelOnly);
          ctx.pause(ms,()=>{ride.settle?.();next()});
        };
        const done=()=>finish(l.reward);
        if(l.sequence)leg(1,right[0],910,()=>leg(3,right[1],1890,done));
        else leg(3,l.word,1890,done,l.chapter>=2&&l.word!=='pen');
      },
      hint(show){if(!sent&&show)cargo.show(answer);api.say(l.hint)},
      demo(auto){cargo.demo();if(!auto)api.say('Drag a tile to a slot. Tap it again to unload. Send when the order is ready.')}
    };
  });
}
export function launchQuest(container,quest,callbacks) {
  return launchAdventure(container,quest,callbacks,{
    chapters,round,mount,unit:'Parcel',goal:'Light four stations to reach Last Light.',endTitle:'The valley shines!',
    completed:['The route map lights up.','The tin roofs glow gold.','The fog lifts from the pass.','Both signals are shining.'],
    log:'<div class="ad-journal"><strong>Dot’s travel log</strong>'+[
      ['map','We read the map.'],['bag','I got my bag.'],['hat','I put on my hat.'],['pen','I wrote with my pen.']
    ].map(([word,text])=>'<span>'+picture(word)+text+'</span>').join('')+'</div>',
    ending:'Dot’s log is full. A line of lanterns lights the way home!',
    rules:n=>[[0,2].includes(n)?'Build the whole label. Keep letter pairs together on their tile.':'Read Dot’s note. Load letters or pictures into the car from left to right.', 'Drag or tap a tile. Tap a filled slot to remove it. Send winds the cable.']
  });
}
