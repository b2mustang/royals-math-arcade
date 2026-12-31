import {slide} from './grammar-kit.mjs';

// A movable piece has one source and at most one destination.
// Tap a piece for the next opening, or drag it to a particular slot.
export function insert(slots,piece,to){
  const from=slots.indexOf(piece);
  if(from>=0)slots[from]=slots[to];
  slots[to]=piece;
}
export function rack(ctx,{items,size,tile,labels=items,titles=[],changed=()=>{}}){
  const {all,$,api,animate}=ctx;
  const slots=Array(size).fill(null),history=[];
  let dest=0;
  $('.rk-slots').innerHTML=slots.map((_,i)=>'<button data-fk="pocket" data-n="'+i+'"></button>').join('');
  $('.rk-pool').innerHTML=items.map((v,i)=>'<button data-fk="stock" data-token="'+labels[i]+'" data-n="'+i+'" aria-label="Load '+labels[i]+' · '+(i+1)+'">'+tile(v,i)+'</button>').join('');
  const targets=all('[data-fk=pocket]'),sources=all('[data-fk=stock]');
  const values=()=>slots.map(i=>i===null?null:items[i]);
  function draw(){
    targets.forEach((b,i)=>{
      const id=slots[i],name=titles[i]||'Slot '+(i+1);
      b.innerHTML='<small>'+name+'</small>'+(id===null?'<b>＋</b>':tile(items[id],id));
      b.setAttribute('aria-label',name+' · '+(id===null?'empty':labels[id]));
      b.setAttribute('aria-pressed',i===dest);
      b.dataset.token=id===null?'':labels[id];b.classList.remove('rk-error');
    });
    sources.forEach((el,j)=>{el.disabled=slots.includes(j)});
    changed(values());
  }
  function put(j,i){
    if(j==null||i==null||i<0)return;
    history.push(slots.slice());insert(slots,j,i);
    dest=slots.indexOf(null);
    draw();api.sound.place();
    animate(targets[i],[{translate:'0 24px',rotate:'-12deg'},{translate:'0 -5px'},{translate:'0 0'}],350);
  }
  const hit='[data-fk=pocket]';
  const clear=sources.map((el,i)=>slide(ctx,el,hit,to=>put(i,+to.dataset.n)));
  targets.forEach((el,i)=>clear.push(slide(ctx,el,hit,to=>put(slots[i],+to.dataset.n))));
  draw();
  return {
    slots,values,targets,sources,
    action(a,b){
      const i=+b.dataset.n;
      if(a==='stock'){
        if(dest<0){api.say('Tap the piece to return it or drag a new one onto its slot.');return}
        put(i,dest);
      }
      if(a==='pocket'){
        if(slots[i]!=null){history.push(slots.slice());slots[i]=null}
        dest=i;api.sound.tick();draw();
      }
      if(a==='undo'&&history.length){slots.splice(0,size,...history.pop());dest=slots.indexOf(null);draw()}
    },
    error(i,msg,hint){
      dest=i;draw();targets[i].classList.add('rk-error');
      animate(targets[i],[{rotate:'-6deg'},{rotate:'6deg'},{rotate:'0deg'}],480);
      api.miss(msg,hint);
    },
    show(ids){history.push(slots.slice());slots.splice(0,size,...ids);dest=-1;draw()},
    demo(){animate(sources.find(b=>!b.disabled),[{translate:'0 0'},{translate:'0 -18px'},{translate:'0 0'}],850)},
    stop(){clear.forEach(fn=>fn())}
  };
}
