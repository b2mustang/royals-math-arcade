import {promptLine} from './narration.mjs';
import {actor,animateCast} from './adventure-cast.mjs';
import {slide} from './grammar-kit.mjs';
import {field} from './field-kit.mjs';
import {launchAdventure} from './adventure.mjs';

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
export function solve(l,links){
  const used=links.flatMap((line,i)=>line.size?[i]:[]);
  for(const i of used){
    const note=l.notes[i],pins=links[i];
    for(const id of pins)if(!note.ids.includes(id))return {i,msg:'Note '+(i+1)+' does not fit '+l.people.find(p=>p.id===id).name+'. Remove that pin.'};
    if(note.ids.length===3)return {i,msg:'Note '+(i+1)+' fits everyone. Clear its pins.'};
    if(pins.size<note.ids.length)return {i,msg:'Note '+(i+1)+' fits another neighbor too. Add a pin.'};
  }
  if(used.length!==2)return {msg:'Find two useful notes. Link each one to both neighbors it describes.'};
  return {winner:l.people.find(p=>used.every(i=>links[i].has(p.id)))};
}
function mount(host,l,api){
  return field(host,{...l,cue:'pin',title:'Case closed!'},api,ctx=>{
    const {all,$,animate,pause,controls,finish}=ctx;
    const links=l.notes.map(()=>new Set());
    let active=0;
    host.innerHTML='<div class="fk-world tp-office"><div class="fk-sign">'+l.name+'</div><div class="tp-case">'+
      '<div class="tp-people">'+l.people.map(p=>'<button data-fk="person" data-n="'+p.id+'">'+actor(p.name)+'<b>'+p.name+'</b><span>'+p.first+'</span><span>'+p.second+'</span><i></i></button>').join('')+'</div>'+
      '<svg class="tp-cords" aria-hidden="true"></svg><div class="tp-notes">'+l.notes.map((n,i)=>'<button data-fk="note" data-n="'+i+'" data-token="Pin '+(i+1)+'">'+(i+1)+' · '+n.text+'</button>').join('')+'</div>'+
      '<div class="tp-box" hidden>✉</div></div><div class="gm-note" role="status"></div></div>'+
      controls('Solve','<button data-fk="clear">Clear note</button>');
    const people=all('[data-fk=person]'),notes=all('[data-fk=note]'),cords=$('.tp-cords');
    function string(){
      const r=cords.getBoundingClientRect();
      cords.innerHTML=links.map((line,i)=>Array.from(line,id=>{
        const start=notes[i].getBoundingClientRect(),end=people.find(el=>+el.dataset.n===id).getBoundingClientRect();
        const a=start.left+start.width/2-r.left,b=end.left+end.width/2-r.left;
        return '<path d="M'+a+' '+(start.top-r.top)+' Q'+a+' '+(end.bottom-r.top+19)+' '+b+' '+(end.bottom-r.top)+'" class="tp-c'+i+'"/>';
      }).join('')).join('');
    }
    function draw(msg){
      people.forEach(el=>{
        const id=+el.dataset.n;
        const pins=links.flatMap((line,i)=>line.has(id)?[i+1]:[]);
        const person=l.people.find(p=>p.id===id);
        el.setAttribute('aria-label',[person.name,person.first,person.second].join(' · ')+' · '+(pins.length?'Pins '+pins.join(' and '):'No pins'));
        el.setAttribute('aria-pressed',links[active].has(id));
        el.querySelector('i').textContent=pins.join(' + ')||'·';
      });
      notes.forEach((el,i)=>el.setAttribute('aria-pressed',i===active));
      string();
      $('.gm-note').textContent=msg||'Note '+(active+1)+' · '+links[active].size+' pins. Pin every matching neighbor. Leave the general note empty.';
    }
    function pin(i,id){
      active=i;
      if(!links[i].delete(id))links[i].add(id);
      api.sound.place();draw();
      all('.tp-c'+i).forEach(el=>animate(el,[{strokeDashoffset:400},{strokeDashoffset:0}],420));
    }
    const cleanup=notes.map((b,i)=>slide(ctx,b,'[data-fk=person]',to=>pin(i,+to.dataset.n)));
    const resize=new ResizeObserver(string);resize.observe($('.tp-case'));
    draw();animateCast(host,api.reduced);
    return {
      action(a,b){
        if(a==='note'){active=+b.dataset.n;draw()}
        if(a==='person')pin(active,+b.dataset.n);
        if(a==='clear'){links[active].clear();draw()}
      },
      check(){
        const {msg,i,winner}=solve(l,links);
        if(msg){if(i!=null)active=i;draw(msg);api.miss(msg,l.hint);return}
        const box=$('.tp-box');box.hidden=false;
        const dest=people.find(el=>+el.dataset.n===winner.id);
        const r=box.getBoundingClientRect(),t=dest.getBoundingClientRect();
        const dx=t.left+t.width/2-r.left-r.width/2,dy=t.top+t.height/2-r.top;
        animate(box,[{translate:'0 0'},{translate:dx+'px '+dy+'px',rotate:'-12deg'}],880,{fill:'forwards'});
        draw(winner.name+' has both useful pins.');api.sound.whoosh();
        pause(950,()=>finish(l.reward));
      },
      hint(show){
        if(show){links.forEach((line,i)=>{line.clear();if(l.answer.includes(i))l.notes[i].ids.forEach(id=>line.add(id))});draw()}
        api.say(l.hint);promptLine('remove');
      },
      demo(auto){
        animate(notes[active],[{translate:'0 0'},{translate:'0 -12px'},{translate:'0 0'}],750);
        if(!auto)api.say('Drag a note to each matching neighbor. Repeat a connection to lift the pin.');
      },
      destroy(){resize.disconnect();cleanup.forEach(clear=>clear())}
    };
  });
}
export function launchQuest(container,quest,callbacks) {
  return launchAdventure(container,quest,callbacks,{mount,round,unit:'Case',goal:'Who sent the parcel?',
    chapters:[['The Post Office','Inference','Five parcels have lost their labels. Find a sender for each one.']],
    instruction:'Use two useful notes. Connect each to both people it describes.',
    rules:()=>['Drag a note to each neighbor it fits or tap a note and then each matching neighbor.','Leave the note that fits everyone empty. Tap the same connection to undo it. Solve sends the letter.'],
    ending:'All five senders are known. The post office can deliver the parcels!'});
}
