import {mini} from './field-kit.mjs';
import {slide,focusMark} from './grammar-kit.mjs';

const joints=['so','because','although'];
export function round(){
  return [
    ['the sun came out','the snow melted','sun','snow',0,1,true,'Begin with the sunshine. Show its result.'],
    ['the grass grew','the rain fell','grass','rain',1,2,false,'Begin with the growing grass. Explain why.'],
    ['the parade went on','it rained','flag','rain',2,0,true,'Begin with the parade. Show why it was surprising.'],
    ['the crew fixed the bridge','the cart crossed','bridge','cart',0,2,false,'Start with the repair. Show what happened next.'],
    ['the boat kept sailing','the wind blew hard','boat','wind',2,1,true,'Begin with the boat. Show what made sailing surprising.']
  ].map(([first,last,a,b,target,start,swap,intro],k)=>({clauses:[first,last],art:[a,b],target,start,swap,intro,k,cue:'step'+k}));
}
export function link(l,swap,joint){
  const [left,right]=swap?[1,0]:[0,1],a=l.clauses[left];
  return {left,right,word:joints[joint],direction:!swap,connected:joint===l.target,
    text:a[0].toUpperCase()+a.slice(1)+(joint===0?', ':' ')+joints[joint]+' '+l.clauses[right]+'.'};
}
const icons={
  sun:'<circle cx="50" cy="31" r="20" fill="#ffd448"/><path stroke="#fff1a8" stroke-width="5" d="M50 3V7M50 55V60M75 31H85M15 31H25M25 7L32 14M69 14L76 7M30 48L23 54M69 49L77 55"/>',
  snow:'<ellipse cx="50" cy="51" rx="39" ry="8" fill="#5ccdee"/><path d="M9 48L34 12L52 34L67 15L90 48Z" fill="white"/>',
  rain:'<path fill="#c2d1ea" d="M18 32Q1 12 30 15Q42 -8 61 12Q97 10 86 32Z"/><path d="M23 40L17 52M43 40L37 55M62 40L56 52M82 40L76 55" stroke="#82e2ff" stroke-width="6"/>',
  grass:'<path fill="#98ed64" d="M9 54Q29 53 12 14L40 40L48 7L61 37L86 15L79 54Z"/>',
  flag:'<path d="M28 56V5" stroke="#ffd979" stroke-width="6"/><path fill="#ff6852" d="M29 6Q42 0 55 8T85 7V34Q68 43 55 34T29 33Z"/>',
  bridge:'<path fill="#d09356" d="M7 55V20Q50 -4 93 20V55H75Q52 -2 25 55Z"/><path stroke="#fed669" d="M6 16Q50 -7 94 16"/>',
  cart:'<path fill="#fcac49" d="M12 15H87L76 43H23Z"/><circle cx="28" cy="47" r="10" fill="#552d45"/><circle cx="72" cy="47" r="10" fill="#552d45"/><path stroke="#ffe490" d="M19 27H80"/>',
  boat:'<path fill="#c25832" d="M8 40H92L76 55H25Z"/><path fill="#fff2b2" d="M48 3V37H14ZM53 7V37H83Z"/>',
  wind:'<path fill="none" stroke="#bcf3ff" stroke-width="6" d="M9 19H59C81 19 58 -7 53 10M17 30H81C101 30 84 4 76 19M4 41H52C76 41 52 67 49 50"/>'
};
const picture=id=>'<svg aria-hidden="true" viewBox="0 0 100 64"><g stroke="#442d41" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">'+icons[id]+'</g></svg>';
function create(ctx){
  const {l,host,api,$,all,controls,animate,pause,finish}=ctx;
  let swap=l.swap,joint=l.start;
  host.innerHTML='<div class="fk-world bc-world"><div class="fk-sign">'+l.intro+'</div>'+
    '<div class="bc-valley"><div class="bc-scenes">'+[0,1].map(()=>'<button data-fk="swap"></button>').join('')+'</div>'+
    '<div class="bc-pass"><div class="bc-half"></div><div class="bc-half"></div><div class="bc-wagon">'+picture('cart')+'</div></div>'+
    '<button data-fk="wheel"><i></i><b></b></button></div>'+
    '<div class="gm-proof"></div><div class="gp-tune"><button data-fk="swap">Swap banks</button><button data-fk="turn">Turn hinge</button></div>'+
    '<div class="gm-note" role="status"></div></div>'+controls('Cross');
  const scenes=all('.bc-scenes button'),wheel=$('[data-fk=wheel]'),pass=$('.bc-pass'),wagon=$('.bc-wagon');
  function paint(msg){
    const v=link(l,swap,joint);
    [v.left,v.right].forEach((i,j)=>{
      scenes[j].innerHTML=picture(l.art[i])+'<span>'+l.clauses[i]+'</span>';
      scenes[j].dataset.token=l.clauses[i];
      scenes[j].setAttribute('aria-label','Move '+l.clauses[i]+' to the other bank');
    });
    wheel.querySelector('i').style.rotate=joint*120+'deg';
    wheel.querySelector('b').textContent=v.word;
    wheel.setAttribute('aria-label','Hinge · '+v.word);
    $('.gm-proof').textContent=v.text;
    $('.gm-note').textContent=msg||['so · The result comes second.','because · The reason comes second.','although · One event is surprising given the other.'][joint];
    pass.className='bc-pass';
  }
  function flip(){
    swap=!swap;paint();api.sound.whoosh();
    scenes.forEach((b,i)=>animate(b,[{translate:(i?'-166%':'166%')+' 0',scale:.72},{translate:'0 0',scale:1}],520));
  }
  const clean=scenes.map(b=>slide(ctx,b,'.bc-scenes button',other=>{if(b!==other)flip()}));
  paint();
  return {
    action(a){
      if(a==='swap')flip();
      else{joint=(joint+1)%3;api.sound.tick();paint();focusMark(ctx,wheel)}
    },
    check(){
      const v=link(l,swap,joint);
      const ok=v.direction&&v.connected;
      pass.className='bc-pass '+(ok?'bc-ready':v.direction?'bc-broken':'bc-reverse');
      for(const [j,b] of scenes.entries()){
        const pic=b.querySelector('svg'),id=l.art[j?v.right:v.left];
        const frames=id==='snow'?[{scale:'1 1'},{scale:'1 .32'}]:id==='grass'?[{scale:'1 .3'},{scale:'1 1'}]:
          [{translate:'-8% 0',rotate:'-6deg'},{translate:'9% -12%',rotate:'6deg'},{translate:'0 0'}];
        animate(pic,frames,600,{delay:(joint===1?1-j:j)*440,fill:'forwards'});
      }
      animate(wagon,ok?[{left:'3%'},{left:'85%'}]:[{left:'3%'},{left:'15%'},{left:'3%'}],ok?940:540,{delay:460,fill:'forwards'});
      api.sound.whoosh();
      pause(ok?1510:1080,()=>{
        if(ok){finish(v.text);return}
        const msg=!v.direction?'The events are reversed. '+l.intro:'The hinge stops short. Show '+['a result.','a reason.','a contrast.'][l.target];
        $('.gm-note').textContent=msg;api.miss(msg,'Try “'+joints[l.target]+'”.');
      });
    },
    hint(show){
      if(show){swap=false;joint=l.target;paint('Ready to cross.')}
      api.say(link(l,false,l.target).text);
    },
    demo(auto){
      animate($('.bc-half'),[{rotate:'-33deg'},{rotate:'0deg'},{rotate:'-33deg'}],1220);focusMark(ctx,wheel);
      if(!auto)api.say('Swap the banks to change the order. Turn the hinge to change the meaning.');
    },stop(){clean.forEach(fn=>fn())}
  };
}
export function launchQuest(c,q,cb){
  return mini(c,q,cb,{round,unit:'Bridge',goal:'Link the islands with a sentence.',place:'The Hanging Gardens',skill:'Connecting clauses',
    blurb:'A cart of apples needs a crossing.',rules:['Drag one bank onto the other or tap Swap banks to change which event comes first.',
    'Turn the hinge to show a result, reason or contrast. Cross when the sentence matches the request.'],ending:'The apple cart reached the gardens!',create});
}
