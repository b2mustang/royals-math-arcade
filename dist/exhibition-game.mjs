import {launchAdventure} from './adventure.mjs';
import {actor,animateCast} from './adventure-cast.mjs';
import {field} from './field-kit.mjs';

const sources=[
  "https://www.nps.gov/articles/wrightflyer.htm",
  "https://guides.loc.gov/chronicling-america-golden-spike/introduction",
  "https://www.loc.gov/static/classroom-materials/industrial-revolution-in-the-united-states/documents/morse.pdf#page=1",
  "https://www.loc.gov/item/today-in-history/march-10/",
  "https://science.nasa.gov/jupiter/jupiter-moons/",
  "https://science.nasa.gov/mission/hubble/overview/hubble-timeline/hubble-history-timeline-full-text/",
  "https://www.archives.gov/milestone-documents/declaration-of-independence",
  "https://www.archives.gov/milestone-documents/19th-amendment",
  "https://pioneersofflight.si.edu/content/ryan-nyp-spirit-st-louis",
  "https://www.si.edu/object/nmah_855475",
  "https://science.nasa.gov/resource/eagles-return/",
  "https://www.archives.gov/milestone-documents/constitution"
];
// Teaching models. Dates identify the event described on each record.
export const collection=[
  ['Wright Flyer',1903,'Kitty Hawk','The Wright brothers flew a powered aircraft in North Carolina.'],
  ['Golden spike',1869,'Utah','Railroad crews joined two lines at Promontory Summit.'],
  ['Telegraph',1844,'Baltimore','A coded message traveled by wire from Washington to Baltimore.'],
  ['Telephone',1876,'Boston','Alexander Graham Bell sent spoken words to Thomas Watson.'],
  ['Spyglass',1610,'Jupiter','Galileo observed four moons around Jupiter from Earth.'],
  ['Hubble',1990,'Earth orbit','The shuttle Discovery launched a telescope above the atmosphere.'],
  ['Declaration',1776,'Independence','Congress adopted the statement separating the colonies from Britain.'],
  ['19th Amendment',1920,'Voting rights','Ratification barred denying the vote on the basis of sex. Other barriers remained.'],
  ['Spirit of St. Louis',1927,'Paris','Lindbergh flew solo nonstop from New York to Paris.'],
  ['Phonograph',1877,'Edison','Thomas Edison invented a machine to record sound and play it back.'],
  ['Lunar module',1969,'The Moon','Apollo 11 astronauts landed on the Moon in Eagle.'],
  ['Constitution',1787,'Philadelphia','Delegates signed a plan for the United States government.']
].map(([label,year,tag,fact],id)=>({label,year,tag,fact,url:sources[id]}));

const questions=[
 ['How did the Wright brothers fly?','What joined the tracks in Utah?','Show me two ways people crossed distances.'],
 ['How did coded news reach Baltimore?','What carried a voice in Boston?','Show me two ways to send a message.'],
 ['How did Galileo see distant moons?','What telescope went into orbit?','Compare observing from Earth and from space.'],
 ['Which record announced independence?','Which change protected voting rights?','How did two documents change American life?']
];
export function round(chapter,rng){
  const finale=chapter===4;
  const [a,b]=[chapter*2,chapter*2+1];
  return ['First arrival','Another visitor','Side by side','A blocked aisle','The guided tour'].map((name,i)=>{
    const wanted=finale?[[8,9],[10,11],[9,10],[8,10,11],[8,9,10,11]][i]:[[a],[b],[a,b],[a,b],[a,b]][i];
    const repair=i===3,ordered=i===4;
    const order=rng.shuffle(wanted);
    const prompt=finale?['Find a flight to Paris and a machine that kept sounds.','Show me a Moon landing and a plan of government.',
      'Pair a sound recorder with a spacecraft.','Clear the route between the flight, the landing and the signed plan.',
      'Guide me through all four displays, oldest event first.'][i]:i===3?'The visitor is trapped. Move a case and repair the crossed dates.':
      ordered?'Show me both records, oldest event first.':questions[chapter][i];
    const stock=finale&&i<3?[8,9,10,11]:finale?wanted:[a,b];
    const initial=repair?order.map((id,j)=>({id,at:[6,1,11][j],tag:order[(j+1)%order.length]})):[];
    return {name,prompt,wanted,stock:rng.shuffle(stock),records:rng.shuffle(stock),initial,ordered,repair,
      pillars:repair&&order.length===2?[11]:i===2?[7]:[],cue:'chapter'+chapter,chapterGuide:true,
      intro:repair?'Move a case out of the aisle. Attach the correct records.':ordered?'The numbers mark visit order. Select a case and use First to change it.':'Place each model, then attach its dated record. Keep a path from IN to OUT.'};
  });
}

export const neighbors=n=>[n+1,n-1,n+5,n-5].filter(v=>v>=0&&v<15&&Math.abs(n%5-v%5)+Math.abs(Math.floor(n/5)-Math.floor(v/5))===1);
export function walk(cases,pillars){
  const blocked=new Set([...cases.map(c=>c.at),...pillars]);
  const path=[5],stops=[];
  // Every aisle is two-way. Greedy nearest viewing spots stay in the
  // entrance component, so the visitor can always double back.
  for(const item of [...cases,null]){
    const targets=item?neighbors(item.at):[9],start=path.at(-1);
    const queue=[[start]],seen=new Set([start]);
    let leg;
    while(queue.length){
      const here=queue.shift(),n=here.at(-1);
      if(targets.includes(n)){leg=here;break}
      for(const next of neighbors(n))if(!blocked.has(next)&&!seen.has(next)){
        seen.add(next);queue.push([...here,next]);
      }
    }
    if(!leg)return {path,stops,blocked:true,at:item?.at??9};
    path.push(...leg.slice(1));
    if(item)stops.push(path.length-1);
  }
  return {path,stops,blocked:false};
}
export function inspect(l,cases){
  const extra=cases.find(c=>!l.wanted.includes(c.id));
  if(extra)return {at:extra.at,message:'This model answers another question. Return it to the shelf.'};
  if(l.wanted.some(id=>!cases.some(c=>c.id===id)))return {message:'An exhibit is missing. Read the visitor’s question and add another model.'};
  const route=walk(cases,l.pillars);
  if(route.blocked)return {...route,message:'The dotted trail stops here. Move a case to leave a clear aisle to every model and OUT.'};
  const bad=cases.find(c=>c.id!==c.tag);
  if(bad)return {at:bad.at,message:bad.tag==null?'Attach a dated record to the marked case.':'The marked record belongs to another model. Read its source and replace the tag.'};
  if(l.ordered&&cases.some((c,i)=>i&&collection[c.id].year<collection[cases[i-1].id].year)){
    return {message:'Follow the years from earliest to latest. Tap a case, then First, to bring it to the front.'};
  }
  return {...route,ok:true};
}
const drawings=[
  '<path d="M12 16H80M9 40H83M19 17V40M72 17V40M32 17L60 40L67 17L27 40" stroke="#ffe19a" stroke-width="4" fill="none"/><path d="M5 41H85L74 49H23Z" fill="#9d431b"/>',
  '<path d="M14 46H77M10 54H82" stroke="#a9c9e9" stroke-width="5"/><path d="M23 10H65V21H51V44L44 52L36 44V21H23Z" fill="#ffc23a" stroke="#ffe999" stroke-width="3"/>',
  '<rect x="8" y="41" width="76" height="13" rx="4" fill="#b56e36"/><path d="M22 41V30H34V41M65 41V17" stroke="#ebbb6a" stroke-width="7"/><g class="ex-key"><path d="M14 30L73 13" stroke="#ffdc89" stroke-width="6"/><ellipse cx="14" cy="23" rx="12" ry="8" fill="#7aadc1"/></g>',
  '<path fill="#ffca72" d="M14 49L26 24H65L78 49V55H14Z"/><circle cx="46" cy="38" r="11" fill="#493344" stroke="#aa6a39" stroke-width="5"/><g class="ex-handset"><path d="M16 21Q46 -3 76 21" stroke="#92d5db" fill="none" stroke-width="11"/><path d="M6 26L24 14M66 14L84 26" stroke="#4095a0" stroke-width="9"/></g>',
  '<path d="M30 56L45 27L61 56" stroke="#c67738" stroke-width="7" fill="none"/><path d="M12 40L74 12" stroke="#ffcd6b" stroke-width="14"/><path d="M67 3L77 24M10 34L15 45" stroke="#499ed1" stroke-width="7"/>',
  '<g transform="rotate(-18 45 30)"><path d="M20 6H42V54H20ZM53 6H75V54H53Z" fill="#569be9" stroke="#94ddff" stroke-width="2"/><rect x="11" y="19" width="66" height="22" rx="9" fill="#d3d4cc"/><ellipse cx="73" cy="30" rx="9" ry="13" fill="#283e6e" stroke="#ffcd6c" stroke-width="4"/></g>',
  '', '',
  '<path d="M37 3H53L54 23L86 30V39L53 35L50 48L64 53V57H26V53L40 48L37 35L4 39V30L36 23Z" fill="#bdd9e0"/><path class="ex-prop" d="M25 6H65" stroke="#f7bf62" stroke-width="5"/>',
  '<path d="M31 41Q42 12 70 6V38Q51 28 31 41Z" fill="#f9c451"/><path class="ex-sound" opacity="0" d="M77 10Q88 22 77 34M82 6Q96 22 82 38" stroke="#fff7bc" fill="none" stroke-width="3"/><ellipse cx="70" cy="22" rx="9" ry="16" fill="#bf5f26"/><path d="M26 28V44H66" fill="none" stroke="#95d5d7" stroke-width="7"/><rect x="13" y="44" width="64" height="12" rx="4" fill="#aa582b"/>',
  '<path d="M14 55L31 29H59L76 55M6 55H23M66 55H84" fill="none" stroke="#f7d482" stroke-width="4"/><path d="M20 27H70V41H20Z" fill="#db842a"/><path d="M26 25L31 6H59L64 25Z" fill="#cccbd4"/><path d="M34 11H56L45 20Z" fill="#293862"/>',''
];
function model(id){
  const scroll='<rect x="19" y="4" width="52" height="52" rx="4" fill="#ffe7ab"/><path d="M26 15H64M26 23H56M26 31H60M26 39H42" stroke="#714334" stroke-width="3"/><circle cx="59" cy="43" r="9" fill="'+(id===6?'#c13436':id===7?'#743fa4':'#1a807a')+'"/>';
  return '<svg class="ex-model" aria-hidden="true" viewBox="0 0 90 60"><g>'+ (drawings[id]||scroll)+'</g></svg>';
}
const cellName=n=>'ABC'[Math.floor(n/5)]+(n%5+1);
const x=n=>(n%5*20+10)+'%',y=n=>(Math.floor(n/5)*100/3+100/6)+'%';
function create({host,l,api,$,all,active,controls,animate,finish,pause,later}){
  let cases=l.initial.map(c=>({...c})),choice=null,drag;
  host.innerHTML='<div class="fk-world ex-room"><div class="ar-clue"><b>Dot asks · '+l.wanted.length+' display'+(l.wanted.length===1?'':'s')+' needed</b>'+l.prompt+'</div>'+
    '<div class="ex-layout"><div class="ex-floor">'+Array.from({length:15},(_,i)=>'<button data-fk="tile" data-cell="'+i+'"></button>').join('')+
    '<div class="ex-visitor">'+actor('Dot','follow')+'</div></div>'+
    '<div class="ex-supply"><b>1 · Move a model onto the floor</b><div class="ex-shelf">'+l.stock.map(id=>'<button data-fk="item" data-code="'+id+'">'+model(id)+'<span>'+collection[id].label+'</span></button>').join('')+
    '</div><b>2 · Attach a record to a case</b><div class="ex-tags">'+l.records.map(id=>'<button data-fk="record" data-code="'+id+'">'+collection[id].year+'<small>'+collection[id].tag+'</small></button>').join('')+'</div>'+
    '<div class="ex-tools"><button data-fk="first">First</button><button data-fk="remove">Return</button><button data-fk="cancel">Clear pick</button></div></div></div>'+
    '<div class="ex-detail" aria-live="polite"></div></div>'+controls('Start tour');
  $('.ex-room').classList.toggle('ex-night',l.chapter===2||l.chapter===4);
  const tiles=all('[data-cell]'),visitor=$('.ex-visitor'),detail=$('.ex-detail');
  const at=n=>cases.find(c=>c.at===n),find=id=>cases.find(c=>c.id===id);
  function info(id){
    const item=collection[id];
    detail.innerHTML='<b>'+item.year+' · '+item.tag+'</b> '+item.fact+' <a href="'+item.url+'" target="_blank" rel="noopener">Source ↗</a>';
  }
  function draw(){
    const route=walk(cases,l.pillars);
    tiles.forEach((el,i)=>{
      const c=at(i),position=cellName(i);
      el.className='';
      el.disabled=l.pillars.includes(i)||i===5||i===9;
      el.classList.toggle('ex-path',route.path.includes(i));
      el.classList.toggle('ex-wall',l.pillars.includes(i));
      el.classList.toggle('ex-case',!!c);
      el.setAttribute('aria-pressed',String(!!c&&choice?.type==='item'&&choice.id===c.id));
      if(c){
        const item=collection[c.id],tag=collection[c.tag];
        el.innerHTML='<i>'+(cases.indexOf(c)+1)+'</i>'+model(c.id)+'<small>'+(tag?.year||'+ tag')+'</small>';
        el.setAttribute('aria-label',position+' · '+item.label+' · '+(tag?.year||'untagged')+' · stop '+(cases.indexOf(c)+1));
      }else{
        const title=i===5?'IN':i===9?'OUT':l.pillars.includes(i)?'Pillar':position;
        el.innerHTML='<span>'+title+'</span>';el.setAttribute('aria-label',title);
      }
    });
    all('[data-code]').forEach(b=>{
      const id=+b.dataset.code,model=b.dataset.fk==='item';
      const assigned=model?find(id):cases.find(c=>c.tag===id);
      b.setAttribute('aria-pressed',String(choice?.type===b.dataset.fk&&choice.id===id));
      b.classList.toggle('ex-used',!!assigned);
      b.setAttribute('aria-label',model?'Model '+collection[id].label:'Record '+collection[id].year+' '+collection[id].tag);
    });
    const canMove=choice?.type==='item'&&!!find(choice.id);
    $('[data-fk=first]').disabled=!canMove;
    $('[data-fk=remove]').disabled=!canMove;
    $('[data-fk=cancel]').disabled=!choice;
    visitor.style.left=x(5);visitor.style.top=y(5);
  }
  function pick(type,id){
    choice={type,id};
    if(type==='record')info(id);
    else detail.textContent=collection[id].label+' · Tap a free space or swap with another case. Return removes it from the floor.';
    api.sound.click();draw();
  }
  function drop(n){
    const c=at(n);
    if(!choice){
      if(c)pick('item',c.id);
      else api.say('Pick a model first, then tap this space.');
      return;
    }
    const {id,type}=choice;
    if(type==='record'){
      if(!c){api.say('Attach a record to a model on the floor.');return}
      const old=cases.find(item=>item.tag===id);
      if(old)old.tag=c.tag;
      c.tag=id;info(id);
    }else{
      const current=find(id);
      if(current){
        if(c)c.at=current.at;
        current.at=n;
      }else if(c){
        c.id=id;c.tag=null;
      }else{
        if(cases.length>=l.wanted.length){api.say('Tap an existing case to replace it, or select it and use Return.');return}
        cases.push({id,at:n,tag:null});
      }
      detail.textContent=collection[id].label+' · '+cellName(n)+'. '+(at(n).tag==null?'Select a date below the models, then tap this case.':'Its record moved with it.');
    }
    api.sound.place();choice=null;draw();
    animate(tiles[n],[{scale:.77},{scale:1.06},{scale:1}],290);
  }
  function click(b){
    const k=b.dataset.fk;
    if(k==='tile')drop(+b.dataset.cell);
    else pick(k,+b.dataset.code);
  }
  function clear(){drag?.ghost?.remove();drag=null}
  for(const b of all('[data-code],[data-cell]')){
    b.onpointerdown=e=>{
      if(!active()||e.button||!e.isPrimary||drag)return;
      if(b.dataset.fk==='tile'&&(!at(+b.dataset.cell)||choice?.type==='record'))return;
      drag={id:e.pointerId,x:e.clientX,y:e.clientY};b.setPointerCapture(e.pointerId);
    };
    b.onpointermove=e=>{
      if(drag?.id!==e.pointerId||!active())return;
      if(!drag.ghost){
        if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;
        const ghost=drag.ghost=b.cloneNode(true);
        ghost.className='ex-ghost';ghost.removeAttribute('data-cell');ghost.removeAttribute('data-code');ghost.removeAttribute('data-fk');
        ghost.tabIndex=-1;ghost.setAttribute('aria-hidden','true');host.append(ghost);
      }
      drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px';
    };
    b.onpointerup=e=>{
      if(!drag?.ghost||!active()){clear();return}
      const end=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-cell]');
      clear();
      const block=ev=>{if(ev.detail)ev.stopImmediatePropagation()};
      b.addEventListener('click',block,{capture:true,once:true});
      setTimeout(()=>b.removeEventListener('click',block,true),350);
      if(!end||!tiles.includes(end)||end.disabled)return;
      api.touch();
      if(b.dataset.fk==='tile')pick('item',at(+b.dataset.cell).id);else click(b);
      drop(+end.dataset.cell);
    };
    b.onlostpointercapture=clear;
  }
  function demonstrate(id,node,delay){
    const frames=[
      [{translate:'-25% 12%'},{translate:'20% -24%'}],
      [{translate:'0 -26%'},{translate:'0 8%'},{translate:'0 0'}],
      [{rotate:'-10deg'},{rotate:'10deg'},{rotate:'-10deg'},{rotate:'8deg'}],
      [{rotate:'-10deg'},{rotate:'10deg'},{rotate:'-8deg'},{rotate:'10deg'}],
      [{rotate:'0deg'},{rotate:'-22deg'},{rotate:'0deg'}],
      [{rotate:'-18deg'},{rotate:'30deg'}],
      [{scale:'1 0.1'},{scale:'1 1'}]
    ];
    if(id===2){
      animate(node.querySelector('.ex-key'),[0,-10,0,-10,0].map(a=>({transform:'rotate('+a+'deg)',transformOrigin:'65px 16px'})),640,{delay});
      return;
    }
    if(id===3){
      animate(node.querySelector('.ex-handset'),[{translate:'0 0'},{translate:'0 -10%'},{translate:'0 0'}],300,{delay,iterations:2});
      return;
    }
    if(id===8)animate(node.querySelector('.ex-prop'),[1,.1,1].map(n=>({scale:n+' 1',transformOrigin:'45px 6px'})),100,{delay,iterations:6});
    if(id===9)animate(node.querySelector('.ex-sound'),[{opacity:0},{opacity:1},{opacity:0}],300,{delay,iterations:2});
    const motion=frames[id]||frames[({8:0,9:2,10:1,11:6})[id]??6];
    animate(node,motion,640,{delay});
  }
  function tour(){
    const result=inspect(l,cases);
    if(!result.ok){
      if(result.at!=null)tiles[result.at].classList.add('ex-miss');
      if(result.blocked)tiles[result.path.at(-1)].classList.add('ex-miss');
      api.miss(result.message,'Use Hint for a possible layout.');return;
    }
    choice=null;draw();
    // Pause at each viewing spot even when two exhibits share a tile edge.
    let elapsed=0;
    const frames=[];
    for(let i=0;i<result.path.length;i++){
      const n=result.path[i],loc={left:x(n),top:y(n)};
      if(i)elapsed+=185;
      frames.push({...loc,at:elapsed});
      result.stops.forEach((where,j)=>{
        if(i!==where)return;
        const c=cases[j];
        demonstrate(c.id,tiles[c.at].querySelector('svg'),elapsed);
        if(!api.reduced)later(()=>{
          info(c.id);api.sound.tick();
          tiles.forEach(el=>el.classList.remove('ex-now'));tiles[c.at].classList.add('ex-now');
        },elapsed);
        elapsed+=780;frames.push({...loc,at:elapsed});
      });
    }
    if(api.reduced){
      detail.textContent=cases.map(c=>collection[c.id].year+' · '+collection[c.id].label).join(' → ');
      visitor.style.left=x(9);
    }else{
      animateCast(visitor,false);
      animate(visitor,frames.map(({at,...f})=>({...f,offset:at/elapsed})),elapsed,{fill:'forwards',easing:'linear'});
    }
    pause(elapsed+120,()=>finish(l.ordered?'Dot followed the dates from '+collection[cases[0].id].year+' to '+collection[cases.at(-1).id].year+'.':'Dot visited every display and reached the exit.'));
  }
  draw();animateCast(visitor,api.reduced);
  detail.textContent=l.repair?'Aisle blocked. Move a numbered case to a free square, then match its record.':'Tap a record to read its evidence. The gold dots show Dot’s walk.';
  return {
    check:tour,stop:clear,
    action(n,b){
      if(['tile','record','item'].includes(n)){click(b);return}
      if(n==='remove'||n==='first'){
        const c=find(choice.id);cases.splice(cases.indexOf(c),1);
        if(n==='first')cases.unshift(c);
        detail.textContent=collection[c.id].label+(n==='first'?' now starts the tour.':' returned to the shelf.');
      }else detail.textContent='Select a model or read a record.';
      choice=null;draw();
    },
    demo(auto){
      const tile=tiles.find(b=>!b.disabled&&!at(+b.dataset.cell));
      const icon=$('[data-fk=item] svg'),a=icon.getBoundingClientRect(),z=tile.getBoundingClientRect();
      const dx=z.x-a.x+(z.width-a.width)/2,dy=z.y-a.y+(z.height-a.height)/2;
      animate(icon,[{transform:'none'},{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'none'}],1400);
      animate(tile,[{filter:'brightness(1)'},{filter:'brightness(1.9)'},{filter:'brightness(1)'}],700,{delay:320});
      if(!auto)api.say('Drag a model onto the floor, or tap a model and a square. Then attach its record in the same way.');
    },
    hint(show){
      const order=[...l.wanted].sort((a,b)=>collection[a].year-collection[b].year);
      const plan=order.map((id,i)=>({id,at:[0,2,4,13][i],tag:id}));
      if(show){choice=null;cases=plan;draw()}
      api.say(plan.map(c=>collection[c.id].label+' · '+collection[c.id].year+' at '+cellName(c.at)).join(' / '));
    }
  };
}
export function launchQuest(container,quest,callbacks){
  return launchAdventure(container,quest,callbacks,{
    unit:'Tour',goal:'Curate four galleries. Then open a special exhibition with four new objects.',
    chapters:[
      ['Travel','Routes','From railroad tracks to the first powered flights, how did journeys change?'],
      ['Messages','Communication','Dot wants to follow a message along a wire. Which machine could send a voice?'],
      ['Sky lab','Instruments','Compare what astronomers can see from the ground and from space.'],
      ['Archives','Civic records','Follow two moments in U.S. history. Look for the people affected by each record.'],
      ['Grand tour','Curate a show','Build a fresh tour using models from all four fields. Keep the aisle open.']
    ],round,completed:['The travel hall is open.','The message gallery is ready.','The instruments are on display.','The records are ready for visitors.'],
    endTitle:'Opening day',ending:'The Great Exhibition is open. Dot visited all five galleries and followed the evidence.',
    rules:()=>['Drag a model to any free square or tap both. Read a dated record, then tap its case.',
      'Leave an aisle from IN to OUT past each display. First changes the visit order. Start the tour to guide Dot.'],
    mount:(host,l,api)=>field(host,l,api,create)
  });
}
