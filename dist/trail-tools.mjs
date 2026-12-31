// Four-way navigation shared by the relief map, expedition and survey table.
export const cells=Array.from({length:35},(_,n)=>n);
export const x=n=>n%7,y=n=>Math.floor(n/7);
export const ref=n=>'ABCDE'[y(n)]+(x(n)+1);
export const neighbors=n=>[n-7,n+1,n+7,n-1].filter(k=>k>=0&&k<35&&Math.abs(x(n)-x(k))<=1);
export const center=n=>({left:(x(n)+.5)*100/7+'%',top:(y(n)+.5)*20+'%'});
export const points=route=>route.map(n=>(x(n)+.5)*10+','+(y(n)+.5)*10).join(' ');
export function board(){
  return '<div class="trail-board">'+cells.map(i=>'<button data-fk="cell" data-cell="'+i+'"></button>').join('')+
    '<svg class="trail-ink" viewBox="0 0 70 50" preserveAspectRatio="none" aria-hidden="true"><polyline class="trail-pencil"/><polyline class="trail-flow"/></svg><div class="trail-pawn" aria-hidden="true"></div></div>';
}
export function drawRoute(ctx,route){ctx.$('.trail-pencil').setAttribute('points',points(route))}
export function clearRun(ctx,origin){
  ctx.$('.trail-flow').removeAttribute('points');
  Object.assign(ctx.$('.trail-pawn').style,center(origin));
  ctx.$('.trail-board .trail-error')?.classList.remove('trail-error');
}
export function run(ctx,route,done){
  const {api,$,animate,pause}=ctx;
  const pawn=$('.trail-pawn'),ink=$('.trail-flow');
  clearRun(ctx,route[0]);api.sound.place();
  ink.setAttribute('points',points(route));
  const ms=Math.min(3100,Math.max(400,(route.length-1)*225));
  ink.setAttribute('pathLength','1');
  animate(ink,[{strokeDasharray:'0 1'},{strokeDasharray:'1 1'}],ms,{easing:'linear'});
  if(route.length>1)animate(pawn,route.map((n,i)=>({...center(n),rotate:(i%2?14:-12)+'deg'})),ms,{easing:'linear'});
  Object.assign(pawn.style,center(route.at(-1)));
  pause(ms+100,done);
}
export function navigation(ctx,visit){
  const grid=ctx.$('.trail-board'),tiles=ctx.all('[data-cell]');
  let last;
  function enter(b){
    if(!b||!grid.contains(b)||b===last||!ctx.active())return;
    last=b;ctx.api.touch();visit(+b.dataset.cell);
  }
  grid.onpointerdown=e=>{
    if(!e.isPrimary||e.button||!ctx.active())return;
    grid.setPointerCapture(e.pointerId);last=null;enter(e.target.closest('[data-cell]'));
  };
  grid.onpointermove=e=>{
    if(grid.hasPointerCapture(e.pointerId))enter(document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-cell]'));
  };
  grid.onclick=e=>{if(e.detail)e.stopPropagation()};
  return e=>{
    const n=tiles.indexOf(e.target),k=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key);
    if(n<0||k<0)return false;
    const i=n+[-7,1,7,-1][k];
    if(neighbors(n).includes(i))tiles[i].focus({preventScroll:true});
    return true;
  };
}
export function trace(route,n){
  const i=route.indexOf(n);
  if(i>=0)route.length=i+1;
  else if(neighbors(route.at(-1)).includes(n))route.push(n);
  else return false;
  return true;
}
