import {stopNarration} from './narration.mjs';
import {createLevel, stepWorld, GATE_IMPACT_PHASE, GATE_BLAST_SECONDS, GATE_WINDUP_SECONDS} from './crown-engine.mjs';
import {drawWorld} from './crown-art.mjs';

// Pose exposures share the same clock as the impact and freeze with the game.
const CHARGE_FPS = 30;
const CHARGE_COLUMNS = 10;
const CHARGE_ROWS = 6;
const LEVEL_NAMES = ['Crown Meadow', 'Royal Ramparts', 'Twilight Keep'];
const CHECKPOINT = 'kh-royals-crown-count-next-level-v1';
const TICK = 1 / 60;
const keys = new Map([
  ['ArrowLeft','left'], ['KeyA','left'], ['ArrowRight','right'], ['KeyD','right'],
  ['ArrowUp','jump'], ['KeyW','jump'], ['Space','jump'], ['KeyX','blast']
]);
const artwork = {
  left:'<path d="m14 5-7 7 7 7"/>',right:'<path d="m10 5 7 7-7 7"/>',
  jump:'<path d="M12 20V5m-7 7 7-7 7 7"/>',
  pause:'<path d="M7 5h3v14H7zm7 0h3v14h-3z" fill="currentColor" stroke="none"/>',
  bolt:'<path d="M14 2 4 14h7l-1 8L21 9h-8z" fill="currentColor" stroke="none"/>',
  crown:'<path d="m3 7 5 4 4-7 4 7 5-4-3 11H6zm4 14h10"/>'
};
function icon(type) {
  return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">'+artwork[type]+'</svg>';
}
function firstLevel() {
  try {
    const n=Number(localStorage.getItem(CHECKPOINT));
    return Number.isInteger(n) && n>=1 && n<=LEVEL_NAMES.length ? n : 1;
  } catch {return 1;}
}
function rememberLevel(n) {
  try {localStorage.setItem(CHECKPOINT,String(n));} catch {}
}

export function launchQuest(container,quest,{onComplete,onExit}) {
  let state=createLevel(firstLevel());
  let overlay='', exitCallback=null, modeBeforeExit='';
  let sceneWidth=480, accumulator=0, lastFrame=0, clock=0, frameId=0;
  let jump=false, blast=false, tapDirection=0, tapLeft=0;
  let finished=false, disposed=false, started=false;
  const heldKeys=new Set(), heldPointers=new Map();
  const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const compactView=window.matchMedia('(orientation:landscape) and (max-height:520px)');
  const events=new AbortController();
  const eventOptions={signal:events.signal};
  container.innerHTML=`
    <section class="cc" aria-labelledby="cc-title">
      <div class="cc-heading">
        <div><button type="button" class="cc-back" data-action="exit">Game library</button>
          <h1 id="cc-title">Crown Count</h1></div>
        <div class="cc-level"><span data-level></span><strong data-place></strong></div>
      </div>
      <div class="cc-cabinet">
        <div class="cc-hud">
          <div class="cc-formula"><img src="assets/leo-royal.jpg" alt="" width="54" height="54">
            <div><small data-prompt>Jump to the answer</small><strong data-equation></strong></div></div>
          <div class="cc-power"><div><small>Gate power</small><span data-count></span></div><div class="cc-slots" aria-hidden="true">${'<i></i>'.repeat(5)}</div></div>
          <button type="button" class="cc-pause" data-action="pause" aria-label="Pause game" title="Pause game (P)">${icon('pause')}</button>
        </div>
        <div class="cc-stage"><canvas tabindex="0" aria-label="Crown Count playing field" aria-describedby="cc-key-guide cc-world">Play Crown Count using a browser that supports canvas.</canvas>
          <div class="cc-finale" aria-hidden="true" hidden>
            <div class="cc-finale-band">
              <img class="cc-finale-art" src="assets/leo-crown-breaker.webp" alt="" width="1774" height="887">
              <div class="cc-charge-field">
                <div class="cc-charge-hero"><img src="assets/leo-charge-30fps.webp" alt="" width="3200" height="1920"></div>
              </div>
              <div class="cc-finale-name"><span>Crown</span><strong>Breaker!</strong></div>
            </div>
          </div>
          <div class="cc-overlay" hidden><div class="cc-panel" role="group" aria-labelledby="cc-overlay-title"></div></div>
        </div>
        <div class="cc-comms"><span class="cc-comms-mark" aria-hidden="true">${icon('crown')}</span><p data-message role="status" aria-live="polite"></p></div>
      </div>
      <div class="cc-controller" aria-label="Game controls">
        <div class="cc-dpad">
          <button data-control="left" aria-label="Move left">${icon('left')}</button>
          <button data-control="right" aria-label="Move right">${icon('right')}</button>
        </div>
        <div class="cc-actions"><button class="cc-jump" data-control="jump">${icon('jump')} Jump</button>
          <button class="cc-blast" data-control="blast">${icon('bolt')} Blast</button></div>
      </div>
      <p id="cc-key-guide" class="cc-key-guide"><span><kbd>←</kbd><kbd>→</kbd> Move</span><span><kbd>Space</kbd> Jump</span><span><kbd>X</kbd> Blast at the gate</span></p>
      <p id="cc-world" class="cc-sr" aria-live="polite"></p>
    </section>`;
  const root=container.querySelector('.cc');
  const el=selector=>root.querySelector(selector);
  const canvas=el('canvas'), ctx=canvas.getContext('2d');
  const screen=el('.cc-stage'), cover=el('.cc-overlay'), panel=el('.cc-panel');
  const equation=el('[data-equation]'), power=el('[data-count]'), message=el('[data-message]');
  const finale=el('.cc-finale');
  const chargeHero=el('.cc-charge-hero'), chargeSheet=chargeHero.querySelector('img');
  const slots=[...root.querySelectorAll('.cc-slots i')];
  const controls=[...root.querySelectorAll('[data-control]')];
  const blastButton=el('[data-control="blast"]');
  let lastHud='';
  function clearInput() {
    heldKeys.clear();heldPointers.clear();tapDirection=0;tapLeft=0;jump=false;blast=false;accumulator=0;
    for(const button of controls)button.classList.remove('pressed');
  }
  function resize() {
    sceneWidth=compactView.matches ? 620 : Math.min(620,Math.max(300,Math.round(screen.clientWidth/1.8)));
    canvas.width=sceneWidth;
    canvas.height=240;
    drawWorld(ctx,state,{width:sceneWidth,height:240,reducedMotion:reducedMotion.matches},clock);
  }
  function displayMessage() {
    if(state.doorPhase>0) {
      if(state.doorPhase*GATE_BLAST_SECONDS<GATE_WINDUP_SECONDS)return 'Leo is charging his sword!';
      return state.doorPhase<GATE_IMPACT_PHASE ? 'Crown Breaker!' : 'The blast broke the gate!';
    }
    if(state.effectTime>0 && state.message) return state.message;
    if(state.charged) return state.nearDoor?'Gate in range! Press X or tap Blast.':'Full power! Move right to the gate, then use Blast.';
    if(state.pickups.length && state.player.x>Math.max(...state.pickups.map(p=>p.x))+15) return 'The upgrades are behind Leo. Move left to find this match.';
    return 'Use the ledges to reach the matching number. Jump to collect it.';
  }
  function syncFinale() {
    const progress=state.doorPhase/GATE_IMPACT_PHASE;
    const hidden=Boolean(overlay) || progress<=0 || progress>=1;
    if(finale.hidden!==hidden)finale.hidden=hidden;
    if(hidden)return;

    // Follow game time so pausing, leaving the tab, and resuming also freeze the cut-in.
    const seconds=state.doorPhase*GATE_BLAST_SECONDS;
    const charging=seconds<GATE_WINDUP_SECONDS && !reducedMotion.matches && chargeSheet.naturalWidth>0;
    finale.classList.toggle('cc-charging',charging);
    if(charging) {
      const frame=Math.min(CHARGE_COLUMNS*CHARGE_ROWS-1,Math.floor(seconds*CHARGE_FPS));
      if(chargeHero.dataset.pose!==String(frame)) {
        chargeHero.dataset.pose=String(frame);
        const x=-(frame%CHARGE_COLUMNS)*100/CHARGE_COLUMNS;
        const y=-Math.floor(frame/CHARGE_COLUMNS)*100/CHARGE_ROWS;
        chargeSheet.style.transform='translate('+x+'%,'+y+'%)';
      }
      const energy=Math.min(1,seconds/1.85);
      finale.style.setProperty('--cc-energy',String(energy));
    }
    const entering=Math.max(0,1-seconds/.18);
    const leaving=Math.max(0,(progress-.94)/.06);
    const slide=reducedMotion.matches ? 0 : 110*(leaving**2-entering**3);
    const shade=reducedMotion.matches ? 1 : 1-Math.max(entering,leaving);
    finale.style.setProperty('--cc-slide',slide+'%');
    finale.style.setProperty('--cc-shade',String(shade));
  }
  function syncHud() {
    syncFinale();
    const text=displayMessage();
    const key=[state.level,state.collected,state.equation,text,overlay,state.charged].join('|');
    if(key===lastHud)return;
    lastHud=key;
    el('[data-place]').textContent=LEVEL_NAMES[state.level-1];
    el('[data-level]').textContent='Level '+state.level+' of 3';
    el('[data-prompt]').textContent=state.charged?'Crown blast':'Jump to the answer';
    equation.textContent=state.charged?'Fully charged':state.equation;
    power.textContent=state.collected+' / 5';
    slots.forEach((slot,i)=>slot.classList.toggle('full',i<state.collected));
    message.textContent=text;
    el('.cc-comms').classList.toggle('cc-correction',state.feedback==='wrong' && state.effectTime>0);
    for(const button of controls)button.disabled=Boolean(overlay) || state.doorPhase>0 || (button===blastButton && !state.charged);
    el('[data-action="pause"]').disabled=Boolean(overlay);
    const accessible=state.charged?text:state.equation+'. Upgrades from left to right: '+state.pickups.map(p=>p.value).join(', ')+'.';
    if(el('#cc-world').textContent!==accessible)el('#cc-world').textContent=accessible;
  }
  function changeOverlay(mode) {
    if (mode === 'exit' || mode === 'pause' || !mode) stopNarration();
    clearInput();
    overlay=mode;
    cover.hidden=!mode;
    if(!mode){
      panel.replaceChildren();canvas.focus({preventScroll:true});lastFrame=0;
    } else {
      let title,detail,actions;
      if(mode==='pause') {
        title='Game paused';detail='Your current equation and gate power are saved for this run.';
        actions='<button class="button gold" data-action="resume">Resume game</button>';
      } else if(mode==='exit') {
        title='Leave this level?';detail='Leaving restarts this level the next time you play.';
        actions='<button class="button gold" data-action="stay">Keep playing</button><button class="cc-secondary" data-action="leave">Leave level</button>';
      } else {
        title=state.level===3?'Castle cleared!':'Gate broken!';
        detail=state.cleanMatches+' of 5 matched on the first try · '+state.cleanMatches*10+' XP';
        const next=state.level===3?'Play again':'Enter '+LEVEL_NAMES[state.level];
        actions='<button class="button gold" data-action="advance">'+next+'</button><button class="cc-secondary" data-action="exit">Game library</button>';
      }
      panel.innerHTML='<span class="cc-panel-icon">'+icon(mode==='won'?'crown':'pause')+'</span><h2 id="cc-overlay-title">'+title+'</h2><p>'+detail+'</p><div>'+actions+'</div>';
      panel.querySelector('button').focus({preventScroll:true});
    }
    syncHud();
  }
  function completeLevel() {
    if(finished)return;
    finished=true;
    rememberLevel(state.level===3?1:state.level+1);
    onComplete(state.cleanMatches);
    changeOverlay('won');
  }
  function requestExit(callback=onExit) {
    if(finished || !started){callback();return;}
    if(overlay==='exit')return;
    modeBeforeExit=overlay;
    exitCallback=callback;
    changeOverlay('exit');
  }
  root.addEventListener('click',event=>{
    const action=event.target.closest('[data-action]')?.dataset.action;
    switch(action) {
      case 'exit':requestExit();break;
      case 'pause':changeOverlay('pause');break;
      case 'resume':changeOverlay('');break;
      case 'stay':exitCallback=null;changeOverlay(modeBeforeExit);break;
      case 'leave':{const leave=exitCallback;exitCallback=null;leave?.();break;}
      case 'advance':
        state=createLevel(state.level===3?1:state.level+1);
        started=false;finished=false;changeOverlay('');break;
    }
  },eventOptions);
  function press(control) {
    started=true;
    if(control==='jump')jump=true;
    if(control==='blast')blast=true;
    if(control==='left'||control==='right'){tapDirection=control==='left'?-1:1;tapLeft=.08;}
  }
  for(const button of controls) {
    const control=button.dataset.control;
    button.addEventListener('pointerdown',event=>{
      if(overlay || button.disabled || event.button!==0)return;
      event.preventDefault();canvas.focus({preventScroll:true});
      button.setPointerCapture(event.pointerId);
      heldPointers.set(event.pointerId,control);button.classList.add('pressed');press(control);
    },eventOptions);
    const release=event=>{
      heldPointers.delete(event.pointerId);
      if(![...heldPointers.values()].includes(control))button.classList.remove('pressed');
    };
    button.addEventListener('lostpointercapture',release,eventOptions);
    button.addEventListener('pointercancel',release,eventOptions);
    button.addEventListener('pointerup',release,eventOptions);
    button.addEventListener('click',event=>{if(event.detail===0&&!overlay&&!button.disabled)press(control);},eventOptions);
  }
  function keyDown(event) {
    if(event.altKey||event.metaKey||event.ctrlKey||document.querySelector('dialog[open]'))return;
    if(event.code==='Escape'||event.code==='KeyP') {
      if(!event.repeat && (!overlay||overlay==='pause')) {
        event.preventDefault();changeOverlay(overlay?'':'pause');
      }
      return;
    }
    if(overlay || !root.contains(document.activeElement) || event.target.closest('button') && ['Space','Enter'].includes(event.code))return;
    const control=keys.get(event.code);
    if(!control)return;
    event.preventDefault();
    if(state.doorPhase>0)return;
    if(!heldKeys.has(event.code))press(control);
    heldKeys.add(event.code);
  }
  window.addEventListener('keydown',keyDown,eventOptions);
  window.addEventListener('keyup',event=>heldKeys.delete(event.code),eventOptions);
  function onBlur() {clearInput();if(started&&!overlay)changeOverlay('pause');}
  window.addEventListener('blur',onBlur,eventOptions);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)onBlur();},eventOptions);
  function step() {
    const pressed=[...heldKeys].map(code=>keys.get(code)).concat([...heldPointers.values()]);
    const moving=Number(pressed.includes('right'))-Number(pressed.includes('left'));
    const direction=moving || (tapLeft>0 && !pressed.includes('left') && !pressed.includes('right')?tapDirection:0);
    tapLeft=Math.max(0,tapLeft-TICK);
    stepWorld(state,{direction,jump,blast},TICK,sceneWidth);
    jump=false;blast=false;
  }
  function tick(now) {
    if(disposed)return;
    const dt=lastFrame?Math.min(.08,(now-lastFrame)/1000):0;
    lastFrame=now;
    if(!overlay && !document.hidden && !document.querySelector('dialog[open]')) {
      clock+=dt;accumulator+=dt;
      while(accumulator>=TICK && !state.complete){step();accumulator-=TICK;}
      if(state.complete)completeLevel();
      syncHud();drawWorld(ctx,state,{width:sceneWidth,height:240,reducedMotion:reducedMotion.matches},clock);
    }
    frameId=requestAnimationFrame(tick);
  }
  document.querySelector('#help').addEventListener('close',()=>{
    if(!overlay)canvas.focus({preventScroll:true});
  },eventOptions);
  compactView.addEventListener('change',resize,eventOptions);
  const observer=new ResizeObserver(resize);
  observer.observe(screen);
  resize();syncHud();canvas.focus({preventScroll:true});
  frameId=requestAnimationFrame(tick);
  return {requestExit,destroy(){
    disposed=true;cancelAnimationFrame(frameId);observer.disconnect();events.abort();clearInput();
  }};
}
