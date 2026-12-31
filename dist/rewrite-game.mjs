import {launchAdventure} from './adventure.mjs';
import {field} from './field-kit.mjs';
import {slide,prop,focusMark} from './grammar-kit.mjs';
import {actor,animateCast} from './adventure-cast.mjs';

const chapters=[
  ['Gatehouse','Fragments','Supply the missing subject or action so each direction makes sense.'],
  ['Lantern Lane','Combine actions','Replace the repeated subject with “and then” to make one sentence.'],
  ['Market Square','Clear references','Replace “it” with the object at the numbered stop.'],
  ['Parade Row','Sequence','Move the directions into the order shown on the signs.'],
  ['Festival finale','Publish the guide','Put the strips in order, join the first pair and fix the last fragment.']
];
const objects=['flag','hat','key','ball','drum','crown'];
const verbs=['waves','wears','turns','throws','plays','lifts'];
const coords=[[11,29],[45,27],[82,26],[87,73],[55,74],[20,72]];
const start=[5,51];
export function round(c){
  return Array.from({length:5},(_,k)=>{
    const count=c===1||k===0&&c<3?2:3;
    const route=Array.from({length:count},(_,i)=>(i*[1,5,1,5,1][k]+c+k+6)%6);
    const order=route.slice();
    if(c>=3){
      if(k%2)order.push(order.shift());
      else order.unshift(order.pop());
    }
    const rows=order.map((id,i)=>{
      const v=verbs[id],obj='the '+objects[id];
      let parts=['Dot',v,obj];
      if(c===0)parts[(k+i)%2]='___';
      if(c===1){
        if(i===1)parts[0]='. Dot';
        if(k>=1&&i===k%2)parts[1]='___';
        if(k>=3)parts[1]='___';
      }
      if(c===2)parts[2]='it';
      if(c===4){
        if(id===route[1])parts[0]='. Dot';
        if(id===route[0])parts[2]='it';
        if(id===route[2])parts[k%2]='___';
      }
      return {id,parts};
    });
    return {c,k,route,rows,cue:'chapter'+c,chapterGuide:true,name:'Route '+(k+1),intro:chapters[c][2]};
  });
}
export function target(l,id){
  const join=(l.c===1||l.c===4)&&id===l.route[1];
  return [join?'and then':'Dot',verbs[id],'the '+objects[id]];
}
export function inspect(l,rows){
  for(let i=0;i<rows.length;i++){
    const {id,parts}=rows[i];
    if(id!==l.route[i])return {i,why:'Move the '+objects[l.route[i]]+' instruction to line '+(i+1)+'.'};
    const want=target(l,id),part=parts.findIndex((p,n)=>p!==want[n]);
    if(part!==-1){
      const why=part===0?(want[0]==='Dot'?'Who performs this action?':'Join the actions without repeating Dot.'):
        part===1?'Find the action that fits this object.':'Name the object on sign '+(i+1)+'.';
      return {i,part,why};
    }
  }
  return {i:rows.length};
}
export function readGuide(rows){
  return rows.map(({parts},i)=>(i?(parts[0]==='and then'?' ':parts[0]==='. Dot'?'':'. '):'')+parts.join(' ')).join('')+'.';
}
function create(ctx){
  const {l,host,api,$,all,controls,animate,pause,finish}=ctx;
  const rows=l.rows.map(r=>({...r,parts:r.parts.slice()}));
  const rack=[...new Set(rows.flatMap(r=>target(l,r.id).filter((p,i)=>p!==r.parts[i])))].sort();
  let held=null,source=null,progress=0;
  const point=id=>coords[(id+l.k+2*l.c)%6];
  const at=i=>i?point(l.route[i-1]):start;
  host.innerHTML='<div class="fk-world rw-world"><div class="fk-sign">'+l.intro+'</div>'+
    '<div class="rw-map"><svg class="rw-road" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline/><polyline/></svg>'+
    objects.map((name,id)=>{
      const [x,y]=point(id),n=l.route.indexOf(id)+1;
      return '<div class="rw-sign '+(n?'':'rw-dim')+'" style="left:'+x+'%;top:'+y+'%">'+prop(name)+'<b>'+(n?n+' · ':'')+name+'</b></div>';
    }).join('')+'<div class="rw-dot">'+actor('Dot')+'</div></div>'+
    '<div class="rw-strips">'+rows.map((r,i)=>'<div class="rw-strip" data-line="'+i+'">'+(l.c>=3?'<button data-fk="move" data-i="'+i+'" aria-label="Move line '+(i+1)+'">↕ '+(i+1)+'</button>':'')+
    [0,1,2].map(n=>'<button data-fk="patch" data-i="'+i+'" data-n="'+n+'"></button>').join('')+'</div>').join('')+'</div>'+
    '<div class="rw-rack">'+rack.map((v,i)=>'<button data-fk="pick" data-i="'+i+'">'+v+'</button>').join('')+'</div>'+
    '<div class="gm-proof"></div><div class="gm-note" role="status"></div></div>'+controls('Walk');
  const dot=$('.rw-dot'),lines=all('.rw-strip'),pieces=all('[data-fk=pick]');
  function map(){
    const [x,y]=at(progress);
    dot.style.left=x+'%';dot.style.top=y+'%';
    const trail=Array.from({length:progress+1},(_,i)=>at(i).join(',')).join(' ');
    all('.rw-road polyline').forEach(p=>p.setAttribute('points',trail));
  }
  function paint(msg){
    lines.forEach((line,i)=>{
      const r=rows[i],initial=l.rows.find(v=>v.id===r.id);
      line.classList.toggle('rw-picked',source===i);
      line.classList.toggle('rw-done',i<progress);
      line.classList.remove('rw-bad');
      line.querySelectorAll('button').forEach(b=>{
        const n=Number(b.dataset.n);
        if(b.dataset.fk==='move'){b.dataset.token=objects[r.id];return}
        const val=r.parts[n],edit=initial.parts[n]!==target(l,r.id)[n];
        b.disabled=!edit;b.textContent=val;
        b.setAttribute('aria-label','Line '+(i+1)+' '+['subject','action','object'][n]+' '+val);
      });
    });
    pieces.forEach((b,i)=>b.setAttribute('aria-pressed',held===i));
    $('.gm-proof').textContent=readGuide(rows);
    $('.gm-note').textContent=msg||(source!==null?'Choose a second line to swap.':held!==null?'Place “'+rack[held]+'” on a blue patch.':
      (l.c>=3?'Swap lines with the ↕ handles. ':'')+(rack.length?'Move words from the tray onto blue patches.':'Follow the numbered signs.'));
    map();
  }
  function patch(i,n,pick){
    if(pick===null){paint('Pick a patch from the tray first.');return}
    rows[i].parts[n]=rack[pick];progress=Math.min(i,progress);
    held=source=null;paint();api.sound.place();focusMark(ctx,lines[i]);
  }
  function move(a,b){
    [rows[a],rows[b]]=[rows[b],rows[a]];
    progress=Math.min(progress,a,b);held=source=null;paint();api.sound.whoosh();
    for(const i of [a,b])animate(lines[i],[{translate:'0 '+(i===a?b-a:a-b)*100+'%'},{translate:'0 0'}],340);
  }
  const clean=pieces.map((b,i)=>slide(ctx,b,'[data-fk=patch]:enabled',el=>patch(+el.dataset.i,+el.dataset.n,i)));
  all('[data-fk=move]').forEach((b,i)=>clean.push(slide(ctx,b,'.rw-strip',to=>move(i,+to.dataset.line))));
  function follow(){
    const {i,why}=inspect(l,rows);
    if(progress<i){
      const n=progress,[x,y]=at(n+1);
      dot.innerHTML=actor('Dot','follow');animateCast(dot,api.reduced);
      animate(dot,[{left:at(n)[0]+'%',top:at(n)[1]+'%'},{left:x+'%',top:y+'%'}],530);
      lines[n].classList.add('rw-picked');
      pause(540,()=>{
        progress++;map();lines[n].classList.remove('rw-picked');lines[n].classList.add('rw-done');
        const sign=all('.rw-sign')[rows[n].id];
        focusMark(ctx,sign);api.sound.tick();follow();
      });
      return;
    }
    if(why){
      lines[i].classList.add('rw-bad');
      const msg='Line '+(i+1)+' · '+why;$('.gm-note').textContent=msg;
      api.miss(msg,'Follow sign '+(i+1)+' · '+target(l,l.route[i]).join(' ')+'.');return;
    }
    finish(readGuide(rows));
  }
  paint();animateCast(dot,api.reduced);
  return {
    action(a,b){
      const i=+b.dataset.i;
      if(a==='pick'){held=held===i?null:i;source=null;paint();api.sound.tick()}
      if(a==='patch')patch(i,+b.dataset.n,held);
      if(a==='move'){
        if(source===null){held=null;source=i;paint()}
        else move(source,i);
      }
    },
    check(){held=source=null;paint();follow()},
    hint(show){
      const answer=l.route.map(id=>({id,parts:target(l,id)}));
      if(show){rows.splice(0,rows.length,...answer);held=source=null;paint('Read your guide and walk.')}
      api.say(readGuide(answer));
    },
    demo(auto){
      const first=pieces[0]||$('[data-fk=move]');
      animate(first,[{translate:'0 0'},{translate:'0 '+(pieces.length?'-':'')+'90%'},{translate:'0 0'}],1030);
      if(!auto)api.say('Tap a word, then its patch. To swap lines, tap both handles.');
    },stop(){clean.forEach(fn=>fn())}
  };
}
export function launchQuest(c,q,cb){
  return launchAdventure(c,q,cb,{chapters,unit:'Route',round,
    goal:'Revise the signs and walk Dot to the festival.',
    completed:chapters.map(([name])=>name+' guide finished.'),
    endTitle:'Festival editor',ending:'Dot delivered your revised festival guide!',
    rules:c=>[chapters[c][2],c===3?'Tap two ↕ handles or drag to swap lines. Walk follows the numbered signs.':
      'Move words onto blue patches by dragging or tapping both. Walk tests the route. Repair the line where Dot stops.'],
    mount:(host,l,api)=>field(host,l,api,create)});
}
