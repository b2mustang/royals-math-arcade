import {mini} from './field-kit.mjs';
import {slide,focusMark} from './grammar-kit.mjs';
import {actor,animateCast} from './adventure-cast.mjs';

// 84 bands of RMS amplitude per order, taken from the five recorded prompts.
const waves=[
  "028bbbaaa95219dff312cedca985354211110001116cddbbbceeddc87542118abefeeeccb97221113111",
  "02578ddddcccb986654421110010111110100111439ffdcb8446653028b51567cefedca9876555442110",
  "0554acbaa9876543110001001011328bab9611252116bdffd68cbaa99aaba6125998418bba7541010211",
  "13787eede72ee963ddcbbdcb86319cbba961113111101011101101110011223efeda9aca999887654311",
  "1357bddccdcba8411011111111113cededc929dfedba9531136bffedcccda5117aceeddedcb985102411"
];
export function round(){
  return [
    ['Bring apples buns and milk',[1],2,[1,2,4],null],
    ['Leo pass the pie',[0],null,[3],0],
    ['Tea cake and jam for Dot',[0],1,[0,1,3],null],
    ['Save a bun Dot for Leo',[2,3],null,[2],3],
    ['Leo bring bread jam and milk',[0,2],3,[2,3,5],0]
  ].map(([line,need,optional,food,guest],k)=>({words:line.split(' '),need,optional,food,guest,k,cue:'step'+k,
    intro:['Separate the three items.','Call Leo by name.','Make three plates for Dot.','Ask Dot to save a bun for Leo.','Call Leo and separate the three items.'][k]}));
}
export function order(l,marks){
  const extra=[...marks].find(i=>!l.need.includes(i)&&i!==l.optional);
  const missing=l.need.find(i=>!marks.has(i));
  const addressed=l.guest!==null&&marks.has(l.guest)&&(l.guest===0||marks.has(l.guest-1));
  const groups=[];
  for(const i of l.food){
    if(!groups.length||marks.has(i-1)||l.words[i-1]==='and')groups.push([]);
    groups.at(-1).push(i);
  }
  return {extra,missing,addressed,groups,done:extra===undefined&&missing===undefined};
}
export function sentence(l,m){
  return l.words.map((s,i)=>s+(m.has(i)?',':'')).join(' ')+'.';
}
function dish(word){
  const art={
    apples:'<path fill="#e34138" d="M24 14C-5 0 2 51 24 43C46 51 53 0 24 14Z"/><path fill="#6dc858" d="M23 13Q24 0 40 5Q35 16 23 13Z"/>',
    bun:'<path fill="#e9983b" d="M3 32Q3 6 24 8Q45 6 45 32Q24 44 3 32Z"/><path fill="none" stroke="#ffe8a0" d="M13 14L20 23M23 11L30 20"/>',
    milk:'<path fill="#fff9e2" d="M16 6H32V14L38 21V43H10V21L16 14Z"/><path fill="#45bdda" d="M10 24H38V36H10ZM15 4H33V11H15Z"/>',
    pie:'<path fill="#d28939" d="M3 23Q25 -4 45 23L38 39H10Z"/><path stroke="#fff2ad" d="M5 24H43M17 13L21 18M27 13L31 18"/>',
    tea:'<circle cx="37" cy="25" r="9" fill="#ffcf61"/><path fill="#a2e3db" d="M3 14H37Q37 42 20 40Q3 42 3 14Z"/><ellipse cx="20" cy="15" rx="17" ry="4" fill="#904421"/>',
    cake:'<path fill="#ffdb91" d="M4 19L35 7L44 17V40H4Z"/><path fill="#f97790" d="M4 17H44V23H4ZM4 29H44V33H4Z"/><circle cx="27" cy="10" r="6" fill="#e84140"/>',
    jam:'<rect x="9" y="10" width="30" height="32" rx="8" fill="#bc3556"/><path fill="#ffda68" d="M8 5H40V14H8ZM9 22H39V33H9Z"/>'
  };
  return '<svg viewBox="0 0 48 48" role="img" aria-label="'+word+'"><g stroke="#48273a" stroke-width="2.4" stroke-linejoin="round">'+(art[word.toLowerCase()]||art.bun)+'</g></svg>';
}
function create(ctx){
  const {l,host,api,$,all,animate,pause,finish,controls}=ctx;
  const marks=new Set();
  const guest=l.guest===null?'Dot':l.words[l.guest];
  host.innerHTML='<div class="fk-world cf-world"><div class="fk-sign">'+l.intro+'</div>'+
    '<div class="cf-counter"><div>'+actor('Fennel')+'</div><section></section><div>'+actor(guest)+'<b>'+guest+'</b></div></div>'+
    '<div class="cf-order"><div class="cf-wave" aria-hidden="true">'+[...waves[l.k]].map(v=>'<i style="height:'+(2+parseInt(v,16)*2)+'px"></i>').join('')+'</div>'+
    '<div class="cf-words">'+l.words.map((w,i)=>i===l.words.length-1?'<span>'+w+'.</span>':'<button data-fk="comma" data-token="," data-i="'+i+'" aria-label="Comma after '+w+'">'+w+'<b></b></button>').join('')+'</div></div>'+
    '<div class="gp-tune"><button data-fk="pause" data-token=",">, Pause</button><button data-fk="clear">Clear</button></div>'+
    '<div class="gm-proof"></div><div class="gm-note" role="status"></div></div>'+controls('Serve');
  const words=all('[data-fk=comma]'),counter=$('.cf-counter'),plates=$('.cf-counter section'),spoon=$('[data-fk=pause]');
  animateCast(host,api.reduced);
  function paint(msg){
    const r=order(l,marks);
    words.forEach((b,i)=>{
      b.setAttribute('aria-pressed',marks.has(i));b.querySelector('b').textContent=marks.has(i)?',':'·';
      b.classList.remove('gm-warn');
    });
    plates.innerHTML=r.groups.map(g=>'<div>'+g.map(i=>dish(l.words[i])).join('')+'</div>').join('');
    counter.classList.toggle('cf-call',r.addressed);
    counter.querySelector('b').textContent=guest+(r.addressed?'!':'');
    $('.gm-proof').textContent=sentence(l,marks);
    $('.gm-note').textContent=msg||'Tap a word for a comma after it. Drag a comma to move it.';
    if(r.done&&l.optional!==null){
      const alt=new Set(marks);if(!alt.delete(l.optional))alt.add(l.optional);
      $('.gm-note').textContent='Also correct · '+sentence(l,alt);
    }
  }
  function place(b,from){
    const i=Number(b.dataset.i);
    if(from!==undefined){marks.delete(from);marks.add(i)}
    else if(!marks.delete(i))marks.add(i);
    api.sound.tick();paint();focusMark(ctx,b);
    for(const plate of plates.children)animate(plate,[{translate:'-12% 0',opacity:.5},{translate:'0 0',opacity:1}],270);
  }
  const clean=[spoon,...words].map((b,i)=>slide(ctx,b,'[data-fk=comma]',to=>place(to,i&&marks.has(i-1)?i-1:-1)));
  paint();
  return {
    action(a,b){
      if(a==='clear'){marks.clear();paint()}
      if(a==='comma')place(b);
      if(a==='pause'){focusMark(ctx,words[0]);paint('Drag the pause onto a word or tap a word to mark the gap after it.')}
    },
    check(){
      const r=order(l,marks);
      animate(plates,[{translate:'0 0'},{translate:'15% -12%'},{translate:'0 0'}],710);
      api.sound.place();
      pause(750,()=>{
        if(r.done){finish(sentence(l,marks));return}
        const bad=r.extra??r.missing;
        const msg=r.extra!==undefined?'Lift the comma after “'+l.words[bad]+'”.':
          l.guest!==null&&!r.addressed?'Set off the name of the person you are speaking to.':'Separate the items sharing a plate.';
        paint(msg);words[bad].classList.add('gm-warn');api.miss(msg,'Check the gap after '+l.words[bad]+'.');
      });
    },
    hint(show){
      if(show){marks.clear();l.need.forEach(i=>marks.add(i));paint('Ready to serve.')}
      api.say(sentence(l,new Set(l.need)));
    },
    demo(auto){
      animate(spoon,[{translate:'0 0'},{translate:'-24% -100%'},{translate:'0 0'}],1200);
      if(!auto)api.say('Hear replays the order. Mark the items in the list or the name being called.');
    },stop(){clean.forEach(fn=>fn())}
  };
}
export function launchQuest(c,q,cb){
  return mini(c,q,cb,{round,unit:'Order',goal:'Serve five spoken orders.',place:'The Comma Café',skill:'Lists and direct address',
    blurb:'One pause can change who hears an order.',rules:['Hear replays the order. Drag a pause onto a word or tap it to add a comma just after it.',
      'Separate list items and set off the name you call. In these lists a comma before and is optional.'],ending:'Every order reached the right table!',create});
}
