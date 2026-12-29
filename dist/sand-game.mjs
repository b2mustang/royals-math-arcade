import {mini} from './field-kit.mjs';
import {actor,animateCast} from './adventure-cast.mjs';

const cells=Array.from({length:35},(_,i)=>i);
const x=n=>n%7,y=n=>Math.floor(n/7);
const cell=n=>'ABCDE'[y(n)]+(x(n)+1);
const rim=n=>x(n)===0||x(n)===6||y(n)===0||y(n)===4;
const around=n=>[n-1,n+1,n-7,n+7].filter(k=>k>=0&&k<35&&Math.abs(x(k)-x(n))<=1);
const levels=[
 ['Flag Island','Build one island of 3 or more joined squares. Keep the flag dry and leave water all around.'],
 ['A sandy point','Join the beach on the left to the flag. Leave water above, below and beyond the flag.'],
 ['Cut the channel','Dig through the neck of sand to separate the flag from the beach. Keep 3 or more island squares.'],
 ['Valley run','Dig a low path from the top flag to the bottom flag. Keep both high ridges intact.'],
 ['The twin isles','High tide covers low sand. Raise two separate islands, each with a flag and at least 2 high squares.']
];
export function round(){
  return levels.map(([name,intro],k)=>{
    const flags=[[17],[18],[18],[3,31],[15,19]][k];
    const hills=cells.filter(n=>x(n)===1||x(n)===5);
    const beach=cells.filter(n=>x(n)===0);
    const locked=k===3?hills:k===1||k===2?beach:[];
    const start=cells.map(n=>{
      if(locked.includes(n))return 2;
      if(k===3)return x(n)>1&&x(n)<5?1:0;
      if(k===2)return +[15,16,17,18,19,11,25].includes(n);
      if(k===4)return +[15,16,17,18,19].includes(n);
      return k===0&&n===17?1:0;
    });
    return {k,name,intro,flags,start,locked,tide:k===4?1:0,cue:'step'+k};
  });
}
// Four-way spread. A depression behind a closed ridge remains dry.
export function flood(heights,tide){
  const depth=heights.map((h,n)=>rim(n)&&h<=tide?0:-1);
  const queue=cells.filter(n=>depth[n]===0);
  for(const n of queue)for(const k of around(n)){
    if(depth[k]<0&&heights[k]<=tide){depth[k]=depth[n]+1;queue.push(k)}
  }
  return depth;
}
function connected(n,allowed){
  const seen=new Set();
  if(allowed(n))seen.add(n);
  for(const m of seen)for(const k of around(m))if(allowed(k))seen.add(k);
  return seen;
}
export function survey(l,h){
  const wet=flood(h,l.tide),water=n=>wet[n]>=0,dry=n=>!water(n);
  const [a,b]=l.flags,land=connected(a,dry);
  const fail=(at,why)=>({at,why,wet});
  if(l.k===3){
    const valley=connected(a,n=>x(n)>1&&x(n)<5&&water(n));
    if(!valley.has(b)){
      const gap=cells.find(n=>x(n)===3&&dry(n));
      return fail(gap,'Cut a continuous channel between the two flags.');
    }
  }else{
    if(water(a)||(l.tide&&h[a]<=l.tide))return fail(a,'Raise the flagged square above the tide.');
    if(l.k===1){
      if(!land.has(14))return fail(a,'Join the point to the beach with a strip of sand.');
      for(const n of [a-7,a+7,a+1])if(!water(n))return fail(n,'Clear water on three sides of the flag.');
      const extra=cells.find(n=>dry(n)&&!land.has(n));
      if(extra!=null)return fail(extra,'Remove or connect the loose island.');
    }else{
      if(l.k===2&&land.has(14))return fail(16,'A sand bridge still reaches the beach.');
      if([...land].some(rim))return fail(a,'Water must surround the island. Cut its link to the edge.');
      if(l.k===4&&!around(a).some(n=>h[n]>l.tide))return fail(a,'Raise another high square beside the flag.');
      if(l.k!==4&&land.size<3)return fail(a,'Add more dry sand beside this flag.');
      let other=new Set();
      if(l.k===4){
        if(h[b]<=l.tide)return fail(b,'The second flag needs high ground.');
        if(land.has(b))return fail(17,'Separate the two flags with water.');
        other=connected(b,dry);
        if(!around(b).some(n=>h[n]>l.tide)||[...other].some(rim))return fail(b,'Make a second island with at least two high squares inside the tray.');
      }
      const beach=l.k===2?connected(14,dry):new Set();
      const extra=cells.find(n=>dry(n)&&!land.has(n)&&!other.has(n)&&!beach.has(n));
      if(extra!=null)return fail(extra,'Clear the extra patch of land.');
    }
  }
  return {wet,ok:true};
}
export function example(l){
  const h=l.start.slice();
  if(l.k===0)h[16]=h[18]=1;
  if(l.k===1)h[15]=h[16]=h[17]=h[18]=1;
  if(l.k===2)h[16]=0;
  if(l.k===3)for(const i of [3,10,17,24,31])h[i]=0;
  if(l.k===4)h[15]=h[16]=h[18]=h[19]=2;
  return h;
}
const tips=['Raise C3 and C5 beside the flag.','Raise C2 through C5 to form a point.','Dig at C3 to break the bridge.',
  'Dig straight down column 4 from A4 to E4.','Use Raise on C2, C3, C5 and C6. Leave C4 low.'];
const names=['Low bed','Sand','High sand'];
function create({host,l,api,$,all,active,animate,controls,pause,finish}){
  let h=l.start.slice(),tool=l.k===2||l.k===3?-1:1,wet=null,history=[],stroke=null;
  host.innerHTML='<div class="fk-world st-world"><div class="geo-task">'+actor('Fennel')+'<span>'+l.intro+'</span></div>'+
    '<div class="st-box"><div class="st-board">'+cells.map(n=>'<button data-fk="plot" data-n="'+n+'" '+(l.locked.includes(n)?'disabled':'')+'><i></i><span>'+cell(n)+'</span>'+
       (l.flags.includes(n)?'<b aria-hidden="true"></b>':'')+'</button>').join('')+'</div></div>'+
    '<div class="st-kit"><button data-fk="raise">↑ Raise</button><button data-fk="dig">↓ Dig</button><button data-fk="undo">Undo</button><button data-fk="reset">Reset</button></div>'+
    '<div class="st-key">'+(l.tide?'High tide · Raise flags to height 2':'Tide · Height 0 lets water in')+'</div></div>'+controls('Flood tray');
  const grid=$('.st-board'),tiles=all('[data-n]');
  const rake=document.createElement('div');
  rake.className='st-rake';rake.setAttribute('aria-hidden','true');
  rake.innerHTML='<svg viewBox="0 0 64 64"><g stroke-linecap="round" stroke-linejoin="round">'+
    '<path d="M20 45L56 6" stroke="#5c2b15" stroke-width="9"/><path d="M20 45L56 6" stroke="#ffb844" stroke-width="5"/>'+
    '<path d="M7 41V53M15 41V53M23 41V53M31 41V53M39 41V53" stroke="#23496a" stroke-width="6"/>'+
    '<path d="M7 41V51M15 41V51M23 41V51M31 41V51M39 41V51" stroke="#baf7fa" stroke-width="3"/>'+
    '<rect x="2" y="36" width="42" height="9" rx="4" stroke="#512d21" stroke-width="3" fill="#d45a33"/></g></svg>';
  grid.append(rake);
  function rakeAt(n,ms=0){
    if(api.reduced)return;
    rake.getAnimations().forEach(a=>a.cancel());
    const pos=i=>'translate('+((x(i)+.5)*100/7)+'%,'+((y(i)+.5)*20)+'%)';
    animate(rake,[{transform:pos(n)+' translateY(-16px)',opacity:0},
      {transform:pos(n),opacity:1,offset:.35},
      {transform:pos(n)+' translateY('+(tool*9)+'px)',opacity:1,offset:.7},
      {transform:pos(n)+' translateY(-10px)',opacity:0}],ms||350);
  }
  function draw(){
    for(const [n,el] of tiles.entries()){
      const water=wet&&wet[n]>=0;
      el.dataset.h=h[n];
      el.classList.toggle('st-wet',!!water);el.classList.remove('geo-miss');
      el.querySelector('i').textContent=water?'≈':h[n];
      el.setAttribute('aria-label',cell(n)+' '+(water?'Water':names[h[n]])+(l.flags.includes(n)?' flag':'')+(l.locked.includes(n)?' fixed':''));
    }
    $('[data-fk=raise]').setAttribute('aria-pressed',String(tool===1));
    $('[data-fk=dig]').setAttribute('aria-pressed',String(tool===-1));
    $('[data-fk=undo]').disabled=!history.length;
  }
  function edit(n){
    if(!active()||l.locked.includes(n)||stroke?.seen.has(n))return;
    stroke?.seen.add(n);
    const v=Math.min(2,Math.max(0,h[n]+tool));
    if(v===h[n]){api.say(v?'This is the highest ridge. Choose Dig to lower it.':'This square is already low. Choose Raise to build.');return}
    if(!stroke||!stroke.saved){history.push(h.slice());if(stroke)stroke.saved=true}
    h[n]=v;wet=null;api.touch();api.sound.tick();draw();rakeAt(n);
    animate(tiles[n],[{translate:'0 0'},{translate:'0 '+(tool*-6)+'px'},{translate:'0 0'}],230);
    api.say(cell(n)+' · '+names[v]+' · '+v);
  }
  grid.onpointerdown=e=>{
    const el=e.target.closest('[data-n]');
    if(!el||!e.isPrimary||e.button||!active()||el.disabled)return;
    grid.setPointerCapture(e.pointerId);stroke={seen:new Set()};edit(+el.dataset.n);
  };
  grid.onpointermove=e=>{
    if(!stroke||!grid.hasPointerCapture(e.pointerId))return;
    const el=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-n]');
    if(el&&grid.contains(el))edit(+el.dataset.n);
  };
  grid.onlostpointercapture=grid.onpointercancel=()=>{stroke=null};
  // Pointer strokes already edit on contact. Keyboard clicks have detail zero.
  grid.onclick=e=>{if(e.detail)e.stopPropagation()};
  draw();animateCast(host,api.reduced);
  return {
    check(){
      const result=survey(l,h);wet=result.wet;draw();api.sound.place();
      tiles.forEach((el,n)=>{
        if(wet[n]>=0)animate(el,[{opacity:.3,scale:.82},{opacity:1,scale:1}],350,{delay:wet[n]*82,fill:'backwards'});
      });
      pause(Math.max(...wet,0)*82+420,()=>{
        if(result.ok){finish(l.name+' passed the tide test.');return}
        if(result.at!=null)tiles[result.at].classList.add('geo-miss');
        api.miss(result.why,tips[l.k]);
      });
    },
    action(n,b){
      if(n==='plot'){edit(+b.dataset.n);return}
      if(n==='undo'&&history.length)h=history.pop();
      if(n==='reset'){history.push(h.slice());h=l.start.slice()}
      if(n==='raise'||n==='dig')tool=n==='raise'?1:-1;
      wet=null;draw();api.sound.click();
      api.say(tool===1?'Rake up sand. Drag across several squares or tap once.':'Dig down. Drag a channel or tap one square.');
    },
    hint(show){
      if(show){history.push(h);wet=null;h=example(l);draw()}
      api.say('From the starting tray · '+tips[l.k]);
    },
    demo(auto){
      const group=[[16,17,18],[15,16,17,18],[16],[3,10,17,24,31],[15,16,18,19]][l.k];
      rakeAt(group[0],740);
      group.forEach((n,i)=>animate(tiles[n],[{translate:'0 0'},{translate:'0 '+(-tool*10)+'px',filter:'brightness(1.5)'},{translate:'0 0'}],720,{delay:125*i}));
      if(!auto)api.say('Use Raise or Dig to change the height. Flood the tray to test it.');
    },
    key(e){
      const n=tiles.indexOf(e.target),k=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].indexOf(e.key);
      if(n<0||k<0)return false;
      const d=[-1,1,-7,7][k];let i=n+d;
      while(tiles[i]?.disabled)i+=d;
      if(tiles[i]&&(k>1||y(i)===y(n)))tiles[i].focus({preventScroll:true});
      return true;
    }
  };
}
export function launchQuest(container,quest,callbacks){
  return mini(container,quest,callbacks,{round,unit:'Survey',goal:'Build a coast that survives the tide.',
    place:'Shell Cove',skill:'Landforms and water',blurb:'Rake up ridges, cut channels and find out where water can reach.',
    rules:['Raise or dig one layer at a time. Tap a square or drag a path. A flag marks a goal.',
      'Water enters low squares from the edges and flows between shared sides. Flood the tray to try your design.'],
    ending:'Five landscapes survived the tide test.',create});
}
