import {mini} from './field-kit.mjs';
import {slide,prop,focusMark} from './grammar-kit.mjs';

const stops=['Yesterday','Today','Tomorrow'];
const verbs={
  wave:['wave','waved','a flag','flag'], play:['play','played','the drum','drum'],
  wear:['wear','wore','a hat','hat'], find:['find','found','a key','key'],
  take:['take','took','the crown','crown'], throw:['throw','threw','a ball','ball']
};
export function round(){
  return [
    [0,1,['wave'],[0]],
    [1,0,['wear','play'],[1,2]],
    [2,1,['take','wave'],[1,0]],
    [0,2,['find','wear'],[2,0]],
    [0,1,['take','throw','play'],[1,2,0]]
  ].map(([goal,start,list,settings],k)=>({goal,start,settings,cars:list.map(v=>verbs[v]),k,cue:'step'+k,
    intro:stops[goal]+'’s diary · Bring the train to '+stops[goal]+' and repair every car.'}));
}
// The low bit changes the stem or ending. The second bit attaches the helper.
export function verb(car,bits){return (bits&2?'will ':'')+car[bits&1]}
export function fault(l,at,bits){
  if(l.goal!==at)return 'station';
  return bits.findIndex(n=>n!==[1,0,2][l.goal]);
}
const engine='<svg viewBox="0 0 124 82" aria-hidden="true"><g stroke="#42263a" stroke-width="3" stroke-linejoin="round">'+
  '<path fill="#be4535" d="M9 63V10H55V29H82V17H93V29Q108 32 108 56L119 68H4Z"/>'+
  '<path fill="#ffcd52" d="M4 11V4H59V11ZM77 17V9H99V17ZM62 29H69V54H62ZM90 29H97V54H90Z"/>'+
  '<rect x="16" y="16" width="30" height="22" rx="6" fill="#c4f4ff"/><path fill="#164962" d="M5 52H111V62H5Z"/>'+
  [25,55,92].map(x=>'<circle cx="'+x+'" cy="65" r="13" fill="#27496a"/><circle cx="'+x+'" cy="65" r="6" fill="#ffc758"/>').join('')+
  '<path stroke="#eac698" stroke-width="5" d="M25 65H92"/></g></svg>';
function create(ctx){
  const {l,host,api,$,all,controls,animate,pause,finish}=ctx;
  const bits=l.settings.slice();
  let at=l.start,selected=0;
  host.innerHTML='<div class="fk-world tt-world"><div class="fk-sign">'+l.intro+'</div>'+
    '<div class="tt-route">'+stops.map((s,i)=>'<button data-fk="stop" data-i="'+i+'">'+s+'</button>').join('')+
    '<button data-fk="engine" aria-label="Move train" data-token="Train">'+engine+'</button></div>'+
    '<div class="tt-cars">'+l.cars.map((c,i)=>'<button data-fk="car" data-i="'+i+'">'+prop(c[3])+'<b></b></button>').join('')+'</div>'+
    '<div class="gp-tune"><button data-fk="stem"><i></i><span></span></button><button data-fk="will">Couple will</button></div>'+
    '<div class="gm-proof"></div><div class="gm-note" role="status"></div></div>'+controls('Depart');
  const cars=all('[data-fk=car]'),train=$('[data-fk=engine]'),stem=$('[data-fk=stem]'),helper=$('[data-fk=will]');
  const phrase=i=>verb(l.cars[i],bits[i])+' '+l.cars[i][2];
  function paint(msg){
    train.style.left=(at*100/3)+'%';
    all('[data-fk=stop]').forEach((b,i)=>b.setAttribute('aria-pressed',i===at));
    cars.forEach((b,i)=>{
      b.setAttribute('aria-pressed',i===selected);b.setAttribute('aria-label','Car '+(i+1)+' '+phrase(i));
      b.querySelector('b').textContent=verb(l.cars[i],bits[i]);
    });
    const n=bits[selected];
    stem.querySelector('span').textContent='Fit '+l.cars[selected][1-(n&1)];
    stem.querySelector('i').style.rotate=(n&1?'135deg':'-45deg');
    helper.textContent=n&2?'Remove will':'Add will';
    $('.gm-proof').textContent=stops[at]+', we '+l.cars.map((_,i)=>(i&&i===cars.length-1?'and ':'')+phrase(i)).join(cars.length>2?', ':' ')+'.';
    $('.gm-note').textContent=msg||'Repair shed · Car '+(selected+1)+' · Turn the wheel or change the helping word.';
  }
  function station(b){at=Number(b.dataset.i);api.sound.whoosh();paint()}
  const clear=slide(ctx,train,'[data-fk=stop]',station);
  paint();
  return {
    action(a,b){
      if(a==='stop'){station(b);return}
      if(a==='engine'){at=(at+1)%3;api.sound.whoosh()}
      if(a==='car'){selected=Number(b.dataset.i);api.sound.tick()}
      if(a==='stem'||a==='will'){
        bits[selected]^=a==='will'?2:1;cars[selected].classList.remove('gm-warn');
        api.sound.place();focusMark(ctx,cars[selected]);
      }
      paint();
    },
    check(){
      const error=fault(l,at,bits);
      if(error!==-1){
        let msg='Move the engine to '+stops[l.goal]+'.';
        if(error!=='station'){
          selected=error;cars[error].classList.add('gm-warn');focusMark(ctx,cars[error]);
          msg='Car '+(error+1)+' · '+(bits[error]===3?'After will, fit the base verb.':[
            'Use a past form without will.','Use the base verb with we.','Use will and the base verb.'][l.goal]);
        }else focusMark(ctx,train);
        paint(msg);api.miss(msg,l.intro);return;
      }
      cars.forEach((b,i)=>animate(b.querySelector('svg'),[{translate:'0 0'},{translate:'0 -45%',rotate:'18deg'},{translate:'0 0'}],430,{delay:i*350}));
      animate(train,[{translate:'0 0'},{translate:'360% 0'}],820,{delay:cars.length*310,fill:'forwards',easing:'ease-in'});
      api.sound.whoosh();pause(820+cars.length*310,()=>finish($('.gm-proof').textContent));
    },
    hint(show){
      const right=[1,0,2][l.goal];
      if(show){at=l.goal;bits.fill(right);cars.forEach(b=>b.classList.remove('gm-warn'));paint('Ready for departure.')}
      api.say(stops[l.goal]+' · '+l.cars.map(c=>verb(c,right)).join(' · '));
    },
    demo(auto){
      animate(train,[{translate:'0 0'},{translate:(at===2?'-':'')+'45% 0'},{translate:'0 0'}],1050);
      focusMark(ctx,stem);if(!auto)api.say('Drag the engine to a day or tap the station. Tap a car to repair it.');
    },stop:clear
  };
}
export function launchQuest(c,q,cb){
  return mini(c,q,cb,{round,unit:'Trip',goal:'Drive a train through time.',place:'Clock Tower Station',skill:'Verb tense',
    blurb:'Repair the travel diary one train car at a time.',rules:['Drag the engine to the diary day or tap the station sign.',
    'Tap a car. Turn the wheel to change its verb or attach will. Read the diary before departing.'],ending:'Your travel diary is complete!',create});
}
