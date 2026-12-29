import {launchAdventure} from './adventure.mjs';
import {actor,animateCast} from './adventure-cast.mjs';
import {field} from './field-kit.mjs';

const names=[['Mārcus','Mārcum'],['Rosa','Rosam'],['Titus','Titum'],['Lūna','Lūnam']];
const pr=[['is','eum'],['ea','eam']];
const verbs=[['vīdit','videt','vidēbit'],['salūtāvit','salūtat','salūtābit']];
const meaning=[['saw','sees','will see'],['greeted','greets','will greet']];
const times=['Yesterday','Today','Tomorrow'];
const days=['Herī','Hodiē','Crās'];
const chapters=[
  ['Cast','Name the players','Tie the two name ribbons to the actors playing those parts.'],
  ['Ribbons','Follow pronouns','Use the cast list to connect he, she, him and her to the players.'],
  ['Stage','Shape the endings','Turn the word blocks. The ending tells us who does the seeing.'],
  ['Clock','Sequence events','Bind each verb to the time of the action. Watch the light change with the clock.'],
  ['Living book','Restore the tale','Cast the actors, trace the pronouns and set the story in time.']
];
const stories=['A knock at dawn','Across the bridge','By the gate','The lost messenger','A royal welcome'];
const tips=[
 'Select a name ribbon, then tap its actor. You can also drag the name.',
 'is = he · ea = she · eum = him · eam = her. Tie each word to its actor.',
 'Tap a word to turn its ending. The actor doing the action ends in –us or –a. The other ends in –um or –am.',
 'Turn the wheel until the verb matches the time. Use the key below.'
];
const pair=(reverse,a,b)=>reverse?[b,a]:[a,b];
const nom=id=>names[id]?.[0];
export function round(c,rng){
  return stories.map((name,i)=>{
    const ids=pair(rng.int(0,1),2*rng.int(0,1),1+2*rng.int(0,1));
    const cast=pair(ids[0]%2,i%2?'Fennel':'Leo',i%3?'Dot':'Tally');
    const kinds=c===4?(i<2?[0,1]:i===2?[0,2,1]:[0,1,2,1]):c===3?Array(i<2?1:i<4?2:3).fill(3):[c];
    const start=rng.int(0,1);
    const pages=kinds.map((kind,j)=>{
      const who=(start+j)%2;
      const action=(i+j)%2;
      const clock=kind===3||(c===4&&j>0);
      const time=clock?(kinds.length===1?i*2:Math.min(2,j-(c===4?1:0))):1;
      const order=pair((i+j)%2,0,1);
      return {kind,who,order,action,clock,time,ids,cast,offset:rng.int(1,2),keep:i===0?-1:rng.int(-1,1)};
    });
    return {name,pages,cue:'chapter'+c,chapterGuide:true,intro:tips[c]||'Turn the pages to combine all four skills.'};
  });
}
export function beginPage(p){
  return {order:p.order.slice(),links:p.kind<2?[-1,-1]:[0,1],ends:p.kind===2?[0,1].map(k=>Number((k===p.who)!==(k===p.keep))):[p.who,1-p.who],
    time:p.clock?(p.time+p.offset)%3:1};
}
export function problem(p,s){
  if(p.kind<2&&s.links.some((a,i)=>a!==i))return 'ribbon';
  if(p.kind===2&&s.ends.some((v,i)=>v!==Number(p.who!==i)))return 'ending';
  if(p.clock&&s.time!==p.time)return 'clock';
  return '';
}
// A page binds its own words to the cast. Later pronouns depend on the
// name binding but keep their own work when the first page is reopened.
export function ready(pages,states){
  return pages.map((p,i)=>!problem(p,states[i])&&(!i||pages[0].kind!==0||!problem(pages[0],states[0])));
}
const word=(p,s,k)=>p.kind===0?nom(p.ids[k]):p.kind===1?pr[p.ids[k]%2][s.ends[k]]:names[p.ids[k]][s.ends[k]];
const translation=(p,who,t)=>nom(p.ids[who])+' '+meaning[p.action][t]+' '+nom(p.ids[1-who])+'.';
function create({host,l,api,$,all,active,animate,pause,finish,controls}){
  const {pages}=l,states=pages.map(beginPage);
  let page=0,pick=0;
  const current=()=>pages[page],state=()=>states[page];
  host.innerHTML='<div class="fk-world ll-room"><div class="ll-volume"><div class="ll-tabs"></div><div class="ll-sheet"></div></div></div>'+
    controls('Play book','<button data-fk="preview">Preview</button>');
  function updateTabs(){
    const lit=ready(pages,states);
    $('.ll-tabs').innerHTML=lit.map((ok,i)=>'<button data-fk="page" data-i="'+i+'" aria-pressed="'+(page===i)+'">'+(ok?'✓ ':'')+'Page '+(i+1)+'</button>').join('');
  }
  function caption(){
    const p=current();
    if(p.kind===0)return 'Cast list · '+p.ids.map((id,k)=>nom(id)+' = '+p.cast[k]).join(' · ');
    if(p.kind===2)return (p.clock?times[p.time]+' · ':'')+translation(p,p.who,p.time)+' · '+p.ids.map((id,k)=>nom(id)+' = '+p.cast[k]).join(' · ');
    return (p.clock?times[p.time]+' · ':'')+p.ids.map((id,k)=>nom(id)+' ('+(id%2?'she':'he')+') = '+p.cast[k]).join(' · ');
  }
  function paint(){
    const p=current(),s=state(),ribbon=p.kind<2;
    const action=verbs[p.action][s.time];
    const clock=p.clock?'<button data-fk="time" class="ll-wheel" aria-label="Turn clock, '+action+'"><i style="--hand:'+((s.time-1)*115)+'deg"></i>'+action+'</button>':'';
    const link=s.order.map((k,i)=>{
      const a=s.links[k];if(!ribbon||a<0)return '';
      const x=i?75:25,y=a?75:25;
      return '<path d="M'+x+' 0 C'+x+' 27 '+y+' 10 '+y+' 40" stroke="'+(i?'#df5164':'#187bb0')+'"/>';
    }).join('');
    const sheet=$('.ll-sheet');
    sheet.innerHTML='<div class="ll-clue"><b>'+caption()+'</b><small>'+tips[p.kind]+'</small></div>'+
      '<div class="ll-stage ll-sun'+s.time+'"><div class="ll-words">'+s.order.map(k=>'<button data-fk="word" data-i="'+k+'" aria-pressed="'+(ribbon&&pick===k)+'" '+(p.kind===3?'disabled':'')+'>'+word(p,s,k)+'</button>').join('')+'</div>'+
      '<svg class="ll-cords" aria-hidden="true" viewBox="0 0 100 40" preserveAspectRatio="none">'+link+'</svg>'+
      '<div class="ll-players">'+p.cast.map((a,k)=>'<button data-fk="player" data-i="'+k+'" '+(!ribbon?'disabled':'')+'>'+actor(a)+'<span>'+a+(ribbon&&s.links.includes(k)?' · '+word(p,s,s.links.indexOf(k)):'')+'</span></button>').join('')+'</div>'+
      '<div class="ll-verb">'+(p.kind===0?'Cast':action)+'</div></div>'+
      '<div class="ll-binding"><button data-fk="swap">⇄ Order</button><b lang="la">'+(p.kind===0?s.order.map(k=>word(p,s,k)).join(' et '):(p.clock?days[p.time]+' ':'')+s.order.map(k=>word(p,s,k)).join(' ')+' '+action+'.')+'</b>'+clock+'</div>';
    if(p.clock)sheet.insertAdjacentHTML('beforeend','<small class="ll-key">'+days[p.time]+' = '+times[p.time].toLowerCase()+' · '+verbs[p.action].map((v,i)=>v+' = '+meaning[p.action][i]).join(' · ')+'</small>');
    updateTabs();animateCast(sheet,api.reduced);
    if(ribbon)for(const el of all('[data-fk=word]'))bindDrag(el);
  }
  function bindDrag(el){
    let ghost;
    function clear(){ghost?.remove();ghost=null}
    el.onpointerdown=e=>{
      if(!active()||!e.isPrimary||e.button!==0)return;
      el.setPointerCapture(e.pointerId);
      const x=e.clientX,y=e.clientY;
      el.onpointermove=m=>{
        if(!el.hasPointerCapture(m.pointerId)||Math.hypot(m.clientX-x,m.clientY-y)<6)return;
        if(!ghost){ghost=document.createElement('b');ghost.className='ll-ghost';ghost.textContent=el.textContent;host.append(ghost)}
        ghost.style.left=m.clientX+'px';ghost.style.top=m.clientY+'px';
      };
      el.onpointerup=u=>{
        const end=document.elementFromPoint(u.clientX,u.clientY)?.closest('[data-fk=player]');
        if(ghost&&active()&&end&&host.contains(end)){pick=+el.dataset.i;tie(+end.dataset.i)}
        clear();
      };
    };
    el.onlostpointercapture=el.onpointercancel=clear;
  }
  function tie(i){
    const s=state(),old=s.links.indexOf(i);
    if(old>=0)s.links[old]=s.links[pick];
    s.links[pick]=i;pick=1-pick;api.touch();api.sound.place();paint();
    animate($('.ll-cords'),[{scale:'1 0'},{scale:'1 1'}],310);
    api.say(s.links.includes(-1)?'Tie the ribbon for '+word(current(),s,pick)+'.':'Both ribbons are tied. Preview the scene or play the book.');
    const now=all('[data-fk=word]').find(b=>+b.dataset.i===pick);
    now.focus({preventScroll:true});
  }
  function turn(n){
    page=n;pick=state().order[0];paint();
    animate($('.ll-sheet'),[{transform:'perspective(800px) rotateY(-55deg)'},{transform:'perspective(800px) rotateY(0deg)'}],350);
  }
  function perform(){
    const p=current(),s=state(),nodes=all('.ll-players canvas');
    const lead=p.kind===2?s.ends.indexOf(0):p.who;
    if(p.kind===0){
      nodes.forEach((el,i)=>animate(el,[{scale:'1 .05'},{scale:'1 1.12'},{scale:'1 1'}],460,{delay:i*130}));
      api.say(p.ids.map((id,k)=>nom(id)+' · '+(p.cast[s.links[k]]||'?')).join(' / '));return;
    }
    if(lead<0||s.ends[0]===s.ends[1]){api.say('Give the action to one actor. Give the other the object ending.');return}
    const leadActor=s.links[lead],other=s.links[1-lead];
    if(leadActor<0||other<0){api.say('Tie both ribbons before the actors can move.');return}
    const a=nodes[leadActor],b=nodes[other];
    a.dataset.mood='follow';animateCast($('.ll-players'),api.reduced);
    animate(a,[{translate:'0 0'},{translate:(leadActor?'-':'')+'45% 0',rotate:(leadActor?'-':'')+'13deg'},{translate:'0 0'}],900);
    animate(b,[{translate:'0 0'},{translate:'0 -12%'},{translate:'0 0'}],330,{delay:410});
    const effect=document.createElement('em');effect.textContent=p.action?'Hello!':'✦';
    effect.className='ll-bubble';effect.style.left=leadActor?'59%':'29%';$('.ll-stage').append(effect);
    animate(effect,[{opacity:0,scale:.3},{opacity:1,scale:1.1},{opacity:1,scale:1}],540);
    const castMap=page>0&&pages[0].kind===0?states[0].links:[0,1];
    const label=a=>nom(p.ids[castMap.indexOf(a)])||p.cast[a];
    api.say(label(leadActor)+' '+meaning[p.action][s.time]+' '+label(other)+'.');
  }
  function play(i){
    turn(i);perform();
    pause(1100,()=>i+1<pages.length?play(i+1):finish('Every ribbon and verb fits the story.'));
  }
  function guide(show){
    const i=ready(pages,states).indexOf(false);
    if(i<0){api.say('Ready to play the book.');return}
    turn(i);
    const p=current(),s=state(),issue=problem(p,s);
    const text=issue==='clock'?'Turn to '+verbs[p.action][p.time]+' for '+times[p.time].toLowerCase()+'.':issue==='ending'?
      'Use '+nom(p.ids[p.who])+' and '+names[p.ids[1-p.who]][1]+'.':
      p.cast.map((a,k)=>word(p,s,k)+' goes to '+a).join(' · ');
    if(show){s.links=[0,1];s.ends=[p.who,1-p.who];s.time=p.time;paint()}
    api.say(text);
  }
  pick=state().order[0];paint();
  return {
    check(){
      const n=ready(pages,states).indexOf(false);
      if(n<0){play(0);return}
      turn(n);perform();
      const issue=problem(current(),state());
      const el=$(issue==='clock'?'.ll-wheel':issue==='ending'?'.ll-words':'.ll-players');
      el.classList.add('folio-error');
      api.miss('Page '+(n+1)+' · '+({clock:'The action happens at the wrong time.',ending:'The actors need different roles.',ribbon:'A ribbon is missing or tied to the wrong actor.'})[issue],tips[current().kind]);
    },
    action(n,b){
      const s=state(),p=current(),k=+b.dataset.i;
      if(n==='page'){turn(k);api.fresh();api.say(tips[current().kind]);all('[data-fk=page]')[k].focus({preventScroll:true});return}
      if(n==='preview'){paint();perform();return}
      if(n==='player'){tie(k);return}
      if(n==='word'&&p.kind<2){
        pick=k;all('[data-fk=word]').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
        api.say('Choose the actor for '+word(p,s,k)+'.');return;
      }
      if(n==='word')s.ends[k]=1-s.ends[k];
      if(n==='swap')s.order.reverse();
      if(n==='time')s.time=(s.time+1)%3;
      api.sound.tick();paint();
      const changed=n==='word'?all('[data-fk=word]').find(el=>+el.dataset.i===k):$('[data-fk='+n+']');
      changed?.focus({preventScroll:true});
      animate(n==='time'?$('.ll-wheel i'):n==='swap'?$('.ll-words'):changed,
        n==='time'?[{transform:'rotate(-120deg)'},{transform:'rotate(0deg)'}]:[{transform:'rotateX(75deg)'},{transform:'none'}],320);
    },
    demo(auto){
      const p=current(),el=$('[data-fk=word]');
      if(p.kind<2){
        const a=el.getBoundingClientRect(),z=all('[data-fk=player]')[+el.dataset.i].getBoundingClientRect();
        animate(el,[{translate:'0 0'},{translate:(z.x-a.x+(z.width-a.width)/2)+'px '+(z.y-a.y)+'px'},{translate:'0 0'}],1300);
      }else if(p.kind===2)animate(el,[{transform:'none'},{transform:'rotateX(85deg)'},{transform:'none'}],840);
      else animate($('.ll-wheel i'),[{transform:'rotate(-120deg)'},{transform:'none'}],850);
      if(!auto)api.say(tips[p.kind]);
    },hint:guide
  };
}
export function launchQuest(container,quest,callbacks){
  return launchAdventure(container,quest,callbacks,{unit:'Book',chapters,round,
    log:`<details class="folio-copy ll-reading"><summary>Open a bonus story</summary>
      <article><header>A royal welcome</header>
      <div class="ll-scene">${actor('Leo')}${actor('Dot')}</div>
      <p lang="la">Herī Mārcus Rosam vīdit. Hodiē ea eum salūtat. Crās is eam salūtābit.</p>
      <details><summary>Read in English</summary><p>Yesterday Marcus saw Rosa. Today she greets him. Tomorrow he will greet her.</p></details>
      </article></details>`,
    rehearsal(panel,quiet){const tale=panel.querySelector('.ll-reading');if(tale)tale.ontoggle=()=>{if(tale.open)animateCast(tale,quiet)}},
    goal:'Recover the missing stories by giving each player a part in the pop-up book.',
    completed:['The cast has its names.','The ribbons connect.','The roles are in place.','The clock is running.'],
    endTitle:'The shelves are glowing!',ending:'The book is alive again. Every actor has a part.',
    rules:c=>[tips[c]||'Work from page to page. Tie each ribbon, turn the endings and set the clock.',
      'Preview your version. Order swaps the words without changing their roles. Play book performs all the pages.'],
    mount:(host,l,api)=>field(host,l,api,create)
  });
}
