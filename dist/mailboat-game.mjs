import {mini} from './field-kit.mjs';
import {earth,globe} from './earth.mjs';

// All departures use Tuesday UTC. Each voyage lists cumulative travel hours,
// fixed local offset, then the inclusive opening window in hours from Tue 00.
const runs=[
  ['Morning tide',3,[[1,0,9,12],[3,1,10,12],[5,2,14,17]]],
  ['Eastern passage',9,[[2,-3,12,15],[5,0,17,18],[7,3,22,23]]],
  ['Past midnight',13,[[2,1,22,23],[4,3,27,30],[7,4,30,33]]],
  ['Yesterday’s mail',7,[[1,-7,-5,-3],[4,-3,3,5],[6,1,9,11]]],
  ['Last lantern',19,[[2,-6,11,12],[6,1,23,25],[9,5,29,31]]]
];
const portNames=['Gull','Shell','Star'];
export const open=(port,h)=>h+port.travel+port.offset>=port.start&&h+port.travel+port.offset<=port.end;
export const options=Array.from({length:24},(_,i)=>i);
export const mod=t=>(t%24+24)%24;
const hour=t=>String(mod(t)).padStart(2,'0')+':00';
export const stamp=t=>['Mon','Tue','Wed'][1+Math.floor(t/24)]+' '+hour(t);
export const dial=(x,y)=>mod(Math.round(Math.atan2(x,-y)*12/Math.PI));
export function round(){
  return runs.map(([name,start,stops],i)=>({name,start,cue:'step'+i,
    intro:['Choose a Tuesday departure. All three shutters must open.',
      'Add travel time, then the port’s UTC offset.',
      'Watch for Wednesday at the eastern ports.',
      'Gull needs its mail on Monday evening.',
      'Find the one departure that works on both dates.'][i],
    ports:stops.map(([travel,offset,a,b],i)=>({name:portNames[i],travel,offset,start:a,end:b}))}));
}
const boat='<svg viewBox="0 0 100 64" aria-hidden="true"><path d="M25 40V18H46V8H57V18H70V40Z" fill="#ffeac4" stroke="#502b3a" stroke-width="4"/><path d="M15 22H80M8 39H94L73 58H25Z" fill="#d64034" stroke="#682039" stroke-width="5"/><path d="M35 29H43M52 29H60" stroke="#17496a" stroke-width="7"/></svg>';
function create({host,l,api,$,all,controls,active,animate,pause,finish}){
  let h=l.start;
  earth();
  host.innerHTML='<div class="fk-world mb-world trail-world"><div class="trail-card">'+l.intro+'</div>'+
    '<div class="mb-dial" role="slider" tabindex="0" aria-label="Tuesday departure UTC" aria-valuemin="0" aria-valuemax="23">'+
    '<canvas width="360" height="360"></canvas><div class="mb-night"></div>'+
    options.map(i=>'<span style="left:'+(50+44*Math.sin(i*Math.PI/12))+'%;top:'+(50-44*Math.cos(i*Math.PI/12))+'%">'+i+'</span>').join('')+'<b></b></div>'+
    '<div class="mb-turn"><button data-fk="back">−1 h</button><output></output><button data-fk="next">+1 h</button></div>'+
    '<div class="mb-ports">'+l.ports.map(p=>'<div><strong>'+p.name+'</strong><small>'+p.travel+' h trip · UTC'+(p.offset>=0?'+':'')+p.offset+'</small>'+
      '<div class="mb-house"><i></i><i></i></div><b></b><span>'+stamp(p.start)+'<br>to '+stamp(p.end)+'</span></div>').join('')+'</div>'+
    '<div class="mb-sea">'+boat+'</div></div>'+controls('Send mail');
  const clock=$('.mb-dial'),ship=$('.mb-sea svg'),ports=all('.mb-ports>div');
  function sync(){
    $('output').textContent=stamp(h)+' UTC';
    clock.setAttribute('aria-valuenow',h);clock.setAttribute('aria-valuetext',stamp(h)+' UTC');
    $('.mb-dial b').style.rotate=h*15+'deg';
    globe($('.mb-dial canvas'),(12-h)*15,null,true);
    ports.forEach((el,i)=>{
      const p=l.ports[i],ok=open(p,h);
      el.className=ok?'mb-open':'';
      el.querySelector('b').textContent=stamp(h+p.travel+p.offset)+(ok?' ✓':' ×');
    });
    ship.style.left='0%';
  }
  function set(n){
    if(!active()||h===mod(n))return;
    h=mod(n);api.touch();api.sound.tick();sync();
    api.say(l.ports.filter(p=>open(p,h)).length+' of 3 ports open at arrival. Check the date and hour.');
  }
  function aim(e){
    const r=clock.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
    if(Math.hypot(x,y)>r.width*.1)set(dial(x,y));
  }
  clock.onpointerdown=e=>{
    if(e.button||!e.isPrimary||!active())return;
    clock.setPointerCapture(e.pointerId);aim(e);
  };
  clock.onpointermove=e=>{if(clock.hasPointerCapture(e.pointerId))aim(e)};
  sync();
  return {
    action(n){set(h+(n==='back'?-1:1))},
    key(e){
      if(e.key==='Home'||e.key==='End'){set(e.key==='Home'?0:23);return true}
      const i=['ArrowLeft','ArrowDown','ArrowRight','ArrowUp'].indexOf(e.key);
      if(i<0)return false;set(h+(i<2?-1:1));return true;
    },
    check(){
      const wrong=l.ports.findIndex(p=>!open(p,h)),stop=wrong<0?2:wrong,ms=550*(1+stop);
      const end=10+stop*33.33;
      api.sound.place();
      animate(ship,Array.from({length:13},(_,i)=>({left:i*end/12+'%',rotate:(i%2?5:-5)+'deg'})),ms);
      ship.style.left=end+'%';
      for(let i=0;i<=stop;i++)animate(ports[i],[{translate:'0 0'},{translate:'0 -7px'},{translate:'0 0'}],420,{delay:i*540});
      pause(ms+100,()=>{
        if(wrong<0){finish('All three ports signed for the mail.');return}
        const p=l.ports[wrong],arrival=h+p.offset+p.travel;
        ports[wrong].classList.add('trail-error');
        api.miss(p.name+' is closed at '+stamp(arrival)+'. Leave '+(arrival<p.start?'later.':'earlier.'),'Count from Tuesday at 00 UTC.');
      });
    },
    hint(show){
      const answer=options.find(t=>l.ports.every(p=>open(p,t)));
      if(show)set(answer);
      api.say('Try '+stamp(answer)+' UTC. Add each trip and its offset to that time.');
    },
    demo(auto){
      animate($('.mb-dial b'),[{rotate:h*15+'deg'},{rotate:(h+3)*15+'deg'},{rotate:h*15+'deg'}],1000);
      if(!auto)api.say('Turn the hand. A check means the port will be open when the mail arrives.');
    }
  };
}
export function launchQuest(c,q,cb){
  return mini(c,q,cb,{round,unit:'Sailing',goal:'Catch all three delivery windows.',place:'Starlit Wharf',
    skill:'Time zones and dates',blurb:'Three fictional ports use fixed offsets from UTC. The clock covers one Tuesday.',
    rules:['Drag the 24-hour hand or use the arrows. Start at Tuesday UTC, add the trip hours and then the local offset.',
      'Each port lists its local arrival above its hours. Both ends count. Rewind if you miss a date.'],
    ending:'Every letter arrived while the shutters were open.',create});
}
