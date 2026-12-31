import {launchAdventure} from './adventure.mjs';
import {field} from './field-kit.mjs';
import {actor,animateCast} from './adventure-cast.mjs';
import {cells,x,y,ref,neighbors,board,trace,drawRoute,clearRun,run,navigation} from './trail-tools.mjs';
const regions=[
  ['Andes','Relief and passes','Chile','Argentina','pass','Look for a low pass through the Andes. Climb one height band at a time.'],
  ['Amazon basin','Rain and bridges','Peru','Brazil','bridge','A high river washes out the ford. Use a bridge to cross the tributary.'],
  ['Nile valley','Borders and ferries','Egypt','Sudan','ferry','Follow the Nile north from Sudan into Egypt. Use a ferry to change banks.'],
  ['Alps','Roads and tunnels','Switzerland','Italy','tunnel','A tunnel runs under the ridge. Use Transport to find its entrance.']
];
const chapters=regions.map(([a,b,,,c,d])=>[a,b,d]).concat([['Second crew','Field guide','Revisit the regions with a new crew. Rain has changed some crossings.']]);
const badges=['Pass','Bridge','Ferry','Tunnel'];
const tasks=['Scout the route','Supply stop','Storm warning','Long way round','Survey relay'];
const key='kh-royals-beyond-atlas-notes-v1';
const cache={};
function note(l,line){
  cache[l.r]=line.map(ref).join(' → ');
  try{localStorage.setItem(key+'-'+l.r,cache[l.r])}catch{}
}
function saved(r){
  try{const s=localStorage.getItem(key+'-'+r);if(s&&/^[A-E1-7 →]{2,200}$/.test(s))return s}catch{}
  return cache[r]||'Check current conditions before setting off.';
}
export function round(c){
  return tasks.map((task,k)=>{
    const final=c===4,r=final?[0,1,2,3,1][k]:c;
    const vertical=r===3,span=vertical?7:5;
    const index=(along,cross)=>vertical?cross*7+along:along*7+cross;
    const cross=vertical?2:3,last=2*cross;
    const gate=(k*2+r+(final?1:0))%span;
    const alt=(gate+2)%span,storm=final||k>=2;
    const a=(gate+1+k%2)%span,z=(gate+span-1-k%2+span)%span;
    const start=r===2?28+k%3:index(a,0),end=r===2?6-(k%3):index(z,last);
    const ridge=cells.filter(n=>(vertical?y(n):x(n))===cross);
    const route=index(gate,cross),second=index(alt,cross);
    const checkpoints=[];
    if(k===1||k===4||final)checkpoints.push(index((gate+span-1)%span,1));
    if(k>=3||final)checkpoints.push(index((gate+1)%span,last-1));
    const closed=storm?second:null;
    const [region,,one,two,,tip]=regions[r];
    const need=final?'Notes':r===0?'Relief':r===1?'Rain':r===2?'Borders':'Transport';
    return {r,c,k,region,one,two,vertical,start,end,route,second,ridge,closed,storm,checkpoints,need,
      name:final?region+' · '+task:task,intro:tip,cue:'chapter'+c,chapterGuide:true};
  });
}
export function obstacle(l,n){
  if(n===l.closed)return 'Storm damage closed this crossing. Check Rain.';
  if(l.ridge.includes(n)&&n!==l.route&&n!==l.second)return [
    'Too steep. Find a gap at height 2.','The water is too deep. Look for a bridge.',
    'Cross the Nile by ferry.','Solid rock. Find a tunnel in Transport.'
  ][l.r];
  return '';
}
export function assess(l,line){
  if(line[0]!==l.start)return {at:l.start,why:'Begin at camp.'};
  for(let i=1;i<line.length;i++){
    const at=line[i],why=obstacle(l,at);
    if(why||!neighbors(line[i-1]).includes(at))return {at,why:why||'Use shared edges.',i};
  }
  const at=l.checkpoints.find(n=>!line.includes(n));
  if(at!=null)return {at,why:'Collect the field stamp at '+ref(at)+'.'};
  if(line.at(-1)!==l.end)return {at:l.end,why:'Reach the flag at '+ref(l.end)+'.'};
  return {ok:true};
}
// Iterative deepening keeps each example short without erasing an earlier stamp.
export function example(l){
  const line=[l.start],targets=[...l.checkpoints,l.end];
  function walk(i,left){
    const n=line.at(-1);
    if(n===targets[i])i++;
    if(i===targets.length)return true;
    let lower=0,prev=n;
    for(const t of targets.slice(i)){lower+=Math.abs(x(prev)-x(t))+Math.abs(y(prev)-y(t));prev=t}
    if(lower>left)return false;
    for(const q of neighbors(n)){
      if(line.includes(q)||obstacle(l,q)||targets.slice(i+1).includes(q))continue;
      line.push(q);
      if(walk(i,left-1))return true;
      line.pop();
    }
    return false;
  }
  for(let limit=4;limit<25;limit++)if(walk(0,limit))return line;
  throw Error('No route through '+l.name);
}
const layers=['Relief','Borders','Rain','Transport'];
const legend=[
 'Heights 1–4 · A jump from 1 to 4 is impassable.',
 'Blue is the tributary. The open bridge spans the water.',
 'Blue marks the Nile. Use Transport to locate ferries.',
 'A tunnel crosses underneath the high ridge.'
];
function symbol(l,n,layer){
  const gate=l.route===n||l.second===n,ridge=l.ridge.includes(n);
  if(layer==='Rain')return n===l.closed?['×','closed']:gate?['✓','open crossing']:ridge?['≋','barrier']:['·','dry'];
  if(layer==='Transport')return gate?[['⛰','╫','⛴','∩'][l.r],badges[l.r]]:ridge?['×','blocked']:['·','trail'];
  if(layer==='Borders'){
    const a=l.r===2||l.vertical?y(n)<2:x(n)<3;
    const country=a?l.one:l.two;
    return [country.slice(0,2),country];
  }
  if(l.r===1||l.r===2)return ridge?['≈','river']:['1','lowland'];
  const h=ridge?(l.r===0&&gate?2:4):1;
  return [String(h),'height '+h];
}
function create(ctx){
  const {host,l,api,$,all,animate,controls,finish}=ctx;
  const line=[l.start],choices=l.c===4?[...layers,'Notes']:layers;
  let layer='Relief',studied=l.need==='Relief';
  host.innerHTML='<div class="fk-world trail-world ba-world ba-'+l.r+'"><div class="trail-card">'+
    l.region+' · '+ref(l.start)+' → '+ref(l.end)+(l.checkpoints.length?' · ◆ '+l.checkpoints.map(ref).join(' + '):'')+
    '<div class="ba-order"></div></div><div class="trail-tools">'+choices.map(n=>'<button data-fk="layer">'+n+'</button>').join('')+
    '</div><div class="ba-info"></div>'+board()+'<output class="trail-read"></output></div>'+
    controls('Travel','<button data-fk="back">Back</button>');
  const tiles=all('[data-cell]');
  $('.trail-pawn').innerHTML=actor(l.c===4?'Fennel':'Leo','follow');
  animateCast(host,api.reduced);
  function draw(){
    clearRun(ctx,l.start);drawRoute(ctx,line);
    $('.ba-order').textContent=(studied?'Find a '+regions[l.r][4]+'.':'Read '+l.need+' first.')+(l.storm?' Storm · check Rain.':' Clear skies.');
    all('[data-fk=layer]').forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===layer)));
    $('.ba-info').textContent=layer==='Borders'?(l.vertical||l.r===2?'North · ':'West · ')+l.one+' / '+l.two+(l.vertical||l.r===2?' · South':' · East'):
      layer==='Rain'?'✓ Open crossing · × Closed by storm':
      layer==='Transport'?['⛰ Pass','╫ Bridge','⛴ Ferry','∩ Tunnel'][l.r]+' · × No route':
      layer==='Notes'?regions[l.r][5]+' Earlier trail · '+saved(l.r):legend[l.r];
    for(const n of cells){
      const [mark,text]=symbol(l,n,layer),b=tiles[n];
      const badge=n===l.end?'⚑':l.checkpoints.includes(n)?'◆':null;
      b.className=(l.ridge.includes(n)?(l.r===1||l.r===2?'ba-water':'ba-crag'):'ba-land')+
        (layer==='Borders'?(text===l.one?' ba-one':' ba-two'):'')+
        (layer==='Rain'&&n===l.closed?' ba-flood':'')+(badge?' ba-badge':'');
      b.innerHTML='<small>'+ref(n)+'</small><b>'+(badge||mark)+'</b>';
      b.setAttribute('aria-label',ref(n)+' '+text+(badge==='⚑'?' finish':badge?' field stamp':n===l.start?' camp':''));
      b.setAttribute('aria-pressed',String(line.includes(n)));
    }
    $('output').textContent='Trail · '+line.map(ref).join(' → ');
    $('[data-fk=back]').disabled=line.length===1;
  }
  function visit(n){
    if(!trace(line,n)){api.say('Move to a neighbor of '+ref(line.at(-1))+' or tap the trail to go back.');return}
    api.sound.tick();draw();
  }
  draw();
  return {
    key:navigation(ctx,visit),
    action(n,b){
      if(n==='cell')return visit(+b.dataset.cell);
      if(n==='back'&&line.length>1)line.pop();
      if(n==='layer'){
        layer=b.textContent;studied||=layer===l.need;
        animate($('.trail-board'),[{opacity:.5},{opacity:1}],270);
      }
      draw();api.sound.click();api.say($('.ba-info').textContent);
    },
    check(){
      if(!studied){api.say('Open '+l.need+' to study this region. Your trail is saved.');return}
      const result=assess(l,line);
      run(ctx,result.i?line.slice(0,result.i):line,()=>{
        if(!result.ok){
          tiles[result.at].classList.add('trail-error');
          api.miss(result.why,'Tap your last good square to trim the route.');return;
        }
        if(l.c!==4)note(l,line);
        finish(l.region+' · '+badges[l.r]+' crossing recorded in '+(line.length-1)+' steps.');
      });
    },
    hint(show){
      const path=example(l);
      if(show){line.splice(0,line.length,...path);layer=l.need;studied=true;draw()}
      api.say('Open '+l.need+'. One route is '+path.map(ref).join(' → ')+'.');
    },
    demo(auto){
      example(l).slice(0,3).forEach((n,i)=>animate(tiles[n],[{scale:1},{scale:.75,filter:'brightness(1.6)'},{scale:1}],520,{delay:i*220}));
      if(!auto)api.say('Tap or drag through neighboring squares. Change layers without losing your line.');
    }
  };
}
export function launchQuest(c,q,cb){
  return launchAdventure(c,q,cb,{chapters,unit:'Trail',round,
    goal:'Build a field guide, then lead the second expedition.',
    completed:regions.map(r=>r[0]+' field notes saved.'),
    endTitle:'Two crews home!',ending:'Your guide covers four regions and their crossings.',
    log:'<details class="ba-journal"><summary>Read the field guide</summary>'+regions.map(([name,,,,,tip],r)=>'<p><b>'+name+'</b> · '+tip+' <span data-note="'+r+'"></span></p>').join('')+'</details>',
    rehearsal(panel){panel.querySelectorAll('[data-note]').forEach(el=>el.textContent=saved(+el.dataset.note))},
    rules:c=>[chapters[c][2],'Practice maps use imaginary routes. Tap or drag from camp through all diamonds to the flag. Tap a trail square to rewind.'],
    mount:(host,l,api)=>field(host,l,api,create)});
}
