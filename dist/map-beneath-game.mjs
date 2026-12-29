import {mini} from './field-kit.mjs';
import {harbor,boston,defs,landmarks,road} from './chart-art.mjs';

const source='https://www.leventhalmap.org/digital-exhibitions/boston-in-the-gilded-age/';
const dates=[
  [1857,'Marshland west of the garden','Marsh and open water'],
  [1860,'A street plan drawn over the marsh','Proposed streets · dashed lines'],
  [1879,'Filled land with some blocks built','Mostly filled · partly developed']
];
const clues=[
  'Drag the old map to fit the stars together. Check the rings around the tower and house.',
  'The stars share a pin. Turn the old survey to circle the tower and the house.',
  'Resize and turn the old survey. Check that all three landmarks fit their rings.',
  'Follow the dashed road. Draw through the pins or tap them in order from either end.'
];
export function round(_,rng){
  const offset=()=>rng.pick([-4,-3,-2,2,3,4]);
  return ['shift','turn','size','trace','date'].map((cue,i)=>({
    name:['Two shorelines','The surveyor’s pin','A shrunken chart','The lost road','Boston’s Back Bay'][i],cue,stage:i,
    start:[i===0?offset():0,i===0?offset():0,i===1||i===2?offset():0,i===2?offset():0],
    stamps:i===4?rng.shuffle([0,1,2]):[]
  }));
}
const dist=([x,y],[a,b])=>Math.hypot(x-a,y-b);
const angle=6,move=13;
export function project([x,y],[dx,dy,turn,scale]){
  const [a,b]=landmarks[0],r=turn*angle*Math.PI/180,k=1+scale*.05;
  return [a+dx*move+k*((x-a)*Math.cos(r)-(y-b)*Math.sin(r)),
          b+dy*move+k*((x-a)*Math.sin(r)+(y-b)*Math.cos(r))];
}
export function misaligned(pose){
  return landmarks.findIndex(point=>dist(project(point,pose),point)>8);
}
// Both pointer tracing and individual taps lock to the road's survey pins.
// Keep the last sound section in place after a missed corner.
export function tracePin(path,i){
  if(path.length===0)return i===0||i===road.length-1?[i]:path;
  if(i===path.at(-1)+(path[0]===0?1:-1)&&road[i])return [...path,i];
  return path;
}
export function canStamp(l,placed,year){
  return placed<l.stamps.length&&dates[l.stamps[placed]][0]===year;
}
const rail=(key,label,min,max,value)=>'<label>'+label+'<input type="range" aria-label="'+key+'" min="'+min+'" max="'+max+'" value="'+value+'"><output></output></label>';
const clamp=(n,a,b)=>Math.min(b,Math.max(n,a));
function create({host,l,api,$,all,controls,animate,pause,finish,active}){
  const tracing=l.stage===3,real=l.stage===4,align=l.stage<3;
  const pose=l.start.slice();
  let path=[],drag,placed=0,year=0,old=80;
  const sliders=l.stage===0?[0,1]:l.stage===1?[2]:l.stage===2?[2,3]:[];
  const axes=['East','South','Angle','Size'];
  const pins=road.map(([x,y],i)=>'<button data-fk="pin" aria-label="Road pin '+(i+1)+'" style="left:'+x/6.4+'%;top:'+y/3.1+'%">'+(i+1)+'</button>').join('');
  const settings=real?rail('Survey year','Year',0,2,year):
    sliders.map(i=>rail(axes[i],axes[i],-5,5,0)).join('')+rail('Old ink','Old ink',0,10,8);
  host.innerHTML='<div class="fk-world mb-room"><div class="ar-clue"><b>'+(real?'Boston · Teaching diagram · <a href="'+source+'" target="_blank" rel="noopener noreferrer">View historical maps ↗</a>':'Story harbor · Fictional surveys of 1700 and 1780')+
    '</b><span>'+(real?'':clues[l.stage])+'</span></div>'+
    '<div class="mb-frame"><div class="mb-chart"><svg viewBox="0 0 640 310" role="img" aria-label="'+(real?'Changes west of Boston’s Public Garden':'New shoreline with a movable older survey')+'">'+
    defs+(real?boston():harbor(tracing))+(tracing?'<polyline class="mb-pencil" fill="none" stroke="#122555" stroke-width="9" stroke-linecap="round"/>':'')+'</svg>'+
    (tracing?pins:'')+(real?'<div class="mb-stamps"></div>':'')+'</div><div class="mb-reading" aria-live="polite"></div></div>'+
    '<div class="ar-rail">'+settings+'</div></div>'+controls(real?'Stamp year':tracing?'Save route':'Pin maps',tracing?'<button data-fk="undo">Undo pin</button>':'');
  const chart=$('.mb-chart'),bars=all('input'),reading=$('.mb-reading'),layer=$('.mb-old'),buttons=all('[data-fk="pin"]');
  const marks=['star','tower','house'];
  const max=road.length;
  function update(){
    if(real){
      bars[0].value=year;bars[0].nextElementSibling.textContent=dates[year][0];
      bars[0].setAttribute('aria-valuetext',String(dates[year][0]));
      chart.dataset.year=year;
      reading.textContent=dates[year][2];
      if(placed<3)$('.ar-clue span').textContent='Stamp '+(placed+1)+' of 3 · '+dates[l.stamps[placed]][1];
      return;
    }
    const [x,y,a,s]=pose,[cx,cy]=landmarks[0];
    layer.setAttribute('transform','translate('+(cx+x*move)+' '+(cy+y*move)+') rotate('+a*angle+') scale('+(1+s*.05)+') translate('+-cx+' '+-cy+')');
    layer.style.opacity=old/100;
    bars.forEach((bar,j)=>{
      const i=sliders[j];
      bar.value=i===undefined?old/10:pose[i]-l.start[i];
      const change=i===undefined?0:pose[i]-l.start[i];
      bar.nextElementSibling.textContent=i===undefined?old+'%':i===2?change*angle+'°':i===3?Math.round((20+s)*100/(20+l.start[i]))+'%':change;
    });
    if(tracing){
      $('.mb-pencil').setAttribute('points',path.map(i=>road[i]).join(' '));
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(path.includes(i))));
      $('[data-fk="undo"]').disabled=!path.length;
      reading.textContent=path.length+' / '+max+' pins · '+(path.length===max?'Road restored':'Trace the old road');
    }else{
      reading.textContent=landmarks.map((p,i)=>marks[i]+' '+(dist(project(p,pose),p)<=8?'✓':'○')).join('   ·   ');
    }
  }
  bars.forEach((bar,j)=>bar.oninput=()=>{
    if(!active())return;
    api.touch();api.sound.tick();
    if(real)year=+bar.value;
    else if(sliders[j]===undefined)old=bar.value*10;
    else pose[sliders[j]]=l.start[sliders[j]] + Number(bar.value);
    update();
  });
  function mark(i,fromTap){
    if(i===path.at(-1))return;
    const after=tracePin(path,i);
    if(path===after){
      if(fromTap)api.say(path.length?'Follow the road without skipping a pin.':'Start at either end of the road.');
      return;
    }
    path=after;api.sound.place();update();
    animate(buttons[i],[{scale:'1.3'},{scale:'1'}],240);
  }
  function local(e){
    const b=chart.getBoundingClientRect();
    return [(e.clientX-b.left)*640/b.width,(e.clientY-b.top)*310/b.height];
  }
  if(!real){
    chart.classList.add('movable');
    chart.onpointerdown=e=>{
      if(!active()||!e.isPrimary||e.button!==0)return;
      const p=local(e);
      drag={p,id:e.pointerId,origin:pose.slice()};api.touch();
      chart.setPointerCapture(e.pointerId);
      if(tracing)mark(road.findIndex(pt=>dist(pt,p)<41),true);
    };
    chart.onpointermove=e=>{
      if(!active()||e.pointerId!==drag?.id)return;
      const p=local(e),[x,y]=p,[a,b]=drag.p;
      if(tracing){
        const idx=road.findIndex(pt=>dist(pt,p)<42);
        if(idx>=0)mark(idx,false);
        return;
      }
      const start=drag.origin;
      const limit=(n,i)=>clamp(n,l.start[i]-5,l.start[i]+5);
      if(l.stage===0){
        pose[0]=limit(start[0]+Math.round((x-a)/move),0);
        pose[1]=limit(start[1]+Math.round((y-b)/move),1);
      }else{
        const [cx,cy]=landmarks[0],radius=dist(drag.p,landmarks[0]);
        if(radius<35)return;
        const delta=Math.atan2(y-cy,x-cx)-Math.atan2(b-cy,a-cx);
        pose[2]=limit(start[2]+Math.round(Math.atan2(Math.sin(delta),Math.cos(delta))*180/Math.PI/angle),2);
        if(l.stage===2)pose[3]=limit(Math.round((start[3]+20)*dist(p,landmarks[0])/radius)-20,3);
      }
      update();
    };
    chart.onlostpointercapture=()=>{drag=null};
  }
  update();
  return {
    demo(auto){
      if(real)animate($('.mb-roads'),[{opacity:0},{opacity:1},{opacity:0}],1000);
      else if(tracing)animate(buttons[0],[{scale:'1'},{scale:'1.4'},{scale:'1'}],700);
      else animate(layer,[{opacity:0},{opacity:1},{opacity:.3},{opacity:old/100}],1250);
      if(!auto)api.say(real?'A proposal shows plans. Look at the later map for evidence of construction.':clues[l.stage]);
    },
    action(k,button){
      if(k==='undo'){path.pop();update()}
      if(k==='pin')mark(buttons.indexOf(button),true);
    },
    hint(show){
      if(real){
        if(show)year=l.stamps[placed];
        api.say('Compare the three layers. The evidence you need is from '+dates[l.stamps[placed]][0]+'.');
      }else if(tracing){
        if(show)path=road.map((_,i)=>i);
        api.say('Start with pin 1 or pin 6. Visit every pin along the dashed line.');
      }else{
        if(show){pose.fill(0);old=80}
        api.say(['Bring the stars together. Move East by '+(-l.start[0])+' and South by '+(-l.start[1])+'.','Turn the survey by '+(-l.start[2]*angle)+' degrees.','Turn by '+(-l.start[2]*angle)+' degrees and resize to '+Math.round(2000/(20+l.start[3]))+'%.'][l.stage]);
      }
      update();
    },
    check(){
      if(align){
        const miss=misaligned(pose);
        if(miss!==-1){old=85;update();api.miss('The '+marks[miss]+' is outside its ring. Adjust the old map.');return}
        old=100;update();api.sound.place();
        animate(layer,[{opacity:1},{opacity:.05},{opacity:1}],1000);
        pause(1040,()=>finish('The landmarks match. The dashed shore shows where the water once reached.'));return;
      }
      if(tracing){
        if(path.length!==max){api.miss('The route stops short. Keep the part you traced and add the missing pins.');return}
        old=0;update();finish('Your ink keeps the old road visible on the newer map.');return;
      }
      if(!canStamp(l,placed,dates[year][0])){
        api.miss('This layer shows '+dates[year][2].toLowerCase()+'. Try a different year.');return;
      }
      const stamp=document.createElement('b');stamp.textContent=dates[year][0]+' ✓';$('.mb-stamps').append(stamp);
      animate(stamp,[{scale:'2.4',opacity:0},{scale:'.9'},{scale:'1'}],360);
      placed++;api.sound.clunk();api.fresh();
      if(placed===3){pause(430,()=>finish('A plan shows what people hoped to build. The later map shows what took shape.'));return}
      update();api.say('Evidence saved. Find the next layer.');
    }
  };
}
export function launchQuest(container,quest,callbacks){
  return mini(container,quest,callbacks,{round,create,unit:'Chart',place:'The Chart Room',goal:'Find the old shoreline',
    skill:'Change over time',blurb:'Compare two imaginary surveys, then visit Boston’s Back Bay through historical map evidence.',
    rules:['Move the old map to match all three landmarks. Fade its ink to see the changes underneath.','Trace the old road. Then slide through years and stamp the evidence for each Boston record.'],
    instruction:'Follow the note above the chart. Use the sliders to make fine adjustments.',
    ending:'You used landmarks and old surveys to see how land, roads and neighborhoods change.'});
}
