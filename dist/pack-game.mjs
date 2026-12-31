import {mini} from './field-kit.mjs';
import {actor,animateCast} from './adventure-cast.mjs';

// Fictional monthly normals for four stations. A forecast overrides one reading.
const stations=[
 ['Pine Lake',[1,3,7,12,16,21,23,22,17,12,6,2],[36,30,48,58,63,65,53,45,64,54,40,38]],
 ['Fern Bay',[25,26,26,25,24,23,22,22,23,24,25,25],[139,145,155,100,95,79,67,62,84,110,125,137]],
 ['Cloud Peak',[2,3,4,6,8,12,13,13,11,8,5,3],[88,82,83,106,122,144,128,113,99,102,123,104]],
 ['Amber Dunes',[18,19,22,24,28,30,33,32,28,24,21,19],[25,12,17,12,7,3,4,6,9,13,19,21]]
];
const names=['Coat','Sun hat','Rain tarp','Extra water'];
const art=[
 '<path fill="#e76143" d="M18 8L5 16L1 40L11 43L16 31V52H44V31L49 43L59 40L55 16L42 8Z"/><path fill="#fff3b6" d="M18 8L30 21L42 8L38 4H22Z"/><path d="M30 21V52M17 36H24M36 36H43"/>',
 '<ellipse cx="30" cy="39" rx="28" ry="10" fill="#ffba32"/><path fill="#ffe270" d="M13 36L17 17Q30 8 43 17L47 36Q30 44 13 36Z"/><path fill="#e85834" d="M14 29Q30 35 46 29L47 36Q30 42 13 36Z"/>',
 '<path fill="#4cc7cd" d="M4 47L20 14H43L57 47Z"/><path fill="#236b80" d="M4 47L20 14L35 47Z"/><path fill="#ffc252" d="M14 47L20 27L27 47Z"/><path d="M20 14L2 36M43 14L59 34"/>',
 '<path fill="#90def9" d="M18 10H40V18L47 25V49Q47 54 40 54H18Q12 54 12 49V25L18 18Z"/><rect x="16" y="4" width="26" height="10" rx="3" fill="#ff9a40"/><path fill="#2879c4" d="M13 32Q21 39 30 33T46 32V49H13Z"/>'
].map(p=>'<svg viewBox="0 0 60 60" aria-hidden="true"><g stroke="#522936" stroke-width="2.6" stroke-linejoin="round">'+p+'</g></svg>');
export const gear=([temp,rain])=>[temp<15?0:1,rain>=80?2:3];
export function round(){
  return [[0,1,0],[2,3,6],[0,2,7],[3,1,2],[2,0,10]].map(([a,b,m],k)=>{
    const teams=[a,b].map((i,j)=>{
      const [name,t,r]=stations[i],normal=[t[m],r[m]];
      const today=normal.slice();
      if(k===3&&!j)today[1]=100;
      if(k===4&&j)today[0]=19;
      return {name,t,r,normal,today};
    });
    const name=['January','July','August','March','November'][k];
    return {k,teams,m,name,cue:'step'+k,intro:'Pack for a typical '+name+'. Choose clothing and supplies for both sleds.'};
  });
}
export function inspect(l,bags,day){
  for(let t=0;t<2;t++){
    const wanted=gear(l.teams[t][day?'today':'normal']);
    for(let slot=0;slot<2;slot++)if(bags[t][slot]!==wanted[slot])return {t,slot,need:wanted[slot]};
  }
  return null;
}
function graph(team,m){
  const labels='JFMAMJJASOND';
  return '<svg viewBox="0 0 144 72" role="img" aria-label="Monthly rain bars and temperature line. Selected month highlighted.">'+
    '<rect x="'+12*m+'" width="12" height="72" fill="#ffde82"/>'+
    team.r.map((v,i)=>'<rect x="'+(i*12+2)+'" y="'+(57-v*.31)+'" width="8" height="'+v*.31+'" fill="#2479af"/><text x="'+(i*12+6)+'" y="69" text-anchor="middle" fill="#392f37" font-size="10">'+labels[i]+'</text>').join('')+
    '<polyline fill="none" stroke="#c43523" stroke-width="2.6" points="'+team.t.map((v,i)=>(6+12*i)+','+(57-v*1.5)).join(' ')+'"/>'+
    '<circle cx="'+(6+m*12)+'" cy="'+(57-team.t[m]*1.5)+'" r="3.4" fill="#c43523" stroke="white"/></svg>';
}
function create({host,l,api,$,all,controls,active,animate,pause,finish}){
  let day=false,held=null,drag;
  const bags=[[null,null],[null,null]];
  host.innerHTML='<div class="fk-world trail-world pp-world"><div class="trail-card"></div><div class="pp-teams">'+
    l.teams.map((t,i)=>'<section><strong>'+t.name+'</strong>'+graph(t,l.m)+'<div class="pp-data"></div><div class="pp-ride">'+actor(i?'Fennel':'Leo')+
    '<div class="pp-sled"><button data-fk="load" data-t="'+i+'" data-s="0"></button><button data-fk="load" data-t="'+i+'" data-s="1"></button></div></div><div class="pp-sky"></div></section>').join('')+
    '</div><div class="pp-rack">'+names.map((n,i)=>'<button data-fk="gear" data-i="'+i+'">'+art[i]+n+'</button>').join('')+'</div>'+
    '<div class="trail-read">Below 15°C · Coat &nbsp; | &nbsp; 15°C or more · Sun hat<br>80 mm or more · Rain tarp &nbsp; | &nbsp; Drier · Extra water</div></div>'+controls('Run month');
  const teams=all('section'),rack=all('[data-i]'),slots=all('[data-t]');
  function draw(){
    $('.trail-card').textContent=day?'Today · Swap one item for the new forecast':l.name+' · Red line = °C · Blue bars = rain';
    $('[data-fk=check]').textContent=day?'Test today':'Run month';
    if(day)$('.trail-read').innerHTML='Below 15°C · Coat &nbsp; | &nbsp; 15°C or more · Sun hat<br>Rain · Tarp &nbsp; | &nbsp; Dry · Extra water';
    teams.forEach((el,i)=>{
      const [t,r]=l.teams[i][day?'today':'normal'];
      el.querySelector('.pp-data').textContent=t+'°C · '+(day?(r>=80?'Rain':'Dry'):r+' mm');
      el.classList.remove('pp-storm','pp-sunny');
    });
    rack.forEach((b,i)=>b.setAttribute('aria-pressed',String(held===i)));
    slots.forEach((b,i)=>{
      const t=i>>1,s=i%2,item=bags[t][s];
      b.className=held!=null&&held>>1===s?'pp-fit':'';
      b.innerHTML=item==null?(s?'Kit':'Wear'):art[item];
      b.setAttribute('aria-label',l.teams[t].name+' '+(s?'kit':'clothes')+(item==null?' empty':' '+names[item]));
    });
  }
  function place(b){
    const {t,s}=b.dataset;
    if(held!=null&&(held>>1)!==+s){api.say('Use the glowing '+(held<2?'clothes':'kit')+' space.');return}
    bags[t][s]=held;held=null;draw();api.touch();api.sound.place();
    animate(b,[{scale:.6},{scale:1.13},{scale:1}],370);
    api.say('Tap an item and a sled space to replace gear. Tap packed gear to remove it.');
  }
  function clear(){drag?.ghost?.remove();drag=null}
  rack.forEach((b,i)=>{
    b.onpointerdown=e=>{
      if(!active()||e.button||!e.isPrimary)return;
      drag={x:e.clientX,y:e.clientY};b.setPointerCapture(e.pointerId);
    };
    b.onpointermove=e=>{
      if(!drag||!b.hasPointerCapture(e.pointerId))return;
      if(!drag.ghost){
        if(Math.hypot(drag.x-e.clientX,drag.y-e.clientY)<6)return;
        held=i;draw();drag.ghost=b.cloneNode(true);drag.ghost.className='pp-ghost';host.append(drag.ghost);
      }
      Object.assign(drag.ghost.style,{left:e.clientX+'px',top:e.clientY+'px'});
    };
    b.onpointerup=e=>{
      if(drag?.ghost){
        const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-t]');
        b.addEventListener('click',function block(e){if(e.detail)e.stopPropagation()},{once:true});
        if(target&&slots.includes(target))place(target);
      }
      clear();
    };
    b.onlostpointercapture=clear;
  });
  draw();animateCast(host,api.reduced);
  return {
    action(n,b){
      if(n==='gear'){held=held===+b.dataset.i?null:+b.dataset.i;draw();api.sound.tick()}
      if(n==='load')place(b);
    },
    check(){
      const issue=inspect(l,bags,day);
      if(bags.some(b=>b.includes(null))){api.say('Fill both spaces on each sled before leaving.');return}
      api.sound.place();
      teams.forEach((el,t)=>{
        const wet=l.teams[t][day?'today':'normal'][1]>=80;
        el.classList.add(wet?'pp-storm':'pp-sunny');
        animate(el.querySelector('.pp-ride'),[{translate:'-15% 0'},{translate:'0 -5px'},{translate:'12% 0'},{translate:'0 0'}],1400);
        animate(el.querySelector('.pp-sky'),[{backgroundPosition:'0 0'},{backgroundPosition:'-35px 120px'}],1400);
      });
      pause(1470,()=>{
        if(issue){
          const {t,slot,need}=issue;
          slots[t*2+slot].classList.add('trail-error');
          api.miss(l.teams[t].name+' · '+['Too cold.','Too warm.','The gear got wet.','Bring more water.'][need],'Pack '+names[need]+'.');return;
        }
        if(l.k>=3&&!day){
          day=true;held=null;draw();api.fresh();api.say('Today’s forecast changed. Swap one item on '+l.teams[l.k===3?0:1].name+'’s sled.');return;
        }
        finish(day?'The teams adapted to today’s weather.':'Both teams are ready for '+l.name+'.');
      });
    },
    demo(auto){
      animate(rack[0],[{translate:'0 0'},{translate:'20% -90%'},{translate:'0 0'}],970);
      if(!auto)api.say('Drag an item to a sled, or tap an item and then its space.');
    },
    hint(show){
      const q=inspect(l,bags,day);
      if(show){l.teams.forEach((t,i)=>bags[i]=gear(t[day?'today':'normal']));held=null;draw()}
      api.say(!q||show?'Test the sleds.':l.teams[q.t].name+' needs '+names[q.need]+'.');
    },destroy:clear
  };
}
export function launchQuest(c,q,cb){
  return mini(c,q,cb,{round,unit:'Trip',goal:'Get two teams ready for the same month.',place:'Weather Lodge',
    skill:'Weather and climate',blurb:'Four imaginary stations. Two sleds. One very changeable sky.',
    rules:['The gold column marks the trip month. Read the average temperature and monthly rainfall. Follow the lodge packing rules.',
      'Drag or tap clothing and a kit onto each sled. Run the month, then check for a special daily forecast.'],
    ending:'Both expeditions have the gear they need.',create});
}
