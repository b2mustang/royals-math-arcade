import {mini} from './field-kit.mjs';

const museum='https://www.londonmuseum.org.uk/collections/london-stories/great-fire-of-london/';
const archive='https://cdn.nationalarchives.gov.uk/documents/education/great-fire-of-london-pack.pdf';
const names={spark:'Oven spark?',oven:'Bakery fire',wind:'High wind',wood:'Timber houses',spread:'Fire spreads',
  homes:'Homes lost',shelter:'Need shelter',rules:'Brick rules'};
// Each edge describes the evidence for that specific connection.
export const records={
  'oven-spread':[museum,'Flames escaped the Pudding Lane bakery and reached nearby buildings.'],
  'wind-spread':[museum,'A strong wind carried the flames farther.'],
  'wood-spread':[museum,'Wooden buildings close together let fire move from house to house.'],
  'spread-homes':[museum,'The spreading fire destroyed thousands of homes.'],
  'homes-shelter':[archive,'Families who lost their homes needed places to stay.'],
  'homes-rules':[archive,'After the destruction, rebuilding rules required brick or stone.'],
  'spark-oven':[museum,'A spark from the oven might have started the fire. The exact cause is unknown.',true]
};
const label=id=>id.split('-').map(k=>names[k]).join(' → ');
const cord=id=>({id,dotted:!!records[id]?.[2]});
export function round(_,rng){
  const [wind,wood]=rng.shuffle(['wind','wood']),[shelter,rules]=rng.shuffle(['shelter','rules']);
  const pages=[
    ['link','Pudding Lane','Trace the first flames from the bakery.', ['oven','spread'],['oven-spread']],
    ['cause','A dangerous combination','Join two conditions to one result.',[wind,'spread',wood],['wind-spread','wood-spread']],
    ['fork','After the losses','Show two effects of losing homes.',[shelter,'homes',rules],['homes-shelter','homes-rules']],
    ['repair','A mix-up in print','Lift the backward cord. Trace the fire to the need for shelter.',
      ['spread','oven','homes','shelter'],['oven-spread','spread-homes','homes-shelter']],
    ['unknown','What started it?','Trace a possible start to the rebuilding rules. Dot the uncertain link.',
      ['spark','oven','spread','rules','homes'],['spark-oven','oven-spread','spread-homes','homes-rules']]
  ];
  return pages.map(([cue,name,task,nodes,links],i)=>({cue,name,task,nodes,links,
    start:i===3?['oven-spread','homes-spread','homes-shelter'].map(cord):[]}));
}
export function inspect(l,links){
  const bad=links.find(e=>!l.links.includes(e.id)||cord(e.id).dotted!==e.dotted);
  const missing=l.links.find(id=>!links.some(e=>e.id===id));
  return {bad,missing,ok:!bad&&!missing&&links.length===l.links.length};
}

const fire='<g class="np-flame"><path fill="#f94917" d="M30 55Q10 44 29 20L34 34Q44 21 41 5Q69 25 52 37L62 30Q72 47 54 55Z"/><path fill="#ffdb4c" d="M36 55Q30 49 42 29Q42 43 50 41Q57 56 46 56Z"/></g>';
const house='<path fill="#ffe7ac" d="M8 57V25L36 6L63 25V57Z"/><path fill="#764438" d="M2 25L36 1L69 25H60L36 10L10 25Z"/><path d="M10 25H62M36 10V56M11 26L35 42L60 26M10 43H63" stroke="#63341e" stroke-width="4" fill="none"/><path fill="#582c26" d="M17 48H27V57H17ZM44 48H54V57H44Z"/>';
const oven='<path fill="#b55132" d="M5 57V36A32 32 0 0 1 69 36V57Z"/><path fill="#411d2a" d="M15 57V37A22 22 0 0 1 59 37V57Z"/><path d="M6 46H15M26 7L30 17M46 6L43 16M55 23L65 18M19 22L11 18M60 44H69" stroke="#ffbd67" stroke-width="3"/>';
function vignette(k){
  const art={
    spark:oven+'<path class="np-flame" fill="#fff098" d="M35 19L40 34L54 37L41 42L37 55L33 42L21 38L33 34Z"/>',
    oven:oven+fire,wood:house+'<g transform="translate(38 18) scale(.7)">'+house+'</g>',
    wind:'<path class="np-gust" fill="none" stroke="#edffff" stroke-width="5" stroke-linecap="round" d="M6 22H41C65 22 45 -5 39 11M14 33H67Q83 30 71 19M3 44H52C68 44 55 64 47 53"/>',
    spread:'<g transform="scale(.75) translate(0 17)">'+house+fire+'</g><g transform="translate(33 4) scale(.9)">'+house+fire+'</g>',
    homes:'<path fill="#592b27" d="M6 56V28L19 42L25 37L46 49L55 33V12H68V56Z"/><path d="M10 54L61 38M23 35L50 55" stroke="#bc724b" stroke-width="6"/>',
    shelter:'<path fill="#ed9c55" d="M4 56L34 8H56L84 56Z"/><path fill="#fff3ca" d="M4 56L34 8L61 56Z"/><path fill="#603441" d="M20 56L34 25L44 56Z"/>',
    rules:'<path fill="#b9442b" stroke="#ffdda7" stroke-width="3" d="M6 56V15H77V56ZM6 30H77M6 43H77M24 15V29M60 15V29M40 30V43M24 43V56M60 43V56"/>'
  };
  return '<svg viewBox="0 0 88 62" aria-hidden="true"><ellipse cx="43" cy="56" rx="38" ry="5" fill="#130e24" opacity=".5"/>'+art[k]+'</svg>';
}
// Percent coordinates stay aligned while the press resizes.
function layout(n){
  if(n===2)return [[22,50],[78,50]];
  if(n===3)return [[17,26],[81,50],[17,74]];
  if(n===4)return [[21,24],[79,24],[21,76],[79,76]];
  return [[16,23],[50,23],[84,23],[16,77],[84,77]];
}
function create({host,api,l,$,all,active,animate,controls,finish,pause,later}){
  const points=layout(l.nodes.length);
  let links=[...l.start],selected='',drag,dotted=false,bad='';
  const final=l.cue==='unknown';
  host.innerHTML='<div class="fk-world np-room"><div class="ar-clue"><b>London · Great Fire of 1666</b>'+l.task+'</div>'+
    '<div class="np-board"><svg class="np-string" aria-hidden="true"></svg>'+
    l.nodes.map((k,i)=>'<button data-fk="pin" data-pin="'+k+'" style="left:'+points[i][0]+'%;top:'+points[i][1]+'%" aria-label="'+names[k]+'">'+
      vignette(k)+'<b>'+names[k]+'</b></button>').join('')+
    '</div><div class="np-desk">'+(final?'<button data-fk="style" aria-pressed="false">━ Solid</button>':'')+
    '<span></span><div class="np-cords"></div><div class="np-note" aria-live="polite"></div></div></div>'+controls('Pull handle');
  const board=$('.np-board'),pins=all('[data-pin]'),svg=$('.np-string');
  const pin=k=>pins[l.nodes.indexOf(k)];
  function evidence(id){
    const entry=records[id];
    if(!entry){$('.np-note').textContent='The records here do not support this direction. Check the two scenes.';return}
    const [url,note]=entry;
    $('.np-note').innerHTML=note+' <a target="_blank" rel="noopener" href="'+url+'">'+(url===museum?'London Museum':'National Archives')+' ↗</a>';
  }
  function plot(){
    const box=board.getBoundingClientRect();
    const center=k=>{
      const [x,y]=points[l.nodes.indexOf(k)];
      return [x*box.width/100,y*box.height/100];
    };
    const line=({id,dotted},temp=false)=>{
      const [a,b]=id.split('-'),[x,y]=center(a),[u,v]=temp?[drag.x-box.left,drag.y-box.top]:center(b);
      const d=Math.hypot(u-x,v-y),angle=Math.atan2(v-y,u-x)*180/Math.PI;
      return '<g class="'+(bad===id?'np-bad':'')+'" transform="translate('+x+' '+y+') rotate('+angle+')">'+
        '<path d="M0 0H'+d+'" stroke-width="4" '+(dotted?'stroke-dasharray="2 4"':'')+'/>'+
        '<path class="np-arrow" transform="translate('+d/2+' 0)" d="M-7 -8L8 0L-7 8Z"/></g>';
    };
    svg.innerHTML=links.map(e=>line(e)).join('')+(drag?.moved?line({id:drag.key,dotted},true):'');
  }
  const observer=new ResizeObserver(plot);observer.observe(board);
  function paint(){
    for(const b of pins)b.setAttribute('aria-pressed',String(b.dataset.pin===selected));
    $('.np-desk span').textContent=(selected?names[selected]+' → ?':'Cords '+links.length+' / '+l.links.length)+' · Tap a cord to lift';
    $('.np-cords').innerHTML=links.map(({id,dotted},i)=>
      '<button class="'+(bad===id?'np-bad':'')+'" data-fk="lift" data-id="'+id+'" aria-label="Lift '+(dotted?'dotted ':'')+label(id)+'">'+
      (bad===id?'! ':'')+(dotted?'Dotted · ':'')+label(id)+' ×</button>').join('');
    if(final){
      $('[data-fk=style]').textContent=dotted?'┈ Dotted':'━ Solid';
      $('[data-fk=style]').setAttribute('aria-pressed',String(dotted));
    }
    plot();
  }
  function join(from,to){
    selected='';bad='';
    const id=from+'-'+to;
    if(from===to){paint();return}
    const old=links.find(e=>e.id===id);
    if(old)old.dotted=dotted;
    else if(links.length<l.links.length)links.push({id,dotted});
    else {api.say('All the cords are in use. Lift one below the board.');paint();return}
    api.touch();api.sound.place();paint();evidence(id);
    animate(pin(to),[{scale:.9},{scale:1.06},{scale:1}],340);
  }
  for(const b of pins){
    b.onpointerdown=e=>{
      if(!active()||!e.isPrimary||e.button!==0||drag)return;
      b.setPointerCapture(e.pointerId);
      drag={id:e.pointerId,key:b.dataset.pin,x:e.clientX,y:e.clientY};
    };
    b.onpointermove=e=>{
      if(!active()||drag?.id!==e.pointerId)return;
      if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;
      Object.assign(drag,{moved:true,x:e.clientX,y:e.clientY});plot();
    };
    b.onpointerup=e=>{
      if(drag?.id!==e.pointerId)return;
      const moved=drag.moved;drag=null;
      if(!moved)return;
      const stop=ev=>{if(ev.detail)ev.stopImmediatePropagation()};
      b.addEventListener('click',stop,{capture:true,once:true});
      later(()=>b.removeEventListener('click',stop,true),350);
      const end=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-pin]');
      if(active()&&end&&board.contains(end))join(b.dataset.pin,end.dataset.pin);
      else plot();
    };
    b.onlostpointercapture=()=>{if(drag){drag=null;plot()}};
  }
  function pulse(k,delay){
    animate(pin(k),[{scale:1},{scale:1.12,filter:'brightness(1.5)'},{scale:1}],440,{delay});
  }
  function check(){
    const result=inspect(l,links);
    if(!result.ok){
      bad=result.bad?.id||'';paint();
      if(bad){
        evidence(bad);
        api.miss(l.links.includes(bad)?'Check the evidence for that cord. Change its line style.':'Lift the marked cord and check which event helped cause the other.',label(result.missing));
      }else api.miss('A cord is missing. Look for another cause or effect.',label(result.missing));
      return;
    }
    selected='';bad='';paint();
    api.sound.clunk();
    animate($('[data-fk=check]'),[{translate:'0 0'},{translate:'0 7px'},{translate:'0 0'}],350);
    // Fire the links in historical order, independent of the order drawn.
    l.links.forEach((id,i)=>{
      const [a,b]=id.split('-'),delay=i*480;
      pulse(a,delay);pulse(b,delay+270);
      const path=svg.children[links.findIndex(e=>e.id===id)].firstElementChild;
      animate(path,[{strokeWidth:4},{strokeWidth:10,stroke:'#fff'},{strokeWidth:4}],440,{delay});
      if(!api.reduced)later(()=>api.sound.tick(),delay+220);
    });
    pause(480*l.links.length+310,()=>{
      const id=final?l.links[0]:l.links.at(-1);
      evidence(id);finish(records[id][1]);
    });
  }
  paint();
  $('.np-note').textContent=final?'Switch between solid and dotted before drawing each cord.':'Drag a cord or tap the cause, then its effect.';
  return {
    action(name,b){
      if(name==='pin'){
        const k=b.dataset.pin;
        if(selected)join(selected,k);
        else{selected=k;api.sound.click();paint();const id=l.links.find(id=>id.startsWith(k+'-'));if(id)evidence(id);else $('.np-note').textContent='Look back for a cause. Tap the same scene to release it.'}
      }
      if(name==='lift'){links=links.filter(e=>e.id!==b.dataset.id);bad='';selected='';api.sound.click();paint();evidence(b.dataset.id)}
      if(name==='style'){dotted=!dotted;api.sound.tick();paint()}
    },
    demo(auto){
      const [a,b]=l.links[0].split('-');
      pulse(a,0);pulse(b,460);
      if(!auto)api.say('Start with '+names[a]+'. Drag to '+names[b]+' or tap the two pictures in order.');
    },
    hint(show){
      const {bad:wrong,missing}=inspect(l,links);
      const id=missing||(wrong&&l.links.includes(wrong.id)?wrong.id:l.links[0]);
      if(show){links=l.links.map(cord);bad='';selected='';paint()}
      evidence(id);api.say((wrong?'Lift '+label(wrong.id)+'. ':'')+(cord(id).dotted?'Dotted':'Solid')+' cord · '+label(id)+'.');
    },
    check,stop(){drag=null;plot()},destroy(){observer.disconnect()}
  };
}
export function launchQuest(container,quest,callbacks){
  return mini(container,quest,callbacks,{round,create,unit:'Story',place:'The Royal Press',skill:'Cause and effect',goal:'Follow the evidence',
    blurb:'An old London newspaper needs a diagram of the Great Fire of 1666. What made it spread, and what changed afterward?',
    rules:['Drag from a cause to its effect, or tap the two pictures in order. Read the evidence below.',
      'Tap a cord label to remove it. Pull the handle to run the chain.'],
    instruction:'Connect each cause to its effect, then pull the handle.',
    ending:'You traced the fire’s effects and marked where the evidence runs out.'});
}
