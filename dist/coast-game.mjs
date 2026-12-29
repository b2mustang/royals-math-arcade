import {mini} from './field-kit.mjs';
import {rings} from './land-rings.mjs';

// Globe stops in longitude order. Routes use enlarged local lon/lat charts.
const stops=[['North America',-100],['South America',-60],['Africa',19],['Asia',85],['Australia',134]];
const trips=[
  [2,'Atlantic','West Africa',-19,10,4,[2,12,17,15]],
  [1,'Pacific','Peru and Chile',-83,-15,5,[2,12,13,18,15]],
  [4,'Pacific','Eastern Australia',156,-25,4,[1,6,7,17,19]],
  [0,'Atlantic','Eastern United States',-70,35,4,[7,12,11,16,19]],
  [3,'Indian','Southern India',71,10,4,[2,12,13,18,23]]
];
export function round(_,rng){
  return trips.map(([stop,ocean,name,lon,lat,scale,marks],i)=>({
    stop,ocean,name,lon,lat,scale,marks,continent:stops[stop][0],start:(stop+rng.int(1,4))%5,
    cue:'step'+i,intro:'Turn the globe until the coast matches the gold chart. Then launch.'
  }));
}
const x=n=>n%5,y=n=>Math.floor(n/5);
const cell=n=>'ABCDE'[y(n)]+(1+x(n));
export function coords(l,n){return [l.lon+(x(n)-2)*l.scale,l.lat+(2-y(n))*l.scale]}
export function land(l,n){
  const [a,b]=coords(l,n);let inside=false;
  for(const ring of rings)for(let i=1;i<ring.length;i++){
    const [u,v]=ring[i-1],[s,t]=ring[i];
    if((v>b)!==(t>b)&&a<(s-u)*(b-v)/(t-v)+u)inside=!inside;
  }
  return inside;
}
export function sail(l,path,n){
  if(!Number.isInteger(n)||n<0||n>=25)return 'Stay on the chart.';
  const prev=path.at(-1);
  if(prev===n)return '';
  if(Math.abs(x(n)-x(prev))+Math.abs(y(n)-y(prev))!==1)return 'Move one square at a time, without diagonals.';
  if(land(l,n))return 'Land ahead. Follow the blue water.';
  const next=l.marks.find(m=>!path.includes(m));
  if(l.marks.includes(n)&&!path.includes(n)&&n!==next)return 'Pass the buoys in order.';
  return '';
}
export function course(l){
  const route=[l.marks[0]];
  for(const dest of l.marks.slice(1)){
    const from=route.at(-1),dir=Math.sign(dest-from)*(x(dest)===x(from)?5:1);
    for(let n=from+dir;n!==dest+dir;n+=dir)route.push(n);
  }
  return route;
}
let texture,lookup;
function earth(){
  if(texture)return;
  const m=document.createElement('canvas');m.width=1440;m.height=720;
  const ctx=m.getContext('2d');
  ctx.fillStyle='#1675ac';ctx.fillRect(0,0,1440,720);
  ctx.beginPath();
  for(const ring of rings){
    ring.forEach(([lon,lat],i)=>ctx[i?'lineTo':'moveTo'](720+lon*4,360-lat*4));ctx.closePath();
  }
  ctx.strokeStyle='#68d7dd';ctx.lineWidth=7;ctx.stroke();
  ctx.strokeStyle='#fff0a2';ctx.lineWidth=3;ctx.stroke();
  ctx.fillStyle='#77b86c';ctx.fill('evenodd');
  ctx.fillStyle='#ffffff24';
  for(let i=0;i<1440;i+=120)ctx.fillRect(i,0,2,720);
  for(let i=0;i<720;i+=120)ctx.fillRect(0,i,1440,2);
  texture=m;
  // Inverse orthographic projection. Turning the globe only shifts the
  // longitude sampled on each scanline, so the geometry is cached.
  const points=[];
  for(let j=0;j<360;j++)for(let i=0;i<360;i++){
    const u=(i-179.5)/180,v=(j-179.5)/180,z=1-u*u-v*v;
    if(z<=0)continue;
    const row=Math.floor(360+Math.asin(v)*720/Math.PI);
    points.push(360*j+i,row*1440,Math.round(Math.atan2(u,Math.sqrt(z))*720/Math.PI)+720);
  }
  lookup={points:new Int32Array(points),pixels:new Uint32Array(ctx.getImageData(0,0,1440,720).data.buffer)};
}
function globe(el,lon,l,outline){
  const ctx=el.getContext('2d'),im=ctx.createImageData(360,360),pixels=new Uint32Array(im.data.buffer);
  const {points,pixels:map}=lookup,shift=Math.round(4*lon);
  for(let i=0;i<points.length;i+=3){
    pixels[points[i]]=map[points[i+1]+(points[i+2]+shift+1440)%1440];
  }
  ctx.putImageData(im,0,0);
  const g=ctx.createRadialGradient(129,118,48,180,180,182);
  g.addColorStop(0,'#fff6b629');g.addColorStop(.76,'#07274b19');g.addColorStop(1,'#041633a1');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(180,180,180,0,Math.PI*2);ctx.fill();
  if(!outline){
    ctx.strokeStyle='#ffeb96';ctx.lineWidth=3;ctx.setLineDash([7,8]);
    ctx.beginPath();ctx.moveTo(180,1);ctx.lineTo(180,358);ctx.stroke();
    ctx.setLineDash([]);
  }
  // Project the same coastal region as the local chart. Hide it on the far side.
  const a=(l.lon-lon)*Math.PI/180,b=l.lat*Math.PI/180;
  if(Math.cos(a)<=0)return;
  const u=180+179*Math.cos(b)*Math.sin(a),v=180-179*Math.sin(b);
  ctx.beginPath();ctx.arc(u,v,outline?15:10,0,2*Math.PI);
  ctx.fillStyle='#c83621';ctx.fill();
  ctx.strokeStyle='#ffffcf';ctx.lineWidth=5;ctx.stroke();
}
const ship='<svg viewBox="0 0 76 66" aria-hidden="true"><path d="M7 45H70L58 61H21Z" fill="#ae3e31" stroke="#592b32" stroke-width="4"/><path d="M37 44V4" stroke="#572d21" stroke-width="4"/><path d="M33 9L10 39H33Z" fill="#ffcc4d"/><path d="M41 6Q59 19 62 39H41Z" fill="#fff6d5"/><path d="M41 3H62L53 12H41Z" fill="#cc273d"/></svg>';
function create({host,l,api,$,all,controls,active,animate,pause,finish}){
  earth();
  let pos=l.start,angle=stops[pos][1],frame,launched=false,path=[l.marks[0]];
  const target=stops[l.stop][1];
  host.innerHTML='<div class="fk-world cc-world"><div class="geo-task">'+l.continent+' · '+l.ocean+' Ocean</div>'+
    '<div class="cc-orbit"><div class="cc-beam"></div><canvas width="360" height="360" class="cc-globe" role="img" aria-label="Turn the globe"></canvas>'+
    '<div class="cc-mini"><canvas width="360" height="360" aria-hidden="true"></canvas>Match</div></div>'+
    '<div class="cc-turn"><button data-fk="west">← West</button><output></output><button data-fk="east">East →</button></div></div>'+
    controls('Launch','<button data-fk="undo" hidden>Back one</button>');
  const big=$('.cc-globe'),world=$('.cc-world');
  globe($('.cc-mini canvas'),target,l,true);globe(big,angle,l);
  function label(){
    $('output').textContent=stops[pos][0];
    big.setAttribute('aria-label','Globe facing '+stops[pos][0]);
  }
  label();
  function spin(to){
    cancelAnimationFrame(frame);
    const from=angle,delta=((to-from+540)%360+360)%360-180,start=performance.now();
    function step(t){
      const q=api.reduced?1:Math.min(1,(t-start)/480);
      angle=from+delta*(1-(1-q)**3);
      globe(big,angle,l);
      if(q<1)frame=requestAnimationFrame(step);
    }
    step(start);
  }
  function set(n){
    pos=(n+5)%5;label();spin(stops[pos][1]);api.sound.tick();
  }
  let drag;
  big.onpointerdown=e=>{
    if(!active()||e.button||!e.isPrimary)return;
    cancelAnimationFrame(frame);big.setPointerCapture(e.pointerId);drag={x:e.clientX,angle};
  };
  big.onpointermove=e=>{
    if(!active()||!drag||!big.hasPointerCapture(e.pointerId))return;
    angle=drag.angle+(drag.x-e.clientX)*180/big.clientWidth;globe(big,angle,l);
  };
  big.onlostpointercapture=()=>{
    if(!drag||launched)return;drag=null;
    const d=stops.map(s=>Math.abs(((s[1]-angle)%360+540)%360-180));set(d.indexOf(Math.min(...d)));
  };
  const next=()=>l.marks.find(m=>!path.includes(m));
  function sync(){
    const n=path.at(-1),m=next(),boat=$('.cc-boat');
    boat.style.left=(x(n)*20+10)+'%';boat.style.top=(y(n)*20+10)+'%';
    all('[data-fk=sea]').forEach((b,i)=>{
      b.classList.toggle('cc-lit',path.includes(i));b.classList.toggle('cc-next',m===i);
      b.classList.remove('geo-miss');
      b.setAttribute('aria-current',i===n?'step':'false');
    });
    $('.cc-track').setAttribute('points',path.map(p=>(x(p)*20+10)+','+(y(p)*20+10)).join(' '));
    const msg=m==null?'In the '+l.ocean+' Ocean · Dock now':cell(n)+' → '+cell(m)+' · '+(l.marks.indexOf(m)===l.marks.length-1?l.ocean+' Ocean':'Buoy '+l.marks.indexOf(m));
    $('.cc-nextmark').textContent=msg;
    $('[data-fk=undo]').disabled=path.length===1;
  }
  const steer='Follow the numbered buoys, one square at a time. Drag from the boat, tap water or use the arrow keys.';
  let warning=false;
  function move(n){
    if(!active()||n===path.at(-1)||next()==null)return;
    const why=sail(l,path,n);
    if(why){warning=true;all('[data-fk=sea]')[n].classList.add('geo-miss');api.say(why);api.sound.nope();return}
    path.push(n);api.touch();api.sound.tick();sync();
    if(n===l.marks.at(-1))api.say('Say the ocean’s name, then dock your ship.');
    else if(warning)api.say(steer);
    warning=false;
  }
  function launch(){
    launched=true;cancelAnimationFrame(frame);
    $('.geo-task').textContent=l.name+' · '+l.ocean+' Ocean';
    $('.cc-orbit').remove();$('.cc-turn').remove();
    world.insertAdjacentHTML('beforeend','<div class="cc-chart"><canvas width="600" height="600" aria-hidden="true"></canvas>'+
      '<svg viewBox="0 0 100 100" aria-hidden="true"><polyline class="cc-track"/></svg>'+
      Array.from({length:25},(_,n)=>{
        const i=l.marks.indexOf(n),marker=i===0?'Port':i===l.marks.length-1?'Dock':i>0?'Buoy '+i:'';
        return '<button data-fk="sea" data-n="'+n+'" aria-label="'+cell(n)+' '+(marker||(land(l,n)?'Land':'Water'))+'">'+
          (marker?'<b>'+(i>0&&i<l.marks.length-1?i:marker)+'</b>':cell(n))+'</button>';
      }).join('')+'<div class="cc-boat">'+ship+'</div></div><div class="cc-nextmark" role="status"></div>');
    const ctx=$('.cc-chart canvas').getContext('2d');
    ctx.drawImage(texture,720+4*(l.lon-2.5*l.scale),360-4*(l.lat+2.5*l.scale),20*l.scale,20*l.scale,0,0,600,600);
    $('[data-fk=check]').textContent='Dock';$('[data-fk=undo]').hidden=false;
    const grid=$('.cc-chart');
    grid.onpointerdown=e=>{
      if(!active()||!e.isPrimary||e.button)return;
      const button=e.target.closest('[data-n]');
      if(!button||+button.dataset.n!==path.at(-1))return;
      grid.setPointerCapture(e.pointerId);
    };
    grid.onpointermove=e=>{
      if(!grid.hasPointerCapture(e.pointerId))return;
      const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-n]');
      if(b&&grid.contains(b))move(+b.dataset.n);
    };
    api.say(steer);
    sync();all('[data-fk=sea]')[path[0]].focus({preventScroll:true});
  }
  return {
    check(){
      if(!launched){
        if(pos!==l.stop){api.miss('That is '+stops[pos][0]+'. Find '+l.continent+'.','Try the other side of the globe.');return}
        api.sound.place();launch();return;
      }
      if(next()!=null){warning=true;api.miss('The next marker is '+cell(next())+'.','Move one square toward it.');return}
      animate($('.cc-boat'),[{rotate:'-12deg'},{rotate:'15deg'},{rotate:'0deg'}],580);
      pause(660,()=>finish(l.name+' · You sailed into the '+l.ocean+' Ocean.'));
    },
    action(n,b){
      if(n==='east'||n==='west')set(pos+(n==='east'?1:-1));
      if(n==='sea')move(+b.dataset.n);
      if(n==='undo'&&path.length>1){path.pop();sync();warning=false;api.say(steer);api.sound.tick()}
    },
    key(e){
      const k=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].indexOf(e.key);
      if(k<0)return false;
      if(!launched){if(k<2)set(pos+(k?1:-1));return k<2}
      const n=path.at(-1)+[-1,1,-5,5][k];
      if(n>=0&&n<25&&(k>1||y(n)===y(path.at(-1)))){move(n);all('[data-fk=sea]')[path.at(-1)].focus({preventScroll:true})}
      return true;
    },
    hint(show){
      if(!launched){if(show)set(l.stop);api.say('Look for '+l.continent+' under the beam.');return}
      if(show){path=course(l);sync()}
      api.say(next()==null?'Dock now.':'Visit '+cell(next())+'. Follow the gold buoys in order.');
    },
    demo(auto){
      if(!launched)animate(big,[{rotate:'-12deg'},{rotate:'12deg'},{rotate:'0deg'}],980);
      else if(next()!=null)animate($('.cc-next'),[{scale:1},{scale:1.18},{scale:1}],650);
      if(!auto)api.say(launched?'Move one square horizontally or vertically. Use Back one to retrace the wake.':'Drag the globe or use the arrows to match the coast.');
    },
    destroy(){cancelAnimationFrame(frame)}
  };
}
export function launchQuest(container,quest,callbacks){
  return mini(container,quest,callbacks,{round,unit:'Voyage',goal:'Five coastlines, three oceans. Follow the beam.',
    place:'Beacon Bay',skill:'Continents and oceans',blurb:'Turn the globe, then steer from port to open water.',
    rules:['Drag the globe or turn it with West and East. Match the little globe and launch.',
      'Sail by tapping or dragging through neighboring water squares. Visit each buoy in order before you dock.'],
    ending:'All five coasts are in your logbook.',create});
}
