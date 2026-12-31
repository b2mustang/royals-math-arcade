import {mini} from './field-kit.mjs';
import {actor,animateCast} from './adventure-cast.mjs';
import {prop,focusMark,slide} from './grammar-kit.mjs';

const stories=[
  ['Bridge crew reopens the crossing','Leo replaces two planks','Dot tests the new rail','Fennel flies a flag','key','drum','flag'],
  ['Bakers prepare a feast','Dot fills the pie tins','Fennel mixes dough','Leo buys a hat','hat','ball','hat'],
  ['Band gets ready for the fair','Leo tunes the drum','Dot checks the music stands','Tally finds a key','drum','flag','key'],
  ['Gardeners restore the square','Fennel plants new seeds','Leo waters the beds','Dot plays ball','ball','hat','ball'],
  ['Team saves the lantern parade','Dot hangs new lanterns','Tally lights the path','Leo polishes a crown','flag','key','crown']
];
const cast=[['Leo','Dot','Fennel'],['Dot','Fennel','Leo'],['Leo','Dot','Tally'],['Fennel','Leo','Dot'],['Dot','Tally','Leo']];
const props=[
  ['timber','rail'],['pie','bowl'],['drum','stand'],['seed','water'],['lamp','candle']
];
const pictures={
  timber:'<path fill="#d59346" d="M5 24L45 7L53 24L12 41ZM11 43L51 26L59 43L19 60Z"/><path stroke="#9f5529" d="M15 27L38 17M24 46L42 38"/><path d="M42 15l1 2M17 33l1 2M49 34l1 2M22 51l1 2"/>',
  rail:'<path stroke="#a2502c" stroke-width="8" d="M12 6V56M52 6V56"/><path fill="#efb163" d="M4 13H60V23H4ZM4 34H60V44H4Z"/><path d="M11 17v2M51 17v2M11 38v2M51 38v2"/>',
  pie:'<path fill="#9ed6ed" d="M3 31L11 52Q32 61 53 52L61 31Z"/><ellipse fill="#ffa844" cx="32" cy="30" rx="29" ry="15"/><path d="M10 23Q19 24 25 42M23 17L42 43M38 18L54 36M51 21L25 42M37 17L11 36" stroke="#a74142"/>',
  bowl:'<path stroke="#f2b464" stroke-width="8" d="M48 6L28 41"/><path fill="#4fbacd" d="M4 26H60Q57 54 32 56T4 26Z"/><path stroke="#ffe462" d="M11 36H54"/><path fill="#fbe1ac" d="M5 27Q19 12 34 23Q41 17 58 27Z"/>',
  stand:'<path d="M31 32V55M16 60L31 51L46 60"/><path fill="#fff2c3" d="M6 6H57V42H6Z"/><path d="M23 30V16L43 12V27" stroke-width="4"/><circle cx="19" cy="30" r="5"/><circle cx="39" cy="27" r="5"/>',
  seed:'<path fill="#ac5d38" d="M4 49Q26 31 60 49L56 56H7Z"/><path stroke="#3e975c" stroke-width="5" d="M32 45V23"/><path fill="#8ada57" d="M32 31Q3 33 6 10Q32 10 32 31ZM33 24Q34 4 58 6Q58 28 33 24Z"/>',
  water:'<path fill="#61cafe" d="M31 4Q11 28 11 40A21 21 0 0 0 53 40Q53 29 31 4Z"/><path fill="none" stroke="white" stroke-width="5" d="M25 27Q14 44 28 49"/>',
  lamp:'<path d="M21 16Q30 -5 43 16M32 50V62"/><ellipse fill="#e95042" cx="32" cy="32" rx="23" ry="21"/><ellipse fill="#ffb23c" cx="32" cy="32" rx="12" ry="20"/><path fill="#fed355" d="M20 46H44V54H20ZM20 10H44V18H20Z"/>',
  candle:'<path fill="#fdde37" d="M32 3Q14 27 32 28T32 3Z"/><path fill="#fff5c8" d="M24 28H40V51H24Z"/><path fill="#e79934" d="M6 48H58Q51 60 32 60T6 48Z"/>'
};
function photoProp(id){
  return pictures[id]?'<svg aria-hidden="true" viewBox="0 0 64 64"><g stroke="#412039" stroke-width="2.7" stroke-linejoin="round" stroke-linecap="round">'+pictures[id]+'</g></svg>':prop(id);
}
const slots=['Headline','Detail A','Detail B','Sidebar'];
export function round(){
  return stories.map(([headline,a,b,c,,,other],k)=>({k,cue:'step'+k,photos:[headline,a,b,c],other,
    order:[[2,0,3,1],[1,3,2,0],[3,2,0,1],[2,1,3,0],[1,0,2,3]][k],intro:'Frame the whole story, two supporting details and a sidebar.'}));
}
export function layout(page){
  if(page.includes(null))return page.indexOf(null);
  if(page[0]!==0)return 0;
  return page[3]!==3?3:-1;
}
function art(l,id){
  if(!id)return actor(cast[l.k][0],'follow')+actor(cast[l.k][1],'follow');
  const pic=id===3?l.other:props[l.k][id-1];
  return actor(cast[l.k][id-1],'follow')+'<i aria-hidden="true">'+(photoProp(pic))+'</i>';
}
function create(ctx){
  const {l,$,all,host,api,controls,animate,pause,finish}=ctx;
  const page=[null,null,null,null];let pos=0,slot=0;
  host.innerHTML='<div class="fk-world hh-world"><div class="hh-article">'+l.order.filter(i=>i!==0).map(i=>l.photos[i]).join('. ')+'.</div>'+
    '<div class="hh-frame"><div></div><b></b></div>'+
    '<div class="bk-kit"><button data-fk="prev">← Pan</button><button data-fk="snap" data-token="Photo">Capture</button><button data-fk="next">Pan →</button></div>'+
    '<div class="hh-paper">'+slots.map((s,i)=>'<button data-fk="slot" data-i="'+i+'"><b>'+s+'</b><span></span></button>').join('')+'</div>'+
    '<div class="gm-note" role="status"></div></div>'+controls('Print page');
  const cells=all('[data-fk=slot]'),frame=$('.hh-frame div'),shutter=$('[data-fk=snap]');
  function focus(){
    const id=l.order[pos];
    frame.innerHTML=art(l,id);animateCast(frame,api.reduced);
    $('.hh-frame b').textContent=(pos+1)+' / 4 · '+l.photos[id];
    animate(frame,[{translate:'30% 0',opacity:.4},{translate:'0 0',opacity:1}],460);
    animate(frame.querySelector('i'),[{translate:'0 0'},{translate:'0 -24%',rotate:'-18deg'},{translate:'0 0'}],1200,{iterations:2});
  }
  function draw(msg){
    cells.forEach((b,i)=>{
      b.setAttribute('aria-pressed',i===slot);
      const id=page[i],caption=b.querySelector('span');
      caption.textContent=l.photos[id]||'＋';
      if(id)caption.insertAdjacentHTML('afterbegin',photoProp(id===3?l.other:props[l.k][id-1]));
      b.classList.remove('gm-warn');
    });
    $('.gm-note').textContent=msg||'Pan to a scene. Capture for '+slots[slot]+'. Tap another space to change it.';
  }
  function snap(i){
    const id=l.order[pos],old=page.indexOf(id);
    if(old>=0)page[old]=page[i];
    page[i]=id;slot=page.includes(null)?page.indexOf(null):i;
    api.sound.click();focusMark(ctx,cells[i]);animate(frame,[{filter:'brightness(5)'},{filter:'none'}],340);
    draw(page.includes(null)?undefined:'Four photos set. Check the headline and the sidebar.');
  }
  function pan(d){pos=(pos+d+4)%4;api.sound.tick();focus()}
  const clear=slide(ctx,shutter,'[data-fk=slot]',b=>snap(+b.dataset.i));
  focus();draw();
  return {
    action(a,b){
      if(a==='slot'){slot=+b.dataset.i;draw()}
      if(a==='snap')snap(slot);
      if(a==='prev'||a==='next')pan(a==='prev'?-1:1);
    },
    key(e){if(!['ArrowLeft','ArrowRight'].includes(e.key))return false;api.touch();pan(e.key==='ArrowLeft'?-1:1);return true},
    check(){
      const err=layout(page);
      if(err>=0){
        slot=err;
        const msg=page[err]===null?'Fill the empty space.':err===0?'A single detail leaves out part of the story.':'Move the unrelated moment to the sidebar.';
        draw(msg);cells[err].classList.add('gm-warn');api.miss(msg,l.photos[0]);return;
      }
      animate($('.hh-paper'),[{scale:.72,rotate:'-9deg'},{scale:1,rotate:'0deg'}],680);
      pause(700,()=>finish(l.photos[0]));
    },
    demo(auto){focusMark(ctx,shutter);if(!auto){pan(1);api.say('Pan to a scene, tap the page space, then capture. Reusing a photo swaps spaces.')}},
    hint(show){
      if(show){page.splice(0,4,0,1,2,3);draw('Ready to print.')}
      api.say(l.photos[0]+'. Save “'+l.photos[3]+'” for the sidebar.');
    },stop:clear
  };
}
export function launchQuest(c,q,cb){
  return mini(c,q,cb,{round,unit:'Issue',goal:'Frame the news of the fair.',place:'Festival Gazette',skill:'Main idea and details',
    blurb:'Four photographs. One front page.',rules:['Pan through the scene. Capture the big idea, two details and one unrelated moment.',
      'Tap a page space before capturing or drag Capture to it. Using a photo twice swaps it with the old one.'],ending:'Five front pages are on the stands!',create});
}
