// Key events belong only to the active quest. Touch keys run the same editing operations.
const rowNames=['qwertyuiop','asdfghjkl','zxcvbnm'];
export const hand=k=>'qwertasdfgzxcvb'.includes(k.toLowerCase())?'Left':'Right';
export const finger=k=>['qaz','wsx','edc','rfvtgb','yhnujm','ik','ol','p'].findIndex(group=>group.includes(k.toLowerCase()));
export const home=k=>'asdfjkl;'[finger(k)];
export const opposite=k=>hand(k)==='Left'?'Right':'Left';
export function diff(value,target){
  let i=0;
  while(i<value.length&&value[i]===target[i])i++;
  return i===value.length&&i===target.length?-1:i;
}
export function edit(value,pos,key,max=64){
  const p=Math.max(0,Math.min(pos,value.length));
  if(key==='Home')return [value,0];
  if(key==='End')return [value,value.length];
  if(key==='ArrowLeft')return [value,Math.max(0,p-1)];
  if(key==='ArrowRight')return [value,Math.min(value.length,p+1)];
  if(key==='Backspace'&&p>0)return [value.slice(0,p-1)+value.slice(p),p-1];
  if(key==='Delete')return [value.slice(0,p)+value.slice(p+1),p];
  if(key.length===1&&value.length<max)return [value.slice(0,p)+key+value.slice(p),p+1];
  return [value,p];
}
export function shown(c){return c===' '?'␣':c}
const special={Backspace:'⌫',Delete:'Del',ArrowLeft:'←',ArrowRight:'→',' ':'Space',ShiftLeft:'L Shift',ShiftRight:'R Shift'};
const buildKey=k=>'<button data-fk="type" data-key="'+k+'" aria-label="Key '+(k===' '?'Space':k)+'">'+(special[k]||k)+'</button>';
export function keyboard({numbers=false,shift=false,space=true,arrows=true,punct=false}={}){
  const rows=numbers?['1234567890',':#!?.-']:rowNames;
  const extras=[...(shift?['ShiftLeft']:[]),...(punct?['.',',','!','?']:[]),...(space?[' ']:[]),...(shift?['ShiftRight']:[])];
  return '<div class="kw-board">'+rows.map(r=>'<div>'+[...r].map(buildKey).join('')+'</div>').join('')+
    (extras.length?'<div>'+extras.map(buildKey).join('')+'</div>':'')+
    '<div>'+(arrows?['ArrowLeft','ArrowRight','Backspace','Delete']:['Backspace']).map(buildKey).join('')+'</div></div>';
}
export function bind(ctx,onKey,{shift,extra}={}){
  const buttons=ctx.all('[data-key]');
  let held='',virtual='';
  function paint(){
    const side=held||virtual;
    for(const b of buttons){
      const k=b.dataset.key;
      if(k.startsWith('Shift'))b.setAttribute('aria-pressed',side===k.slice(5));
      else if(/^[a-z]$/.test(k))b.textContent=side?k.toUpperCase():k;
    }
    shift?.(side);
  }
  function reset(){held=virtual='';paint()}
  function release(e){if(e.key==='Shift'&&e.code==='Shift'+held){held='';paint()}}
  window.addEventListener('keyup',release);
  window.addEventListener('blur',reset);
  function send(k,side){
    ctx.api.touch();
    const b=buttons.find(b=>b.dataset.key===k.toLowerCase()||b.dataset.key===k);
    ctx.animate(b,[{scale:1},{scale:.8,filter:'brightness(1.9)'},{scale:1}],190);
    onKey(k,side,b);
  }
  return {
    guide:'<span>Type on your keyboard or tap the keys.</span><span><kbd>Tab</kbd> Controls</span><span><kbd>Enter</kbd> Check</span>',
    key(e){
      if(e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return false;
      if(e.key==='Shift'&&e.code.startsWith('Shift')){held=e.code.slice(5);paint();return false}
      if(extra?.(e))return true;
      if(e.key===' '&&e.target.closest('button')&&e.target.matches(':focus-visible'))return false;
      if(!['Backspace','Delete','ArrowLeft','ArrowRight','End','Home'].includes(e.key)&&!/^[A-Za-z0-9 :#!?.,;-]$/.test(e.key))return false;
      if(e.target.closest('button'))ctx.host.closest('[data-stage]')?.focus({preventScroll:true});
      if(!e.repeat||e.key.length>1)send(e.key,e.shiftKey?held:'');
      return true;
    },
    press(b){
      let key=b.dataset.key;
      if(key.startsWith('Shift')){
        virtual=virtual===key.slice(5)?'':key.slice(5);paint();return;
      }
      const s=virtual||held;
      if(s&&key.length===1)key=key.toUpperCase();
      send(key,s);if(virtual){virtual='';paint()}
    },
    stop:reset,
    destroy(){window.removeEventListener('keyup',release);window.removeEventListener('blur',reset)}
  };
}
export function strip(value,pos,target,blind=false){
  return '<span class="kw-text">'+Array.from({length:value.length+1},(_,i)=>
    '<span class="'+(i===pos?'kw-caret ':'')+(!blind&&i<value.length&&value[i]!==target[i]?'kw-wrong':'')+'">'+(i===value.length?'​':shown(value[i]))+'</span>').join('')+'</span>';
}
export function nudge(ctx,node){
  ctx.animate(node,[{rotate:'-5deg',scale:1.05},{rotate:'5deg',scale:1.1},{rotate:'0deg',scale:1}],550);
}
