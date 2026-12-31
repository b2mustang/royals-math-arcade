import {mini} from './field-kit.mjs';
import {actor,animateCast} from './adventure-cast.mjs';
import {slide,prop,focusMark} from './grammar-kit.mjs';

export function round(){
  return [
    [1,'drummer','','plays','play','a beat','drum'],
    [3,'drummer','','marches','march','in step','drum'],
    [1,'dancer','','is','are','ready','crown'],
    [2,'singer',' beside the flags','sings','sing','along','flag'],
    [1,'leader',' with two drums','has','have','a crown','drum']
  ].map(([goal,role,aside,one,many,end,pic],k)=>({goal,role,aside,one,many,end,pic,k,
    startingCast:[[],[0],[1,2],[0,1,2],[0,2]][k],startingPlural:[true,true,false,false,true][k],cue:'step'+k,
    intro:'Line up '+goal+' '+role+(goal===1?'':'s')+'. Check the verb on the crank.'}));
}
export function beat(l,count,plural){
  return {subject:'The '+l.role+(count===1?'':'s'),verb:plural?l.many:l.one,
    rightCount:count===l.goal,inStep:count>0&&plural===(count>1)};
}
const cast=['Leo','Dot','Fennel'];
function create(ctx){
  const {host,l,api,$,all,controls,animate,pause,finish}=ctx;
  const team=new Set(l.startingCast);
  let plural=l.startingPlural;
  host.innerHTML='<div class="fk-world gm-parade"><div class="fk-sign">'+l.intro+'</div>'+
    '<div class="gp-floor">'+cast.map((name,i)=>'<button class="gp-player" data-fk="cast" data-id="'+i+'" data-token="'+name+'">'+actor(name)+'<span>'+prop(l.pic).repeat(l.k===4?2:1)+'</span><b>'+name+'</b></button>').join('')+
    '<div class="gp-line"></div></div>'+
    '<div class="gm-proof"><span><strong></strong>'+l.aside+' <em></em> '+l.end+'.</span></div>'+
    '<div class="gp-tune"><button data-fk="reveal">Subject banner</button><button data-fk="turn"><i aria-hidden="true"></i>Turn crank</button></div>'+
    '<div class="gm-note" role="status"></div></div>'+controls('March');
  const players=all('.gp-player'),line=$('.gp-line'),turn=$('[data-fk=turn]');
  function paint(msg){
    const view=beat(l,team.size,plural);
    players.forEach((b,i)=>{
      const on=team.has(i);
      b.setAttribute('aria-pressed',on);
      b.setAttribute('aria-label',(on?'Remove ':'Add ')+cast[i]);
      b.classList.toggle('gp-on',on);b.classList.remove('gp-offbeat');
    });
    $('.gm-proof strong').textContent=team.size?view.subject:'___';
    $('.gm-proof em').textContent=view.verb;
    $('.gm-note').textContent=msg||'Tap to join or leave. Turn the crank only if the verb needs changing.';
    line.textContent='Parade line · '+team.size+' / '+l.goal;
    turn.setAttribute('aria-label','Turn crank · '+view.verb);
    turn.querySelector('i').style.rotate=plural?'150deg':'-30deg';
  }
  function move(i){
    const b=players[i];
    b.querySelector('canvas').outerHTML=actor(cast[i],'follow');animateCast(b,api.reduced);
  }
  function toggle(i){
    if(team.has(i))team.delete(i);else team.add(i);
    api.sound.place();move(i);paint();
  }
  const clean=players.map((b,i)=>slide(ctx,b,'.gp-line',()=>{if(!team.has(i))toggle(i)}));
  animateCast(host,api.reduced);paint();
  return {
    action(name,b){
      if(name==='cast')toggle(Number(b.dataset.id));
      if(name==='turn'){api.sound.tick();plural=!plural;paint();focusMark(ctx,$('.gm-proof em'))}
      if(name==='reveal'){
        const on=$('.gm-proof strong').classList.toggle('gp-show');
        b.setAttribute('aria-pressed',on);paint(on?'Count the '+l.role+'s to find the subject.':'');
        animate($('.gm-proof strong'),[{scale:'0 1'},{scale:'1 1'}],440);
      }
    },
    check(){
      const {inStep,rightCount,verb,subject}=beat(l,team.size,plural);
      if(!rightCount){
        focusMark(ctx,line);const msg='The parade needs '+l.goal+'. You have '+team.size+'.';
        $('.gm-note').textContent=msg;api.miss(msg,'Tap a performer to change the line.');return;
      }
      api.sound.tone(150,.16,'triangle',.085,56);
      for(const i of team){
        const b=players[i];move(i);
        animate(b,[{translate:'0 0'},{translate:'7px -16px',rotate:'6deg'},{translate:'0 0'}],
          inStep?340:440,{iterations:3,delay:inStep?0:i*88});
        animate(b.querySelector('span'),[{rotate:'-18deg'},{rotate:'18deg'},{rotate:'-18deg'}],310,{iterations:3});
        b.classList.toggle('gp-offbeat',!inStep);
      }
      pause(inStep?1060:1280,()=>{
        if(inStep){finish(subject+l.aside+' '+verb+' '+l.end+'.');return}
        const msg=subject+' '+(l.goal===1?'needs a singular verb.':'need a plural verb.');
        $('.gm-note').textContent=msg;api.miss(msg,'Turn the crank to change '+verb+'.');
      });
    },
    hint(show){
      if(show){team.clear();for(let i=0;i<l.goal;i++)team.add(i);plural=l.goal>1;paint('Ready to march.')}
      api.say(l.goal+' '+l.role+(l.goal>1?'s':'')+' · '+(l.goal>1?l.many:l.one));
    },
    demo(auto){
      animate(players[0],[{translate:'0 0'},{translate:'0 40%'},{translate:'0 0'}],940);focusMark(ctx,turn);
      if(!auto)api.say('Tap a performer to step forward. Turn the crank to change the verb.');
    },stop(){clean.forEach(fn=>fn())}
  };
}
export function launchQuest(c,q,cb){
  return mini(c,q,cb,{round,unit:'Parade',goal:'Keep the sentence and the parade in step.',place:'Parade Square',skill:'Subject and verb',
    blurb:'Three friends are waiting in the wings.',rules:['Drag a performer to the line or tap to join or leave.',
      'Unroll the subject banner. Turn the crank until the verb matches the subject, then march.'],ending:'The whole square is marching in time!',create});
}
