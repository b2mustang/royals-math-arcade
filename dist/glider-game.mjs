import {mini} from './field-kit.mjs';

const tick=i=>10+i*20;
const stops=[0,1,2,3,4];
const clamp=n=>Math.max(0,Math.min(4,n));
export function bearing(i,axis){
  if(i===2)return '0°';
  return Math.abs(2-i)*10+'°'+(axis==='x'?(i<2?'W':'E'):(i<2?'N':'S'));
}
export function label(l,axis,n){
  if(l.geo)return bearing(n,axis);
  return axis==='x'&&l.k<2?'ABCDE'[n]:String(n+1);
}
function axisName(l,axis){
  return axis==='x'?(l.geo?'Longitude':'Column'):(l.geo?'Latitude':'Row');
}
export function readout(l,[x,y]){
  const a=axisName(l,'x')+' '+label(l,'x',x);
  const b=axisName(l,'y')+' '+label(l,'y',y);
  return l.geo?b+' · '+a:a+' · '+b;
}
export function round(_,rng){
  const side=()=>rng.int(0,1)?1:3;
  // The second landing is read from a windsock, the third from a reversed pair.
  const pairs=[[3,1],[rng.int(0,1),rng.int(3,4)],[rng.int(3,4),rng.int(0,1)],[side(),2],[rng.int(0,1)?0:4,side()]];
  return pairs.map((goal,k)=>{
    const l={goal,k,geo:k>=3,cue:'step'+k,
      name:['Takeoff','Windsock reef','Crossed controls','Equator crossing','Meridian run'][k],
      start:[[0,4],[3,1],[goal[1],goal[0]],[2,0],[4-goal[0],4-goal[1]]][k]};
    l.intro=['Match the pad with both rails.','Read the striped windsock’s column and row.',
      'The rails are reversed. Compare the two paths.','The equator is 0° latitude. Find the right longitude.',
      'Start at 0°, where the equator meets the prime meridian.'][k];
    l.ticket=k===1?'Land by the windsock':readout(l,goal);
    return l;
  });
}
export function correction(l,[x,y]){
  const [u,v]=l.goal;
  if(x===u&&y===v)return '';
  if(l.k===2&&x===v&&y===u)return 'Those numbers are reversed. Swap the rails.';
  const clue=(axis,d,plus,minus)=>axisName(l,axis)+' needs '+Math.abs(d)+' step'+(Math.abs(d)===1?'':'s')+' '+(d>0?plus:minus)+'.';
  if(x===u)return axisName(l,'x')+' is right. '+clue('y',v-y,'south','north');
  if(y===v)return axisName(l,'y')+' is right. '+clue('x',u-x,'east','west');
  return 'Check both rails. '+clue('x',u-x,'east','west');
}
export function track([x,y]){
  const u=tick(x),v=tick(y),bend=u<50?12:-12;
  return Array.from({length:41},(_,i)=>{
    const q=i/40,s=Math.sin(Math.PI*q);
    return [50+(u-50)*q+bend*s,99+(v-99)*q-10*s];
  });
}
const wing='<svg viewBox="0 0 100 76" aria-hidden="true"><path fill="#ffba34" stroke="#592c27" stroke-width="3" d="M3 53L50 4L97 53L64 48L50 61L36 48Z"/>'+
  '<path fill="#13807d" d="M8 50L47 10L26 47ZM92 50L53 10L74 47Z"/><path d="M50 9L39 47L50 58L61 47Z" fill="#fff6ba"/>'+
  '<path d="M23 48L49 67L77 48" stroke="#53312a" stroke-width="3" fill="none"/><ellipse cx="50" cy="59" rx="9" ry="14" fill="#b94629" stroke="#502c28" stroke-width="3"/><circle cx="50" cy="53" r="7" fill="#77e9ef"/></svg>';
const sock='<svg viewBox="0 0 50 60" aria-hidden="true"><path stroke="#462735" stroke-width="4" d="M9 58V5"/><path d="M10 5L47 14V24L10 26Z" fill="#fff4d2" stroke="#87203b" stroke-width="2"/><path d="M11 6L19 8V25H11ZM26 10L34 11V24H26ZM41 13L47 14V24H41Z" fill="#d6313f"/></svg>';
const pos=([x,y])=>({left:x+'%',top:y+'%'});
const position=(el,p)=>Object.assign(el.style,pos(p));
const coords=p=>p.map(tick);
function create({host,l,api,$,all,controls,active,animate,pause,finish}){
  let p=l.start.slice(),drag=null,last=null;
  const dials=axis=>'<div class="gg-'+axis+'">'+stops.map(i=>
    '<button data-fk="'+axis+'" data-stop="'+i+'" aria-label="'+axisName(l,axis)+' '+label(l,axis,i)+'">'+label(l,axis,i)+'</button>').join('')+'</div>';
  host.innerHTML='<div class="fk-world gg-world"><div class="air-order"><div><strong>'+l.ticket+'</strong><div>'+l.intro+'</div></div></div>'+
    '<div class="gg-map"><span class="gg-compass">N ↑</span>'+dials('x')+dials('y')+
    '<div class="gg-sky"><svg class="gg-lines" viewBox="0 0 100 100" aria-hidden="true">'+
    '<path class="gg-net" d="'+stops.map(n=>'M'+tick(n)+' 0V100M0 '+tick(n)+'H100').join('')+'"/>'+
    (l.geo?'<path d="M50 0V100M0 50H100" stroke="#fff7c7" stroke-width=".7"/>':'')+
    '<polyline class="gg-old"/><polyline class="gg-course"/></svg>'+
    '<div class="gg-pad">'+sock+'</div><div class="gg-col"></div><div class="gg-row"></div>'+
    '<div class="gg-pin"></div><div class="gg-shadow">'+wing+'</div><div class="gg-craft">'+wing+'</div></div></div>'+
    '<output class="air-reading"></output></div>'+controls('Launch',l.k===2?'<button data-fk="swap">Swap rails</button>':'');
  const sky=$('.gg-sky'),board=$('.gg-map'),pad=$('.gg-pad'),craft=$('.gg-craft'),shadow=$('.gg-shadow');
  const plot=(s,a)=>$(s).setAttribute('points',a?track(a).map(pt=>pt.join(',')).join(' '):'');
  position(pad,coords(l.goal));pad.hidden=l.k>=2;
  position(craft,[50,98]);
  pad.setAttribute('role','img');
  pad.setAttribute('aria-label','Landing pad and windsock at '+readout(l,l.goal));
  function sync(){
    $('.gg-col').style.left=tick(p[0])+'%';$('.gg-row').style.top=tick(p[1])+'%';
    position(shadow,coords(p));
    all('[data-stop]').forEach(b=>b.setAttribute('aria-pressed',String(p[b.dataset.fk==='x'?0:1]===+b.dataset.stop)));
    $('output').textContent=readout(l,p);
    plot('.gg-course',p);plot('.gg-old',last);
    $('.gg-pin').hidden=!last;
    if(last)position($('.gg-pin'),coords(last));
  }
  sync();
  function stopDemo(){
    for(const e of [$('.gg-col'),$('.gg-row'),shadow])e.getAnimations().forEach(a=>a.cancel());
  }
  function move(axis,n){
    stopDemo();
    const i=axis==='x'?0:1;
    if(!active()||p[i]===clamp(n))return;
    p[i]=clamp(n);api.touch();api.sound.tick();sync();
    api.say(l.ticket);
  }
  function slide(e){
    const r=sky.getBoundingClientRect();
    const ratio=drag==='x'?(e.clientX-r.left)/r.width:(e.clientY-r.top)/r.height;
    move(drag,Math.floor(5*ratio));
  }
  board.onpointerdown=e=>{
    if(!active()||!e.isPrimary||e.button)return;
    const b=e.target.closest('[data-stop]');
    if(b)drag=b.dataset.fk;
    else{
      const r=sky.getBoundingClientRect();
      const dx=Math.abs(100*(e.clientX-r.left)/r.width-tick(p[0]));
      const dy=Math.abs(100*(e.clientY-r.top)/r.height-tick(p[1]));
      if(Math.min(dx,dy)>9)return;
      drag=dx<dy?'x':'y';
    }
    board.setPointerCapture(e.pointerId);slide(e);
  };
  board.onpointermove=e=>{if(drag&&board.hasPointerCapture(e.pointerId))slide(e)};
  board.onlostpointercapture=board.onpointercancel=()=>{drag=null};
  return {
    guide:'<span>← → '+axisName(l,'x')+'</span><span>↑ ↓ '+axisName(l,'y')+'</span><span>Space · Use button</span>',
    action(n,b){
      stopDemo();
      if(n==='swap'){
        last=p.slice();p.reverse();sync();api.sound.place();
        api.say('The dashed trail shows the previous route.');return;
      }
      if(n==='x'||n==='y')move(n,+b.dataset.stop);
    },
    key(e){
      const k=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].indexOf(e.key);
      if(k<0)return false;
      const axis=k<2?'x':'y',i=k<2?0:1;
      move(axis,p[i]+(k%2?1:-1));
      $('[data-fk="'+axis+'"][data-stop="'+p[i]+'"]').focus({preventScroll:true});
      return true;
    },
    check(){
      stopDemo();
      const path=track(p),why=correction(l,p);
      api.sound.place();
      animate(shadow,path.map(pos),1150);
      animate(craft,path.map(([x,y],i)=>{
        const bank=Math.sin(i*Math.PI/40);
        return {...pos([x,y-bank*9]),rotate:(p[0]-2)*bank*19+'deg',scale:1.2-.56*i/40};
      }),1150,{fill:'forwards'});
      pause(1150,()=>{
        pad.hidden=false;
        position(craft,coords(p));
        if(why){
          last=p.slice();sync();api.miss(why,'Aim for '+readout(l,l.goal)+'.');
          animate(craft,[{opacity:1},{opacity:0,scale:.25}],340,{fill:'forwards'});
          pause(350,()=>{
            craft.getAnimations().forEach(a=>a.cancel());
            position(craft,[50,98]);
            animate(craft,[{opacity:0},{opacity:1}],250);
          });
          return;
        }
        animate(pad,[{scale:.7},{scale:1.38},{scale:1}],500);
        pause(520,()=>finish('Touchdown! '+readout(l,p)+'.'));
      });
    },
    hint(show){
      stopDemo();
      pad.hidden=false;
      if(show){last=p.slice();p=l.goal.slice();sync()}
      api.say('Follow the two rails to '+readout(l,l.goal)+'.');
    },
    demo(auto){
      stopDemo();
      const dx=(l.goal[0]-p[0])*20,dy=(l.goal[1]-p[1])*20;
      for(const [el,f] of [[$('.gg-col'),{left:tick(p[0])+dx+'%'}],[$('.gg-row'),{top:tick(p[1])+dy+'%'}],[shadow,pos(coords(l.goal))]]){
        animate(el,[{},f,f,{}],1650);
      }
      if(!auto)api.say('Slide the gold rail across and the blue rail up or down. Watch the shadow.');
    }
  };
}
export function launchQuest(container,quest,callbacks){
  return mini(container,quest,callbacks,{round,unit:'Flight',goal:'Make five island landings.',
    place:'Windsock Reef',skill:'Coordinates and map grids',blurb:'Set the guide rails and steer a glider to the island airfields.',
    rules:['Drag the rails or use the edge buttons or arrow keys. The glider’s shadow marks the landing spot.',
      'Launch to test the flight. A cross marks a missed landing. Change either rail and launch again.'],
    ending:'All five landings are in your flight log.',create});
}
