import {mini} from './field-kit.mjs';
import {actor,animateCast} from './adventure-cast.mjs';
import {recordedVoice} from './sound.mjs';
import {recordings} from './narration-lines.mjs';
import {narrationEnabled,stopNarration} from './narration.mjs';

export function round(){
  return [['sun',[0]],['rain·bow',[1,2]],['but·ter·fly',[3,4,5]],['sun·set',[0,6]],['wa·ter·mel·on',[7,4,8,9]]]
    .map(([beats,parts],k)=>({parts,k,beats:beats.split('·'),word:beats.replaceAll('·',''),cue:'step'+k,intro:'Raise one stone for each beat in '+beats.replaceAll('·','')+'.'}));
}
export function crossing(l,count){
  return {steps:Math.min(count,l.parts.length),missing:l.parts.length-count,ok:l.parts.length===count};
}
function create(ctx){
  const {host,l,api,$,all,animate,pause,finish,controls}=ctx;
  const clips=recordings['spring-parts'],voice=recordedVoice('voices/spring-parts.mp3',clips);
  let count=0,run=0,hops=0;
  host.innerHTML='<div class="fk-world sp-valley"><div class="fk-sign">'+l.word+'</div>'+
    '<div class="sp-water"><div class="sp-stones"></div><div class="sp-dot">'+actor('Dot')+'</div></div>'+
    '<div class="bk-kit"><button data-fk="minus" aria-label="Lower a stone">−</button><button data-fk="beat">Tap a beat</button><button data-fk="slow">In parts</button></div>'+
    '<div class="gm-note" role="status"></div></div>'+controls('Cross');
  const dot=$('.sp-dot'),stones=$('.sp-stones'),beat=$('[data-fk=beat]');
  const pos=i=>6+i*88/(l.parts.length+1);
  function play(parts){
    stopNarration();voice.stop();
    if(api.sound.on&&narrationEnabled())voice.play(parts.map(i=>'part'+i),undefined,{gap:.14});
  }
  function stop(){run++;voice.stop()}
  function paint(msg){
    stones.innerHTML=Array.from({length:count},(_,i)=>'<span style="left:'+pos(Math.min(i+1,l.parts.length))+'%;bottom:'+(16+Math.max(0,i+1-l.parts.length)*17)+'%">'+(i+1)+'</span>').join('');
    dot.style.left=pos(hops)+'%';$('[data-fk=minus]').disabled=count===0;
    beat.disabled=count>=5;
    $('.gm-note').textContent=msg||count+' stone'+(count===1?'':'s')+' · Listen or tap at your own pace.';
  }
  function add(delta){
    if(count+delta<0||count+delta>5)return;
    stop();count+=delta;hops=Math.min(hops,count);paint();
    if(delta>0){
      animate(stones.lastElementChild,[{translate:'-50% 75%',opacity:.1},{translate:'-50% -12%'},{translate:'-50% 0'}],340);
      if(count<=l.parts.length)play([l.parts[count-1]]);else api.sound.pop();
    }else api.sound.tick();
  }
  function slow(){
    const n=++run;play(l.parts);let ms=0;
    l.parts.forEach((id,i)=>{
      ctx.later(()=>{
        if(n!==run||!ctx.active())return;
        $('.gm-note').textContent=l.beats.map((v,j)=>j===i?'['+v+']':v).join(' · ');
        animate(stones.children[i]||beat,[{scale:1},{scale:1.3},{scale:1}],580);
      },ms);
      ms+=1000*(clips['part'+id][1]+.14);
    });
  }
  function jump(){
    const r=crossing(l,count);
    if(hops<r.steps||r.ok&&hops===r.steps){
      const next=hops+1;
      dot.innerHTML=actor('Dot','follow');animateCast(dot,api.reduced);
      animate(dot,[{left:pos(hops)+'%',translate:'-50% 0'},{left:(pos(hops)+pos(next))/2+'%',translate:'-50% -58%'},{left:pos(next)+'%',translate:'-50% 0'}],445);
      api.sound.tick();pause(455,()=>{hops=next;dot.style.left=pos(hops)+'%';jump()});return;
    }
    if(r.ok){finish(l.beats.join(' · ')+' — '+count+' beat'+(count===1?'':'s'));return}
    if(r.missing>0)stones.insertAdjacentHTML('beforeend','<span class="sp-gap" style="left:'+pos(hops+1)+'%">?</span>');
    const msg=r.missing>0?'There is a gap. Add a beat for “'+l.beats[hops]+'”.':'The stones are piled up. Lower one.';
    $('.gm-note').textContent=msg;api.miss(msg,l.beats.join(' · '));
  }
  paint();animateCast(dot,api.reduced);
  return {
    action(a){if(a==='beat'||a==='minus')add(a==='beat'?1:-1);if(a==='slow')slow()},
    check(){stop();paint();jump()},
    hint(show){if(show){count=l.parts.length;paint()}slow();api.say(l.beats.join(' · '))},
    demo(auto){animate(beat,[{scale:1},{scale:.8},{scale:1}],470,{iterations:2});if(!auto)slow()},
    stop
  };
}
export function launchQuest(c,q,cb){
  return mini(c,q,cb,{round,unit:'Word',goal:'Step through five words.',place:'Syllable Springs',skill:'Syllables',blurb:'Dot needs a path across the water.',
    rules:['Tap a beat once for each syllable. Hear replays the word. In parts slows it down.','Cross to test your stones. Lower the last stone with minus or add one where the path stops.'],
    ending:'Dot reached the other shore!',create});
}
