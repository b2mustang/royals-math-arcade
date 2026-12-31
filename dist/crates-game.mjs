import {rack} from './piece-rack.mjs';
import {field} from './field-kit.mjs';
import {launchAdventure} from './adventure.mjs';
import {cropling,loadCroplings} from './croplings.mjs';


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
  return field(host,{...l,cue:l.key},api,ctx=>{
    const {all,$,pause,animate,finish,controls}=ctx;
    let frame,dead=false,ready=false,cells=[],playing=false;
    function draw(time){
      if(dead||!ready)return;
      cells.forEach(([c,name],i)=>{
        c.clearRect(0,0,176,190);
        if(!cropling(c,name,88,168,151,{t:time/1000+i*.53,quiet:api.reduced||!playing})){
          c.font='bold 22px sans-serif';c.fillStyle='#172040';c.textAlign='center';c.fillText(labels[name],88,110,170);
        }
      });
      if(!api.reduced&&playing)frame=requestAnimationFrame(draw);
    }
    function refresh(){
      cancelAnimationFrame(frame);
      cells=all('[data-bug]').map(el=>[el.getContext('2d'),el.dataset.bug]);
      draw(performance.now());
    }
    const pattern=l.row.includes(null);
    host.innerHTML='<div class="fk-world cp-orchard"><div class="fk-sign">'+l.ask+'</div><div class="cp-order"></div>'+
      '<div class="cp-cart"><div class="rk-slots"></div></div><div class="rk-pool"></div><div class="gm-note" role="status"></div></div>'+
      controls('Pack','<button data-fk="undo">Undo</button>');
    const trays=rack(ctx,{items:l.options,size:l.answer.length,labels:l.options.map(x=>labels[x]),tile,
      changed(v){
        $('.cp-order').innerHTML=l.row.map(n=>tile(n||v[0])).join('');
        $('.gm-note').textContent=v.filter(Boolean).length+' / '+v.length+' packed · '+(pattern?'Fill the missing spot.':'Move a friend into each opening.');
        refresh();
      }});
    loadCroplings().then(()=>{if(!dead){ready=true;refresh()}});
    return {
      action:trays.action,
      resume(){playing=true;refresh()},
      begin(){playing=true;refresh()},
      stop(){trays.stop();playing=false;refresh()},
      destroy(){dead=true;cancelAnimationFrame(frame)},
      check(){
        const i=trays.values().findIndex(v=>v!==l.target);
        if(i>=0){trays.error(i,'Check crate spot '+(i+1)+'. '+l.hint,l.hint);return}
        api.sound.whoosh();
        animate($('.cp-cart'),[{translate:'0 0'},{translate:'8% -12px'},{translate:'130% 0'}],1050,{fill:'forwards'});
        pause(1100,()=>finish(l.reward));
      },
      hint(show){if(show)trays.show(l.answer);api.say(l.hint)},
      demo(auto){trays.demo();if(!auto)api.say('Drag a friend to an opening. Tap a packed friend to put it back.')}
    };
  });
}
export function launchQuest(container,quest,callbacks){
  return launchAdventure(container,quest,callbacks,{mount,round,unit:'Crate',goal:'Pack the harvest cart!',
    chapters:[['Harvest Hill','Patterns and counting','Five orders are waiting. Match shapes, count spots and finish patterns.']],
    instruction:'Select friends and press Pack.',
    rules:()=>['Drag a friend to a crate spot or tap to load it. Tap a packed friend to send it back.','For a pattern, look for the part that repeats.'],
    ending:'Five full crates! The harvest cart is ready to roll.'});
}
