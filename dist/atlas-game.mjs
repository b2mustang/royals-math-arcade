import {board,launchAdventure} from './adventure.mjs';
import {promptLine} from './narration.mjs';
const directions=['North','East','South','West'];
const docks=['Pine','Sun','Star','Hill'], signs=['♣','☀','★','▲'];
const arrows=['↑','→','↓','←'];
export function point(route,turn){
  let x=0,y=0;
  for(const i of route){
    const d=(i+turn)%4;
    x+=[0,1,0,-1][d];y+=[-1,0,1,0][d];
  }
  return [x,y];
}
export function round(n,rng){
  const turn=rng.int(1,3),ids=rng.shuffle([0,1,2,3]);
  const route=(key,rotation,dir,i,k)=>{
    const target=ids[i],path=k===1?[dir]:[dir,(dir+1)%4];
    return {key,turn:rotation,target,options:directions,answer:path,
      ask:(k===1?'Which way is ':'Sail two steps to ')+docks[target]+' Dock'+(k===1?'?':'.'),
      hint:'Follow the compass. North points '+arrows[rotation]+'.',reward:'Supplies delivered to '+docks[target]+' Dock!'};
  };
  return [
    {key:'turn',turn,options:['¼ turn','½ turn','¾ turn'],answer:[3-turn],
      ask:'Turn clockwise until north points up.',hint:'Watch the N as you try each turn.',reward:'North is up!'},
    {key:'key',turn:0,target:ids[0],options:signs,answer:[ids[0]],ask:'Which sign means '+docks[ids[0]]+' Dock?',
      hint:'Match the name in the key to its sign.',reward:'You can read the key!'},
    route('find',0,rng.int(0,3),1,1),route('sail',0,rng.int(0,3),2,2),route('home',turn,rng.int(0,3),3,2)
  ];
}
const place=([x,y])=>'left:'+(50+x*32)+'%;top:'+(50+y*32)+'%';
function mount(host,l,api){
  const turn=l.key==='turn',key=l.key==='key',sail=!turn&&!key;
  const label=sail?'Find '+docks[l.target]+' Dock':'Map key';
  return board(host,l,api,{
    scene:'<div class="ra-sea"><div class="ra-grid"><span class="ra-dock"></span><span class="ra-boat" aria-label="Boat">⛵</span></div>'+
      '<div class="ra-key"><strong>'+label+'</strong>'+docks.map((d,i)=>'<span>'+signs[i]+' '+d+'</span>').join('')+
      '<div class="ra-compass"></div></div></div>',
    preview:(v,ch)=>{
      const rot=turn&&v.length?(l.turn+ch[0]+1)%4:l.turn;
      host.querySelector('.ra-compass').innerHTML=directions.map((d,i)=>'<b style="'+place(point([i],rot))+'">'+d[0]+'</b>').join('');
      const dock=host.querySelector('.ra-dock');
      dock.textContent=signs[l.target??0];
      dock.style.cssText=place(point(sail?l.answer:[0],rot));
      host.querySelector('.ra-boat').style.cssText=place(point(sail?ch:[],rot));
      if(turn)return 'North '+arrows[rot];
      return key?'':v.join(' → ')||'Start in the middle';
    },
    begin:()=>promptLine(l.key),
    accept:ch=>sail?ch.every(i=>l.answer.includes(i)):ch[0]===l.answer[0],
    miss:()=>sail?'The boat missed the dock. Start at the center and try again.':l.hint,
    confirm:sail?'Deliver':'Check'
  });
}
export function launchQuest(container,quest,callbacks){
  return launchAdventure(container,quest,callbacks,{mount,round,unit:'Chart',goal:'Navigate the Royal Isles!',
    chapters:[['Royal Isles','Map skills','Use the compass and map key to guide the boat around a fictional kingdom.']],
    instruction:'Watch the compass. A turned map changes which way is north.',
    rules:()=>['Pick a clockwise turn to preview it. Read the key to identify a dock.','Choose one direction per square. Both routes to a corner work.'],
    ending:'All three island docks have supplies. Sail home with the tide!'});
}
