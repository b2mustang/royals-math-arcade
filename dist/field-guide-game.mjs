import {field} from './field-kit.mjs';
import {launchAdventure} from './adventure.mjs';
import {actor,animateCast} from './adventure-cast.mjs';
import {x,y,ref,board,trace,navigation,drawRoute,run,clearRun} from './trail-tools.mjs';

const chapters=[
  ['Camp mail','Read a letter','Follow a letter to a marked tree before reaching the observation post.'],
  ['Overlay room','Read a diagram','Lay the bridge diagram on the map. Cross where the planks meet the river.'],
  ['River log','Read a table','Use today’s water readings. The shortest route may not be open.'],
  ['Changing news','Reconcile sources','The newspaper and a later survey disagree. Pin both. Use the newer conditions.'],
  ['Final pages','Combine evidence','Pin two sources, visit the right tree and find a usable crossing.']
];
const sources=['Letter','Diagram','Table','Article'];
const treeNames=['pine','oak','birch','cedar','willow'];
const sites=['Fox Bend','Heron Ford','Sun Vale','Moon Brook','Moss Point'];
const row=n=>'ABCDE'[n];
export function round(c){
  return sites.map((name,k)=>{
    const ford=(k*3+c+1)%5,old=(ford+2)%5,tree=(k+2*c)%5;
    const start=7*((k+c)%5),end=7*((k+4)%5)+6;
    const pins=[[0],[1],[2],[2,3],k%2?[0,1]:[0,2]][c];
    const planks=c===1||c===4&&k%2===1;
    const readings=Array.from({length:5},(_,i)=>i===ford?1+(k%2):3+(i+k)%5);
    const when=['Monday','Tuesday','Wednesday','Thursday','Friday'][k];
    const today=7+k;
    const docs=[
      'From Dot · On your trip to '+name+', stop at the '+treeNames[tree]+' to collect my sketch. Then visit the flag.',
      'Survey overlay · '+(planks?'One solid bridge spans the water. Trace the planks.':'The dotted markers show survey posts, not bridges.'),
      '<b>'+when+' · '+today+' a.m.</b> '+(planks?'All shallow paths closed. Check the bridge diagram.':
        'Only readings of 2 or less allow a ford.')+'<table><tr><th>Post</th>'+readings.map((_,i)=>'<th>'+row(i)+'4</th>').join('')+'</tr><tr><th>Level</th>'+readings.map(n=>'<td>'+n+'</td>').join('')+'</tr></table>',
      'Field news · '+when+' at '+(today-2)+' a.m. The crew used '+row(old)+'4 at dawn. Overnight rain upstream may change conditions before noon.'
    ];
    const brief=[ 'Collect Dot’s sketch on the way to the flag.', 'Use the bridge, then reach the flag.', 'Take the low-water route to the flag.',
      'Compare the early crossing with the latest reading.', planks?'Deliver the sketch over the bridge.':'Deliver the sketch by the shallow ford.'][c];
    return {c,k,name,start,end,ford,tree,old,pins,docs,planks,intro:brief,cue:'chapter'+c,chapterGuide:true};
  });
}
export function assess(l,line,pins){
  if(l.pins.length!==pins.size||l.pins.some(n=>!pins.has(n)))return {i:0,msg:'Check which sources support this trip. Pin '+l.pins.length+'.'};
  let tree=false;
  for(let i=0;i<line.length;i++){
    const n=line[i];
    if(n===7*l.tree+1)tree=true;
    if(x(n)!==3)continue;
    if(l.pins.includes(0)&&!tree)return {i,msg:'Collect the sketch at the '+treeNames[l.tree]+' before crossing.'};
    if(l.c&&y(n)!==l.ford)return {i,msg:l.planks?'No planks here. Use the bridge on the diagram.':
      l.c===3&&y(n)===l.old?'That report was earlier. Check the later table.':'The latest reading here is above 2.'};
  }
  if(line.at(-1)!==l.end)return {i:line.length-1,msg:'Keep tracing to the flag.'};
  return {i:line.length-1};
}
export function sample(l){
  const r=[l.start];
  function to(n){
    while(y(r.at(-1))!==y(n))r.push(r.at(-1)+7*Math.sign(y(n)-y(r.at(-1))));
    while(x(r.at(-1))!==x(n))r.push(r.at(-1)+Math.sign(x(n)-x(r.at(-1))));
  }
  if(l.pins.includes(0))to(l.tree*7+2);
  to(l.ford*7+5);to(l.end);return r;
}
function create(ctx){
  const {host,l,api,$,all,controls,animate,finish}=ctx;
  const line=[l.start],pins=new Set();
  let sheet=l.c===0?0:l.c===3?3:(l.k+2)%4;
  host.innerHTML='<div class="fk-world trail-world fg-camp"><div class="trail-card">'+l.name+' · '+l.intro+'</div>'+
    '<div class="trail-tools">'+sources.map((n,i)=>'<button data-fk="read" data-i="'+i+'">'+n+'</button>').join('')+'</div>'+
    '<div class="fg-panel"><section></section><button data-fk="pin"></button></div><div class="fg-tag"></div>'+board()+
    '<output class="trail-read"></output></div>'+controls('Travel','<button data-fk="back">Undo</button>');
  const tiles=all('[data-cell]');
  $('.trail-pawn').innerHTML=actor('Dot');animateCast(host,api.reduced);
  function draw(){
    clearRun(ctx,l.start);drawRoute(ctx,line);
    all('[data-fk=read]').forEach((b,i)=>b.setAttribute('aria-pressed',i===sheet));
    $('.fg-panel section').innerHTML=l.docs[sheet];
    $('[data-fk=pin]').textContent=pins.has(sheet)?'Unpin':'Pin';
    $('.fg-tag').textContent='Evidence '+pins.size+'/'+l.pins.length+' · '+([...pins].map(i=>sources[i]).join(' + ')||'Read a source and pin it.');
    tiles.forEach((b,n)=>{
      const water=l.c>0&&x(n)===3,bridge=sheet===1&&water&&l.planks&&y(n)===l.ford;
      const tree=x(n)===1?treeNames[y(n)]:null;
      const label=n===l.start?'camp':n===l.end?'flag':tree||(bridge?'bridge':water?'river':'path');
      b.style.setProperty('--ground',bridge?'#efa54c':water?'#7fc4eb':tree?'#80cd8c':'#f2ce8e');
      b.innerHTML='<small>'+ref(n)+'</small>'+(tree?'<b>'+tree+'</b>':n===l.end?'⚑':bridge?'≡':water?sheet===1?'·':'≈':'');
      b.setAttribute('aria-label',ref(n)+' '+label);
      b.setAttribute('aria-pressed',line.includes(n));
    });
    $('output').textContent=line.map(ref).join(' → ');
  }
  function visit(n){if(trace(line,n)){draw();api.sound.tick()}else api.say('Follow an edge from '+ref(line.at(-1))+'.')}
  draw();
  return {
    key:navigation(ctx,visit),
    action(a,b){
      if(a==='cell')return visit(+b.dataset.cell);
      if(a==='pin'){if(!pins.delete(sheet))pins.add(sheet);api.sound.place()}
      if(a==='read'){sheet=+b.dataset.i;animate($('.fg-panel'),[{scale:'.15 1'},{scale:'1 1'}],370)}
      if(a==='back'&&line.length>1)line.pop();
      draw();
    },
    check(){
      const {i,msg}=assess(l,line,pins);
      run(ctx,line.slice(0,i+1),()=>{
        if(msg){tiles[line[i]].classList.add('trail-error');api.miss(msg,l.intro);return}
        finish(l.name+' · '+l.pins.map(i=>sources[i]).join(' + ')+' · '+line.length+' map squares');
      });
    },
    hint(show){
      const path=sample(l);
      if(show){line.splice(0,line.length,...path);pins.clear();l.pins.forEach(i=>pins.add(i));sheet=l.pins.at(-1);draw()}
      api.say('Pin '+l.pins.map(i=>sources[i]).join(' and ')+'. '+path.map(ref).join(' → '));
    },
    demo(auto){animate($('.fg-panel'),[{scale:'.25 1'},{scale:'1 1'}],750);if(!auto)api.say('Pin a page. Tap or drag to trace neighboring squares from Dot to the flag.')}
  };
}
export function launchQuest(c,q,cb){
  return launchAdventure(c,q,cb,{chapters,unit:'Page',round,
    goal:'Complete a field guide to five imaginary survey camps.',
    completed:chapters.map(([name])=>name+' notes filed.'),
    endTitle:'Published explorers',ending:'The next team can follow your field guide.',
    rules:c=>[chapters[c][2],'Pin the evidence and trace from Dot to the flag. Revisit a square to trim your trail. The invented water scale applies only in this game.'],
    mount:(host,l,api)=>field(host,l,api,create)});
}
