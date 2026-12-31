import {mini} from './field-kit.mjs';
import {makeRound} from './questions.mjs';
import {actor,animateCast} from './adventure-cast.mjs';
import {prop} from './grammar-kit.mjs';

const settings={
  'treasure-trail':['Cache','Treasure Trail','Fractions','Restore the map and reach five hidden caches.',
    'Tap sections of the wheel to light or erase them. Each spoke marks one equal part.',
    'For equal fractions split each slice in two. Match the marked share with the new pieces.'],
  'ratio-rush':['Crossing','Royal River','Proportions','Set the distance between markers and send supplies across.',
    'Drag the measuring handle or use the arrows. Each section moves by the same amount.',
    'Repeat a unit distance, stretch the scale or match the number of flags. The boat shows where your setting leads.'],
  'function-summit':['Climb','Crystal Summit','Functions','Set a cable from the valley to a point on the graph.',
    'Tap the graph or use the arrows to move your climbing anchor. Set both x and y.',
    'Follow the function. For the lowest point, set both coordinates of the vertex.']
};
export function round(id){
  return makeRound(id).map(({prompt,visual,model,explanation},index)=>({
    prompt,visual,model,explanation,index,welcomeOnly:true,intro:prompt
  }));
}
export function fraction(m){
  if(m.kind==='fraction')return {total:m.right,lit:m.left,start:0,need:m.left};
  const split=m.op==='split';
  return {total:split?2*m.d:m.d,lit:split?m.a*2:m.a,start:split?0:m.a,need:split?m.a*2:m.op==='join'?m.a+m.b:m.a-m.b};
}
function arc(i,n,r,inner){
  const p=(k,rad)=>[160+Math.sin(2*Math.PI*k/n)*rad,160-Math.cos(2*Math.PI*k/n)*rad].join(' ');
  return 'M'+p(i,inner)+'L'+p(i,r)+'A'+r+' '+r+' 0 0 1 '+p(i+1,r)+'L'+p(i+1,inner)+'A'+inner+' '+inner+' 0 0 0 '+p(i,inner)+'Z';
}
function treasure(ctx){
  const {host,l,$,all,controls,api,animate,pause,finish}=ctx;
  const m=l.model,{total,lit,start,need}=fraction(m),split=m.op==='split';
  let divided=!split;
  const pieces=Array.from({length:total},(_,i)=>i),marked=new Set(pieces.slice(0,start));
  const part=(i,count)=>'<path d="'+arc(i,count,84,42)+'" fill="'+(i<(count===total?lit:lit/2)?'#a45223':'#eac683')+'"/>';
  host.innerHTML='<div class="fk-world tr-island"><div class="mt-goal">'+l.prompt+' <b>'+l.visual+'</b></div><div class="tr-dial">'+
    '<svg viewBox="0 0 320 320" role="img"><g class="tr-source"></g>'+pieces.map(i=>'<path class="tr-part" d="'+arc(i,total,157,91)+'"/>').join('')+'</svg>'+
    pieces.map(i=>'<button data-fk="slice" data-n="'+i+'" aria-label="Slice '+(i+1)+'" style="left:'+(50+39*Math.sin(2*Math.PI*(i+.5)/total))+'%;top:'+(50-39*Math.cos(2*Math.PI*(i+.5)/total))+'%">'+(i+1)+'</button>').join('')+
    '<strong></strong><i>'+prop('key')+'</i></div><div class="gm-note" role="status"></div></div>'+
    controls('Unlock',(split?'<button data-fk="split">Split pieces</button>':'')+'<button data-fk="clear">Restore</button>');
  const slices=all('[data-fk=slice]'),paths=all('.tr-part'),key=$('.tr-dial i');
  function draw(msg){
    const n=divided?total:total/2;
    const source=$('.tr-source'),chart=source.closest('svg');
    source.innerHTML=pieces.slice(0,n).map(i=>part(i,n)).join('');
    chart.setAttribute('aria-label','Inner wheel · '+(divided?lit:lit/2)+' of '+n+' equal parts shaded.');
    $('.tr-dial strong').textContent=marked.size+'/'+total;
    slices.forEach((b,i)=>{
      b.disabled=!divided;b.setAttribute('aria-pressed',marked.has(i));
      paths[i].setAttribute('fill',marked.has(i)?'#117a69':'#264065');
    });
    key.style.rotate=(marked.size/total*360)+'deg';
    $('.gm-note').textContent=msg||(!divided?'Split the inner pieces first.':m.op==='join'?'Add '+m.b+' more outer pieces.':m.op==='remove'?'Unlight '+m.b+' outer pieces.':'Light the same share on the outer ring.');
  }
  paths.forEach((el,i)=>el.addEventListener('click',()=>{
    if(ctx.active()){api.touch();toggle(i)}
  }));
  function toggle(i){
    if(!divided)return;
    if(!marked.delete(i))marked.add(i);
    api.sound.tick();draw();
    animate(slices[i],[{scale:.8},{scale:1.3},{scale:1}],300);
  }
  draw();
  return {
    action(a,b){
      if(a==='slice')return toggle(+b.dataset.n);
      if(a==='split'){divided=true;api.sound.place();animate($('.tr-source'),[{scale:1.12},{scale:1}],410)}
      if(a==='clear'){marked.clear();pieces.slice(0,start).forEach(i=>marked.add(i));divided=!split}
      draw();
    },
    check(){
      if(!divided){draw('Split each inner piece in two.');return}
      if(marked.size!==need){
        const msg=marked.size<need?'Your outer share is too small. Light more slices.':'Your share is too big. Unlight some slices.';
        api.miss(msg,l.explanation);draw(msg);return;
      }
      key.innerHTML=prop('crown');api.sound.spark();
      animate(key,[{rotate:'0deg'},{rotate:'360deg',scale:1.55}],960);
      pause(1020,()=>finish(l.explanation));
    },
    hint(show){
      if(show){divided=true;marked.clear();pieces.slice(0,need).forEach(i=>marked.add(i));draw()}
      api.say(l.explanation);
    },
    demo(auto){animate(slices[start],[{scale:1},{scale:1.4,filter:'brightness(2)'},{scale:1}],870);if(!auto)api.say(settings['treasure-trail'][4])}
  };
}
export function scaleFor(m){
  const flags=m.op==='flags',map=m.op==='map';
  const repeats=map?m.k:m.a,goal=map?m.a*m.k:flags?m.b*m.k:m.a*m.b;
  const need=map||flags?goal:m.b;
  return {flags,map,repeats,goal,need,max:map?49:flags?63:12,unit:map?'km':flags?'blue flags':'m per second'};
}
function river(ctx){
  const {host,l,api,animate,controls,$,all,finish,pause}=ctx;
  const m=l.model,{flags,map,repeats,need,max,unit}=scaleFor(m);
  const spans=flags?m.k:repeats;
  let amount=1;
  host.innerHTML='<div class="fk-world rr-river"><div class="mt-goal">'+l.prompt+' <b>'+l.visual+'</b></div>'+
    '<div class="rr-count"></div><div class="rr-water"><div class="rr-course"></div><div class="rr-post">'+prop('flag')+'</div>'+
    '<div class="rr-craft">'+actor('Dot')+'<i></i></div><div class="rr-string"></div></div>'+
    '<div class="rr-gauge"><b></b><div class="bk-kit"><button data-fk="minus">−1</button><input type="range" min="1" max="'+max+'" value="1" aria-label="Set '+unit+'"><button data-fk="plus">+1</button></div></div>'+
    '<div class="gm-note" role="status"></div></div>'+controls('Launch');
  const slider=$('input'),raft=$('.rr-craft'),stream=$('.rr-course');
  // Zoom both scales together. One unit always covers the same distance
  // on the guide and on the player's rope, even when the raft overshoots.
  const extent=()=>Math.max(amount,need*1.25);
  const place=n=>7+84*n/extent();
  function draw(msg){
    $('.rr-post').style.left=place(need)+'%';
    const crowded=84*need/extent()/spans<6;
    stream.innerHTML=Array.from({length:spans},(_,i)=>'<span style="left:'+place((i+1)*need/spans)+'%">'+(crowded&&i<spans-1?'·':i+1)+'</span>').join('');
    slider.value=amount;$('.rr-gauge b').textContent=amount+' '+unit;
    raft.style.left='7%';
    const amountLine=flags?amount+' blue for '+m.a*m.k+' gold':map?m.k+' cm → '+amount+' km':m.a+' seconds → '+amount*m.a+' m';
    $('.rr-count').innerHTML=Array.from({length:spans},(_,i)=>{
      const top=flags?m.a+' gold':map?'1 cm':'1 s';
      const share=flags||map?Math.floor(amount/spans)+(i<amount%spans?1:0):amount;
      return '<b><span>'+top+'</span><i>'+share+(flags?' blue':map?' km':' m')+'</i></b>';
    }).join('');
    $('.rr-string').style.width=(place(amount)-7)+'%';
    $('.rr-string').innerHTML=Array.from({length:spans},()=>'<i></i>').join('');
    $('.gm-note').textContent=msg||amountLine;
  }
  function change(n){
    if(ctx.active()){amount=Math.max(1,Math.min(max,n));draw();api.sound.tick()}
  }
  slider.oninput=()=>change(+slider.value);
  animateCast(host,api.reduced);draw();
  return {
    action(a){if(a==='minus'||a==='plus')change(amount+(a==='plus'?1:-1))},
    check(){
      const dest=place(amount)+'%';
      api.sound.whoosh();
      animate(raft,Array.from({length:spans+1},(_,i)=>({left:place(i*amount/spans)+'%',rotate:(i%2?'-5deg':'4deg')})),1300);
      raft.style.left=dest;
      pause(1320,()=>{
        if(amount!==need){
          const msg=(amount<need?'Short of the flag. ':'Past the flag. ')+(flags?'Count the groups of '+m.a+' gold flags.':map?'Use the scale for each centimeter.':'Divide the distance by the seconds.');
          api.miss(msg,l.explanation);$('.gm-note').textContent=msg;return;
        }
        finish(l.explanation);
      });
    },
    hint(show){if(show){amount=need;draw()}api.say(l.explanation)},
    demo(auto){animate(raft,[{left:'7%'},{left:'32%'},{left:'7%'}],930);if(!auto)api.say('Slide the handle to space the markers. Launch to test the distance.')}
  };
}
export function height(m,x){
  return m.op==='line'?m.a*x+m.b:m.op==='vertex'?(x-m.a)**2+m.b:x*x-m.b;
}
export function anchored(m,x,y){return x===m.x&&height(m,x)===y}
function summit(ctx){
  const {host,l,api,controls,$,animate,pause,finish}=ctx;
  const m=l.model;
  let x=0,y=0;
  const px=n=>42+n*49,py=n=>240-n*3.6;
  const action=(name,title)=>'<button data-fk="'+name+'">'+title+'</button>';
  const path=Array.from({length:81},(_,i)=>px(i/10)+','+py(height(m,i/10))).join(' ');
  host.innerHTML='<div class="fk-world fn-mountain"><div class="mt-goal">'+l.prompt+' <b>'+l.visual+'</b></div>'+
    '<div class="fn-graph"><svg viewBox="0 0 460 300" aria-hidden="true">'+
    Array.from({length:9},(_,i)=>'<path d="M'+px(i)+' 15V276"/><text x="'+px(i)+'" y="293">'+i+'</text>').join('')+
    Array.from({length:8},(_,i)=>'<path d="M35 '+py(10*i-10)+'H452"/><text x="17" y="'+(py(10*i-10)+5)+'">'+(10*i-10)+'</text>').join('')+
    '<polyline points="'+path+'"/><path class="fn-ropes"/><circle class="fn-anchor" r="9"/><circle class="fn-true" r="6"/></svg>'+
    '<div class="fn-leo">'+actor('Leo')+'</div></div><div class="bk-kit">'+action('left','x −')+action('right','x +')+action('low','y −10')+action('down','y −1')+action('up','y +1')+action('high','y +10')+'</div>'+
    '<div class="gm-note" role="status"></div></div>'+controls('Climb');
  const chart=$('.fn-graph'),climber=$('.fn-leo');
  const position=(a,b)=>({left:px(a)/4.6+'%',top:py(b)/3+'%'});
  function draw(msg){
    const dot=$('.fn-anchor'),target=$('.fn-true');
    dot.setAttribute('cx',px(x));dot.setAttribute('cy',py(y));
    target.setAttribute('cx',px(x));target.setAttribute('cy',py(height(m,x)));
    $('.fn-ropes').setAttribute('d','M42 276L'+px(x)+' '+py(y)+'V'+py(height(m,x)));
    $('.gm-note').textContent='Anchor ('+x+', '+y+') · '+(msg||'Tap the graph or move with arrows.');
  }
  function move(a,b){
    if(!ctx.active())return;
    x=Math.max(0,Math.min(a,8));y=Math.max(-10,Math.min(b,60));
    api.sound.tick();draw();
  }
  function aim(e){
    const r=chart.getBoundingClientRect();
    move(Math.round(((e.clientX-r.left)*460/r.width-42)/49),Math.round((240-(e.clientY-r.top)*300/r.height)/3.6));
  }
  chart.onpointerdown=e=>{if(!e.button&&e.isPrimary){chart.setPointerCapture(e.pointerId);api.touch();aim(e)}};
  chart.onpointermove=e=>{if(chart.hasPointerCapture(e.pointerId))aim(e)};
  const steps={left:[-1,0],right:[1,0],down:[0,-1],up:[0,1],low:[0,-10],high:[0,10]};
  function adjust(a){const d=steps[a];if(d)move(x+d[0],y+d[1])}
  draw();animateCast(host,api.reduced);
  return {
    key(e){
      if(!e.key.startsWith('Arrow'))return false;
      api.touch();adjust(e.key.slice(5).toLowerCase());return true;
    },
    action:adjust,
    check(){
      const ok=anchored(m,x,y),start=position(0,-10),end=position(x,y);
      animate(climber,ok?[start,end]:[start,end,start],1180);
      api.sound.whoosh();
      pause(1200,()=>{
        if(ok){Object.assign(climber.style,end);finish(l.explanation);return}
        const msg=x!==m.x?m.op==='vertex'?'Move to the minimum of the curve.':'Move horizontally to x = '+m.x+'.':
          (y<height(m,x)?'Too low.':'Too high.')+' Keep x. Move vertically to the curve.';
        api.miss(msg,l.explanation);draw(msg);
      });
    },
    hint(show){if(show)move(m.x,height(m,m.x));api.say(l.explanation)},
    demo(auto){animate(climber,[position(0,-10),position(2,12),position(0,-10)],1100);if(!auto)api.say('The gold loop is your anchor. The green point is the function at your x.')}
  };
}
export function launchQuest(c,q,cb){
  const [unit,place,skill,blurb,...rules]=settings[q.id];
  return mini(c,q,cb,{round:()=>round(q.id),unit,place,skill,goal:blurb,blurb:'Five challenges. Adjust your work and try again at your own pace.',rules,
    ending:place+' complete!',create:{'treasure-trail':treasure,'ratio-rush':river,'function-summit':summit}[q.id]});
}
