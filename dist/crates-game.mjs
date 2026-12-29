import {board,launchAdventure} from './adventure.mjs';
import {cropling,loadCroplings} from './croplings.mjs';
import {promptLine} from './narration.mjs';

const labels={cottonmoth:'Winged moth',rollymelon:'Round melon',leekhopper:'Tall leek',gourdhorn:'Horned gourd','eggplant-ant':'Eggplant ant'};
export function round(ch,rng){
  const [a,b,c]=rng.shuffle(Object.keys(labels).slice(1));
  const count=rng.int(2,4);
  function pack(key,ask,row,items,target,hint){
    const options=rng.shuffle(items),answer=options.flatMap((item,i)=>item===target?[i]:[]);
    return {key,ask,row,options,answer,hint,target,reward:labels[target]+' · '+answer.length+' packed!'};
  }
  return [
    pack('wings','Find the friend with wings.',[],[a,b,'cottonmoth'],'cottonmoth','Look for the moth.'),
    pack('match','Find both matches.',[a],[a,b,a,c],a,'Pick two with the same shape as the picture.'),
    pack('count','Pack '+count+' like this.',[b],[...Array(count).fill(b),a,c],b,'Count one matching friend for each spot.'),
    pack('next','Which comes next?',[a,c,a,c,null],[a,b,c],a,'The first two repeat.'),
    pack('gap','Fill the empty space.',[b,b,c,b,null,c],[a,b,c],b,'The first three repeat.')
  ];
}
const tile=name=>name?'<canvas width="176" height="190" data-bug="'+name+'" aria-label="'+labels[name]+'" role="img"></canvas>':'<span class="cc-gap">?</span>';
function mount(host,l,api){
  let frame,dead=false,ready=false,locked=api.busy(),cells=[];
  function draw(time){
    if(dead||!ready)return;
    cells.forEach(([c,name],i)=>{
      c.clearRect(0,0,176,190);
      if(!cropling(c,name,88,168,151,{t:time/1000+i*.53,quiet:api.reduced||locked})){
        c.font='bold 22px sans-serif';c.fillStyle='#172040';c.textAlign='center';c.fillText(labels[name],88,110,170);
      }
    });
    if(!api.reduced&&!locked)frame=requestAnimationFrame(draw);
  }
  function refresh(){
    cancelAnimationFrame(frame);
    cells=Array.from(host.querySelectorAll('[data-bug]'),el=>[el.getContext('2d'),el.dataset.bug]);
    draw(performance.now());
  }
  const controller=board(host,l,api,{
    scene:'<div class="cc-farm"><div class="cc-crate"></div></div>',
    tile,preview:(v,ch)=>{
      host.querySelector('.cc-crate').innerHTML=l.row.length?l.row.map(x=>tile(x||v[0])).join(''):tile(v[0]);
      return Array.from({length:l.answer.length},(_,i)=>i<ch.length?'●':'○').join(' ');
    },
    render:refresh,
    accept:ids=>ids.every(i=>l.answer.includes(i)),
    begin:()=>promptLine(l.key),action:()=>promptLine(l.key),
    tools:'<button data-do="repeat">Hear order</button>',confirm:'Pack',
    lock:on=>{locked=on;refresh();},
    win:done=>{
      if(!api.reduced)host.querySelector('.cc-crate').animate({transform:['none','translateY(-18px)','none']},500);
      done();
    },
    destroy(){dead=true;cancelAnimationFrame(frame);}
  });
  loadCroplings().then(()=>{if(!dead){ready=true;refresh();}});
  return controller;
}
export function launchQuest(container,quest,callbacks){
  return launchAdventure(container,quest,callbacks,{mount,round,unit:'Crate',goal:'Pack the harvest cart!',
    chapters:[['Harvest Hill','Patterns and counting','Five orders are waiting. Match shapes, count spots and finish patterns.']],
    instruction:'Select friends and press Pack.',
    rules:()=>['Fill one spot for each friend you choose.','For a pattern, look for the part that repeats.'],
    ending:'Five full crates! The harvest cart is ready to roll.'});
}
