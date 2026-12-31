import {launchAdventure} from './adventure.mjs';
import {field} from './field-kit.mjs';
import {keyboard,bind,diff,edit,strip,nudge} from './type-workshop.mjs';
import {actor,animateCast} from './adventure-cast.mjs';
import {prop} from './grammar-kit.mjs';

const chapters=[
  ['Copy desk','Headlines','Copy each headline with its capitals and spaces.'],
  ['Type case','Proofreading','Find the damaged letter. Use arrows and Backspace or Delete to repair it.'],
  ['Proof room','Punctuation','Insert the missing marks without rebuilding the line.'],
  ['Layout desk','Line order','Use Up and Down to select a line. Hold Shift with an arrow to move it.'],
  ['Press run','Final edition','Match the lines, repair the errors and move the fold past the longest line.']
];
const stories=[
  ['Fair Day','Raise the flag.','The fair is open!','flag'],
  ['New Hats','Try a blue hat.','Does it fit?','hat'],
  ['Key Found','Is it yours?','Ask Dot, please.','key'],
  ['Drum Call','Listen, Leo!','The band is here.','drum'],
  ['Royal News','Find the crown.','Who will wear it?','crown']
];
export function round(c){
  return stories.map(([title,a,b,pic],k)=>{
    const target=c===0?[title]:c===1?[a]:c===2?[b]:[title,a,b];
    const rows=target.slice();
    if(!c)rows[0]='';
    if(c===1){
      const pos=2+k;
      rows[0]=a.slice(0,pos)+(k%2?'':'x')+a.slice(pos+1);
    }
    if(c===2)rows[0]=b.replace(/[!?,.]/g,'');
    if(c===4){
      rows[1]=a.slice(0,-1);
      rows[2]=b.slice(0,1)+'x'+b.slice(2);
    }
    if(c>=3){
      if(k%3===0)rows.push(rows.shift());
      if(k%3===1)rows.reverse();
      if(k%3===2)rows.unshift(rows.pop());
    }
    const width=Math.max(...target.map(s=>s.length));
    return {c,k,pic,rows,target,width,name:title,cue:'chapter'+c,chapterGuide:true,intro:chapters[c][2]};
  });
}
export function proof(l,rows,fold){
  for(let i=0;i<rows.length;i++){
    const at=diff(rows[i],l.target[i]);
    if(at>=0)return {i,at,why:'Line '+(i+1)+' differs from the copy.'};
    if(l.c===4&&rows[i].length>fold)return {i,at:fold,why:'The fold cuts line '+(i+1)+'. Widen the column.'};
  }
  return null;
}
function create(ctx){
  const {host,l,$,all,api,animate,pause,controls,finish}=ctx;
  const rows=l.rows.slice(),layout=l.c>=3,final=l.c===4;
  let i=0,pos=rows[0].length,fold=final?l.width-3:24;
  const tools=layout?'<div class="bk-kit"><button data-fk="up">Move ↑</button><button data-fk="down">Move ↓</button>'+
    (final?'<button data-fk="narrow">Narrow</button><button data-fk="more">Widen</button>':'')+'</div>':'';
  host.innerHTML='<div class="fk-world kw-world ph-world"><div class="ph-desk"><section><b>Copy</b>'+l.target.map(s=>'<div>'+s+'</div>').join('')+'</section>'+
    '<section class="ph-sheet">'+prop(l.pic)+rows.map((_,j)=>'<button data-fk="line" data-i="'+j+'" aria-label="Edit line '+(j+1)+'"></button>').join('')+'</section></div>'+
    tools+'<div class="gm-note" role="status"></div>'+(l.c===3?'':keyboard({punct:true,shift:true}))+
    '<div class="ph-reader" hidden>'+actor('Dot')+'</div></div>'+controls(final?'Deliver':'Proof','<button data-fk="find">Find slip</button>');
  const lines=all('[data-fk=line]');
  function draw(msg){
    lines.forEach((el,j)=>{
      el.setAttribute('aria-pressed',i===j);
      el.innerHTML=j===i?strip(rows[j],pos,l.target[j],true):'';
      if(j!==i)el.textContent=rows[j];
      el.classList.toggle('ph-cut',final&&rows[j].length>fold);
      el.style.setProperty('--fold',fold+'ch');
    });
    $('.gm-note').textContent=msg||'Line '+(i+1)+' · Cursor '+pos+(final?' · Column '+fold+' characters':'')+(layout?' · Select a line, then move it.':' · Match the copy.');
  }
  function select(j,moving=false){
    if(j<0||j>=rows.length)return;
    if(moving){[rows[i],rows[j]]=[rows[j],rows[i]];api.sound.whoosh();nudge(ctx,lines[j])}
    i=j;pos=rows[i].length;draw();
  }
  function stroke(key){
    if(l.c===3)return;
    if(key.length===1&&!/^[a-zA-Z ,.!?]$/.test(key))return;
    [rows[i],pos]=edit(rows[i],pos,key,24);api.sound.tick();draw();
  }
  function find(mark){
    const e=proof(l,rows,fold);
    if(!e){draw('Ready for the press.');return}
    i=e.i;pos=e.at;draw(e.why);nudge(ctx,lines[i]);
    if(mark)api.miss(e.why,'Compare with “'+l.target[i]+'”.');
  }
  const input=bind(ctx,stroke,{extra(e){
    if(!layout||!['ArrowUp','ArrowDown'].includes(e.key))return false;
    api.touch();select(i+(e.key==='ArrowUp'?-1:1),e.shiftKey);return true;
  }});
  draw();
  return {...input,
    action(a,b){
      if(a==='type')input.press(b);
      if(a==='line')select(+b.dataset.i);
      if(a==='up'||a==='down')select(i+(a==='up'?-1:1),true);
      if(a==='find')find(false);
      if(a==='narrow'||a==='more'){fold=Math.max(6,Math.min(24,fold+(a==='narrow'?-1:1)));draw()}
    },
    check(){
      if(proof(l,rows,fold)){find(true);return}
      const paper=$('.ph-sheet');
      api.sound.place();
      if(final){
        $('.ph-reader').hidden=false;animateCast(host,api.reduced);
        animate(paper,[{transform:'none'},{transform:'perspective(350px) rotateX(70deg) scale(.72)'},{transform:'translate(-30%,50%) scale(.47) rotate(-11deg)'}],1190,{fill:'forwards'});
      }else animate(paper,[{scale:1},{scale:'1 .65'},{scale:1,filter:'brightness(1.4)'}],630);
      pause(final?1310:680,()=>finish(rows.join(' ')));
    },
    hint(show){
      if(show){rows.splice(0,rows.length,...l.target);pos=rows[i].length;fold=l.width;draw('Ready for the press.')}
      else find(false);
      api.say(l.target.join(' / ')+(final?' · At least '+l.width+' columns.':''));
    },
    demo(auto){nudge(ctx,lines[i]);if(!auto)api.say(l.intro)}
  };
}
export function launchQuest(c,q,cb){
  return launchAdventure(c,q,cb,{chapters,unit:'Proof',round,
    goal:'Take five festival stories from copy to delivery.',completed:chapters.map(([name])=>name+' work filed.'),
    endTitle:'Editor in chief',ending:'Your festival edition is in the hands of its readers.',
    rules:c=>[chapters[c][2],c>=3?'Tap a line and Move, or use Shift with Up or Down. Compare with the copy above.':'Type with the keyboard or on-screen keys. Find slip moves to the first mismatch.'],
    mount:(host,l,api)=>field(host,l,api,create)});
}
