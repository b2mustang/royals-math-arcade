import {field} from './field-kit.mjs';
import {slide} from './grammar-kit.mjs';
import {launchAdventure} from './adventure.mjs';

const directions=['North','East','South','West'];
const docks=['Pine','Sun','Star','Hill'], signs=['♣','☀','★','▲'];
const arrows=['↑','→','↓','←'];
export function point(route,turn){
  let x=0,y=0;
  for(const i of route){
    const d=(i+turn)%4;
    x+=[0,1,0,-1][d];y+=[-1,0,1,0][d];
  }
  return [x,y];
}
export function round(n,rng){
  const turn=rng.int(1,3),ids=rng.shuffle([0,1,2,3]);
  const route=(key,rotation,dir,i,k)=>{
    const target=ids[i],path=k===1?[dir]:[dir,(dir+1)%4];
    return {key,turn:rotation,target,options:directions,answer:path,
      ask:(k===1?'Which way is ':'Sail two steps to ')+docks[target]+' Dock'+(k===1?'?':'.'),
      hint:'Follow the compass. North points '+arrows[rotation]+'.',reward:'Supplies delivered to '+docks[target]+' Dock!'};
  };
  return [
    {key:'turn',turn,options:['¼ turn','½ turn','¾ turn'],answer:[3-turn],
      ask:'Turn clockwise until north points up.',hint:'Watch the N as you try each turn.',reward:'North is up!'},
    {key:'key',turn:0,target:ids[0],options:signs,answer:[ids[0]],ask:'Which sign means '+docks[ids[0]]+' Dock?',
      hint:'Match the name in the key to its sign.',reward:'You can read the key!'},
    route('find',0,rng.int(0,3),1,1),route('sail',0,rng.int(0,3),2,2),route('home',turn,rng.int(0,3),3,2)
  ];
}
export function sailRoute(path,turn){
  return path.slice(1).map((n,i)=>{
    const a=path[i],d=n-a;
    if(![1,3,-1,-3].includes(d)||(Math.abs(d)===1&&Math.floor(n/3)!==Math.floor(a/3)))return -1;
    return ([-3,1,3,-1].indexOf(d)+4-turn)%4;
  });
}
const cell=([x,y])=>4+x+3*y;
const coord=n=>'ABC'[Math.floor(n/3)]+(1+n%3);
const boat='<svg viewBox="0 0 70 66" aria-hidden="true"><g stroke="#47223d" stroke-width="3" stroke-linejoin="round"><path d="M35 5V55"/><path fill="#fff5c0" d="M31 6L8 43H31Z"/><path fill="#ee5140" d="M39 14L62 42H39Z"/><path fill="#d78b36" d="M4 49Q32 54 66 47L55 61H16Z"/></g></svg>';
function mount(host,l,api){
  return field(host,{...l,cue:l.key},api,ctx=>{
    const {all,$,animate,pause,controls,finish}=ctx;
    const turn=l.key==='turn',key=l.key==='key',sail=!turn&&!key;
    let rot=l.turn,picked=null,drag=null;
    const path=[4],pins=Array(4).fill(null),order=[2,0,3,1];
    const goal=sail?cell(point(l.answer,l.turn)):null;
    host.innerHTML='<div class="fk-world na-bay"><div class="fk-sign">'+(turn?l.ask:key?'Restore all four signs.':'Sail '+l.answer.length+' step'+(l.answer.length===1?'':'s')+' to '+docks[l.target]+' Dock.')+'</div>'+
      '<div class="na-legend">'+docks.map((d,i)=>'<span>'+signs[i]+' '+d+'</span>').join('')+'</div>'+
      '<div class="na-chart">'+
      Array.from({length:9},(_,n)=>'<button data-fk="square" data-n="'+n+'"></button>').join('')+
      '<svg class="na-track" viewBox="0 0 300 300"><polyline/></svg><div class="na-ship">'+boat+'</div></div>'+
      '<div class="bk-kit">'+(turn?'<button data-fk="turn">Turn clockwise ↻</button>':key?order.map(i=>'<button data-fk="sign" data-n="'+i+'" data-token="'+signs[i]+'">'+signs[i]+'</button>').join(''):'<button data-fk="undo">Undo</button>')+'</div>'+
      '<div class="gm-note" role="status"></div></div>'+controls(sail?'Deliver':'Check');
    const tiles=all('[data-fk=square]'),ship=$('.na-ship'),grid=$('.na-chart');
    const pointOf=n=>({left:((n%3+.5)/3*100)+'%',top:((Math.floor(n/3)+.5)/3*100)+'%'});
    const positions=[1,5,7,3];
    function draw(msg){
      tiles.forEach((b,n)=>{
        const j=positions.indexOf(n),d=(j+4-rot)%4;
        const label=key?(j<0?'':docks[j]+' '+(signs[pins[j]]||'?')):
          n===goal?signs[l.target]+' Dock':n===4?'':j>=0?directions[d][0]:coord(n);
        b.textContent=label;
        b.setAttribute('aria-label',coord(n)+' '+(n===4?'Port':label===coord(n)?'Water':label||'Water'));
        b.setAttribute('aria-pressed',path.includes(n));
        b.disabled=turn||key&&j<0;
      });
      all('[data-fk=sign]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.n===picked));
      Object.assign(ship.style,pointOf(path.at(-1)));
      $('.na-track polyline').setAttribute('points',path.map(n=>[n%3*100+50,Math.floor(n/3)*100+50].join(',')).join(' '));
      const trace=sailRoute(path,rot).map(d=>directions[d]).join(' → ');
      $('.gm-note').textContent=msg||(turn?'North '+arrows[rot]:key?'Drag each sign to the named pier or tap both.':
        'North '+arrows[rot]+' · '+(trace||'Trace from port to the dock.'));
    }
    function placeSign(j,id){
      if(j<0||id==null)return;
      const last=pins.indexOf(id);
      if(last>=0)pins[last]=pins[j];
      pins[j]=id;picked=null;draw();api.sound.place();
    }
    function visit(n){
      if(!sail||!ctx.active())return;
      if(path.includes(n))path.length=path.indexOf(n)+1;
      else if(path.length>l.answer.length||sailRoute([...path,n],rot).at(-1)<0){draw('Follow one edge. Undo a step or revisit a square to trim the course.');return}
      else path.push(n);
      api.touch();api.sound.tick();draw();
    }
    const clean=all('[data-fk=sign]').map(b=>slide(ctx,b,'[data-fk=square]',el=>placeSign(positions.indexOf(+el.dataset.n),+b.dataset.n)));
    if(sail){
      grid.onpointerdown=e=>{
        if(e.button||!ctx.active()||!e.isPrimary)return;
        const b=e.target.closest('button');if(!b)return;
        grid.setPointerCapture(e.pointerId);drag=e.pointerId;visit(+b.dataset.n);
      };
      grid.onpointermove=e=>{
        if(e.pointerId!==drag)return;
        const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-fk=square]');
        if(b&&grid.contains(b)&&+b.dataset.n!==path.at(-1))visit(+b.dataset.n);
      };
      grid.onlostpointercapture=()=>drag=null;
    }
    draw();
    return {
      key(e){
        const d=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key);
        if(!sail||d<0)return false;
        const n=path.at(-1)+[-3,1,3,-1][d];
        if(n>=0&&n<9&&sailRoute([...path,n],rot).at(-1)!==-1)visit(n);
        return true;
      },
      action(a,b){
        const n=+b.dataset.n;
        if(a==='turn'){rot=(rot+1)%4;api.sound.tick();animate(grid,[{rotate:'-90deg',scale:.75},{rotate:'0deg',scale:1}],390)}
        if(a==='sign')picked=n;
        if(a==='undo'&&path.length>1)path.pop();
        if(a==='square'){
          if(key)placeSign(positions.indexOf(n),picked);
          else if(sail)return visit(n);
        }
        draw();
      },
      check(){
        const wrong=pins.findIndex((p,i)=>p!==i);
        const msg=turn&&rot?'Turn the compass until N is at the top.':key&&wrong>=0?'Check the sign for '+docks[wrong]+'.':
          sail&&path.at(-1)!==goal?'The route misses the dock. Undo one leg or retrace it.':'';
        if(msg){draw(msg);api.miss(msg,l.hint);return}
        api.sound.whoosh();
        if(sail)animate(ship,path.map(pointOf),480*(path.length-1));
        else animate(grid,[{filter:'brightness(1.8)'},{filter:'none'}],540);
        pause(sail?510*(path.length-1):600,()=>finish(l.reward));
      },
      hint(show){
        if(show){
          if(turn)rot=0;
          if(key)pins.splice(0,4,0,1,2,3);
          if(sail)path.splice(1,path.length,...l.answer.map((_,i)=>cell(point(l.answer.slice(0,i+1),rot))));
          draw();
        }
        api.say(sail?l.answer.map(d=>directions[d]).join(' → '):l.hint);
      },
      demo(auto){
        animate(turn?grid:key?$('[data-fk=sign]'):ship,[{rotate:'0deg'},{rotate:'14deg'},{rotate:'0deg'}],730);
        if(!auto)api.say(turn?l.ask:key?'Match the four symbols to the key.':'Tap or drag across neighboring squares. Either corner route works.');
      },
      destroy(){clean.forEach(fn=>fn())}
    };
  });
}
export function launchQuest(container,quest,callbacks){
  return launchAdventure(container,quest,callbacks,{mount,round,unit:'Chart',goal:'Navigate the Royal Isles!',
    chapters:[['Royal Isles','Map skills','Use the compass and map key to guide the boat around a fictional kingdom.']],
    instruction:'Watch the compass. A turned map changes which way is north.',
    rules:()=>['Turn clockwise until north points up. Use the key to restore all four dock signs.','Drag from port, tap neighboring squares or use the arrow keys. Both routes to a corner work.'],
    ending:'All three island docks have supplies. Sail home with the tide!'});
}
