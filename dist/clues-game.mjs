import {promptLine} from './narration.mjs';
import {actor,animateCast} from './adventure-cast.mjs';
import {board,launchAdventure} from './adventure.mjs';

// Each fact is shared by the sender and one other person. The third note
// describes everyone, so only the first two together establish the sender.
const cases=[
  ['A wet parcel','Blue boots','Straw hat','Brown boots','Wool hat','Blue boot prints crossed the porch.','A strand of straw fell from the sender’s hat.','The sender wore boots.'],
  ['Bakery box','Baker','Red bike','Painter','Green bike','The sender baked bread before leaving.','Red paint flaked from the bike frame.','The sender came by bike.'],
  ['The ferry post','East bank','Rowboat','West bank','Sailboat','The postmark came from the east bank.','The sender used oars to cross.','The sender crossed the river.'],
  ['A musical gift','Drummer','Gold cloak','Singer','Blue cloak','A drumstick slid out of the sender’s bag.','The wind caught a golden cloak.','The sender was a musician.'],
  ['Night delivery','Lantern','Pine Hill','Candle','Rose Lane','The sender lit a glass lantern.','The return address was on Pine Hill.','The sender carried a light.']
];
export function remaining(people,pins) {
  return people.filter(person=>pins.every(pin=>pin.includes(person.id)));
}
export function round(n,rng) {
  return rng.shuffle(cases).map(([name,a,b,c,d,x,y,z])=>{
    const names=rng.shuffle(['Dot','Fennel','Tally']);
    const people=rng.shuffle([[a,b],[a,d],[c,b]].map(([first,second],id)=>({id,name:names[id],first,second})));
    const notes=rng.shuffle([{text:x,ids:[0,1]},{text:y,ids:[0,2]},{text:z,ids:[0,1,2]}]);
    return {name,people,notes,options:notes.map(t=>t.text),answer:notes.flatMap((t,i)=>t.ids.length===2?[i]:[]),
      ask:'Which two clues prove who sent it?',hint:'One note fits all three. Leave that one out.',
      reward:names[0]+' matches both clues. '+a+' · '+b+'.'};
  });
}
function mount(host,l,api) {
  let sender;
  const ui={
    scene:'<div class="tc-people">'+l.people.map((p,i)=>`<button data-do="person${i}" aria-pressed="false">
      ${actor(p.name)}<strong>${p.name}</strong><span>${p.first}</span><span>${p.second}</span></button>`).join('')+'</div>',
    preview:(_,chosen)=>{
      const left=remaining(l.people,chosen.map(i=>l.notes[i].ids));
      sender=null;
      host.querySelectorAll('.tc-people button').forEach((b,i)=>{
        b.classList.toggle('out',!left.includes(l.people[i]));b.setAttribute('aria-pressed','false');
      });
      return chosen.length+' pins · '+left.length+' possible · '+(chosen.length===2?'Pick a name above':'Pin two notes');
    },
    action:name=>{
      if (!name.startsWith('person')) return;
      const i=Number(name.slice(-1));sender=l.people[i];
      host.querySelectorAll('.tc-people button').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      api.touch();api.say('You chose '+sender.name+'. Check both notes.');
    },
    select:(_,ch)=>{
      if(ch.length===2&&remaining(l.people,ch.map(i=>l.notes[i].ids)).length===1)promptLine('match');
      else if(ch.length===1)promptLine('pin');
    },
    keepChoice:true,
    hint:show=>{if(show) ui.action('person'+l.people.findIndex(p=>p.id===0));else promptLine('remove');},
    ready:()=>{
      if (!sender) {api.say('Choose a neighbor above before you solve.');return false;}
      return true;
    },
    accept:chosen=>sender?.id===0&&chosen.every(i=>l.answer.includes(i)),
    miss:chosen=>!chosen.every(i=>l.answer.includes(i))?'Two neighbors still fit. Replace the note that applies to everyone.':
      !sender?'Pick the matching neighbor above.':'Read the two facts on that neighbor’s card again.',
    confirm:'Solve',title:'Case closed!',delay:1600
  };
  const controls=board(host,l,api,ui);
  animateCast(host,api.reduced);
  return controls;
}
export function launchQuest(container,quest,callbacks) {
  return launchAdventure(container,quest,callbacks,{mount,round,unit:'Case',goal:'Who sent the parcel?',
    chapters:[['The Post Office','Inference','Five parcels have lost their labels. Find a sender for each one.']],
    instruction:'Pin two clues, then choose a neighbor above.',
    rules:()=>['Choose two notes that point to just one person. Click a pin again to remove it.','Choose a neighbor after you pin the clues. Press Solve.'],
    ending:'All five senders are known. The post office can deliver the parcels!'});
}
