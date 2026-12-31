// Shared lifecycle for the hands-on scenes. Each activity owns its model,
// interactions and feedback. Only advancement and help live here.
import {launchAdventure} from './adventure.mjs';
import {promptLine,stopNarration} from './narration.mjs';

export const img=(path,alt='')=>'<img draggable="false" src="assets/'+path+'" alt="'+alt+'">';
export function mini(container,quest,callbacks,{round,unit,goal,place,skill,blurb,instruction,rules,ending,create}){
  return launchAdventure(container,quest,callbacks,{
    round,unit,goal,chapters:[[place,skill,blurb]],instruction,rules:()=>rules,ending,
    mount:(host,l,api)=>field(host,l,api,create)
  });
}
export function field(host,l,api,create){
  const $=sel=>host.querySelector(sel);
  const all=sel=>Array.from(host.querySelectorAll(sel));
  const timers=new Set();
  let deferred;
  let locked=api.busy(),dead=false,won=false,help=false,busy=false,begun=false;
  const active=()=>!dead&&!locked&&!won&&!busy;
  host.classList.add('field');
  function later(fn,ms){
    const t=setTimeout(()=>{timers.delete(t);if(!dead)fn();},ms);
    timers.add(t);
  }
  function animate(el,frames,ms,options={}){
    if(!el||dead||api.reduced)return;
    return el.animate(frames,{duration:ms,easing:'ease-in-out',...options});
  }
  function pause(ms,fn){
    busy=true;host.inert=true;
    later(()=>{
      busy=false;host.inert=locked||won;
      if(locked)deferred=fn;
      else fn();
    },api.reduced?0:ms);
  }
  function finish(text){
    if(dead||won)return;
    stopNarration();won=true;host.inert=true;
    api.win({note:text,praise:text,again:text,title:l.title||'Well done!',crown:!help&&!api.tries(),delay:api.reduced?250:1050});
  }
  function controls(label,extra=''){
    return '<div class="fk-actions">'+extra+'<button data-fk="replay">'+(l.welcomeOnly?'Welcome':'Hear')+'</button><button data-fk="demo">Demo</button><button data-fk="hint">Hint</button><button data-fk="check">'+label+'</button></div>';
  }
  const ctx={host,l,api,$,all,later,animate,pause,finish,controls,active};
  const ui=create(ctx);
  const replay=()=>promptLine(l.cue||'step'+l.index);
  function begin(){
    if(!begun){
      begun=true;if(!l.welcomeOnly&&!l.chapterGuide)replay();ui.begin?.();
      if(l.index===0)ui.demo?.(true);
    }
  }
  function guide(show){
    help=true;api.touch();ui.hint(show);
  }
  function action(name,button){
    if(!active())return;
    if(name==='replay'){(ui.replay||replay)();return}
    if(name==='demo'){ui.demo(false);return}
    if(name==='hint'){guide(false);return}
    api.touch();
    if(name==='check')ui.check();
    else ui.action?.(name,button);
  }
  host.addEventListener('click',e=>{
    const b=e.target.closest('button[data-fk]');
    if(b)action(b.dataset.fk,b);
  });
  host.inert=locked;
  if(!locked)begin();
  return {
    guide:ui.guide||'<span><kbd>Tab</kbd> Move</span><span><kbd>Space</kbd> Use</span><span><kbd>Enter</kbd> Check</span>',
    key(e){
      if(!active())return false;
      if(ui.key?.(e))return true;
      if(e.key==='Enter'&&!e.target.closest('button,a')){action('check');return true}
      return false;
    },
    lock(on){
      locked=on;host.inert=on||won||busy;
      if(on)ui.stop?.();
      else if(active()){
        const resume=deferred;deferred=null;
        if(begun)ui.resume?.();else begin();
        if(resume)resume();
      }
    },
    show(){if(active())guide(true);},
    soundChanged(){ui.soundChanged?.()},
    destroy(){dead=true;timers.forEach(clearTimeout);ui.stop?.();ui.destroy?.();}
  };
}

// Drag a picture, or focus it and use its normal button action. Pointer capture
// keeps the gesture local to this game even if the pointer leaves the scene.
export function carry(source,root,target,accept){
  let drag;
  const clear=()=>{drag?.ghost?.remove();drag=null;};
  source.addEventListener('pointerdown',e=>{
    if(drag||e.button!==0||!e.isPrimary)return;
    source.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY};
  });
  source.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId)return;
    if(!drag.ghost){
      if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;
      const ghost=drag.ghost=source.querySelector('img').cloneNode();
      ghost.className='fk-carry';ghost.alt='';root.append(ghost);
    }
    drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px';
  });
  source.addEventListener('pointerup',e=>{
    if(drag?.id!==e.pointerId)return;
    if(drag.ghost){
      const receiver=document.elementFromPoint(e.clientX,e.clientY)?.closest(target);
      const suppress=e=>{if(e.detail)e.stopImmediatePropagation()};
      source.addEventListener('click',suppress,{capture:true,once:true});
      setTimeout(()=>source.removeEventListener('click',suppress,true),350);
      if(receiver&&root.contains(receiver))accept(receiver,e);
    }
    clear();
  });
  source.addEventListener('lostpointercapture',clear);
  source.addEventListener('pointercancel',clear);
}
