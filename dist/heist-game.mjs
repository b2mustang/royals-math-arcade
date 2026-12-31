import {mini} from './field-kit.mjs';
import {slide,prop,focusMark} from './grammar-kit.mjs';

export function round(){
  return [
    ['do not','don’t',3,3,'Make “do not” shorter.','I ___ know.',''],
    ['I am','I’m',1,1,'Squeeze “I am” into one word.','___ ready.',''],
    ['fox','fox’s',-1,3,'One fox owns the key.','The ___ key','key'],
    ['hat','hats',-1,-1,'Count three hats. Nobody owns anything here.','Three ___','hat'],
    ['dogs','dogs’',-1,4,'Two dogs share a ball.','The ___ ball','ball']
  ].map(([type,answer,out,seal,intro,phrase,pic],k)=>({type,answer,out,seal,intro,phrase,pic,k,cue:'step'+k,
    letters:type.replace(' ',''),add:k===2||k===3}));
}
export function proof(l,out,seal,extra){
  const word=[...l.letters].filter((_,i)=>i!==out).join('')+(extra?'s':'');
  return seal<0?word:word.slice(0,seal)+'’'+word.slice(seal);
}
function create(ctx){
  const {l,$,all,host,api,animate,pause,finish,controls}=ctx;
  let out=-1,seal=-1,extra=false;
  const compact=l.out>=0;
  const blanks=l.letters.length+(l.add?1:0);
  host.innerHTML='<div class="fk-world gm-shop"><div class="fk-sign">'+l.intro+'</div>'+
    '<div class="gh-machine"><div class="gh-stock">'+(compact?'Eject a letter':l.add?'Slide in the s':'Seal the owners')+'</div>'+
    '<div class="gh-types">'+[...l.letters].map((v,i)=>'<button data-fk="pop" data-i="'+i+'" aria-label="Letter '+(i+1)+' '+v+'" '+(compact?'':'disabled')+'>'+v+'</button>').join('')+
    (l.add?'<button data-fk="add" data-token="s" aria-label="Slide s">+ s</button>':'')+'</div>'+
    '<div class="gh-press"><div class="gh-bar"></div><div class="gh-bed">'+Array.from({length:blanks},(_,i)=>'<button data-fk="seal" data-i="'+(i+1)+'"></button>').join('')+'</div></div>'+
    '<div class="gh-tools"><button data-fk="return" class="gh-tray"></button><button data-fk="stamp" data-token="’">’ Stamp</button></div></div>'+
    '<div class="gm-proof">'+(l.pic?prop(l.pic).repeat(l.pic==='hat'?3:1):'')+'<span></span></div><div class="gm-note" role="status"></div></div>'+controls('Print');
  const keys=all('[data-fk=pop]'),gaps=all('[data-fk=seal]'),tray=$('.gh-tray'),stamp=$('[data-fk=stamp]'),s=$('[data-fk=add]');
  const tip=compact?'Tap a silver letter to eject it or drag it to the tray.':l.add?'Slide in s.':'Both dogs own the ball.';
  function paint(msg){
    const plain=proof(l,out,-1,extra);
    keys.forEach((b,i)=>b.setAttribute('aria-pressed',i===out));
    if(s){s.textContent=extra?'− s':'+ s';s.setAttribute('aria-pressed',extra)}
    gaps.forEach((b,i)=>{
      b.hidden=i>=plain.length;
      b.setAttribute('aria-label','Stamp after '+plain.slice(0,i+1));
      b.setAttribute('aria-pressed',seal===i+1);
      b.innerHTML=(plain[i]||'')+'<b>'+(seal===i+1?'’':'·')+'</b>';
    });
    tray.hidden=!compact;tray.textContent=out<0?'Tray':'Return '+l.letters[out];
    const print=compact&&out===-1&&seal===-1?l.type:proof(l,out,seal,extra);
    $('.gm-proof span').textContent=l.phrase.replace('___',print);
    $('.gm-note').textContent=msg||'Tap a brass letter to stamp just after it. Tap again to lift.';
  }
  function action(a,b){
    const n=Number(b.dataset.i);
    if(a==='stamp'){focusMark(ctx,gaps.find(g=>!g.hidden));paint('Drag the stamp onto a brass letter or tap the letter.');return}
    if(a==='pop'||a==='return'){
      api.sound.pop();
      if(a==='return'&&out===-1){paint(tip);return}
      out=a==='return'||out===n?-1:n;seal=-1;
      const key=keys[out<0?Number(b.dataset.i):out];
      if(key){
        const a=key.getBoundingClientRect(),z=tray.getBoundingClientRect();
        const tile=document.createElement('span');
        tile.className='gm-token';tile.textContent=key.textContent;
        tile.style.left=(a.left+a.width/2)+'px';tile.style.top=(a.top+a.height/2)+'px';host.append(tile);
        animate(tile,[{translate:'0 0'},{translate:(z.left+z.width/2-a.left-a.width/2)+'px '+(z.top-a.top)+'px',rotate:'38deg'}],390);
        if(api.reduced)tile.remove();else ctx.later(()=>tile.remove(),390);
      }
    }
    if(a==='add'){api.sound.tick();extra=!extra;seal=-1}
    if(a==='seal'){
      api.sound.place();seal=seal===n?-1:n;
      animate(b,[{translate:'0 -12px'},{translate:'0 3px'},{translate:'0 0'}],330);
    }
    animate($('.gh-bed'),[{scale:'.82 1'},{scale:'1 1'}],290);
    paint();
  }
  const clean=[slide(ctx,stamp,'[data-fk=seal]',b=>action('seal',b))];
  if(compact)keys.forEach(b=>clean.push(slide(ctx,b,'.gh-tray',()=>action('pop',b))));
  if(s)clean.push(slide(ctx,s,'.gh-bed',()=>{if(!extra)action('add',s)}));
  paint(tip);
  return {action,
    check(){
      api.sound.tone(170,.22,'triangle',.07,64);
      const word=proof(l,out,seal,extra);
      animate($('.gh-bar'),[{translate:'0 0'},{translate:'0 29px'},{translate:'0 0'}],480);
      animate($('.gm-proof'),[{scale:.88,opacity:.5},{scale:1,opacity:1}],670);
      pause(690,()=>{
        if(word===l.answer){finish(l.phrase.replace('___',word));return}
        const reason=out!==l.out?'Find the letter lost from “'+l.type+'”.':extra!==l.add?'Slide the s into place.':
          l.k===3?'A plain plural takes no apostrophe.':compact?'Mark the missing letter.':l.k===2?'One owner needs ’s.':'Both dogs own it. Stamp after the plural.';
        paint(reason);api.miss(reason,'Try printing '+l.answer+'.');
      });
    },
    hint(show){
      if(show){out=l.out;extra=l.add;seal=l.seal;paint('Ready to print.')}
      api.say('Print “'+l.answer+'”. '+(compact?'Eject letter '+(l.out+1)+'.':l.intro));
    },
    demo(auto){
      focusMark(ctx,compact?keys[0]:s||stamp);
      animate(stamp,[{translate:'0 0'},{translate:'-35% -95%'},{translate:'0 0'}],1300);
      if(!auto)api.say(tip+' Stamp after a brass letter if needed.');
    },stop(){clean.forEach(fn=>fn())}
  };
}
export function launchQuest(c,q,cb){
  return mini(c,q,cb,{round,unit:'Print',goal:'Rescue the missing marks.',place:'Royal Print Shop',skill:'Apostrophes',
    blurb:'A runaway mark has scrambled the type.',rules:['Tap a metal letter to eject it, or slide in an s. The tray puts a letter back.',
    'Stamp just after a brass letter if the word needs it. Print your proof.'],ending:'Five clean prints for the palace!',create});
}
