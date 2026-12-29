import {mini} from './field-kit.mjs';
import {actor,animateCast} from './adventure-cast.mjs';

const days=['Yesterday','Today','Tomorrow'];
const forms=['ābat','at','ābit'];
const words={ambul:['was walking','walks','will walk'],salt:['was dancing','dances','will dance']};
const latin=q=>q.root+forms[q.day];
const meaning=q=>q.who+' '+words[q.root][q.day];
export function round(_,rng){
  const cue=(who,root,day,start,end,cross=false)=>({who,root,day,start,end,cross});
  const beat=rng.int(2,4),[first,second]=rng.shuffle(['ambul','salt']);
  const scenes=[
    [cue('Leo','ambul',1,2,3)],
    [cue('Dot','salt',0,1,5)],
    [cue('Leo','salt',2,beat,beat+1)],
    [cue('Leo',first,0,2,4,true)],
    [cue('Leo',second,0,1,4),cue('Dot',first,2,4,6)]
  ];
  return scenes.map((tasks,i)=>({tasks,cue:['now','past','later','overlap','pair'][i],
    name:['Noon light','A longer shadow','Tomorrow’s show','A visitor arrives','Two days, two actors'][i]}));
}
export function fits(q,r){
  return r.day===q.day&&r.start>=1&&r.end<=6&&
    (q.cross?r.start<3&&r.end>3:r.start===q.start&&r.end===q.end);
}
const ticks=[1,2,3,4,5,6];
const pct=t=>((t-1)*20)+'%';
const span=r=>r.start+'–'+r.end;
function create({host,l,api,$,all,active,animate,controls,pause,finish,later}){
  let part=0,beat=1;
  const ribbons=l.tasks.map(q=>({day:q.day===1?0:1,start:2,end:q.cross?3:4}));
  const current=()=>l.tasks[part],ribbon=()=>ribbons[part];
  host.innerHTML='<div class="fk-world st-room"><div class="ar-clue"><b></b><strong></strong></div>'+
    '<div class="st-play"><div class="st-light"></div><div class="st-troupe"></div><div class="st-guest"></div>'+
    '<div class="st-machine"><button data-fk="earlier" aria-label="Earlier day">‹</button>'+
    '<div class="st-clock" aria-hidden="true"><i></i><b>☀</b></div>'+
    '<button data-fk="later" aria-label="Later day">›</button>'+
    '<output><b></b><strong lang="la"></strong><small></small></output></div></div>'+
    '<div class="st-table"><div class="st-legend"></div><div class="st-rail">'+
    '<div class="st-numbers">'+ticks.map(t=>'<span>'+t+'</span>').join('')+'</div>'+
    '<div class="st-saved" hidden></div><div class="st-band"></div><i class="st-pin"></i></div>'+
    '<div class="st-slides">'+['Start','End'].map(s=>'<label>'+s+' <b></b><input aria-label="'+s+' beat" type="range" min="1" max="6"></label>').join('')+
    '</div><div class="st-rehearse"><button data-fk="step">Step</button><span></span><button data-fk="run">Rehearse</button></div></div></div>'+controls('Play act');
  const sliders=all('.st-slides input'),clock=$('.st-clock'),hand=$('.st-clock i');
  function pose(t,move=false){
    beat=t;
    const q=current(),r=ribbon(),lit=t>=r.start&&t<=r.end;
    const player=$('.st-troupe'),guest=$('.st-guest');
    player.classList.toggle('st-muted',!lit);
    player.style.left=(55+(q.root==='ambul'?Math.max(0,Math.min(t,r.end)-r.start)*(q.cross?3:6):8))+'%';
    player.style.rotate=(q.root==='salt'&&lit?(t%2?12:-12):0)+'deg';
    guest.hidden=!q.cross||t<3;
    $('.st-pin').style.left=pct(t);
    $('.st-rehearse span').textContent='Beat '+t+' · '+(lit?(q.root==='ambul'?'Walking':'Dancing'):'Rest')+(q.cross&&t>=3?' + Dot':'');
    if(move&&lit){
      animate(player,[{translate:'0 0'},{translate:q.root==='salt'?'0 -18%':'0 -4%'},{translate:'0 0'}],300);
      if(t===r.start||t===r.start+3)animateCast(player,api.reduced);
    }
    if(move&&q.cross&&t===3){
      animate(guest,[{translate:'130% 0'},{translate:'0 0'}],370);
      animateCast(guest,api.reduced);
    }
  }
  function paint(){
    const q=current(),r=ribbon(),day=r.day;
    $('.ar-clue b').textContent=(l.tasks.length>1?'Ribbon '+(part+1)+' of 2 · ':'')+(l.index<3?'Stage the English line':'Read the Latin');
    $('.ar-clue strong').textContent=(l.index<3?meaning(q):q.who+' '+latin(q))+
      (q.cross?' · Keep moving before and after Dot enters on beat 3.':' · Light beats '+span(q)+'.');
    hand.style.rotate=((day-1)*62)+'deg';
    $('.st-light').style.rotate=((day-1)*20)+'deg';
    $('.st-room').dataset.day=day;
    $('output b').textContent=days[day];
    $('output strong').innerHTML=q.root+'<em>'+forms[day]+'</em>';
    $('output small').textContent=words[q.root][day];
    $('.st-legend').textContent=(part?'✓ '+latin(l.tasks[0])+' '+span(ribbons[0])+'  •  ':'')+q.who+' · '+days[day];
    all('.st-numbers span').forEach((el,i)=>{
      el.classList.toggle('st-lit',q.cross?i===2:i+1>=q.start&&i+1<=q.end);
    });
    const saved=$('.st-saved');
    if(part){
      saved.hidden=false;saved.style.left=pct(ribbons[0].start);
      saved.style.width=(ribbons[0].end-ribbons[0].start)*20+'%';
    }
    const band=$('.st-band');
    band.style.left=pct(r.start);band.style.width=(r.end-r.start)*20+'%';
    sliders.forEach((el,i)=>{
      el.value=i?r.end:r.start;
      el.previousElementSibling.textContent=el.value;
    });
    pose(beat);
  }
  function stage(){
    $('.st-troupe').innerHTML=actor(current().who,'follow');
    $('.st-guest').innerHTML=current().cross?actor('Dot','follow'):'';
    beat=ribbon().start;paint();animateCast(host,api.reduced);
  }
  function stretch(i,value){
    if(!active())return;
    const r=ribbon();
    if(i)r.end=Math.max(r.start+1,value);
    else r.start=Math.min(r.end-1,value);
    beat=i?r.end:r.start;
    api.touch();api.sound.tick();paint();
  }
  sliders.forEach((el,i)=>el.oninput=()=>stretch(i,+el.value));
  // Grab the nearer ribbon end, then keep it under the same pointer.
  const rail=$('.st-rail');
  let edge;
  function at(e){
    const box=rail.getBoundingClientRect();
    return Math.min(6,Math.max(1,1+Math.round((e.clientX-box.left)*5/box.width)));
  }
  rail.onpointerdown=e=>{
    if(!active()||!e.isPrimary||e.button!==0)return;
    rail.setPointerCapture(e.pointerId);
    const t=at(e),r=ribbon();
    edge=Math.abs(t-r.start)<Math.abs(t-r.end)?0:1;
    stretch(edge,t);
  };
  rail.onpointermove=e=>{
    if(rail.hasPointerCapture(e.pointerId)&&at(e)!==beat)stretch(edge,at(e));
  };
  function turn(day){
    if(!active()||day===ribbon().day)return;
    ribbon().day=day;api.touch();api.sound.click();paint();
  }
  function adjust(e){
    const box=clock.getBoundingClientRect(),x=(e.clientX-box.left)/box.width;
    turn(x<.34?0:x>.66?2:1);
  }
  clock.onpointerdown=e=>{
    if(!active()||!e.isPrimary||e.button!==0)return;
    clock.setPointerCapture(e.pointerId);adjust(e);
  };
  clock.onpointermove=e=>{if(clock.hasPointerCapture(e.pointerId))adjust(e)};
  function play(done){
    if(api.reduced)pose(current().cross?3:ribbon().start);
    else ticks.forEach(t=>later(()=>{pose(t,true);if(t===ribbon().start)api.sound.tick()},(t-1)*345));
    pause(2080,done);
  }
  stage();
  return {
    guide:'<span><kbd>Tab</kbd> Pick control</span><span><kbd>← →</kbd> Stretch ribbon</span>',
    action(name){
      if(name==='run')play(()=>api.say('Use Step to inspect any beat. The gold numbers show the cue.'));
      if(name==='step')pose(beat%6+1,true);
      if(name==='earlier')turn((ribbon().day+2)%3);
      if(name==='later')turn((ribbon().day+1)%3);
    },
    demo(auto){
      animate(hand,[{rotate:'-62deg'},{rotate:'62deg'},{rotate:hand.style.rotate}],1200);
      animate($('.st-band'),[{scale:'.4 1'},{scale:'1 1'}],1000);
      if(!auto)api.say('Turn the shadow to change the verb. Drag the ends of the ribbon, then use Step to see one beat at a time.');
    },
    hint(show){
      const q=current();
      if(show){Object.assign(ribbon(),{day:q.day,start:q.start,end:q.end});beat=q.start;paint()}
      api.say(days[q.day]+' · '+latin(q)+' means “'+words[q.root][q.day]+'.” Try beats '+span(q)+'.');
    },
    check(){
      const q=current(),r=ribbon();
      if(!fits(q,r)){
        if(q.day!==r.day){
          animate(hand,[{scale:1},{scale:1.2},{scale:1}],430);
          api.miss(words[q.root][r.day]+' fits '+days[r.day].toLowerCase()+'. Turn the shadow again.','Look at the verb ending.');
        }else{
          pose(q.cross?3:r.start);
          animate($('.st-band'),[{translate:'0 0'},{translate:'0 -6px'},{translate:'0 0'}],420);
          api.miss(q.cross?'Start before beat 3 and end after it.':'Your ribbon lights '+span(r)+'. The cue lights '+span(q)+'.','Adjust the two ends.');
        }
        return;
      }
      play(()=>{
        const note=latin(q)+' · '+meaning(q)+'.';
        if(part+1===l.tasks.length){finish(note+(q.cross?' Dot arrived mid-action.':''));return}
        part++;api.fresh();stage();api.say(note+' First ribbon saved. Now stage Dot’s line.');
      });
    }
  };
}
export function launchQuest(container,quest,callbacks){
  return mini(container,quest,callbacks,{round,create,unit:'Act',place:'Shadow Theatre',skill:'Latin tenses',goal:'Wind the shadow clock',
    blurb:'Leo and Dot need a timekeeper. A single ending changes when their story happens.',
    rules:['Turn the sundial with the arrows or drag the shadow. Watch the Latin ending change.',
      'Set both ends of the ribbon. Use Step or Rehearse to preview the action, then play the act.'],
    instruction:'Turn the dial. Set Start and End to light the requested beats.',
    ending:'You staged the present, the ongoing past and the future with Latin verbs.'});
}
