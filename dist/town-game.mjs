import {launchAdventure} from './adventure.mjs';
import {field} from './field-kit.mjs';
import {actor,animateCast} from './adventure-cast.mjs';
import {flood} from './sand-game.mjs';
import {cells,x,y,ref,neighbors,board,trace,clearRun,run,navigation,points} from './trail-tools.mjs';

const chapters=[
 ['Hill survey','Slope','Set a home on flat ground. Plant a garden beside it.'],
 ['Spring works','Water supply','Pick a site near the well. Draw a pipe to the home.'],
 ['Market day','Travel time','Connect the market to the home with a short road.'],
 ['Rising river','Flood risk','Keep the home and garden out of the flood. Watch for low ground.'],
 ['Town opening','Trade-offs','Balance the walk, water access and flood exposure.']
];
const names=['Hazel','Birch','Willow','Chestnut','Elm'];
const plots=[[8,11,17,25],[10,12,16,23],[9,11,19,24],[8,12,18,22],[9,12,17,26]];
const rocks=[[9,15,18,20],[8,11,17,25],[10,14,18,23],[11,16,20,25],[10,15,19,21]];
export function round(c){
  return names.map((name,k)=>{
    const rotate=n=>k%2?7*y(n)+6-x(n):n;
    const sites=plots[k].map(rotate),hills=rocks[k].map(rotate);
    const well=rotate(k===2?7:0),market=rotate(k===1?13:6);
    const low=sites[2];
    const height=cells.map(n=>y(n)===4?0:hills.includes(n)?3:
      y(n)===3||n===low?1:2);
    const slope=sites[1];
    if(c===0||c===3)height[slope]=3;
    const pipe=c===1||c===4,road=c===2||c===4,garden=c===0||c===3,high=c>=3;
    const l={c,k,name:name+' Valley',sites,height,pipe,road,garden,high,well,market,
      limit:{pipe:9,road:9},intro:chapters[c][2],chapterGuide:true,cue:'chapter'+c};
    const plans=solutions(l);
    if(!plans.length)throw Error('No viable town at '+name);
    for(const key of ['pipe','road'])if(l[key]){
      const best=plans.reduce((a,b)=>a[key].length<=b[key].length?a:b);
      l.limit[key]=c===4?Math.max(...plans.map(p=>p[key].length))-1:best[key].length-1+(k%2);
    }
    return l;
  });
}
export const flat=(l,n)=>l.height[n]===1||l.height[n]===2;
export function path(l,src,dst,wet){
  const seen=new Set([src]),queue=[[src]];
  for(const p of queue){
    if(p.at(-1)===dst)return p;
    for(const n of neighbors(p.at(-1))){
      if(seen.has(n)||!flat(l,n)||wet[n]>=0)continue;
      seen.add(n);queue.push([...p,n]);
    }
  }
  return [];
}
export function solutions(l){
  const wet=flood(l.height,+l.high),out=[];
  for(const home of l.sites){
    if(!flat(l,home)||wet[home]>=0)continue;
    const gardens=l.garden?neighbors(home).filter(n=>flat(l,n)&&wet[n]<0&&![l.market,l.well].includes(n)):[null];
    const pipe=l.pipe?path(l,l.well,home,wet):[l.well],road=l.road?path(l,l.market,home,wet):[l.market];
    if(!pipe.length||!road.length||pipe.length>l.limit.pipe+1||road.length>l.limit.road+1)continue;
    for(const garden of gardens)out.push({home,garden,pipe,road});
  }
  return out;
}
export function inspect(l,s){
  const fail=(at,why)=>({at,why});
  if(!l.sites.includes(s.home))return fail(l.sites[0],'Put a home on a numbered plot.');
  if(!flat(l,s.home))return fail(s.home,'Too steep. Choose a green or sandy plot.');
  if(l.garden){
    if(!neighbors(s.home).includes(s.garden))return fail(s.home,'Put the garden on a shared side of the home.');
    if(!flat(l,s.garden)||[l.market,l.well].includes(s.garden))return fail(s.garden,'Choose an open flat square beside the home.');
  }
  const wet=flood(l.height,+l.high);
  if(wet[s.home]>=0||wet[s.garden]>=0)return fail(wet[s.home]>=0?s.home:s.garden,'Floodwater reaches this site. Move to higher ground.');
  for(const kind of ['pipe','road'])if(l[kind]){
    const line=s[kind],origin=kind==='road'?l.market:l.well;
    if(line[0]!==origin||line.at(-1)!==s.home)return fail(line.at(-1),'Connect the '+kind+' all the way to the home.');
    for(let i=1;i<line.length;i++){
      const n=line[i];
      if(!neighbors(line[i-1]).includes(n)||!flat(l,n)||wet[n]>=0)return fail(n,'Route the '+kind+' around steep or flooded land.');
    }
    if(line.length>l.limit[kind]+1)return fail(s.home,'Shorten the '+kind+' or move the home. Limit '+l.limit[kind]+' steps.');
  }
  return null;
}
const icon={
 home:'<path fill="#ffecac" d="M8 25H52V54H8Z"/><path fill="#d6482c" d="M2 26L30 4L58 26Z"/><path fill="#754130" d="M23 54V34H37V54Z"/>',
 garden:'<path fill="#6a3923" d="M4 35H56V52H4Z"/><path fill="#8ee262" d="M31 41Q1 36 7 10Q26 9 30 25Q35 10 53 8Q58 34 31 41Z"/>',
 well:'<path fill="#ffe8b9" d="M9 29H51V52H9Z"/><ellipse cx="30" cy="29" rx="21" ry="9" fill="#48c8ed"/><path fill="none" d="M12 26V10H48V26M30 10V30"/>',
 market:'<path fill="#faba47" d="M9 16H51V54H9Z"/><path fill="#fff8e2" d="M3 26L12 6H48L57 26Z"/><path stroke="#be3940" stroke-width="7" d="M19 8L15 25M30 8V25M41 8L45 25"/><path d="M14 34H46V45H14Z" fill="#6a3a25"/>',
 rock:'<path fill="#817477" d="M4 52L26 5L39 28L47 21L58 52Z"/><path fill="white" d="M17 25L26 5L36 23L26 18Z"/>'
};
function drawing(name){return '<svg viewBox="0 0 60 60" aria-hidden="true"><g stroke="#45253a" stroke-width="3" stroke-linejoin="round">'+icon[name]+'</g></svg>'}
function create(ctx){
  const {host,l,api,$,all,controls,animate,pause,finish}=ctx;
  let plan={home:null,garden:null,road:[l.market],pipe:[l.well]},tool='home',history=[];
  const tools=['home','garden','pipe','road'].filter(t=>t==='home'||l[t]);
  const label={home:'Home',garden:'Garden',pipe:'Pipe',road:'Road'};
  host.innerHTML='<div class="fk-world trail-world wt-world"><div class="trail-card">'+l.intro+'</div>'+
    '<div class="wt-key">Green · high &nbsp; Sand · low &nbsp; Peaks · steep</div>'+board()+
    '<div class="trail-tools">'+tools.map(t=>'<button data-tool="'+t+'" data-fk="tool">'+label[t]+'</button>').join('')+
    '<button data-fk="undo">Undo</button></div><output class="trail-read"></output></div>'+controls(l.high?'Test flood':l.road?'Run workday':l.pipe?'Pump water':'Survey');
  const tiles=all('[data-cell]');
  $('.trail-ink').insertAdjacentHTML('afterbegin','<polyline class="wt-road"/><polyline class="wt-pipe"/>');
  $('.trail-pawn').innerHTML=actor('Fennel','follow');$('.trail-pawn').hidden=true;
  animateCast(host,api.reduced);
  function draw(){
    clearRun(ctx,l.well);$('.trail-pawn').hidden=true;
    for(const n of cells){
      const b=tiles[n],plot=l.sites.indexOf(n),h=l.height[n];
      const item=plan.home===n?'home':plan.garden===n?'garden':l.well===n?'well':l.market===n?'market':h===3?'rock':'';
      b.className='wt-h'+h+(plot>=0?' wt-plot':'');
      b.innerHTML='<small>'+ref(n)+'</small>'+(item?drawing(item):h===0?'≈':'')+(plot>=0?'<i>'+(plot+1)+'</i>':'');
      b.setAttribute('aria-label',ref(n)+' '+['river','low','high','steep'][h]+(plot>=0?' plot '+(plot+1):'')+' '+item+
        (plan.pipe.slice(1).includes(n)?' pipe':'')+(plan.road.slice(1).includes(n)?' road':''));
    }
    for(const k of ['road','pipe'])$('.wt-'+k).setAttribute('points',points(plan[k]));
    all('[data-tool]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tool===tool)));
    $('[data-fk=undo]').disabled=!history.length;
    const desc={home:'Pick a numbered plot.',garden:'Plant beside the home.',pipe:'Draw from well '+ref(l.well)+' to home.',road:'Draw from market '+ref(l.market)+' to home.'};
    $('output').textContent=desc[tool]+['pipe','road'].filter(k=>l[k]).map(k=>' · '+label[k]+' '+(plan[k].length-1)+'/'+l.limit[k]).join('');
  }
  function visit(n){
    const old=structuredClone(plan);
    if(tool==='home'){
      if(!l.sites.includes(n)){api.say('Choose one of the four numbered plots.');return}
      plan.home=n;
    }else if(tool==='garden'){
      if(n===plan.home||[l.market,l.well].includes(n)||!flat(l,n)){api.say('Plant on open flat ground.');return}
      plan.garden=n;
    }else if(!trace(plan[tool],n)){
      api.say('Continue next to '+ref(plan[tool].at(-1))+'. Tap the line to trim it.');return;
    }
    history.push(old);draw();api.sound.place();
    animate(tiles[n],[{scale:.83},{scale:1.1},{scale:1}],280);
    api.say($('output').textContent);
  }
  draw();
  return {
    key:navigation(ctx,visit),
    action(n,b){
      if(n==='cell')return visit(+b.dataset.cell);
      if(n==='tool')tool=b.dataset.tool;
      if(n==='undo'&&history.length)plan=history.pop();
      draw();api.sound.tick();api.say($('output').textContent);
    },
    check(){
      draw();
      const issue=inspect(l,plan);
      const result=()=>{
        if(issue){
          tiles[issue.at]?.classList.add('trail-error');
          api.miss(issue.why,'Green sites are above flood level.');return;
        }
        const summary='Plot '+(l.sites.indexOf(plan.home)+1)+(l.high?' stays dry':' works')+
          (l.pipe?' · Water line '+(plan.pipe.length-1):'')+(l.road?' · Walk '+(plan.road.length-1):'');
        finish(summary);
      };
      const workday=()=>{
        if(issue){result();return}
        if(l.road){
          $('.trail-pawn').hidden=false;
          run(ctx,plan.road.slice().reverse(),result);
        }else if(l.pipe)run(ctx,plan.pipe,result);
        else{
          animate(tiles[plan.home],[{scale:1},{scale:1.2},{scale:1}],640);pause(680,result);
        }
      };
      if(l.high){
        const wet=flood(l.height,1);
        wet.forEach((depth,n)=>{
          if(depth<0)return;
          tiles[n].classList.add('wt-wet');
          animate(tiles[n],[{opacity:.3},{opacity:1}],400,{delay:depth*180,fill:'backwards'});
        });
        api.sound.place();pause(1000,workday);
      }else workday();
    },
    demo(auto){
      const sites=tool==='home'?l.sites:tool==='garden'?neighbors(plan.home??l.sites[0]):plan[tool];
      sites.forEach((n,i)=>animate(tiles[n],[{scale:1},{scale:.83,filter:'brightness(1.5)'},{scale:1}],550,{delay:140*i}));
      if(!auto)api.say($('output').textContent);
    },
    hint(show){
      const options=solutions(l),choice=options.find(o=>o.home===plan.home)||options[0];
      if(show){history.push(plan);plan=choice;draw()}
      api.say('Try '+ref(choice.home)+(l.garden?' and garden '+ref(choice.garden):'')+
        ['pipe','road'].filter(k=>l[k]).map(k=>' · '+label[k]+' '+choice[k].map(ref).join(' → ')).join(''));
    }
  };
}
export function launchQuest(c,q,cb){
  return launchAdventure(c,q,cb,{chapters,round,unit:'Site',goal:'Build a town that works through the seasons.',
    completed:['Land surveyed.','Water connected.','Market routes tested.','Flood survey complete.'],
    ending:'Explain how high ground, clean water and the walk to market shaped your plan.',
    endTitle:'The valley is open!',
    log:'<details class="ba-journal"><summary>Town council meeting</summary><p>Show a neighbor the plot you picked. Which route could be shorter? What would happen if the river rose one more level?</p></details>',
    rules:c=>[chapters[c][2],c===0||c===3?'Select Home and a numbered plot. Switch to Garden and plant on a shared side.':
      'Place a home on a numbered plot. Start each line at the well or market. Tap or drag to the house within the step limit.'],
    mount:(host,l,api)=>field(host,l,api,create)});
}
