// Pointer and keyboard controls share the same state changes.
export function slide(ctx,source,target,drop){
  let drag,skip;
  function clear(){drag?.ghost.remove();drag=null}
  source.addEventListener('pointerdown',e=>{
    if(e.button||!e.isPrimary||!ctx.active())return;
    clear();
    source.setPointerCapture(e.pointerId);
    const ghost=document.createElement('span');
    ghost.className='gm-token';ghost.hidden=true;ghost.setAttribute('aria-hidden','true');
    ghost.textContent=source.dataset.token||source.textContent;
    ctx.host.append(ghost);
    drag={id:e.pointerId,ghost,x:e.clientX,y:e.clientY};
  });
  source.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.id||Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;
    drag.ghost.hidden=false;drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px';
  });
  source.addEventListener('pointerup',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    if(!drag.ghost.hidden){
      skip=performance.now()+350;
      const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest(target);
      if(ctx.active()&&hit&&ctx.host.contains(hit)){ctx.api.touch();drop(hit)}
    }
    clear();
  });
  source.addEventListener('click',e=>{if(e.detail&&performance.now()<skip)e.stopPropagation()});
  for(const event of ['lostpointercapture','pointercancel'])source.addEventListener(event,clear);
  return clear;
}

const pictures={
  key:'<path d="M29 24L58 51L51 59L45 53L41 57L34 50L38 46L21 30Z" fill="#ffc244"/><circle cx="19" cy="19" r="15" fill="#ffe778"/><circle cx="18" cy="18" r="7" fill="#693337"/>',
  ball:'<circle cx="32" cy="32" r="27" fill="#f95a49"/><path fill="#ffdf80" d="M8 20Q28 37 56 20L59 33Q33 52 5 33Z"/><circle cx="22" cy="15" r="5" fill="white" stroke="none"/>',
  hat:'<ellipse cx="32" cy="47" rx="29" ry="10" fill="#ffbb42"/><path fill="#ffdf67" d="M12 46L20 12Q31 5 44 12L52 46Q32 54 12 46Z"/><path fill="#cb4036" d="M14 34Q32 40 50 34L52 44Q32 51 12 44Z"/>',
  drum:'<path fill="#e44b39" d="M6 16V49Q31 63 58 49V16Z"/><path fill="none" stroke="#ffe689" d="M7 21L18 52L31 25L44 52L57 21"/><ellipse cx="32" cy="16" rx="26" ry="9" fill="#fff2d9"/><path d="M6 46Q32 58 58 46" stroke="#fdbe44" fill="none"/>',
  crown:'<path fill="#ffd55a" d="M12 49L4 14L21 29L32 6L43 29L60 14L52 49Z"/><path fill="#e79633" d="M11 43H53V52H11Z"/><circle fill="#35dfde" cx="32" cy="33" r="6"/>',
  flag:'<path d="M12 61V5" stroke="#ffe376" stroke-width="6"/><path fill="#ec434d" d="M14 6Q27 0 37 9T59 10L57 38Q46 44 36 35T14 33Z"/>'
};
export function prop(id){
  return '<svg aria-hidden="true" class="gm-prop" viewBox="0 0 64 64"><g stroke="#4a2534" stroke-linejoin="round" stroke-width="3">'+pictures[id]+'</g></svg>';
}
export function focusMark(ctx,el){
  ctx.animate(el,[{scale:1},{scale:1.13,filter:'brightness(1.65)'},{scale:1}],850);
}
