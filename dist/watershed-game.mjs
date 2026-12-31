import {mini} from './field-kit.mjs';
import {cells,neighbors,ref,board,drawRoute,clearRun,run,navigation,trace} from './trail-tools.mjs';

const titles=['Spring thaw','The eastern fork','Move the divide','Hidden pool','Two ridges'];
const directions=[
  'Trace the stream from the leaf. Always follow the lowest neighbor.',
  'Compare the two drops below the spring. Trace the steeper way.',
  'Raise B3 to divert the river to the east shore. Trace the new course.',
  'Lower the blocked pass to drain the pool to the west shore.',
  'Raise the western bank and cut a pass to the east shore.'
];
export function round(){
  return titles.map((name,k)=>{
    const h=cells.map(()=>9);
    const west=k===3?[9,16,15,22,21,28]:[9,8,15,22,21,28];
    const east=k===1?[11,18,19,26,27,34]:[11,12,19,26,27,34];
    h[10]=8;
    for(const path of [west,east])path.forEach((n,i)=>h[n]=[6,5,4,3,2,0][i]);
    h[k===1?9:11]=7;
    const gates=k===2?[9]:k===3?[15]:k===4?[9,19]:[];
    const change={};
    for(const n of gates){change[n]=n===9?9:h[n];h[n]=n===9?6:8}
    return {k,name,h,change,gates,goal:[28,34,34,28,34][k],intro:directions[k],cue:'step'+k};
  });
}
export function water(h){
  const path=[3];
  for(;;){
    const pos=path.at(-1);
    const next=neighbors(pos).reduce((best,n)=>h[n]<h[best]?n:best,pos);
    if(next===pos)return path;
    path.push(next);
  }
}
export function survey(l,h,line){
  const path=water(h),end=path.at(-1);
  if(h[end]!==0)return {path,at:end,why:'The leaf stopped at '+ref(end)+'. Lower the pass beside it.'};
  if(end!==l.goal)return {path,at:10,why:'The lower bank leads to the wrong shore. Raise the west bank.'};
  const i=path.findIndex((n,j)=>n!==line[j]);
  if(i!==-1||line.length!==path.length){
    const at=i<0?end:path[i];
    return {path,at,why:'Compare the blue stream with your gold line at '+ref(at)+'. Trace all the way to 0.'};
  }
  return {path,ok:true};
}
const leaf='<svg viewBox="0 0 60 60"><path fill="#f95a22" stroke="#6c2714" stroke-width="3" d="M9 48Q0 23 26 14L52 6Q51 53 9 48Z"/><path d="M4 55L42 18M18 40L17 26M27 31L39 31" stroke="#ffea86" stroke-width="4"/></svg>';
function create(ctx){
  const {l,host,api,$,all,controls,animate,finish}=ctx;
  let h=l.h.slice(),line=[3];
  host.innerHTML='<div class="fk-world rr-world trail-world"><div class="trail-card">'+l.intro+'</div>'+board()+
    '<div class="rr-shores"><b>West shore</b><b>East shore</b></div><div class="trail-tools">'+
    l.gates.map(n=>'<button data-fk="ridge" data-n="'+n+'"></button>').join('')+
    '<button data-fk="undo">Back</button><button data-fk="reset">Reset</button></div><output class="trail-read"></output></div>'+controls('Release leaf');
  const tiles=all('[data-cell]');
  $('.trail-pawn').innerHTML=leaf;
  function draw(){
    clearRun(ctx,3);
    for(const n of cells){
      const tile=tiles[n],gate=l.gates.includes(n);
      tile.className='rr-h'+h[n]+(gate?' rr-bank':'');
      tile.innerHTML='<small>'+ref(n)+'</small><b>'+h[n]+'</b>'+(n===l.goal&&l.k>1?'<i>⚑</i>':'');
      tile.setAttribute('aria-label',ref(n)+' height '+h[n]+(gate?' adjustable':'')+(n===3?' spring':'')+(h[n]===0?' shore':''));
      tile.setAttribute('aria-pressed',String(line.includes(n)));
    }
    all('[data-n]').forEach(b=>{
      const n=+b.dataset.n,target=h[n]===l.h[n]?l.change[n]:l.h[n];
      b.textContent=(target>h[n]?'Raise ':'Lower ')+ref(n)+' → '+target;
    });
    drawRoute(ctx,line);
    $('output').textContent='From A4 · '+line.map(n=>h[n]).join(' → ');
    $('[data-fk=undo]').disabled=line.length<2;
  }
  function visit(n){
    if(!trace(line,n)){api.say('Continue beside '+ref(line.at(-1))+'. Use a shared side.');return}
    api.sound.tick();draw();
  }
  draw();
  return {
    key:navigation(ctx,visit),
    action(n,b){
      if(n==='cell')return visit(+b.dataset.cell);
      if(n==='ridge'){
        const i=+b.dataset.n;h[i]=h[i]===l.h[i]?l.change[i]:l.h[i];
        animate(tiles[i],[{translate:'0 0'},{translate:'0 -10px'},{translate:'0 0'}],440);
      }
      if(n==='undo'&&line.length>1)line.pop();
      if(n==='reset'){line=[3];h=l.h.slice()}
      api.sound.click();draw();api.say(l.intro);
    },
    check(){
      const s=survey(l,h,line);
      run(ctx,s.path,()=>{
        if(s.ok){finish('The leaf reached the '+(l.goal===28?'west':'east')+' shore.');return}
        tiles[s.at].classList.add('trail-error');
        api.miss(s.why,'Tap a point on your line to return there.');
      });
    },
    demo(auto){
      animate($('.trail-pawn'),[{top:'10%'},{top:'30%'},{top:'10%'}],1200);
      if(!auto)api.say('Drag or tap from A4 to B4. Keep tracing the lowest neighbor.');
    },
    hint(show){
      const model=Object.assign(l.h.slice(),l.change),path=water(model);
      if(show){line=path;h=model;draw()}
      api.say((l.gates.length?'Adjust '+l.gates.map(ref).join(' and ')+'. ':'')+'Trace '+path.map(ref).join(' → ')+'.');
    }
  };
}
export function launchQuest(c,q,cb){
  return mini(c,q,cb,{round,unit:'Stream',goal:'Find the road the water takes.',place:'Spring Ridge',
    skill:'Watersheds and elevation',blurb:'Guide an autumn leaf from a mountain spring to the coast.',
    rules:['Trace from the leaf to the lowest neighboring square. Move across shared sides. Zero is sea level.',
      'Release the leaf to test your gold line. Tap an earlier square to redraw. Move a ridge when a flag marks the goal.'],
    ending:'All five streams reached the sea.',create});
}
