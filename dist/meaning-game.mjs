import {mini} from './field-kit.mjs';
import {slide,focusMark} from './grammar-kit.mjs';

const sets=[
 ['bark','The dog gave a sharp bark at the gate.','dog','gave a sharp','sound','tree covering','dog','tree'],
 ['bat','A bat flew out of the cave at dusk.','flew','cave','flying mammal','sports equipment','bat','club'],
 ['bank','We sat on the bank beside the river.','river','beside the river','river edge','place for savings','river','bank'],
 ['ring','A golden ring shone on her finger.','finger','golden','jewelry','bell sound','ring','bell'],
 ['crane','The crane lifted the beam onto the roof.','lifted the beam','beam','lifting machine','long-legged bird','crane','bird']
];
export function round(){
  return sets.map(([word,text,a,b,meaning,other,left,right],k)=>({word,words:text.split(' '),clues:[a,b],labels:[meaning,other],
    icons:[left,right],k,cue:'step'+k,intro:text}));
}
const glyph={
  dog:'<path fill="#d58041" d="M23 38Q22 13 53 22L63 39H89Q89 65 50 62V83H18Z"/><path fill="#7d432b" d="M36 25Q14 10 9 60Q29 72 36 25Z"/><circle cx="47" cy="34" r="4"/><circle cx="85" cy="41" r="5"/><path d="M75 25L83 11M90 28L98 22"/>',
  tree:'<path fill="#945333" d="M34 32H62L64 75L82 90H16L35 75Z"/><path fill="#4eb383" d="M30 52Q0 55 15 20Q35 1 52 12Q84 1 88 31Q94 51 67 49L49 40Z"/><path d="M41 58V73M54 46V69"/>',
  bat:'<path fill="#564587" d="M7 25Q24 18 41 42L39 20L50 32L62 20L61 41Q79 17 95 25Q82 43 91 58Q70 48 61 70L50 81L36 68Q25 49 9 59Q18 43 7 25Z"/><path stroke="#ffd879" d="M43 42H47M54 42H58"/>',
  club:'<path fill="#df8d46" d="M12 82L36 52L68 9Q90 0 92 22L51 58L19 89Z"/><circle fill="white" cx="72" cy="75" r="16"/><path stroke="#c4362f" d="M69 60Q59 75 72 89"/>',
  river:'<path fill="#73ad42" d="M5 42L45 13L95 42V89H5Z"/><path fill="#4eaff2" d="M50 33Q100 54 52 63Q20 75 82 90H9Q0 70 42 59Q75 51 50 33Z"/>',
  bank:'<path fill="#f0cd88" d="M9 32L50 6L91 32ZM10 80H90V90H10Z"/><path stroke="#b67948" stroke-width="12" d="M22 40V74M50 40V74M78 40V74"/><circle cx="50" cy="22" r="6" fill="#ffce48"/>',
  ring:'<circle cx="50" cy="57" r="29" stroke="#e6982b" stroke-width="11"/><path fill="#45e2e9" d="M26 19L36 7H64L74 19L50 37Z"/>',
  bell:'<circle fill="#ffa241" cx="50" cy="76" r="11"/><path fill="#ffc644" d="M13 74Q27 62 26 39Q30 12 50 12T74 39Q73 62 87 74Z"/><path d="M10 25L5 44M90 25L95 44"/>',
  crane:'<path fill="#e99d21" d="M12 88L20 9H33L41 88ZM5 19H94V29H5Z"/><path d="M74 29V57Q86 73 65 64"/><path stroke="#993f24" stroke-width="8" d="M55 70H96"/>',
  bird:'<path d="M33 61V93M50 61V93"/><path fill="#fffdfa" d="M5 42L44 49Q63 46 57 23Q54 9 71 10Q90 19 72 29L69 53Q52 91 5 42Z"/><path fill="#ec9725" d="M77 16L98 23H77Z"/><circle cx="68" cy="18" r="3"/>'
};
const icon=id=>'<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="#392344" stroke-linejoin="round" stroke-linecap="round" stroke-width="4">'+glyph[id]+'</g></svg>';
export function clue(l,a,b){
  if(a===null||b===null)return '';
  return l.words.slice(Math.min(a,b),Math.max(a,b)+1).join(' ').replace(/[.]/g,'');
}
export function supported(l,value){
  return l.clues.some(c=>(' '+value+' ').includes(' '+c+' '))&&value.split(' ').length<=4&&!value.split(' ').includes(l.word);
}
function create(ctx){
  const {host,l,$,all,api,animate,pause,controls,finish}=ctx;
  const slots=[null,null],order=l.k%2?[0,1]:[1,0];
  let a=null,b=null,held=null,face=l.k%2;
  host.innerHTML='<div class="fk-world mm-gallery"><div class="fk-sign">Two meanings of “'+l.word+'”</div>'+
    '<div class="mm-text">'+l.words.map((w,i)=>'<button data-fk="clue" data-i="'+i+'">'+w+'</button>').join('')+'</div>'+
    '<div class="mm-pair">'+[0,1].map(i=>'<button data-fk="glass" data-i="'+i+'"></button>').join('')+'</div>'+
    '<div class="bk-kit">'+order.map(i=>'<button data-fk="hold" data-token="'+l.icons[i]+'" data-i="'+i+'">'+icon(l.icons[i])+'<span>'+l.icons[i]+'</span></button>').join('')+
    '<button data-fk="flip">Turn mirror</button></div><div class="gm-note" role="status"></div></div>'+controls('Reflect');
  const glass=all('[data-fk=glass]'),props=all('[data-fk=hold]'),words=all('[data-fk=clue]');
  function draw(){
    words.forEach((el,i)=>el.setAttribute('aria-pressed',a!==null&&i>=Math.min(a,b??a)&&i<=Math.max(a,b??a)));
    props.forEach(el=>el.setAttribute('aria-pressed',held===+el.dataset.i));
    glass.forEach((el,i)=>{
      el.innerHTML='<b>'+(i===face?'✦ Story':'Other meaning')+'</b>'+(slots[i]===null?'<i>+</i>':icon(l.icons[slots[i]]))+
        '<span>'+l.labels[i]+'</span>';
      el.setAttribute('aria-pressed',i===face);el.setAttribute('aria-label','Mirror '+(i+1)+' '+l.labels[i]+(slots[i]===null?' empty':' '+l.icons[slots[i]]));
    });
    $('.gm-note').textContent=held!==null?'Place the picture in a mirror.':slots.includes(null)?'Place both pictures. Tap a picture and a mirror.':
      'Clue · '+(clue(l,a,b??a)||'Tap the first and last word of a short clue.');
  }
  function place(i,id){
    if(slots[1-i]===id)slots[1-i]=slots[i];
    slots[i]=id;held=null;draw();api.sound.place();focusMark(ctx,glass[i]);
  }
  if([1,2].includes(l.k))glass[1].style.order=-1;
  const clean=props.map(el=>slide(ctx,el,'[data-fk=glass]',to=>place(+to.dataset.i,+el.dataset.i)));
  draw();
  return {
    action(n,el){
      const i=+el.dataset.i;
      if(n==='hold')held=held===i?null:i;
      if(n==='glass'&&held!==null){place(i,held);return}
      if(n==='flip'||n==='glass'){
        face=n==='glass'?i:1-face;
        animate($('.mm-pair'),[{scale:'1 1'},{scale:'.12 1'},{scale:'1 1'}],490);
      }
      if(n==='clue'){if(a===null||b!==null){a=i;b=null}else b=i}
      draw();api.sound.tick();
    },
    check(){
      let v=clue(l,a,b??a),msg=slots.includes(null)?'Fill both mirrors.':slots[0]!==0?'The pictures are in the wrong frames.':
        !supported(l,v)?'Mark a clue of one to four words. Leave out “'+l.word+'”.':face?'Turn the mirror to the meaning that fits.':'';
      if(msg){api.miss(msg,'Find “'+l.clues[0]+'”.');$('.gm-note').textContent=msg;return}
      const art=glass[0].querySelector('svg');
      animate(art,[{translate:'0 0'},{translate:'8% -14%',rotate:l.k%2?'18deg':'-10deg'},{translate:'0 0'}],520,{iterations:2});
      pause(1090,()=>finish('“'+v+'” points to '+l.labels[0]+'.'));
    },
    hint(show){
      if(show){
        slots[0]=0;slots[1]=1;face=0;held=null;
        a=l.words.findIndex(w=>w.replace('.','')===l.clues[0].split(' ')[0]);b=a+l.clues[0].split(' ').length-1;draw();
      }
      api.say('Mark “'+l.clues[0]+'”. Turn to '+l.labels[0]+'.');
    },
    demo(auto){focusMark(ctx,props[0]);focusMark(ctx,glass[1]);if(!auto)api.say('Tap a picture and its frame. Highlight the clue and turn the mirror.')},
    stop(){clean.forEach(fn=>fn())}
  };
}
export function launchQuest(c,q,cb){
  return mini(c,q,cb,{round,unit:'Reflection',goal:'Make the glass tell the story.',place:'Mirror Hall',skill:'Words in context',
    blurb:'Each word has two pictures.',rules:['Fit both pictures to their labels. Turn the story mirror to the meaning in the sentence.',
      'Tap a clue word, or tap the first and last words of a short phrase. Reflect to test it.'],ending:'Both sides of the mirror shine!',create});
}
