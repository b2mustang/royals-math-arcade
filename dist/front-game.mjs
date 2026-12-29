import {launchAdventure} from './adventure.mjs';
import {field} from './field-kit.mjs';

const chapters=[
 ['Dateline','Set the date','Start with the December trials. Fit the picture block and roll the date into place.'],
 ['Dunes','Map the flights','Rebuild a distance map from the launch rail to each landing.'],
 ['Wire','Compare records','Wind through the records. Connect the right one to each block on the press.'],
 ['Corrections','Investigate claims','The wire and the flight markers disagree. Decide what you can print as fact and what needs a source label.'],
 ['Front page','Print the edition','Rebuild the story with illustrations, distances and sourced corrections.']
];
const dates=['Dec 14, 1903','Dec 17, 1903','Dec 18, 1903','Jan 5, 1904'];
const urls=[
 'https://www.loc.gov/item/mcc.061/',
 'https://www.nps.gov/places/3-four-powered-flights.htm',
 'https://www.loc.gov/static/classroom-materials/inventive-wright-brothers/documents/telegram.pdf',
 'https://www.nps.gov/teachers/classrooms/the-wright-brothers-first-flight-fake-news.htm'
];
// A report is evidence that a number was transmitted, even when it is
// insufficient evidence of the underlying event. Keep the two separate.
export const sources=[
 ['Trial','Dec 14, 1903 · Library of Congress','An early attempt covered 112 feet. The Wrights tried again three days later.',0],
 ['Markers','Dec 17, 1903 · Park Service','Four flights from the rail. In order, 120, 175, 200 and 852 feet. Times were 12, 12, 15 and 59 seconds.',1],
 ['Telegram','Dec 17, 1903 · Delivered wire','The message reports four flights, a 21 mph headwind and a longest time of 57 seconds.',2],
 ['Newspaper','Dec 18, 1903 · Park Service','The Virginian-Pilot ran a report with invented details after hearing the news via a telegraph operator.',3],
 ['Statement','Jan 5, 1904 · Park Service','The brothers sent the Associated Press a correction. Few papers carried it.',3],
 ['Archive','Dec 17, 1903 · Library of Congress','The final flight lasted 59 seconds and went 852 feet. A transmission error changed 59 to 57 on the wire.',0]
].map(([title,date,note,url])=>({title,date,note,url:urls[url]}));
const pictures=['Rail','Flyer','Wire','Press','Scroll','Watch'];
const blocks=[
 ['Early attempt',0,0],['Four flights',1,1],['Message home',2,2],['Faulty story',3,3],['Public correction',4,4]
];
const lengths=[120,175,200,852];
const claims=[
 ['Four flights that morning',1,[1,2],false],
 ['Headwind · 21 mph',2,[2],true],
 ['The third flight took 15 seconds',5,[1],false],
 ['The newspaper added details',3,[3],false],
 ['Few papers printed the correction',4,[4],false],
 ['Longest flight · 57 seconds',5,[2],true],
 ['Longest flight · 59 seconds',5,[1,5],false],
 ['Final flight · 852 feet',1,[1,5],false],
 ['The number changed in transmission',2,[5],false],
 ['An earlier trial covered 112 feet',0,[0],false]
];
export function snapFeet(value){
  const feet=Math.round(Math.max(0,Math.min(900,value)));
  return lengths.find(n=>Math.abs(n-feet)<=11)??feet;
}
function job(key){
  const id=+key.slice(1),kind=key[0];
  if(kind==='d'){
    const [text,pic,source]=blocks[id];return {kind,text,pic,accept:[source],value:[0,1,1,2,3][id]};
  }
  if(kind==='m')return {kind,text:'Flight '+(id+1)+' landing',pic:1,accept:[1],value:lengths[id]};
  const [text,pic,accept,report]=claims[id];
  return {kind,text,pic,accept,report};
}
const runs=[
 ['d0','d1','d2','d3','d4'],
 ['m0','m1','m2','m3','m0 m3'],
 ['c9','c0','c2','c3 c4','c1 c7'],
 ['c5','c6','c8','c5 c6','c6 c8'],
 ['d0 c9','m1 c0','m2 c2','d3 c5 c8','m3 c6 c4']
];
export function round(c,rng){
  return runs[c].map((line,i)=>{
    const jobs=line.split(' ').map(job);
    for(const j of jobs)if(j.kind==='d')j.start=(j.value+rng.int(1,3))%4;
    const sourcesUsed=[...new Set(jobs.flatMap(j=>j.accept))];
    const pool=c<2?sourcesUsed:rng.shuffle([...new Set([...sourcesUsed,...rng.shuffle([0,1,2,3,4,5])])].slice(0,c===4?5:3));
    const pics=rng.shuffle([...new Set([...jobs.map(j=>j.pic),...rng.shuffle([0,1,2,3,4,5])])].slice(0,c===4?4:3));
    return {name:c===4?['Before the breakthrough','Four in a day','At the third marker','A bad lead','The corrected edition'][i]:jobs.map(j=>j.text).join(' / '),
      jobs,pool,pics,cue:'chapter'+c,chapterGuide:true,
      intro:c<2?'Mount a block. Set its wheel or flag from the record, then pull a proof.':'Turn the reel and link a source to each block. Pull a proof to spot gaps.'};
  });
}
export function setup(j,c){
  return {pic:null,source:c<2?j.accept[0]:null,value:j.kind==='d'?j.start:0,report:false,printed:false};
}
export function issue(j,s){
  if(s.pic!==j.pic)return 'block';
  if(!j.accept.includes(s.source))return 'source';
  if(j.kind==='d'&&j.value!==s.value)return 'date';
  if(j.kind==='m'&&s.value!==j.value)return 'map';
  if(j.report&&!s.report)return 'claim';
  return '';
}
export function proof(jobs,states){
  return jobs.map((j,i)=>issue(j,states[i])?'':(j.kind==='d'?dates[states[i].value]+' · ':j.kind==='m'?states[i].value+' ft · ':
    states[i].report?sources[states[i].source].title+' reports · ':'')+j.text);
}
const images=[
 '<path stroke="#8798af" stroke-width="5" d="M4 49H86M4 34H86M15 30V53M34 30V53M53 30V53M72 30V53"/><path d="M15 28V5L44 14L15 20" fill="#b33231" stroke="#90352b" stroke-width="3"/>',
 '<path fill="#934514" d="M7 40H81L71 49H25Z"/><path stroke="#684129" stroke-width="3" fill="none" d="M18 14V39L40 15L64 39V14M40 15V39M70 25H85M81 12V39"/><path stroke="#e9a038" stroke-width="7" d="M4 12H74M4 40H74"/>',
 '<rect x="9" y="14" width="73" height="40" rx="4" fill="#e9a438"/><path d="M10 14L45 40L81 14" fill="#fff5da" stroke="#873923" stroke-width="3"/><path d="M53 1L39 15H47L38 30L61 11H50Z" fill="#21568e"/>',
 '<path d="M9 4H75V53H9Z" fill="#fffcee" stroke="#5b4852" stroke-width="3"/><path d="M15 12H69M15 38H69M15 46H63M44 21H68M44 29H65" stroke="#433247" stroke-width="4"/><path fill="#d18629" d="M15 18H38V33H15Z"/>',
 '<path d="M19 6H78L69 51H9Z" fill="#ffdda1" stroke="#86502a" stroke-width="3"/><path d="M28 17H69M25 26H55M21 36H42" stroke="#664033" stroke-width="3"/><circle cx="57" cy="42" r="10" fill="#b73526"/>',
 '<path d="M45 2V14" stroke="#9a561e" stroke-width="12"/><circle cx="45" cy="32" r="22" stroke="#ba751d" stroke-width="5" fill="#fffbee"/><path d="M45 15V32L58 38" fill="none" stroke="#402846" stroke-width="4"/>'
];
const icon=i=>'<svg aria-hidden="true" viewBox="0 0 90 60">'+images[i]+'</svg>';
const sourceLink=i=>'<a href="'+sources[i].url+'" target="_blank" rel="noopener">'+sources[i].title+' ↗</a>';
const nudges={block:'The block is missing or depicts something else.',source:'That reel does not support this line. Check the record and connect it.',
 date:'Match the date on the source, including the year.',map:'Use the flight number to find its landing distance.',claim:'A wire can contain an error. Turn the label to Attributed.'};
function create({host,l,api,$,all,active,animate,controls,pause,finish}){
  const {jobs,pool,pics}=l;
  const states=jobs.map(j=>setup(j,l.chapter));
  let index=0,reel=0;
  const here=()=>states[index],task=()=>jobs[index];
  host.innerHTML='<div class="fk-world fp-room"><div class="fp-panel"><nav class="fp-tabs" aria-label="Picture blocks"></nav>'+
    '<div class="fp-bench"><div class="fp-machine"><div class="fp-bar"></div><div class="fp-sheet"></div><div class="fp-drawer">'+
    pics.map(i=>'<button data-fk="mount" data-pic="'+i+'">'+icon(i)+pictures[i]+'</button>').join('')+'</div></div>'+
    '<div class="fp-desk"><div class="fp-reel"><button data-fk="wind" aria-label="Wind reel"><i></i>Wind</button><div class="fp-record"></div></div>'+
    '<button data-fk="link">Link source</button><div class="fp-set"></div></div></div><div class="fp-proof" aria-live="polite"></div></div></div>'+
    controls('Pull proof');
  const tabs=$('.fp-tabs'),paper=$('.fp-sheet'),record=$('.fp-record'),tools=$('.fp-set');
  $('.fp-room').classList.toggle('fp-sea',l.chapter===1||l.chapter===4);
  $('[data-fk=wind]').hidden=pool.length===1;
  $('[data-fk=link]').hidden=l.chapter<2;
  function wind(){
    const i=pool[reel],r=sources[i];
    record.innerHTML='<b>'+sourceLink(i)+' · '+(reel+1)+'/'+pool.length+'</b><small>'+r.date+'</small>'+r.note;
  }
  function sheet(){
    const j=task(),s=here();
    paper.innerHTML='<div class="fp-block">'+(s.pic==null?'<span>+</span>':icon(s.pic))+'</div><div><b>'+j.text+'</b><small>Block · '+pictures[j.pic]+'</small>'+
      '<small>'+(s.source==null?'No source linked':'Linked · '+sourceLink(s.source))+'</small></div>';
    all('[data-fk=mount]').forEach(el=>el.setAttribute('aria-pressed',String(+el.dataset.pic===s.pic)));
  }
  function proofs(){
    const lines=proof(jobs,states);
    $('.fp-proof').innerHTML=jobs.map((j,i)=>'<div class="'+(states[i].printed?'fp-ink':'')+'">'+(states[i].printed?icon(j.pic)+'<span>'+lines[i]+' · '+sourceLink(states[i].source)+'</span>':'▧ Gap '+(i+1))+'</div>').join('');
  }
  function setMap(){
    const s=here();
    $('.fp-flag').style.left=s.value/900*100+'%';
    $('.fp-scale output').textContent=s.value+' ft';
    $('.fp-scale input').setAttribute('aria-valuetext',s.value+' feet');
    $('.fp-plane').style.left=s.value/900*100+'%';
  }
  function draw(){
    const j=task(),s=here();
    $('.fp-machine').classList.remove('folio-error');
    tabs.innerHTML=jobs.map((entry,i)=>'<button data-fk="plate" data-i="'+i+'" aria-pressed="'+(i===index)+'">'+(states[i].printed?'✓ ':'')+'Block '+(i+1)+'</button>').join('');
    sheet();wind();proofs();
    if(j.kind==='m'){
      tools.innerHTML='<div class="fp-scale"><div class="fp-dunes"><div class="fp-route"><i class="fp-flag"></i><div class="fp-plane">'+icon(1)+'</div></div></div>'+
        '<label>Rail · 0 <output></output> 900 ft<input type="range" min="0" max="900" aria-label="Landing feet" value="'+s.value+'"></label>'+
        '<div class="fp-marks"><button data-fk="backfoot">−1 ft</button><span>Drag the flag near a marker to snap it into place.</span><button data-fk="aheadfoot">+1 ft</button></div></div>';
      const strip=$('.fp-route'),map=$('.fp-dunes'),slider=$('.fp-scale input');
      strip.insertAdjacentHTML('beforeend',lengths.map(n=>'<b style="left:'+n/9+'%"></b>').join(''));
      const move=value=>{s.value=value;slider.value=value;change();setMap()};
      const drag=e=>{
        if(!active()||!map.hasPointerCapture(e.pointerId))return;
        const bounds=strip.getBoundingClientRect();
        move(snapFeet((e.clientX-bounds.x)*900/bounds.width));
      };
      map.onpointerdown=e=>{
        if(!active()||!e.isPrimary||e.button!==0)return;
        map.setPointerCapture(e.pointerId);drag(e);
      };
      map.onpointermove=drag;
      slider.oninput=()=>{if(active())move(+slider.value)};
      slider.onpointerup=()=>{if(active())move(snapFeet(+slider.value))};
      setMap();
    }else if(j.kind==='d'){
      tools.innerHTML='<button data-fk="date">Date wheel · <b>'+dates[s.value]+'</b> ↻</button>';
    }else{
      tools.innerHTML='<button data-fk="label">Label · <b>'+(s.report?'Attributed':'Fact')+'</b> ↻</button><small>Use Attributed for what a source says. Use Fact only for verified events.</small>';
    }
    $('[data-fk=link]').setAttribute('aria-pressed',String(pool[reel]===s.source));
  }
  function change(){
    api.touch();here().printed=false;
    tabs.children[index].textContent='Block '+(index+1);
    $('.fp-machine').classList.remove('folio-error');
    proofs();
  }
  function show(i){
    index=i;
    const k=pool.indexOf(here().source);if(k>=0)reel=k;
    draw();
  }
  function guide(auto){
    const i=jobs.findIndex((j,n)=>issue(j,states[n]));
    if(i<0){api.say('The edition is ready. Pull a proof.');return}
    show(i);
    const j=task(),s=here(),why=issue(j,s);
    if(auto){
      Object.assign(s,{pic:j.pic,source:j.accept[0],report:!!j.report,value:j.value||0});
      show(i);
    }
    api.say(({block:'Mount the '+pictures[j.pic]+' picture.',source:'Wind to '+sources[j.accept[0]].title+' and link it.',
      date:'Set '+dates[j.value]+'.',map:'Set the flag at '+j.value+' feet.',claim:nudges.claim})[why]);
  }
  draw();
  return {
    check(){
      api.sound.place();
      const bad=jobs.findIndex((j,i)=>issue(j,states[i]));
      states.forEach((s,i)=>s.printed=!issue(jobs[i],s));
      animate($('.fp-bar'),[{translate:'0 0'},{translate:'0 68px'},{translate:'0 0'}],490);
      animate(paper,[{scale:'1 1'},{scale:'1 .74'},{scale:'1 1'}],490);
      pause(510,()=>{
        show(bad>=0?bad:index);
        animate($('.fp-proof'),[{translate:'0 -30px',opacity:0},{translate:'0 0',opacity:1}],410);
        if(bad>=0){
          $('.fp-machine').classList.add('folio-error');
          api.miss('Gap '+(bad+1)+' · '+nudges[issue(task(),here())],'Fix only the blank block.');return;
        }
        pause(760,()=>finish('The proof is complete. Every printed line has a source.'));
      });
    },
    action(n,b){
      const s=here();
      if(n==='plate'){show(+b.dataset.i);api.fresh();api.say(task().text);tabs.children[index].focus({preventScroll:true});return}
      if(n==='wind'){
        reel=(reel+1)%pool.length;wind();api.sound.tick();
        $('[data-fk=link]').setAttribute('aria-pressed',String(pool[reel]===s.source));
        animate(b.querySelector('i'),[{rotate:'0deg'},{rotate:'210deg'}],390);
        animate(record,[{translate:'0 12px',opacity:.2},{translate:'0 0',opacity:1}],340);return;
      }
      change();api.sound.place();
      if(n==='mount'){
        s.pic=+b.dataset.pic;sheet();
        const a=b.getBoundingClientRect(),el=$('.fp-block svg'),z=el.getBoundingClientRect();
        animate(el,[{translate:(a.x-z.x)+'px '+(a.y-z.y)+'px',rotate:'-25deg'},{translate:'0 0',rotate:'0deg'}],340);
        return;
      }
      if(n==='link'){
        s.source=pool[reel];sheet();b.setAttribute('aria-pressed','true');
        api.say('Linked '+sources[s.source].title+' to block '+(index+1)+'.');
        animate($('.fp-sheet small:last-child'),[{scale:1.4},{scale:1}],410);return;
      }
      if(n==='backfoot'||n==='aheadfoot'){s.value=Math.min(900,Math.max(0,s.value+(n==='backfoot'?-1:1)));$('.fp-scale input').value=s.value;setMap();return}
      if(n==='date')s.value=(s.value+1)%dates.length;
      if(n==='label')s.report=!s.report;
      draw();
      const el=$('[data-fk='+n+']');el.focus({preventScroll:true});
      animate(el.querySelector('b'),[{transform:'rotateX(85deg)'},{transform:'none'}],360);
    },
    demo(auto){
      const tile=$('[data-fk=mount] svg'),a=tile.getBoundingClientRect(),z=$('.fp-block').getBoundingClientRect();
      animate(tile,[{translate:'0 0'},{translate:(z.x-a.x)+'px '+(z.y-a.y)+'px'},{translate:'0 0'}],1150);
      if(task().kind==='m')animate($('.fp-plane'),[{left:'0%'},{left:'65%'},{left:here().value/9+'%'}],1400);
      if(pool.length>1)animate($('.fp-reel i'),[{rotate:'0deg'},{rotate:'360deg'}],960);
      if(!auto)api.say('Mount the named picture. '+(l.chapter>=2?'Wind and link a supporting source. ':'')+'Set the control below the record, then pull a proof.');
    },hint:guide
  };
}
// This reading copy stays on the completed map after the proof animation.
const edition=`<details class="folio-copy fp-edition">
  <summary>Read the corrected front page</summary>
  <article><header>The Kingdom Heights Gazette</header>
  <small>History desk · Classroom reconstruction</small>
  <h3>Four flights over the dunes</h3>
  <div class="fp-banner">${icon(1)}</div>
  <p>On December 17, 1903, the Wright brothers made four powered flights. The first covered 120 feet. The fourth took Wilbur 852 feet in 59 seconds. See the ${sourceLink(1)}.</p>
  <h4>How two seconds went missing</h4>
  <p>The message delivered to the family said 57 seconds. That number changed in transmission. Compare the ${sourceLink(2)} with the ${sourceLink(5)}.</p>
  <h4>A second correction</h4>
  <p>A Norfolk paper added details to the story. The brothers sent a correction on January 5, 1904. Few papers printed it. Read the Park Service account of the ${sourceLink(4)}.</p>
  </article></details>`;
export function launchQuest(container,quest,callbacks){
  return launchAdventure(container,quest,callbacks,{unit:'Proof',chapters,round,log:edition,
    goal:'Rebuild the story of the Wright flights. Correct a number that changed on its way to the press.',
    completed:['The dates are set.','The distance map is back.','The sources are linked.','The correction is ready.'],
    endTitle:'Hot off the press!',ending:'The new edition tells the story of the flights and the error on the wire.',
    rules:c=>['Tap a picture to mount it. Use the record to set the '+(c===0?'date wheel.':c===1?'landing flag. The strip shows distance from launch.':'controls for each block.'),
      (c>=2?'Wind and link the source. Attribute unverified claims. ':'')+'Pull proof to print. Fix any gaps without losing the other blocks.'],
    mount:(host,l,api)=>field(host,l,api,create)
  });
}
