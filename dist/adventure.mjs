import {launchShell,svg} from './quest-shell.mjs';
import {promptLine,stopNarration} from './narration.mjs';

const star=svg('<path d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/>');
export const picture = word=>'<img class="ad-object" src="assets/winch/'+word+'.webp" alt="'+word+'" draggable="false">';
export function canFinish(best) {return best.slice(0,4).every(n=>n!=null);}
function atlas(quest,spec) {
  return {mount(panel,{best,chapters,arrived}){
    const open=canFinish(best),finished=best[4]!=null;
    panel.innerHTML=`<div class="ad-atlas" style="--painting:url(assets/covers/${quest.id}.webp)">
      <h2>${finished?spec.endTitle:quest.title}</h2>
      <p>${finished?spec.ending:open?'All four stops are ready. Take on the finale!':spec.goal}</p>
      <div class="ad-route">${chapters.map((c,i)=>`<button data-pick="${i}" class="${best[i]===null?'':'lit'}" ${i===4&&!open?'disabled':''}>
        <b>${best[i]===null?i+1:'✓'}</b><span>${c.name}</span><small>${best[i]!==null?best[i]+' / 5 crowns':i===4&&!open?'Finish four stops':c.skill}</small></button>`).join('')}</div></div>`;
    if(finished&&spec.log)panel.insertAdjacentHTML('beforeend',spec.log);
    const rehearsal=spec.rehearsal?.(panel,matchMedia('(prefers-reduced-motion: reduce)').matches);
    if(finished && arrived===4) promptLine('ending');
    return rehearsal||{};
  }};
}
export function launchAdventure(container,quest,callbacks,spec) {
  const full=spec.chapters.length===5;
  const chapters=spec.chapters.map(([name,skill,blurb],chapter)=>({
    name,skill,blurb,grades:quest.grades,
    chapterDone:full?(chapter===4?spec.ending:spec.completed[chapter]):spec.ending,
    make:rng=>spec.round(chapter,rng).map((task,index)=>({...task,chapter,index,name:task.name||skill,intro:task.intro||spec.instruction}))
  }));
  return launchShell(container,quest,callbacks,{
    id:quest.id,title:quest.title,accent:quest.color,hudImage:'assets/covers/'+quest.id+'.webp',
    markIcon:star,levelWord:spec.unit,placeWord:full?'Stop':'Round',intro:{title:spec.goal},chapters,
    map:full?atlas(quest,spec):null,
    rules:n=>spec.rules(n).map(s=>[star,s]),
    guide:'<span><kbd>1</kbd> – <kbd>9</kbd> Choose</span><span><kbd>Esc</kbd> Undo</span><span><kbd>Enter</kbd> Check</span>',
    mount:(host,level,api)=>spec.mount(host,level,api)
  });
}

// Shared controls for tasks that ask for one answer, a pair, or an ordered sequence.
export function board(host,level,api,ui) {
  const {options,answer}=level;
  let locked=api.busy(), dead=false, won=false, assisted=false, chosen=[];
  const $=sel=>host.querySelector(sel);
  host.classList.add('ad-board');
  host.innerHTML=`<div class="ad-scene">${ui.scene}</div>
    <div class="ad-paper"><h2>${level.ask}</h2><div class="ad-slots"></div>
    <div class="ad-options">${options.map((x,i)=>`<button data-index="${i}" aria-pressed="false"><small>${i+1}</small>${ui.tile?.(x,i)??x}</button>`).join('')}</div>
    <div class="ad-tools">${ui.tools||''}<button data-do="undo">Undo</button><button data-do="hint">Hint</button><button data-do="check">${ui.confirm||'Check'}</button></div></div>`;
  const buttons=[...host.querySelectorAll('[data-index]')];
  const active=()=>!dead&&!won&&!locked;
  function sync() {
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(chosen.includes(i))));
    $('[data-do="check"]').disabled=chosen.length!==answer.length;
    $('[data-do="undo"]').disabled=!chosen.length;
    const values=chosen.map(i=>options[i]);
    $('.ad-slots').innerHTML=ui.preview?.(values,chosen)??values.join(' → ');
    ui.render?.(values,chosen);
  }
  function select(i) {
    if (!active() || !buttons[i]) return;
    api.touch();api.sound.click();
    if(chosen.includes(i)) chosen=chosen.filter(n=>n!==i);
    else chosen=chosen.concat(i).slice(-answer.length);
    sync();
    ui.select?.(i,chosen);
  }
  function hint(show=false) {
    assisted=true;api.touch();
    if(show) chosen=answer.slice();
    else if(answer.length>1) chosen=[answer[0]];
    else chosen=[];
    sync(); api.say(show?'Look at the answer, then check it to continue.':level.hint);
    ui.hint?.(show);
  }
  function check() {
    if (!active() || chosen.length!==answer.length) return;
    if (ui.ready && !ui.ready(chosen)) return;
    const ok=ui.accept?.(chosen)??chosen.every((x,i)=>x===answer[i]);
    if (!ok) {
      const reason=ui.miss?.(chosen)||level.miss||level.hint;
      api.miss(reason,level.hint===reason?'':level.hint);
      if (!ui.keepChoice) {chosen=[];sync();} return;
    }
    won=true;host.inert=true;stopNarration();
    const message=level.reward;
    api.say(message,'right');
    const finish=()=>{if (!dead) api.win({praise:message,note:message,again:message,
      crown:!assisted&&!api.tries()&&!ui.practice?.(),title:ui.title||'Well done!',delay:api.reduced?250:(ui.delay??1050)});};
    if(ui.win) ui.win(finish,chosen); else finish();
  }
  function action(name) {
    if (!active()) return;
    if (name==='undo') {chosen.pop();sync();}
    else if(name==='hint') hint();
    else if(name==='check') check();
    else ui.action?.(name,()=>{assisted=true;});
  }
  host.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if (b?.hasAttribute('data-index')) select(+b.dataset.index);
    else if(b?.dataset.do) action(b.dataset.do);
  });
  sync();host.inert=locked;
  if (!locked) ui.begin?.();
  return {
    lock(on) {locked=on;host.inert=on||won;ui.lock?.(on);if(active()) ui.begin?.();},
    show(){hint(true);},
    soundChanged(){ui.soundChanged?.();},
    key(e) {
      if (!active()) return false;
      if (/^[1-9]$/.test(e.key)&&buttons[+e.key-1]) {select(+e.key-1);host.closest('[data-stage]').focus({preventScroll:true});}
      else if(e.key==='Escape') action('undo');
      else if(e.key==='Enter'&&!e.target.closest('button')) check();
      else return false;
      return true;
    },
    destroy(){dead=true;ui.destroy?.();}
  };
}
