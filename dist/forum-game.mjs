import {mini} from './field-kit.mjs';
import {actor,animateCast} from './adventure-cast.mjs';

const cast=['Leo','Dot','Tally','Fennel'];
const endings=['ō','ās','at','āmus','ātis','ant'];
const voices=['I sing','You sing · one listener','He or she sings','We sing','You sing · several listeners','They sing'];
const list=ids=>ids.map(i=>cast[i]).join(' and ');

// A group containing the speaker takes first person. Otherwise an addressed
// group takes second person. The rest of the cast takes third person.
export function person({speaker,hearers,singers}){
  const role=singers.includes(speaker)?0:singers.some(i=>hearers.includes(i))?1:2;
  return role+(singers.length>1?3:0);
}
export function evaluate(line,lit,dial){
  const extra=cast.map((_,i)=>i).filter(i=>lit.has(i)&&!line.singers.includes(i));
  const missing=line.singers.filter(i=>!lit.has(i));
  return {extra,missing,ok:!extra.length&&!missing.length&&dial===person(line)};
}
export function round(_,rng){
  const [a,b,c]=rng.shuffle([0,1,2,3]);
  const mark=(speaker,hearers,singers)=>({speaker,hearers,singers});
  const scenes=[
    [mark(0,[1],[0])],
    [mark(1,[2],[2])],
    [mark(a,[b],[c])],
    [mark(0,[1],[0,1])],
    [mark(0,[1,2],[1,2]),mark(1,[2],[1,2]),mark(3,[0],[1,2])]
  ];
  return scenes.map((lines,i)=>({name:['One voice','An invitation','Across the Forum','Together','Pass the lead'][i],
    cue:['solo','you','other','group','reply'][i],lines,start:(person(lines[0])+rng.int(1,5))%6}));
}
function create({l,api,host,$,all,active,animate,controls,pause,finish}){
  let beat=0,dial=l.start,drag;
  const lit=new Set(),line=()=>l.lines[beat];
  host.innerHTML='<div class="fk-world fe-stage"><div class="ar-clue"><b></b><strong></strong></div>'+
    '<div class="fe-arc">'+cast.map((n,i)=>'<button data-fk="cast" aria-label="Cue '+n+'"><span></span>'+
      '<i aria-hidden="true"></i>'+actor(n)+'<b>'+n+'</b><small></small></button>').join('')+
    '<div class="fe-stick" aria-hidden="true"></div></div>'+
    '<div class="fe-podium"><button data-fk="back" aria-label="Previous verb ending">‹</button>'+
    '<output><strong lang="la">cant<em></em></strong><span></span></output>'+
    '<button data-fk="next" aria-label="Next verb ending">›</button></div></div>'+controls('Conduct');
  const group=$('.fe-arc'),players=all('[data-fk=cast]'),stick=$('.fe-stick');
  function paint(){
    const q=line();
    $('.ar-clue b').textContent=(l.lines.length>1?'Line '+(beat+1)+' of 3 · ':'')+cast[q.speaker]+' speaks to '+list(q.hearers);
    $('.ar-clue strong').textContent='Cue '+list(q.singers)+'. Give '+cast[q.speaker]+' the Latin verb.';
    players.forEach((b,i)=>{
      b.setAttribute('aria-pressed',String(lit.has(i)));
      b.querySelector('span').textContent=i===q.speaker?'Speaker':q.hearers.includes(i)?'Listener':'On stage';
      b.querySelector('small').textContent=lit.has(i)?'● Ready':'○ Rest';
      b.classList.toggle('speaking',i===q.speaker);
    });
    $('em').textContent=endings[dial];$('output span').textContent=voices[dial];
  }
  function point(i){
    stick.style.left=(12.5+25*i)+'%';
    stick.style.rotate=(-28+19*i)+'deg';
  }
  function cue(i,set){
    if(set)lit.add(i);else lit.delete(i);
    point(i);api.touch();api.sound.tick();paint();
  }
  // Sweep to paint a contiguous section of the chorus. A normal click or
  // keyboard activation toggles just one singer.
  group.onpointerdown=e=>{
    const i=players.indexOf(e.target.closest('button'));
    if(i<0||!active()||!e.isPrimary||e.button!==0)return;
    drag={id:e.pointerId,start:i,last:i,set:!lit.has(i),swept:false};
    players[i].setPointerCapture(e.pointerId);
  };
  group.onpointermove=e=>{
    if(!active()||e.pointerId!==drag?.id)return;
    const rect=group.getBoundingClientRect();
    const i=Math.max(0,Math.min(3,Math.floor((e.clientX-rect.left)*4/rect.width)));
    if(i===drag.last)return;
    drag.swept=true;
    for(let k=Math.min(i,drag.last);k<=Math.max(i,drag.last);k++)cue(k,drag.set);
    drag.last=i;
  };
  group.onpointerup=e=>{
    if(e.pointerId!==drag?.id)return;
    if(drag.swept){
      const b=players[drag.start],skip=event=>{if(event.detail)event.stopImmediatePropagation()};
      b.addEventListener('click',skip,{once:true,capture:true});
      setTimeout(()=>b.removeEventListener('click',skip,true),350);
    }
    drag=null;
  };
  group.onlostpointercapture=()=>{drag=null};
  function check(){
    const q=line(),r=evaluate(q,lit,dial);
    players.forEach((b,i)=>{
      if(lit.has(i)){
        const ring=b.querySelector('i');
        animate(ring,[{opacity:1,scale:.45},{opacity:0,scale:1.75}],830);
        animate(b.querySelector('canvas'),[{translate:'0'},{translate:'0 -14px'},{translate:'0'}],560,{delay:i*60});
        b.querySelector('small').textContent=r.extra.includes(i)?'Extra':'Singing';
        api.sound.tone(360+i*85,.39,'sine',.04);
      }else if(r.missing.includes(i))b.querySelector('small').textContent='Missing';
    });
    animate(stick,[{rotate:'-45deg'},{rotate:'48deg'},{rotate:'0deg'}],640);
    animateCast(host,api.reduced);
    pause(920,()=>{
      if(!r.ok){
        api.miss(r.extra.length?'Let '+list(r.extra)+' rest.':r.missing.length?'Bring in '+list(r.missing)+'.':'The singers are right. Your verb means “'+voices[dial]+'.” Check who is speaking.',
          'The speaker says I or we. A listener is you.');return;
      }
      const result='cant'+endings[dial]+' · '+voices[dial];
      if(beat+1===l.lines.length){finish(result+'. The verb follows the speaker’s point of view.');return}
      beat++;api.fresh();paint();api.say(result+'. Same singers, new speaker. Adjust the ending.');
    });
  }
  paint();
  return {
    begin(){animateCast(host,api.reduced)},
    action(name,b){
      if(name==='cast'){const i=players.indexOf(b);cue(i,!lit.has(i));return}
      dial=(dial+(name==='next'?1:5))%6;paint();api.sound.click();
      animate($('em'),[{transform:'rotateX(95deg)'},{transform:'none'}],260);
    },
    check,
    hint(show){
      const q=line(),goal=person(q);
      if(show){lit.clear();q.singers.forEach(i=>lit.add(i));dial=goal;paint()}
      api.say('Cue '+list(q.singers)+'. '+cast[q.speaker]+' says “'+voices[goal]+'.” Use cant'+endings[goal]+'.');
    },
    demo(auto){
      animate(stick,[{left:'12.5%',rotate:'-30deg'},{left:'87.5%',rotate:'28deg'},{left:'12.5%',rotate:'-30deg'}],1300);
      if(!auto)api.say('Tap one performer or sweep across several. Turn the verb dial, then conduct.');
    }
  };
}
export function launchQuest(container,quest,callbacks){
  return mini(container,quest,callbacks,{round,create,unit:'Scene',place:'The Forum',skill:'Person and number',goal:'Lead the chorus',
    blurb:'The same singers can become “we,” “you” or “they” depending on who is speaking.',
    rules:['Tap the singers or sweep over them. A second tap lets a performer rest.','Turn the ending dial from the speaker’s point of view. Conduct to see who responds.'],
    instruction:'Light up the named singers. Turn the verb dial to match the speaker’s words.',
    ending:'You led the chorus through six verb forms, even when the speaker changed.'});
}
