import {launchAdventure} from './adventure.mjs';
import {actor,animateCast} from './adventure-cast.mjs';
import {field,img} from './field-kit.mjs';

const zones=['Market','Gate','Garden','Post'];
const witnesses=['Dot','Fennel','Tally','Goose'];
const backgrounds=['banner-road','banner-arch','root-vault','post-office'];
const produce=[
  ['apples','apples','ūnum mālum','duo māla','tria māla'],
  ['loaves','bread','ūnum pānem','duōs pānēs','trēs pānēs'],
  ['pots','pots','ūnum vās','duo vāsa','tria vāsa']
];
const goods=[
  ['chest','arca','arcae','arcam','parade/chest-closed.png'],
  ['lamp','lucerna','lucernae','lucernam','climb/castles/1-training-tower/lamp.png'],
  ['book','liber','librī','librum','climb/castles/7-sunken-library/book-closed.png']
];
const roles=['Rosa','Stella','Lūna'],players=['Dot','Tally','Fennel'];
const people=['Mārcus','Titus','Quīntus'],recipients=['Mārcō','Titō','Quīntō'];
const tips=[
  'Pack the cart · ūnum = 1, duo or duōs = 2, tria or trēs = 3.',
  'Turn each sign. One object uses the first form, a group uses the second.',
  'The name ending in –a follows. The name ending in –am goes ahead.',
  'Slide each parcel to the name ending in –ō. The name in –ī tells whose item it was.'
];
const titles=[
 ['The apple stall','Bread for the band','Two stalls','A cart left behind','The last order'],
 ['One at a time','A crowd of lamps','Two arches','The library gate','Three wagons'],
 ['In the rose beds','The order changes','A third actor','A disputed sighting','Passing the lead'],
 ['A borrowed book','A traveling lamp','Two seals','A change of hands','The mail train'],
 ['The first thread','Through the hedge','The brass buckle','A strip of red','The ninth banner']
];
const picture=i=>img(goods[i][4],goods[i][0]);
const display=(i,n)=>Array.from({length:n},()=>img('architect/day/ware-'+produce[i][1]+'.png',produce[i][0])).join('');
const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const rotate=(a,n)=>a.slice(n).concat(a.slice(0,n));

// Each witness has an independent staging area. Rewinding one area never
// destroys the evidence already placed in another district.
function witness(kind,d,rng){
  const order=rng.shuffle([0,1,2]);
  const ids=d<2?[kind===3?2-d:d]:order.slice(0,d===4?3:2);
  if(kind===0){
    const goal=ids.map((_,i)=>d===0?1:d===1?2:rng.int(1,3));
    const note=ids.map((id,i)=>produce[id][1+goal[i]]).join(' et ')+' portō.';
    return {kind,ids,goal,note,start:ids.map((_,i)=>d===3?(i?0:goal[i]):0)};
  }
  if(kind===1){
    if(d===3)ids[0]=2;
    if(d===3&&ids[1]===2)ids[1]=1;
    const counts=ids.map((_,i)=>d===0?1:d===1?2:(i+d)%2?3:1);
    const goal=counts.map(n=>Number(n>1));
    return {kind,ids,counts,goal,note:ids.map(id=>goods[id][1]+' / '+goods[id][2]).join(' · '),
      start:goal.map((v,i)=>d===3&&i===0?v:1-v)};
  }
  if(kind===2){
    const [a,b]=d<2?[d,1-d]:order;
    const words=[roles[a],roles[b]+'m'];
    return {kind,ids:d<2?[0,1]:[0,1,2],goal:[a,b],note:(d%2?words.reverse():words).join(' ')+' sequitur.',
      start:d===3?[b,a]:[-1,-1]};
  }
  const goal=rng.shuffle([0,1,2]).slice(0,ids.length);
  const note=ids.map((id,i)=>{
    const owner=d>=3?people[(goal[i]+1)%3].slice(0,-2)+'ī':'';
    return (d%2?[recipients[goal[i]],goods[id][3],owner]:[goods[id][3],owner,recipients[goal[i]]]).filter(Boolean).join(' ')+' dō.';
  }).join(' ');
  return {kind,ids,goal,note,start:goal.map((v,i)=>d===3&&i===0?v:(v+1)%3)};
}
export function round(chapter,rng){
  const tour=rng.shuffle([0,1,2,3]);
  return titles[chapter].map((name,i)=>{
    const kinds=chapter===4?rotate(tour,i%4).slice(0,[2,2,3,3,4][i]):[chapter];
    const steps=kinds.map(k=>witness(k,chapter===4?Math.min(i+1,3):i,rng));
    if(chapter===2&&i===4)steps.push(witness(2,3,rng));
    return {name,steps,chapterGuide:true,cue:'chapter'+chapter,final:chapter===4&&i===4,
      intro:steps.length>1?'Stage the note at each stop. Check it to light the trail, then send Leo.':tips[chapter]};
  });
}
export function firstError(step,values){
  return step.goal.findIndex((v,i)=>values[i]!==v);
}
export function litRoute(steps,states){
  return steps.map((s,i)=>states[i].checked&&same(states[i].values,s.goal));
}
function advice(s,i){
  const v=s.goal[i],id=s.ids[i];
  switch(s.kind){
    case 0:return 'Load '+v+' of the '+produce[id][0]+'.';
    case 1:return 'Use '+goods[id][v+1]+' for '+s.counts[i]+' '+goods[id][0]+(v?'s':'')+'.';
    case 2:return roles[v]+(i?' goes ahead.':' follows behind.');
    case 3:return 'Move the '+goods[id][0]+' to '+people[v]+'. Look for '+recipients[v]+'.';
  }
}
function create({host,l,api,$,all,active,animate,controls,pause,finish}){
  const states=l.steps.map(step=>({values:[...step.start],checked:false})),multi=states.length>1;
  let index=0,slot=0;
  const state=()=>states[index],step=()=>l.steps[index],values=()=>state().values;
  host.innerHTML='<div class="fk-world nb-town"><div class="nb-flags" aria-hidden="true">'+
    Array.from({length:9},(_,i)=>'<i>'+(i===8?'?':'✦')+'</i>').join('')+'</div>'+
    '<div class="nb-report"><button data-fk="witness"></button><div><strong lang="la"></strong><small></small></div></div>'+
    '<div class="nb-play"></div><div class="nb-road"><div class="nb-leo">'+actor('Leo','follow')+'</div>'+
    l.steps.map((s,i)=>'<button data-fk="visit" data-index="'+i+'">'+zones[s.kind]+'</button>').join('')+'</div></div>'+
    controls('Send Leo','<button data-fk="rewind">Rewind</button>');
  const play=$('.nb-play'),town=$('.nb-town'),stops=all('[data-fk=visit]');
  function route(){
    const lit=litRoute(l.steps,states);
    stops.forEach((b,i)=>{
      b.setAttribute('aria-pressed',String(i===index));
      b.classList.toggle('nb-lit',lit[i]);
      b.textContent=(lit[i]?'✓ ':'')+(i+1)+' '+zones[l.steps[i].kind];
    });
    $('[data-fk=check]').textContent=multi&&!lit.every(Boolean)?'Check stop':'Send Leo';
  }
  function pose(){
    const {kind,ids,counts}=step(),v=values();
    if(kind===0)ids.forEach((id,i)=>{
      const b=all('[data-fk=load]')[i];
      b.querySelector('span').innerHTML=display(id,v[i]);
      b.querySelector('small').textContent=produce[id][0]+' × '+v[i];
      b.setAttribute('aria-label','Load '+produce[id][0]+', now '+v[i]);
    });
    if(kind===1)ids.forEach((id,i)=>{
      const b=all('[data-fk=sign]')[i];
      b.querySelector('b').textContent=goods[id][1+v[i]];
      b.setAttribute('aria-label','Turn '+goods[id][0]+' sign for '+counts[i]+', now '+goods[id][1+v[i]]);
    });
    if(kind===2){
      all('[data-fk=slot]').forEach((b,i)=>{
        b.setAttribute('aria-pressed',String(slot===i));
        b.innerHTML=(v[i]<0?'<i>+</i>':actor(players[v[i]],'follow'))+'<b>'+(v[i]<0?'':roles[v[i]]+' · ')+(i?'Ahead':'Follows')+'</b>';
      });
      all('[data-fk=cast]').forEach(b=>b.setAttribute('aria-pressed',String(v.includes(+b.dataset.id))));
      animateCast(play,api.reduced);
    }
    if(kind===3)all('.nb-rail').forEach((el,i)=>{
      el.querySelector('input').value=v[i];el.querySelector('input').setAttribute('aria-valuetext',people[v[i]]);
      el.classList.toggle('nb-left',v[i]===0);
      el.querySelector('.nb-parcel').style.left=(v[i]*100/3+100/6)+'%';
      el.querySelector('output').textContent=goods[ids[i]][0]+' → '+people[v[i]];
    });
    route();
  }
  function change(i,value){
    if(!active())return;
    values()[i]=value;state().checked=false;api.touch();api.sound.tick();
    all('.nb-miss').forEach(el=>el.classList.remove('nb-miss'));pose();
  }
  function cast(id,to){
    if(!active())return;
    const old=values().indexOf(id);
    if(old>=0)values()[old]=values()[to];
    slot=1-to;change(to,id);
  }
  function stage(){
    const {kind,ids,note,counts}=step();
    slot=0;
    town.style.backgroundImage='linear-gradient(#13233b30,#15133288),url(assets/field/'+backgrounds[kind]+'.webp)';
    const w=witnesses[kind],speaker=$('[data-fk=witness]');
    speaker.innerHTML=actor(w)+'<b>'+w+'</b>';
    speaker.setAttribute('aria-label','Interview '+w);
    $('.nb-report strong').textContent=note;
    $('.nb-report small').textContent=tips[kind];
    play.className='nb-play nb-kind'+kind;
    if(kind===0)play.innerHTML=ids.map(id=>'<section><button data-fk="load">'+display(id,1)+'<b>+ Pack</b><span></span><small></small></button>'+
      '<button data-fk="less" aria-label="Remove '+produce[id][0]+'">−</button></section>').join('');
    if(kind===1)play.innerHTML=ids.map((id,i)=>'<button data-fk="sign"><b></b><span>'+picture(id).repeat(counts[i])+'</span><small>↻ Turn</small></button>').join('');
    if(kind===2){
      play.innerHTML='<div class="nb-cast">'+ids.map(id=>'<button data-fk="cast" data-id="'+id+'">'+actor(players[id])+'<b>'+roles[id]+'</b></button>').join('')+
        '</div><div class="nb-pair"><button data-fk="slot"></button><span>→</span><button data-fk="slot"></button></div>';
      all('[data-fk=cast]').forEach(b=>{
        let start;
        b.onpointerdown=e=>{
          if(!active()||e.button||!e.isPrimary)return;
          b.setPointerCapture(e.pointerId);start=[e.clientX,e.clientY];
        };
        b.onpointermove=e=>{if(start)b.style.translate=(e.clientX-start[0])+'px '+(e.clientY-start[1])+'px'};
        b.onlostpointercapture=()=>{start=null;b.style.translate=''};
        b.onpointerup=e=>{
          if(!start)return;
          b.style.translate='';
          const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-fk=slot]');
          if(target&&play.contains(target)){
            const block=ev=>{if(ev.detail)ev.stopImmediatePropagation()};
            b.addEventListener('click',block,{once:true,capture:true});
            setTimeout(()=>b.removeEventListener('click',block,true),350);
            cast(+b.dataset.id,all('[data-fk=slot]').indexOf(target));
          }
        };
      });
    }
    if(kind===3){
      play.innerHTML='<div class="nb-address">'+people.map((p,i)=>'<div>'+actor(['Leo','Fennel','Goose'][i])+'<b>'+p+'</b></div>').join('')+'</div>'+
        ids.map(id=>'<label class="nb-rail"><span class="nb-parcel">'+picture(id)+'<i aria-hidden="true">'+goods[id][3]+'</i></span><input type="range" min="0" max="2" aria-label="Route '+goods[id][0]+'"><output></output></label>').join('');
      all('.nb-rail input').forEach((input,i)=>input.oninput=()=>change(i,+input.value));
    }
    pose();animateCast(town,api.reduced);
  }
  function check(){
    const s=step(),wrong=firstError(s,values());
    if(wrong>=0){
      const el=all(['.nb-kind0 section','[data-fk=sign]','[data-fk=slot]','.nb-rail'][s.kind])[wrong];
      el.classList.add('nb-miss');
      animate(el,[{rotate:'-3deg'},{rotate:'3deg'},{rotate:'0deg'}],370);
      api.miss(['Check the marked cart against the number in the note.','The sign disagrees with the group under it.',
        'Check who is following. Word order can change.','Follow the –ō ending to the recipient.'][s.kind],advice(s,wrong));return;
    }
    const previouslyLit=state().checked;
    state().checked=true;route();
    api.sound.place();
    if(s.kind===2){
      animateCast(play,api.reduced);
      animate($('.nb-pair'),[{translate:'-10% 0'},{translate:'8% 0'},{translate:'0 0'}],700);
    }else for(const el of all('.nb-play img'))animate(el,[{translate:'0 0'},{translate:'0 -16px'},{translate:'0 0'}],440);
    if(multi&&!previouslyLit){
      const next=states.findIndex(v=>!v.checked);
      if(next<0){api.say('All stops are lit. Send Leo along the route.');return}
      pause(540,()=>{
        index=next;api.fresh();stage();api.say('Trail marked. '+tips[step().kind]);
      });
      return;
    }
    if(!litRoute(l.steps,states).every(Boolean)){
      index=states.findIndex(v=>!v.checked);stage();api.say('Check this unlit stop.');return;
    }
    const leo=$('.nb-leo');
    animateCast(leo,api.reduced);
    animate(leo,[{left:'1%'},{left:'86%'}],1000,{easing:'linear',fill:'forwards'});
    animate(town,[{backgroundPosition:'35% center'},{backgroundPosition:'65% center'}],1000,{fill:'forwards'});
    if(l.final){
      $('.nb-flags i:last-child').textContent='IX';town.classList.add('nb-found');
      animate($('.nb-flags'),[{scale:.9},{scale:1.12},{scale:1}],760,{delay:300});
    }
    pause(1080,()=>finish(l.final?'The last note led Leo to the ninth banner!':multi?'Every witness agrees. Leo traced the whole trail.':
      ['The count matches. Leo takes the cart onward.','The gates open for the right number.','The two actors showed who followed whom.','The parcel reached its recipient.'][s.kind]));
  }
  stage();
  return {
    check,
    action(n,b){
      const id=all('[data-fk='+n+']').indexOf(b);
      if(n==='visit'){index=id;stage();api.say(tips[step().kind])}
      if(n==='witness'){animateCast($('.nb-report'),api.reduced);api.say(step().note+' '+tips[step().kind])}
      if(n==='rewind'){states[index]={values:[...step().start],checked:false};stage();api.say('Only this stop was rewound.')}
      if(n==='load'||n==='less'){
        change(id,Math.max(0,Math.min(3,values()[id]+(n==='load'?1:-1))));
        animate(all('[data-fk=load] span')[id],[{scale:.86},{scale:1}],240);
      }
      if(n==='sign'){change(id,1-values()[id]);animate(b.querySelector('b'),[{transform:'rotateX(85deg)'},{transform:'none'}],350)}
      if(n==='slot'){slot=id;pose();api.say('Pick the actor for '+(id?'the front.':'the back.'))}
      if(n==='cast')cast(+b.dataset.id,slot);
    },
    demo(auto){
      const k=step().kind,el=$(['[data-fk=load]>img','[data-fk=sign] b','[data-fk=cast]','.nb-parcel'][k]);
      animate(el,k===3?[{left:'16%'},{left:'83%'},{left:el.style.left}]:[{scale:1},{scale:1.12,translate:'0 22px'},{scale:1}],1000);
      if(!auto)api.say(['Tap Pack for each item. Use minus to unload it.','Tap each arch to flip its sign.',
        'Drag a puppet to a spot or tap a spot and then a puppet.','Use each rail to slide the item under the recipient.'][k]);
    },
    hint(show){
      const s=step(),j=firstError(s,values());
      if(show){state().values=[...s.goal];stage()}
      api.say(j<0?'Ready. Check this stop.':advice(s,j));
    }
  };
}

export function launchQuest(container,quest,callbacks){
  return launchAdventure(container,quest,callbacks,{
    unit:'Scene',goal:'Eight banners fly above the festival. Visit the four witnesses to find the ninth.',
    chapters:[
      ['Market','Count the goods','Dot saw a cart pass the stalls. Pack what the Latin note describes.'],
      ['Gate','One or many','Fennel heard the gate signs turn. Match each sign to the objects below it.'],
      ['Garden','Who follows?','Tally saw the chase. The puppets use Latin stage names.'],
      ['Post','For whom?','The mail clerk saved a parcel slip. Read the names and route the parcels.'],
      ['Banner trail','Combine the notes','Follow a new chain of clues through town. Rewind just the stop that needs a change.']
    ],round,completed:['The market ledger is yours.','The archway is open.','Tally marks the path.','The clerk hands you the last seal.'],
    endTitle:'Nine banners fly!',ending:'Leo unfurled the ninth banner above the square. All four witnesses joined the parade.',
    rules:c=>[c===4?'Use the controls from each district. Check each stop to light the trail.':tips[c],
      'Tap the witness for a reminder. Rewind resets only the current stop. Send Leo when ready.'],
    mount:(host,l,api)=>field(host,l,api,create)
  });
}
