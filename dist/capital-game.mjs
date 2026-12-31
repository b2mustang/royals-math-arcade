import {mini} from './field-kit.mjs';
import {borders,cities} from './air-atlas.mjs';

// Each camera is centered on a longitude and latitude, with a width in degrees.
// Individual city dots use the Natural Earth populated places data.
const legs=[
  ['ECU',[-78,-5,25],[-79.15,-1.55,6.4],[-78.4,-1.55],'Follow the Pacific coast north of Peru.','Fly to the northernmost of these three cities.'],
  ['COL',[-74,4,22],[-75,7.2,15.5],[-76.8,7.2],'Look northeast of Ecuador, between two seas.','Look inland, east of Cali.'],
  ['BRA',[-61,-7,42],[-46,-19.5,17],[-48.5,-19.6],'Find the largest country in South America.','Look inland, north of the other two cities.'],
  ['ARG',[-55,-25,38],[-63.6,-33,18],[-64,-35.75],'Fly south of Brazil, east of the Andes.','Find the eastern city on the Río de la Plata.'],
  ['CHL',[-65,-33,28],[-72,-33.4,14],[-71.05,-35.05],'Find the narrow strip west of Argentina.','Land between La Serena and Concepción.']
];
export function round(){
  let origin='Lima';
  return legs.map(([code,wide,near,entry,clue,tip],i)=>{
    const name=borders.find(b=>b[0]===code)[1];
    const stops=Object.keys(cities).filter(k=>cities[k][0]===code);
    const capital=stops.find(k=>cities[k][3]);
    const l={code,wide,near,entry,clue,tip,stops,capital,name,origin,cue:'step'+i,
      intro:'From '+origin+' to '+name+'. '+clue};
    origin=capital;return l;
  });
}
export const point=name=>cities[name].slice(1,3);
export function project([lon,lat,w],[a,b]){
  return [300+(a-lon)*600/w,225+(lat-b)*600/w];
}
export function locate([lon,lat,w],[x,y]){
  return [lon+(x-300)*w/600,lat-(y-225)*w/600];
}
function contains(ring,[a,b]){
  let hit=false;
  for(let i=1;i<ring.length;i++){
    const [x,y]=ring[i-1],[u,v]=ring[i];
    if((y>b)!==(v>b)&&a<(u-x)*(b-y)/(v-y)+x)hit=!hit;
  }
  return hit;
}
export function country(pt){
  return borders.find(([,name,rings])=>rings.some(r=>contains(r,pt)))?.[1]||'Open water';
}
export function airfield(l,p){
  const spots=l.stops.map(name=>{
    const [x,y]=project(l.near,point(name));
    return [name,Math.hypot(x-p[0],y-p[1])];
  }).sort((a,b)=>a[1]-b[1]);
  return spots[0][1]<=43?spots[0][0]:null;
}
const colors=['#94c593','#f0bc77','#96d6c3','#e5aa98','#ffd987','#aace84','#dfac76','#9cc88f',
  '#f7cc8b','#91ceae','#f2c782','#e6b178','#f6b178','#afd286','#f0a899','#c0dfb5'];
const geography=borders.map(([code,,rings],i)=>'<path data-land="'+code+'" fill="'+colors[i]+'" d="'+
  rings.map(r=>'M'+r.map(([a,b])=>a+','+(-b)).join('L')+'Z').join('')+'"/>').join('');
const plane='<svg viewBox="0 0 80 80" aria-hidden="true"><g stroke="#632435" stroke-width="3" stroke-linejoin="round">'+
  '<path fill="#ffcf56" d="M33 27L6 40V49L34 45L35 60L22 69V74L40 71L58 74V69L45 60L46 45L74 49V40L47 27Z"/>'+
  '<path fill="#e44636" d="M40 7C25 10 34 60 40 69C46 60 55 10 40 7Z"/><path d="M24 9H56" stroke-width="5" stroke-linecap="round"/>'+
  '<path fill="#87e5ff" d="M34 25Q40 19 46 25L44 33H36Z"/></g></svg>';
const bag='<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M16 18Q12 1 24 3T32 18" fill="none" stroke="#603020" stroke-width="5"/><rect x="3" y="12" rx="5" width="42" height="31" fill="#ffbc52" stroke="#703117" stroke-width="3"/><path d="M4 15L24 30L44 15" fill="#fff5ca" stroke="#703117" stroke-width="2"/><circle cx="24" cy="29" r="6" fill="#b71736"/></svg>';
export function arc([x,y],[u,v]){
  const lift=Math.min(88,Math.hypot(u-x,v-y)*.3,y*.8,v*.8);
  return Array.from({length:29},(_,i)=>{
    const q=i/28;return [x+(u-x)*q,y+(v-y)*q-4*lift*q*(1-q)];
  });
}
function create({host,l,api,$,controls,active,animate,pause,finish}){
  let city=false,missed=false,view=l.wide,at=project(view,point(l.origin)),aim=at;
  host.innerHTML='<div class="fk-world ce-world"><div class="air-order"><span class="air-stamp">'+bag+'</span><div><strong>'+l.origin+' → '+l.name+'</strong><div class="ce-task">'+l.clue+'</div></div></div>'+
    '<div class="ce-map" role="group" tabindex="0" aria-label="Flight chart. Tap or use the arrow keys to aim.">'+
    '<svg viewBox="0 0 600 450" class="ce-paper" aria-hidden="true"><g class="ce-lands">'+geography+'</g>'+
    '<path class="ce-grid" d="M0 75H600M0 150H600M0 225H600M0 300H600M0 375H600M75 0V450M150 0V450M225 0V450M300 0V450M375 0V450M450 0V450M525 0V450"/>'+
    '<polyline class="ce-trail"/><polyline class="ce-plan"/></svg><div class="ce-ports"></div>'+
    '<span class="air-north">N</span><div class="ce-pilot">'+plane+'</div><div class="ce-aim"></div>'+
    '<button data-fk="recover" hidden aria-label="Retrieve mailbag">'+bag+'</button></div>'+
    '<output class="air-reading"></output></div>'+controls('Fly across');
  const board=$('.ce-map'),pilot=$('.ce-pilot'),aimEl=$('.ce-aim'),mail=$('[data-fk=recover]'),check=$('[data-fk=check]');
  const pointer=(el,[x,y])=>{el.style.left=x/6+'%';el.style.top=y/4.5+'%'};
  function camera(){
    const scale=600/view[2];
    $('.ce-lands').setAttribute('transform','translate(300 225) scale('+scale+') translate('+(-view[0])+' '+view[1]+')');
  }
  const picked=()=>city?airfield(l,aim):country(locate(view,aim));
  const line=(sel,a,b)=>$(sel).setAttribute('points',arc(a,b).map(v=>v.join(',')).join(' '));
  function sync(){
    pointer(pilot,at);pointer(aimEl,aim);
    aimEl.hidden=missed;mail.hidden=!missed;
    const value=picked();
    $('output').textContent=missed?'Mail dropped · Pick up the bag':(city?'Landing · ':'Heading · ')+(value||'Move closer to a city');
    board.querySelector('.ce-selected')?.classList.remove('ce-selected');
    if(!city){
      const code=borders.find(b=>b[1]===value)?.[0];
      if(code)$('[data-land="'+code+'"]').classList.add('ce-selected');
    }
    line('.ce-plan',at,missed?at:aim);
    check.textContent=missed?'Retrieve bag':city?'Land':'Fly across';
  }
  camera();sync();
  function steer(p){
    if(missed||!active())return;
    aim=[Math.max(4,Math.min(596,p[0])),Math.max(4,Math.min(446,p[1]))];
    api.touch();sync();
  }
  function aimAt(e){
    const r=$('.ce-paper').getBoundingClientRect();
    const label=document.elementFromPoint(e.clientX,e.clientY)?.closest('.ce-port');
    if(label&&board.contains(label))steer(project(view,point(label.textContent)));
    else steer([(e.clientX-r.left)*600/r.width,(e.clientY-r.top)*450/r.height]);
  }
  board.onpointerdown=e=>{
    if(!active()||missed||e.button||!e.isPrimary)return;
    board.setPointerCapture(e.pointerId);board.focus({preventScroll:true});aimAt(e);
  };
  board.onpointermove=e=>{if(board.hasPointerCapture(e.pointerId))aimAt(e)};
  function zoom(){
    city=true;view=l.near;api.fresh();
    const land=$('.ce-lands'),scale=l.near[2]/l.wide[2];
    const [u,v]=project(l.wide,l.near);
    camera();
    // Start the close chart exactly where it lay on the overview.
    const paper=$('.ce-paper');
    animate(paper,[{transform:'translate('+(u-300)/6+'%,'+(v-225)/4.5+'%) scale('+scale+')'},
      {transform:'none'}],560);
    land.querySelector('.ce-selected')?.classList.remove('ce-selected');
    $('[data-land="'+l.code+'"]').classList.add('ce-focus');
    at=project(view,l.entry);aim=at;
    $('.ce-trail').removeAttribute('points');
    $('.ce-task').textContent='Land in the capital of '+l.name+'.';
    for(const k of l.stops){
      const pos=project(view,point(k)),el=document.createElement('span');
      el.className='ce-port';el.textContent=k;
      if(['Guayaquil','Bogotá','Rio de Janeiro','Santiago','Córdoba'].includes(k))el.classList.add('ce-above');
      $('.ce-ports').append(el);pointer(el,pos);
    }
    for(const el of [pilot,aimEl,$('.ce-ports')])animate(el,[{opacity:0},{opacity:1}],230,{delay:460,fill:'backwards'});
    sync();api.say('Steer the ring to the capital of '+l.name+'. Then land.');
    pause(700,()=>board.focus({preventScroll:true}));
  }
  function recover(){
    if(!missed)return;
    animate(mail,[{translate:'-50% -50%'},{translate:'-50% -130%',scale:.4,opacity:0}],340);
    api.sound.place();
    pause(350,()=>{
      missed=false;sync();api.say('Mail safe. Adjust your route and fly again.');
      board.focus({preventScroll:true});
    });
  }
  function fly(){
    if(missed){recover();return}
    const port=picked();
    if(city&&!port){api.say('Center the ring on an airfield dot before you land.');return}
    if(!city&&port==='Open water'){api.say('No runway here. Steer the ring over land.');return}
    if(!city&&port===country(point(l.origin))&&Math.hypot(aim[0]-at[0],aim[1]-at[1])<4){
      api.say('Aim across the border before flying.');return;
    }
    const ok=port===(city?l.capital:l.name);
    const end=city?project(view,point(port)):aim;
    const way=arc(at,end);
    line('.ce-trail',at,end);$('.ce-plan').removeAttribute('points');
    animate($('.ce-trail'),[{strokeDasharray:'0 1000'},{strokeDasharray:'1000 0'}],900);
    const angle=Math.atan2(end[0]-at[0],at[1]-end[1])*180/Math.PI;
    animate(pilot,way.map(([x,y],i)=>({left:x/6+'%',top:y/4.5+'%',rotate:angle+'deg',scale:1+.46*Math.sin(i*Math.PI/28)})),900);
    api.sound.place();
    pause(910,()=>{
      at=aim=end;sync();
      if(!ok){
        missed=true;pointer(mail,at);sync();
        animate(mail,[{scale:0},{scale:1.25},{scale:1}],380);
        api.miss('Mail dropped in '+port+'. Retrieve the bag. '+(city?l.tip:l.clue),
          city?'The capital is '+l.capital+'.':'Aim at '+l.name+'.');
        mail.focus({preventScroll:true});return;
      }
      if(!city){
        // Continue from the player's chosen crossing to the regional approach.
        const approach=project(view,l.entry);
        const distance=Math.hypot(approach[0]-end[0],approach[1]-end[1]);
        if(distance<15){zoom();return}
        const ms=Math.min(660,200+distance*1.3);
        animate(pilot,arc(end,approach).map(([x,y])=>({left:x/6+'%',top:y/4.5+'%'})),ms);
        pause(ms,zoom);return;
      }
      pointer(mail,at);mail.hidden=false;mail.disabled=true;
      animate(mail,[{translate:'-50% -140%',scale:.6},{translate:'-50% -50%',scale:1}],460);
      pause(500,()=>finish('Delivered to '+l.capital+', capital of '+l.name+'!'));
    });
  }
  return {
    guide:'<span>Arrows · Steer</span><span>Enter · Fly or retrieve</span>',
    check:fly,
    action(n){if(n==='recover')recover()},
    key(e){
      if(e.key==='Enter'&&e.target===board){fly();return true}
      const i=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].indexOf(e.key);
      if(i<0||missed)return false;
      const d=e.shiftKey?5:20;
      steer([aim[0]+[-d,d,0,0][i],aim[1]+[0,0,-d,d][i]]);return true;
    },
    hint(show){
      if(missed){api.say('First collect the mailbag at the last landing.');return}
      if(show)steer(project(view,city?point(l.capital):l.entry));
      api.say(city?l.tip+' Look for '+l.capital+'.':l.clue);
    },
    demo(auto){
      const dest=missed?mail:aimEl;
      animate(dest,missed?[{scale:1},{scale:1.5},{scale:1}]:
        [{translate:'-50% -50%'},{translate:'65% -160%'},{translate:'-50% -50%'}],1050);
      if(!auto)api.say(missed?'Tap the bag to recover it.':'Drag the ring or use the arrows. Follow the dotted flight path.');
    }
  };
}
export function launchQuest(container,quest,callbacks){
  return mini(container,quest,callbacks,{round,unit:'Route',goal:'Carry five mailbags across South America.',
    place:'Post Tower',skill:'Countries and capitals',blurb:'Fly from Lima across the continent, one border at a time.',
    rules:['Drag the ring or use the arrows to aim at the country. Fly across to open the city chart.',
      'Aim at the dot for the capital and land. Pick up any dropped mail before flying again.'],
    ending:'All five capitals have their mail.',create});
}
