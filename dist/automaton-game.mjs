import {field} from './field-kit.mjs';
import {launchAdventure} from './adventure.mjs';
import {slide} from './grammar-kit.mjs';

const chapters=[
  ['Intake','First connections','Wire the pickup desk. Start at Wait and follow the sensor labels.'],
  ['Dispatch','Return paths','Connect pickup to delivery and return the helper to Wait.'],
  ['Battery bay','Power changes','Stop at Charge when the battery is low. Resume the interrupted task.'],
  ['Repair shop','Debugging','Find the stuck wire. Replace its destination and resume the run.'],
  ['Workshop','State machines','Wire the whole delivery. Use the power sensor and inspect fragile cargo.']
];
const names=['Wait','Pick','Inspect','Carry','Drop','Charge'];
const coords=[[76,58],[232,58],[385,58],[385,213],[232,213],[76,213]];
const jobs=['Ink','Bells','Glass','Books','Stars'];
export function round(c){
  return jobs.map((name,k)=>{
    const track=[],add=(from,event,to)=>track.push({from,event,to});
    const fragile=k===2||k===4,low=c>=2?[0,1,2,3,4][k]:-1;
    function power(i){
      if(i===low){add(i,'Low',5);add(5,'Full',i)}
    }
    power(0);add(0,name,1);power(1);
    add(1,fragile?'Fragile':'Packed',fragile?2:3);
    if(fragile){power(2);add(2,'Checked',3)}
    power(3);add(3,'Door',4);power(4);add(4,'Empty',0);
    const faults=c===0?[0,k%track.length]:c===1?[1,track.length-1,k%track.length]:
      c===2?track.map((t,j)=>[t,j]).filter(([t])=>t.event==='Low'||t.event==='Full').map(([,j])=>j):
      c===3?[k,track.length-1]:track.map((_,j)=>j);
    const wires=track.map(({from,to},i)=>faults.includes(i)?c===3?from:null:to);
    return {track,wires,c,k,name,cue:'chapter'+c,chapterGuide:true,intro:chapters[c][2]};
  });
}
export function inspect(l,wires,i){
  const {from,event,to}=l.track[i],actual=wires[i];
  if(actual===to)return null;
  const where=names[from]+' · '+event;
  return where+(actual==null?' has no wire.':actual===from?' loops back to itself.':' points to '+names[actual]+'.');
}
const robot='<svg viewBox="0 0 70 94" aria-hidden="true"><g stroke="#402239" stroke-width="3" stroke-linejoin="round">'+
  '<path d="M35 15V5"/><circle cx="35" cy="6" r="5" fill="#6ff"/><path fill="#ec8b48" d="M17 43H53V73H17Z"/>'+
  '<path class="au-leg" d="M24 73V87H13M47 73V87H58" fill="none" stroke-width="8"/><path fill="#ffd659" d="M17 48L4 69H15L23 57M53 48L66 69H55L47 57"/>'+
  '<rect x="8" y="14" width="54" height="34" rx="11" fill="#fbb553"/><rect x="14" y="19" width="42" height="22" rx="8" fill="#202144"/>'+
  '<path stroke="#86faff" stroke-width="6" d="M25 26v9m20 -9v9"/><circle fill="#75e8ba" cx="35" cy="60" r="7"/></g></svg>';
function wire(from,to,j,cls){
  const [x,y]=coords[from],[a,b]=coords[to];
  const d=from===to?'M'+x+' '+y+'c-105 -77 105 -77 0 0':
    'M'+x+' '+y+'Q'+((x+a)/2+(b-y)*.27)+' '+((y+b)/2+(x-a)*.27)+' '+a+' '+b;
  return '<path d="'+d+'" class="'+cls+'" data-wire="'+j+'"/>';
}
function create(ctx){
  const {l,host,api,$,all,controls,finish,pause,animate}=ctx;
  const wires=l.wires.slice(),path=l.track;
  let step=0,slot=wires.findIndex((v,i)=>inspect(l,wires,i)),carrying=false;
  const summary=path.map(({from,event,to},i)=>(i?'':names[from]+' · ')+event+' → '+names[to]).join(' · ');
  host.innerHTML='<div class="fk-world au-world"><div class="au-plan">'+summary+'</div><div class="au-grid">'+
    '<svg class="au-wires" viewBox="0 0 460 270" aria-hidden="true"></svg>'+
    names.map((n,i)=>'<button style="left:'+coords[i][0]/4.6+'%;top:'+coords[i][1]/2.7+'%" data-fk="state" data-n="'+i+'">'+n+'</button>').join('')+
    '<div class="au-bot">'+robot+'<b hidden></b></div></div><div class="bk-kit au-list">'+
    path.map(({from,event},i)=>'<button data-fk="socket" data-n="'+i+'" data-token="'+event+'">'+names[from]+' · '+event+' <b></b></button>').join('')+'</div>'+
    '<div class="gm-note" role="status"></div></div>'+controls('Run','<button data-fk="step">Step</button><button data-fk="cut">Cut</button><button data-fk="reset">Restart</button>');
  const bot=$('.au-bot'),sockets=all('[data-fk=socket]'),states=all('[data-fk=state]');
  function position(n){
    const [x,y]=coords[n];
    return {left:x/4.6+'%',top:y/2.7+'%'};
  }
  function draw(msg){
    const active=path[step]?.from??0;
    Object.assign(bot.style,position(active));bot.querySelector('b').hidden=!carrying;
    $('.au-wires').innerHTML=wires.map((v,i)=>v==null?'':wire(path[i].from,v,i,i===slot?'au-hot':i<step?'au-done':'')).join('');
    states.forEach((b,i)=>b.setAttribute('aria-current',active===i));
    sockets.forEach((b,i)=>{
      b.setAttribute('aria-pressed',slot===i);
      b.querySelector('b').textContent='→ '+(names[wires[i]]||'?')+(i<step?' ✓':'');
    });
    $('.gm-note').textContent=msg||'Sensor '+(step+1)+' · '+names[active]+' / '+path[step]?.event+'. Wire '+path[slot].event+' to a station.';
  }
  function connect(i,n){
    if(i<step){step=i;carrying=path.slice(0,i).reduce((v,t)=>t.event==='Empty'?false:t.to===1?true:v,false)}
    wires[i]=n;api.sound.place();
    slot=n==null?i:wires.findIndex((v,j)=>v==null&&j>i);
    if(slot<0)slot=wires.indexOf(null);
    if(slot<0)slot=i;
    draw(n!=null&&!wires.includes(null)?'Connected. Step or run to test the circuit.':'');
    if(n!=null)animate(states[n],[{scale:1},{scale:1.19},{scale:1}],410);
  }
  sockets.forEach((b,i)=>slide(ctx,b,'[data-fk=state]',hit=>connect(i,+hit.dataset.n)));
  function run(single=false){
    const msg=inspect(l,wires,step),{from,event,to}=path[step];
    slot=step;
    if(msg){
      draw(msg+' Repair this wire, then resume.');
      animate(bot,[{rotate:'0deg'},{rotate:'-14deg'},{rotate:'12deg'},{rotate:'0deg'}],480);
      api.miss(msg,'Check the route at the top. Keep the successful steps.');return;
    }
    draw(names[from]+' · '+event+' → '+names[to]);
    api.sound.tick();
    animate($('[data-wire="'+step+'"]'),[{strokeDashoffset:52},{strokeDashoffset:0}],495);
    animate(bot,[position(from),position(to)],490);
    animate($('.au-leg'),[{rotate:'-9deg'},{rotate:'9deg'},{rotate:'-9deg'}],160,{iterations:3});
    pause(505,()=>{
      if(to===1)carrying=true;
      if(event==='Empty')carrying=false;
      step++;
      if(step===path.length){draw('Delivered!');finish(l.name+' · '+step+' transitions · home again');return}
      slot=step;
      if(single)draw();else run();
    });
  }
  draw();
  return {
    action(a,b){
      const n=+b.dataset.n;
      if(a==='socket'){slot=n;draw()}
      if(a==='state')connect(slot,n);
      if(a==='cut')connect(slot,null);
      if(a==='step')run(true);
      if(a==='reset'){step=slot=0;carrying=false;draw()}
    },
    check(){run()},
    hint(show){
      const i=wires.findIndex((v,j)=>inspect(l,wires,j));
      if(show)path.forEach((t,j)=>wires[j]=t.to);
      if(i>=0)slot=i;
      draw();
      api.say(i<0?'Run the helper.':path[i].event+' → '+names[path[i].to]);
    },
    demo(auto){
      animate(sockets[slot],[{scale:1},{scale:1.08},{scale:1}],780);
      if(!auto)api.say('Select a sensor, then tap its destination in the diagram. Or drag the sensor there.');
    }
  };
}
export function launchQuest(c,q,cb){
  return launchAdventure(c,q,cb,{chapters,unit:'Parcel',round,goal:'Teach a clockwork helper to deliver parcels and recover from low power.',
    completed:chapters.map(([name])=>name+' connected.'),endTitle:'Master of clockwork',ending:'The royal delivery workshop runs by itself!',
    rules:c=>[chapters[c][2],'Follow the route above the diagram. Tap a sensor and then a station. Step checks one wire. Run resumes after a repair.'],
    mount:(host,l,api)=>field(host,l,api,create)});
}
