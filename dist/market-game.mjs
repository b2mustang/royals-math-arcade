import {mini,carry,img} from './field-kit.mjs';
import {actor,animateCast} from './adventure-cast.mjs';

export const goods=[['māla','apples','apples'],['pānēs','loaves','bread'],['vāsa','pots','pots']];
const picture=i=>img('architect/day/ware-'+goods[i][2]+'.png',goods[i][1]);
const order=a=>goods.map(([name],i)=>{const n=a.filter(x=>x===i).length;return n?name+' × '+n:''}).filter(Boolean).join(' · ');
export function round(_,rng){
  const [a,b,c]=rng.shuffle([0,1,2]);
  return [
    ['Morning stall','load',[[0,1]]],
    ['Festival delivery','send',[[a,b,b]]],
    ['Two stops','pair',[[b,c],[a,a]]],
    ['Write the order','trade',[[a,c,b,c]]],
    ['Closing time','last',[[a,b,b],[c,c,a]]]
  ].map(([name,cue,orders],index)=>({name,cue,orders,stalls:index?rng.shuffle([0,1,2]):[0,1,2],trade:index===3,labels:index<2,
    intro:index===3?'Tap a Latin label for each pictured basket. Give Dot the order when the counts match.':undefined}));
}
export function inspect(wanted,load){
  const missing=wanted.slice(),extra=[];
  const keep=load.filter((x,i)=>{
    const pos=missing.indexOf(x);
    if(pos<0){extra.push(i);return false}
    missing.splice(pos,1);return true;
  });
  return {keep,missing,extra,ok:!missing.length&&!extra.length};
}
function create({host,l,api,$,all,animate,finish,controls,pause,active}){
  let cart=0,loads=l.orders.map(()=>[]),trail=[];
  const names=['Dot','Tally'],count=i=>loads[0].filter(n=>n===i).length;
  const stock=l.stalls.map((i,j)=>'<button class="sm-stock" data-fk="add" data-kind="'+i+'"><i>'+(j+1)+'</i>'+
    (l.trade?'':picture(i))+'<b>'+goods[i][0]+'</b>'+(l.labels?'<small>'+goods[i][1]+'</small>':'')+'</button>').join('');
  host.innerHTML='<div class="fk-world sm-world"><div class="sm-sign">'+
    (l.trade?'Write this order '+l.orders[0].map(picture).join(''):l.orders.map((o,i)=>'<span>'+names[i]+' · '+order(o)+'</span>').join(''))+
    '</div><div class="sm-stalls">'+stock+'</div><div class="sm-yard">'+l.orders.map((_,i)=>
    '<button data-fk="cart" data-cart="'+i+'" aria-label="'+names[i]+'’s cart">'+actor(names[i])+
    '<span class="sm-wagon"><span class="sm-load"></span><b>'+names[i]+'</b></span></button>').join('')+'</div></div>'+
    controls(l.trade?'Give to Dot':'Send carts','<button data-fk="undo">Undo</button>');
  const carts=all('[data-cart]'),stalls=all('.sm-stock');
  function render(){
    carts.forEach((el,i)=>{
      el.setAttribute('aria-pressed',String(i===cart));
      el.querySelector('.sm-load').innerHTML=loads[i].map(picture).join('');
      el.setAttribute('aria-label',names[i]+'’s cart, '+(order(loads[i])||'empty'));
    });
    if(l.trade)stalls.forEach(el=>el.querySelector('b').textContent=goods[+el.dataset.kind][0]+' × '+count(+el.dataset.kind));
    $('[data-fk="undo"]').disabled=!trail.length;
  }
  function fly(el,src,demo=false){
    const a=src.getBoundingClientRect(),b=el.getBoundingClientRect();
    animate(el,[{transform:'translate('+(a.left+a.width/2-b.left-b.width/2)+'px,'+(a.top+a.height/2-b.top-b.height/2)+'px) scale(1.4)'},{transform:'translateY(-9px)'},{transform:'none'}],demo?1150:360);
  }
  function add(el,i,point){
    if(!active())return;
    if(loads[i].length>=4){api.say('Four loads fit. Undo one or use the other cart.');return}
    cart=i;api.touch();api.sound.place();trail.push(i);loads[i].push(+el.dataset.kind);render();
    fly(carts[i].querySelector('.sm-load').lastChild,point?{getBoundingClientRect:()=>({left:point.clientX,top:point.clientY,width:0,height:0})}:el);
    api.say(names[i]+' · '+order(loads[i]));
  }
  if(!l.trade)stalls.forEach(el=>carry(el,host,'[data-cart]',(b,p)=>add(el,+b.dataset.cart,p)));
  function demo(auto){
    const ghost=document.createElement('span');
    ghost.className='sm-sample';ghost.innerHTML=picture(+stalls[0].dataset.kind);
    carts[cart].querySelector('.sm-wagon').append(ghost);
    fly(ghost,stalls[0],true);
    setTimeout(()=>ghost.remove(),1400);
    if(!auto)api.say('Example only. Load a basket into the cart with the matching name.');
  }
  render();
  return {
    guide:'<span><kbd>1–3</kbd> Load</span><span><kbd>C</kbd> Switch cart</span><span><kbd>Esc</kbd> Undo</span><span><kbd>Enter</kbd> Send</span>',
    demo,begin(){animateCast(host,api.reduced)},
    action(name,el){
      if(name==='add')add(el,cart);
      if(name==='cart'){cart=+el.dataset.cart;render();api.say('Loading for '+names[cart]+'.')}
      if(name==='undo'&&trail.length){cart=trail.pop();loads[cart].pop();render();api.sound.click()}
    },
    key(e){
      if(/^[123]$/.test(e.key))add(stalls[+e.key-1],cart);
      else if(e.key.toLowerCase()==='c')this.action('cart',carts[(cart+1)%carts.length]);
      else if(e.key==='Escape')this.action('undo');
      else if(e.key==='Enter'&&!e.target.closest('button'))this.check();
      else return false;
      return true;
    },
    hint(show){
      if(show){
        loads=l.orders.map(a=>a.slice());trail=loads.flatMap((a,i)=>a.map(()=>i));render();
      }else api.say(goods.map(([word,en])=>word+' = '+en).join(' · '));
    },
    check(){
      const checks=l.orders.map((o,i)=>inspect(o,loads[i]));
      const k=checks.findIndex(r=>!r.ok);
      if(k===-1){
        api.sound.whoosh();
        carts.forEach((el,i)=>animate(el.querySelector('.sm-wagon'),[{transform:'none'},{transform:'translateY(-5px)'},{transform:'translateX(100vw)'}],850,{delay:i*160,fill:'forwards'}));
        pause(990,()=>finish(l.trade?'Dot packed your Latin order!':'Every basket arrived at the right stop!'));return;
      }
      const r=checks[k];cart=k;
      const extra=r.extra.map(i=>goods[loads[k][i]][1]);
      api.miss(names[k]+(extra.length?' returned '+extra.join(', ')+'.':' has room for more.')+(r.missing.length?' Still needed · '+order(r.missing):' Try sending again.'),'Use the Hint for a word guide.');
      const bins=carts[k].querySelectorAll('.sm-load img');
      for(const i of r.extra)animate(bins[i],[{transform:'none'},{transform:'translateY(-75px) rotate(10deg)',opacity:0}],480);
      animate(carts[k],[{transform:'none'},{transform:'translateX(-12px)'},{transform:'none'}],300);
      pause(480,()=>{
        let pos=0;
        trail=trail.filter(w=>w!==k||!r.extra.includes(pos++));loads[k]=r.keep;render();
      });
    }
  };
}
export function launchQuest(container,quest,callbacks){
  return mini(container,quest,callbacks,{round,create,unit:'Order',goal:'Stock the festival market',
    place:'The Forum',skill:'Latin vocabulary',blurb:'Help Dot and Tally deliver five orders. Each number counts whole baskets.',
    instruction:'Drag a load to a cart, or tap a cart and then a stall. Demo shows one move.',
    rules:['Drag baskets or tap a stall. Select a cart to change customers.','Read the Latin labels. On order four, use the labels to recreate the pictured load.'],ending:'The market is ready. You can read and write a Latin order!'});
}
