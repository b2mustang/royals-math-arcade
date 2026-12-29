import {launchShell,svg} from './quest-shell.mjs';
import {makeGarden} from './garden-engine.mjs';
import {lines} from './winch-lines.mjs';
import {recordedVoice} from './sound.mjs';
import {stopNarration, promptLine} from './narration.mjs';

const drop = svg('<path d="M12 2C9 7 5 11 5 15a7 7 0 0 0 14 0c0-4-4-8-7-13Z"/><path d="M8 15a4 4 0 0 0 4 4"/>');
const ear = svg('<path d="M4 10a8 8 0 1 1 14 5c-3 3-2 7-7 7a4 4 0 0 1-4-4M8 10a4 4 0 1 1 7 3l-3 3"/>');
function flower(i) {
  return '<span class="sg-stem" style="--n:'+i+'"><span class="sg-flower">'+
    Array.from({length:8},(_,j)=>'<i style="transform:rotate('+45*j+'deg) translateY(-58%)"></i>').join('')+'</span></span>';
}
function mount(host,level,api,voice) {
  const {choices,pair,index} = level;
  let picked = [], locked = api.busy(), solved = false, helped = false, dead = false, failed = false;
  const heard = new Set();
  const $ = q=>host.querySelector(q);
  host.innerHTML = `<div class="sg-garden">
    <div class="sg-border" aria-hidden="true">${Array.from({length:5},(_,i)=>flower(i)).join('')}</div>
    <div class="sg-deck">
      <h2>Which two start alike?</h2>
      <div class="sg-row">${choices.map((w,i)=>`<div><button class="sg-card" data-i="${i}" aria-label="Choose ${w}" aria-pressed="false">
        <img src="assets/winch/${w}.webp" alt="" draggable="false"><span>${w}</span><i>${i+1}</i></button>
        <button class="sg-hear" data-hear="${i}" aria-label="Hear ${w}">${ear}</button></div>`).join('')}</div>
      <div class="sg-actions"><button data-listen>${ear} Listen</button><button data-water disabled>${drop} Water</button><button data-hint>Hint</button></div>
      <small role="status"></small>
    </div></div>`;
  const cards = [...host.querySelectorAll('.sg-card')];
  const flowers = [...host.querySelectorAll('.sg-stem')];
  flowers.slice(0,index).forEach(f=>f.classList.add('open'));
  function update() {
    const quiet = failed || !api.sound.on;
    host.querySelectorAll('[data-listen],[data-hear]').forEach(b=>b.hidden=quiet);
    cards.forEach((b,i)=>b.setAttribute('aria-pressed', String(picked.includes(choices[i]))));
    $('[data-water]').disabled = picked.length!==2;
    $('small').textContent = quiet ? 'Picture practice · Match the first letters.' : picked.length+' of 2 selected';
  }
  function hear(keys) {
    if (dead || solved || locked || failed || !api.sound.on) return;
    stopNarration();
    const unavailable = ()=>{failed=true;update();};
    if (!voice.play(keys, unavailable, {gap:.34,ended:()=>{keys.forEach(key=>heard.add(key));}})) unavailable();
  }
  function begin() {
    update();
    if (!locked && api.sound.on) hear(choices);
  }
  function choose(i) {
    const w=choices[i];
    picked = picked.includes(w) ? picked.filter(k=>k!==w) : [...picked.slice(-1),w];
    api.touch(); update(); hear([w]);
  }
  function hint(both) {
    helped=true; api.touch(); picked=pair.slice(0,both?2:1); update();
    api.say(both ? 'These start alike. Water them together.' : 'Find a friend for '+pair[0]+'. Listen for its first sound.');
    voice.stop(); promptLine(both?'show':'hint',()=>hear(picked));
  }
  function hearPair() {if (api.sound.on) voice.play(pair, undefined, {gap:.16});}
  function water() {
    if (picked.length!==2 || solved) return;
    voice.stop(); stopNarration();
    if (!picked.every(w=>pair.includes(w))) {
      const [a,b]=picked;
      api.miss(a+' and '+b+' start differently. Listen to their beginnings.');
      picked=[];update();
      if (api.tries()>=2) hint(api.tries()>=3);
      else promptLine('again',()=>hear(choices));
      return;
    }
    solved=true; host.inert=true;
    const independent = heard.size===choices.length && !helped && !failed && !api.tries() && api.sound.on;
    flowers[index].classList.add('open','new');
    const result = pair.join(' and ')+' start alike!';
    hearPair();
    api.win({title:'A new flower!',praise:result,note:result,again:result+' Practice grows flowers too.',crown:independent,delay:1800});
  }
  host.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if (!b || locked || solved) return;
    if (b.hasAttribute('data-i')) choose(+b.dataset.i);
    if (b.hasAttribute('data-hear')) hear([choices[+b.dataset.hear]]);
    if (b.hasAttribute('data-listen')) hear(choices);
    if (b.hasAttribute('data-water')) water();
    if (b.hasAttribute('data-hint')) hint(false);
  });
  host.inert=locked; begin();
  return {
    lock(on) {locked=on; host.inert=on||solved; if(on) voice.stop(); else if (!solved) begin();},
    soundChanged() {update(); if (!locked && api.sound.on) hear(choices);},
    key(e) {
      if (solved || locked) return false;
      if (/^[123]$/.test(e.key)) {choose(+e.key-1);host.closest('[data-stage]').focus({preventScroll:true});}
      else if (e.key==='Enter' && !e.target.closest('button')) water();
      else if (e.key==='Escape') {picked=[];update();}
      else return false;
      return true;
    },
    destroy(){dead=true;voice.stop();}
  };
}
export function launchQuest(container,quest,callbacks) {
  const voice = recordedVoice('voices/word-winch.mp3',lines);
  return launchShell(container,quest,callbacks,{
    id:quest.id,ownFeedback:true,title:'Sound <span>Garden</span>',accent:quest.color,hudImage:'assets/covers/sound-garden.webp',markIcon:drop,
    placeWord:'Garden',levelWord:'Flower',intro:{title:'Grow a garden'},
    chapters:[{name:'Sunrise Meadow',skill:'Beginning sounds',make:makeGarden,blurb:'The bees need five flowers. Can you grow them before the picnic?'}],
    rules:()=>[[ear,'Listen to all three names. Tap an ear to hear one again.'],[drop,'Choose the two that start with the same sound. Tap <b>Water</b> to grow a flower.']],
    crownRule:'Listen to all three and match on your first try for a crown. Hints and quiet play are practice.',
    chapterDone:'Five flowers are open. The bees have a feast!',
    guide:'<span><kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> Choose</span><span><kbd>Enter</kbd> Water</span><span><kbd>Esc</kbd> Clear</span>',
    mount:(host,level,api)=>mount(host,level,api,voice)
  });
}
