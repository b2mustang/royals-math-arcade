import {mini} from './field-kit.mjs';
import {actor,animateCast} from './adventure-cast.mjs';
import {slide,prop,focusMark} from './grammar-kit.mjs';

const people={Leo:'Leo',Fennel:'Fennel',Marigold:'Goose'};
export function round(){
  return [
    ['Leo meets Marigold.','He','waves a flag.',['Marigold','Leo','flag'],[1],'Follow the word “He”.'],
    ['Marigold and Leo arrive.','They','bow together.',['Leo','drum','Marigold'],[0,2],'Light up the pair who bow.'],
    ['Leo greets Fennel.','He','plays the drum.',['Leo','Fennel','drum'],[1],'Fennel is the drummer. Make the cue clear.',true],
    ['Leo rolls a ball to Marigold.','It','bounces.',['ball','Marigold','Leo'],[0],'Light the thing that bounces.'],
    ['Fennel calls to Leo.','He','lifts the crown.',['Fennel','crown','Leo'],[2],'Only Leo should lift the crown. Fix the cue.',true]
  ].map(([lead,word,rest,cast,aim,intro,unclear=false],k)=>({lead,word,rest,cast,aim,intro,unclear,k,cue:'step'+k}));
}
export function evaluateCue(l,lights,name){
  if(l.unclear&&name===null)return 'ambiguous';
  if(l.unclear&&name!==l.aim[0])return 'name';
  if(lights.size!==l.aim.length||l.aim.some(i=>!lights.has(i)))return 'aim';
  return 'ready';
}
function create(ctx){
  const {host,l,api,$,all,controls,animate,pause,finish}=ctx;
  let name=null,picking=false;
  const lights=new Set(),propIndex=l.cast.findIndex(x=>!people[x]);
  host.innerHTML='<div class="fk-world gm-stage"><div class="fk-sign">'+l.intro+'</div>'+
    '<div class="gs-cast">'+l.cast.map((x,i)=>'<button data-fk="beam" data-i="'+i+'" aria-label="Light '+x+'"><i></i>'+
      (people[x]?actor(people[x]):prop(x))+'<b>'+x+'</b></button>').join('')+'</div>'+
    '<div class="gm-proof"><div>'+l.lead+' <button class="gs-word" data-fk="ribbon"></button> '+l.rest+'</div></div>'+
    '<div class="gp-tune"><button data-fk="clear">Reel in</button>'+(l.unclear?'<button data-fk="rename">Use a name</button>':'')+'</div>'+
    '<div class="gm-note" role="status"></div></div>'+controls('Play cue');
  const actors=all('[data-fk=beam]'),ribbon=$('.gs-word'),rename=$('[data-fk=rename]');
  const prompt='Drag the ribbon to its target or tap a figure to switch its light.';
  function paint(msg){
    actors.forEach((el,i)=>{
      el.setAttribute('aria-pressed',lights.has(i));
      el.classList.toggle('gs-lit',lights.has(i));el.classList.remove('gs-confused');
    });
    if(rename)rename.setAttribute('aria-pressed',picking);
    ribbon.textContent=l.cast[name]||l.word;
    $('.gm-note').textContent=msg||(picking?'Tap the actor whose name should replace “'+l.word+'”.':prompt);
  }
  function aim(el){
    api.sound.tick();
    const i=Number(el.dataset.i);
    if(picking){
      if(!people[l.cast[i]]){paint('Use an actor’s name.');return}
      name=i;picking=false;focusMark(ctx,ribbon);paint('Name set. Leave only that actor’s light on.');return;
    }
    if(lights.has(i))lights.delete(i);else lights.add(i);
    paint('Spotlight · '+([...lights].map(i=>l.cast[i]).join(' and ')||'off'));
  }
  const clear=slide(ctx,ribbon,'[data-fk=beam]',aim);
  animateCast(host,api.reduced);paint();
  return {
    action(a,b){
      if(a==='beam')aim(b);
      if(a==='clear'){api.sound.whoosh();lights.clear();name=null;picking=false;paint();focusMark(ctx,ribbon)}
      if(a==='rename'){picking=!picking;paint()}
      if(a==='ribbon'){focusMark(ctx,ribbon);paint(picking?null:'Tap an actor or prop to aim the spotlight.')}
    },
    check(){
      const result=evaluateCue(l,lights,name);
      picking=false;
      if(result==='ambiguous'){lights.clear();actors.forEach((_,i)=>{if(i!==propIndex)lights.add(i)})}
      paint();
      for(const i of lights){
        const el=actors[i];
        el.classList.toggle('gs-confused',result!=='ready');
        const frames=result!=='ready'?[{rotate:'-8deg'},{rotate:'8deg'},{rotate:'0deg'}]:
          l.k===1?[{rotate:'0deg'},{rotate:'24deg'},{rotate:'0deg'}]:[{translate:'0 0'},{translate:'0 -25%'},{translate:'0 0'}];
        animate(el.querySelector('canvas,svg'),frames,480,{iterations:2});
      }
      if(result==='ready'&&[0,2,4].includes(l.k)){
        const a=actors[propIndex].querySelector('svg'),d=actors[l.aim[0]].getBoundingClientRect(),s=a.getBoundingClientRect();
        animate(a,[{transform:'none'},{transform:'translate('+(d.left+d.width*.65-s.left-s.width/2)+'px,-28%) rotate(18deg)'}],780,{fill:'forwards'});
      }
      pause(990,()=>{
        if(result==='ready'){finish(ribbon.textContent+' '+l.rest);return}
        const reason={ambiguous:'“He” could mean either actor. Use a name.',name:'The name gives the wrong actor the cue.',aim:'Check who or what the ribbon names. Change the lights.'}[result];
        $('.gm-note').textContent=reason;api.miss(reason,l.intro);
      });
    },
    hint(show){
      if(show){picking=false;name=l.unclear?l.aim[0]:null;lights.clear();l.aim.forEach(i=>lights.add(i));paint('Ready to play.')}
      api.say((l.unclear?'Use a name, then light ':'Light ')+l.aim.map(i=>l.cast[i]).join(' and ')+'.');
    },
    demo(auto){
      const beam=actors[0].querySelector('i');
      animate(beam,[{opacity:0},{opacity:.9},{opacity:0}],1160);focusMark(ctx,ribbon);
      if(!auto)api.say(prompt);
    },stop:clear
  };
}
export function launchQuest(c,q,cb){
  return mini(c,q,cb,{round,unit:'Cue',goal:'Help the cast follow each cue.',place:'Moonlight Theatre',skill:'Pronoun reference',
    blurb:'One tiny word can call two actors onstage.',rules:['Drag the ribbon to a character or prop. Tap a figure to turn its light on or off.',
      'If two actors could answer, use a name. Tap the actor to put the name in the script, then aim the light.'],ending:'Every performer knows the cue!',create});
}
