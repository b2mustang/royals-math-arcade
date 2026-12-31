import {mini} from './field-kit.mjs';
import {keyboard,bind,opposite,home,finger,nudge} from './type-workshop.mjs';

const flight=['fjfj','askldj','rfujed','vfmjcd','gfhjty'];
const freight=['FAD','JOL','Fox','Jack','RedBox'];
export function round(kind){
  const lift=kind==='shift-lift';
  return (lift?freight:flight).map((target,k)=>({k,target,lift,cue:'step'+k,intro:lift?
    'Use the opposite Shift for capitals. Release it for lowercase.':'Follow the glowing keys. Return each finger to its home perch.'}));
}
export function accepts(next,key,side,lift){
  if(!lift)return key.toLowerCase()===next;
  return next===key&&(/[A-Z]/.test(key)?side===opposite(next):!side);
}
const bug='<svg viewBox="0 0 60 50" aria-hidden="true"><g stroke="#593651" stroke-width="2"><ellipse fill="#bffffe" cx="14" cy="16" rx="13" ry="8"/><ellipse fill="#bffffe" cx="46" cy="16" rx="13" ry="8"/><ellipse fill="#fff454" cx="30" cy="31" rx="11" ry="15"/><circle fill="#4e3056" cx="30" cy="13" r="11"/><path stroke="#fff" stroke-width="4" d="M25 10v5m10 -5v5"/></g></svg>';
function create(ctx){
  const {l,api,host,$,all,animate,pause,controls,finish}=ctx;
  let pos=0,shift='',last='';
  host.innerHTML='<div class="fk-world kw-world '+(l.lift?'kw-lift':'kw-garden')+'">'+
    '<div class="fk-sign">'+l.target.split('').map(x=>'<span>'+x+'</span>').join('')+'</div>'+
    (l.lift?'<div class="kl-shaft"><b>ABC</b><b>abc</b><div class="kl-deck"><i></i></div><div class="kl-stack"></div></div>':
      '<div class="kf-row">'+[...'asdfjkl;'].map(x=>'<b>'+x+'</b>').join('')+'</div><span class="kf-bug">'+bug+'</span>')+
    '<div class="gm-note" role="status"></div>'+keyboard({shift:l.lift,space:false,arrows:false})+'</div>'+
    controls(l.lift?'Send lift':'Light up');
  const keys=all('[data-key]'),cells=all('.fk-sign span'),deck=$('.kl-deck'),fly=$('.kf-bug');
  const keyFor=c=>keys.find(b=>b.dataset.key===c?.toLowerCase());
  function move(to){
    if(!to)return;
    const r=to.getBoundingClientRect(),g=$('.kw-world').getBoundingClientRect();
    fly.style.left=(r.left-g.left+r.width/2)+'px';fly.style.top=(r.top-g.top+r.height/2)+'px';
  }
  function guide(msg){
    const c=l.target[pos],done=pos===l.target.length;
    cells.forEach((b,i)=>b.className=i<pos?'kw-ok':i===pos?'kw-now':'');
    keys.forEach(b=>{
      b.classList.toggle('kf-here',!l.lift&&l.k<4&&keyFor(c)===b);
      b.classList.toggle('kw-hit',b.dataset.key===last);
    });
    if(l.lift){
      $('.kl-stack').innerHTML=[...l.target.slice(0,pos)].map(x=>'<i>'+x+'</i>').join('');
      deck.querySelector('i').textContent=c||'✓';
    }else{
      const perches=all('.kf-row b');
      perches.forEach((b,i)=>b.classList.toggle('kf-home',c!==undefined&&finger(c)===i));
      move(perches[c?finger(c):3]);
    }
    $('.gm-note').textContent=msg||(done?'Ready! '+(l.lift?'Send the lift.':'Light up the garden.'):
      l.lift?(/[A-Z]/.test(c)?opposite(c)+' Shift + '+c.toLowerCase():'Lower deck · '+c):
      'Home '+home(c)+' → '+c+' → '+home(c));
  }
  function setShift(s){
    shift=s;
    if(deck)deck.classList.toggle('kl-up',!!shift);
  }
  function stroke(k,side,b){
    if(k==='Backspace'){pos=Math.max(0,pos-1);last='';guide();return}
    if(!/^[a-z]$/i.test(k)||pos>=l.target.length)return;
    const next=l.target[pos],right=accepts(next,k,side,l.lift);
    last=right?'':k.toLowerCase();
    if(l.lift){
      const mark=document.createElement('strong');mark.textContent=k;
      mark.className=right?'kl-good':'kl-slip';mark.style.top=side?'9%':'62%';$('.kl-shaft').append(mark);
      animate(mark,[{left:'23%',opacity:1},{left:right?'79%':'40%',opacity:0}],710);
      ctx.later(()=>mark.remove(),750);
    }else if(b){
      const r=fly.getBoundingClientRect(),t=b.getBoundingClientRect();
      const aim=(t.left+t.width/2-r.left-r.width/2)+'px '+(t.top+t.height/2-r.top-r.height/2)+'px';
      animate(fly,[{transform:'none'},{transform:'translate('+aim.split(' ').join(',')+')'},{transform:'none'}],580);
      b.classList.toggle('kf-bloom',right);
    }
    if(right){pos++;api.sound.place();guide();return}
    const msg=l.lift?(next.toLowerCase()!==k.toLowerCase()?'Wrong stamp. Try '+next+'.':
      /[A-Z]/.test(next)?'Hold '+opposite(next)+' Shift and press '+next.toLowerCase()+'.':'Release Shift for the lower deck.'):'Landed on '+k+'. Return to '+home(next)+' and reach for '+next+'.';
    guide(msg);api.miss(msg,l.intro);
  }
  const input=bind(ctx,stroke,{shift:setShift});
  guide();
  return {...input,begin:()=>guide(),
    action(a,b){if(a==='type')input.press(b)},
    check(){
      if(pos!==l.target.length){guide('Keep going. Next key · '+l.target[pos]);nudge(ctx,keyFor(l.target[pos]));return}
      animate(deck||$('.kf-row'),[{scale:1},{scale:1.08,filter:'brightness(1.8)'},{scale:1}],740);
      pause(760,()=>finish(l.lift?'Freight stamped · '+l.target:'Garden trail · '+l.target));
    },
    hint(show){
      if(show){pos=l.target.length;last=''}
      else nudge(ctx,keyFor(l.target[pos]));
      guide();
    },
    demo(auto){
      if(deck)animate(deck,[{bottom:'4%'},{bottom:'55%'},{bottom:'4%'}],1050);
      else nudge(ctx,keyFor(l.target[pos]));
      if(!auto)api.say(l.intro);
    }
  };
}
export function launchQuest(c,q,cb){
  const lift=q.id==='shift-lift';
  return mini(c,q,cb,{round:()=>round(q.id),unit:lift?'Load':'Trail',goal:lift?'Stamp freight on two decks.':'Bring every firefly home.',place:lift?'Parcel Tower':'Lantern Garden',
    skill:lift?'Opposite-hand Shift':'Home keys',blurb:lift?'One hand raises the lift while the other stamps.':'Each finger rests on its own perch.',
    rules:lift?['Use a QWERTY keyboard. Hold the opposite Shift and type the letter. Release Shift before a lowercase letter.','On screen, tap L Shift or R Shift before each capital. A slip leaves the current crate in place.']:
      ['Use physical keys or tap the garden keyboard. Follow the letter trail in order.','Each finger returns to its home key. Key lighting fades in the last garden.'],
    ending:lift?'Every label reached the right deck!':'The garden is glowing!',create});
}
